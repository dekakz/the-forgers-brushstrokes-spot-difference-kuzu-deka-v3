// paint-props.js — every object that stands in a gallery painting, drawn rich:
// gold frames, marble statues, period-dress visitors, chandeliers, plaques.
// One clear job: paint a single prop at its slot, painterly, with shadow,
// gradient and highlight, so the pair of panels rewards close studying.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
export function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}
export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function shadow(ctx, x, y, rx) { ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(0,0,0,0.35)'); }
function line(ctx, x0, y0, x1, y1, colour, width) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

/** The wing's emblem, painted inside paintings, banners and medallions. */
export function paintMotif(ctx, motif, x, y, s, colour, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((flip ? -1 : 1) * s, s);
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4;
  if (motif === 'portrait') {
    ellipse(ctx, 0, -8, 9, 11, '#e8c8a8');
    ctx.beginPath(); ctx.arc(0, -13, 10, Math.PI, 0); ctx.fillStyle = '#4a2c1c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14, 22); ctx.quadraticCurveTo(0, 2, 14, 22); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
    ellipse(ctx, -3, -9, 1.6, 2, '#2c1c14'); ellipse(ctx, 3, -9, 1.6, 2, '#2c1c14');
  } else if (motif === 'ship') {
    ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(18, 12); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fill();
    line(ctx, 0, 12, 0, -22, colour, 2.6);
    ctx.beginPath(); ctx.moveTo(1, -21); ctx.lineTo(16, 8); ctx.lineTo(1, 8); ctx.closePath(); ctx.fillStyle = '#f4ead2'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1, -16); ctx.lineTo(-13, 8); ctx.lineTo(-1, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(10, -18); ctx.lineTo(0, -15); ctx.closePath(); ctx.fillStyle = '#b03040'; ctx.fill();
  } else if (motif === 'clock') {
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fillStyle = '#f4ead2'; ctx.fill();
    ctx.lineWidth = 3.4; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, Math.sin(a) * 15, -Math.cos(a) * 15, Math.sin(a) * 18, -Math.cos(a) * 18, colour, 2);
    }
    line(ctx, 0, 0, 0, -12, '#2c1c14', 3); line(ctx, 0, 0, 9, 4, '#2c1c14', 3);
  } else if (motif === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 11, Math.sin(a) * 11 - 6, 8, 5.5, colour);
    }
    ellipse(ctx, 0, -6, 6, 6, '#f0c860');
    line(ctx, 0, 0, 0, 24, '#2e6e4a', 3.4);
    ellipse(ctx, -8, 14, 8, 3.6, '#3a8a5a'); ellipse(ctx, 8, 18, 8, 3.6, '#3a8a5a');
  } else if (motif === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 8 : 20;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 15, 14, 7, 7, '#e8e4d8'); ellipse(ctx, 12, 12, 6, 6, 'rgba(40,44,80,0.55)');
  } else if (motif === 'vase') {
    ctx.beginPath();
    ctx.moveTo(-6, -20); ctx.lineTo(6, -20); ctx.quadraticCurveTo(16, -6, 13, 8);
    ctx.quadraticCurveTo(10, 22, 0, 22); ctx.quadraticCurveTo(-10, 22, -13, 8);
    ctx.quadraticCurveTo(-16, -6, -6, -20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 2, 8, 0.3, Math.PI - 0.3); ctx.stroke();
    ellipse(ctx, 0, -2, 3, 3, '#f4ead2');
  } else if (motif === 'mask') {
    ctx.beginPath();
    ctx.moveTo(-18, -10); ctx.quadraticCurveTo(0, -20, 18, -10);
    ctx.quadraticCurveTo(16, 14, 0, 20); ctx.quadraticCurveTo(-16, 14, -18, -10);
    ctx.closePath(); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.stroke();
    ellipse(ctx, -7, -4, 4.4, 2.6, '#2c1c14'); ellipse(ctx, 7, -4, 4.4, 2.6, '#2c1c14');
    ctx.beginPath(); ctx.arc(0, 6, 8, 0.25, Math.PI - 0.25); ctx.strokeStyle = '#b03040'; ctx.lineWidth = 2.6; ctx.stroke();
  } else if (motif === 'snow') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, 0, 0, Math.cos(a) * 19, Math.sin(a) * 19, '#eef6fa', 3);
      line(ctx, Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a + 0.6) * 17, Math.sin(a + 0.6) * 17, '#eef6fa', 2.2);
      line(ctx, Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a - 0.6) * 17, Math.sin(a - 0.6) * 17, '#eef6fa', 2.2);
    }
    ellipse(ctx, 0, 0, 3.4, 3.4, '#ffffff');
  } else if (motif === 'pyramid') {
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(20, 18); ctx.lineTo(-20, 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(20, 18); ctx.lineTo(0, 18); ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
    ellipse(ctx, -14, -14, 6, 6, '#f0c860');
  } else if (motif === 'note') {
    ellipse(ctx, -8, 14, 7.5, 5.5, colour); ellipse(ctx, 10, 10, 7.5, 5.5, colour);
    line(ctx, -1, 13, -1, -16, colour, 3); line(ctx, 17, 9, 17, -20, colour, 3);
    ctx.beginPath(); ctx.moveTo(-1, -16); ctx.lineTo(17, -20); ctx.lineTo(17, -11); ctx.lineTo(-1, -7); ctx.closePath(); ctx.fill();
  } else if (motif === 'map') {
    ctx.beginPath();
    ctx.moveTo(-19, -14); ctx.lineTo(-6, -19); ctx.lineTo(7, -14); ctx.lineTo(19, -19);
    ctx.lineTo(19, 16); ctx.lineTo(7, 21); ctx.lineTo(-6, 16); ctx.lineTo(-19, 21);
    ctx.closePath(); ctx.fillStyle = '#e8d8ae'; ctx.fill(); ctx.stroke();
    ctx.setLineDash([4, 3]); ctx.strokeStyle = '#b03040'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-13, 12); ctx.quadraticCurveTo(0, -4, 12, -10); ctx.stroke();
    ctx.setLineDash([]);
    line(ctx, 9, -13, 15, -7, '#b03040', 2.6); line(ctx, 15, -13, 9, -7, '#b03040', 2.6);
  } else { // gem
    ctx.beginPath();
    ctx.moveTo(-16, -8); ctx.lineTo(-7, -18); ctx.lineTo(7, -18); ctx.lineTo(16, -8);
    ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8;
    line(ctx, -16, -8, 16, -8, 'rgba(255,255,255,0.75)', 1.8);
    line(ctx, -7, -18, 0, 20, 'rgba(255,255,255,0.55)', 1.6);
    line(ctx, 7, -18, 0, 20, 'rgba(255,255,255,0.55)', 1.6);
  }
  ctx.restore();
}

function paintPainting(ctx, p, theme) {
  const w = 104 * p.s, h = 118 * p.s, x = p.x - w / 2, y = p.y - h;
  shadow(ctx, p.x, p.y + 5, w * 0.52);
  ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#8a6420'], [0.5, '#e6c15a'], [1, '#7a5518']]);
  rr(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,8,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  for (const [cx, cy] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ellipse(ctx, cx, cy, 5, 5, '#f0d078'); ellipse(ctx, cx, cy, 2.2, 2.2, '#8a6420');
  }
  const ix = x + 10, iy = y + 10, iw = w - 20, ih = h - 20;
  ctx.save();
  rr(ctx, ix, iy, iw, ih, 3); ctx.clip();
  ctx.fillStyle = grad(ctx, ix, iy, ix, iy + ih, [[0, p.colour], [0.62, theme.sky], [1, '#5a6e46']]);
  ctx.fillRect(ix, iy, iw, ih);
  ellipse(ctx, ix + iw * (p.flip ? 0.24 : 0.76), iy + ih * 0.26, 13 * p.s, 13 * p.s, 'rgba(255,236,180,0.95)');
  ctx.fillStyle = 'rgba(70,92,58,0.9)';
  ctx.beginPath(); ctx.moveTo(ix, iy + ih);
  ctx.quadraticCurveTo(ix + iw * 0.3, iy + ih * 0.58, ix + iw * 0.55, iy + ih * 0.8);
  ctx.quadraticCurveTo(ix + iw * 0.8, iy + ih * 0.62, ix + iw, iy + ih * 0.86);
  ctx.lineTo(ix + iw, iy + ih); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const tx = ix + iw * (0.14 + i * 0.24), ty = iy + ih * 0.86;
    line(ctx, tx, ty, tx, ty - 16 * p.s, '#3d2c1c', 3);
    ellipse(ctx, tx, ty - 22 * p.s, 10 * p.s, 13 * p.s, 'rgba(46,84,48,0.92)');
  }
  paintMotif(ctx, theme.motif, p.x, iy + ih * 0.44, p.s * 1.05, theme.cloth, p.flip);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw * 0.45, iy); ctx.lineTo(ix + iw * 0.7, iy); ctx.lineTo(ix + iw * 0.25, iy + ih); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function paintVisitor(ctx, p, theme) {
  const s = p.s, dir = p.flip ? -1 : 1;
  shadow(ctx, p.x, p.y + 3, 26 * s);
  const isChild = p.name.includes('child');
  const isGent = p.name.includes('gentleman') || p.name.includes('curator');
  const hgt = (isChild ? 74 : 104) * s;
  const hipY = p.y - hgt * 0.52, headY = p.y - hgt + 12 * s;
  if (isGent) {
    line(ctx, p.x - 7 * s, hipY, p.x - 9 * s, p.y, '#2c2430', 8 * s);
    line(ctx, p.x + 7 * s, hipY, p.x + 10 * s, p.y, '#2c2430', 8 * s);
    ctx.fillStyle = grad(ctx, p.x - 16 * s, headY, p.x + 16 * s, hipY, [[0, p.colour], [1, '#1c1620']]);
    ctx.beginPath();
    ctx.moveTo(p.x - 15 * s, hipY + 8 * s); ctx.lineTo(p.x - 12 * s, headY + 14 * s);
    ctx.lineTo(p.x + 12 * s, headY + 14 * s); ctx.lineTo(p.x + 15 * s, hipY + 8 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath(); ctx.moveTo(p.x - 5 * s, headY + 15 * s); ctx.lineTo(p.x + 5 * s, headY + 15 * s); ctx.lineTo(p.x, hipY); ctx.closePath(); ctx.fill();
    ellipse(ctx, p.x, hipY - 14 * s, 2.6 * s, 2.6 * s, theme.accent);
  } else {
    ctx.fillStyle = grad(ctx, p.x - 24 * s, hipY, p.x + 24 * s, p.y, [[0, p.colour], [1, 'rgba(20,10,16,0.92)']]);
    ctx.beginPath();
    ctx.moveTo(p.x - 9 * s, hipY - 16 * s);
    ctx.quadraticCurveTo(p.x - 27 * s, p.y - 8 * s, p.x - 25 * s, p.y);
    ctx.lineTo(p.x + 25 * s, p.y);
    ctx.quadraticCurveTo(p.x + 27 * s, p.y - 8 * s, p.x + 9 * s, hipY - 16 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,0.35)'; ctx.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(p.x + i * 4 * s, hipY - 8 * s);
      ctx.quadraticCurveTo(p.x + i * 9 * s, p.y - 22 * s, p.x + i * 10 * s, p.y - 3 * s); ctx.stroke();
    }
    ctx.fillStyle = p.colour;
    rr(ctx, p.x - 10 * s, headY + 12 * s, 20 * s, 30 * s, 7 * s); ctx.fill();
    ellipse(ctx, p.x, headY + 20 * s, 4 * s, 5 * s, '#f4ead2');
  }
  // pointing arm (the mirrored tell: it swaps sides in the forgery)
  line(ctx, p.x + dir * 10 * s, headY + 22 * s, p.x + dir * 30 * s, headY + 4 * s, p.colour, 6.5 * s);
  ellipse(ctx, p.x + dir * 31 * s, headY + 3 * s, 3.6 * s, 3.6 * s, '#e8c8a8');
  line(ctx, p.x - dir * 10 * s, headY + 22 * s, p.x - dir * 18 * s, hipY + 4 * s, p.colour, 6.5 * s);
  ellipse(ctx, p.x, headY, 9.5 * s, 11 * s, '#eecfae');
  ctx.beginPath(); ctx.arc(p.x, headY - 3 * s, 10 * s, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = '#3d2618'; ctx.fill();
  if (isGent) {
    ctx.fillStyle = '#241c28';
    rr(ctx, p.x - 13 * s, headY - 16 * s, 26 * s, 5 * s, 2.4 * s); ctx.fill();
    rr(ctx, p.x - 9 * s, headY - 34 * s, 18 * s, 19 * s, 2.4 * s); ctx.fill();
    ctx.fillStyle = theme.accent; ctx.fillRect(p.x - 9 * s, headY - 20 * s, 18 * s, 3.4 * s);
    if (p.name.includes('cane')) line(ctx, p.x - dir * 19 * s, hipY, p.x - dir * 23 * s, p.y, '#6e4a1f', 3 * s);
    if (p.name.includes('ledger')) {
      ctx.fillStyle = '#7a2436'; rr(ctx, p.x + dir * 14 * s, hipY - 16 * s, 17 * s, 22 * s, 2); ctx.fill();
      ctx.fillStyle = '#f4ead2'; ctx.fillRect(p.x + dir * 14 * s + 3, hipY - 13 * s, 11 * s, 3);
    }
  } else if (!isChild) {
    ellipse(ctx, p.x, headY - 12 * s, 16 * s, 5 * s, theme.accent);
    ellipse(ctx, p.x, headY - 15 * s, 9 * s, 6 * s, p.colour);
    ellipse(ctx, p.x + 10 * s, headY - 17 * s, 4.4 * s, 4.4 * s, '#e86a8a');
    if (p.name.includes('parasol')) {
      line(ctx, p.x - dir * 16 * s, hipY - 6 * s, p.x - dir * 30 * s, headY - 34 * s, '#4a3420', 2.6 * s);
      ctx.beginPath(); ctx.arc(p.x - dir * 32 * s, headY - 32 * s, 24 * s, Math.PI, 0);
      ctx.fillStyle = 'rgba(232,106,138,0.92)'; ctx.fill();
      ctx.strokeStyle = 'rgba(120,40,60,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
}

function paintStatue(ctx, p, theme) {
  const s = p.s, dir = p.flip ? -1 : 1;
  shadow(ctx, p.x, p.y + 4, 30 * s);
  ctx.fillStyle = grad(ctx, p.x - 24 * s, 0, p.x + 24 * s, 0, [[0, '#8a8578'], [0.5, '#d8d2c2'], [1, '#7a7568']]);
  rr(ctx, p.x - 24 * s, p.y - 34 * s, 48 * s, 34 * s, 3); ctx.fill();
  ctx.fillStyle = '#6e695c'; ctx.fillRect(p.x - 27 * s, p.y - 40 * s, 54 * s, 7 * s);
  ctx.fillStyle = theme.accent; ctx.fillRect(p.x - 27 * s, p.y - 42 * s, 54 * s, 2.6 * s);
  const baseY = p.y - 40 * s, headY = baseY - 96 * s;
  ctx.fillStyle = grad(ctx, p.x - 18 * s, headY, p.x + 18 * s, baseY, [[0, '#e8e2d2'], [0.55, '#c4bdaa'], [1, '#948e7e']]);
  ctx.beginPath();
  ctx.moveTo(p.x - 17 * s, baseY);
  ctx.quadraticCurveTo(p.x - 14 * s, baseY - 52 * s, p.x - 9 * s, headY + 18 * s);
  ctx.lineTo(p.x + 9 * s, headY + 18 * s);
  ctx.quadraticCurveTo(p.x + 14 * s, baseY - 52 * s, p.x + 17 * s, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(110,104,92,0.75)'; ctx.lineWidth = 1.7;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(p.x + i * 5 * s, headY + 30 * s);
    ctx.quadraticCurveTo(p.x + i * 7 * s, baseY - 30 * s, p.x + i * 7.4 * s, baseY - 3 * s); ctx.stroke();
  }
  // painted sash across the marble, in the wing's cloth colour
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.x - 17 * s, baseY);
  ctx.quadraticCurveTo(p.x - 14 * s, baseY - 52 * s, p.x - 9 * s, headY + 18 * s);
  ctx.lineTo(p.x + 9 * s, headY + 18 * s);
  ctx.quadraticCurveTo(p.x + 14 * s, baseY - 52 * s, p.x + 17 * s, baseY);
  ctx.closePath(); ctx.clip();
  ctx.strokeStyle = theme.cloth; ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(p.x - dir * 16 * s, headY + 26 * s);
  ctx.lineTo(p.x + dir * 16 * s, baseY - 34 * s);
  ctx.stroke();
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(p.x - dir * 16 * s, headY + 33 * s);
  ctx.lineTo(p.x + dir * 16 * s, baseY - 27 * s);
  ctx.stroke();
  ctx.restore();
  line(ctx, p.x + dir * 8 * s, headY + 24 * s, p.x + dir * 30 * s, headY - 6 * s, '#d8d2c2', 7.5 * s);
  ellipse(ctx, p.x + dir * 32 * s, headY - 9 * s, 5 * s, 5 * s, theme.accent);
  line(ctx, p.x - dir * 8 * s, headY + 24 * s, p.x - dir * 19 * s, baseY - 44 * s, '#c4bdaa', 7 * s);
  ellipse(ctx, p.x, headY + 6 * s, 9 * s, 11 * s, '#e2dbc8');
  ctx.beginPath(); ctx.arc(p.x, headY + 1 * s, 9.6 * s, Math.PI, 0); ctx.fillStyle = '#a8a290'; ctx.fill();
  ellipse(ctx, p.x - 3 * s, headY + 6 * s, 1.5 * s, 2 * s, '#6e695c');
  ellipse(ctx, p.x + 3 * s, headY + 6 * s, 1.5 * s, 2 * s, '#6e695c');
}

/** Paint one prop. theme supplies palette + motif; p carries slot + betrayals. */
export function paintProp(ctx, p, theme) {
  const s = p.s;
  switch (p.type) {
    case 'painting': paintPainting(ctx, p, theme); return;
    case 'visitor': paintVisitor(ctx, p, theme); return;
    case 'statue': paintStatue(ctx, p, theme); return;
    case 'window': {
      const w = 64 * s, h = 150 * s, x = p.x - w / 2, y = p.y - h;
      const glow = ctx.createRadialGradient(p.x, y + h * 0.4, 8, p.x, y + h * 0.4, 110 * s);
      glow.addColorStop(0, 'rgba(255,238,190,0.5)'); glow.addColorStop(1, 'rgba(255,238,190,0)');
      ctx.fillStyle = glow; ctx.fillRect(p.x - 110 * s, y - 30 * s, 220 * s, h + 70 * s);
      ctx.beginPath();
      ctx.moveTo(x, p.y); ctx.lineTo(x, y + w / 2);
      ctx.arc(p.x, y + w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, p.y); ctx.closePath();
      ctx.fillStyle = grad(ctx, x, y, x, p.y, [[0, '#f7e3ae'], [0.55, theme.sky], [1, '#7a94a8']]);
      ctx.fill();
      ctx.save(); ctx.clip();
      ellipse(ctx, p.x + 12 * s, y + 44 * s, 15 * s, 15 * s, 'rgba(255,250,220,0.95)');
      ctx.fillStyle = 'rgba(90,110,90,0.75)';
      ctx.beginPath(); ctx.moveTo(x, p.y); ctx.quadraticCurveTo(p.x, p.y - 44 * s, x + w, p.y - 18 * s);
      ctx.lineTo(x + w, p.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(52,40,26,0.9)'; ctx.lineWidth = 3.4 * s;
      for (let i = 1; i < p.count; i++) line(ctx, x + (w / p.count) * i, y, x + (w / p.count) * i, p.y, 'rgba(52,40,26,0.9)', 3.4 * s);
      line(ctx, x, y + h * 0.45, x + w, y + h * 0.45, 'rgba(52,40,26,0.9)', 3.4 * s);
      line(ctx, x, y + h * 0.72, x + w, y + h * 0.72, 'rgba(52,40,26,0.9)', 3.4 * s);
      ctx.restore();
      ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.moveTo(x, p.y); ctx.lineTo(x, y + w / 2); ctx.arc(p.x, y + w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, p.y); ctx.stroke();
      ctx.fillStyle = theme.cloth;
      ctx.beginPath(); ctx.moveTo(x - 4 * s, y + 18 * s); ctx.quadraticCurveTo(x + 14 * s, y + 70 * s, x + 2 * s, p.y);
      ctx.lineTo(x - 10 * s, p.y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w + 4 * s, y + 18 * s); ctx.quadraticCurveTo(x + w - 14 * s, y + 70 * s, x + w - 2 * s, p.y);
      ctx.lineTo(x + w + 10 * s, p.y); ctx.closePath(); ctx.fill();
      return;
    }
    case 'banner': {
      const w = 46 * s, h = 118 * s, x = p.x - w / 2, y = p.y - h;
      line(ctx, x - 8 * s, y, x + w + 8 * s, y, '#8a6420', 4 * s);
      ellipse(ctx, x - 10 * s, y, 4.4 * s, 4.4 * s, theme.accent);
      ellipse(ctx, x + w + 10 * s, y, 4.4 * s, 4.4 * s, theme.accent);
      ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, p.colour], [0.5, theme.cloth], [1, p.colour]]);
      ctx.beginPath();
      ctx.moveTo(x, y + 3 * s); ctx.lineTo(x + w, y + 3 * s); ctx.lineTo(x + w, y + h - 16 * s);
      ctx.lineTo(p.x, y + h); ctx.lineTo(x, y + h - 16 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.4 * s; ctx.stroke();
      paintMotif(ctx, theme.motif, p.x + (p.flip ? -6 : 6) * s, y + 44 * s, s * 0.92, '#f4ead2', p.flip);
      ctx.fillStyle = theme.accent;
      for (let i = 0; i < 5; i++) ctx.fillRect(x + 4 * s + i * 9 * s, y + h - 18 * s, 3 * s, 9 * s);
      return;
    }
    case 'chandelier': {
      const glow = ctx.createRadialGradient(p.x, p.y + 16 * s, 6, p.x, p.y + 16 * s, 105 * s);
      glow.addColorStop(0, 'rgba(255,214,130,0.55)'); glow.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = glow; ctx.fillRect(p.x - 105 * s, p.y - 60 * s, 210 * s, 190 * s);
      line(ctx, p.x, p.y - 58 * s, p.x, p.y + 26 * s, '#6e5218', 3.4 * s);
      for (const [tierY, tierR] of [[p.y + 8 * s, 52], [p.y + 30 * s, 34]]) {
        ctx.beginPath(); ctx.ellipse(p.x, tierY, tierR * s, 11 * s, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#a87e28'; ctx.lineWidth = 3.4 * s; ctx.stroke();
        for (let i = 0; i < p.count; i++) {
          const a = (i / p.count) * Math.PI * 2;
          const cx = p.x + Math.cos(a) * tierR * s, cy = tierY + Math.sin(a) * 11 * s;
          if (Math.sin(a) < -0.55) continue;
          ctx.fillStyle = '#f4ead2'; ctx.fillRect(cx - 2.2 * s, cy - 15 * s, 4.4 * s, 15 * s);
          ellipse(ctx, cx, cy - 19 * s, 3.4 * s, 5.4 * s, '#ffca5a');
          ellipse(ctx, cx, cy - 18 * s, 1.6 * s, 2.8 * s, '#fff2c8');
        }
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          const cx = p.x + Math.cos(a) * tierR * s, cy = tierY + Math.sin(a) * 11 * s;
          line(ctx, cx, cy, cx, cy + 9 * s, 'rgba(220,232,245,0.8)', 1.4 * s);
          ellipse(ctx, cx, cy + 12 * s, 2.6 * s, 3.8 * s, 'rgba(225,238,250,0.95)');
        }
      }
      ellipse(ctx, p.x, p.y + 44 * s, 5 * s, 8 * s, '#e8f0fa');
      return;
    }
    case 'medallion': {
      ctx.beginPath(); ctx.arc(p.x, p.y - 30 * s, 34 * s, 0, Math.PI * 2);
      ctx.fillStyle = grad(ctx, p.x - 34 * s, p.y - 64 * s, p.x + 34 * s, p.y, [[0, '#8a6420'], [0.5, '#e6c15a'], [1, '#7a5518']]);
      ctx.fill(); ctx.strokeStyle = 'rgba(60,40,8,0.85)'; ctx.lineWidth = 2.4 * s; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y - 30 * s, 26 * s, 0, Math.PI * 2);
      ctx.fillStyle = theme.wall; ctx.fill();
      paintMotif(ctx, theme.motif, p.x, p.y - 34 * s, s * 0.78, theme.accent, false);
      ctx.fillStyle = '#f4ead2';
      ctx.font = `700 ${13 * s}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y - 6 * s);
      return;
    }
    case 'plaque': {
      ctx.fillStyle = grad(ctx, p.x - 34 * s, p.y - 13 * s, p.x + 34 * s, p.y + 13 * s, [[0, '#a87e28'], [0.5, '#e8c868'], [1, '#8a6420']]);
      rr(ctx, p.x - 36 * s, p.y - 13 * s, 72 * s, 26 * s, 4 * s); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,8,0.8)'; ctx.lineWidth = 1.8 * s; ctx.stroke();
      ctx.fillStyle = '#3d2c10';
      ctx.font = `700 ${14.5 * s}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y + 5.5 * s);
      return;
    }
    case 'sign': {
      shadow(ctx, p.x, p.y + 4, 52 * s);
      line(ctx, p.x - 40 * s, p.y, p.x - 40 * s, p.y - 26 * s, '#4a3420', 4 * s);
      line(ctx, p.x + 40 * s, p.y, p.x + 40 * s, p.y - 26 * s, '#4a3420', 4 * s);
      ctx.fillStyle = grad(ctx, p.x, p.y - 58 * s, p.x, p.y - 20 * s, [[0, '#3d2c1c'], [1, '#241a10']]);
      rr(ctx, p.x - 58 * s, p.y - 58 * s, 116 * s, 38 * s, 5 * s); ctx.fill();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.2 * s; ctx.stroke();
      ctx.fillStyle = '#f0d078';
      ctx.font = `700 ${16 * s}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y - 33 * s);
      ctx.font = `${9.5 * s}px Georgia, serif`; ctx.fillStyle = 'rgba(244,234,210,0.85)';
      ctx.fillText('· NO FLASH ·', p.x, p.y - 22 * s);
      return;
    }
    case 'column': {
      const w = 34 * s, top = p.y - 372 * s;
      ctx.fillStyle = grad(ctx, p.x - w / 2, 0, p.x + w / 2, 0, [[0, '#8a8578'], [0.42, '#e2dbc8'], [1, '#7a7568']]);
      ctx.fillRect(p.x - w / 2, top + 26 * s, w, p.y - top - 52 * s);
      ctx.strokeStyle = 'rgba(110,104,92,0.55)'; ctx.lineWidth = 1.6 * s;
      for (let i = -2; i <= 2; i++) line(ctx, p.x + i * 6.4 * s, top + 30 * s, p.x + i * 6.4 * s, p.y - 30 * s, 'rgba(110,104,92,0.5)', 1.6 * s);
      ctx.fillStyle = '#c4bdaa';
      rr(ctx, p.x - 23 * s, top, 46 * s, 16 * s, 3 * s); ctx.fill();
      rr(ctx, p.x - 20 * s, top + 16 * s, 40 * s, 11 * s, 3 * s); ctx.fill();
      rr(ctx, p.x - 23 * s, p.y - 26 * s, 46 * s, 14 * s, 3 * s); ctx.fill();
      rr(ctx, p.x - 26 * s, p.y - 12 * s, 52 * s, 12 * s, 3 * s); ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillRect(p.x - 23 * s, top + 14 * s, 46 * s, 2.6 * s);
      ctx.fillRect(p.x - 23 * s, p.y - 28 * s, 46 * s, 2.6 * s);
      return;
    }
    case 'vase': {
      shadow(ctx, p.x, p.y + 3, 24 * s);
      ctx.fillStyle = grad(ctx, p.x - 18 * s, 0, p.x + 18 * s, 0, [[0, '#7a7568'], [0.5, '#cfc8b4'], [1, '#6e695c']]);
      rr(ctx, p.x - 18 * s, p.y - 30 * s, 36 * s, 30 * s, 3 * s); ctx.fill();
      ctx.fillStyle = '#5e594e'; ctx.fillRect(p.x - 21 * s, p.y - 35 * s, 42 * s, 6 * s);
      const vy = p.y - 35 * s;
      ctx.fillStyle = grad(ctx, p.x - 17 * s, vy - 52 * s, p.x + 17 * s, vy, [[0, '#3d6e8a'], [0.45, '#9fc6d8'], [1, '#2e5468']]);
      ctx.beginPath();
      ctx.moveTo(p.x - 8 * s, vy - 52 * s); ctx.lineTo(p.x + 8 * s, vy - 52 * s);
      ctx.quadraticCurveTo(p.x + 19 * s, vy - 34 * s, p.x + 15 * s, vy - 14 * s);
      ctx.quadraticCurveTo(p.x + 11 * s, vy, p.x, vy);
      ctx.quadraticCurveTo(p.x - 11 * s, vy, p.x - 15 * s, vy - 14 * s);
      ctx.quadraticCurveTo(p.x - 19 * s, vy - 34 * s, p.x - 8 * s, vy - 52 * s);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(244,234,210,0.85)'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.arc(p.x, vy - 26 * s, 9 * s, 0.3, Math.PI - 0.3); ctx.stroke();
      ellipse(ctx, p.x, vy - 30 * s, 3.4 * s, 3.4 * s, '#f4ead2');
      for (let i = 0; i < 5; i++) {
        const fx = p.x + (i - 2) * 8 * s, fy = vy - 62 * s - (i % 2) * 7 * s;
        line(ctx, p.x, vy - 50 * s, fx, fy + 4 * s, '#2e6e4a', 1.8 * s);
        ellipse(ctx, fx, fy, 4.8 * s, 4.8 * s, ['#e86a8a', '#f0c860', '#c86ae8', '#e88a5a', '#f4ead2'][i]);
        ellipse(ctx, fx, fy, 1.8 * s, 1.8 * s, '#fff2c8');
      }
      return;
    }
    case 'plant': {
      shadow(ctx, p.x, p.y + 3, 26 * s);
      ctx.fillStyle = grad(ctx, p.x - 17 * s, 0, p.x + 17 * s, 0, [[0, '#8a4a2e'], [0.5, '#c07a4a'], [1, '#6e3822']]);
      ctx.beginPath();
      ctx.moveTo(p.x - 18 * s, p.y - 30 * s); ctx.lineTo(p.x + 18 * s, p.y - 30 * s);
      ctx.lineTo(p.x + 13 * s, p.y); ctx.lineTo(p.x - 13 * s, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = theme.accent; ctx.fillRect(p.x - 19 * s, p.y - 34 * s, 38 * s, 5 * s);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.34;
        const len = (52 + (i % 3) * 13) * s;
        const ex = p.x + Math.cos(a) * len, ey = p.y - 32 * s + Math.sin(a) * len;
        ctx.strokeStyle = i % 2 ? '#2e6e4a' : '#3a8a5a'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 32 * s);
        ctx.quadraticCurveTo(p.x + Math.cos(a) * len * 0.6, p.y - 32 * s + Math.sin(a) * len * 0.75 - 8 * s, ex, ey);
        ctx.stroke();
        ellipse(ctx, ex, ey, 7 * s, 3.6 * s, i % 2 ? '#3a8a5a' : '#4aa068');
      }
      return;
    }
    case 'lantern': {
      shadow(ctx, p.x, p.y + 3, 18 * s);
      const glow = ctx.createRadialGradient(p.x, p.y - 62 * s, 4, p.x, p.y - 62 * s, 58 * s);
      glow.addColorStop(0, 'rgba(255,205,110,0.6)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow; ctx.fillRect(p.x - 58 * s, p.y - 120 * s, 116 * s, 116 * s);
      line(ctx, p.x, p.y, p.x, p.y - 44 * s, '#2c2430', 4.4 * s);
      ellipse(ctx, p.x, p.y, 15 * s, 4.4 * s, '#2c2430');
      ctx.fillStyle = grad(ctx, p.x, p.y - 84 * s, p.x, p.y - 42 * s, [[0, '#ffe9b8'], [1, '#f0a84e']]);
      rr(ctx, p.x - 14 * s, p.y - 82 * s, 28 * s, 38 * s, 5 * s); ctx.fill();
      ctx.strokeStyle = '#2c2430'; ctx.lineWidth = 3 * s; ctx.stroke();
      line(ctx, p.x, p.y - 82 * s, p.x, p.y - 44 * s, 'rgba(44,36,48,0.75)', 2.2 * s);
      ellipse(ctx, p.x, p.y - 62 * s, 5 * s, 9 * s, '#fff6da');
      ctx.fillStyle = '#2c2430';
      ctx.beginPath(); ctx.moveTo(p.x - 18 * s, p.y - 82 * s); ctx.lineTo(p.x, p.y - 98 * s); ctx.lineTo(p.x + 18 * s, p.y - 82 * s); ctx.closePath(); ctx.fill();
      ellipse(ctx, p.x, p.y - 100 * s, 3.4 * s, 3.4 * s, theme.accent);
      return;
    }
    case 'candelabra': {
      shadow(ctx, p.x, p.y + 3, 20 * s);
      line(ctx, p.x, p.y, p.x, p.y - 58 * s, '#8a6420', 4 * s);
      ellipse(ctx, p.x, p.y, 16 * s, 4.4 * s, '#8a6420');
      for (let i = 0; i < p.count; i++) {
        const off = (i - (p.count - 1) / 2) * 15 * s;
        const cy = p.y - 58 * s - (14 - Math.abs(off) * 0.32);
        ctx.strokeStyle = '#a87e28'; ctx.lineWidth = 2.8 * s;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 46 * s);
        ctx.quadraticCurveTo(p.x + off, p.y - 52 * s, p.x + off, cy + 12 * s); ctx.stroke();
        ctx.fillStyle = '#f4ead2'; ctx.fillRect(p.x + off - 2.6 * s, cy - 8 * s, 5.2 * s, 20 * s);
        ellipse(ctx, p.x + off, cy - 13 * s, 3.6 * s, 5.6 * s, '#ffca5a');
        ellipse(ctx, p.x + off, cy - 12 * s, 1.7 * s, 3 * s, '#fff2c8');
      }
      return;
    }
    case 'bench': {
      shadow(ctx, p.x, p.y + 4, 62 * s);
      ctx.fillStyle = grad(ctx, p.x, p.y - 34 * s, p.x, p.y - 12 * s, [[0, p.colour], [1, 'rgba(20,10,16,0.9)']]);
      rr(ctx, p.x - 58 * s, p.y - 32 * s, 116 * s, 20 * s, 8 * s); ctx.fill();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 2 * s; ctx.stroke();
      for (let i = 0; i < 6; i++) ellipse(ctx, p.x - 45 * s + i * 18 * s, p.y - 22 * s, 2.6 * s, 2.6 * s, 'rgba(255,230,190,0.65)');
      line(ctx, p.x - 48 * s, p.y - 12 * s, p.x - 52 * s, p.y, '#4a3420', 5 * s);
      line(ctx, p.x + 48 * s, p.y - 12 * s, p.x + 52 * s, p.y, '#4a3420', 5 * s);
      return;
    }
    case 'easel': {
      shadow(ctx, p.x, p.y + 3, 30 * s);
      const dir = p.flip ? -1 : 1;
      line(ctx, p.x - 22 * s, p.y, p.x, p.y - 104 * s, '#6e4a26', 4.4 * s);
      line(ctx, p.x + 22 * s, p.y, p.x, p.y - 104 * s, '#6e4a26', 4.4 * s);
      line(ctx, p.x + dir * 8 * s, p.y, p.x, p.y - 96 * s, '#54381e', 3.6 * s);
      ctx.fillStyle = '#f0e6cc';
      rr(ctx, p.x - 30 * s, p.y - 98 * s, 60 * s, 62 * s, 2 * s); ctx.fill();
      ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3 * s; ctx.stroke();
      paintMotif(ctx, theme.motif, p.x + dir * 5 * s, p.y - 68 * s, s * 0.8, theme.cloth, p.flip);
      ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.moveTo(p.x - 24 * s, p.y - 46 * s); ctx.lineTo(p.x + 24 * s, p.y - 46 * s); ctx.stroke();
      return;
    }
    case 'globe': {
      shadow(ctx, p.x, p.y + 3, 24 * s);
      line(ctx, p.x, p.y - 26 * s, p.x, p.y, '#6e5218', 4.4 * s);
      ellipse(ctx, p.x, p.y, 17 * s, 4.6 * s, '#6e5218');
      ctx.beginPath(); ctx.arc(p.x, p.y - 52 * s, 27 * s, 0, Math.PI * 2);
      ctx.fillStyle = grad(ctx, p.x - 27 * s, p.y - 79 * s, p.x + 27 * s, p.y - 25 * s, [[0, '#9fc6d8'], [0.55, '#4a7a9a'], [1, '#2e5468']]);
      ctx.fill(); ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2.4 * s; ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.arc(p.x, p.y - 52 * s, 27 * s, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(120,160,90,0.95)';
      ellipse(ctx, p.x - 11 * s, p.y - 62 * s, 12 * s, 8 * s, 'rgba(120,160,90,0.95)');
      ellipse(ctx, p.x + 13 * s, p.y - 44 * s, 10 * s, 7 * s, 'rgba(120,160,90,0.95)');
      ellipse(ctx, p.x - 4 * s, p.y - 38 * s, 7 * s, 5 * s, 'rgba(140,175,100,0.95)');
      ctx.strokeStyle = 'rgba(244,234,210,0.55)'; ctx.lineWidth = 1.5 * s;
      for (const k of [-0.6, 0, 0.6]) {
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 52 * s, Math.abs(k) * 27 * s + 2, 27 * s, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 52 * s, 31 * s, 31 * s, 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(168,126,40,0.85)'; ctx.lineWidth = 2.2 * s; ctx.stroke();
      return;
    }
    case 'books': {
      shadow(ctx, p.x, p.y + 3, 26 * s);
      const covers = ['#7a2436', '#24507a', '#2e6e4a', '#6e3d8a', '#a05a1f'];
      for (let i = 0; i < p.count + 1; i++) {
        const bw = (44 - i * 4) * s, by = p.y - (i + 1) * 11 * s;
        ctx.fillStyle = covers[i % covers.length];
        rr(ctx, p.x - bw / 2 + (i % 2 ? 3 : -2) * s, by, bw, 10 * s, 2 * s); ctx.fill();
        ctx.fillStyle = 'rgba(244,234,210,0.9)';
        ctx.fillRect(p.x - bw / 2 + (i % 2 ? 3 : -2) * s + 5 * s, by + 3.4 * s, bw * 0.5, 2.6 * s);
        ctx.fillStyle = theme.accent;
        ctx.fillRect(p.x + bw / 2 - 8 * s, by + 2 * s, 2.4 * s, 6 * s);
      }
      return;
    }
    case 'cat': {
      shadow(ctx, p.x, p.y + 2, 20 * s);
      const dir = p.flip ? -1 : 1;
      ctx.strokeStyle = '#2c2430'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - dir * 12 * s, p.y - 4 * s);
      ctx.quadraticCurveTo(p.x - dir * 30 * s, p.y - 8 * s, p.x - dir * 26 * s, p.y - 30 * s); ctx.stroke();
      ellipse(ctx, p.x, p.y - 13 * s, 16 * s, 14 * s, '#332a3a');
      ellipse(ctx, p.x + dir * 9 * s, p.y - 30 * s, 9.5 * s, 8.5 * s, '#332a3a');
      ctx.fillStyle = '#332a3a';
      ctx.beginPath(); ctx.moveTo(p.x + dir * 3 * s, p.y - 36 * s); ctx.lineTo(p.x + dir * 5 * s, p.y - 46 * s); ctx.lineTo(p.x + dir * 10 * s, p.y - 38 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.x + dir * 11 * s, p.y - 38 * s); ctx.lineTo(p.x + dir * 16 * s, p.y - 46 * s); ctx.lineTo(p.x + dir * 17 * s, p.y - 35 * s); ctx.closePath(); ctx.fill();
      ellipse(ctx, p.x + dir * 12 * s, p.y - 31 * s, 1.8 * s, 2.4 * s, '#f0c860');
      ellipse(ctx, p.x + dir * 6 * s, p.y - 31 * s, 1.8 * s, 2.4 * s, '#f0c860');
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.arc(p.x + dir * 8 * s, p.y - 24 * s, 7 * s, 0.2, Math.PI - 0.6); ctx.stroke();
      return;
    }
    case 'birdcage': {
      line(ctx, p.x, p.y - 128 * s, p.x, p.y - 104 * s, '#6e5218', 2.6 * s);
      ctx.beginPath(); ctx.arc(p.x, p.y - 72 * s, 30 * s, Math.PI, 0);
      ctx.lineTo(p.x + 30 * s, p.y - 34 * s); ctx.lineTo(p.x - 30 * s, p.y - 34 * s); ctx.closePath();
      ctx.fillStyle = 'rgba(240,230,204,0.28)'; ctx.fill();
      ctx.strokeStyle = '#a87e28'; ctx.lineWidth = 2.4 * s; ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        line(ctx, p.x + i * 8.4 * s, p.y - 100 * s + Math.abs(i) * 3 * s, p.x + i * 8.4 * s, p.y - 34 * s, 'rgba(168,126,40,0.8)', 1.7 * s);
      }
      line(ctx, p.x - 30 * s, p.y - 62 * s, p.x + 30 * s, p.y - 62 * s, 'rgba(168,126,40,0.8)', 1.7 * s);
      ellipse(ctx, p.x - 4 * s, p.y - 52 * s, 10 * s, 7.5 * s, '#4a8ac8');
      ellipse(ctx, p.x + 6 * s, p.y - 60 * s, 5.4 * s, 5.4 * s, '#6aaae0');
      ctx.fillStyle = '#f0a84e';
      ctx.beginPath(); ctx.moveTo(p.x + 11 * s, p.y - 60 * s); ctx.lineTo(p.x + 18 * s, p.y - 58 * s); ctx.lineTo(p.x + 11 * s, p.y - 56 * s); ctx.closePath(); ctx.fill();
      line(ctx, p.x - 22 * s, p.y - 44 * s, p.x + 22 * s, p.y - 44 * s, '#6e4a26', 3 * s);
      ctx.fillStyle = '#8a6420'; rr(ctx, p.x - 33 * s, p.y - 36 * s, 66 * s, 7 * s, 3 * s); ctx.fill();
      return;
    }
    case 'ropepost': {
      shadow(ctx, p.x, p.y + 2, 14 * s);
      line(ctx, p.x, p.y, p.x, p.y - 42 * s, '#a87e28', 5 * s);
      ellipse(ctx, p.x, p.y - 47 * s, 6.4 * s, 6.4 * s, '#e6c15a');
      ellipse(ctx, p.x - 2 * s, p.y - 49 * s, 2 * s, 2 * s, '#fff2c8');
      ellipse(ctx, p.x, p.y, 14 * s, 4 * s, '#8a6420');
      return;
    }
    case 'silhouette': {
      ctx.fillStyle = 'rgba(16,10,14,0.88)';
      ctx.beginPath();
      ctx.moveTo(p.x - 44 * s, p.y);
      ctx.quadraticCurveTo(p.x - 40 * s, p.y - 52 * s, p.x - 16 * s, p.y - 62 * s);
      ctx.lineTo(p.x + 16 * s, p.y - 62 * s);
      ctx.quadraticCurveTo(p.x + 40 * s, p.y - 52 * s, p.x + 44 * s, p.y);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, p.x, p.y - 78 * s, 17 * s, 20 * s, 'rgba(16,10,14,0.92)');
      ellipse(ctx, p.x, p.y - 94 * s, 30 * s, 7 * s, 'rgba(16,10,14,0.92)');
      ctx.fillStyle = 'rgba(16,10,14,0.92)';
      rr(ctx, p.x - 16 * s, p.y - 118 * s, 32 * s, 26 * s, 4 * s); ctx.fill();
      ctx.strokeStyle = 'rgba(240,208,120,0.5)'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.arc(p.x, p.y - 78 * s, 18 * s, -0.7, 0.9); ctx.stroke();
      return;
    }
    default: return;
  }
}
