// achievements.js — the curator's badge case. One clear job: name the eight
// honours a sharp eye can earn and decide, from a finished hunt, which are new.

export const ACHIEVEMENTS = [
  { id: 'first-exposure', name: 'First Exposure',   blurb: 'Expose your first forgery',        icon: 'eye' },
  { id: 'flawless-eye',   name: 'Flawless Eye',     blurb: '12 finds, no wrong click',         icon: 'gem' },
  { id: 'no-xray',        name: 'Naked Eye',        blurb: 'Finish without the X-ray',         icon: 'star' },
  { id: 'swift-hand',     name: 'Swift Hand',       blurb: 'Finish with 2:00 to spare',        icon: 'clock' },
  { id: 'combo-six',      name: 'Six in a Row',     blurb: 'A streak of six clean finds',      icon: 'flame' },
  { id: 'all-kinds',      name: 'Knows Every Lie',  blurb: 'Find all 8 kinds in one gallery',  icon: 'mask' },
  { id: 'half-museum',    name: 'Half the Museum',  blurb: 'Finish 18 of 36 galleries',        icon: 'map' },
  { id: 'master-curator', name: 'Master Curator',   blurb: 'Finish all 36 galleries',          icon: 'crown' },
];

/** Which achievements a finished hunt earns, given the campaign totals. */
export function earnedAchievements(result, progress) {
  const earned = [];
  const finished = progress.stars.filter((s) => s > 0).length;
  if (result.won) earned.push('first-exposure');
  if (result.won && result.mistakes === 0) earned.push('flawless-eye');
  if (result.won && result.hintsUsed === 0) earned.push('no-xray');
  if (result.won && result.secondsLeft >= 120) earned.push('swift-hand');
  if (result.bestCombo >= 6) earned.push('combo-six');
  if (result.kindsFound >= 8) earned.push('all-kinds');
  if (finished >= 18) earned.push('half-museum');
  if (finished >= 36) earned.push('master-curator');
  return earned;
}

export function achievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
