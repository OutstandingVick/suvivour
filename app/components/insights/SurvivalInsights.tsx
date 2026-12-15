import { CoinGeckoAttribution } from "@/components/Attribution";
import { HORIZONS } from "@/lib/insights/horizons";
import { buildHeadline } from "@/lib/insights/headline";
import type { SurvivalInsight } from "@/lib/insights/types";
import { HeadlineCard } from "./HeadlineCard";
import { HorizonChart } from "./HorizonChart";
import { HowCalculated } from "./HowCalculated";

/** Survival by launchpad: headline, one chart per horizon, attribution and method. */
export function SurvivalInsights({ insight, showTitle = true }: { insight: SurvivalInsight; showTitle?: boolean }) {
  const headline = buildHeadline(insight);
  return (
    <section aria-labelledby="survival-by-launchpad" className="space-y-4">
      {showTitle && (
        <h2 id="survival-by-launchpad" className="font-display text-3xl text-text">
          Survival by launchpad
        </h2>
      )}
      <HeadlineCard headline={headline} />
      {insight.launchpads.length === 0 ? (
        <p className="rounded-3xl bg-surface p-6 text-sm text-muted">
          Not enough data: no launchpad has 10 tracked pools yet.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {HORIZONS.map((h) => (
            <HorizonChart key={h} horizon={h} launchpads={insight.launchpads} />
          ))}
        </div>
      )}
      <HowCalculated />
      <CoinGeckoAttribution />
    </section>
  );
}
