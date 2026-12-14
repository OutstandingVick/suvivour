import { Down, Up } from "@/components/icons";
import Link from "next/link";
import { C, Callout, DocHeader, H2, List, P, PrevNext } from "@/components/docs/Prose";

export const metadata = { title: "Quickstart" };

const steps = [
  {
    title: "Switch your wallet to devnet",
    body: (
      <>
        Use Phantom or Solflare. In the wallet&apos;s settings, turn on developer or testnet mode
        and pick <b>Devnet</b>. Then press <b>Connect wallet</b> in the top-right of Suvivour.
      </>
    ),
  },
  {
    title: "Get test sUSDC",
    body: (
      <>
        Press <b>Get test sUSDC</b> in the header to receive 100 sUSDC. The faucet works once per
        wallet every 24 hours, and also sends 0.02 devnet SOL to empty wallets so they can pay fees.
      </>
    ),
  },
  {
    title: "Pick a market",
    body: (
      <>
        Open{" "}
        <Link href="/pools" className="underline underline-offset-2">
          Pools
        </Link>{" "}
        and choose one with an open market. Each market page shows the question, a countdown, the
        agent&apos;s opening odds, the crowd&apos;s odds and the liquidity chart with its threshold
        line.
      </>
    ),
  },
  {
    title: "Back a side",
    body: (
      <>
        Choose <Up /> SURVIVES or <Down /> DIES, enter an amount and confirm in your wallet. The bet
        panel estimates your payout from the current pots. Holding liquidity in that pool?{" "}
        <b>Hedge my LP</b> sizes a <Down /> DIES bet for you.
      </>
    ),
  },
  {
    title: "Claim after it settles",
    body: (
      <>
        When the market resolves, a banner shows the outcome. Winners press <b>Claim</b> on the
        market or on{" "}
        <Link href="/portfolio" className="underline underline-offset-2">
          Portfolio
        </Link>
        . Every settled market links to its receipt.
      </>
    ),
  },
];

export default function Quickstart() {
  return (
    <>
      <DocHeader
        eyebrow="Start"
        title="Quickstart"
        lede="From an empty wallet to your first settled bet. You'll need a Solana wallet and about two minutes."
      />

      <H2>Five steps</H2>
      <ol className="mt-6 max-w-2xl space-y-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-2xl bg-surface p-5">
            <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-sm font-semibold text-[var(--lime)]">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-text">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-text/80">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <Callout title="Watching someone else's positions">
        Add <C>?wallet=&lt;address&gt;</C> to <C>/portfolio</C> to view any wallet read-only.
      </Callout>

      <H2>If something goes wrong</H2>
      <List
        items={[
          <>
            <b>Transaction fails straight away.</b> Your wallet is probably still on mainnet. Switch
            it to devnet and reconnect.
          </>,
          <>
            <b>The faucet refuses.</b> It allows one claim per wallet per 24 hours, and only on
            devnet.
          </>,
          <>
            <b>No open markets.</b> The agent opens up to three per run, every 15 minutes, with at
            most 15 open at once. Check back shortly.
          </>,
        ]}
      />
      <P>Still stuck? The FAQ covers the rest.</P>

      <PrevNext slug="quickstart" />
    </>
  );
}
