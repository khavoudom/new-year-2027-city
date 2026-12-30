// Places the parts of one building. Each building type describes itself in its
// own local space (front facing +z, standing on y = 0); the builder moves the parts
// to the lot and hands them to the batch.
import { wallBox } from './geometry.js';

const boxCache = new Map();
const cylinderCache = new Map();

function unitBox() {
  if (!boxCache.has('unit')) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    geometry.translate(0, 0.5, 0);
    boxCache.set('unit', geometry);
  }
  return boxCache.get('unit');
}

function cylinder(radiusTop, radiusBottom, segments) {
  const key = `${radiusTop}|${radiusBottom}|${segments}`;
  if (!cylinderCache.has(key)) {
    const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, 1, segments);
    geometry.translate(0, 0.5, 0);
    cylinderCache.set(key, geometry);
  }
  return cylinderCache.get(key);
}

export class BuildingBuilder {
  // kit: { batch, materials, lights }, x/z: lot centre, rotationY: which way the front faces
  constructor(kit, x, z, rotationY) {
    this.kit = kit;
    this.materials = kit.materials;
    this.x = x;
    this.z = z;
    this.rotationY = rotationY;
    this.matrix = new THREE.Matrix4().makeRotationY(rotationY).setPosition(x, 0, z);
    this.local = new THREE.Matrix4();
    this.helper = new THREE.Object3D();
    this.point = new THREE.Vector3();
  }

  // Adds any geometry at a local position, with an optional turn around y and scale.
  mesh(geometry, material, x, y, z, rotationY = 0, scale = null, rotationX = 0, rotationZ = 0) {
    const o = this.helper;
    o.position.set(x, y, z);
    o.rotation.set(rotationX, rotationY, rotationZ);
    if (scale) o.scale.set(scale[0], scale[1], scale[2]);
    else o.scale.set(1, 1, 1);
    o.updateMatrix();
    this.local.multiplyMatrices(this.matrix, o.matrix);
    this.kit.batch.add(geometry, material, this.local);
  }

  // A plain box w x h x d whose bottom sits at y.
  box(w, h, d, x, y, z, material) {
    this.mesh(unitBox(), material, x, y, z, 0, [w, h, d]);
  }

  // A cylinder (or cone when radiusTop is 0) whose bottom sits at y.
  // rotationX and rotationZ tilt it, for things like roof horns.
  cylinder(
    radiusTop,
    radiusBottom,
    height,
    x,
    y,
    z,
    material,
    segments = 12,
    rotationX = 0,
    rotationZ = 0,
  ) {
    const geometry = cylinder(radiusTop, radiusBottom, segments);
    this.mesh(geometry, material, x, y, z, 0, [1, height, 1], rotationX, rotationZ);
  }

  // A building body with a window facade on the walls and a flat roof on top.
  body(w, h, d, x, y, z, wallMaterial, roofMaterial = this.materials.roof) {
    // start the window grid at a random bay and floor (whole cells, so floors stay level)
    const uOffset = ((Math.random() * 16) | 0) / 16;
    const vOffset = ((Math.random() * 16) | 0) / 16;
    const { walls, roof } = wallBox(w, h, d, uOffset, vOffset);
    this.mesh(walls, wallMaterial, x, y, z);
    this.mesh(roof, roofMaterial, x, y, z);
  }

  // A flat picture (sign, screen, shop front) centred on (x, y, z), facing +z in local space.
  // rotationY turns it to face another way; rotationX tilts it (for awnings).
  panel(w, h, x, y, z, material, rotationY = 0, rotationX = 0) {
    if (!this.kit.planeGeometry) this.kit.planeGeometry = new THREE.PlaneGeometry(1, 1);
    this.mesh(this.kit.planeGeometry, material, x, y, z, rotationY, [w, h, 1], rotationX);
  }

  // Converts a local point to a world position.
  toWorld(x, y, z) {
    return this.point.set(x, y, z).applyMatrix4(this.matrix);
  }

  // A string of coloured bulbs from (x0, y, z) to (x1, y, z), sagging a little.
  stringLights(x0, x1, y, z, count) {
    const colors = [
      [1, 0.83, 0.3],
      [1, 0.37, 0.64],
      [0.5, 0.85, 1],
      [0.5, 1, 0.7],
    ];
    for (let i = 0; i <= count; i++) {
      const f = i / count;
      const sag = Math.sin(f * Math.PI) * 0.35;
      const p = this.toWorld(x0 + (x1 - x0) * f, y - sag, z);
      this.kit.lights.bulbs.push(p.x, p.y, p.z);
      this.kit.lights.bulbColors.push(...colors[i % colors.length]);
    }
  }

  // A warm lamp glow, for garden lamps and floodlights.
  warmLight(x, y, z) {
    const p = this.toWorld(x, y, z);
    this.kit.lights.warm.push(p.x, p.y, p.z);
  }

  // A coloured dot, used for flowers in flower beds.
  dot(x, y, z, color) {
    const p = this.toWorld(x, y, z);
    this.kit.lights.bulbs.push(p.x, p.y, p.z);
    this.kit.lights.bulbColors.push(color.r, color.g, color.b);
  }

  // A red warning light on top of a tall building.
  redLight(x, y, z) {
    const p = this.toWorld(x, y, z);
    this.kit.lights.red.push(p.x, p.y, p.z);
  }
}
