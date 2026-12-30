// Apartment block: beige walls, balconies with railings, air-conditioning units
// and a water tank on the roof.
import { lite } from '../config.js';
import { roofClutter, pick, between } from './details.js';

const FLOOR = 3.2;

export function buildApartment(b) {
  const m = b.materials;
  const w = between(12, 13);
  const d = between(9, 10);
  const floors = 6 + ((Math.random() * 6) | 0);
  const h = floors * FLOOR;
  b.body(w, h, d, 0, 0, 0, pick(m.apartment));
  b.panel(2.4, 2.6, 0, 1.3, d / 2 + 0.02, m.warmWindow);

  // balconies on the front, and on the back too when not in phone mode
  const sides = lite ? [1] : [1, -1];
  const bays = [-w / 3, 0, w / 3];
  for (const side of sides) {
    for (let floor = 1; floor < floors; floor++) {
      bays.forEach((x, bay) => {
        if ((floor + bay) % 2) return;
        const z = side * (d / 2 + 0.45);
        b.box(2.6, 0.22, 0.9, x, floor * FLOOR, z, m.balcony);
        b.box(2.6, 0.9, 0.08, x, floor * FLOOR + 0.22, z + side * 0.42, m.balcony);
        if (!lite && Math.random() < 0.35) {
          b.box(0.8, 0.55, 0.4, x + 1.7, floor * FLOOR + 0.6, side * (d / 2 + 0.2), m.acUnit);
        }
      });
    }
  }
  roofClutter(b, w, d, h);
  return { w, d, h, wallAds: false, roofAds: true };
}
