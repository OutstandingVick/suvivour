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
              <span aria-hidden className="flex items-center gap-1.5">
                <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
                  <rect x="0" y="7" width="3" height="4" rx="0.8" />
                  <rect x="4.5" y="5" width="3" height="6" rx="0.8" />
                  <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" />
                  <rect x="13.5" y="0" width="3" height="11" rx="0.8" />
                </svg>
                <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
                  <path d="M7.5 2.2c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.4l1.1 1.1a8 8 0 0 1 5.7-2.3Z" />
                  <path d="M7.5 5.4c1.3 0 2.5.5 3.4 1.3l1.1-1.1a6.4 6.4 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Z" />
                  <path d="M7.5 8.4c.5 0 .9.2 1.2.5L7.5 10.2 6.3 8.9c.3-.3.7-.5 1.2-.5Z" />
                </svg>
                <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="21"
                    height="11"
                    rx="3.5"
                    stroke="currentColor"
                    opacity="0.4"
                  />
                  <rect x="2" y="2" width="18" height="8" rx="2.2" fill="currentColor" />
                  <path
                    d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z"
                    fill="currentColor"
                    opacity="0.4"
                  />
                </svg>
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
