// Buildings with different footprints and window light colours.
// Returns the empty lots used as parks and the list of buildings,
// which trees and billboards use to find free space and walls.
import { CANAL_X } from './config.js';

// window textures: each building gets its own light colour
const lightHues = [
  [0, 0, 95],
  [45, 90, 65],
  [190, 90, 65],
  [320, 85, 70],
  [270, 80, 72],
  [140, 70, 62],
  [25, 95, 60],
  [210, 30, 85],
];
function windowTex([h, sat, l]) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c1030';
  ctx.fillRect(0, 0, 64, 128);
  const pattern = (Math.random() * 3) | 0;
  for (let y = 4; y < 128; y += 8)
    for (let i = 4; i < 64; i += 8) {
      if (Math.random() < 0.5 + pattern * 0.12) {
        ctx.fillStyle = `hsl(${h},${sat}%,${l - 10 + Math.random() * 20}%)`;
        if (pattern === 1) ctx.fillRect(i - 2, y, 8, 4);
        else if (pattern === 2) ctx.fillRect(i, y - 2, 3, 7);
        else ctx.fillRect(i, y, 4, 5);
      }
    }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
export function createBuildings(scene) {
  const windowTextures = lightHues.flatMap((c) => [windowTex(c), windowTex(c)]);
  // buildings: different footprints (square, diamond, round, hex, octagon, pentagon) and light colours
  const parks = [],
    bldgs = [];
  const shapes = [null, 4, 5, 6, 8, 24];
  const geometries = shapes.map((n) =>
    n ? new THREE.CylinderGeometry(0.5, 0.5, 1, n) : new THREE.BoxGeometry(1, 1, 1),
  );
  const bodyCols = [0x1a1f3d, 0x2b1d3f, 0x14283a, 0x2e2a24, 0x1d2b2b, 0x33213a, 0x202a44];
  function building(x, z, w, d, h) {
    const k = (Math.random() * geometries.length) | 0,
      round = k > 0;
    const t = windowTextures[(Math.random() * windowTextures.length) | 0].clone();
    t.needsUpdate = true;
    t.repeat.set(Math.max(1, (round ? w * 2 : w) / 6), Math.max(1, h / 10));
    const material = new THREE.MeshStandardMaterial({
      color: bodyCols[(Math.random() * bodyCols.length) | 0],
      emissive: 0xffffff,
      emissiveMap: t,
      emissiveIntensity: 0.85 + Math.random() * 0.45,
      roughness: 0.4 + Math.random() * 0.5,
      metalness: Math.random() * 0.4,
    });
    const mesh = new THREE.Mesh(geometries[k], material);
    mesh.scale.set(round ? w * 1.1 : w, h, round ? w * 1.1 : d);
    mesh.position.set(x, h / 2, z);
    mesh.rotation.y = Math.random() * Math.PI;
    scene.add(mesh);
    bldgs.push({
      x,
      z,
      w,
      d,
      h,
      round,
      ry: mesh.rotation.y,
      n: shapes[k],
    });
  }
  for (let gx = -6; gx <= 6; gx++)
    for (let gz = -6; gz <= 6; gz++) {
      const x = gx * 22,
        z = gz * 22;
      const dist = Math.hypot(x, z);
      if (dist < 46) continue;
      if (z > -90 && z < -50) continue;
      if (Math.abs(x - CANAL_X) < 14) continue;
      if (Math.random() < 0.15) {
        parks.push([x, z]);
        continue;
      }
      const h = 10 + Math.random() * (dist < 90 ? 55 : 30) + (Math.random() < 0.08 ? 50 : 0);
      building(
        x + (Math.random() - 0.5) * 4,
        z + (Math.random() - 0.5) * 4,
        8 + Math.random() * 8,
        8 + Math.random() * 8,
        h,
      );
    }
  return {
    parks,
    bldgs,
  };
}
