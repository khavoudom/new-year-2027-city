// Firework sounds: a thud and whoosh at launch, then a bang at the burst, sometimes
// followed by crackling or a sizzle. Each sound is placed in the city (spatial.js).
// They are real recordings (recordings.js), with sounds made in code to stand in.
import { random } from '../helpers.js';
import { placeSound } from '../spatial.js';
import { createRecordings } from './recordings.js';
import { playLaunch } from './launch.js';
import { playBang } from './bang.js';
import { playCrackle, playSizzle } from './crackle.js';

// Launch sounds leave this many slots free for the bangs.
const SPARE_FOR_BANGS = 4;

export function createFireworkSounds(engine, camera) {
  const recordings = createRecordings(engine);

  // a bang with a deep boom underneath; big shells sound slower, deeper and louder
  function bang(place, big) {
    const played = recordings.play('bang', place, {
      volume: big ? random(0.9, 1.15) : random(0.55, 0.85),
      speed: big ? [0.74, 0.95] : [0.92, 1.12],
    });
    if (!played) {
      playBang(engine, place, big);
      return;
    }
    recordings.play('boom', place, {
      volume: big ? random(0.6, 0.9) : random(0.35, 0.6),
      speed: big ? [0.8, 1] : [1, 1.3],
    });
  }

  function crackle(place, big) {
    const start = place.start + random(0.25, 0.6);
    const volume = (big ? 0.6 : 0.45) * random(0.7, 1);
    if (!recordings.play('crackle', place, { start, volume })) playCrackle(engine, place, big);
  }

  function launch(position) {
    if (!engine.takeVoice(1.8, SPARE_FOR_BANGS)) return;
    playLaunch(engine, placeSound(engine, camera, position), recordings);
  }

  function burst(position, big) {
    if (!engine.takeVoice(big ? 3 : 2.4)) return;
    const place = placeSound(engine, camera, position);
    bang(place, big);
    const roll = Math.random();
    if (roll < (big ? 0.55 : 0.35)) crackle(place, big);
    else if (roll < (big ? 0.75 : 0.5)) playSizzle(engine, place);
  }

  return { launch, burst };
}
