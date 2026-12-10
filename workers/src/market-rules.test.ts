import { describe, expect, it } from "vitest";
import { sha256 } from "@suvivour/core";
import {
  activeKey,
  candidates,
  marketOutcome,
  marketSeed,
  splitSeed,
  usdCents,
  usdString,
} from "./market-rules";
import { observation, receiptEvidence } from "./receipt-evidence";

const now = Date.parse("2026-12-10T12:00:00Z");
const score = (pool_address: string, liquidity: unknown, ageMinutes: number) => ({
  pool_address,
  liquidity,
  created_at: new Date(now - ageMinutes * 60000).toISOString(),
  survival_probability: 0.3,
});
const payload = (reserve_in_usd: string, address = "pool") => ({
  data: { attributes: { address, reserve_in_usd } },
});

describe("market planning", () => {
  it("splits a twenty-token seed in base units and rejects an insufficient cap", () => {
    expect(splitSeed(0.3, 50_000_000n)).toEqual({ survives: 6_000_000, dies: 14_000_000 });
    expect(Object.values(splitSeed(0.33333333, 20_000_000n)).reduce((a, b) => a + b)).toBe(
      marketSeed,
    );
    expect(splitSeed(0.02, 20_000_000n).survives).toBeGreaterThan(0);
    expect(() => splitSeed(0.3, 19_999_999n)).toThrow("cap");
  });

  it("rounds half the liquidity to the nearest cent, with ties rounded up", () => {
    expect(usdString(usdCents("1234.57", 2n)!)).toBe("617.29");
    expect(usdString(usdCents("1234.54", 2n)!)).toBe("617.27");
    expect(usdCents("12345e-1", 2n)).toBe(61725n);
    expect(usdCents("not-a-number")).toBeNull();
  });

  it("keeps fresh, sufficiently liquid pools with a free horizon and uses only the newest score", () => {
    const scored = [
      score("eligible", "2500.00", 10),
      score("stale", "9000", 30),
      score("low", 1000, 15),
      score("unknown", null, 15),
      score("future", 3000, -2),
      score("eligible", 5000, 20),
    ];
    const result = candidates(scored, new Set([activeKey("eligible", "1h")]), ["1h", "24h"], now);
    expect(
      result.map(({ score: row, horizon, threshold }) => [row.pool_address, horizon, threshold]),
    ).toEqual([["eligible", "24h", 125_000n]]);
  });
});

describe("resolution evidence", () => {
  it.each([
    ["500.01", "survives"],
    ["500.00", "survives"],
    ["499.9999", "dies"],
  ] as const)("resolves an observation of %s to %s at a 500 USD threshold", (value, expected) => {
    expect(marketOutcome(observation(payload(value), "pool")!, 50_000n)).toBe(expected);
  });

  it("hashes the exact response text and rejects tampered evidence or the wrong pool", () => {
    const raw = payload("500.00");
    const raw_text = JSON.stringify(raw, null, 2);
    const raw_sha256 = sha256(raw_text);
    const snapshot = { raw, raw_text, raw_sha256, pool_address: "pool" };
    expect(receiptEvidence(snapshot, "pool", raw_sha256)).toBe(50_000n);
    expect(() =>
      receiptEvidence({ ...snapshot, raw_text: JSON.stringify(raw) }, "pool", raw_sha256),
    ).toThrow("hash");
    expect(observation(payload("500.00", "wrong"), "pool")).toBeNull();
    expect(observation(payload("1e-7"), "pool")).toBe(0n);
  });
});
