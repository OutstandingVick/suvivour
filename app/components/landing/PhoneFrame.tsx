import { IconAntennaBars5, IconBattery4Filled, IconWifi } from "@tabler/icons-react";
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
      {/* Action button, volume up/down and side button, just proud of the metal edge. */}
      {[
        "-left-[2px] top-[108px] h-7",
        "-left-[2px] top-[158px] h-12",
        "-left-[2px] top-[218px] h-12",
        "-right-[2px] top-[178px] h-20",
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`absolute w-[4px] rounded-sm bg-[color-mix(in_srgb,var(--brown)_25%,#3a3a3a)] ${pos}`}
        />
      ))}
      <div className="rounded-[52px] bg-[linear-gradient(145deg,color-mix(in_srgb,var(--brown)_30%,#555),color-mix(in_srgb,var(--brown)_15%,#111)_40%,color-mix(in_srgb,var(--brown)_20%,#2a2a2a)_70%,color-mix(in_srgb,var(--brown)_25%,#666))] p-[3px] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.85)]">
        <div className="rounded-[49px] bg-black p-[9px]">
          <div className="relative h-[600px] overflow-hidden rounded-[40px] theme-dark bg-[color-mix(in_srgb,var(--ink)_88%,var(--lavender))] text-text">
            {/* Dynamic Island with its camera lens. */}
            <div
              aria-hidden
              className="absolute top-[11px] left-1/2 z-20 flex h-[30px] w-[100px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-3"
            >
              <span className="size-[9px] rounded-full bg-[radial-gradient(circle_at_35%_35%,color-mix(in_srgb,var(--lavender)_40%,#223),#05050a)]" />
            </div>
            <div className="num flex items-center justify-between px-7 pt-4 text-[13px] font-semibold">
              <span>17:06</span>
              <span aria-hidden className="flex items-center gap-1">
                <IconAntennaBars5 className="size-4" stroke={2.2} />
                <IconWifi className="size-4" stroke={2.2} />
                <IconBattery4Filled className="size-5" />
              </span>
            </div>
            {children}
            {/* The screen fades into the page, as if the phone runs on below the fold. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--ink)] to-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
