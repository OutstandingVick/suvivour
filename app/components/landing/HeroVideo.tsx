"use client";

import { useEffect, useRef, useState } from "react";
import { CLIP_MS, FADE_MS, HERO_CLIPS, HERO_POSTER } from "./heroClips";

/** Stacked muted clips that cross-fade in turn, like the reference's city montage. */
export function HeroVideo() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % HERO_CLIPS.length), CLIP_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const v = refs.current[active];
    if (!v) return;
    v.currentTime = 0;
    void v.play().catch(() => {});
  }, [active]);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[var(--ink)]">
      {HERO_CLIPS.map((clip, i) => (
        <video
          key={clip.src}
          ref={(el) => {
            refs.current[i] = el;
          }}
          src={clip.src}
          poster={i === 0 ? HERO_POSTER : undefined}
          muted
          playsInline
          loop
          autoPlay={i === 0}
          className={`hero-clip absolute inset-0 h-full w-full object-cover ${i === active ? "is-active" : ""}`}
          style={{ opacity: i === active ? 1 : 0, transition: `opacity ${FADE_MS}ms ease-in-out` }}
        />
      ))}
      {/* Even dusky veil plus a darker floor, so white type reads on any frame. */}
      <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--ink)_35%,transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_50%,color-mix(in_srgb,var(--ink)_35%,transparent),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[var(--ink)]" />
  );
}
