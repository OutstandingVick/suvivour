import "dotenv/config";
import {
  CoinGeckoClient,
  extractPool,
  extractPoolSnapshot,
  extractTokenSnapshot,
  formatError,
  getSupabaseClient,
  getTrackedPools,
  hasHolderEntries,
  insertSnapshot,
  insertTokenSnapshot,
  upsertPool,
  type PoolRecord,
} from "@suvivour/core";
import { tokenRefreshDue } from "./token-refresh";

const requestBudget = 200;
const dailyBudget = 25_000;
const loopIntervalMs = 15 * 60_000;
class BudgetExhausted extends Error {}

interface DailyCounter {
  utc_day: string;
  calls: number;
  allowed: boolean;
}

async function readDailyCounter(reserve: boolean): Promise<DailyCounter> {
  const { data, error } = await getSupabaseClient()
    .rpc("ingestor_api_budget_status", { reserve_call: reserve })
    .single<DailyCounter>();
  if (error) {
    throw new Error(`CoinGecko budget counter (requires migration 0004): ${formatError(error)}`);
  }
  return data;
}

function nextUtcDay(day: string): number {
  return Date.parse(`${day}T00:00:00Z`) + 86_400_000;
}

async function readPlanningData(cutoff: string) {
  const db = getSupabaseClient();
  const liquidity = new Map<string, number>();
  const holderAttempts = new Map<string, number>();
  const nonEmptyHolders = new Map<string, number>();
  const openMarkets = new Set<string>();
  const pageSize = 200;
  const marketStatus = await db.from("markets").select("status").limit(0);
  if (marketStatus.error && !["42703", "PGRST204"].includes(marketStatus.error.code))
    throw marketStatus.error;
  if (!marketStatus.error) {
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await db
        .from("markets")
        .select("pool_address")
        .eq("status", "open")
        .order("id")
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      for (const row of data) openMarkets.add(row.pool_address);
      if (data.length < pageSize) break;
    }
  }
  await Promise.all([
    (async () => {
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await db
          .from("snapshots")
          .select("pool_address,liquidity_usd")
          .gte("fetched_at", cutoff)
          .not("liquidity_usd", "is", null)
          .order("fetched_at", { ascending: false })
          .order("id")
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const row of data)
          if (!liquidity.has(row.pool_address))
            liquidity.set(row.pool_address, Number(row.liquidity_usd));
        if (data.length < pageSize) break;
      }
    })(),
    (async () => {
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await db
          .from("token_snapshots")
          .select("token_address,fetched_at,raw")
          .gte("fetched_at", cutoff)
          .like("endpoint", "%/top_holders")
          .order("fetched_at", { ascending: false })
          .order("id")
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const row of data) {
          const time = Date.parse(row.fetched_at);
          if (!holderAttempts.has(row.token_address)) holderAttempts.set(row.token_address, time);
          if (!nonEmptyHolders.has(row.token_address) && hasHolderEntries(row.raw))
            nonEmptyHolders.set(row.token_address, time);
        }
        if (data.length < pageSize) break;
      }
    })(),
  ]);
  return { liquidity, holderAttempts, nonEmptyHolders, openMarkets };
}

interface RunStats {
  poolsNew: number;
  poolsSnapshotted: number;
  apiCalls: number;
  errors: number;
  dailyCounter: DailyCounter;
}

export async function runOnce(): Promise<RunStats> {
  const counter = await readDailyCounter(false);
  const stats: RunStats = {
    poolsNew: 0,
    poolsSnapshotted: 0,
    apiCalls: 0,
    errors: 0,
    dailyCounter: counter,
  };
  let tokenRefreshes = 0;
  const logSummary = () =>
    console.log(
      `pools new=${stats.poolsNew} pools snapshotted=${stats.poolsSnapshotted} API calls=${stats.apiCalls} errors=${stats.errors} token refreshes=${tokenRefreshes} budget exhausted=${stats.apiCalls === requestBudget} UTC day=${stats.dailyCounter.utc_day} daily API calls=${stats.dailyCounter.calls}/${dailyBudget} daily budget exhausted=${stats.dailyCounter.calls >= dailyBudget}`,
    );
  if (!counter.allowed) {
    logSummary();
    return stats;
  }
  let runSlots = 0;
  let counterFailed = false;
  const canFetch = () =>
    runSlots < requestBudget && stats.dailyCounter.calls < dailyBudget && !counterFailed;
  const client = new CoinGeckoClient({
    fetch: async (input, init) => {
      if (!canFetch()) throw new BudgetExhausted();
      runSlots++;
      let reservation: DailyCounter;
      try {
        reservation = await readDailyCounter(true);
      } catch (error) {
        counterFailed = true;
        throw error;
      }
      const previous = stats.dailyCounter;
      if (
        reservation.utc_day > previous.utc_day ||
        (reservation.utc_day === previous.utc_day && reservation.calls >= previous.calls)
      ) {
        stats.dailyCounter = reservation;
      }
      if (!reservation.allowed) throw new BudgetExhausted();
      stats.apiCalls++;
      return fetch(input, init);
    },
  });
  const existing = await getTrackedPools(36_500);
  const existingByAddress = new Map(existing.map((pool) => [pool.address, pool]));
  const discovered = new Map<string, PoolRecord>();
  const discoveryLiquidity = new Map<string, number>();

  for (const page of [1, 2]) {
    try {
      const result = await client.getNewPools(page);
      const resources = Array.isArray(result.data) ? result.data : [];
      for (const resource of resources) {
        const parsed = extractPool(resource, result.fetchedAt);
        if (!parsed) continue;
        const raw = { data: resource };
        const liquidity = extractPoolSnapshot(
          parsed.address,
          result.endpoint,
          result.fetchedAt,
          raw,
        ).liquidity_usd;
        if (liquidity != null) discoveryLiquidity.set(parsed.address, liquidity);
        const prior = existingByAddress.get(parsed.address);
        discovered.set(
          parsed.address,
          prior
            ? {
                ...parsed,
                name: parsed.name ?? prior.name,
                base_token_address: parsed.base_token_address ?? prior.base_token_address,
                quote_token_address: parsed.quote_token_address ?? prior.quote_token_address,
                dex: parsed.dex ?? prior.dex,
                pool_created_at: parsed.pool_created_at ?? prior.pool_created_at,
                first_seen_at: prior.first_seen_at,
              }
            : parsed,
        );
      }
    } catch (error) {
      if (error instanceof BudgetExhausted) break;
      stats.errors += 1;
      console.error(`new_pools page ${page}: ${formatError(error)}`);
    }
  }

  const newlySeen: PoolRecord[] = [];
  const persisted: PoolRecord[] = [];
  for (const pool of discovered.values()) {
    try {
      await upsertPool(pool);
      persisted.push(pool);
      if (!existingByAddress.has(pool.address)) newlySeen.push(pool);
    } catch (error) {
      stats.errors += 1;
      console.error(`upsert ${pool.address}: ${formatError(error)}`);
    }
  }
  stats.poolsNew = newlySeen.length;

  const cutoff = Date.now() - 8 * 86_400_000;
  const tracked = new Map(
    existing
      .filter((pool) => new Date(pool.first_seen_at).getTime() >= cutoff)
      .map((pool) => [pool.address, pool]),
  );
  for (const pool of persisted)
    if (new Date(pool.first_seen_at).getTime() >= cutoff) tracked.set(pool.address, pool);

  const { liquidity, holderAttempts, nonEmptyHolders, openMarkets } = await readPlanningData(
    new Date(cutoff).toISOString(),
  );
  const knownLiquidity = (address: string) =>
    discoveryLiquidity.get(address) ?? liquidity.get(address) ?? -1;
  const ordered = [...tracked.values()].sort(
    (a, b) =>
      Number(openMarkets.has(b.address)) - Number(openMarkets.has(a.address)) ||
      knownLiquidity(b.address) - knownLiquidity(a.address) ||
      a.address.localeCompare(b.address),
  );
  const plannedTokens = new Set<string>();
  const now = Date.now();
  const ingestPool = async (pool: PoolRecord) => {
    let wrote = false;
    for (const request of [
      () => client.getPool(pool.address),
      () => client.getPoolTrades(pool.address),
    ]) {
      try {
        const result = await request();
        await insertSnapshot(
          extractPoolSnapshot(pool.address, result.endpoint, result.fetchedAt, result.raw),
        );
        wrote = true;
      } catch (error) {
        if (error instanceof BudgetExhausted) break;
        stats.errors += 1;
        console.error(`snapshot ${pool.address}: ${formatError(error)}`);
      }
    }
    if (wrote) stats.poolsSnapshotted += 1;
    const token = pool.base_token_address;
    if (
      !token ||
      plannedTokens.has(token) ||
      !canFetch() ||
      !tokenRefreshDue(
        Date.parse(pool.first_seen_at),
        now,
        holderAttempts.get(token),
        nonEmptyHolders.get(token),
      )
    )
      return;
    plannedTokens.add(token);
    let stored = 0;
    for (const request of [() => client.getTokenInfo(token), () => client.getTopHolders(token)]) {
      try {
        const result = await request();
        await insertTokenSnapshot(
          extractTokenSnapshot(token, result.endpoint, result.fetchedAt, result.raw),
        );
        stored++;
      } catch (error) {
        if (error instanceof BudgetExhausted) break;
        stats.errors += 1;
        console.error(`token ${pool.base_token_address}: ${formatError(error)}`);
      }
    }
    if (stored === 2) tokenRefreshes++;
  };
  const concurrency = 8;
  for (let i = 0; i < ordered.length && canFetch(); i += concurrency) {
    await Promise.all(ordered.slice(i, i + concurrency).map(ingestPool));
  }
  logSummary();
  return stats;
}

export async function main(): Promise<void> {
  const loop = process.argv.includes("--loop");
  do {
    let delay = loopIntervalMs;
    try {
      const { errors, dailyCounter } = await runOnce();
      if (errors) process.exitCode = 1;
      if (loop && dailyCounter.calls >= dailyBudget) {
        const resumeAt = nextUtcDay(dailyCounter.utc_day);
        delay = Math.max(0, resumeAt - Date.now());
        console.log(
          `CoinGecko daily budget exhausted. Ingestion paused until ${new Date(resumeAt).toISOString()}`,
        );
      }
    } catch (error) {
      console.error(formatError(error));
      console.log("pools new=0 pools snapshotted=0 API calls=0 errors=1");
      if (!loop) throw error;
    }
    if (loop) await new Promise((resolve) => setTimeout(resolve, delay));
  } while (loop);
}

main().catch(() => {
  process.exitCode = 1;
});
