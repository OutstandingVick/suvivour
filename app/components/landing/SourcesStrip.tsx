/** "Featured in" equivalent: the data and rails Suvivour stands on, as quiet wordmarks. */
const marks = [
  { name: "CoinGecko", className: "font-semibold tracking-tight" },
  { name: "Solana", className: "font-bold uppercase tracking-[0.2em] text-sm" },
  { name: "Anchor", className: "font-display text-2xl" },
  { name: "Phantom", className: "font-semibold" },
  { name: "Solflare", className: "font-semibold tracking-tight" },
];

export function SourcesStrip() {
  return (
    <section aria-label="Built on" className="theme-dark border-y border-border px-6 py-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-14 gap-y-4 text-xl text-muted">
        <span className="text-xs tracking-wide text-muted/70">Built on</span>
        {marks.map((m) => (
          <span key={m.name} className={m.className}>
            {m.name}
          </span>
        ))}
      </div>
    </section>
  );
}
