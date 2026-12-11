import type { JsonObject } from "./coingecko";

export type Horizon = "1h" | "24h" | "7d";
export interface MarketRow {
  id: string;
  pool_address: string;
  market_pubkey: string | null;
  market_nonce: number | string;
  threshold_usd: number | string;
  horizon: Horizon;
  expiry_at: string;
  opening_odds: number;
  seed_survives: number;
  seed_dies: number;
  status: "pending" | "open" | "resolved" | "voided" | "failed";
  create_tx: string | null;
  resolve_tx: string | null;
  score_id?: string | null;
  created_at?: string;
}
export interface ReceiptRow {
  market_pubkey: string;
  pool_address: string;
  outcome: "survives" | "dies" | "voided";
  observed_liquidity_usd: number | string | null;
  snapshot_id: string | null;
  raw_sha256: string | null;
  observed_at: string | null;
  resolve_tx: string | null;
  resolved_at: string | null;
}
export interface ResolutionSnapshot {
  raw: JsonObject;
  raw_text: string | null;
  raw_sha256: string;
  pool_address: string;
}
