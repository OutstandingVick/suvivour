import { IconArrowRight } from "@tabler/icons-react";
import { Down, Up } from "@/components/icons";
import Link from "next/link";
import { DOCS, docHref } from "@/components/docs/nav";
import { Callout, DocHeader, H2, List, P, PrevNext } from "@/components/docs/Prose";

export const metadata = { title: "Introduction" };

export default function DocsHome() {
  return (
    <>
      <DocHeader
        eyebrow="Docs"
        title="Will this pool still be here tomorrow?"
        lede="Suvivour gives every new Solana pool a survival score, opens a parimutuel market on whether it keeps its liquidity, and settles each one with a receipt you can check."
      />

      <H2>What it does</H2>
      <List
        items={[
          <>
            <b>Scores new pools.</b> Every 15 minutes it reads CoinGecko pool and token data and
            turns it into odds between 2% and 98%, with a short memo explaining why.
          </>,
          <>
            <b>Opens markets.</b> An agent asks one question per pool and horizon: will it keep at
            least half its liquidity? You back <Up /> SURVIVES or <Down /> DIES with test sUSDC.
          </>,
          <>
            <b>Settles and proves it.</b> After expiry a resolver records the liquidity reading,
            writes the outcome on chain and publishes the SHA-256 of the exact data it used.
          </>,
        ]}
      />

      <H2>What counts as surviving</H2>
      <P>
        A pool survives if its CoinGecko liquidity at expiry is at least half of what it was when
        the market opened. The survival score predicts this from liquidity size and trend, locked
        liquidity, mint/freeze authority, holder concentration, GeckoTerminal score and buy/sell
        ratio.
      </P>

      <Callout kind="warn" title="Devnet only">
        Suvivour runs on Solana devnet with test sUSDC. Nothing here has monetary value, and the
        odds are an uncalibrated screening estimate, not advice.
      </Callout>

      <H2>Start here</H2>
      <P>
        New to it? The quickstart takes about two minutes. The rest of the docs explain each moving
        part.
      </P>
      <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
        {DOCS.slice(1).map((d) => (
          <Link
            key={d.slug}
            href={docHref(d.slug)}
            className="group rounded-2xl bg-surface p-5 transition hover:bg-surface-2"
          >
            <p className="text-[11px] tracking-[0.14em] text-muted uppercase">{d.section}</p>
            <p className="mt-2 font-semibold text-text">
              {d.title}{" "}
              <IconArrowRight
                aria-hidden
                className="inline size-4 align-[-0.15em] transition group-hover:translate-x-0.5"
              />
            </p>
            <p className="mt-1 text-sm text-muted">{d.summary}</p>
          </Link>
        ))}
      </div>

      <PrevNext slug="" />
    </>
  );
}
