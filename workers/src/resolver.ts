import "dotenv/config";
import { parseArgs } from "node:util";
import { PublicKey } from "@solana/web3.js";
import {
  CoinGeckoClient,
  CoinGeckoHttpError,
  formatError,
  getSupabaseClient,
  sha256,
} from "@suvivour/core";
import { BudgetExhausted, BudgetUnavailable, readDailyCounter } from "./daily-budget";
import {
  bn,
  devnetMint,
  marketChain,
  marketSignature,
  roleSigner,
  sendMarketTransaction,
  type MarketChain,
} from "./market-chain";
import {
  getReceipt,
  getResolutionSnapshot,
  updateMarket,
  type MarketRow,
  type ReceiptRow,
} from "./market-db";
import { marketOutcome, usdCents, usdString } from "./market-rules";
import { observation, receiptEvidence } from "./receipt-evidence";
import { isEntryPoint, runLoop } from "./worker-loop";

const voidDelay = 48 * 60 * 60;
type MarketState = Awaited<ReturnType<MarketChain["program"]["account"]["market"]["fetch"]>>;

async function finish(chain: MarketChain, row: MarketRow, market: PublicKey, state: MarketState) {
  const market_pubkey = market.toBase58();
  const db = getSupabaseClient();
  const resolved_at = new Date(state.resolvedAt.toNumber() * 1000).toISOString();
  const voided = "voided" in state.status;
  const receipt = await getReceipt(market_pubkey);
  if (voided) {
    const resolve_tx = await marketSignature(chain, market, "voidMarket", row.resolve_tx);
    const { error } = await db.from("receipts").upsert(
      {
        market_pubkey,
        pool_address: row.pool_address,
        outcome: "voided",
        observed_liquidity_usd: null,
        snapshot_id: null,
        raw_sha256: null,
        observed_at: null,
        resolved_at,
        resolve_tx,
      },
      { onConflict: "market_pubkey" },
    );
    if (error) throw error;
    await updateMarket(row.id, { status: "voided", resolve_tx });
    console.log(
      JSON.stringify({ market: market_pubkey, outcome: "voided", signature: resolve_tx }),
    );
    return;
  }
  if (
    !("resolved" in state.status) ||
    !state.outcome ||
    !receipt?.snapshot_id ||
    !receipt.raw_sha256
  )
    throw new Error("Resolved market has no matching staged evidence");
  const hash = Buffer.from(state.snapshotHash).toString("hex");
  const outcome = "survives" in state.outcome ? "survives" : "dies";
  const cents = receiptEvidence(
    await getResolutionSnapshot(receipt.snapshot_id),
    row.pool_address,
    hash,
  );
  if (
    hash !== receipt.raw_sha256 ||
    cents !== usdCents(receipt.observed_liquidity_usd) ||
    state.observedLiquidityUsdCents.toString() !== cents.toString() ||
    outcome !== receipt.outcome
  )
    throw new Error("Resolved on-chain evidence differs from the staged receipt");
  const resolve_tx = await marketSignature(chain, market, "resolve", row.resolve_tx);
  const { error } = await db
    .from("receipts")
    .update({ resolved_at, resolve_tx })
    .eq("market_pubkey", market_pubkey);
  if (error) throw error;
  await updateMarket(row.id, { status: "resolved", resolve_tx });
  console.log(
    JSON.stringify({
      market: market_pubkey,
      outcome,
      observedUsd: usdString(cents),
      hash,
      signature: resolve_tx,
    }),
  );
}

async function fetchObservation(client: CoinGeckoClient, pool: string) {
  try {
    const result = await client.getPool(pool);
    const cents = observation(result.raw, pool);
    return cents === null ? null : { result, cents };
  } catch (error) {
    if (error instanceof BudgetExhausted || error instanceof BudgetUnavailable) throw error;
    if (
      error instanceof CoinGeckoHttpError &&
      error.status !== 404 &&
      error.status !== 429 &&
      error.status < 500
    )
      throw error;
    console.error(`CoinGecko observation unavailable for ${pool}: ${formatError(error)}`);
    return null;
  }
}

async function stageReceipt(
  row: MarketRow,
  market: string,
  threshold: bigint,
  observed: NonNullable<Awaited<ReturnType<typeof fetchObservation>>>,
) {
  const db = getSupabaseClient();
  const { result, cents } = observed;
  if (Date.parse(result.fetchedAt) < Date.parse(row.expiry_at))
    throw new Error("Observation predates expiry");
  const raw_sha256 = sha256(result.rawText);
  const { data: snapshot_id, error: snapshotError } = await db.rpc(
    "save_suvivour_receipt_snapshot",
    {
      p_pool: row.pool_address,
      p_endpoint: result.endpoint,
      p_fetched_at: result.fetchedAt,
      p_raw_text: result.rawText,
      p_sha: raw_sha256,
      p_liquidity: usdString(cents),
    },
  );
  if (snapshotError) throw snapshotError;
  const { error } = await db.from("receipts").upsert(
    {
      market_pubkey: market,
      pool_address: row.pool_address,
      outcome: marketOutcome(cents, threshold),
      observed_liquidity_usd: usdString(cents),
      snapshot_id,
      raw_sha256,
      observed_at: result.fetchedAt,
    },
    { onConflict: "market_pubkey", ignoreDuplicates: true },
  );
  if (error) throw error;
  const receipt = await getReceipt(market);
  if (!receipt) throw new Error("Staged receipt is missing");
  return receipt;
}

async function settle(
  chain: MarketChain,
  client: CoinGeckoClient,
  signer: ReturnType<typeof roleSigner>,
  row: MarketRow,
) {
  if (!row.market_pubkey) throw new Error("Open market is missing its address");
  const market = new PublicKey(row.market_pubkey);
  const pool = new PublicKey(row.pool_address);
  if (!chain.market(pool, row.market_nonce).equals(market)) throw new Error("Market PDA mismatch");
  const state = await chain.program.account.market.fetch(market, "confirmed");
  const threshold = usdCents(row.threshold_usd);
  if (
    threshold === null ||
    threshold.toString() !== state.thresholdUsdCents.toString() ||
    !pool.equals(state.poolAddress) ||
    Date.parse(row.expiry_at) !== state.expiryTs.toNumber() * 1000
  )
    throw new Error("Stored market terms differ from on-chain terms");
  if (!("open" in state.status)) {
    await finish(chain, row, market, state);
    return;
  }
  const now = Math.floor(Date.now() / 1000);
  const expiredAt = state.expiryTs.toNumber();
  if (now < expiredAt) return;
  let receipt: ReceiptRow | null = await getReceipt(row.market_pubkey);
  if (!receipt) {
    const observed = await fetchObservation(client, row.pool_address);
    if (observed) receipt = await stageReceipt(row, row.market_pubkey, threshold, observed);
    else if (now < expiredAt + voidDelay) return;
  }
  const latest = await chain.program.account.market.fetch(market, "confirmed");
  if (!("open" in latest.status)) {
    await finish(chain, row, market, latest);
    return;
  }
  let instruction;
  if (receipt) {
    if (
      !receipt.snapshot_id ||
      !receipt.raw_sha256 ||
      !receipt.observed_at ||
      Date.parse(receipt.observed_at) < expiredAt * 1000
    )
      throw new Error("Staged evidence is incomplete");
    const cents = receiptEvidence(
      await getResolutionSnapshot(receipt.snapshot_id),
      row.pool_address,
      receipt.raw_sha256,
    );
    const outcome = marketOutcome(cents, threshold);
    if (outcome !== receipt.outcome || cents !== usdCents(receipt.observed_liquidity_usd))
      throw new Error("Staged evidence contradicts the proposed settlement");
    instruction = await chain.program.methods
      .resolve(outcome === "survives" ? { survives: {} } : { dies: {} }, bn(cents), [
        ...Buffer.from(receipt.raw_sha256, "hex"),
      ])
      .accountsStrict({ market, config: chain.config, resolver: signer.publicKey })
      .instruction();
  } else {
    instruction = await chain.program.methods
      .voidMarket()
      .accountsStrict({ market, config: chain.config, authority: signer.publicKey })
      .instruction();
  }
  const signature = await sendMarketTransaction(chain, signer, [instruction], (resolve_tx) =>
    updateMarket(row.id, { resolve_tx }),
  );
  await finish(
    chain,
    { ...row, resolve_tx: signature },
    market,
    await chain.program.account.market.fetch(market, "confirmed"),
  );
}

export async function resolverOnce() {
  const { data, error } = await getSupabaseClient()
    .from("markets")
    .select("*")
    .eq("status", "open")
    .lte("expiry_at", new Date().toISOString())
    .order("expiry_at")
    .returns<MarketRow[]>();
  if (error) throw new Error(`Read markets (requires 0005_markets.sql): ${formatError(error)}`);
  if (!data.length) {
    console.log("resolver due=0");
    return;
  }
  const chain = await marketChain();
  const signer = roleSigner("RESOLVER");
  const config = await chain.program.account.config.fetch(chain.config, "confirmed");
  if (!config.resolver.equals(signer.publicKey) || !config.usdcMint.equals(devnetMint))
    throw new Error("Resolver signer or sUSDC mint does not match the devnet config");
  const client = new CoinGeckoClient({
    fetch: async (input, init) => {
      if (!(await readDailyCounter(true)).allowed) throw new BudgetExhausted();
      return fetch(input, init);
    },
  });
  let errors = 0;
  for (const row of data) {
    try {
      await settle(chain, client, signer, row);
    } catch (error) {
      if (error instanceof BudgetExhausted) {
        console.log(error.message);
        continue;
      }
      errors++;
      console.error(`settle ${row.market_pubkey}: ${formatError(error)}`);
    }
  }
  console.log(`resolver due=${data.length} errors=${errors}`);
  if (errors) process.exitCode = 1;
}

if (isEntryPoint(import.meta.url)) {
  const { values } = parseArgs({ options: { loop: { type: "boolean" } } });
  void runLoop(resolverOnce, 2 * 60_000, Boolean(values.loop));
}
