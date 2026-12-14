import { Side } from "@/components/icons";
import { pct, usd } from "@/lib/format";

/** Floating glass row, the landing's take on the reference's transaction pill. */
export function OddsPill({
  name,
  dex,
  liquidity,
  odds,
}: {
  name: string;
  dex: string;
  liquidity: number | null;
  odds: number;
}) {
  const up = odds >= 0.5;
  const initials = name
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex w-full max-w-md items-center gap-4 rounded-full bg-[color-mix(in_srgb,var(--ink)_82%,transparent)] py-3 pr-6 pl-3 text-[color-mix(in_srgb,var(--lavender)_25%,white)] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 backdrop-blur-xl">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--lavender)_25%,white)] text-sm font-bold text-[var(--ink)]">
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block truncate text-sm opacity-60">{dex} · scored just now</span>
      </span>
      <span className="num text-right">
        <span className="block">{usd(liquidity, { compact: true })}</span>
        <span
          className={`block text-sm font-semibold ${up ? "text-[var(--lime)]" : "text-[color-mix(in_srgb,var(--brown)_55%,white)]"}`}
        >
          <Side up={up} /> {pct(odds)}
        </span>
      </span>
    </div>
  );
}
