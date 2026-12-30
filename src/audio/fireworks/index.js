// Firework sounds: a thud and whoosh at launch, then a bang at the burst, sometimes
// followed by crackling or a sizzle. Each sound is placed in the city (spatial.js).
import { placeSound } from '../spatial.js';
import { playLaunch } from './launch.js';
import { playBang } from './bang.js';
import { playCrackle, playSizzle } from './crackle.js';

// Launch sounds leave this many slots free for the bangs.
const SPARE_FOR_BANGS = 4;

export function createFireworkSounds(engine, camera) {
  function launch(position) {
    if (!engine.takeVoice(1.8, SPARE_FOR_BANGS)) return;
    playLaunch(engine, placeSound(engine, camera, position));
  }

  function burst(position, big) {
    if (!engine.takeVoice(big ? 3 : 2.4)) return;
    const place = placeSound(engine, camera, position);
    playBang(engine, place, big);
    const roll = Math.random();
    if (roll < (big ? 0.55 : 0.35)) playCrackle(engine, place, big);
    else if (roll < (big ? 0.75 : 0.5)) playSizzle(engine, place);
  }

  return { launch, burst };
}
