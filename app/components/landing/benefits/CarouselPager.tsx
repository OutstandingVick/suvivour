"use client";
import { IconPlayerPlayFilled } from "@tabler/icons-react";

/** Small pill with prev/next arrows and one dot per card. */
export function CarouselPager({
  count,
  index,
  onGo,
}: {
  count: number;
  index: number;
  onGo: (i: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-3 rounded-full bg-white/70 px-3 py-2 shadow-sm ring-1 ring-black/5">
      <button type="button" aria-label="Previous card" onClick={() => onGo(index - 1)} disabled={index === 0} className="text-text disabled:opacity-30">
        <IconPlayerPlayFilled className="size-3 rotate-180" />
      </button>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Show card ${i + 1}`}
          aria-current={i === index}
          onClick={() => onGo(i)}
          className={`size-1.5 rounded-full transition-colors ${i === index ? "bg-text" : "bg-text/25"}`}
        />
      ))}
      <button type="button" aria-label="Next card" onClick={() => onGo(index + 1)} disabled={index === count - 1} className="text-text disabled:opacity-30">
        <IconPlayerPlayFilled className="size-3" />
      </button>
    </div>
  );
}
