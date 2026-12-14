/**
 * Hero footage: free-licence Pexels city clips at dusk, trimmed to 8s, graded and compressed.
 * Each clip has a 720px "-sm" twin for phones. Order is the play order; each cross-fades into the next.
 */
export const HERO_CLIPS = [
  { src: "/hero/city-1.mp4", small: "/hero/city-1-sm.mp4", label: "City lights at dusk" },
  { src: "/hero/city-2.mp4", small: "/hero/city-2-sm.mp4", label: "Skyline at sunset" },
  { src: "/hero/city-3.mp4", small: "/hero/city-3-sm.mp4", label: "Harbour city skyline" },
  {
    src: "/hero/city-4.mp4",
    small: "/hero/city-4-sm.mp4",
    label: "Aerial city under evening cloud",
  },
] as const;

export const HERO_POSTER = "/hero/poster.jpg";
/** How long each clip shows before the cross-fade starts. */
export const CLIP_MS = 6500;
/** Cross-fade length. */
export const FADE_MS = 1600;
/** Below this width the phone clips are used. */
export const SMALL_QUERY = "(max-width: 768px)";
