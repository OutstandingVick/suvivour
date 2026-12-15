import { HORIZONS, type Horizon } from "./horizons";
import { dexName } from "./labels";
import type { SurvivalInsight } from "./types";

export interface Headline {
  text: string;
  dex: string;
  horizon: Horizon;
}

/**
 * One sentence from the real numbers: the launchpad with the highest drain rate at the
 * longest horizon that has any qualifying sample. Null when nothing qualifies.
 */
export function buildHeadline(insight: SurvivalInsight): Headline | null {
  for (const h of [...HORIZONS].reverse()) {
    const rows = insight.launchpads
      .map((l) => l.horizons[h])
      .map((s, i) => ({ s, dex: insight.launchpads[i].dex }))
      .filter(({ s }) => s.rate !== null);
    if (rows.length === 0) continue;
    const worst = rows.reduce((a, b) => ((b.s.rate as number) < (a.s.rate as number) ? b : a));
    const drained = Math.round((1 - (worst.s.rate as number)) * 100);
    const when = h === 1 ? "within 1 hour" : `within ${h} hours`;
    return {
      dex: worst.dex,
      horizon: h,
      text: `${drained}% of ${dexName(worst.dex)} pools were drained ${when} (n=${worst.s.n}).`,
    };
  }
  return null;
}
