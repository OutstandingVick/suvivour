import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PoolRecord, SnapshotRecord, TokenSnapshotRecord } from "./types";

let singleton: SupabaseClient | undefined;
export function getSupabaseClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("SUPABASE_URL is required");
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  singleton ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return singleton;
}

export async function upsertPool(pool: PoolRecord, db = getSupabaseClient()): Promise<void> {
  const { error } = await db
    .from("pools")
    .upsert(pool, { onConflict: "address", ignoreDuplicates: false });
  if (error) throw error;
}

export async function insertSnapshot(
  snapshot: SnapshotRecord,
  db = getSupabaseClient(),
): Promise<void> {
  const { error } = await db
    .from("snapshots")
    .upsert(snapshot, { onConflict: "pool_address,endpoint,raw_sha256", ignoreDuplicates: true });
  if (error) throw error;
}

export async function insertTokenSnapshot(
  snapshot: TokenSnapshotRecord,
  db = getSupabaseClient(),
): Promise<void> {
  const { error } = await db
    .from("token_snapshots")
    .upsert(snapshot, { onConflict: "token_address,endpoint", ignoreDuplicates: true });
  if (error) throw error;
}

export async function getTrackedPools(
  maxAgeDays: number,
  db = getSupabaseClient(),
): Promise<PoolRecord[]> {
  if (!Number.isFinite(maxAgeDays) || maxAgeDays < 0) {
    throw new Error("maxAgeDays must be a non-negative number");
  }
  const cutoff = new Date(Date.now() - maxAgeDays * 86_400_000).toISOString();
  const { data, error } = await db
    .from("pools")
    .select("*")
    .gte("first_seen_at", cutoff)
    .order("first_seen_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as PoolRecord[];
}
