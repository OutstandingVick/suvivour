import { CountUp } from "./CountUp";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** Light scene: hedge example with one calm figure. Numbers are an illustration, labelled as such. */
export function HedgeScene() {
  return (
    <section className="px-6 py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <SectionHeading
            align="left"
            title="Hedge the position"
            accent="you already hold"
            body="Providing liquidity to a pool you're unsure of? Back ▼ DIES with a slice of it. If the pool collapses, the market pays you back."
          />
          <div className="mt-8">
            <Pill href="/pools" tone="ink">
              Find a market
            </Pill>
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="rounded-[2rem] bg-surface p-8 sm:p-10">
            <p className="text-sm text-muted">Example · $500 LP position, 10% hedge</p>
            <p className="mt-6 text-sm text-muted">If the pool dies, you get back</p>
            <p className="mt-1 text-6xl font-semibold tracking-tight text-text">
              $<CountUp to={128.21} format={(n) => n.toFixed(2)} />
            </p>
            <div className="mt-8 space-y-3 text-sm">
              {[
                ["Backed ▼ DIES", "50 sUSDC"],
                ["Crowd odds at entry", "▲ 61% · ▼ 39%"],
                ["Fee on profit (devnet)", "0%"],
              ].map(([k, v]) => (
                <div key={k} className="num flex justify-between border-t border-border/60 pt-3">
                  <span className="text-muted">{k}</span>
                  <span className="text-text">{v}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted">
              Illustration only. Payouts are parimutuel and depend on final totals.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
