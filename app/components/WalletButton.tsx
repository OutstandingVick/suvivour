"use client";

import { IconWallet } from "@tabler/icons-react";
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
        className="num inline-flex items-center gap-2 rounded-full bg-surface-2 px-5 py-2.5 text-sm font-semibold text-text transition hover:opacity-90"
      >
        <IconWallet aria-hidden className="hidden size-4 sm:block" />
        {shortAddress(publicKey.toBase58())}
      </button>
    );
  return (
    <button
      type="button"
      onClick={() => setVisible(true)}
      className="inline-flex items-center gap-2 rounded-full bg-survives whitespace-nowrap px-5 py-2.5 text-sm font-semibold text-on-lime transition hover:opacity-90"
    >
      <IconWallet aria-hidden className="hidden size-4 sm:block" />
      {connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
