// The ground, the round plaza in the middle with its lamps, and the
// string of coloured lights around it.
import { lite } from './config.js';

export function createPlaza(scene) {
  // ground + plaza
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(800, 800),
    new THREE.MeshStandardMaterial({
      color: 0x14182e,
      roughness: 0.95,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const plazaTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (lite) {
      canvas.width = canvas.height = 512;
      ctx.scale(0.5, 0.5);
    }
    ctx.fillStyle = '#4a4658';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let r = 20; r < 512; r += 26) {
      ctx.strokeStyle = r % 52 < 26 ? '#5d586c' : '#3b3848';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(512, 512, r, 0, 7);
      ctx.stroke();
      const n = Math.floor(r / 6);
      ctx.strokeStyle = '#2f2c3a';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(512 + Math.cos(a) * (r - 13), 512 + Math.sin(a) * (r - 13));
        ctx.lineTo(512 + Math.cos(a) * (r + 13), 512 + Math.sin(a) * (r + 13));
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#c9a24a';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(512, 512);
      ctx.rotate(a);
      ctx.fillRect(-4, 60, 8, 420);
      ctx.restore();
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  })();
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(34, 64),
    new THREE.MeshStandardMaterial({
      map: plazaTex,
      roughness: 0.7,
    }),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.05;
  scene.add(plaza);
  // a few real lights: warm lamps over the plaza and the tower's glow
  (lite
    ? [
        [0, 9, -4],
        [0, 9, -22],
      ]
    : [
        [-18, 7, -6],
        [18, 7, -6],
        [0, 7, 18],
        [0, 9, -22],
      ]
  ).forEach(([x, y, z]) => {
    const light = new THREE.PointLight(0xffc27a, 2.6, 60, 2);
    light.position.set(x, y, z);
    scene.add(light);
  });
  {
    const light = new THREE.PointLight(0xffb347, 2, 90, 2);
    light.position.set(0, 45, -24);
    scene.add(light);
  }
}
export function createPlazaStringLights(scene) {
  // string lights around plaza
  {
    const n = 120,
      geometry = new THREE.BufferGeometry(),
      positions = new Float32Array(n * 3),
      colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        r = 33;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 4 + Math.sin(i * 0.5) * 0.6;
      positions[i * 3 + 2] = Math.sin(a) * r;
      const col = new THREE.Color().setHSL((i % 3) / 3, 1, 0.6);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          size: 0.9,
          vertexColors: true,
        }),
      ),
    );
  }
}
