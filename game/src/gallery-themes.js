// gallery-themes.js — the twelve museum wings and the 36 galleries of the campaign.
// One clear job: name every wing, give it a palette and a motif, and expand the
// 12 themes x 3 variants into the 36 galleries the player walks through.
// 36 galleries x 12 brushstrokes each = 432 betrayals in total.

export const THEMES = [
  { id: 'portrait',    wing: 'Portrait Hall',      motif: 'portrait', wall: '#4a2c3a', wallHi: '#6b4256', floor: '#2e1c22', accent: '#d9a441', cloth: '#7a2436', sky: '#c8a06a', plaque: 'EST. 1887', sign: 'PORTRAITS' },
  { id: 'seascape',    wing: 'Seascape Wing',      motif: 'ship',     wall: '#1f3a4d', wallHi: '#2f5a72', floor: '#16262f', accent: '#e0b34c', cloth: '#1d5f6e', sky: '#9fc6d8', plaque: 'EST. 1902', sign: 'SEASCAPES' },
  { id: 'clock',       wing: 'Clock & Brass',      motif: 'clock',    wall: '#3d2f1c', wallHi: '#5c4726', floor: '#241a10', accent: '#e6c15a', cloth: '#6e4a1f', sky: '#d8b878', plaque: 'No. 12',    sign: 'CLOCKS' },
  { id: 'botanical',   wing: 'Botanical Court',    motif: 'flower',   wall: '#274434', wallHi: '#3a6449', floor: '#1a2c22', accent: '#e3b34e', cloth: '#2e6e4a', sky: '#b8d8a8', plaque: 'EST. 1874', sign: 'BOTANICAL' },
  { id: 'astronomy',   wing: 'Astronomy Dome',     motif: 'star',     wall: '#23264d', wallHi: '#373b73', floor: '#161830', accent: '#e8c860', cloth: '#3a3f8a', sky: '#a8b4e8', plaque: 'EST. 1911', sign: 'ASTRONOMY' },
  { id: 'porcelain',   wing: 'Porcelain Vault',    motif: 'vase',     wall: '#3a4a5a', wallHi: '#56707f', floor: '#232e38', accent: '#dfb44a', cloth: '#4a7a8a', sky: '#cfe0e8', plaque: 'No. 7',     sign: 'PORCELAIN' },
  { id: 'theatre',     wing: 'Theatre Foyer',      motif: 'mask',     wall: '#4d1f24', wallHi: '#732f36', floor: '#2c1215', accent: '#e6b84e', cloth: '#8a2432', sky: '#e0b090', plaque: 'EST. 1899', sign: 'THEATRE' },
  { id: 'winter',      wing: 'Winter Palace',      motif: 'snow',     wall: '#33505e', wallHi: '#4d7484', floor: '#1e3038', accent: '#e2bc54', cloth: '#5a8aa0', sky: '#dceef4', plaque: 'EST. 1861', sign: 'WINTER' },
  { id: 'desert',      wing: 'Desert Relics',      motif: 'pyramid',  wall: '#5a4026', wallHi: '#7d5c36', floor: '#382716', accent: '#ecc25e', cloth: '#a06a2e', sky: '#ecd098', plaque: 'EST. 1922', sign: 'RELICS' },
  { id: 'music',       wing: 'Music Room',         motif: 'note',     wall: '#38284d', wallHi: '#533d73', floor: '#221830', accent: '#e0b84e', cloth: '#5a3d8a', sky: '#c8b0e0', plaque: 'Op. 24',    sign: 'MUSIC' },
  { id: 'cartography', wing: 'Cartography Hall',   motif: 'map',      wall: '#2e4038', wallHi: '#456154', floor: '#1c2822', accent: '#dcb04a', cloth: '#3d6e5a', sky: '#c8d8b8', plaque: 'EST. 1748', sign: 'MAPS' },
  { id: 'jewel',       wing: 'Jewel Cabinet',      motif: 'gem',      wall: '#2c1e3d', wallHi: '#463060', floor: '#1a1226', accent: '#f0c860', cloth: '#6e2e5a', sky: '#d8b8e8', plaque: 'No. 3',     sign: 'JEWELS' },
];

export const VARIANTS = [
  { suffix: 'I',   label: 'Morning Light',  light: '#ffe9b8', warmth: 0.10 },
  { suffix: 'II',  label: 'Candle Hour',    light: '#ffb060', warmth: 0.22 },
  { suffix: 'III', label: 'Closing Bell',   light: '#b8c8ff', warmth: 0.05 },
];

export const DIFFICULTY_TIERS = [
  { name: 'Apprentice Eye', seconds: 360, hearts: 5, diffs: 12 },
  { name: 'Curator Eye',    seconds: 300, hearts: 4, diffs: 12 },
  { name: 'Master Eye',     seconds: 240, hearts: 3, diffs: 12 },
];

export const GAME_MODES = [
  { id: 'campaign', name: 'Campaign',      blurb: '36 galleries, in order' },
  { id: 'timed',    name: 'Timed Hunt',    blurb: 'half the clock, double score' },
  { id: 'sudden',   name: 'Sudden Death',  blurb: 'one wrong click ends it' },
  { id: 'daily',    name: 'Daily Forgery', blurb: 'one seeded gallery a day' },
];

/** Build the 36-gallery campaign: every theme in three lights. */
export function buildGalleries() {
  const galleries = [];
  for (let v = 0; v < VARIANTS.length; v++) {
    for (let t = 0; t < THEMES.length; t++) {
      const index = v * THEMES.length + t;
      galleries.push({
        index,
        number: index + 1,
        theme: THEMES[t],
        variant: VARIANTS[v],
        name: `${THEMES[t].wing} ${VARIANTS[v].suffix}`,
        tier: DIFFICULTY_TIERS[Math.min(2, v)],
        seed: 1000 + index * 7919,
      });
    }
  }
  return galleries;
}

export const GALLERIES = buildGalleries();
export const TOTAL_GALLERIES = GALLERIES.length;        // 36
export const BRUSHSTROKES_PER_GALLERY = 12;
export const TOTAL_BETRAYALS = TOTAL_GALLERIES * BRUSHSTROKES_PER_GALLERY; // 432
