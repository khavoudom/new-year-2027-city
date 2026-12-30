// What some shells do after the bang:
// - crackle: hundreds of sharp pops spread over a second or two (buffers/grains.js)
// - sizzle: a soft glittering hiss that fades as the sparks fall
import { envelope, noiseSource, pick, random, smoothFilter, startNoise } from '../helpers.js';

export function playCrackle(engine, place, big) {
  const ctx = engine.context;
  const start = place.start + random(0.25, 0.6);
  const source = ctx.createBufferSource();
  source.buffer = pick(engine.buffers.crackles);
  source.playbackRate.value = random(0.8, 1.25);
  const gain = ctx.createGain();
  gain.gain.value = (big ? 0.5 : 0.38) * random(0.7, 1);
  source.connect(gain).connect(place.input);
  source.start(start);
}

export function playSizzle(engine, place) {
  const ctx = engine.context;
  const start = place.start + random(0.2, 0.4);
  const length = random(1.5, 2.5);
  const source = noiseSource(ctx, engine.buffers.white);
  const filter = smoothFilter(ctx, 'highpass', random(4500, 7000));
  const gain = ctx.createGain();
  envelope(gain, start, random(0.08, 0.14), length * 0.25, length);
  source.connect(filter).connect(gain).connect(place.input);
  startNoise(source, start, length + 0.05);
}
