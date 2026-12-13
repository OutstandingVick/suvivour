import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const steps = [
  {
    n: "01",
    title: "Scored",
    lead: "The agent reads every new pool",
    points: [
      "CoinGecko liquidity and trend",
      "Holder concentration",
      "Mint and freeze authorities",
    ],
  },
  {
    n: "02",
    title: "Backed",
    lead: "Pick a side with test sUSDC",
    points: ["▲ SURVIVES or ▼ DIES", "1 hour or 24 hour horizon", "Hedge an LP position"],
  },
  {
    n: "03",
    title: "Settled",
    lead: "Resolved on-chain at expiry",
    points: [
      "One stored snapshot decides",
      "Hash written with the result",
      "Claim from your portfolio",
    ],
  },
];

/** "Choose the membership" equivalent: three quiet cards, one per step. */
export function Steps() {
  return (
    <section id="how" className="scroll-mt-24 px-6 py-32">
      <Reveal>
        <SectionHeading
          title="How it works"
          body="Three steps, all on Solana devnet with test tokens."
        />
      </Reveal>
      <div className="mx-auto mt-16 grid max-w-6xl gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={120 * i}>
            <article className="flex h-full flex-col rounded-[2rem] bg-surface p-8">
              <p className="num text-sm text-muted">{s.n}</p>
              <h3 className="mt-6 font-display text-3xl tracking-tight text-text">{s.title}</h3>
              <p className="mt-1 text-muted">{s.lead}</p>
              <ul className="mt-8 space-y-3 border-t border-border/60 pt-6 text-sm text-text">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span aria-hidden className="text-muted">
                      —
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
