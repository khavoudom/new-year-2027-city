// The sound engine: one AudioContext and the mixing desk from graph.js. Browsers may
// block audio until the visitor clicks; toggle.js checks that and runs the Sound button.
// Sound pauses while the tab is hidden.
import { lite } from '../config.js';
import { buildGraph } from './graph.js';

// How many fireworks and cheers may sound at the same time.
const MAX_VOICES = lite ? 8 : 18;

// Browsers may refuse to resume audio before a tap; that is expected, so ignore it.
function quiet(promise) {
  if (promise && promise.catch) promise.catch(() => {});
}

export function createAudioEngine() {
  const AudioContextClass =
    typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  let ctx = null;
  let graph = null;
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
    graph = buildGraph(ctx, lite);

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
    lite,
    // true when the visitor has not turned sound off
    get enabled() {
      return enabled;
    },
    // true when sound is on and playing right now (not held back or paused)
    get ready() {
      return enabled && ctx !== null && ctx.state === 'running';
    },
    get context() {
      return ctx;
    },
    get output() {
      return graph.output;
    },
    get echo() {
      return graph.echo;
    },
    get buffers() {
      return graph.buffers;
    },

    // Turns sound on or off.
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

    // Asks for a slot for a sound lasting `seconds`; false when too many are playing.
    // `spare` keeps some slots free for more important sounds.
    takeVoice(seconds, spare = 0) {
      if (!engine.ready || voices >= MAX_VOICES - spare) return false;
      voices++;
      setTimeout(() => voices--, seconds * 1000);
      return true;
    },

    // Runs a function once the AudioContext exists (for background sounds).
    whenStarted(start) {
      onStart.push(start);
      if (ctx) start();
    },
  };
  return engine;
}
