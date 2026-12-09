import "dotenv/config";
import {
  CoinGeckoClient,
  extractPool,
  extractPoolSnapshot,
  extractTokenSnapshot,
  getTrackedPools,
  insertSnapshot,
  insertTokenSnapshot,
  upsertPool,
  type PoolRecord,
} from "@suvivour/core";

interface RunStats {
  poolsNew: number;
  poolsSnapshotted: number;
  apiCalls: number;
  errors: number;
}

export async function runOnce(): Promise<RunStats> {
  const stats: RunStats = { poolsNew: 0, poolsSnapshotted: 0, apiCalls: 0, errors: 0 };
  const client = new CoinGeckoClient();
  const existing = await getTrackedPools(36_500);
  const existingByAddress = new Map(existing.map((pool) => [pool.address, pool]));
  const discovered = new Map<string, PoolRecord>();

  for (const page of [1, 2]) {
    try {
      stats.apiCalls += 1;
      const result = await client.getNewPools(page);
      const resources = Array.isArray(result.data) ? result.data : [];
      for (const resource of resources) {
        const parsed = extractPool(resource, result.fetchedAt);
        if (!parsed) continue;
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
      stats.errors += 1;
      console.error(`new_pools page ${page}: ${error instanceof Error ? error.message : error}`);
    }
  }

  const newlySeen = [...discovered.values()].filter((pool) => !existingByAddress.has(pool.address));
  stats.poolsNew = newlySeen.length;
  for (const pool of discovered.values()) {
    try {
      await upsertPool(pool);
    } catch (error) {
      stats.errors += 1;
      console.error(`upsert ${pool.address}: ${error instanceof Error ? error.message : error}`);
    }
  }

  const cutoff = Date.now() - 8 * 86_400_000;
  const tracked = new Map(
    existing
      .filter((pool) => new Date(pool.first_seen_at).getTime() >= cutoff)
      .map((pool) => [pool.address, pool]),
  );
  for (const pool of discovered.values())
    if (new Date(pool.first_seen_at).getTime() >= cutoff) tracked.set(pool.address, pool);

  for (const pool of tracked.values()) {
    let wrote = false;
    for (const request of [
      () => client.getPool(pool.address),
      () => client.getPoolTrades(pool.address),
    ]) {
      try {
        stats.apiCalls += 1;
        const result = await request();
        await insertSnapshot(
          extractPoolSnapshot(pool.address, result.endpoint, result.fetchedAt, result.raw),
        );
        wrote = true;
      } catch (error) {
        stats.errors += 1;
        console.error(
          `snapshot ${pool.address}: ${error instanceof Error ? error.message : error}`,
        );
      }
    }
    if (wrote) stats.poolsSnapshotted += 1;
  }

  for (const pool of newlySeen) {
    if (!pool.base_token_address) continue;
    for (const request of [
      () => client.getTokenInfo(pool.base_token_address!),
      () => client.getTopHolders(pool.base_token_address!),
    ]) {
      try {
        stats.apiCalls += 1;
        const result = await request();
        await insertTokenSnapshot(
          extractTokenSnapshot(
            pool.base_token_address,
            result.endpoint,
            result.fetchedAt,
            result.raw,
          ),
        );
      } catch (error) {
        stats.errors += 1;
        console.error(
          `token ${pool.base_token_address}: ${error instanceof Error ? error.message : error}`,
        );
      }
    }
  }
  console.log(
    `pools new=${stats.poolsNew} pools snapshotted=${stats.poolsSnapshotted} API calls=${stats.apiCalls} errors=${stats.errors}`,
  );
  return stats;
}

export async function main(): Promise<void> {
  const loop = process.argv.includes("--loop");
  do {
    try {
      await runOnce();
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      console.log("pools new=0 pools snapshotted=0 API calls=0 errors=1");
      if (!loop) throw error;
    }
    if (loop) await new Promise((resolve) => setTimeout(resolve, 10 * 60_000));
  } while (loop);
}

main().catch(() => {
  process.exitCode = 1;
});
