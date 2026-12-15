// campaign-progress.js — the walk through 36 galleries, kept between visits.
// One clear job: load/save progress (stars per gallery, best score, unlocked
// count) in localStorage, and answer "what is open, what is finished".

const KEY = 'forgers-twelve-brushstrokes-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.stars)) return data;
    }
  } catch { /* private mode: play without saving */ }
  return { stars: [], bestScore: 0, exposed: 0, flawless: 0 };
}

export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

/** Galleries unlock in order: finishing one opens the next. */
export function unlockedCount(progress, total) {
  let done = 0;
  while (done < total && (progress.stars[done] || 0) > 0) done++;
  return Math.min(total, done + 1);
}

export function totalStars(progress) {
  return progress.stars.reduce((sum, s) => sum + (s || 0), 0);
}

/** Record a finished gallery: keep the best star count, never lose ground. */
export function recordFinish(progress, galleryIndex, stars, score, flawless) {
  progress.stars[galleryIndex] = Math.max(progress.stars[galleryIndex] || 0, stars);
  progress.bestScore = Math.max(progress.bestScore, score);
  progress.exposed += 1;
  if (flawless) progress.flawless += 1;
  saveProgress(progress);
  return progress;
}

/** Stars for a verdict: 3 for a clean, fast eye; 1 for merely finishing. */
export function starsFor(mistakes, hintsUsed, secondsLeft) {
  if (mistakes === 0 && hintsUsed === 0) return 3;
  if (mistakes <= 2 && secondsLeft > 30) return 3;
  if (mistakes <= 3) return 2;
  return 1;
}
