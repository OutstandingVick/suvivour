import type { LiquidityPoint } from "@/lib/server/data";

/** Tiny liquidity trend. Lime when liquidity rose over the window, brown when it fell. */
export function Sparkline({
  points,
  width = 112,
  height = 32,
}: {
  points: LiquidityPoint[];
  width?: number;
  height?: number;
}) {
  if (points.length < 2) return <span className="text-xs text-muted">no trend yet</span>;
  const xs = points.map((p) => p.t);
  const ys = points.map((p) => p.usd);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const sx = (x: number) => ((x - x0) / (x1 - x0 || 1)) * (width - 2) + 1;
  const sy = (y: number) => height - 1 - ((y - y0) / (y1 - y0 || 1)) * (height - 2);
  const d = points
    .map((p, i) => `${i ? "L" : "M"}${sx(p.t).toFixed(1)},${sy(p.usd).toFixed(1)}`)
    .join("");
  const up = ys.at(-1)! >= ys[0]!;
  const change = ((ys.at(-1)! - ys[0]!) / (ys[0]! || 1)) * 100;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Liquidity ${up ? "up" : "down"} ${Math.abs(change).toFixed(0)}% over 24 hours`}
    >
      <path
        d={d}
        fill="none"
        stroke={up ? "var(--survives)" : "var(--dies-text)"}
        strokeWidth={1.5}
      />
    </svg>
  );
}
