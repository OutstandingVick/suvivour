import { horizonLabel, susdc, usd } from "@/lib/format";
import { Countdown } from "./Countdown";
import { PoolTile } from "../PoolTile";

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 border-border sm:border-l sm:pl-6">
      <div className="text-xs text-muted">{label}</div>
      <div className="num mt-1 text-lg text-text sm:text-xl">{children}</div>
    </div>
  );
}

/** Headline row: pool tile, current liquidity, then the numbers a bettor scans first. */
export function MarketStatsBar({
  name,
  liquidity,
  change24h,
  threshold,
  horizon,
  expiryTs,
  open,
  pot,
}: {
  name: string;
  liquidity: number | null;
  change24h: number | null;
  threshold: number;
  horizon: string;
  expiryTs: number;
  open: boolean;
  pot: bigint | null;
}) {
  const headroom = liquidity === null ? null : (liquidity - threshold) / threshold;
  return (
    <section
      aria-label="Market summary"
      className="flex flex-col gap-5 rounded-3xl bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 sm:p-6"
    >
      <div className="flex items-center gap-4">
        <PoolTile name={name} />
        <div>
          <div className="num text-4xl font-semibold tracking-tight text-text sm:text-5xl">
            {usd(liquidity)}
          </div>
          <div className="mt-0.5 text-xs text-muted">Liquidity now · {name}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:gap-6">
        <Stat label="Change 24h">
          {change24h === null ? (
            "—"
          ) : (
            <span className={change24h >= 0 ? "text-survives-text" : "text-dies-text"}>
              {change24h >= 0 ? "+" : ""}
              {(change24h * 100).toFixed(2)}%
            </span>
          )}
        </Stat>
        <Stat label="Threshold / headroom">
          {usd(threshold)}{" "}
          {headroom !== null && (
            <span className={`text-sm ${headroom >= 0 ? "text-survives-text" : "text-dies-text"}`}>
              {headroom >= 0 ? "+" : ""}
              {(headroom * 100).toFixed(0)}%
            </span>
          )}
        </Stat>
        <Stat label={`Horizon · ${horizonLabel(horizon)}`}>
          {open ? (
            <Countdown expiryTs={expiryTs} compact />
          ) : (
            <span className="text-info">Closed</span>
          )}
        </Stat>
        <Stat label="Pot">{pot === null ? "—" : susdc(pot)}</Stat>
      </div>
    </section>
  );
}
