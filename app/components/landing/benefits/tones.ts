import type { BenefitTone } from "./items";

/** Card background + foreground per tone, all from the three brand colours. */
export const toneClass: Record<BenefitTone, string> = {
  brown: "bg-[var(--brown)] text-white",
  lime: "bg-[var(--lime)] text-[var(--on-lime)]",
  lavender: "bg-[color-mix(in_srgb,var(--lavender)_70%,var(--brown))] text-white",
  ink: "bg-[var(--ink)] text-[var(--lavender)]",
};
