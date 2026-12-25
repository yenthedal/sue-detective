import { el } from '../../shared/text.js';
import { carry } from '../../shared/drag.js';
import { deedSheet, minutesSheet, quill, stampPicture } from './art.js';
import { play } from './noises.js';
const noise = { lift: play.lift, move: play.move, drop: play.drop };
const act = (x, done, o) => { const note = el('p', { class: 'note', 'aria-live': 'polite' }, x.hint), t = carry({ noise, ...o, onDone: () => { note.textContent = x.done; o.finish?.(); done(); } }); return { ...t, node: el('div', {}, t.node, note) }; };
export const acts = {
  deed(x, done) { const text = el('p', { class: 'ink' }, 'One steel pipe, to the river'); return act(x, done, { picture: deedSheet(1.5), extra: text, item: el('div', { class: 'quill' }, quill(2)), from: [0.14, 0.76], to: [0.72, 0.76], near: 0.02, line: true, label: 'The pen', onMove: f => { text.style.clipPath = `inset(-20% ${100 - f * 100}% -20% 0)`; } }); },
  entry(x, done) { const print = el('b', { class: 'recorded' }, 'Recorded'); return act(x, done, { picture: minutesSheet(1.5), extra: print, item: el('div', { class: 'stamper' }, stampPicture(2)), from: [0.2, 0.8], to: [0.755, 0.61], near: 0.11, label: 'The stamp', finish: () => print.classList.add('on') }); },
};
