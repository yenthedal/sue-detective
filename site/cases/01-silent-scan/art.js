// All pictures of Case 1, painted by code on canvas. Lines swell and shake, paint pools at its edges.
/* ---------- hand and brush ---------- */
let c, seed = 7;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const TAU = Math.PI * 2;
const table = Array.from({ length: 4096 }, () => rnd() * 2 - 1);
const wave = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return table[i & 4095] * (1 - u) + table[i + 1 & 4095] * u; };
const INK = '#14201d';

// Turn a few points into a dense, slightly shaky line.
function hand(pts, { smooth = false, closed = false, shake = 1.3 } = {}) {
  const out = [], n = pts.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p1 = pts[i], p2 = pts[(i + 1) % n];
    const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 5));
    for (let j = 0; j < k; j++) {
      const t = j / k, q = d => smooth
        ? .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t)
        : p1[d] + (p2[d] - p1[d]) * t;
      out.push([q(0), q(1)]);
    }
  }
  if (!closed) out.push(pts[n - 1].slice());
  const s = R(0, 3000), m = out.length;
  return out.map(([x, y], i) => { const e = closed ? Math.min(1, i / 6, (m - i) / 6) : 1; return [x + (wave(s + i * .16) + .35 * wave(s + i * .7)) * shake * e, y + (wave(s + 900 + i * .16) + .35 * wave(s + 900 + i * .7)) * shake * e]; });
}
function trace(p, dx = 0, dy = 0) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)); }

// A pen line that swells, thins and lifts.
const loop = p => p.concat(p.slice(0, 6));
function pen(p, w = 2, color = INK, alpha = .9, taper = true) {
  const s = R(0, 3000), n = p.length, l = [], r = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let h = w * (.52 + .4 * wave(s + i * .13) + .14 * wave(s + i * .9)); h = Math.max(.12 * w, h);
    if (taper) h *= Math.min(1, .3 + i / 5, .3 + (n - 1 - i) / 5);
    const nx = -(b[1] - a[1]) / d * h, ny = (b[0] - a[0]) / d * h;
    l.push([p[i][0] + nx, p[i][1] + ny]); r.push([p[i][0] - nx, p[i][1] - ny]);
  }
  c.save(); c.globalAlpha *= alpha; c.fillStyle = color; trace(l.concat(r.reverse())); c.fill(); c.restore();
}
const box = p => { let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y); } return [a, b, d, e]; };
function blot(x, y, r, color, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(.6, color); g.addColorStop(1, 'transparent'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

// Watery paint: pools, dark drying edge, never quite inside the lines.
function wash(p, color, { alpha = 1, pool = 1, off = 1.6 } = {}) {
  const [x0, y0, x1, y1] = box(p), sz = Math.max(18, Math.min(x1 - x0, y1 - y0));
  c.save(); c.globalAlpha *= alpha; trace(p, R(-off, off), R(-off, off)); c.closePath(); c.fillStyle = color; c.fill(); c.clip();
  const n = Math.min(46, 5 + (x1 - x0) * (y1 - y0) / (sz * sz) * 6);
  for (let i = 0; i < n; i++) blot(R(x0, x1), R(y0, y1), sz * R(.15, .6), rnd() < .55 ? '#0c1c1a' : '#f3dfae', R(.05, .17) * pool);
  c.lineJoin = 'round'; c.strokeStyle = '#0d1c18'; c.globalAlpha *= .2 * pool; c.lineWidth = Math.min(9, sz * .16); trace(p); c.closePath(); c.stroke();
  c.lineWidth = Math.min(3.5, sz * .07); c.stroke(); c.restore();
}
function hatch(p, { ang = -1, gap = 7, w = .9, color = INK, alpha = .45, from = 0, to = 1 } = {}) {
  const [x0, y0, x1, y1] = box(p), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2, u = [Math.cos(ang), Math.sin(ang)];
  c.save(); trace(p); c.closePath(); c.clip();
  for (let d = -r + 2 * r * from; d < -r + 2 * r * to; d += gap * R(.6, 1.45)) {
    const a = -r * R(.55, 1.05), b = r * R(.35, 1.05), mx = cx - u[1] * d, my = cy + u[0] * d;
    pen(hand([[mx + u[0] * a, my + u[1] * a], [mx + u[0] * b, my + u[1] * b]], { shake: 1 }), w, color, alpha * R(.5, 1.1));
  }
  c.restore();
}
// paint + outline (+ hatching) in one go
function form(pts, color, o = {}) {
  const p = hand(pts, { closed: true, smooth: o.s, shake: o.shake });
  if (color) wash(p, color, o);
  if (o.h) hatch(p, o.h);
  if (o.w !== 0) { pen(p.concat([p[0], p[1]]), o.w || 1.9, o.ink || INK, o.ia || .9); if (!o.once) pen(hand(pts, { closed: true, smooth: o.s, shake: 2 }), .6, o.ink || INK, .4); }
  return p;
}
const line = (pts, w = 1.6, color = INK, a = .85, smooth = true, shake = 1) => pen(hand(pts, { smooth, shake }), w, color, a);
const oval = (x, y, rx, ry, n = 10, j = .05) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + R(-j, j); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
const quad = (x, y, w, h, j = 2) => [[x + R(-j, j), y + R(-j, j)], [x + w + R(-j, j), y + R(-j, j)], [x + w + R(-j, j), y + h + R(-j, j)], [x + R(-j, j), y + h + R(-j, j)]];
const at = (x, y, s, fn, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); fn(); c.restore(); };
const spatter = (x, y, rx, ry, n, color, a = .5, big = 2.4) => { c.save(); c.fillStyle = color; for (let i = 0; i < n; i++) { c.globalAlpha = a * R(.3, 1); const r = big * rnd() ** 2.4 + .4; c.beginPath(); c.ellipse(x + R(-1, 1) * rx, y + R(-1, 1) * ry, r * R(.7, 1.5), r, R(0, 3), 0, TAU); c.fill(); } c.restore(); };

/* one-stroke alphabet on a 4 x 6 grid, two digits per point */
const ABC = { ':': '22 23|25 26', A: '06 20 46|14 34', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '41 30 10 01 05 16 36 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46|03 33', F: '40 00 06|03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06|40 46|03 43', I: '20 26', J: '40 45 36 16 05', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '20 11 01 05 16 36 45 41 30 10', P: '06 00 30 41 42 33 03', Q: '10 01 05 16 36 45 41 30 10|24 46', R: '06 00 30 41 42 33 03|23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40|20 26', U: '00 05 16 36 45 40', V: '00 26 40', W: '00 16 23 36 40', X: '00 46|40 06', Y: '00 23 40|23 26', Z: '00 40 06 46', 1: '11 20 26', 2: '01 10 30 41 42 06 46', 3: '00 40 23 33 44 45 36 16 05', 4: '36 30 04 44', 5: '40 00 02 32 43 45 36 06', 6: '30 10 02 05 16 36 45 44 33 03', 7: '00 40 16', 8: '10 01 02 13 33 44 45 36 16 05 04 13|33 42 41 30 10', 9: '43 13 02 01 10 30 41 44 36 16', '.': '25 26', ',': '25 17', '-': '13 33', "'": '20 22', '"': '10 12|30 32', '?': '01 10 30 41 42 23 24|25 26', '!': '20 24|25 26' };
ABC.O = '10 01 05 16 36 45 41 30 10'; ABC[0] = ABC.O;
const textWidth = (t, h, track = .3) => [...t].reduce((a, q) => a + (q === ' ' ? .5 : 'I1.,:\'!'.includes(q) ? .34 : .667) * h + track * h * .667, 0) - track * h * .667;
function letters(t, x, y, h, { w = 2, color = INK, alpha = 1, slant = 0, jit = 0, smooth = false, track = .3, align = 0, shake = .3 } = {}) {
  x -= textWidth(t, h, track) * align;
  for (const q of t) {
    const thin = 'I1.,:\'!'.includes(q), jy = R(-jit, jit), js = 1 + R(-jit, jit) / h;
    for (const st of (ABC[q] || '').split('|')) { if (!st) continue; const p = st.split(' ').map(d => { const gx = +d[0] - (thin ? 1.2 : 0), gy = +d[1]; return [x + gx / 6 * h * js + (6 - gy) / 6 * h * slant, y + jy + gy / 6 * h * js]; }); pen(hand(p, { smooth, shake }), w, color, alpha, smooth); }
    x += (q === ' ' ? .5 : thin ? .34 : .667) * h + track * h * .667;
  }
}
const layer = (w, h, k) => { const e = document.createElement('canvas'); e.width = Math.ceil(w * k); e.height = Math.ceil(h * k); const x = e.getContext('2d'); x.scale(k, k); return x; };
const glow = (x, y, r, col, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(.35, col.replace(/,1\)/, ',.5)')); g.addColorStop(.7, col.replace(/,1\)/, ',.13)')); g.addColorStop(1, col.replace(/,1\)/, ',0)')); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };

/* ---------- background ---------- */
function sky(W, hy) {
  const g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, '#47645f'); g.addColorStop(.6, '#7c9384'); g.addColorStop(1, '#b7b38c');
  c.fillStyle = g; c.fillRect(0, 0, W, hy + 10);
  for (let i = 0; i < 26; i++) { // heavy cloud
    const x = R(-60, W + 60), y = R(-30, hy * .62), w = R(110, 300), p = hand(oval(x, y, w, w * R(.16, .34), 13, .22), { closed: true, smooth: true, shake: 6 });
    wash(p, pick(['#2f4a47', '#3b5852', '#5c7a6d', '#87997f']), { alpha: R(.14, .34), pool: 1.6 });
  }
}
function building(x, w, top, base, color, i) {
  const wall = form([[x, top], [x + w * .5, top + R(-4, 4)], [x + w, top + R(-5, 5)], [x + w + R(-2, 2), base], [x, base]], color, { w: 1.7, pool: 1.6 });
  c.save(); trace(wall); c.clip();
  for (let k = 0; k < w / 9; k++) { const sx = R(x, x + w), l = R(20, 130); const g = c.createLinearGradient(0, top, 0, top + l); g.addColorStop(0, 'rgba(12,28,24,.45)'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(sx, top, R(2, 9), l); }
  for (let k = 0; k < 5; k++) { const bx = R(x, x + w), by = R(top + 30, base - 90); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) if (rnd() < .75) line([[bx + q * 15 + r % 2 * 6, by + r * 7], [bx + q * 15 + 12 + r % 2 * 6, by + r * 7]], .9, '#5b3423', .6); }
  c.restore();
  form(quad(x - 5, top - 9, w + 10, 11), color, { w: 1.4 }); hatch(wall, { gap: 10, alpha: .22, from: .55 });
  const shop = base - 96, floors = Math.max(1, Math.floor((shop - top - 14) / 88)), cols = w > 185 ? 3 : 2;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const ww = 27, wh = 47, wx = x + w * (k + .5) / cols - ww / 2 + R(-3, 3), wy = top + 24 + f * ((shop - top - 10) / floors), lit = (i * 7 + f * 5 + k * 3) % 11 === 2;
    form(quad(wx, wy, ww, wh), lit ? '#ffcf63' : '#22332f', { w: 1.5 });
    (lit ? glows : darkWindows).push([wx + ww / 2, wy + wh / 2, 85, .5]);
    line([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 1.3, INK, .8, false); line([[wx, wy + wh * .4], [wx + ww, wy + wh * .4]], 1.1, INK, .8, false);
    const sh = pick(['#4d6b56', '#6d5438', '#50605c']), open = R(9, 15);
    for (const sd of [-1, 1]) { const ex = sd < 0 ? wx : wx + ww; const s = form([[ex, wy], [ex + sd * open, wy - 3 + R(-2, 2)], [ex + sd * open, wy + wh + R(-2, 3)], [ex, wy + wh]], sh, { w: 1.2, once: 1 }); hatch(s, { ang: 0, gap: 5, w: .7, alpha: .6 }); }
    form(quad(wx - 5, wy + wh, ww + 10, 5, 1), color, { w: 1.1, once: 1 });
  }
  // shop front: rolled shutter and awning
  const p = form(quad(x + 12, base - 72, w - 24, 72), pick(['#5b6a62', '#6b6453', '#4a5b58']), { w: 1.6 }); hatch(p, { ang: 0, gap: 6, w: .9, alpha: .6 });
  const aw = pick(['#7a4636', '#54705a', '#8a7440']), n = Math.round(w / 24), a = [[x + 6, base - 96], [x + w - 6, base - 97], [x + w + 5, base - 70]]; for (let k = n; k >= 0; k--) { a.push([x - 5 + (w + 10) * k / n, base - 70 + (k % 2 ? 7 : 0) + R(-1, 2)]); }
  const cl = form(a, aw, { w: 1.6 }); hatch(cl, { ang: 1.5, gap: 12, w: 1.6, color: '#e6d3a0', alpha: .4 });
}
function town(W, base, hmin, hmax) {
  let x = -30, i = 0; const cols = ['#a2905f', '#718567', '#9c6b4c', '#7f9189', '#b19a72', '#6b7a5e'];
  while (x < W) { const w = R(150, 225); const t = base - R(hmin, hmax); if (i % 3 === 0) tank(x + w * .65, Math.max(t - 6, 92)); building(x, w, t, base, cols[i % 6], ++i); if (i % 3 === 2) roof(x, w, t); x += w + R(-2, 9); }
  for (let k = 0; k < 5; k++) { // sagging wires and unlit bulbs
    const x0 = R(-50, W * .4), x1 = x0 + R(420, 800), y0 = base - R(150, hmax), y1 = base - R(150, hmax), sag = R(30, 75), p = Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; });
    line(p, 1.1, INK, .75); if (k < 2) for (const q of p.slice(1, 8)) { bulbs.push([q[0], q[1] + 12]); line([q, [q[0], q[1] + 7]], 1); form(oval(q[0], q[1] + 12, 4, 5.5, 7), '#8b9484', { s: 1, w: 1, once: 1 }); }
  }
}
function tank(x, y) { for (const k of [-16, 0, 16]) line([[x + k, y], [x + k * .9, y - 22]], 2.2); form([[x - 21, y - 58], [x + 20, y - 59], [x + 22, y - 21], [x - 22, y - 20]], '#4d5a4d', { w: 1.8, h: { ang: 1.5, gap: 6, from: .5 } }); form([[x - 23, y - 58], [x, y - 68], [x + 22, y - 58]], '#5d6a58', { w: 1.6 }); }
function roof(x, w, top) { const p = form([[x - 13, top + 3], [x + w * .16, top - 44], [x + w * .84, top - 47], [x + w + 13, top + 2]], '#8a4d35', { w: 2, pool: 1.7 }); hatch(p, { ang: 1.45, gap: 8, w: 1.3, alpha: .6 }); for (const t of [12, 26]) line([[x + w * .1 - t * .2, top - t], [x + w * .5, top - t - 2], [x + w * .92, top - t]], 1.2, INK, .6); }

/* ---------- street ---------- */
function street(W, hy, ey) {
  const g = c.createLinearGradient(0, hy, 0, ey); g.addColorStop(0, '#66776a'); g.addColorStop(1, '#8b917b'); c.fillStyle = g; c.fillRect(0, hy, W, ey - hy);
  form([[-10, hy - 3], [W * .3, hy], [W * .7, hy - 2], [W + 10, hy], [W + 10, hy + 13], [W * .5, hy + 15], [-10, hy + 12]], '#87866c', { w: 1.8 });
  for (let i = 0; i < W * (ey - hy) / 3600; i++) { // brushed wet bands
    const t = rnd() ** .8, y = hy + 16 + t * (ey - hy - 16), w = R(40, 210) * (.5 + t), x = R(-50, W + 50);
    wash(hand(oval(x, y, w, 2 + 7 * t * rnd(), 10, .2), { closed: true, smooth: true, shake: 2 }), pick(['#22332f', '#3c524a', '#a9b49a', '#cdd0b0', '#54503c']), { alpha: R(.12, .36), pool: .6 });
  }
  for (let i = 0; i < W / 70; i++) { const x = R(0, W), y = R(hy + 25, ey - 8), l = R(20, 90); line([[x, y], [x + l * .4, y + R(-5, 5)], [x + l, y + R(-6, 8)]], 1, INK, .45); }
  spatter(W / 2, (hy + ey) / 2 + 8, W / 2, (ey - hy) / 2 - 10, W * .7, '#1b2925', .5, 2);
}
function puddle(x, y, rx, ry) {
  const p = hand(oval(x, y, rx, ry, 14, .16), { closed: true, smooth: true, shake: 3 });
  wash(p, '#9fb3a0', { alpha: .6, pool: 1.4 }); pen(p, 1.4, INK, .55);
  c.save(); trace(p); c.clip(); for (let i = 0; i < 7; i++) line([[x + R(-rx, rx * .6), y + R(-ry, ry)], [x + R(-rx * .2, rx), y + R(-ry, ry)]], 1.3, '#e9e6c4', .5); c.restore();
  for (let i = 0; i < 3; i++) { const a = R(-.6, .6) * rx, b = R(-.5, .5) * ry, r = R(5, 14); pen(hand(oval(x + a, y + b, r, r * .3, 9), { closed: true, smooth: true, shake: .5 }), .9, '#eee9c8', .7); }
}

/* ---------- ground ---------- */
function ground(W, ey, H) {
  const D = H - ey, wavy = (y, a, st = 90) => { const p = []; for (let x = -20; x <= W + 20 + st; x += st) p.push([x, y + R(-a, a)]); return p; };
  const L = [[ey, 3, '#4b4f46'], [ey + 26, 5, '#8d8062'], [ey + 26 + D * .13, 11, '#8a5c37'], [ey + D * .44, 17, '#65422a'], [ey + D * .74, 20, '#443024']];
  L.forEach(([y, a, col], i) => {
    const top = hand(wavy(y, a, i ? 90 : 60), { smooth: true, shake: i ? 3 : 2 }), p = top.concat([[W + 30, H + 20], [-30, H + 20]]);
    wash(p, col, { pool: 1.5, off: 0 });
    pen(top, i ? 1.8 : 4, INK, i ? .7 : .95, false);
    if (i === 0) spatter(W / 2, ey + 13, W / 2, 11, W * .9, '#a9a78f', .7, 3);
    if (i === 1) for (let k = 0; k < W / 9; k++) { const s = R(4, 11); form(oval(R(0, W), R(y + 8, L[2][0] - 9), s, s * R(.55, .85), 6, .2), pick(['#a79c7c', '#77786a', '#b9a57a', '#5d6158']), { w: 1.2, once: 1, s: 1 }); }
    if (i >= 2) {
      const y2 = L[i + 1] ? L[i + 1][0] : H;
      for (let k = 0; k < W * (y2 - y) / 9500; k++) { // clods of clay with short pen strokes
        const x = R(0, W), yy = R(y + 12, y2 - 8), w = R(22, 75), q = hand(oval(x, yy, w, w * R(.25, .5), 9, .25), { closed: true, smooth: true, shake: 3 });
        wash(q, pick(['#2c1c13', '#a06d41', '#3c2a1c', '#7b4f2f']), { alpha: R(.15, .38) }); if (rnd() < .7) hatch(q, { ang: R(-.35, .1), gap: 6, alpha: .5, w: 1 });
      }
      for (let k = 0; k < W / 95; k++) { const x = R(0, W), yy = R(y + 10, y2 - 5); line([[x, yy], [x + R(-14, 14), yy + 16], [x + R(-22, 22), yy + 34]], 1.4, '#170e09', .75, false, 2.5); }
      for (let k = 0; k < W / 130; k++) { const s = R(7, 19); form(oval(R(0, W), R(y + 18, y2), s, s * .7, 7, .2), pick(['#7f7660', '#5f5d4f', '#8c6d4a']), { s: 1, w: 1.6, h: { gap: 4, from: .5, alpha: .6 } }); }
    }
  });
  for (let k = 0; k < W / 85; k++) { // rain soaking in
    const x = R(0, W), l = R(40, D * .42); line([[x, ey + 24], [x + R(-5, 5), ey + 24 + l * .5], [x + R(-9, 9), ey + 24 + l]], R(1.5, 4), '#0f1a18', .32, true, 2);
  }
  for (let k = 0; k < 4; k++) { const x = W * (k + .35) / 4 + R(-30, 30); for (let r = 0; r < 4; r++) line([[x, ey + 28], [x + R(-16, 16), ey + 66], [x + R(-45, 45), ey + R(90, 150)]], 1.7, '#2a1a10', .85, true, 3); }
}
function lostThings(x, y) { // a chipped cup and half bricks somebody dropped long ago
  at(x, y, 1, () => { c.rotate(.5); form([[-13, -10], [13, -10], [9, 13], [-8, 13]], '#c9b78e', { w: 1.6, h: { gap: 4, from: .55 } }); line([[13, -6], [22, -2], [11, 6]], 2); line([[-4, -10], [-1, -3], [-5, 3]], 1.2); });
  at(x + 250, y - 40, 1, () => { c.rotate(-.25); form([[-19, -9], [16, -10], [21, 1], [15, 10], [-19, 9]], '#9a4f33', { w: 1.6, h: { gap: 5, from: .5 } }); });
}
function pit(x, ey, d) {
  const L = [[x - 150, ey - 2], [x - 133, ey + d * .2], [x - 139, ey + d * .36], [x - 112, ey + d * .5], [x - 117, ey + d * .72], [x - 96, ey + d * .98]], B = [[x - 60, ey + d * 1.09], [x - 8, ey + d * 1.05], [x + 46, ey + d * 1.13], [x + 84, ey + d * 1.02]], Q = [[x + 101, ey + d * .8], [x + 98, ey + d * .55], [x + 124, ey + d * .38], [x + 119, ey + d * .18], [x + 146, ey - 2]];
  const rim = [[x + 128, ey - 24], [x + 88, ey - 42], [x + 30, ey - 37], [x - 28, ey - 46], [x - 84, ey - 38], [x - 131, ey - 22]];
  const hole = form([...L, ...B, ...Q, ...rim], '#50351f', { w: 3, pool: 1.9, shake: 4 });
  c.save(); trace(hole); c.closePath(); c.clip();
  wash(hand([[x - 160, ey - 60], [x - 100, ey - 40], [x - 78, ey + d * .4], [x - 86, ey + d * 1.2], [x - 170, ey + d * 1.2]], { closed: true, smooth: true, shake: 4 }), '#8a5a34', { alpha: .6 }); // near wall catching light
  hatch(hole, { ang: 1.4, gap: 8, alpha: .55, w: 1.4, to: .8 }); hatch(hole, { ang: .9, gap: 15, alpha: .4 });
  for (let i = 0; i < 9; i++) { const a = x + R(-105, 95), b = ey + R(-22, d * .3); line([[a, b], [a + R(5, 16), b + 12], [a + R(-6, 12), b + R(22, 42)]], 1.5, '#b08352', .45, true, 3); }
  for (let i = 0; i < 12; i++) form(oval(x + R(-110, 100), ey + R(-10, d * .5), R(3, 9), R(3, 7), 7, .2), pick(['#7b5838', '#8c8468', '#5d412a']), { s: 1, w: 1.2, once: 1 });
  // the pipe crosses the hole; its middle is gone
  const py = ey + d * .6, tube = (pts, e) => { form(pts, '#6aa3b4', { w: 2.6, pool: .7, h: { ang: .02, gap: 4.5, from: .52, alpha: .65 } }); form(e, '#16282b', { w: 2, s: 1 }); };
  tube([[x + 160, py - 17], [x + 66, py - 16], [x + 55, py - 8], [x + 63, py - 1], [x + 51, py + 8], [x + 61, py + 18], [x + 160, py + 17]], [[x + 64, py - 13], [x + 57, py - 7], [x + 65, py], [x + 54, py + 8], [x + 63, py + 14], [x + 70, py + 1]]);
  tube([[x - 170, py - 18], [x - 46, py - 17], [x - 37, py - 23], [x - 40, py - 8], [x - 25, py - 3], [x - 38, py + 5], [x - 29, py + 14], [x - 44, py + 18], [x - 170, py + 18]], [[x - 45, py - 13], [x - 39, py - 14], [x - 42, py - 6], [x - 30, py - 2], [x - 41, py + 5], [x - 35, py + 12], [x - 45, py + 13], [x - 50, py]]);
  line([[x - 160, py - 10], [x - 58, py - 10]], 3, '#e3f1e4', .8); line([[x + 74, py - 9], [x + 150, py - 9]], 2.6, '#e3f1e4', .6);
  line([[x - 62, py - 16], [x - 70, py - 4], [x - 61, py + 4], [x - 72, py + 13]], 1.8); // crack running back
  for (const [a, b, q] of [[8, .4, .6], [34, .74, -.5]]) at(x + a, ey + d * b + 22, 1, () => { c.rotate(q); form([[-11, -5], [5, -7], [13, 0], [2, 6], [-9, 4]], '#6aa3b4', { w: 1.7 }); });
  // muddy water in the bottom, lapping the walls
  const wl = ey + d * .8, w = hand([[x - 180, wl], [x - 90, wl + 3], [x - 30, wl - 4], [x + 40, wl + 3], [x + 180, wl - 1], [x + 180, ey + d * 1.3], [x - 180, ey + d * 1.3]], { closed: true, shake: 2.5 });
  wash(w, '#a08c5f', { alpha: .82, pool: 1.5 }); line([[x - 120, wl + 1], [x - 30, wl - 4], [x + 40, wl + 3], [x + 110, wl]], 2.4, '#efe6c0', .8);
  for (let i = 0; i < 15; i++) { const a = x + R(-105, 70), y = R(wl + 5, ey + d * 1.05); line([[a, y], [a + 18, y - 2], [a + R(28, 60), y + 1]], 1.4, pick(['#f0e6bf', '#4a3420']), .55); }
  c.restore(); pen(hole.slice(2), 2.8);
}
/* ---------- things ---------- */
const glows = [], bulbs = [], darkWindows = [];
function lid() { // iron cover set in the road
  form([[-52, -13], [48, -15], [58, 14], [-60, 15]], '#77745f', { w: 1.8 });
  const o = form(oval(0, 0, 43, 11.5, 14, .02), '#7a5236', { s: 1, w: 2.4 }); pen(hand(oval(0, .5, 34, 8.6, 12, .02), { closed: true, smooth: true, shake: .6 }), 1.4);
  c.save(); trace(o); c.clip(); for (let i = -3; i < 4; i++) { line([[i * 13 - 9, -9], [i * 13 + 9, 9]], 1.4); line([[i * 13 + 9, -9], [i * 13 - 9, 9]], 1.4); } spatter(0, 0, 42, 11, 40, '#c77b3f', .8, 3); c.restore();
}
function stall() {
  blotShadow(0, 4, 175, 17);
  for (const x of [-128, 122]) form(quad(x, -238, 9, 238), '#6d4c2f', { w: 1.8, h: { ang: 1.5, gap: 4, alpha: .5 } });
  form(quad(-118, -222, 240, 132), '#574a34', { w: 1.2, h: { ang: 1.5, gap: 13, alpha: .55, w: 1.1 } }); // back cloth
  form(quad(-108, -186, 118, 7), '#7d5836', { w: 1.5 });
  [[-100, 15, 24, '#a7573a'], [-80, 13, 19, '#c9a24c'], [-62, 16, 26, '#7d9270'], [-41, 12, 18, '#d0bc8c'], [-23, 15, 22, '#94603a']].forEach(([x, w, h, k]) => { form(quad(x, -187 - h, w, h, 1), k, { w: 1.4, once: 1 }); form(quad(x - 1, -190 - h, w + 2, 5, 1), '#584433', { w: 1, once: 1 }); });
  seller();
  const f = form(quad(-140, -88, 278, 82, 3), '#8f653c', { w: 2.3 }); // counter
  for (let i = 1; i < 7; i++) line([[-140 + i * 40, -86], [-140 + i * 40 + R(-3, 3), -8]], 1.6); hatch(f, { ang: 1.52, gap: 9, alpha: .35 }); hatch(f, { ang: -.9, gap: 8, alpha: .4, from: .6 });
  form([[-151, -99], [149, -101], [152, -86], [-153, -84]], '#b1834e', { w: 2.2 });
  // sign, lettered by brush
  form([[-68, -76], [42, -73], [40, -27], [-66, -30]], '#e2cb93', { w: 2 }); const red = '#8f3425';
  line([[-55, -64], [-27, -63]], 4, red, 1, false); line([[-41, -63], [-42, -39]], 4.6, red, 1, false);
  line([[-16, -63], [-17, -40]], 4.6, red, 1, false); line([[-17, -63], [1, -62]], 3.6, red, 1, false); line([[-17, -52], [-3, -51]], 3.2, red, 1, false); line([[-18, -40], [2, -39]], 3.8, red, 1, false);
  line([[20, -64], [9, -38]], 4, red, 1, false); line([[20, -64], [32, -37]], 4.8, red, 1, false); line([[13, -48], [27, -48]], 3, red, 1, false);
  // stove, pot, glasses
  form(quad(66, -121, 54, 21), '#4c4a41', { w: 1.8 }); form([[62, -150], [122, -150], [116, -121], [69, -121]], '#8f9688', { w: 2, h: { gap: 5, from: .55 } }); form(oval(92, -150, 31, 5), '#5a3c22', { s: 1, w: 1.6 });
  for (let i = 0; i < 6; i++) { form([[-134 + i * 15, -117], [-123 + i * 15, -117], [-125 + i * 15, -100], [-132 + i * 15, -100]], i % 3 ? '#b9ccba' : '#b3743a', { w: 1.2, once: 1 }); }
  for (let i = 0; i < 5; i++) line([[82 + i * 6, -156], [74 + i * 8 + R(-8, 8), -180], [92 + i * 5 + R(-10, 10), -202], [82 + i * 9, -226]], R(3, 7), '#f1e8c6', .2, true, 3);
  // stools
  for (const x of [-172, 170]) { form(oval(x, -45, 22, 6), '#99683b', { s: 1, w: 1.8 }); for (const k of [-14, 0, 14]) line([[x + k, -41], [x + k * 1.35, 1]], 3, '#3a2818', 1, false); }
  // tarpaulin heavy with rain
  const n = 12, roof = [[-166, -236], [-120, -282], [-40, -271], [40, -274], [116, -286], [170, -240]]; for (let i = n; i >= 0; i--) { const t = i / n; roof.push([-172 + 346 * t, -222 + 11 * Math.sin(t * Math.PI) + (i % 2 ? 8 : 0)]); }
  const r = form(roof, '#c9b57f', { w: 2.4, pool: 1.5 }); c.save(); trace(r); c.clip();
  for (let i = 0; i < 6; i++) { const a = -166 + i * 60, b = -118 + i * 45; wash(hand([[b, -292], [b + 22, -292], [a + 30, -200], [a, -200]], { closed: true, shake: 2 }), '#456c55', { alpha: .92 }); } c.restore();
  hatch(r, { ang: .25, gap: 8, alpha: .4, from: .5 }); pen(r, 2.3); line([[-40, -271], [-26, -254], [18, -253], [40, -274]], 1.5); line([[-22, -246], [16, -245]], 1.1);
  for (let i = 0; i < 13; i++) { const x = -168 + i * 28; line([[x, -211], [x + R(-1, 1), -211 + R(8, 30)]], 1.4, '#eef0d4', .75); }
  // the lamp
  line([[-61, -214], [-60, -160]], 1.6); form([[-69, -162], [-51, -162], [-40, -149], [-80, -149]], '#3c4a3e', { w: 1.7 }); form(oval(-60, -143, 9, 10), '#fff0b0', { s: 1, w: 1.3, pool: 0 });
}
function seller() { // woman with a scarf over her hair, pouring from a height
  form([[-34, -92], [-39, -130], [-26, -146], [4, -147], [21, -134], [23, -92]], '#a34d35', { s: 1, w: 2, h: { gap: 6, from: .55 } });
  form([[-30, -146], [-33, -172], [-19, -192], [4, -191], [16, -172], [12, -146], [18, -120], [-8, -133], [-32, -118]], '#d79f42', { s: 1, w: 2, h: { gap: 6, from: .65 } }); // scarf
  form([[-18, -174], [-7, -182], [6, -177], [10, -163], [5, -150], [-5, -146], [-15, -153]], '#9c6540', { s: 1, w: 1.5 }); // face
  line([[-16, -172], [-6, -181], [7, -174]], 3, '#2a1d18', .9); line([[-12, -169], [-8, -171], [-4, -169]], 1.5); line([[2, -169], [5, -171], [8, -168]], 1.5);
  line([[-10, -165], [-7, -166], [-5, -164]], 1.7); line([[3, -165], [5, -166], [8, -164]], 1.7); line([[0, -166], [3, -159], [-1, -158]], 1.2); line([[-8, -154], [-2, -151], [5, -155]], 1.6); form(oval(-1, -176, 1.6, 1.6, 6), '#8c2a20', { w: 0 });
  form([[14, -140], [34, -150], [44, -168], [52, -163], [42, -138], [22, -124]], '#a34d35', { s: 1, w: 1.8 }); form(oval(49, -168, 6, 5), '#9c6540', { s: 1, w: 1.4 });
  form([[45, -181], [63, -180], [61, -165], [48, -165]], '#a9ad9b', { w: 1.6 }); line([[62, -176], [69, -181]], 2);
  line([[67, -178], [70, -160], [69, -128]], 2.6, '#b9793d', 1); // tea
  form([[-31, -132], [-41, -114], [-18, -106], [18, -108], [18, -116], [-14, -118]], '#a34d35', { s: 1, w: 1.8 });
}
function blotShadow(x, y, rx, ry) { wash(hand(oval(x, y, rx, ry, 12, .1), { closed: true, smooth: true, shake: 4 }), '#0b1815', { alpha: .55, pool: 0 }); }
function cart() {
  blotShadow(0, 2, 135, 11);
  const wheel = (x, r) => { pen(loop(hand(oval(x, -r, r, r, 16, .015), { closed: true, smooth: true, shake: 1 })), 6.5, '#3b281a', 1, false); pen(hand(oval(x, -r, r - 5, r - 5, 14, .015), { closed: true, smooth: true, shake: .8 }), 1.5, '#a87a48', .9, false); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; line([[x, -r], [x + Math.cos(a) * (r - 4), -r + Math.sin(a) * (r - 4)]], 2.4, '#5b3d25', 1, false); } form(oval(x, -r, 6, 6), '#33261b', { s: 1, w: 1.5 }); };
  line([[-118, -62], [-114, 0]], 5, '#4d3421', 1, false); 
  for (const [n, y] of [[11, -86], [9, -101], [6, -115]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 17 - 18 + R(-3, 3); form(oval(x, y + R(-2, 2), 10.5, 9.5, 8), pick(['#d58a35', '#dba044', '#b8652f', '#93963f']), { s: 1, w: 1.5, once: 1 }); line([[x - 4, y - 4], [x, y - 6]], 1.6, '#f6e3a8', .8); }
  form([[4, -126], [44, -128], [88, -104], [126, -84], [133, -50], [118, -56], [98, -44], [78, -57], [54, -47], [36, -62], [20, -82]], '#54776a', { s: 1, w: 2.2, h: { ang: 1, gap: 7, from: .3, alpha: .5 } }); // cloth pulled over
  line([[42, -124], [62, -90], [56, -54]], 1.6); line([[80, -106], [100, -78], [98, -48]], 1.5);
  const p = form([[-142, -80], [40, -79], [38, -60], [-138, -61]], '#93683d', { w: 2.2 }); hatch(p, { ang: 0, gap: 6, alpha: .5 }); line([[-140, -76], [-176, -92]], 5, '#6e4a2b', 1, false);
  wheel(-62, 37); wheel(72, 37);
  // a crate of fruit set down in the road
  for (let i = 0; i < 4; i++) form(oval(98 + i * 13, -20 + R(-2, 2), 8.5, 8, 8), pick(['#d58a35', '#dba044', '#93963f']), { s: 1, w: 1.4, once: 1 });
  const q = form([[86, -18], [149, -19], [145, 24], [90, 25]], '#8a6239', { w: 2.2, h: { ang: 0, gap: 5, from: .4, alpha: .5 } }); line([[88, -4], [147, -5]], 2.2); line([[89, 10], [146, 9]], 2.2); line([[104, -18], [106, 24]], 1.3); line([[131, -18], [129, 24]], 1.3);
}
function digger() {
  blotShadow(5, 4, 145, 15); const Y = '#cf9a35';
  form([[-112, -40], [-96, -50], [98, -50], [116, -36], [112, -8], [94, 2], [-92, 2], [-114, -12]], '#363c35', { s: 1, w: 2.8, h: { ang: 1.5, gap: 11, w: 2.2, alpha: .8 } });
  form([[-52, -68], [70, -68], [80, -46], [-60, -46]], '#4a4638', { w: 2.2, h: { ang: 1.5, gap: 6, alpha: .7 } });
  for (let i = 0; i < 6; i++) form(oval(-78 + i * 32, -22, 12, 12), '#636453', { s: 1, w: 1.8, once: 1 }); spatter(0, -14, 112, 18, 90, '#8c5e38', .9, 6);
  form([[-68, -62], [98, -62], [104, -116], [66, -124], [16, -121], [14, -70], [-70, -70]], Y, { w: 2.5, h: { gap: 7, from: .6 } }); for (let i = 0; i < 5; i++) line([[52 + i * 9, -108], [52 + i * 9, -82]], 2.4, INK, .8, false);
  form([[-66, -66], [-62, -150], [-48, -170], [12, -170], [18, -66]], Y, { w: 2.5 }); form([[-55, -106], [-52, -148], [-42, -161], [4, -161], [6, -106]], '#48605a', { w: 2 }); line([[-22, -161], [-21, -106]], 2.6, INK, 1, false); line([[-46, -116], [-30, -152]], 2, '#dfe5c8', .5); line([[-12, -116], [0, -148]], 2, '#dfe5c8', .4);
  form(quad(76, -146, 9, 26, 1), '#4a3f33', { w: 1.6 });
  form([[-52, -74], [-116, -186], [-152, -244], [-172, -238], [-168, -216], [-128, -160], [-82, -66]], Y, { w: 2.6, h: { ang: 1, gap: 7, from: .55 } }); // boom
  line([[-72, -92], [-128, -196]], 5, '#8c9384', 1, false); line([[-72, -92], [-128, -196]], 1.4);
  form([[-148, -250], [-172, -252], [-186, -196], [-218, -108], [-200, -102], [-166, -176]], '#c08c2e', { w: 2.5, h: { ang: 1.2, gap: 6, from: .5 } }); // arm
  form([[-222, -112], [-190, -108], [-176, -78], [-192, -50], [-230, -46], [-244, -52], [-222, -76]], '#6d6552', { s: 1, w: 2.6, h: { gap: 5, from: .35, alpha: .7 } }); for (let i = 0; i < 4; i++) form([[-246 + i * 13, -52], [-236 + i * 13, -51], [-244 + i * 13, -36]], '#a09a80', { w: 1.6, once: 1 });
  spatter(-214, -62, 25, 20, 30, '#8c5e38', .95, 6); spatter(20, -78, 90, 20, 60, '#7b5030', .8, 5);
}
function barrier() {
  for (const x of [-62, 56]) { line([[x - 10, 2], [x, -58]], 4.6, '#5d432b', 1, false); line([[x + 12, 1], [x, -58]], 4.6, '#6e5034', 1, false); }
  const p = form(quad(-84, -56, 162, 18), '#e2d3a8', { w: 2 }); c.save(); trace(p); c.clip(); for (let i = -1; i < 6; i++) wash(hand([[-80 + i * 32, -34], [-64 + i * 32, -34], [-50 + i * 32, -60], [-66 + i * 32, -60]], { closed: true }), '#a63f2a', { alpha: .9 }); c.restore(); pen(p, 1.8); spatter(0, -46, 80, 9, 40, '#5b3d25', .7, 3);
  line([[-62, -58], [-60, -74], [-52, -74], [-50, -58]], 1.8); form(quad(-63, -71, 14, 19, 1), '#ffd979', { w: 1.8, pool: .2 }); form(quad(-66, -53, 20, 5, 1), '#3b382d', { w: 1.4 });
}
function heap(w, h) { form([[-w, 4], [-w * .6, -h * .55], [-w * .15, -h], [w * .3, -h * .8], [w * .7, -h * .35], [w, 4]], '#805535', { s: 1, w: 2.2, pool: 1.8, h: { ang: .9, gap: 7, from: .4, alpha: .5 } }); for (let i = 0; i < 11; i++) form(oval(R(-w * .75, w * .7), -R(0, h * .45), R(4, 10), R(3, 7), 6, .2), '#6b452b', { s: 1, w: 1.4, once: 1 }); }
function post(h) { // market lamp, not lit
  form([[-10, 0], [10, 0], [6, -14], [-6, -14]], '#364640', { w: 1.8 }); line([[0, -10], [1, -h * .5], [-1, -h]], 5, '#2c3c37', 1, true, 1.5); line([[-1, -h], [8, -h - 18], [30, -h - 18]], 3.4, '#2c3c37', 1);
  form([[17, -h - 14], [43, -h - 14], [50, -h - 2], [10, -h - 2]], '#42584e', { w: 1.8 }); form(oval(30, -h + 3, 8, 7), '#a3ac99', { s: 1, w: 1.5 });
}

/* ---------- the detective ---------- */
function detective() {
  const coat = '#8d7d4f', skin = '#a87148';
  blotShadow(4, 2, 58, 9);
  // boots
  form([[-29, -46], [-6, -46], [-6, -14], [4, -5], [2, 3], [-30, 3]], '#3d5146', { s: 1, w: 2.3, h: { gap: 5, from: .5 } }); form([[5, -46], [27, -46], [28, -15], [44, -6], [43, 3], [6, 3]], '#48604f', { s: 1, w: 2.3, h: { gap: 5, from: .6 } });
  line([[-29, -40], [-7, -40]], 2, '#c2b98a', .8); line([[6, -40], [27, -40]], 2, '#c2b98a', .8); line([[12, -30], [15, -16]], 2, '#dfe0bd', .7);
  // coat
  const b = form([[-27, -162], [-40, -120], [-43, -78], [-49, -38], [-20, -33], [8, -36], [42, -36], [38, -78], [34, -122], [26, -160], [4, -170]], coat, { s: 1, w: 2.6, pool: 1.5 });
  hatch(b, { ang: 1.3, gap: 6, alpha: .5, to: .5 }); hatch(b, { ang: -.7, gap: 9, alpha: .4, to: .42 });
  line([[7, -152], [9, -100], [12, -37]], 1.8); for (const y of [-134, -112, -90]) form(oval(15, y, 2.8, 2.8, 7), '#3a2a1c', { s: 1, w: 1, once: 1 });
  form([[-41, -106], [36, -106], [37, -97], [-42, -96]], '#69582f', { w: 1.7 }); form(quad(2, -109, 13, 15, 1), '#b49a55', { w: 1.5 });
  line([[-30, -82], [-12, -80]], 2); line([[20, -82], [33, -83]], 2); line([[-24, -92], [-30, -60], [-28, -40]], 1.3); line([[25, -90], [30, -60], [29, -40]], 1.3);
  line([[-24, -158], [2, -128], [25, -92]], 3.4, '#4a321f', 1); // satchel
  form([[-54, -98], [-24, -94], [-26, -62], [-55, -66]], '#7a4c2c', { w: 2.1, h: { gap: 5, from: .5 } }); form([[-55, -99], [-23, -95], [-25, -80], [-54, -84]], '#8f5c36', { w: 1.8 }); form([[-50, -108], [-30, -106], [-29, -95], [-50, -99]], '#dfcc9a', { w: 1.4, once: 1 });
  // head
  form([[-11, -160], [12, -160], [12, -180], [-10, -180]], '#8d5b38', { w: 1.6 });
  c.save(); c.translate(0, -170); c.scale(1.2, 1.16); c.translate(0, 172);
  form([[-18, -186], [-19, -204], [-9, -218], [8, -219], [18, -210], [19, -197], [20, -184], [15, -172], [6, -167], [-5, -170], [-14, -177]], skin, { s: 1, w: 1.9 });
  form([[-20, -208], [-23, -192], [-18, -180], [-12, -186], [-11, -207]], '#d5d2bd', { s: 1, w: 1.3, h: { ang: 1.4, gap: 3, alpha: .6 } }); form([[-15, -199], [-9, -201], [-7, -194], [-9, -187], [-13, -188]], skin, { s: 1, w: 1.4 }); line([[-12, -197], [-10, -194], [-11, -191]], .8); // hair, ear
  hatch(hand([[-14, -187], [-4, -185], [2, -171], [-8, -171]], { closed: true }), { gap: 3.5, alpha: .45, w: .8 }); blot(5, -188, 7, '#c0623f', .3);
  // tired, kind eyes: heavy lids, small dark pupils, pouches
  for (const [x, w] of [[4.5, 4.6], [16, 3.4]]) {
    form([[x - w, -198], [x - w * .3, -200], [x + w, -198], [x + w * .4, -195.8], [x - w * .4, -195.6]], '#efe6c6', { s: 1, w: 0, pool: 0, shake: .3 });
    form(oval(x + 1, -197.6, 1.5, 1.8, 6), INK, { s: 1, w: 0, pool: 0, shake: .1 }); line([[x - w - .6, -197.8], [x - w * .2, -200.2], [x + w + .6, -198]], 1.5, INK, 1, true, .3);
    line([[x - w * .7, -192.6], [x + .5, -191.4], [x + w * .8, -192.6]], .7, INK, .7, true, .3);
  }
  form([[11, -199], [15, -196], [23, -190], [22.5, -185.5], [16, -184.5], [11, -187]], '#b57a4e', { s: 1, w: 1.5, shake: .6 }); line([[14, -187.5], [16, -186], [18, -187]], 1.1, INK, .8, true, .3); // nose
  for (const [x, q] of [[4.8, 6.6], [16.6, 4.8]]) pen(hand(oval(x, -196.6, q, 6, 10, .03), { closed: true, smooth: true, shake: .4 }), .9, '#e8cf86', .95, false); line([[-2, -198], [-10, -199]], 1, '#e8cf86', .9, false, .3); // wire glasses
  line([[-3, -206], [3, -208.5], [9, -205]], 2.8, '#e4e0cc', 1, true, .5); line([[13, -205], [17, -207.5], [21, -204.5]], 2.4, '#e4e0cc', 1, true, .5); // brows
  form([[-4, -178], [2, -184], [11, -186], [17, -185.5], [23, -182], [26, -176], [20, -177.5], [14, -179.5], [6, -176.5], [0, -174]], '#e2dfca', { s: 1, w: 1.4, shake: .7, h: { ang: .5, gap: 3, alpha: .5, w: .7 } }); line([[8, -173], [13, -172.4], [18, -174.6]], 1.2, INK, .9, true, .3); // moustache, half a smile
  form([[-24, -207], [-24, -222], [-9, -232], [11, -230], [23, -219], [36, -209], [22, -207], [0, -211]], '#5d6a50', { s: 1, w: 2, h: { gap: 5, from: .5, alpha: .55 } }); line([[-23, -211], [0, -215], [25, -211]], 1.6); c.restore(); // cap
  form([[-22, -170], [-4, -172], [16, -170], [24, -160], [6, -152], [-16, -152], [-27, -160]], '#a34a34', { s: 1, w: 2, h: { ang: .8, gap: 5, alpha: .45 } }); // scarf
  form([[-14, -156], [-3, -154], [-6, -124], [-17, -126]], '#a34a34', { w: 1.8, h: { ang: 0, gap: 5, alpha: .5 } });
  // umbrella
  line([[-34, -120], [-29, -240], [-24, -330]], 3.8, '#3d2a1c', 1, true, .8); line([[-34, -122], [-35, -106], [-26, -101], [-20, -108]], 5, '#7d5130', 1);
  const u = [[-146, -246], [-128, -290], [-88, -322], [-24, -336], [40, -326], [82, -296], [100, -254]], hem = [[100, -254], [80, -266], [58, -249], [32, -263], [4, -247], [-24, -262], [-54, -246], [-82, -260], [-104, -244], [-126, -257]];
  form([[-146, -246], [-104, -232], [-24, -228], [58, -236], [100, -254], [-24, -285]], '#1a2826', { s: 1, w: 1.4 });
  for (const x of [-104, -54, 4, 58]) line([[-27, -286], [x, -247]], 1.2, '#93a08c', .7, false);
  const top = form(u.concat(hem.slice(1)), '#33504c', { s: 1, w: 2.8, pool: 1.6 });
  for (const [x, y, m] of [[-104, -244, -80], [-54, -246, -48], [4, -247, -2], [58, -249, 36]]) line([[-24, -336], [m, -304], [x, y]], 1.9);
  hatch(top, { ang: 1.1, gap: 7, alpha: .5, to: .45 }); line([[-108, -300], [-66, -322], [-24, -329], [30, -320]], 3, '#c8d5bd', .55); 
  form([[14, -300], [38, -302], [42, -280], [18, -277]], '#a98549', { w: 1.6, h: { ang: 0, gap: 5, alpha: .5 } }); for (const [x, y, a, d] of [[20, -301, 0, 6], [31, -302, 0, 6], [15, -291, 6, 0], [40, -291, 6, 0], [24, -278, 0, 6], [35, -279, 0, 6]]) line([[x - a / 2, y - d / 2], [x + a / 2, y + d / 2]], 1.5, '#ecdcae', 1); // patch
  line([[100, -254], [112, -243], [106, -232]], 1.8); line([[-24, -336], [-23, -349]], 3.2);
  for (const [x, y] of hem) if (rnd() < .8) line([[x, y + 4], [x + R(-2, 2), y + R(14, 34)]], 1.6, '#eef0d4', .8);
  // arms: one on the umbrella, one with the torch
  form([[-24, -160], [-42, -150], [-62, -118], [-60, -104], [-48, -104], [-36, -124], [-22, -138]], coat, { s: 1, w: 2.3, h: { gap: 5, from: .5, alpha: .5 } }); form([[-60, -104], [-64, -114], [-46, -136], [-38, -142], [-29, -132], [-38, -118], [-50, -103]], coat, { s: 1, w: 2.2 }); line([[-46, -138], [-31, -126]], 4, '#69582f', 1); form(oval(-33, -141, 8.5, 9), skin, { s: 1, w: 1.8 }); for (const y of [-146, -141, -136]) line([[-38, y], [-32, y - 1.5], [-26, y]], 1.2, INK, .9, true, .3);
  form([[20, -160], [34, -152], [46, -128], [66, -124], [64, -108], [38, -108], [22, -128]], coat, { s: 1, w: 2.3, h: { gap: 6, from: .5, alpha: .5 } }); form(oval(69, -116, 8, 7.5), skin, { s: 1, w: 1.8 });
  at(74, -114, 1, () => { c.rotate(.5); form([[-9, -5], [18, -5], [27, -9], [28, 9], [18, 5], [-9, 5]], '#5a5f52', { w: 2 }); form(oval(28, 0, 3, 8), '#fff2b6', { s: 1, w: 1.2, pool: 0 }); });
}


/* ---------- more people and things for the case ---------- */
// A head seen half from the side, like the detective's. Hair and hats are added by each person.
function head(skin, { brow = '#2a1d18', mouth = 0, tired = 0, stubble = 0 } = {}) {
  form([[-18, -186], [-19, -204], [-9, -218], [8, -219], [18, -210], [19, -197], [20, -184], [15, -172], [6, -167], [-5, -170], [-14, -177]], skin, { s: 1, w: 1.9 });
  form([[-15, -199], [-9, -201], [-7, -194], [-9, -187], [-13, -188]], skin, { s: 1, w: 1.4 }); line([[-12, -197], [-10, -194], [-11, -191]], .8);
  hatch(hand([[-14, -187], [-4, -185], [2, -171], [-8, -171]], { closed: true }), { gap: 3.5, alpha: .45, w: .8 }); blot(5, -188, 7, '#c0623f', .3);
  for (const [x, w] of [[4.5, 4.6], [16, 3.4]]) {
    form([[x - w, -198], [x - w * .3, -200.8], [x + w, -198], [x + w * .4, -195.6], [x - w * .4, -195.4]], '#efe6c6', { s: 1, w: 0, pool: 0, shake: .3 });
    form(oval(x + 1, -197.9, 1.6, 2, 6), INK, { s: 1, w: 0, pool: 0, shake: .1 }); line([[x - w - .6, -198], [x - w * .2, -201], [x + w + .6, -198.2]], 1.5, INK, 1, true, .3);
    if (tired) line([[x - w * .7, -192.8], [x + .5, -191.6], [x + w * .8, -192.8]], .7, INK, .7, true, .3);
  }
  form([[12, -199], [15, -196], [22.5, -189.5], [21.5, -185.5], [16, -184.5], [11.5, -187]], skin, { s: 1, w: 1.4, shake: .5 }); line([[14, -187.3], [16, -186], [18, -187]], 1, INK, .8, true, .3);
  line([[-3, -204 + tired * .4], [3, -207.5], [9, -206.5 - tired]], 2.6, brow, 1, true, .4); line([[13, -206.5 - tired], [17, -207], [21, -204 + tired * .4]], 2.2, brow, 1, true, .4);
  line([[6, -178 - mouth], [12, -177 + mouth], [18, -179 - mouth]], 1.7, '#5a2a1e', 1, true, .3); line([[9, -174], [13, -173.4], [16, -174.4]], .8, INK, .6, true, .3);
  if (stubble) for (let i = 0; i < 70; i++) { const x = R(-6, 17), y = R(-183, -169); if (y > -181 + (x > 4 && x < 19 ? 4.5 : 0)) line([[x, y], [x + .4, y + 1.6]], .8, INK, .5, false, .1); }
}
const legs = (col, shoe) => { form([[-22, -80], [-2, -80], [-3, -40], [-5, -4], [-22, -4], [-24, -40]], col, { s: 1, w: 2.2, h: { gap: 6, from: .5 } }); form([[0, -80], [21, -80], [24, -40], [22, -4], [6, -4], [3, -40]], col, { s: 1, w: 2.2, h: { gap: 6, from: .55 } }); form([[-26, -8], [-5, -9], [3, -2], [2, 4], [-27, 4]], shoe, { s: 1, w: 2 }); form([[4, -9], [23, -9], [38, -2], [37, 4], [4, 4]], shoe, { s: 1, w: 2 }); };
function operator() { // hands wrapped round a cold glass, helmet pushed back
  const skin = '#a56b42', vest = '#cf6f2c', shirt = '#5d6f62'; blotShadow(4, 2, 54, 9); legs('#4b5a63', '#4a3626');
  form([[-27, -160], [-34, -120], [-32, -74], [0, -70], [31, -74], [33, -120], [27, -160], [2, -170]], shirt, { s: 1, w: 2.4, pool: 1.4 });
  const v = form([[-26, -160], [-31, -118], [-30, -80], [0, -77], [29, -80], [31, -118], [25, -160], [9, -164], [5, -140], [-3, -140], [-9, -164]], vest, { s: 1, w: 2.3, pool: 1.5 }); hatch(v, { ang: -.8, gap: 8, alpha: .45, to: .5 });
  for (const q of [[[-31, -112], [31, -112], [31, -103], [-31, -103]], [[-22, -160], [-14, -162], [-13, -112], [-21, -112]], [[13, -162], [21, -160], [20, -112], [12, -112]]]) form(q, '#d9d6a8', { w: 1.3, once: 1 }); line([[1, -140], [1, -78]], 1.6);
  form([[-11, -160], [12, -160], [12, -180], [-10, -180]], '#875533', { w: 1.6 });
  c.save(); c.translate(0, -170); c.scale(1.2, 1.16); c.translate(0, 172); head(skin, { mouth: -1, tired: 2, stubble: 1 });
  form([[-19, -205], [-21, -192], [-16, -186], [-12, -194], [-11, -207]], '#2a1d18', { s: 1, w: 1.2 });
  form([[-25, -206], [-23, -222], [-10, -234], [8, -233], [20, -222], [22, -211], [0, -212]], '#e0a63a', { s: 1, w: 2.1, h: { gap: 5, from: .55 } }); form([[-27, -206], [-2, -213], [22, -213], [35, -208], [24, -205], [0, -207], [-22, -202]], '#efbb4b', { s: 1, w: 1.8 }); line([[-4, -233], [2, -224], [4, -214]], 1.4); c.restore();
  form([[-27, -158], [-42, -140], [-46, -114], [-30, -98], [-6, -102], [-8, -114], [-28, -116], [-22, -138]], shirt, { s: 1, w: 2.2, h: { gap: 5, from: .5 } }); form([[26, -158], [40, -140], [44, -114], [30, -98], [10, -102], [10, -114], [27, -117], [22, -138]], shirt, { s: 1, w: 2.2, h: { gap: 5, from: .4 } });
  form([[-6, -124], [10, -124], [8, -100], [-4, -100]], '#b9ccba', { w: 1.4 }); form([[-5, -115], [9, -115], [8, -101], [-4, -101]], '#9a5a2c', { w: .8 }); form(oval(-8, -109, 7, 7), skin, { s: 1, w: 1.6 }); form(oval(12, -109, 7, 7), skin, { s: 1, w: 1.6 });
}
function surveyor() { // wringing out a hat
  const skin = '#8a5936', coat = '#3f7370'; blotShadow(4, 2, 52, 9); legs('#3a3f3c', '#2f2c26');
  const b = form([[-26, -160], [-36, -118], [-41, -52], [-14, -47], [14, -47], [38, -52], [35, -118], [26, -160], [3, -170]], coat, { s: 1, w: 2.5, pool: 1.5 }); hatch(b, { ang: 1.35, gap: 7, alpha: .5, to: .5 }); line([[3, -158], [5, -110], [4, -49]], 1.8); for (const y of [-134, -92, -72]) form(oval(10, y, 2.4, 2.4, 7), '#dfd3a0', { s: 1, w: 1, once: 1 });
  line([[-30, -80], [-14, -78]], 1.8); line([[18, -79], [31, -81]], 1.8);
  form([[-10, -160], [11, -160], [11, -180], [-9, -180]], '#714628', { w: 1.6 });
  c.save(); c.translate(0, -170); c.scale(1.2, 1.16); c.translate(0, 172);
  form([[-24, -205], [-29, -182], [-27, -150], [-21, -128], [-15, -126], [-16, -150], [-12, -178], [-6, -206]], '#241a18', { s: 1, w: 1.8 }); for (let i = 0; i < 5; i++) line([[-28 + i, -178 + i * 10], [-21, -173 + i * 10], [-15, -179 + i * 10]], 1.3, '#6d5a50', .8);
  head(skin, { brow: '#1d1512', mouth: -1, tired: 2 });
  const h = form([[-21, -190], [-24, -208], [-14, -224], [4, -228], [18, -219], [21, -206], [12, -212], [0, -211], [-9, -205], [-12, -190]], '#241a18', { s: 1, w: 1.8 }); for (let i = 0; i < 5; i++) line([[-20 + i * 3, -196 - i * 2], [-12 + i * 5, -216 - i], [6 + i * 3, -222 + i * 2]], .9, '#7a665b', .6); c.restore();
  form([[-21, -166], [-2, -160], [20, -166], [25, -157], [4, -148], [-24, -156]], '#d3b25c', { s: 1, w: 1.9, h: { ang: .7, gap: 5, alpha: .45 } });
  form([[-26, -157], [-44, -136], [-45, -112], [-26, -104], [-8, -112], [-12, -122], [-28, -122], [-20, -140]], coat, { s: 1, w: 2.3, h: { gap: 5, from: .5 } }); form([[26, -157], [43, -136], [45, -110], [30, -101], [14, -108], [16, -119], [28, -120], [21, -140]], coat, { s: 1, w: 2.3, h: { gap: 5, from: .4 } });
  form([[-10, -122], [2, -116], [14, -121], [18, -112], [8, -103], [-6, -105], [-14, -112]], '#b3965a', { s: 1, w: 1.8, h: { ang: .4, gap: 3.4, alpha: .7 } }); form(oval(-11, -115, 6.5, 7), skin, { s: 1, w: 1.6 }); form(oval(17, -112, 6.5, 7), skin, { s: 1, w: 1.6 }); for (const x of [-1, 4, 7]) line([[x, -102], [x + 1, -92], [x, -84 + x]], 1.6, '#e6efdc', .85);
}
function boots() { // on a mat, clay to the ankles
  blotShadow(0, 2, 82, 11); form([[-86, -6], [84, -9], [92, 9], [-90, 12]], '#6d5a3c', { w: 2, h: { ang: .05, gap: 4, alpha: .6 } });
  for (const [x, t, k] of [[-38, -.05, '#4b6652'], [30, .07, '#3f5747']]) at(x, 0, 1, () => { c.rotate(t); form([[-22, -98], [17, -99], [19, -48], [23, -30], [44, -19], [48, -4], [44, 3], [-24, 3], [-25, -42]], k, { s: 1, w: 2.6, pool: 1.6, h: { gap: 7, from: .55 } }); form(oval(-2, -98, 20, 5), '#1c2622', { s: 1, w: 2 }); line([[-23, -88], [17, -89]], 2, '#c2b98a', .7); line([[-12, -80], [-10, -56]], 2.6, '#cfdcc0', .5);
    form([[-28, -40], [-14, -46], [2, -38], [14, -34], [28, -30], [48, -19], [54, -2], [48, 8], [10, 6], [-30, 8], [-32, -12]], '#8a5a35', { s: 1, w: 2.2, pool: 1.9, h: { ang: .4, gap: 7, alpha: .5 } }); for (let i = 0; i < 6; i++) form(oval(R(-26, 42), R(-28, 2), R(4, 9), R(3, 6), 7, .2), pick(['#6e4527', '#a87546']), { s: 1, w: 1.3, once: 1 }); line([[-20, -30], [-6, -26], [10, -20]], 2, '#d9b07c', .6); });
  for (let i = 0; i < 7; i++) form(oval(R(-90, 90), R(4, 14), R(4, 10), R(2, 4), 7, .2), '#7b4f2e', { s: 1, w: 1.2, once: 1 });
}
function crateTop(w, y) { form([[-w, y], [w, y], [w - 4, 2], [-w + 4, 2]], '#8a6239', { w: 2.2, h: { ang: 0, gap: 6, from: .35, alpha: .5 } }); const h = -y; line([[-w + 2, y + h * .36], [w - 2, y + h * .36]], 2); line([[-w + 3, y + h * .7], [w - 3, y + h * .7]], 2); line([[-w * .6, y], [-w * .58, 2]], 1.3); line([[w * .6, y], [w * .58, 2]], 1.3); }
function diaryBook(text) { // open book, 150 wide, centred on 0,0
  form([[-80, -44], [-4, -38], [0, -34], [4, -38], [80, -44], [82, 40], [4, 46], [0, 50], [-4, 46], [-82, 40]], '#5b3222', { w: 2.2 });
  const pg = f => form([[f * 2, -36], [f * 34, -46], [f * 76, -42], [f * 76, 34], [f * 34, 32], [f * 2, 42]], '#eadcb2', { s: 0, w: 1.6 }); pg(-1); pg(1); line([[0, -36], [0, 42]], 2);
  if (text) { letters('TUESDAY', -66, -34, 8, { w: 1.1, smooth: 1, jit: .6, color: '#27406b' }); letters('7:00 START', -66, -20, 7.5, { w: 1, smooth: 1, jit: .6, color: '#27406b' }); letters('RAIN. CLAY.', -66, -7, 7, { w: .9, smooth: 1, jit: .6, color: '#27406b' }); letters('9:20 WATER', -66, 6, 7.5, { w: 1, smooth: 1, jit: .6, color: '#27406b' }); letters('SMALL HOLE', 10, -32, 6.5, { w: 1, color: '#6b3a2a' }); letters('BY HAND:', 10, -21, 6.5, { w: 1, color: '#6b3a2a' }); line([[12, -4], [66, -7]], .9, INK, .5); line([[12, 8], [66, 5]], .9, INK, .5); line([[12, 20], [66, 17]], .9, INK, .5); }
  else for (const f of [-1, 1]) for (let i = 0; i < 4; i++) line([[f * 12, -26 + i * 13], [f * 64, -30 + i * 13]], 1.6, '#27406b', .7);
  wash(soft(oval(46, 22, 20, 14, 10, .15)), '#8a5a35', { alpha: .3 }); form([[30, 30], [86, 2], [90, 8], [36, 37], [27, 38]], '#c99a34', { w: 1.6 });
}
function reportPage(text) { // clipboard, 120 x 160, centred on 0,0
  form([[-62, -80], [62, -82], [63, 80], [-61, 82]], '#7a5030', { w: 2.4, h: { ang: 1.5, gap: 6, alpha: .4 } }); form([[-54, -68], [54, -70], [55, 72], [-53, 74]], '#efe3bf', { w: 1.6, pool: .6 }); form([[-18, -88], [18, -89], [20, -70], [-20, -69]], '#9aa197', { w: 1.9 }); form(oval(0, -86, 6, 5), '#5a5f52', { s: 1, w: 1.4 });
  if (text) { letters('SURVEY REPORT', 0, -58, 9, { w: 1.5, align: .5 }); line([[-44, -43], [44, -44]], 1.1); letters('MARKET STREET', -44, -36, 6, { w: .9 }); letters('NO UTILITIES', 0, -16, 10.5, { w: 1.7, align: .5 }); letters('PRESENT.', 0, 0, 10.5, { w: 1.7, align: .5 }); letters('PAGE 1 OF 1', 0, 58, 5.5, { w: .8, align: .5 }); }
  else { line([[-34, -52], [34, -53]], 3.4); for (let i = 0; i < 3; i++) line([[-42, -30 + i * 15], [38 - i * 12, -31 + i * 15]], 2.2, INK, .8); }
  line([[-40, 38], [-28, 22], [-22, 42], [-10, 26], [0, 40], [12, 31], [38, 34]], 1.8, '#1d3a78', .95); at(30, 44, 1, () => { c.rotate(-.2); pen(soft(oval(0, 0, 15, 14, 12, .02)), 1.6, '#8e2f63', .75); });
}
const soft = (pts, o = {}) => hand(pts, { smooth: true, closed: true, ...o });
const diary = () => { blotShadow(0, 2, 60, 9); crateTop(48, -52); at(0, -62, .62, () => { c.scale(1, .55); diaryBook(); }); };
const report = () => { blotShadow(0, 2, 58, 8); for (const x of [-42, 42]) { line([[x, -52], [-x * .8, 2]], 4.4, '#5d432b', 1, false); } form([[-54, -60], [54, -61], [58, -50], [-58, -49]], '#93683d', { w: 2 }); at(0, -104, .56, () => { c.rotate(.05); reportPage(); }); };
function scannerCart() {
  blotShadow(0, 2, 60, 8); line([[26, -38], [58, -98], [64, -104]], 4.4, '#3a4640', 1); line([[52, -104], [78, -104]], 5.5, '#26302b', 1);
  form([[-44, -48], [34, -50], [36, -13], [-46, -12]], '#d19030', { w: 2.4, pool: 1.5, h: { gap: 6, from: .5 } }); line([[-44, -30], [35, -31]], 1.6); form([[-30, -78], [16, -80], [20, -49], [-32, -48]], '#46564b', { w: 2.2 }); form([[-24, -73], [11, -74], [14, -54], [-26, -53]], '#c8d6a6', { w: 1.5 }); line([[-21, -60], [-14, -67], [-7, -60]], 1.4); line([[-5, -59], [2, -66], [10, -59]], 1.4);
  for (const x of [-28, 20]) { form(oval(x, -10, 13, 13), '#2b2e28', { s: 1, w: 2.4 }); form(oval(x, -10, 5, 5), '#8f9688', { s: 1, w: 1.3 }); }
}
function glass(full, cold) { // a tea glass on a saucer, 0,0 is the table
  blotShadow(0, 4, 84, 14); form(oval(0, -2, 76, 15, 14, .02), '#dccfa4', { s: 1, w: 2.4 }); form(oval(0, -5, 46, 8, 12, .02), '#b9a878', { s: 1, w: 1.3 });
  form([[-38, -124], [38, -124], [28, -8], [-28, -8]], '#c3d3c2', { w: 2.4, alpha: .6 }); if (full) { form([[-35, -98], [35, -98], [27, -13], [-27, -13]], cold ? '#7a5236' : '#b8692c', { w: 1.6, pool: 1.5 }); form(oval(0, -98, 35, 7, 12, .02), cold ? '#94714f' : '#d98f4a', { s: 1, w: 1.5 }); if (cold) line([[-20, -99], [-4, -96], [16, -100]], 1.6, '#5a3a24', .8); }
  form(oval(0, -124, 38, 8, 12, .02), null, { s: 1, w: 2 }); line([[-24, -112], [-19, -26]], 3.4, '#f7f6e2', .75); line([[27, -110], [22, -30]], 1.6, '#f7f6e2', .5);
}

/* ---------- the whole street, made to fit the window ---------- */
function plan(w, h) {
  const wide = w >= h, W = wide ? Math.min(2100, Math.max(1440, 900 * w / h)) : 800, H = W * h / w, o = wide ? (W - 1600) / 2 : 0;
  if (wide) { const ey = H * .672, y = v => ey - 604 + v; return { W, H, wide, ey, hy: y(392), hills: [215, 345], stall: [o + 268, y(520), 1], dig: [o + 1400, y(522), 1], bar: [o + 1130, y(508), .92], cart: [o + 900, y(556), .98], lid: [o + 987, y(575), 1], pit: [o + 1190, 135], heap: [o + 1548, y(585), 56, 44], posts: [[o + 800, y(422), 235], [o + 1290, y(420), 225], [o + 60, y(420), 230]], surveyor: [o + 578, y(492), .92], report: [o + 742, y(486), .92], boots: [o + 470, y(590), .72], scan: [o + 655, y(592), .92], operator: [o + 1362, y(552), .92], diary: [o + 1486, y(598), .95] }; }
  const hy = H * .17, ey = H * .79, f = t => hy + t * (ey - hy);
  return { W, H, wide, hy, ey, hills: [H * .1, H * .17], stall: [192, f(.27), 1], dig: [610, f(.16), .8], bar: [440, f(.18), .75], cart: [590, f(.59), .95], lid: [668, f(.59) + 17, 1.05], pit: [560, 150], heap: [750, f(.995), 46, 38], posts: [[400, hy + 26, 250], [770, hy + 24, 240]], surveyor: [436, f(.4), 1.02], report: [122, f(.53), 1.1], boots: [126, f(.83), .85], scan: [372, f(.83), 1.1], operator: [682, f(.33), 1], diary: [672, f(.88), 1.1] };
}
// Places to tap, in picture units: middle x, foot y, width, height.
function spotsOf(S) {
  const q = (k, w, h, dx = 0) => ({ x: S[k][0] + dx, y: S[k][1], w: w * S[k][2], h: h * S[k][2] });
  return { tea: q('stall', 300, 285), surveyor: q('surveyor', 100, 235), report: q('report', 120, 160), boots: q('boots', 190, 115), scan: q('scan', 130, 115), operator: q('operator', 100, 235), diary: q('diary', 115, 100), lid: { ...q('lid', 135, 60, 14), y: S.lid[1] + 14 } };
}
const grainTile = () => { const t = document.createElement('canvas'); t.width = t.height = 512; const q = t.getContext('2d'), d = q.createImageData(512, 512); for (let i = 0; i < 262144; i++) { const v = 128 + (rnd() - .5) * 78; d.data.set([v + 4, v, v - 7, 255], i * 4); } q.putImageData(d, 0, 0); return t; };
let tile; const grain = a => { tile ||= grainTile(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };

// The same pipe when nobody has hit it, seen through the ground.
function wholePipe(W, py) {
  form([[-20, py - 18], [W * .3, py - 16], [W * .7, py - 18], [W + 20, py - 16], [W + 20, py + 18], [W * .6, py + 17], [W * .25, py + 19], [-20, py + 17]], '#6aa3b4', { w: 2.6, pool: .7, h: { ang: .02, gap: 4.5, from: .52, alpha: .65 } });
  line([[-10, py - 10], [W * .4, py - 9], [W + 10, py - 10]], 3, '#e3f1e4', .7); for (let x = 180; x < W; x += 420) form([[x, py - 22], [x + 24, py - 22], [x + 24, py + 22], [x, py + 22]], '#5b8fa0', { w: 2.2 });
}
// dry: the street of the evening that went well
export function paintStreet(w, h, dpr = 1, dry = false) {
  const S = plan(w, h), { W, H, hy, ey, wide } = S, k = w / W * dpr; seed = 4242; glows.length = bulbs.length = darkWindows.length = 0;
  const A = layer(W, H, k); c = A;
  sky(W, hy); town(W, hy + 4, ...S.hills); street(W, hy, ey);
  for (const [x, y, r] of wide ? [[.32, .8, 95], [.5, .5, 80], [.06, .88, 90]] : [[.5, .66, 90], [.2, .72, 90], [.62, .3, 80]]) puddle(W * x, hy + y * (ey - hy), r, r * .14);
  puddle(S.pit[0] - 20, ey - 28, 250, 27); ground(W, ey, H); lostThings(W * .26, ey + (H - ey) * .55);
  for (const [x, y, q] of S.posts) at(x, y, 1, () => post(q));
  const put = (key, fn) => [S[key][1], () => at(...S[key], fn)];
  [put('stall', stall), put('dig', digger), put('bar', barrier), put('surveyor', surveyor), put('report', report), put('boots', boots), put('scan', scannerCart), put('operator', operator), put('diary', diary), [S.lid[1] - 30, () => { at(...S.lid, lid); at(...S.cart, cart); }]].sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (dry) wholePipe(W, ey + S.pit[1] * .75); else pit(S.pit[0], ey, S.pit[1]); if (!dry) at(S.heap[0], S.heap[1], 1, () => heap(S.heap[2], S.heap[3]));
  // light
  const s = S.stall[2], lampX = S.stall[0] - 60 * s, lampY = S.stall[1] - 143 * s, lanX = S.bar[0] - 56 * S.bar[2], lanY = S.bar[1] - 62 * S.bar[2], N = layer(W, H, k * .5); c = N;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#67877f'); g.addColorStop(hy / H, '#77938a'); g.addColorStop(ey / H - .002, '#84998c'); g.addColorStop(ey / H + .002, '#8d8272'); g.addColorStop((ey + (H - ey) * .5) / H, '#544a40'); g.addColorStop(1, '#1c1b19'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter'; c.save(); c.beginPath(); c.rect(0, 0, W, ey + 8); c.clip();
  glow(lampX, lampY, 520, 'rgba(255,196,92,1)', .85); glow(lampX, S.stall[1] + 12, 380, 'rgba(255,190,90,1)', .4, .3); glow(lanX, lanY, 340, 'rgba(255,170,70,1)', .75); if (!wide) glow(400, hy + .8 * (ey - hy), 460, 'rgba(255,190,100,1)', .3); c.restore(); glow(S.pit[0], ey + 40, 170, 'rgba(255,180,90,1)', .45);
  c = A; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(N.canvas, 0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; glow(lampX, lampY, 210, 'rgba(255,190,80,1)', .4); glow(lampX, lampY, 44, 'rgba(255,240,190,1)', .9); glow(lanX, lanY, 110, 'rgba(255,170,60,1)', .45); glow(lanX, lanY, 22, 'rgba(255,240,190,1)', .9); for (const [x, y, r, a] of glows) glow(x, y, r, 'rgba(255,190,80,1)', a);
  for (const [x, y0, q, n] of [[lampX, S.stall[1] + 8, 70, 40], [lanX, S.bar[1] + 6, 26, wide ? 18 : 0]]) for (let i = 0; i < n; i++) { const y = y0 + i * (wide ? 1.9 : 2.6), l = q * R(.2, 1), xx = x + R(-q * .5, q * .5); if (y < ey - 4) line([[xx - l, y], [xx, y + R(-1.5, 1.5)], [xx + l, y]], R(1, 3), '#ffc866', R(.2, .55), true, 1); }
  c.restore(); grain(.45);
  for (let i = 0; i < W * H / 5200; i++) { const x = R(0, W), y = R(0, H), a = R(0, TAU), l = R(4, 15); line([[x, y], [x + Math.cos(a) * l * .5 + 2, y + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], .5, pick(['#efe0b4', '#2a221a']), .3); }
  const lamps = [...S.posts.map(([x, y, q]) => [x + 30, y - q + 3, 210]), ...bulbs.map(([x, y]) => [x, y, 62]), ...darkWindows.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y, 80])].filter(([x, y]) => x > 0 && x < W && y > 0).sort((a, b) => a[0] - b[0]);
  return { canvas: A.canvas, W, H, ey, hy, spots: spotsOf(S), lamps, gush: [S.pit[0] - 30, ey + S.pit[1] * .55, S.pit[1]], lit: [[lampX, lampY, 330], [lanX, lanY, 190]] };
}

/* ---------- close-ups and figures ---------- */
// w x h picture; fn draws; warm light falls from (lx, ly)
function picture(w, h, dpr, bg, fn, lx = .3, ly = .1, start = 77) {
  seed = start; const A = layer(w, h, dpr); c = A;
  if (bg === 'road') { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5d7063'); g.addColorStop(1, '#8b917b'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const y = R(0, h); wash(soft(oval(R(0, w), y, R(50, 170), R(3, 12), 10, .2), { shake: 2 }), pick(['#22332f', '#3c524a', '#a9b49a', '#cdd0b0']), { alpha: R(.12, .34), pool: .6 }); } }
  if (bg === 'wood') { c.fillStyle = '#7c5432'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 74) { wash(hand([[-5, y], [w + 5, y], [w + 5, y + 74], [-5, y + 74]], { closed: true }), pick(['#87603a', '#74502f', '#8f6740']), { pool: 1.2 }); for (let i = 0; i < 12; i++) { const x = R(-40, w), a = y + R(4, 70); line([[x, a], [x + 60, a + R(-2, 2)], [x + R(110, 260), a + R(-3, 3)]], R(.7, 1.8), '#3d2613', .4); } line([[0, y], [w, y]], 3, '#2c1a0d', .9, false); } }
  if (bg === 'night') { sky(w, h); }
  fn(); c.save(); c.globalCompositeOperation = 'multiply'; const m = c.createRadialGradient(w * lx, h * ly, 20, w * lx, h * ly, Math.hypot(w, h) * .85); m.addColorStop(0, '#fff0c4'); m.addColorStop(.4, '#d9bf8c'); m.addColorStop(1, '#5d6f66'); c.fillStyle = m; c.fillRect(0, 0, w, h); c.restore(); grain(.45); return A.canvas;
}
const CLOSE = {
  tea: ['night', () => at(300, 690, 3, () => { stall(); }), .22, .5], surveyor: ['night', () => at(262, 800, 3.1, surveyor), .8, .1], operator: ['night', () => at(262, 800, 3.1, operator), .15, .1],
  boots: ['road', () => at(272, 318, 2.35, boots)], lid: ['road', () => { at(230, 262, 2.6, lid); at(10, 212, 2.6, cart); }], diary: ['wood', () => at(270, 186, 2.75, () => { c.rotate(-.05); diaryBook(true); })], report: ['wood', () => at(268, 196, 2.15, () => { c.rotate(.06); reportPage(true); })],
};
export const closeUp = (id, dpr = 1) => picture(540, 380, dpr, ...CLOSE[id]);
export const teaGlass = (full, cold, dpr = 1) => { seed = 9; const A = layer(180, 160, dpr); c = A; at(90, 140, 1, () => glass(full, cold)); return A.canvas; };
export function figure(dpr = 1) { // the detective, cut out, 290 x 370
  seed = 12; const A = layer(290, 370, dpr); c = A; at(168, 360, 1, detective); return A.canvas;
}
export const cartPicture = (dpr = 1) => { seed = 5; const A = layer(150, 120, dpr); c = A; at(64, 114, 1, scannerCart); return A.canvas; };

/* ---------- the evening before ---------- */
export const cratePicture = (dpr = 1) => { seed = 21; const A = layer(210, 190, dpr); c = A; at(105, 178, 2, () => { crateTop(46, -62); for (let i = 0; i < 7; i++) form(oval(-36 + i * 12, -66 + (i % 2) * 5, 9, 9, 9, .06), pick(['#b9783a', '#a8954a', '#8f9a4c']), { s: 1, w: 1.6 }); }); return A.canvas; };
export const coverPicture = (open, dpr = 1) => picture(540, 300, dpr, 'road', () => {
  if (!open) return at(200, 215, 2.6, lid);
  form(oval(200, 215, 116, 38, 16, .02), '#1b2420', { s: 1, w: 3 }); c.save(); trace(oval(200, 215, 112, 35, 40, 0)); c.clip();
  form([[60, 224], [340, 216], [340, 246], [60, 254]], '#6aa3b4', { w: 2.4 }); line([[70, 231], [330, 223]], 3, '#e3f1e4', .8); form([[188, 196], [214, 196], [218, 236], [184, 236]], '#8a5a34', { w: 2.2 }); form(oval(201, 194, 34, 10, 12, .03), '#a5542f', { s: 1, w: 2.4 }); line([[170, 194], [232, 194]], 2.4); c.restore();
  at(370, 150, 2.2, () => { c.rotate(-.5); lid(); });
}, .3, .2);
export const digPicture = (depth, dpr = 1) => picture(540, 300, dpr, 'road', () => {
  form([[-10, 92], [550, 90], [550, 310], [-10, 310]], '#7b5030', { w: 3, pool: 1.6, h: { ang: 1.2, gap: 12, alpha: .3 } }); form([[-10, 78], [550, 76], [550, 102], [-10, 104]], '#4f544c', { w: 2.6 });
  for (let i = 0; i < 26; i++) form(oval(R(0, 540), R(120, 290), R(4, 11), R(3, 8), 8, .2), pick(['#94866a', '#6b4a30', '#a08b68']), { s: 1, w: 1.3 });
  if (!depth) return; const b = 90 + depth * 45, w = 78 - depth * 4;
  form([[180, 74], [360, 74], [270 + w, b - 22], [270 + w * .6, b], [270 - w * .55, b + 2], [270 - w, b - 18]], '#2f2117', { s: 0, w: 3, h: { ang: 1.4, gap: 8, alpha: .4 } });
  at(420, 80, 1, () => heap(26 + depth * 13, 12 + depth * 10));
  if (depth > 2) { c.save(); trace([[180, 74], [360, 74], [270 + w, b - 22], [270 + w * .6, b], [270 - w * .55, b + 2], [270 - w, b - 18]]); c.clip(); form(oval(270, 252, 38, 34, 14, .02), '#6aa3b4', { s: 1, w: 3 }); line([[250, 234], [262, 226], [280, 226]], 3.5, '#e3f1e4', .9); c.restore(); }
}, .4, .1);
