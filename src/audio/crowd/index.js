// Crowd sounds: the murmur that plays all the time, and cheers when fireworks burst
// and at midnight. Small cheers are spaced out so they don't pile up.
import { startMurmur } from './murmur.js';
import { playCheer } from './cheer.js';

const SMALL_CHEER_GAP = 3;

export function createCrowdSounds(engine) {
  let lastCheer = -Infinity;
  engine.whenStarted(() => startMurmur(engine));

  function cheer(strength = 0.4) {
    if (!engine.ready) return;
    const now = engine.context.currentTime;
    if (strength < 0.8 && now - lastCheer < SMALL_CHEER_GAP) return;
    // the midnight cheer always plays; smaller ones need a free slot
    if (strength < 0.8 && !engine.takeVoice(1.6 + strength * 3.5)) return;
    lastCheer = now;
    playCheer(engine, strength);
  }

  return { cheer };
}
