import { ALIVE_USD, HORIZONS, MIN_SAMPLE, WINDOW_SHARE, type Horizon } from "./horizons";
import { readingAt } from "./reading";
import type { HorizonStat, InsightPool, InsightReading, LaunchpadStat, SurvivalInsight } from "./types";

/**
 * Survival per launchpad. A pool counts at a horizon only when it is old enough for the
 * whole window to have passed and a reading was taken inside that window.
 */
export function computeSurvival(
  pools: InsightPool[],
  readings: InsightReading[],
  now = Date.now(),
): SurvivalInsight {
  const byPool = new Map<string, InsightReading[]>();
  for (const r of readings) {
    const list = byPool.get(r.pool) ?? [];
    list.push(r);
    byPool.set(r.pool, list);
  }
  for (const list of byPool.values()) list.sort((a, b) => a.t - b.t);

  const byDex = new Map<string, InsightPool[]>();
  for (const p of pools) {
    const list = byDex.get(p.dex) ?? [];
    list.push(p);
    byDex.set(p.dex, list);
  }

  const launchpads: LaunchpadStat[] = [];
  const tooSmall: SurvivalInsight["tooSmall"] = [];
  for (const [dex, list] of byDex) {
    if (list.length < MIN_SAMPLE) {
      tooSmall.push({ dex, tracked: list.length });
      continue;
    }
    const horizons = {} as Record<Horizon, HorizonStat>;
    for (const h of HORIZONS) {
      const windowEnd = h * (1 + WINDOW_SHARE) * 3_600_000;
      let n = 0;
      let alive = 0;
      for (const p of list) {
        if (now - p.firstSeenAt < windowEnd) continue;
        const r = readingAt(byPool.get(p.address) ?? [], p.firstSeenAt, h);
        if (!r) continue;
        n += 1;
        if (r.usd > ALIVE_USD) alive += 1;
      }
      horizons[h] = { horizon: h, n, alive, rate: n >= MIN_SAMPLE ? alive / n : null };
    }
    launchpads.push({ dex, tracked: list.length, horizons });
  }
  launchpads.sort((a, b) => b.tracked - a.tracked);
  tooSmall.sort((a, b) => b.tracked - a.tracked);
  return { generatedAt: now, launchpads, tooSmall };
}
