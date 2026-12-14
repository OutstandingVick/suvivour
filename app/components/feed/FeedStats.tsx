import { g } from "@/components/icons";
import type { FeedRow } from "@/lib/server/data";

/** Three quiet counts under the hero figure. */
export function FeedStats({ rows, openMarkets }: { rows: FeedRow[]; openMarkets: number }) {
  const surviving = rows.filter((r) => r.score.survival_probability >= 0.5).length;
  const stats = [
    { label: "Pools scored", value: String(rows.length), tone: "text-text" },
    { label: "▲ Likely to survive", value: String(surviving), tone: "text-survives-text" },
    { label: "▼ Likely to die", value: String(rows.length - surviving), tone: "text-dies-text" },
    { label: "Open markets", value: String(openMarkets), tone: "text-text" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-border/40 sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-surface px-6 py-5">
          <dt className="text-xs text-muted">{g(s.label)}</dt>
          <dd className={`num mt-1 text-xl ${s.tone}`}>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
