import type { Horizon } from "./horizons";

/** One pool as the insight needs it. */
export interface InsightPool {
  address: string;
  dex: string;
  firstSeenAt: number;
}

/** One liquidity reading for a pool. */
export interface InsightReading {
  pool: string;
  t: number;
  usd: number;
}

/** Survival at one horizon for one launchpad. `rate` is null when n is below the minimum. */
export interface HorizonStat {
  horizon: Horizon;
  n: number;
  alive: number;
  rate: number | null;
}

export interface LaunchpadStat {
  dex: string;
  tracked: number;
  horizons: Record<Horizon, HorizonStat>;
}

export interface SurvivalInsight {
  generatedAt: number;
  launchpads: LaunchpadStat[];
  /** Launchpads seen but below the tracked-pool minimum. */
  tooSmall: { dex: string; tracked: number }[];
}
