import { CountUp } from "./CountUp";
import { MarketMock, type MockMarket } from "./MarketMock";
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
    <section id="stats" className="theme-dark scroll-mt-20 overflow-hidden px-6 py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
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
        <Reveal delay={200} className="flex items-start justify-center lg:justify-end">
          <PhoneFrame className="mt-12 hidden scale-95 opacity-90 sm:block lg:rotate-[-5deg]">
            <PortfolioMock markets={liveMarkets} />
          </PhoneFrame>
          {featured && (
            <PhoneFrame className="z-10 sm:-ml-20 lg:rotate-[3deg]">
              <MarketMock market={featured} />
            </PhoneFrame>
          )}
        </Reveal>
      </div>
    </section>
  );
}
