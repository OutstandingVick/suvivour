"use client";

import { g } from "@/components/icons";
import { useState } from "react";

const num = (s: string) => Math.max(0, Number(s) || 0);
const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** Mirrors the program's settlement: stake back, plus your share of the losing pot, minus the fee on profit. */
export function PayoutCalculator() {
  const [side, setSide] = useState<"survives" | "dies">("dies");
  const [stake, setStake] = useState("50");
  const [sv, setSv] = useState("120");
  const [di, setDi] = useState("80");
  const [fee, setFee] = useState("0");

  const s = num(stake);
  const mine = (side === "survives" ? num(sv) : num(di)) + s;
  const other = side === "survives" ? num(di) : num(sv);
  const profit = mine > 0 ? (s * other) / mine : 0;
  const net = s + profit * (1 - Math.min(num(fee), 100) / 100);
  const odds = num(sv) + num(di) > 0 ? num(sv) / (num(sv) + num(di)) : null;

  const field = (label: string, value: string, set: (v: string) => void, suffix: string) => (
    <label className="block">
      <span className="text-xs text-muted">{g(label)}</span>
      <span className="mt-1 flex items-center rounded-xl bg-[var(--page)] px-3 py-2 ring-1 ring-border/70 focus-within:ring-[var(--ink)]/40">
        <input
          inputMode="decimal"
          value={value}
          onChange={(e) => set(e.target.value)}
          className="num w-full bg-transparent text-text outline-none"
        />
        <span className="text-xs text-muted">{suffix}</span>
      </span>
    </label>
  );

  return (
    <div className="mt-6 max-w-2xl rounded-[1.75rem] bg-surface p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-[var(--page)] p-1 text-sm font-semibold">
        {(["survives", "dies"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSide(k)}
            aria-pressed={side === k}
            className={`rounded-full py-2 transition ${side === k ? "bg-[var(--ink)] text-[var(--lime)]" : "text-muted"}`}
          >
            {g(k === "survives" ? "▲ SURVIVES" : "▼ DIES")}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {field("Your stake", stake, setStake, "sUSDC")}
        {field("Fee on profit", fee, setFee, "%")}
        {field("Pot on ▲ SURVIVES now", sv, setSv, "sUSDC")}
        {field("Pot on ▼ DIES now", di, setDi, "sUSDC")}
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-border/60 pt-5">
        <div>
          <p className="text-xs text-muted">
            If {g(side === "survives" ? "▲ SURVIVES" : "▼ DIES")} wins, you get back
          </p>
          <p className="num text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {fmt(net)} sUSDC
          </p>
        </div>
        <div className="num text-sm text-muted sm:text-right">
          <p>Profit {fmt(net - s)} sUSDC</p>
          <p>
            Crowd odds{" "}
            {odds === null
              ? "—"
              : g(`▲ ${Math.round(odds * 100)}% · ▼ ${100 - Math.round(odds * 100)}%`)}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        If it loses you get 0. If the market is voided you get your stake back.
      </p>
    </div>
  );
}
