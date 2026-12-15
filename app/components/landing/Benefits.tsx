import { BenefitsCarousel } from "./benefits/BenefitsCarousel";

/** Split section: headline left, a horizontal carousel of benefit cards right. */
export function Benefits() {
  return (
    <section className="overflow-hidden bg-[color-mix(in_srgb,var(--lavender)_22%,white)] px-6 py-28">
      <BenefitsCarousel
        heading={
          <>
            <h2 className="display-lg text-text">
              Your liquidity,
              <br />
              with eyes on it
            </h2>
            <p className="lede mt-4 text-muted">Everything you need to decide about a pool in its first day.</p>
          </>
        }
      />
    </section>
  );
}
