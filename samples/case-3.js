// Case 3: 2 a.m., station tea room. Charcoal and white chalk on brown paper, one lamp.
SCENES[3] = (W, H, wide) => {
  const page = c, cx = wide ? W * .5 : 400, s = wide ? 1 : 1.12, fy = wide ? 388 : H * .43, ty = wide ? 700 : H * .665;
  c.fillStyle = '#b1865a'; c.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 700; i++) line([[0, 0], [0, 0]].map(() => 0) && (() => { const x = R(0, W), y = R(0, H), l = R(5, 26), a = R(-.3, .3); return [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]]; })(), .7, pick(['#7c5530', '#d3a878', '#8f6840']), .35);
  const mask = (coarse) => { const t = document.createElement('canvas'); t.width = t.height = 512; const q = t.getContext('2d'), d = q.createImageData(512, 512); for (let i = 0; i < 262144; i++) { const n = rnd() + .35 * wave((i % 512) / 3 + ((i / 512 / 3) | 0) * 37); d.data[i * 4 + 3] = n < .1 ? 95 : n < .3 ? 185 : 255; } q.putImageData(d, 0, 0); c.save(); c.setTransform(coarse, 0, 0, coarse, 0, 0); c.globalCompositeOperation = 'destination-in'; c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, W * K / coarse, H * K / coarse); c.restore(); };
  const D = '#17110d', coal = (p, w = 4, a = .8, n = 3) => { for (let i = 0; i < n; i++) pen(hand(p, { smooth: true, shake: 1.6 }), w * R(.55, 1.05), D, a * R(.5, 1)); };
  const mass = (p, a = .8, ang = -1, gap = 6, w = 3.4) => { const q = soft(p, { shake: 3 }); c.save(); c.globalAlpha = a * .62; c.fillStyle = D; trace(q); c.fill(); c.restore(); hatch(q, { ang, gap, w, color: D, alpha: a * .8 }); return q; };
  const smudge = (x, y, r, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); blot(0, 0, r, D, a); c.restore(); };
  // dark layer
  const C = layer(W, H, K); c = C;
  c.save(); const v = c.createRadialGradient(cx, fy - 20, 150 * s, cx, fy + 60, wide ? 860 : 900); v.addColorStop(0, 'rgba(23,17,13,0)'); v.addColorStop(.4, 'rgba(23,17,13,.55)'); v.addColorStop(1, 'rgba(23,17,13,.92)'); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore();
  for (let i = 0; i < W * H / 5200; i++) { const x = R(-60, W), y = R(-40, ty), l = R(50, 190), far = Math.hypot((x - cx) / (wide ? 1.3 : 1), y - fy); if (far < 270 * s) continue; line([[x, y], [x + l * .55, y - l * .8]], R(2, 6), D, R(.1, .34), true, 3); }
  // windows on the platform side
  const wins = wide ? [[cx - 700, 130, 220, 330], [cx + 480, 130, 220, 330]] : [[34, H * .17, 170, 300], [596, H * .17, 170, 300]];
  for (const [x, y, w, h] of wins) { mass([[x, y], [x + w / 2, y - 6], [x + w, y], [x + w + 2, y + h], [x, y + h]], .8, 1.4, 9); for (const q of [[[x, y], [x + w, y]], [[x, y + h], [x + w, y + h]], [[x, y], [x, y + h]], [[x + w, y], [x + w, y + h]], [[x + w / 2, y], [x + w / 2, y + h]], [[x, y + h * .4], [x + w, y + h * .4]]]) coal(q, 7, .95); coal([[x - 14, y + h + 10], [x + w + 14, y + h + 10]], 9, .9); }
  // empty table and chairs
  if (wide) for (const [x, f] of [[cx - 470, 1], [cx + 480, -1]]) at(x, ty - 30, wide ? 1 : .7, () => { coal([[-60, -90], [-64, 40]], 7); coal([[10, -86], [14, 40]], 7); for (const y of [-86, -62, -38]) coal([[-62, y], [12, y + 3]], 6); coal([[-66, -8], [60, -4]], 9); coal([[58, -4], [60, 50]], 6); }, f < 0);
  // fan
  at(cx + (wide ? 250 : 180), wide ? 42 : H * .08, wide ? 1 : .8, () => { coal([[0, -60], [0, 0]], 6); for (const p of [[[-170, 26], [-90, 2], [-12, 0], [-90, 20]], [[170, 12], [90, -8], [12, 0], [90, 14]], [[-30, 44], [-8, 20], [6, 6], [10, 46]]]) mass(p, .8, .2, 6, 2.6); mass(oval(0, 2, 20, 12), 1); });
  // ---- the witness ----
  at(cx, fy, s, () => {
    const body = mass([[-330, 345], [-292, 246], [-206, 196], [-96, 160], [-50, 142], [50, 142], [100, 160], [214, 200], [298, 252], [334, 345]], .5, 1.1, 9, 4); coal(body.filter((_, i) => i % 6 === 0).slice(0, -14), 8, .95);
    mass([[-62, 84], [58, 84], [66, 160], [0, 204], [-70, 162]], .62, -.8, 6, 3); // neck in shadow
    coal([[-66, 138], [-98, 160], [-46, 224], [0, 196]], 7, 1); coal([[64, 138], [100, 162], [44, 226], [0, 196]], 7, 1); coal([[0, 198], [4, 340]], 5, .9); for (const y of [240, 292]) coal(oval(16, y, 5, 5), 3, 1);
    coal([[-190, 200], [-120, 262], [-52, 345]], 16, .75); coal([[-172, 194], [-100, 254], [-30, 345]], 5, .95); // bag strap
    coal([[-250, 262], [-232, 300], [-238, 345]], 5); coal([[240, 268], [226, 306], [234, 345]], 5); mass([[96, 262], [170, 266], [166, 330], [100, 326]], .4, .3, 7); // pocket
    // jaw, ears
    const face = [[-92, -52], [-97, -8], [-90, 40], [-70, 84], [-36, 116], [2, 124], [40, 114], [72, 82], [90, 38], [96, -10], [92, -54]]; coal(face, 6, 1);
    for (const f of [-1, 1]) { coal([[f * 95, -22], [f * 112, -32], [f * 116, -4], [f * 106, 28], [f * 92, 32]], 5, 1); coal([[f * 101, -16], [f * 107, -4], [f * 99, 14]], 3, .9); }
    c.save(); trace(soft(face)); c.clip(); smudge(-92, 30, 46, .5, 1.8); smudge(92, 20, 62, .75, 1.8); smudge(0, 122, 60, .5, .3); c.restore();
    hatch(soft([[42, -60], [92, -60], [94, 10], [70, 84], [40, 112], [56, 40]]), { ang: -.9, gap: 6, w: 2.4, color: D, alpha: .55 }); hatch(soft([[-92, -10], [-70, 6], [-58, 80], [-74, 84]]), { ang: -.9, gap: 7, w: 2, color: D, alpha: .5 });
    // stubble
    for (let i = 0; i < 330; i++) { const a = R(.3, 2.84), r = R(.72, .98), x = Math.cos(a) * 88 * r, y = 22 + Math.sin(a) * 98 * r; if (y > 62 || Math.abs(x) > 58) line([[x, y], [x + R(-1, 1), y + R(3, 6)]], 1.3, D, R(.3, .75), false, .2); }
    // hair, parted and flattened by the evening
    mass([[-100, -28], [-106, -82], [-84, -126], [-34, -150], [30, -150], [82, -126], [104, -80], [100, -30], [90, -58], [66, -88], [14, -98], [-36, -84], [-74, -68], [-90, -52]], 1, .5, 5, 4); for (let i = 0; i < 26; i++) { const t = i / 26; coal([[-44 + t * 8, -142 + t * 20], [20 + t * 50, -140 + t * 34], [92 - t * 8, -84 + t * 34]], 2.6, .7, 1); coal([[-50 - t * 6, -138 + t * 18], [-84, -112 + t * 34], [-98 + t * 4, -58 + t * 20]], 2.6, .7, 1); } coal([[-48, -92], [-30, -76], [-26, -62]], 3); coal([[-36, -92], [-18, -80], [-18, -66]], 2.4);
    // brows raised in the middle: worried, honest
    coal([[-72, -28], [-48, -40], [-20, -40]], 11, 1); coal([[74, -28], [50, -40], [22, -40]], 11, 1); coal([[-10, -46], [-7, -36]], 2.4, .7); coal([[9, -46], [7, -36]], 2.4, .7); for (const y of [-58, -68]) coal([[-40, y], [0, y - 5], [44, y]], 2, .55, 2);
    for (const f of [-1, 1]) { // eyes
      const x = f * 43; smudge(x, -14, 34, .5, .62); coal([[x - 25, -4], [x - 10, -17], [x + 10, -17], [x + 25, -4]], 5.5, 1); coal([[x - 22, -2], [x, 6], [x + 22, -2]], 2.4, .9, 2); coal([[x - 24, -18], [x, -27], [x + 24, -18]], 2.6, .8, 2);
      c.save(); c.fillStyle = D; c.beginPath(); c.ellipse(x + 1, -6, 8.6, 9.4, 0, 0, TAU); c.fill(); c.restore(); coal([[x - 23, 12], [x - 2, 20], [x + 20, 13]], 3, .65, 2); smudge(x, 14, 24, .32, .4); }
    coal([[14, -26], [16, 6], [24, 34], [20, 46], [6, 50]], 4.4, .9); coal([[-14, 36], [-22, 42], [-16, 50], [-4, 50]], 3.6, .9); smudge(4, 58, 26, .7, .42); hatch(soft([[8, -20], [18, 6], [26, 38], [10, 44]]), { ang: -1, gap: 4, w: 2, color: D, alpha: .7 });
    coal([[-34, 82], [-14, 77], [0, 80], [16, 77], [36, 84]], 5.5, 1); coal([[-22, 92], [2, 97], [24, 92]], 2.8, .7, 2); smudge(2, 101, 24, .5, .35); coal([[-36, 48], [-50, 68], [-50, 84]], 3, .75); coal([[38, 48], [52, 68], [52, 84]], 3, .75);
  });
  // table edge and top
  const tb = mass([[-20, ty], [W * .3, ty - 6], [W * .7, ty - 5], [W + 20, ty], [W + 20, H + 20], [-20, H + 20]], .3, .02, 12, 4); coal([[-20, ty], [W * .5, ty - 5], [W + 20, ty]], 9, 1); for (let i = 0; i < 12; i++) coal([[cx + (i - 6) * 70, ty + 8], [cx + (i - 6) * 210, H]], 2.4, .45, 1);
  // his hands round the glass
  const hy = ty + (wide ? 34 : 60); at(cx, hy, s, () => {
    for (const f of [-1, 1]) at(0, 0, 1, () => { mass([[-330, -60], [-250, -34], [-130, -6], [-112, 34], [-160, 52], [-300, 40], [-380, 14]], .4, .4, 7, 4); coal([[-300, 40], [-160, 54], [-112, 36], [-126, -4], [-260, -36]], 6, 1); coal([[-134, -8], [-122, 14], [-130, 44]], 5, 1); // sleeve
      const hd = [[-124, -2], [-88, -22], [-56, -28], [-34, -20], [-28, 2], [-32, 30], [-58, 44], [-96, 42], [-122, 36]]; coal(hd.concat([hd[0]]), 5, 1); for (let i = 0; i < 4; i++) coal([[-72, -18 + i * 15], [-50, -20 + i * 15], [-30, -13 + i * 14]], 3.4, .95); smudge(-84, 34, 34, .45, .5); hatch(soft(hd), { ang: .9, gap: 8, w: 2, color: D, alpha: .4 }); }, f > 0);
    coal([[-32, -70], [-26, 52], [26, 52], [32, -70]], 5, 1); coal(oval(0, -70, 32, 8).concat([[32, -70]]), 3.6, .9); mass([[-30, -34], [30, -34], [25, 50], [-25, 50]], .6, 1.4, 5); coal([[12, -20], [26, -72], [44, -118]], 4, 1); mass(oval(46, -122, 7, 11), .7); smudge(0, 60, 100, .5, .22);
  });
  // lamp
  const ly = wide ? 118 : H * .165; at(cx, ly, s, () => { coal([[0, -400], [0, -58]], 5, 1); mass([[-16, -58], [16, -58], [32, -34], [96, 2], [-96, 2], [-32, -34]], 1, .6, 5); coal([[-98, 3], [0, 8], [98, 3]], 7, 1); });
  mask(1); c = page; c.drawImage(C.canvas, 0, 0, W, H);
  // chalk layer
  const Q = layer(W, H, K); c = Q; const ch = (p, w = 4, a = .8, col = '#fff1cf') => { for (let i = 0; i < 2; i++) pen(hand(p, { smooth: true, shake: 1.5 }), w * R(.6, 1.05), col, a * R(.6, 1)); };
  c.save(); const lg = c.createLinearGradient(0, ly, 0, ty + 60); lg.addColorStop(0, 'rgba(255,196,96,.62)'); lg.addColorStop(1, 'rgba(255,190,96,.05)'); c.fillStyle = lg; c.filter = `blur(${22 * K}px)`; trace([[cx - 74 * s, ly + 4], [cx + 74 * s, ly + 4], [cx + 390 * s, ty + 90], [cx - 390 * s, ty + 90]]); c.fill(); c.restore(); c.save(); c.translate(cx, ty + 40); c.scale(1, .2); blot(0, 0, 430 * s, '#ffcf83', .5); c.restore();
  at(cx, ly, s, () => { ch([[-78, 9], [0, 15], [78, 9]], 9, 1, '#ffd98a'); blot(0, 20, 60, '#ffe9b0', .9); });
  at(cx, fy, s, () => {
    for (const [x, y, rx, ry, a] of [[-10, -60, 60, 17, .34], [-52, 28, 26, 16, .34], [48, 28, 20, 13, .2], [-2, 20, 9, 34, .55], [0, 42, 13, 9, .6], [-4, 108, 24, 9, .4]]) { c.save(); c.translate(x, y); c.scale(1, ry / rx); blot(0, 0, rx * 1.3, '#ffe3b4', a); c.restore(); hatch(soft(oval(x, y, rx, ry)), { ang: -.6, gap: 6, w: 2, color: '#ffe9c4', alpha: .36 }); }
    for (const f of [-1, 1]) { ch([[f * 43 - 17, -5], [f * 43 - 11, -8]], 4, .9); ch([[f * 43 + 13, -7], [f * 43 + 18, -4]], 3.4, .85); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(f * 43 - 2, -10, 2.7, 0, TAU); c.fill(); }
    ch([[-96, -118], [-50, -144], [20, -146]], 3, .6); ch([[-270, 242], [-190, 200], [-110, 172]], 6, .75); ch([[270, 246], [200, 206], [120, 176]], 6, .6); ch([[-92, 164], [-48, 218]], 4, .8); ch([[92, 166], [48, 218]], 4, .7); ch([[-15, 91], [4, 90], [18, 89]], 3, .55); });
  at(cx, hy, s, () => { for (const f of [-1, 1]) { c.save(); trace(soft([[f * 120, -2], [f * 88, -20], [f * 56, -26], [f * 36, -18], [f * 32, 26], [f * 58, 40], [f * 96, 38]])); c.clip(); blot(f * 74, -2, 70, '#ffd9a0', .55); c.restore(); for (let i = 0; i < 4; i++) ch([[f * 68, -14 + i * 15], [f * 50, -15 + i * 15], [f * 36, -10 + i * 14]], 3, .7); } c.save(); trace([[-27, -32], [27, -32], [23, 48], [-23, 48]]); c.fillStyle = 'rgba(196,98,34,.85)'; c.fill(); c.restore(); ch([[30, -66], [25, 46]], 3, .7); ch([[-22, -60], [-20, 40]], 4, .95); ch([[-30, -72], [0, -79], [30, -72]], 3, .95); ch([[-110, -10], [-80, -22], [-52, -26]], 5, .8); ch([[110, -10], [80, -22], [52, -26]], 5, .7); hatch(soft(oval(-78, 0, 34, 14)), { gap: 6, w: 2.2, color: '#ffe9c6', alpha: .5 }); hatch(soft(oval(78, 0, 34, 14)), { gap: 6, w: 2.2, color: '#ffe9c6', alpha: .4 }); for (let i = 0; i < 4; i++) ch([[-12 + i * 8, -84], [-22 + i * 10, -112], [-4 + i * 7, -140], [-14 + i * 12, -172]], 4, .22); });
  for (const [x, y, w, h] of wins) { for (let i = 0; i < 9; i++) ch([[x + R(10, w - 10), y + R(10, h * .6)], [x + R(10, w - 10), y + R(h * .5, h - 10)]], 1.4, .16, '#cfd8df'); ch([[x + 24, y + h * .72], [x + w - 24, y + h * .7]], 3, .5, '#cfd8df'); ch([[x + 24, y + h * .78], [x + w - 24, y + h * .77]], 2, .4, '#cfd8df'); blot(x + w * .72, y + h * .27, 20, '#f2ce8a', .7); }
  // clock on the wall
  const ck = wide ? [cx - 330, 170, 46] : [cx - 150, H * .245, 38]; blot(ck[0], ck[1], ck[2] * 1.15, '#e9d3a8', .55); ch(oval(ck[0], ck[1], ck[2], ck[2], 14, .01).concat([[ck[0] + ck[2], ck[1]]]), 4, .9);
  mask(1); c = page; c.drawImage(Q.canvas, 0, 0, W, H);
  coal([[ck[0], ck[1]], [ck[0] + ck[2] * .42, ck[1] - ck[2] * .26]], 6, 1); coal([[ck[0], ck[1]], [ck[0] + 1, ck[1] - ck[2] * .76]], 4, 1);
  // what was said, torn onto strips
  const strip = (x, y, w, t, rot, h = 34, dark) => at(x, y, 1, () => { c.rotate(rot); const e = [[0, 0]]; for (let a = 14; a < w; a += 14) e.push([a, R(-3, 3)]); e.push([w, 0], [w + 6, h], [w - 2, h * 2]); for (let a = w - 14; a > 0; a -= 14) e.push([a, h * 2 + R(-3, 3)]); e.push([0, h * 2], [-6, h]); under(10, 3, 7, 'rgba(0,0,0,.75)', () => { c.fillStyle = dark ? '#cfa877' : '#ecd8ae'; trace(hand(e, { closed: true, shake: 1 })); c.fill(); }); letters(t, w / 2, h * .5, h, { w: h * .115, color: D, align: .5, smooth: 1, jit: 2, slant: .12, shake: 1, track: .22 }); });
  if (wide) { strip(cx - 730, 752, 520, 'I TOLD HIM AT THE GATE', -.05, 29); strip(cx + 235, 742, 450, 'MY BUS WAS LEAVING', .045, 29, 1); }
  else { strip(36, H * .79, 560, 'I TOLD HIM AT THE GATE', -.04, 31); strip(240, H * .875, 500, 'MY BUS WAS LEAVING', .03, 31, 1); }
  grain(W, H, .3);
};
