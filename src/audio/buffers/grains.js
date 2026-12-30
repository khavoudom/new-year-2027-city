// Sounds built from many tiny grains, written straight into a buffer:
// - crackle: the sharp pops of crackling fireworks, thick at first then thinning out
// - clapping: a crowd clapping out of time with each other
import { random } from '../helpers.js';

// Writes one short noise grain into both channels at `start`, placed left or right.
function addGrain(left, right, start, size, strength, pan, smoothness) {
  const leftGain = Math.cos((pan * Math.PI) / 2) * strength;
  const rightGain = Math.sin((pan * Math.PI) / 2) * strength;
  let value = 0;
  for (let j = 0; j < size && start + j < left.length; j++) {
    value += smoothness * (Math.random() * 2 - 1 - value);
    const shape = Math.exp((-5 * j) / size);
    left[start + j] += value * shape * leftGain;
    right[start + j] += value * shape * rightGain;
  }
}

// Takes out the deep end, so grains sound crisp rather than like knocks.
function removeLows(data, amount) {
  let previousIn = 0;
  let previousOut = 0;
  for (let i = 0; i < data.length; i++) {
    const out = amount * (previousOut + data[i] - previousIn);
    previousIn = data[i];
    previousOut = out;
    data[i] = out;
  }
}

export function makeCrackle(ctx, seconds, count) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, Math.floor(rate * seconds), rate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  for (let i = 0; i < count; i++) {
    // most pops come early, fewer and fewer later
    const time = seconds * 0.85 * Math.pow(Math.random(), 1.6);
    const fade = 1 - (0.6 * time) / seconds;
    const pan = random(0.15, 0.85);
    const pops = Math.random() < 0.3 ? Math.floor(random(2, 5)) : 1;
    for (let p = 0; p < pops; p++) {
      const start = Math.floor((time + p * random(0.008, 0.03)) * rate);
      const size = Math.floor(rate * random(0.0006, 0.003));
      const strength = (0.25 + 0.75 * Math.pow(Math.random(), 2)) * fade;
      addGrain(left, right, start, size, strength, pan, random(0.6, 1));
    }
  }
  removeLows(left, 0.92);
  removeLows(right, 0.92);
  return buffer;
}

export function makeClapping(ctx, seconds, people) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, Math.floor(rate * seconds), rate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  for (let person = 0; person < people; person++) {
    const beat = random(0.28, 0.45);
    const pan = random(0.1, 0.9);
    const loudness = random(0.2, 1);
    for (let time = random(0, beat); time < seconds - 0.03; time += beat * random(0.9, 1.1)) {
      const size = Math.floor(rate * random(0.006, 0.014));
      addGrain(left, right, Math.floor(time * rate), size, loudness * random(0.6, 1), pan, 0.45);
    }
  }
  removeLows(left, 0.85);
  removeLows(right, 0.85);
  return buffer;
}
