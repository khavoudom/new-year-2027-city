// Glass office tower: curtain-wall glass with mullions, a lit lobby,
// a plant room on the roof and an antenna with a red light.
import { lobby, antenna, pick, between } from './details.js';

export function buildOfficeTower(b) {
  const m = b.materials;
  const w = between(10, 13);
  const d = between(9, 12);
  const h = between(30, 55);
  lobby(b, w, d);
  b.body(w, h - 4.5, d, 0, 4.5, 0, pick(m.office));
  b.box(w + 0.2, 0.6, d + 0.2, 0, h, 0, m.lightMetal);
  b.box(w * 0.4, 3, d * 0.4, 0, h + 0.6, 0, m.darkMetal);
  antenna(b, 0, 0, h + 3.6, 6);
  return { w, d, h, wallAds: true, roofAds: false };
}
