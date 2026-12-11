import { NextResponse } from "next/server";
import { getSnapshotRaw } from "@/lib/server/data";

export const runtime = "nodejs";

/** Raw CoinGecko response behind a memo number or receipt, with its provenance. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id))
    return NextResponse.json({ error: "Invalid snapshot id" }, { status: 400 });
  const snapshot = await getSnapshotRaw(id);
  if (!snapshot) return NextResponse.json({ error: "Snapshot not found" }, { status: 404 });
  return NextResponse.json(
    {
      source: "CoinGecko",
      attribution: "Data from CoinGecko (https://www.coingecko.com/en/api)",
      endpoint: snapshot.endpoint,
      fetched_at: snapshot.fetched_at,
      raw_sha256: snapshot.raw_sha256,
      raw: snapshot.raw_text ? JSON.parse(snapshot.raw_text) : snapshot.raw,
    },
    { headers: { "cache-control": "public, max-age=3600, immutable" } },
  );
}
