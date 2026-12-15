// xray-hint.js — the conservator's X-ray: strip the forgery's paint away in
// one quadrant and show the charcoal underdrawing beneath, where the forger's
// hand hesitated. One clear job: hint behaviour — quadrant choice, the sepia
// underdrawing overlay, and the faint glow on one unfound betrayal inside it.

import { PANEL_W, PANEL_H } from './scene-layout.js';
import { ellipse, rr } from './paint-props.js';

/** Which quadrant (0..3) holds the most unfound betrayals. */
export function bestHintQuadrant(diffs, foundIds) {
  const counts = [0, 0, 0, 0];
  for (const d of diffs) {
    if (foundIds.has(d.id)) continue;
    counts[(d.y >= PANEL_H / 2 ? 2 : 0) + (d.x >= PANEL_W / 2 ? 1 : 0)]++;
  }
  let best = 0;
  for (let i = 1; i < 4; i++) if (counts[i] > counts[best]) best = i;
  return { quadrant: best, count: counts[best] };
}

/** One unfound betrayal inside a quadrant, for the X-ray to glow on. */
export function glowTarget(diffs, foundIds, quadrant) {
  return diffs.find((d) => !foundIds.has(d.id)
    && ((d.y >= PANEL_H / 2 ? 2 : 0) + (d.x >= PANEL_W / 2 ? 1 : 0)) === quadrant) || null;
}

/**
 * Paint the underdrawing overlay on the forgery panel at (panelX, panelY):
 * sepia wash, charcoal sketch strokes, registration grid, and a pulsing
 * dashed ring where the forger's underdrawing does not match the original.
 */
export function paintXrayOverlay(ctx, panelX, panelY, quadrant, target, pulse) {
  const qw = PANEL_W / 2, qh = PANEL_H / 2;
  const qx = panelX + (quadrant % 2) * qw;
  const qy = panelY + Math.floor(quadrant / 2) * qh;
  ctx.save();
  ctx.beginPath(); ctx.rect(qx, qy, qw, qh); ctx.clip();
  ctx.fillStyle = 'rgba(214,182,128,0.52)';
  ctx.fillRect(qx, qy, qw, qh);
  ctx.fillStyle = 'rgba(70,50,30,0.20)';
  ctx.fillRect(qx, qy, qw, qh);
  // charcoal sketch strokes: loose contour arcs, as a restorer would draw them
  ctx.strokeStyle = 'rgba(52,38,24,0.65)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 26; i++) {
    const sx = qx + ((i * 67) % qw), sy = qy + ((i * 43) % qh);
    ctx.beginPath();
    ctx.arc(sx, sy, 14 + (i % 5) * 7, i * 0.7, i * 0.7 + 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - 18, sy + 16); ctx.lineTo(sx + 20, sy - 12);
    ctx.stroke();
  }
  // registration grid
  ctx.strokeStyle = 'rgba(90,64,36,0.4)';
  ctx.lineWidth = 1;
  for (let gx = qx; gx <= qx + qw; gx += 50) { ctx.beginPath(); ctx.moveTo(gx, qy); ctx.lineTo(gx, qy + qh); ctx.stroke(); }
  for (let gy = qy; gy <= qy + qh; gy += 50) { ctx.beginPath(); ctx.moveTo(qx, gy); ctx.lineTo(qx + qw, gy); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#f0c860';
  ctx.lineWidth = 3.4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(qx + 3, qy + 3, qw - 6, qh - 6);
  ctx.setLineDash([]);
  // label
  ctx.fillStyle = 'rgba(46,32,18,0.92)';
  rr(ctx, qx + 12, qy + 12, 252, 34, 7); ctx.fill();
  ctx.strokeStyle = '#f0c860'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 16.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('X-RAY · UNDERDRAWING', qx + 24, qy + 35);
  if (target) {
    const cx = panelX + target.x, cy = panelY + target.y;
    const r = 34 + Math.sin(pulse * 4) * 5;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r + 22);
    glow.addColorStop(0, 'rgba(255,214,110,0.55)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r - 22, cy - r - 22, (r + 22) * 2, (r + 22) * 2);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 3.6;
    ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    ellipse(ctx, cx, cy, 4, 4, '#ffd76e');
  }
}
