// School: three floors of wide windows, a clock tower over the entrance
// and a Cambodian flag on a pole.
import { pyramid } from './geometry.js';

export function buildSchool(b) {
  const m = b.materials;
  const w = 14;
  const d = 9;
  const h = 10.5;
  const front = d / 2;
  b.body(w, h, d, 0, 0, 0, b.kit.next('school', m.school));
  b.panel(2.4, 2.8, 0, 1.4, front + 0.02, m.warmWindow);
  b.panel(7, 1.1, 0, 3.5, front + 0.03, b.kit.next('schoolSign', m.signs.schools));
  // clock tower
  const towerZ = front - 1.6;
  b.box(3.2, 5, 3.2, 0, h, towerZ, m.brownRoof);
  b.panel(2.2, 2.2, 0, h + 3, towerZ + 1.62, m.clock);
  b.panel(2.2, 2.2, 0, h + 3, towerZ - 1.62, m.clock, Math.PI);
  b.mesh(pyramid(3.8, 3.8, 2.4), m.brownRoof, 0, h + 5, towerZ);
  // flag pole
  b.cylinder(0.06, 0.08, 8, w / 2 - 0.5, 0, front + 1.5, m.lightMetal, 6);
  b.panel(1.8, 1.2, w / 2 - 0.5 + 0.92, 7.3, front + 1.5, m.flag);
  return { w, d, h, wallAds: false, roofAds: false };
}
