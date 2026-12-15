/** Two stacks feeding one pot, labelled so colour is never the only cue. */
export function SidesVisual() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-full w-full">
      <rect x="30" y="40" width="56" height="70" rx="10" fill="currentColor" fillOpacity="0.9" />
      <text x="58" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--lime)">▲ SURV</text>
      <rect x="114" y="60" width="56" height="50" rx="10" fill="var(--brown)" />
      <text x="142" y="90" textAnchor="middle" fontSize="12" fontWeight="700" fill="white">▼ DIES</text>
      <path d="M58 116 Q58 140 100 146 M142 116 Q142 140 100 146" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="100" cy="162" rx="44" ry="14" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
