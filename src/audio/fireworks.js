// Firework sounds: a whoosh at launch, then a bang and a crackle when the rocket bursts.
// Recorded files are used when they have loaded; until then, sounds made in code.
// Far-away fireworks are quieter and their bang arrives a little later.
import { envelope } from './context.js';
import { playBuffer } from './files.js';

const SPEED_OF_SOUND = 340;

export function createFireworkSounds(engine, camera, files) {
  const loudness = (position) => {
    const distance = camera.position.distanceTo(position);
    return {
      volume: Math.min(1, Math.max(0.12, 80 / distance)),
      delay: Math.min(0.6, distance / SPEED_OF_SOUND),
    };
  };

  function launch(position) {
    const recording = files.pick('launch');
    if (recording) {
      playBuffer(engine, recording, {
        volume: 0.6 * loudness(position).volume,
        rate: 0.9 + Math.random() * 0.2,
      });
      return;
    }
    if (!engine.takeVoice(1.2)) return;
    const ctx = engine.context;
    const { volume } = loudness(position);
    const now = ctx.currentTime;
    const source = engine.noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 6;
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 1);
    const gain = ctx.createGain();
    envelope(gain, now, 0.25 * volume, 0.15, 1.1);
    source.connect(filter).connect(gain).connect(engine.output);
    source.start(now, Math.random() * 1.5);
    source.stop(now + 1.2);
  }

  function burst(position, big) {
    const recording = files.pick('burst');
    if (recording) {
      const { volume, delay } = loudness(position);
      playBuffer(engine, recording, {
        volume: (big ? 1 : 0.75) * volume,
        delay,
        rate: (big ? 0.85 : 0.95) + Math.random() * 0.2,
      });
      return;
    }
    if (!engine.takeVoice(2)) return;
    const ctx = engine.context;
    const { volume, delay } = loudness(position);
    const now = ctx.currentTime + delay;

    // bang: a short burst of low noise and a deep thump
    const bang = engine.noiseSource();
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = big ? 900 : 1300;
    const bangGain = ctx.createGain();
    envelope(bangGain, now, (big ? 1 : 0.7) * volume, 0.005, big ? 1.2 : 0.8);
    bang.connect(low).connect(bangGain).connect(engine.output);
    bang.start(now, Math.random() * 1.5);
    bang.stop(now + 1.3);

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(big ? 70 : 95, now);
    thump.frequency.exponentialRampToValueAtTime(35, now + 0.4);
    const thumpGain = ctx.createGain();
    envelope(thumpGain, now, 0.8 * volume, 0.005, 0.5);
    thump.connect(thumpGain).connect(engine.output);
    thump.start(now);
    thump.stop(now + 0.55);

    // crackle: many tiny clicks spread over a second
    const crackle = engine.noiseSource();
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 3000;
    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0, now);
    const clicks = big ? 40 : 24;
    for (let i = 0; i < clicks; i++) {
      const t = now + 0.25 + Math.random() * 1.2;
      crackleGain.gain.setValueAtTime(0.35 * volume * Math.random(), t);
      crackleGain.gain.setValueAtTime(0, t + 0.012);
    }
    crackle.connect(high).connect(crackleGain).connect(engine.output);
    crackle.start(now, Math.random() * 1.5);
    crackle.stop(now + 1.6);
  }

  return { launch, burst };
}
