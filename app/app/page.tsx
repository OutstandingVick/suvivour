import { CoinGeckoAttribution } from "@/components/Attribution";
import { FeedDashboard } from "@/components/feed/FeedDashboard";
import { ErrorState } from "@/components/States";
import { getFeed, listOpenMarkets, type FeedRow, type OpenMarketRow } from "@/lib/server/data";

export const dynamic = "force-dynamic";

export default async function PoolsFeed() {
  let rows: FeedRow[] = [];
  let markets: OpenMarketRow[] = [];
  let failure: string | null = null;
  try {
    [rows, markets] = await Promise.all([getFeed(), listOpenMarkets().catch(() => [])]);
  } catch (error) {
    failure = (error as Error).message;
  }

  return (
    <>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl leading-tight text-text sm:text-4xl">
            Will this pool still be here tomorrow?
          </h1>
          <p className="mt-2 text-sm text-muted">
            Survival odds for new Solana pools, scored from CoinGecko liquidity, holders and
            authorities. LPs can check a pool before adding liquidity, and hedge by backing ▼ DIES.
          </p>
        </div>
        <CoinGeckoAttribution />
      </section>
      {failure ? (
        <ErrorState message={failure} />
      ) : (
        <FeedDashboard rows={rows} markets={markets} fetchedAt={Date.now()} />
      )}
    </>
  );
}
