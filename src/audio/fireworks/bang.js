// The bang of a bursting shell, made of three parts that all start at once:
// - crack: a split second of hiss that quickly turns dull
// - rumble: deep pink noise that rolls on for a second
// - thump: a deep drop in pitch you feel more than hear
// Every bang gets its own size, so no two sound alike. Some shells bang twice.
import { envelope, noiseSource, random, smoothFilter, startNoise } from '../helpers.js';

function crack(engine, place, start, size) {
  const ctx = engine.context;
  const length = random(0.12, 0.25) * size;
  const source = noiseSource(ctx, engine.buffers.white);
  const filter = smoothFilter(ctx, 'lowpass', 8000);
  filter.frequency.setValueAtTime(random(5000, 9000), start);
  filter.frequency.exponentialRampToValueAtTime(random(400, 800), start + length * 0.7);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.7, 0.95) * size, 0.002, length);
  source.connect(filter).connect(gain).connect(place.input);
  startNoise(source, start, length + 0.05);
}

function rumble(engine, place, start, size) {
  const ctx = engine.context;
  const length = random(0.7, 1.4) * size;
  const source = noiseSource(ctx, engine.buffers.pink);
  const filter = smoothFilter(ctx, 'lowpass', 400);
  filter.frequency.setValueAtTime(random(280, 480), start);
  filter.frequency.exponentialRampToValueAtTime(random(90, 140), start + length);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.8, 1.1) * size, 0.01, length);
  source.connect(filter).connect(gain).connect(place.input);
  startNoise(source, start, length + 0.05);
}

function thump(engine, place, start, size) {
  const ctx = engine.context;
  const length = random(0.3, 0.5);
  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(random(60, 90), start);
  oscillator.frequency.exponentialRampToValueAtTime(35, start + length * 0.8);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.6, 0.85) * size, 0.004, length);
  oscillator.connect(gain).connect(place.input);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

export function playBang(engine, place, big) {
  const size = big ? random(1.05, 1.35) : random(0.7, 1);
  crack(engine, place, place.start, size);
  rumble(engine, place, place.start, size);
  thump(engine, place, place.start, size);
  if (Math.random() < 0.2) {
    // a smaller second report right after the first: "ba-boom"
    const echo = place.start + random(0.06, 0.16);
    crack(engine, place, echo, size * 0.6);
    rumble(engine, place, echo, size * 0.5);
  }
}
