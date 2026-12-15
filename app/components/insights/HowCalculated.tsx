import { ALIVE_USD, MIN_SAMPLE, WINDOW_SHARE } from "@/lib/insights/horizons";

/** Short method note under the charts. */
export function HowCalculated() {
  const slack = Math.round(WINDOW_SHARE * 100);
  return (
    <details className="rounded-3xl bg-surface p-5 text-sm text-muted sm:p-6">
      <summary className="cursor-pointer font-medium text-text">How this is calculated</summary>
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        <li>Pools are grouped by the DEX or launchpad CoinGecko reports for them.</li>
        <li>
          At 1h, 6h and 24h after we first saw a pool, we take the liquidity reading closest to
          that time, within ±{slack}% of the horizon. A pool is alive if liquidity is above $
          {ALIVE_USD}.
        </li>
        <li>A pool only counts once it is old enough for the whole window to have passed.</li>
        <li>
          Launchpads with fewer than {MIN_SAMPLE} tracked pools, or fewer than {MIN_SAMPLE} readings
          at a horizon, show “not enough data”.
        </li>
        <li>
          We snapshot higher-liquidity pools more often, so pools that drain fast may be
          under-sampled at later horizons.
        </li>
      </ul>
    </details>
  );
}
