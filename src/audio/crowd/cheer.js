// A cheer from the crowd: a swell of many voices. Several soft filters glide around
// the range of the human voice, so the roar moves like "ahh", "ooh" and "yeah".
// Big cheers add clapping and a few whistles. strength 0..1 sets size and length.
import {
  envelope,
  level,
  noiseSource,
  random,
  smoothFilter,
  startNoise,
  swell,
} from '../helpers.js';

// Moves a filter between vowel sounds at random for `length` seconds.
function glideVoice(filter, start, length) {
  for (let time = 0; time < length; time += random(0.15, 0.35)) {
    filter.frequency.setTargetAtTime(random(350, 2200), start + time, 0.08);
  }
}

function roar(engine, start, length, strength, mix) {
  const ctx = engine.context;
  const source = noiseSource(ctx, engine.buffers.pink);
  const bright = smoothFilter(ctx, 'lowpass', 3500);
  source.connect(bright);
  bright
    .connect(smoothFilter(ctx, 'bandpass', 900))
    .connect(level(ctx, 0.5))
    .connect(mix);
  const voices = engine.lite ? 2 : 3 + Math.round(strength * 2);
  for (let i = 0; i < voices; i++) {
    const voice = smoothFilter(ctx, 'bandpass', random(500, 1500));
    voice.Q.value = random(1.5, 3);
    glideVoice(voice, start, length);
    bright
      .connect(voice)
      .connect(level(ctx, random(0.6, 1.2)))
      .connect(mix);
  }
  startNoise(source, start, length + 0.1);
}

function clapping(engine, start, length, strength, mix) {
  const ctx = engine.context;
  const source = ctx.createBufferSource();
  source.buffer = engine.buffers.clapping;
  source.loop = true;
  const gain = ctx.createGain();
  swell(gain, start, 0.5 * strength, 0.6, length * 0.4, length);
  source.connect(gain).connect(mix);
  source.start(start + 0.3, Math.random() * source.buffer.duration);
  source.stop(start + length + 0.3);
}

// A person whistling with their fingers: a quick slide up and down.
function fingerWhistle(engine, start, mix) {
  const ctx = engine.context;
  const oscillator = ctx.createOscillator();
  const low = random(1600, 2000);
  oscillator.frequency.setValueAtTime(low, start);
  oscillator.frequency.exponentialRampToValueAtTime(low * 1.4, start + 0.25);
  oscillator.frequency.exponentialRampToValueAtTime(low * 1.15, start + 0.8);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.02, 0.035), 0.05, 0.9);
  oscillator.connect(gain).connect(mix);
  oscillator.start(start);
  oscillator.stop(start + 1);
}

export function playCheer(engine, strength) {
  const ctx = engine.context;
  const now = ctx.currentTime;
  const length = 1.6 + strength * 3.5;
  const mix = ctx.createGain();
  const attack = 0.25 + strength * 0.4;
  swell(mix, now, 0.06 + strength * 0.16, attack, length * 0.45, length);
  mix.connect(engine.output);
  mix.connect(level(ctx, 0.3)).connect(engine.echo);

  roar(engine, now, length, strength, mix);
  if (strength >= 0.5) clapping(engine, now, length, strength, mix);
  if (strength >= 0.8) {
    for (let i = 0; i < 3; i++) fingerWhistle(engine, now + random(0.3, 2), mix);
  }
  return length;
}
