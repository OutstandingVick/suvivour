import { BenefitsCarousel } from "./benefits/BenefitsCarousel";

/** Split section: headline left, a horizontal carousel of benefit cards right. */
export function Benefits() {
  return (
    <section className="overflow-hidden px-6 py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <h2 className="display-lg text-text">
            Your liquidity,
            <br />
            with eyes on it
          </h2>
          <p className="lede mt-4 text-muted">Everything you need to decide about a pool in its first day.</p>
        </div>
        <BenefitsCarousel />
      </div>
    </section>
  );
}
