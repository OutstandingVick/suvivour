import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  CoinGeckoClient,
  CoinGeckoHttpError,
  type CoinGeckoResult,
  extractPool,
  type JsonObject,
} from "@suvivour/core";

const outputDir = join(import.meta.dirname, "..", "probe-output");
const topFields = (raw: JsonObject) => Object.keys(raw).sort().join(", ") || "(none)";
const nestedAttributes = (raw: JsonObject): JsonObject => {
  const data =
    typeof raw.data === "object" && raw.data !== null && !Array.isArray(raw.data)
      ? (raw.data as JsonObject)
      : undefined;
  return typeof data?.attributes === "object" &&
    data.attributes !== null &&
    !Array.isArray(data.attributes)
    ? (data.attributes as JsonObject)
    : {};
};
const findMatchingKeys = (value: unknown, pattern: RegExp, path = ""): string[] => {
  if (typeof value !== "object" || value === null) return [];
  const entries = Array.isArray(value)
    ? value.map((item, index) => [String(index), item] as const)
    : Object.entries(value);
  return entries.flatMap(([key, child]) => {
    const next = path ? `${path}.${key}` : key;
    return [...(pattern.test(key) ? [next] : []), ...findMatchingKeys(child, pattern, next)];
  });
};
const collectTimestamps = (value: unknown): number[] => {
  if (typeof value !== "object" || value === null) return [];
  const entries = Array.isArray(value)
    ? value.map((item) => ["", item] as const)
    : Object.entries(value);
  return entries.flatMap(([key, child]) => {
    const candidate =
      /timestamp|created_at|block_time|time$/i.test(key) && typeof child === "string"
        ? Date.parse(child)
        : Number.NaN;
    return [...(Number.isFinite(candidate) ? [candidate] : []), ...collectTimestamps(child)];
  });
};

async function save(directory: string, name: string, result: CoinGeckoResult): Promise<void> {
  await writeFile(
    join(directory, `${name}.json`),
    `${JSON.stringify(result.raw, null, 2)}\n`,
    "utf8",
  );
  console.log(`${name}: HTTP ${result.status}; top-level fields: ${topFields(result.raw)}`);
}

async function main(): Promise<void> {
  const {
    values: { pool: address },
  } = parseArgs({ options: { pool: { type: "string" } } });
  if (address !== undefined && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))
    throw new Error("--pool must be a Solana pool address");
  const directory = address ? join(outputDir, address) : outputDir;
  await mkdir(directory, { recursive: true });
  const client = new CoinGeckoClient();
  const discovery = address ? await client.getPool(address) : await client.getNewPools(1);
  await save(directory, address ? "pool" : "new-pools", discovery);
  const resource = address
    ? discovery.data
    : Array.isArray(discovery.data)
      ? discovery.data[0]
      : undefined;
  const pool = extractPool(resource, discovery.fetchedAt);
  if (!pool) throw new Error("CoinGecko did not return a pool");

  const checks: Array<[string, () => Promise<CoinGeckoResult>]> = [
    ["pool", () => (address ? Promise.resolve(discovery) : client.getPool(pool.address))],
    ["trades", () => client.getPoolTrades(pool.address)],
    ["liquidity-events", () => client.getLiquidityEvents(pool.address)],
    ["ohlcv-day", () => client.getPoolDailyOhlcv(pool.address)],
  ];
  const baseToken = pool.base_token_address;
  if (baseToken)
    checks.push(
      ["token-info", () => client.getTokenInfo(baseToken)],
      ["top-holders", () => client.getTopHolders(baseToken)],
    );
  const results = new Map<string, CoinGeckoResult>();
  for (const [name, request] of checks) {
    try {
      const result = await request();
      results.set(name, result);
      if (!(address && name === "pool")) await save(directory, name, result);
    } catch (error) {
      const status =
        error instanceof CoinGeckoHttpError ? `HTTP ${error.status}` : "no HTTP status";
      console.error(
        `${name}: FAILED (${status}): ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  const poolResult = results.get("pool");
  const liquidityKeys = poolResult
    ? findMatchingKeys(poolResult.raw, /liquidity|reserve.*usd|tvl/i)
    : [];
  console.log(
    `Pool liquidity USD field(s): ${liquidityKeys.join(", ") || "not found / endpoint failed"}`,
  );
  const infoResult = results.get("token-info");
  const securityKeys = infoResult
    ? findMatchingKeys(infoResult.raw, /mint_authority|freeze_authority|security|score/i)
    : [];
  console.log(
    `Token authority/security/score field(s): ${securityKeys.join(", ") || "not found / endpoint failed"}`,
  );
  const eventsResult = results.get("liquidity-events");
  const eventData =
    eventsResult && Array.isArray(eventsResult.raw.data) ? eventsResult.raw.data : [];
  const firstEvent = eventData[0];
  const eventFields =
    typeof firstEvent === "object" && firstEvent !== null
      ? Object.keys(nestedAttributes({ data: firstEvent } as JsonObject))
      : [];
  const timeKeys = eventsResult
    ? findMatchingKeys(eventsResult.raw, /timestamp|created_at|block_time|time$/i)
    : [];
  const eventTimes = collectTimestamps(eventData).sort((a, b) => a - b);
  if (eventsResult) {
    const paginationKeys = findMatchingKeys(
      eventsResult.raw,
      /^(links|next|prev|cursor|pagination|page|total_pages|next_page|next_cursor)$/i,
    );
    console.log(
      `Liquidity event pagination fields: ${paginationKeys.join(", ") || "none observed"}`,
    );
  }
  console.log(
    `Liquidity event attribute fields: ${eventFields.join(", ") || "not found / endpoint failed"}`,
  );
  if (typeof firstEvent === "object" && firstEvent !== null) {
    console.log(`Liquidity event record fields: ${Object.keys(firstEvent).join(", ")}`);
  }
  console.log(
    `Liquidity event time field(s): ${timeKeys[0] ?? "unknown"}; events returned: ${eventsResult ? eventData.length : "unknown"}; oldest: ${eventTimes[0] === undefined ? "unknown" : new Date(eventTimes[0]).toISOString()}; newest: ${eventTimes.at(-1) === undefined ? "unknown" : new Date(eventTimes.at(-1)!).toISOString()}`,
  );
  const ohlcv = results.get("ohlcv-day");
  if (ohlcv) {
    const candles = nestedAttributes(ohlcv.raw).ohlcv_list;
    const times = Array.isArray(candles)
      ? candles
          .flatMap((candle: unknown) =>
            Array.isArray(candle) && typeof candle[0] === "number" ? [candle[0] * 1000] : [],
          )
          .sort((a, b) => a - b)
      : [];
    const oldest = times[0];
    const newest = times.at(-1);
    const gaps = times.slice(1).some((time, index) => time - times[index]! > 86_400_000);
    const createdAt = Date.parse(pool.pool_created_at ?? "");
    const day = 86_400_000;
    const creationDay = Math.floor(createdAt / day) * day;
    const reachesCreation =
      oldest === undefined || !Number.isFinite(creationDay)
        ? "unknown"
        : times.includes(creationDay)
          ? "yes"
          : "no";
    console.log(
      `Daily OHLCV: ${times.length} candles; oldest: ${oldest === undefined ? "unknown" : new Date(oldest).toISOString()}; newest: ${newest === undefined ? "unknown" : new Date(newest).toISOString()}; pool created: ${pool.pool_created_at ?? "unknown"}; includes UTC creation day: ${reachesCreation}; gaps between returned days: ${oldest === undefined ? "unknown" : gaps ? "yes" : "no"}`,
    );
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
