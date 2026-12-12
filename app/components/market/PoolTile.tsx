/** Square pool avatar: the base token's initials on a lime tile (the reference's coin icon). */
export function PoolTile({ name, size = "lg" }: { name: string; size?: "sm" | "lg" }) {
  const base = name.split("/")[0]?.trim() || name;
  const initials =
    base
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, 2)
      .toUpperCase() || "?";
  const box = size === "lg" ? "h-14 w-14 rounded-2xl text-lg" : "h-9 w-9 rounded-xl text-xs";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center bg-survives font-bold text-on-lime ${box}`}
    >
      {initials}
    </span>
  );
}
