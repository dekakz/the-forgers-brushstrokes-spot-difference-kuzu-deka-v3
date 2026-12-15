// difference-kinds.js — the eight kinds of lie a forger tells, and the twelve
// betrayals planted in every gallery. One clear job: choose which props the
// forgery betrays and how, so each gallery hides exactly 12 differences and
// all 8 kinds appear in every single painting pair.

import { seededRandom } from './scene-layout.js';

export const DIFFERENCE_KINDS = [
  { id: 'repaint',  name: 'Repainted colour', verb: 'repainted',  eligible: ['painting', 'visitor', 'banner', 'vase', 'bench'] },
  { id: 'missing',  name: 'Missing object',   verb: 'removed',    eligible: ['plant', 'lantern', 'vase', 'cat', 'books', 'globe', 'birdcage'] },
  { id: 'added',    name: 'Added object',     verb: 'invented',   eligible: ['ghost'] },
  { id: 'moved',    name: 'Moved object',     verb: 'shifted',    eligible: ['statue', 'visitor', 'plant', 'lantern', 'bench', 'easel'] },
  { id: 'text',     name: 'Changed number',   verb: 're-lettered', eligible: ['plaque', 'sign', 'medallion'] },
  { id: 'mirrored', name: 'Mirrored detail',  verb: 'mirrored',   eligible: ['visitor', 'statue', 'banner', 'painting', 'easel'] },
  { id: 'count',    name: 'Wrong count',      verb: 'miscounted', eligible: ['chandelier', 'candelabra', 'window', 'books'] },
  { id: 'size',     name: 'Wrong size',       verb: 'rescaled',   eligible: ['statue', 'vase', 'plant', 'painting', 'globe', 'cat'] },
];

export const TOTAL_KINDS = DIFFERENCE_KINDS.length; // 8

const REPAINTS = { '#8a2432': '#24507a', '#24507a': '#8a2432', '#2e6e4a': '#a05a1f', '#6e3d8a': '#2e6e4a', '#a05a1f': '#6e3d8a', '#1f6e6e': '#8a2432', '#d8a860': '#8ab4c8', '#8ab4c8': '#d8a860', '#c88a6a': '#a8c898', '#a8c898': '#c88a6a', '#b8a8d8': '#d8a860' };

function spreadScore(prop, diffs) {
  if (!diffs.length) return 0;
  return Math.min(...diffs.map((d) => Math.hypot(d.x - prop.x, d.y - prop.y)));
}

function shuffled(list, rand) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Change the last digit of a plaque/sign text: 1887 -> 1881, No. 12 -> No. 17. */
export function betrayText(text, rand) {
  if (/\d/.test(text)) {
    return text.replace(/(\d)(?=\D*$)/, (d) => String((Number(d) + 3 + Math.floor(rand() * 4)) % 10));
  }
  return text.slice(0, -1) + (text.endsWith('S') ? 'Z' : 'S');
}

/**
 * Plant the twelve betrayals for one gallery.
 * Returns diffs: { id, kind, kindName, slotId, x, y, r, label } in panel coords.
 */
export function plantBetrayals(gallery, layout) {
  const rand = seededRandom(gallery.seed ^ 0x9e3779b9);
  // All 8 kinds first, then 4 more kinds drawn again: difficulty rises because
  // the last four repeat a lie the player thinks they have already checked.
  const kindOrder = shuffled(DIFFERENCE_KINDS, rand)
    .concat(shuffled(DIFFERENCE_KINDS, rand).slice(0, 4));
  const used = new Set();
  const diffs = [];
  for (const kind of kindOrder) {
    let slot = null;
    if (kind.id === 'added') {
      slot = shuffled(layout.ghosts.filter((g) => !used.has(g.id)), rand)[0] || null;
    } else {
      const pool = layout.props.filter((p) => kind.eligible.includes(p.type) && !used.has(p.id));
      // Prefer a slot far from the betrayals already planted, so the twelve
      // spread over the whole painting instead of clustering in one corner.
      slot = shuffled(pool, rand).sort((a, b) => spreadScore(b, diffs) - spreadScore(a, diffs))[0] || null;
    }
    if (!slot) continue;
    // (slot choice below already spread the twelve across the panel)
    used.add(slot.id);
    const centreY = slot.type === 'painting' || slot.type === 'window' || slot.type === 'banner'
      ? slot.y - 52 * slot.s
      : slot.type === 'chandelier' ? slot.y + 14 * slot.s
      : slot.type === 'plaque' ? slot.y
      : slot.type === 'sign' ? slot.y - 39 * slot.s
      : slot.type === 'medallion' ? slot.y - 30 * slot.s
      : slot.y - 34 * slot.s;
    diffs.push({
      id: diffs.length,
      kind: kind.id,
      kindName: kind.name,
      slotId: slot.id,
      slotName: slot.name,
      x: kind.id === 'moved' ? slot.x + 17 : slot.x,
      y: Math.round(centreY),
      r: kind.id === 'moved' ? 46 : 40,
      label: `${kind.name}: the ${slot.name} was ${kind.verb}`,
      altText: kind.id === 'text' ? betrayText(slot.text, rand) : '',
      grow: rand() < 0.5,
    });
  }
  return diffs;
}

/**
 * Apply one betrayal to a prop for the forgery panel.
 * Returns the mutated copy, or null when the forger removed the object.
 */
export function betrayProp(prop, diff) {
  if (!diff) return prop;
  const copy = { ...prop };
  switch (diff.kind) {
    case 'missing': return null;
    case 'repaint': copy.colour = REPAINTS[prop.colour] || '#8a2432'; return copy;
    case 'moved': copy.x = prop.x + 34; return copy;
    case 'text': copy.text = diff.altText; return copy;
    case 'mirrored': copy.flip = !prop.flip; return copy;
    case 'count': copy.count = Math.max(2, prop.count - 2); return copy;
    case 'size': copy.s = prop.s * (diff.grow ? 1.42 : 0.62); return copy;
    default: return copy;
  }
}

/** The props that exist only in the forgery (the 'added' betrayals). */
export function addedProps(layout, diffs) {
  return diffs
    .filter((d) => d.kind === 'added')
    .map((d) => layout.ghosts.find((g) => g.id === d.slotId))
    .filter(Boolean);
}
