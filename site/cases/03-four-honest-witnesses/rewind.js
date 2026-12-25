import { el } from '../../shared/text.js';
import { carry } from '../../shared/drag.js';
import { planSheet, bookSheet, penThing, waitingRoom } from './art.js';
import { play } from './noises.js';
const noise = { lift: play.lift, move: play.move, drop: play.drop };
const act = (x, done, o) => { const note = el('p', { class: 'note', 'aria-live': 'polite' }, x.hint), t = carry({ noise, ...o, onDone: () => { note.textContent = x.done; done(); } }); return { ...t, node: el('div', {}, t.node, note) }; };
export const acts = {
  drawing: (x, done) => act(x, done, { picture: planSheet(1.5), item: el('div', { class: 'warn' }, 'Cable here!'), from: [0.16, 0.86], to: [0.735, 0.5], near: 0.1, label: 'The warning' }),
  book(x, done) { const text = el('p', { class: 'written' }, 'Cable at the north culvert. Go round the south side.'); return act(x, done, { picture: bookSheet(1.5), extra: text, item: el('div', { class: 'pen' }, penThing(2)), from: [0.06, 0.4], to: [0.93, 0.4], near: 0.02, line: true, label: 'The pen', onMove: f => { text.style.clipPath = `inset(-20% ${100 - f * 100}% -20% 0)`; } }); },
  words: (x, done) => act(x, done, { picture: waitingRoom(1.5), extra: el('p', { class: 'said' }, 'Careful near the ', el('i', {}, '\u00a0'), ' culvert.'), item: el('div', { class: 'scrap word' }, 'north'), from: [0.14, 0.84], to: [0.59, 0.19], near: 0.13, label: 'The word north' }),
};
