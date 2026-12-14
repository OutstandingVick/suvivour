import { g } from "@/components/icons";
import type { FeedRow } from "@/lib/server/data";
import { RankedList } from "./RankedList";

/** Split panel: strongest and weakest pools side by side, like Trending Tokens / Profitable Traders. */
export function TopLists({ rows }: { rows: FeedRow[] }) {
  const byOdds = [...rows].sort(
    (a, b) => b.score.survival_probability - a.score.survival_probability,
  );
  const strongest = byOdds.filter((r) => r.score.survival_probability >= 0.5).slice(0, 8);
  const weakest = byOdds
    .filter((r) => r.score.survival_probability < 0.5)
    .reverse()
    .slice(0, 8);
  const half = (title: string, list: FeedRow[], empty: string) => (
    <div className="min-w-0">
      <h2 className="flex min-h-16 items-center px-6 pt-5 pb-2 text-sm font-semibold text-text">
        {g(title)}
      </h2>
      <RankedList rows={list} empty={empty} />
    </div>
  );
  return (
    <section
      aria-label="Strongest and weakest pools"
      className="grid min-w-0 overflow-hidden rounded-3xl bg-surface md:grid-cols-2 md:divide-x md:divide-border/40"
    >
      {half("▲ Most likely to survive", strongest, "No pools above 50% right now.")}
      {half("▼ Most at risk", weakest, "No pools below 50% right now.")}
    </section>
  );
}
