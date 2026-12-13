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
export function CheckScene({ pools }: { pools: ScenePool[] }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--ink)] via-[color-mix(in_srgb,var(--ink)_55%,var(--lavender))] to-[var(--page)] px-6 pt-32 pb-36">
      <div className="theme-dark bg-transparent! [background:none]">
        <Reveal>
          <SectionHeading
            title="Check a pool"
            accent="before you add liquidity"
            body="Every new pool gets survival odds from CoinGecko liquidity, holders and authorities, refreshed every few minutes."
          />
        </Reveal>
      </div>
      <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3">
        {pools.map((p, i) => (
          <Reveal key={p.name + i} delay={150 * i} className="w-full">
            <div style={{ transform: `scale(${1 - i * 0.04})`, opacity: 1 - i * 0.18 }}>
              <OddsPill {...p} />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
