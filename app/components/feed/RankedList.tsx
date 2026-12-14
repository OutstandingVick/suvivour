import { Side } from "@/components/icons";
import Link from "next/link";
import { pct, usd } from "@/lib/format";
import type { FeedRow } from "@/lib/server/data";
import { PoolTile } from "../PoolTile";

/** Compact three-column ranking, like the reference's Trending Tokens table. */
export function RankedList({ rows, empty }: { rows: FeedRow[]; empty: string }) {
  if (rows.length === 0)
    return <p className="px-5 py-10 text-center text-sm text-muted">{empty}</p>;
  return (
    <table className="w-full table-fixed text-sm">
      <thead className="text-left text-xs text-muted">
        <tr>
          <th scope="col" className="w-auto px-5 py-2.5 font-normal">
            Pool
          </th>
          <th scope="col" className="w-20 px-2 py-2.5 text-right font-normal">
            Liquidity
          </th>
          <th scope="col" className="w-24 px-5 py-2.5 text-right font-normal">
            Odds
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const p = r.score.survival_probability;
          const name = r.pool.name ?? "Pool";
          const cell = (
            <span className="flex min-w-0 items-center gap-2.5">
              <PoolTile name={name} size="xs" />
              <span className="truncate font-semibold text-text">{name}</span>
            </span>
          );
          return (
            <tr key={r.pool.address} className="border-t border-border/50 hover:bg-surface-2/60">
              <td className="px-5 py-2.5">
                {r.market?.market_pubkey ? (
                  <Link href={`/market/${r.market.market_pubkey}`} className="hover:underline">
                    {cell}
                  </Link>
                ) : (
                  cell
                )}
              </td>
              <td className="num px-2 py-2.5 text-right text-text">
                {usd(r.liquidityUsd, { compact: true })}
              </td>
              <td
                className={`num px-5 py-2.5 text-right font-semibold ${p >= 0.5 ? "text-survives-text" : "text-dies-text"}`}
              >
                <Side up={p >= 0.5} /> {pct(p)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
