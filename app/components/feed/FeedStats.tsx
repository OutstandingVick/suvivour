import { pct, usd } from "@/lib/format";
import type { FeedRow } from "@/lib/server/data";

/** Headline numbers across the visible pools. */
export function FeedStats({ rows, openMarkets }: { rows: FeedRow[]; openMarkets: number }) {
  const liquidity = rows.reduce((n, r) => n + (r.liquidityUsd ?? 0), 0);
  const surviving = rows.filter((r) => r.score.survival_probability >= 0.5).length;
  const avg = rows.length
    ? rows.reduce((n, r) => n + r.score.survival_probability, 0) / rows.length
    : null;
  const stats = [
    { label: "Pools scored · 6h", value: String(rows.length), tone: "text-text" },
    { label: "Tracked liquidity", value: usd(liquidity, { compact: true }), tone: "text-text" },
    {
      label: "Average survival",
      value: avg === null ? "—" : `▲ ${pct(avg)}`,
      tone: "text-survives-text",
    },
    {
      label: "Likely to die",
      value: `▼ ${rows.length - surviving}`,
      tone: "text-dies-text",
    },
    { label: "Open markets", value: String(openMarkets), tone: "text-info" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-border/60 sm:grid-cols-5">
      {stats.map((s) => (
        <div key={s.label} className="bg-surface px-5 py-4 last:col-span-2 sm:last:col-span-1">
          <dt className="text-xs text-muted">{s.label}</dt>
          <dd className={`num mt-1 text-2xl font-semibold ${s.tone}`}>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
