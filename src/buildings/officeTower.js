// Office tower: curtain-wall glass or window bands, a lit lobby, and its own roof
// (plant room with antenna, roof garden, helipad, slanted crown or water tanks).
import { lobby, crown, fins, bands, pick, between } from './details.js';

export function buildOfficeTower(b) {
  const m = b.materials;
  const wall = b.kit.next('office', m.office);
  const accent = pick(m.accents);
  const w = between(9.5, 13);
  const d = between(8.5, 12);
  const h = between(30, 55);
  lobby(b, w, d, pick([4.5, 6]));
  b.body(w, h - 4.5, d, 0, 4.5, 0, wall);
  const trim = Math.random();
  if (trim < 0.3) fins(b, w, d, 4.5, h - 4.5, accent, between(1.6, 2.4));
  else if (trim < 0.55) bands(b, w, d, 4.5, h - 4.5, between(4.8, 9.6), accent);
  crown(b, pick(['plant', 'garden', 'helipad', 'slanted', 'tank', 'parapet']), w, d, h, accent);
  return { w, d, h, wallAds: true, roofAds: false };
}
