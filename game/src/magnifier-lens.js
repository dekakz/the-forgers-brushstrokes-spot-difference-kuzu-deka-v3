// magnifier-lens.js — the curator's brass loupe. One clear job: draw a round
// inset that re-paints a patch of the gallery at 2.2x, brushstrokes and all,
// so a player can study one suspect corner without losing the whole pair.

import { paintPanel } from './paint-gallery.js';
import { ellipse } from './paint-props.js';

/**
 * Draw the loupe centred at (cx, cy) with radius r, magnifying the panel
 * point (focusX, focusY) of the given side. The scene is genuinely re-painted
 * under a clip, so what the lens shows is the game's own art, enlarged.
 */
export function paintMagnifier(ctx, cx, cy, r, gallery, layout, diffs, side, focusX, focusY, zoom = 2.2) {
  ctx.save();
  // handle
  ctx.strokeStyle = '#6e4a26';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.68, cy + r * 0.68);
  ctx.lineTo(cx + r * 1.28, cy + r * 1.28);
  ctx.stroke();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.68, cy + r * 0.68);
  ctx.lineTo(cx + r * 0.92, cy + r * 0.92);
  ctx.stroke();
  // shadow + brass rim
  ellipse(ctx, cx + 7, cy + 10, r + 8, r + 8, 'rgba(0,0,0,0.45)');
  ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#8a6420'); rim.addColorStop(0.5, '#f0d078'); rim.addColorStop(1, '#7a5518');
  ctx.fillStyle = rim; ctx.fill();
  ctx.strokeStyle = 'rgba(46,30,8,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
  // magnified scene
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx - focusX * zoom, cy - focusY * zoom);
  ctx.scale(zoom, zoom);
  paintPanel(ctx, gallery, layout, diffs, side);
  ctx.restore();
  // glass glint + label
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.38, cy - r * 0.48, r * 0.52, r * 0.26, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(30,20,12,0.92)';
  const label = 'LOUPE ×2.2';
  ctx.font = '700 14px Georgia, serif';
  const tw = ctx.measureText(label).width + 22;
  ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy + r - 4, tw, 27, 7); ctx.fill();
  ctx.strokeStyle = '#e6c15a'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#f7ecd2'; ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy + r + 15);
}
