import { describe, expect, it } from "vitest";
import { nextDelay } from "./worker-loop";

const min = 60_000;

describe("nextDelay", () => {
  it("waits only for the rest of the interval", () => {
    expect(nextDelay(0, 5 * min, 15 * min)).toBe(10 * min);
  });
  it("starts the next run at once when a run overruns", () => {
    expect(nextDelay(0, 20 * min, 15 * min)).toBe(0);
  });
});
