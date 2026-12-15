"use client";
import type { ReactNode } from "react";
import { BenefitCard } from "./BenefitCard";
import { CarouselPager } from "./CarouselPager";
import { benefits } from "./items";
import { useCarousel } from "./useCarousel";

/** Headline + pager on the left, scrolling track of benefit cards on the right. */
export function BenefitsCarousel({ heading }: { heading: ReactNode }) {
  const { track, index, goTo } = useCarousel(benefits.length);
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
      <div>
        {heading}
        <div className="mt-8">
          <CarouselPager count={benefits.length} index={index} onGo={goTo} />
        </div>
      </div>
      <div className="min-w-0">
        <div
          ref={track}
          role="region"
          aria-roledescription="carousel"
          aria-label="What Suvivour gives you"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goTo(index + 1);
            if (e.key === "ArrowLeft") goTo(index - 1);
          }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [mask-image:linear-gradient(to_right,black_92%,transparent)] lg:[mask-image:linear-gradient(to_right,black_80%,transparent)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brown)] [&::-webkit-scrollbar]:hidden"
        >
          {benefits.map((b) => (
            <BenefitCard key={b.id} item={b} />
          ))}
        </div>
      </div>
    </div>
  );
}
