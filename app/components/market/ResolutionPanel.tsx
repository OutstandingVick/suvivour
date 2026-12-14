"use client";

import { IconArrowRight } from "@tabler/icons-react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { settledPayout } from "@suvivour/core/browser";
import Link from "next/link";
import { useEffect, useState } from "react";
import { positionPda, suvivourProgram, type PositionAccount } from "@/lib/chain";
import { susdc, usd } from "@/lib/format";
import { ClaimButton } from "../ClaimButton";
import { SideTag } from "../Odds";

export function ResolutionPanel({
  marketPubkey,
  status,
  outcome,
  observedUsd,
  thresholdUsd,
  totalSurvives,
  totalDies,
  feeBps,
  hasReceipt,
}: {
  marketPubkey: string;
  status: "resolved" | "voided";
  outcome: "survives" | "dies" | null;
  observedUsd: number;
  thresholdUsd: number;
  totalSurvives: string;
  totalDies: string;
  feeBps: number;
  hasReceipt: boolean;
}) {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [position, setPosition] = useState<PositionAccount | null | undefined>(undefined);

  useEffect(() => {
    if (!publicKey) return setPosition(undefined);
    const { program } = suvivourProgram(connection);
    program.account.position
      .fetchNullable(positionPda(new PublicKey(marketPubkey), publicKey), "confirmed")
      .then(setPosition)
      .catch(() => setPosition(null));
  }, [connection, publicKey, marketPubkey]);

  const s = BigInt(totalSurvives);
  const d = BigInt(totalDies);
  let payout: bigint | null = null;
  if (position) {
    const mine = {
      survives: BigInt(position.survivesAmount.toString()),
      dies: BigInt(position.diesAmount.toString()),
    };
    if (status === "voided") payout = mine.survives + mine.dies;
    else if (outcome === "survives") payout = settledPayout(mine.survives, s, d, feeBps).net;
    else if (outcome === "dies") payout = settledPayout(mine.dies, d, s, feeBps).net;
    if ((outcome === "survives" ? s : d) === 0n && status === "resolved")
      payout = mine.survives + mine.dies;
  }

  const tone =
    status === "voided"
      ? "border-info/60"
      : outcome === "survives"
        ? "border-survives/70"
        : "border-dies";

  return (
    <section aria-label="Outcome" className={`rounded-3xl border bg-surface p-5 sm:p-6 ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Resolved outcome</p>
          <p className="mt-1 font-display text-3xl">
            {status === "voided" ? (
              <span className="text-info">Voided · stakes refunded</span>
            ) : (
              outcome && <SideTag side={outcome} />
            )}
          </p>
          {status === "resolved" && (
            <p className="num mt-1 text-sm text-muted">
              Observed {usd(observedUsd, { cents: true })} vs threshold{" "}
              {usd(thresholdUsd, { cents: true })}
            </p>
          )}
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          {hasReceipt && (
            <Link href={`/receipts/${marketPubkey}`} className="text-sm text-info underline">
              View resolution receipt{" "}
              <IconArrowRight aria-hidden className="inline size-4 align-[-0.15em]" />
            </Link>
          )}
          {publicKey && position === null && (
            <p className="text-sm text-muted">You had no position here.</p>
          )}
          {position && position.claimed && (
            <p className="text-sm text-muted">You already claimed.</p>
          )}
          {position && !position.claimed && (
            <>
              <p className="num text-sm">
                Your payout: <span className="font-semibold">{susdc(payout ?? 0n)}</span>
              </p>
              <ClaimButton
                marketPubkey={marketPubkey}
                label={payout ? "Claim payout" : "Close position"}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
