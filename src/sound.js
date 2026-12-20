/** Soft synthesized chimes. Browsers only allow audio after a user gesture, so call unlockAudio() from input handlers. */

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, start, duration, volume = 0.12, type = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/* a major pentatonic run from C5 */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const arpeggio = (notes, start, step, duration, volume, octave = 1) =>
  notes.forEach((n, i) => tone(SCALE[n] * octave, start + i * step, duration, volume));

const SOUNDS = {
  place: (t) => tone(392, t, 0.25, 0.08, 'triangle'),
  nope: (t) => tone(180, t, 0.15, 0.06, 'triangle'),
  turn: (t) => tone(660, t, 0.12, 0.05, 'triangle'),
  clear: (t) => arpeggio([0, 2, 4], t, 0.07, 0.6),
  meet: (t) => arpeggio([0, 2, 3, 4, 5], t, 0.08, 0.9, 0.1),
  over: (t) => arpeggio([4, 2, 0], t, 0.22, 1.2, 0.1, 0.5),
};

/** @param {keyof typeof SOUNDS} name */
export function play(name) {
  if (muted || !ctx) return;
  SOUNDS[name](ctx.currentTime);
}
