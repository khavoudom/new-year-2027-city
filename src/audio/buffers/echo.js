// The sound of the open city: a stereo "room" that a bang is played through, so it
// booms and echoes off the buildings. It starts with a few separate echoes, then a
// long rumble that gets darker (less hiss) as it dies away, like sound outdoors.
import { random } from '../helpers.js';

const ECHOES = 7;

export function makeCityEcho(ctx, seconds) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  const fadeIn = Math.floor(rate * 0.03);
  const decay = 6.9 / seconds; // about 60 dB quieter by the end

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);

    // the long tail: noise that fades out and loses its highs over time
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const time = i / rate;
      const brightness = 0.85 * (1 - time / seconds) + 0.04;
      smooth += brightness * (Math.random() * 2 - 1 - smooth);
      const rise = i < fadeIn ? i / fadeIn : 1;
      data[i] = smooth * Math.exp(-decay * time) * rise * 0.6;
    }

    // separate echoes off nearby buildings, different in each ear
    for (let e = 0; e < ECHOES; e++) {
      const time = random(0.05, 0.6);
      const start = Math.floor(time * rate);
      const size = Math.floor(rate * random(0.004, 0.012));
      const strength = random(0.4, 0.9) * Math.exp(-time * 2.5);
      let echo = 0;
      for (let j = 0; j < size && start + j < length; j++) {
        echo += 0.5 * (Math.random() * 2 - 1 - echo);
        data[start + j] += echo * strength * Math.exp((-4 * j) / size);
      }
    }
  }
  return buffer;
}
