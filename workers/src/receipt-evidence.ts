import { sha256 } from "@suvivour/core";
import { usdCents } from "./market-rules";
import type { ResolutionSnapshot } from "./market-db";

export function observation(raw: unknown, pool: string): bigint | null {
  const payload = raw as {
    data?: { attributes?: { address?: unknown; reserve_in_usd?: unknown } };
  } | null;
  const attrs = payload?.data?.attributes;
  if (!attrs || attrs.address !== pool) return null;
  // The threshold is whole cents. Flooring the observation preserves strict-below comparisons.
  return usdCents(attrs.reserve_in_usd, 1n, "floor");
}

export function receiptEvidence(snapshot: ResolutionSnapshot, pool: string, expectedHash: string) {
  if (
    snapshot.pool_address !== pool ||
    snapshot.raw_text === null ||
    snapshot.raw_sha256 !== expectedHash ||
    sha256(snapshot.raw_text) !== expectedHash
  )
    throw new Error("Stored snapshot does not match receipt hash");
  const cents = observation(JSON.parse(snapshot.raw_text) as unknown, pool);
  if (cents === null || cents !== observation(snapshot.raw, pool))
    throw new Error("Stored snapshot liquidity or pool does not match the original response");
  return cents;
}
