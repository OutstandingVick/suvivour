import { Reveal } from "./Reveal";

const faqs = [
  {
    q: "Is this real money?",
    a: "No. Suvivour runs on Solana devnet with test sUSDC from the faucet in the header. Nothing here has monetary value.",
  },
  {
    q: "Where do the odds come from?",
    a: "A rules-based agent scores each new pool from CoinGecko data: liquidity level and trend, holder concentration, and whether mint or freeze authorities are still live. It writes a short memo with the numbers it used.",
  },
  {
    q: "What does SURVIVES mean exactly?",
    a: "The pool's liquidity is at or above the market's threshold when the horizon ends, measured from one stored CoinGecko snapshot.",
  },
  {
    q: "How are payouts calculated?",
    a: "Parimutuel: all stakes go into one pot, and the winning side splits it in proportion to stake, minus the protocol fee on profit. If nobody backed the winning side, everyone is refunded.",
  },
  {
    q: "Can I check a resolution myself?",
    a: "Yes. Every resolved market has a receipt page with the snapshot, its SHA-256, and the on-chain transaction. The server re-hashes the bytes so you can compare.",
  },
  {
    q: "Which wallets work?",
    a: "Phantom and Solflare, set to devnet.",
  },
];

/** Quiet accordion; native details so it works without JavaScript. */
export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 px-3 sm:px-[5vw] py-28">
      <div className="mx-auto grid max-w-none gap-12 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <h2 className="display-lg text-text">
            A few useful
            <br />
            <span className="text-muted">answers</span>
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="divide-y divide-border/70 border-y border-border/70">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg tracking-[-0.02em] text-text">
                  {f.q}
                  <span aria-hidden className="text-2xl text-muted transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-xl text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
