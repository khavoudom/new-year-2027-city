// Hotel: a tower with its own name on a lit LED sign on the roof, a gold entrance
// canopy, and its own facade and top (stepped, garden or flat).
import { lobby, crown, bands, pick, between } from './details.js';

export function buildHotel(b) {
  const m = b.materials;
  const wall = b.kit.next('hotel', m.hotel);
  const accent = pick(m.accents);
  const w = between(11, 13);
  const d = between(9, 10.5);
  const h = between(26, 42);
  lobby(b, w, d);
  b.body(w, h - 4.5, d, 0, 4.5, 0, wall);
  if (Math.random() < 0.4) bands(b, w, d, 4.5, h - 4.5, between(4.8, 8), accent);

  let top = h;
  if (Math.random() < 0.55) {
    b.body(w * 0.72, 5, d * 0.75, 0, h, 0, wall);
    b.body(w * 0.45, 4, d * 0.5, 0, h + 5, 0, wall);
    top = h + 9;
  } else {
    top = h + crown(b, pick(['garden', 'parapet']), w, d, h, accent);
  }

  // the hotel's own name on a two-sided LED sign
  const sign = b.kit.next('hotelSign', m.signs.hotels);
  b.box(8.4, 1.9, 0.3, 0, top + 0.4, 0, m.darkMetal);
  b.panel(8, 1.5, 0, top + 1.35, 0.16, sign);
  b.panel(8, 1.5, 0, top + 1.35, -0.16, sign, Math.PI);
  for (const x of [-3.6, 3.6]) b.box(0.15, 0.4, 0.15, x, top, 0, m.darkMetal);
  return { w, d, h, wallAds: true, roofAds: false };
}
