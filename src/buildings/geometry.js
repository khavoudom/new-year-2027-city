// Geometry helpers for buildings. Wall UVs are in metres divided by the facade
// tile size, so a repeating window texture keeps the same window size on any building.

// One floor and one window bay on a wall, in scene units.
export const FLOOR_HEIGHT = 1.6;
export const BAY_WIDTH = 0.8;

// A facade texture covers 16 window bays and 16 floors.
export const TILE_W = 16 * BAY_WIDTH;
export const TILE_H = 16 * FLOOR_HEIGHT;

function pushQuad(out, a, b, c, d, normal, uvA, uvB, uvC, uvD) {
  // two triangles: a-b-c and a-c-d (counter-clockwise seen from outside)
  for (const [p, uv] of [
    [a, uvA],
    [b, uvB],
    [c, uvC],
    [a, uvA],
    [c, uvC],
    [d, uvD],
  ]) {
    out.position.push(p[0], p[1], p[2]);
    out.normal.push(normal[0], normal[1], normal[2]);
    out.uv.push(uv[0], uv[1]);
  }
}

function toGeometry(out) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(out.position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(out.normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
  return geometry;
}

// A box standing on y = 0, centred on x and z, with no bottom face.
// Returns the four walls and the roof as separate geometries, so they can use different materials.
// uOffset and vOffset move the window pattern (in tile units) so buildings don't all look the same.
export function wallBox(w, h, d, uOffset = 0, vOffset = 0) {
  const x = w / 2;
  const z = d / 2;
  const walls = { position: [], normal: [], uv: [] };
  const roof = { position: [], normal: [], uv: [] };
  const v0 = vOffset;
  const v1 = vOffset + h / TILE_H;
  const uw = w / TILE_W;
  const ud = d / TILE_W;
  const u = uOffset;
  // front (+z)
  pushQuad(
    walls,
    [-x, 0, z],
    [x, 0, z],
    [x, h, z],
    [-x, h, z],
    [0, 0, 1],
    [u, v0],
    [u + uw, v0],
    [u + uw, v1],
    [u, v1],
  );
  // back (-z)
  pushQuad(
    walls,
    [x, 0, -z],
    [-x, 0, -z],
    [-x, h, -z],
    [x, h, -z],
    [0, 0, -1],
    [u, v0],
    [u + uw, v0],
    [u + uw, v1],
    [u, v1],
  );
  // right (+x)
  pushQuad(
    walls,
    [x, 0, z],
    [x, 0, -z],
    [x, h, -z],
    [x, h, z],
    [1, 0, 0],
    [u, v0],
    [u + ud, v0],
    [u + ud, v1],
    [u, v1],
  );
  // left (-x)
  pushQuad(
    walls,
    [-x, 0, -z],
    [-x, 0, z],
    [-x, h, z],
    [-x, h, -z],
    [-1, 0, 0],
    [u, v0],
    [u + ud, v0],
    [u + ud, v1],
    [u, v1],
  );
  // roof
  pushQuad(
    roof,
    [-x, h, z],
    [x, h, z],
    [x, h, -z],
    [-x, h, -z],
    [0, 1, 0],
    [0, 0],
    [w / 8, 0],
    [w / 8, d / 8],
    [0, d / 8],
  );
  return { walls: toGeometry(walls), roof: toGeometry(roof) };
}

// A pitched (gable) roof standing on y = 0: ridge along x, sloping down to the front and back.
export function gableRoof(w, d, h) {
  const x = w / 2;
  const z = d / 2;
  const out = { position: [], normal: [], uv: [] };
  const slope = Math.hypot(h, z);
  const nFront = [0, z / slope, h / slope];
  const nBack = [0, z / slope, -h / slope];
  pushQuad(
    out,
    [-x, 0, z],
    [x, 0, z],
    [x, h, 0],
    [-x, h, 0],
    nFront,
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  );
  pushQuad(
    out,
    [x, 0, -z],
    [-x, 0, -z],
    [-x, h, 0],
    [x, h, 0],
    nBack,
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  );
  // triangle ends
  for (const side of [-1, 1]) {
    const normal = [side, 0, 0];
    const a = [side * x, 0, side * z];
    const b = [side * x, 0, -side * z];
    const c = [side * x, h, 0];
    out.position.push(...a, ...b, ...c);
    out.normal.push(...normal, ...normal, ...normal);
    out.uv.push(0, 0, 1, 0, 0.5, 1);
  }
  return toGeometry(out);
}

// A four-sided pyramid standing on y = 0.
export function pyramid(w, d, h) {
  const geometry = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
  geometry.rotateY(Math.PI / 4);
  geometry.translate(0, 0.5, 0);
  geometry.scale(w, h, d);
  return geometry;
}
