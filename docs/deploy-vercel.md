# Deploying the app to Vercel

The frontend in `app/` deploys as a standard Next.js project. The workers keep running elsewhere (a VM or a
scheduled job); Vercel only serves pages and API routes.

## Project settings

| Setting          | Value                                     |
| ---------------- | ----------------------------------------- |
| Root directory   | `app`                                     |
| Framework preset | Next.js                                   |
| Install command  | `cd .. && pnpm install --frozen-lockfile` |
| Build command    | `pnpm build`                              |
| Node.js          | 20 or newer                               |

Enable "Include files outside the root directory" so `packages/core` is part of the build.
`app/scripts/link-env.mjs` is a no-op on Vercel: there is no root `.env`, and Vercel injects env vars directly.

## Environment variables

| Variable                        | Scope       | Notes                                                                                                             |
| ------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`                  | Server only | Project URL.                                                                                                      |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server only | Secret. Read only by server components and API routes. Never prefix with `NEXT_PUBLIC_`.                          |
| `SOLANA_RPC_URL`                | Server only | Devnet RPC for server reads, the faucet and Blink transactions. A dedicated devnet RPC avoids public rate limits. |
| `FAUCET_MINT_AUTHORITY_KEYPAIR` | Server only | Secret. JSON secret-key array of the sUSDC mint authority. Leave blank to disable the faucet.                     |
| `NEXT_PUBLIC_SOLANA_RPC_URL`    | Public      | Devnet RPC the browser and wallet use. Must not contain a private API key.                                        |

Not needed by the app: `COINGECKO_*`, `RESOLVER_KEYPAIR_PATH`, `AGENT_KEYPAIR_PATH`, `OPENAI_API_KEY`, `LLM_*`.
Those belong to the workers. `FAUCET_MINT_AUTHORITY_KEYPAIR_PATH` is for local runs only.

## Safety checks

- The faucet refuses to run unless the RPC's genesis hash is devnet and the signer is the sUSDC mint authority.
- Only variables prefixed `NEXT_PUBLIC_` reach the browser bundle. After a build you can confirm the service key is
  absent with `grep -rF "$SUPABASE_SERVICE_ROLE_KEY" app/.next/static` (no output expected).
- The Blink (`/actions.json`, `/api/actions/bet/*`) and `/api/survival/*` send `Access-Control-Allow-Origin: *`.
  They only return public data and unsigned transactions.
