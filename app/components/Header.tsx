import Link from "next/link";
import { FaucetButton } from "./FaucetButton";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-display text-2xl text-text" aria-label="Suvivour home">
          Suvivour
        </Link>
        <span className="rounded-full border border-info/40 bg-info-soft px-2.5 py-0.5 text-xs text-info">
          Devnet · test sUSDC
        </span>
        <nav aria-label="Main" className="flex items-center gap-4 text-sm text-muted">
          <Link href="/" className="hover:text-text">
            Pools
          </Link>
          <Link href="/portfolio" className="hover:text-text">
            Portfolio
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <FaucetButton />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
