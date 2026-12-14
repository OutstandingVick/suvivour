import { IconCheck } from "@tabler/icons-react";
import { Down, Side, Up } from "@/components/icons";
import { pct, usd } from "@/lib/format";

export interface MockMarket {
  name: string;
  liquidity: number | null;
  odds: number;
  horizon: string;
}

/** Phone-screen version of a market: one calm number, odds pill, two side buttons. */
export function MarketMock({ market }: { market: MockMarket }) {
  const up = market.odds >= 0.5;
  return (
    <div className="px-5 pt-10 pb-7 text-center">
      <p className="text-[11px] text-muted">Liquidity · {market.name}</p>
      <p className="num mt-1 text-[34px] font-semibold tracking-tight">{usd(market.liquidity)}</p>
      <p className="num mx-auto mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold">
        <span className={up ? "text-[var(--survives-text)]" : "text-[var(--dies-text)]"}>
          <Side up={up} /> {pct(market.odds)} survive
        </span>
        <span className="ml-1 text-muted">· {market.horizon}</span>
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 text-[13px] font-semibold">
        <span className="rounded-full bg-[var(--lime)] py-2.5 text-[var(--ink)]">
          <Up /> Survives
        </span>
        <span className="rounded-full bg-white/10 py-2.5">
          <Down /> Dies
        </span>
      </div>
      <div className="mt-5 space-y-2 text-left">
        {["Liquidity holds above threshold", "Resolved on-chain at expiry"].map((t) => (
          <div
            key={t}
            className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-2.5 text-[11px]"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-[9px] text-[var(--lime)]">
              <IconCheck aria-hidden className="size-3" stroke={3} />
            </span>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
}
