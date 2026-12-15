import { g } from "@/components/icons";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const steps = [
  {
    n: "01",
    title: "Scored",
    figure: "15 min",
    figureLabel: "between scoring runs",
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
    figure: "1h · 24h",
    figureLabel: "market horizons",
    lead: "Pick a side with test sUSDC",
    points: ["▲ SURVIVES or ▼ DIES", "1 hour or 24 hour horizon", "Hedge an LP position"],
  },
  {
    n: "03",
    title: "Settled",
    figure: "SHA-256",
    figureLabel: "of the deciding snapshot",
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
    <section id="how" className="scroll-mt-24 px-3 sm:px-[5vw] py-32">
      <Reveal>
        <SectionHeading
          title="How it works"
          body="Three steps, all on Solana devnet with test tokens."
        />
      </Reveal>
      <div className="mx-auto mt-16 grid max-w-none gap-4 md:grid-cols-3">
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
                    {g(p)}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <p className="num text-3xl tracking-tight text-text">{s.figure}</p>
                <p className="text-sm text-muted">{s.figureLabel}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 text-center">
        <a href="#faq" className="text-sm text-text underline underline-offset-4 hover:opacity-70">
          Read the details
        </a>
      </Reveal>
    </section>
  );
}
