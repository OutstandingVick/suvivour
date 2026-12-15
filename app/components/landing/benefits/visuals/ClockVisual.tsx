const r = (n: number) => Math.round(n * 100) / 100;

/** Big clock face with a quarter-hour sweep: "scored every 15 min". */
export function ClockVisual() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-full w-full">
      <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M100 100 L100 22 A78 78 0 0 1 178 100 Z" fill="var(--lime)" fillOpacity="0.85" />
      {/* Rounded so server and client render identical attributes. */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={r(100 + Math.sin(a) * 66)}
            y1={r(100 - Math.cos(a) * 66)}
            x2={r(100 + Math.sin(a) * 74)}
            y2={r(100 - Math.cos(a) * 74)}
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
        );
      })}
      <line x1="100" y1="100" x2="100" y2="40" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <line x1="100" y1="100" x2="150" y2="100" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="100" r="6" fill="currentColor" />
    </svg>
  );
}
