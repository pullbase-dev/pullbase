<p align="center">
  <img src="public/pullbase-logo.png" alt="PullBase" width="120" />
</p>

<h1 align="center">PullBase</h1>
<p align="center">
  <strong>Open-source decentralized AI model hub</strong><br/>
  Discover, publish, and mint AI models on IPFS + Base L2
</p>

<p align="center">
  <a href="https://pullbase.net"><img src="https://img.shields.io/badge/Live-pullbase.net-6366f1?style=flat-square" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript" />
  <img src="https://img.shields.io/badge/Base_L2-ERC721-0052FF?style=flat-square" />
  <img src="https://img.shields.io/badge/IPFS-Pinata-65C2CB?style=flat-square" />
</p>

---

## What is PullBase?

PullBase is a decentralized alternative to HuggingFace — combining the discoverability of a model hub with the permanence of IPFS storage and on-chain ownership via Base L2 (ERC-721).

| Feature | Description |
|---|---|
| 🔍 **Discover** | Browse and search AI models, datasets, and organizations |
| 📦 **Publish** | Upload model metadata and weights directly to IPFS via Pinata |
| ⛓️ **Mint** | Prove ownership by minting an ERC-721 NFT on Base Mainnet |
| 🤖 **AI Agents** | AutoBuilder, RepoAgent, AskAgent — autonomous model publishing agents |
| 🖥️ **CLI** | `npm install -g @pullbase/cli` |
| 🌐 **API** | Open REST API — no auth required for read operations |

## Tech Stack

- **Frontend**: React 19, Vite 7, TypeScript, Tailwind CSS v4, shadcn/ui
- **Wallet**: wagmi v2 + RainbowKit v2 (Base Mainnet)
- **Storage**: IPFS via Pinata — all model metadata is content-addressed
- **Chain**: Base L2 — ERC-721 `ModelRegistry` at `0x82CeCf8D6Cf58e369C783A7BB22aA1A19c471fCa`
- **State**: TanStack Query v5
- **Routing**: Wouter

## Getting Started

```bash
git clone https://github.com/pullbase-dev/pullbase.git
cd pullbase
npm install
cp .env.example .env
# fill in VITE_API_URL
npm run dev
# open http://localhost:3000
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Backend API base URL (e.g. `https://api.pullbase.net`) |
| `VITE_WALLETCONNECT_PROJECT_ID` | Optional | WalletConnect project ID |
| `PORT` | Optional | Dev server port (default: 3000) |

## Build

```bash
npm run build   # output → dist/
npm run serve   # preview built output
```

## Project Structure

```
src/
├── components/        Reusable UI components (shadcn/ui + custom)
├── pages/             Route pages
│   ├── models/        Model listing + detail
│   ├── datasets/      Dataset listing + detail
│   ├── agents/        AI agent pages
│   ├── organizations/
│   └── publish.tsx    Publish wizard (IPFS + on-chain mint)
├── lib/
│   ├── api-client/    Auto-generated REST API client (orval/openapi)
│   └── openai-react/  OpenAI helpers
└── hooks/             Custom React hooks
```

## Related Repos

| Repo | Description |
|---|---|
| [pullbase-api](https://github.com/pullbase-dev/pullbase-api) | Express 5 REST API + PostgreSQL |
| [pullbase-cli](https://github.com/pullbase-dev/pullbase-cli) | CLI npm package |
| [pullbase-tests](https://github.com/pullbase-dev/pullbase-tests) | Playwright e2e tests |

## Contributing

1. Fork the repo
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

## License

MIT © [PullBase](https://pullbase.net)
