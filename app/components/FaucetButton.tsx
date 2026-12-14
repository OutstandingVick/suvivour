"use client";

import { IconDroplet } from "@tabler/icons-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useState } from "react";
import { explorerTx } from "@/lib/env";

export function FaucetButton() {
  const { publicKey } = useWallet();
  const [state, setState] = useState<{
    busy: boolean;
    message?: string;
    tx?: string;
    error?: boolean;
  }>({
    busy: false,
  });
  if (!publicKey) return null;

  async function request() {
    setState({ busy: true });
    try {
      const res = await fetch("/api/faucet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ wallet: publicKey!.toBase58() }),
      });
      const body = (await res.json()) as { signature?: string; error?: string };
      if (!res.ok || !body.signature)
        throw new Error(body.error ?? `Faucet failed (${res.status})`);
      setState({ busy: false, message: "100 sUSDC sent", tx: body.signature });
    } catch (error) {
      setState({ busy: false, message: (error as Error).message, error: true });
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={request}
        disabled={state.busy}
        className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-text transition hover:bg-text/10 disabled:opacity-60 sm:inline-flex sm:items-center sm:gap-1.5"
      >
        <IconDroplet aria-hidden className="size-4" />
        {state.busy ? "Minting…" : "Get test sUSDC"}
      </button>
      {state.message && (
        <span
          role="status"
          className={`hidden text-xs md:inline ${state.error ? "text-dies-text" : "text-muted"}`}
        >
          {state.tx ? (
            <a
              href={explorerTx(state.tx)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-info underline"
            >
              {state.message}
            </a>
          ) : (
            state.message
          )}
        </span>
      )}
    </div>
  );
}
