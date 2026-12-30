// The crowd: about 1,900 people on the plaza, streets, banks and bridges.
// Three kinds of people (man with cap and sparkler, woman with long hair and
// glow stick, child in a party hat), drawn as instanced 3D rigs that wave,
// jump, clap and dance, and all jump in the last minute.
import {
  low,
  CANAL_X,
  RIVER_BRIDGES,
  RB_HALF,
  RB_RISE,
  curveY,
  SEARCHLIGHT_SPOTS,
  roadXs,
} from './config.js';

// Roads run along x = 11 + 22k and z = 11 + 22k. The two next to the centre lines
// (at -11 and 11) are the busy avenues; people stand 2.5 to 3.4 units from the road's middle.
const AVENUES = [-11, 11];

// Nobody stands within this distance of the middle of a road that cars use.
const ROAD_HALF = 2.5;
const onRoad = (roads, position) => roads.some((road) => Math.abs(position - road) < ROAD_HALF);

// Tries a spot maker until it finds a free spot, giving up after a few tries.
function findSpot(make, isFree) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const spot = make();
    if (isFree(spot[0], spot[1])) return spot;
  }
  return null;
}

// obstacles: buildings and landmarks, each with a centre (x, z) and half sizes (hx, hz)
export function createCrowd(scene, obstacles = []) {
  const onWater = (x, z) => Math.abs(z + 70) < 19 || Math.abs(x - CANAL_X) < 10;
  const insideObstacle = (x, z) =>
    obstacles.some((b) => Math.abs(x - b.x) < b.hx + 0.5 && Math.abs(z - b.z) < b.hz + 0.5);
  const nearSearchlight = (x, z) =>
    SEARCHLIGHT_SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.8);
  const onLand = (x, z) => !onWater(x, z) && !insideObstacle(x, z) && !nearSearchlight(x, z);
  const offBuildings = (x, z) => !insideObstacle(x, z) && !nearSearchlight(x, z);

  const spots = [];
  const add = (count, make, isFree) => {
    for (let i = 0; i < count; i++) {
      const spot = findSpot(make, isFree);
      if (spot) spots.push(spot);
    }
  };
  const randomSide = () => (Math.random() < 0.5 ? -1 : 1);

  // plaza, keeping clear of the tower
  add(
    low ? 350 : 700,
    () => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 30;
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
    (x, z) => Math.hypot(x, z + 30) >= 7,
  );

  // both riverbanks
  add(
    low ? 150 : 300,
    () => [(Math.random() - 0.5) * 260, -70 + randomSide() * (17.8 + Math.random() * 1.8)],
    (x, z) =>
      Math.abs(x - CANAL_X) >= 10 && !onRoad(RIVER_BRIDGES, x) && offBuildings(x, z),
  );

  // both canal banks
  add(
    low ? 150 : 300,
    () => [CANAL_X + randomSide() * (9.5 + Math.random() * 3), -140 + Math.random() * 260],
    (x, z) => Math.abs(z + 70) >= 19 && !onRoad(roadXs, z) && offBuildings(x, z),
  );

  // sidewalks of the avenues next to the centre lines, but not on the crossings
  add(
    low ? 150 : 300,
    () => {
      // starting past the corners where cars turn to go around the plaza
      let along;
      do along = randomSide() * (39 + Math.random() * 95);
      while (onRoad(roadXs, along));
      const across =
        AVENUES[(Math.random() * AVENUES.length) | 0] + randomSide() * (2.5 + Math.random() * 0.9);
      return Math.random() < 0.5 ? [along, across] : [across, along];
    },
    onLand,
  );

  // in front of the tower, towards the river
  add(low ? 60 : 160, () => [(Math.random() - 0.5) * 8, -37 - Math.random() * 13], offBuildings);

  // on the river bridges
  for (let i = 0; i < (low ? 60 : 160); i++) {
    const x = RIVER_BRIDGES[i % 4];
    spots.push([
      x + randomSide() * (2.6 + Math.random() * 0.6),
      -70 + (Math.random() - 0.5) * 40,
      1,
    ]);
  }

  const crowdSize = spots.length;
  // people: man with cap and sparkler, woman with long hair and glow stick, child in a party hat
  const TOWER = new THREE.Vector3(0, 0, -30);
  const legGeo = new THREE.BoxGeometry(0.17, 0.8, 0.17);
  legGeo.translate(0, -0.4, 0);
  const torsoGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.75, 8);
  const headGeo = new THREE.SphereGeometry(0.19, 10, 8);
  const armGeo = new THREE.BoxGeometry(0.12, 0.62, 0.12);
  armGeo.translate(0, -0.31, 0);
  const capGeo = new THREE.CylinderGeometry(0.2, 0.21, 0.12, 10);
  const hairGeo = new THREE.BoxGeometry(0.4, 0.55, 0.18);
  const hatGeo = new THREE.ConeGeometry(0.15, 0.38, 10);
  const makeMaterial = (c) =>
    new THREE.MeshLambertMaterial({
      color: 0xffffff,
    });
  const types = [],
    counts = [0, 0, 0];
  for (let i = 0; i < crowdSize; i++) {
    const r = Math.random();
    const type = r < 0.4 ? 0 : r < 0.8 ? 1 : 2;
    types.push(type);
    counts[type]++;
  }
  const makeInstanced = (g, n) => {
    const m = new THREE.InstancedMesh(g, makeMaterial(), Math.max(1, n));
    m.count = n;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const legs = makeInstanced(legGeo, crowdSize * 2),
    torsos = makeInstanced(torsoGeo, crowdSize),
    heads = makeInstanced(headGeo, crowdSize),
    arms = makeInstanced(armGeo, crowdSize * 2);
  const caps = makeInstanced(capGeo, counts[0]),
    hairs = makeInstanced(hairGeo, counts[1]),
    hats = makeInstanced(hatGeo, counts[2]);
  const rig = new THREE.Object3D();
  const parts = {
    legL: new THREE.Object3D(),
    legR: new THREE.Object3D(),
    torso: new THREE.Object3D(),
    head: new THREE.Object3D(),
    armL: new THREE.Object3D(),
    armR: new THREE.Object3D(),
    top: new THREE.Object3D(),
  };
  parts.legL.position.set(-0.1, 0.8, 0);
  parts.legR.position.set(0.1, 0.8, 0);
  parts.torso.position.set(0, 1.17, 0);
  parts.head.position.set(0, 1.75, 0);
  parts.armL.position.set(-0.33, 1.5, 0);
  parts.armR.position.set(0.33, 1.5, 0);
  Object.values(parts).forEach((o) => rig.add(o));
  const skin = [0xf1c9a5, 0xe2a77f, 0xc68a63, 0xa77455, 0x7a5038];
  const shirts = [
    0xd9472b, 0x6b3fa0, 0xf2b632, 0x2f6fb3, 0x1d6f5a, 0xe85d9a, 0x2ec4b6, 0xf28c28, 0xffffff,
  ];
  const pants = [0x2f3b66, 0x222222, 0x3a1f3d, 0x4a4a55, 0x2f6fb3, 0x5a4632];
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const people = [];
  const typeCounters = [0, 0, 0];
  const color = new THREE.Color();
  const lightPos = new Float32Array(crowdSize * 3),
    lightCol = new Float32Array(crowdSize * 3);
  const glow = [0xffd34d, 0xff5fa2, 0x7fd8ff];
  for (let i = 0; i < crowdSize; i++) {
    const [x, z, onBridge] = spots[i],
      type = types[i];
    const p = {
      x,
      z,
      ty: type,
      k: typeCounters[type]++,
      yaw: Math.atan2(TOWER.x - x, TOWER.z - z) + (Math.random() - 0.5) * 0.6,
      s: (type === 2 ? 0.62 : 0.95) + Math.random() * 0.12,
      ph: Math.random() * 6.28,
      sp: 1.5 + Math.random() * 2,
      act:
        type === 2
          ? Math.random() < 0.7
            ? 'jump'
            : 'clap'
          : Math.random() < 0.75
            ? 'wave'
            : Math.random() < 0.5
              ? 'clap'
              : 'dance',
      base: onBridge ? curveY(z + 70, RB_HALF, RB_RISE) + 0.3 : 0,
    };
    people.push(p);
    const shirt = pick(shirts),
      pant = pick(pants);
    torsos.setColorAt(i, color.setHex(shirt));
    arms.setColorAt(i * 2, color);
    arms.setColorAt(i * 2 + 1, color);
    legs.setColorAt(i * 2, color.setHex(pant));
    legs.setColorAt(i * 2 + 1, color);
    heads.setColorAt(i, color.setHex(pick(skin)));
    if (type === 0)
      caps.setColorAt(p.k, color.setHex(pick([0x1d6f5a, 0xd9472b, 0x222222, 0x2f6fb3])));
    if (type === 1)
      hairs.setColorAt(p.k, color.setHex(pick([0x2b1a14, 0x5a3a22, 0x111111, 0x8a5a2b])));
    if (type === 2)
      hats.setColorAt(p.k, color.setHex(pick([0x2ec4b6, 0xff5fa2, 0xffd34d, 0xb48cff])));
    color.setHex(type === 0 ? glow[0] : type === 1 ? pick(glow.slice(1)) : pick(glow));
    lightCol[i * 3] = color.r;
    lightCol[i * 3 + 1] = color.g;
    lightCol[i * 3 + 2] = color.b;
  }
  [legs, torsos, heads, arms, caps, hairs, hats].forEach((m) => {
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const handLightGeometry = new THREE.BufferGeometry();
  handLightGeometry.setAttribute('position', new THREE.BufferAttribute(lightPos, 3));
  handLightGeometry.setAttribute('color', new THREE.BufferAttribute(lightCol, 3));
  const handLights = new THREE.Points(
    handLightGeometry,
    new THREE.PointsMaterial({
      size: 0.6,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(handLights);
  const hand = new THREE.Vector3();
  function posePerson(i, p, t, near) {
    const phase = t * p.sp * 2 + p.ph,
      act = near && p.act !== 'clap' ? 'jump' : p.act;
    let hop = 0,
      aL = 0.15,
      aR = -0.15,
      fx = 0,
      sway = 0;
    if (act === 'wave') {
      aR = 2.5 + Math.sin(phase) * 0.45;
      aL = -0.2 - Math.sin(phase * 0.5) * 0.15;
      hop = Math.max(0, Math.sin(phase * 0.5)) * 0.08;
    } else if (act === 'jump') {
      hop = Math.max(0, Math.sin(phase)) * 0.45;
      aR = 2.7 + Math.sin(phase) * 0.2;
      aL = -aR;
    } else if (act === 'clap') {
      const c = Math.abs(Math.sin(phase * 1.5));
      aR = 0.35 + c * 0.25;
      aL = -aR;
      fx = -1.2;
    } else {
      sway = Math.sin(phase * 0.6) * 0.25;
      aR = 1.6 + Math.sin(phase) * 0.6;
      aL = -1.6 - Math.sin(phase + 1) * 0.6;
      hop = Math.max(0, Math.sin(phase * 1.2)) * 0.12;
    }
    rig.position.set(p.x, p.base + hop, p.z);
    rig.rotation.set(0, p.yaw, sway * 0.3);
    rig.scale.setScalar(p.s);
    parts.armR.rotation.set(fx, 0, aR);
    parts.armL.rotation.set(fx, 0, aL);
    parts.legL.rotation.set(act === 'dance' ? Math.sin(phase) * 0.3 : 0, 0, 0);
    parts.legR.rotation.set(act === 'dance' ? -Math.sin(phase) * 0.3 : 0, 0, 0);
    parts.head.rotation.set(-0.25, 0, 0);
    rig.updateMatrixWorld(true);
    legs.setMatrixAt(i * 2, parts.legL.matrixWorld);
    legs.setMatrixAt(i * 2 + 1, parts.legR.matrixWorld);
    torsos.setMatrixAt(i, parts.torso.matrixWorld);
    heads.setMatrixAt(i, parts.head.matrixWorld);
    arms.setMatrixAt(i * 2, parts.armL.matrixWorld);
    arms.setMatrixAt(i * 2 + 1, parts.armR.matrixWorld);
    if (p.ty === 0) {
      parts.top.position.set(0, 1.9, 0);
      parts.top.rotation.set(0, 0, 0);
      parts.top.updateMatrixWorld(true);
      caps.setMatrixAt(p.k, parts.top.matrixWorld);
    } else if (p.ty === 1) {
      parts.top.position.set(0, 1.62, -0.09);
      parts.top.rotation.set(0, 0, 0);
      parts.top.updateMatrixWorld(true);
      hairs.setMatrixAt(p.k, parts.top.matrixWorld);
    } else {
      parts.top.position.set(0, 2.05, 0);
      parts.top.rotation.set(0, 0, 0);
      parts.top.updateMatrixWorld(true);
      hats.setMatrixAt(p.k, parts.top.matrixWorld);
    }
    hand.set(0, -0.66, 0).applyMatrix4(parts.armR.matrixWorld);
    lightPos[i * 3] = hand.x;
    lightPos[i * 3 + 1] = hand.y;
    lightPos[i * 3 + 2] = hand.z;
  }
  return function animateCrowd(t, near) {
    for (let i = 0; i < crowdSize; i++) posePerson(i, people[i], t, near);
    [legs, torsos, heads, arms, caps, hairs, hats].forEach(
      (m) => (m.instanceMatrix.needsUpdate = true),
    );
    handLightGeometry.attributes.position.needsUpdate = true;
  };
}
