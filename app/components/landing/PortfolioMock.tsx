/** Second phone: the portfolio screen with one calm figure and a few positions. Illustrative. */
const rows = [
  { name: "STONK / STONKE", side: "▲", amt: "+4.20", up: true },
  { name: "QBTC / SOL", side: "▲", amt: "+1.85", up: true },
  { name: "HDG / SOL", side: "▼", amt: "+2.10", up: false },
];

export function PortfolioMock() {
  return (
    <div className="px-5 pt-8 pb-7 text-center">
      <p className="text-[11px] text-[var(--page-muted)]">Ready to claim · example</p>
      <p className="num mt-1 text-[34px] font-semibold tracking-tight">8.15 sUSDC</p>
      <div className="mt-5 grid grid-cols-2 gap-2 text-[13px] font-semibold">
        <span className="rounded-full bg-[var(--ink)] py-2.5 text-[var(--lime)]">Claim all</span>
        <span className="rounded-full bg-white/70 py-2.5">Receipts</span>
      </div>
      <div className="mt-5 space-y-2 text-left">
        {rows.map((r) => (
          <div
            key={r.name}
            className="flex items-center gap-3 rounded-2xl bg-white/50 px-3 py-2.5 text-[11px]"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[9px] font-semibold text-[var(--lavender)]">
              {r.name.slice(0, 2)}
            </span>
            <span className="min-w-0 flex-1 truncate font-semibold">{r.name}</span>
            <span
              className={`num font-semibold ${r.up ? "text-[var(--page-survives-text)]" : "text-[var(--page-dies-text)]"}`}
            >
              {r.side} {r.amt}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
