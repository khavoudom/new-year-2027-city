// Wat Phnom: a green hill with trees, a long stair up the front, a white stupa with a
// gold tip on top, and a small temple with a golden roof beside it.
import { gableRoof } from '../buildings/geometry.js';
import { roundTree } from './trees.js';

const HILL_RADIUS = 7.4;
const HILL_HEIGHT = 5.5;

// height of the hill at distance r from its centre
function hillY(r) {
  if (r >= HILL_RADIUS) return 0;
  return HILL_HEIGHT * Math.sqrt(1 - (r / HILL_RADIUS) ** 2);
}

let hillGeometry = null;

export function buildWatPhnom(b, m) {
  if (!hillGeometry)
    hillGeometry = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  b.mesh(hillGeometry, m.hill, 0, 0, 0, 0, [HILL_RADIUS, HILL_HEIGHT, HILL_RADIUS]);

  // trees around the slope, leaving the stair at the front clear
  for (let k = 0; k < 10; k++) {
    const angle = (k / 10) * Math.PI * 2 + 0.3;
    if (Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) < 0.5) continue;
    const r = 4.6 + (k % 2) * 1.2;
    const x = Math.sin(angle) * r;
    const z = Math.cos(angle) * r;
    roundTree(b, m, x, hillY(r) - 0.3, z, 0.75);
  }

  // stair up the front of the hill (+z), with lamps on both sides
  for (let i = 0; i < 10; i++) {
    const z = 7.2 - i * 0.55;
    const stepTop = hillY(z) + 0.25;
    b.box(1.8, stepTop, 0.6, 0, 0, z, m.stonePath);
    if (i % 3 === 0) {
      b.warmLight(-1.1, stepTop + 0.6, z);
      b.warmLight(1.1, stepTop + 0.6, z);
    }
  }

  // white stupa on top
  const sz = -0.8;
  b.box(2.4, 0.8, 2.4, 0, 5.2, sz, m.whiteWall);
  b.cylinder(1.0, 1.2, 1.2, 0, 6.0, sz, m.whiteWall, 16);
  b.cylinder(0.4, 1.0, 1.4, 0, 7.2, sz, m.whiteWall, 16);
  b.cylinder(0, 0.35, 4.0, 0, 8.6, sz, m.whiteWall, 12);
  b.cylinder(0, 0.12, 1.2, 0, 12.4, sz, m.gold, 6);

  // small temple beside the stupa
  const tx = 2.1;
  const tz = 1.2;
  b.box(2.4, 1.4, 1.8, tx, 5.0, tz, m.whiteWall);
  b.panel(0.6, 0.9, tx, 5.45, tz + 0.92, b.materials.warmWindow);
  b.mesh(gableRoof(2.9, 2.3, 1.2), m.roofOrange, tx, 6.4, tz);
  for (const side of [-1, 1])
    b.cylinder(0, 0.08, 0.6, tx + side * 1.45, 7.4, tz, m.gold, 5, 0, -side * 0.6);

  return { w: HILL_RADIUS * 2, d: HILL_RADIUS * 2, h: 13 };
}
