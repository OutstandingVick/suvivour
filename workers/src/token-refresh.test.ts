import { expect, it } from "vitest";
import { tokenRefreshDue } from "./token-refresh";

const hour = 3_600_000;
const firstSeen = Date.UTC(2026, 11, 10);

it("refreshes at each milestone unless holders were already observed after it", () => {
  const due = (age: number, attempted?: number, found?: number) =>
    tokenRefreshDue(
      firstSeen,
      firstSeen + age * hour,
      attempted === undefined ? undefined : firstSeen + attempted * hour,
      found === undefined ? undefined : firstSeen + found * hour,
    );
  expect(due(0)).toBe(true);
  expect(due(0.5, 0)).toBe(false);
  expect(due(1, 0, 0)).toBe(true);
  expect(due(1.5, 1.1)).toBe(false);
  expect(due(2.2, 1.1)).toBe(true);
  expect(due(6, 5.8, 5.8)).toBe(true);
  expect(due(23, 6.1, 6.1)).toBe(false);
  expect(due(24, 6.1, 6.1)).toBe(true);
  expect(due(48, 24.1, 24.1)).toBe(false);
});
