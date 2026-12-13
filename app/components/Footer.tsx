import Link from "next/link";
import { CoinGeckoAttribution } from "./Attribution";

export function Footer() {
  return (
    <footer className="border-t border-border/70">
      <div className="page-width flex flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted">
        <span>Suvivour · parimutuel pool survival markets on Solana devnet. Test tokens only.</span>
        <nav aria-label="Footer" className="flex gap-5">
          <Link href="/pools" className="hover:text-text">
            Pools
          </Link>
          <Link href="/portfolio" className="hover:text-text">
            Portfolio
          </Link>
          <Link href="/#how" className="hover:text-text">
            How it works
          </Link>
        </nav>
        <CoinGeckoAttribution />
      </div>
    </footer>
  );
}
