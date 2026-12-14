import { Down, g, Up } from "@/components/icons";
import { pct, susdc } from "@/lib/format";

function Bar({ p }: { p: number | null }) {
  const width = p === null ? 50 : p * 100;
  return (
    <div className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-dies" aria-hidden>
      <div className="bg-survives" style={{ width: `${width}%` }} />
    </div>
  );
}

function Column({
  title,
  hint,
  p,
  accent,
}: {
  title: string;
  hint: string;
  p: number | null;
  accent: string;
}) {
  return (
    <div className="flex-1 rounded-3xl bg-surface p-5">
      <div className={`text-xs font-semibold ${accent}`}>{title}</div>
      <div className="num mt-2 flex items-baseline gap-3">
        <span className="text-3xl font-semibold text-survives-text">
          <span aria-hidden className="text-base">
            <Up />{" "}
          </span>
          {pct(p)}
        </span>
        <span className="text-dies-text">
          <span aria-hidden>
            <Down />{" "}
          </span>
          {p === null ? "—" : pct(1 - p)}
        </span>
      </div>
      <Bar p={p} />
      <p className="mt-2 text-xs text-muted">{g(hint)}</p>
    </div>
  );
}

export function OddsBlock({
  agentOdds,
  crowdOdds,
  totals,
}: {
  agentOdds: number;
  crowdOdds: number | null;
  totals: { survives: bigint; dies: bigint } | null;
}) {
  return (
    <section aria-label="Odds" className="flex flex-col gap-3 sm:flex-row">
      <Column
        title="Agent opening odds"
        p={agentOdds}
        accent="text-info"
        hint="Rules-based score when the market opened. The agent seeded both sides in this ratio."
      />
      <Column
        title="Crowd odds now"
        p={crowdOdds}
        accent="text-text"
        hint={
          totals
            ? `From vault totals: ${susdc(totals.survives)} ▲ · ${susdc(totals.dies)} ▼`
            : "Vault totals unavailable right now."
        }
      />
    </section>
  );
}
