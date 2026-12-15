import { WINDOW_SHARE } from "./horizons";
import type { InsightReading } from "./types";

/**
 * The reading closest to `firstSeen + hours`, if one falls inside the allowed window.
 * Readings must be sorted oldest first.
 */
export function readingAt(readings: InsightReading[], firstSeen: number, hours: number) {
  const target = firstSeen + hours * 3_600_000;
  const slack = hours * WINDOW_SHARE * 3_600_000;
  let best: InsightReading | null = null;
  for (const r of readings) {
    const d = Math.abs(r.t - target);
    if (d > slack) continue;
    if (!best || d < Math.abs(best.t - target)) best = r;
  }
  return best;
}
