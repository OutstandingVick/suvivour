/** Horizons measured after a pool is first seen, in hours. */
export const HORIZONS = [1, 6, 24] as const;
export type Horizon = (typeof HORIZONS)[number];

/** A pool counts as alive at a horizon when liquidity is above this many USD. */
export const ALIVE_USD = 100;

/** Launchpads with fewer tracked pools than this are listed as "not enough data". */
export const MIN_SAMPLE = 10;

/**
 * How far from the exact horizon a snapshot may be and still count, as a share of the horizon.
 * 0.5 means a 6h reading may come from anywhere between 3h and 9h after first seen.
 */
export const WINDOW_SHARE = 0.5;
