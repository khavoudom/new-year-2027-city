// Museum: a stone hall on a stepped platform, with a row of columns, a triangular
// pediment, a lit door and its own name sign.
import { gableRoof } from './geometry.js';
import { pick } from './details.js';

export function buildMuseum(b) {
  const m = b.materials;
  const w = 14;
  const d = 10;
  const h = 8;
  const base = 1.2;
  // steps
  b.box(w, 0.4, d, 0, 0, 0, m.stoneStep);
  b.box(w - 0.4, 0.4, d - 0.4, 0, 0.4, 0, m.stoneStep);
  b.box(w - 0.8, 0.4, d - 0.8, 0, 0.8, 0, m.stoneLight);
  // hall behind the columns
  const hallDepth = d - 3.5;
  const hallZ = -1.2;
  b.box(w - 2, h - base, hallDepth, 0, base, hallZ, pick(m.museumStones));
  b.panel(2.2, 3.2, 0, base + 1.6, hallZ + hallDepth / 2 + 0.02, m.warmWindow);
  // columns and the beam on top of them
  const columnZ = d / 2 - 1.4;
  for (let i = 0; i < 6; i++) {
    const x = -5 + i * 2;
    b.cylinder(0.3, 0.34, h - base, x, base, columnZ, m.stoneLight, 10);
  }
  b.box(w - 1.2, 0.8, 2.8, 0, h, d / 2 - 1.6, m.stoneLight);
  b.panel(w - 3, 0.6, 0, h + 0.4, d / 2 - 0.18, b.kit.next('museumSign', m.signs.museums));
  // roof with the triangle (pediment) facing the street
  b.mesh(gableRoof(d - 0.8, w - 1.2, 2.2), m.stoneLight, 0, h + 0.8, -0.2, Math.PI / 2);
  return { w, d, h, wallAds: false, roofAds: false };
}
