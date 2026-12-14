import { Side } from "@/components/icons";
import Link from "next/link";
import { pct } from "@/lib/format";
import type { MarketTab } from "@/lib/server/data";
import { PoolTile } from "../PoolTile";

/** Horizontal strip of open markets, like the reference's pair tabs. */
export function MarketTabs({ tabs, current }: { tabs: MarketTab[]; current: string }) {
  if (tabs.length === 0) return null;
  return (
    <nav
      aria-label="Open markets"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
    >
      {tabs.map((t) => {
        const active = t.market_pubkey === current;
        const name = t.pool_name ?? "Pool";
        return (
          <Link
            key={t.market_pubkey}
            href={`/market/${t.market_pubkey}`}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
              active
                ? "border-transparent bg-surface shadow-md"
                : "border-transparent bg-surface/60 hover:bg-surface"
            }`}
          >
            <PoolTile name={name} size="sm" />
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-text">
                {name} <span className="font-normal text-muted">· {t.horizon}</span>
              </span>
              <span
                className={`num text-xs ${t.opening_odds >= 0.5 ? "text-survives-text" : "text-dies-text"}`}
              >
                <Side up={t.opening_odds >= 0.5} /> {pct(t.opening_odds)} survive
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
