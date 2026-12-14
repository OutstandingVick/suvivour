"use client";

import { Side } from "@/components/icons";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { usd } from "@/lib/format";

export interface ChartPoint {
  t: number;
  usd: number;
}

const time = (t: number) =>
  new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function TooltipCard({
  active,
  payload,
  threshold,
}: TooltipContentProps<number, string> & { threshold: number }) {
  const point = payload?.[0]?.payload as ChartPoint | undefined;
  if (!active || !point) return null;
  const above = point.usd >= threshold;
  return (
    <div className="num min-w-48 rounded-2xl border border-border bg-surface-2/95 px-4 py-3 text-sm shadow-xl backdrop-blur">
      <div className="text-text">
        {new Date(point.t).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
      </div>
      <div className="mt-2 flex justify-between gap-6">
        <span className="text-muted">Liquidity</span>
        <span className="text-text">{usd(point.usd)}</span>
      </div>
      <div className="mt-1 flex justify-between gap-6">
        <span className="text-muted">vs threshold</span>
        <span className={above ? "text-survives-text" : "text-dies-text"}>
          <Side up={above} /> {(((point.usd - threshold) / threshold) * 100).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export function LiquidityChart({
  points,
  threshold,
  expiryMs,
  height = 340,
}: {
  points: ChartPoint[];
  threshold: number;
  expiryMs: number;
  height?: number;
}) {
  if (points.length < 2)
    return (
      <p className="grid place-items-center text-sm text-muted" style={{ height }}>
        Not enough liquidity snapshots in this window to draw a chart.
      </p>
    );
  const values = points.map((p) => p.usd).concat(threshold);
  const pad = (Math.max(...values) - Math.min(...values)) * 0.15 || threshold * 0.1;
  const last = points.at(-1)!;
  const showExpiry = expiryMs <= last.t + 6 * 3_600_000;
  return (
    <div
      style={{ height }}
      role="img"
      aria-label={`Liquidity is ${usd(last.usd)} against a ${usd(threshold)} threshold`}
    >
      <ResponsiveContainer>
        <AreaChart data={points} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="liq-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--lime)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--lime)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", showExpiry ? Math.max(last.t, expiryMs) : "dataMax"]}
            tickFormatter={time}
            stroke="var(--muted)"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            minTickGap={48}
          />
          <YAxis
            orientation="right"
            domain={[Math.max(0, Math.min(...values) - pad), Math.max(...values) + pad]}
            tickFormatter={(v: number) => usd(v, { compact: true })}
            stroke="var(--muted)"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            width={60}
          />
          <Tooltip
            content={(props) => (
              <TooltipCard
                {...(props as TooltipContentProps<number, string>)}
                threshold={threshold}
              />
            )}
            cursor={{ stroke: "var(--muted)", strokeDasharray: "2 3" }}
          />
          <ReferenceLine
            y={threshold}
            stroke="var(--brown)"
            strokeDasharray="3 4"
            label={{
              value: `Survive ≥ ${usd(threshold)}`,
              fill: "var(--dies-text)",
              fontSize: 11,
              position: "insideBottomLeft",
            }}
          />
          {showExpiry && (
            <ReferenceLine
              x={expiryMs}
              stroke="var(--muted)"
              strokeDasharray="2 4"
              label={{
                value: "Expiry",
                fill: "var(--muted)",
                fontSize: 11,
                position: "insideTopRight",
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="usd"
            stroke="var(--survives-text)"
            strokeWidth={2}
            fill="url(#liq-fill)"
            dot={false}
            activeDot={{
              r: 4,
              fill: "var(--survives-text)",
              stroke: "var(--surface)",
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
