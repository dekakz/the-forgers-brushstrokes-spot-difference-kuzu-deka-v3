// main.js — THE FORGER'S TWELVE BRUSHSTROKES: one painting is a forgery.
// 36 galleries · 432 betrayals · 8 kinds of lie. One clear job: run the hunt —
// screens (play / museum map / verdict), HUD, clicks, keyboard cursor, timer,
// hearts, combo, score, X-ray and loupe — and paint it all at 1280x800.

import { GALLERIES, GAME_MODES, TOTAL_GALLERIES, TOTAL_BETRAYALS } from './gallery-themes.js';
import { buildSceneLayout, PANEL_W, PANEL_H } from './scene-layout.js';
import { plantBetrayals, DIFFERENCE_KINDS } from './difference-kinds.js';
import { paintPanel, paintPanelFrame, paintFoundMarkers, paintWrongMark } from './paint-gallery.js';
import { paintMotif, ellipse, grad, rr } from './paint-props.js';
import { bestHintQuadrant, glowTarget, paintXrayOverlay } from './xray-hint.js';
import { paintMagnifier } from './magnifier-lens.js';
import { loadProgress, recordFinish, starsFor, totalStars, unlockedCount } from './campaign-progress.js';
import { ACHIEVEMENTS, earnedAchievements, achievementById } from './achievements.js';
import { paintEndVerdict, formatClock } from './end-verdict.js';
import { playFind, playMistake, playXray, playFanfare, unlockAudio } from './sound.js';

const W = 1280, H = 800;
const PANEL_Y = 112, LEFT_X = 24, RIGHT_X = 656;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // cover | map | xray | end — deterministic renders

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let progress = loadProgress();
let screen = 'play'; // play | map | end
let mode = GAME_MODES[0];
let gallery, layout, diffs;
let foundIds, mistakes, hearts, maxHearts, combo, bestCombo, score;
let secondsLeft, secondsTotal, hintsLeft, hintsUsed, clicks;
let xray = null, quadrantFlash = null, lensOn = false, paused = false;
let lensShot = null; // fixed loupe placement for deterministic screenshots
let message = '', wrongMarks = [], cursor = { x: 300, y: 240, side: 'forgery', shown: false };
let mouse = { x: 0, y: 0 };
let result = null, resultStars = 0, newBadges = [];
let buttons = [], mapCards = [], modeButtons = [];
const PULSE0 = 0.6;

function announce(text) { statusEl.textContent = text; }

function startGallery(index, keepMode = true) {
  gallery = GALLERIES[Math.max(0, Math.min(TOTAL_GALLERIES - 1, index))];
  layout = buildSceneLayout(gallery);
  diffs = plantBetrayals(gallery, layout);
  foundIds = new Set();
  mistakes = 0; combo = 0; bestCombo = 0; score = 0; clicks = 0;
  maxHearts = mode.id === 'sudden' ? 1 : gallery.tier.hearts;
  hearts = maxHearts;
  secondsTotal = mode.id === 'timed' ? Math.floor(gallery.tier.seconds / 2) : gallery.tier.seconds;
  secondsLeft = secondsTotal;
  hintsLeft = 3; hintsUsed = 0;
  xray = null; quadrantFlash = null; lensOn = false; paused = false;
  wrongMarks = []; result = null;
  message = `Gallery ${gallery.number}: twelve brushstrokes betray the forgery. Click either painting.`;
  screen = 'play';
  announce(message);
}

function remaining() { return diffs.length - foundIds.size; }

function finishHunt(won) {
  const accuracy = clicks ? (clicks - mistakes) / clicks : 1;
  result = {
    won, found: foundIds.size, foundIds: new Set(foundIds), score,
    accuracy, secondsLeft, bestCombo, mistakes, hintsUsed,
    kindsFound: new Set(diffs.filter((d) => foundIds.has(d.id)).map((d) => d.kind)).size,
  };
  resultStars = won ? starsFor(mistakes, hintsUsed, secondsLeft) : 0;
  if (won && !SHOT) {
    recordFinish(progress, gallery.index, resultStars, score, mistakes === 0);
  }
  newBadges = earnedAchievements(result, progress).map((id) => achievementById(id).name);
  screen = 'end';
  if (won) playFanfare();
  announce(won ? 'Forgery exposed. All twelve brushstrokes found.' : 'The forger escapes.');
}

function guess(panelX, panelY, side, screenX, screenY) {
  if (screen !== 'play' || paused) return;
  clicks++;
  let nearest = null, nearestDist = Infinity;
  for (const d of diffs) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(d.x - panelX, d.y - panelY);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= nearest.r) {
    foundIds.add(nearest.id);
    combo++; bestCombo = Math.max(bestCombo, combo);
    const gained = (500 + combo * 100) * (mode.id === 'timed' ? 2 : 1);
    score += gained;
    message = `Found: ${nearest.label}. +${gained} · ${remaining()} left.`;
    playFind(combo);
    if (xray && xray.target && xray.target.id === nearest.id) xray = null;
    announce(message);
    if (remaining() === 0) {
      score += Math.ceil(secondsLeft) * 10;
      finishHunt(true);
    }
  } else {
    mistakes++; combo = 0; hearts--;
    score = Math.max(0, score - 200);
    wrongMarks.push({ x: screenX, y: screenY, age: 0 });
    message = hearts > 0
      ? `Nothing there — the paint is honest. ${hearts} ${hearts === 1 ? 'heart' : 'hearts'} left.`
      : 'Nothing there. The curator closes the gallery.';
    playMistake();
    announce(message);
    if (hearts <= 0) finishHunt(false);
  }
}

function useXray() {
  if (screen !== 'play' || paused || hintsLeft <= 0) return;
  const { quadrant, count } = bestHintQuadrant(diffs, foundIds);
  xray = { quadrant, target: glowTarget(diffs, foundIds, quadrant), until: performance.now() + 7000 };
  hintsLeft--; hintsUsed++;
  score = Math.max(0, score - 300);
  const where = ['upper-left', 'upper-right', 'lower-left', 'lower-right'][quadrant];
  message = `X-ray: the underdrawing glows in the ${where} quadrant (${count} hiding there).`;
  playXray();
  announce(message);
}

function useQuadrantHint() {
  if (screen !== 'play' || paused) return;
  const { quadrant, count } = bestHintQuadrant(diffs, foundIds);
  quadrantFlash = { quadrant, until: performance.now() + 3500 };
  score = Math.max(0, score - 150);
  const where = ['upper-left', 'upper-right', 'lower-left', 'lower-right'][quadrant];
  message = `Quadrant hint: ${count} betrayals hide in the ${where} quadrant.`;
  announce(message);
}

// ---------- deterministic screenshot states ----------
/** Pick n found betrayals spread over the panel, keeping the plaque lie unfound. */
function spreadFound(n) {
  const pool = diffs.filter((d) => d.kind !== 'text');
  const chosen = [pool[0]];
  while (chosen.length < n) {
    let best = null, bestScore = -1;
    for (const d of pool) {
      if (chosen.includes(d)) continue;
      const score = Math.min(...chosen.map((c) => Math.hypot(c.x - d.x, c.y - d.y)));
      if (score > bestScore) { bestScore = score; best = d; }
    }
    chosen.push(best);
  }
  chosen.forEach((d) => foundIds.add(d.id));
  return chosen;
}

function applyShotPreset() {
  if (SHOT === 'cover') {
    startGallery(16); // Gallery 17 — Astronomy Dome II
    const found = spreadFound(6);
    mistakes = 1; hearts = maxHearts - 1; clicks = 7;
    combo = 4; bestCombo = 4; score = 12480; secondsLeft = 167;
    hintsLeft = 2; hintsUsed = 1; lensOn = true;
    const plaqueLie = diffs.find((d) => d.kind === 'text') || diffs[0];
    lensShot = { cx: 1104, cy: 492, r: 68, side: 'forgery', fx: plaqueLie.x, fy: plaqueLie.y };
    message = `Found: ${found[found.length - 1].label.toLowerCase()}. 6 left.`;
  } else if (SHOT === 'xray') {
    startGallery(22); // Gallery 23 — Cartography Hall II
    spreadFound(4);
    mistakes = 1; hearts = maxHearts - 1; clicks = 5;
    combo = 3; bestCombo = 3; score = 8920; secondsLeft = 201;
    hintsLeft = 2; hintsUsed = 1; lensOn = true;
    const { quadrant } = bestHintQuadrant(diffs, foundIds);
    xray = { quadrant, target: glowTarget(diffs, foundIds, quadrant), until: Infinity };
    const plaqueLie = diffs.find((d) => d.kind === 'text') || diffs[0];
    lensShot = { cx: 176, cy: 492, r: 68, side: 'original', fx: plaqueLie.x, fy: plaqueLie.y };
    message = 'X-ray: the underdrawing glows where the forger hesitated.';
  } else if (SHOT === 'map') {
    progress = { stars: Array.from({ length: 16 }, (_, i) => [3, 3, 2, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3][i]), bestScore: 18940, exposed: 16, flawless: 5 };
    startGallery(16);
    screen = 'map';
  } else if (SHOT === 'end') {
    startGallery(16);
    diffs.forEach((d) => foundIds.add(d.id));
    mistakes = 1; clicks = 13; combo = 6; bestCombo = 6;
    score = 18940; secondsLeft = 143; hintsUsed = 1;
    progress.stars[16] = 3;
    finishHunt(true);
    resultStars = 3;
    newBadges = ['Six in a Row', 'Knows Every Lie'];
  }
}

// ---------- painting ----------
function paintBackdrop() {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#2e1f24'], [0.5, '#1e1418'], [1, '#140d10']]);
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(240,208,120,0.05)';
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 20; col++) {
      const cx = col * 68 + (row % 2 ? 34 : 0), cy = 30 + row * 68;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx, cy + 13); ctx.lineTo(cx - 9, cy);
      ctx.closePath(); ctx.fill();
    }
  }
}

function paintTopBar() {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 35px Georgia, serif';
  ctx.fillText("THE FORGER'S TWELVE BRUSHSTROKES", 24, 46);
  ctx.fillStyle = '#f0d078';
  ctx.font = 'italic 700 20px Georgia, serif';
  ctx.fillText('One painting is a forgery · 36 galleries · 432 betrayals · 8 kinds of lie', 25, 78);
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${gallery.name} · ${gallery.tier.name} · ${mode.name}`, 25, 101);
  // the great counter
  const bx = 972, by = 6, bw = 284, bh = 96;
  ctx.fillStyle = grad(ctx, bx, by, bx, by + bh, [[0, '#8a2432'], [1, '#4d121e']]);
  rr(ctx, bx, by, bw, bh, 13); ctx.fill();
  ctx.strokeStyle = '#f0d078'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText(`${remaining()} LEFT`, bx + bw / 2, by + 58);
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 16.5px Georgia, serif';
  ctx.fillText(`${foundIds.size} of 12 brushstrokes found`, bx + bw / 2, by + 84);
}

function hudBox(x, y, w, h) {
  ctx.fillStyle = 'rgba(32,21,16,0.94)';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(230,193,90,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

function paintHud(pulse) {
  const y = 606, h = 182;
  buttons = [];
  // left: campaign + found kinds
  hudBox(24, y, 436, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 16.5px Georgia, serif';
  ctx.fillText(`GALLERY ${gallery.number} OF 36 — ${gallery.name.toUpperCase()}`, 42, y + 32);
  for (let i = 0; i < TOTAL_GALLERIES; i++) {
    const cx = 52 + (i % 12) * 34, cy = y + 54 + Math.floor(i / 12) * 25;
    const stars = progress.stars[i] || 0;
    ellipse(ctx, cx, cy, 11, 11, stars ? '#a87e28' : 'rgba(244,234,210,0.14)');
    if (i === gallery.index) {
      ctx.beginPath(); ctx.arc(cx, cy, 14.5, 0, Math.PI * 2);
      ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.fillStyle = stars ? '#241820' : 'rgba(244,234,210,0.65)';
    ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, cy + 4.5);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillText('KINDS OF LIE FOUND:', 42, y + 130);
  const foundKinds = [...new Set(diffs.filter((d) => foundIds.has(d.id)).map((d) => d.kindName))];
  ctx.fillStyle = '#7ad8a8';
  ctx.font = '15.5px Georgia, serif';
  wrapText(foundKinds.length ? foundKinds.join(' · ') : 'none yet — study both paintings', 42, y + 151, 402, 19, 2);
  // middle: tools
  hudBox(476, y, 372, h);
  const toolDefs = [
    { id: 'xray', label: `X-RAY (H) · ${hintsLeft} left`, active: !!xray },
    { id: 'quadrant', label: 'QUADRANT (Q)', active: !!quadrantFlash },
    { id: 'lens', label: 'LOUPE (M)', active: lensOn },
    { id: 'pause', label: paused ? 'RESUME (P)' : 'PAUSE (P)', active: paused },
  ];
  toolDefs.forEach((tool, i) => {
    const bx = 492 + (i % 2) * 180, by = y + 16 + Math.floor(i / 2) * 52;
    const bw = 168, bh = 42;
    buttons.push({ ...tool, x: bx, y: by, w: bw, h: bh });
    ctx.fillStyle = tool.active ? grad(ctx, bx, by, bx, by + bh, [[0, '#f0d078'], [1, '#c49a3a']]) : 'rgba(244,234,210,0.10)';
    rr(ctx, bx, by, bw, bh, 9); ctx.fill();
    ctx.strokeStyle = tool.active ? '#fff2c8' : 'rgba(230,193,90,0.6)';
    ctx.lineWidth = tool.active ? 2.6 : 1.8; ctx.stroke();
    ctx.fillStyle = tool.active ? '#2c1c10' : '#f7ecd2';
    ctx.font = '700 14.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(tool.label, bx + bw / 2, by + 27);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7ecd2';
  ctx.font = 'italic 16.5px Georgia, serif';
  wrapText(message, 492, y + 138, 340, 21, 2);
  // right: hearts, timer, combo, score
  hudBox(864, y, 392, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('HEARTS', 882, y + 32);
  for (let i = 0; i < maxHearts; i++) {
    paintHeart(962 + i * 34, y + 26, 13, i < hearts ? '#e8455a' : 'rgba(244,234,210,0.18)');
  }
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.fillText(`MISTAKES ${mistakes}`, 1130, y + 32);
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('TIME', 882, y + 72);
  const urgent = secondsLeft <= 30;
  ctx.fillStyle = urgent && Math.sin(pulse * 6) > 0 ? '#ff6a6a' : '#ffffff';
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText(formatClock(secondsLeft), 940, y + 80);
  // time-pressure bar
  const barX = 882, barY = y + 92, barW = 356;
  ctx.fillStyle = 'rgba(244,234,210,0.14)';
  rr(ctx, barX, barY, barW, 14, 7); ctx.fill();
  const frac = Math.max(0, Math.min(1, secondsLeft / secondsTotal));
  ctx.fillStyle = frac > 0.35 ? grad(ctx, barX, 0, barX + barW, 0, [[0, '#3ddc84'], [1, '#f0d078']]) : '#e8455a';
  if (frac > 0.01) { rr(ctx, barX, barY, Math.max(14, barW * frac), 14, 7); ctx.fill(); }
  ctx.fillStyle = '#f0a860';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(`COMBO ×${combo}`, 882, y + 142);
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(combo >= 3 ? 'the eye is hot — keep the streak' : 'clean finds build the streak', 882, y + 166);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('SCORE', 1238, y + 126);
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(score.toLocaleString('en-GB'), 1238, y + 164);
  ctx.textAlign = 'left';
}

function paintHeart(cx, cy, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.95);
  ctx.bezierCurveTo(cx - r * 1.5, cy - r * 0.1, cx - r * 0.75, cy - r * 1.25, cx, cy - r * 0.35);
  ctx.bezierCurveTo(cx + r * 0.75, cy - r * 1.25, cx + r * 1.5, cy - r * 0.1, cx, cy + r * 0.95);
  ctx.fill();
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function paintPlay(pulse) {
  paintBackdrop();
  paintTopBar();
  for (const [side, px] of [['original', LEFT_X], ['forgery', RIGHT_X]]) {
    ctx.save();
    ctx.translate(px, PANEL_Y);
    paintPanel(ctx, gallery, layout, diffs, side);
    ctx.restore();
    paintFoundMarkers(ctx, px, PANEL_Y, diffs, foundIds, pulse);
  }
  if (quadrantFlash && !xray) {
    const qw = PANEL_W / 2, qh = PANEL_H / 2, q = quadrantFlash.quadrant;
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 4; ctx.setLineDash([14, 9]);
    ctx.strokeRect(RIGHT_X + (q % 2) * qw + 4, PANEL_Y + Math.floor(q / 2) * qh + 4, qw - 8, qh - 8);
    ctx.setLineDash([]);
  }
  if (xray) paintXrayOverlay(ctx, RIGHT_X, PANEL_Y, xray.quadrant, xray.target, pulse);
  paintPanelFrame(ctx, LEFT_X, PANEL_Y, 'ORIGINAL', gallery.theme.accent, false);
  paintPanelFrame(ctx, RIGHT_X, PANEL_Y, 'FORGERY', gallery.theme.accent, true);
  // centre VS seal
  ctx.beginPath(); ctx.arc(640, PANEL_Y + 240, 27, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 613, 325, 667, 379, [[0, '#8a6420'], [0.5, '#f0d078'], [1, '#7a5518']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,30,8,0.9)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('VS', 640, PANEL_Y + 247);
  for (const mark of wrongMarks) paintWrongMark(ctx, mark.x, mark.y, mark.age);
  if (cursor.shown) {
    const cx = (cursor.side === 'original' ? LEFT_X : RIGHT_X) + cursor.x;
    const cy = PANEL_Y + cursor.y;
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy); ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 25, cy);
    ctx.moveTo(cx, cy - 25); ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 25);
    ctx.stroke();
    ellipse(ctx, cx, cy, 2.6, 2.6, '#ffd76e');
  }
  if (lensOn) {
    if (SHOT && lensShot) {
      paintMagnifier(ctx, lensShot.cx, lensShot.cy, lensShot.r, gallery, layout, diffs, lensShot.side, lensShot.fx, lensShot.fy);
    } else {
      const side = mouse.x >= RIGHT_X ? 'forgery' : 'original';
      const px = side === 'forgery' ? RIGHT_X : LEFT_X;
      const fx = Math.max(30, Math.min(PANEL_W - 30, mouse.x - px));
      const fy = Math.max(30, Math.min(PANEL_H - 30, mouse.y - PANEL_Y));
      paintMagnifier(ctx, Math.max(96, Math.min(1184, mouse.x)), Math.max(150, Math.min(540, mouse.y - 90)), 82, gallery, layout, diffs, side, fx, fy);
    }
  }
  paintHud(pulse);
  if (paused) {
    ctx.fillStyle = 'rgba(14,8,10,0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f7ecd2';
    ctx.font = '700 54px Georgia, serif';
    ctx.fillText('THE GALLERY HOLDS ITS BREATH', 640, 380);
    ctx.font = 'italic 23px Georgia, serif';
    ctx.fillStyle = '#f0d078';
    ctx.fillText('Paused — press P to resume · R restart · Esc museum map', 640, 426);
  }
}

function paintMap() {
  paintBackdrop();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('THE MUSEUM MAP', 24, 54);
  ctx.fillStyle = '#f0d078';
  ctx.font = 'italic 700 20px Georgia, serif';
  ctx.fillText("The Forger's Twelve Brushstrokes · 36 galleries · 432 betrayals · 8 kinds of lie", 25, 86);
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.font = '17px Georgia, serif';
  const done = progress.stars.filter((s) => s > 0).length;
  ctx.fillText(`${done} of 36 forgeries exposed · ${totalStars(progress)} of 108 stars · best score ${progress.bestScore.toLocaleString('en-GB')}`, 25, 114);
  mapCards = [];
  const unlocked = SHOT === 'map' ? 17 : unlockedCount(progress, TOTAL_GALLERIES);
  GALLERIES.forEach((g, i) => {
    const cx = 24 + (i % 9) * 92, cy = 132 + Math.floor(i / 9) * 128, cw = 84, ch = 118;
    mapCards.push({ index: i, x: cx, y: cy, w: cw, h: ch, locked: i >= unlocked });
    const stars = progress.stars[i] || 0;
    ctx.fillStyle = i >= unlocked ? 'rgba(40,30,34,0.92)' : grad(ctx, cx, cy, cx, cy + ch, [[0, g.theme.wallHi], [1, g.theme.wall]]);
    rr(ctx, cx, cy, cw, ch, 9); ctx.fill();
    ctx.strokeStyle = i === gallery.index ? '#3ddc84' : 'rgba(230,193,90,0.5)';
    ctx.lineWidth = i === gallery.index ? 3.4 : 1.7; ctx.stroke();
    ctx.fillStyle = g.theme.accent;
    ctx.fillRect(cx, cy, cw, 5);
    paintMotif(ctx, g.theme.motif, cx + cw / 2, cy + 38, 0.82, i >= unlocked ? 'rgba(244,234,210,0.3)' : g.theme.accent, false);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f7ecd2';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(String(g.number), cx + cw / 2, cy + 76);
    ctx.font = '10.5px Georgia, serif';
    ctx.fillStyle = 'rgba(244,234,210,0.85)';
    ctx.fillText(g.theme.wing, cx + cw / 2, cy + 92);
    ctx.textAlign = 'center';
    ctx.fillStyle = stars ? '#f0c860' : 'rgba(244,234,210,0.4)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(i >= unlocked ? '🔒 locked' : '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), cx + cw / 2, cy + 110);
  });
  // right rail: modes + badges
  hudBox(868, 132, 388, 512);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('HOW WILL YOU HUNT?', 890, 168);
  modeButtons = [];
  GAME_MODES.forEach((m, i) => {
    const by = 186 + i * 62;
    modeButtons.push({ mode: m, x: 890, y: by, w: 344, h: 52 });
    ctx.fillStyle = m.id === mode.id ? grad(ctx, 890, by, 890, by + 52, [[0, '#f0d078'], [1, '#c49a3a']]) : 'rgba(244,234,210,0.09)';
    rr(ctx, 890, by, 344, 52, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(230,193,90,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = m.id === mode.id ? '#2c1c10' : '#f7ecd2';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(m.name, 908, by + 24);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = m.id === mode.id ? 'rgba(44,28,16,0.8)' : 'rgba(244,234,210,0.75)';
    ctx.fillText(m.blurb, 908, by + 44);
  });
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText("THE CURATOR'S BADGE CASE", 890, 472);
  const earnedIds = new Set(SHOT === 'map'
    ? ['first-exposure', 'flawless-eye', 'no-xray', 'combo-six', 'all-kinds']
    : earnedAchievements(result || { won: progress.exposed > 0, mistakes: progress.flawless ? 0 : 9, hintsUsed: 9, secondsLeft: 0, bestCombo: 0, kindsFound: 0 }, progress));
  ACHIEVEMENTS.forEach((a, i) => {
    const bx = 890 + (i % 4) * 88, by = 490 + Math.floor(i / 4) * 76;
    const earned = earnedIds.has(a.id);
    ctx.beginPath(); ctx.arc(bx + 36, by + 26, 25, 0, Math.PI * 2);
    ctx.fillStyle = earned ? grad(ctx, bx, by, bx + 72, by + 52, [[0, '#f0d078'], [1, '#a87e28']]) : 'rgba(244,234,210,0.10)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,193,90,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = earned ? '#2c1c10' : 'rgba(244,234,210,0.45)';
    ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(a.name.split(' ').map((w) => w[0]).slice(0, 2).join(''), bx + 36, by + 33);
    ctx.fillStyle = earned ? '#f7ecd2' : 'rgba(244,234,210,0.5)';
    ctx.font = '10.5px Georgia, serif';
    ctx.textAlign = 'center';
    wrapText(a.name, bx + 36, by + 63, 82, 12, 2);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText('Click a gallery to hunt · Enter hunts the ringed gallery · Esc back to the painting', 24, 684);
  ctx.fillStyle = '#f0d078';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Eight kinds of lie: ' + DIFFERENCE_KINDS.map((k) => k.name.toLowerCase()).join(' · '), 24, 716);
  ctx.fillStyle = 'rgba(244,234,210,0.65)';
  ctx.font = '15.5px Georgia, serif';
  ctx.fillText(`Difficulty rises by wing: Apprentice Eye (6:00, 5 hearts) → Curator Eye (5:00, 4) → Master Eye (4:00, 3). ${TOTAL_BETRAYALS} betrayals in all.`, 24, 746);
}

// ---------- input ----------
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointermove', (event) => { mouse = toLogical(event); });
canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = toLogical(event);
  mouse = p;
  if (screen === 'map') {
    const card = mapCards.find((c) => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h);
    if (card && !card.locked) { startGallery(card.index); return; }
    const mb = modeButtons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (mb) { mode = mb.mode; return; }
    return;
  }
  if (screen === 'end') {
    if (p.y > 690) nextGallery();
    return;
  }
  const btn = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) {
    if (btn.id === 'xray') useXray();
    else if (btn.id === 'quadrant') useQuadrantHint();
    else if (btn.id === 'lens') lensOn = !lensOn;
    else if (btn.id === 'pause') paused = !paused;
    return;
  }
  if (p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
    if (p.x >= LEFT_X && p.x <= LEFT_X + PANEL_W) guess(p.x - LEFT_X, p.y - PANEL_Y, 'original', p.x, p.y);
    else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PANEL_W) guess(p.x - RIGHT_X, p.y - PANEL_Y, 'forgery', p.x, p.y);
  }
});

function nextGallery() {
  if (gallery.index + 1 < TOTAL_GALLERIES) startGallery(gallery.index + 1);
  else screen = 'map';
}

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (screen === 'map') {
    if (key === 'enter') startGallery(gallery.index);
    else if (key === 'escape') screen = 'play';
    return;
  }
  if (screen === 'end') {
    if (key === 'enter') nextGallery();
    else if (key === 'r') startGallery(gallery.index);
    else if (key === 'escape') screen = 'map';
    return;
  }
  if (key === 'h') useXray();
  else if (key === 'q') useQuadrantHint();
  else if (key === 'm') lensOn = !lensOn;
  else if (key === 'p') paused = !paused;
  else if (key === 'r') startGallery(gallery.index);
  else if (key === 'escape') screen = 'map';
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    cursor.shown = true;
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') cursor.x -= step;
    if (key === 'arrowright') cursor.x += step;
    if (key === 'arrowup') cursor.y -= step;
    if (key === 'arrowdown') cursor.y += step;
    if (cursor.x < 0) { cursor.side = 'original'; cursor.x += PANEL_W; }
    if (cursor.x > PANEL_W && cursor.side === 'original') { cursor.side = 'forgery'; cursor.x -= PANEL_W; }
    cursor.x = Math.max(8, Math.min(PANEL_W - 8, cursor.x));
    cursor.y = Math.max(8, Math.min(PANEL_H - 8, cursor.y));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    cursor.shown = true;
    const sx = (cursor.side === 'original' ? LEFT_X : RIGHT_X) + cursor.x;
    guess(cursor.x, cursor.y, cursor.side, sx, PANEL_Y + cursor.y);
  }
});

// ---------- loop ----------
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const pulse = SHOT ? PULSE0 : now / 1000;
  if (!SHOT && screen === 'play' && !paused) {
    secondsLeft -= dt;
    if (secondsLeft <= 0) { secondsLeft = 0; finishHunt(false); }
    if (xray && now > xray.until) xray = null;
    if (quadrantFlash && now > quadrantFlash.until) quadrantFlash = null;
    for (const mark of wrongMarks) mark.age += dt;
    wrongMarks = wrongMarks.filter((m) => m.age < 0.95);
  }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#140d10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  if (screen === 'map') paintMap();
  else if (screen === 'end') {
    paintEndVerdict(ctx, {
      gallery, layout, diffs, result, stars: resultStars,
      nextName: gallery.index + 1 < TOTAL_GALLERIES ? GALLERIES[gallery.index + 1].name : null,
      newBadges,
    });
  } else paintPlay(pulse);
  requestAnimationFrame(frame);
}

if (SHOT) applyShotPreset();
else if (mode.id === 'daily') startGallery(new Date().getDate() % TOTAL_GALLERIES);
else startGallery(Math.min(TOTAL_GALLERIES - 1, unlockedCount(progress, TOTAL_GALLERIES) - 1));
requestAnimationFrame(frame);
