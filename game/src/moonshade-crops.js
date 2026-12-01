// Moonshade Conservatory — crop catalogue and season table.
// Every crop has its own payoff schedule and its own shade / moisture appetite,
// so the choice of what to plant now is a real trade-off against the season.

export const MOONSHADE_SEED = 20261201;

export const SEASONS = [
  { id: 'veil', name: 'Veil Spring', days: 6, tint: '#7fb069', bonus: 'mooncap' },
  { id: 'bloom', name: 'Lantern Summer', days: 6, tint: '#e9c46a', bonus: 'blueberry' },
  { id: 'ember', name: 'Ember Autumn', days: 6, tint: '#e76f51', bonus: 'mint' },
  { id: 'frost', name: 'Frost Winter', days: 6, tint: '#a8dadc', bonus: 'moonflower' },
];

// growthDays: full days from sprout to ready, at ideal shade + moisture, no compost.
// shadeIdeal: 0 = open sun, 1 = half shade, 2 = deep shade. moistureIdeal: centre of the happy band.
// nightBonus: grows extra at night (moonflower). quality: base stars a harvest earns.
export const MOONSHADE_CROPS = [
  {
    id: 'mooncap', key: '1', name: 'Mooncap', short: 'Mooncap',
    seedCost: 3, sell: 8, growthDays: 2, shadeIdeal: 2, moistureIdeal: 78,
    nightBonus: 0.15, colour: '#e8e0f0', leaf: '#b8a7d9', fruit: '#f4eefc',
    blurb: 'Jamur teduh. Cepat, murah, suka lembap & gelap.',
  },
  {
    id: 'duskspinach', key: '2', name: 'Dusk Spinach', short: 'Spinach',
    seedCost: 4, sell: 10, growthDays: 2, shadeIdeal: 1, moistureIdeal: 62,
    nightBonus: 0.0, colour: '#5da85f', leaf: '#3f8f4f', fruit: '#7fc97f',
    blurb: 'Cepat panen, toleran. Andalan hari sibuk.',
  },
  {
    id: 'veilmint', key: '3', name: 'Veil Mint', short: 'Mint',
    seedCost: 5, sell: 14, growthDays: 3, shadeIdeal: 2, moistureIdeal: 66,
    nightBonus: 0.1, colour: '#4ecdc4', leaf: '#2a9d8f', fruit: '#8ff0e4',
    blurb: 'Aromatik teduh, menengah, wangi saat disiram.',
  },
  {
    id: 'starblueberry', key: '4', name: 'Star Blueberry', short: 'Blueberry',
    seedCost: 16, sell: 38, growthDays: 5, shadeIdeal: 1, moistureIdeal: 58,
    nightBonus: 0.0, colour: '#5b6ee1', leaf: '#3d5a80', fruit: '#7d8cff',
    blurb: 'Lambat & mahal. Butuh teduh parsial yang stabil.',
  },
  {
    id: 'moonflower', key: '5', name: 'Moonflower', short: 'Moonflower',
    seedCost: 22, sell: 55, growthDays: 6, shadeIdeal: 1, moistureIdeal: 50,
    nightBonus: 0.85, colour: '#f1fa8c', leaf: '#6d597a', fruit: '#fff3b0',
    blurb: 'Mekar malam. Paling mahal, tumbuh saat lentera menyala.',
  },
];

export function moonshadeCropById(id) {
  return MOONSHADE_CROPS.find((c) => c.id === id) || null;
}

export function moonshadeCropByKey(key) {
  return MOONSHADE_CROPS.find((c) => c.key === key) || null;
}

// Growth stage names, 0 = empty bed, 1..4 = sprout / young / grown / ready.
export const MOONSHADE_STAGES = ['Empty', 'Sprout', 'Young', 'Grown', 'Ready'];

export function moonshadeStageName(stage) {
  return MOONSHADE_STAGES[stage] || 'Empty';
}

// Season on a given absolute day number (day 1 = first day of Veil Spring).
export function moonshadeSeasonForDay(day) {
  let remaining = day - 1;
  let index = 0;
  while (remaining >= SEASONS[index].days) {
    remaining -= SEASONS[index].days;
    index = (index + 1) % SEASONS.length;
  }
  return { season: SEASONS[index], dayInSeason: remaining + 1, seasonIndex: index };
}

// Multiplier for a crop on this season: its favoured season grows 25% faster.
export function moonshadeSeasonMultiplier(cropId, season) {
  return season && season.bonus === cropId ? 1.25 : 1.0;
}
