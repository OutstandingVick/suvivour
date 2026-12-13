/** Slow drifting light behind the hero, standing in for the reference's ambient video. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -left-[10%] top-[-20%] h-[70vh] w-[70vw] rounded-full bg-[var(--brown)] opacity-50 blur-[120px]"
        style={{ animation: "drift 22s ease-in-out infinite" }}
      />
      <div
        className="absolute right-[-15%] top-[10%] h-[60vh] w-[55vw] rounded-full bg-[var(--lavender)] opacity-25 blur-[140px]"
        style={{ animation: "drift 28s ease-in-out infinite reverse" }}
      />
      <div
        className="absolute bottom-[-25%] left-[30%] h-[45vh] w-[40vw] rounded-full bg-[var(--lime)] opacity-[0.12] blur-[120px]"
        style={{ animation: "drift 32s ease-in-out infinite" }}
      />
      <svg className="absolute inset-0 h-full w-full opacity-[0.07] mix-blend-overlay">
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--ink)]" />
    </div>
  );
}
