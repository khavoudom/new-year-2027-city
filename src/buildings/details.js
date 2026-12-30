// Small details that make flat roofs and entrances look lived in.
import { lite } from '../config.js';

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
