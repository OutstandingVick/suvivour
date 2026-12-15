import { Down, g } from "@/components/icons";
import { CountUp } from "./CountUp";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export interface HedgeQuote {
  pool: string;
  horizon: string;
  stake: number;
  survives: number;
  dies: number;
  feeBps: number;
  payout: number;
}

const usd = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });

/** Light scene: what a 50 sUSDC ▼ DIES hedge would pay on the biggest live pot, if it settled now. */
export function HedgeScene({ hedge }: { hedge: HedgeQuote | null }) {
  const odds =
    hedge && hedge.survives + hedge.dies > 0
      ? hedge.survives / (hedge.survives + hedge.dies)
      : null;
  return (
    <section className="px-3 py-32 sm:px-[5vw]">
      <div className="mx-auto grid max-w-none items-center gap-16 lg:grid-cols-2">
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
          {hedge ? (
            <div className="rounded-[2rem] bg-surface p-8 sm:p-10">
              <p className="text-sm text-muted">
                Live · {hedge.pool} · {hedge.horizon} market
              </p>
              <p className="mt-6 text-sm text-muted">
                Back <Down /> DIES with {hedge.stake} sUSDC. If the pool dies, you get back
              </p>
              <p className="mt-1 text-6xl font-semibold tracking-tight text-text">
                <CountUp to={hedge.payout} decimals={2} /> sUSDC
              </p>
              <div className="mt-8 space-y-3 text-sm">
                {[
                  ["Pot on ▲ SURVIVES", `${usd(hedge.survives)} sUSDC`],
                  ["Pot on ▼ DIES", `${usd(hedge.dies)} sUSDC`],
                  [
                    "Crowd odds now",
                    odds === null
                      ? "no bets yet"
                      : `▲ ${Math.round(odds * 100)}% · ▼ ${100 - Math.round(odds * 100)}%`,
                  ],
                  ["Fee on profit (devnet)", `${hedge.feeBps / 100}%`],
                ].map(([k, v]) => (
                  <div key={k} className="num flex justify-between border-t border-border/60 pt-3">
                    <span className="text-muted">{g(k ?? "")}</span>
                    <span className="text-text">{g(v ?? "")}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-xs text-muted">
                Worked out from the pots on chain right now. Parimutuel, so the final payout moves
                as others bet.
              </p>
            </div>
          ) : (
            <div className="rounded-[2rem] bg-surface p-8 text-sm text-muted sm:p-10">
              No open pots right now. Hedge quotes appear here when a market is live.
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
