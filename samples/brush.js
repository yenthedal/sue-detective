// Brushes shared by the sample pictures. Plain script, so the pages also open by double click.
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

const layer = (w, h, k) => { const e = document.createElement('canvas'); e.width = Math.ceil(w * k); e.height = Math.ceil(h * k); const x = e.getContext('2d'); x.scale(k, k); return x; };
const glow = (x, y, r, col, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(.35, col.replace(/,1\)/, ',.5)')); g.addColorStop(.7, col.replace(/,1\)/, ',.13)')); g.addColorStop(1, col.replace(/,1\)/, ',0)')); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };


let K = 1; // device pixels per picture unit
const soft = (pts, o = {}) => hand(pts, { smooth: true, closed: true, ...o });

/* one-stroke alphabet on a 4 x 6 grid, two digits per point */
const ABC = { A: '06 20 46|14 34', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '41 30 10 01 05 16 36 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46|03 33', F: '40 00 06|03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06|40 46|03 43', I: '20 26', J: '40 45 36 16 05', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '20 11 01 05 16 36 45 41 30 10', P: '06 00 30 41 42 33 03', Q: '10 01 05 16 36 45 41 30 10|24 46', R: '06 00 30 41 42 33 03|23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40|20 26', U: '00 05 16 36 45 40', V: '00 26 40', W: '00 16 23 36 40', X: '00 46|40 06', Y: '00 23 40|23 26', Z: '00 40 06 46', 1: '11 20 26', 2: '01 10 30 41 42 06 46', 3: '00 40 23 33 44 45 36 16 05', 4: '36 30 04 44', 5: '40 00 02 32 43 45 36 06', 6: '30 10 02 05 16 36 45 44 33 03', 7: '00 40 16', 8: '10 01 02 13 33 44 45 36 16 05 04 13|33 42 41 30 10', 9: '43 13 02 01 10 30 41 44 36 16', '.': '25 26', ',': '25 17', '-': '13 33', "'": '20 22', '"': '10 12|30 32', '?': '01 10 30 41 42 23 24|25 26', '!': '20 24|25 26' };
ABC.O = '10 01 05 16 36 45 41 30 10'; ABC[0] = ABC.O;
const textWidth = (t, h, track = .3) => [...t].reduce((a, q) => a + (q === ' ' ? .5 : 'I1.,\'!'.includes(q) ? .34 : .667) * h + track * h * .667, 0) - track * h * .667;
function letters(t, x, y, h, { w = 2, color = INK, alpha = 1, slant = 0, jit = 0, smooth = false, track = .3, align = 0, shake = .3 } = {}) {
  x -= textWidth(t, h, track) * align;
  for (const q of t) {
    const thin = 'I1.,\'!'.includes(q), jy = R(-jit, jit), js = 1 + R(-jit, jit) / h;
    for (const st of (ABC[q] || '').split('|')) { if (!st) continue; const p = st.split(' ').map(d => { const gx = +d[0] - (thin ? 1.2 : 0), gy = +d[1]; return [x + gx / 6 * h * js + (6 - gy) / 6 * h * slant, y + jy + gy / 6 * h * js]; }); pen(hand(p, { smooth, shake }), w, color, alpha, smooth); }
    x += (q === ' ' ? .5 : thin ? .34 : .667) * h + track * h * .667;
  }
}
function shade(color, d) { const n = parseInt(color.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(d < 0 ? v * (1 + d) : v + (255 - v) * d))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
function under(blur, dx, dy, color, fn) { c.save(); c.shadowColor = color; c.shadowBlur = blur * K; c.shadowOffsetX = dx * K; c.shadowOffsetY = dy * K; fn(); c.restore(); }
function grain(W, H, amt, mode = 'overlay', coarse = 1) {
  const t = document.createElement('canvas'); t.width = t.height = 512; const q = t.getContext('2d'), d = q.createImageData(512, 512);
  for (let i = 0; i < 262144; i++) { const v = 128 + (rnd() - .5) * 90; d.data[i * 4] = v + 3; d.data[i * 4 + 1] = v; d.data[i * 4 + 2] = v - 5; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0);
  c.save(); c.setTransform(coarse, 0, 0, coarse, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = amt; c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, W * K / coarse, H * K / coarse); c.restore();
}
const SCENES = {};
function show(n) {
  const vw = innerWidth, vh = innerHeight, wide = vw >= vh, asp = vw / vh, W = wide ? Math.min(1950, Math.max(1500, 900 * asp)) : 800, H = wide ? 900 : Math.min(1760, Math.max(1250, 800 / asp));
  const fit = Math.min(vw / W, vh / H); K = fit * Math.min(2, devicePixelRatio || 1); seed = 1000 + n * 77; c = layer(W, H, K); const page = c;
  SCENES[n](W, H, wide); const out = document.getElementById('pic'); out.width = page.canvas.width; out.height = page.canvas.height; out.style.width = W * fit + 'px'; out.style.height = H * fit + 'px'; out.getContext('2d').drawImage(page.canvas, 0, 0); document.documentElement.dataset.ready = 1;
}
