import { IconCheck, IconExclamationMark } from "@tabler/icons-react";
/** Status pill from the scorer's last write: live within 40 minutes (two scoring runs, allowing for a slow run), else delayed. */
export function ServiceStatus({ lastScoreAt }: { lastScoreAt: string | null }) {
  const age = lastScoreAt ? Date.now() - Date.parse(lastScoreAt) : Infinity;
  const live = age < 40 * 60_000;
  const mins = Number.isFinite(age) ? Math.max(1, Math.round(age / 60_000)) : null;
  return (
    <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold text-text">
      <span
        aria-hidden
        className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${
          live
            ? "bg-[var(--lime)] text-[var(--ink)] ring-4 ring-[color-mix(in_srgb,var(--lime)_25%,transparent)]"
            : "bg-[var(--brown)] text-white ring-4 ring-[color-mix(in_srgb,var(--brown)_20%,transparent)]"
        }`}
      >
        {live ? (
          <IconCheck aria-hidden className="size-3" stroke={3} />
        ) : (
          <IconExclamationMark aria-hidden className="size-3" stroke={3} />
        )}
      </span>
      {live ? "Scoring is live" : "Scoring is delayed"}
      {mins !== null && <span className="font-normal text-muted">· last run {mins} min ago</span>}
    </p>
  );
}
