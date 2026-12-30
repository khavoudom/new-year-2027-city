// The surface of the landmark tower: purple panels with thin seams between them,
// a lighter band every few floors and rows of small warm lights, so the tower
// doesn't look like one flat purple pillar up close.
import { lite } from './config.js';

const FACES = 8; // the tower has eight sides
const BANDS = 18; // lighter bands up the tower

function drawPanels(ctx, width, height) {
  const face = width / FACES;
  ctx.fillStyle = '#2a2350';
  ctx.fillRect(0, 0, width, height);
  // a soft lighter strip down the middle of each side
  for (let f = 0; f < FACES; f++) {
    const gradient = ctx.createLinearGradient(f * face, 0, (f + 1) * face, 0);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.5, 'rgba(160,140,230,0.18)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(f * face, 0, face, height);
  }
  // seams between the sides
  ctx.fillStyle = 'rgba(10,6,30,0.8)';
  for (let f = 0; f < FACES; f++) ctx.fillRect(f * face, 0, 2, height);
  // bands
  ctx.fillStyle = 'rgba(190,170,255,0.25)';
  for (let b = 1; b < BANDS; b++) ctx.fillRect(0, (b * height) / BANDS, width, 3);
}

function drawLights(ctx, width, height) {
  const face = width / FACES;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  // a faint glow over the whole tower, as before
  ctx.fillStyle = '#3a1d66';
  ctx.fillRect(0, 0, width, height);
  // the bands glow a little brighter
  ctx.fillStyle = '#7a52c8';
  for (let b = 1; b < BANDS; b++) ctx.fillRect(0, (b * height) / BANDS, width, 3);
  // two columns of small warm lights on each side, between the bands
  ctx.fillStyle = '#ffd27a';
  const rowGap = height / BANDS;
  for (let f = 0; f < FACES; f++) {
    for (let b = 0; b < BANDS; b++) {
      for (const column of [0.33, 0.67]) {
        if (Math.random() < 0.25) continue;
        ctx.fillRect(f * face + face * column - 2, b * rowGap + rowGap * 0.45, 4, 6);
      }
    }
  }
}

function makeTexture(draw, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = lite ? 2 : 4;
  return texture;
}

export function createTowerMaterial() {
  const width = lite ? 256 : 512;
  const height = lite ? 512 : 1024;
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeTexture(drawPanels, width, height),
    emissive: 0xffffff,
    emissiveMap: makeTexture(drawLights, width, height),
    emissiveIntensity: 0.6,
    roughness: 0.5,
  });
}
