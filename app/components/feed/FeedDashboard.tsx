"use client";

import { useMemo, useState } from "react";
import type { FeedRow, OpenMarketRow } from "@/lib/server/data";
import { PoolsTable } from "../PoolsTable";
import { BubblePanel } from "./BubblePanel";
import { DexChips } from "./DexChips";
import { FeedStats } from "./FeedStats";
import { OpenMarketsPanel } from "./OpenMarketsPanel";
import { TopLists } from "./TopLists";

/** Birdeye-style dashboard: DEX chips filter every panel below them. */
export function FeedDashboard({
  rows,
  markets,
  fetchedAt,
}: {
  rows: FeedRow[];
  markets: OpenMarketRow[];
  fetchedAt: number;
}) {
  const [dex, setDex] = useState<string | null>(null);
  const dexes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) if (r.pool.dex) counts.set(r.pool.dex, (counts.get(r.pool.dex) ?? 0) + 1);
    return [...counts].map(([d, count]) => ({ dex: d, count })).sort((a, b) => b.count - a.count);
  }, [rows]);
  const visible = dex ? rows.filter((r) => r.pool.dex === dex) : rows;
  const visibleMarkets = dex ? markets.filter((m) => m.dex === dex) : markets;

  return (
    <div className="space-y-6">
      <DexChips dexes={dexes} value={dex} onChange={setDex} />
      <FeedStats rows={visible} openMarkets={visibleMarkets.length} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <TopLists rows={visible} />
        <BubblePanel rows={visible} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <PoolsTable rows={visible} fetchedAt={fetchedAt} />
        <OpenMarketsPanel markets={visibleMarkets} now={fetchedAt} />
      </div>
    </div>
  );
}
