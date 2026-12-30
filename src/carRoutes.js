// The way each car drives: straight along its road, except that the avenues that would
// cross the plaza go around it on the streets at its edge, away from the crowd.
import { PLAZA_ROAD, TOWER_ROAD } from './config.js';

// Cars drive this far from the middle of the road, and appear and vanish at the city's edge.
const LANE = 1.3;
const EDGE = 155;
// how far before a corner a car starts to turn, and how finely the turn is drawn
const TURN = 2.4;
const TURN_STEPS = 8;
// cars slow to this share of their speed in a corner, braking over this distance
const CORNER_SPEED = 0.35;
const BRAKING = 7;

// Is a road free for cars? The tower stands in one of them.
export const isOpenRoad = (road, alongX) => !(alongX && road === TOWER_ROAD);

// The corners of the route, as [along the road, across it].
function corners(road, alongX, dir) {
  const lane = road + dir * LANE;
  const start = [-dir * EDGE, lane];
  const end = [dir * EDGE, lane];
  if (Math.abs(road) >= PLAZA_ROAD) return [start, end];
  // go around on the nearer side, but never on the side where the tower is
  const side = alongX ? 1 : Math.sign(road);
  const outward = Math.sign(side * PLAZA_ROAD - road);
  const around = side * PLAZA_ROAD + dir * LANE;
  const leave = -dir * PLAZA_ROAD + outward * LANE;
  const rejoin = dir * PLAZA_ROAD - outward * LANE;
  return [start, [leave, lane], [leave, around], [rejoin, around], [rejoin, lane], end];
}

// Rounds off the corners.
function rounded(points) {
  const path = [points[0]];
  const towards = (a, b) => {
    const t = TURN / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  for (let i = 1; i < points.length - 1; i++) {
    const from = towards(points[i], points[i - 1]);
    const to = towards(points[i], points[i + 1]);
    for (let k = 0; k <= TURN_STEPS; k++) {
      const t = k / TURN_STEPS;
      const mix = (n) =>
        (1 - t) * (1 - t) * from[n] + 2 * t * (1 - t) * points[i][n] + t * t * to[n];
      path.push([mix(0), mix(1)]);
    }
  }
  path.push(points[points.length - 1]);
  return path;
}

// Returns the route's length, at(distance) giving the [x, z] that far along it, and
// speedAt(distance) giving the share of its full speed a car drives there.
export function createRoute(road, alongX, dir) {
  const path = rounded(corners(road, alongX, dir));
  const reached = [0];
  for (let i = 1; i < path.length; i++) {
    const step = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    reached.push(reached[i - 1] + step);
  }
  const length = reached[reached.length - 1];
  // the middle of each turn
  const turns = [];
  for (let i = 1 + TURN_STEPS / 2; i < path.length - 1; i += TURN_STEPS + 1) turns.push(reached[i]);
  return {
    length,
    speedAt(distance) {
      const gap = Math.min(...turns.map((turn) => Math.abs(turn - distance)), Infinity);
      const clear = Math.min(1, Math.max(0, (gap - TURN) / BRAKING));
      return CORNER_SPEED + (1 - CORNER_SPEED) * clear;
    },
    at(distance) {
      let i = 1;
      while (i < path.length - 1 && reached[i] < distance) i++;
      const t = (distance - reached[i - 1]) / (reached[i] - reached[i - 1]);
      const along = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t;
      const across = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t;
      return alongX ? [along, across] : [across, along];
    },
  };
}
