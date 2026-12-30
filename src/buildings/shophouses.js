// A row of narrow shophouses: each has its own colour and height, a shop at street
// level (open and lit, or shuttered), a shop sign, and string lights along the front.
import { pick } from './details.js';

const GROUND = 4;

export function buildShophouses(b) {
  const m = b.materials;
  const units = Math.random() < 0.5 ? 3 : 4;
  const w = 14;
  const d = 12;
  const unitWidth = w / units;
  let tallest = 0;
  for (let i = 0; i < units; i++) {
    const x = -w / 2 + unitWidth * (i + 0.5);
    const h = GROUND + 3.2 * (2 + ((Math.random() * 3) | 0));
    tallest = Math.max(tallest, h);
    b.box(unitWidth, GROUND, d, x, 0, 0, m.darkMetal);
    b.body(unitWidth - 0.05, h - GROUND, d, x, GROUND, 0, b.kit.next('shophouse', m.shophouse));
    const shopFront = Math.random() < 0.7 ? m.shopOpen : m.shopShut;
    b.panel(unitWidth - 0.6, 3.2, x, 1.7, d / 2 + 0.02, shopFront);
    b.panel(unitWidth - 0.4, 0.9, x, GROUND + 0.6, d / 2 + 0.03, pick(m.signs.shops));
  }
  b.stringLights(-w / 2, w / 2, GROUND - 0.1, d / 2 + 0.4, 28);
  return { w, d, h: tallest, wallAds: false, roofAds: false };
}
