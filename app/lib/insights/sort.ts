import type { Horizon } from "./horizons";
import type { LaunchpadStat } from "./types";

/** Launchpads for one horizon chart: rated ones by survival, highest first, then the rest by size. */
export function sortForHorizon(launchpads: LaunchpadStat[], h: Horizon) {
  return [...launchpads].sort((a, b) => {
    const ra = a.horizons[h].rate;
    const rb = b.horizons[h].rate;
    if (ra !== null && rb !== null) return rb - ra || b.horizons[h].n - a.horizons[h].n;
    if (ra !== null) return -1;
    if (rb !== null) return 1;
    return b.tracked - a.tracked;
  });
}
