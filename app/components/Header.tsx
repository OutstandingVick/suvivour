import Link from "next/link";
import { DevnetBanner } from "./DevnetBanner";
import { FaucetButton } from "./FaucetButton";
import { HeaderShell } from "./HeaderShell";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <HeaderShell>
      <DevnetBanner />
      <div className="page-width relative grid h-20 grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Suvivour home">
            <Logo />
          </Link>
        </div>
        <NavLinks className="hidden md:flex" />
        <div className="flex items-center justify-end gap-2">
          <FaucetButton />
          <WalletButton />
          <MobileMenu />
        </div>
      </div>
    </HeaderShell>
  );
}
