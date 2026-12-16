# Suvivour

A Solana pool survival prediction market — bet on which long-tail pools survive. Built for the CoinGecko x Superteam "Long Tail" hackathon (Trading & Financial Markets track).

- **Live app (Solana devnet):** https://suvivour.cfd
- **Demo video:** https://youtu.be/vOMooP2PRIQ

## How CoinGecko API is used

CoinGecko onchain data is the only market data source. Everything Suvivour shows, scores and settles comes from it.

| Endpoint | Used for |
| --- | --- |
| `/onchain/networks/solana/new_pools` | Discovering new Solana pools every 15 minutes |
| `/onchain/networks/solana/pools/{address}` | Liquidity, volume and price snapshots: the score inputs and the settlement reading |
| `/onchain/networks/solana/pools/{address}/trades` | Buy/sell activity in the score |
| `/onchain/networks/solana/tokens/{address}/info` | Mint and freeze authorities, GT score |
| `/onchain/networks/solana/tokens/{address}/top_holders` | Holder concentration in the score |

Every raw response is stored in Supabase with the SHA-256 of its exact bytes, so any score or settlement can be traced back to the CoinGecko payload behind it. A shared daily budget keeps the workers under the plan's request limit. CoinGecko is credited wherever its data appears.

## How Solana is used

- **Anchor program on devnet** (`program/`): creates one parimutuel market per pool (▲ SURVIVES / ▼ DIES), takes bets, resolves, pays claims, and can void a market.
- **Test token:** bets use sUSDC, a devnet SPL token with an in-app faucet. Nothing has real value.
- **Wallets:** users connect a Solana wallet and sign `place_bet` and `claim` themselves.
- **Settlement receipts:** the resolver writes the outcome on-chain with the SHA-256 of the deciding CoinGecko snapshot; `/receipts/<market>` lets anyone recompute it.
- **Solana Actions / Blinks:** `/api/actions/bet` lets people bet from a Blink.
- **Onchain data:** the pools themselves are Solana DEX and launchpad pools read through CoinGecko's Solana network.

## Built during the hackathon

The whole project was started on 9 December 2026 and built during the hackathon.

## Folder map

| Path             | What                                                          |
| ---------------- | ------------------------------------------------------------- |
| `app/`           | Next.js 15 frontend: pools feed, markets, receipts, portfolio |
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

Run ingestion once, or continuously every fifteen minutes:

```bash
pnpm ingest
pnpm ingest --loop
```

The ingestor uses the service-role key and is server-only. It stores every API payload in a `jsonb` raw column together with the SHA-256 of the exact `JSON.stringify` representation supplied to Supabase, then stores extracted query columns alongside it.

Apply `0003_token_snapshot_history.sql` before running the token refresh worker. It retains token observations at discovery and around one, six, and 24 hours after discovery. An empty response becomes eligible for retry after one hour or at the next milestone. The worker makes at most 200 CoinGecko requests per run, including retries, prioritizing open-market pools when market status is available, then higher-liquidity pools.

Apply `0004_ingestor_api_budget.sql` before running ingestion. Supabase tracks request attempts across ingestor processes and restarts, including retries. Each run logs the UTC date and daily count. At 25,000 attempts, loop mode pauses until the next UTC day.

## How the score works

Apply `supabase/migrations/0002_scores.sql` to the same Supabase project before persisting scores. Run `pnpm score` to score pools first seen in the past eight days when their stored evidence or weights version changes. Use `pnpm score --pool <address>` for a single pool, or add `--preview` to calculate from stored snapshots without writing a score.

The rules start at 55% and add the adjustments below in percentage points. An unknown factor costs 1.5 points, and the result is clamped to 2–98%. Known values outside the listed conditions have zero impact. This is an uncalibrated screening estimate independent of a specific liquidity threshold or settlement horizon.

Under `rules-v3`, measured liquidity below $100 sets survival to the 2% floor. Missing liquidity still receives the uncertainty penalty. A liquidity drop of at least 80% caps survival at 10%.

| Factor                       | Adjustment                                                                            | CoinGecko field                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Liquidity USD                | Log-scaled between USD anchors $100 (−30), $1k (−18), $10k (−5), $50k (0), $100k (+2) | Pool `data.attributes.reserve_in_usd`                                                                           |
| Locked liquidity             | −14 below 20%, +12 at 70% or above                                                    | Pool `data.attributes.locked_liquidity_percentage`                                                              |
| Mint authority               | −20 if active                                                                         | Token info `data.attributes.mint_authority`                                                                     |
| Freeze authority             | −16 if active                                                                         | Token info `data.attributes.freeze_authority`                                                                   |
| Top-ten holder concentration | −16 above 60%                                                                         | Top holders `data.attributes.holders[]` ranks 1–10, summed by `percentage`                                      |
| GeckoTerminal score          | +8 at 75 or above                                                                     | Token info `data.attributes.gt_score`                                                                           |
| Buy/sell ratio               | −8 below 0.7                                                                          | Pool `data.attributes.transactions.h24.buys` and `sells`, using `(buys + 1) / (sells + 1)` when activity exists |
| 24h volume                   | 0                                                                                     | Pool `data.attributes.volume_usd.h24`                                                                           |
| Pool age                     | 0                                                                                     | Pool `data.attributes.pool_created_at` compared with the snapshot fetch time                                    |
| Liquidity trend              | −25 at −50% or below, −13 at −20% or below, +10 at +20% or above                      | Earliest and latest pool `data.attributes.reserve_in_usd`                                                       |

The trades feed is cursor-paginated. The scorer uses the pool detail's rolling totals for 24-hour measures and tracks the latest trade snapshot when checking for fresh evidence. A holder list missing any of ranks 1–10 leaves concentration unknown. Trend records both source snapshot IDs.

For an optional LLM memo, set `LLM_PROVIDER=openai` and `OPENAI_API_KEY` in the local `.env`. Set `LLM_MODEL` to override the default. The model receives only factors, and the verifier renders numbers from factor tokens. A second invalid response or provider failure falls back to a deterministic template with an LP risk line.

## Devnet market automation

Apply Supabase migrations through `0005_markets.sql` before starting the agent or resolver. Use the local `.env` to set the devnet RPC, Supabase service role, CoinGecko credentials, and the existing `AGENT_KEYPAIR_PATH` and `RESOLVER_KEYPAIR_PATH`. Both role wallets need devnet SOL and the agent needs sUSDC in its associated token account.

```bash
pnpm agent                  # one run
pnpm agent --loop           # every 15 minutes
pnpm agent --include-7d     # opt in to the seven-day horizon
pnpm resolve --loop         # every two minutes
pnpm verify <market-pubkey>
pnpm workers                # ingest, score and agent every 15 minutes, resolver every two
```

The agent requires a score younger than 30 minutes that cites the latest stored liquidity snapshot, with more than $1,000 in that snapshot. It sets the threshold at **half of that liquidity, rounded to the nearest USD cent**. Each market asks whether the pool will keep at least half its liquidity. By default it creates one-hour and 24-hour markets. Supabase reserves capacity before submission so a pool has at most one active market per horizon and at most 15 markets are active overall. An agent run opens up to three. Creation and both seed bets are atomic. The agent uses 20 sUSDC total, split by the score's survival odds, subject to its on-chain stake cap.

The resolver uses the first successful observation it stores at or after expiry. A reading equal to the threshold resolves to SURVIVES. If the feed still cannot supply liquidity 48 hours after expiry, the resolver can void the market. Exhausting the shared 25,000-request UTC budget defers the fetch. It does not trigger a void. Delayed observations carry their actual fetch time.

Supabase stores the parsed JSON for queries and the exact response text for hashing, since JSONB can reorder keys and normalize whitespace. The hash is SHA-256 of the response text bytes. The verifier compares the recomputed hash, observed liquidity, and outcome with the on-chain receipt. It cannot prove when CoinGecko itself measured the pool. The resolver remains a trusted signer.

## Frontend (`app/`)

![Pools feed](docs/screenshots/feed.png)

| Market page                                 | Receipt                                  |
| ------------------------------------------- | ---------------------------------------- |
| ![Market page](docs/screenshots/market.png) | ![Receipt](docs/screenshots/receipt.png) |

| Portfolio                                    | Market on a phone                                       |
| -------------------------------------------- | ------------------------------------------------------- |
| ![Portfolio](docs/screenshots/portfolio.png) | ![Market on mobile](docs/screenshots/market-mobile.png) |

Screens:

- **`/` Pools feed.** Freshly scored pools with liquidity, a 24h liquidity sparkline, survival odds and open markets. It's sortable, filterable by "has market", and refreshes every 60s.
- **`/market/[marketPubkey]` Market.** The question, a countdown, agent opening odds vs crowd odds from vault totals, a liquidity chart with the threshold line, a memo whose numbers link to their CoinGecko snapshots, risk factors, a bet panel with parimutuel payout estimates, a "Hedge my LP" helper, and after resolution an outcome banner, claim button and receipt link.
- **`/receipts/[marketPubkey]` Receipt.** Outcome, threshold, observed liquidity, resolve transaction and the three hashes. The "✓ Hash verified" badge is computed server-side by re-hashing the stored raw CoinGecko JSON.
- **`/portfolio` Positions.** Open, claimable and settled positions for the connected wallet, with Claim. `?wallet=<address>` shows any wallet read-only.
- **Faucet.** "Get 100 test sUSDC" in the header (`POST /api/faucet`). Limited to once per wallet per 24h, devnet only. It also tops up 0.02 devnet SOL for empty wallets so they can pay fees.

Extras:

- `GET /api/survival/[poolAddress]` returns `{ odds, crowdOdds, memo, sources, marketPubkey }`, cached for 60s with open CORS.
- A Solana Action / Blink at `/actions.json` and `/api/actions/bet/[marketPubkey]` to bet ▲ SURVIVES or ▼ DIES from any Blink client.

### Run it locally

```bash
pnpm install
cp .env.example .env   # fill SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY; optionally the faucet keypair
pnpm dev               # http://localhost:3000
```

The app reads the repo-root `.env` (linked into `app/` on `dev` and `build`). The Supabase service-role key is used only in server components and API routes. Browser code talks to devnet through `NEXT_PUBLIC_SOLANA_RPC_URL`. Use Phantom or Solflare set to **devnet**.

Checks:

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @suvivour/app build
```

Deploying: see [docs/deploy-vercel.md](docs/deploy-vercel.md) for project settings and which env vars stay server-only.

## Routes

`/` is the landing page. The app lives at `/pools` (feed), `/insights` (survival by launchpad), `/market/[pubkey]`, `/portfolio` and `/receipts/[pubkey]`. User docs live at `/docs`: quickstart, scoring, markets, payouts (with a calculator), resolution, API & Blinks, and FAQ.

## Survival by launchpad (`/insights`)

For every launchpad with at least 10 tracked pools, the share of pools still above $100 liquidity 1h, 6h and 24h after first seen, from the stored CoinGecko snapshots. Each horizon uses the reading closest to that time (within ±50% of it) and only counts pools old enough for the whole window. Horizons with fewer than 10 readings show "not enough data".

Known limitation: the ingestor snapshots higher-liquidity pools more often, so pools that drain early are under-sampled at 6h and 24h, and later-horizon survival is likely overstated. The page says so in its method note.

## Design

Brand colours are brown `#8D6346`, lime `#C6F91F` and lavender `#C8BCDC`; every other shade is a mix of them. Tokens live in `app/app/globals.css`, and the original logo is in `assets/suvivour-logo.png`.

Rules the design follows:

- **Three colours only.** Lavender page and cards, dark brown text, lime for buttons and ▲ highlights (deepened to a lime-black where lime would be text on lavender). No other hues.
- **Colour never stands alone.** Odds always pair colour with ▲ SURVIVES / ▼ DIES.
- **Ovo for headlines, Mulish for UI.** Ovo has no italic or bold, so it is never faked: where a reference uses an italic accent word, Suvivour uses a muted second line instead.
- **Dark sections are brown-black, not grey.** The landing page alternates them (`.theme-dark`) with lavender ones.
- **Real numbers or a label.** Landing figures come from live devnet data; anything illustrative is marked "example".
- **Motion is optional.** Scroll reveals, count-ups and the hero video all fall back to still versions under reduced motion.

The hero cross-fades four graded city clips at dusk (`app/public/hero/`, Pexels free licence, credits in `CREDITS.md`), with 720px versions for phones.

## Roadmap

Suvivour today is a working devnet product: CoinGecko data in, survival odds
and grounded memos out, parimutuel markets that open, seed and settle on their
own, and a receipt for every resolution. Here's what comes next.

### Next (weeks 1–4 after the hackathon)

- **Trust-minimised settlement.** Replace the trusted resolver with a
  Switchboard On-Demand feed that fetches `reserve_in_usd` from CoinGecko, so
  settlement no longer depends on one signer. Snapshot hashes stay as an
  extra audit trail.
- **Calibrated scoring.** Tune the rules-based weights against the backtest
  and live outcomes, and publish a calibration chart (predicted vs actual
  survival) on the site.
- **LP hedge sizing.** Read a user's Meteora DLMM/DAMM position and suggest
  the DIES amount that offsets their loss if the pool dies.
- **Embeddable risk score.** A stable public API and widget so wallets,
  screeners and LP dashboards can show Suvivour odds next to any Solana pool.

### Later (1–3 months)

- **Mainnet launch** with real USDC, after an independent audit of the program.
- **More market types:** custom thresholds and horizons, and markets on
  liquidity _recovery_ for pools that are already falling.
- **Agent improvements:** smarter market selection, dynamic seeding based on
  crowd disagreement, and a public track record of the agent's own P&L.
- **Distribution:** Blinks for one-tap betting from X, Telegram and Discord,
  and alerts when a pool you hold drops below a survival threshold.

### Vision

A shared, money-backed rug-risk layer for the long tail of Solana. Any app
that lists a new pool (launchpads, LP vaults, and long-tail perps venues like
Percolator) can ask one question before trusting it: _will this pool still be
here next week?_
