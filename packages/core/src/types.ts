import type { JsonObject } from "./coingecko";

export interface PoolRecord {
  address: string;
  name: string | null;
  base_token_address: string | null;
  quote_token_address: string | null;
  dex: string | null;
  pool_created_at: string | null;
  first_seen_at: string;
}
export interface SnapshotRecord {
  pool_address: string;
  endpoint: string;
  fetched_at: string;
  raw: JsonObject;
  raw_sha256: string;
  liquidity_usd?: number | null;
  volume_24h_usd?: number | null;
  price_usd?: number | null;
  buys_24h?: number | null;
  sells_24h?: number | null;
}
export interface TokenSnapshotRecord {
  token_address: string;
  endpoint: string;
  fetched_at: string;
  raw: JsonObject;
  raw_sha256: string;
  mint_authority?: string | null;
  freeze_authority?: string | null;
  gt_score?: number | null;
  gt_verified?: boolean | null;
  holder_count?: number | null;
}
