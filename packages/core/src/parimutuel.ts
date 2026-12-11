// Mirrors program/programs/suvivour/src/settlement.rs. Amounts are sUSDC base units (6 decimals).
export type BetSide = "survives" | "dies";
export interface Pools {
  survives: bigint;
  dies: bigint;
}

export const SUSDC_DECIMALS = 6;
export const SUSDC_UNIT = 1_000_000n;

/** Crowd-implied SURVIVES probability from vault totals, or null for an empty market. */
export function crowdOdds(pools: Pools): number | null {
  const total = pools.survives + pools.dies;
  if (total === 0n) return null;
  return Number((pools.survives * 1_000_000n) / total) / 1_000_000;
}

/** Net payout of a winning stake, exactly as `claim` computes it. */
export function settledPayout(
  stake: bigint,
  winningTotal: bigint,
  losingTotal: bigint,
  feeBps: number,
) {
  if (stake <= 0n) return { net: 0n, fee: 0n, profit: 0n };
  if (winningTotal === 0n) return { net: stake, fee: 0n, profit: 0n };
  const profit = (stake * losingTotal) / winningTotal;
  const fee = (profit * BigInt(feeBps)) / 10_000n;
  return { net: stake + profit - fee, fee, profit: profit - fee };
}

/** Payout if a new bet wins and nobody else bets after it. */
export function estimatePayout(pools: Pools, side: BetSide, amount: bigint, feeBps: number) {
  const winning = (side === "survives" ? pools.survives : pools.dies) + amount;
  const losing = side === "survives" ? pools.dies : pools.survives;
  return settledPayout(amount, winning, losing, feeBps);
}

/**
 * DIES stake whose profit roughly offsets losing an LP position of `lossUnits` if the pool dies.
 * Solves amount * survives / (dies + amount) * (1 - fee) = loss. Returns null when the SURVIVES
 * pool is too small to ever cover the loss.
 */
export function hedgeAmount(pools: Pools, lossUnits: bigint, feeBps: number): bigint | null {
  if (lossUnits <= 0n) return 0n;
  const keep = 10_000n - BigInt(feeBps);
  if (keep <= 0n) return null;
  const target = (lossUnits * 10_000n + keep - 1n) / keep;
  if (pools.survives <= target) return null;
  const amount = (target * pools.dies + pools.survives - target - 1n) / (pools.survives - target);
  return amount > 0n ? amount : 1n;
}

export function toUnits(value: string): bigint | null {
  const match = /^(\d{1,12})(?:\.(\d{0,6}))?$/.exec(value.trim());
  if (!match) return null;
  return BigInt(match[1]!) * SUSDC_UNIT + BigInt((match[2] ?? "").padEnd(6, "0") || "0");
}

export function fromUnits(units: bigint): number {
  return Number(units) / Number(SUSDC_UNIT);
}
