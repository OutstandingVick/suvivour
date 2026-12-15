import { Down, Up } from "@/components/icons";
import { CountUp } from "./CountUp";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";

/** Ink card on lavender, like the APY card: a calm pot figure over rising bars. */
export function PotScene({ survives, dies }: { survives: number; dies: number }) {
  const total = survives + dies;
  const bars = Array.from({ length: 12 }, (_, i) => 18 + ((i * 37) % 60) + i * 4);
  return (
    <section className="px-3 pb-32 sm:px-[5vw]">
      <Reveal className="theme-dark mx-auto max-w-none overflow-hidden rounded-[2.5rem]">
        <div className="grid gap-10 p-8 sm:p-14 lg:grid-cols-2">
          <div>
            <h2 className="display-lg text-text">
              Parimutuel,
              <br />
              <span className="text-muted">no house on the other side</span>
            </h2>
            <p className="lede mt-5 max-w-md text-muted">
              Every bet goes into one pot per market. Winners split it by stake. No market maker, no
              spread, nothing to trade against.
            </p>
            <div className="mt-8">
              <Pill href="/pools" tone="glass">
                See open markets
              </Pill>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted">In open pots right now</p>
            <p className="text-6xl font-semibold tracking-tight text-text sm:text-7xl">
              <CountUp to={total} /> <span className="text-2xl text-muted">sUSDC</span>
            </p>
            <p className="num mt-3 text-sm">
              <span className="text-survives-text">
                <Up /> {Math.round(survives)}
              </span>
              <span className="text-muted"> · </span>
              <span className="text-dies-text">
                <Down /> {Math.round(dies)}
              </span>
            </p>
          </div>
        </div>
        <div aria-hidden className="flex h-40 items-end gap-2 px-8 sm:px-14">
          {bars.map((h, i) => (
            <div
              key={i}
              className="pot-bar flex-1 origin-bottom rounded-t-xl bg-gradient-to-t from-[color-mix(in_srgb,var(--lime)_10%,transparent)] to-[color-mix(in_srgb,var(--lime)_45%,transparent)]"
              style={{ height: `${h}%`, transitionDelay: `${300 + i * 60}ms` }}
            />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
