// All pictures of Case 2, painted by code: a sunny drawing table, blueprint blue, tracing film, red pencil, brass.
import { c, use, reseed, R, pick, TAU, INK, hand, trace, pen, blot, wash, hatch, form, line, oval, quad, at, soft, layer, letters, under, grain, spatter } from '../../shared/brush.js';
import { PLACE, across } from './logic.js';
const WHITE = '#eaf4f5', RED = '#c8321f', DARK = '#1f2530';
const paint = (w, h, dpr, seed, fn) => { const x = layer(w, h, dpr); use(x, dpr); reseed(seed); fn(); return x.canvas; };

/* ---------- the table ---------- */
function oak(W, H, plank = 118) {
  c.fillStyle = '#d9a868'; c.fillRect(0, 0, W, H);
  for (let y = -10; y < H; y += plank) { wash(hand([[-10, y], [W + 10, y], [W + 10, y + plank], [-10, y + plank]], { closed: true, shake: 1 }), pick(['#dfae6d', '#d29c59', '#e4b87a', '#cf9b5d']), { pool: .4 }); for (let i = 0; i < W / 60; i++) { const x = R(-100, W), a = y + R(6, plank - 6); line([[x, a], [x + 90, a + R(-3, 3)], [x + R(180, 420), a + R(-4, 4)]], R(.6, 1.6), '#8a5a28', .35); } line([[-5, y], [W + 5, y]], 2.6, '#6b421c', .75, false); }
}
function leaves(W, H, list) {
  const top = c, k = top.canvas.width / W, L = layer(W, H, .4); use(L); c.fillStyle = c.strokeStyle = '#6b4a68';
  for (const [x, y, r, z] of list) at(x, y, z, () => { c.rotate(r); c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(150, -30, 330, 20); c.stroke(); for (let i = 1; i < 11; i++) for (const f of [-1, 1]) { const t = i / 11; at(330 * t, -26 * Math.sin(t * 3), 1, () => { c.rotate(f * 1.05); c.beginPath(); c.ellipse(34, 0, 38 * (1.1 - t * .5), 8, 0, 0, TAU); c.fill(); }); } });
  use(top); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .28; c.filter = `blur(${3 * k}px)`; c.drawImage(L.canvas, 0, 0, W, H); c.restore();
}
function sun(W, H) { c.save(); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(W, 0, 0, H); g.addColorStop(0, 'rgba(255,248,205,.75)'); g.addColorStop(1, 'rgba(120,70,20,.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); grain(W, H, .2); }
export const tablePicture = (w, h, dpr = 1) => paint(w, h, dpr, 1154, () => { oak(w, h); leaves(w, h, [[-30, -10, .45, 1.1], [120, -40, .95, .85], [w + 20, h * .6, 2.8, 1], [w + 10, h * .85, 3.3, .85]]); sun(w, h); });

/* ---------- things on it ---------- */
function weight(x, y, r) {
  under(14, 8, 11, 'rgba(50,25,0,.65)', () => { c.fillStyle = '#a87427'; trace(soft(oval(x, y, r, r, 16, .006), { shake: .3 })); c.fill(); });
  for (const [q, a, b] of [[1, '#f6dc92', '#8a5a1a'], [.78, '#a26c22', '#f4d687'], [.42, '#fbeab0', '#a06a20']]) { const g = c.createLinearGradient(x - r * q, y - r * q, x + r * q, y + r * q); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.fill(); pen(soft(oval(x, y, r * q, r * q, 14, .008), { shake: .3 }), 1.3, '#4a2c08', .8, false); }
}
function pencil(x, y, r, s = 1) { at(x, y, s, () => { c.rotate(r); under(7, 6, 8, 'rgba(50,25,0,.55)', () => { c.fillStyle = '#b52a1c'; c.fillRect(0, 0, 230, 17); }); form([[0, 0], [230, 0], [230, 6], [0, 6]], '#de5038', { w: 0 }); form([[230, 0], [262, 8], [230, 17]], '#ecca92', { w: 1.2 }); form([[251, 5.5], [264, 8.5], [251, 12]], RED, { w: .8 }); line([[0, 0], [230, 0]], 1.2); line([[0, 17], [230, 17]], 1.6); form(quad(-12, 0, 14, 17, .5), '#d9b04a', { w: 1.3 }); }); }
function tape(x, y, s = 1, out = 0) { at(x, y, s, () => {
  if (out) { form([[-out, 38], [-20, 38], [-20, 58], [-out, 58]], '#f0d24a', { w: 1.6, once: 1 }); for (let i = 8; i < out - 24; i += 9) line([[-i - 20, 38], [-i - 20, i % 45 < 9 ? 52 : 45]], 1, INK, .9, false, .1); form(quad(-out - 5, 34, 7, 28, .5), '#9a9a8c', { w: 1.4 }); }
  under(12, 8, 10, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#d9a21f'; trace(soft(oval(0, 0, 62, 58, 9, .02))); c.fill(); }); form(oval(0, 0, 62, 58, 9, .02), '#e3ad2a', { s: 1, w: 2.2 }); form(oval(0, 0, 34, 32), '#2b2b2b', { s: 1, w: 1.6 }); letters('5 M', 0, -9, 18, { w: 2, color: '#f4d23c', align: .5 }); }); }
function cup(x, y, s = 1) { at(x, y, s, () => { under(12, 7, 10, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#e9e4d2'; trace(soft(oval(0, 0, 62, 62, 14, .01))); c.fill(); }); form(oval(0, 0, 62, 62, 14, .01), '#efe9d6', { s: 1, w: 1.8, pool: .5 }); form([[34, -12], [66, -18], [68, 12], [36, 10]], '#dcd5bd', { s: 1, w: 1.8 }); form(oval(0, 0, 40, 40, 14, .01), '#f7f2e2', { s: 1, w: 1.8 }); form(oval(0, 0, 33, 33, 14, .01), '#b0662c', { s: 1, w: 1.4 }); line([[-18, -14], [-4, -22], [12, -19]], 3, '#efc48a', .7); }); }
function sheet(w, h, color, alpha = 1, sh = 14) { const p = hand([[0, 0], [w, 0], [w, h], [0, h]], { closed: true, shake: .8 }); under(sh, 5, 8, 'rgba(60,30,5,.5)', () => { c.globalAlpha = alpha; c.fillStyle = color; trace(p); c.fill(); }); return p; }
const inside = (p, fn) => { c.save(); trace(p); c.clip(); fn(); c.restore(); };

/* ---------- plans ---------- */
const tree = (x, y, r, ink) => { pen(soft(oval(x, y, r, r, 12, .12), { shake: 1 }), 1.2, ink, .9, false); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; line([[x, y], [x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8]], .8, ink, .7, false, .4); } };
function house(x, y, w, h, ink, gap = 8) { const p = hand([[x, y], [x + w, y], [x + w, y + h * .62], [x + w * .7, y + h * .62], [x + w * .7, y + h], [x, y + h]], { closed: true, shake: .4 }); pen(p.concat([p[0]]), 2, ink, .95, false); hatch(p, { ang: -.78, gap, w: .8, color: ink, alpha: .55 }); }
const stone = (x, y, s, ink) => at(x, y, s, () => { pen(hand([[-7, 8], [-7, -5], [0, -12], [7, -5], [7, 8], [-7, 8]], { shake: .2 }), 1.8, ink, 1, false); line([[-12, 9], [12, 9]], 1.4, ink, .9, false, .2); });

// The blue town plan with the eight places. w and h are the size on the page.
export function planPicture(w, h, dpr = 1) {
  const W = 930, k = w / W, H = h / k, y = f => f * H, m = 26;
  const P = { surveyor: [120, .1], photo: [250, .27], contract: [130, .57], register: [270, .82], drawing: [770, .1], leader: [700, .29], holes: [530, .2], clerk: [700, .82] };
  const canvas = paint(W, H, k * dpr, 1155, () => at(m / 2, m / 2, (W - m) / W, () => {
    const B = H * W / (W - m) - m, Y = f => f * B, L = (p, a = 1.8, al = .95) => pen(hand(p, { shake: .35 }), a, WHITE, al, false), p = sheet(W, B, '#1f5a92', 1, 12);
    wash(p, '#1d568e', { pool: .7, off: 0 });
    inside(p, () => {
      for (const x of [232, 465, 698]) line([[x, 0], [x, B]], 1.3, '#bcd9e8', .3, false); line([[0, B / 2], [W, B / 2]], 1.3, '#bcd9e8', .3, false);
      c.fillStyle = 'rgba(190,222,240,.13)'; c.fillRect(400, 0, 106, B);
      const s1 = Y(.4), s2 = s1 + 52, w1 = Y(.62), w2 = w1 + 48;
      L([[400, 0], [400, s1]], 2.4); L([[400, s2], [400, B]], 2.4); L([[506, 0], [506, w1]], 2.4); L([[506, w2], [506, B]], 2.4); L([[0, s1], [400, s1]]); L([[0, s2], [400, s2]]); L([[506, w1], [W, w1]]); L([[506, w2], [W, w2]]);
      for (let q = 12; q < B; q += 34) L([[453, q], [453, q + 17]], .9, .6);
      const spot = (id, dy = 0) => [P[id][0], Y(P[id][1]) + dy];
      for (const [id, a, b] of [['surveyor', 110, 74], ['photo', 96, 78], ['contract', 140, 84], ['register', 120, 90], ['drawing', 130, 78], ['clerk', 130, 92]]) { const [x, q] = spot(id); house(x - a / 2, q - b / 2, a, b, WHITE); }
      for (const [x, f, r] of [[345, .07, 20], [355, .345, 15], [30, .31, 16], [60, .28, 12], [585, .07, 17], [880, .3, 18], [600, .75, 20], [350, .7, 17], [40, .74, 15], [880, .74, 16], [330, .95, 14], [585, .93, 13]]) tree(x, Y(f), r, WHITE);
      { const [x, q] = spot('leader'); L([[x - 42, q - 17], [x + 28, q - 17], [x + 28, q + 17], [x - 42, q + 17], [x - 42, q - 17]], 2.2); L([[x + 28, q - 13], [x + 48, q - 11], [x + 48, q + 11], [x + 28, q + 13]], 2.2); L([[x + 10, q - 16], [x + 10, q + 16]]); pen(soft(oval(x - 15, q, 10, 9, 9, .03)), 1.8, WHITE, 1, false); }
      for (const f of [.13, .2, .27]) { const q = soft(oval(530, Y(f), 13, 12, 9, .12)); wash(q, '#12304f', { pool: .5 }); pen(q, 1.8, '#f2f7f2', .9); }
      stone(558, Y(.5), 1.3, WHITE); letters('MILESTONE', 578, Y(.5) - 8, h > w * .9 ? 17 : 12, { w: 1.3, color: WHITE });
      const t = h > w * .9 ? 20 : 14; letters('SCHOOL LANE', 200, s1 + 26 - t / 2, t, { w: 1.4, color: WHITE }); letters('WELL ROAD', 720, w1 + 24 - t / 2, t, { w: 1.4, color: WHITE });
      c.save(); c.translate(425, Y(.36)); c.rotate(-Math.PI / 2); letters('TEMPLE ROAD', 0, 0, t, { w: 1.4, color: WHITE }); c.restore(); letters('THE TOWN TODAY', 30, B - 34, t + 2, { w: 1.8, color: WHITE });
    });
    grain(W, H, .16);
  }));
  const f = (W - m) / W * k, o = m / 2 * k; const box = { surveyor: [110, 74], photo: [96, 78], contract: [140, 84], register: [120, 90], drawing: [130, 78], clerk: [130, 92], leader: [100, 50], holes: [60, 0] }, B = H * W / (W - m) - m;
  return { canvas, spots: Object.fromEntries(Object.entries(P).map(([id, [x, q]]) => { const bh = id === 'holes' ? B * .17 : box[id][1]; return [id, { x: o + x * f, y: o + q * B * f, w: box[id][0] * f, h: bh * f }]; })) };
}

// The street close up, 1000 units for 20 m. Both sheets use the same scale.
export function streetSheet(old, h = 620, dpr = 1, t = 20) {
  const W = 1000, X = m => across(m) * W, ink = old ? DARK : WHITE, L = (p, a = 2.4, al = .95) => pen(hand(p, { shake: .4 }), a, ink, al, false), east = X(old ? PLACE.oldEdge : 0), west = X(PLACE.west), my = h * .4;
  return paint(W, h, dpr, old ? 1998 : 2024, () => {
    const p = hand([[4, 4], [W - 4, 4], [W - 4, h - 4], [4, h - 4]], { closed: true, shake: .6 });
    if (old) { c.save(); c.globalAlpha = .58; c.fillStyle = '#f3f1df'; trace(p); c.fill(); c.restore(); } else wash(p, '#1d568e', { pool: .7, off: 0 });
    inside(p, () => {
      if (old) for (let i = 0; i < 7; i++) wash(soft(oval(R(0, W), R(0, h), R(90, 230), R(40, 120), 10, .2)), pick(['#fffdf0', '#d8d8c2']), { alpha: .13, pool: .3 });
      else { c.fillStyle = 'rgba(190,222,240,.15)'; c.fillRect(west, 0, east - west, h); }
      L([[west, 0], [west, h]], 3.2); L([[east, 0], [east, h]], 3.2); for (let y = 12; y < h; y += 44) L([[(west + east) / 2, y], [(west + east) / 2, y + 22]], 1.2, .6);
      stone(X(PLACE.milestone), my, 2.4, ink); letters('MILESTONE', X(PLACE.milestone), my + 34, t, { w: t / 10, color: ink, align: .5 });
      for (const [x, y, r] of old ? [[790, .82, 34], [60, .2, 26], [700, .12, 28]] : [[880, .72, 40], [50, .24, 30], [930, .3, 34]]) tree(x, h * y, r, ink);
      if (old) { for (let y = 4; y < h; y += 30) line([[X(PLACE.pipe), y], [X(PLACE.pipe) + .5, y + 19]], 4.6, RED, .9, false, .6); line([[east, h * .7], [X(PLACE.pipe), h * .7]], 2.4, RED, .95, false, .3); letters('2.0', X(PLACE.pipe) + 10, h * .7 - t * .6, t * 1.15, { w: t / 8, color: RED, jit: 1 }); }
      else for (const y of [.16, .52, .84]) { const q = soft(oval(X(PLACE.holes), h * y, 25, 24, 9, .1)); wash(q, '#12304f', { pool: .5 }); pen(q, 2.4, '#f2f7f2', .9); }
      const by = h - t * 1.1 - 26; for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? 'transparent' : ink; c.fillRect(30 + i * 50, by + t + 8, 50, 7); } L([[30, by + t + 8], [280, by + t + 8], [280, by + t + 15], [30, by + t + 15], [30, by + t + 8]], 1.2); letters('0', 26, by, t * .8, { w: t / 13, color: ink }); letters('5 M', 268, by, t * .8, { w: t / 13, color: ink });
      letters(old ? '1998' : 'TODAY', W - 30, old ? 22 : h - t * 1.2 - 22, t * 1.2, { w: t / 8, color: ink, align: 1 });
      if (old) { const g = c.createLinearGradient(0, 0, W, h); g.addColorStop(.2, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.3)'); g.addColorStop(.36, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); }
    });
    if (old) pen(p.concat([p[0]]), 1.6, '#8b8a72', .8, false);
  });
}
// Practice: one garden, twice
export function gardenSheet(old, dpr = 1) {
  const W = 1000, H = 560, ink = old ? DARK : WHITE, L = (p, a = 2.6) => pen(hand(p, { shake: .5 }), a, ink, .95, false);
  return paint(W, H, dpr, old ? 31 : 32, () => {
    const p = hand([[4, 4], [W - 4, 4], [W - 4, H - 4], [4, H - 4]], { closed: true, shake: .6 }); if (old) { c.save(); c.globalAlpha = .58; c.fillStyle = '#f3f1df'; trace(p); c.fill(); c.restore(); } else wash(p, '#1d568e', { pool: .7, off: 0 });
    inside(p, () => { L([[90, 70], [640, 70], [640, 200]], 5); L([[90, 70], [90, 480], [300, 480]], 5); L([[100, 82], [630, 82]], 1.4); for (const r of [58, 42]) pen(soft(oval(430, 290, r, r, 16, .01)), 3, ink, .95, false); letters('WELL', 392, 362, 26, { w: 2.8, color: ink });
      const [bx, by] = old ? [250, 180] : [770, 350]; at(bx, by, 1, () => { L([[-70, -20], [70, -20], [70, 20], [-70, 20], [-70, -20]]); L([[-70, 0], [70, 0]], 1.6); }); letters('BENCH', bx - 46, by + 32, 24, { w: 2.6, color: ink }); for (const [x, y, r] of old ? [[220, 370, 34], [780, 150, 30]] : [[220, 370, 56], [800, 140, 60], [640, 470, 36]]) tree(x, y, r, ink); });
    if (old) pen(p.concat([p[0]]), 1.6, '#8b8a72', .8, false);
  });
}
// One street corner, photographed twice from the same spot
export function streetPhoto(old, dpr = 1) {
  const W = 540, H = 360; return paint(W, H, dpr, old ? 99 : 24, () => {
    const T = old ? '#4a3018' : INK, col = (a, b) => old ? a : b; c.fillStyle = col('#dcc094', '#a9cfe0'); c.fillRect(0, 0, W, H);
    form([[-10, 170], [90, 118], [190, 96], [300, 128], [420, 146], [560, 160], [560, 200], [-10, 200]], col('#b99463', '#6f9a72'), { s: 1, w: 1.6, ink: T }); wash(hand([[-10, 178], [560, 172], [560, 370], [-10, 370]], { closed: true }), col('#b48f5e', '#a9a35f'), { pool: .8 });
    at(120, 178, 1, () => { form([[-34, 0], [-34, -34], [34, -34], [34, 0]], col('#e5d0a4', '#efe3c4'), { w: 1.8, ink: T }); form([[-26, -34], [-10, -96], [10, -96], [26, -34]], col('#d6b888', '#d98f5a'), { w: 1.8, ink: T, h: { ang: 0, gap: 9, alpha: .5 } }); form([[-7, -96], [0, -114], [7, -96]], col('#8b6a40', '#d8b13a'), { w: 1.4, ink: T }); form([[-8, 0], [-8, -20], [8, -20], [8, 0]], col('#6a4a28', '#4a3528'), { w: 1.2, ink: T }); });
    const far = old ? 236 : 262, near = old ? 250 : 408; form([[212, 176], [far, 176], [near, 370], [18, 370]], col('#d9c3a0', '#6e7476'), { w: 2.2, ink: T, pool: .6 }); if (!old) for (const [a, b] of [[200, 218], [240, 268], [300, 345]]) line([[(212 + 262) / 2 - (a - 176) * .13, a], [(212 + 262) / 2 - (b - 176) * .13, b]], 1.5 + (a - 190) / 30, '#f4efd8', .95, false, .5);
    for (const [x, y, r] of old ? [[34, 120, 44], [330, 128, 26], [505, 110, 54]] : [[30, 104, 56], [508, 96, 62]]) { line([[x, y + r * .4], [x + 1, 190 + r * .2]], 6, T); form(oval(x, y, r, r * .85, 9, .15), col('#8b6a40', '#4f8450'), { s: 1, w: 1.4, ink: T, once: 1 }); }
    if (!old) { for (const x of [330, 372]) { line([[x, 178], [x, 100]], 3.4); line([[x, 104], [x - 22, 100]], 2.4); } form([[404, 178], [404, 138], [462, 136], [462, 178]], '#e8d9b0', { w: 1.8 }); form([[398, 138], [434, 114], [470, 137]], '#b2553c', { w: 1.8 }); }
    at(446, 262, 2.1, () => { form([[-11, 14], [-11, -10], [0, -20], [11, -10], [11, 14]], col('#efe2c6', '#f4ecd6'), { w: 1.5, ink: T, once: 1 }); letters('7', 0, -7, 11, { w: 1.3, align: .5, color: T }); }); for (let i = 0; i < 30; i++) { const x = R(420, 480), y = R(288, 300); line([[x, y], [x + R(-3, 3), y - R(5, 11)]], 1.2, col('#6a4a28', '#3f6b3c'), .8); }
    if (old) at(92, 178, 1.12, () => { // the couple, beside the road
      form([[22, 146], [26, 104], [38, 98], [48, 106], [52, 146]], '#3e2b1b', { s: 1, w: 1.3, ink: T }); form(oval(37, 88, 8, 10), '#b98a5a', { s: 1, w: 1.2, ink: T }); form([[28, 84], [32, 76], [44, 77], [46, 85], [38, 81]], T, { s: 1, w: 0 }); line([[33, 91], [37, 94], [41, 91]], 1, T); for (const x of [34, 40]) spatter(x, 87, .5, .5, 2, T, 1, 2);
      form([[50, 146], [54, 106], [64, 100], [75, 108], [86, 148]], '#f4ead2', { s: 1, w: 1.3, ink: T }); form(oval(64, 90, 7.5, 9.5), '#c4986a', { s: 1, w: 1.2, ink: T }); form([[52, 116], [54, 84], [65, 77], [75, 86], [79, 118], [72, 92], [58, 91]], '#fbf4e2', { s: 1, w: 1, ink: T }); line([[59, 92], [64, 97], [69, 92]], 1.3, T); for (const x of [61, 67]) spatter(x, 88, .5, .5, 2, T, 1, 2); spatter(56, 122, 6, 5, 16, '#7a4a28', .9, 3); });
    grain(W, H, old ? .4 : .2); if (old) { c.fillStyle = 'rgba(120,75,25,.12)'; c.fillRect(0, 0, W, H); }
  });
}

/* ---------- close-ups: papers and hands, seen from above ---------- */
// A hand on the table, wrist at 0,0, fingers up.
function palm(skin, sleeve, { curl = 0, cuff = '#efe9d6', old = 0, glove = 0 } = {}) {
  under(10, 6, 9, 'rgba(50,25,0,.5)', () => { c.fillStyle = skin; trace(soft([[-34, 0], [-40, -50], [-34, -90], [34, -92], [40, -50], [30, 0]])); c.fill(); });
  for (const [x, l, a] of [[-29, 62, -.16], [-9, 76, -.04], [11, 72, .07], [30, 52, .2]]) at(x, -82, 1, () => { c.rotate(a); const q = l * (1 - curl); form([[-9, 6], [-9.5, -q + 8], [-5, -q], [5, -q], [9.5, -q + 8], [9, 6]], skin, { s: 1, w: 1.8, once: 1, pool: .6 }); line([[-5, -q * .5], [5, -q * .5 - 1]], 1, INK, .5); if (!glove) form([[-5, -q + 11], [-4, -q + 3], [4, -q + 3], [5, -q + 11]], '#e6bfa0', { s: 1, w: .8, once: 1 }); });
  form([[-34, 4], [-40, -50], [-36, -86], [0, -92], [36, -86], [42, -46], [32, 4]], skin, { s: 1, w: 2, pool: .8 }); form([[34, -20], [58, -46], [72, -74], [62, -82], [46, -66], [34, -52]], skin, { s: 1, w: 1.8, once: 1, pool: .6 });
  for (const x of [-24, -8, 9, 25]) line([[x - 4, -78], [x + 4, -79]], 1.1, INK, .5); if (old) for (const [a, b] of [[-14, -30], [6, -40], [20, -26]]) line([[a, b], [a + 3, b - 18], [a - 2, b - 34]], 1.2, '#5a3a28', .45);
  form([[-42, 0], [40, 0], [46, 26], [-48, 26]], cuff, { w: 1.8 }); form([[-50, 24], [48, 24], [70, 240], [-74, 240]], sleeve, { w: 2.2, h: { ang: 1.4, gap: 9, from: .55, alpha: .4 } });
}
const row = (y, x, w, a = .7) => line([[x, y], [x + w * .5, y + R(-1, 1)], [x + w, y]], 2.2, '#3b3a36', a, false, 1.2);
const SCENE = {
  drawing: () => { at(60, 30, 1, () => { c.rotate(-.04); const p = sheet(430, 330, '#f3f1df', .95); inside(p, () => { line([[120, 0], [120, 330]], 3, DARK, 1, false); line([[250, 0], [250, 330]], 3, DARK, 1, false); for (let y = 8; y < 330; y += 30) line([[185, y], [185, y + 15]], 1.4, DARK, .6, false); for (let y = 2; y < 330; y += 28) line([[330, y], [330, y + 18]], 5, RED, .9, false, .7); line([[250, 130], [330, 130]], 2.6, RED, 1, false); letters('2.0', 262, 90, 27, { w: 3.6, color: RED }); letters('PIPE', 344, 116, 22, { w: 3, color: RED }); letters('ROAD', 136, 30, 18, { w: 2, color: DARK }); house(16, 40, 80, 70, DARK); house(20, 200, 74, 80, DARK);
    c.fillStyle = '#faf8ea'; c.fillRect(224, 240, 200, 84); line([[224, 240], [424, 240], [424, 324], [224, 324], [224, 240]], 2, DARK, 1, false); letters('SHEET 7', 236, 252, 17, { w: 2 }); letters('1998', 360, 252, 17, { w: 2 }); line([[238, 308], [252, 284], [262, 310], [276, 292], [288, 306], [330, 300]], 2, '#1d3a78', .9); pen(soft(oval(388, 298, 23, 22, 12, .015)), 2.4, '#8e2f63', .8, false); letters('OK', 388, 291, 13, { w: 2, color: '#8e2f63', align: .5 }); }); }); weight(74, 60, 32); pencil(330, 350, -.35, .8); },
  surveyor: () => { form(oval(270, 158, 88, 86, 16, .01), '#c9993c', { s: 1, w: 2.4 }); form(oval(270, 158, 66, 64, 16, .01), '#f2e8c8', { s: 1, w: 2 }); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, q = i % 3 ? 58 : 50; line([[270 + Math.cos(a) * q, 158 + Math.sin(a) * q * .97], [270 + Math.cos(a) * 64, 158 + Math.sin(a) * 62]], 1.3, INK, .9, false, .1); } form([[262, 160], [270, 106], [278, 160], [270, 210]], RED, { w: 1.4 }); form(oval(270, 158, 9, 9), '#c9993c', { s: 1, w: 1.6 }); at(270, 158, 1, () => form([[-14, -124], [14, -124], [18, -86], [-18, -86]], '#9c7326', { w: 2 })); at(104, 330, 1, () => { c.rotate(.42); palm('#b98358', '#7f8a76', { old: 1, curl: .1 }); }); at(436, 330, 1, () => { c.scale(-1, 1); c.rotate(.42); palm('#b98358', '#7f8a76', { old: 1, curl: .1 }); }); cup(474, 76, .85); },
  contract: () => { at(150, 26, 1, () => { c.rotate(.035); sheet(250, 330, '#e9dfc6'); at(6, 4, 1, () => sheet(250, 330, '#f6f1e0')); letters('ROAD WORKS', 34, 34, 20, { w: 2.6 }); letters('2011', 34, 64, 20, { w: 2.6 }); for (let i = 0; i < 4; i++) row(108 + i * 15, 34, R(150, 190)); letters('EAST SIDE', 34, 178, 17, { w: 2.2 }); letters('3.0 M WIDER', 34, 206, 17, { w: 2.2 }); for (let i = 0; i < 4; i++) row(240 + i * 15, 34, R(120, 190)); at(196, 292, 1, () => { form(oval(0, 0, 11, 11, 8, .1), '#d98aa0', { s: 1, w: 1.4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; form(oval(Math.cos(a) * 15, Math.sin(a) * 15, 9, 7), '#c9688a', { s: 1, w: 1.2, once: 1 }); } line([[0, 18], [-14, 50]], 2, '#5a7a48'); }); }); weight(460, 96, 34); },
  holes: () => { at(70, 40, 1, () => { c.rotate(-.05); sheet(400, 290, '#f4eccf'); for (let y = 30; y < 290; y += 24) line([[4, y], [396, y]], 1, '#7fa6bd', .5, false); line([[120, 10], [120, 280]], 3.4, INK, 1, false); letters('ROAD', 44, 34, 18, { w: 2 }); for (const [i, y] of [60, 140, 220].entries()) { const p = form(quad(222, y - 24, 52, 50), '#7a5232', { w: 2.2, h: { ang: .8, gap: 6 } }); inside(p, () => blot(248, y, 30, '#1c120a', .5)); line([[120, y], [220, y]], 2, RED, 1, false); letters('2.0', 150, y - 24, 17, { w: 2.2, color: RED }); letters(`HOLE ${i + 1}`, 292, y - 8, 17, { w: 2, color: '#27406b' }); } }); pencil(320, 356, -.2, .8); },
  leader: () => { tape(276, 150, 1.25, 150); at(120, 338, 1, () => { c.rotate(.3); palm('#d9a441', '#3f6f8f', { glove: 1, cuff: '#b9832a' }); }); at(426, 326, 1, () => { c.scale(-1, 1); c.rotate(.55); palm('#d9a441', '#3f6f8f', { glove: 1, cuff: '#b9832a', curl: .25 }); }); },
  register: () => { at(50, 40, 1, () => { c.rotate(.02); under(14, 6, 9, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#6b2e2a'; c.fillRect(-10, -10, 460, 316); }); for (const x of [0, 220]) form([[x, 0], [x + 220, 0], [x + 220, 296], [x, 296]], '#f1e8cd', { w: 1.6, pool: .6 }); line([[220, 0], [220, 296]], 3); for (let y = 54; y < 290; y += 30) line([[8, y], [432, y]], 1.1, '#7a8f9a', .7, false); for (const x of [90, 300, 372]) line([[x, 8], [x, 290]], 1.1, '#b06a5a', .6, false); letters('SHEET', 18, 24, 15, { w: 1.8 }); letters('CHANGED', 304, 24, 13, { w: 1.6 }); letters('WHAT', 112, 24, 15, { w: 1.8 }); [['5', '1991'], ['6', '1994'], ['7', '1998']].forEach(([a, b], i) => { const y = 62 + i * 30; letters(a, 40, y, 16, { w: 2, color: '#27406b' }); letters(b, 308, y - 2, 19, { w: 3, color: '#27406b' }); row(y + 10, 104, 100, .5); }); }); },
  clerk: () => { for (const [x, y, r, col] of [[60, 30, -.06, '#c9b184'], [72, 22, .04, '#b89a6a'], [66, 14, -.02, '#d5bf92']]) at(x, y, 1, () => { c.rotate(r); sheet(210, 150, col); line([[14, 24], [100, 24]], 2, INK, .5); }); form(quad(330, 40, 120, 76), '#4a4f58', { w: 2.2 }); form(quad(342, 50, 96, 56), '#6b2f7a', { w: 1.6, pool: 1.4 }); at(330, 350, 1, () => { c.rotate(-.06); palm('#a9714c', '#8a4a5a', { curl: .35 }); form([[-22, -150], [16, -150], [18, -112], [-24, -112]], '#8a5a2a', { w: 2 }); form(oval(-3, -156, 24, 20), '#a8702f', { s: 1, w: 2 }); }); at(130, 372, 1, () => { c.rotate(.25); palm('#a9714c', '#8a4a5a'); }); },
};
export const closeUp = (id, dpr = 1) => id === 'photo' ? paint(540, 380, dpr, 77, () => { oak(540, 380, 100); at(38, 12, 1, () => { c.rotate(.02); const k = dpr, own = c; sheet(462, 346, '#f6efdc'); const p = streetPhoto(true, k); use(own, k); c.drawImage(p, 16, 14, 430, 287); letters('OUR DAY, 1999', 231, 314, 18, { w: 2, color: '#2c4a7c', align: .5, slant: .2, smooth: 1, jit: 1 }); }); sun(540, 380); }) : paint(540, 380, dpr, 77, () => { oak(540, 380, 100); SCENE[id](); sun(540, 380); });

/* ---------- the detective, from above, and the last scene ---------- */
export const deskCorner = (dpr = 1) => paint(330, 300, dpr, 61, () => { // his cap, his moustache just below it, and his tea
  under(14, 8, 12, 'rgba(50,25,0,.5)', () => { c.fillStyle = '#8f8157'; trace(soft([[20, 300], [40, 190], [110, 160], [200, 160], [270, 190], [296, 300]])); c.fill(); }); form([[20, 310], [40, 194], [110, 160], [200, 160], [270, 194], [296, 310]], '#a4946a', { s: 1, w: 2.4, h: { ang: 1.4, gap: 9, from: .5 } });
  form([[96, 176], [156, 200], [216, 174], [206, 148], [106, 148]], '#a83f33', { s: 1, w: 2.2 }); for (const x of [84, 226]) form(oval(x, 112, 11, 18), '#c68f63', { s: 1, w: 1.8 });  form([[42, 58], [50, 34], [78, 34], [112, 14], [155, 24], [198, 14], [232, 34], [260, 34], [268, 58], [238, 52], [200, 50], [155, 44], [110, 50], [72, 52]], '#eceade', { s: 1, w: 1.8, h: { ang: .4, gap: 6, alpha: .4 } });
  form(oval(155, 24, 15, 18), '#d99a6c', { s: 1, w: 2 }); form([[92, 86], [110, 54], [155, 44], [202, 54], [220, 86], [190, 78], [120, 78]], '#5d6a52', { s: 1, w: 2.2 }); form(oval(156, 112, 72, 60, 14, .02), '#6f7d61', { s: 1, w: 2.6, h: { ang: .9, gap: 9, from: .5, alpha: .4 } }); for (const a of [-1.2, -.4, .4, 1.2]) line([[156, 110], [156 + Math.sin(a) * 62, 110 - Math.cos(a) * 50]], 1.5, INK, .6); form(oval(156, 108, 7, 6), '#5d6a52', { s: 1, w: 1.6 });
});
export const teacup = (cold, dpr = 1) => paint(150, 150, dpr, 62, () => { cup(72, 70, 1); if (cold) { form(oval(66, 72, 26, 24, 10, .05), '#6b4a34', { s: 1, w: 0 }); line([[52, 66], [70, 60], [84, 70]], 2, '#c9b79a', .7); } });
export const asphalt = (w, h, dpr = 1) => paint(w, h, dpr, 70, () => { c.fillStyle = '#6a6d6c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) wash(soft(oval(R(0, w), R(0, h), R(40, 160), R(30, 90), 9, .2)), pick(['#5b5e5e', '#7b7d78', '#6d6f70']), { alpha: .3, pool: .4 }); spatter(w / 2, h / 2, w / 2, h / 2, Math.min(2600, w * h / 160), '#c9c8bd', .6, 2.2); spatter(w / 2, h / 2, w / 2, h / 2, Math.min(1800, w * h / 240), '#2c2f30', .6, 2.4); sun(w, h); });
export const pipeHole = (dpr = 1) => paint(400, 400, dpr, 71, () => { c.fillStyle = '#6b4327'; c.fillRect(0, 0, 400, 400); for (let i = 0; i < 16; i++) wash(soft(oval(R(0, 400), R(0, 400), R(30, 90), R(20, 60), 9, .2)), pick(['#7d5233', '#5a371f', '#8a603c']), { alpha: .5 }); for (let i = 0; i < 26; i++) form(oval(R(10, 390), R(10, 390), R(4, 12), R(4, 9), 8, .2), pick(['#94866a', '#a08b68', '#5a4330']), { s: 1, w: 1.2, once: 1 }); form([[140, -10], [262, -10], [258, 410], [144, 410]], '#4f93b5', { w: 3.4, h: { ang: 1.55, gap: 8, from: .6, alpha: .5 } }); line([[168, 0], [166, 400]], 9, '#cfe8ee', .75, false); for (const y of [90, 300]) form([[130, y], [270, y - 2], [270, y + 34], [130, y + 36]], '#3f7f9f', { w: 2.6 }); const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, 'rgba(15,8,2,.75)'); g.addColorStop(.25, 'rgba(15,8,2,.1)'); g.addColorStop(1, 'rgba(15,8,2,0)'); c.fillStyle = g; c.fillRect(0, 0, 400, 400); });
export const leaderPicture = (dpr = 1) => paint(300, 260, dpr, 72, () => { // helmet from above, looking up the page
  form([[14, 262], [34, 170], [100, 140], [200, 140], [266, 170], [286, 262]], '#3f6f8f', { s: 1, w: 2.4 }); form([[96, 262], [104, 146], [126, 142], [122, 262]], '#e3843a', { w: 2 }); form([[204, 262], [196, 146], [174, 142], [178, 262]], '#e3843a', { w: 2 }); for (const x of [78, 222]) form(oval(x, 96, 10, 16), '#a9714c', { s: 1, w: 1.8 }); form(oval(150, 26, 13, 16), '#b27a52', { s: 1, w: 1.8 }); form([[78, 66], [104, 28], [150, 18], [196, 28], [222, 66], [150, 60]], '#c98e22', { s: 1, w: 2.2 }); form(oval(150, 92, 70, 62, 14, .01), '#eab32f', { s: 1, w: 2.6 }); for (const x of [-22, 0, 22]) line([[150 + x, 42], [150 + x * 1.15, 92], [150 + x, 142]], 3, '#a87418', .7); line([[112, 62], [126, 50]], 7, '#fff0b8', .8);
});
export const tapePicture = (dpr = 1) => paint(260, 150, dpr, 73, () => tape(190, 68, 1, 150));
export const squarePicture = (dpr = 1) => paint(120, 120, dpr, 74, () => { for (let i = 0; i < 4; i++) at(60, 60, 1, () => { c.rotate(i * Math.PI / 2); form([[-52, -52], [52, -52], [44, -43], [-44, -43]], '#f0c93a', { w: 1.8, once: 1 }); for (let x = -40; x < 40; x += 20) form([[x, -52], [x + 9, -52], [x + 3, -43], [x - 6, -43]], '#1f2530', { w: 0 }); }); line([[60, 34], [60, 86]], 2.4, RED, 1, false); line([[34, 60], [86, 60]], 2.4, RED, 1, false); });
