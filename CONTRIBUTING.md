# Contributing to ChainPulse

Thank you for your interest in contributing! This document explains the process for contributing code, reporting bugs, and suggesting features.

---

## Getting Started

```bash
git clone https://github.com/yourusername/chainpulse.git
cd chainpulse
cp .env.example .env.local   # add your API keys
npm install
npm run dev
```

---

## Development Workflow

1. **Fork** the repo and create a branch from `main`
2. **Name your branch** using the convention:
   - `feat/short-description` — new feature
   - `fix/short-description` — bug fix
   - `docs/short-description` — documentation only
   - `refactor/short-description` — code improvement, no behavior change
3. **Write code** following the style guide below
4. **Add tests** for any new logic in `src/lib/` or `src/hooks/`
5. **Run checks** before opening a PR:
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   ```
6. **Open a Pull Request** with a clear description

---

## Code Style

- **TypeScript strict mode** — all types explicit, no `any`
- **Named exports** for components and utilities
- **Co-locate** types with the code that uses them; shared types go in `src/types/index.ts`
- **Prefer `const`** over `let`; avoid mutation
- **Hooks prefix** — custom hooks must start with `use`
- **No magic numbers** — extract to `src/lib/constants.ts`

---

## Commit Convention

We use [Conventional Commits](https://conventionalcommits.org):

```
feat: add Solana chain support
fix: handle zero-decimal tokens in balance formatting
docs: update API key setup instructions
test: add unit tests for formatUsd utility
refactor: extract price cache to dedicated module
perf: debounce address input refresh
chore: bump ethers to 6.11.1
```

---

## Reporting Bugs

Open a [GitHub Issue](https://github.com/yourusername/chainpulse/issues) with:

- **Environment**: OS, Node.js version, browser
- **Steps to reproduce** (minimal)
- **Expected vs actual behavior**
- **Error message / console output** if applicable
- **Wallet address used** (never share private keys — only public addresses)

---

## Feature Requests

Open an issue with the label `enhancement`. Include:

- Problem you're trying to solve
- Proposed solution
- Alternatives considered

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
