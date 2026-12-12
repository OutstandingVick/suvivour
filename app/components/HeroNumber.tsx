/** Big calm figure with a small grey label, like the reference's "Spendable" balance. */
export function HeroNumber({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="text-center">
      <p className="text-sm text-muted">{label}</p>
      <p className="num mt-1 text-5xl font-semibold tracking-tight text-text sm:text-6xl">
        {value}
      </p>
      {sub && (
        <p className="num mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-1.5 text-sm text-text shadow-sm">
          {sub}
        </p>
      )}
    </div>
  );
}
