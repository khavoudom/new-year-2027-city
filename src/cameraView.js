// Where the camera sits. It circles a point above the plaza at about the height of
// mid-rise rooftops, looking slightly down at the plaza and crowd, with tall
// buildings around and open sky above for the fireworks. Dragging can bring it
// down to just above the street near the plaza, and zooming out lifts the view.
// Narrow (portrait) screens get a wider lens and a little more distance.
// The camera never goes into or right up against a building: near one, it rises
// smoothly above the roof.

export const VIEW = {
  // the point the camera looks at and circles around (above the plaza, near the tower)
  target: { x: 0, y: 34, z: -18 },
  distance: 175,
  minDistance: 70,
  maxDistance: 330,
  // angle above the horizon, in radians
  elevation: 0.27,
  minElevation: 0.02,
  maxElevation: 1.15,
  // keep at least this much space between the camera and any building or the tower
  clearance: 6,
  // how far from a building the camera starts rising over it
  fadeDistance: 24,
  // the lens on a wide screen, and the widest it may open on a tall phone screen
  fov: 50,
  maxFov: 72,
  // the narrowest the side-to-side view may get before the lens opens up
  minSideFov: 62,
};

// The tower in the middle of the city, as a box the camera keeps away from.
const TOWER = { x: 0, z: -30, hx: 5, hz: 5, h: 112 };

// Chooses the lens for the screen shape; returns how much farther to stand back.
export function fitLens(camera, aspect) {
  const sideTan = Math.tan((VIEW.minSideFov * Math.PI) / 360);
  const neededFov = (2 * Math.atan(sideTan / aspect) * 180) / Math.PI;
  camera.fov = Math.min(VIEW.maxFov, Math.max(VIEW.fov, neededFov));
  camera.updateProjectionMatrix();
  // when even the widest lens is too narrow, stand back a little more
  return aspect < 1 ? 1 + (1 - aspect) * 0.35 : 1;
}

// How high the camera must be at (x, z) to stay clear of the buildings around it.
// Right next to a building it must be above the roof; farther away the need fades
// out gradually, so the camera glides up and down instead of jumping.
function safeHeight(obstacles, x, z) {
  let height = 0;
  for (const b of obstacles) {
    const outsideX = Math.abs(x - b.x) - (b.hx || b.w / 2 || 0);
    const outsideZ = Math.abs(z - b.z) - (b.hz || b.d / 2 || 0);
    const gap = Math.max(outsideX, outsideZ, 0);
    if (gap >= VIEW.fadeDistance) continue;
    const roof = (b.h || 0) + VIEW.clearance;
    const share =
      gap <= VIEW.clearance ? 1 : 1 - (gap - VIEW.clearance) / (VIEW.fadeDistance - VIEW.clearance);
    height = Math.max(height, roof * share);
  }
  return height;
}

export function createCameraView(camera, buildings) {
  const obstacles = buildings.concat([TOWER]);
  let lift = null;

  // yaw: angle around the city; elevation: angle above the horizon; distance: zoom
  function place({ yaw, elevation, distance }, dt) {
    const { target } = VIEW;
    const across = Math.cos(elevation) * distance;
    const x = target.x + Math.sin(yaw) * across;
    const z = target.z + Math.cos(yaw) * across;
    const y = target.y + Math.sin(elevation) * distance;

    // rise smoothly over any building in the way instead of going into it
    const needed = Math.max(0, safeHeight(obstacles, x, z) - y);
    if (lift === null) lift = needed;
    lift += (needed - lift) * Math.min(1, dt * 4);
    camera.position.set(x, y + lift, z);
    camera.lookAt(target.x, target.y, target.z);
  }

  return { place };
}
