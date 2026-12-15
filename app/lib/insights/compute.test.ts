import { describe, expect, it } from "vitest";
import { buildHeadline } from "./headline";
import { computeSurvival } from "./compute";

const H = 3_600_000;
const now = 100 * H;
const pools = (dex: string, count: number, seenAt: number) =>
  Array.from({ length: count }, (_, i) => ({ address: `${dex}-${i}`, dex, firstSeenAt: seenAt }));

describe("computeSurvival", () => {
  it("rates a launchpad only with 10+ qualifying pools and a reading in the window", () => {
    const ps = pools("pad", 12, 0);
    const readings = ps.map((p, i) => ({ pool: p.address, t: 24 * H, usd: i < 3 ? 50 : 500 }));
    const out = computeSurvival(ps, readings, now);
    const h24 = out.launchpads[0]!.horizons[24];
    expect(h24).toMatchObject({ n: 12, alive: 9, rate: 0.75 });
    expect(out.launchpads[0]!.horizons[1]).toMatchObject({ n: 0, rate: null });
  });

  it("skips pools too young for the whole window", () => {
    const ps = pools("pad", 10, now - 30 * H);
    const readings = ps.map((p) => ({ pool: p.address, t: p.firstSeenAt + 24 * H, usd: 500 }));
    expect(computeSurvival(ps, readings, now).launchpads[0]!.horizons[24].n).toBe(0);
  });

  it("lists launchpads under 10 pools as too small", () => {
    const out = computeSurvival(pools("tiny", 4, 0), [], now);
    expect(out.launchpads).toHaveLength(0);
    expect(out.tooSmall).toEqual([{ dex: "tiny", tracked: 4 }]);
  });

  it("headlines the worst drain rate at the longest rated horizon", () => {
    const ps = pools("pump-fun", 10, 0);
    const readings = ps.map((p, i) => ({ pool: p.address, t: 24 * H, usd: i < 4 ? 0 : 500 }));
    expect(buildHeadline(computeSurvival(ps, readings, now))?.text).toBe(
      "40% of Pump.fun pools were drained within 24 hours (n=10).",
    );
  });
});
