// Tiny WebAudio synth: chops, pickups, bites and a far-off howl. No audio files,
// everything is oscillators, and it stays silent until the first key or click.

let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0, delay = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.06, freq = 800, delay = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export function playSound(name) {
  switch (name) {
    case 'chop': noise(0.09, 0.1, 500); tone(120, 0.08, 'triangle', 0.06, -40); break;
    case 'pickup': tone(660, 0.09, 'sine', 0.07); tone(880, 0.12, 'sine', 0.06, 0, 0.06); break;
    case 'craft': tone(440, 0.1, 'square', 0.04); tone(660, 0.14, 'square', 0.04, 0, 0.08); break;
    case 'build': noise(0.16, 0.12, 300); tone(90, 0.18, 'triangle', 0.09, -20); break;
    case 'eat': tone(300, 0.08, 'sine', 0.06, 80); tone(340, 0.08, 'sine', 0.05, 60, 0.09); break;
    case 'cook': noise(0.3, 0.05, 1400); break;
    case 'bite': noise(0.12, 0.14, 900); tone(180, 0.14, 'sawtooth', 0.06, -90); break;
    case 'swing': noise(0.08, 0.05, 1800); break;
    case 'deny': tone(160, 0.12, 'square', 0.05, -40); break;
    case 'down': tone(220, 0.5, 'triangle', 0.09, -160); break;
    case 'howl': tone(520, 0.7, 'sine', 0.05, 180); tone(700, 0.9, 'sine', 0.04, -220, 0.5); break;
    case 'dawn': tone(523, 0.16, 'sine', 0.06); tone(659, 0.16, 'sine', 0.06, 0, 0.14); tone(784, 0.3, 'sine', 0.06, 0, 0.28); break;
  }
}
