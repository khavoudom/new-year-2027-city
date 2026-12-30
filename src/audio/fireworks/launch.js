// The launch: a soft thud from the mortar tube, then the whoosh of the rocket rising.
// About one rocket in four whistles as it climbs.
import { envelope, level, noiseSource, random, smoothFilter, startNoise } from '../helpers.js';

function thud(engine, place) {
  const ctx = engine.context;
  const start = place.start;
  const source = noiseSource(ctx, engine.buffers.pink);
  const filter = smoothFilter(ctx, 'lowpass', random(250, 400));
  const gain = ctx.createGain();
  envelope(gain, start, random(0.35, 0.5), 0.003, random(0.12, 0.2));
  source.connect(filter).connect(gain).connect(place.input);
  startNoise(source, start, 0.25);
}

function whoosh(engine, place, length) {
  const ctx = engine.context;
  const start = place.start + 0.03;
  const source = noiseSource(ctx, engine.buffers.white);
  const filter = smoothFilter(ctx, 'bandpass', 400);
  filter.Q.value = random(0.8, 1.4);
  filter.frequency.setValueAtTime(random(250, 450), start);
  filter.frequency.exponentialRampToValueAtTime(random(1800, 3200), start + length);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.18, 0.3), length * 0.35, length);
  source.connect(filter).connect(gain).connect(place.input);
  startNoise(source, start, length + 0.05);
}

function whistle(engine, place, length) {
  const ctx = engine.context;
  const start = place.start + 0.05;
  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(random(900, 1300), start);
  oscillator.frequency.exponentialRampToValueAtTime(random(2000, 3000), start + length * 0.9);
  // a gentle wobble, like air through a paper tube
  const wobble = ctx.createOscillator();
  wobble.frequency.value = random(5, 9);
  const wobbleDepth = level(ctx, random(15, 40));
  wobble.connect(wobbleDepth).connect(oscillator.frequency);
  const gain = ctx.createGain();
  envelope(gain, start, random(0.04, 0.07), 0.1, length);
  oscillator.connect(gain).connect(place.input);
  oscillator.start(start);
  wobble.start(start);
  oscillator.stop(start + length + 0.05);
  wobble.stop(start + length + 0.05);
}

export function playLaunch(engine, place, recordings) {
  const length = random(0.9, 1.5);
  thud(engine, place);
  if (Math.random() < 0.25 && recordings.play('whistle', place, { volume: random(0.04, 0.09) })) {
    return;
  }
  if (recordings.play('rise', place, { volume: random(0.07, 0.14) })) return;
  whoosh(engine, place, length);
  if (Math.random() < 0.25) whistle(engine, place, length);
}
