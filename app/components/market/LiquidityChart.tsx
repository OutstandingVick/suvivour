"use client";

import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usd } from "@/lib/format";

export interface ChartPoint {
  t: number;
  usd: number;
}

const time = (t: number) =>
  new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function LiquidityChart({
  points,
  threshold,
  expiryMs,
}: {
  points: ChartPoint[];
  threshold: number;
  expiryMs: number;
}) {
  if (points.length < 2)
    return (
      <p className="py-12 text-center text-sm text-muted">
        Not enough liquidity snapshots yet to draw a chart.
      </p>
    );
  const values = points.map((p) => p.usd).concat(threshold);
  const pad = (Math.max(...values) - Math.min(...values)) * 0.15 || threshold * 0.1;
  const last = points.at(-1)!;
  return (
    <figure>
      <div
        className="h-64 w-full"
        role="img"
        aria-label={`Liquidity is ${usd(last.usd)} against a ${usd(threshold)} threshold`}
      >
        <ResponsiveContainer>
          <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={["dataMin", Math.max(last.t, Math.min(expiryMs, last.t + 6 * 3_600_000))]}
              tickFormatter={time}
              stroke="var(--muted)"
              tick={{ fontSize: 11 }}
            />
            <YAxis
              domain={[Math.max(0, Math.min(...values) - pad), Math.max(...values) + pad]}
              tickFormatter={(v: number) => usd(v, { compact: true })}
              stroke="var(--muted)"
              tick={{ fontSize: 11 }}
              width={64}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--text)",
              }}
              labelFormatter={(t) => new Date(Number(t)).toLocaleString()}
              formatter={(v) => [usd(Number(v)), "Liquidity"]}
            />
            <ReferenceLine
              y={threshold}
              stroke="var(--lavender)"
              strokeDasharray="6 4"
              label={{
                value: `Threshold ${usd(threshold)}`,
                fill: "var(--lavender)",
                fontSize: 11,
                position: "insideTopLeft",
              }}
            />
            {expiryMs <= last.t + 6 * 3_600_000 && (
              <ReferenceLine
                x={expiryMs}
                stroke="var(--muted)"
                strokeDasharray="2 4"
                label={{ value: "Expiry", fill: "var(--muted)", fontSize: 11 }}
              />
            )}
            <Line
              type="monotone"
              dataKey="usd"
              stroke="var(--lime)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-xs text-muted">
        Liquidity (CoinGecko <code>reserve_in_usd</code>) from stored snapshots. Dashed line: the
        threshold to survive.
      </figcaption>
    </figure>
  );
}
