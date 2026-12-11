import "server-only";
import { PublicKey } from "@solana/web3.js";
import { crowdOdds } from "@suvivour/core";
import {
  configPda,
  marketOutcomeSide,
  marketStatus,
  suvivourProgram,
  type MarketAccount,
} from "../chain";

export interface MarketState {
  status: "open" | "resolved" | "voided";
  outcome: "survives" | "dies" | null;
  totalSurvives: string;
  totalDies: string;
  crowdOdds: number | null;
  thresholdUsdCents: string;
  expiryTs: number;
  observedLiquidityUsdCents: string;
  snapshotHash: string;
  resolvedAt: number;
}

export function serializeMarket(m: MarketAccount): MarketState {
  const survives = BigInt(m.totalSurvives.toString());
  const dies = BigInt(m.totalDies.toString());
  return {
    status: marketStatus(m),
    outcome: marketOutcomeSide(m),
    totalSurvives: survives.toString(),
    totalDies: dies.toString(),
    crowdOdds: crowdOdds({ survives, dies }),
    thresholdUsdCents: m.thresholdUsdCents.toString(),
    expiryTs: m.expiryTs.toNumber(),
    observedLiquidityUsdCents: m.observedLiquidityUsdCents.toString(),
    snapshotHash: Buffer.from(m.snapshotHash).toString("hex"),
    resolvedAt: m.resolvedAt.toNumber(),
  };
}

export async function fetchMarketState(pubkey: string): Promise<MarketState | null> {
  const { program } = suvivourProgram();
  const account = await program.account.market.fetchNullable(new PublicKey(pubkey), "confirmed");
  return account ? serializeMarket(account) : null;
}

export async function fetchMarketStates(pubkeys: string[]): Promise<Map<string, MarketState>> {
  const { program } = suvivourProgram();
  const out = new Map<string, MarketState>();
  for (let i = 0; i < pubkeys.length; i += 100) {
    const slice = pubkeys.slice(i, i + 100);
    const accounts = await program.account.market.fetchMultiple(
      slice.map((k) => new PublicKey(k)),
      "confirmed",
    );
    accounts.forEach((a, j) => a && out.set(slice[j]!, serializeMarket(a as MarketAccount)));
  }
  return out;
}

let feeCache: { bps: number; at: number } | undefined;
export async function fetchFeeBps(): Promise<number> {
  if (feeCache && Date.now() - feeCache.at < 300_000) return feeCache.bps;
  const { program } = suvivourProgram();
  const config = await program.account.config.fetch(configPda(), "confirmed");
  feeCache = { bps: config.feeBps, at: Date.now() };
  return config.feeBps;
}
