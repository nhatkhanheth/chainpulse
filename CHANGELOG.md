# Changelog

All notable changes to ChainPulse are documented here.

Format: [Semantic Versioning](https://semver.org)

---

## [1.0.0] — 2025-03-01

### Added
- Multi-chain portfolio tracking (Ethereum, BNB Chain, Polygon, Arbitrum, Optimism, Avalanche)
- Real-time token prices via CoinGecko API
- Wallet holdings aggregated across all supported chains
- Unrealized & realized P&L calculation with cost-basis tracking
- Portfolio value snapshots for historical chart (up to 90 days)
- Whale alert feed — monitors transfers ≥ $100K
- Zustand state management with localStorage persistence
- React Query for server state, caching, and background refresh
- Address/ENS input with validation
- Responsive dark-mode UI
- Small balance filter (configurable threshold)

### Technical
- Vite + React 18 + TypeScript strict mode
- Ethers.js v6 for address validation and blockchain interaction
- In-memory price cache (60s TTL) to minimize API calls
- Cursor-based pagination for transaction history

---

## [0.5.0] — 2025-02-10

### Added
- Initial project scaffold
- Chain configuration for 6 EVM networks
- Basic token price fetching from CoinGecko
- Type definitions for all core entities

---

## [0.1.0] — 2025-01-20

### Added
- Project initialization
- Vite + React + TypeScript setup
- Base folder structure
