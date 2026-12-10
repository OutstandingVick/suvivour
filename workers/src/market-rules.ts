export const horizonSeconds = { "1h": 3600, "24h": 86400, "7d": 604800 } as const;
export type Horizon = keyof typeof horizonSeconds;
export const stakeUnits = 1_000_000;
export const marketSeed = 20 * stakeUnits;
export const maxOpenPerRun = 3;
export const maxOpenMarkets = 15;

// Parse CoinGecko's decimal USD value and round half up without binary floating-point ties.
export function usdCents(
  value: unknown,
  divisor = 1n,
  rounding: "nearest" | "floor" = "nearest",
): bigint | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const match = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(value));
  if (!match || !match[1]) return null;
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? 0) - fraction.length;
  if (fraction.length > 32 || match[1].length > 20 || Math.abs(exponent) > 100 || divisor <= 0n)
    return null;
  const denominator = 10n ** BigInt(Math.max(-exponent, 0)) * divisor;
  const numerator = BigInt(match[1] + fraction) * 100n * 10n ** BigInt(Math.max(exponent, 0));
  const cents = (numerator + (rounding === "nearest" ? denominator / 2n : 0n)) / denominator;
  return cents <= 18_446_744_073_709_551_615n ? cents : null;
}

export function usdString(cents: bigint): string {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

export function splitSeed(odds: number, cap: bigint): { survives: number; dies: number } {
  if (!Number.isFinite(odds) || odds < 0.02 || odds > 0.98)
    throw new Error("Invalid survival odds");
  if (cap < BigInt(marketSeed)) throw new Error("Configured agent cap is below the 20 sUSDC seed");
  const survives = Math.round(odds * marketSeed);
  return { survives, dies: marketSeed - survives };
}

export function marketOutcome(observed: bigint, threshold: bigint): "survives" | "dies" {
  return observed >= threshold ? "survives" : "dies";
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
