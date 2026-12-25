// Case 2: noon, a drawing table seen from above. Blue plan, tracing film, red pencil, brass.
// Plan scale: 12 units to 1 m. Road was 5.8 m wide, later 3.0 m wider on the east (right).
function townPlan(ink, now) {
  const L = (p, w = 1.5, a = .95) => pen(hand(p, { shake: .35 }), w, ink, a, false), east = now ? 506 : 470;
  L([[400, 0], [400, 248]], 2.2); L([[400, 300], [400, 620]], 2.2); L([[east, 0], [east, 380]], 2.2); L([[east, 428], [east, 620]], 2.2);
  L([[0, 248], [400, 248]], 1.8); L([[0, 300], [400, 300]], 1.8); L([[east, 380], [900, 380]], 1.8); L([[east, 428], [900, 428]], 1.8);
  for (let y = 12; y < 610; y += 34) L([[(400 + east) / 2, y], [(400 + east) / 2, y + 17]], .9, .6);
  const homes = [[60, 40, 120, 80], [220, 60, 90, 130], [60, 150, 110, 70], [70, 340, 150, 90], [260, 330, 80, 100], [90, 470, 110, 90], [250, 480, 100, 100], [620, 50, 130, 90], [780, 70, 80, 120], [610, 190, 90, 110], [740, 230, 120, 90], [600, 470, 120, 100], [770, 460, 90, 130]];
  homes.forEach(([x, y, w, h], i) => { if (!now && i % 4 === 1) return; const p = hand([[x, y], [x + w, y], [x + w, y + h * .6], [x + w * .7, y + h * .6], [x + w * .7, y + h], [x, y + h]], { closed: true, shake: .4 }); pen(p.concat([p[0]]), 2, ink, .95, false); hatch(p, { ang: -.78, gap: now ? 9 : 7, w: .8, color: ink, alpha: .6 }); });
  for (const [x, y, r] of [[350, 40, 20], [355, 215, 16], [565, 120, 19], [375, 470, 17], [560, 560, 22], [350, 575, 18], [880, 350, 16], [30, 320, 14], [560, 30, 14]]) { const p = soft(oval(x, y, r, r, 12, .12), { shake: 1 }); pen(p, 1.2, ink, .9, false); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; L([[x, y], [x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8]], .7, .7); } }
  // milestone: the same small stone on both sheets
  pen(hand([[552, 306], [552, 294], [558, 288], [564, 294], [564, 306], [552, 306]], { shake: .2 }), 1.8, ink, 1, false); letters('MILESTONE', 574, 292, 10, { w: 1.1, color: ink });
  letters('SCHOOL LANE', 210, 268, 13, { w: 1.2, color: ink }); letters('WELL ROAD', 640, 398, 13, { w: 1.2, color: ink });
  c.save(); c.translate(now ? 440 : 424, 214); c.rotate(-Math.PI / 2); letters('TEMPLE ROAD', 0, 0, 14, { w: 1.3, color: ink }); c.restore();
}
function sheet(w, h, color, alpha, sh = 14) { const p = hand([[0, 0], [w, 0], [w, h], [0, h]], { closed: true, shake: .8 }); under(sh, 5, 8, 'rgba(60,30,5,.5)', () => { c.globalAlpha = alpha; c.fillStyle = color; trace(p); c.fill(); }); return p; }
function weight(x, y, r) { under(14, 8, 11, 'rgba(50,25,0,.65)', () => { c.fillStyle = '#a87427'; trace(soft(oval(x, y, r, r, 16, .006), { shake: .3 })); c.fill(); });
  for (const [q, a, b] of [[1, '#f6dc92', '#8a5a1a'], [.78, '#a26c22', '#f4d687'], [.42, '#fbeab0', '#a06a20']]) { const g = c.createLinearGradient(x - r * q, y - r * q, x + r * q, y + r * q); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.fill(); pen(soft(oval(x, y, r * q, r * q, 14, .004), { shake: .3 }), 1, '#54330c', .7, false); }
  for (let i = 0; i < 26; i++) { const a = R(3.4, 5), q = r * R(.5, .95); line([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a + .2) * q, y + Math.sin(a + .2) * q]], .7, '#fff6d0', .6, true, .2); } }
SCENES[2] = (W, H, wide) => {
  // oak planks in sunlight
  c.fillStyle = '#d9a868'; c.fillRect(0, 0, W, H);
  for (let y = -10; y < H; y += 118) { wash(hand([[-10, y], [W + 10, y], [W + 10, y + 118], [-10, y + 118]], { closed: true, shake: 1 }), pick(['#dfae6d', '#d29c59', '#e4b87a', '#cf9b5d']), { pool: .4 }); for (let i = 0; i < 26; i++) { const x = R(-100, W), a = y + R(6, 112); line([[x, a], [x + 90, a + R(-3, 3)], [x + R(180, 420), a + R(-4, 4)]], R(.7, 1.8), '#8a5624', R(.15, .45)); } line([[-10, y], [W * .5, y + 1], [W + 10, y]], 3, '#5e3714', .85, false); }
  const cx = W / 2, s = wide ? 1.1 : .8;
  // today's plan: white on blue
  at(cx - (wide ? 590 : 372), wide ? 88 : H * .375, s, () => {
    c.rotate(wide ? -.025 : -.02); const p = sheet(930, 650, '#1f5a92', 1); wash(p, '#1d568e', { pool: .7, off: 0 }); c.save(); trace(p); c.clip();
    for (const x of [232, 465, 698]) { blot(x, 325, 16, '#8fc0de', .25); line([[x, 0], [x, 650]], 1.3, '#bcd9e8', .35, false); } line([[0, 325], [930, 325]], 1.3, '#bcd9e8', .35, false);
    c.translate(15, 15); c.fillStyle = 'rgba(190,222,240,.13)'; c.fillRect(400, 0, 106, 620); townPlan('#e8f3f4', true); c.restore();
    for (const y of [130, 215, 480]) { const q = soft(oval(545, y, 13, 12, 9, .12)); wash(q, '#12304f', { pool: .5 }); pen(q, 1.8, '#f2f7f2', .9); }
    letters('THE TOWN TODAY', 34, 612, 17, { w: 1.8, color: '#eef6f5' });
  });
  // tracing film: old plan, a little crooked and out of place
  at(cx - (wide ? 380 : 350), wide ? 62 : H * .175, s * .98, () => {
    c.rotate(wide ? .055 : .07); const p = sheet(930, 650, '#f3f1df', .56, 18); c.save(); trace(p); c.clip();
    for (let i = 0; i < 9; i++) wash(soft(oval(R(0, 930), R(0, 650), R(90, 230), R(40, 120), 10, .2)), pick(['#fffdf0', '#d8d8c2']), { alpha: .13, pool: .3 });
    c.save(); c.translate(15, 15); townPlan('#1f2530', false);
    // red pencil: a dashed line and its distance
    for (let y = 4; y < 610; y += 26) line([[494, y], [494.5, y + 16]], 3, '#c8321f', .85, false, .6);
    line([[470, 344], [494, 344]], 1.6, '#c8321f', .95, false, .3); letters('2.0', 502, 334, 15, { w: 2, color: '#c8321f', jit: 1 }); line([[620, 325], [590, 350], [540, 345]], 1.6, '#c8321f', .8);
    c.restore();
    c.fillStyle = 'rgba(243,241,223,.75)'; c.fillRect(652, 520, 262, 116); pen(hand([[652, 520], [914, 520], [914, 636], [652, 636], [652, 520]], { shake: .4 }), 1.8, '#1f2530', 1, false); line([[652, 566], [914, 566]], 1.2, '#1f2530', 1, false, .3);
    letters('SHEET 7', 668, 534, 20, { w: 2 }); letters('1998', 846, 534, 20, { w: 2, }); line([[672, 612], [690, 584], [700, 614], [716, 594], [728, 610], [750, 598], [790, 606]], 1.8, '#1d3a78', .9);
    c.save(); c.translate(846, 598); c.rotate(-.2); pen(soft(oval(0, 0, 34, 33, 14, .015)), 2.6, '#8e2f63', .75, false); pen(soft(oval(0, 0, 25, 24, 14, .015)), 1.2, '#8e2f63', .7, false); letters('OK', 0, -8, 16, { w: 2.4, color: '#8e2f63', align: .5, alpha: .8 }); c.restore();
    c.restore(); // sheen and turned corner
    c.save(); trace(p); c.clip(); const g = c.createLinearGradient(0, 0, 930, 650); g.addColorStop(.2, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(.36, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 930, 650); c.restore();
    under(9, -4, 5, 'rgba(40,25,5,.5)', () => { c.fillStyle = '#faf8ea'; trace(hand([[930, 70], [858, 0], [868, 40], [880, 60]], { closed: true, smooth: false, shake: .6 })); c.fill(); }); pen(p.concat([p[0]]), 1, '#8b8a72', .7, false);
  });
  // wedding photo
  const ph = wide ? [cx - 760 + 20, 560, 1.05] : [50, H * .755, 1.55]; at(...ph, () => {
    c.rotate(-.1); under(10, 5, 7, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#f6efdc'; trace(hand([[0, 0], [236, 0], [236, 182], [0, 182]], { closed: true, shake: .7 })); c.fill(); });
    c.save(); c.beginPath(); c.rect(13, 12, 210, 142); c.clip(); c.fillStyle = '#d8b98a'; c.fillRect(13, 12, 210, 142); const T = '#4a3018';
    wash(hand([[10, 88], [226, 82], [226, 160], [10, 160]], { closed: true }), '#b48f5e', { pool: .8 }); wash(hand([[60, 160], [112, 86], [126, 86], [142, 160]], { closed: true }), '#d9c3a0', { pool: .5 });
    for (const [x, y, r] of [[34, 60, 32], [196, 56, 34], [168, 70, 20]]) { form(oval(x, y, r, r * .85, 9, .15), '#8b6a40', { s: 1, w: 1, ink: T, once: 1 }); line([[x, y + r * .5], [x + 1, y + r * .85 + 14]], 4, T); }
    form([[184, 122], [184, 100], [191, 93], [198, 100], [198, 122]], '#efe2c6', { w: 1.5, ink: T, once: 1 });
    form([[78, 146], [82, 104], [94, 98], [104, 106], [108, 146]], '#3e2b1b', { s: 1, w: 1.3, ink: T }); form(oval(93, 88, 8, 10), '#b98a5a', { s: 1, w: 1.2, ink: T }); form([[84, 84], [88, 76], [100, 77], [102, 85], [94, 81]], T, { s: 1, w: 0 }); line([[89, 91], [93, 94], [97, 91]], 1, T);
    form([[106, 146], [110, 106], [120, 100], [131, 108], [142, 148]], '#f4ead2', { s: 1, w: 1.3, ink: T }); form(oval(120, 90, 7.5, 9.5), '#c4986a', { s: 1, w: 1.2, ink: T }); form([[108, 116], [110, 84], [121, 77], [131, 86], [135, 118], [128, 92], [114, 91]], '#fbf4e2', { s: 1, w: 1, ink: T }); line([[116, 92], [120, 96], [124, 92]], 1, T); spatter(112, 122, 6, 5, 16, '#7a4a28', .9, 3); c.restore();
    letters('OUR DAY, 1999', 118, 162, 11, { w: 1.3, color: '#2c4a7c', align: .5, slant: .2, smooth: 1, jit: 1 });
  });
  // ruler, pencil, tape, weights
  at(...(wide ? [cx + 300, 842, 1, ] : [250, H * .945, 1.1]), () => { c.rotate(-.04); under(8, 4, 6, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#f0dfae'; trace(hand([[0, 0], [470, 0], [470, 42], [0, 42]], { closed: true, shake: .5 })); c.fill(); }); for (let i = 0; i <= 45; i++) line([[8 + i * 10, 1], [8 + i * 10, i % 5 ? 9 : 17]], 1, INK, .9, false, .1); for (let i = 0; i < 10; i++) letters(String(i), 10 + i * 50, 22, 11, { w: 1.2 }); });
  at(...(wide ? [cx + 540, 640, 1] : [520, H * .84, 1.05]), () => { c.rotate(-.62); under(7, 6, 8, 'rgba(50,25,0,.55)', () => { c.fillStyle = '#b52a1c'; c.fillRect(0, 0, 230, 17); }); form([[0, 0], [230, 0], [230, 6], [0, 6]], '#de5038', { w: 0 }); form([[230, 0], [262, 8], [230, 17]], '#ecca92', { w: 1.2 }); form([[251, 5.5], [264, 8.5], [251, 12]], '#c8321f', { w: .8 }); line([[0, 0], [230, 0]], 1.2); line([[0, 17], [230, 17]], 1.6); form(quad(-12, 0, 14, 17, .5), '#d9b04a', { w: 1.3 }); });
  if (wide) { weight(cx - 555, 108, 38); weight(cx + 508, 142, 38); weight(cx - 395, 690, 34); } else { weight(60, H * .165, 32); weight(716, H * .245, 32); weight(716, H * .67, 30); }
  at(...(wide ? [cx + 690, 420, 1] : [640, H * .095, 1.15]), () => { under(12, 8, 10, 'rgba(50,25,0,.6)', () => { c.fillStyle = '#d9a21f'; trace(hand(oval(0, 0, 62, 58, 9, .02), { closed: true, smooth: true })); c.fill(); }); form(oval(0, 0, 62, 58, 9, .02), '#e3ad2a', { s: 1, w: 2.2 }); form(oval(0, 0, 34, 32), '#2b2b2b', { s: 1, w: 1.5 }); letters('5 M', 0, -9, 18, { w: 2.2, color: '#f1d079', align: .5 }); form([[-54, 40], [-150, 52], [-150, 66], [-46, 56]], '#f4e08a', { w: 1.4 }); for (let i = 0; i < 9; i++) line([[-60 - i * 10, 43 + i], [-60 - i * 10, 49 + i]], 1); });
  // leaf shadows from the window
  const top = c, L = layer(W, H, K * .25); c = L; c.fillStyle = '#6b4a68'; const spray = (x, y, r, z) => at(x, y, z, () => { c.rotate(r); c.lineWidth = 5; c.strokeStyle = '#6b4a68'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(150, -30, 330, 20); c.stroke(); for (let i = 1; i < 11; i++) for (const f of [-1, 1]) { const t = i / 11, q = 330 * t, b = -60 * t * (1 - t) + 20 * t * t; c.save(); c.translate(q, b); c.rotate(f * R(.7, 1.05)); const l = 78 - 40 * Math.abs(t - .4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -17, l, 0); c.quadraticCurveTo(l * .45, 17, 0, 0); c.fill(); c.restore(); } });
  spray(-30, -10, .45, 1.15); spray(150, -40, .95, .9); spray(-40, 150, .1, .9); spray(W + 30, H * .55, 2.7, 1); spray(W + 20, H * .8, 3.3, .9);
  c = top; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .3; c.filter = `blur(${3 * K}px)`; c.drawImage(L.canvas, 0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(W, 0, 0, H); g.addColorStop(0, 'rgba(255,248,205,.75)'); g.addColorStop(1, 'rgba(120,70,20,.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); grain(W, H, .2);
};
