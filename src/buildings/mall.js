// Shopping mall: a block in one of a few dark colours with a big LED screen on the
// front, a gold band, its own name on an LED sign and a tall glass entrance.
import { pick, between } from './details.js';

export function buildMall(b) {
  const m = b.materials;
  const w = 14;
  const d = 13;
  const h = between(15, 18);
  const front = d / 2;
  b.box(w, h, d, 0, 0, 0, pick(m.mallWalls));
  b.box(w + 0.3, 0.4, d + 0.3, 0, h, 0, m.roof);
  b.panel(w * 0.85, 6, 0, h - 4.3, front + 0.03, m.ledWall);
  b.box(w + 0.2, 0.5, 0.2, 0, 7.3, front, m.gold);
  b.panel(7, 1.3, 0, 6.2, front + 0.04, b.kit.next('mallSign', m.signs.malls));
  b.panel(w * 0.75, 5, 0, 2.6, front + 0.03, m.coolGlass);
  for (const x of [-w * 0.25, 0, w * 0.25])
    b.box(0.15, 5, 0.15, x, 0.1, front + 0.08, m.lightMetal);
  return { w, d, h, wallAds: false, roofAds: false };
}
