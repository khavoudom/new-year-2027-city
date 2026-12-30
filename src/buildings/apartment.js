// Apartment block: its own wall colour and windows, balconies in one of a few
// patterns, air-conditioning units, and a roof with water tanks or a garden.
import { lite } from '../config.js';
import { FLOOR_HEIGHT } from './geometry.js';
import { crown, bands, pick, between } from './details.js';

// which bays get a balcony on which floors
const PATTERNS = {
  checker: (floor, bay) => (floor + bay) % 2 === 0,
  everyOther: (floor) => floor % 2 === 0,
  columns: (floor, bay) => bay !== 1,
  none: () => false,
};

export function buildApartment(b) {
  const m = b.materials;
  const wall = b.kit.next('apartment', m.apartment);
  const w = between(11.5, 13);
  const d = between(9, 10.5);
  const floors = 12 + ((Math.random() * 12) | 0);
  const h = floors * FLOOR_HEIGHT;
  b.body(w, h, d, 0, 0, 0, wall);
  b.panel(2.4, 2.6, 0, 1.3, d / 2 + 0.02, m.warmWindow);

  const patternName = pick(Object.keys(PATTERNS));
  const pattern = PATTERNS[patternName];
  const balconyMaterial = pick([m.balcony, m.balconyLight]);
  if (patternName === 'none') bands(b, w, d, 0, h, FLOOR_HEIGHT * 4, pick(m.accents));

  // balconies on the front, and on the back too when not in phone mode
  const sides = lite ? [1] : [1, -1];
  const bays = [-w / 3, 0, w / 3];
  for (const side of sides) {
    for (let floor = 2; floor < floors; floor += 2) {
      bays.forEach((x, bay) => {
        if (!pattern(floor / 2, bay)) return;
        const z = side * (d / 2 + 0.4);
        const y = floor * FLOOR_HEIGHT;
        b.box(2.6, 0.18, 0.8, x, y, z, balconyMaterial);
        b.box(2.6, 0.55, 0.06, x, y + 0.18, z + side * 0.37, balconyMaterial);
        if (!lite && Math.random() < 0.3) {
          b.box(0.7, 0.45, 0.35, x + 1.7, y + 0.5, side * (d / 2 + 0.18), m.acUnit);
        }
      });
    }
  }
  crown(b, pick(['tank', 'tank', 'garden', 'parapet']), w, d, h, pick(m.accents));
  return { w, d, h, wallAds: false, roofAds: true };
}
