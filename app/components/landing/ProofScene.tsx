import { IconCircleCheckFilled } from "@tabler/icons-react";
import { Up } from "@/components/icons";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** Dark scene with a receipt card rising, like the metal card coming out of the reader. */
export function ProofScene({ receiptHref }: { receiptHref: string | null }) {
  return (
    <section className="theme-dark overflow-hidden bg-gradient-to-b from-[var(--ink)] to-[color-mix(in_srgb,var(--brown)_35%,black)] px-3 sm:px-[5vw] pt-32">
      <Reveal>
        <SectionHeading
          title="Every outcome,"
          accent="provable"
          body="Resolution reads one stored CoinGecko snapshot. Its SHA-256 is written on-chain, so anyone can re-hash the bytes and check the result."
        />
      </Reveal>
      {receiptHref && (
        <Reveal delay={120} className="mt-8 flex justify-center">
          <Pill href={receiptHref} tone="glass">
            Open a real receipt
          </Pill>
        </Reveal>
      )}
      <Reveal delay={200} className="mx-auto mt-16 max-w-xl">
        <div className="rounded-t-[2rem] bg-[linear-gradient(160deg,color-mix(in_srgb,var(--lavender)_30%,white),color-mix(in_srgb,var(--lavender)_70%,var(--brown)))] p-8 pb-14 text-[var(--ink)] shadow-[0_-20px_80px_-30px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">
              Resolution receipt <span className="font-normal opacity-60">· example</span>
            </span>
            <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs text-[var(--lime)]">
              <IconCircleCheckFilled aria-hidden className="inline size-4 align-[-0.15em]" /> Hash
              verified
            </span>
          </div>
          <p className="mt-8 font-display text-4xl">
            <Up /> SURVIVES
          </p>
          <div className="num mt-8 space-y-3 text-xs">
            {[
              ["Observed liquidity", "$3,105.87"],
              ["Threshold", "$1,557.14"],
              ["raw_sha256", "36eeee135f49f43f…f553e87f6c"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-t border-black/10 pt-3">
                <span className="opacity-60">{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
