import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { HAND } from '../../shared/hand.js';
import { matches, tilt } from './logic.js';
import { play } from './noises.js';

// Two pictures of the same size, one lying loosely on the other. Drag the top one until fixed things agree; then it clicks.
export function sheets({ under, film, from, label, demo = false, onDemoEnd = () => {}, onMatch = () => {}, blink = false }) {
  let [x, y] = from, fitted = false, grip = null, timer, show = 0, moved = 0;
  const top = el('div', { class: 'film', role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100 }, film), hand = el('div', { class: 'hand', 'aria-hidden': 'true', svg: HAND }), box = el('div', { class: 'sheets' }, under, top, hand);
  const draw = () => { top.style.transform = `translate(${x * 100}%, ${y * box.clientWidth}px) rotate(${tilt(x, y)}deg)`; top.setAttribute('aria-valuenow', Math.round(100 - Math.min(1, Math.hypot(x, y)) * 100)); };
  function place(a, b) {
    if (fitted) return; const d = Math.hypot(a - x, b - y); x = Math.min(0.6, Math.max(-0.6, a)); y = Math.min(0.45, Math.max(-0.45, b)); moved += d; if (moved > 0.07) { moved = 0; play.slide(); }
    if (matches(x, y)) { x = y = 0; fitted = true; box.classList.add('fitted'); play.click(); if (blink && !settings.calm) top.classList.add('blink'); if (!show) { clearTimeout(timer); hand.classList.remove('show', 'drag'); onMatch(); } } draw();
  }
  const reset = () => { [x, y] = from; fitted = false; box.classList.remove('fitted'); top.classList.remove('blink'); draw(); };
  const at = (fx, fy) => { hand.style.left = fx * 100 + '%'; hand.style.top = fy * box.clientWidth + 'px'; };
  function hint() { if (fitted) return; at(0.45 + x, 0.25 + y); hand.style.setProperty('--dx', `${-x * box.clientWidth}px`); hand.style.setProperty('--dy', `${-y * box.clientWidth}px`); hand.classList.add('show'); if (!settings.calm) hand.classList.add('drag'); }
  const rest = () => { if (show) endDemo(); hand.classList.remove('show', 'drag'); clearTimeout(timer); timer = setTimeout(hint, 5000); };
  function startDemo() {
    if (settings.calm) { onDemoEnd(); return hint(); } const t0 = performance.now(), ease = v => v * v * (3 - 2 * v); hand.classList.add('show');
    const step = now => { const t = (now - t0) / 1000, k = 1 - ease(Math.min(1, Math.max(0, (t - 0.5) / 2.4))); if (!fitted) { place(from[0] * k, from[1] * k); at(0.45 + x, 0.25 + y); } if (t > 5) return endDemo(); show = requestAnimationFrame(step); }; show = requestAnimationFrame(step);
  }
  function endDemo() { cancelAnimationFrame(show); show = 0; hand.classList.remove('show', 'drag'); reset(); onDemoEnd(); clearTimeout(timer); timer = setTimeout(hint, 800); }
  box.addEventListener('pointerdown', () => { if (show) endDemo(); });
  top.addEventListener('pointerdown', e => { rest(); if (fitted) return; top.setPointerCapture(e.pointerId); const w = box.clientWidth; grip = [e.clientX / w - x, e.clientY / w - y]; });
  top.addEventListener('pointermove', e => { if (grip && top.hasPointerCapture(e.pointerId)) { const w = box.clientWidth; place(e.clientX / w - grip[0], e.clientY / w - grip[1]); } }); top.addEventListener('pointerup', () => { grip = null; if (!fitted) { clearTimeout(timer); timer = setTimeout(hint, 5000); } });
  top.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); rest(); place(x + d[0] * 0.02, y + d[1] * 0.02); } });
  const size = new ResizeObserver(draw); size.observe(box);
  return { node: box, start() { draw(); if (demo) startDemo(); else timer = setTimeout(hint, 800); }, skip() { if (show) endDemo(); }, stop() { clearTimeout(timer); cancelAnimationFrame(show); show = 0; size.disconnect(); } };
}
