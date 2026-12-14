import { Up } from "@/components/icons";
/** Back-phone screen when no market is featured: a test sUSDC card and the claim prompt. */
export function PassMock() {
  return (
    <div className="px-5 pt-12 pb-7">
      <div className="relative aspect-[1.6] overflow-hidden rounded-2xl bg-[linear-gradient(135deg,color-mix(in_srgb,var(--lavender)_75%,white),color-mix(in_srgb,var(--lavender)_45%,#777)_55%,color-mix(in_srgb,var(--lavender)_70%,white))] p-4 text-[var(--ink)] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]">
        <div
          aria-hidden
          className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_22px,rgba(0,0,0,0.06)_22px_23px)]"
        />
        <p className="relative text-[15px] font-semibold">Suvivour</p>
        <span
          aria-hidden
          className="relative mt-4 block h-7 w-9 rounded-md bg-[linear-gradient(135deg,color-mix(in_srgb,var(--lime)_35%,#bbb),color-mix(in_srgb,var(--brown)_30%,#999))]"
        />
        <p className="absolute right-4 bottom-3 text-right">
          <span className="block text-[20px] leading-none font-semibold">sUSDC</span>
          <span className="text-[9px] tracking-wide opacity-70">DEVNET · TEST</span>
        </p>
      </div>
      <div className="mt-10 flex flex-col items-center text-center">
        <span className="grid size-14 place-items-center rounded-full ring-2 ring-[var(--lime)]">
          <span className="text-xl text-[var(--lime)]">
            <Up />
          </span>
        </span>
        <p className="mt-3 text-[15px] text-muted">Claim when you win</p>
      </div>
    </div>
  );
}
