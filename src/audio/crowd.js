// Crowd sounds: a soft murmur of the city and the crowd that plays all the time,
// and cheers when fireworks burst and at midnight. Recorded files are used when they
// have loaded; until then, sounds made in code.
import { lite } from '../config.js';
import { envelope } from './context.js';
import { playBuffer } from './files.js';

const AMBIENCE_VOLUME = 0.35;

export function createCrowdSounds(engine, files) {
  let murmur = null;

  // background murmur: band-passed noise whose loudness drifts slowly
  engine.whenStarted(() => {
    const ctx = engine.context;
    const source = engine.noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 600;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    const drift = ctx.createOscillator();
    drift.frequency.value = 0.15;
    const driftDepth = ctx.createGain();
    driftDepth.gain.value = 0.025;
    drift.connect(driftDepth).connect(gain.gain);
    source.connect(filter).connect(gain).connect(engine.output);
    source.start();
    drift.start();
    murmur = gain;
  });

  // once the recorded ambience has loaded, loop it and fade the made-up murmur out
  let ambienceStarted = false;
  const startAmbience = () => {
    if (ambienceStarted || !engine.context) return;
    const recording = files.pick('ambience');
    if (!recording) return;
    ambienceStarted = true;
    const ctx = engine.context;
    const source = ctx.createBufferSource();
    source.buffer = recording;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(AMBIENCE_VOLUME, ctx.currentTime + 3);
    source.connect(gain).connect(engine.output);
    source.start();
    if (murmur) murmur.gain.setTargetAtTime(0, ctx.currentTime, 1);
  };
  // check once a second for two minutes, then give up and keep the made-up murmur
  let checks = 0;
  const ambienceTimer = setInterval(() => {
    startAmbience();
    checks++;
    if (ambienceStarted || checks > 120) clearInterval(ambienceTimer);
  }, 1000);

  let lastCheer = 0;

  // A cheer: strength 0..1 sets how loud and long. Small cheers are spaced out.
  function cheer(strength = 0.4) {
    if (!engine.ready) return;
    const ctx = engine.context;
    const now = ctx.currentTime;
    if (strength < 0.8 && now - lastCheer < 3) return;
    const recording = files.pick(strength >= 0.8 ? 'bigCheer' : 'cheer') || files.pick('cheer');
    if (recording) {
      lastCheer = now;
      playBuffer(engine, recording, {
        volume: 0.4 + strength * 0.6,
        rate: 0.95 + Math.random() * 0.1,
      });
      return;
    }
    const length = 1.5 + strength * 3;
    if (!engine.takeVoice(length)) return;
    lastCheer = now;

    // the roar of many voices
    const source = engine.noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    envelope(gain, now, 0.12 + strength * 0.35, 0.3, length);
    source.connect(filter).connect(gain).connect(engine.output);
    source.start(now, Math.random() * 1.5);
    source.stop(now + length + 0.1);

    // a few "woo" voices sliding up
    const woos = lite ? 2 : Math.round(3 + strength * 5);
    for (let i = 0; i < woos; i++) {
      const start = now + Math.random() * 0.8;
      const voice = ctx.createOscillator();
      voice.type = 'triangle';
      const base = 300 + Math.random() * 300;
      voice.frequency.setValueAtTime(base, start);
      voice.frequency.exponentialRampToValueAtTime(base * 1.6, start + 0.5);
      voice.frequency.exponentialRampToValueAtTime(base * 1.2, start + 1.1);
      const voiceGain = ctx.createGain();
      envelope(voiceGain, start, 0.03 + strength * 0.03, 0.1, 1.2);
      voice.connect(voiceGain).connect(engine.output);
      voice.start(start);
      voice.stop(start + 1.3);
    }
  }

  return { cheer };
}
