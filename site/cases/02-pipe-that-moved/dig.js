import { el } from '../../shared/text.js';
import { PLACE, across, metres, reading, round, digs } from './logic.js';
import { streetSheet, squarePicture } from './art.js';
import { sheets } from './sheets.js';
import { play } from './noises.js';

// The last action: fit the two street sheets, then set the square and dig.
export function digTool({ onMatch, onDig }) {
  const tall = innerWidth < 700, h = tall ? 860 : 520, t = tall ? 34 : 20; let m = 7.7, grip = null, tick = m;
  const s = sheets({ under: streetSheet(false, h, 1.5, t), film: streetSheet(true, h, 1.5, t), from: [0.16, -0.09], label: 'Move the 1998 drawing', onMatch: () => { s.node.append(jump); onMatch(); } });
  const jump = el('div', { class: 'jump', 'aria-hidden': 'true', style: `left:${across(PLACE.oldEdge) * 100}%;width:${(across(0) - across(PLACE.oldEdge)) * 100}%` }, el('i'), el('i'));
  const read = el('p', { class: 'reading', 'aria-live': 'polite' }), square = el('div', { class: 'square', role: 'slider', tabindex: 0, 'aria-label': 'Where to dig', 'aria-valuemin': -10, 'aria-valuemax': 8 }, squarePicture(2));
  const set = v => { m = Math.min(8, Math.max(-10, v)); square.style.left = across(m) * 100 + '%'; read.textContent = reading(m); square.setAttribute('aria-valuenow', round(m)); square.setAttribute('aria-valuetext', reading(m)); if (Math.abs(m - tick) > 0.5) { tick = m; play.tap(); } };
  const at = e => { const r = s.node.getBoundingClientRect(); return metres((e.clientX - r.left) / r.width); };
  square.addEventListener('pointerdown', e => { e.stopPropagation(); square.setPointerCapture(e.pointerId); grip = at(e) - m; }); square.addEventListener('pointermove', e => { if (square.hasPointerCapture(e.pointerId)) set(at(e) - grip); });
  const step = d => set(round(m) + d); square.addEventListener('keydown', e => { const d = { ArrowRight: 0.1, ArrowLeft: -0.1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  const go = el('button', { class: 'btn main', onclick: () => { play.dig(); if (digs(m)) return onDig(true); const y = 26 + Math.random() * 30; s.node.insertBefore(el('i', { class: 'empty', style: `left:${across(m) * 100}%;top:${y}%` }), s.node.children[1]); onDig(false); } }, 'Dig here');
  s.node.append(square); set(m);
  return { ...s, node: el('div', { class: 'digbox' }, s.node, el('div', { class: 'steer' }, el('button', { class: 'btn', 'aria-label': 'A little to the left', onclick: () => step(-0.1) }, '\u2190'), read, el('button', { class: 'btn', 'aria-label': 'A little to the right', onclick: () => step(0.1) }, '\u2192'), go)) };
}
