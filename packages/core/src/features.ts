export const featureNames = [
  "liquidityUsd",
  "lockedLiquidityPct",
  "mintAuthorityActive",
  "freezeAuthorityActive",
  "top10HolderPct",
  "gtScore",
  "buySellRatio24h",
  "volume24hUsd",
  "poolAgeHours",
  "liquidityTrend",
] as const;
export type FeatureName = (typeof featureNames)[number];
export interface Feature<T = number | boolean> {
  value: T | null;
  sourceSnapshotId: string | null;
  baselineSnapshotId?: string;
}
export type Features = {
  [K in FeatureName]: Feature<
    K extends "mintAuthorityActive" | "freezeAuthorityActive" ? boolean : number
  >;
};
export interface FeatureSnapshot {
  id: string;
  endpoint: string;
  fetched_at: string;
  raw: unknown;
}

const record = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const rawAttributes = (raw: unknown) => record(record(record(raw).data).attributes);
const attributes = (row?: FeatureSnapshot) => rawAttributes(row?.raw);
export const firstHolderPath = "raw->data->attributes->holders->0";

export function hasHolderEntries(raw: unknown): boolean {
  const holders = rawAttributes(raw).holders;
  return Array.isArray(holders) && holders.length > 0;
}
const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const numeric = (value: unknown, max = Infinity): number | null => {
  const text = typeof value === "string" ? value.trim() : "";
  const n = typeof value === "number" ? value : decimal.test(text) ? Number(text) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};
const authority = (value: unknown) => (value === "yes" ? true : value === "no" ? false : null);
const feature = <T>(value: T | null, row?: FeatureSnapshot): Feature<T> => ({
  value,
  sourceSnapshotId: row?.id ?? null,
});
const instant = (value: unknown) => (typeof value === "string" ? Date.parse(value) : NaN);

function holderConcentration(value: unknown): number | null {
  if (!Array.isArray(value) || value.length < 10) return null;
  const byRank = new Map(
    value.map((entry: unknown) => {
      const holder = record(entry);
      return [numeric(holder.rank), numeric(holder.percentage, 100)] as const;
    }),
  );
  let sum = 0;
  for (let rank = 1; rank <= 10; rank++) {
    const pct = byRank.get(rank);
    if (pct == null) return null;
    sum += pct;
  }
  return sum <= 100.01 ? Math.min(sum, 100) : null;
}

export function extractFeatures(snapshots: readonly FeatureSnapshot[]): Features {
  const sorted = snapshots
    .filter((row) => Number.isFinite(instant(row.fetched_at)))
    .sort((a, b) => instant(a.fetched_at) - instant(b.fetched_at) || a.id.localeCompare(b.id));
  const pools = sorted.filter((row) => /\/pools\/[^/?]+$/.test(row.endpoint));
  const pool = pools.at(-1);
  const info = sorted.filter((row) => row.endpoint.endsWith("/info")).at(-1);
  const holderRows = sorted.filter((row) => row.endpoint.endsWith("/top_holders"));
  const holders = holderRows.filter((row) => hasHolderEntries(row.raw)).at(-1) ?? holderRows.at(-1);
  const a = attributes(pool);
  const token = attributes(info);
  const liquidity = numeric(a.reserve_in_usd);
  const earliest = pools[0];
  const baseline = numeric(attributes(earliest).reserve_in_usd);
  const change =
    earliest && earliest !== pool && liquidity !== null && baseline !== null && baseline > 0
      ? (liquidity / baseline - 1) * 100
      : NaN;
  const trend = feature(Number.isFinite(change) ? change : null, pool);
  if (trend.value !== null && earliest) trend.baselineSnapshotId = earliest.id;
  // The trades feed is cursor-paginated. Pool detail reports actual rolling 24h totals.
  const h24 = record(record(a.transactions).h24);
  const buys = numeric(h24.buys);
  const sells = numeric(h24.sells);
  const age = (instant(pool?.fetched_at) - instant(a.pool_created_at)) / 3_600_000;
  return {
    liquidityUsd: feature(liquidity, pool),
    lockedLiquidityPct: feature(numeric(a.locked_liquidity_percentage, 100), pool),
    mintAuthorityActive: feature(authority(token.mint_authority), info),
    freezeAuthorityActive: feature(authority(token.freeze_authority), info),
    top10HolderPct: feature(holderConcentration(attributes(holders).holders), holders),
    gtScore: feature(numeric(token.gt_score, 100), info),
    buySellRatio24h: feature(
      buys !== null && sells !== null && buys + sells > 0 ? (buys + 1) / (sells + 1) : null,
      pool,
    ),
    volume24hUsd: feature(numeric(record(a.volume_usd).h24), pool),
    poolAgeHours: feature(numeric(age), pool),
    liquidityTrend: trend,
  };
}
