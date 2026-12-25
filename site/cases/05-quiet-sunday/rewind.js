import { el } from '../../shared/text.js';
import { carry } from '../../shared/drag.js';
import { letterBox, slip, flagSpot, spade } from './art.js';
import { play } from './noises.js';
const noise = { lift: play.lift, move: play.move, drop: play.drop };
const act = (x, done, o) => { const note = el('p', { class: 'note', 'aria-live': 'polite' }, x.hint), t = carry({ noise, ...o, onDone: () => { note.textContent = x.done; done(); } }); return { ...t, node: el('div', {}, t.node, note) }; };
export const acts = {
  report: (x, done) => act(x, done, { picture: letterBox(1.5), item: el('div', { class: 'slip' }, slip(2)), from: [0.2, 0.7], to: [0.783, 0.4], label: 'The note' }),
  follow: (x, done) => act(x, done, { picture: flagSpot(1.6), item: el('div', { class: 'spade' }, spade(2)), from: [0.14, 0.42], to: [0.505, 0.72], label: 'The spade' }),
};
