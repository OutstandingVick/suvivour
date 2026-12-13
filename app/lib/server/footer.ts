import "server-only";
import { unstable_cache } from "next/cache";
import { latestScoreAt, listMarkets } from "./data";

/**
 * Footer facts shared by every page, cached for a minute so the layout
 * does not query the database on each request.
 */
export const getFooterData = unstable_cache(
  async () => {
    const [lastScoreAt, markets] = await Promise.all([
      latestScoreAt().catch(() => null),
      listMarkets().catch(() => []),
    ]);
    const resolved = markets.find((m) => m.status === "resolved" && m.market_pubkey);
    return {
      lastScoreAt,
      receiptHref: resolved ? `/receipts/${resolved.market_pubkey}` : null,
    };
  },
  ["footer-data"],
  { revalidate: 60 },
);
