import axios from 'axios'
import type { TokenPrice, TokenHolding, Transaction, WhaleAlert, ChainId } from '@/types'
import { COINGECKO_PLATFORM_IDS, PRICE_CACHE_TTL_MS } from './constants'

const cgApi = axios.create({
  baseURL: 'https://api.coingecko.com/api/v3',
  timeout: 10_000,
})

const moralisApi = axios.create({
  baseURL: 'https://deep-index.moralis.io/api/v2.2',
  timeout: 15_000,
  headers: {
    'X-API-Key': import.meta.env.VITE_MORALIS_API_KEY ?? '',
  },
})

// ─── Price Cache ──────────────────────────────────────────────────────────────

const priceCache = new Map<string, { data: TokenPrice; ts: number }>()

function getCached(key: string): TokenPrice | null {
  const hit = priceCache.get(key)
  if (hit && Date.now() - hit.ts < PRICE_CACHE_TTL_MS) return hit.data
  return null
}

// ─── Prices ───────────────────────────────────────────────────────────────────

export async function fetchTokenPrices(
  chainId: ChainId,
  addresses: string[]
): Promise<Record<string, TokenPrice>> {
  const platform = COINGECKO_PLATFORM_IDS[chainId]
  const uncached = addresses.filter(a => !getCached(`${chainId}:${a}`))

  if (uncached.length > 0) {
    const { data } = await cgApi.get(`/simple/token_price/${platform}`, {
      params: {
        contract_addresses: uncached.join(','),
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_24hr_vol: true,
        include_market_cap: true,
        include_last_updated_at: true,
      },
    })

    for (const [addr, raw] of Object.entries(data as Record<string, Record<string, number>>)) {
      const price: TokenPrice = {
        tokenAddress: addr,
        priceUsd: raw.usd ?? 0,
        priceChange24h: raw.usd_24h_change ?? 0,
        priceChange7d: 0, // not in this endpoint — fetch separately if needed
        volume24h: raw.usd_24h_vol ?? 0,
        marketCap: raw.usd_market_cap ?? 0,
        lastUpdated: raw.last_updated_at ?? Date.now() / 1000,
      }
      priceCache.set(`${chainId}:${addr}`, { data: price, ts: Date.now() })
    }
  }

  return Object.fromEntries(
    addresses.map(a => {
      const cached = getCached(`${chainId}:${a}`)
      return [a, cached!]
    }).filter(([, v]) => v)
  )
}

// ─── Holdings ─────────────────────────────────────────────────────────────────

export async function fetchWalletHoldings(
  address: string,
  chainId: ChainId
): Promise<TokenHolding[]> {
  const chainMap: Record<ChainId, string> = {
    1: 'eth',
    56: 'bsc',
    137: 'polygon',
    42161: 'arbitrum',
    10: 'optimism',
    43114: 'avalanche',
  }

  const { data } = await moralisApi.get(`/${address}/erc20`, {
    params: { chain: chainMap[chainId] },
  })

  const tokenAddresses: string[] = (data as { token_address: string }[])
    .map(t => t.token_address.toLowerCase())

  const prices = await fetchTokenPrices(chainId, tokenAddresses)

  return (data as {
    token_address: string
    symbol: string
    name: string
    decimals: string
    balance: string
    logo?: string
  }[]).map(raw => {
    const addr = raw.token_address.toLowerCase()
    const decimals = parseInt(raw.decimals, 10)
    const balanceFormatted = parseInt(raw.balance, 10) / 10 ** decimals
    const price = prices[addr]

    return {
      token: {
        address: addr,
        symbol: raw.symbol,
        name: raw.name,
        decimals,
        logoURI: raw.logo,
        chainId,
      },
      balance: raw.balance,
      balanceFormatted,
      valueUsd: price ? balanceFormatted * price.priceUsd : 0,
      price: price ?? {
        tokenAddress: addr,
        priceUsd: 0,
        priceChange24h: 0,
        priceChange7d: 0,
        volume24h: 0,
        marketCap: 0,
        lastUpdated: Date.now() / 1000,
      },
    } satisfies TokenHolding
  })
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function fetchTransactions(
  address: string,
  chainId: ChainId,
  cursor?: string
): Promise<{ transactions: Transaction[]; nextCursor?: string }> {
  const chainMap: Record<ChainId, string> = {
    1: 'eth', 56: 'bsc', 137: 'polygon',
    42161: 'arbitrum', 10: 'optimism', 43114: 'avalanche',
  }

  const { data } = await moralisApi.get(`/${address}/erc20/transfers`, {
    params: { chain: chainMap[chainId], limit: 50, cursor },
  })

  const result = data as {
    result: {
      transaction_hash: string
      block_number: string
      block_timestamp: string
      from_address: string
      to_address: string
      value: string
      token_address: string
      token_symbol: string
      token_name: string
      token_decimals: string
    }[]
    cursor?: string
  }

  const transactions: Transaction[] = result.result.map(tx => ({
    hash: tx.transaction_hash,
    chainId,
    blockNumber: parseInt(tx.block_number, 10),
    timestamp: new Date(tx.block_timestamp).getTime(),
    type: tx.from_address.toLowerCase() === address.toLowerCase()
      ? 'transfer_out'
      : 'transfer_in',
    fromAddress: tx.from_address,
    toAddress: tx.to_address,
    tokenOut: tx.from_address.toLowerCase() === address.toLowerCase()
      ? { address: tx.token_address, symbol: tx.token_symbol, name: tx.token_name, decimals: parseInt(tx.token_decimals), chainId }
      : undefined,
    tokenIn: tx.to_address.toLowerCase() === address.toLowerCase()
      ? { address: tx.token_address, symbol: tx.token_symbol, name: tx.token_name, decimals: parseInt(tx.token_decimals), chainId }
      : undefined,
    amountIn: tx.value,
    amountOut: tx.value,
    valueUsd: 0, // enrich separately
    gasUsed: '0',
    gasPriceGwei: 0,
    gasCostUsd: 0,
    status: 'success',
  }))

  return { transactions, nextCursor: result.cursor }
}

// ─── Whale Alerts ─────────────────────────────────────────────────────────────

export async function fetchWhaleAlerts(
  chainId: ChainId,
  thresholdUsd: number
): Promise<WhaleAlert[]> {
  // Uses Whale Alert public endpoint (requires API key in production)
  const { data } = await axios.get('https://api.whale-alert.io/v1/transactions', {
    params: {
      api_key: import.meta.env.VITE_WHALE_ALERT_KEY ?? 'demo',
      min_value: thresholdUsd,
      limit: 20,
    },
  })

  return ((data as { transactions: {
    id: string
    timestamp: number
    blockchain: string
    transaction_type: string
    hash: string
    from: { address: string; owner?: string; owner_type?: string }
    to: { address: string; owner?: string; owner_type?: string }
    symbol: string
    amount: number
    amount_usd: number
  }[] }).transactions ?? []).map(raw => ({
    id: raw.id,
    timestamp: raw.timestamp * 1000,
    chainId,
    txHash: raw.hash,
    type: raw.transaction_type === 'transfer' ? 'large_transfer' : 'exchange_deposit',
    fromAddress: raw.from.address,
    toAddress: raw.to.address,
    token: {
      address: '0x',
      symbol: raw.symbol.toUpperCase(),
      name: raw.symbol.toUpperCase(),
      decimals: 18,
      chainId,
    },
    amount: raw.amount.toString(),
    amountFormatted: raw.amount,
    valueUsd: raw.amount_usd,
    fromLabel: raw.from.owner,
    toLabel: raw.to.owner,
  } satisfies WhaleAlert))
}
