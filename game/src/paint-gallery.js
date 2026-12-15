// paint-gallery.js — one whole gallery interior: damask wall, checker floor,
// rug, light rays, grain and vignette, then every prop in painter's order.
// One clear job: render a panel (original or forgery) so richly that studying
// it is the game; the forgery side applies the twelve betrayals as it paints.

import { PANEL_W, PANEL_H, seededRandom } from './scene-layout.js';
import { betrayProp, addedProps } from './difference-kinds.js';
import { paintProp, ellipse, grad, rr } from './paint-props.js';

const WALL_TYPES = ['window', 'painting', 'banner', 'medallion', 'plaque', 'chandelier', 'sign', 'birdcage'];

function paintWallAndFloor(ctx, gallery) {
  const { theme, variant } = gallery;
  // damask wall
  ctx.fillStyle = grad(ctx, 0, 0, 0, 330, [[0, theme.wallHi], [0.55, theme.wall], [1, theme.floor]]);
  ctx.fillRect(0, 0, PANEL_W, 332);
  ctx.fillStyle = 'rgba(255,232,190,0.055)';
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 15; col++) {
      const cx = col * 42 + (row % 2 ? 21 : 0), cy = 22 + row * 38;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 8, cy);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, cx, cy, 1.8, 1.8, 'rgba(255,232,190,0.09)');
    }
  }
  // crown moulding + picture rail
  ctx.fillStyle = grad(ctx, 0, 0, 0, 26, [[0, '#e6c15a'], [0.5, '#a87e28'], [1, '#6e5218']]);
  ctx.fillRect(0, 0, PANEL_W, 15);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 15, PANEL_W, 4);
  ctx.fillStyle = 'rgba(230,193,90,0.5)'; ctx.fillRect(0, 34, PANEL_W, 2.4);
  // wainscot panels
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 296, PANEL_W, 36);
  ctx.strokeStyle = 'rgba(230,193,90,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) ctx.strokeRect(18 + i * 98, 303, 82, 22);
  ctx.fillStyle = theme.accent; ctx.fillRect(0, 294, PANEL_W, 3);
  // checker marble floor in perspective
  const horizon = 332;
  for (let row = 0; row < 6; row++) {
    const y0 = horizon + row * row * 4.1 + row * 9;
    const y1 = horizon + (row + 1) * (row + 1) * 4.1 + (row + 1) * 9;
    for (let col = -2; col < 12; col++) {
      const spread = (yy) => (yy - horizon) * 0.85;
      const x0 = col * 58 - spread(y0) * 0.4, x1 = (col + 1) * 58 - spread(y0) * 0.4;
      const x2 = (col + 1) * 58 - spread(y1) * 0.4, x3 = col * 58 - spread(y1) * 0.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x2, y1); ctx.lineTo(x3, y1); ctx.closePath();
      ctx.fillStyle = (row + col) % 2 ? 'rgba(232,224,204,0.20)' : 'rgba(24,16,20,0.55)';
      ctx.fill();
    }
  }
  ctx.fillStyle = grad(ctx, 0, horizon, 0, PANEL_H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.42)']]);
  ctx.fillRect(0, horizon, PANEL_W, PANEL_H - horizon);
  // great oval rug
  ellipse(ctx, 300, 438, 218, 40, theme.cloth);
  ctx.beginPath(); ctx.ellipse(300, 438, 218, 40, 0, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(300, 438, 192, 32, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(244,234,210,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ellipse(ctx, 300 + Math.cos(a) * 205, 438 + Math.sin(a) * 36, 4.4, 2.6, theme.accent);
  }
  ellipse(ctx, 300, 438, 58, 13, 'rgba(244,234,210,0.22)');
  // window light rays + dust motes
  for (const wx of [78, 522]) {
    ctx.fillStyle = 'rgba(255,236,190,0.10)';
    ctx.beginPath();
    ctx.moveTo(wx - 26, 70); ctx.lineTo(wx + 26, 70);
    ctx.lineTo(wx + (wx < 300 ? 150 : -60), 452); ctx.lineTo(wx + (wx < 300 ? 40 : -170), 452);
    ctx.closePath(); ctx.fill();
  }
  const rand = seededRandom(gallery.seed ^ 0x51ab);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rand() * PANEL_W, rand() * 380, 1.3, 1.3, `rgba(255,240,200,${0.10 + rand() * 0.22})`);
  }
  // candle-hour warmth wash
  ctx.fillStyle = variant.light;
  ctx.globalAlpha = variant.warmth * 0.35;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.globalAlpha = 1;
}

function paintRope(ctx, props, theme) {
  const posts = props.filter((p) => p.type === 'ropepost').sort((a, b) => a.x - b.x);
  ctx.strokeStyle = theme.cloth; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i], b = posts[i + 1];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 44);
    ctx.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) - 22, b.x, b.y - 44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,0.4)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 46);
    ctx.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) - 24, b.x, b.y - 46);
    ctx.stroke();
    ctx.strokeStyle = theme.cloth; ctx.lineWidth = 6;
  }
}

/**
 * Paint one panel at the current origin. side is 'original' or 'forgery';
 * the forgery applies every betrayal (removed, repainted, moved, added...).
 */
export function paintPanel(ctx, gallery, layout, diffs, side) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  paintWallAndFloor(ctx, gallery);
  const bySlot = new Map(diffs.map((d) => [d.slotId, d]));
  let props = layout.props.map((p) => (side === 'forgery' ? betrayProp(p, bySlot.get(p.id)) : p)).filter(Boolean);
  if (side === 'forgery') props = props.concat(addedProps(layout, diffs));
  const wall = props.filter((p) => WALL_TYPES.includes(p.type));
  const floor = props.filter((p) => !WALL_TYPES.includes(p.type) && p.type !== 'silhouette' && p.type !== 'column')
    .sort((a, b) => a.y - b.y);
  const columns = props.filter((p) => p.type === 'column');
  const foreground = props.filter((p) => p.type === 'silhouette');
  for (const p of wall) paintProp(ctx, p, gallery.theme);
  for (const p of columns) paintProp(ctx, p, gallery.theme);
  for (const p of floor) {
    if (p.type === 'ropepost') continue;
    paintProp(ctx, p, gallery.theme);
  }
  paintRope(ctx, props, gallery.theme);
  for (const p of floor.filter((q) => q.type === 'ropepost')) paintProp(ctx, p, gallery.theme);
  for (const p of foreground) paintProp(ctx, p, gallery.theme);
  // painterly grain + vignette
  const rand = seededRandom(gallery.seed ^ 0x77c3);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,244,214,0.05)' : 'rgba(10,6,8,0.06)';
    ctx.fillRect(rand() * PANEL_W, rand() * PANEL_H, 2.2, 1.4);
  }
  const vig = ctx.createRadialGradient(300, 230, 190, 300, 240, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(8,4,6,0.46)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}

/** Ornate gold frame + ORIGINAL / FORGERY label tab around a panel. */
export function paintPanelFrame(ctx, x, y, label, accent, isForgery) {
  ctx.save();
  ctx.strokeStyle = grad(ctx, x, y, x + PANEL_W, y + PANEL_H, [[0, '#8a6420'], [0.5, '#f0d078'], [1, '#7a5518']]);
  ctx.lineWidth = 13;
  ctx.strokeRect(x + 6, y + 6, PANEL_W - 12, PANEL_H - 12);
  ctx.strokeStyle = 'rgba(46,30,8,0.9)'; ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 13, y + 13, PANEL_W - 26, PANEL_H - 26);
  ctx.strokeRect(x, y, PANEL_W, PANEL_H);
  for (const [cx, cy] of [[x + 7, y + 7], [x + PANEL_W - 7, y + 7], [x + 7, y + PANEL_H - 7], [x + PANEL_W - 7, y + PANEL_H - 7]]) {
    ellipse(ctx, cx, cy, 9, 9, '#e6c15a');
    ellipse(ctx, cx, cy, 4.4, 4.4, '#8a6420');
    ellipse(ctx, cx - 2, cy - 2, 1.8, 1.8, '#fff2c8');
  }
  // label tab
  const tw = 168;
  ctx.fillStyle = isForgery ? '#7a1f2a' : '#1f4d3a';
  rr(ctx, x + PANEL_W / 2 - tw / 2, y - 4, tw, 38, 8); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#f7ecd2';
  ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + PANEL_W / 2, y + 22);
  ctx.restore();
}

/** Green-and-gold rings with check marks on every found betrayal, both panels. */
export function paintFoundMarkers(ctx, panelX, panelY, diffs, foundIds, pulse) {
  for (const d of diffs) {
    if (!foundIds.has(d.id)) continue;
    const cx = panelX + d.x, cy = panelY + d.y, r = 30 + Math.sin(pulse * 3 + d.id) * 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(24,60,38,0.30)'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(240,208,120,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
    // check badge
    ellipse(ctx, cx + r * 0.74, cy - r * 0.74, 12, 12, '#1f7a46');
    ctx.beginPath(); ctx.arc(cx + r * 0.74, cy - r * 0.74, 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#f0d078'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.74 - 6, cy - r * 0.74);
    ctx.lineTo(cx + r * 0.74 - 1.6, cy - r * 0.74 + 4.6);
    ctx.lineTo(cx + r * 0.74 + 6.4, cy - r * 0.74 - 5);
    ctx.stroke();
  }
}

/** A fading red X where the player clicked and found nothing. */
export function paintWrongMark(ctx, x, y, age) {
  const a = Math.max(0, 1 - age / 0.9);
  ctx.strokeStyle = `rgba(230,60,60,${a})`;
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(230,60,60,${a * 0.7})`; ctx.lineWidth = 2.6; ctx.stroke();
}
