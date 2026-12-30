// Shared settings: device checks, the city map layout and small helpers
// that many parts of the scene use.

export const $ = (id) => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lite =
  matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
export const low = calm || lite;

// The canal runs north to south on the left side of the city.
export const CANAL_X = -77;

// Bridges: x positions over the river, z positions over the canal,
// and how long and how high each curved deck is.
export const RIVER_BRIDGES = [-55, 11, 55, 99],
  CANAL_BRIDGES = [-121, -33, 33, 99];
export const RB_HALF = 24,
  RB_RISE = 4,
  CB_HALF = 13,
  CB_RISE = 3;
export const curveY = (d, half, rise) =>
  Math.abs(d) >= half ? 0 : rise * (1 - (d / half) * (d / half));

// Size of the city ground texture, in world units.
export const GS = 320;

// Centre lines of the roads (the same values are used for both directions).
export const roadXs = [];
for (let k = -7; k <= 6; k++) roadXs.push(11 + 22 * k);
