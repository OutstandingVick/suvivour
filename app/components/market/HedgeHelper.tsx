"use client";

import { Down, Up } from "@/components/icons";
import { fromUnits, hedgeAmount, toUnits, type Pools } from "@suvivour/core/browser";
import { useState } from "react";
import { susdc } from "@/lib/format";

/** Suggest a DIES stake whose winnings roughly cover an LP position lost if the pool dies. */
export function HedgeHelper({
  pools,
  feeBps,
  onUse,
}: {
  pools: Pools;
  feeBps: number;
  onUse: (amount: string) => void;
}) {
  const [position, setPosition] = useState("");
  const loss = toUnits(position);
  const amount = loss && loss > 0n ? hedgeAmount(pools, loss, feeBps) : null;

  return (
    <div className="mt-6 rounded-2xl bg-bg p-4">
      <h3 className="text-sm font-semibold text-text">Hedge my LP</h3>
      <label htmlFor="lp-size" className="mt-2 block text-xs text-muted">
        Your LP position (USD)
      </label>
      <input
        id="lp-size"
        inputMode="decimal"
        placeholder="e.g. 50"
        value={position}
        onChange={(e) => setPosition(e.target.value)}
        className="num mt-1 w-full rounded-xl border border-transparent bg-surface px-3 py-2 text-text focus:border-info focus:outline-none"
      />
      {loss && loss > 0n && (
        <div className="mt-3 text-sm" aria-live="polite">
          {amount === null ? (
            <p className="text-dies-text">
              The <Up /> SURVIVES pool ({susdc(pools.survives)}) is too small to cover that loss.
              Hedge part of it instead.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>
                Bet{" "}
                <span className="num font-semibold text-dies-text">
                  <Down /> {susdc(amount)}
                </span>{" "}
                on DIES
              </p>
              <button
                type="button"
                onClick={() =>
                  onUse(
                    fromUnits(amount)
                      .toFixed(6)
                      .replace(/\.?0+$/, ""),
                  )
                }
                className="rounded-full border border-dies px-3 py-1 text-xs text-dies-text hover:bg-dies-soft"
              >
                Use this amount
              </button>
            </div>
          )}
        </div>
      )}
      <p className="mt-2 text-xs text-muted">
        Assumes 1 sUSDC ≈ $1, that a dead pool costs you the whole position, and that nobody bets
        after you.
      </p>
    </div>
  );
}
