"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { packBubbles } from "@/lib/bubbles";
import { pct, usd } from "@/lib/format";
import type { FeedRow } from "@/lib/server/data";

const W = 640;
const H = 400;

export type BubbleMetric = "liquidity" | "odds" | "change";

const weightOf: Record<BubbleMetric, (r: FeedRow) => number> = {
  liquidity: (r) => r.liquidityUsd ?? 0,
  odds: (r) => r.score.survival_probability ** 2,
  change: (r) => Math.abs(r.change24h ?? 0),
};

/** Pools as packed bubbles: size by the chosen metric, ring colour by survival side. */
export function BubbleMap({
  rows,
  metric = "liquidity",
}: {
  rows: FeedRow[];
  metric?: BubbleMetric;
}) {
  const router = useRouter();
  const [hover, setHover] = useState<string | null>(null);
  const bubbles = useMemo(
    () => packBubbles(rows.slice(0, 40), weightOf[metric], W, H),
    [rows, metric],
  );
  if (bubbles.length === 0)
    return (
      <p className="grid h-full place-items-center p-10 text-sm text-muted">No pools to map yet.</p>
    );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="list"
      aria-label="Pools bubble map"
    >
      <defs>
        <radialGradient id="bubble-hero" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="var(--brown)" />
          <stop offset="100%" stopColor="color-mix(in oklab, var(--brown) 55%, black)" />
        </radialGradient>
        <radialGradient id="bubble-up" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="color-mix(in oklab, var(--lime) 22%, var(--surface-2))" />
          <stop offset="100%" stopColor="var(--surface)" />
        </radialGradient>
        <radialGradient id="bubble-down" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="color-mix(in oklab, var(--brown) 45%, var(--surface-2))" />
          <stop offset="100%" stopColor="var(--surface)" />
        </radialGradient>
      </defs>
      {bubbles.map((b, i) => {
        const r = b.item;
        const p = r.score.survival_probability;
        const up = p >= 0.5;
        const hero = i === 0;
        const name = (r.pool.name ?? "Pool").split("/")[0]!.trim();
        const href = r.market?.market_pubkey ? `/market/${r.market.market_pubkey}` : null;
        const value =
          metric === "liquidity"
            ? usd(r.liquidityUsd, { compact: true })
            : metric === "change" && r.change24h !== null
              ? `${r.change24h >= 0 ? "+" : ""}${(r.change24h * 100).toFixed(1)}%`
              : `${up ? "▲" : "▼"} ${pct(p)}`;
        const big = b.r > 34;
        const active = hover === r.pool.address;
        return (
          <g
            key={r.pool.address}
            role="listitem"
            aria-label={`${r.pool.name ?? "Pool"}: ${up ? "survives" : "dies"} ${pct(p)}, liquidity ${usd(r.liquidityUsd)}`}
            tabIndex={href ? 0 : -1}
            onClick={() => href && router.push(href)}
            onKeyDown={(e) => e.key === "Enter" && href && router.push(href)}
            onMouseEnter={() => setHover(r.pool.address)}
            onMouseLeave={() => setHover(null)}
            className={`transition-transform outline-none ${href ? "cursor-pointer" : ""}`}
            style={{
              transformOrigin: `${b.x}px ${b.y}px`,
              transform: active ? "scale(1.05)" : undefined,
            }}
          >
            <circle
              cx={b.x}
              cy={b.y}
              r={b.r}
              fill={hero ? "url(#bubble-hero)" : up ? "url(#bubble-up)" : "url(#bubble-down)"}
              stroke={hero ? "none" : up ? "var(--survives-text)" : "var(--brown)"}
              strokeOpacity={active ? 1 : 0.55}
              strokeWidth={hero ? 0 : 1.5}
            />
            {big || hero ? (
              <>
                <text
                  x={b.x}
                  y={b.y - (hero ? b.r * 0.08 : 2)}
                  textAnchor="middle"
                  fontSize={Math.round(hero ? Math.min(34, b.r * 0.32) : Math.max(9, b.r * 0.26))}
                  fontWeight={700}
                  fill={hero ? "var(--lavender)" : "var(--text)"}
                >
                  {name.slice(0, hero ? 10 : 8).toUpperCase()}
                </text>
                <text
                  x={b.x}
                  y={b.y + (hero ? b.r * 0.22 : b.r * 0.3)}
                  textAnchor="middle"
                  fontSize={hero ? Math.min(24, b.r * 0.2) : Math.max(8, b.r * 0.2)}
                  fontWeight={600}
                  className="num"
                  fill={hero ? "var(--lime)" : up ? "var(--survives-text)" : "var(--dies-text)"}
                >
                  {value}
                </text>
              </>
            ) : (
              <text
                x={b.x}
                y={b.y + 3}
                textAnchor="middle"
                fontSize={Math.max(7, b.r * 0.32)}
                fontWeight={700}
                fill={up ? "var(--survives-text)" : "var(--dies-text)"}
              >
                {up ? "▲" : "▼"}
                {name.slice(0, 4).toUpperCase()}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
