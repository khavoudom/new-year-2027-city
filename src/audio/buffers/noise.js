// Noise recordings made in code: white noise (hiss) and pink noise (a deeper rush,
// like wind or a crowd). Both loop without a click at the joint.
const FADE_SECONDS = 0.05;

// Blends the extra samples at the end into the start, so the loop joint is smooth.
function loopBuffer(ctx, samples, seconds) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const fade = Math.floor(rate * FADE_SECONDS);
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = samples[i];
  for (let i = 0; i < fade; i++) {
    const mix = i / fade;
    data[i] = samples[i] * Math.sqrt(mix) + samples[length + i] * Math.sqrt(1 - mix);
  }
  return buffer;
}

export function makeWhiteNoise(ctx, seconds) {
  const count = Math.floor(ctx.sampleRate * (seconds + FADE_SECONDS)) + 1;
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i++) samples[i] = Math.random() * 2 - 1;
  return loopBuffer(ctx, samples, seconds);
}

// Pink noise by Paul Kellet's method: white noise through a set of gentle filters.
export function makePinkNoise(ctx, seconds) {
  const count = Math.floor(ctx.sampleRate * (seconds + FADE_SECONDS)) + 1;
  const samples = new Float32Array(count);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < count; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    samples[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return loopBuffer(ctx, samples, seconds);
}
