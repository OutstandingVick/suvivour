import { Down, Side, Up } from "@/components/icons";
import { pct } from "@/lib/format";

/** Survival odds, always paired with an arrow and label, never colour alone. */
export function Odds({
  p,
  size = "md",
  label = true,
}: {
  p: number | null;
  size?: "sm" | "md" | "lg";
  label?: boolean;
}) {
  if (p === null) return <span className="text-muted">—</span>;
  const survives = p >= 0.5;
  const text = { sm: "text-sm", md: "text-xl", lg: "text-4xl" }[size];
  return (
    <span
      className={`num inline-flex items-baseline gap-1.5 ${survives ? "text-survives-text" : "text-dies-text"}`}
    >
      <span aria-hidden className="text-[0.7em]">
        <Side up={survives} />
      </span>
      <span className={`${text} font-semibold`}>{pct(p)}</span>
      {label && <span className="text-xs tracking-wide text-muted">survive</span>}
    </span>
  );
}

export function SideTag({ side }: { side: "survives" | "dies" }) {
  return side === "survives" ? (
    <span className="font-semibold text-survives-text">
      <Up /> SURVIVES
    </span>
  ) : (
    <span className="font-semibold text-dies-text">
      <Down /> DIES
    </span>
  );
}
