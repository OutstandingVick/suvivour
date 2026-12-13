import { MARK_PATH } from "../../Logo";

/**
 * Each stage of the intro is a shape drawn on a small offscreen canvas.
 * The particle field samples filled pixels from it, so a shape is just a draw call.
 */
export const SHAPE_W = 320;
export const SHAPE_H = 220;

type Draw = (c: CanvasRenderingContext2D) => void;

const droplet: Draw = (c) => {
  // A new pool: a single drop of liquidity.
  c.beginPath();
  c.moveTo(160, 20);
  c.bezierCurveTo(205, 85, 230, 120, 230, 150);
  c.arc(160, 150, 70, 0, Math.PI, false);
  c.bezierCurveTo(90, 120, 115, 85, 160, 20);
  c.fill();
};

const risingBars: Draw = (c) => {
  // Liquidity pours in: a rising bar chart.
  [30, 55, 70, 95, 120, 150, 175].forEach((h, i) => c.fillRect(40 + i * 36, 200 - h, 24, h));
};

const twoSides: Draw = (c) => {
  // The crowd picks a side: ▲ and ▼.
  c.beginPath();
  c.moveTo(95, 30);
  c.lineTo(160, 170);
  c.lineTo(30, 170);
  c.closePath();
  c.moveTo(225, 190);
  c.lineTo(290, 50);
  c.lineTo(160, 50);
  c.closePath();
  c.fill();
};

const drain: Draw = (c) => {
  // Liquidity drains: a falling line.
  c.lineWidth = 18;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  [
    [20, 40],
    [80, 60],
    [120, 45],
    [170, 110],
    [210, 95],
    [250, 160],
    [300, 195],
  ].forEach(([x, y], i) => (i ? c.lineTo(x!, y!) : c.moveTo(x!, y!)));
  c.stroke();
};

const clock: Draw = (c) => {
  // The window closes.
  c.lineWidth = 16;
  c.beginPath();
  c.arc(160, 110, 88, 0, Math.PI * 2);
  c.stroke();
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(160, 110);
  c.lineTo(160, 50);
  c.moveTo(160, 110);
  c.lineTo(205, 135);
  c.stroke();
};

const survives: Draw = (c) => {
  // Settled: one ▲, the pool made it.
  c.beginPath();
  c.moveTo(160, 15);
  c.lineTo(255, 200);
  c.lineTo(65, 200);
  c.closePath();
  c.fill();
};

const mark: Draw = (c) => {
  // The Suvivour mark, centred.
  const p = new Path2D(MARK_PATH);
  c.save();
  c.translate(160 - 101.5 * 0.78, 110 - 135 * 0.78);
  c.scale(0.78, 0.78);
  c.fill(p);
  c.translate(101.5, 135);
  c.rotate(Math.PI);
  c.translate(-101.5, -135);
  c.fill(p);
  c.restore();
};

export interface Stage {
  draw: Draw;
  caption: string;
  /** Hours left in the market at this stage; null shows the final word instead. */
  hoursLeft: number | null;
  tick: string;
}

export const STAGES: Stage[] = [
  { draw: droplet, caption: "A pool is born.", hoursLeft: 24, tick: "Launch" },
  { draw: risingBars, caption: "Liquidity pours in.", hoursLeft: 18, tick: "Liquidity" },
  { draw: twoSides, caption: "The crowd picks a side.", hoursLeft: 12, tick: "Bets" },
  { draw: drain, caption: "Some of it drains away.", hoursLeft: 5, tick: "Drain" },
  { draw: clock, caption: "The window closes.", hoursLeft: 0.5, tick: "Expiry" },
  { draw: survives, caption: "This one survives.", hoursLeft: null, tick: "Settled" },
];

export const FINAL = mark;

/** Sample up to `count` points from a shape, in shape-space pixels. */
export function samplePoints(draw: Draw, count: number): [number, number][] {
  const cv = document.createElement("canvas");
  cv.width = SHAPE_W;
  cv.height = SHAPE_H;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  draw(c);
  const data = c.getImageData(0, 0, SHAPE_W, SHAPE_H).data;
  const filled: [number, number][] = [];
  for (let y = 0; y < SHAPE_H; y += 2)
    for (let x = 0; x < SHAPE_W; x += 2)
      if (data[(y * SHAPE_W + x) * 4 + 3]! > 128) filled.push([x, y]);
  const out: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const p = filled[Math.floor(Math.random() * filled.length)] ?? [SHAPE_W / 2, SHAPE_H / 2];
    out.push([p[0] + Math.random() * 2, p[1] + Math.random() * 2]);
  }
  return out;
}
