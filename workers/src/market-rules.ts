import { usdCents } from "@suvivour/core";

export { marketOutcome, usdCents, usdString } from "@suvivour/core";
export const horizonSeconds = { "1h": 3600, "24h": 86400, "7d": 604800 } as const;
export type Horizon = keyof typeof horizonSeconds;
export const stakeUnits = 1_000_000;
export const marketSeed = 20 * stakeUnits;
export const maxOpenPerRun = 3;
export const maxOpenMarkets = 15;

export function splitSeed(odds: number, cap: bigint): { survives: number; dies: number } {
  if (!Number.isFinite(odds) || odds < 0.02 || odds > 0.98)
    throw new Error("Invalid survival odds");
  if (cap < BigInt(marketSeed)) throw new Error("Configured agent cap is below the 20 sUSDC seed");
  const survives = Math.round(odds * marketSeed);
  return { survives, dies: marketSeed - survives };
}


type Candidate = {
  pool_address: string;
  created_at: string;
  survival_probability: number;
  liquidity: unknown;
};
export const activeKey = (pool: string, horizon: Horizon) => `${pool}:${horizon}`;
export function candidates<T extends Candidate>(
  scores: readonly T[],
  active: ReadonlySet<string>,
  horizons: readonly Horizon[],
  now: number,
) {
  const seen = new Set<string>();
  return scores.flatMap((score) => {
    if (seen.has(score.pool_address)) return [];
    seen.add(score.pool_address);
    const time = Date.parse(score.created_at);
    if (!Number.isFinite(time) || time > now || now - time >= 30 * 60_000) return [];
    if (
      !Number.isFinite(score.survival_probability) ||
      score.survival_probability < 0.02 ||
      score.survival_probability > 0.98 ||
      usdCents(score.liquidity) === null ||
      Number(score.liquidity) <= 1_000
    )
      return [];
    return horizons
      .filter((h) => !active.has(activeKey(score.pool_address, h)))
      .map((horizon) => ({ score, horizon, threshold: usdCents(score.liquidity, 2n)! }));
  });
}
