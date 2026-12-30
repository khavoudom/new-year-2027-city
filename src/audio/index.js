// Sets up all sounds and the Sound button. All sounds are made in code, no files.
// Sound plays by itself if the browser allows it, and otherwise once the button is clicked.
import { createAudioEngine } from './context.js';
import { createFireworkSounds } from './fireworks/index.js';
import { createCrowdSounds } from './crowd/index.js';
import { createCountdownSounds } from './countdown.js';
import { createSoundToggle } from './toggle.js';

export function createSounds(camera, button) {
  const engine = createAudioEngine();
  const fireworks = createFireworkSounds(engine, camera);
  const crowd = createCrowdSounds(engine);
  const countdown = createCountdownSounds(engine);
  createSoundToggle(button, engine);
  return {
    launch: fireworks.launch,
    burst: (position, big) => {
      fireworks.burst(position, big);
      if (big) crowd.cheer(0.5);
      else if (Math.random() < 0.2) crowd.cheer(0.25);
    },
    beep: countdown.beep,
    cheer: crowd.cheer,
    midnight: () => {
      countdown.zero();
      crowd.cheer(1);
    },
  };
}
