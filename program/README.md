# Suvivour program

Suvivour settles parimutuel markets about whether a Solana pool has at least a specified USD liquidity threshold at expiry. Stakes are classic SPL Token sUSDC base units (six decimals). Liquidity measurements and thresholds are integer USD cents. The program rejects the mainnet USDC mint and requires a six-decimal mint without a freeze authority.

## Accounts

| Account | Address and role |
| --- | --- |
| Config | PDA `["config"]`. Stores admin, resolver, agent, settlement mint, agent market cap, fee basis points, and pause state. |
| Market | PDA `["market", pool_address, market_nonce.to_le_bytes()]`. Stores threshold, expiration, both side totals, terminal status, and resolution evidence. |
| Vault | SPL token account PDA `["vault", market]`. Its token authority is the market PDA. |
| Position | PDA `["position", market, user]`. Holds the user's two stakes and claim flag. |
| Fee vault | SPL token account PDA `["fees"]`. Its token authority is the config PDA. |

Pool addresses are the raw 32 public-key bytes and the nonce is an eight-byte little-endian integer. The pool address identifies the subject of the market. The program does not read the DEX account at settlement.

## Instructions

| Instruction | Behavior |
| --- | --- |
| `initialize_config` | The deployment's upgrade authority initializes the singleton once. Pass zero fee basis points for the default no-fee market. |
| `create_market` | Admin or agent creates a market with an expiry from five minutes through 30 days in the future. |
| `place_bet` | A signer escrows a positive stake before expiry. Agent bets are capped across both sides. |
| `resolve` | Resolver submits the observed liquidity and snapshot hash at or after expiry. An observation equal to the threshold resolves to SURVIVES. |
| `claim` | Each position claims once after resolution or void. A loser can finalize its claim with a zero payout. |
| `void_market` | Admin or resolver can void a still-open market at or after expiry plus 48 hours. |
| `set_paused` | Admin gates creation and betting. Resolution, voiding, and claims remain available. |
| `withdraw_fees` | Admin can withdraw accrued fees to an admin-owned token account of the configured mint. The fee vault is separate from market escrow. |

A winner gets its winning stake plus its floored pro-rata portion of the losing pool, less a fee on that profit. Voids and markets with no winning stake refund both sides in full, without fees. Integer division can leave rounding dust in escrow. The program has no vault sweep or account closing instruction. Direct token transfers to a vault do not affect payouts.

The program emits `MarketCreated`, `BetPlaced`, `MarketResolved`, `Claimed`, and `MarketVoided`.

## Trust model

The resolver is a trusted signer. It chooses the CoinGecko response that represents liquidity at expiry and converts `reserve_in_usd` to cents. It publishes the exact raw JSON bytes and submits their SHA-256 digest with the observed amount. Anyone can hash the published bytes, compare the result to the stored 32-byte digest, and check the observation and threshold. A matching hash establishes that the bytes match the receipt. The program cannot independently verify the bytes came from CoinGecko or were fetched at expiry. The upgrade authority can change program behavior, and the devnet mint authority can mint test tokens.

## Build, test, and devnet

From the repository root, run `pnpm install`. Then from `program/`:

```bash
anchor build
anchor test --skip-build --skip-deploy --skip-local-validator
```

The suite executes the compiled SBF program under LiteSVM, including real classic SPL Token CPIs and Clock changes. The generated Anchor JSON and TypeScript IDL are exported by `@suvivour/core` alongside the program ID. After an interface change, refresh the artifacts in `packages/core/src/idl/` from `program/target/idl/` and `program/target/types/`.

The public devnet addresses are in [devnet.json](./devnet.json). sUSDC is the project's name for its devnet test mint. The classic SPL mint does not carry a token-metadata label. To create a fresh test mint, run `bash scripts/create-susdc.sh` and update the public mint address for that deployment. To distribute the listed sUSDC, run `bash scripts/faucet.sh <wallet> <whole-sUSDC-amount>` with the configured mint-authority wallet. Both scripts target devnet.

For a new deployment, use the ignored program keypair matching `declare_id!` and `Anchor.toml`. Run `anchor deploy --provider.cluster devnet` with a funded devnet CLI wallet. The deployment's upgrade authority must initialize config with the intended resolver, agent, cap, and devnet sUSDC mint before creating markets.
