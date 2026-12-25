import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { closeUp } from './art.js';
import { fits, label, LAST } from './logic.js';
import { view, wheel } from './garden.js';
import { play } from './noises.js';

// One scrap with a date on it. Turn the wheel to that date and it sticks itself into the garden.
export function paste({ id, at, from = LAST, pins = [], demo = false, onDemoEnd = () => {}, onTurn = () => {}, onStuck = () => {} }) {
  const g = view(pins), scrap = el('div', { class: 'scrap' }, closeUp(id, 1), el('b', {}, label(at))); let stuck = false, showing = false, frame = 0;
  const stick = () => { if (stuck) return; stuck = true; w.stop(); play.glue(); scrap.classList.add('gone'); g.add(id, true); if (!showing) onStuck(); };
  const w = wheel({ t: from, finger: !demo, onTurn: t => { g.set(t); onTurn(t); }, onRest: t => { if (fits(t, at)) stick(); } });
  const node = el('div', { class: 'pasting' }, g.node, el('div', { class: 'side' }, scrap, w.node)); let live = w; node.addEventListener('pointerdown', () => { if (showing) end(); }, true);
  function fresh() { scrap.classList.remove('gone'); const n = paste({ id, at, from, pins, onTurn, onStuck }); node.replaceChildren(...n.node.childNodes); live = n; n.start(); }
  function end() { if (!showing) return; showing = false; cancelAnimationFrame(frame); w.stop(); onDemoEnd(); fresh(); }
  return { node, start() {
    if (!demo) return live.start(1200); if (settings.calm) { onDemoEnd(); return fresh(); }
    showing = true; const t0 = performance.now(); w.hand.classList.add('show'); const step = now => { const s = (now - t0) / 1000, k = Math.min(1, Math.max(0, (s - 0.8) / 2.4)), t = from + (at - from) * k * k * (3 - 2 * k), a = (t - at) * Math.PI / 2 * 0.55 + 0.9; if (!stuck) { w.to(t); w.hand.style.left = 50 + 36 * Math.cos(a) + '%'; w.hand.style.top = 50 + 36 * Math.sin(a) + '%'; } if (s > 3.5) stick(); if (s > 5) return end(); frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step);
  }, skip: end, stop() { showing = false; cancelAnimationFrame(frame); w.stop(); if (live !== w) live.stop(); } };
}
