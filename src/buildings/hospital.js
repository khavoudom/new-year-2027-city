// Hospital: pale walls with lit windows, a teal band, a red entrance canopy,
// its own name sign, a red cross on the roof, and sometimes a helipad.
import { roofClutter, crown, between } from './details.js';

export function buildHospital(b) {
  const m = b.materials;
  const w = 13;
  const d = 11;
  const h = between(18, 28);
  const front = d / 2;
  b.body(w, h, d, 0, 0, 0, b.kit.next('hospital', m.hospital));
  b.box(w + 0.1, 0.5, d + 0.1, 0, 4.4, 0, m.teal);
  b.panel(4, 3, 0, 1.6, front + 0.02, m.coolGlass);
  b.box(6, 0.35, 2.4, 0, 3.4, front + 1.2, m.redCanopy);
  for (const x of [-2.7, 2.7]) b.box(0.15, 3.4, 0.15, x, 0, front + 2.2, m.lightMetal);
  b.panel(7.5, 1.4, 0, 5.8, front + 0.03, b.kit.next('hospitalSign', m.signs.hospitals));
  // red cross on the roof, seen from front and back
  b.box(3.2, 3.2, 0.3, 0, h + 0.4, front - 1, m.darkMetal);
  b.panel(3, 3, 0, h + 2, front - 0.84, m.cross);
  b.panel(3, 3, 0, h + 2, front - 1.16, m.cross, Math.PI);
  if (Math.random() < 0.5) {
    crown(b, 'helipad', w * 0.55, d * 0.55, h, m.roofLight);
  } else {
    roofClutter(b, w, d - 3, h);
  }
  return { w, d, h, wallAds: false, roofAds: false };
}
