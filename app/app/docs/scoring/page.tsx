import { C, Callout, DocHeader, H2, List, P, PrevNext, Table } from "@/components/docs/Prose";

export const metadata = { title: "Survival scores" };

const factors: [string, string, string][] = [
  [
    "Liquidity USD",
    "Log-scaled between anchors: $100 (−30), $1k (−18), $10k (−5), $50k (0), $100k (+2)",
    "reserve_in_usd",
  ],
  ["Locked liquidity", "−14 below 20%, +12 at 70% or above", "locked_liquidity_percentage"],
  ["Mint authority", "−20 if active", "mint_authority"],
  ["Freeze authority", "−16 if active", "freeze_authority"],
  ["Top-ten holders", "−16 if they hold more than 60%", "holders[] ranks 1–10"],
  ["GeckoTerminal score", "+8 at 75 or above", "gt_score"],
  ["Buy/sell ratio", "−8 below 0.7, using (buys + 1) / (sells + 1)", "transactions.h24"],
  [
    "Liquidity trend",
    "−25 at −50% or worse, −13 at −20% or worse, +10 at +20% or better",
    "earliest vs latest reserve_in_usd",
  ],
  ["24h volume, pool age", "Recorded, no effect on the score", "volume_usd.h24, pool_created_at"],
];

export default function Scoring() {
  return (
    <>
      <DocHeader
        eyebrow="How it works"
        title="Survival scores"
        lede="A rules-based estimate of whether a new pool keeps its liquidity, built only from CoinGecko data and shown with its reasons."
      />

      <H2>The rules</H2>
      <P>
        Every pool starts at <b>55%</b>. Each factor below adds or removes percentage points. A
        factor the data can&apos;t answer costs <b>1.5 points</b> for the uncertainty, and the
        result is clamped between <b>2%</b> and <b>98%</b>.
      </P>
      <List
        items={[
          <>Measured liquidity under $100 sets the score straight to the 2% floor.</>,
          <>A liquidity drop of 80% or more caps the score at 10%.</>,
          <>Known values outside the listed conditions have no effect.</>,
        ]}
      />

      <H2>Factors</H2>
      <Table
        head={["Factor", "Effect on odds", "CoinGecko field"]}
        rows={factors.map(([f, e, src]) => [<b key="f">{f}</b>, e, <C key="c">{src}</C>])}
      />

      <H2>When pools are scored</H2>
      <P>
        The scorer runs every 15 minutes, on pools first seen in the last eight days. It rescores a
        pool only when its stored evidence or the rules version changes, so a score always points at
        the snapshots it was built from.
      </P>

      <H2>The memo</H2>
      <P>
        Each score comes with a short memo. It can be written by a language model, but the model
        only sees the factors, and a verifier rejects any memo containing a number the model typed
        itself: every figure has to come from a factor. If the model fails twice, a fixed template
        writes the memo instead.
      </P>
      <Callout kind="warn" title="Not calibrated">
        The score is a screening estimate. It isn&apos;t tied to a specific threshold or horizon,
        and it hasn&apos;t been fitted against outcomes yet. Treat it as a starting point, not a
        prediction.
      </Callout>

      <PrevNext slug="scoring" />
    </>
  );
}
