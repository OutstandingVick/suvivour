import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PoolRecord, SnapshotRecord, TokenSnapshotRecord } from "./types";

let singleton: SupabaseClient | undefined;

export function formatError(error: unknown): string {
  if (typeof error !== "object" || error === null) return String(error);
  if (error instanceof Error && Object.keys(error).length === 0) return error.message;
  const value = error as Record<string, unknown>;
  if (typeof value.message === "string") {
    const fields = Object.fromEntries(
      ["code", "details", "hint"]
        .filter((key) => value[key] !== undefined)
        .map((key) => [key, value[key]]),
    );
    return JSON.stringify({ message: value.message, ...fields });
  }
  return JSON.stringify(error);
}
export function getSupabaseClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("SUPABASE_URL is required");
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  if (key.startsWith("sb_publishable_") || isNonServiceJwt(key)) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY must be a server-side Supabase secret or legacy service_role key",
    );
  }
  singleton ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return singleton;
}

function isNonServiceJwt(key: string): boolean {
  const [header, payload, signature] = key.split(".");
  if (!header || !payload || !signature) return false;
  try {
    const { role } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return role !== "service_role";
  } catch {
    return false;
  }
}

export async function upsertPool(pool: PoolRecord, db = getSupabaseClient()): Promise<void> {
  const { error } = await db
    .from("pools")
    .upsert(pool, { onConflict: "address", ignoreDuplicates: false });
  if (error) throw new Error(`upsert pools: ${formatError(error)}`);
}

export async function insertSnapshot(
  snapshot: SnapshotRecord,
  db = getSupabaseClient(),
): Promise<void> {
  const { error } = await db
    .from("snapshots")
    .upsert(snapshot, { onConflict: "pool_address,endpoint,raw_sha256", ignoreDuplicates: true });
  if (error) throw new Error(`insert snapshots: ${formatError(error)}`);
}

export async function insertTokenSnapshot(
  snapshot: TokenSnapshotRecord,
  db = getSupabaseClient(),
): Promise<void> {
  const { error } = await db
    .from("token_snapshots")
    .upsert(snapshot, { onConflict: "token_address,endpoint,fetched_at", ignoreDuplicates: true });
  if (error) throw new Error(`insert token_snapshots: ${formatError(error)}`);
}

export async function getTrackedPools(
  maxAgeDays: number,
  db = getSupabaseClient(),
): Promise<PoolRecord[]> {
  if (!Number.isFinite(maxAgeDays) || maxAgeDays < 0) {
    throw new Error("maxAgeDays must be a non-negative number");
  }
  const cutoff = new Date(Date.now() - maxAgeDays * 86_400_000).toISOString();
  const pools: PoolRecord[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await db
      .from("pools")
      .select("*")
      .gte("first_seen_at", cutoff)
      .order("first_seen_at", { ascending: false })
      .order("address")
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(`select pools: ${formatError(error)}`);
    pools.push(...(data as PoolRecord[]));
    if (data.length < pageSize) return pools;
  }
}
