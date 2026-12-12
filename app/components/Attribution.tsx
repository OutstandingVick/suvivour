/** CoinGecko attribution, required wherever market data is shown. */
export function CoinGeckoAttribution({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://www.coingecko.com/en/api"
      target="_blank"
      rel="noopener noreferrer"
      className={`text-xs font-semibold text-info underline-offset-2 hover:underline ${className}`}
    >
      Data from CoinGecko
    </a>
  );
}
