// The murmur of the crowd and the city, playing all the time. Each layer is one
// group of talkers: soft noise whose loudness rises and falls in syllables and
// whose tone glides between vowel sounds, so together they sound like many people
// chatting. Under it, the low hum of distant traffic.
import { level, noiseSource, random, smoothFilter } from '../helpers.js';

const BASE_VOLUME = 0.035;
const PLAN_AHEAD_MS = 500;

// Plans the next half second of syllables for one group of talkers.
function talk(layer, now) {
  for (let time = 0; time < PLAN_AHEAD_MS / 1000; time += random(0.12, 0.28)) {
    const at = now + time;
    layer.gain.gain.setTargetAtTime(BASE_VOLUME * random(0.15, 1), at, 0.04);
    layer.filter.frequency.setTargetAtTime(random(400, 2200), at, 0.06);
  }
}

export function startMurmur(engine) {
  const ctx = engine.context;
  const warm = smoothFilter(ctx, 'lowpass', 3000);
  warm.connect(engine.output);
  warm.connect(level(ctx, 0.25)).connect(engine.echo);

  const layers = [];
  for (let i = 0; i < (engine.lite ? 3 : 6); i++) {
    const source = noiseSource(ctx, engine.buffers.pink);
    const filter = smoothFilter(ctx, 'bandpass', random(400, 2200));
    filter.Q.value = random(2, 3);
    const gain = level(ctx, BASE_VOLUME * 0.5);
    source.connect(filter).connect(gain).connect(warm);
    source.start(0, Math.random() * source.buffer.duration);
    layers.push({ filter, gain });
  }

  const traffic = noiseSource(ctx, engine.buffers.pink);
  traffic
    .connect(smoothFilter(ctx, 'lowpass', 150))
    .connect(level(ctx, 0.04))
    .connect(warm);
  traffic.start(0, Math.random() * traffic.buffer.duration);

  const plan = () => {
    if (!engine.ready) return;
    layers.forEach((layer) => talk(layer, ctx.currentTime));
  };
  plan();
  setInterval(plan, PLAN_AHEAD_MS);
}
