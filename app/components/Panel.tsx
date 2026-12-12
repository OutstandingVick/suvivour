/** Dashboard card: a titled header strip over a body, as in the reference's panels. */
export function Panel({
  title,
  actions,
  children,
  className = "",
  bodyClassName = "",
}: {
  title: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={`flex min-w-0 flex-col overflow-hidden rounded-3xl bg-surface ${className}`}
    >
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-surface-2/50 px-5 py-3">
        <h2 className="text-sm font-semibold text-text">{title}</h2>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className={`min-w-0 flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

/** Radio-style pill used for panel filters (the reference's ◉ Top Volume control). */
export function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs transition ${
        active ? "text-text" : "text-muted hover:text-text"
      }`}
    >
      <span
        aria-hidden
        className={`grid h-3.5 w-3.5 place-items-center rounded-full border ${
          active ? "border-survives" : "border-muted"
        }`}
      >
        {active && <span className="h-1.5 w-1.5 rounded-full bg-survives" />}
      </span>
      {children}
    </button>
  );
}
