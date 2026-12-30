// Street lamps at every crossing that isn't on water or in the plaza.
// Returns their positions so street billboards can stand next to them.
import { CANAL_X, roadXs } from './config.js';

export function createStreetLamps(scene) {
  // street lamps at every crossing
  const lampSpots = [];
  roadXs.forEach((a) =>
    roadXs.forEach((b) => {
      if (Math.abs(b + 70) > 18 && Math.abs(a - CANAL_X) > 9 && Math.hypot(a, b) > 36)
        lampSpots.push([a + 2.6, b + 2.6]);
    }),
  );
  {
    const pole = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.08, 0.12, 5, 6),
        new THREE.MeshStandardMaterial({
          color: 0x2a2d36,
          metalness: 0.6,
          roughness: 0.4,
        }),
        lampSpots.length,
      ),
      dummy = new THREE.Object3D();
    const bulbs = new Float32Array(lampSpots.length * 3);
    lampSpots.forEach(([lx, lz], i) => {
      dummy.position.set(lx, 2.5, lz);
      dummy.updateMatrix();
      pole.setMatrixAt(i, dummy.matrix);
      bulbs[i * 3] = lx;
      bulbs[i * 3 + 1] = 5.1;
      bulbs[i * 3 + 2] = lz;
    });
    scene.add(pole);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(bulbs, 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xffd59a,
          size: 1.1,
        }),
      ),
    );
  }
  return lampSpots;
}
