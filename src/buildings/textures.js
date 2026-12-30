// Canvas textures for buildings: window facades, signs, awnings and screens.
import { lite } from '../config.js';

// Facade canvases hold a grid of 16 window bays by 16 floors (see TILE_W and TILE_H in
// geometry.js). The texture repeats across the wall, so a small canvas is enough.
const FACADE_PX = 128;
const GRID = 16;

// How brightly walls glow at night (0 = only lit windows glow).
const WALL_GLOW = 0.16;

// Signs are drawn at half size on phones to save memory.
const SIGN_SCALE = lite ? 0.5 : 1;

function newCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function repeating(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // fine window grids seen at an angle stay sharp instead of shimmering
  texture.anisotropy = lite ? 4 : 8;
  return texture;
}

// Two matching textures for a wall of windows:
// map: the wall colour with dark glass, emissiveMap: black with the lit windows.
// look comes from facadeStyles.js: wall and glass colours, window shape, lit colours,
// how many windows are lit, an optional frame colour and a solid band every few floors.
export function facadeTextures({ wall, glass, shape, lit, litRatio, frame = null, bandEvery = 0 }) {
  const size = FACADE_PX;
  const cell = size / GRID;
  const albedo = newCanvas(size, size);
  const glow = newCanvas(size, size);
  const a = albedo.getContext('2d');
  const g = glow.getContext('2d');
  a.fillStyle = wall;
  a.fillRect(0, 0, size, size);
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  // a faint glow of the wall colour, as if lit by the city around it
  g.fillStyle = wall;
  g.globalAlpha = WALL_GLOW;
  g.fillRect(0, 0, size, size);
  g.globalAlpha = 1;

  for (let floor = 0; floor < GRID; floor++) {
    // a solid band of wall every few floors, with no windows
    if (bandEvery && floor % bandEvery === bandEvery - 1) {
      a.fillStyle = 'rgba(0,0,0,.25)';
      a.fillRect(0, floor * cell, size, cell);
      continue;
    }
    // floor slab line
    a.fillStyle = 'rgba(0,0,0,.18)';
    a.fillRect(0, floor * cell, size, 1);
    for (let bay = 0; bay < GRID; bay++) {
      const x = Math.round(bay * cell + shape.x * cell);
      const y = Math.round(floor * cell + shape.y * cell);
      const w = Math.max(1, Math.round(shape.w * cell));
      const h = Math.max(1, Math.round(shape.h * cell));
      a.fillStyle = glass;
      a.fillRect(x, y, w, h);
      if (Math.random() < litRatio) {
        g.fillStyle = lit[(Math.random() * lit.length) | 0];
        g.globalAlpha = 0.7 + Math.random() * 0.3;
        g.fillRect(x, y, w, h);
        g.globalAlpha = 1;
      }
    }
  }
  if (frame) {
    // thin frames between the windows
    a.fillStyle = frame;
    for (let i = 0; i < GRID; i++) a.fillRect(Math.round(i * cell), 0, 1, size);
  }
  return { map: repeating(albedo), emissiveMap: repeating(glow) };
}

// A lit LED sign: coloured letters on a dark panel with a thin glowing border.
export function ledSignTexture(text, background, color, fullWidth = 256, fullHeight = 64) {
  const width = Math.round(fullWidth * SIGN_SCALE);
  const height = Math.round(fullHeight * SIGN_SCALE);
  const canvas = newCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, width - 6, height - 6);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(height * 0.5)}px "Big Shoulders Display", Impact, sans-serif`;
  const textWidth = ctx.measureText(text).width;
  const maxWidth = width - 20;
  ctx.save();
  ctx.translate(width / 2, height / 2 + 2);
  if (textWidth > maxWidth) ctx.scale(maxWidth / textWidth, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
  return new THREE.CanvasTexture(canvas);
}

// A lit sign with text, such as "HOTEL" or "MUSEUM".
export function signTexture(text, background, color, fullWidth = 256, fullHeight = 64) {
  const width = Math.round(fullWidth * SIGN_SCALE);
  const height = Math.round(fullHeight * SIGN_SCALE);
  const canvas = newCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(height * 0.62)}px "Big Shoulders Display", Impact, sans-serif`;
  const textWidth = ctx.measureText(text).width;
  const maxWidth = width - 16;
  ctx.save();
  ctx.translate(width / 2, height / 2 + 2);
  if (textWidth > maxWidth) ctx.scale(maxWidth / textWidth, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
  return new THREE.CanvasTexture(canvas);
}

// Red cross on white for the hospital.
export function crossTexture() {
  const canvas = newCanvas(64, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#d9302c';
  ctx.fillRect(24, 8, 16, 48);
  ctx.fillRect(8, 24, 48, 16);
  return new THREE.CanvasTexture(canvas);
}

// Red and white stripes for awnings.
export function stripeTexture(colorA, colorB) {
  const canvas = newCanvas(64, 8);
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    ctx.fillRect(i * 8, 0, 8, 8);
  }
  return repeating(canvas);
}

// Shop fronts at street level: lit glass with goods inside, or a closed metal shutter.
export function shopFrontTexture(open) {
  const canvas = newCanvas(64, 32);
  const ctx = canvas.getContext('2d');
  if (open) {
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = 'rgba(120,70,30,.45)';
    for (let i = 0; i < 6; i++) ctx.fillRect(4 + i * 10, 12 + (i % 2) * 4, 6, 20);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(0, 0, 64, 3);
  } else {
    ctx.fillStyle = '#7a7d86';
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = '#5e616a';
    for (let y = 0; y < 32; y += 3) ctx.fillRect(0, y, 64, 1);
  }
  return new THREE.CanvasTexture(canvas);
}

// The big LED wall on the shopping mall.
export function ledWallTexture() {
  const canvas = newCanvas(256, 96);
  const ctx = canvas.getContext('2d');
  const panels = ['#ff5fa2', '#7fd8ff', '#ffd34d'];
  panels.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(4 + i * 84, 4, 80, 88);
  });
  ctx.fillStyle = '#1a1033';
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Big Shoulders Display", Impact, sans-serif';
  ctx.fillText('SALE', 44, 58);
  ctx.fillText('2027', 128, 58);
  ctx.fillText('NEW', 212, 58);
  return new THREE.CanvasTexture(canvas);
}

// White clock face for the school tower.
export function clockTexture() {
  const canvas = newCanvas(64, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b8743a';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#fffbe8';
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(32, 14);
  ctx.moveTo(32, 32);
  ctx.lineTo(44, 32);
  ctx.stroke();
  return new THREE.CanvasTexture(canvas);
}

// Cambodian flag: blue, red with a white temple, blue.
export function flagTexture() {
  const canvas = newCanvas(96, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#032ea1';
  ctx.fillRect(0, 0, 96, 64);
  ctx.fillStyle = '#e00025';
  ctx.fillRect(0, 16, 96, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(30, 38, 36, 5);
  ctx.fillRect(34, 30, 6, 8);
  ctx.fillRect(45, 26, 6, 12);
  ctx.fillRect(56, 30, 6, 8);
  ctx.beginPath();
  ctx.moveTo(44, 26);
  ctx.lineTo(48, 18);
  ctx.lineTo(52, 26);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}
