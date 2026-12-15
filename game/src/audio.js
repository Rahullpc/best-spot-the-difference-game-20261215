// Procedural WebAudio: no files, no network. Short synth blips for rings,
// wrong clicks, escapes, freeze, hints and the end-of-scene fanfare.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.12, slide = 0) {
  const c = ac(); if (!c || muted) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + t0 + dur);
  g.gain.setValueAtTime(gain, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02);
}
export const sfx = {
  ring(combo = 1) { const base = 660 + Math.min(combo, 9) * 60; tone(base, 0, 0.14, 'triangle', 0.16); tone(base * 1.5, 0.06, 0.18, 'triangle', 0.14); },
  wrong() { tone(170, 0, 0.22, 'sawtooth', 0.07, -70); },
  escape() { tone(880, 0, 0.4, 'sine', 0.12, -560); tone(440, 0.1, 0.35, 'triangle', 0.08, -240); },
  freeze() { tone(1560, 0, 0.3, 'sine', 0.1, -700); tone(2090, 0.05, 0.25, 'sine', 0.07, -900); },
  hint() { tone(1046, 0, 0.12, 'sine', 0.1); tone(1568, 0.09, 0.16, 'sine', 0.1); },
  click() { tone(520, 0, 0.05, 'triangle', 0.06); },
  fanfare(stars = 3) { [523, 659, 784, 1046].slice(0, 2 + stars).forEach((f, i) => tone(f, i * 0.13, 0.32, 'triangle', 0.14)); },
  stamp() { tone(784, 0, 0.12, 'square', 0.05); tone(1175, 0.1, 0.2, 'square', 0.05); },
};
