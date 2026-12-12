const usdFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usdCentsFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const compactFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const tokenFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function usd(
  value: number | string | null | undefined,
  opts: { cents?: boolean; compact?: boolean } = {},
) {
  const n = Number(value);
  if (value === null || value === undefined || !Number.isFinite(n)) return "—";
  if (opts.compact && Math.abs(n) >= 10_000) return compactFmt.format(n);
  return (opts.cents ? usdCentsFmt : usdFmt).format(n);
}

export function pct(p: number | null | undefined, digits = 0) {
  if (p === null || p === undefined || !Number.isFinite(p)) return "—";
  return `${(p * 100).toFixed(digits)}%`;
}

export function susdc(units: bigint | number) {
  return `${tokenFmt.format(Number(units) / 1_000_000)} sUSDC`;
}

export function age(from: string | null | undefined, now = Date.now()) {
  if (!from) return "—";
  const minutes = Math.max(0, Math.floor((now - Date.parse(from)) / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function shortAddress(address: string, size = 4) {
  return address.length <= size * 2 + 1
    ? address
    : `${address.slice(0, size)}…${address.slice(-size)}`;
}

export function utc(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

export function horizonLabel(h: string) {
  return h === "1h" ? "1 hour" : h === "24h" ? "24 hours" : h === "7d" ? "7 days" : h;
}

/** Signed percentage change, e.g. +4.21% or -12.0%. */
export function signedPct(change: number | null | undefined, digits = 2) {
  if (change === null || change === undefined || !Number.isFinite(change)) return "—";
  return `${change >= 0 ? "+" : ""}${(change * 100).toFixed(digits)}%`;
}

/** Short relative time until a future ISO date, e.g. "42m" or "18h". */
export function timeLeft(iso: string, now = Date.now()) {
  const minutes = Math.floor((Date.parse(iso) - now) / 60_000);
  if (minutes <= 0) return "expired";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `${hours}h ${minutes % 60}m` : `${Math.floor(hours / 24)}d`;
}

const dexWords: Record<string, string> = {
  fm: "FM",
  damm: "DAMM",
  dbc: "DBC",
  clmm: "CLMM",
  cpmm: "CPMM",
  amm: "AMM",
};

/** Readable DEX name from a CoinGecko id, e.g. "meteora-damm-v2" → "Meteora DAMM v2". */
export function dexLabel(id: string) {
  return id
    .split("-")
    .map((w) => dexWords[w] ?? (/^v\d/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}
