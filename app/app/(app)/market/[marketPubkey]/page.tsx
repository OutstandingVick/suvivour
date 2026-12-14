import { IconArrowUpRight } from "@tabler/icons-react";
import { PublicKey } from "@solana/web3.js";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BetPanel } from "@/components/market/BetPanel";
import { ChartPanel } from "@/components/market/ChartPanel";
import { MarketStatsBar } from "@/components/market/MarketStatsBar";
import { MarketTabs } from "@/components/market/MarketTabs";
import { MemoCard } from "@/components/market/MemoCard";
import { OddsBlock } from "@/components/market/OddsBlock";
import { ResolutionPanel } from "@/components/market/ResolutionPanel";
import { RiskFactors } from "@/components/market/RiskFactors";
import { ErrorState } from "@/components/States";
import { explorerAddress, geckoterminalPool } from "@/lib/env";
import { dexLabel, horizonLabel, shortAddress, usd } from "@/lib/format";
import { Eyebrow } from "@/components/Eyebrow";
import {
  getLatestScore,
  getMarketRow,
  getPool,
  getReceiptRow,
  getScore,
  getSnapshotMeta,
  liquiditySeries,
  listOpenMarketTabs,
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
  const [pool, score, state, feeBps, receipt, series, tabs] = await Promise.all([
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
    listOpenMarketTabs().catch(() => []),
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

  const lastPoint = points.at(-1);
  const dayAgo = points.find((p) => lastPoint && lastPoint.t - p.t <= 24 * 3_600_000);
  const change24h =
    lastPoint && dayAgo && dayAgo !== lastPoint ? (lastPoint.usd - dayAgo.usd) / dayAgo.usd : null;
  const pot = state ? BigInt(state.totalSurvives) + BigInt(state.totalDies) : null;

  return (
    <article className="space-y-6">
      <MarketTabs tabs={tabs} current={marketPubkey} />

      <header className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="text-xs text-muted">
            <Link href="/pools" className="hover:text-text">
              Pools
            </Link>{" "}
            / <span className="text-text">{name}</span>
          </nav>
          <Eyebrow className="mt-4">
            {horizonLabel(market.horizon)} market · {pool?.dex ? dexLabel(pool.dex) : "—"}
          </Eyebrow>
          <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
            Will {name} keep ≥ <span className="num">{usd(threshold)}</span> of liquidity for{" "}
            {horizonLabel(market.horizon)}?
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <a
            href={geckoterminalPool(market.pool_address)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-surface px-3.5 py-1.5 text-text shadow-sm hover:bg-surface-2"
          >
            Pool {shortAddress(market.pool_address)}{" "}
            <IconArrowUpRight aria-hidden className="inline size-3.5 align-[-0.1em]" />
          </a>
          <a
            href={explorerAddress(marketPubkey)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-surface px-3.5 py-1.5 text-text shadow-sm hover:bg-surface-2"
          >
            Market account{" "}
            <IconArrowUpRight aria-hidden className="inline size-3.5 align-[-0.1em]" />
          </a>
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <MarketStatsBar
            name={name}
            liquidity={lastPoint?.usd ?? null}
            change24h={change24h}
            threshold={threshold}
            horizon={market.horizon}
            expiryTs={expiryTs}
            open={bettingOpen}
            pot={pot}
          />
          <ChartPanel
            points={series === null ? null : points}
            threshold={threshold}
            expiryMs={expiryTs * 1000}
          />
          <OddsBlock
            agentOdds={Number(market.opening_odds)}
            crowdOdds={state?.crowdOdds ?? null}
            totals={
              state
                ? { survives: BigInt(state.totalSurvives), dies: BigInt(state.totalDies) }
                : null
            }
          />
          <div className="grid gap-6 xl:grid-cols-2">
            <MemoCard
              memo={score?.memo ?? null}
              memoSource={score?.memo_source ?? null}
              factors={factors}
              snapshots={snapshots}
            />
            <RiskFactors factors={factors} />
          </div>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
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
