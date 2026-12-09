import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { extractPoolSnapshot, sha256 } from "./extract";
import type { JsonObject } from "./coingecko";

describe("sha256", () => {
  it("hashes the exact JSON string", () => {
    expect(sha256('{"data":[]}')).toBe(
      "8fe32e407a1038ee38753b70e5374b3a46d6ae9d5f16cd5b73c53abaca8f5ed0",
    );
  });

  it("preserves object insertion order when serializing raw JSON", () => {
    expect(sha256({ b: 1, a: 2 })).not.toBe(sha256({ a: 2, b: 1 }));
  });
});

const probeFixture = resolve(import.meta.dirname, "../../../workers/probe-output/pool.json");
describe.runIf(existsSync(probeFixture))(
  "pool extraction from the saved live probe response",
  () => {
    it("extracts the liquidity field without changing the raw payload", () => {
      const rawText = readFileSync(probeFixture, "utf8");
      const raw = JSON.parse(rawText) as JsonObject;
      const snapshot = extractPoolSnapshot("fixture", "/fixture", new Date(0).toISOString(), raw);
      const data = raw.data as JsonObject;
      const attributes = data.attributes as JsonObject;
      expect(snapshot.liquidity_usd).toBe(Number(attributes.reserve_in_usd));
      expect(snapshot.raw).toEqual(raw);
      expect(snapshot.raw_sha256).toBe(sha256(JSON.stringify(raw)));
    });
  },
);
