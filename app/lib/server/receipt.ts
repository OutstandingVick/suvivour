import "server-only";
import { marketOutcome, receiptEvidence, sha256, usdCents } from "@suvivour/core";
import { fetchMarketState, type MarketState } from "./onchain";
import { getReceiptRow, getResolutionSnapshot } from "./data";

export type Verification =
  | { status: "verified"; computedHash: string }
  | { status: "mismatch"; computedHash: string | null; reason: string }
  | { status: "unavailable"; reason: string };

/** Re-hash the stored CoinGecko bytes and compare with the receipt and the on-chain hash. */
export async function loadVerifiedReceipt(marketPubkey: string) {
  const receipt = await getReceiptRow(marketPubkey);
  if (!receipt) return null;
  const [state, snapshot] = await Promise.all([
    fetchMarketState(marketPubkey).catch(() => null),
    receipt.snapshot_id ? getResolutionSnapshot(receipt.snapshot_id) : Promise.resolve(null),
  ]);
  return { receipt, state, snapshot, verification: verify(receipt, state, snapshot) };
}

function verify(
  receipt: NonNullable<Awaited<ReturnType<typeof getReceiptRow>>>,
  state: MarketState | null,
  snapshot: Awaited<ReturnType<typeof getResolutionSnapshot>>,
): Verification {
  if (receipt.outcome === "voided")
    return { status: "unavailable", reason: "Market was voided; no observation." };
  if (!snapshot || !receipt.raw_sha256)
    return { status: "unavailable", reason: "Snapshot evidence is missing." };
  if (!state) return { status: "unavailable", reason: "Could not read the market from devnet." };
  const computedHash = snapshot.raw_text === null ? null : sha256(snapshot.raw_text);
  if (computedHash !== receipt.raw_sha256 || computedHash !== state.snapshotHash)
    return { status: "mismatch", computedHash, reason: "Hashes differ." };
  try {
    const cents = receiptEvidence(snapshot, receipt.pool_address, state.snapshotHash);
    const outcome = marketOutcome(cents, BigInt(state.thresholdUsdCents));
    if (
      cents.toString() !== state.observedLiquidityUsdCents ||
      cents !== usdCents(receipt.observed_liquidity_usd) ||
      outcome !== state.outcome ||
      outcome !== receipt.outcome
    )
      return {
        status: "mismatch",
        computedHash,
        reason: "Liquidity or outcome differs from the chain.",
      };
  } catch (error) {
    return { status: "mismatch", computedHash, reason: (error as Error).message };
  }
  return { status: "verified", computedHash };
}
