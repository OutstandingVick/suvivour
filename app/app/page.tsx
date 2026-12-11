import { CoinGeckoAttribution } from "@/components/Attribution";
import { PoolsTable } from "@/components/PoolsTable";
import { ErrorState } from "@/components/States";
import { getFeed, type FeedRow } from "@/lib/server/data";

export const dynamic = "force-dynamic";

export default async function PoolsFeed() {
  let rows: FeedRow[] = [];
  let failure: string | null = null;
  try {
    rows = await getFeed();
  } catch (error) {
    failure = (error as Error).message;
  }
  const openMarkets = rows.filter((r) => r.market).length;

  return (
    <>
      <section className="mb-8 max-w-3xl">
        <h1 className="font-display text-4xl leading-tight text-text sm:text-5xl">
          Will this pool still be here tomorrow?
        </h1>
        <p className="mt-3 text-base text-muted">
          Survival odds for new Solana pools, scored from CoinGecko liquidity, holders and
          authorities. LPs can check a pool before adding liquidity, and hedge by backing ▼ DIES.
        </p>
        <div className="num mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
          <span>
            <span className="text-text">{rows.length}</span> pools scored in the last 6h
          </span>
          <span>
            <span className="text-survives">{openMarkets}</span> with open markets
          </span>
          <CoinGeckoAttribution />
        </div>
      </section>
      {failure ? (
        <ErrorState message={failure} />
      ) : (
        <PoolsTable rows={rows} fetchedAt={Date.now()} />
      )}
    </>
  );
}
