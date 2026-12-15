/** A receipt slip ending in a snapshot hash. */
export function HashVisual() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-full w-full">
      <path d="M52 24 H148 V172 L136 164 L124 172 L112 164 L100 172 L88 164 L76 172 L64 164 L52 172 Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" />
      {[48, 64, 80, 96].map((y, i) => (
        <rect key={y} x="66" y={y} width={i % 2 ? 50 : 68} height="6" rx="3" fill="currentColor" fillOpacity="0.45" />
      ))}
      <text x="100" y="140" textAnchor="middle" fontSize="40" fontWeight="700" fill="var(--lime)">#</text>
      <text x="100" y="156" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="currentColor" fillOpacity="0.7">9f3a…c21e</text>
    </svg>
  );
}
