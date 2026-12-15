import { CountUp } from "./CountUp";
import { MarketMock, type MockMarket } from "./MarketMock";
import { PassMock } from "./PassMock";
import { PhoneFrame } from "./PhoneFrame";
import { type LiveMarketRow, PortfolioMock } from "./PortfolioMock";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";

/** "For the ambitious and borderless" equivalent: three live counts beside a phone. */
export function StatsSection({
  pools,
  openMarkets,
  avgSurvival,
  featured,
  liveMarkets,
}: {
  pools: number;
  openMarkets: number;
  avgSurvival: number;
  featured: MockMarket | null;
  liveMarkets: LiveMarketRow[];
}) {
  const stats = [
    { value: <CountUp to={pools} />, label: "Pools · 6h" },
    { value: <CountUp to={openMarkets} />, label: "Open markets" },
    {
      value: (
        <>
          <CountUp to={avgSurvival * 100} />%
        </>
      ),
      label: "Average survival",
    },
  ];
  return (
    <section id="stats" className="theme-dark scroll-mt-20 overflow-hidden px-3 sm:px-[5vw] py-28">
      <div className="mx-auto grid max-w-none items-center gap-16 lg:grid-cols-2">
        <div>
          <Reveal>
            <h2 className="display-lg text-text">
              For LPs and traders
              <br />
              <span className="text-muted">who read the pool first</span>
            </h2>
          </Reveal>
          <Reveal delay={120} className="mt-10 grid grid-cols-3 gap-6 border-b border-border pb-8">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl tracking-tight text-text sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm text-muted">{s.label}</p>
              </div>
            ))}
          </Reveal>
          <Reveal delay={240} className="mt-8">
            <Pill href="/pools">Explore pools</Pill>
          </Reveal>
        </div>
        <Reveal delay={200} className="flex justify-center lg:justify-start">
          <div className="relative">
            {/* Soft lavender light behind the phones, like a desk lamp off to one side. */}
            <div
              aria-hidden
              className="absolute -inset-16 -z-10 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--lavender)_14%,transparent),transparent)] blur-2xl"
            />
            <PhoneFrame className="relative z-10">
              <PortfolioMock markets={liveMarkets} />
            </PhoneFrame>
            <div className="absolute top-8 left-[58%] hidden brightness-75 sm:block">
              <PhoneFrame>{featured ? <MarketMock market={featured} /> : <PassMock />}</PhoneFrame>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
