/** Device frame for app mockups: dark bezel, camera dot, rounded screen. */
export function PhoneFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative w-[280px] shrink-0 rounded-[44px] bg-[color-mix(in_srgb,var(--brown)_20%,black)] p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/10 ${className}`}
    >
      <div className="absolute left-1/2 top-4 z-10 h-5 w-5 -translate-x-1/2 rounded-full bg-black" />
      <div className="h-[540px] overflow-hidden rounded-[36px] bg-[color-mix(in_srgb,var(--lavender)_55%,white)] text-[var(--page-text)]">
        <div className="num flex items-center justify-between px-6 pt-4 text-[11px] font-semibold">
          <span>17:06</span>
          <span>devnet</span>
        </div>
        {children}
      </div>
    </div>
  );
}
