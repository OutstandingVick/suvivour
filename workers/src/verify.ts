import "dotenv/config";
import { PublicKey } from "@solana/web3.js";
import { formatError, sha256 } from "@suvivour/core";
import { marketChain } from "./market-chain";
import { getReceipt, getResolutionSnapshot } from "./market-db";
import { marketOutcome, usdCents, usdString } from "./market-rules";
import { receiptEvidence } from "./receipt-evidence";

async function main() {
  const input = process.argv[2];
  if (!input || process.argv.length !== 3) throw new Error("Usage: pnpm verify <market-pubkey>");
  const address = new PublicKey(input);
  const receipt = await getReceipt(address.toBase58());
  if (!receipt?.resolved_at || !receipt.resolve_tx)
    throw new Error("No finalized receipt for this market");
  if (receipt.outcome === "voided")
    throw new Error("Market was voided with no liquidity observation");
  if (!receipt.snapshot_id || !receipt.raw_sha256)
    throw new Error("Receipt is missing its snapshot evidence");
  const chain = await marketChain();
  const [state, snapshot] = await Promise.all([
    chain.program.account.market.fetch(address, "confirmed"),
    getResolutionSnapshot(receipt.snapshot_id),
  ]);
  if (!("resolved" in state.status) || !state.outcome)
    throw new Error("Market is not resolved on devnet");
  if (
    !chain.market(state.poolAddress, state.marketNonce.toString()).equals(address) ||
    state.poolAddress.toBase58() !== receipt.pool_address
  )
    throw new Error("Market or receipt pool mismatch");
  const onchainHash = Buffer.from(state.snapshotHash).toString("hex");
  const computedHash = snapshot.raw_text === null ? null : sha256(snapshot.raw_text);
  const matches = onchainHash === receipt.raw_sha256 && onchainHash === computedHash;
  console.log(
    JSON.stringify({
      market: address.toBase58(),
      snapshotId: receipt.snapshot_id,
      receiptHash: receipt.raw_sha256,
      computedHash,
      onchainHash,
      hashesMatch: matches,
    }),
  );
  if (!matches) throw new Error("On-chain snapshot hash differs from the receipt");
  const cents = receiptEvidence(snapshot, receipt.pool_address, onchainHash);
  const threshold = BigInt(state.thresholdUsdCents.toString());
  const outcome = "survives" in state.outcome ? "survives" : "dies";
  if (
    cents.toString() !== state.observedLiquidityUsdCents.toString() ||
    cents !== usdCents(receipt.observed_liquidity_usd) ||
    marketOutcome(cents, threshold) !== outcome ||
    receipt.outcome !== outcome
  )
    throw new Error("Snapshot liquidity or outcome does not match the on-chain resolution");
  console.log(
    JSON.stringify({
      verified: true,
      outcome,
      observedUsd: usdString(cents),
      resolveTx: receipt.resolve_tx,
    }),
  );
}

void main().catch((error) => {
  console.error(formatError(error));
  process.exitCode = 1;
});
