import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { HAND } from '../../shared/hand.js';
import { corner } from './corner.js';
import { play } from './noises.js';

const TREES = [{ kind: 'tree', x: -300, y: 6, h: 60 }, { kind: 'tree', x: -300, y: 262, h: 54 }, { kind: 'tree', x: -190, y: 336, h: 62 }, { kind: 'bench', x: -113, y: 238 }];
const BAND = [{ kind: 'man', x: 92, y: 236, coat: '#c93a4c', prop: 'tuba', skin: '#8a5533' }, { kind: 'man', x: 140, y: 270, coat: '#c93a4c', prop: 'horn' }, { kind: 'man', x: 82, y: 302, coat: '#c93a4c', prop: 'drum', skin: '#c98d5c' }, { kind: 'man', x: 156, y: 222, coat: '#c93a4c', prop: 'horn', skin: '#a0673c' }];
const OLD = { kind: 'man', x: -113, y: 246, coat: '#7d8a5a', hat: 'white', sit: 1, skin: '#b57f58' }, LADY = { kind: 'man', x: 262, y: 34, coat: '#c94f7c', skin: '#c98d5c' };
// The corner in spring, while the job goes on. n: which of the six moments. waving: who calls.
export function spring(n, choices, waving = true) {
  const w = i => waving && i === n; const items = [...TREES, { kind: 'flowers', x: -20, y: 290 }, ...BAND, { ...OLD, wave: w(1) }, LADY, { kind: 'man', x: 36, y: 118, coat: '#24617a', hat: 'helmet', prop: 'paper', skin: '#8a5533', wave: w(0) }, { kind: 'man', x: 252, y: 100, coat: '#e8785a', hat: 'helmet', prop: 'can', wave: w(2) }, { kind: 'cone', x: 30, y: 156 }];
  const deep = n === 3 ? -236 : -40; items.push({ kind: 'man', x: deep, y: n === 5 ? 58 : 104, coat: '#f58a1f', hat: 'helmet', prop: 'spade', wave: w(3) || w(5) }); if (n >= 3) items.push({ kind: 'digger', x: n === 3 ? -160 : -150, y: 104 }); if (n > 0) items.push({ kind: 'bar', x: -104, y: 148, w: 124 }, { kind: 'heap', x: -128, y: 66 }); if (n >= 4) items.push({ kind: 'man', x: 106, y: -238, coat: '#24617a', hat: 'helmet', wave: w(4) }, { kind: 'man', x: 78, y: -262, coat: '#7a4f86', hat: 'helmet', skin: '#c98d5c' });
  return { festival: 1, marks: n < 2 ? 1 : n === 2 ? 0.12 : choices.marks === 'care' ? 1 : 0.12, hole: n > 0, square: n > 3 && choices.spot === 'care', items };
}
export const lit = choices => ({ festival: 1, patch: 1, square: choices.spot === 'care', marks: choices.marks === 'care' ? 1 : 0, items: [...TREES, { kind: 'flowers', x: -20, y: 290 }, ...BAND, OLD, LADY, { kind: 'lamp', x: 26, y: 62, on: 1 }, { kind: 'man', x: 60, y: 118, coat: '#24617a', hat: 'helmet', skin: '#8a5533' }, { kind: 'man', x: -20, y: 160, coat: '#f58a1f', hat: 'helmet' }] });
// The same corner in autumn. end: near, dry or flood.
export function autumn(end, choices, grey = 1) {
  const items = [...TREES, OLD, { kind: 'lamp', x: 26, y: 62 }, { kind: 'man', x: 150, y: 250, coat: '#5a5f5a', prop: 'horn' }, { kind: 'man', x: -150, y: 164, coat: '#8d6f4a', hat: 'white', prop: 'umbrella', skin: '#dba87c' }];
  if (end === 'near') items.push({ kind: 'bar', x: -104, y: 148, w: 124 }, { kind: 'digger', x: -160, y: 104 }, { kind: 'cone', x: 34, y: 154 }); if (end === 'dry') items.push(...[0, 1, 2].map(i => ({ kind: 'man', x: 232 + i * 34, y: 40, coat: ['#c94f7c', '#24617a', '#7d8a5a'][i], hat: i === 1 ? 'white' : 'cap', prop: 'bucket', sad: 1 })), { kind: 'cone', x: -40, y: 150 }); if (end === 'flood') items.push({ kind: 'jet', x: -40, y: 104 }, { kind: 'cone', x: 50, y: 160 });
  return { grey, later: 1, patch: 1, square: choices.spot === 'care', marks: choices.marks === 'care' ? 0.8 : 0, water: end === 'flood' ? 1 : 0, items };
}

// The turning table. look() gives what to paint, spots: [{ id, at: [x, y], node }] are buttons that follow the corner round.
export function stage({ look, spots = [], turn = 0, onTurn = () => {}, hand = true }) {
  const canvas = el('canvas', {}), pointer = el('div', { class: 'hand', 'aria-hidden': 'true', svg: HAND }), table = el('div', { class: 'table', role: 'slider', tabindex: 0, 'aria-label': 'The corner. Left and right arrow keys turn it', 'aria-valuemin': 0, 'aria-valuemax': 360 }, canvas);
  const go = d => { target = angle + d; still(); play.creak(); }, node = el('div', { class: 'stage' }, table, spots.map(s => s.node), el('button', { class: 'round left', 'aria-label': 'Turn left', onclick: () => go(-Math.PI / 4) }, el('span', {}, '\u21BB')), el('button', { class: 'round right', 'aria-label': 'Turn right', onclick: () => go(Math.PI / 4) }, el('span', {}, '\u21BA')), pointer), world = corner(canvas);
  let angle = turn, target = null, v = 0, grip = null, frame = 0, timer, over = false, was = 0, last = 0, creak = 0, seen = null, drawn = 0; const t0 = performance.now();
  spots.forEach(s => s.node.classList.add('away'));
  const visible = () => spots.filter(s => !world.hidden(...s.at));
  function paint(now) {
    world.draw(angle, look(), settings.calm ? 0 : (now - t0) / 1000); const show = visible(), w = canvas.clientWidth;
    for (const s of spots) { const [x, y] = world.at(...s.at, s.z ?? 100), on = show.includes(s) && x > 10 && x < w - 10; s.node.style.transform = `translate(${Math.min(w - s.node.offsetWidth / 2 - 4, Math.max(s.node.offsetWidth / 2 + 4, x))}px, ${y}px) translate(-50%, -100%)`; s.node.style.zIndex = Math.round(y); s.node.classList.toggle('away', !on); s.node.inert = !on; }
    // two signs never lie on each other
    const lying = []; for (const s of show) { if (!s.node.offsetWidth) continue; let r = s.node.getBoundingClientRect(), up = 0; for (let k = 0; k < 4; k++) { const hit = lying.find(q => r.left < q.right && q.left < r.right && r.top - up < q.bottom && q.top < r.bottom - up); if (!hit) break; up += r.bottom - up - hit.top + 4; } if (up) s.node.style.transform += ` translateY(${-up}px)`; lying.push({ left: r.left, right: r.right, top: r.top - up, bottom: r.bottom - up }); }
    const key = show.map(s => s.id).join(); if (key !== seen) { seen = key; onTurn(show.map(s => s.id), angle); } table.setAttribute('aria-valuenow', Math.round(((angle * 180 / Math.PI) % 360 + 360) % 360));
  }
  const loop = now => { const dt = Math.min(0.05, (now - was) / 1000); was = now; if (target !== null) { angle += (target - angle) * Math.min(1, dt * 8); if (settings.calm || Math.abs(target - angle) < 0.004) { angle = target; target = null; } } else if (!grip && Math.abs(v) > 0.02) { angle += v * dt; v *= Math.exp(-3.2 * dt); } if (target !== null || grip || Math.abs(v) > 0.02 || now - drawn > 38) { drawn = now; paint(now); } if (!over) frame = requestAnimationFrame(loop); };
  table.addEventListener('pointerdown', e => { table.setPointerCapture(e.pointerId); grip = [e.clientX, angle]; v = 0; target = null; last = performance.now(); still(); });
  table.addEventListener('pointermove', e => { if (!grip) return; const n = grip[1] - (e.clientX - grip[0]) / canvas.clientWidth * 3.6, now = performance.now(); if (now > last) v = v * 0.5 + 0.5 * (n - angle) / ((now - last) / 1000); creak += Math.abs(n - angle); if (creak > 0.25) { creak = 0; play.creak(); } angle = n; last = now; });
  const drop = () => { if (!grip) return; grip = null; if (settings.calm || performance.now() - last > 80) v = 0; v = Math.max(-5, Math.min(5, v)); }; table.addEventListener('pointerup', drop); table.addEventListener('pointercancel', drop); table.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d * Math.PI / 8); } });
  // The hand pulls the table, or taps the first sign that can be seen.
  const point = () => { if (over || !hand) return; const s = visible().find(q => !q.done?.()), r = node.getBoundingClientRect(); pointer.className = 'hand show'; if (s) { const q = s.node.getBoundingClientRect(); pointer.style.left = `${q.left - r.left + q.width / 2 - 8}px`; pointer.style.top = `${q.top - r.top + q.height / 2}px`; pointer.classList.add('tapping'); } else { pointer.style.left = '58%'; pointer.style.top = '66%'; pointer.classList.add('pulling'); } };
  const still = (ms = 5000) => { pointer.className = 'hand'; clearTimeout(timer); timer = setTimeout(point, ms); }; node.addEventListener('pointerdown', () => still());
  const watch = new ResizeObserver(() => { const w = node.clientWidth, h = node.clientHeight; if (w && h) { world.size(w, h, Math.min(2, devicePixelRatio || 1)); paint(performance.now()); } });
  return { node, start(ms = 900) { was = performance.now(); watch.observe(node); frame = requestAnimationFrame(loop); still(ms); }, stop() { over = true; cancelAnimationFrame(frame); clearTimeout(timer); watch.disconnect(); }, turnTo: a => { target = a; }, pointer, get turn() { return angle; } };
}
// Practice: the tuba is round the back.
export function tuba({ demo = false, onDemoEnd = () => {}, onDone = () => {} }) {
  const FROM = 3.5, TO = 6; let found = false, showing = false, timers = []; const later = (ms, fn) => timers.push(setTimeout(fn, ms)), look = () => ({ festival: 1, items: [...TREES, { kind: 'flowers', x: -20, y: 290 }, ...BAND.map((b, i) => ({ ...b, wave: i === 0 })), LADY] });
  const toot = () => { if (found || showing) return; found = true; play.tuba(); node.classList.add('tooting'); onDone(); };
  let s; const node = el('div', { class: 'little' }), make = hand => { const b = el('button', { class: 'place call', onclick: toot }, 'The tuba'); s?.stop(); s = stage({ look, turn: FROM, hand, spots: [{ id: 'tuba', at: [92, 236], z: 116, node: b, done: () => found }] }); node.replaceChildren(s.node); };
  const end = () => { if (!showing) return; showing = false; timers.forEach(clearTimeout); node.classList.remove('tooting'); make(true); s.start(1200); onDemoEnd(); }; make(!demo); node.addEventListener('pointerdown', e => { if (showing) { e.stopPropagation(); end(); } }, true);
  return { node, start() { if (!demo) return s.start(900); if (settings.calm) { onDemoEnd(); make(true); return s.start(900); } showing = true; s.start(1e6); const p = s.pointer; later(500, () => { p.className = 'hand show pulling once'; p.style.left = '70%'; p.style.top = '62%'; s.turnTo(TO); }); later(2600, () => { const r = node.getBoundingClientRect(), q = node.querySelector('.place').getBoundingClientRect(); p.className = 'hand show tapping'; p.style.left = `${q.left - r.left + q.width / 2 - 8}px`; p.style.top = `${q.top - r.top + q.height / 2}px`; }); later(3700, () => { play.tuba(); node.classList.add('tooting'); }); later(5000, end); }, skip: end, stop() { showing = false; timers.forEach(clearTimeout); s.stop(); } };
}
