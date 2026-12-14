export interface LiveMarketRow {
  name: string;
  horizon: string;
  survives: number;
  dies: number;
}

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });

/** Second phone: the biggest open pots on devnet right now, read from chain. */
export function PortfolioMock({ markets }: { markets: LiveMarketRow[] }) {
  const total = markets.reduce((n, m) => n + m.survives + m.dies, 0);
  return (
    <div className="px-5 pt-5 pb-7 text-center">
      <div className="flex items-center justify-between">
        <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-[13px] font-semibold">
          LP
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-[11px] font-semibold text-muted">
          <span className="size-1.5 rounded-full bg-[var(--lime)]" />
          devnet
        </span>
      </div>
      <p className="mt-7 text-[13px] text-muted">In open pots · live</p>
      <p className="num mt-1 text-[40px] leading-tight font-semibold tracking-tight">
        {fmt(total)}
      </p>
      <p className="num mx-auto mt-2 w-fit rounded-full bg-surface px-3 py-1 text-[11px] text-muted">
        sUSDC · {markets.length} {markets.length === 1 ? "market" : "markets"}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 text-[14px]">
        <span className="rounded-full bg-[color-mix(in_srgb,var(--lavender)_70%,white)] py-3 font-semibold text-[var(--ink)]">
          Back a side
        </span>
        <span className="rounded-full bg-surface-2 py-3">Receipts</span>
      </div>
      <div className="mt-5 space-y-2 text-left">
        {markets.length === 0 && (
          <p className="rounded-2xl bg-surface px-3 py-3 text-[11px] text-muted">
            No open pots right now.
          </p>
        )}
        {markets.map((m) => {
          const up = m.survives >= m.dies;
          return (
            <div
              key={m.name + m.horizon}
              className="flex items-center gap-3 rounded-2xl bg-surface px-3 py-2.5 text-[11px]"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[9px] font-semibold text-[var(--lavender)]">
                {m.name.slice(0, 2)}
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">
                {m.name} · {m.horizon}
              </span>
              <span
                className={`num font-semibold ${up ? "text-[var(--survives-text)]" : "text-[var(--dies-text)]"}`}
              >
                {up ? "▲" : "▼"} {fmt(m.survives + m.dies)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
