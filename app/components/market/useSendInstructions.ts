"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import type { TransactionInstruction } from "@solana/web3.js";
import { useCallback, useState } from "react";
import { buildTransaction, confirmSignature } from "@/lib/chain";

export type TxState =
  | { kind: "idle" }
  | { kind: "pending"; label: string }
  | { kind: "done"; signature: string }
  | { kind: "error"; message: string };

/** Simulate, sign with the connected wallet, send and confirm over HTTP polling. */
export function useSendInstructions() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [state, setState] = useState<TxState>({ kind: "idle" });

  const send = useCallback(
    async (build: () => Promise<TransactionInstruction[]>) => {
      if (!publicKey) return null;
      try {
        setState({ kind: "pending", label: "Preparing…" });
        const { tx } = await buildTransaction(connection, publicKey, await build());
        const sim = await connection.simulateTransaction(tx, {
          sigVerify: false,
          replaceRecentBlockhash: true,
        });
        if (sim.value.err) throw new Error(explain(sim.value.err, sim.value.logs ?? []));
        setState({ kind: "pending", label: "Approve in your wallet…" });
        const signature = await sendTransaction(tx, connection, { maxRetries: 3 });
        setState({ kind: "pending", label: "Confirming on devnet…" });
        await confirmSignature(connection, signature);
        setState({ kind: "done", signature });
        return signature;
      } catch (error) {
        setState({ kind: "error", message: (error as Error).message ?? String(error) });
        return null;
      }
    },
    [connection, publicKey, sendTransaction],
  );

  return { state, send, reset: () => setState({ kind: "idle" }) };
}

function explain(err: unknown, logs: string[]) {
  const text = logs.join("\n");
  if (/insufficient funds|0x1\b/.test(text))
    return "Not enough sUSDC. Use “Get 100 test sUSDC” first.";
  if (
    /AccountNotInitialized|could not find account|AccountNotFound/i.test(text + JSON.stringify(err))
  )
    return "No sUSDC token account yet. Use “Get 100 test sUSDC” first.";
  if (/BettingExpired/.test(text)) return "Betting has closed for this market.";
  if (/MarketClosed/.test(text)) return "This market is no longer open.";
  if (/AlreadyClaimed/.test(text)) return "Already claimed.";
  const anchor = /Error Message: ([^.\n]+)/.exec(text)?.[1];
  return anchor ?? `Simulation failed: ${JSON.stringify(err)}`;
}
