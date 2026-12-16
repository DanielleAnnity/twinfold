// Every sound is synthesised with the Web Audio API (no sound files): a rising chime per find that
// climbs with the combo, a low buzz for a miss, a soft sweep for a hint, a tick in the last
// seconds, a fanfare for a clear, and a quiet music box loop in each theme's own key.
const THEME_ROOTS = { harbor: 0, cafe: 3, market: -2, forest: 5 };
const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16];

function noteHz(semitones) {
  return 440 * Math.pow(2, (semitones - 9) / 12);
}

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let music = null;

  function ready() {
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.18;
      musicGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function tone(freq, at, length, { type = 'sine', volume = 0.3, slide = 0, dest = master } = {}) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(dest);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  function noise(at, length, volume, cutoff) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 3, at + length);
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(master);
    src.start(at);
  }

  return {
    /** Browsers only start audio after a gesture: call on the first click or key. */
    unlock: ready,
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.55;
    },
    find(combo) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const lift = Math.min(combo - 1, 6) * 2;
      tone(noteHz(12 + lift), t, 0.18, { type: 'triangle', volume: 0.32 });
      tone(noteHz(19 + lift), t + 0.07, 0.3, { type: 'triangle', volume: 0.28 });
      tone(noteHz(24 + lift), t + 0.14, 0.42, { volume: 0.18 });
    },
    miss() {
      if (!ready()) return;
      const t = ctx.currentTime;
      tone(150, t, 0.22, { type: 'square', volume: 0.12, slide: 0.6 });
      tone(110, t + 0.05, 0.25, { type: 'sawtooth', volume: 0.08, slide: 0.7 });
    },
    hint() {
      if (!ready()) return;
      noise(ctx.currentTime, 0.45, 0.25, 900);
      tone(noteHz(16), ctx.currentTime + 0.1, 0.5, { volume: 0.12, slide: 1.5 });
    },
    tick() {
      if (!ready()) return;
      tone(1600, ctx.currentTime, 0.04, { type: 'square', volume: 0.05 });
    },
    click() {
      if (!ready()) return;
      tone(880, ctx.currentTime, 0.06, { type: 'triangle', volume: 0.12 });
    },
    clear() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [0, 4, 7, 12, 16].forEach((n, i) => tone(noteHz(n + 3), t + i * 0.1, 0.5, { type: 'triangle', volume: 0.22 }));
      tone(noteHz(27), t + 0.55, 0.9, { volume: 0.16 });
    },
    timeout() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [7, 4, 0, -5].forEach((n, i) => tone(noteHz(n), t + i * 0.16, 0.4, { type: 'triangle', volume: 0.2 }));
    },
    /** Start the theme's music box loop (stops any other). */
    startMusic(themeId) {
      if (!ready()) return;
      this.stopMusic();
      const root = THEME_ROOTS[themeId] ?? 0;
      let step = 0;
      let next = ctx.currentTime + 0.1;
      const beat = 0.36;
      let seed = 7;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      const timer = setInterval(() => {
        while (next < ctx.currentTime + 0.5) {
          if (step % 8 === 0) tone(noteHz(root - 12 + (step % 16 === 0 ? 0 : 5)), next, beat * 6, { volume: 0.2, dest: musicGain });
          if (rand() < 0.62) tone(noteHz(root + PENTATONIC[Math.floor(rand() * PENTATONIC.length)]), next, beat * 2.2, { type: 'triangle', volume: 0.16, dest: musicGain });
          next += beat;
          step += 1;
        }
      }, 120);
      music = { timer };
    },
    stopMusic() {
      if (music) clearInterval(music.timer);
      music = null;
    },
  };
}
