import { featureNames, type Features, type FeatureName } from "./features";

// An uncalibrated, threshold- and horizon-agnostic heuristic in probability points.
export const scoreConfig = {
  version: "rules-v2",
  baseRate: 0.55,
  unknown: -0.015,
  min: 0.02,
  max: 0.98,
  mintAuthorityActive: { active: -0.2 },
  freezeAuthorityActive: { active: -0.16 },
  lockedLiquidityPct: { low: 20, high: 70, lowImpact: -0.14, highImpact: 0.12 },
  top10HolderPct: { high: 60, impact: -0.16 },
  liquidityUsd: { drainedBelow: 100, low: 5000, impact: -0.14 },
  buySellRatio24h: { low: 0.7, impact: -0.08 },
  gtScore: { high: 75, impact: 0.08 },
  liquidityTrend: { low: -20, high: 20, lowImpact: -0.13, highImpact: 0.1 },
  volume24hUsd: { impact: 0 },
  poolAgeHours: { impact: 0 },
} as const;

export interface Factor {
  name: FeatureName;
  value: number | boolean | null;
  impact: number;
  sourceSnapshotId: string | null;
  baselineSnapshotId?: string;
  probabilityCap?: number;
}

const c = scoreConfig;
const impacts: { [K in FeatureName]: (value: NonNullable<Features[K]["value"]>) => number } = {
  liquidityUsd: (v) => (v < c.liquidityUsd.low ? c.liquidityUsd.impact : 0),
  lockedLiquidityPct: (v) =>
    v < c.lockedLiquidityPct.low
      ? c.lockedLiquidityPct.lowImpact
      : v >= c.lockedLiquidityPct.high
        ? c.lockedLiquidityPct.highImpact
        : 0,
  mintAuthorityActive: (v) => (v ? c.mintAuthorityActive.active : 0),
  freezeAuthorityActive: (v) => (v ? c.freezeAuthorityActive.active : 0),
  top10HolderPct: (v) => (v > c.top10HolderPct.high ? c.top10HolderPct.impact : 0),
  gtScore: (v) => (v >= c.gtScore.high ? c.gtScore.impact : 0),
  buySellRatio24h: (v) => (v < c.buySellRatio24h.low ? c.buySellRatio24h.impact : 0),
  volume24hUsd: () => c.volume24hUsd.impact,
  poolAgeHours: () => c.poolAgeHours.impact,
  liquidityTrend: (v) =>
    v <= c.liquidityTrend.low
      ? c.liquidityTrend.lowImpact
      : v >= c.liquidityTrend.high
        ? c.liquidityTrend.highImpact
        : 0,
};

function scoreFactor<K extends FeatureName>(name: K, features: Features): Factor {
  const measurement = features[name];
  return {
    name,
    ...measurement,
    impact: measurement.value === null ? c.unknown : impacts[name](measurement.value),
  };
}

export function scorePool(features: Features) {
  const factors = featureNames.map((name) => scoreFactor(name, features));
  const liquidity = factors.find((factor) => factor.name === "liquidityUsd");
  const drained =
    typeof liquidity?.value === "number" && liquidity.value < c.liquidityUsd.drainedBelow;
  if (drained) liquidity.probabilityCap = c.min;
  const probability = factors.reduce((sum, factor) => sum + factor.impact, c.baseRate as number);
  return {
    survivalProbability: drained
      ? c.min
      : Math.round(Math.min(c.max, Math.max(c.min, probability)) * 10000) / 10000,
    factors,
  };
}
