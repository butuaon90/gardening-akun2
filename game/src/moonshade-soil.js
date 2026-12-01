// Moonshade Conservatory — bed soil simulation: moisture, shade cloth and compost.
// Soil and water carry between days: moisture only falls overnight, compost never
// washes away, and a bed left soaking wet can rot a crop instead of feeding it.

export function moonshadeMulberry32(seed) {
  let a = seed | 0;
  return function moonshadeRandom() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One bed: a crop slot plus the soil state that decides how fast it grows.
export function moonshadeFreshBed(x, y, w, h) {
  return {
    x, y, w, h,
    cropId: null, growth: 0, stage: 0, quality: 1,
    moisture: 52, shade: 1, compost: 0, sprinkler: false,
    wateredToday: false, rotted: false, sparkle: 0,
  };
}

// How happy this bed is right now, 0..1. Drives the growth rate and the on-screen
// moisture / shade meters. Too dry stalls, too wet rots, wrong shade drags.
export function moonshadeBedComfort(bed, crop) {
  if (!crop) return 0;
  const moistGap = Math.abs(bed.moisture - crop.moistureIdeal) / 55;
  const moistScore = Math.max(0, 1 - moistGap);
  const shadeGap = Math.abs(bed.shade - crop.shadeIdeal);
  const shadeScore = shadeGap === 0 ? 1 : shadeGap === 1 ? 0.62 : 0.3;
  return Math.min(moistScore, shadeScore);
}

// One simulation tick (dt in day-fractions). Returns event names for sound/particles.
export function moonshadeStepBed(bed, crop, dt, isNight, seasonMult, rng) {
  const events = [];
  if (!crop || bed.rotted) return events;
  bed.moisture = Math.max(0, bed.moisture - dt * (isNight ? 2.5 : 7));
  const comfort = moonshadeBedComfort(bed, crop);
  let rate = dt * comfort * seasonMult * (1 + bed.compost * 0.25);
  if (isNight) rate *= 1 + crop.nightBonus;
  if (bed.sprinkler) rate *= 1.08;
  const before = bed.stage;
  bed.growth = Math.min(1, bed.growth + rate / crop.growthDays);
  bed.stage = bed.growth <= 0 ? 1 : bed.growth < 0.34 ? 1 : bed.growth < 0.67 ? 2 : bed.growth < 0.97 ? 3 : 4;
  if (bed.stage > before) events.push('grow');
  // Soaking wet + still: a small rot chance each tick, worse the wetter it is.
  if (bed.moisture > 92 && rng() < 0.012) {
    bed.rotted = true;
    bed.quality = 0;
    events.push('rot');
  }
  if (bed.sparkle > 0) bed.sparkle = Math.max(0, bed.sparkle - dt * 3);
  return events;
}

// Overnight carry-over, applied when a day ends: moisture falls, compost stays,
// growth does not rewind. Returns nothing; the bed object is mutated in place.
export function moonshadeOvernightBed(bed) {
  bed.moisture = Math.max(8, bed.moisture - 16 + (bed.sprinkler ? 9 : 0));
  bed.wateredToday = false;
  if (bed.rotted) {
    bed.cropId = null;
    bed.growth = 0;
    bed.stage = 0;
    bed.rotted = false;
  }
}

// Watering: a big moisture lift, capped, with diminishing returns when already wet.
export function moonshadeWaterBed(bed) {
  const before = bed.moisture;
  bed.moisture = Math.min(100, bed.moisture + (bed.moisture > 80 ? 14 : 36));
  bed.wateredToday = true;
  bed.sparkle = 1;
  return bed.moisture - before;
}

// Compost feeding: raises quality and the growth bonus, up to 3 scoops.
export function moonshadeCompostBed(bed) {
  if (bed.compost >= 3) return false;
  bed.compost += 1;
  bed.quality = Math.min(3, bed.quality + 1);
  bed.sparkle = 1;
  return true;
}

// Shade cloth: 0 open, 1 half, 2 deep. Cycles on each adjustment.
export function moonshadeCycleShade(bed) {
  bed.shade = (bed.shade + 1) % 3;
  return bed.shade;
}

export const MOONSHADE_SHADE_LABELS = ['Open sun', 'Half shade', 'Deep shade'];

export function moonshadeMoistureLabel(moisture) {
  if (moisture < 25) return 'Parched';
  if (moisture < 45) return 'Dry';
  if (moisture <= 80) return 'Moist';
  if (moisture <= 92) return 'Wet';
  return 'Soaked';
}
