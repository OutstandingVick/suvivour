"use client";

import { Side } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { age, dexLabel, horizonLabel, shortAddress, signedPct, usd } from "@/lib/format";
import type { FeedRow } from "@/lib/server/data";
import { Odds } from "./Odds";
import { Sparkline } from "./Sparkline";
import { FilterPill, Panel } from "./Panel";
import { PoolTile } from "./PoolTile";
import { EmptyState } from "./States";

type SortKey = "odds" | "liquidity" | "change" | "age" | "name";
const columns: { key: SortKey | null; label: string; className?: string }[] = [
  { key: "name", label: "Pool" },
  { key: null, label: "DEX", className: "hidden md:table-cell" },
  { key: "age", label: "Age", className: "hidden sm:table-cell" },
  { key: "liquidity", label: "Liquidity" },
  { key: "change", label: "24h change", className: "hidden sm:table-cell" },
  { key: null, label: "24h trend", className: "hidden sm:table-cell" },
  { key: "odds", label: "Survival odds" },
  { key: null, label: "Market" },
];

export function PoolsTable({ rows, fetchedAt }: { rows: FeedRow[]; fetchedAt: number }) {
  const router = useRouter();
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "odds", dir: -1 });
  const [onlyMarkets, setOnlyMarkets] = useState(false);
  const [now, setNow] = useState(fetchedAt);

  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
      setNow(Date.now());
    }, 60_000);
    return () => clearInterval(id);
  }, [router]);

  const sorted = useMemo(() => {
    const value = (r: FeedRow): number | string => {
      switch (sort.key) {
        case "odds":
          return r.score.survival_probability;
        case "liquidity":
          return r.liquidityUsd ?? -1;
        case "change":
          return r.change24h ?? -Infinity;
        case "age":
          return -Date.parse(r.pool.pool_created_at ?? r.pool.first_seen_at);
        case "name":
          return (r.pool.name ?? r.pool.address).toLowerCase();
      }
    };
    return rows
      .filter((r) => !onlyMarkets || r.market)
      .sort((a, b) => (value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0) * sort.dir);
  }, [rows, sort, onlyMarkets]);

  const toggle = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key ? (-s.dir as 1 | -1) : key === "name" ? 1 : -1 }));

  const presets: { label: string; key: SortKey }[] = [
    { label: "Top odds", key: "odds" },
    { label: "Top liquidity", key: "liquidity" },
    { label: "Top movers", key: "change" },
    { label: "Newest", key: "age" },
  ];

  return (
    <Panel
      title={
        <>
          All pools <span className="num ml-1 text-xs font-normal text-muted">{sorted.length}</span>
        </>
      }
      actions={
        <>
          <div role="radiogroup" aria-label="Sort preset" className="flex flex-wrap gap-1">
            {presets.map((p) => (
              <FilterPill
                key={p.key}
                active={sort.key === p.key}
                onClick={() => setSort({ key: p.key, dir: -1 })}
              >
                {p.label}
              </FilterPill>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={onlyMarkets}
            onClick={() => setOnlyMarkets((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              onlyMarkets ? "bg-text text-page" : "bg-bg text-muted hover:text-text"
            }`}
          >
            Has open market
          </button>
        </>
      }
    >
      {sorted.length === 0 ? (
        <EmptyState title={onlyMarkets ? "No open markets right now" : "No freshly scored pools"}>
          The agent scores new pools every few minutes and opens markets on the strongest
          candidates.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full sm:min-w-[560px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                {columns.map((c) => (
                  <th
                    key={c.label}
                    scope="col"
                    className={`px-4 py-2.5 font-normal ${c.className ?? ""}`}
                    aria-sort={
                      c.key && sort.key === c.key
                        ? sort.dir === 1
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {c.key ? (
                      <button
                        type="button"
                        onClick={() => toggle(c.key!)}
                        className="hover:text-text"
                      >
                        {c.label}
                        {sort.key === c.key && (
                          <span aria-hidden> {sort.dir === 1 ? "↑" : "↓"}</span>
                        )}
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr
                  key={r.pool.address}
                  className="border-t border-border/50 hover:bg-surface-2/60"
                >
                  <td className="px-3 py-3 sm:px-4">
                    <div className="flex items-center gap-3">
                      <PoolTile name={r.pool.name ?? "Pool"} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-text">
                          {r.pool.name ?? "Unnamed pool"}
                        </div>
                        <div className="num text-xs text-muted">{shortAddress(r.pool.address)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">
                    {r.pool.dex ? dexLabel(r.pool.dex) : "—"}
                  </td>
                  <td className="num hidden px-4 py-3 text-muted sm:table-cell">
                    {age(r.pool.pool_created_at ?? r.pool.first_seen_at, now)}
                  </td>
                  <td className="num px-4 py-3">{usd(r.liquidityUsd, { compact: true })}</td>
                  <td
                    className={`num hidden px-4 py-3 sm:table-cell ${
                      r.change24h === null
                        ? "text-muted"
                        : r.change24h >= 0
                          ? "text-survives-text"
                          : "text-dies-text"
                    }`}
                  >
                    {r.change24h !== null && (
                      <>
                        <Side up={r.change24h >= 0} />{" "}
                      </>
                    )}
                    {signedPct(r.change24h)}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <Sparkline points={r.trend} />
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    <Odds p={r.score.survival_probability} label={false} />
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    {r.market?.market_pubkey ? (
                      <Link
                        href={`/market/${r.market.market_pubkey}`}
                        className="inline-flex whitespace-nowrap rounded-full bg-text px-3 py-1 text-xs font-semibold text-page hover:opacity-90"
                        aria-label={`Open ${horizonLabel(r.market.horizon)} market for ${r.pool.name ?? r.pool.address}`}
                      >
                        <span className="hidden sm:inline">Open market ·&nbsp;</span>
                        {r.market.horizon}
                      </Link>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p
        className="num border-t border-border/50 px-5 py-3 text-xs text-muted"
        aria-live="polite"
        suppressHydrationWarning
      >
        Refreshes every 60s · updated {new Date(now).toLocaleTimeString()}
      </p>
    </Panel>
  );
}
