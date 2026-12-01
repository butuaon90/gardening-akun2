// Moonshade Conservatory — game state and player actions: plant, water, harvest,
// shade, compost, build, and the day / night / season clock. All rules live here;
// drawing lives in moonshade-painter.js, input in moonshade-input.js.

import { MOONSHADE_CROPS, moonshadeCropById, moonshadeSeasonForDay, moonshadeSeasonMultiplier } from './moonshade-crops.js';
import {
  moonshadeFreshBed, moonshadeStepBed, moonshadeOvernightBed, moonshadeWaterBed,
  moonshadeCompostBed, moonshadeCycleShade, moonshadeMulberry32,
} from './moonshade-soil.js';

export const MOONSHADE_VIEW = { w: 1280, h: 720 };
export const MOONSHADE_DAY_LENGTH = 75; // seconds of real time in one in-game day
export const MOONSHADE_START_COINS = 40;

export const MOONSHADE_BUILDABLES = [
  { id: 'compostbin', name: 'Compost Bin', cost: 20, blurb: '+2 compost each morning' },
  { id: 'shadehouse', name: 'Shade House', cost: 30, blurb: 'Shade control free, +growth' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 15, blurb: 'Auto-moisture on the picked bed' },
  { id: 'lantern', name: 'Night Lantern', cost: 12, blurb: 'Moonflower bonus at night' },
];

export function moonshadeFreshState(seed) {
  const beds = [];
  const cols = 3, rows = 2;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      beds.push(moonshadeFreshBed(96 + c * 348, 218 + r * 168, 308, 132));
    }
  }
  const seeds = {};
  MOONSHADE_CROPS.forEach((c) => { seeds[c.id] = 3; });
  return {
    seed,
    rng: moonshadeMulberry32(seed),
    day: 1,
    clock: 0.32, // 0 dawn .. 1 end of night; start mid-morning
    coins: MOONSHADE_START_COINS,
    seeds,
    harvest: {},
    compostStock: 2,
    beds,
    selectedCrop: 'mooncap',
    selectedBed: 2,
    buildMode: false,
    built: { compostbin: false, shadehouse: false, lantern: false },
    player: { x: 640, y: 560, facing: 1, walking: 0, canRaise: 0 },
    message: 'Selamat datang di Moonshade. Tanam dengan E, siram dengan Space.',
    messageTimer: 6,
    daySummary: '',
    harvests: 0,
    planted: 0,
    particles: [],
    fireflies: [],
    paused: false,
    over: false,
    shot: null,
  };
}

export function moonshadeTimeOfDay(state) {
  const t = state.clock;
  if (t < 0.12) return 'dawn';
  if (t < 0.5) return 'day';
  if (t < 0.68) return 'dusk';
  return 'night';
}

export function moonshadeIsNight(state) {
  return moonshadeTimeOfDay(state) === 'night';
}

export function moonshadeSeasonInfo(state) {
  return moonshadeSeasonForDay(state.day);
}

export function moonshadeSay(state, text) {
  state.message = text;
  state.messageTimer = 5;
}

function moonshadeBurst(state, x, y, colour, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x: x + (state.rng() - 0.5) * 40, y: y + (state.rng() - 0.5) * 14,
      vx: (state.rng() - 0.5) * 30, vy: -20 - state.rng() * 40,
      life: 0.6 + state.rng() * 0.5, colour,
    });
  }
}

// --- Actions: each returns true when it did something, for sound + feedback. ---

export function moonshadePlant(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.cropId) return false;
  const crop = moonshadeCropById(state.selectedCrop);
  if (!crop || (state.seeds[crop.id] || 0) <= 0) {
    moonshadeSay(state, 'Benih ' + (crop ? crop.name : '') + ' habis. Panen dulu untuk koin.');
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0.02;
  bed.stage = 1;
  bed.quality = 1 + Math.min(bed.compost, 2) * 0.5;
  bed.rotted = false;
  state.planted += 1;
  moonshadeBurst(state, bed.x + bed.w / 2, bed.y + 40, crop.leaf, 10);
  moonshadeSay(state, crop.name + ' ditanam. Jaga teduh & lembapnya.');
  return true;
}

export function moonshadeWater(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  moonshadeWaterBed(bed);
  state.player.canRaise = 0.5;
  moonshadeBurst(state, bed.x + bed.w / 2, bed.y + 30, '#7ec8e3', 14);
  moonshadeSay(state, 'Disiram. Kelembapan ' + Math.round(bed.moisture) + '%.');
  return true;
}

export function moonshadeHarvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId || bed.stage < 4) return false;
  const crop = moonshadeCropById(bed.cropId);
  const pay = Math.round(crop.sell * bed.quality);
  state.coins += pay;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.compostStock += 1; // scraps go back into the compost stock
  state.harvests += 1;
  moonshadeBurst(state, bed.x + bed.w / 2, bed.y + 30, crop.fruit, 18);
  moonshadeSay(state, crop.name + ' panen! +' + pay + ' koin, +1 kompos.');
  bed.cropId = null;
  bed.growth = 0;
  bed.stage = 0;
  bed.quality = 1;
  return true;
}

export function moonshadeFeedCompost(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || state.compostStock <= 0) {
    moonshadeSay(state, 'Kompos habis. Panen memberi +1 kompos.');
    return false;
  }
  if (!moonshadeCompostBed(bed)) {
    moonshadeSay(state, 'Bedengan ini sudah penuh kompos (3/3).');
    return false;
  }
  state.compostStock -= 1;
  moonshadeBurst(state, bed.x + bed.w / 2, bed.y + 50, '#8b5a2b', 10);
  moonshadeSay(state, 'Kompos ditabur. Tumbuh lebih cepat, panen lebih bagus.');
  return true;
}

export function moonshadeAdjustShade(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  const level = moonshadeCycleShade(bed);
  const labels = ['matahari terbuka', 'teduh separuh', 'teduh penuh'];
  moonshadeSay(state, 'Shade cloth: ' + labels[level] + '.');
  return true;
}

export function moonshadeBuyBuildable(state, id) {
  const item = MOONSHADE_BUILDABLES.find((b) => b.id === id);
  if (!item) return false;
  if (id === 'sprinkler') {
    const bed = state.beds[state.selectedBed];
    if (!bed || bed.sprinkler) return false;
    if (state.coins < item.cost) { moonshadeSay(state, 'Koin kurang untuk sprinkler.'); return false; }
    state.coins -= item.cost;
    bed.sprinkler = true;
    moonshadeSay(state, 'Sprinkler terpasang di bedengan ' + (state.selectedBed + 1) + '.');
    return true;
  }
  if (state.built[id]) return false;
  if (state.coins < item.cost) { moonshadeSay(state, 'Koin kurang untuk ' + item.name + '.'); return false; }
  state.coins -= item.cost;
  state.built[id] = true;
  moonshadeSay(state, item.name + ' dibangun!');
  return true;
}

export function moonshadeEndDay(state) {
  const info = moonshadeSeasonInfo(state);
  state.beds.forEach((bed) => moonshadeOvernightBed(bed));
  if (state.built.compostbin) state.compostStock += 2;
  state.day += 1;
  state.clock = 0.08;
  const next = moonshadeSeasonInfo(state);
  state.daySummary = 'Hari ' + state.day + ' — ' + next.season.name;
  if (next.seasonIndex !== info.seasonIndex) {
    moonshadeSay(state, 'Musim baru: ' + next.season.name + '! Favorit: ' + moonshadeCropById(next.season.bonus).name + '.');
  } else {
    moonshadeSay(state, 'Hari ' + state.day + '. Tanah & air terbawa ke hari ini.');
  }
  // A travelling seed seller restocks a little each morning, prices in coins.
  MOONSHADE_CROPS.forEach((c) => { state.seeds[c.id] = (state.seeds[c.id] || 0) + 1; });
}

// --- Simulation step: dt in seconds of real time. ---

export function moonshadeStep(state, dt, move) {
  if (state.paused || state.over) return;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  const speed = 210;
  const p = state.player;
  if (move && (move.dx !== 0 || move.dy !== 0)) {
    p.x = Math.max(60, Math.min(1220, p.x + move.dx * speed * dt));
    p.y = Math.max(190, Math.min(660, p.y + move.dy * speed * dt));
    p.facing = move.dx < 0 ? -1 : move.dx > 0 ? 1 : p.facing;
    p.walking += dt * 9;
  } else {
    p.walking = 0;
  }
  if (p.canRaise > 0) p.canRaise -= dt;
  // Clock advances; a full day wraps into the overnight step.
  state.clock += dt / MOONSHADE_DAY_LENGTH;
  if (state.clock >= 1) {
    state.clock -= 1;
    moonshadeEndDay(state);
  }
  const night = moonshadeIsNight(state);
  const seasonMultBase = moonshadeSeasonMultiplier(null, moonshadeSeasonInfo(state).season);
  state.beds.forEach((bed) => {
    const crop = bed.cropId ? moonshadeCropById(bed.cropId) : null;
    if (!crop) return;
    let mult = moonshadeSeasonMultiplier(crop.id, moonshadeSeasonInfo(state).season);
    if (state.built.shadehouse) mult *= 1.1;
    if (night && state.built.lantern && crop.id === 'moonflower') mult *= 1.25;
    void seasonMultBase;
    moonshadeStepBed(bed, crop, dt / MOONSHADE_DAY_LENGTH, night, mult, state.rng);
  });
  // Particles drift and fade; fireflies wander at night.
  state.particles = state.particles.filter((pt) => {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 60 * dt;
    return pt.life > 0;
  });
  if (state.fireflies.length === 0) {
    for (let i = 0; i < 16; i += 1) {
      state.fireflies.push({ x: 80 + state.rng() * 1120, y: 220 + state.rng() * 380, phase: state.rng() * 6.28 });
    }
  }
  state.fireflies.forEach((f) => {
    f.phase += dt;
    f.x += Math.sin(f.phase * 0.7) * 12 * dt;
    f.y += Math.cos(f.phase * 0.5) * 9 * dt;
  });
}

// Nearest bed to the player, for keyboard actions.
export function moonshadeNearestBed(state) {
  let best = 0, bestD = Infinity;
  state.beds.forEach((bed, i) => {
    const cx = bed.x + bed.w / 2, cy = bed.y + bed.h / 2;
    const d = (cx - state.player.x) ** 2 + (cy - state.player.y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}
