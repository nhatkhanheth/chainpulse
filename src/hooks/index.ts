import { useEffect, useRef, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { usePortfolioStore, useSettingsStore } from '@/store'
import { fetchTransactions } from '@/lib/api'
import { REFRESH_INTERVAL_MS } from '@/lib/constants'
import type { ChainId } from '@/types'

// ─── usePortfolio ─────────────────────────────────────────────────────────────

export function usePortfolio(address?: string) {
  const { portfolios, activeAddress, isRefreshing, lastError, refreshPortfolio } =
    usePortfolioStore()
  const addr = address ?? activeAddress ?? ''
  const portfolio = portfolios[addr]

  useEffect(() => {
    if (addr && !portfolio) {
      refreshPortfolio(addr)
    }
  }, [addr, portfolio, refreshPortfolio])

  // Auto-refresh
  useEffect(() => {
    if (!addr) return
    const id = setInterval(() => refreshPortfolio(addr), REFRESH_INTERVAL_MS)
    return () => clearInterval(id)
  }, [addr, refreshPortfolio])

  const refresh = useCallback(() => refreshPortfolio(addr), [addr, refreshPortfolio])

  return { portfolio, isRefreshing, lastError, refresh }
}

// ─── useTransactions ──────────────────────────────────────────────────────────

export function useTransactions(address: string, chainId: ChainId) {
  return useQuery({
    queryKey: ['transactions', address, chainId],
    queryFn: () => fetchTransactions(address, chainId),
    enabled: !!address,
    staleTime: 60_000,
    retry: 2,
  })
}

// ─── useWhaleAlerts ───────────────────────────────────────────────────────────

export function useWhaleAlerts() {
  const { whaleAlerts, refreshWhaleAlerts } = usePortfolioStore()
  const { settings } = useSettingsStore()

  useEffect(() => {
    if (!settings.enableWhaleAlerts) return
    refreshWhaleAlerts()
    const id = setInterval(refreshWhaleAlerts, 30_000)
    return () => clearInterval(id)
  }, [settings.enableWhaleAlerts, refreshWhaleAlerts])

  return whaleAlerts.filter(a => a.valueUsd >= settings.alertThresholdUsd)
}

// ─── usePnlHistory ────────────────────────────────────────────────────────────

export function usePnlHistory(address: string) {
  const portfolio = usePortfolioStore(s => s.portfolios[address])

  if (!portfolio?.snapshots?.length) return []

  return portfolio.snapshots.map(snap => ({
    date: new Date(snap.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: snap.totalValueUsd,
    pnl: snap.totalValueUsd - (portfolio.totalCostBasis || snap.totalValueUsd),
  }))
}

// ─── useAddressInput ──────────────────────────────────────────────────────────

const ETH_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/
const ENS_RE = /^.+\.eth$/i

export function useAddressInput() {
  const { addTrackedAddress } = useSettingsStore()
  const { setActiveAddress, refreshPortfolio } = usePortfolioStore()

  const submit = useCallback(async (input: string) => {
    const trimmed = input.trim()
    if (!ETH_ADDRESS_RE.test(trimmed) && !ENS_RE.test(trimmed)) {
      throw new Error('Invalid Ethereum address or ENS name')
    }
    addTrackedAddress(trimmed)
    setActiveAddress(trimmed)
    await refreshPortfolio(trimmed)
  }, [addTrackedAddress, setActiveAddress, refreshPortfolio])

  return { submit, isValidAddress: (v: string) => ETH_ADDRESS_RE.test(v.trim()) || ENS_RE.test(v.trim()) }
}

// ─── useCountUp ───────────────────────────────────────────────────────────────

export function useCountUp(target: number, duration = 800) {
  const ref = useRef<HTMLSpanElement>(null)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    if (!ref.current) return
    const start = performance.now()
    const initial = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out-cubic
      const current = initial + (target - initial) * eased
      if (ref.current) ref.current.textContent = formatUsd(current)
      if (progress < 1) frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return ref
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
