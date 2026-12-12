// The Suvivour mark: two folded ribbons forming an S. Traced from the brand logo.
export const MARK_PATH =
  "M6 80 L148 8 Q158 3 158 13 L158 56 Q158 62 152 65 L24 128 Q40 126 52 134 L96 166 Q76 168 62 162 L11 142 Q5 140 5 133 L5 86 Q5 82 6 80 Z";

export function LogoMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 200 270"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={MARK_PATH} fill="currentColor" />
      <path d={MARK_PATH} fill="currentColor" transform="rotate(180 101.5 135)" />
    </svg>
  );
}

/** Lime mark on a dark tile (lime alone vanishes on lavender), wordmark in the text colour. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--on-lime)]">
        <LogoMark className="h-6 w-auto text-[var(--lime)]" />
      </span>
      <span className="text-[1.45rem] font-bold tracking-tight text-text">Suvivour</span>
    </span>
  );
}
