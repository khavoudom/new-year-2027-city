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

// The streets along the edges of the plaza are this far from the middle; cars use them to
// go around it. The one at TOWER_ROAD is blocked by the tower.
export const PLAZA_ROAD = 33;
export const TOWER_ROAD = -33;

// Searchlights on the ground (x, z). Building lots that hold one are left as parks.
export const SEARCHLIGHT_SPOTS = [
  [-40, -40],
  [40, -40],
  [-60, 20],
  [60, 20],
  [0, 60],
  [-25, -100],
  [25, -100],
];

// Building lots are 22 units apart. Buildings stay inside the inner edge of the sidewalk.
export const LOT_SPACING = 22;
export const LOT_INNER = 7.6;

// Lots (x, z) used by the Phnom Penh landmarks instead of a building.
export const LANDMARK_LOTS = {
  palace: [22, -44],
  monument: [-44, 44],
  garden: [44, 44],
  watPhnom: [-22, 66],
};
