// Moonshade Conservatory — procedural WebAudio: no audio files, every sound
// is synthesised from oscillators. Plant, water, harvest, build and the
// soft night pad are all generated here at run time.

let moonshadeAudioCtx = null;

export function moonshadeEnsureAudio() {
  if (moonshadeAudioCtx) return moonshadeAudioCtx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  moonshadeAudioCtx = new Ctor();
  return moonshadeAudioCtx;
}

function moonshadeTone(freq, dur, type, gain, slideTo) {
  const ctx = moonshadeEnsureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function moonshadeNoise(dur, gain) {
  const ctx = moonshadeEnsureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain || 0.06, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start();
}

// Named chimes the game calls on each action.
export function moonshadeChimePlant() { moonshadeTone(392, 0.18, 'triangle', 0.09, 523); }
export function moonshadeChimeWater() { moonshadeNoise(0.35, 0.07); moonshadeTone(660, 0.25, 'sine', 0.04, 440); }
export function moonshadeChimeHarvest() {
  moonshadeTone(523, 0.14, 'triangle', 0.09);
  setTimeout(() => moonshadeTone(659, 0.14, 'triangle', 0.09), 90);
  setTimeout(() => moonshadeTone(784, 0.22, 'triangle', 0.09), 180);
}
export function moonshadeChimeBuild() { moonshadeTone(220, 0.2, 'square', 0.05, 330); moonshadeTone(330, 0.25, 'triangle', 0.07, 440); }
export function moonshadeChimeGrow() { moonshadeTone(880, 0.12, 'sine', 0.035, 1174); }
export function moonshadeChimeDeny() { moonshadeTone(160, 0.18, 'sawtooth', 0.05, 120); }
export function moonshadeChimeDay() {
  moonshadeTone(440, 0.2, 'sine', 0.06);
  setTimeout(() => moonshadeTone(554, 0.3, 'sine', 0.06), 140);
}
