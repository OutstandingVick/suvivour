import { Down, Up } from "@/components/icons";
import { CoinGeckoAttribution } from "@/components/Attribution";
import { FeedDashboard } from "@/components/feed/FeedDashboard";
import { Eyebrow } from "@/components/Eyebrow";
import { HeroNumber } from "@/components/HeroNumber";
import { ErrorState } from "@/components/States";
import { pct, usd } from "@/lib/format";
import { SurvivalInsights } from "@/components/insights/SurvivalInsights";
import { getSurvivalInsight } from "@/lib/server/insights";
import type { SurvivalInsight } from "@/lib/insights/types";
import { getFeed, listOpenMarkets, type FeedRow, type OpenMarketRow } from "@/lib/server/data";

export const dynamic = "force-dynamic";

export default async function PoolsFeed() {
  let rows: FeedRow[] = [];
  let markets: OpenMarketRow[] = [];
  let insight: SurvivalInsight | null = null;
  let failure: string | null = null;
  try {
    [rows, markets, insight] = await Promise.all([
      getFeed(),
      listOpenMarkets().catch(() => []),
      getSurvivalInsight().catch(() => null),
    ]);
  } catch (error) {
    failure = (error as Error).message;
  }

  const liquidity = rows.reduce((n, r) => n + (r.liquidityUsd ?? 0), 0);
  const avgSurvival = rows.length
    ? rows.reduce((n, r) => n + r.score.survival_probability, 0) / rows.length
    : 0;

  return (
    <>
      <section className="mx-auto mb-12 max-w-2xl text-center">
        <Eyebrow>Survival markets</Eyebrow>
        <h1 className="mt-4 font-display text-4xl leading-tight text-text sm:text-5xl">
          Will this pool still be here tomorrow?
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted">
          Odds for new Solana pools, scored from CoinGecko data. Check a pool before you add
          liquidity, or hedge by backing <Down /> DIES.
        </p>
        {!failure && rows.length > 0 && (
          <div className="mt-10">
            <HeroNumber
              label="Liquidity tracked · last 6h"
              value={usd(liquidity, { compact: true })}
              sub={
                <>
                  <span className="text-survives-text">
                    <Up /> {pct(avgSurvival)}
                  </span>{" "}
                  average survival
                </>
              }
            />
          </div>
        )}
        <CoinGeckoAttribution className="mt-6 inline-block" />
      </section>
      {failure ? (
        <ErrorState message={failure} />
      ) : (
        <FeedDashboard rows={rows} markets={markets} fetchedAt={Date.now()} />
      )}
      {insight && (
        <div className="mt-16">
          <SurvivalInsights insight={insight} />
        </div>
      )}
    </>
  );
}
