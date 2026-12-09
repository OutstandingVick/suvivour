import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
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
  const entries = Array.isArray(value) ? value.map((item) => ["", item] as const) : Object.entries(value);
  return entries.flatMap(([key, child]) => {
    const candidate = /timestamp|created_at|block_time|time$/i.test(key) && typeof child === "string" ? Date.parse(child) : Number.NaN;
    return [...(Number.isFinite(candidate) ? [candidate] : []), ...collectTimestamps(child)];
  });
};

async function save(name: string, result: CoinGeckoResult): Promise<void> {
  await writeFile(
    join(outputDir, `${name}.json`),
    `${JSON.stringify(result.raw, null, 2)}\n`,
    "utf8",
  );
  console.log(`${name}: HTTP ${result.status}; top-level fields: ${topFields(result.raw)}`);
}

async function main(): Promise<void> {
  await mkdir(outputDir, { recursive: true });
  const client = new CoinGeckoClient();
  const newPools = await client.getNewPools(1);
  await save("new-pools", newPools);
  const resources = Array.isArray(newPools.data) ? newPools.data : [];
  const pool = extractPool(resources[0], newPools.fetchedAt);
  if (!pool?.base_token_address)
    throw new Error("new_pools did not return a pool with a base token address");

  const checks: Array<[string, () => Promise<CoinGeckoResult>]> = [
    ["pool", () => client.getPool(pool.address)],
    ["trades", () => client.getPoolTrades(pool.address)],
    ["token-info", () => client.getTokenInfo(pool.base_token_address!)],
    ["top-holders", () => client.getTopHolders(pool.base_token_address!)],
    ["liquidity-events", () => client.getLiquidityEvents(pool.address)],
  ];
  const results = new Map<string, CoinGeckoResult>();
  for (const [name, request] of checks) {
    try {
      const result = await request();
      results.set(name, result);
      await save(name, result);
    } catch (error) {
      const status = error instanceof CoinGeckoHttpError ? `HTTP ${error.status}` : "no HTTP status";
      console.error(`${name}: FAILED (${status}): ${error instanceof Error ? error.message : String(error)}`);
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
  const eventTimes = eventsResult ? collectTimestamps(eventsResult.raw).sort((a, b) => a - b) : [];
  console.log(
    `Liquidity event attribute fields: ${eventFields.join(", ") || "not found / endpoint failed"}`,
  );
  console.log(
    `Liquidity event time field(s): ${timeKeys.join(", ") || "not found / endpoint failed"}; events returned: ${eventData.length}; oldest: ${eventTimes[0] === undefined ? "unknown" : new Date(eventTimes[0]).toISOString()}; newest: ${eventTimes.at(-1) === undefined ? "unknown" : new Date(eventTimes.at(-1)!).toISOString()}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
