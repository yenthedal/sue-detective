import { el } from './text.js';
import { guide } from './help.js';
import { HAND } from './hand.js';

// Carry one thing over a picture to its right place. Places are parts (0 to 1) of the picture's width and height.
// Works by touch, mouse and arrow keys. onMove(f) hears how far along it is, from 0 to 1.
export function carry({ picture, item, from, to, near = 0.09, label, extra, noise = {}, onMove = () => {}, onDone = () => {}, line = false }) {
  const box = el('div', { class: 'carry' }, picture, extra, item); let [x, y] = from, grip = null, over = false, hand, last = 0; const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  item.classList.add('load'); item.tabIndex = 0; item.setAttribute('role', 'slider'); item.setAttribute('aria-label', label); item.setAttribute('aria-valuemin', 0); item.setAttribute('aria-valuemax', 100);
  const draw = () => { item.style.left = x * 100 + '%'; item.style.top = y * 100 + '%'; };
  const done = () => { over = true; [x, y] = to; draw(); hand?.stop(); box.classList.add('there'); item.setAttribute('aria-valuenow', 100); noise.drop?.(); onMove(1); onDone(); };
  function place(a, b) {
    if (over) return; if (line) { const dx = to[0] - from[0], dy = to[1] - from[1], t = Math.min(1, Math.max(0, ((a - from[0]) * dx + (b - from[1]) * dy) / (long * long))); a = from[0] + t * dx; b = from[1] + t * dy; }
    x = Math.min(0.97, Math.max(0.03, a)); y = Math.min(0.96, Math.max(0.04, b)); draw(); const gap = Math.hypot(x - to[0], y - to[1]), f = Math.max(0, 1 - gap / long); item.setAttribute('aria-valuenow', Math.round(f * 100)); if (Math.abs(f - last) > 0.08) { last = f; noise.move?.(); } if (gap < near) return done(); onMove(f);
  }
  const at = e => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  item.addEventListener('pointerdown', e => { item.setPointerCapture(e.pointerId); const p = at(e); grip = [p[0] - x, p[1] - y]; noise.lift?.(); });
  item.addEventListener('pointermove', e => { if (grip && item.hasPointerCapture(e.pointerId)) { const p = at(e); place(p[0] - grip[0], p[1] - grip[1]); } }); item.addEventListener('pointerup', () => { grip = null; });
  item.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); const s = line ? 0.09 : 0.05; place(x + d[0] * s, y + d[1] * s); } });
  draw(); onMove(0);
  return { node: box, start() { hand = guide(box, HAND, () => over ? [] : [[x * box.clientWidth - 8, y * box.clientHeight], [to[0] * box.clientWidth - 8, to[1] * box.clientHeight]]); }, stop() { hand?.stop(); } };
}
