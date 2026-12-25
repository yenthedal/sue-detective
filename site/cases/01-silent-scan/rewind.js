import { el } from '../../shared/text.js';
import { guide } from '../../shared/help.js';
import { HAND } from './hand.js';
import { coverPicture, cratePicture, digPicture } from './art.js';
import { play } from './noises.js';

// Three small things to do with one's own hands. Each returns { node, start, stop } and calls done() when it is finished.
const rightEdge = (box, node, fx = 0.5, fy = 0.6) => { const a = node.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width * fx - 10, a.top - b.top + a.height * fy]; };

export function word({ words, change, to, wrong }, done) {
  const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Tap the word you want to change.');
  const buttons = words.map((w, i) => el('button', { class: 'word', onclick: () => {
    if (i !== change) { play.tap(); note.textContent = wrong; return; }
    play.turn(); buttons[i].replaceWith(el('span', { class: 'word' }, el('s', {}, w), el('em', {}, to))); buttons.forEach(b => { b.disabled = true; }); hand?.stop(); note.textContent = 'One word. The page is still tidy.'; done();
  } }, w));
  const box = el('div', { class: 'act page-act' }, el('p', { class: 'line' }, buttons)); let hand;
  return { node: el('div', {}, box, note), start() { hand = guide(box, HAND, () => buttons.filter(b => b.isConnected).map(b => rightEdge(box, b))); }, stop() { hand?.stop(); } };
}

export function cover(_, done) {
  let x = 0, grip = 0, open = false, hand; const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Slide the crate out of the way.');
  const under = coverPicture(false, 1.4), crate = el('div', { class: 'crate', role: 'slider', tabindex: 0, 'aria-label': 'Slide the crate', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }, cratePicture(1.4)), box = el('div', { class: 'act' }, under, crate);
  const move = to => { if (open) return; x = Math.min(1, Math.max(0, to)); if (Math.random() < 0.3) play.dial(); crate.style.left = 27 + x * 42 + '%'; crate.setAttribute('aria-valuenow', Math.round(x * 100)); if (x > 0.93) { open = true; hand?.stop(); play.pin(); under.replaceWith(coverPicture(true, 1.4)); note.textContent = 'Up it comes. A valve, and a blue pipe running straight under the street.'; done(); } };
  const at = e => { const r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width / 0.42; };
  crate.addEventListener('pointerdown', e => { crate.setPointerCapture(e.pointerId); grip = at(e) - x; }); crate.addEventListener('pointermove', e => { if (crate.hasPointerCapture(e.pointerId)) move(at(e) - grip); });
  crate.addEventListener('keydown', e => { const s = { ArrowRight: 0.1, ArrowLeft: -0.1 }[e.key]; if (s) { e.preventDefault(); move(x + s); } });
  return { node: el('div', {}, box, note), start() { hand = guide(box, HAND, () => [rightEdge(box, crate), [rightEdge(box, crate)[0] + box.clientWidth * 0.42, rightEdge(box, crate)[1]]]); }, stop() { hand?.stop(); } };
}

export function hole(_, done) {
  let depth = 0, hand; const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Tap the ground to dig. Gently.'), last = 4;
  const box = el('button', { class: 'act dig', 'aria-label': 'Dig', onclick: () => { if (depth === last) return; depth++; play.dig(); box.firstChild.replaceWith(digPicture(depth, 1.4)); note.textContent = ['', 'Stones and road crust.', 'Clay. It wants to keep the spade.', 'More clay, and something smooth.', 'A blue pipe, whole, exactly where nobody expected it.'][depth]; if (depth === last) { hand?.stop(); done(); } } }, digPicture(0, 1.4));
  return { node: el('div', {}, box, note), start() { hand = guide(box, HAND, () => [rightEdge(box, box, 0.5, 0.35)]); }, stop() { hand?.stop(); } };
}
export const ACTS = { word, cover, hole };
