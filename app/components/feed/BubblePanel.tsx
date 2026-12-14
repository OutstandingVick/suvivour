"use client";

import { Down, Up } from "@/components/icons";
import { useState } from "react";
import type { FeedRow } from "@/lib/server/data";
import { BubbleMap, type BubbleMetric } from "./BubbleMap";

const metrics: { id: BubbleMetric; label: string }[] = [
  { id: "liquidity", label: "Liquidity" },
  { id: "odds", label: "Odds" },
  { id: "change", label: "24h move" },
];

/** Bubble map card with a metric switch and a soft lime glow behind the bubbles. */
export function BubblePanel({ rows }: { rows: FeedRow[] }) {
  const [metric, setMetric] = useState<BubbleMetric>("liquidity");
  return (
    <section
      aria-labelledby="bubble-title"
      className="relative flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-3xl bg-surface"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-[var(--lime)] opacity-[0.25] blur-3xl"
      />
      <header className="relative flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <h2 id="bubble-title" className="text-sm font-semibold text-text">
          Bubble map
          <span className="ml-2 text-xs font-normal text-muted">
            <Up /> lime ring survives · <Down /> brown ring dies
          </span>
        </h2>
        <div role="tablist" aria-label="Bubble size" className="flex rounded-full bg-bg p-1">
          {metrics.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={metric === m.id}
              onClick={() => setMetric(m.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                metric === m.id ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>
      <div className="relative flex-1 p-3">
        <BubbleMap rows={rows} metric={metric} />
      </div>
    </section>
  );
}
