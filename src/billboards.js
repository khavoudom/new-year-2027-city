// Screens and posters: flat on building walls facing the plaza, a few
// two-sided rooftop billboards, and two-sided street billboards next to lamps.
import { adDefs, AW, AH } from './ads/adContent.js';
import { drawAd } from './ads/drawAd.js';

export function createBillboards(scene, bldgs, lampSpots) {
  const digitalScreens = [],
    posterTex = [];
  for (let k = 0; k < 6; k++) {
    const canvas = document.createElement('canvas');
    canvas.width = AW;
    canvas.height = AH;
    const tex = new THREE.CanvasTexture(canvas);
    digitalScreens.push({
      x: canvas.getContext('2d'),
      tex,
      k,
      off: k * 2.3,
    });
  }
  adDefs.forEach((d, k) => {
    const canvas = document.createElement('canvas');
    canvas.width = AW;
    canvas.height = AH;
    drawAd(canvas.getContext('2d'), d, k, 0, false);
    posterTex.push(new THREE.CanvasTexture(canvas));
  });
  const digiMats = digitalScreens.map(
    (o) =>
      new THREE.MeshBasicMaterial({
        map: o.tex,
      }),
  );
  const posterMats = posterTex.map(
    (t) =>
      new THREE.MeshStandardMaterial({
        map: t,
        emissive: 0xffffff,
        emissiveMap: t,
        emissiveIntensity: 0.75,
        roughness: 0.8,
      }),
  );
  const adMat = (digital) =>
    digital
      ? digiMats[(Math.random() * digiMats.length) | 0]
      : posterMats[(Math.random() * posterMats.length) | 0];
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x22252e,
    metalness: 0.6,
    roughness: 0.4,
  });
  const AD_CENTER = new THREE.Vector3(0, 0, -10);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    metalness: 0.3,
    roughness: 0.35,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0aa,
    metalness: 0.9,
    roughness: 0.25,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x99ccff,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  function adBoard(w, h, digital, pos, look, wall) {
    const group = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), adMat(digital));
    face.position.z = 0.27;
    group.add(face);
    // cabinet with a thin bezel, like a real LED panel or a lightbox
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.5),
      digital ? bezelMat : frameMat,
    );
    group.add(cabinet);
    for (const [sx, sy, ww, hh] of [
      [0, h / 2 + 0.27, w + 0.6, 0.06],
      [0, -h / 2 - 0.27, w + 0.6, 0.06],
      [w / 2 + 0.27, 0, 0.06, h + 0.6],
      [-w / 2 - 0.27, 0, 0.06, h + 0.6],
    ]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.55), rimMat);
      r.position.set(sx, sy, 0);
      group.add(r);
    }
    if (digital) {
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, h * 1.35), glowMat);
      glow.position.z = 0.2;
      group.add(glow);
    } else {
      // lamps on arms that light the poster from above
      for (let k = -1; k <= 1; k += 2) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.9), rimMat);
        arm.position.set(k * w * 0.3, h / 2 + 0.35, 0.6);
        group.add(arm);
        const lamp = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.18, 0.25),
          new THREE.MeshBasicMaterial({
            color: 0xfff2c8,
          }),
        );
        lamp.position.set(k * w * 0.3, h / 2 + 0.32, 1.05);
        group.add(lamp);
      }
    }
    if (wall) {
      // steel brackets that hold the panel off the wall
      for (const bx of [-w * 0.35, w * 0.35])
        for (const by of [-h * 0.3, h * 0.3]) {
          const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.8), rimMat);
          bracket.position.set(bx, by, -0.6);
          group.add(bracket);
        }
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h * 0.8, 4), bezelMat);
      cable.position.set(w / 2 - 0.2, -h * 0.7, -0.35);
      group.add(cable);
    }
    group.position.copy(pos);
    group.lookAt(look);
    scene.add(group);
    return group;
  }
  const adLights = [];
  // pick the building face that looks most toward the plaza, so a sign sits flat on the wall
  function wallFace(b, toPlaza) {
    const want = Math.atan2(toPlaza.x, toPlaza.z);
    let best = null;
    if (!b.round) {
      [
        [0, b.d / 2, b.w],
        [Math.PI / 2, b.w / 2, b.d],
        [Math.PI, b.d / 2, b.w],
        [-Math.PI / 2, b.w / 2, b.d],
      ].forEach(([a, dist, width]) => {
        const ang = a + b.ry,
          sc = Math.cos(ang - want);
        if (!best || sc > best.sc)
          best = {
            sc,
            ang,
            dist,
            width,
          };
      });
    } else if (b.n >= 20) {
      best = {
        sc: 1,
        ang: want,
        dist: b.w * 0.55,
        width: b.w * 0.55,
      };
    } else {
      const r = b.w * 0.55,
        n = b.n;
      for (let k = 0; k < n; k++) {
        const ang = ((k + 0.5) * 2 * Math.PI) / n + b.ry,
          sc = Math.cos(ang - want);
        if (!best || sc > best.sc)
          best = {
            sc,
            ang,
            dist: r * Math.cos(Math.PI / n),
            width: 2 * r * Math.sin(Math.PI / n),
          };
      }
    }
    return best;
  }
  bldgs.forEach((b) => {
    if (b.h < 20 || b.noAds) return;
    const r = Math.random();
    const toPlaza = AD_CENTER.clone()
      .sub(new THREE.Vector3(b.x, 0, b.z))
      .setY(0)
      .normalize();
    if (r < 0.2) {
      // sign fixed flat on the wall that faces the plaza
      if (b.noWallAds) return;
      const face = wallFace(b, toPlaza);
      if (face.width < 5) return;
      const digital = Math.random() < 0.45,
        w = Math.min(face.width * 0.8, 9),
        h = w * 0.5;
      const normal = new THREE.Vector3(Math.sin(face.ang), 0, Math.cos(face.ang));
      const y = Math.min(b.h - h / 2 - 2, Math.max(7, b.h * (0.5 + Math.random() * 0.2)));
      const pos = new THREE.Vector3(
        b.x + normal.x * (face.dist + 1.05),
        y,
        b.z + normal.z * (face.dist + 1.05),
      );
      adBoard(w, h, digital, pos, pos.clone().add(normal), true);
    } else if (r < 0.27) {
      // a few rooftop billboards on two legs
      if (b.noRoofAds) return;
      const digital = Math.random() < 0.5,
        w = Math.min(10, Math.max(6, b.w)),
        h = w * 0.5,
        y = b.h + h / 2 + 2;
      const pos = new THREE.Vector3(b.x, y, b.z);
      adBoard(w, h, digital, pos, pos.clone().add(toPlaza));
      const back = pos.clone().addScaledVector(toPlaza, -0.62);
      adBoard(w, h, Math.random() < 0.5, back, back.clone().sub(toPlaza));
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.4, 6), frameMat);
        const side = new THREE.Vector3(-toPlaza.z, 0, toPlaza.x).multiplyScalar(s * w * 0.35);
        leg.position.set(b.x + side.x, b.h + 1.2, b.z + side.z);
        scene.add(leg);
      }
      if (!digital)
        for (let k = 0; k < 4; k++) {
          const side = new THREE.Vector3(-toPlaza.z, 0, toPlaza.x).multiplyScalar(
            (k / 3 - 0.5) * w * 0.8,
          );
          adLights.push(
            b.x + side.x + toPlaza.x * 0.8,
            y + h / 2 + 0.4,
            b.z + side.z + toPlaza.z * 0.8,
          );
        }
    }
  });
  // freestanding street billboards, printed on both sides
  lampSpots.forEach(([lx, lz], i) => {
    if (i % 11 !== 4) return;
    const along = Math.random() < 0.5,
      pos = new THREE.Vector3(lx + (along ? 3 : 0), 7, lz + (along ? 0 : 3));
    const dir = along ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    adBoard(6, 3, false, pos, pos.clone().add(dir));
    adBoard(
      6,
      3,
      Math.random() < 0.4,
      pos.clone().addScaledVector(dir, -0.62),
      pos.clone().sub(dir),
    );
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.5, 8), frameMat);
    pole.position.set(pos.x, 2.75, pos.z).addScaledVector(dir, -0.22);
    scene.add(pole);
  });
  if (adLights.length) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(adLights), 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xfff2c8,
          size: 0.8,
        }),
      ),
    );
  }
  let screenTimer = 0;
  // redraw the digital screens a few times a second, each one cycling through the ads
  function updateScreens(t, dt) {
    screenTimer -= dt;
    if (screenTimer > 0) return;
    screenTimer = 0.12;
    digitalScreens.forEach((o) => {
      const n = adDefs.length,
        idx = (Math.floor((t + o.off) / 6) + o.k * 3) % n;
      drawAd(o.x, adDefs[idx], idx, t + o.off, true);
      o.tex.needsUpdate = true;
    });
  }
  return {
    updateScreens,
    frameMat,
  };
}
