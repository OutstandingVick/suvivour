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

function Mark({ m, hidden }: { m: (typeof marks)[number]; hidden?: boolean }) {
  return (
    <li className="shrink-0" aria-hidden={hidden || undefined}>
      <span
        role={hidden ? undefined : "img"}
        aria-label={hidden ? undefined : m.name}
        className="block bg-current opacity-90"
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
  );
}

/** Label on top, logos drifting past in an endless loop that fades out at both edges. */
export function SourcesStrip() {
  // Four copies fill wide screens; the track moves by half its width, so the loop is seamless.
  const loop = [...marks, ...marks, ...marks, ...marks];
  return (
    <section aria-label="Built on" className="theme-dark border-y border-border py-8">
      <p className="text-center text-xs tracking-wide text-muted/70">Built on</p>
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="logo-marquee flex w-max items-center gap-16 text-muted">
          {loop.map((m, i) => (
            <Mark key={i} m={m} hidden={i >= marks.length} />
          ))}
        </ul>
      </div>
    </section>
  );
}
