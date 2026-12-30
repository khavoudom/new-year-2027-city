// Recorded sounds in assets/sounds/. Each name can list several files; one is picked
// at random each time so repeats don't sound the same. Files load in the background
// as soon as sound is on. A name whose files are missing falls back to a sound made in code.
const FOLDER = 'assets/sounds/';

export const SOUND_FILES = {
  launch: ['launch-1.mp3', 'launch-2.mp3'],
  burst: ['burst-1.mp3', 'burst-2.mp3', 'burst-3.mp3'],
  cheer: ['cheer-small.mp3'],
  bigCheer: ['cheer-big.mp3'],
  ambience: ['ambience.mp3'],
  tick: ['tick.mp3'],
  midnight: ['midnight.mp3'],
};

// Loads every file once; returns { name: [AudioBuffer, ...] } filled in as files arrive.
export function loadSoundFiles(engine) {
  const buffers = {};
  let started = false;

  const loadOne = async (name, file) => {
    try {
      const response = await fetch(FOLDER + file);
      if (!response.ok) return;
      const data = await response.arrayBuffer();
      const buffer = await new Promise((resolve, reject) =>
        engine.context.decodeAudioData(data, resolve, reject),
      );
      (buffers[name] = buffers[name] || []).push(buffer);
    } catch (error) {
      // missing or unreadable file: the sound made in code is used instead
    }
  };

  engine.whenStarted(() => {
    if (started || typeof fetch === 'undefined') return;
    started = true;
    for (const [name, files] of Object.entries(SOUND_FILES)) {
      files.forEach((file) => loadOne(name, file));
    }
  });

  return {
    // a random loaded buffer for this name, or null while none is loaded
    pick(name) {
      const list = buffers[name];
      return list && list.length ? list[(Math.random() * list.length) | 0] : null;
    },
    has(name) {
      return Boolean(buffers[name] && buffers[name].length);
    },
  };
}

// Plays a buffer once. rate changes speed and pitch a little for variety.
export function playBuffer(engine, buffer, { volume = 1, delay = 0, rate = 1 } = {}) {
  if (!engine.takeVoice(buffer.duration / rate + delay)) return;
  const ctx = engine.context;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(engine.output);
  source.start(ctx.currentTime + delay);
}
