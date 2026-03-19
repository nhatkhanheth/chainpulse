import { clsx, type ClassValue } from 'clsx'
import { formatDistanceToNow, format } from 'date-fns'
import { ethers } from 'ethers'
import type { ChainId } from '@/types'
import { CHAINS } from './constants'

// ─── Class Names ──────────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// ─── Number Formatting ────────────────────────────────────────────────────────

export function formatUsd(
  value: number,
  opts: { compact?: boolean; decimals?: number } = {}
): string {
  const { compact = false, decimals } = opts

  if (compact) {
    if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
    if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
    if (Math.abs(value) >= 1e3) return `$${(value / 1e3).toFixed(1)}K`
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals ?? 2,
    maximumFractionDigits: decimals ?? 2,
  }).format(value)
}

export function formatPct(value: number, decimals = 2): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function formatTokenAmount(amount: number, symbol: string, decimals = 4): string {
  const formatted = amount < 0.0001 && amount > 0
    ? amount.toExponential(2)
    : amount.toLocaleString('en-US', { maximumFractionDigits: decimals })
  return `${formatted} ${symbol}`
}

export function formatLargeNumber(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`
  return value.toFixed(2)
}

// ─── Date Formatting ──────────────────────────────────────────────────────────

export function timeAgo(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

export function formatDate(timestamp: number, fmt = 'MMM d, yyyy'): string {
  return format(new Date(timestamp), fmt)
}

export function formatDateShort(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d')
}

// ─── Address Formatting ───────────────────────────────────────────────────────

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return ''
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`
}

export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address)
  } catch {
    return false
  }
}

// ─── Chain Helpers ────────────────────────────────────────────────────────────

export function getChain(chainId: ChainId) {
  return CHAINS[chainId]
}

export function getTxUrl(chainId: ChainId, txHash: string): string {
  return `${CHAINS[chainId].explorerUrl}/tx/${txHash}`
}

export function getAddressUrl(chainId: ChainId, address: string): string {
  return `${CHAINS[chainId].explorerUrl}/address/${address}`
}

// ─── PnL Helpers ─────────────────────────────────────────────────────────────

export function getPnlColor(value: number): string {
  if (value > 0) return 'text-emerald-400'
  if (value < 0) return 'text-red-400'
  return 'text-slate-400'
}

export function getPnlBg(value: number): string {
  if (value > 0) return 'bg-emerald-400/10'
  if (value < 0) return 'bg-red-400/10'
  return 'bg-slate-400/10'
}

// ─── Portfolio Math ───────────────────────────────────────────────────────────

export function calcAllocation(valueUsd: number, totalUsd: number): number {
  if (totalUsd === 0) return 0
  return (valueUsd / totalUsd) * 100
}

export function calcDominance(
  holdings: { valueUsd: number }[],
  topN = 3
): number {
  const total = holdings.reduce((s, h) => s + h.valueUsd, 0)
  const top = holdings
    .slice()
    .sort((a, b) => b.valueUsd - a.valueUsd)
    .slice(0, topN)
    .reduce((s, h) => s + h.valueUsd, 0)
  return total === 0 ? 0 : (top / total) * 100
}
