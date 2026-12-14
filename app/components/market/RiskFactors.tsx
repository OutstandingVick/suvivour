import { g } from "@/components/icons";
import { factorLabels, renderFactorValue, type Factor } from "@suvivour/core";

export function RiskFactors({ factors }: { factors: Factor[] }) {
  const sorted = [...factors].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  return (
    <section aria-labelledby="factors-title" className="rounded-3xl bg-surface p-5 sm:p-6">
      <h2 id="factors-title" className="text-sm font-semibold text-text">
        Risk factors
      </h2>
      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No factors recorded.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border/60">
          {sorted.map((f) => {
            const points = f.impact * 100;
            const tone =
              points > 0 ? "text-survives-text" : points < 0 ? "text-dies-text" : "text-muted";
            return (
              <li key={f.name} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="capitalize text-text">{factorLabels[f.name] ?? f.name}</span>
                <span className="num flex items-center gap-4">
                  <span className="text-muted">{renderFactorValue(f)}</span>
                  <span className={`w-20 text-right ${tone}`}>
                    <span aria-hidden>{g(points > 0 ? "▲ " : points < 0 ? "▼ " : "· ")}</span>
                    {points > 0 ? "+" : ""}
                    {points.toFixed(1)} pts
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">
        Impact on survival probability, in percentage points.
      </p>
    </section>
  );
}
