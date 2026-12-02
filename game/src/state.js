// state.js — keadaan kebun dan aturan pergantian hari.
// Semua angka permainan tinggal di sini; render hanya membaca, input hanya memanggil.

import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason, growthPerDay, cropGrowsIn, isFestivalDay } from './crops.js';

export const COLS = 5;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe', hint: 'Hoe empty soil' },
  { id: 'seed', key: '2', name: 'Seeds', hint: 'Plant the selected seed' },
  { id: 'water', key: '3', name: 'Water', hint: 'Water a plot (full soak)' },
  { id: 'harvest', key: '4', name: 'Harvest', hint: 'Pick crops that are ready' },
  { id: 'compost', key: '5', name: 'Compost', hint: 'Restore fertility (+40)' },
];

export const COMPOST_COST = 3;

export function newPlot() {
  return { tilled: false, crop: null, growth: 0, water: 0, fertility: 100, justWatered: false, justPlanted: false };
}

export function newGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  return {
    day: 1,
    coins: 40,
    plots,
    seeds: { lobak: 5, selada: 3, wortel: 3, stroberi: 0, terong: 0, cabai: 0, labu: 0 },
    harvest: { lobak: 0, selada: 0, wortel: 0, stroberi: 0, terong: 0, cabai: 0, labu: 0 },
    tool: 'hoe',
    selectedSeed: 'lobak',
    message: 'Welcome to Dew Valley! Hoe a plot, plant a seed, then water it.',
    log: [],
    rainToday: false,
    festivalBonus: false,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

export function plotStage(plot) {
  if (!plot.crop) return 'empty';
  const crop = CROPS[plot.crop];
  const p = plot.growth / crop.days;
  if (p <= 0) return 'seed';
  if (p < 0.34) return 'sprout';
  if (p < 0.67) return 'young';
  if (p < 1) return 'mature';
  return 'ready';
}

export function isReady(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

export function readyCount(state) {
  return state.plots.filter(isReady).length;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop !== null).length;
}

function say(state, text) {
  state.message = text;
  state.log.unshift(`Day ${state.day}: ${text}`);
  if (state.log.length > 6) state.log.pop();
}

// Satu aksi pada satu petak. Mengembalikan true bila sesuatu berubah.
export function useToolOnPlot(state, index, rng = Math.random) {
  const plot = state.plots[index];
  if (!plot) return false;
  plot.justWatered = false;
  plot.justPlanted = false;
  const season = seasonOf(state.day);
  switch (state.tool) {
    case 'hoe': {
      if (plot.tilled) { say(state, 'This plot is already hoed.'); return false; }
      if (plot.crop) { say(state, 'A crop grows here — harvest it before hoeing again.'); return false; }
      plot.tilled = true;
      say(state, 'Soil hoed, ready to plant.');
      return true;
    }
    case 'seed': {
      const id = state.selectedSeed;
      const crop = CROPS[id];
      if (!plot.tilled) { say(state, 'Hoe the plot before planting.'); return false; }
      if (plot.crop) { say(state, 'This plot is already planted.'); return false; }
      if ((state.seeds[id] || 0) <= 0) { say(state, `${crop.name} seeds are out — buy more at the Seed Shop. (click a seed in the shop)`); return false; }
      if (!cropGrowsIn(crop, season.id)) { say(state, `${crop.name} does not grow in ${season.name}. Try another season.`); return false; }
      state.seeds[id]--;
      plot.crop = id;
      plot.growth = 0;
      plot.justPlanted = true;
      say(state, `${crop.name} planted. Water it so it grows! (tool 3)`);
      return true;
    }
    case 'water': {
      if (!plot.tilled) { say(state, 'Nothing to water on wild soil.'); return false; }
      if (plot.water >= 100) { say(state, 'This plot is already soaking wet.'); return false; }
      plot.water = 100;
      plot.justWatered = true;
      say(state, plot.crop ? `Fresh water for ${CROPS[plot.crop].name}.` : 'Soil dampened, ready to plant.');
      return true;
    }
    case 'harvest': {
      if (!plot.crop) { say(state, 'Nothing to harvest here.'); return false; }
      if (!isReady(plot)) { say(state, `${CROPS[plot.crop].name} is not ready — wait ${CROPS[plot.crop].days - plot.growth} more days.`); return false; }
      const crop = CROPS[plot.crop];
      state.harvest[plot.crop] += crop.yield;
      state.totalHarvested += crop.yield;
      plot.fertility = Math.max(0, plot.fertility - 25);
      plot.crop = null;
      plot.growth = 0;
      plot.water = Math.max(0, plot.water - 20);
      say(state, `Harvested ${crop.yield}x ${crop.name}! Sell it in the harvest basket. This plot lost fertility.`);
      return true;
    }
    case 'compost': {
      if (!plot.tilled) { say(state, 'Compost only helps a hoed plot.'); return false; }
      if (plot.fertility >= 100) { say(state, 'This soil is already fully fertile.'); return false; }
      if (state.coins < COMPOST_COST) { say(state, `Compost costs ${COMPOST_COST} coins.`); return false; }
      state.coins -= COMPOST_COST;
      plot.fertility = Math.min(100, plot.fertility + 40);
      say(state, `Compost spread — fertility up to ${plot.fertility}%.`);
      return true;
    }
    default:
      return false;
  }
}

export function buySeed(state, id) {
  const crop = CROPS[id];
  if (!crop) return false;
  if (state.coins < crop.seedCost) { say(state, `Not enough coins for ${crop.name} (${crop.seedCost} coins). Sell some harvest first.`); return false; }
  state.coins -= crop.seedCost;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  state.selectedSeed = id;
  say(state, `Bought 1 ${crop.name} seed (${crop.seedCost} coins). Selected seed: ${crop.name}.`);
  return true;
}

export function sellHarvest(state) {
  // Bonus festival dihitung dari hari yang SEDANG berjalan saat tombol
  // ditekan, bukan dari penanda festivalBonus (penanda itu di-set saat
  // akhiri hari dari hari yang baru berakhir, jadi tertinggal satu hari).
  const festival = isFestivalDay(state.day);
  state.festivalBonus = festival;
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) {
      let price = CROPS[id].sell;
      if (festival) price *= 2;
      total += n * price;
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) { say(state, 'Harvest basket is empty — harvest first, then sell.'); return false; }
  state.coins += total;
  state.totalEarned += total;
  say(state, `Sold ${count} crops for ${total} coins${festival ? ' (FESTIVAL BONUS x2!)' : ''}.`);
  return true;
}

// Akhiri hari: hujan, tumbuh, air berkurang, tanah kosong pulih, musim berjalan.
export function endDay(state, rng = Math.random) {
  const season = seasonOf(state.day);
  const festival = isFestivalDay(state.day);
  state.festivalBonus = festival;
  const rain = rng() < 0.25;
  state.rainToday = rain;
  let grew = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    plot.justWatered = false;
    plot.justPlanted = false;
    if (rain && plot.tilled) plot.water = 100;
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      if (plot.water > 0 && plot.fertility > 0) {
        const g = growthPerDay(crop, season);
        if (g > 0) {
          plot.growth = Math.min(crop.days, plot.growth + g);
          grew++;
        }
      } else if (plot.crop) {
        thirsty++;
      }
      plot.water = Math.max(0, plot.water - 35);
    } else if (plot.tilled) {
      plot.fertility = Math.min(100, plot.fertility + 10);
      plot.water = Math.max(0, plot.water - 35);
    }
  }
  state.day++;
  const next = seasonOf(state.day);
  let text = rain ? `Rain fell overnight — every plot watered for free! ${grew} crops grew.` : `${grew} crops grew overnight.`;
  if (thirsty > 0) text += ` ${thirsty} crops went thirsty (not watered).`;
  if (next.id !== season.id) text += ` Season changed: ${next.name}! ${next.note}`;
  if (festival) text += ' HARVEST FESTIVAL today — sell prices x2!';
  say(state, text);
  return { rain, grew, thirsty, seasonChanged: next.id !== season.id };
}

export { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason };
