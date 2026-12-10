const REQUESTS_PER_MINUTE = 400;
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 3;

export type JsonObject = Record<string, unknown>;
export interface CoinGeckoResult<T = unknown> {
  data: T;
  raw: JsonObject;
  rawText: string;
  endpoint: string;
  fetchedAt: string;
  status: number;
}
export interface CoinGeckoClientOptions {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
  now?: () => number;
  sleep?: (milliseconds: number) => Promise<void>;
  maxRequestsPerMinute?: number;
}

export class CoinGeckoHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
    public readonly responseBody: string,
  ) {
    super(`CoinGecko request failed (${status}) for ${endpoint}`);
    this.name = "CoinGeckoHttpError";
  }
}

export class SlidingWindowRateLimiter {
  private readonly timestamps: number[] = [];
  constructor(
    private readonly limit = REQUESTS_PER_MINUTE,
    private readonly windowMs = WINDOW_MS,
    private readonly now: () => number = Date.now,
    private readonly sleep: (milliseconds: number) => Promise<void> = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms)),
  ) {}
  async acquire(): Promise<void> {
    while (true) {
      const now = this.now();
      while (this.timestamps[0] !== undefined && now - this.timestamps[0] >= this.windowMs)
        this.timestamps.shift();
      if (this.timestamps.length < this.limit) {
        this.timestamps.push(now);
        return;
      }
      await this.sleep(Math.max(1, this.windowMs - (now - this.timestamps[0]!)));
    }
  }
}

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`${name} is required`);
  return value;
}
function objectJson(value: unknown): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error("CoinGecko returned non-object JSON");
  return value as JsonObject;
}
function retryDelay(attempt: number, retryAfter: string | null): number {
  const seconds = retryAfter === null ? Number.NaN : Number(retryAfter);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1_000);
  const date = retryAfter === null ? Number.NaN : Date.parse(retryAfter);
  if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  return 500 * 2 ** (attempt - 1);
}

export class CoinGeckoClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly sleep: (milliseconds: number) => Promise<void>;
  private readonly limiter: SlidingWindowRateLimiter;
  constructor(options: CoinGeckoClientOptions = {}) {
    this.apiKey = required(options.apiKey ?? process.env.COINGECKO_API_KEY, "COINGECKO_API_KEY");
    this.baseUrl = required(
      options.baseUrl ?? process.env.COINGECKO_BASE_URL,
      "COINGECKO_BASE_URL",
    ).replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.limiter = new SlidingWindowRateLimiter(
      options.maxRequestsPerMinute ?? REQUESTS_PER_MINUTE,
      WINDOW_MS,
      options.now,
      this.sleep,
    );
  }
  private async request<T>(path: string, query?: URLSearchParams): Promise<CoinGeckoResult<T>> {
    const endpoint = query?.size ? `${path}?${query.toString()}` : path;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      await this.limiter.acquire();
      const response = await this.fetchImpl(`${this.baseUrl}${endpoint}`, {
        headers: { accept: "application/json", "x-cg-pro-api-key": this.apiKey },
      });
      const body = await response.text();
      if (response.ok) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(body) as unknown;
        } catch {
          throw new Error(`CoinGecko returned invalid JSON for ${endpoint}`);
        }
        const raw = objectJson(parsed);
        return {
          data: raw.data as T,
          raw,
          rawText: body,
          endpoint,
          fetchedAt: new Date().toISOString(),
          status: response.status,
        };
      }
      if ((response.status !== 429 && response.status < 500) || attempt === MAX_ATTEMPTS)
        throw new CoinGeckoHttpError(response.status, endpoint, body);
      await this.sleep(retryDelay(attempt, response.headers.get("retry-after")));
    }
    throw new Error("Unreachable CoinGecko retry state");
  }
  getNewPools(page: number): Promise<CoinGeckoResult> {
    if (!Number.isInteger(page) || page < 1) throw new Error("page must be a positive integer");
    return this.request(
      "/onchain/networks/solana/new_pools",
      new URLSearchParams({ page: String(page) }),
    );
  }
  getPool(address: string): Promise<CoinGeckoResult> {
    return this.request(`/onchain/networks/solana/pools/${encodeURIComponent(address)}`);
  }
  getPoolTrades(address: string): Promise<CoinGeckoResult> {
    return this.request(`/onchain/networks/solana/pools/${encodeURIComponent(address)}/trades`);
  }
  getPoolDailyOhlcv(address: string): Promise<CoinGeckoResult> {
    return this.request(
      `/onchain/networks/solana/pools/${encodeURIComponent(address)}/ohlcv/day`,
      new URLSearchParams({ limit: "60", include_empty_intervals: "true" }),
    );
  }
  getTokenInfo(address: string): Promise<CoinGeckoResult> {
    return this.request(`/onchain/networks/solana/tokens/${encodeURIComponent(address)}/info`);
  }
  getTopHolders(address: string): Promise<CoinGeckoResult> {
    return this.request(
      `/onchain/networks/solana/tokens/${encodeURIComponent(address)}/top_holders`,
    );
  }
  getLiquidityEvents(address: string): Promise<CoinGeckoResult> {
    return this.request(
      `/onchain/networks/solana/pools/${encodeURIComponent(address)}/liquidity_events`,
    );
  }
}

let defaultClient: CoinGeckoClient | undefined;
function client(): CoinGeckoClient {
  defaultClient ??= new CoinGeckoClient();
  return defaultClient;
}
export const getNewPools = (page: number) => client().getNewPools(page);
export const getPool = (address: string) => client().getPool(address);
export const getPoolTrades = (address: string) => client().getPoolTrades(address);
export const getTokenInfo = (address: string) => client().getTokenInfo(address);
export const getTopHolders = (address: string) => client().getTopHolders(address);
export const getLiquidityEvents = (address: string) => client().getLiquidityEvents(address);
