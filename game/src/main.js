// main.js — menyalakan permainan: baca ?shot=, gambar, pasang input.

import { newGarden } from './state.js';
import { draw, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('garden');
canvas.width = W;
canvas.height = H;

const state = newGarden();
const ui = { mouse: null, hoverPlot: -1, muted: false, canvas };

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  applyShot(state, shot);
  ui.staged = true;
}

function redraw() {
  draw(state, ui);
}

attachInput(canvas, state, ui, redraw);
redraw();

// ?zoom=grid — HANYA untuk capture screenshot close-up: salin region bedeng
// kebun lalu skala agar PAS di dalam frame (sel utuh, tidak ada baris yang
// terpotong), supaya buah terlihat besar dan bentuknya jelas. Tanpa parameter
// ini game tidak berubah sama sekali.
if (params.get('zoom') === 'grid') {
  const src = { x: 10, y: 132, w: 852, h: 512 }; // bedeng + bingkainya
  const off = document.createElement('canvas');
  off.width = src.w;
  off.height = src.h;
  const octx = off.getContext('2d');
  octx.drawImage(canvas, src.x, src.y, src.w, src.h, 0, 0, src.w, src.h);
  const ctx = canvas.getContext('2d');
  // Isi dulu seluruh frame dengan hijau rumput: skala "pas" menyisakan
  // margin kiri-kanan, dan tanpa ini gambar asli mengintip di tepinya.
  ctx.fillStyle = '#8fc46a';
  ctx.fillRect(0, 0, W, H);
  const scale = Math.min(W / src.w, H / src.h);
  const dw = src.w * scale;
  const dh = src.h * scale;
  ctx.drawImage(off, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

// Tanda untuk alat uji: game siap digambar.
window.__gardenReady = true;
window.__gardenState = state;
