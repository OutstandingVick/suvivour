import { CoinGeckoAttribution } from "./Attribution";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted">
        <span>Suvivour · parimutuel pool survival markets on Solana devnet. Test tokens only.</span>
        <CoinGeckoAttribution />
      </div>
    </footer>
  );
}
