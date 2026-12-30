// Restaurant: its own wall colour, a striped awning in one of a few colours,
// big warm windows, its own name sign and string lights.
import { pick, between } from './details.js';

export function buildRestaurant(b) {
  const m = b.materials;
  const w = 12;
  const d = 10;
  const h = between(8, 9.5);
  const front = d / 2 + 0.02;
  b.box(w, h, d, 0, 0, 0, pick(m.restaurantWalls));
  b.box(w + 0.3, 0.4, d + 0.3, 0, h, 0, m.roof);
  b.panel(w * 0.55, 3.2, -w * 0.12, 2.2, front, m.warmWindow);
  b.panel(1.6, 2.6, w * 0.3, 1.3, front, m.warmWindow);
  for (const x of [-w / 3, 0, w / 3]) b.panel(1.8, 1.2, x, 5.6, front, m.warmWindow);
  b.panel(
    w * 0.7,
    1.2,
    0,
    h - 0.9,
    front + 0.01,
    b.kit.next('restaurantSign', m.signs.restaurants),
  );
  // awning slopes down and out from the wall
  b.panel(w * 0.9, 2.2, 0, 4.3, d / 2 + 0.92, pick(m.awnings), 0, -1);
  b.stringLights(-w * 0.45, w * 0.45, 3.6, d / 2 + 1.75, 18);
  return { w, d, h, wallAds: false, roofAds: false };
}
