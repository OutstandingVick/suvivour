import { createHash } from "node:crypto";
import type { JsonObject } from "./coingecko";
import type { PoolRecord, SnapshotRecord, TokenSnapshotRecord } from "./types";

const obj = (value: unknown): JsonObject | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as JsonObject)
    : undefined;
const str = (value: unknown): string | null => (typeof value === "string" ? value : null);
const num = (value: unknown): number | null => {
  const parsed =
    typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
};
const integer = (value: unknown): number | null => {
  const parsed = num(value);
  return parsed === null ? null : Math.trunc(parsed);
};

export function rawJsonString(raw: JsonObject): string {
  return JSON.stringify(raw);
}
export function sha256(raw: JsonObject | string): string {
  return createHash("sha256")
    .update(typeof raw === "string" ? raw : rawJsonString(raw))
    .digest("hex");
}

export function extractPool(resource: unknown, firstSeenAt: string): PoolRecord | null {
  const item = obj(resource);
  const attributes = obj(item?.attributes);
  const relationships = obj(item?.relationships);
  const base = obj(obj(relationships?.base_token)?.data);
  const quote = obj(obj(relationships?.quote_token)?.data);
  const dex = obj(obj(relationships?.dex)?.data);
  const address = str(attributes?.address) ?? str(item?.id)?.split("_").at(-1) ?? null;
  if (!address) return null;
  return {
    address,
    name: str(attributes?.name),
    base_token_address: str(base?.id)?.split("_").at(-1) ?? null,
    quote_token_address: str(quote?.id)?.split("_").at(-1) ?? null,
    dex: str(dex?.id),
    pool_created_at: str(attributes?.pool_created_at),
    first_seen_at: firstSeenAt,
  };
}

export function extractPoolSnapshot(
  poolAddress: string,
  endpoint: string,
  fetchedAt: string,
  raw: JsonObject,
): SnapshotRecord {
  const attributes = obj(obj(raw.data)?.attributes);
  const volume = obj(attributes?.volume_usd);
  const transactions = obj(attributes?.transactions);
  const h24 = obj(transactions?.h24);
  return {
    pool_address: poolAddress,
    endpoint,
    fetched_at: fetchedAt,
    raw,
    raw_sha256: sha256(raw),
    liquidity_usd: num(attributes?.reserve_in_usd),
    volume_24h_usd: num(volume?.h24),
    price_usd: num(attributes?.base_token_price_usd),
    buys_24h: integer(h24?.buys),
    sells_24h: integer(h24?.sells),
  };
}

export function extractTokenSnapshot(
  tokenAddress: string,
  endpoint: string,
  fetchedAt: string,
  raw: JsonObject,
): TokenSnapshotRecord {
  const attributes = obj(obj(raw.data)?.attributes);
  const holders = Array.isArray(raw.data) ? raw.data.length : null;
  return {
    token_address: tokenAddress,
    endpoint,
    fetched_at: fetchedAt,
    raw,
    raw_sha256: sha256(raw),
    mint_authority: str(attributes?.mint_authority),
    freeze_authority: str(attributes?.freeze_authority),
    gt_score: num(attributes?.gt_score),
    gt_verified: typeof attributes?.gt_verified === "boolean" ? attributes.gt_verified : null,
    holder_count: holders,
  };
}
