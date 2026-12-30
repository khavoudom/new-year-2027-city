// The camera lens: wide enough on the plaza to see the crowd and the fireworks
// overhead, and wider still on tall phone screens so the sides aren't cut off.
const LENS = {
  // the up-and-down view on a wide screen
  fov: 60,
  // the widest it may open on a tall phone screen
  maxFov: 80,
  // the narrowest the side-to-side view may get before the lens opens up
  minSideFov: 62,
};

// Chooses the lens for the screen shape; returns how much farther to stand back.
export function fitLens(camera, aspect) {
  const sideTan = Math.tan((LENS.minSideFov * Math.PI) / 360);
  const neededFov = (2 * Math.atan(sideTan / aspect) * 180) / Math.PI;
  camera.fov = Math.min(LENS.maxFov, Math.max(LENS.fov, neededFov));
  camera.updateProjectionMatrix();
  return aspect < 1 ? 1 + (1 - aspect) * 0.35 : 1;
}
