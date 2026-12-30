// A city garden: lawn with stone paths, flower beds, round trees, benches, lamps,
// and a fountain whose water jets are animated.
import { lite } from '../config.js';
import { roundTree } from './trees.js';

const FLOWER_COLORS = [0xff5fa2, 0xffd34d, 0xff7a3a, 0xffffff];
const JET_TOP = 2.75;
const WATER_LEVEL = 0.72;

export function buildGarden(b, m, scene) {
  const s = 15.2;
  b.box(s, 0.1, s, 0, 0, 0, m.lawn);
  b.box(s, 0.12, 1.6, 0, 0, 0, m.stonePath);
  b.box(1.6, 0.12, s, 0, 0, 0, m.stonePath);
  b.cylinder(4.2, 4.2, 0.13, 0, 0, 0, m.stonePath, 32);

  // fountain: basin, water and a column with a bowl on top
  b.cylinder(3.2, 3.4, 0.75, 0, 0, 0, m.stonePath, 32);
  b.cylinder(2.95, 2.95, 0.62, 0, 0.1, 0, m.water, 32);
  b.cylinder(0.35, 0.45, 2.2, 0, 0, 0, m.stonePath, 12);
  b.cylinder(1.1, 0.4, 0.4, 0, 2.2, 0, m.stonePath, 16);

  // trees in the four corners of the lawn
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      roundTree(b, m, sx * 5.2, 0.1, sz * 5.2, 1);
      roundTree(b, m, sx * 6.5, 0.1, sz * 2.6, 0.7);
      roundTree(b, m, sx * 2.6, 0.1, sz * 6.5, 0.7);
    }
  }

  // flower beds along the paths, with coloured flowers
  const color = new THREE.Color();
  for (const [x, z, w, d] of [
    [5.8, 1.3, 3, 0.6],
    [-5.8, 1.3, 3, 0.6],
    [5.8, -1.3, 3, 0.6],
    [-5.8, -1.3, 3, 0.6],
    [1.3, 5.8, 0.6, 3],
    [-1.3, 5.8, 0.6, 3],
    [1.3, -5.8, 0.6, 3],
    [-1.3, -5.8, 0.6, 3],
  ]) {
    b.box(w, 0.3, d, x, 0.1, z, m.flowerBed);
    for (let k = 0; k < 6; k++) {
      color.setHex(FLOWER_COLORS[k % FLOWER_COLORS.length]);
      b.dot(
        x + (Math.random() - 0.5) * (w - 0.2),
        0.48,
        z + (Math.random() - 0.5) * (d - 0.2),
        color,
      );
    }
  }

  // benches facing the fountain
  b.box(1.6, 0.45, 0.5, 2.4, 0.1, 4.6, m.bench);
  b.box(1.6, 0.45, 0.5, -2.4, 0.1, -4.6, m.bench);
  b.box(0.5, 0.45, 1.6, 4.6, 0.1, -2.4, m.bench);
  b.box(0.5, 0.45, 1.6, -4.6, 0.1, 2.4, m.bench);

  // lamps
  for (const [x, z] of [
    [1.3, 7],
    [-1.3, -7],
    [7, -1.3],
    [-7, 1.3],
    [3, 3],
    [-3, -3],
  ]) {
    b.cylinder(0.06, 0.08, 3, x, 0.1, z, b.materials.darkMetal, 6);
    b.warmLight(x, 3.2, z);
  }

  // water jets: droplets that fly from the bowl and fall back into the basin
  const count = lite ? 90 : 180;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const angles = new Float32Array(count);
  const reach = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    phases[i] = Math.random();
    angles[i] = Math.random() * Math.PI * 2;
    reach[i] = i % 5 === 0 ? 0.15 : 2.2 + Math.random() * 0.5;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const jets = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0x9ad8ff,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  jets.frustumCulled = false;
  scene.add(jets);
  const centre = b.toWorld(0, 0, 0).clone();

  const update = (t) => {
    for (let i = 0; i < count; i++) {
      const p = (t * 0.55 + phases[i]) % 1;
      const r = reach[i] * p;
      // straight-up jets (small reach) rise higher before falling
      const rise = reach[i] < 1 ? 5.5 : 2.4;
      const y = JET_TOP + rise * p - (rise + JET_TOP - WATER_LEVEL) * p * p;
      positions[i * 3] = centre.x + Math.cos(angles[i]) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = centre.z + Math.sin(angles[i]) * r;
    }
    geometry.attributes.position.needsUpdate = true;
  };
  update(0);
  return { size: { w: s, d: s, h: 3 }, update };
}
