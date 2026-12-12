const round = (n: number) => Math.round(n * 100) / 100;

export interface Bubble<T> {
  item: T;
  x: number;
  y: number;
  r: number;
}

/**
 * Greedy circle packing inside a width × height box: largest first, each circle placed at the
 * first spiral position (around the centre) that overlaps nothing. Deterministic, so the server
 * render and the client render agree.
 */
export function packBubbles<T>(
  items: T[],
  weight: (item: T) => number,
  width: number,
  height: number,
  gap = 4,
): Bubble<T>[] {
  const weights = items.map((i) => Math.max(0, weight(i)));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  // Fill roughly 55% of the box; area is proportional to weight, with a floor for tiny pools.
  const area = width * height * 0.55;
  const minR = Math.min(width, height) * 0.045;
  const order = items
    .map((item, i) => ({
      item,
      r: Math.max(minR, Math.sqrt(((weights[i]! / total) * area) / Math.PI)),
    }))
    .sort((a, b) => b.r - a.r);

  const placed: Bubble<T>[] = [];
  const cx = width / 2;
  const cy = height / 2;
  const fits = (x: number, y: number, r: number) =>
    x - r >= 0 &&
    x + r <= width &&
    y - r >= 0 &&
    y + r <= height &&
    placed.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r + gap);

  for (const { item, r: wanted } of order) {
    let r = wanted;
    let spot: { x: number; y: number } | null = null;
    while (!spot && r >= minR * 0.6) {
      for (let step = 0; step < 2400 && !spot; step++) {
        const angle = step * 0.35;
        const dist = step * 0.9;
        const x = cx + Math.cos(angle) * dist * (width / height);
        const y = cy + Math.sin(angle) * dist;
        if (fits(x, y, r)) spot = { x, y };
      }
      if (!spot) r *= 0.85;
    }
    // Round so server and client produce byte-identical SVG (avoids hydration mismatches).
    if (spot) placed.push({ item, r: round(r), x: round(spot.x), y: round(spot.y) });
  }
  return placed;
}
