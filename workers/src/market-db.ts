import {
  getSupabaseClient,
  type ReceiptRow,
  type MarketRow,
  type ResolutionSnapshot,
} from "@suvivour/core";

export type { MarketRow, ReceiptRow, ResolutionSnapshot } from "@suvivour/core";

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
