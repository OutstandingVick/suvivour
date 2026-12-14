import { Down, Up } from "@/components/icons";
import { Callout, DocHeader, H2, List, P, PrevNext, Table } from "@/components/docs/Prose";

export const metadata = { title: "Markets" };

export default function Markets() {
  return (
    <>
      <DocHeader
        eyebrow="How it works"
        title="Markets"
        lede="One yes-or-no question per pool and horizon: will it still hold at least half its liquidity when the clock runs out?"
      />

      <H2>The question</H2>
      <P>
        The threshold is <b>half the pool&apos;s liquidity</b> at the moment the market opens,
        rounded to the nearest cent. If the reading after expiry is at or above it, <Up /> SURVIVES
        wins. Below it, <Down /> DIES wins.
      </P>

      <H2>Horizons</H2>
      <Table
        head={["Horizon", "Opened by default", "Good for"]}
        rows={[
          ["1 hour", "Yes", "Fast rug checks right after launch"],
          ["24 hours", "Yes", "Whether a pool makes it through its first day"],
          ["7 days", "Only when the operator opts in", "Longer-lived pools"],
        ]}
      />

      <H2>How the agent opens a market</H2>
      <List
        items={[
          <>
            The pool needs a score less than 30 minutes old that cites the latest liquidity
            snapshot.
          </>,
          <>That snapshot must show more than $1,000 in liquidity.</>,
          <>
            A pool gets at most one open market per horizon, and at most 15 markets are open
            overall.
          </>,
          <>Each run opens up to three markets, every 15 minutes.</>,
        ]}
      />

      <H2>Seeding</H2>
      <P>
        Creating a market and placing the agent&apos;s two seed bets happen in one transaction. The
        agent stakes <b>20 sUSDC</b> in total, split between <Up /> and <Down /> by the score&apos;s
        odds, so the market opens at the agent&apos;s price. An on-chain cap limits how much the
        agent can stake per market.
      </P>
      <Callout title="Opening odds vs crowd odds">
        Market pages show both: the agent&apos;s opening odds from its seed split, and the
        crowd&apos;s odds from the current pot sizes. When they disagree, someone thinks the score
        is wrong.
      </Callout>

      <PrevNext slug="markets" />
    </>
  );
}
