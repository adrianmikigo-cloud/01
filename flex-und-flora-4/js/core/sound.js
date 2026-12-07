// Soft synthesized wooden chime / marimba feedback via Web Audio API (no external audio files)

import { getState } from './store.js';

let ctx = null;

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, delay, duration, type = 'sine', gainVal = 0.08) {
  if (!getState().settings.soundOn) return;
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrect() {
  tone(523.25, 0, 0.16, 'triangle', 0.09);     // C5
  tone(659.25, 0.075, 0.22, 'triangle', 0.09); // E5
}

export function playWrong() {
  tone(240, 0, 0.14, 'sine', 0.06);
  tone(205, 0.09, 0.18, 'sine', 0.05);
}

export function playFanfare() {
  tone(523.25, 0, 0.18, 'triangle', 0.09);
  tone(659.25, 0.1, 0.18, 'triangle', 0.09);
  tone(783.99, 0.2, 0.22, 'triangle', 0.09);
  tone(1046.5, 0.32, 0.42, 'triangle', 0.1);
}

export function playFlip() {
  tone(420, 0, 0.06, 'sine', 0.035);
}
