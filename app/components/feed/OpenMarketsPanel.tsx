"use client";

import { Side } from "@/components/icons";
import Link from "next/link";
import { useMemo, useState } from "react";
import { dexLabel, horizonLabel, pct, timeLeft, usd } from "@/lib/format";
import type { OpenMarketRow } from "@/lib/server/data";
import { FilterPill, Panel } from "../Panel";
import { PoolTile } from "../PoolTile";

/** Open markets list, the feed's version of the reference's Large Trades panel. */
export function OpenMarketsPanel({ markets, now }: { markets: OpenMarketRow[]; now: number }) {
  const horizons = useMemo(() => [...new Set(markets.map((m) => m.horizon))], [markets]);
  const [horizon, setHorizon] = useState<string | null>(null);
  const shown = markets.filter((m) => !horizon || m.horizon === horizon);

  return (
    <Panel
      title={
        <>
          Open markets{" "}
          <span className="num ml-1 text-xs font-normal text-muted">{markets.length}</span>
        </>
      }
      actions={
        <div role="radiogroup" aria-label="Horizon" className="flex flex-wrap gap-1">
          <FilterPill active={horizon === null} onClick={() => setHorizon(null)}>
            All
          </FilterPill>
          {horizons.map((h) => (
            <FilterPill key={h} active={horizon === h} onClick={() => setHorizon(h)}>
              {horizonLabel(h)}
            </FilterPill>
          ))}
        </div>
      }
    >
      {shown.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">
          No open markets right now. The agent opens new ones every few minutes.
        </p>
      ) : (
        <ul className="max-h-[520px] divide-y divide-border/50 overflow-y-auto">
          {shown.map((m) => {
            const up = m.opening_odds >= 0.5;
            const name = m.pool_name ?? "Pool";
            return (
              <li key={m.market_pubkey}>
                <Link
                  href={`/market/${m.market_pubkey}`}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 py-3 transition hover:bg-surface-2/60 sm:grid-cols-[auto_1fr_auto_auto]"
                >
                  <PoolTile name={name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-text">{name}</span>
                    <span className="num block truncate text-xs text-muted">
                      ≥ {usd(m.threshold_usd, { compact: true })} for {horizonLabel(m.horizon)} ·{" "}
                      {m.dex ? dexLabel(m.dex) : "—"}
                    </span>
                  </span>
                  <span
                    className={`num text-right text-sm font-semibold ${up ? "text-survives-text" : "text-dies-text"}`}
                  >
                    <Side up={up} /> {pct(m.opening_odds)}
                  </span>
                  <span
                    className="num hidden w-20 text-right text-xs text-muted sm:block"
                    suppressHydrationWarning
                  >
                    {timeLeft(m.expiry_at, now)} left
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
