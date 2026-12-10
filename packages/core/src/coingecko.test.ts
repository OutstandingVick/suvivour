import { describe, expect, it, vi } from "vitest";
import { CoinGeckoClient, SlidingWindowRateLimiter } from "./coingecko";

describe("SlidingWindowRateLimiter", () => {
  it("waits when the configured request window is full", async () => {
    let now = 0;
    const sleeps: number[] = [];
    const limiter = new SlidingWindowRateLimiter(
      2,
      1_000,
      () => now,
      async (ms) => {
        sleeps.push(ms);
        now += ms;
      },
    );
    await limiter.acquire();
    await limiter.acquire();
    await limiter.acquire();
    expect(sleeps).toEqual([1_000]);
  });
});

describe("CoinGeckoClient retries", () => {
  it("keeps the exact response text alongside the parsed JSON", async () => {
    const rawText = '{ "data" : { "z": 1, "a": 2 } }\n';
    const client = new CoinGeckoClient({
      apiKey: "test-only",
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      fetch: vi.fn(async () => new Response(rawText)),
    });
    const result = await client.getPool("pool");
    expect(result.rawText).toBe(rawText);
    expect(result.raw).toEqual({ data: { z: 1, a: 2 } });
  });
  it("backs off for 429 and 5xx responses, at most three attempts", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("busy", { status: 429 }))
      .mockResolvedValueOnce(new Response("down", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    const sleep = vi.fn(async () => undefined);
    const client = new CoinGeckoClient({
      apiKey: "test-only",
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      fetch: fetchMock,
      sleep,
    });
    await expect(client.getNewPools(1)).resolves.toMatchObject({ status: 200, data: [] });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://pro-api.coingecko.com/api/v3/onchain/networks/solana/new_pools?page=1",
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      headers: { "x-cg-pro-api-key": "test-only" },
    });
    expect(sleep).toHaveBeenNthCalledWith(1, 500);
    expect(sleep).toHaveBeenNthCalledWith(2, 1_000);
  });

  it("stops after three retryable failures", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response("down", { status: 500 }));
    const client = new CoinGeckoClient({
      apiKey: "test-only",
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      fetch: fetchMock,
      sleep: async () => undefined,
    });
    await expect(client.getPool("pool-address")).rejects.toMatchObject({ status: 500 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not retry ordinary client errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("missing", { status: 404 }));
    const client = new CoinGeckoClient({
      apiKey: "test-only",
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      fetch: fetchMock,
    });
    await expect(client.getTokenInfo("missing")).rejects.toMatchObject({ status: 404 });
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
