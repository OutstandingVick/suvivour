import { PublicKey } from "@solana/web3.js";
import { NextResponse } from "next/server";
import { getSupabaseClient } from "@suvivour/core";
import { getLatestScore, getSnapshotMeta } from "@/lib/server/data";
import { fetchMarketState } from "@/lib/server/onchain";

export const runtime = "nodejs";
export const revalidate = 60;

const headers = {
  "access-control-allow-origin": "*",
  "cache-control": "public, s-maxage=60, stale-while-revalidate=60",
};

/** Public survival score for any tracked pool, for wallets, screeners and LP dashboards. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ poolAddress: string }> },
) {
  const { poolAddress } = await params;
  try {
    new PublicKey(poolAddress);
  } catch {
    return NextResponse.json({ error: "Invalid pool address" }, { status: 400, headers });
  }
  try {
    const score = await getLatestScore(poolAddress);
    if (!score)
      return NextResponse.json({ error: "Pool is not tracked" }, { status: 404, headers });

    const { data: market } = await getSupabaseClient()
      .from("markets")
      .select("market_pubkey")
      .eq("pool_address", poolAddress)
      .eq("status", "open")
      .order("expiry_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    const marketPubkey = (market?.market_pubkey as string | undefined) ?? null;
    const state = marketPubkey ? await fetchMarketState(marketPubkey).catch(() => null) : null;
    const ids = (score.factors ?? []).flatMap((f) =>
      f.sourceSnapshotId ? [f.sourceSnapshotId] : [],
    );
    const meta = await getSnapshotMeta(ids);
    const origin = new URL(request.url).origin;

    return NextResponse.json(
      {
        pool: poolAddress,
        odds: Number(score.survival_probability),
        crowdOdds: state?.crowdOdds ?? null,
        memo: score.memo,
        scoredAt: score.created_at,
        model: score.weights_version,
        sources: [...meta.values()].map((s) => ({
          provider: "CoinGecko",
          endpoint: s.endpoint,
          fetchedAt: s.fetched_at,
          sha256: s.raw_sha256,
          url: `${origin}/api/snapshots/${s.id}`,
        })),
        marketPubkey,
        marketUrl: marketPubkey ? `${origin}/market/${marketPubkey}` : null,
        attribution: "Data from CoinGecko (https://www.coingecko.com/en/api)",
      },
      { headers },
    );
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500, headers });
  }
}
