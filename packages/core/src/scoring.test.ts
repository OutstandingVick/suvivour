import { describe, expect, it, vi } from "vitest";
import { extractFeatures, type FeatureSnapshot } from "./features";
import { scorePool } from "./score";
import { verifyMemo, writeMemo } from "./memo";

// Projection of the saved probe for 4v6geaGFiFfQP9HbrxSLdwFKsda8V7jr99ADYq9NtJV1.
const pool = {
  pool_created_at: "2026-11-19T17:21:55Z",
  reserve_in_usd: "3059417.2236",
  locked_liquidity_percentage: null,
  transactions: { h24: { buys: 14158, sells: 13042 } },
  volume_usd: { h24: "5896944.92950987" },
};
const holderPercentages = [
  "22.6071",
  "11.7913",
  "5.3058",
  "4.7645",
  "3.7467",
  "3.3259",
  "2.8016",
  "2.6468",
  "2.3652",
  "1.8607",
];
const holders = (percentages: string[]) => ({
  holders: percentages.map((percentage, i) => ({ rank: i + 1, percentage })),
});
function snapshot(
  id: string,
  endpoint: string,
  attributes: object,
  fetched_at = "2026-12-10T09:00:00Z",
): FeatureSnapshot {
  return { id, endpoint, fetched_at, raw: { data: { attributes } } };
}
const detail = snapshot("pool", "/pools/p", pool);
const info = snapshot("info", "/tokens/t/info", {
  gt_score: 74.02597402597402,
  mint_authority: "yes",
  freeze_authority: "yes",
});
const top = snapshot("holders", "/tokens/t/top_holders", holders(holderPercentages));

describe("features", () => {
  it("reads stored decimal zero and keeps null locks and an empty holder list unknown", () => {
    const result = extractFeatures([
      snapshot("detail", "/pools/p", { reserve_in_usd: "0.0", locked_liquidity_percentage: null }),
      snapshot("holders", "/tokens/t/top_holders", { holders: [] }),
    ]);
    expect(result.liquidityUsd).toEqual({ value: 0, sourceSnapshotId: "detail" });
    expect(result.lockedLiquidityPct).toEqual({ value: null, sourceSnapshotId: "detail" });
    expect(result.top10HolderPct).toEqual({ value: null, sourceSnapshotId: "holders" });
  });

  it("accepts decimal and scientific notation while rejecting non-decimal strings", () => {
    const result = extractFeatures([
      snapshot("detail", "/pools/p", {
        reserve_in_usd: "0x10",
        locked_liquidity_percentage: "7.773832e-10",
      }),
    ]);
    expect(result.liquidityUsd.value).toBeNull();
    expect(result.lockedLiquidityPct.value).toBe(7.773832e-10);
  });
  it("extracts observed raw fields and preserves their provenance", () => {
    const result = extractFeatures([info, top, detail]);
    expect(result.liquidityUsd).toEqual({ value: 3059417.2236, sourceSnapshotId: "pool" });
    expect(result.lockedLiquidityPct).toEqual({ value: null, sourceSnapshotId: "pool" });
    expect(result.volume24hUsd.value).toBe(5896944.92950987);
    expect(result.buySellRatio24h.value).toBe(14159 / 13043);
    expect(result.top10HolderPct.value).toBeCloseTo(61.2156);
    expect(result.mintAuthorityActive.value).toBe(true);
    expect(result.gtScore.sourceSnapshotId).toBe("info");
    expect(result.liquidityTrend.value).toBeNull();
  });

  it("leaves absent fields unknown and attributes both trend observations", () => {
    const earliest = snapshot(
      "earliest",
      "/pools/p",
      { reserve_in_usd: "100" },
      "2026-12-09T09:00:00Z",
    );
    const latest = snapshot("latest", "/pools/p", { reserve_in_usd: "125" });
    const result = extractFeatures([
      latest,
      snapshot("empty", "/tokens/t/top_holders", { holders: [] }),
      earliest,
    ]);
    expect(result.liquidityTrend).toEqual({
      value: 25,
      sourceSnapshotId: "latest",
      baselineSnapshotId: "earliest",
    });
    expect(result.top10HolderPct.value).toBeNull();
    expect(result.mintAuthorityActive.value).toBeNull();
    expect(result.buySellRatio24h.value).toBeNull();
  });
});

it.each([
  ["0.0", true],
  ["99.99", true],
  ["100", false],
  [null, false],
] as const)(
  "applies the floor only to measured liquidity below the cutoff (%s)",
  (reserve, drained) => {
    const features = extractFeatures([
      snapshot("detail", "/pools/p", {
        ...pool,
        reserve_in_usd: reserve,
        locked_liquidity_percentage: 100,
      }),
    ]);
    const result = scorePool(features);
    if (drained) expect(result.survivalProbability).toBe(0.02);
    else expect(result.survivalProbability).toBeGreaterThan(0.02);
    expect(result.factors.find((f) => f.name === "liquidityUsd")?.probabilityCap).toBe(
      drained ? 0.02 : undefined,
    );
  },
);

it("scores synthetic rug and healthy cases deterministically", () => {
  const rug = extractFeatures([
    snapshot("pool", "/pools/p", { ...pool, locked_liquidity_percentage: 0 }),
    info,
    snapshot("holders", "/tokens/t/top_holders", holders(Array<string>(10).fill("7"))),
  ]);
  const healthy = extractFeatures([
    snapshot("pool", "/pools/p", { ...pool, locked_liquidity_percentage: 95 }),
    snapshot("info", "/tokens/t/info", {
      mint_authority: "no",
      freeze_authority: "no",
      gt_score: 85,
    }),
    snapshot("holders", "/tokens/t/top_holders", holders(Array<string>(10).fill("4"))),
  ]);
  expect(scorePool(rug)).toEqual(scorePool(rug));
  expect(scorePool(rug).survivalProbability).toBeLessThan(0.25);
  expect(scorePool(healthy).survivalProbability).toBeGreaterThan(0.6);
});

it("uses the latest non-empty holder response even if a later fetch is empty", () => {
  const result = extractFeatures([
    top,
    snapshot("empty", "/tokens/t/top_holders", { holders: [] }, "2026-12-10T10:00:00Z"),
  ]);
  expect(result.top10HolderPct.sourceSnapshotId).toBe("holders");
  expect(result.top10HolderPct.value).toBeCloseTo(61.2156);
});

it("caps survival after an 88% drop with $197 remaining", () => {
  const result = scorePool(
    extractFeatures([
      snapshot("early", "/pools/p", { reserve_in_usd: 197 / 0.12 }, "2026-12-09T09:00:00Z"),
      snapshot("late", "/pools/p", {
        ...pool,
        reserve_in_usd: 197,
        locked_liquidity_percentage: 100,
      }),
      snapshot("safe", "/tokens/t/info", {
        mint_authority: "no",
        freeze_authority: "no",
        gt_score: 85,
      }),
    ]),
  );
  expect(result.survivalProbability).toBeLessThanOrEqual(0.1);
  expect(result.factors.find((factor) => factor.name === "liquidityTrend")?.probabilityCap).toBe(
    0.1,
  );
});

it("scores stable liquidity of $90,000 with inactive authorities at least fifty percent", () => {
  const result = scorePool(
    extractFeatures([
      snapshot("early", "/pools/p", { reserve_in_usd: 90000 }, "2026-12-09T09:00:00Z"),
      snapshot("late", "/pools/p", { ...pool, reserve_in_usd: 90000 }),
      snapshot("safe", "/tokens/t/info", { mint_authority: "no", freeze_authority: "no" }),
    ]),
  );
  expect(result.survivalProbability).toBeGreaterThanOrEqual(0.5);
});

it("rejects literal digits and unknown factors and replaces valid tokens", () => {
  const { factors } = scorePool(extractFeatures([detail]));
  expect(verifyMemo("Liquidity is 42.", factors)).toBeNull();
  expect(verifyMemo("Liquidity is {{factor:fiction}}.", factors)).toBeNull();
  expect(verifyMemo("Liquidity is {{factor:liquidityUsd}}.", factors)).toBe(
    "Liquidity is $3,059,417.2236.",
  );
});

it("retries an invalid memo once and falls back to a grounded LP risk line", async () => {
  const { factors } = scorePool(extractFeatures([detail]));
  const generate = vi.fn(async () => "Liquidity is 42.");
  const result = await writeMemo(factors, generate);
  expect(generate).toHaveBeenCalledTimes(2);
  expect(result.memoSource).toBe("template");
  expect(result.memo).toContain(
    "LP risk: locked liquidity is unknown and leading holder concentration is unknown.",
  );
});
