// input.js — mouse dan keyboard untuk kebun.
// Mengubah klik/ketikan menjadi aksi state, membunyikan suara yang cocok.

import { useToolOnPlot, buySeed, sellHarvest, endDay, TOOLS } from './state.js';
import { getLayout } from './render.js';
import { playPlant, playWater, playHoe, playHarvest, playCoin, playBuy, playError, playDay, playRain, playClick, ensureAudio, toggleMute } from './sound.js';

function inside(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, ui, redraw) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    ui.mouse = p;
    const L = getLayout();
    const hit = L.plots.find((r) => inside(r, p.x, p.y));
    ui.hoverPlot = hit ? hit.index : -1;
    redraw();
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverPlot = -1;
    redraw();
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const p = toGame(e);
    const L = getLayout();
    if (inside(L.muteBtn, p.x, p.y)) {
      ui.muted = toggleMute();
      playClick();
      redraw();
      return;
    }
    const toolHit = L.tools.find((r) => inside(r, p.x, p.y));
    if (toolHit) {
      state.tool = toolHit.tool;
      playClick();
      redraw();
      return;
    }
    const shopHit = L.shop.find((r) => inside(r, p.x, p.y));
    if (shopHit) {
      if (buySeed(state, shopHit.crop)) playBuy();
      else playError();
      redraw();
      return;
    }
    const seedHit = L.seeds.find((r) => inside(r, p.x, p.y));
    if (seedHit) {
      state.selectedSeed = seedHit.crop;
      state.tool = 'seed';
      playClick();
      redraw();
      return;
    }
    if (inside(L.sellBtn, p.x, p.y)) {
      if (sellHarvest(state)) playCoin();
      else playError();
      redraw();
      return;
    }
    if (inside(L.endDayBtn, p.x, p.y)) {
      finishDay(state);
      redraw();
      return;
    }
    const plotHit = L.plots.find((r) => inside(r, p.x, p.y));
    if (plotHit) {
      const before = state.message;
      const changed = useToolOnPlot(state, plotHit.index);
      if (changed) {
        if (state.tool === 'seed') playPlant();
        else if (state.tool === 'water') playWater();
        else if (state.tool === 'hoe') playHoe();
        else if (state.tool === 'harvest') playHarvest();
        else playClick();
      } else if (state.message !== before) {
        playError();
      }
      redraw();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) {
      state.tool = tool.id;
      playClick();
      redraw();
      return;
    }
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      ensureAudio();
      finishDay(state);
      redraw();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      ui.muted = toggleMute();
      redraw();
    }
  });
}

function finishDay(state) {
  const res = endDay(state);
  playDay();
  if (res.rain) setTimeout(playRain, 300);
}
