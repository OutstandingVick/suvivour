import { PublicKey } from "@solana/web3.js";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoinGeckoAttribution } from "@/components/Attribution";
import { BetPanel } from "@/components/market/BetPanel";
import { Countdown } from "@/components/market/Countdown";
import { LiquidityChart } from "@/components/market/LiquidityChart";
import { MemoCard } from "@/components/market/MemoCard";
import { OddsBlock } from "@/components/market/OddsBlock";
import { ResolutionPanel } from "@/components/market/ResolutionPanel";
import { RiskFactors } from "@/components/market/RiskFactors";
import { ErrorState } from "@/components/States";
import { explorerAddress, geckoterminalPool } from "@/lib/env";
import { horizonLabel, shortAddress, usd, utc } from "@/lib/format";
import {
  getLatestScore,
  getMarketRow,
  getPool,
  getReceiptRow,
  getScore,
  getSnapshotMeta,
  liquiditySeries,
} from "@/lib/server/data";
import { fetchFeeBps, fetchMarketState } from "@/lib/server/onchain";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ marketPubkey: string }> };

function validKey(key: string) {
  try {
    return new PublicKey(key).toBase58() === key;
  } catch {
    return false;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { marketPubkey } = await params;
  return { title: `Market ${shortAddress(marketPubkey)} · Suvivour` };
}

export default async function MarketPage({ params }: Props) {
  const { marketPubkey } = await params;
  if (!validKey(marketPubkey)) notFound();

  let market;
  try {
    market = await getMarketRow(marketPubkey);
  } catch (error) {
    return <ErrorState message={(error as Error).message} />;
  }
  if (!market) notFound();

  const created = Date.parse(market.created_at ?? market.expiry_at);
  const [pool, score, state, feeBps, receipt, series] = await Promise.all([
    getPool(market.pool_address).catch(() => null),
    (market.score_id ? getScore(market.score_id) : getLatestScore(market.pool_address)).catch(
      () => null,
    ),
    fetchMarketState(marketPubkey).catch(() => null),
    fetchFeeBps().catch(() => 0),
    getReceiptRow(marketPubkey).catch(() => null),
    liquiditySeries([market.pool_address], new Date(created - 24 * 3_600_000).toISOString()).catch(
      () => null,
    ),
  ]);
  const factors = score?.factors ?? [];
  const snapshots = await getSnapshotMeta(
    factors.flatMap((f) => (f.sourceSnapshotId ? [f.sourceSnapshotId] : [])),
  ).catch(() => new Map());

  const name = pool?.name ?? shortAddress(market.pool_address);
  const threshold = Number(market.threshold_usd);
  const expiryTs = state?.expiryTs ?? Date.parse(market.expiry_at) / 1000;
  const status =
    state?.status ??
    (market.status === "resolved" ? "resolved" : market.status === "voided" ? "voided" : "open");
  const bettingOpen = status === "open" && Date.now() < expiryTs * 1000;
  const points = series?.get(market.pool_address) ?? [];

  return (
    <article className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-text">
          Pools
        </Link>{" "}
        / <span className="text-text">{name}</span>
      </nav>

      <header>
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">
          Will {name} keep ≥ <span className="num">{usd(threshold)}</span> of liquidity for{" "}
          {horizonLabel(market.horizon)}?
        </h1>
        <div className="num mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
          {status === "open" ? (
            <Countdown expiryTs={expiryTs} />
          ) : (
            <span>Expired {utc(new Date(expiryTs * 1000).toISOString())}</span>
          )}
          <span>{pool?.dex ?? "—"}</span>
          <a
            href={geckoterminalPool(market.pool_address)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-info underline"
          >
            Pool {shortAddress(market.pool_address)}
          </a>
          <a
            href={explorerAddress(marketPubkey)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-info underline"
          >
            Market account
          </a>
          <CoinGeckoAttribution />
        </div>
      </header>

      {status !== "open" && state && (
        <ResolutionPanel
          marketPubkey={marketPubkey}
          status={status}
          outcome={state.outcome}
          observedUsd={Number(state.observedLiquidityUsdCents) / 100}
          thresholdUsd={Number(state.thresholdUsdCents) / 100}
          totalSurvives={state.totalSurvives}
          totalDies={state.totalDies}
          feeBps={feeBps}
          hasReceipt={Boolean(receipt)}
        />
      )}
      {!state && (
        <ErrorState message="Could not read this market from devnet. Totals and betting are unavailable." />
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <OddsBlock
            agentOdds={Number(market.opening_odds)}
            crowdOdds={state?.crowdOdds ?? null}
            totals={
              state
                ? { survives: BigInt(state.totalSurvives), dies: BigInt(state.totalDies) }
                : null
            }
          />
          <section
            aria-labelledby="chart-title"
            className="rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="chart-title" className="font-display text-xl">
                Liquidity over time
              </h2>
              <CoinGeckoAttribution />
            </div>
            <div className="mt-3">
              {series === null ? (
                <p className="py-12 text-center text-sm text-muted">
                  Liquidity history is unavailable right now.
                </p>
              ) : (
                <LiquidityChart points={points} threshold={threshold} expiryMs={expiryTs * 1000} />
              )}
            </div>
          </section>
          <MemoCard
            memo={score?.memo ?? null}
            memoSource={score?.memo_source ?? null}
            factors={factors}
            snapshots={snapshots}
          />
          <RiskFactors factors={factors} />
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          {state ? (
            <BetPanel
              marketPubkey={marketPubkey}
              totalSurvives={state.totalSurvives}
              totalDies={state.totalDies}
              feeBps={feeBps}
              open={bettingOpen}
            />
          ) : (
            <ErrorState message="Betting is unavailable until devnet responds." />
          )}
        </aside>
      </div>
    </article>
  );
}
