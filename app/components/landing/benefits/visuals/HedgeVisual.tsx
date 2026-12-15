/** A shield sitting over a falling liquidity line: a DIES bet covering an LP. */
export function HedgeVisual() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-full w-full">
      <path d="M16 60 C60 64 80 90 110 120 S170 168 186 170" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="6 6" />
      <path d="M100 36 L150 54 V100 C150 132 128 152 100 164 C72 152 50 132 50 100 V54 Z" fill="currentColor" fillOpacity="0.92" />
      <path d="M78 100 L94 116 L124 84" fill="none" stroke="var(--lime)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
