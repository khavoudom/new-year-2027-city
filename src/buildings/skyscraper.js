// Skyscraper: a tall glass tower with a pointed top, a spire and a red warning light.
import { pyramid } from './geometry.js';
import { lobby, pick, between } from './details.js';

export function buildSkyscraper(b) {
  const m = b.materials;
  const w = between(9, 11);
  const d = w;
  const h = between(60, 95);
  lobby(b, w, d);
  b.body(w, h - 4.5, d, 0, 4.5, 0, pick(m.skyscraper));
  b.box(w + 0.3, 0.8, d + 0.3, 0, h, 0, m.lightMetal);
  b.mesh(pyramid(w * 0.9, d * 0.9, 9), m.darkMetal, 0, h + 0.8, 0);
  b.cylinder(0.08, 0.25, 12, 0, h + 9.6, 0, m.lightMetal, 6);
  b.redLight(0, h + 21.8, 0);
  return { w, d, h, wallAds: true, roofAds: false };
}
