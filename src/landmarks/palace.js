// Royal Palace Throne Hall: white walls with gold columns and lit doors on a stone
// platform, a golden three-tier roof with green trim and horn-shaped finials,
// and a tall gold spire in the middle.
import { gableRoof } from '../buildings/geometry.js';

const WALL_TOP = 1.58 + 3.4;

// Roof tiers: ridge length, depth, height and the height where each tier starts.
const TIERS = [
  { w: 11.6, d: 7.4, h: 2.0, y: WALL_TOP, material: 'roofOrange' },
  { w: 9.4, d: 5.6, h: 2.2, y: 5.9, material: 'roofYellow' },
  { w: 7.0, d: 3.8, h: 2.4, y: 6.9, material: 'roofOrange' },
];

export function buildPalace(b, m) {
  const z = -1;
  b.box(15, 0.08, 15, 0, 0, 0, m.lawn);
  // platform and front steps
  b.box(13, 1.0, 8.5, 0, 0.08, z, m.platform);
  b.box(12, 0.5, 7.5, 0, 1.08, z, m.platformTop);
  for (let i = 0; i < 3; i++) b.box(3.6, (i + 1) * 0.5, 0.5, 0, 0.08, 4.5 - i * 0.5, m.platform);

  // walls, gold columns and lit doors
  b.box(10, 3.4, 5.6, 0, 1.58, z, m.whiteWall);
  for (let i = 0; i < 8; i++) {
    const x = -4.6 + i * (9.2 / 7);
    b.box(0.35, 3.4, 0.35, x, 1.58, z + 2.85, m.gold);
    b.box(0.35, 3.4, 0.35, x, 1.58, z - 2.85, m.gold);
  }
  [-3.2, -1.6, 0, 1.6, 3.2].forEach((x) => {
    const tall = x === 0 ? 2.6 : 2.2;
    b.panel(1.1, tall, x, 1.58 + tall / 2, z + 2.82, b.materials.warmWindow);
  });

  // three roof tiers with green trim along the eaves and gold horns at the ends
  for (const tier of TIERS) {
    b.mesh(gableRoof(tier.w, tier.d, tier.h), m[tier.material], 0, tier.y, z);
    for (const side of [-1, 1]) {
      b.box(tier.w, 0.14, 0.14, 0, tier.y - 0.07, z + side * (tier.d / 2), m.greenTrim);
      b.cylinder(
        0,
        0.13,
        1.1,
        side * (tier.w / 2),
        tier.y + tier.h - 0.2,
        z,
        m.gold,
        6,
        0,
        -side * 0.6,
      );
    }
  }

  // central spire
  b.box(2.4, 1.6, 2.4, 0, 8.4, z, m.whiteWall);
  b.box(2.7, 0.2, 2.7, 0, 10, z, m.gold);
  b.cylinder(0.8, 1.1, 1.2, 0, 10.2, z, m.gold, 8);
  b.cylinder(0.55, 0.8, 1.2, 0, 11.4, z, m.gold, 8);
  b.cylinder(0.3, 0.55, 1.4, 0, 12.6, z, m.gold, 8);
  b.cylinder(0, 0.3, 4.5, 0, 14, z, m.gold, 8);
  b.cylinder(0, 0.05, 1.5, 0, 18.5, z, m.gold, 4);

  // floodlights at the corners of the platform
  for (const [x, lz] of [
    [-6.2, z + 4],
    [6.2, z + 4],
    [-6.2, z - 4],
    [6.2, z - 4],
  ]) {
    b.cylinder(0.06, 0.06, 1.6, x, 1.08, lz, b.materials.darkMetal, 6);
    b.warmLight(x, 2.8, lz);
  }
  return { w: 13, d: 13, h: 20 };
}
