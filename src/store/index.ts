import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Portfolio, AppSettings, UIState, TimeRange, ChainId, WhaleAlert } from '@/types'
import { fetchWalletHoldings, fetchTransactions, fetchWhaleAlerts } from '@/lib/api'
import { SUPPORTED_CHAIN_IDS, WHALE_THRESHOLD_USD } from '@/lib/constants'

// ─── Portfolio Store ──────────────────────────────────────────────────────────

interface PortfolioStore {
  portfolios: Record<string, Portfolio>
  activeAddress: string | null
  whaleAlerts: WhaleAlert[]
  isRefreshing: boolean
  lastError: string | null

  setActiveAddress: (address: string) => void
  refreshPortfolio: (address: string) => Promise<void>
  refreshWhaleAlerts: () => Promise<void>
  clearError: () => void
}

export const usePortfolioStore = create<PortfolioStore>()(
  persist(
    (set, get) => ({
      portfolios: {},
      activeAddress: null,
      whaleAlerts: [],
      isRefreshing: false,
      lastError: null,

      setActiveAddress: (address) => set({ activeAddress: address }),

      refreshPortfolio: async (address) => {
        set({ isRefreshing: true, lastError: null })
        try {
          const allHoldings = await Promise.allSettled(
            SUPPORTED_CHAIN_IDS.map(chainId => fetchWalletHoldings(address, chainId))
          )

          const holdings = allHoldings
            .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof fetchWalletHoldings>>> => r.status === 'fulfilled')
            .flatMap(r => r.value)
            .filter(h => h.valueUsd > 0)
            .sort((a, b) => b.valueUsd - a.valueUsd)

          const totalValueUsd = holdings.reduce((sum, h) => sum + h.valueUsd, 0)

          const existing = get().portfolios[address]
          const snapshot = { timestamp: Date.now(), totalValueUsd, holdings }

          set(state => ({
            portfolios: {
              ...state.portfolios,
              [address]: {
                address,
                chainIds: SUPPORTED_CHAIN_IDS,
                totalValueUsd,
                totalCostBasis: existing?.totalCostBasis ?? 0,
                realizedPnl: existing?.realizedPnl ?? 0,
                unrealizedPnl: totalValueUsd - (existing?.totalCostBasis ?? totalValueUsd),
                pnlPercent: existing?.totalCostBasis
                  ? ((totalValueUsd - existing.totalCostBasis) / existing.totalCostBasis) * 100
                  : 0,
                holdings,
                snapshots: [
                  ...(existing?.snapshots?.slice(-89) ?? []),
                  snapshot,
                ],
                lastRefreshed: Date.now(),
              },
            },
            isRefreshing: false,
          }))
        } catch (err) {
          set({
            isRefreshing: false,
            lastError: err instanceof Error ? err.message : 'Failed to refresh portfolio',
          })
        }
      },

      refreshWhaleAlerts: async () => {
        try {
          const alerts = await fetchWhaleAlerts(1, WHALE_THRESHOLD_USD)
          set({ whaleAlerts: alerts })
        } catch {
          // silently fail — whale alerts are non-critical
        }
      },

      clearError: () => set({ lastError: null }),
    }),
    {
      name: 'chainpulse-portfolio',
      partialize: (state) => ({
        portfolios: state.portfolios,
        activeAddress: state.activeAddress,
      }),
    }
  )
)

// ─── Settings Store ───────────────────────────────────────────────────────────

interface SettingsStore {
  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void
  addTrackedAddress: (address: string) => void
  removeTrackedAddress: (address: string) => void
}

const defaultSettings: AppSettings = {
  currency: 'USD',
  theme: 'dark',
  hideSmallBalances: true,
  smallBalanceThreshold: 1,
  trackedAddresses: [],
  alertThresholdUsd: 100_000,
  enableWhaleAlerts: true,
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,

      updateSettings: (patch) =>
        set(state => ({ settings: { ...state.settings, ...patch } })),

      addTrackedAddress: (address) =>
        set(state => ({
          settings: {
            ...state.settings,
            trackedAddresses: [...new Set([...state.settings.trackedAddresses, address])],
          },
        })),

      removeTrackedAddress: (address) =>
        set(state => ({
          settings: {
            ...state.settings,
            trackedAddresses: state.settings.trackedAddresses.filter(a => a !== address),
          },
        })),
    }),
    { name: 'chainpulse-settings' }
  )
)

// ─── UI Store ─────────────────────────────────────────────────────────────────

interface UIStore extends UIState {
  setSelectedChains: (chains: ChainId[]) => void
  setTimeRange: (range: TimeRange) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useUIStore = create<UIStore>()((set) => ({
  selectedChains: SUPPORTED_CHAIN_IDS,
  timeRange: '30d',
  isLoading: false,
  error: null,

  setSelectedChains: (chains) => set({ selectedChains: chains }),
  setTimeRange: (range) => set({ timeRange: range }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))
