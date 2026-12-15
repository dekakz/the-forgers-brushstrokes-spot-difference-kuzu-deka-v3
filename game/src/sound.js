// sound.js — tiny WebAudio chimes, no files, no network. One clear job:
// a satisfying mark for a find, a dull thud for a mistake, a small fanfare
// when the forgery is exposed. Created lazily on the first user gesture.

let audioCtx = null;
let unlocked = false;

/** Call on the first pointer/key gesture: browsers refuse audio before it. */
export function unlockAudio() { unlocked = true; ctx(); }

function ctx() {
  if (!unlocked) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A find: two bright notes, higher as the combo streak grows. */
export function playFind(combo) {
  const base = 660 + Math.min(combo, 8) * 45;
  tone(base, 0, 0.16, 'triangle', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'triangle', 0.16);
}

/** A wrong click: one low, dull thud. */
export function playMistake() {
  tone(140, 0, 0.24, 'sine', 0.22);
  tone(96, 0.02, 0.3, 'triangle', 0.14);
}

/** The X-ray hums on. */
export function playXray() {
  tone(220, 0, 0.35, 'sawtooth', 0.045);
  tone(440, 0.05, 0.3, 'sine', 0.08);
}

/** Forgery exposed: a short museum fanfare. */
export function playFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.17));
  tone(1319, 0.56, 0.5, 'triangle', 0.15);
}
