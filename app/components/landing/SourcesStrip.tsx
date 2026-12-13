/**
 * "Featured in" equivalent: the official logos of the data and rails Suvivour stands on.
 * Each SVG is used as a mask over the text colour, so every mark renders in one quiet
 * lavender tone, as in the reference strip. CoinGecko's colour mark is pre-flattened to one alpha shape. Sources: each company's brand kit (see public/logos/CREDITS.md).
 */
const marks = [
  { name: "CoinGecko", src: "/logos/coingecko-mono.svg", ratio: 1000 / 219, h: 30 },
  { name: "Solana", src: "/logos/solana.svg", ratio: 646 / 96, h: 18 },
  { name: "Anchor", src: "/logos/anchor.svg", ratio: 542 / 108, h: 22 },
  { name: "Phantom", src: "/logos/phantom.svg", ratio: 1139 / 224, h: 24 },
  { name: "Solflare", src: "/logos/solflare.svg", ratio: 890 / 213, h: 24 },
];

export function SourcesStrip() {
  return (
    <section aria-label="Built on" className="theme-dark border-y border-border px-6 py-8">
      <ul className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-6 lg:gap-x-14 text-muted">
        <li className="text-xs tracking-wide text-muted/70">Built on</li>
        {marks.map((m) => (
          <li key={m.name}>
            <span
              role="img"
              aria-label={m.name}
              className="block bg-current opacity-90 transition-opacity hover:opacity-100"
              style={{
                width: Math.round(m.h * m.ratio),
                height: m.h,
                maskImage: `url(${m.src})`,
                WebkitMaskImage: `url(${m.src})`,
                maskSize: "contain",
                WebkitMaskSize: "contain",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
