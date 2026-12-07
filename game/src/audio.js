// audio.js: every sound the game makes, synthesized with WebAudio.
// No sound files: each effect is a few oscillators or a burst of noise.

let context = null;
let muted = false;

/** The shared AudioContext, made on the first user gesture. */
export function audioContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Mute or unmute everything. Returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, durationMs, type, gainValue, whenMs = 0) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + whenMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.05);
}

function noiseBurst(durationMs, gainValue, lowpassHz) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  const length = Math.floor((ctx.sampleRate * durationMs) / 1000);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpassHz;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

/** A soft wooden click for footsteps and hotspot taps. */
export function playClick() {
  tone(620, 60, 'triangle', 0.12);
}

/** Two bright notes for picking something up. */
export function playPickup() {
  tone(880, 120, 'sine', 0.16);
  tone(1318, 160, 'sine', 0.12, 90);
}

/** A low thunk for a locked door or a wrong tool. */
export function playThunk() {
  tone(140, 140, 'sine', 0.2);
  noiseBurst(80, 0.08, 400);
}

/** A warm chime when a puzzle step lands. */
export function playChime() {
  tone(523, 200, 'sine', 0.14);
  tone(659, 200, 'sine', 0.14, 110);
  tone(784, 320, 'sine', 0.16, 220);
}

/** A match striking: a short hiss, then a warm note. */
export function playMatch() {
  noiseBurst(220, 0.12, 6000);
  tone(392, 300, 'sine', 0.1, 180);
}

/** Distant thunder, rolled low under the storm. */
export function playThunder() {
  noiseBurst(1400, 0.16, 220);
}

/** The win: a slow rising arpeggio, like a lamp coming up. */
export function playFanfare() {
  [523, 659, 784, 1046, 1318].forEach((freq, i) => tone(freq, 420, 'sine', 0.14, i * 140));
}
