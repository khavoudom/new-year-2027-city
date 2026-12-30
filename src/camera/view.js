// Where the camera sits. By default (storage.js) it looks over the whole city from high
// above the river. Brought near and low, it stands at the front edge of the plaza,
// looking across the crowd at the tower and its countdown screen. Turned away from the
// tower it stays inside the open square, because buildings stand around the other sides.
// `height` (0 to 1) moves it straight up from there like a lift: it stays in the same
// place facing the same way, and only tilts down a little to keep the city in view.
// `distance` (0 to 1) brings it nearer to or farther from the middle: inside the plaza
// up to the usual distance, then back over the city to show all of it. Only distance
// changes how far away it is; height never does.
// The camera never goes into or right up against a building: if one is in the
// way, it rises smoothly above the roof, and can't be lowered into it.

export const VIEW = {
  // on the plaza: the circle the camera walks around, its lowest height and where it
  // looks when it is turned away from the tower
  street: {
    centre: { x: 0, z: 6 },
    radius: 20,
    // the plaza ends at 34 and the tower stands at -30, so stay inside these
    minRadius: 10,
    maxRadius: 25,
    height: 6,
    look: { x: 0, y: 10, z: 0 },
  },
  // facing the tower (yaw 0) the street between the buildings is open, so the camera
  // can stand farther back there and fit the tower screen in
  front: {
    radius: 39,
    maxRadius: 47,
    look: { x: 0, y: 24, z: -26 },
    // yaw where the extra room starts and stops shrinking, before the corner buildings
    room: [0.22, 0.42],
    // yaw where the view starts and stops turning from the tower to the plaza
    gaze: [0.4, 1.6],
  },
  // the top of the height setting, and how far down the camera has tilted by then
  top: { height: 130, tilt: (28 * Math.PI) / 180 },
  // the tilt is measured from the view at this height, the usual one
  usualHeight: 15.4,
  // the whole city: how far back the distance setting goes, and where it leaves the plaza
  overview: { radius: 230, from: 0.6 },
  // how far it sways to each side: as an angle, and at most this far along the ground
  sway: { yaw: 0.2, length: 9 },
  // the distance setting glides at most this fast (per second), and roofs this far
  // ahead on the way make the camera start rising early
  glide: { speed: 0.15, ahead: 0.08 },
  // the distance setting scales the circle from this much to this much
  nearest: 0.5,
  farthest: 1.3,
  // keep at least this much space between the camera and any building or the tower
  clearance: 6,
};

const UP = new THREE.Vector3(0, 1, 0);

// The tower in the middle of the city, as a box the camera keeps away from.
const TOWER = { x: 0, z: -30, hx: 2.5, hz: 2.5, h: 112 };

const mix = (a, b, t) => a + (b - a) * t;

// 1 up to the first yaw, easing down to 0 at the second.
function fade(yaw, [from, to]) {
  const t = Math.min(1, Math.max(0, (to - yaw) / (to - from)));
  return t * t * (3 - 2 * t);
}

// How high the camera must be at (x, z) to stay clear of the buildings around it.
function safeHeight(obstacles, x, z, clearance = VIEW.clearance) {
  let height = 0;
  for (const b of obstacles) {
    const gapX = Math.abs(x - b.x) - (b.hx || b.w / 2 || 0);
    const gapZ = Math.abs(z - b.z) - (b.hz || b.d / 2 || 0);
    if (Math.max(gapX, gapZ) < clearance) {
      height = Math.max(height, (b.h || 0) + clearance);
    }
  }
  return height;
}

// How far an angle is from facing the tower, either way round.
const offFront = (yaw) => Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw)));

export function createCameraView(camera, buildings) {
  const obstacles = buildings.concat([TOWER]);
  let floor = null;
  let distance = null;

  // how far from the middle the camera stands, whatever its height
  function radiusAt(yaw, distance, standBack) {
    const { street, front, overview } = VIEW;
    const room = fade(offFront(yaw), front.room);
    const scale = mix(VIEW.nearest, VIEW.farthest, Math.min(distance, overview.from)) * standBack;
    const onPlaza = Math.min(
      mix(street.maxRadius, front.maxRadius, room),
      Math.max(street.minRadius, mix(street.radius, front.radius, room) * scale),
    );
    const back = Math.max(0, (distance - overview.from) / (1 - overview.from));
    return mix(onPlaza, overview.radius, Math.pow(back, 1.5));
  }

  // yaw: angle around the plaza; sway: -1 to 1, from side to side of it; height and distance: 0 to 1;
  // standBack: extra distance for tall phone screens;
  // turn: how far to turn right of the tower, so it isn't behind the title.
  // Returns the angle it ends up at.
  function place({ yaw: middle, sway, height, distance: target, standBack = 1, turn = 0 }, dt) {
    const { street, front, top, glide } = VIEW;
    if (distance === null) distance = target;
    const step = glide.speed * dt;
    distance += Math.max(-step, Math.min(step, (target - distance) * Math.min(1, dt * 8)));
    const swing = Math.min(
      VIEW.sway.yaw,
      VIEW.sway.length / radiusAt(middle, distance, standBack),
    );
    const spot = (offset, at = distance) => {
      const angle = middle + offset * swing;
      const radius = radiusAt(angle, at, standBack);
      return [
        street.centre.x + Math.sin(angle) * radius,
        street.centre.z + Math.cos(angle) * radius,
      ];
    };
    const yaw = middle + sway * swing;
    const [x, z] = spot(sway);
    const wanted = mix(street.height, top.height, Math.pow(height, 0.8));

    // stay above the roofs all along the sway, so it doesn't bob up and down
    const roofs = Math.max(
      ...[-1, -0.5, 0, 0.5, 1].map((offset) => safeHeight(obstacles, ...spot(offset))),
      ...[0.25, 0.5, 0.75, 1].map((part) => {
        const ahead = Math.max(-glide.ahead, Math.min(glide.ahead, target - distance));
        return safeHeight(obstacles, ...spot(sway, distance + ahead * part));
      }),
    );
    if (floor === null) floor = roofs;
    // start rising from where the camera is now, not from the ground
    if (roofs > floor) floor = Math.max(floor, Math.min(wanted, roofs));
    floor += (roofs - floor) * Math.min(1, dt * 8);
    // and whatever happens, never inside a building
    const y = Math.max(wanted, floor, safeHeight(obstacles, x, z, 1.5));
    camera.position.set(x, y, z);

    // face the same way at every height: aim level with the camera, then tilt
    const gaze = fade(offFront(yaw), front.gaze);
    const lookX = mix(street.look.x, front.look.x, gaze);
    const lookY = mix(street.look.y, front.look.y, gaze);
    const lookZ = mix(street.look.z, front.look.z, gaze);
    const up = Math.min(1, (y - street.height) / (top.height - street.height));
    const away = Math.hypot(lookX - x, lookZ - z);
    const tilt = Math.atan2(lookY - VIEW.usualHeight, away) - top.tilt * up;
    camera.lookAt(lookX, y + Math.tan(tilt) * away, lookZ);
    camera.rotateOnWorldAxis(UP, -turn * gaze);
    return yaw;
  }

  return { place };
}
