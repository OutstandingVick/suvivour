import { NextResponse } from "next/server";
import { getSupabaseClient } from "@suvivour/core";
import { listMarkets } from "@/lib/server/data";

export const runtime = "nodejs";
export const revalidate = 60;

/** Public list of on-chain markets with their pool names, for the portfolio and integrations. */
export async function GET() {
  try {
    const markets = await listMarkets();
    const pools = [...new Set(markets.map((m) => m.pool_address))];
    const { data } = await getSupabaseClient()
      .from("pools")
      .select("address,name")
      .in("address", pools);
    const names = new Map((data ?? []).map((p) => [p.address as string, p.name as string | null]));
    return NextResponse.json(
      markets.map((m) => ({
        market_pubkey: m.market_pubkey,
        pool_address: m.pool_address,
        pool_name: names.get(m.pool_address) ?? null,
        horizon: m.horizon,
        threshold_usd: Number(m.threshold_usd),
        expiry_at: m.expiry_at,
        status: m.status,
      })),
      { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=60" } },
    );
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
