// audio.js — tiny beeps from the Web Audio oscillator, no sound files.
// One job: give the ladder a voice. Silent until the player interacts.
let context = null;

function getContext() {
  if (context === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function beep(freq, seconds, type, gainValue) {
  const ctx = getContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue || 0.06, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export function playGood(chain) {
  beep(523 + Math.min(chain, 8) * 40, 0.12, 'sine', 0.07);
  setTimeout(() => beep(784, 0.14, 'sine', 0.06), 70);
}

export function playBad() {
  beep(196, 0.2, 'sawtooth', 0.04);
}

export function playFloor() {
  beep(392, 0.12, 'triangle', 0.07);
  setTimeout(() => beep(523, 0.12, 'triangle', 0.07), 90);
  setTimeout(() => beep(659, 0.2, 'triangle', 0.07), 180);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => beep(freq, 0.25, 'triangle', 0.07), i * 120);
  });
}
