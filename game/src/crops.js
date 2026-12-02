// crops.js — definisi tanaman dan musim Lembah Embun.
// Satu-satunya tempat yang tahu harga, waktu tumbuh, dan musim tiap tanaman.

export const SEASON_LENGTH = 28;

export const SEASONS = [
  { id: 'semi', name: 'Spring', color: '#7ec850', sky: '#bfe8a8', favorite: 'stroberi', note: 'Strawberries grow 2x faster.' },
  { id: 'panas', name: 'Summer', color: '#f2a541', sky: '#ffe1a1', favorite: 'cabai', note: 'Chili grows 2x faster.' },
  { id: 'gugur', name: 'Autumn', color: '#d97b2f', sky: '#f5c98f', favorite: 'labu', note: 'Pumpkins grow 2x faster.' },
  { id: 'dingin', name: 'Winter', color: '#7fb3d5', sky: '#cfe6f2', favorite: 'wortel', note: 'Carrots grow 2x faster.' },
];

// days: hari yang dibutuhkan dari benih sampai siap panen (bila disiram tiap hari).
// seasons: musim tempat tanaman bisa tumbuh; di luar itu benih diam membeku/layu.
// yield: berapa buah yang dipanen dari satu petak.
export const CROPS = {
  lobak:    { id: 'lobak',    name: 'Lightning Radish', short: 'Radish',    seedCost: 4,  sell: 9,  days: 2, yield: 2, seasons: ['semi', 'panas', 'gugur', 'dingin'], leaf: '#3f9e4d', fruit: '#ff5a6e', shape: 'root' },
  selada:   { id: 'selada',   name: 'Dew Lettuce',      short: 'Lettuce',   seedCost: 6,  sell: 14, days: 3, yield: 1, seasons: ['semi', 'panas'],                 leaf: '#8ed081', fruit: '#c9f2b0', shape: 'leafy' },
  wortel:   { id: 'wortel',   name: 'Orange Carrot',    short: 'Carrot',    seedCost: 8,  sell: 20, days: 4, yield: 2, seasons: ['semi', 'panas', 'gugur', 'dingin'], leaf: '#4da34a', fruit: '#ff8c2f', shape: 'root' },
  stroberi: { id: 'stroberi', name: 'Sweet Strawberry', short: 'Strawberry', seedCost: 12, sell: 32, days: 5, yield: 3, seasons: ['semi', 'panas'],                 leaf: '#3d8b40', fruit: '#e8354f', shape: 'berry' },
  terong:   { id: 'terong',   name: 'Purple Eggplant',  short: 'Eggplant',  seedCost: 10, sell: 28, days: 5, yield: 2, seasons: ['panas', 'gugur'],                leaf: '#5a7d3a', fruit: '#7b4bc4', shape: 'berry' },
  cabai:    { id: 'cabai',    name: 'Fire Chili',       short: 'Chili',     seedCost: 10, sell: 30, days: 6, yield: 3, seasons: ['panas'],                          leaf: '#2f7d32', fruit: '#e5321f', shape: 'berry' },
  labu:     { id: 'labu',     name: 'Giant Pumpkin',    short: 'Pumpkin',   seedCost: 15, sell: 45, days: 7, yield: 1, seasons: ['gugur'],                          leaf: '#4c8a2f', fruit: '#ff9f1c', shape: 'pumpkin' },
};

export const CROP_ORDER = ['lobak', 'selada', 'wortel', 'stroberi', 'terong', 'cabai', 'labu'];

export function seasonOf(day) {
  const idx = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function seasonYear(day) {
  return Math.floor((day - 1) / (SEASON_LENGTH * SEASONS.length)) + 1;
}

export function cropGrowsIn(crop, seasonId) {
  return crop.seasons.includes(seasonId);
}

export function growthPerDay(crop, season) {
  if (!cropGrowsIn(crop, season.id)) return 0;
  return season.favorite === crop.id ? 2 : 1;
}

// Hari festival panen: hari ke-21 tiap musim Semi (hari 21, 133, ...).
export function daysToFestival(day) {
  const cycle = SEASON_LENGTH * SEASONS.length;
  const inCycle = ((day - 1) % cycle) + 1;
  if (inCycle <= 21) return 21 - inCycle;
  return 21 + cycle - inCycle;
}

export function isFestivalDay(day) {
  return daysToFestival(day) === 0;
}
