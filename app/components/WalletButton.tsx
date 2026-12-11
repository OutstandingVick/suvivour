"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { shortAddress } from "@/lib/format";

export function WalletButton() {
  const { publicKey, disconnect, connecting } = useWallet();
  const { setVisible } = useWalletModal();
  if (publicKey)
    return (
      <button
        type="button"
        onClick={() => void disconnect()}
        aria-label={`Disconnect wallet ${publicKey.toBase58()}`}
        className="num rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-text hover:bg-surface-2"
      >
        {shortAddress(publicKey.toBase58())}
      </button>
    );
  return (
    <button
      type="button"
      onClick={() => setVisible(true)}
      className="rounded-md bg-survives px-3 py-1.5 text-sm font-semibold text-on-lime hover:opacity-90"
    >
      {connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
