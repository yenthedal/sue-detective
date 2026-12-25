import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { signal, clarity, push, found, covered } from './logic.js';
import { cartPicture } from './art.js';
import { play } from './noises.js';
import { HAND } from './hand.js';

const W = 240, H = 120;
// The grey picture on the scanner's screen, as far down as each column was pushed.
function trace(ctx, pic, site, columns, noise) {
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
    const k = j * W + i, d = j / H, on = d <= columns[i], c = clarity(site.ground, d), blur = (noise[k] + noise[(k + 1) % noise.length] + noise[(k + W) % noise.length]) / 3;
    const v = on ? 0.5 + signal(site, i / W, d) * 0.6 + Math.sin(d * 90 + Math.sin(i / 23) * 1.2) * 0.07 * c + (blur - 0.5) * (0.14 + 0.5 * (1 - c)) : 0.09 + noise[k] * 0.03;
    pic.data.set([225 * v, 232 * v, 186 * v, 255], k * 4);
  }
  ctx.putImageData(pic, 0, 0);
}
const grains = () => Array.from({ length: W * H }, () => Math.random());
export function printout(site) { const c = el('canvas', { width: W, height: H }), x = c.getContext('2d'); trace(x, x.createImageData(W, H), site, Array(W).fill(1), grains()); return c; }

// The scanner: push it along the ground, turn the dial to look lower.
// With demo on, it first shows itself for 5 seconds. Any tap ends the demo.
export function lab({ site, onChange = () => {}, demo = false, onDemoEnd = () => {} }) {
  let columns, x, dial, grip = 0, timer, frame = 0, show = 0, heard, rolled = 0;
  const reset = () => { columns = Array(W).fill(0); x = 0.06; dial = 0.3; heard = 0; }; reset();
  const screen = el('canvas', { width: W, height: H, class: 'screen', role: 'img', 'aria-label': 'Scanner screen' });
  const cart = el('div', { class: 'scanner' }, cartPicture(2)), hand = el('div', { class: 'hand', 'aria-hidden': 'true', svg: HAND });
  const track = el('div', { class: 'track', role: 'slider', tabindex: 0, 'aria-label': 'Push the scanner along the ground', 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('div', { class: 'soil' }), cart);
  const mark = el('div', { class: 'needle' }), knob = el('div', { class: 'knob', role: 'slider', tabindex: 0, 'aria-label': 'Depth dial', 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('i'));

  const ctx = screen.getContext('2d'), pic = ctx.createImageData(W, H), noise = grains();
  function draw() {
    trace(ctx, pic, site, columns, noise); cart.style.left = x * 100 + '%'; cart.style.rotate = `${Math.sin(x * 60) * 0.9}deg`; mark.style.top = dial * 100 + '%'; knob.style.setProperty('--turn', `${-135 + dial * 270}deg`);
    track.setAttribute('aria-valuenow', Math.round(x * 100)); knob.setAttribute('aria-valuenow', Math.round(dial * 100));
  }
  const later = () => { frame ||= requestAnimationFrame(() => { frame = 0; draw(); }); };
  function roll(to) {
    to = Math.min(0.995, Math.max(0, to)); columns = push(columns, x, to, dial); rolled += Math.abs(to - x); x = to; if (rolled > 0.035) { rolled = 0; play.tick(dial); } later();
    const n = found(site, columns).length; if (n > heard) play.echo(); heard = n;
  }
  function turn(to) { to = Math.min(1, Math.max(0.08, to)); if (Math.floor(to * 14) !== Math.floor(dial * 14)) play.dial(); dial = to; later(); }
  // the player's own hand
  function mine() { if (show) endDemo(); hand.classList.remove('show'); clearTimeout(timer); timer = setTimeout(hint, 5000); }
  const move = to => { mine(); roll(to); onChange({ found: heard, total: site.things.length, covered: covered(columns) }); }, set = to => { mine(); turn(to); };
  const place = (node, dx = 0.5, dy = 0.5) => { const a = node.getBoundingClientRect(), b = box.getBoundingClientRect(); hand.style.left = a.left - b.left + a.width * dx - 12 + 'px'; hand.style.top = a.top - b.top + a.height * dy - 4 + 'px'; };
  function hint() { if (settings.calm || !hand.animate) { place(cart); hand.classList.add('show'); return; } place(cart); hand.classList.add('show', 'slide'); }

  // five seconds: push, turn, push back
  function startDemo() {
    if (settings.calm) { onDemoEnd(); return hint(); }
    const t0 = performance.now(); hand.classList.add('show'); hand.classList.remove('slide'); let was = 0;
    const step = now => {
      const t = (now - t0) / 1000, ease = v => v * v * (3 - 2 * v), part = (a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
      if (t < 2) { roll(0.06 + part(0.3, 1.9) * 0.9); place(cart); hand.classList.toggle('press', t > 0.25); }
      else if (t < 3) { turn(0.3 + part(2.15, 2.95) * 0.7); place(knob, 0.7, 0.3 + part(2.15, 2.95) * 0.4); }
      else if (t < 5) { roll(0.96 - part(3.1, 4.7) * 0.9); place(cart); }
      if (t >= 5.2) return endDemo(); was = t; show = requestAnimationFrame(step);
    }; show = requestAnimationFrame(step);
  }
  function endDemo() { cancelAnimationFrame(show); show = 0; hand.classList.remove('show', 'press'); reset(); later(); onDemoEnd(); clearTimeout(timer); timer = setTimeout(hint, 700); }

  const at = e => { const r = track.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  track.addEventListener('pointerdown', e => { mine(); track.setPointerCapture(e.pointerId); grip = at(e) - x; if (Math.abs(grip) > 0.14) { grip = 0; move(at(e)); } });
  track.addEventListener('pointermove', e => { if (track.hasPointerCapture(e.pointerId)) move(at(e) - grip); });
  track.addEventListener('keydown', e => { const s = { ArrowRight: 0.03, ArrowUp: 0.03, ArrowLeft: -0.03, ArrowDown: -0.03 }[e.key]; if (s) { e.preventDefault(); move(x + s); } });
  let angle = 0; const where = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  knob.addEventListener('pointerdown', e => { mine(); knob.setPointerCapture(e.pointerId); angle = where(e); });
  knob.addEventListener('pointermove', e => { if (!knob.hasPointerCapture(e.pointerId)) return; const now = where(e), d = ((now - angle + 540) % 360) - 180; angle = now; set(dial + d / 270); });
  knob.addEventListener('keydown', e => { const s = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]; if (s) { e.preventDefault(); set(dial + s); } });

  const box = el('div', { class: `lab ${site.ground}` }, track, el('div', { class: 'glass' }, screen, mark),
    el('div', { class: 'dial' }, el('button', { class: 'btn', onclick: () => set(dial - 0.12) }, 'Look higher'), knob, el('button', { class: 'btn', onclick: () => set(dial + 0.12) }, 'Look lower')), hand);
  box.addEventListener('pointerdown', () => { if (show) endDemo(); });
  box.addEventListener('dragstart', e => e.preventDefault()); draw();
  return { node: box, start() { if (demo) startDemo(); else timer = setTimeout(hint, 700); }, skip() { if (show) endDemo(); }, stop() { clearTimeout(timer); cancelAnimationFrame(frame); cancelAnimationFrame(show); show = 0; } };
}
