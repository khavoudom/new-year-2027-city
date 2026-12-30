// The sound engine: one AudioContext, created only after the visitor turns sound on
// (browsers block audio until a tap or click). All sounds go through a compressor so
// many fireworks at once don't distort. Sound pauses while the tab is hidden.
import { lite } from '../config.js';

// How many short sounds may play at the same time.
const MAX_VOICES = lite ? 6 : 14;

// Browsers may refuse to resume audio before a tap; that is expected, so ignore it.
function quiet(promise) {
  if (promise && promise.catch) promise.catch(() => {});
}

export function createAudioEngine() {
  const AudioContextClass =
    typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  let ctx = null;
  let output = null;
  let noise = null;
  let enabled = false;
  let voices = 0;
  const onStart = [];

  function setup() {
    if (ctx || !AudioContextClass) return Boolean(ctx);
    try {
      ctx = new AudioContextClass();
    } catch (error) {
      ctx = null;
      return false;
    }
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 6;
    output = ctx.createGain();
    output.gain.value = 0.8;
    output.connect(compressor);
    compressor.connect(ctx.destination);

    // two seconds of white noise, reused by every noisy sound
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (!ctx || !enabled) return;
        if (document.hidden) quiet(ctx.suspend());
        else quiet(ctx.resume());
      });
    }
    onStart.forEach((start) => start());
    return true;
  }

  const engine = {
    // true when the visitor has turned sound on
    get enabled() {
      return enabled;
    },
    // true when sound is on and playing right now (not paused by a hidden tab)
    get ready() {
      return enabled && ctx !== null && ctx.state === 'running';
    },
    get context() {
      return ctx;
    },
    get output() {
      return output;
    },
    get noise() {
      return noise;
    },

    // Turns sound on or off. Must be called from a tap or click the first time.
    setEnabled(on) {
      enabled = on;
      if (on) {
        if (!setup()) {
          enabled = false;
          return false;
        }
        quiet(ctx.resume());
      } else if (ctx) {
        quiet(ctx.suspend());
      }
      return enabled;
    },

    // Asks for a slot for a short sound; returns false when too many are playing.
    takeVoice(seconds) {
      if (!engine.ready || voices >= MAX_VOICES) return false;
      voices++;
      setTimeout(() => voices--, seconds * 1000);
      return true;
    },

    // A noise source starting at a random place in the noise buffer.
    noiseSource() {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = noise.duration;
      return source;
    },

    // Runs a function once the AudioContext exists (for background sounds).
    whenStarted(start) {
      onStart.push(start);
      if (ctx) start();
    },
  };
  return engine;
}

// Shapes a gain node: quick rise to peak, then fall to silence over `length` seconds.
export function envelope(gain, start, peak, attack, length) {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
}
