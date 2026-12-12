"use client";

import { useMemo, useState } from "react";
import { CoinGeckoAttribution } from "../Attribution";
import { LiquidityChart, type ChartPoint } from "./LiquidityChart";

const ranges = [
  { id: "1h", label: "1H", ms: 3_600_000 },
  { id: "6h", label: "6H", ms: 6 * 3_600_000 },
  { id: "24h", label: "24H", ms: 24 * 3_600_000 },
  { id: "all", label: "All", ms: Infinity },
] as const;

/** Chart card with a segmented timeframe control, like the reference's CEX/DEX switch. */
export function ChartPanel({
  points,
  threshold,
  expiryMs,
}: {
  points: ChartPoint[] | null;
  threshold: number;
  expiryMs: number;
}) {
  const [range, setRange] = useState<(typeof ranges)[number]["id"]>("all");
  const visible = useMemo(() => {
    if (!points) return [];
    const ms = ranges.find((r) => r.id === range)!.ms;
    const end = points.at(-1)?.t ?? Date.now();
    return points.filter((p) => end - p.t <= ms);
  }, [points, range]);

  return (
    <section aria-labelledby="chart-title" className="rounded-3xl bg-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="chart-title" className="text-sm font-semibold text-text">
            Liquidity over time
          </h2>
          <p className="text-xs text-muted">
            CoinGecko <code>reserve_in_usd</code> from stored snapshots
          </p>
        </div>
        <div role="tablist" aria-label="Chart range" className="flex rounded-full bg-bg p-1">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={range === r.id}
              onClick={() => setRange(r.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                range === r.id ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {points === null ? (
        <p className="grid h-[340px] place-items-center text-sm text-muted">
          Liquidity history is unavailable right now.
        </p>
      ) : (
        <LiquidityChart points={visible} threshold={threshold} expiryMs={expiryMs} />
      )}
      <div className="mt-3 flex justify-end">
        <CoinGeckoAttribution />
      </div>
    </section>
  );
}
