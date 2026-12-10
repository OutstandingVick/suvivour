import { getSupabaseClient, type JsonObject } from "@suvivour/core";
import type { Horizon } from "./market-rules";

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
export async function updateMarket(id: string, values: Partial<MarketRow>) {
  const { error } = await getSupabaseClient().from("markets").update(values).eq("id", id);
  if (error) throw error;
}

export async function getReceipt(market: string): Promise<ReceiptRow | null> {
  const { data, error } = await getSupabaseClient()
    .from("receipts")
    .select("*")
    .eq("market_pubkey", market)
    .maybeSingle<ReceiptRow>();
  if (error) throw error;
  return data;
}

export async function getResolutionSnapshot(id: string): Promise<ResolutionSnapshot> {
  const { data, error } = await getSupabaseClient()
    .from("snapshots")
    .select("raw,raw_text,raw_sha256,pool_address")
    .eq("id", id)
    .single<ResolutionSnapshot>();
  if (error) throw error;
  return data;
}
