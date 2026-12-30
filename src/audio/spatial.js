// Places a sound in the city: the farther away, the quieter, duller (fewer highs),
// more echoey and later it arrives, and it comes from the left or right like the
// firework on screen. Returns where to connect the sound and when it should start.
// Recordings were made outdoors, so they are already dull and echoey: they connect to
// `recorded`, which keeps more of the highs and adds only a little of the city's echo.
import { clamp, level, smoothFilter } from './helpers.js';

const METRES_PER_UNIT = 2; // one floor is 1.6 units, about 3.2 m
const SPEED_OF_SOUND = 343;

export function placeSound(engine, camera, position) {
  const ctx = engine.context;
  const dx = position.x - camera.position.x;
  const dy = position.y - camera.position.y;
  const dz = position.z - camera.position.z;
  const distance = Math.max(1, Math.hypot(dx, dy, dz));
  const metres = distance * METRES_PER_UNIT;

  // the camera's right-hand direction is the first column of its world matrix
  const right = camera.matrixWorld.elements;
  const side = (dx * right[0] + dy * right[1] + dz * right[2]) / distance;

  function path(highs, volume, echo) {
    const input = ctx.createGain();
    const dull = smoothFilter(ctx, 'lowpass', highs);
    input.connect(dull);
    let last = dull;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamp(side * 0.75, -0.75, 0.75);
      dull.connect(panner);
      last = panner;
    }
    last.connect(level(ctx, volume)).connect(engine.output);
    last.connect(level(ctx, echo)).connect(engine.echo);
    return input;
  }

  // each way in is made when it is first used
  let input = null;
  let recorded = null;
  return {
    get input() {
      input ??= path(
        clamp(20000 / (1 + metres / 150), 1500, 16000),
        clamp(120 / metres, 0.12, 1),
        clamp(0.25 + metres / 1000, 0.3, 0.85),
      );
      return input;
    },
    get recorded() {
      recorded ??= path(
        clamp(20000 / (1 + metres / 600), 4000, 18000),
        clamp(320 / metres, 0.35, 1.2),
        0.12,
      );
      return recorded;
    },
    start: ctx.currentTime + Math.min(1.5, metres / SPEED_OF_SOUND),
  };
}
