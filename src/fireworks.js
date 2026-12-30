// Fireworks: rockets that climb and burst into particles, with a flash of light.
import { calm, low } from './config.js';

// Seconds between rockets in the New Year show, and in its last seconds, the big ending.
const SHOW_GAP = calm ? 1 : low ? 0.35 : 0.22;
const ENDING_GAP = calm ? 1 : low ? 0.22 : 0.13;
const ENDING = 6;
// The city lights up with a burst at most this often (seconds), so it doesn't flicker.
const FLASH_GAP = 0.4;

// sounds (optional) plays a whoosh at each launch and a bang at each burst.
export function createFireworks(scene, sounds = null) {
  // fireworks
  const MAX_PARTICLES = low ? 3000 : 9000;
  const particlePositions = new Float32Array(MAX_PARTICLES * 3),
    particleColors = new Float32Array(MAX_PARTICLES * 3);
  const particleVelocities = new Float32Array(MAX_PARTICLES * 3),
    particleLife = new Float32Array(MAX_PARTICLES),
    particleBaseColors = new Float32Array(MAX_PARTICLES * 3);
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      size: 1.3,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  particles.frustumCulled = false;
  scene.add(particles);
  for (let i = 0; i < MAX_PARTICLES; i++) particlePositions[i * 3 + 1] = -999;
  let nextParticle = 0;
  const rockets = [];
  const palette = [0xffc94a, 0xff5fa2, 0x7fd8ff, 0xb48cff, 0xffffff, 0x7dffb2, 0xff6b3d];
  const flash = new THREE.PointLight(0xffffff, 0, 320, 2);
  scene.add(flash);
  let lastFlash = -Infinity;
  function burst(p, hex, big) {
    const now = performance.now() / 1000;
    if (now - lastFlash >= FLASH_GAP) {
      lastFlash = now;
      flash.position.copy(p);
      flash.color.setHex(hex);
      flash.intensity = big ? 4.5 : 3;
    }
    if (sounds) sounds.burst(p, big);
    const c = new THREE.Color(hex),
      c2 = new THREE.Color(palette[(Math.random() * palette.length) | 0]);
    const n = low ? 80 : big ? 260 : 170,
      sp = big ? 1.15 : 0.8;
    for (let k = 0; k < n; k++) {
      const i = nextParticle;
      nextParticle = (nextParticle + 1) % MAX_PARTICLES;
      const u = Math.random() * 2 - 1,
        t = Math.random() * Math.PI * 2,
        s = Math.sqrt(1 - u * u),
        v = sp * (0.7 + Math.random() * 0.3);
      particlePositions[i * 3] = p.x;
      particlePositions[i * 3 + 1] = p.y;
      particlePositions[i * 3 + 2] = p.z;
      particleVelocities[i * 3] = s * Math.cos(t) * v;
      particleVelocities[i * 3 + 1] = u * v;
      particleVelocities[i * 3 + 2] = s * Math.sin(t) * v;
      const cc = k % 5 === 0 ? c2 : c;
      particleBaseColors[i * 3] = cc.r;
      particleBaseColors[i * 3 + 1] = cc.g;
      particleBaseColors[i * 3 + 2] = cc.b;
      particleLife[i] = 1;
    }
  }
  const rocketMat = new THREE.MeshBasicMaterial({
    color: 0xffe9b0,
    fog: false,
  });
  const rocketGeo = new THREE.SphereGeometry(0.5, 6, 6);
  function launch(x, z, h, big) {
    const mesh = new THREE.Mesh(rocketGeo, rocketMat);
    mesh.position.set(x, 2, z);
    scene.add(mesh);
    if (sounds) sounds.launch(mesh.position);
    rockets.push({
      m: mesh,
      ty: h || 70 + Math.random() * 50,
      hex: palette[(Math.random() * palette.length) | 0],
      big,
    });
  }
  function randLaunch(big) {
    const a = Math.random() * Math.PI * 2,
      r = 20 + Math.random() * 90;
    launch(Math.cos(a) * r, Math.sin(a) * r - 30, null, big);
  }
  function finale() {
    for (let i = 0; i < (low ? 10 : 30); i++) setTimeout(() => randLaunch(true), i * 180);
  }

  // the New Year show: rockets without a break for this many seconds
  let showEnds = 0;
  function startShow(seconds) {
    showEnds = performance.now() + seconds * 1000;
    launchTimer = 0;
  }

  // launch a rocket every so often, much more often in the last minute and in the show
  let launchTimer = 0;
  function autoLaunch(dt, near) {
    launchTimer -= dt;
    if (launchTimer > 0) return;
    const showLeft = (showEnds - performance.now()) / 1000;
    if (showLeft > 0) {
      randLaunch(Math.random() < 0.7);
      launchTimer = (showLeft < ENDING ? ENDING_GAP : SHOW_GAP) * (0.6 + Math.random() * 0.8);
    } else {
      randLaunch(false);
      launchTimer = calm ? 4 : near ? 0.4 : 1.6 + Math.random() * 1.5;
    }
  }
  function fadeFlash(dt) {
    flash.intensity = Math.max(0, flash.intensity - dt * 3.5);
  }

  // move rockets and particles
  function update(dt) {
    // rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.m.position.y += dt * (r.ty - r.m.position.y + 20) * 1.4;
      if (r.m.position.y >= r.ty - 1) {
        burst(r.m.position, r.hex, r.big);
        scene.remove(r.m);
        rockets.splice(i, 1);
      }
    }
    // particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (particleLife[i] <= 0) continue;
      particleVelocities[i * 3 + 1] -= dt * 0.35;
      particleVelocities[i * 3] *= 0.985;
      particleVelocities[i * 3 + 1] *= 0.985;
      particleVelocities[i * 3 + 2] *= 0.985;
      particlePositions[i * 3] += particleVelocities[i * 3] * dt * 60 * 0.5;
      particlePositions[i * 3 + 1] += particleVelocities[i * 3 + 1] * dt * 60 * 0.5;
      particlePositions[i * 3 + 2] += particleVelocities[i * 3 + 2] * dt * 60 * 0.5;
      particleLife[i] -= dt * 0.45;
      const l = Math.max(particleLife[i], 0) * (0.7 + Math.random() * 0.3);
      particleColors[i * 3] = particleBaseColors[i * 3] * l;
      particleColors[i * 3 + 1] = particleBaseColors[i * 3 + 1] * l;
      particleColors[i * 3 + 2] = particleBaseColors[i * 3 + 2] * l;
      if (particleLife[i] <= 0) particlePositions[i * 3 + 1] = -999;
    }
    particleGeometry.attributes.position.needsUpdate = true;
    particleGeometry.attributes.color.needsUpdate = true;
  }
  return {
    launch,
    randLaunch,
    finale,
    startShow,
    autoLaunch,
    fadeFlash,
    update,
  };
}
