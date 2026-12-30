// Small helpers shared by all sounds.

// A random number between min and max.
export function random(min, max) {
  return min + Math.random() * (max - min);
}

// A random item from a list.
export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// A looping noise player that starts at a random place, so no two sounds match.
export function noiseSource(ctx, buffer) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

export function startNoise(source, start, length) {
  source.start(start, Math.random() * source.buffer.duration);
  source.stop(start + length);
}

// A filter with no resonance, so it never rings or whistles on its own.
export function smoothFilter(ctx, type, frequency) {
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = type === 'bandpass' ? 0.7 : 0;
  return filter;
}

// Shapes a gain: rise to peak in `attack` seconds, then fade to silence by `length`.
export function envelope(gain, start, peak, attack, length) {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
}

// Like envelope, but holds near the peak for `hold` seconds before fading:
// a swell that stays up for a while, like a crowd cheering.
export function swell(gain, start, peak, attack, hold, length) {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.linearRampToValueAtTime(peak * 0.75, start + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
}

// A gain node set to a fixed level.
export function level(ctx, value) {
  const gain = ctx.createGain();
  gain.gain.value = value;
  return gain;
}
