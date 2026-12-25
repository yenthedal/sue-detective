import { el } from '../../shared/text.js';
import { guide } from '../../shared/help.js';
import { HAND } from '../../shared/hand.js';
import { PLACE, across } from './logic.js';
import { streetSheet } from './art.js';
import { play } from './noises.js';
const X = m => across(m) * 100;

// One drawing, one thing to drag. pull(f) gets 0 to 1; finished at 1.
function dragger({ year, hint, end, label, vertical, extra, handle, pull }, done) {
  const tall = innerWidth < 700, box = el('div', { class: `act y${year}` }, streetSheet(year === 1998, tall ? 700 : 460, 1.5, tall ? 34 : 20), extra, handle), note = el('p', { class: 'note', 'aria-live': 'polite' }, hint);
  let f = 0, grip = null, over = false, last = 0, hand; handle.setAttribute('role', 'slider'); handle.tabIndex = 0; handle.setAttribute('aria-label', label);
  const set = v => { if (over) return; f = Math.min(1, Math.max(0, v)); if (Math.abs(f - last) > 0.08) { last = f; play.scratch(); } if (f > 0.96) { f = 1; over = true; hand?.stop(); play.click(); note.textContent = end; done(); } pull(f); handle.setAttribute('aria-valuenow', Math.round(f * 100)); };
  const at = e => { const r = box.getBoundingClientRect(); return vertical ? (e.clientY - r.top) / (r.height * 0.86) : (e.clientX - r.left) / (r.width * (across(PLACE.milestone) - across(PLACE.oldEdge))); };
  handle.addEventListener('pointerdown', e => { handle.setPointerCapture(e.pointerId); grip = at(e) - f; }); handle.addEventListener('pointermove', e => { if (handle.hasPointerCapture(e.pointerId)) set(at(e) - grip); });
  handle.addEventListener('keydown', e => { const d = { ArrowRight: 0.1, ArrowDown: 0.1, ArrowLeft: -0.1, ArrowUp: -0.1 }[e.key]; if (d) { e.preventDefault(); set(f + d); } }); pull(0);
  const spot = () => { const a = handle.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2 - 8, a.top - b.top + a.height / 2]; };
  return { node: el('div', {}, box, note), start() { hand = guide(box, HAND, () => { const [x, y] = spot(); return [[x, y], vertical ? [x, y + box.clientHeight * 0.6] : [x + box.clientWidth * (across(PLACE.milestone) - across(PLACE.oldEdge)), y]]; }); }, stop() { hand?.stop(); } };
}
export const acts = {
  // the end of the tape goes from the road edge to the stone
  milestone(_, done) {
    const hook = el('div', { class: 'hook' }), band = el('div', { class: 'band' }), text = el('b', { class: 'band-text' });
    return dragger({ year: 1998, label: 'End of the tape', hint: 'Take the end of the tape from the road edge to the milestone.', end: '5.3 m from the milestone. Red pencil, careful lettering.', extra: [band, text], handle: hook, pull(f) {
      const m = PLACE.oldEdge + f * (PLACE.milestone - PLACE.oldEdge), a = Math.min(m, PLACE.pipe), b = Math.max(m, PLACE.pipe); hook.style.left = X(m) + '%'; band.style.left = X(a) + '%'; band.style.width = X(b) - X(a) + '%'; text.style.left = X((a + b) / 2) + '%'; text.textContent = `${(b - a).toFixed(1)} m`;
    } }, done);
  },
  // the pencil follows the new road edge down the sheet
  update(_, done) {
    const tip = el('div', { class: 'tip' }), edge = el('div', { class: 'newline' }), text = el('b', { class: 'band-text late' }, '1.0 m inside');
    return dragger({ year: 2011, vertical: true, label: 'Pencil', hint: 'Draw the new road edge. Pull the pencil down the line.', end: 'The pipe is on the sheet again, and in the right place.', extra: [el('div', { class: 'oldpipe' }), edge, text], handle: tip, pull(f) { tip.style.top = 4 + f * 86 + '%'; edge.style.height = 4 + f * 92 + '%'; text.classList.toggle('on', f === 1); } }, done);
  },
};
