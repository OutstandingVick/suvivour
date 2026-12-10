import { formatError, getSupabaseClient } from "@suvivour/core";

export const dailyBudget = 25_000;
export class BudgetExhausted extends Error {
  constructor() {
    super("CoinGecko daily or per-run request budget exhausted");
  }
}
export class BudgetUnavailable extends Error {}
export interface DailyCounter {
  utc_day: string;
  calls: number;
  allowed: boolean;
}
export async function readDailyCounter(reserve: boolean): Promise<DailyCounter> {
  const { data, error } = await getSupabaseClient()
    .rpc("ingestor_api_budget_status", { reserve_call: reserve })
    .single<DailyCounter>();
  if (error) {
    throw new BudgetUnavailable(
      `CoinGecko budget counter (requires migration 0004): ${formatError(error)}`,
    );
  }
  return data;
}
