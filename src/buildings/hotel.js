// Hotel: a tower that steps in at the top, with a lit red HOTEL sign and a gold entrance canopy.
import { lobby, pick, between } from './details.js';

export function buildHotel(b) {
  const m = b.materials;
  const wall = pick(m.hotel);
  const w = 12;
  const d = 9.5;
  const h = between(26, 40);
  lobby(b, w, d);
  b.body(w, h - 4.5, d, 0, 4.5, 0, wall);
  b.body(w * 0.72, 6, d * 0.75, 0, h, 0, wall);
  b.body(w * 0.45, 5, d * 0.5, 0, h + 6, 0, wall);
  const top = h + 11;
  // two-sided sign on the roof
  b.box(7.4, 2, 0.3, 0, top + 0.3, 0, m.darkMetal);
  b.panel(7, 1.8, 0, top + 1.3, 0.16, m.signs.hotel);
  b.panel(7, 1.8, 0, top + 1.3, -0.16, m.signs.hotel, Math.PI);
  b.redLight(3.5, top + 2.6, 0);
  return { w, d, h, wallAds: true, roofAds: false };
}
