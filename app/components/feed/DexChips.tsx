"use client";

import { dexLabel } from "@/lib/format";

/** DEX filter row, the feed's version of the reference's chain chips. */
export function DexChips({
  dexes,
  value,
  onChange,
}: {
  dexes: { dex: string; count: number }[];
  value: string | null;
  onChange: (dex: string | null) => void;
}) {
  const chip = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
      active
        ? "bg-survives text-on-lime shadow-sm ring-1 ring-black/15"
        : "bg-surface text-muted hover:bg-surface-2 hover:text-text"
    }`;
  const total = dexes.reduce((n, d) => n + d.count, 0);
  return (
    <div
      role="radiogroup"
      aria-label="Filter by DEX"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
    >
      <button
        type="button"
        role="radio"
        aria-checked={value === null}
        onClick={() => onChange(null)}
        className={chip(value === null)}
      >
        All DEXes <span className="num opacity-70">{total}</span>
      </button>
      {dexes.map((d) => (
        <button
          key={d.dex}
          type="button"
          role="radio"
          aria-checked={value === d.dex}
          onClick={() => onChange(d.dex)}
          className={chip(value === d.dex)}
        >
          {dexLabel(d.dex)} <span className="num opacity-70">{d.count}</span>
        </button>
      ))}
    </div>
  );
}
