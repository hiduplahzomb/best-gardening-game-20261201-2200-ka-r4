// sound.js — bunyi sintesis WebAudio, tanpa file suara.
// Tiap aksi punya bunyi pendeknya sendiri; tidak ada request jaringan.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playPlant() { tone(420, 0.12, 'triangle', 0.18, 0, 640); }
export function playWater() { tone(900, 0.28, 'sine', 0.14, 0, 320); tone(1200, 0.2, 'sine', 0.08, 0.05, 500); }
export function playHoe() { tone(180, 0.1, 'square', 0.1, 0, 90); }
export function playHarvest() { tone(520, 0.1, 'triangle', 0.2); tone(780, 0.14, 'triangle', 0.2, 0.09); tone(1040, 0.16, 'triangle', 0.16, 0.18); }
export function playCoin() { tone(1320, 0.09, 'sine', 0.2); tone(1760, 0.16, 'sine', 0.18, 0.08); }
export function playBuy() { tone(660, 0.08, 'triangle', 0.16); tone(880, 0.12, 'triangle', 0.16, 0.07); }
export function playError() { tone(160, 0.16, 'sawtooth', 0.08, 0, 110); }
export function playDay() { tone(392, 0.12, 'triangle', 0.14); tone(523, 0.12, 'triangle', 0.14, 0.1); tone(659, 0.2, 'triangle', 0.14, 0.2); }
export function playRain() { tone(1400, 0.4, 'sine', 0.05, 0, 700); tone(1100, 0.4, 'sine', 0.05, 0.15, 600); }
export function playClick() { tone(700, 0.05, 'triangle', 0.1); }
