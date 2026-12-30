// Countdown tones: a tick for each of the last ten seconds and a bright sound at zero.
// Recorded files are used when they have loaded; until then, tones made in code.
import { envelope } from './context.js';
import { playBuffer } from './files.js';

export function createCountdownSounds(engine, files) {
  function tone(frequency, start, length, volume, type = 'sine') {
    const ctx = engine.context;
    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const gain = ctx.createGain();
    envelope(gain, start, volume, 0.01, length);
    oscillator.connect(gain).connect(engine.output);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  }

  // secondsLeft from 10 down to 1; the pitch rises as midnight gets closer
  function beep(secondsLeft) {
    if (!engine.ready) return;
    const recording = files.pick('tick');
    if (recording) {
      // a little higher each second as midnight gets closer
      playBuffer(engine, recording, { volume: 0.8, rate: 1 + (10 - secondsLeft) * 0.03 });
      return;
    }
    const now = engine.context.currentTime;
    tone(660 + (10 - secondsLeft) * 30, now, 0.25, 0.25);
  }

  function zero() {
    if (!engine.ready) return;
    const recording = files.pick('midnight');
    if (recording) {
      playBuffer(engine, recording, { volume: 0.9 });
      return;
    }
    const now = engine.context.currentTime;
    [523, 659, 784, 1047].forEach((frequency, i) =>
      tone(frequency, now + i * 0.03, 1.6, 0.18, 'triangle'),
    );
  }

  return { beep, zero };
}
