// 3D cars with head and tail lights, driving the roads, around the plaza and over the
// bridges (carRoutes.js).
import {
  low,
  CANAL_X,
  RIVER_BRIDGES,
  CANAL_BRIDGES,
  RB_HALF,
  RB_RISE,
  CB_HALF,
  CB_RISE,
  curveY,
  roadXs,
} from './config.js';
import { createRoute, isOpenRoad } from './carRoutes.js';

// half the distance between a car's front and back wheels
const AXLE = 1.2;

// road height: on a bridge follow its curve, over water with no bridge the car is hidden
function roadY(alongX, r, pos) {
  if (!alongX) {
    const rb = RIVER_BRIDGES.find((x) => Math.abs(r - x) < 4);
    if (Math.abs(pos + 70) < RB_HALF)
      return rb !== undefined ? curveY(pos + 70, RB_HALF, RB_RISE) : null;
    return 0;
  }
  const cb = CANAL_BRIDGES.find((z) => Math.abs(r - z) < 4);
  if (Math.abs(pos - CANAL_X) < CB_HALF)
    return cb !== undefined ? curveY(pos - CANAL_X, CB_HALF, CB_RISE) : null;
  return 0;
}
export function createCars(scene) {
  const cars = [];
  for (let i = 0; i < (low ? 50 : 120); i++) {
    const r = roadXs[(Math.random() * roadXs.length) | 0],
      alongX = Math.random() < 0.5,
      dir = Math.random() < 0.5 ? -1 : 1;
    if (!alongX && Math.abs(r - CANAL_X) < 9) continue;
    if (alongX && Math.abs(r + 70) < 21) continue;
    if (!isOpenRoad(r, alongX)) continue;
    const route = createRoute(r, alongX, dir);
    cars.push({
      r,
      alongX,
      route,
      driven: Math.random() * route.length,
      sp: 6 + Math.random() * 7,
    });
  }
  const carBody = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.7, 0.6, 3.8),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.5,
      roughness: 0.35,
    }),
    cars.length,
  );
  const carTop = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 0.55, 1.9),
    new THREE.MeshStandardMaterial({
      color: 0x223344,
      metalness: 0.6,
      roughness: 0.2,
      emissive: 0x0a1220,
    }),
    cars.length,
  );
  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 1.8, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const carWheels = new THREE.InstancedMesh(
    wheelGeo,
    new THREE.MeshStandardMaterial({
      color: 0x111111,
    }),
    cars.length * 2,
  );
  {
    const carColors = [
        0xd9472b, 0xf4efe6, 0x2f6fb3, 0x222222, 0xf2b632, 0x8a8f99, 0x1d6f5a, 0x6b3fa0,
      ],
      color = new THREE.Color();
    cars.forEach((_, i) =>
      carBody.setColorAt(i, color.setHex(carColors[(Math.random() * carColors.length) | 0])),
    );
  }
  [carBody, carTop, carWheels].forEach((m) => {
    m.frustumCulled = false;
    scene.add(m);
  });
  const carPos = new Float32Array(cars.length * 12),
    carCol = new Float32Array(cars.length * 12);
  cars.forEach((car, i) => {
    carCol.set([1, 0.95, 0.8, 1, 0.95, 0.8, 1, 0.1, 0.08, 1, 0.1, 0.08], i * 12);
  });
  const carGeo = new THREE.BufferGeometry();
  carGeo.setAttribute('position', new THREE.BufferAttribute(carPos, 3));
  carGeo.setAttribute('color', new THREE.BufferAttribute(carCol, 3));
  const carLights = new THREE.Points(
    carGeo,
    new THREE.PointsMaterial({
      size: 0.55,
      vertexColors: true,
    }),
  );
  carLights.frustumCulled = false;
  scene.add(carLights);
  const carObject = new THREE.Object3D(),
    partObject = new THREE.Object3D(),
    HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0),
    localPoint = new THREE.Vector3();
  function moveCars(dt) {
    cars.forEach((car, i) => {
      car.driven = (car.driven + car.sp * car.route.speedAt(car.driven) * dt) % car.route.length;
      const [x, z] = car.route.at(car.driven);
      const heightAt = ([px, pz]) => roadY(car.alongX, car.r, car.alongX ? px : pz);
      const y = heightAt([x, z]);
      if (y === null) {
        carBody.setMatrixAt(i, HIDDEN);
        carTop.setMatrixAt(i, HIDDEN);
        carWheels.setMatrixAt(i * 2, HIDDEN);
        carWheels.setMatrixAt(i * 2 + 1, HIDDEN);
        carPos.fill(-50, i * 12, i * 12 + 12);
        return;
      }
      // point the car from its back wheels to its front wheels
      const front = car.route.at(Math.min(car.route.length, car.driven + AXLE)),
        back = car.route.at(Math.max(0, car.driven - AXLE)),
        pitch = Math.atan2((heightAt(front) || 0) - (heightAt(back) || 0), AXLE * 2);
      carObject.position.set(x, y, z);
      carObject.rotation.set(0, Math.atan2(front[0] - back[0], front[1] - back[1]), 0);
      carObject.rotateX(-pitch);
      carObject.updateMatrix();
      const m = carObject.matrix;
      const placePart = (mesh, idx, x, yy, z) => {
        localPoint.set(x, yy, z);
        partObject.position.copy(localPoint.applyMatrix4(m));
        partObject.quaternion.copy(carObject.quaternion);
        partObject.updateMatrix();
        mesh.setMatrixAt(idx, partObject.matrix);
      };
      placePart(carBody, i, 0, 0.55, 0);
      placePart(carTop, i, 0, 1.1, -0.2);
      placePart(carWheels, i * 2, 0, 0.33, 1.2);
      placePart(carWheels, i * 2 + 1, 0, 0.33, -1.2);
      [
        [0.6, 0.6, 1.92],
        [-0.6, 0.6, 1.92],
        [0.6, 0.6, -1.92],
        [-0.6, 0.6, -1.92],
      ].forEach(([x, yy, z], k) => {
        localPoint.set(x, yy, z).applyMatrix4(m);
        carPos[i * 12 + k * 3] = localPoint.x;
        carPos[i * 12 + k * 3 + 1] = localPoint.y;
        carPos[i * 12 + k * 3 + 2] = localPoint.z;
      });
    });
    [carBody, carTop, carWheels].forEach((mm) => (mm.instanceMatrix.needsUpdate = true));
    carGeo.attributes.position.needsUpdate = true;
  }
  return moveCars;
}
