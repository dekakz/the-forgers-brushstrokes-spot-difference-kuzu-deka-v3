// end-verdict.js — the scored end screen: FORGERY EXPOSED. One clear job:
// grade the hunt (S/A/B/C, stars, accuracy, time) and paint the verdict with
// both panels small, every betrayal ringed, and the next gallery waiting.

import { paintPanel, paintFoundMarkers } from './paint-gallery.js';
import { ellipse, grad, rr } from './paint-props.js';

/** Letter grade for a finished hunt. */
export function gradeFor(result) {
  if (!result.won) return '—';
  const quality = result.accuracy * 60 + Math.min(25, result.secondsLeft / 8) + result.bestCombo * 2.2 - result.hintsUsed * 3;
  if (quality >= 82) return 'S';
  if (quality >= 68) return 'A';
  if (quality >= 54) return 'B';
  return 'C';
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function statBox(ctx, x, y, w, label, value, accent) {
  ctx.fillStyle = 'rgba(30,20,14,0.92)';
  rr(ctx, x, y, w, 76, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(230,193,90,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 25);
  ctx.fillStyle = accent;
  ctx.font = '700 31px Georgia, serif';
  ctx.fillText(value, x + w / 2, y + 61);
}

/** Paint the whole verdict screen (1280x800 logical). */
export function paintEndVerdict(ctx, view) {
  const { gallery, layout, diffs, result, stars, nextName, newBadges } = view;
  ctx.fillStyle = grad(ctx, 0, 0, 0, 800, [[0, '#2c1c26'], [0.55, '#1c1218'], [1, '#120b10']]);
  ctx.fillRect(0, 0, 1280, 800);
  // rays behind the seal
  ctx.save();
  ctx.translate(640, 150);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.fillStyle = i % 2 ? 'rgba(240,208,120,0.05)' : 'rgba(240,208,120,0.10)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(560, -26); ctx.lineTo(560, 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(`GALLERY ${gallery.number} OF 36 · ${gallery.name.toUpperCase()}`, 640, 62);
  ctx.fillStyle = result.won ? '#f7ecd2' : '#e88a8a';
  ctx.font = '700 74px Georgia, serif';
  ctx.fillText(result.won ? 'FORGERY EXPOSED' : 'THE FORGER ESCAPES', 640, 138);
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillStyle = 'rgba(244,234,210,0.88)';
  ctx.fillText(result.won
    ? 'All twelve brushstrokes found. The painting comes down tonight.'
    : `${12 - result.found} brushstrokes still hide in the paint.`, 640, 176);
  // grade seal + stars
  ctx.beginPath(); ctx.arc(150, 150, 72, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 78, 78, 222, 222, [[0, '#8a6420'], [0.5, '#f0d078'], [1, '#7a5518']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,30,8,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(150, 150, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#241820'; ctx.fill();
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 66px Georgia, serif';
  ctx.fillText(gradeFor(result), 150, 174);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('GRADE', 150, 200);
  for (let i = 0; i < 3; i++) {
    const sx = 1130 + (i - 1) * 62, sy = 148;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const r = k % 2 ? 15 : 34;
      const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < stars ? '#f0c860' : 'rgba(244,234,210,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(138,100,32,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`${stars} OF 3 STARS`, 1130, 208);
  // both panels, small, every betrayal ringed
  const scale = 0.72, pw = 600 * scale, ph = 480 * scale;
  const allFound = new Set(diffs.map((d) => d.id));
  for (const [i, side] of ['original', 'forgery'].entries()) {
    const px = 96 + i * (pw + 44), py = 206;
    ctx.save();
    ctx.translate(px, py); ctx.scale(scale, scale);
    paintPanel(ctx, gallery, layout, diffs, side);
    ctx.restore();
    ctx.strokeStyle = '#a87e28'; ctx.lineWidth = 5;
    ctx.strokeRect(px, py, pw, ph);
    ctx.save();
    ctx.translate(px, py); ctx.scale(scale, scale);
    paintFoundMarkers(ctx, 0, 0, diffs, result.won ? allFound : result.foundIds, 0);
    ctx.restore();
    ctx.fillStyle = i === 0 ? '#7ad8a8' : '#e88a8a';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(i === 0 ? 'ORIGINAL' : 'FORGERY — 12 BETRAYALS RINGED', px + pw / 2, py + ph + 30);
  }
  // stat boxes
  const stats = [
    ['SCORE', result.score.toLocaleString('en-GB'), '#f0d078'],
    ['ACCURACY', `${Math.round(result.accuracy * 100)}%`, '#7ad8a8'],
    ['TIME LEFT', formatClock(result.secondsLeft), '#9fc6d8'],
    ['BEST COMBO', `×${result.bestCombo}`, '#f0a860'],
    ['MISTAKES', String(result.mistakes), '#e88a8a'],
    ['X-RAYS USED', String(result.hintsUsed), '#c8a8e8'],
  ];
  stats.forEach(([label, value, accent], i) => {
    statBox(ctx, 96 + i * 186, 612, 168, label, value, accent);
  });
  // badges + next gallery
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0d078';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(newBadges.length ? `NEW BADGE: ${newBadges.join('  ·  ')}` : 'THE CURATOR NODS, ONCE.', 96, 736);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText(nextName ? `ENTER — NEXT: ${nextName.toUpperCase()}  →` : 'ENTER — BACK TO THE MUSEUM MAP', 1184, 736);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244,234,210,0.6)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('R replay this gallery · Esc museum map · 36 galleries · 432 betrayals · 8 kinds of lie', 640, 772);
  ellipse(ctx, 640, 752, 3, 3, 'rgba(240,208,120,0.6)');
}
