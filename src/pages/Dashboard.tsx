import { useEffect } from 'react'
import { usePortfolio, useWhaleAlerts, usePnlHistory } from '@/hooks'
import { usePortfolioStore, useSettingsStore } from '@/store'
import { formatUsd, formatPct, getPnlColor, shortenAddress, timeAgo } from '@/lib/utils'
import { CHAINS } from '@/lib/constants'

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  positive,
}: {
  label: string
  value: string
  sub?: string
  positive?: boolean
}) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
      <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-2">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && (
        <p className={`text-sm mt-1 font-medium ${positive === true ? 'text-emerald-400' : positive === false ? 'text-red-400' : 'text-slate-400'}`}>
          {sub}
        </p>
      )}
    </div>
  )
}

// ─── Holdings Table ───────────────────────────────────────────────────────────

function HoldingsTable({ address }: { address: string }) {
  const { portfolio } = usePortfolio(address)
  const { settings } = useSettingsStore()

  if (!portfolio) return null

  const holdings = portfolio.holdings
    .filter(h => !settings.hideSmallBalances || h.valueUsd >= settings.smallBalanceThreshold)

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h2 className="text-white font-semibold">Holdings</h2>
        <p className="text-slate-400 text-sm">{holdings.length} assets across {portfolio.chainIds.length} chains</p>
      </div>
      <div className="divide-y divide-slate-700/30">
        {holdings.map(h => (
          <div key={`${h.token.chainId}-${h.token.address}`} className="px-6 py-4 flex items-center justify-between hover:bg-slate-700/20 transition-colors">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: CHAINS[h.token.chainId]?.color + '33', border: `1px solid ${CHAINS[h.token.chainId]?.color}` }}
              >
                {h.token.symbol.slice(0, 2)}
              </div>
              <div>
                <p className="text-white font-medium text-sm">{h.token.symbol}</p>
                <p className="text-slate-400 text-xs">{h.token.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="text-right hidden md:block">
                <p className="text-slate-300 text-sm">{formatUsd(h.price.priceUsd, { decimals: h.price.priceUsd < 1 ? 4 : 2 })}</p>
                <p className={`text-xs ${getPnlColor(h.price.priceChange24h)}`}>
                  {h.price.priceChange24h >= 0 ? '+' : ''}{h.price.priceChange24h.toFixed(2)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold text-sm">{formatUsd(h.valueUsd)}</p>
                <p className="text-slate-400 text-xs">{h.balanceFormatted.toFixed(4)} {h.token.symbol}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Whale Feed ───────────────────────────────────────────────────────────────

function WhaleFeed() {
  const alerts = useWhaleAlerts()

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-700/50 flex items-center gap-2">
        <span className="text-lg">🐋</span>
        <div>
          <h3 className="text-white font-semibold text-sm">Whale Alerts</h3>
          <p className="text-slate-400 text-xs">Transfers ≥ $100K</p>
        </div>
      </div>
      <div className="divide-y divide-slate-700/30 max-h-96 overflow-y-auto">
        {alerts.length === 0 && (
          <p className="text-slate-500 text-sm text-center py-8">No recent whale activity</p>
        )}
        {alerts.map(a => (
          <div key={a.id} className="px-5 py-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-white font-semibold text-sm">
                {formatUsd(a.valueUsd, { compact: true })}
              </span>
              <span className="text-slate-500 text-xs">{timeAgo(a.timestamp)}</span>
            </div>
            <p className="text-slate-400 text-xs">
              <span className="text-slate-300">{a.fromLabel ?? shortenAddress(a.fromAddress)}</span>
              {' → '}
              <span className="text-slate-300">{a.toLabel ?? shortenAddress(a.toAddress)}</span>
            </p>
            <p className="text-slate-500 text-xs mt-0.5">
              {a.amountFormatted.toLocaleString()} {a.token.symbol}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { activeAddress } = usePortfolioStore()
  const { portfolio, isRefreshing, refresh } = usePortfolio(activeAddress ?? '')

  if (!activeAddress) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="text-6xl mb-4">🔗</div>
        <h2 className="text-2xl font-bold text-white mb-2">Track Your DeFi Portfolio</h2>
        <p className="text-slate-400 max-w-md">
          Enter a wallet address or ENS name in the search bar above to view your multi-chain portfolio.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Value"
          value={portfolio ? formatUsd(portfolio.totalValueUsd) : '—'}
          sub={isRefreshing ? 'Refreshing…' : 'Across all chains'}
        />
        <StatCard
          label="Unrealized P&L"
          value={portfolio ? formatUsd(portfolio.unrealizedPnl) : '—'}
          sub={portfolio ? formatPct(portfolio.pnlPercent) : undefined}
          positive={portfolio ? portfolio.unrealizedPnl >= 0 : undefined}
        />
        <StatCard
          label="Realized P&L"
          value={portfolio ? formatUsd(portfolio.realizedPnl) : '—'}
          positive={portfolio ? portfolio.realizedPnl >= 0 : undefined}
        />
        <StatCard
          label="Assets"
          value={portfolio ? `${portfolio.holdings.length}` : '—'}
          sub={`${portfolio?.chainIds.length ?? 0} chains`}
        />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <HoldingsTable address={activeAddress} />
        </div>
        <div>
          <WhaleFeed />
        </div>
      </div>
    </div>
  )
}
