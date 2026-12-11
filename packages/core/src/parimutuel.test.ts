import { describe, expect, it } from "vitest";
import { crowdOdds, estimatePayout, hedgeAmount, settledPayout, toUnits } from "./parimutuel";

const u = (n: number) => BigInt(n) * 1_000_000n;

describe("parimutuel maths", () => {
  it("derives crowd odds from vault totals", () => {
    expect(crowdOdds({ survives: u(15), dies: u(5) })).toBe(0.75);
    expect(crowdOdds({ survives: 0n, dies: 0n })).toBeNull();
  });

  it("matches the program's floored payout and fee", () => {
    expect(settledPayout(u(10), u(20), u(10), 100)).toEqual({
      net: u(10) + 4_950_000n,
      fee: 50_000n,
      profit: 4_950_000n,
    });
    expect(settledPayout(u(1), 0n, u(5), 0).net).toBe(u(1));
  });

  it("includes the new stake in the winning pool", () => {
    expect(estimatePayout({ survives: u(15), dies: u(5) }, "dies", u(5), 0).net).toBe(
      u(5) + u(15) / 2n,
    );
  });

  it("sizes a DIES hedge whose profit covers the loss", () => {
    const pools = { survives: u(15), dies: u(5) };
    const amount = hedgeAmount(pools, u(5), 0)!;
    expect(estimatePayout(pools, "dies", amount, 0).profit).toBeGreaterThanOrEqual(u(5));
    expect(hedgeAmount(pools, u(20), 0)).toBeNull();
  });

  it("parses decimal sUSDC input", () => {
    expect(toUnits("1.5")).toBe(1_500_000n);
    expect(toUnits("abc")).toBeNull();
    expect(toUnits("1.1234567")).toBeNull();
  });
});
