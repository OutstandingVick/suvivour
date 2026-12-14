import { Down, Up } from "@/components/icons";
import { C, Callout, Code, DocHeader, H2, P, PrevNext, Table } from "@/components/docs/Prose";

export const metadata = { title: "API & Blinks" };

export default function Api() {
  return (
    <>
      <DocHeader
        eyebrow="Build"
        title="API & Blinks"
        lede="Read a pool's survival odds from your own wallet, screener or LP dashboard, or let people bet from a Blink."
      />

      <H2>Survival odds</H2>
      <P>
        One public endpoint, no key needed. It allows requests from any origin and is cached for 60
        seconds.
      </P>
      <Code label="request">{"curl https://<your-suvivour-host>/api/survival/<poolAddress>"}</Code>
      <Code label="response · 200">{`{
  "odds": 0.54,
  "crowdOdds": 0.61,
  "memo": "Locked liquidity (100%) supports survival…",
  "scoredAt": "2026-12-13T15:45:02Z",
  "model": "rules-v3",
  "sources": [
    {
      "provider": "CoinGecko",
      "endpoint": "pool",
      "fetchedAt": "2026-12-13T15:44:58Z",
      "sha256": "9f2c…",
      "url": "https://<your-suvivour-host>/api/snapshots/<id>"
    }
  ],
  "marketPubkey": "7xKX…",
  "marketUrl": "https://<your-suvivour-host>/market/7xKX…",
  "attribution": "Data from CoinGecko (https://www.coingecko.com/en/api)"
}`}</Code>
      <P>The values above are an example. Field by field:</P>
      <Table
        head={["Field", "Meaning"]}
        rows={[
          [<C key="a">odds</C>, "Survival score from 0.02 to 0.98"],
          [
            <C key="b">crowdOdds</C>,
            "▲ share of the open market's pots, or null when there's no market",
          ],
          [<C key="c">memo</C>, "Plain-language reasons, numbers taken from the factors"],
          [<C key="d">model</C>, "Rules version that produced the score"],
          [
            <C key="e">sources</C>,
            "Each CoinGecko snapshot used, with its SHA-256 and a link to the raw data",
          ],
          [<C key="f">marketPubkey</C>, "Open market for this pool, or null"],
        ]}
      />
      <P>
        Errors come back as <C>{'{ "error": "…" }'}</C> with <C>400</C> for an invalid address,{" "}
        <C>404</C> for a pool Suvivour doesn&apos;t track, and <C>500</C> otherwise.
      </P>
      <Callout title="Keep the attribution">
        Odds are built on CoinGecko data. If you show them, show the <C>attribution</C> line with
        them.
      </Callout>

      <H2>Blinks</H2>
      <P>
        Every market is a Solana Action. Paste a market link into any Blink-aware client and it
        unfurls into <Up /> SURVIVES / <Down /> DIES buttons with an amount field.{" "}
        <C>/actions.json</C> maps <C>/market/*</C> to the action endpoint:
      </P>
      <Code label="action endpoint">{`GET  /api/actions/bet/<marketPubkey>
POST /api/actions/bet/<marketPubkey>?side=survives|dies&amount=<sUSDC>`}</Code>
      <P>
        The POST returns an unsigned transaction for the caller&apos;s wallet to sign. Amounts
        accept up to six decimal places, matching sUSDC.
      </P>

      <PrevNext slug="api" />
    </>
  );
}
