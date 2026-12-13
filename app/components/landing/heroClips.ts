/**
 * Hero footage: free-licence Pexels clips of trading screens, trimmed to 8s,
 * graded brown and lavender, and softened so no exchange names are legible.
 * Each clip has a 720px "-sm" twin for phones. Order is the play order.
 */
export const HERO_CLIPS = [
  { src: "/hero/chart-1.mp4", small: "/hero/chart-1-sm.mp4", label: "Trading screens at night" },
  {
    src: "/hero/chart-2.mp4",
    small: "/hero/chart-2-sm.mp4",
    label: "Candles and volume on a desk monitor",
  },
  { src: "/hero/chart-3.mp4", small: "/hero/chart-3-sm.mp4", label: "Charts on a tablet" },
  {
    src: "/hero/chart-4.mp4",
    small: "/hero/chart-4-sm.mp4",
    label: "Live price line on a wide screen",
  },
] as const;

export const HERO_POSTER = "/hero/poster.jpg";
/** How long each clip shows before the cross-fade starts. */
export const CLIP_MS = 6500;
/** Cross-fade length. */
export const FADE_MS = 1600;
/** Below this width the phone clips are used. */
export const SMALL_QUERY = "(max-width: 768px)";
