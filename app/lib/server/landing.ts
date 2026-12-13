import "server-only";
import { dexLabel } from "../format";
import { getFeed, getLatestScore, listMarkets, listOpenMarkets } from "./data";
import { fetchFeeBps, fetchMarketStates } from "./onchain";

/** Everything the landing page shows, each part failing soft so the page always renders. */
export async function getLandingData() {
  const [feed, open, markets] = await Promise.all([
    getFeed().catch(() => []),
    listOpenMarkets().catch(() => []),
    listMarkets().catch(() => []),
  ]);
  const states = await fetchMarketStates(open.map((m) => m.market_pubkey)).catch(() => new Map());
  let survives = 0;
  let dies = 0;
  for (const s of states.values()) {
    survives += Number(s.totalSurvives) / 1e6;
    dies += Number(s.totalDies) / 1e6;
  }

  // Live open markets with their pots, largest first: feeds the portfolio phone and the hedge maths.
  const liveMarkets = open
    .map((m) => {
      const st = states.get(m.market_pubkey);
      const sv = st ? Number(st.totalSurvives) / 1e6 : 0;
      const di = st ? Number(st.totalDies) / 1e6 : 0;
      return { name: m.pool_name ?? "Pool", horizon: m.horizon, survives: sv, dies: di };
    })
    .sort((a, b) => b.survives + b.dies - (a.survives + a.dies));
  const feeBps = await fetchFeeBps().catch(() => null);
  const hedgeMarket = liveMarkets[0];
  const STAKE = 50;
  // Same formula as the program's settlement: stake back plus a share of the losing side, fee on profit.
  const hedge =
    hedgeMarket && feeBps !== null
      ? (() => {
          const diesAfter = hedgeMarket.dies + STAKE;
          const profit = (STAKE * hedgeMarket.survives) / diesAfter;
          return {
            pool: hedgeMarket.name,
            horizon: hedgeMarket.horizon,
            stake: STAKE,
            survives: hedgeMarket.survives,
            dies: hedgeMarket.dies,
            feeBps,
            payout: STAKE + profit * (1 - feeBps / 10_000),
          };
        })()
      : null;

  const withMarket = feed.filter((r) => r.market?.market_pubkey);
  const byOdds = [...feed].sort(
    (a, b) => b.score.survival_probability - a.score.survival_probability,
  );
  const pick = (r: (typeof feed)[number]) => ({
    name: r.pool.name ?? "Pool",
    dex: r.pool.dex ? dexLabel(r.pool.dex) : "Solana",
    liquidity: r.liquidityUsd,
    odds: r.score.survival_probability,
  });
  const featured = withMarket[0] ?? byOdds[0];
  const memoScore = featured ? await getLatestScore(featured.pool.address).catch(() => null) : null;
  const resolved = markets.find((m) => m.status === "resolved" && m.market_pubkey);

  return {
    pools: feed.length,
    openMarkets: open.length,
    avgSurvival: feed.length
      ? feed.reduce((n, r) => n + r.score.survival_probability, 0) / feed.length
      : 0,
    featured: featured ? { ...pick(featured), horizon: featured.market?.horizon ?? "24h" } : null,
    // Strongest, middle and weakest pool, without repeats on small feeds.
    scenePools: [...new Set([byOdds[0], byOdds[Math.floor(byOdds.length / 2)], byOdds.at(-1)])]
      .filter((r): r is (typeof feed)[number] => Boolean(r))
      .map(pick),
    marquee: feed.slice(0, 14).map((r) => ({
      ...pick(r),
      href: r.market?.market_pubkey ? `/market/${r.market.market_pubkey}` : null,
    })),
    pot: { survives, dies },
    liveMarkets: liveMarkets.slice(0, 3),
    hedge,
    memo:
      featured && memoScore?.memo
        ? { pool: featured.pool.name ?? "this pool", text: memoScore.memo }
        : null,
    receiptHref: resolved ? `/receipts/${resolved.market_pubkey}` : null,
  };
}
