// Riverboats with string lights cruising under the bridges, and small boats on the canal.
import { CANAL_X, low } from './config.js';

export function createBoats(scene) {
  const boats = [];
  {
    const hullCols = [0xf4efe6, 0x2f6fb3, 0xd9472b, 0x1d6f5a, 0xf2b632],
      bulb = new THREE.SphereGeometry(0.13, 6, 4);
    const bulbMats = [0xffd34d, 0xff5fa2, 0x7fd8ff, 0x7dffb2, 0xffffff].map(
      (c) =>
        new THREE.MeshBasicMaterial({
          color: c,
        }),
    );
    function makeBoat(len, wid) {
      const group = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.8, wid),
        new THREE.MeshStandardMaterial({
          color: hullCols[(Math.random() * hullCols.length) | 0],
          roughness: 0.5,
        }),
      );
      hull.position.y = 0.45;
      group.add(hull);
      const bow = new THREE.Mesh(
        new THREE.CylinderGeometry(wid / 2, wid / 2, 0.8, 3),
        hull.material,
      );
      bow.rotation.y = Math.PI / 2;
      bow.scale.set(1, 1, 0.9);
      bow.position.set(len / 2 + wid * 0.2, 0.45, 0);
      group.add(bow);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(len * 0.5, 0.9, wid * 0.78),
        new THREE.MeshStandardMaterial({
          color: 0xffe8c0,
          emissive: 0xffb060,
          emissiveIntensity: 0.6,
        }),
      );
      cabin.position.set(-len * 0.08, 1.3, 0);
      group.add(cabin);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(len * 0.56, 0.12, wid * 0.86),
        new THREE.MeshStandardMaterial({
          color: 0x3a2a22,
        }),
      );
      roof.position.set(-len * 0.08, 1.8, 0);
      group.add(roof);
      for (let k = 0; k <= 8; k++) {
        for (const side of [-1, 1]) {
          const mesh = new THREE.Mesh(bulb, bulbMats[(k + side + 5) % 5]);
          mesh.position.set(-len / 2 + (k * len) / 8, 1.0, (side * wid) / 2);
          group.add(mesh);
        }
      }
      scene.add(group);
      return group;
    }
    for (let i = 0; i < (low ? 4 : 8); i++) {
      const dir = i % 2 ? 1 : -1,
        g = makeBoat(6 + Math.random() * 3, 2.4);
      boats.push({
        g,
        axis: 'x',
        pos: -150 + Math.random() * 300,
        lane: -70 + dir * (-7 + Math.random() * 2),
        dir,
        sp: 3 + Math.random() * 3,
        lim: 170,
      });
    }
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const dir = i % 2 ? 1 : -1,
        g = makeBoat(3.6, 1.6);
      boats.push({
        g,
        axis: 'z',
        pos: -150 + Math.random() * 300,
        lane: CANAL_X + dir * -3,
        dir,
        sp: 2 + Math.random() * 2,
        lim: 170,
      });
    }
  }
  function moveBoats(t, dt) {
    boats.forEach((boat, i) => {
      boat.pos += boat.dir * boat.sp * dt;
      if (boat.pos > boat.lim) boat.pos = -boat.lim;
      if (boat.pos < -boat.lim) boat.pos = boat.lim;
      const bob = Math.sin(t * 1.4 + i) * 0.06;
      if (boat.axis === 'x') {
        boat.g.position.set(boat.pos, bob, boat.lane);
        boat.g.rotation.y = boat.dir > 0 ? 0 : Math.PI;
      } else {
        boat.g.position.set(boat.lane, bob, boat.pos);
        boat.g.rotation.y = boat.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
      boat.g.rotation.z = Math.sin(t * 1.1 + i) * 0.02;
    });
  }
  return moveBoats;
}
