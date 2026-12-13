export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-surface p-8 text-center">
      <p className="font-display text-xl text-text">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-dies bg-surface p-6 text-sm text-dies-text"
    >
      <p className="font-semibold">Couldn’t load this data.</p>
      <p className="mt-1 text-text/80">{message}</p>
      <p className="mt-2 text-muted">It will retry on the next refresh.</p>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[color-mix(in_srgb,var(--brown)_22%,var(--lavender))] ${className}`}
    />
  );
}
