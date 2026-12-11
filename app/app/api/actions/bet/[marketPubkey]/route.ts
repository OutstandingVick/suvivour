import { PublicKey } from "@solana/web3.js";
import { toUnits, type BetSide } from "@suvivour/core";
import { ACTIONS_HEADERS } from "@/lib/actions";
import { buildTransaction, placeBetInstructions, suvivourProgram } from "@/lib/chain";
import { horizonLabel, pct, usd } from "@/lib/format";
import { getMarketRow, getPool } from "@/lib/server/data";
import { fetchMarketState } from "@/lib/server/onchain";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ marketPubkey: string }> };

const fail = (message: string, status = 400) =>
  Response.json({ message }, { status, headers: ACTIONS_HEADERS });

function marketKey(raw: string) {
  try {
    return new PublicKey(raw);
  } catch {
    return null;
  }
}

export const OPTIONS = () => new Response(null, { headers: ACTIONS_HEADERS });

export async function GET(request: Request, { params }: Ctx) {
  const { marketPubkey } = await params;
  const key = marketKey(marketPubkey);
  if (!key) return fail("Invalid market address");
  const [row, state] = await Promise.all([
    getMarketRow(marketPubkey),
    fetchMarketState(marketPubkey),
  ]);
  if (!row || !state) return fail("Market not found", 404);
  const pool = await getPool(row.pool_address);
  const origin = new URL(request.url).origin;
  const name = pool?.name ?? row.pool_address;
  const open = state.status === "open" && Date.now() < state.expiryTs * 1000;
  const href = (side: BetSide) => `/api/actions/bet/${marketPubkey}?side=${side}&amount={amount}`;
  return Response.json(
    {
      type: "action",
      icon: `${origin}/blink-icon.svg`,
      title: `Will ${name} keep ≥ ${usd(Number(row.threshold_usd))} of liquidity for ${horizonLabel(row.horizon)}?`,
      description: `Crowd: ${pct(state.crowdOdds)} survive. Agent opened at ${pct(Number(row.opening_odds))}. Devnet test sUSDC only. Data from CoinGecko.`,
      label: "Bet",
      disabled: !open,
      ...(open ? {} : { error: { message: "Betting is closed for this market." } }),
      links: {
        actions: (["survives", "dies"] as const).map((side) => ({
          type: "transaction",
          label: side === "survives" ? "▲ SURVIVES" : "▼ DIES",
          href: href(side),
          parameters: [
            {
              name: "amount",
              label: "sUSDC amount",
              type: "number",
              required: true,
              min: 0.000001,
            },
          ],
        })),
      },
    },
    { headers: ACTIONS_HEADERS },
  );
}

export async function POST(request: Request, { params }: Ctx) {
  const { marketPubkey } = await params;
  const market = marketKey(marketPubkey);
  if (!market) return fail("Invalid market address");
  const url = new URL(request.url);
  const side = url.searchParams.get("side");
  if (side !== "survives" && side !== "dies") return fail("side must be survives or dies");
  const units = toUnits(url.searchParams.get("amount") ?? "");
  if (!units || units <= 0n) return fail("Enter a positive sUSDC amount with up to 6 decimals");
  let account: PublicKey;
  try {
    account = new PublicKey(((await request.json()) as { account?: string }).account ?? "");
  } catch {
    return fail("Missing or invalid account");
  }
  try {
    const { connection, program } = suvivourProgram();
    const { tx } = await buildTransaction(
      connection,
      account,
      await placeBetInstructions(program, market, account, side, units),
    );
    return Response.json(
      {
        type: "transaction",
        transaction: Buffer.from(tx.serialize()).toString("base64"),
        message: `Bet ${url.searchParams.get("amount")} sUSDC on ${side === "survives" ? "▲ SURVIVES" : "▼ DIES"}`,
      },
      { headers: ACTIONS_HEADERS },
    );
  } catch (error) {
    return fail((error as Error).message, 500);
  }
}
