// Trees in the parks and along the sidewalks.
import { low, CANAL_X, SEARCHLIGHT_SPOTS } from './config.js';

// true when (x, z) is too close to a searchlight to plant a tree
const nearSearchlight = (x, z) =>
  SEARCHLIGHT_SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 2.6);

export function createTrees(scene, parks, bldgs) {
  // trees in the parks
  {
    const n = parks.length * 7,
      trunk = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6),
        new THREE.MeshLambertMaterial({
          color: 0x5a3a22,
        }),
        n,
      ),
      leaf = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1.4, 3.4, 8),
        new THREE.MeshLambertMaterial({
          color: 0xffffff,
        }),
        n,
      ),
      dummy = new THREE.Object3D(),
      color = new THREE.Color();
    let i = 0;
    parks.forEach(([px, pz]) => {
      for (let k = 0; k < 7; k++) {
        const tx = px + (Math.random() - 0.5) * 12,
          tz = pz + (Math.random() - 0.5) * 12;
        if (Math.abs(tx - px) < 1.2 || Math.abs(tz - pz) < 1.2) continue;
        if (nearSearchlight(tx, tz)) continue;
        const sc = 0.8 + Math.random() * 0.6;
        dummy.position.set(tx, 0.8 * sc, tz);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        trunk.setMatrixAt(i, dummy.matrix);
        dummy.position.y = (1.6 + 1.7) * sc;
        dummy.updateMatrix();
        leaf.setMatrixAt(i, dummy.matrix);
        leaf.setColorAt(
          i,
          color.setHSL(0.3 + Math.random() * 0.06, 0.45, 0.22 + Math.random() * 0.1),
        );
        i++;
      }
    });
    trunk.count = leaf.count = i;
    scene.add(trunk);
    scene.add(leaf);
  }
  // street trees along the sidewalks of every block, where there is room
  {
    const spots = [],
      // half size of a building along x and z (buildings that know their size give it exactly)
      halfX = (b) => (b.hx !== undefined ? b.hx : b.round ? b.w * 0.6 : Math.max(b.w, b.d) * 0.72),
      halfZ = (b) => (b.hz !== undefined ? b.hz : b.round ? b.w * 0.6 : Math.max(b.w, b.d) * 0.72),
      clear = (tx, tz) =>
        !bldgs.some(
          (b) => Math.abs(tx - b.x) < halfX(b) + 0.6 && Math.abs(tz - b.z) < halfZ(b) + 0.6,
        ) && !nearSearchlight(tx, tz);
    for (let gx = -7; gx <= 7; gx++)
      for (let gz = -7; gz <= 7; gz++) {
        const cx = gx * 22,
          cz = gz * 22;
        if (parks.some(([px, pz]) => px === cx && pz === cz)) continue;
        for (let k = -6; k <= 6; k += low ? 6 : 4)
          for (const [tx, tz] of [
            [cx + k, cz - 8.3],
            [cx + k, cz + 8.3],
            [cx - 8.3, cz + k],
            [cx + 8.3, cz + k],
          ]) {
            if (Math.hypot(tx, tz) < 38 || Math.abs(tz + 70) < 19 || Math.abs(tx - CANAL_X) < 10)
              continue;
            if (!clear(tx, tz)) continue;
            spots.push([tx, tz]);
          }
      }
    const n = spots.length,
      trunk = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.14, 0.2, 2, 6),
        new THREE.MeshLambertMaterial({
          color: 0x5a3a22,
        }),
        n,
      ),
      crown = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1.25, 0),
        new THREE.MeshLambertMaterial({
          color: 0xffffff,
        }),
        n,
      ),
      dummy = new THREE.Object3D(),
      color = new THREE.Color();
    spots.forEach(([tx, tz], i) => {
      const sc = 0.8 + Math.random() * 0.5;
      dummy.rotation.set(0, Math.random() * 6, 0);
      dummy.position.set(tx, sc, tz);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      trunk.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 2.6 * sc;
      dummy.scale.set(sc, sc * 1.15, sc);
      dummy.updateMatrix();
      crown.setMatrixAt(i, dummy.matrix);
      crown.setColorAt(
        i,
        color.setHSL(0.26 + Math.random() * 0.08, 0.5, 0.2 + Math.random() * 0.12),
      );
    });
    scene.add(trunk);
    scene.add(crown);
  }
}
