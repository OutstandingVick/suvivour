import "server-only";
import {
  formatError,
  getSupabaseClient,
  type Factor,
  type MarketRow,
  type PoolRecord,
  type ReceiptRow,
} from "@suvivour/core";

// Every function here runs with the service-role key. Import only from server components and routes.

export interface ScoreRow {
  id: string;
  pool_address: string;
  created_at: string;
  survival_probability: number;
  factors: Factor[] | null;
  memo: string | null;
  memo_source: "llm" | "template" | null;
  snapshot_ids: string[] | null;
  weights_version: string | null;
}
export interface SnapshotMeta {
  id: string;
  endpoint: string;
  fetched_at: string;
  raw_sha256: string;
}
export interface LiquidityPoint {
  t: number;
  usd: number;
}
export interface FeedRow {
  pool: PoolRecord;
  score: Pick<ScoreRow, "id" | "created_at" | "survival_probability">;
  liquidityUsd: number | null;
  /** Fractional liquidity change across the 24h trend window, or null without two points. */
  change24h: number | null;
  trend: LiquidityPoint[];
  market: Pick<MarketRow, "market_pubkey" | "horizon" | "threshold_usd" | "expiry_at"> | null;
}

const db = () => getSupabaseClient();
const fail = (what: string, error: unknown): never => {
  throw new Error(`${what}: ${formatError(error)}`);
};
const isPoolEndpoint = (endpoint: string) => /\/pools\/[^/]+$/.test(endpoint);

/** Liquidity series per pool from pool-endpoint snapshots, oldest first. */
export async function liquiditySeries(pools: string[], sinceIso: string, untilIso?: string) {
  const series = new Map<string, LiquidityPoint[]>();
  if (pools.length === 0) return series;
  for (let i = 0; i < pools.length; i += 100) {
    let query = db()
      .from("snapshots")
      .select("pool_address,endpoint,fetched_at,liquidity_usd")
      .in("pool_address", pools.slice(i, i + 100))
      .not("liquidity_usd", "is", null)
      .gte("fetched_at", sinceIso)
      .order("fetched_at", { ascending: true })
      .limit(5000);
    if (untilIso) query = query.lte("fetched_at", untilIso);
    const { data, error } = await query;
    if (error) fail("select snapshots", error);
    for (const row of data ?? []) {
      if (!isPoolEndpoint(row.endpoint)) continue;
      const list = series.get(row.pool_address) ?? [];
      list.push({ t: Date.parse(row.fetched_at), usd: Number(row.liquidity_usd) });
      series.set(row.pool_address, list);
    }
  }
  return series;
}

export async function getFeed(limit = 60): Promise<FeedRow[]> {
  const since = new Date(Date.now() - 6 * 3_600_000).toISOString();
  const { data: scores, error } = await db()
    .from("scores")
    .select("id,pool_address,created_at,survival_probability")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) fail("select scores", error);
  const latest = new Map<string, FeedRow["score"] & { pool_address: string }>();
  for (const s of scores ?? []) if (!latest.has(s.pool_address)) latest.set(s.pool_address, s);
  const addresses = [...latest.keys()].slice(0, limit);
  if (addresses.length === 0) return [];

  const [poolsRes, marketsRes, series] = await Promise.all([
    db().from("pools").select("*").in("address", addresses),
    db()
      .from("markets")
      .select("pool_address,market_pubkey,horizon,threshold_usd,expiry_at")
      .in("pool_address", addresses)
      .eq("status", "open")
      .order("expiry_at", { ascending: true }),
    liquiditySeries(addresses, new Date(Date.now() - 24 * 3_600_000).toISOString()),
  ]);
  if (poolsRes.error) fail("select pools", poolsRes.error);
  if (marketsRes.error) fail("select markets", marketsRes.error);
  const pools = new Map((poolsRes.data as PoolRecord[]).map((p) => [p.address, p]));
  const markets = new Map<string, FeedRow["market"]>();
  for (const m of marketsRes.data ?? [])
    if (!markets.has(m.pool_address)) markets.set(m.pool_address, m);

  return addresses.flatMap((address) => {
    const pool = pools.get(address);
    const score = latest.get(address);
    if (!pool || !score) return [];
    const trend = series.get(address) ?? [];
    return [
      {
        pool,
        score: {
          id: score.id,
          created_at: score.created_at,
          survival_probability: score.survival_probability,
        },
        liquidityUsd: trend.at(-1)?.usd ?? null,
        change24h:
          trend.length > 1 && trend[0]!.usd > 0
            ? (trend.at(-1)!.usd - trend[0]!.usd) / trend[0]!.usd
            : null,
        trend,
        market: markets.get(address) ?? null,
      },
    ];
  });
}

export async function getMarketRow(marketPubkey: string): Promise<MarketRow | null> {
  const { data, error } = await db()
    .from("markets")
    .select("*")
    .eq("market_pubkey", marketPubkey)
    .maybeSingle();
  if (error) fail("select market", error);
  return data as MarketRow | null;
}

export async function listMarkets(): Promise<MarketRow[]> {
  const { data, error } = await db()
    .from("markets")
    .select("*")
    .not("market_pubkey", "is", null)
    .in("status", ["open", "resolved", "voided"])
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) fail("select markets", error);
  return data as MarketRow[];
}

export async function getPool(address: string): Promise<PoolRecord | null> {
  const { data, error } = await db().from("pools").select("*").eq("address", address).maybeSingle();
  if (error) fail("select pool", error);
  return data as PoolRecord | null;
}

export async function getScore(id: string): Promise<ScoreRow | null> {
  const { data, error } = await db().from("scores").select("*").eq("id", id).maybeSingle();
  if (error) fail("select score", error);
  return data as ScoreRow | null;
}

export async function getLatestScore(pool: string): Promise<ScoreRow | null> {
  const { data, error } = await db()
    .from("scores")
    .select("*")
    .eq("pool_address", pool)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("select score", error);
  return data as ScoreRow | null;
}

/** Pool and token snapshots referenced by score factors. */
export async function getSnapshotMeta(ids: string[]): Promise<Map<string, SnapshotMeta>> {
  const unique = [...new Set(ids)];
  const out = new Map<string, SnapshotMeta>();
  if (unique.length === 0) return out;
  const [pools, tokens] = await Promise.all([
    db().from("snapshots").select("id,endpoint,fetched_at,raw_sha256").in("id", unique),
    db().from("token_snapshots").select("id,endpoint,fetched_at,raw_sha256").in("id", unique),
  ]);
  if (pools.error) fail("select snapshots", pools.error);
  if (tokens.error) fail("select token snapshots", tokens.error);
  for (const row of [...(pools.data ?? []), ...(tokens.data ?? [])])
    out.set(row.id, row as SnapshotMeta);
  return out;
}

export async function getSnapshotRaw(id: string) {
  const pool = await db()
    .from("snapshots")
    .select("id,endpoint,fetched_at,raw_sha256,raw_text,raw")
    .eq("id", id)
    .maybeSingle();
  if (pool.error) fail("select snapshot", pool.error);
  if (pool.data) return pool.data as SnapshotMeta & { raw_text: string | null; raw: unknown };
  const token = await db()
    .from("token_snapshots")
    .select("id,endpoint,fetched_at,raw_sha256,raw")
    .eq("id", id)
    .maybeSingle();
  if (token.error) fail("select token snapshot", token.error);
  return token.data
    ? ({ ...token.data, raw_text: null } as SnapshotMeta & { raw_text: null; raw: unknown })
    : null;
}

export async function getReceiptRow(marketPubkey: string): Promise<ReceiptRow | null> {
  const { data, error } = await db()
    .from("receipts")
    .select("*")
    .eq("market_pubkey", marketPubkey)
    .maybeSingle();
  if (error) fail("select receipt", error);
  return data as ReceiptRow | null;
}

export async function getResolutionSnapshot(id: string) {
  const { data, error } = await db()
    .from("snapshots")
    .select("id,endpoint,fetched_at,raw,raw_text,raw_sha256,pool_address")
    .eq("id", id)
    .maybeSingle();
  if (error) fail("select snapshot", error);
  return data as
    | (SnapshotMeta & {
        raw: import("@suvivour/core").JsonObject;
        raw_text: string | null;
        pool_address: string;
      })
    | null;
}

export interface MarketTab {
  market_pubkey: string;
  pool_name: string | null;
  horizon: string;
  opening_odds: number;
}

/** Open markets for the tab strip, soonest expiry first. */
export async function listOpenMarketTabs(limit = 8): Promise<MarketTab[]> {
  const { data, error } = await db()
    .from("markets")
    .select("market_pubkey,pool_address,horizon,opening_odds,expiry_at")
    .eq("status", "open")
    .not("market_pubkey", "is", null)
    .order("expiry_at", { ascending: true })
    .limit(limit);
  if (error) fail("select open markets", error);
  const pools = [...new Set((data ?? []).map((m) => m.pool_address as string))];
  const { data: names } = await db().from("pools").select("address,name").in("address", pools);
  const byAddress = new Map(
    (names ?? []).map((p) => [p.address as string, p.name as string | null]),
  );
  return (data ?? []).map((m) => ({
    market_pubkey: m.market_pubkey as string,
    pool_name: byAddress.get(m.pool_address as string) ?? null,
    horizon: m.horizon as string,
    opening_odds: Number(m.opening_odds),
  }));
}

export interface OpenMarketRow {
  market_pubkey: string;
  pool_address: string;
  pool_name: string | null;
  dex: string | null;
  horizon: string;
  threshold_usd: number;
  opening_odds: number;
  expiry_at: string;
}

/** Every open market with its pool, soonest expiry first, for the feed's markets panel. */
export async function listOpenMarkets(limit = 30): Promise<OpenMarketRow[]> {
  const { data, error } = await db()
    .from("markets")
    .select("market_pubkey,pool_address,horizon,threshold_usd,opening_odds,expiry_at")
    .eq("status", "open")
    .not("market_pubkey", "is", null)
    .order("expiry_at", { ascending: true })
    .limit(limit);
  if (error) fail("select open markets", error);
  const pools = [...new Set((data ?? []).map((m) => m.pool_address as string))];
  const { data: poolRows } = await db()
    .from("pools")
    .select("address,name,dex")
    .in("address", pools);
  const byAddress = new Map((poolRows ?? []).map((p) => [p.address as string, p]));
  return (data ?? []).map((m) => ({
    market_pubkey: m.market_pubkey as string,
    pool_address: m.pool_address as string,
    pool_name: (byAddress.get(m.pool_address as string)?.name as string | null) ?? null,
    dex: (byAddress.get(m.pool_address as string)?.dex as string | null) ?? null,
    horizon: m.horizon as string,
    threshold_usd: Number(m.threshold_usd),
    opening_odds: Number(m.opening_odds),
    expiry_at: m.expiry_at as string,
  }));
}

/** When the scorer last wrote a score, for the footer status line. Null if unknown. */
export async function latestScoreAt(): Promise<string | null> {
  const { data, error } = await db()
    .from("scores")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return null;
  return (data as { created_at: string } | null)?.created_at ?? null;
}
