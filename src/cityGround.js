// The city ground texture: asphalt roads with markings, sidewalks and parks,
// plus a glow map so only the ground under street lamps is lit.
import { lite, CANAL_X, GS, roadXs } from './config.js';

export function createCityGround(scene, parks) {
  // city ground: asphalt roads with markings, sidewalks, parks and pools of lamplight
  const PX = lite ? 3.2 : 6.4;
  const groundTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = GS * PX;
    const ctx = canvas.getContext('2d');
    const size = canvas.width,
      toPx = (v) => (v + GS / 2) * PX;
    ctx.fillStyle = '#23252f';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = Math.random() < 0.5 ? '#272a35' : '#1f212a';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    // blocks: sidewalk with curb and paving joints
    for (let gx = -7; gx <= 7; gx++)
      for (let gz = -7; gz <= 7; gz++) {
        const cx = gx * 22,
          cz = gz * 22;
        ctx.fillStyle = '#8a8578';
        ctx.fillRect(toPx(cx - 9), toPx(cz - 9), 18 * PX, 18 * PX);
        ctx.fillStyle = '#6e6a60';
        ctx.fillRect(toPx(cx - 7.6), toPx(cz - 7.6), 15.2 * PX, 15.2 * PX);
        ctx.strokeStyle = 'rgba(40,38,34,.5)';
        ctx.lineWidth = 1;
        for (let k = -9; k <= 9; k += 1.5) {
          ctx.beginPath();
          ctx.moveTo(toPx(cx + k), toPx(cz - 9));
          ctx.lineTo(toPx(cx + k), toPx(cz - 7.6));
          ctx.moveTo(toPx(cx + k), toPx(cz + 7.6));
          ctx.lineTo(toPx(cx + k), toPx(cz + 9));
          ctx.moveTo(toPx(cx - 9), toPx(cz + k));
          ctx.lineTo(toPx(cx - 7.6), toPx(cz + k));
          ctx.moveTo(toPx(cx + 7.6), toPx(cz + k));
          ctx.lineTo(toPx(cx + 9), toPx(cz + k));
          ctx.stroke();
        }
      }
    // parks
    parks.forEach(([px, pz]) => {
      ctx.fillStyle = '#2f5a32';
      ctx.fillRect(toPx(px - 7.6), toPx(pz - 7.6), 15.2 * PX, 15.2 * PX);
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? '#3a6b3b' : '#264a28';
        ctx.fillRect(
          toPx(px - 7.6) + Math.random() * 15.2 * PX,
          toPx(pz - 7.6) + Math.random() * 15.2 * PX,
          3,
          3,
        );
      }
      ctx.strokeStyle = '#a8977a';
      ctx.lineWidth = PX * 1.2;
      ctx.beginPath();
      ctx.moveTo(toPx(px - 7.6), toPx(pz));
      ctx.lineTo(toPx(px + 7.6), toPx(pz));
      ctx.moveTo(toPx(px), toPx(pz - 7.6));
      ctx.lineTo(toPx(px), toPx(pz + 7.6));
      ctx.stroke();
    });
    // lane markings and crosswalks
    roadXs.forEach((r) => {
      ctx.strokeStyle = '#d9b23a';
      ctx.lineWidth = 2;
      ctx.setLineDash([PX * 2, PX * 2]);
      ctx.beginPath();
      ctx.moveTo(toPx(r), 0);
      ctx.lineTo(toPx(r), size);
      ctx.moveTo(0, toPx(r));
      ctx.lineTo(size, toPx(r));
      ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.fillStyle = 'rgba(230,230,230,.75)';
    roadXs.forEach((a) =>
      roadXs.forEach((b) => {
        for (let k = -1.6; k <= 1.6; k += 0.8) {
          ctx.fillRect(toPx(a + k) - 2, toPx(b - 3.6), 4, PX * 1.2);
          ctx.fillRect(toPx(b - 3.6), toPx(a + k) - 2, PX * 1.2, 4);
          ctx.fillRect(toPx(a + k) - 2, toPx(b + 2.4), 4, PX * 1.2);
          ctx.fillRect(toPx(b + 2.4), toPx(a + k) - 2, PX * 1.2, 4);
        }
      }),
    );
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  })();
  // glow map: light only where a street lamp shines, everything else stays dark
  const glowTex = (() => {
    const glowSize = lite ? 512 : 1024,
      canvas = document.createElement('canvas');
    canvas.width = canvas.height = glowSize;
    const ctx = canvas.getContext('2d'),
      toGlowPx = (v) => ((v + GS / 2) * glowSize) / GS;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, glowSize, glowSize);
    roadXs.forEach((a) =>
      roadXs.forEach((b) => {
        if (!(Math.abs(b + 70) > 18 && Math.abs(a - CANAL_X) > 9 && Math.hypot(a, b) > 36)) return;
        const gradient = ctx.createRadialGradient(
          toGlowPx(a + 2.6),
          toGlowPx(b + 2.6),
          0,
          toGlowPx(a + 2.6),
          toGlowPx(b + 2.6),
          toGlowPx(9) - toGlowPx(0),
        );
        gradient.addColorStop(0, 'rgba(255,196,120,.95)');
        gradient.addColorStop(0.45, 'rgba(255,170,90,.35)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(
          toGlowPx(a - 7),
          toGlowPx(b - 7),
          toGlowPx(19) - toGlowPx(0),
          toGlowPx(19) - toGlowPx(0),
        );
      }),
    );
    return new THREE.CanvasTexture(canvas);
  })();
  const cityGround = new THREE.Mesh(
    new THREE.PlaneGeometry(GS, GS),
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.85,
      emissive: 0xffffff,
      emissiveMap: glowTex,
      emissiveIntensity: 1.1,
    }),
  );
  cityGround.rotation.x = -Math.PI / 2;
  cityGround.position.y = 0.02;
  scene.add(cityGround);
}
