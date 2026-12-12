"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useRouter } from "next/navigation";
import { claimInstructions, suvivourProgram } from "@/lib/chain";
import { TxStatus } from "./market/TxStatus";
import { useSendInstructions } from "./market/useSendInstructions";

export function ClaimButton({
  marketPubkey,
  label = "Claim payout",
  onClaimed,
}: {
  marketPubkey: string;
  label?: string;
  onClaimed?: () => void;
}) {
  const router = useRouter();
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const { state, send } = useSendInstructions();
  if (!publicKey) return null;

  async function claim() {
    const signature = await send(() =>
      claimInstructions(
        suvivourProgram(connection).program,
        new PublicKey(marketPubkey),
        publicKey!,
      ),
    );
    if (signature) {
      onClaimed?.();
      router.refresh();
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={claim}
        disabled={state.kind === "pending" || state.kind === "done"}
        className="rounded-full bg-survives px-4 py-2 text-sm font-semibold text-on-lime hover:opacity-90 disabled:opacity-50"
      >
        {state.kind === "done" ? "Claimed" : label}
      </button>
      <TxStatus state={state} success="Claimed." />
    </div>
  );
}
