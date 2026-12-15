import "server-only";
import { formatError, getSupabaseClient } from "@suvivour/core";
import { unstable_cache } from "next/cache";
import { computeSurvival } from "../insights/compute";
import type { InsightPool, InsightReading, SurvivalInsight } from "../insights/types";

// Service-role reads only. Import from server components and routes.

const PAGE = 1000;
const isPoolEndpoint = (endpoint: string) => /\/pools\/[^/]+$/.test(endpoint);

async function readAll<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await fetchPage(from, from + PAGE - 1);
    if (error) throw new Error(`insights read: ${formatError(error)}`);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE) return rows;
  }
}

async function loadSurvival(): Promise<SurvivalInsight> {
  const db = getSupabaseClient();
  const [poolRows, snapRows] = await Promise.all([
    readAll<{ address: string; dex: string | null; first_seen_at: string }>((a, b) =>
      db.from("pools").select("address,dex,first_seen_at").order("address").range(a, b),
    ),
    readAll<{ pool_address: string; endpoint: string; fetched_at: string; liquidity_usd: number | string }>(
      (a, b) =>
        db
          .from("snapshots")
          .select("pool_address,endpoint,fetched_at,liquidity_usd")
          .not("liquidity_usd", "is", null)
          .order("id")
          .range(a, b),
    ),
  ]);
  const pools: InsightPool[] = poolRows
    .filter((p) => p.dex)
    .map((p) => ({ address: p.address, dex: p.dex!, firstSeenAt: Date.parse(p.first_seen_at) }));
  const readings: InsightReading[] = snapRows
    .filter((s) => isPoolEndpoint(s.endpoint))
    .map((s) => ({ pool: s.pool_address, t: Date.parse(s.fetched_at), usd: Number(s.liquidity_usd) }));
  return computeSurvival(pools, readings);
}

/** Survival by launchpad, recomputed at most every 10 minutes. */
export const getSurvivalInsight = unstable_cache(loadSurvival, ["survival-by-launchpad"], {
  revalidate: 600,
});
