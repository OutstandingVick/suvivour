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

## Phase 1 data layer

Set the blank server-side values in `.env`; never expose the CoinGecko or Supabase service-role keys to browser code.

Apply `supabase/migrations/0001_init.sql` with the Supabase CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

Check all six CoinGecko endpoints against a current Solana pool and save the unmodified JSON responses under the ignored `workers/probe-output/` directory:

```bash
pnpm probe
```

The probe requires `COINGECKO_API_KEY`. It prints failures plainly and never substitutes sample values; successful raw responses also activate the live probe-fixture extraction test.

Run ingestion once, or continuously every ten minutes:

```bash
pnpm ingest
pnpm ingest --loop
```

The ingestor uses the service-role key and is server-only. It stores every API payload in a `jsonb` raw column together with the SHA-256 of the exact `JSON.stringify` representation supplied to Supabase, then stores extracted query columns alongside it.
