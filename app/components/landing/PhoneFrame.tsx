/** Device frame for app mockups, drawn after a current iPhone: metal edge, black bezel, rounded screen. */
export function PhoneFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative w-[290px] shrink-0 ${className}`}>
      <div className="rounded-[52px] bg-[linear-gradient(145deg,color-mix(in_srgb,var(--brown)_30%,#555),color-mix(in_srgb,var(--brown)_15%,#111)_40%,color-mix(in_srgb,var(--brown)_20%,#2a2a2a)_70%,color-mix(in_srgb,var(--brown)_25%,#666))] p-[3px] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.85)]">
        <div className="rounded-[49px] bg-black p-[9px]">
          <div className="relative h-[600px] overflow-hidden rounded-[40px] bg-[color-mix(in_srgb,var(--lavender)_55%,white)] text-[var(--page-text)]">
            {/* Dynamic Island with its camera lens. */}
            <div
              aria-hidden
              className="absolute top-[11px] left-1/2 z-20 flex h-[30px] w-[100px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-3"
            >
              <span className="size-[9px] rounded-full bg-[radial-gradient(circle_at_35%_35%,color-mix(in_srgb,var(--lavender)_40%,#223),#05050a)]" />
            </div>
            <div className="num flex items-center justify-between px-7 pt-4 text-[13px] font-semibold">
              <span>17:06</span>
              <span>devnet</span>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
