// Countdown tones: a soft beep for each of the last ten seconds, a little higher each
// time, and a gentle chord at midnight. Both ring out a little in the city's echo.
import { envelope, level } from './helpers.js';

function tone(engine, frequency, start, length, volume, echo) {
  const ctx = engine.context;
  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  const gain = ctx.createGain();
  envelope(gain, start, volume, 0.01, length);
  oscillator.connect(gain);
  gain.connect(engine.output);
  gain.connect(level(ctx, echo)).connect(engine.echo);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

export function createCountdownSounds(engine) {
  // secondsLeft from 10 down to 1
  function beep(secondsLeft) {
    if (!engine.ready) return;
    const now = engine.context.currentTime;
    tone(engine, 880 + (10 - secondsLeft) * 25, now, 0.22, 0.12, 0.25);
  }

  function zero() {
    if (!engine.ready) return;
    const now = engine.context.currentTime;
    [523, 659, 784, 1047].forEach((frequency, i) =>
      tone(engine, frequency, now + i * 0.04, 1.8, 0.06, 0.35),
    );
  }

  return { beep, zero };
}
