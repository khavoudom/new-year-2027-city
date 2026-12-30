// Real fireworks, recorded outdoors (the sounds folder says where each one is from).
// They load once sound is on. Until then, or if they can't load, `play` returns false
// and the sounds made in code are used instead.
import { level, random } from '../helpers.js';

const FILES = {
  bang: ['bang-1', 'bang-2', 'bang-3', 'bang-4', 'bang-5', 'bang-6', 'bang-7', 'bang-8'],
  boom: ['boom'],
  crackle: ['crackle-1', 'crackle-2'],
  rise: ['rise-1', 'rise-2'],
  whistle: ['whistle-1', 'whistle-2', 'whistle-3'],
};
const FOLDER = new URL('../../../sounds/', import.meta.url);

async function load(ctx, name) {
  const response = await fetch(new URL(`${name}.mp3`, FOLDER));
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const data = await response.arrayBuffer();
  // older Safari only knows the callback form
  return new Promise((resolve, reject) => ctx.decodeAudioData(data, resolve, reject));
}

export function createRecordings(engine) {
  const loaded = {};
  const last = {};

  engine.whenStarted(() => {
    for (const [kind, names] of Object.entries(FILES)) {
      loaded[kind] = [];
      for (const name of names) {
        load(engine.context, name).then(
          (buffer) => loaded[kind].push(buffer),
          () => {}, // the sounds made in code stand in for it
        );
      }
    }
  });

  // a random recording, but not the one just played
  function choose(kind) {
    const all = loaded[kind] || [];
    const others = all.filter((buffer) => buffer !== last[kind]);
    const list = others.length ? others : all;
    last[kind] = list[Math.floor(Math.random() * list.length)];
    return last[kind];
  }

  // Plays a recording at `place`. A slower speed makes it deeper and longer, like a
  // bigger shell. Returns false if there is none to play.
  function play(kind, place, { start = place.start, volume = 1, speed = [0.92, 1.1] } = {}) {
    const buffer = choose(kind);
    if (!buffer) return false;
    const source = engine.context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = random(...speed);
    source.connect(level(engine.context, volume)).connect(place.recorded);
    source.start(start);
    return true;
  }

  return { play };
}
