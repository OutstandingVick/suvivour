"use client";

import { g } from "@/components/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { FINAL, SHAPE_H, SHAPE_W, STAGES, samplePoints } from "./shapes";

const STAGE_MS = 1700;
const FINAL_MS = 2200;
const SEEN_KEY = "suvivour:intro-seen";

/**
 * Opening sequence: lime dots morph through a pool's day (launch → liquidity → bets →
 * drain → expiry → settled) above a sliding timeline and a big countdown, then gather
 * into the Suvivour mark and fade into the hero. Plays once per browser session,
 * never under reduced motion, and can always be skipped.
 */
export function Intro() {
  const [phase, setPhase] = useState<"pending" | "playing" | "leaving" | "done">("pending");
  const [stage, setStage] = useState(0);
  const [final, setFinal] = useState(false);
  const [counter, setCounter] = useState(24 * 3600);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const finish = useCallback(() => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setPhase("leaving");
    setTimeout(() => setPhase("done"), 700);
  }, []);

  // Decide on mount whether to play at all.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || sessionStorage.getItem(SEEN_KEY)) setPhase("done");
    else setPhase("playing");
  }, []);

  // Lock scrolling and allow Escape to skip while playing.
  useEffect(() => {
    if (phase !== "playing") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, finish]);

  // Stage clock.
  useEffect(() => {
    if (phase !== "playing") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    STAGES.forEach((_, i) => timers.push(setTimeout(() => setStage(i), i * STAGE_MS)));
    timers.push(setTimeout(() => setFinal(true), STAGES.length * STAGE_MS));
    timers.push(setTimeout(finish, STAGES.length * STAGE_MS + FINAL_MS));
    return () => timers.forEach(clearTimeout);
  }, [phase, finish]);

  // Countdown eases toward each stage's hours left.
  useEffect(() => {
    if (phase !== "playing") return;
    const target = (STAGES[stage]?.hoursLeft ?? 0) * 3600;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const k = 1 - Math.exp(-Math.min((now - last) / 1000, 0.25) * 4.5);
      last = now;
      setCounter((c) => {
        const next = c + (target - c) * k;
        return Math.abs(next - target) < 1 ? target : next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, stage]);

  // Particle field.
  useEffect(() => {
    if (phase !== "playing") return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const small = window.innerWidth < 640;
    const N = small ? 1100 : 2200;
    const shapes = [...STAGES.map((s) => samplePoints(s.draw, N)), samplePoints(FINAL, N)];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.1 + 0.5,
      a: Math.random() * 0.5 + 0.5,
    }));
    let target = 0;
    const setTarget = (i: number) => (target = i);
    (cv as HTMLCanvasElement & { __setTarget?: (i: number) => void }).__setTarget = setTarget;

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      // Time-based easing, so the morph lands on time even when frames are dropped.
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      const t = now / 16;
      const ease = 1 - Math.exp(-dt * 5.5);
      const scale = Math.min(w / SHAPE_W, (h * 0.42) / SHAPE_H) * 0.9;
      const ox = w / 2 - (SHAPE_W * scale) / 2;
      const oy = h * 0.3 - (SHAPE_H * scale) / 2;
      const shape = shapes[target]!;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const p = pts[i]!;
        const [sx, sy] = shape[i]!;
        // Spring toward the target with a little shimmer, like the reference's living dots.
        const tx = ox + sx * scale + Math.sin(t * 0.03 + i) * 0.8;
        const ty = oy + sy * scale + Math.cos(t * 0.027 + i * 1.3) * 0.8;
        p.x += (tx - p.x) * ease;
        p.y += (ty - p.y) * ease;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = i % 9 === 0 ? "#c8bcdc" : "#c6f91f";
        ctx.fillRect(p.x, p.y, p.r, p.r);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [phase]);

  // Point the particles at the current stage.
  useEffect(() => {
    const cv = canvasRef.current as
      (HTMLCanvasElement & { __setTarget?: (i: number) => void }) | null;
    cv?.__setTarget?.(final ? STAGES.length : stage);
  }, [stage, final]);

  if (phase === "done" || phase === "pending") return null;

  const current = STAGES[stage]!;
  const hrs = Math.floor(counter / 3600);
  const mins = Math.floor((counter % 3600) / 60);
  const secs = Math.floor(counter % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  // Timeline slides so the active tick sits under the centre marker.
  const TICK_GAP = 180;

  return (
    <div
      role="dialog"
      aria-label="Suvivour intro"
      className={`fixed inset-0 z-[100] overflow-hidden bg-[var(--ink)] text-[color-mix(in_srgb,var(--lavender)_25%,white)] transition-opacity duration-700 ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

      <button
        type="button"
        onClick={finish}
        className="absolute top-5 right-5 rounded-md px-3 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase ring-1 ring-white/25 hover:bg-white/10 sm:top-7 sm:right-8"
      >
        Skip intro
      </button>

      <div
        className={`absolute inset-x-0 top-[56%] text-center transition-opacity duration-500 ${final ? "opacity-0" : "opacity-100"}`}
      >
        <p key={stage} className="intro-caption font-display text-xl sm:text-3xl">
          {current.caption}
        </p>

        <div className="relative mt-8 h-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_25%,black_75%,transparent)]">
          <div className="absolute inset-x-0 top-3 h-px bg-white/15" />
          <span className="absolute top-[7px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[var(--lime)] ring-4 ring-[color-mix(in_srgb,var(--lime)_25%,transparent)]" />
          <div
            className="absolute top-0 left-1/2 flex transition-transform duration-[1200ms] ease-[cubic-bezier(.2,.7,.2,1)]"
            style={{ transform: `translateX(${-stage * TICK_GAP - TICK_GAP / 2}px)` }}
          >
            {STAGES.map((s, i) => (
              <div
                key={s.tick}
                className="flex shrink-0 flex-col items-center"
                style={{ width: TICK_GAP }}
              >
                <span className="h-6 w-px bg-white/30" />
                <span
                  className={`mt-1 text-[11px] ${i === stage ? "text-[var(--lime)]" : "opacity-40"}`}
                >
                  {s.hoursLeft === null
                    ? "Settled"
                    : `${s.hoursLeft < 1 ? "30m" : `${s.hoursLeft}h`} · ${s.tick}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="num mt-2 text-6xl font-bold tracking-tight sm:text-8xl">
          {current.hoursLeft === null ? "SETTLED" : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`}
        </p>
        <p className="mt-1 text-sm opacity-60">
          {g(current.hoursLeft === null ? "▲ SURVIVES" : "left in the market")}
        </p>
      </div>

      <div
        className={`absolute inset-x-0 top-[58%] text-center transition-all duration-700 ${
          final ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <p className="font-display text-4xl sm:text-5xl">Suvivour</p>
        <p className="mt-3 text-sm opacity-70 sm:text-base">
          Odds on whether a new pool makes it through the day.
        </p>
      </div>
    </div>
  );
}
