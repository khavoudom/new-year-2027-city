// Supermarket: a low hall with a coloured sign band, its own name sign and a lit glass front.
import { pick } from './details.js';

export function buildSupermarket(b) {
  const m = b.materials;
  const w = 14;
  const d = 12;
  const h = 7;
  const front = d / 2;
  b.box(w, h, d, 0, 0, 0, pick(m.supermarketWalls));
  b.box(w + 0.3, 0.4, d + 0.3, 0, h, 0, m.roof);
  b.box(w + 0.2, 1.5, 0.3, 0, h - 1.7, front, m.greenBand);
  b.panel(
    w * 0.6,
    1.1,
    0,
    h - 0.95,
    front + 0.17,
    b.kit.next('supermarketSign', m.signs.supermarkets),
  );
  b.panel(w * 0.85, 3.8, 0, 2.1, front + 0.02, m.shopOpen);
  for (const x of [-w * 0.21, 0, w * 0.21])
    b.box(0.12, 3.8, 0.12, x, 0.2, front + 0.06, m.lightMetal);
  return { w, d, h, wallAds: false, roofAds: false };
}
