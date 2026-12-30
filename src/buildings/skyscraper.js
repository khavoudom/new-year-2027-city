// Skyscraper: a tall glass tower. Each one gets its own glass look, top (spire,
// steps, slanted crown or helipad), and maybe a podium, fins or a narrower upper part.
import { lobby, crown, fins, bands, podium, pick, between } from './details.js';

export function buildSkyscraper(b) {
  const m = b.materials;
  const wall = b.kit.next('skyscraper', m.skyscraper);
  const accent = pick(m.accents);
  const w = between(8.5, 11);
  const d = between(8.5, 11);
  const h = between(60, 95);

  let base = 0;
  if (Math.random() < 0.4) {
    base = between(5, 8);
    podium(b, Math.min(w + 3.5, 15), Math.min(d + 3.5, 15), base, pick(m.mallWalls));
  } else {
    lobby(b, w, d);
    base = 4.5;
  }

  // some towers get narrower two thirds of the way up
  const setback = Math.random() < 0.45;
  const lowerTop = setback ? base + (h - base) * 0.65 : h;
  b.body(w, lowerTop - base, d, 0, base, 0, wall);
  let topW = w;
  let topD = d;
  if (setback) {
    topW = w * 0.78;
    topD = d * 0.78;
    b.box(w + 0.2, 0.5, d + 0.2, 0, lowerTop, 0, accent);
    b.body(topW, h - lowerTop - 0.5, topD, 0, lowerTop + 0.5, 0, wall);
  }
  if (Math.random() < 0.35) fins(b, w, d, base, lowerTop - base, accent, between(1.6, 3.2));
  else if (Math.random() < 0.3) bands(b, w, d, base, lowerTop - base, between(6, 12), accent);

  crown(b, pick(['spire', 'spire', 'stepped', 'helipad', 'slanted']), topW, topD, h, accent);
  return { w, d, h: lowerTop, wallAds: true, roofAds: false };
}
