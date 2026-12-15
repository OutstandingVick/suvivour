"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Tracks which card is in view in a snap-scrolling track and scrolls to one on demand. */
export function useCarousel(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const card = el.firstElementChild as HTMLElement | null;
      if (!card) return;
      const step = card.offsetWidth + 16;
      setIndex(Math.min(count - 1, Math.round(el.scrollLeft / step)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [count]);

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      const card = el?.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined;
      if (!el || !card) return;
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
    },
    [count],
  );

  return { track, index, goTo };
}
