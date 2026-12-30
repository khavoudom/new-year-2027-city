// The river, the canal, the curved bridges over them and the floating lanterns.
import {

  CANAL_X,
  RIVER_BRIDGES,
  CANAL_BRIDGES,
  RB_HALF,
  RB_RISE,
  CB_HALF,
  CB_RISE,
  curveY,
} from './config.js';
export function createWater(scene) {
  // river
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(800, 34),
    new THREE.MeshStandardMaterial({
      color: 0x0b1d4a,
      roughness: 0.15,
      metalness: 0.6,
      emissive: 0x02050f,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.08, -70);
  scene.add(river);
  // canal on the left side with glowing banks
  const canal = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 800),
    new THREE.MeshStandardMaterial({
      color: 0x0d2a5c,
      roughness: 0.1,
      metalness: 0.7,
      emissive: 0x030818,
    }),
  );
  canal.rotation.x = -Math.PI / 2;
  canal.position.set(CANAL_X, 0.09, 0);
  scene.add(canal);
  {
    const n = 300,
      geometry = new THREE.BufferGeometry(),
      positions = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      positions[i * 3] = CANAL_X + side * 8.6;
      positions[i * 3 + 1] = 1.2;
      positions[i * 3 + 2] = -400 + ((i >> 1) * 800) / (n / 2);
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xffd98a,
          size: 0.8,
        }),
      ),
    );
  }
  // bridges: each one carries a road across the water on a curved deck that rises from bank to bank
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x4a4658,
    roughness: 0.7,
  });
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0xc9b28a,
    metalness: 0.4,
    roughness: 0.5,
    emissive: 0x3a2a10,
    emissiveIntensity: 0.5,
  });
  const railPts = [];
  function bridge(cx, cz, half, rise, alongZ) {
    const g = new THREE.BoxGeometry(
      alongZ ? 7 : half * 2,
      0.5,
      alongZ ? half * 2 : 7,
      alongZ ? 1 : 32,
      1,
      alongZ ? 32 : 1,
    );
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const d = alongZ ? pa.getZ(i) : pa.getX(i);
      pa.setY(i, pa.getY(i) + curveY(d, half, rise) + 0.05);
    }
    g.computeVertexNormals();
    const deck = new THREE.Mesh(g, deckMat);
    deck.position.set(cx, 0, cz);
    scene.add(deck);
    // curved side beams and lamp posts
    for (const side of [-1, 1]) {
      const sg = new THREE.BoxGeometry(
          alongZ ? 0.35 : half * 2,
          0.9,
          alongZ ? half * 2 : 0.35,
          alongZ ? 1 : 32,
          1,
          alongZ ? 32 : 1,
        ),
        sp = sg.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        const d = alongZ ? sp.getZ(i) : sp.getX(i);
        sp.setY(i, sp.getY(i) + curveY(d, half, rise) + 0.55);
      }
      sg.computeVertexNormals();
      const beam = new THREE.Mesh(sg, sideMat);
      beam.position.set(cx + (alongZ ? side * 3.6 : 0), 0, cz + (alongZ ? 0 : side * 3.6));
      scene.add(beam);
      for (let k = 0; k <= 16; k++) {
        const f = -half + (k * half) / 8;
        railPts.push(
          alongZ
            ? [cx + side * 3.6, curveY(f, half, rise) + 1.3, cz + f]
            : [cx + f, curveY(f, half, rise) + 1.3, cz + side * 3.6],
        );
      }
    }
  }
  RIVER_BRIDGES.forEach((x) => bridge(x, -70, RB_HALF, RB_RISE, true));
  CANAL_BRIDGES.forEach((z) => bridge(CANAL_X, z, CB_HALF, CB_RISE, false));
  {
    const geometry = new THREE.BufferGeometry(),
      positions = new Float32Array(railPts.flat());
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xfff1c4,
          size: 0.9,
        }),
      ),
    );
  }
  // floating lanterns on the canal
  const lanterns = [];
  for (let i = 0; i < 40; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 6),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL([0.08, 0.95, 0.55][i % 3], 1, 0.65),
      }),
    );
    mesh.position.set(CANAL_X + (Math.random() - 0.5) * 12, 0.5, -200 + Math.random() * 400);
    scene.add(mesh);
    lanterns.push(mesh);
  }

  // lanterns bob and drift slowly down the canal
  return function animateLanterns(t, dt) {
    lanterns.forEach((m, i) => {
      m.position.y = 0.5 + Math.sin(t * 1.5 + i) * 0.15;
      m.position.z += dt * 0.6;
      if (m.position.z > 200) m.position.z = -200;
    });
  };
}
