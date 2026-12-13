"use client";

import { useEffect, useRef, useState } from "react";

/** Counts from 0 to `to` once visible; renders the final value for no-JS and reduced motion. */
export function CountUp({
  to,
  decimals = 0,
  duration = 1400,
}: {
  to: number;
  /** Fraction digits. A number, not a formatter, so server components can pass it. */
  decimals?: number;
  duration?: number;
}) {
  const format = (n: number) =>
    n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setValue(to * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      setValue(0);
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);
  return (
    <span ref={ref} className="num" suppressHydrationWarning>
      {format(value)}
    </span>
  );
}
