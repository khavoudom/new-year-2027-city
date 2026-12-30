// Independence Monument: a tower of sandstone tiers like a lotus bud, with naga heads
// on every tier, glowing niches on each side and a pointed top, on a round lawn.
import { pyramid } from '../buildings/geometry.js';

const TIER_SIZES = [7, 5.8, 4.8, 3.8, 2.9];
const TIER_HEIGHT = 2.4;
const PLINTH = 0.6;

// directions of the four faces: offset x, offset z, turn of a panel facing that way
const FACES = [
  [0, 1, 0],
  [0, -1, Math.PI],
  [1, 0, Math.PI / 2],
  [-1, 0, -Math.PI / 2],
];

export function buildMonument(b, m) {
  b.cylinder(7.2, 7.2, 0.1, 0, 0, 0, m.lawn, 32);
  b.box(9, PLINTH, 9, 0, 0.1, 0, m.sandstoneDark);
  let y = 0.1 + PLINTH;
  TIER_SIZES.forEach((size, i) => {
    b.box(size, TIER_HEIGHT, size, 0, y, 0, i % 2 ? m.sandstoneLight : m.sandstone);
    const half = size / 2;
    const top = y + TIER_HEIGHT;
    // glowing niche in the middle of each face
    for (const [fx, fz, turn] of FACES) {
      b.panel(
        0.9,
        1.4,
        fx * (half + 0.02),
        y + 1.1,
        fz * (half + 0.02),
        b.materials.warmWindow,
        turn,
      );
    }
    // naga heads rearing up and out at the corners and the middle of each edge
    for (const sx of [-1, 0, 1]) {
      for (const sz of [-1, 0, 1]) {
        if (sx === 0 && sz === 0) continue;
        b.cylinder(0, 0.22, 1.0, sx * half, top - 0.15, sz * half, m.gold, 6, sz * 0.6, -sx * 0.6);
      }
    }
    y = top;
  });
  b.mesh(pyramid(2.4, 2.4, 5), m.sandstoneLight, 0, y, 0);
  b.cylinder(0, 0.08, 1.4, 0, y + 4.9, 0, m.gold, 4);

  // floodlights around the base
  for (const [fx, fz] of FACES) b.warmLight(fx * 5.6, 0.6, fz * 5.6);
  return { w: 9, d: 9, h: y + 6 };
}
