// Browser-safe market maths shared by workers, the app and public APIs.

// Parse CoinGecko's decimal USD value and round half up without binary floating-point ties.
export function usdCents(
  value: unknown,
  divisor = 1n,
  rounding: "nearest" | "floor" = "nearest",
): bigint | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const match = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(value));
  if (!match || !match[1]) return null;
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? 0) - fraction.length;
  if (fraction.length > 32 || match[1].length > 20 || Math.abs(exponent) > 100 || divisor <= 0n)
    return null;
  const denominator = 10n ** BigInt(Math.max(-exponent, 0)) * divisor;
  const numerator = BigInt(match[1] + fraction) * 100n * 10n ** BigInt(Math.max(exponent, 0));
  const cents = (numerator + (rounding === "nearest" ? denominator / 2n : 0n)) / denominator;
  return cents <= 18_446_744_073_709_551_615n ? cents : null;
}

export function usdString(cents: bigint): string {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

export function marketOutcome(observed: bigint, threshold: bigint): "survives" | "dies" {
  return observed >= threshold ? "survives" : "dies";
}
