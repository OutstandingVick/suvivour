import { DocHeader, H2, PrevNext } from "@/components/docs/Prose";
import { g } from "@/components/icons";

export const metadata = { title: "FAQ & glossary" };

const faq: [string, string][] = [
  [
    "Is this real money?",
    "No. Suvivour runs on Solana devnet with test sUSDC, which has no value.",
  ],
  [
    "Who's on the other side of my bet?",
    "Other people, and the agent's opening seed. It's parimutuel, so there's no house taking the opposite side.",
  ],
  [
    "Can the agent lose its seed?",
    "Yes. Its 20 sUSDC is split across both sides at its own odds, so one half always loses.",
  ],
  [
    "Why did a market void?",
    "CoinGecko couldn't supply a liquidity reading for 48 hours after expiry. Voided markets return every stake.",
  ],
  [
    "Can I trust the outcome?",
    "You can check which data decided it: the receipt holds the SHA-256 of the exact CoinGecko response. The resolver is still a trusted signer.",
  ],
  ["Which wallets work?", "Phantom and Solflare, set to devnet."],
];

const terms: [string, string][] = [
  ["Survival score", "Rules-based odds, 2–98%, that a pool keeps its liquidity."],
  [
    "Threshold",
    "Half the pool's liquidity when the market opened. At or above it means ▲ SURVIVES.",
  ],
  ["Horizon", "How long a market runs: 1 hour, 24 hours, or 7 days when enabled."],
  ["Parimutuel", "Winners split the losing pot in proportion to their stakes."],
  ["Crowd odds", "The ▲ share of the current pots."],
  ["Receipt", "A page per settled market with the reading, outcome, transaction and hashes."],
  ["Void", "A market cancelled for lack of data. Everyone is refunded."],
  ["sUSDC", "Suvivour's devnet test token, six decimals."],
];

export default function Faq() {
  return (
    <>
      <DocHeader
        eyebrow="Build"
        title="FAQ & glossary"
        lede="Short answers to the questions people ask most, and the words used across Suvivour."
      />

      <H2>Questions</H2>
      <div className="mt-5 max-w-2xl divide-y divide-border/60 rounded-2xl bg-surface">
        {faq.map(([q, a]) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-text">
              {q}
              <span aria-hidden className="text-muted transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-text/80">{g(a)}</p>
          </details>
        ))}
      </div>

      <H2>Glossary</H2>
      <dl className="mt-5 grid max-w-3xl gap-3 sm:grid-cols-2">
        {terms.map(([t, d]) => (
          <div key={t} className="rounded-2xl bg-surface p-4">
            <dt className="font-semibold text-text">{t}</dt>
            <dd className="mt-1 text-sm text-text/80">{g(d)}</dd>
          </div>
        ))}
      </dl>

      <PrevNext slug="faq" />
    </>
  );
}
