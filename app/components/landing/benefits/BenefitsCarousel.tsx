"use client";
import { BenefitCard } from "./BenefitCard";
import { CarouselPager } from "./CarouselPager";
import { benefits } from "./items";
import { useCarousel } from "./useCarousel";

/** Right-hand scrolling track of benefit cards plus its pager. */
export function BenefitsCarousel() {
  const { track, index, goTo } = useCarousel(benefits.length);
  return (
    <div className="min-w-0">
      <div
        ref={track}         className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [mask-image:linear-gradient(to_right,black_80%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {benefits.map((b) => (
          <BenefitCard key={b.id} item={b} />
        ))}
      </div>
      <CarouselPager count={benefits.length} index={index} onGo={goTo} />
    </div>
  );
}
