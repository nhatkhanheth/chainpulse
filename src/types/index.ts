// ─── Token & Price ────────────────────────────────────────────────────────────

export type ChainId = 1 | 56 | 137 | 42161 | 10 | 43114

export interface Chain {
  id: ChainId
  name: string
  symbol: string
  rpcUrl: string
  explorerUrl: string
  color: string
}

export interface Token {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI?: string
  chainId: ChainId
}

export interface TokenPrice {
  tokenAddress: string
  priceUsd: number
  priceChange24h: number
  priceChange7d: number
  volume24h: number
  marketCap: number
  lastUpdated: number
}

// ─── Portfolio ────────────────────────────────────────────────────────────────

export interface TokenHolding {
  token: Token
  balance: string          // raw balance (wei-like)
  balanceFormatted: number // human-readable
  valueUsd: number
  price: TokenPrice
}

export interface PortfolioSnapshot {
  timestamp: number
  totalValueUsd: number
  holdings: TokenHolding[]
}

export interface Portfolio {
  address: string
  chainIds: ChainId[]
  totalValueUsd: number
  totalCostBasis: number
  realizedPnl: number
  unrealizedPnl: number
  pnlPercent: number
  holdings: TokenHolding[]
  snapshots: PortfolioSnapshot[]
  lastRefreshed: number
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export type TxType = 'swap' | 'transfer_in' | 'transfer_out' | 'bridge' | 'stake' | 'unstake' | 'claim'

export interface Transaction {
  hash: string
  chainId: ChainId
  blockNumber: number
  timestamp: number
  type: TxType
  fromAddress: string
  toAddress: string
  tokenIn?: Token
  tokenOut?: Token
  amountIn?: string
  amountOut?: string
  valueUsd: number
  gasUsed: string
  gasPriceGwei: number
  gasCostUsd: number
  status: 'success' | 'failed' | 'pending'
  protocol?: string
}

// ─── Whale Alerts ─────────────────────────────────────────────────────────────

export interface WhaleAlert {
  id: string
  timestamp: number
  chainId: ChainId
  txHash: string
  type: 'large_transfer' | 'exchange_deposit' | 'exchange_withdrawal' | 'mint' | 'burn'
  fromAddress: string
  toAddress: string
  token: Token
  amount: string
  amountFormatted: number
  valueUsd: number
  fromLabel?: string
  toLabel?: string
}

// ─── DeFi Positions ───────────────────────────────────────────────────────────

export type ProtocolType = 'dex' | 'lending' | 'yield' | 'staking' | 'nft'

export interface DeFiPosition {
  id: string
  protocol: string
  protocolType: ProtocolType
  chainId: ChainId
  label: string
  tokens: Token[]
  balances: string[]
  valueUsd: number
  apy?: number
  rewards?: {
    token: Token
    amount: string
    valueUsd: number
  }[]
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type TimeRange = '24h' | '7d' | '30d' | '90d' | '1y' | 'all'

export interface AppSettings {
  currency: 'USD' | 'EUR' | 'BTC' | 'ETH'
  theme: 'dark' | 'light'
  hideSmallBalances: boolean
  smallBalanceThreshold: number
  trackedAddresses: string[]
  alertThresholdUsd: number
  enableWhaleAlerts: boolean
}

export interface UIState {
  selectedChains: ChainId[]
  timeRange: TimeRange
  isLoading: boolean
  error: string | null
}
