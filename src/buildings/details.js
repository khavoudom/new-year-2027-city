// Small details that make each building look different: roof tops, fins, bands,
// podiums, and the bits that make flat roofs and entrances look lived in.
import { lite } from '../config.js';
import { pyramid, gableRoof } from './geometry.js';

// Air-conditioning boxes and a water tank on a flat roof at height h.
export function roofClutter(b, w, d, h) {
  const m = b.materials;
  const units = lite ? 1 : 2 + ((Math.random() * 2) | 0);
  for (let i = 0; i < units; i++) {
    const x = (Math.random() - 0.5) * (w - 3);
    const z = (Math.random() - 0.5) * (d - 3);
    b.box(1.4, 0.9, 1, x, h, z, m.acUnit);
  }
  b.cylinder(0.8, 0.8, 1.6, -w / 2 + 1.4, h + 0.5, -d / 2 + 1.4, m.waterTank, 10);
  b.box(0.12, 0.5, 0.12, -w / 2 + 1.4, h, -d / 2 + 1.4, m.darkMetal);
}

// A lit lobby at street level, a little wider than the tower above it.
export function lobby(b, w, d, height = 4.5) {
  b.box(w + 0.4, height, d + 0.4, 0, 0, 0, b.materials.lobby);
  b.box(w + 0.8, 0.35, 1.4, 0, height - 0.6, d / 2 + 0.7, b.materials.gold);
}

// A roof antenna with a red warning light at the top.
export function antenna(b, x, z, baseY, height) {
  b.cylinder(0.08, 0.2, height, x, baseY, z, b.materials.lightMetal, 6);
  b.redLight(x, baseY + height + 0.3, z);
}

// Picks one of a list.
export function pick(list) {
  return list[(Math.random() * list.length) | 0];
}

// A random number between min and max.
export function between(min, max) {
  return min + Math.random() * (max - min);
}

// Thin vertical fins on the front and back walls, every `spacing` units.
export function fins(b, w, d, y0, h, material, spacing) {
  for (let x = -w / 2 + spacing / 2; x < w / 2; x += spacing) {
    b.box(0.16, h, 0.3, x, y0, d / 2 + 0.15, material);
    b.box(0.16, h, 0.3, x, y0, -d / 2 - 0.15, material);
  }
}

// Horizontal bands around the building every `every` units of height.
export function bands(b, w, d, y0, h, every, material) {
  for (let y = y0 + every; y < y0 + h - 0.6; y += every) {
    b.box(w + 0.24, 0.28, d + 0.24, 0, y, 0, material);
  }
}

// The top of a tower. kind is one of: parapet, stepped, spire, slanted, garden, helipad, tank, plant.
// Returns how much height the top adds.
export function crown(b, kind, w, d, h, accent) {
  const m = b.materials;
  switch (kind) {
    case 'stepped':
      b.box(w * 0.76, 2.4, d * 0.76, 0, h, 0, accent);
      b.box(w * 0.5, 2, d * 0.5, 0, h + 2.4, 0, accent);
      antenna(b, 0, 0, h + 4.4, 4);
      return 4.4;
    case 'spire':
      b.box(w + 0.2, 0.6, d + 0.2, 0, h, 0, accent);
      b.mesh(pyramid(w * 0.82, d * 0.82, 6), accent, 0, h + 0.6, 0);
      antenna(b, 0, 0, h + 6.4, 9);
      return 6.6;
    case 'slanted':
      b.mesh(gableRoof(w + 0.2, d + 0.2, 3.2), accent, 0, h, 0);
      return 3.2;
    case 'garden': {
      b.box(w + 0.2, 0.7, d + 0.2, 0, h, 0, accent);
      b.box(w - 0.8, 0.4, d - 0.8, 0, h, 0, m.roofGarden);
      const trees = lite ? 2 : 4;
      for (let i = 0; i < trees; i++) {
        const x = (Math.random() - 0.5) * (w - 2.5);
        const z = (Math.random() - 0.5) * (d - 2.5);
        b.cylinder(0, 0.7, 1.8, x, h + 0.4, z, m.roofGarden, 6);
      }
      b.warmLight(-w / 2 + 0.8, h + 1.2, d / 2 - 0.8);
      b.warmLight(w / 2 - 0.8, h + 1.2, -d / 2 + 0.8);
      return 0.7;
    }
    case 'helipad': {
      const r = Math.min(w, d) * 0.42;
      b.box(w + 0.2, 0.6, d + 0.2, 0, h, 0, accent);
      b.cylinder(r, r, 0.12, 0, h + 0.6, 0, m.helipad, 24);
      b.panel(r * 1.1, r * 1.1, 0, h + 0.74, 0, m.helipadMark, 0, -Math.PI / 2);
      for (const [x, z] of [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
      ]) {
        b.redLight(x * 0.9, h + 0.9, z * 0.9);
      }
      return 0.8;
    }
    case 'tank':
      b.box(w + 0.2, 0.5, d + 0.2, 0, h, 0, accent);
      roofClutter(b, w, d, h + 0.5);
      return 2;
    case 'plant':
      b.box(w + 0.2, 0.6, d + 0.2, 0, h, 0, accent);
      b.box(w * 0.4, 3, d * 0.4, 0, h + 0.6, 0, m.darkMetal);
      antenna(b, 0, 0, h + 3.6, 6);
      return 3.6;
    default:
      // parapet
      b.box(w + 0.2, 0.8, d + 0.2, 0, h, 0, accent);
      return 0.8;
  }
}

// A wide, low base under a tower.
export function podium(b, w, d, height, wallMaterial) {
  b.box(w, height, d, 0, 0, 0, wallMaterial);
  b.box(w + 0.2, 0.3, d + 0.2, 0, height, 0, b.materials.roofLight);
}
