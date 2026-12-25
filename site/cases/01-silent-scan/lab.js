import { el } from '../../shared/text.js';
import { HAND } from './icons.js';
import { signal, clarity, push, found, covered } from './logic.js';

// The scanner: push it along the street, turn the dial to look lower. Returns { node, stop }.
export function lab({ site, onChange }) {
  const W = 240, H = 120;
  let columns = Array(W).fill(0), x = 0.03, dial = 0.3, last = 0, touched = false, timer;
  const screen = el('canvas', { width: W, height: H, class: 'screen', role: 'img', 'aria-label': 'Scanner screen' });
  const cart = el('div', { class: 'scanner', svg: '<svg viewBox="0 0 80 70" aria-hidden="true"><g filter="url(#shaky)" stroke="#14201d" stroke-width="3" stroke-linejoin="round"><path d="M14 58V34h44v24z" fill="#d9952f"/><path d="M20 34V20h26v14z" fill="#cfe0b4"/><path d="M58 40L74 8" fill="none"/><path d="M66 8h12" fill="none"/><circle cx="22" cy="59" r="8" fill="#33352d"/><circle cx="50" cy="59" r="8" fill="#33352d"/></g></svg>' });
  const hand = el('div', { class: 'hand', svg: HAND });
  const track = el('div', { class: 'track', role: 'slider', tabindex: 0, 'aria-label': 'Push the scanner along the ground', 'aria-valuemin': 0, 'aria-valuemax': 100 }, cart, hand);
  const mark = el('div', { class: 'needle' });
  const knob = el('div', { class: 'knob', role: 'slider', tabindex: 0, 'aria-label': 'Depth dial', 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('i'));

  const ctx = screen.getContext('2d'), pic = ctx.createImageData(W, H), noise = Array.from({ length: W * H }, () => Math.random());
  function draw() {
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
      const k = j * W + i, d = j / H, on = d <= columns[i];
      const c = clarity(site.ground, d), blur = (noise[k] + noise[(k + 1) % noise.length] + noise[(k + W) % noise.length]) / 3;
      const bands = Math.sin(d * 90 + Math.sin(i / 23) * 1.2) * 0.07 * c;
      const v = on ? 0.5 + signal(site, i / W, d) * 0.6 + bands + (blur - 0.5) * (0.14 + 0.5 * (1 - c)) : 0.09 + noise[k] * 0.03;
      pic.data[k * 4] = 225 * v; pic.data[k * 4 + 1] = 232 * v; pic.data[k * 4 + 2] = 186 * v; pic.data[k * 4 + 3] = 255;
    }
    ctx.putImageData(pic, 0, 0);
    cart.style.left = x * 100 + '%'; mark.style.top = dial * 100 + '%'; knob.style.setProperty('--turn', `${-135 + dial * 270}deg`);
    track.setAttribute('aria-valuenow', Math.round(x * 100)); knob.setAttribute('aria-valuenow', Math.round(dial * 100));
  }
  let frame = 0; const later = () => { frame ||= requestAnimationFrame(() => { frame = 0; draw(); }); };
  function awake() { touched = true; hand.classList.remove('show'); clearTimeout(timer); timer = setTimeout(() => hand.classList.add('show'), 5000); }
  function move(to) { to = Math.min(0.995, Math.max(0, to)); columns = push(columns, x, to, dial); x = to; awake(); later(); onChange({ found: found(site, columns).length, total: site.things.length, covered: covered(columns) }); }
  function turn(to) { dial = Math.min(1, Math.max(0.08, to)); awake(); later(); }

  const at = e => { const r = track.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId); last = at(e) - x; if (Math.abs(last) > 0.12) { last = 0; move(at(e)); } awake(); });
  track.addEventListener('pointermove', e => { if (track.hasPointerCapture(e.pointerId)) move(at(e) - last); });
  track.addEventListener('keydown', e => { const s = { ArrowRight: 0.03, ArrowUp: 0.03, ArrowLeft: -0.03, ArrowDown: -0.03 }[e.key]; if (s) { e.preventDefault(); move(x + s); } });
  let angle = null;
  const where = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  knob.addEventListener('pointerdown', e => { knob.setPointerCapture(e.pointerId); angle = where(e); awake(); });
  knob.addEventListener('pointermove', e => { if (!knob.hasPointerCapture(e.pointerId)) return; const now = where(e), d = ((now - angle + 540) % 360) - 180; angle = now; turn(dial + d / 270); });
  knob.addEventListener('keydown', e => { const s = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]; if (s) { e.preventDefault(); turn(dial + s); } });

  draw(); hand.classList.add('show');
  const node = el('div', { class: `lab ${site.ground}` }, track, el('div', { class: 'glass' }, screen, mark),
    el('div', { class: 'dial' }, el('button', { class: 'btn', onclick: () => turn(dial - 0.12) }, 'Look higher'), knob, el('button', { class: 'btn', onclick: () => turn(dial + 0.12) }, 'Look lower')));
  return { node, stop() { clearTimeout(timer); cancelAnimationFrame(frame); } };
}
