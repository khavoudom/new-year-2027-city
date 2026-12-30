// Where the camera sits. By default it stands on the plaza at about the height of a
// low balcony, circling slowly inside the open square, looking across the crowd
// toward the tower and up at the fireworks, with the buildings rising around.
// `height` (0 to 1) moves it from there up to a high overview of the whole city:
// it climbs over the plaza first, then pulls back, so it stays out of the blocks.
// `distance` (0 to 1) brings it nearer to or farther from the middle.
// The camera never goes into or right up against a building: if one is in the
// way, it rises smoothly above the roof.

export const VIEW = {
  // on the plaza: the circle the camera walks around, its height and where it looks
  street: {
    centre: { x: 0, z: 6 },
    radius: 20,
    // the plaza ends at 34 and the tower stands at -30, so stay inside these
    minRadius: 10,
    maxRadius: 25,
    height: 6,
    look: { x: 0, y: 10, z: 0 },
  },
  // the overview: how far out and how high, and where it looks
  overview: {
    radius: 210,
    height: 130,
    look: { x: 0, y: 34, z: -18 },
  },
  // the camera only starts pulling back once it is higher than this
  rooftops: 100,
  // the distance setting scales the circle from this much to this much
  nearest: 0.5,
  farthest: 1.3,
  // keep at least this much space between the camera and any building or the tower
  clearance: 6,
};

// The tower in the middle of the city, as a box the camera keeps away from.
const TOWER = { x: 0, z: -30, hx: 2.5, hz: 2.5, h: 112 };

const mix = (a, b, t) => a + (b - a) * t;

// How high the camera must be at (x, z) to stay clear of the buildings around it.
function safeHeight(obstacles, x, z) {
  let height = 0;
  for (const b of obstacles) {
    const gapX = Math.abs(x - b.x) - (b.hx || b.w / 2 || 0);
    const gapZ = Math.abs(z - b.z) - (b.hz || b.d / 2 || 0);
    if (Math.max(gapX, gapZ) < VIEW.clearance) {
      height = Math.max(height, (b.h || 0) + VIEW.clearance);
    }
  }
  return height;
}

export function createCameraView(camera, buildings) {
  const obstacles = buildings.concat([TOWER]);
  let lift = null;

  // yaw: angle around the plaza; height and distance: 0 to 1;
  // standBack: extra distance for tall phone screens
  function place({ yaw, height, distance, standBack = 1 }, dt) {
    const { street, overview } = VIEW;
    const scale = mix(VIEW.nearest, VIEW.farthest, distance) * standBack;
    // climb straight up over the plaza first; pull back only once above the
    // nearby rooftops, so the camera never passes through the blocks
    const y = mix(street.height, overview.height, Math.pow(height, 0.8));
    const above = Math.max(0, (y - VIEW.rooftops) / (overview.height - VIEW.rooftops));
    const out = above * above;
    const up = (y - street.height) / (overview.height - street.height);
    const streetRadius = Math.min(
      street.maxRadius,
      Math.max(street.minRadius, street.radius * scale),
    );
    const radius = mix(streetRadius, overview.radius * scale, out);
    const centreX = mix(street.centre.x, overview.look.x, out);
    const centreZ = mix(street.centre.z, overview.look.z, out);
    const x = centreX + Math.sin(yaw) * radius;
    const z = centreZ + Math.cos(yaw) * radius;

    // rise smoothly over any building in the way instead of going into it
    const needed = Math.max(0, safeHeight(obstacles, x, z) - y);
    if (lift === null) lift = needed;
    lift += (needed - lift) * Math.min(1, dt * 4);
    camera.position.set(x, y + lift, z);
    camera.lookAt(
      mix(street.look.x, overview.look.x, up),
      mix(street.look.y, overview.look.y, up),
      mix(street.look.z, overview.look.z, up),
    );
  }

  return { place };
}
