/** Readable names for CoinGecko dex ids. Unknown ids fall back to a tidied version of the id. */
const NAMES: Record<string, string> = {
  "pump-fun": "Pump.fun",
  pumpswap: "PumpSwap",
  "meteora-damm-v2": "Meteora DAMM v2",
  "meteora-dbc": "Meteora DBC",
  "meteora-dlmm-pro": "Meteora DLMM",
  meteora: "Meteora",
  "raydium-launchlab": "Raydium LaunchLab",
  "raydium-clmm": "Raydium CLMM",
  raydium: "Raydium",
  stonkfun: "Stonk.fun",
  "bags-fm": "Bags",
  orca: "Orca",
  manifest: "Manifest",
};

export function dexName(id: string) {
  return NAMES[id] ?? id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
