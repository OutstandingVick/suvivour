import Link from "next/link";
import { FaucetButton } from "./FaucetButton";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-page/80 backdrop-blur-md">
      <div className="page-width grid h-20 grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Suvivour home">
            <Logo />
          </Link>
          <span className="hidden rounded-full bg-text/10 px-2.5 py-0.5 text-[11px] text-text lg:inline">
            Devnet · test sUSDC
          </span>
        </div>
        <NavLinks className="hidden md:flex" />
        <div className="flex items-center justify-end gap-2">
          <FaucetButton />
          <WalletButton />
        </div>
      </div>
      <div className="flex items-center justify-between px-4 pb-3 md:hidden">
        <NavLinks className="-ml-3 flex" />
        <span className="rounded-full bg-text/10 px-2.5 py-0.5 text-[11px] font-semibold text-text">
          Devnet
        </span>
      </div>
    </header>
  );
}
