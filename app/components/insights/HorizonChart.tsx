import { Up } from "@/components/icons";
import type { Horizon } from "@/lib/insights/horizons";
import { dexName } from "@/lib/insights/labels";
import { sortForHorizon } from "@/lib/insights/sort";
import type { LaunchpadStat } from "@/lib/insights/types";

/** Horizontal bars of survival rate for one horizon, with the sample size on every row. */
export function HorizonChart({ horizon, launchpads }: { horizon: Horizon; launchpads: LaunchpadStat[] }) {
  const rows = sortForHorizon(launchpads, horizon);
  return (
    <figure className="rounded-3xl bg-surface p-5 sm:p-6">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-display text-2xl text-text">{horizon}h</span>
        <span className="text-xs text-muted">
          <Up /> still above $100
        </span>
      </figcaption>
      <ul className="mt-5 space-y-4">
        {rows.map((l) => {
          const s = l.horizons[horizon];
          return (
            <li key={l.dex}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-text">{dexName(l.dex)}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {s.rate === null ? (
                    <span className="text-xs">not enough data · n={s.n}</span>
                  ) : (
                    <>
                      <span className="font-semibold text-text">{Math.round(s.rate * 100)}%</span>{" "}
                      <span className="text-xs">n={s.n}</span>
                    </>
                  )}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--brown)_14%,transparent)]">
                {s.rate !== null && (
                  <div
                    className="h-full rounded-full bg-[var(--brown)]"
                    style={{ width: `${Math.max(2, s.rate * 100)}%` }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
