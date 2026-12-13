"use client";

import { useEffect, useRef, useState } from "react";
import { CLIP_MS, HERO_CLIPS, HERO_POSTER, SMALL_QUERY } from "./heroClips";

/** Stacked muted clips that cross-fade in turn, like the reference's city montage. */
export function HeroVideo() {
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);
  // Unknown until mounted, so no clip is fetched before the right size is chosen.
  const [small, setSmall] = useState<boolean | null>(null);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSmall(window.matchMedia(SMALL_QUERY).matches);
  }, []);

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setActive((i) => (i + 1) % HERO_CLIPS.length), CLIP_MS);
    return () => clearInterval(id);
  }, [still]);

  // Pause everything while the tab is hidden; resume the active clip on return.
  useEffect(() => {
    const onVis = () => {
      const v = refs.current[active];
      if (document.hidden) refs.current.forEach((el) => el?.pause());
      else void v?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [active]);

  useEffect(() => {
    const v = refs.current[active];
    if (!v || small === null) return;
    v.currentTime = 0;
    void v.play().catch(() => {});
    // Stop the clip that just faded out once it is invisible.
    const prev = refs.current[(active - 1 + HERO_CLIPS.length) % HERO_CLIPS.length];
    const t = setTimeout(() => prev?.pause(), 1800);
    return () => clearTimeout(t);
  }, [active, small]);

  if (still)
    return (
      <div
        aria-hidden
        className="absolute inset-0 bg-[var(--ink)] bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_POSTER})` }}
      >
        <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--ink)_45%,transparent)]" />
      </div>
    );

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[var(--ink)]">
      {HERO_CLIPS.map((clip, i) => (
        <video
          key={clip.src}
          ref={(el) => {
            refs.current[i] = el;
          }}
          src={small === null ? undefined : small ? clip.small : clip.src}
          poster={i === 0 ? HERO_POSTER : undefined}
          muted
          playsInline
          loop
          autoPlay={i === 0}
          preload={i === active || i === (active + 1) % HERO_CLIPS.length ? "auto" : "none"}
          className={`hero-clip absolute inset-0 h-full w-full object-cover ${i === active ? "is-active" : ""}`}
        />
      ))}
      {/* Even dusky veil plus a darker floor, so white type reads on any frame. */}
      <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--ink)_35%,transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_50%,color-mix(in_srgb,var(--ink)_35%,transparent),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[var(--ink)]" />
    </div>
  );
}
