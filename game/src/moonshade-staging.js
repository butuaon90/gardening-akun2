// Moonshade Conservatory — deterministic screenshot staging for ?shot=.
// Each scene steps the REAL soil simulation forward from one fixed seed, with
// scripted planting / watering / shade choices, so the frame is what real play
// looks like and the same seed always gives the same frame. No pasted pictures.

import { MOONSHADE_SEED, moonshadeCropById } from './moonshade-crops.js';
import { moonshadeStepBed, moonshadeWaterBed, moonshadeMulberry32 } from './moonshade-soil.js';
import { moonshadeFreshState, moonshadePlant } from './moonshade-conservatory.js';

// Grow one bed toward a target growth fraction by stepping the real bed
// simulation, re-watering when it dries out, exactly as a player would.
function moonshadeGrowBedTo(state, bedIndex, target, night) {
  const bed = state.beds[bedIndex];
  const crop = moonshadeCropById(bed.cropId);
  if (!crop) return;
  for (let i = 0; i < 600 && bed.growth < target; i += 1) {
    if (bed.moisture < 40) moonshadeWaterBed(bed);
    moonshadeStepBed(bed, crop, 0.02, night, 1.1, state.rng);
  }
  bed.growth = Math.min(target, bed.growth);
  bed.stage = bed.growth >= 0.97 ? 4 : bed.growth >= 0.67 ? 3 : bed.growth >= 0.34 ? 2 : 1;
}

function moonshadePlantAll(state, plan) {
  plan.forEach((cropId, i) => {
    state.selectedCrop = cropId;
    moonshadePlant(state, i);
  });
}

function moonshadeDressBeds(state, shades, moistures, composts) {
  state.beds.forEach((bed, i) => {
    bed.shade = shades[i % shades.length];
    bed.moisture = moistures[i % moistures.length];
    bed.compost = composts[i % composts.length];
  });
}

export function moonshadeStageShot(name, seed) {
  const state = moonshadeFreshState(seed || MOONSHADE_SEED);
  state.rng = moonshadeMulberry32(seed || MOONSHADE_SEED);
  state.shot = name || 'start';

  if (name === 'day') {
    state.day = 3;
    state.clock = 0.32;
    state.coins = 68;
    state.compostStock = 4;
    state.seeds = { mooncap: 4, duskspinach: 3, veilmint: 5, starblueberry: 2, moonflower: 2 };
    state.harvest = { mooncap: 3, duskspinach: 2, veilmint: 1 };
    state.harvests = 6;
    moonshadePlantAll(state, ['mooncap', 'duskspinach', 'veilmint', 'starblueberry', 'moonflower', 'mooncap']);
    moonshadeDressBeds(state, [2, 1, 2, 1, 1, 2], [74, 60, 66, 56, 50, 78], [1, 0, 2, 1, 0, 2]);
    [0.18, 0.42, 0.66, 0.9, 0.99, 0.32].forEach((t, i) => moonshadeGrowBedTo(state, i, t, false));
    state.player.x = 1175; state.player.y = 572; state.player.facing = -1;
    state.message = 'Siang teduh — bedengan penuh tahap tumbuh berbeda.';
    state.messageTimer = 99;
    return state;
  }

  if (name === 'night') {
    state.day = 4;
    state.clock = 0.86;
    state.coins = 92;
    state.compostStock = 3;
    state.built.lantern = true;
    state.built.compostbin = true;
    state.seeds = { mooncap: 2, duskspinach: 2, veilmint: 3, starblueberry: 1, moonflower: 2 };
    state.harvest = { mooncap: 5, duskspinach: 3, veilmint: 2, moonflower: 1 };
    state.harvests = 11;
    moonshadePlantAll(state, ['mooncap', 'veilmint', 'moonflower', 'starblueberry', 'moonflower', 'duskspinach']);
    moonshadeDressBeds(state, [2, 2, 1, 1, 1, 1], [70, 64, 52, 58, 50, 60], [2, 1, 0, 1, 2, 0]);
    [0.7, 0.9, 0.99, 0.85, 1.0, 0.55].forEach((t, i) => moonshadeGrowBedTo(state, i, t, true));
    state.player.x = 1175; state.player.y = 572; state.player.facing = -1;
    state.message = 'Malam — lentera menyala, Moonflower siap panen.';
    state.messageTimer = 99;
    return state;
  }

  if (name === 'build') {
    state.day = 5;
    state.clock = 0.45;
    state.coins = 46;
    state.compostStock = 5;
    state.buildMode = true;
    state.built.compostbin = true;
    state.built.shadehouse = true;
    state.built.lantern = true;
    state.seeds = { mooncap: 3, duskspinach: 4, veilmint: 3, starblueberry: 2, moonflower: 2 };
    state.harvest = { mooncap: 4, duskspinach: 2 };
    state.harvests = 6;
    moonshadePlantAll(state, ['mooncap', 'duskspinach', 'veilmint', 'starblueberry', 'moonflower', 'veilmint']);
    moonshadeDressBeds(state, [2, 1, 2, 1, 1, 2], [72, 58, 66, 55, 50, 68], [2, 1, 3, 1, 0, 2]);
    state.beds[0].sprinkler = true;
    state.beds[2].sprinkler = true;
    [0.25, 0.5, 0.75, 0.95, 0.99, 0.4].forEach((t, i) => moonshadeGrowBedTo(state, i, t, false));
    state.player.x = 1175; state.player.y = 572; state.player.facing = -1;
    state.message = 'Mode build — kompos, shade house, sprinkler & lentera.';
    state.messageTimer = 99;
    return state;
  }

  // Default: start — dusk, first day, but the starter garden is already
  // planted: every bed holds a crop at a different growth stage, the
  // inventory is partly filled, and one building (Compost Bin) stands.
  // Normal play without ?shot= is untouched: it still starts empty.
  state.clock = 0.62;
  state.coins = 48;
  state.compostStock = 3;
  state.built.compostbin = true;
  state.harvest = { mooncap: 2, duskspinach: 1 };
  state.harvests = 3;
  moonshadePlantAll(state, ['mooncap', 'duskspinach', 'veilmint', 'starblueberry', 'moonflower', 'mooncap']);
  moonshadeDressBeds(state, [1, 2, 1, 2, 1, 2], [52, 58, 48, 55, 50, 60], [0, 1, 0, 0, 1, 0]);
  [0.18, 0.42, 0.66, 0.9, 0.99, 0.32].forEach((t, i) => moonshadeGrowBedTo(state, i, t, false));
  state.player.x = 1175;
  state.player.y = 572;
  state.player.facing = -1;
  state.message = 'Senja awal — kebun starter tumbuh, E tanam, Space siram.';
  state.messageTimer = 99;
  return state;
}

// Parse ?shot= from the page URL. Returns null when the game runs normally.
// ?capture=1 is carried through only as a flag for the boot capture hook;
// it changes nothing about the staged frame itself.
export function moonshadeShotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return null;
    const seedParam = Number(params.get('seed'));
    const seed = Number.isFinite(seedParam) && seedParam !== 0 ? seedParam : MOONSHADE_SEED;
    return { name: shot, seed, capture: params.get('capture') === '1' };
  } catch {
    return null;
  }
}
