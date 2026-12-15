// scene-layout.js — where everything stands in one gallery painting.
// One clear job: lay out the ~48 props of a museum interior (paintings, statues,
// visitors in period dress, plants, lanterns, plaques, rope barrier) in panel
// coordinates, jittered a little by the gallery seed so no two galleries match.
// Both panels share this layout; the forgery then betrays it twelve times.

export const PANEL_W = 600;
export const PANEL_H = 480;

/** Deterministic seeded random generator (mulberry32). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Slot table: [id, type, x, y, scale, name]. y is the prop's base (feet / bottom).
const SLOTS = [
  ['win-l', 'window', 78, 196, 1.0, 'arched window'],
  ['win-r', 'window', 522, 196, 1.0, 'arched window'],
  ['paint-1', 'painting', 168, 192, 1.02, 'large painting'],
  ['paint-2', 'painting', 300, 186, 1.18, 'centre painting'],
  ['paint-3', 'painting', 432, 192, 1.02, 'large painting'],
  ['paint-4', 'painting', 96, 292, 0.72, 'small painting'],
  ['paint-5', 'painting', 504, 292, 0.72, 'small painting'],
  ['banner-l', 'banner', 214, 162, 1.0, 'hanging banner'],
  ['banner-r', 'banner', 386, 162, 1.0, 'hanging banner'],
  ['chandelier', 'chandelier', 300, 92, 1.0, 'chandelier'],
  ['medallion', 'medallion', 300, 262, 1.0, 'wall medallion'],
  ['plaque-1', 'plaque', 168, 218, 1.0, 'brass plaque'],
  ['plaque-3', 'plaque', 432, 218, 1.0, 'brass plaque'],
  ['sign', 'sign', 300, 334, 1.0, 'gallery sign'],
  ['col-l', 'column', 34, 430, 1.0, 'marble column'],
  ['col-r', 'column', 566, 430, 1.0, 'marble column'],
  ['statue-l', 'statue', 118, 392, 1.05, 'marble statue'],
  ['statue-r', 'statue', 482, 392, 1.05, 'marble statue'],
  ['vase-l', 'vase', 196, 398, 1.0, 'porcelain vase'],
  ['vase-r', 'vase', 404, 398, 1.0, 'porcelain vase'],
  ['plant-1', 'plant', 58, 424, 1.1, 'potted palm'],
  ['plant-2', 'plant', 542, 424, 1.1, 'potted palm'],
  ['plant-3', 'plant', 252, 410, 0.8, 'fern'],
  ['lantern-1', 'lantern', 150, 430, 1.0, 'floor lantern'],
  ['lantern-2', 'lantern', 450, 430, 1.0, 'floor lantern'],
  ['candelabra-l', 'candelabra', 216, 356, 0.9, 'candelabra'],
  ['candelabra-r', 'candelabra', 384, 356, 0.9, 'candelabra'],
  ['visitor-1', 'visitor', 238, 428, 1.0, 'lady in a red dress'],
  ['visitor-2', 'visitor', 330, 434, 1.05, 'gentleman with a cane'],
  ['visitor-3', 'visitor', 150, 446, 0.92, 'child pointing up'],
  ['visitor-4', 'visitor', 452, 446, 0.95, 'lady with a parasol'],
  ['visitor-5', 'visitor', 368, 420, 0.85, 'curator with a ledger'],
  ['bench', 'bench', 300, 448, 1.0, 'velvet bench'],
  ['easel', 'easel', 96, 452, 0.9, 'restorer easel'],
  ['globe', 'globe', 504, 452, 0.9, 'brass globe'],
  ['books', 'books', 272, 462, 0.9, 'stack of catalogues'],
  ['cat', 'cat', 340, 466, 0.9, 'gallery cat'],
  ['birdcage', 'birdcage', 548, 330, 0.85, 'birdcage'],
  ['rope-1', 'ropepost', 120, 470, 1.0, 'rope post'],
  ['rope-2', 'ropepost', 240, 474, 1.0, 'rope post'],
  ['rope-3', 'ropepost', 360, 474, 1.0, 'rope post'],
  ['rope-4', 'ropepost', 480, 470, 1.0, 'rope post'],
  ['fg-l', 'silhouette', 44, 494, 1.12, 'foreground visitor'],
  ['fg-r', 'silhouette', 558, 494, 1.12, 'foreground visitor'],
];

// Empty plinths where a forger might ADD something that was never there.
const GHOST_SLOTS = [
  ['ghost-1', 'vase', 300, 404, 0.85, 'added vase'],
  ['ghost-2', 'plant', 176, 438, 0.8, 'added fern'],
  ['ghost-3', 'lantern', 424, 438, 0.9, 'added lantern'],
  ['ghost-4', 'cat', 206, 468, 0.85, 'added cat'],
  ['ghost-5', 'books', 398, 464, 0.85, 'added catalogues'],
  ['ghost-6', 'globe', 128, 404, 0.75, 'added globe'],
];

const DRESS_COLOURS = ['#8a2432', '#24507a', '#2e6e4a', '#6e3d8a', '#a05a1f', '#1f6e6e'];
const PAINTING_SKIES = ['#d8a860', '#8ab4c8', '#c88a6a', '#a8c898', '#b8a8d8'];

/** Build one gallery's prop layout from its seed. */
export function buildSceneLayout(gallery) {
  const rand = seededRandom(gallery.seed);
  const props = SLOTS.map(([id, type, x, y, s, name], i) => ({
    id, type, name,
    x: x + Math.round((rand() - 0.5) * 8),
    y,
    s: s * (0.96 + rand() * 0.08),
    colour: type === 'visitor' || type === 'banner'
      ? DRESS_COLOURS[Math.floor(rand() * DRESS_COLOURS.length)]
      : PAINTING_SKIES[i % PAINTING_SKIES.length],
    flip: rand() < 0.5,
    count: type === 'chandelier' ? 7 : type === 'candelabra' ? 5 : 3,
    text: type === 'plaque' ? gallery.theme.plaque
      : type === 'sign' ? gallery.theme.sign
      : type === 'medallion' ? gallery.theme.plaque.replace('EST. ', '')
      : '',
  }));
  const ghosts = GHOST_SLOTS.map(([id, type, x, y, s, name]) => ({
    id, type, name, x, y, s, colour: DRESS_COLOURS[Math.floor(rand() * DRESS_COLOURS.length)],
    flip: false, count: 3, text: '',
  }));
  return { props, ghosts };
}
