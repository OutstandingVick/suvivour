# Suvivour

A Solana pool survival prediction market — bet on which long-tail pools survive. Built for the CoinGecko x Superteam "Long Tail" hackathon.

## Folder map

| Path             | What                                                          |
| ---------------- | ------------------------------------------------------------- |
| `app/`           | Next.js 15 frontend (App Router, TypeScript, Tailwind)        |
| `program/`       | Anchor workspace with the `suvivour` program                  |
| `workers/`       | Background jobs: ingestor, scorer, resolver, backtest         |
| `packages/core/` | `@suvivour/core` — shared CoinGecko client, types, DB helpers |

## Setup

```bash
pnpm install
cp .env.example .env   # then fill in values
cd program && anchor build
```

Run the app with `pnpm dev`; run a worker with `pnpm ingest` / `score` / `resolve` / `backtest`.
