// Moonshade Conservatory — boot: canvas setup, fixed-timestep loop, and the
// ?shot= staging hook. Without ?shot= the game starts fresh and playable.

import { MOONSHADE_VIEW, moonshadeFreshState, moonshadeStep } from './moonshade-conservatory.js';
import { moonshadeRender } from './moonshade-painter.js';
import { moonshadeCreateInput } from './moonshade-input.js';
import { moonshadeStageShot, moonshadeShotFromUrl } from './moonshade-staging.js';
import { MOONSHADE_SEED } from './moonshade-crops.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = MOONSHADE_VIEW.w;
canvas.height = MOONSHADE_VIEW.h;

const staged = moonshadeShotFromUrl();
let state;
let frozen = false;
if (staged) {
  state = moonshadeStageShot(staged.name, staged.seed);
  // Staged frames are stills: run a few idle ticks for fireflies / sparkle,
  // then freeze the clock so the screenshot frame is stable.
  for (let i = 0; i < 20; i += 1) moonshadeStep(state, 0.05, { dx: 0, dy: 0 });
  state.clock = staged.name === 'night' ? 0.86 : staged.name === 'day' ? 0.32 : staged.name === 'build' ? 0.45 : 0.62;
  state.messageTimer = 99;
  frozen = true;
} else {
  state = moonshadeFreshState(MOONSHADE_SEED);
}

const input = moonshadeCreateInput(state, canvas);
const status = document.getElementById('status');

function announce() {
  if (!status) return;
  const bed = state.beds[state.selectedBed];
  status.textContent = 'Hari ' + state.day + ', ' + state.coins + ' koin, bedengan ' + (state.selectedBed + 1) + (bed.cropId ? ', ' + bed.cropId : ', kosong');
}

let last = performance.now();
let announceTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) moonshadeStep(state, dt, input.move);
  moonshadeRender(ctx, state);
  announceTimer += dt;
  if (announceTimer > 2) { announceTimer = 0; announce(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
