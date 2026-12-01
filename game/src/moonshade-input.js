// Moonshade Conservatory — keyboard + mouse input. Keys move the gardener and
// act on the nearest bed; the mouse clicks a bed to act on it directly, or
// clicks the seed / build strips at the bottom of the screen.

import { moonshadeCropByKey } from './moonshade-crops.js';
import {
  moonshadePlant, moonshadeWater, moonshadeHarvest, moonshadeFeedCompost,
  moonshadeAdjustShade, moonshadeBuyBuildable, moonshadeEndDay, moonshadeNearestBed,
} from './moonshade-conservatory.js';
import {
  moonshadeChimePlant, moonshadeChimeWater, moonshadeChimeHarvest,
  moonshadeChimeBuild, moonshadeChimeDeny, moonshadeChimeDay, moonshadeEnsureAudio,
} from './moonshade-chimes.js';

export function moonshadeCreateInput(state, canvas) {
  const keys = new Set();
  const input = { keys, move: { dx: 0, dy: 0 } };

  function refreshMove() {
    let dx = 0, dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
    input.move.dx = dx;
    input.move.dy = dy;
  }

  function actOnBed(bedIndex, action) {
    state.selectedBed = bedIndex;
    if (action === 'plant') {
      if (moonshadePlant(state, bedIndex)) moonshadeChimePlant(); else moonshadeChimeDeny();
    } else if (action === 'water') {
      moonshadeWater(state, bedIndex); moonshadeChimeWater();
    } else if (action === 'harvest') {
      if (moonshadeHarvest(state, bedIndex)) moonshadeChimeHarvest(); else moonshadeChimeDeny();
    }
  }

  function bedAt(px, py) {
    for (let i = 0; i < state.beds.length; i += 1) {
      const b = state.beds[i];
      if (px >= b.x - 6 && px <= b.x + b.w + 6 && py >= b.y - 6 && py <= b.y + b.h + 50) return i;
    }
    return -1;
  }

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
    moonshadeEnsureAudio();
    if (key === 'tab') {
      ev.preventDefault();
      state.buildMode = !state.buildMode;
      return;
    }
    keys.add(key);
    refreshMove();
    const crop = moonshadeCropByKey(key);
    if (crop) { state.selectedCrop = crop.id; return; }
    const bed = moonshadeNearestBed(state);
    if (key === 'e') actOnBed(bed, 'plant');
    else if (key === ' ' || key === 'f') actOnBed(bed, 'water');
    else if (key === 'q') actOnBed(bed, 'harvest');
    else if (key === 'c') {
      if (moonshadeFeedCompost(state, bed)) moonshadeChimeBuild(); else moonshadeChimeDeny();
    } else if (key === 'r') {
      moonshadeAdjustShade(state, bed);
    } else if (key === 'n') {
      moonshadeEndDay(state); moonshadeChimeDay();
    } else if (key === 'b') {
      state.buildMode = !state.buildMode;
    } else if (key >= '6' && key <= '9' && state.buildMode) {
      const ids = ['compostbin', 'shadehouse', 'sprinkler', 'lantern'];
      if (moonshadeBuyBuildable(state, ids[Number(key) - 6])) moonshadeChimeBuild(); else moonshadeChimeDeny();
    }
  });

  window.addEventListener('keyup', (ev) => {
    keys.delete(ev.key.toLowerCase());
    refreshMove();
  });

  canvas.addEventListener('click', (ev) => {
    moonshadeEnsureAudio();
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (1280 / rect.width);
    const py = (ev.clientY - rect.top) * (720 / rect.height);
    // Seed strip: pick a crop.
    if (py >= 640 && py <= 696) {
      const i = Math.floor((px - 28) / 172);
      const crops = ['mooncap', 'duskspinach', 'veilmint', 'starblueberry', 'moonflower'];
      if (i >= 0 && i < crops.length) { state.selectedCrop = crops[i]; return; }
    }
    const bed = bedAt(px, py);
    if (bed >= 0) {
      state.selectedBed = bed;
      const b = state.beds[bed];
      if (b.cropId && b.stage >= 4) actOnBed(bed, 'harvest');
      else if (b.cropId) actOnBed(bed, 'water');
      else actOnBed(bed, 'plant');
    }
  });

  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (1280 / rect.width);
    const py = (ev.clientY - rect.top) * (720 / rect.height);
    const bed = bedAt(px, py);
    if (bed >= 0) state.selectedBed = bed;
  });

  return input;
}
