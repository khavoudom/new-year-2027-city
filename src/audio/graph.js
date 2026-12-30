// The mixing desk every sound plays into:
// output -> compressor -> limiter -> speakers, so many bangs at once never distort,
// and an echo send that plays sounds through the city's echo (see buffers/echo.js).
// It also makes the noise and grain buffers the sounds are built from.
import { makeWhiteNoise, makePinkNoise } from './buffers/noise.js';
import { makeCityEcho } from './buffers/echo.js';
import { makeCrackle, makeClapping } from './buffers/grains.js';
import { level } from './helpers.js';

function compressor(ctx, settings) {
  const node = ctx.createDynamicsCompressor();
  node.threshold.value = settings.threshold;
  node.knee.value = settings.knee;
  node.ratio.value = settings.ratio;
  node.attack.value = settings.attack;
  node.release.value = settings.release;
  return node;
}

export function buildGraph(ctx, lite) {
  const output = level(ctx, 0.8);
  const glue = compressor(ctx, {
    threshold: -20,
    knee: 12,
    ratio: 3.5,
    attack: 0.004,
    release: 0.3,
  });
  const limiter = compressor(ctx, {
    threshold: -3,
    knee: 0,
    ratio: 20,
    attack: 0.001,
    release: 0.1,
  });
  output.connect(glue);
  glue.connect(limiter);
  limiter.connect(ctx.destination);

  const echo = ctx.createConvolver();
  echo.buffer = makeCityEcho(ctx, lite ? 2.4 : 3.2);
  const echoReturn = level(ctx, 0.85);
  echo.connect(echoReturn);
  echoReturn.connect(output);

  const crackles = [];
  for (let i = 0; i < (lite ? 2 : 4); i++) crackles.push(makeCrackle(ctx, 2, lite ? 90 : 130));

  return {
    output,
    echo,
    buffers: {
      white: makeWhiteNoise(ctx, 3),
      pink: makePinkNoise(ctx, 4),
      crackles,
      clapping: makeClapping(ctx, 3, lite ? 18 : 30),
    },
  };
}
