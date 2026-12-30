// Sets up all sounds and the Sound button. Every sound does nothing until sound is on.
import { createAudioEngine } from './context.js';
import { createFireworkSounds } from './fireworks.js';
import { createCrowdSounds } from './crowd.js';
import { createCountdownSounds } from './countdown.js';
import { createSoundToggle } from './toggle.js';
import { loadSoundFiles } from './files.js';

export function createSounds(camera, button) {
  const engine = createAudioEngine();
  const files = loadSoundFiles(engine);
  const fireworks = createFireworkSounds(engine, camera, files);
  const crowd = createCrowdSounds(engine, files);
  const countdown = createCountdownSounds(engine, files);
  createSoundToggle(button, engine);
  return {
    launch: fireworks.launch,
    burst: (position, big) => {
      fireworks.burst(position, big);
      if (big) crowd.cheer(0.5);
      else if (Math.random() < 0.2) crowd.cheer(0.25);
    },
    beep: countdown.beep,
    midnight: () => {
      countdown.zero();
      crowd.cheer(1);
    },
  };
}
