# ⛓️ ChainPulse

> Real-time DeFi portfolio tracker with multi-chain support, P&L analytics, and whale alert monitoring.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

**[→ Live Demo](https://chainpulse.vercel.app)**  ·  [Report Bug](https://github.com/yourusername/chainpulse/issues)  ·  [Request Feature](https://github.com/yourusername/chainpulse/issues)

---

![ChainPulse Dashboard](docs/screenshot.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🌐 **6-Chain Support** | Ethereum, BNB Chain, Polygon, Arbitrum, Optimism, Avalanche |
| 📊 **Real-time Prices** | Token prices via CoinGecko with 60s in-memory cache |
| 💰 **P&L Tracking** | Unrealized & realized P&L with cost-basis calculation |
| 📈 **Historical Charts** | Portfolio value snapshots up to 90 days |
| 🐋 **Whale Alerts** | Monitor large transfers ≥ $100K across chains |
| 💾 **Persistent State** | Zustand + localStorage — data survives page reload |
| ⚡ **Optimistic UI** | React Query background refresh every 30 seconds |
| 🔒 **Read-only** | No private keys required — wallet address only |

---

## 🛠️ Tech Stack

```
Frontend     React 18 + TypeScript 5 (strict)
Bundler      Vite 5
State        Zustand (client) + TanStack Query (server)
Web3         Ethers.js v6
Data         Moralis API · CoinGecko API · Whale Alert API
Charts       Recharts
Routing      React Router v6
Animation    Framer Motion
Testing      Vitest
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm / pnpm / yarn
- Free API keys (see below)

### Installation

```bash
# 1. Clone
git clone https://github.com/yourusername/chainpulse.git
cd chainpulse

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# → Edit .env.local with your API keys

# 4. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### API Keys

| Service | Required | Free Tier | Link |
|---|---|---|---|
| Moralis | ✅ Yes | 40K req/month | [moralis.io](https://moralis.io) |
| CoinGecko | ❌ No | Rate-limited | [coingecko.com/api](https://coingecko.com/api) |
| Whale Alert | ❌ No | Demo mode | [whale-alert.io](https://whale-alert.io) |

---

## 📁 Project Structure

```
chainpulse/
├── src/
│   ├── components/
│   │   ├── ui/          # Reusable primitives (Button, Badge, Card…)
│   │   ├── charts/      # Recharts wrappers (PortfolioChart, PnlBar…)
│   │   └── layout/      # Navbar, Sidebar, Layout shell
│   ├── hooks/
│   │   └── index.ts     # usePortfolio, useWhaleAlerts, usePnlHistory…
│   ├── lib/
│   │   ├── api.ts        # Moralis + CoinGecko + Whale Alert fetchers
│   │   ├── constants.ts  # Chain configs, thresholds, intervals
│   │   └── utils.ts      # formatUsd, shortenAddress, getPnlColor…
│   ├── pages/
│   │   └── Dashboard.tsx # Main dashboard page
│   ├── store/
│   │   └── index.ts     # Zustand stores (portfolio, settings, UI)
│   ├── types/
│   │   └── index.ts     # All TypeScript types & interfaces
│   ├── App.tsx
│   └── main.tsx
├── public/
├── docs/
├── .env.example
├── CHANGELOG.md
├── CONTRIBUTING.md
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 📜 Available Scripts

```bash
npm run dev          # Start development server (port 3000)
npm run build        # Type-check + production build → dist/
npm run preview      # Preview production build locally
npm run lint         # ESLint with TypeScript rules
npm run typecheck    # tsc --noEmit (no output, types only)
npm run test         # Vitest unit tests
npm run test:coverage # Test coverage report
```

---

## 🔧 Architecture

### State Management

```
┌─────────────────────────────────────────────┐
│                  Zustand                    │
│  ┌─────────────┐  ┌──────────┐  ┌───────┐  │
│  │ Portfolio   │  │ Settings │  │  UI   │  │
│  │ Store       │  │ Store    │  │ Store │  │
│  └──────┬──────┘  └──────────┘  └───────┘  │
│         │ persist to localStorage           │
└─────────┼───────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────┐
│             TanStack Query                  │
│  Transactions · Token metadata · ENS names  │
│  (server state — cached, background refresh)│
└─────────────────────────────────────────────┘
```

### Data Flow

```
User inputs wallet address
        │
        ▼
useAddressInput() validates (ethers.isAddress / ENS regex)
        │
        ▼
portfolioStore.refreshPortfolio(address)
        │
        ├── fetchWalletHoldings(address, chainId)  ←  Moralis API
        │        └── fetchTokenPrices(addresses)   ←  CoinGecko API
        │
        ├── Aggregate holdings across 6 chains
        ├── Calculate P&L vs cost basis
        ├── Save snapshot for historical chart
        └── Persist to localStorage
```

### Price Caching Strategy

- In-memory `Map` keyed by `chainId:tokenAddress`
- TTL: 60 seconds per entry
- Batches requests: all token addresses for a chain in one API call
- Stale entries re-fetched transparently on next read

---

## 🗺️ Roadmap

- [ ] **v1.1** — ENS name resolution via ethers.js provider
- [ ] **v1.2** — DeFi positions (Uniswap LP, Aave collateral, staking)
- [ ] **v1.3** — Transaction history with P&L per trade
- [ ] **v1.4** — Portfolio alerts (price drop %, new whale movement)
- [ ] **v2.0** — WalletConnect integration for direct wallet connection
- [ ] **v2.1** — Solana & Cosmos chain support
- [ ] **v2.2** — NFT portfolio valuation (floor price × quantity)

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:
- Setting up the dev environment
- Branch naming and commit conventions
- Code style requirements
- Opening pull requests

---

## 📄 License

[MIT](LICENSE) — free to use, modify, and distribute.

---

<p align="center">Built with ⚡ by <a href="https://github.com/yourusername">yourusername</a></p>
