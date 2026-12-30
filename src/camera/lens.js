// The camera lens: wide enough on the plaza to see the crowd and the fireworks
// overhead, and wider still on tall phone screens so the sides aren't cut off.
const LENS = {
  // the up-and-down view on a wide screen
  fov: 60,
  // the widest it may open on a tall phone screen
  maxFov: 80,
  // the narrowest the side-to-side view may get before the lens opens up
  minSideFov: 62,
  // the tower screen's half width as a share of the window height, at the usual distance
  towerScreen: 0.18,
  // space between the clock and the tower screen, in pixels
  gap: 20,
  // the farthest left the tower may go (1 is the edge); if it needs more than this to
  // clear the clock, it stays in the middle with its screen below the clock
  maxLeft: 0.68,
};

// How far left of the middle the tower goes to stand beside the clock (0 to 1).
function towerLeft(width, height, clockWidth) {
  const needed = clockWidth / 2 + LENS.gap + height * LENS.towerScreen;
  const left = needed / (width / 2);
  return left <= LENS.maxLeft ? left : 0;
}

// Chooses the lens for the window and clock size; returns how much farther to stand
// back and how far to turn right of the tower.
export function fitLens(camera, width, height, clockWidth) {
  const aspect = width / height;
  const sideTan = Math.tan((LENS.minSideFov * Math.PI) / 360);
  const neededFov = (2 * Math.atan(sideTan / aspect) * 180) / Math.PI;
  camera.fov = Math.min(LENS.maxFov, Math.max(LENS.fov, neededFov));
  camera.updateProjectionMatrix();
  const halfWidth = Math.tan((camera.fov * Math.PI) / 360) * aspect;
  return {
    standBack: aspect < 1 ? 1 + (1 - aspect) * 0.35 : 1,
    turn: Math.atan(towerLeft(width, height, clockWidth) * halfWidth),
  };
}
