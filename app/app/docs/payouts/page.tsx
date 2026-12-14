import { Down } from "@/components/icons";
import { PayoutCalculator } from "@/components/docs/PayoutCalculator";
import { Callout, Code, DocHeader, H2, List, P, PrevNext } from "@/components/docs/Prose";

export const metadata = { title: "Payouts" };

export default function Payouts() {
  return (
    <>
      <DocHeader
        eyebrow="How it works"
        title="Payouts"
        lede="Suvivour is parimutuel: there's no house. Winners split the losing side's pot in proportion to their stakes."
      />

      <H2>The formula</H2>
      <P>This is the calculation the on-chain program runs when you claim a winning position:</P>
      <Code label="settlement">{`profit = your_stake × losing_pot ÷ winning_pot
payout = your_stake + profit × (1 − fee)`}</Code>
      <List
        items={[
          <>
            Both pots are the final totals at expiry, including your own stake on the winning side.
          </>,
          <>
            The fee applies to profit only, never to the stake you get back. On devnet it is
            currently 0%.
          </>,
          <>
            If nobody backed the winning side, or the market is voided, everyone gets their stake
            back.
          </>,
        ]}
      />

      <H2>Try it</H2>
      <P>
        Enter the pots shown on a market page to see what a bet would return if it settled right
        now.
      </P>
      <PayoutCalculator />

      <Callout title="Hedging an LP position">
        If you provide liquidity to a pool you&apos;re unsure of, a <Down /> DIES bet pays out
        exactly when your position is hurt most. The <b>Hedge my LP</b> helper on each market page
        sizes it for you.
      </Callout>
      <Callout kind="warn" title="Estimates move">
        Every new bet changes the pots, so any payout shown before expiry is an estimate. The final
        number is fixed only when the market closes.
      </Callout>

      <PrevNext slug="payouts" />
    </>
  );
}
