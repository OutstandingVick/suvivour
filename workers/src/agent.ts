import "dotenv/config";
import { parseArgs } from "node:util";
import { PublicKey } from "@solana/web3.js";
import { getAccount } from "@solana/spl-token";
import { formatError, getSupabaseClient } from "@suvivour/core";
import {
  bn,
  devnetMint,
  marketChain,
  marketSignature,
  programIds,
  roleSigner,
  sendMarketTransaction,
  type MarketChain,
} from "./market-chain";
import { updateMarket, type MarketRow } from "./market-db";
import {
  activeKey,
  candidates,
  horizonSeconds,
  marketSeed,
  maxOpenMarkets,
  maxOpenPerRun,
  splitSeed,
  stakeUnits,
  usdCents,
  usdString,
  type Horizon,
} from "./market-rules";
import { isEntryPoint, runLoop } from "./worker-loop";

interface ScoreRow {
  id: string;
  pool_address: string;
  created_at: string;
  survival_probability: number;
  factors: Array<{ name: string; value: unknown; sourceSnapshotId: string | null }> | null;
}

function report(row: MarketRow, market: PublicKey, signature: string) {
  console.log(
    JSON.stringify({
      market: market.toBase58(),
      pool: row.pool_address,
      thresholdUsd: row.threshold_usd,
      horizon: row.horizon,
      expiry: row.expiry_at,
      odds: row.opening_odds,
      seed: { survives: row.seed_survives, dies: row.seed_dies },
      signature,
    }),
  );
}

async function openMarket(
  chain: MarketChain,
  signer: ReturnType<typeof roleSigner>,
  row: MarketRow,
) {
  const pool = new PublicKey(row.pool_address);
  const market = chain.market(pool, row.market_nonce);
  const marketPubkey = market.toBase58();
  if (row.market_pubkey && row.market_pubkey !== marketPubkey)
    throw new Error("Market PDA mismatch");
  const expiry = Math.floor(Date.parse(row.expiry_at) / 1000);
  const threshold = usdCents(row.threshold_usd);
  if (threshold === null || !Number.isFinite(expiry))
    throw new Error("Invalid stored market terms");
  const state = await chain.program.account.market.fetchNullable(market, "confirmed");
  if (state) {
    if (
      !state.poolAddress.equals(pool) ||
      state.expiryTs.toNumber() !== expiry ||
      state.thresholdUsdCents.toString() !== threshold.toString()
    )
      throw new Error("Stored market terms differ from on-chain terms");
    const signature = await marketSignature(chain, market, "createMarket", row.create_tx);
    await updateMarket(row.id, {
      market_pubkey: marketPubkey,
      create_tx: signature,
      status: "open",
    });
    report(row, market, signature);
    return false;
  }
  if (expiry <= Math.floor(Date.now() / 1000) + 300) {
    const finalized = await chain.program.account.market.fetchNullable(market, "finalized");
    if (!finalized && expiry <= Math.floor(Date.now() / 1000))
      await updateMarket(row.id, { status: "failed" });
    return false;
  }
  await updateMarket(row.id, { market_pubkey: marketPubkey });
  const token = chain.userToken(signer.publicKey);
  const vault = chain.vault(market);
  const instructions = [
    await chain.program.methods
      .createMarket(pool, bn(row.market_nonce), bn(threshold), bn(expiry))
      .accountsStrict({
        creator: signer.publicKey,
        config: chain.config,
        usdcMint: devnetMint,
        market,
        vault,
        ...programIds,
      })
      .instruction(),
  ];
  for (const [side, seed] of [
    [{ survives: {} }, row.seed_survives],
    [{ dies: {} }, row.seed_dies],
  ] as const) {
    instructions.push(
      await chain.program.methods
        .placeBet(side, bn(Math.round(Number(seed) * stakeUnits)))
        .accountsStrict({
          user: signer.publicKey,
          config: chain.config,
          market,
          vault,
          usdcMint: devnetMint,
          position: chain.position(market, signer.publicKey),
          userToken: token,
          ...programIds,
        })
        .instruction(),
    );
  }
  const signature = await sendMarketTransaction(chain, signer, instructions, (create_tx) =>
    updateMarket(row.id, { create_tx }),
  );
  await updateMarket(row.id, { status: "open", create_tx: signature });
  report(row, market, signature);
  return true;
}

async function freshScores(after: string): Promise<ScoreRow[]> {
  const db = getSupabaseClient();
  const scores: ScoreRow[] = [];
  for (let offset = 0; ; offset += 200) {
    const { data, error } = await db
      .from("scores")
      .select("id,pool_address,created_at,survival_probability,factors")
      .gt("created_at", after)
      .not("survival_probability", "is", null)
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 199)
      .returns<ScoreRow[]>();
    if (error) throw error;
    scores.push(...data);
    if (data.length < 200) return scores;
  }
}

export async function agentOnce(horizons: Horizon[] = ["1h", "24h"]) {
  const db = getSupabaseClient();
  const { data, error } = await db
    .from("markets")
    .select("*")
    .in("status", ["open", "pending"])
    .order("created_at")
    .returns<MarketRow[]>();
  if (error) throw new Error(`Read markets (requires 0005_markets.sql): ${formatError(error)}`);
  const now = Date.now();
  const active = new Set(data.map((row) => activeKey(row.pool_address, row.horizon)));
  const scores =
    data.length >= maxOpenMarkets
      ? []
      : await freshScores(new Date(now - 30 * 60_000).toISOString());
  const queue = candidates(
    scores.map((score) => ({
      ...score,
      survival_probability: Number(score.survival_probability),
      liquidity: score.factors?.find((factor) => factor.name === "liquidityUsd")?.value,
    })),
    active,
    horizons,
    now,
  );
  const pending = data.filter((row) => row.status === "pending");
  if (!pending.length && !queue.length) {
    console.log("agent opened=0 (no eligible markets)");
    return;
  }
  const chain = await marketChain();
  const signer = roleSigner("AGENT");
  const config = await chain.program.account.config.fetch(chain.config, "confirmed");
  if (!config.agent.equals(signer.publicKey) || !config.usdcMint.equals(devnetMint))
    throw new Error("Agent signer or sUSDC mint does not match the devnet config");
  if (config.paused) {
    console.log("agent opened=0 (program paused)");
    return;
  }
  const cap = BigInt(config.agentMaxStakePerMarket.toString());
  let opened = 0;
  for (const row of pending.slice(0, maxOpenPerRun)) {
    if (await openMarket(chain, signer, row)) opened++;
  }
  let reserved = 0;
  for (const { score, horizon } of queue) {
    if (opened >= maxOpenPerRun || data.length + reserved >= maxOpenMarkets) break;
    const { data: latest, error: latestError } = await db
      .from("snapshots")
      .select("id,liquidity_usd")
      .eq("pool_address", score.pool_address)
      .eq("endpoint", `/onchain/networks/solana/pools/${score.pool_address}`)
      .order("fetched_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latestError) throw latestError;
    const liquidityFactor = score.factors?.find((factor) => factor.name === "liquidityUsd");
    if (!latest || latest.id !== liquidityFactor?.sourceSnapshotId) continue;
    const threshold = usdCents(latest?.liquidity_usd, 2n);
    if (threshold === null || Number(latest?.liquidity_usd) <= 1_000) continue;
    const seed = splitSeed(score.survival_probability, cap);
    const [token, sol] = await Promise.all([
      getAccount(chain.connection, chain.userToken(signer.publicKey)),
      chain.connection.getBalance(signer.publicKey),
    ]);
    if (token.amount < BigInt(marketSeed) || sol === 0)
      throw new Error("Agent needs devnet SOL and 20 sUSDC");
    const expiry = Math.floor(Date.now() / 1000) + horizonSeconds[horizon];
    const { data: row, error: reserveError } = await db
      .rpc("reserve_suvivour_market", {
        p_pool: score.pool_address,
        p_horizon: horizon,
        p_threshold: usdString(threshold),
        p_expiry: new Date(expiry * 1000).toISOString(),
        p_odds: score.survival_probability,
        p_score: score.id,
        p_survives: seed.survives / stakeUnits,
        p_dies: seed.dies / stakeUnits,
      })
      .maybeSingle<MarketRow>();
    if (reserveError) throw reserveError;
    if (!row) continue;
    reserved++;
    if (await openMarket(chain, signer, row)) opened++;
  }
  console.log(`agent opened=${opened}`);
}

if (isEntryPoint(import.meta.url)) {
  const { values } = parseArgs({
    options: { loop: { type: "boolean" }, "include-7d": { type: "boolean" } },
  });
  void runLoop(
    () => agentOnce(values["include-7d"] ? ["1h", "24h", "7d"] : ["1h", "24h"]),
    15 * 60_000,
    Boolean(values.loop),
  );
}
