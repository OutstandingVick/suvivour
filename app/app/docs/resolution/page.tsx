import { IconCircleCheckFilled } from "@tabler/icons-react";
import { Up } from "@/components/icons";
import { C, Callout, Code, DocHeader, H2, List, P, PrevNext } from "@/components/docs/Prose";

export const metadata = { title: "Resolution & receipts" };

export default function Resolution() {
  return (
    <>
      <DocHeader
        eyebrow="How it works"
        title="Resolution & receipts"
        lede="Every outcome is decided from one stored CoinGecko reading, and every receipt lets you check that reading yourself."
      />

      <H2>How a market resolves</H2>
      <List
        items={[
          <>The resolver checks every two minutes for expired markets.</>,
          <>It uses the first successful liquidity reading it stores at or after expiry.</>,
          <>
            A reading exactly equal to the threshold counts as <Up /> SURVIVES.
          </>,
          <>Late readings keep their real fetch time, so a delay is visible on the receipt.</>,
        ]}
      />

      <H2>Voids</H2>
      <P>
        If CoinGecko still can&apos;t supply liquidity 48 hours after expiry, the market can be
        voided and everyone claims back exactly what they staked. Running out of the daily API
        budget only delays the reading; it never causes a void.
      </P>

      <H2>What a receipt shows</H2>
      <P>
        Each settled market has a page at <C>/receipts/&lt;market&gt;</C> with the outcome, the
        threshold, the observed liquidity, the resolve transaction and three hashes. The{" "}
        <b>
          <IconCircleCheckFilled aria-hidden className="inline size-4 align-[-0.15em]" /> Hash
          verified
        </b>{" "}
        badge is computed on the server by re-hashing the stored raw CoinGecko response.
      </P>

      <H2>Check it yourself</H2>
      <P>
        Suvivour stores the exact response text and hashes those bytes with SHA-256, because parsed
        JSON can reorder keys. From a checkout of the repository, the verifier recomputes the hash,
        the liquidity and the outcome and compares them with what is on chain:
      </P>
      <Code>{"pnpm verify <market-pubkey>"}</Code>

      <Callout kind="warn" title="What a receipt can't prove">
        It proves which data decided the market, not when CoinGecko itself measured the pool. The
        resolver is still a trusted signer; replacing it is on the roadmap.
      </Callout>

      <PrevNext slug="resolution" />
    </>
  );
}
