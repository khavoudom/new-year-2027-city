// Places a sound in the city: the farther away, the quieter, duller (fewer highs),
// more echoey and later it arrives, and it comes from the left or right like the
// firework on screen. Returns where to connect the sound and when it should start.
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

  const input = ctx.createGain();
  const dull = smoothFilter(ctx, 'lowpass', clamp(20000 / (1 + metres / 150), 1500, 16000));
  const dry = level(ctx, clamp(120 / metres, 0.12, 1));
  const send = level(ctx, clamp(0.25 + metres / 1000, 0.3, 0.85));
  input.connect(dull);

  let last = dull;
  if (ctx.createStereoPanner) {
    // the camera's right-hand direction is the first column of its world matrix
    const right = camera.matrixWorld.elements;
    const side = (dx * right[0] + dy * right[1] + dz * right[2]) / distance;
    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp(side * 0.75, -0.75, 0.75);
    dull.connect(panner);
    last = panner;
  }
  last.connect(dry);
  last.connect(send);
  dry.connect(engine.output);
  send.connect(engine.echo);

  return {
    input,
    start: ctx.currentTime + Math.min(1.5, metres / SPEED_OF_SOUND),
  };
}
