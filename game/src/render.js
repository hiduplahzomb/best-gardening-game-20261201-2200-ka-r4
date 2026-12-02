// render.js — semua gambar kebun digambar di canvas 2D murni.
// Satu fungsi draw(state, ui) menggambar seluruh layar 1280x720 dan
// mengembalikan peta kotak klik (plots, tools, toko, tombol) untuk input.js.

import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason, daysToFestival, isFestivalDay, cropGrowsIn } from './crops.js';
import { COLS, ROWS, TOOLS, COMPOST_COST, plotStage, isReady } from './state.js';

export const W = 1280;
export const H = 720;

let layout = { plots: [], tools: [], shop: [], seeds: [], sellBtn: null, endDayBtn: null, muteBtn: null };
export function getLayout() { return layout; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// Gambar satu tanaman menurut tahap dan bentuknya — beda tiap tahap, mudah dikenali.
export function drawPlant(ctx, crop, stage, cx, baseY, s) {
  const leaf = crop.leaf;
  const fruit = crop.fruit;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.lineCap = 'round';
  if (stage === 'seed') {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-8, -2], [6, -4], [0, -8]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = leaf; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -10 * s, 0, -14 * s); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(dir * 7 * s, -13 * s, 7 * s, 3.5 * s, dir * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Batang umum untuk young / mature / ready.
  const hgt = stage === 'young' ? 22 : stage === 'mature' ? 34 : 40;
  ctx.strokeStyle = '#3d7a34'; ctx.lineWidth = 3.5 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2 * s, -hgt * 0.5 * s, 0, -hgt * s); ctx.stroke();
  ctx.fillStyle = leaf;
  const leaves = stage === 'young' ? 2 : 4;
  for (let i = 0; i < leaves; i++) {
    const a = -0.9 + i * 0.6;
    const ly = -hgt * s * (0.35 + 0.18 * (i % 2));
    ctx.beginPath(); ctx.ellipse(Math.sin(a) * 12 * s, ly, 10 * s, 4.5 * s, a, 0, Math.PI * 2); ctx.fill();
  }
  if (crop.shape === 'leafy') {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(0, -hgt * s - 4 * s, (stage === 'ready' ? 17 : 13) * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.arc(-6 * s, -hgt * s - 8 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7 * s, -hgt * s - 6 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'root') {
    const ry = stage === 'ready' ? 12 : 8;
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.moveTo(-7 * s, -2); ctx.quadraticCurveTo(-9 * s, ry * s, 0, (ry + 6) * s); ctx.quadraticCurveTo(9 * s, ry * s, 7 * s, -2); ctx.closePath(); ctx.fill();
  } else if (crop.shape === 'pumpkin') {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(0, -10 * s, (stage === 'ready' ? 20 : 14) * s, (stage === 'ready' ? 15 : 10) * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d97b1c'; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(0, -24 * s); ctx.lineTo(0, 4 * s); ctx.stroke();
  } else { // berry
    const n = stage === 'young' ? 1 : stage === 'mature' ? 3 : 5;
    ctx.fillStyle = fruit;
    const spots = [[-9, -hgt * s + 4], [8, -hgt * s - 2], [0, -hgt * s - 8], [-4, -hgt * s + 10], [10, -hgt * s + 8]];
    for (let i = 0; i < n; i++) {
      const [dx, dy] = spots[i];
      ctx.beginPath(); ctx.arc(dx * s, dy * s, (stage === 'ready' ? 5.5 : 4) * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 'ready') {
    // Kilau siap panen.
    ctx.fillStyle = '#ffd94d';
    for (const [dx, dy] of [[-16, -hgt * s - 6], [16, -hgt * s - 12]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, (dy - 5) * s); ctx.lineTo((dx + 2) * s, (dy - 2) * s); ctx.lineTo((dx + 5) * s, dy * s);
      ctx.lineTo((dx + 2) * s, (dy + 2) * s); ctx.lineTo(dx * s, (dy + 5) * s); ctx.lineTo((dx - 2) * s, (dy + 2) * s);
      ctx.lineTo((dx - 5) * s, dy * s); ctx.lineTo((dx - 2) * s, (dy - 2) * s); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f8fbf';
  rr(ctx, -16, -8, 30, 18, 6); ctx.fill();
  ctx.fillStyle = '#2f6f9f';
  ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(30, -12); ctx.lineTo(30, -2); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7cc4e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(32 + i * 3, -6 + i * 6, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#2f6f9f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-14, 1, 9, Math.PI * 0.6, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
}

function drawKeeper(ctx, x, y) {
  // Mira, penjaga kebun Lembah Embun — topi jerami, celemek hijau.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5b7d3a'; rr(ctx, -11, -2, 22, 24, 8); ctx.fill(); // badan / celemek
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -12, 10, 0, Math.PI * 2); ctx.fill(); // kepala
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(0, -18, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); // topi
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, -21, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-3.5, -13, 1.4, 0, Math.PI * 2); ctx.arc(3.5, -13, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b3543f'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, -9, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

export function draw(state, ui) {
  const canvas = ui.canvas;
  const ctx = canvas.getContext('2d');
  const season = seasonOf(state.day);
  const din = dayInSeason(state.day);
  const festivalIn = daysToFestival(state.day);
  const festival = isFestivalDay(state.day);

  // Langit + rumput latar.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.35, '#eaf7d8');
  sky.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#8fc46a';
  ctx.fillRect(0, 128, W, H - 128);

  // ---- Bar atas ----
  ctx.fillStyle = '#2e5d2a';
  ctx.fillRect(0, 0, W, 54);
  drawKeeper(ctx, 34, 34);
  text(ctx, 'DEW VALLEY: 21-DAY HARVEST FESTIVAL', 62, 20, 20, '#ffe9a8');
  text(ctx, '7 Crops • 5 Tools • 4 Seasons • Rain-Watered Gardens', 62, 40, 12, '#d8f0c0', 'normal');
  text(ctx, `Day ${state.day}`, 560, 20, 20, '#ffffff', 'bold', 'center');
  text(ctx, `${season.name} • day ${din} of ${SEASON_LENGTH}`, 560, 40, 12, '#d8f0c0', 'normal', 'center');
  text(ctx, `🪙 ${state.coins} coins`, 1060, 27, 20, '#ffd94d', 'bold', 'center');
  text(ctx, `Harvested: ${state.totalHarvested} • Earned: ${state.totalEarned} coins`, 1180, 40, 11, '#cfe8a8', 'normal', 'right');
  layout.muteBtn = { x: 1236, y: 8, w: 34, h: 34 };
  ctx.fillStyle = '#3c7a34'; rr(ctx, 1236, 8, 34, 34, 8); ctx.fill();
  text(ctx, ui.muted ? '🔇' : '🔊', 1253, 26, 16, '#fff', 'bold', 'center');

  // ---- Kalender musim (28 hari) ----
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 16, 60, 840, 34, 8); ctx.fill();
  ctx.strokeStyle = '#d9c48f'; ctx.strokeRect(16, 60, 840, 34);
  text(ctx, 'CALENDAR', 26, 77, 11, '#7a5c1e');
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const x = 100 + (d - 1) * 26;
    const isToday = d === din;
    const isFest = d === 21;
    ctx.fillStyle = isToday ? '#e8354f' : isFest ? '#ffd94d' : d < din ? '#d8e8c0' : '#ffffff';
    rr(ctx, x, 66, 22, 22, 4); ctx.fill();
    ctx.strokeStyle = '#b8a06a'; ctx.strokeRect(x, 66, 22, 22);
    text(ctx, String(d), x + 11, 78, 10, isToday ? '#fff' : '#5a4630', 'bold', 'center');
  }
  // (Kotak kuning = hari Festival Panen, hari ke-21.)

  // ---- Spanduk urgensi ----
  const bannerY = 100;
  ctx.fillStyle = festival ? '#e8354f' : festivalIn <= 3 ? '#ff8c2f' : '#2f7d32';
  rr(ctx, 16, bannerY, 840, 28, 8); ctx.fill();
  let banner;
  if (festival) banner = '🎉 HARVEST FESTIVAL TODAY! Sell prices x2 — sell everything now!';
  else if (state.rainToday) banner = `☔ Rain last night watered every plot for free! • ${season.note}`;
  else if (festivalIn <= 3) banner = `⏳ Harvest Festival in ${festivalIn} days! ${season.note}`;
  else banner = `🌱 ${season.note} • Rain can water for free`;
  text(ctx, banner, 436, bannerY + 14, 14, '#ffffff', 'bold', 'center');

  // ---- Bedeng (hero) ----
  const gx = 16, gy = 138, gw = 840, gh = 500;
  ctx.fillStyle = 'rgba(46,93,42,0.18)';
  rr(ctx, gx - 6, gy - 6, gw + 12, gh + 12, 12); ctx.fill();
  const pw = (gw - (COLS - 1) * 10) / COLS;
  const ph = (gh - (ROWS - 1) * 10) / ROWS;
  layout.plots = [];
  state.plots.forEach((plot, i) => {
    const col = i % COLS, row = Math.floor(i / COLS);
    const x = gx + col * (pw + 10);
    const y = gy + row * (ph + 10);
    layout.plots.push({ x, y, w: pw, h: ph, index: i });
    const hover = ui.hoverPlot === i;
    ctx.fillStyle = plot.tilled ? (plot.water > 0 ? '#6b4a2b' : '#7d5a35') : '#9dbb6e';
    rr(ctx, x, y, pw, ph, 10); ctx.fill();
    ctx.strokeStyle = hover ? '#ffd94d' : '#5b3a1e';
    ctx.lineWidth = hover ? 4 : 2;
    ctx.strokeRect(x, y, pw, ph);
    ctx.lineWidth = 1;
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath(); ctx.moveTo(x + 8, y + (ph * r) / 4); ctx.lineTo(x + pw - 8, y + (ph * r) / 4); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#7ba24e';
      for (let b = 0; b < 5; b++) {
        const bx = x + 14 + b * 30, by = y + 18 + (b % 2) * 40;
        ctx.beginPath(); ctx.ellipse(bx, by, 10, 4, 0.5, 0, Math.PI * 2); ctx.fill();
      }
      text(ctx, 'wild soil', x + pw / 2, y + ph - 14, 11, '#eaf7d8', 'normal', 'center');
    }
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const stage = plotStage(plot);
      drawPlant(ctx, crop, stage, x + pw / 2, y + ph - 34, 1.15);
      text(ctx, crop.short, x + 8, y + 16, 12, '#fff8e6', 'bold');
      if (stage === 'ready') {
        ctx.fillStyle = '#ffd94d'; rr(ctx, x + pw - 62, y + 6, 56, 20, 10); ctx.fill();
        text(ctx, 'READY!', x + pw - 34, y + 17, 11, '#7a4a00', 'bold', 'center');
      }
      if (!cropGrowsIn(crop, season.id)) {
        text(ctx, '❄ out of season', x + pw / 2, y + ph - 14, 10, '#ffd0d0', 'bold', 'center');
      } else if (stage !== 'ready') {
        text(ctx, `${plot.growth}/${crop.days} days`, x + pw / 2, y + ph - 14, 11, '#fff8e6', 'normal', 'center');
      }
    }
    // Bar air + kesuburan.
    if (plot.tilled) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 8, y + ph - 8, pw - 16, 4);
      ctx.fillStyle = '#3fa7e8'; ctx.fillRect(x + 8, y + ph - 8, (pw - 16) * (plot.water / 100), 4);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 8, y + 4, 40, 4);
      ctx.fillStyle = plot.fertility < 40 ? '#e85d3f' : '#8ed081';
      ctx.fillRect(x + 8, y + 4, 40 * (plot.fertility / 100), 4);
      if (plot.water > 0) text(ctx, '💧', x + pw - 16, y + ph - 22, 13, '#fff', 'bold', 'center');
    }
    if (plot.justWatered) text(ctx, '💦', x + pw / 2, y + 34, 20, '#fff', 'bold', 'center');
  });

  // ---- Panel kanan ----
  const px = 872, pw2 = 392;
  ctx.fillStyle = '#fff8e6';
  rr(ctx, px, 60, pw2, 578, 12); ctx.fill();
  ctx.strokeStyle = '#d9c48f'; ctx.strokeRect(px, 60, pw2, 578);

  // Alat (1-5) + penyiram di tangan.
  text(ctx, '🛠 TOOLS  (keys 1–5)', px + 14, 78, 13, '#5a4630');
  layout.tools = [];
  TOOLS.forEach((t, i) => {
    const x = px + 12 + i * 75;
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2f7d32' : '#efe3c2';
    rr(ctx, x, 90, 68, 46, 8); ctx.fill();
    ctx.strokeStyle = active ? '#ffd94d' : '#c9b183'; ctx.lineWidth = active ? 3 : 1;
    ctx.strokeRect(x, 90, 68, 46);
    ctx.lineWidth = 1;
    const icon = { hoe: '⛏', seed: '🌱', water: '💧', harvest: '🧺', compost: '🍂' }[t.id];
    text(ctx, icon, x + 34, 106, 16, active ? '#fff' : '#5a4630', 'bold', 'center');
    text(ctx, t.name, x + 34, 126, 10, active ? '#fff' : '#5a4630', 'bold', 'center');
    layout.tools.push({ x, y: 90, w: 68, h: 46, tool: t.id });
  });
  const activeTool = TOOLS.find((t) => t.id === state.tool);
  text(ctx, `Active: ${activeTool.name} — ${activeTool.hint}`, px + 14, 150, 12, '#2f7d32', 'bold');
  if (state.tool === 'water') drawWateringCan(ctx, px + pw2 - 56, 150, 1.0);

  // Toko benih.
  text(ctx, '🌾 SEED SHOP  (click to buy)', px + 14, 172, 13, '#5a4630');
  layout.shop = [];
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 182 + i * 34;
    const afford = state.coins >= crop.seedCost;
    ctx.fillStyle = state.selectedSeed === id ? '#ffe9a8' : '#f7efdb';
    rr(ctx, px + 12, y, pw2 - 24, 30, 6); ctx.fill();
    ctx.strokeStyle = state.selectedSeed === id ? '#e8a91c' : '#d9c48f'; ctx.strokeRect(px + 12, y, pw2 - 24, 30);
    text(ctx, `${crop.name}`, px + 22, y + 15, 12, '#3a2c14');
    text(ctx, `${crop.days} days • sells ${crop.sell} coins`, px + 170, y + 15, 11, '#7a5c1e', 'normal');
    text(ctx, afford ? `${crop.seedCost} 🪙` : `✖ ${crop.seedCost} 🪙`, px + pw2 - 22, y + 15, 12, afford ? '#2f7d32' : '#c0392b', 'bold', 'right');
    layout.shop.push({ x: px + 12, y, w: pw2 - 24, h: 30, crop: id });
  });

  // Inventaris benih.
  const invY = 182 + CROP_ORDER.length * 34 + 10;
  text(ctx, '🎒 SEED INVENTORY  (click to pick)', px + 14, invY, 13, '#5a4630');
  layout.seeds = [];
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const n = state.seeds[id] || 0;
    const x = px + 12 + (i % 4) * 92;
    const y = invY + 10 + Math.floor(i / 4) * 34;
    ctx.fillStyle = state.selectedSeed === id ? '#cfe8a8' : n > 0 ? '#ffffff' : '#e8e0cc';
    rr(ctx, x, y, 86, 30, 6); ctx.fill();
    ctx.strokeStyle = '#b8a06a'; ctx.strokeRect(x, y, 86, 30);
    text(ctx, `${crop.name.split(' ')[0]} x${n}`, x + 43, y + 15, 11, n > 0 ? '#3a2c14' : '#999', 'bold', 'center');
    layout.seeds.push({ x, y, w: 86, h: 30, crop: id });
  });

  // Keranjang panen + jual.
  const harY = invY + 10 + Math.ceil(CROP_ORDER.length / 4) * 34 + 8;
  text(ctx, '🧺 HARVEST BASKET', px + 14, harY, 13, '#5a4630');
  let hx = px + 14;
  const parts = [];
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) parts.push(`${CROPS[id].name.split(' ')[0]} x${n}`);
  }
  text(ctx, parts.length ? parts.join('  •  ') : '— empty, harvest first —', px + 14, harY + 18, 12, '#5a4630', 'normal');
  layout.sellBtn = { x: px + 12, y: harY + 30, w: 180, h: 34 };
  ctx.fillStyle = '#e8a91c'; rr(ctx, px + 12, harY + 30, 180, 34, 8); ctx.fill();
  text(ctx, `💰 SELL ALL${festival ? ' (x2!)' : ''}`, px + 102, harY + 47, 13, '#3a2c14', 'bold', 'center');
  layout.endDayBtn = { x: px + 200, y: harY + 30, w: 180, h: 34 };
  ctx.fillStyle = '#2f7d32'; rr(ctx, px + 200, harY + 30, 180, 34, 8); ctx.fill();
  text(ctx, '🌙 END DAY (Space)', px + 290, harY + 47, 13, '#ffffff', 'bold', 'center');

  // ---- Bar bawah: pesan + petunjuk ----
  ctx.fillStyle = '#2e5d2a';
  rr(ctx, 16, 652, 1248, 56, 10); ctx.fill();
  text(ctx, `💬 ${state.message}`, 30, 672, 14, '#ffffff', 'bold');
  text(ctx, 'Click a plot to use the tool • 1–5 switch tools • Space ends the day • Blue = water • Small green/brown = fertility • Favorite crops grow 2x fast', 30, 696, 12, '#cfe8a8', 'normal');

  // Kursor penyiram mengikuti mouse.
  if (ui.mouse && state.tool === 'water') {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y, 1.4);
  }
  // Hujan (hanya di atas bedeng).
  if (state.rainToday) {
    ctx.strokeStyle = 'rgba(120,180,255,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = 20 + ((i * 97) % 820), ry = 140 + ((i * 53) % 480);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
}
