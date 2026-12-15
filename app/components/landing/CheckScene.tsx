import { OddsPill } from "./OddsPill";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export interface ScenePool {
  name: string;
  dex: string;
  liquidity: number | null;
  odds: number;
}

/** Dark-to-lavender fade with live pools floating up, like the cashback scene. */
export function CheckScene({ pools, scored }: { pools: ScenePool[]; scored: number }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--ink)] via-[color-mix(in_srgb,var(--ink)_55%,var(--lavender))] to-[var(--page)] px-3 sm:px-[5vw] pt-32 pb-36">
      <div className="theme-dark bg-transparent! [background:none]">
        <Reveal>
          <SectionHeading
            title="Check a pool"
            accent="before you add liquidity"
            body="Every new pool gets survival odds from CoinGecko liquidity, holders and authorities, refreshed every 15 minutes."
          />
        </Reveal>
      </div>
      <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3">
        <Reveal className="w-full">
          <div className="flex items-baseline justify-between rounded-[1.75rem] bg-[color-mix(in_srgb,var(--ink)_70%,transparent)] px-6 py-5 text-[color-mix(in_srgb,var(--lavender)_25%,white)] ring-1 ring-white/10 backdrop-blur-xl">
            <span className="text-sm opacity-70">Pools scored · last 6h</span>
            <span className="num text-3xl tracking-tight">{scored}</span>
          </div>
        </Reveal>
        {pools.map((p, i) => (
          <Reveal key={p.name + i} delay={150 * (i + 1)} className="w-full">
            <div style={{ transform: `scale(${1 - i * 0.04})`, opacity: 1 - i * 0.18 }}>
              <OddsPill {...p} />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
