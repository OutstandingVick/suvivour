"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export function Countdown({ expiryTs, compact = false }: { expiryTs: number; compact?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <span className="num text-muted">—</span>;
  const left = expiryTs * 1000 - now;
  if (left <= 0)
    return (
      <span className="text-info">{compact ? "Expired" : "Expired · awaiting resolution"}</span>
    );
  const { d, h, m, s } = parts(left);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="num" aria-live="off">
      {d > 0 && `${d}d `}
      {pad(h)}:{pad(m)}:{pad(s)} {!compact && <span className="text-muted">left to bet</span>}
    </span>
  );
}
