import { el } from './text.js';
import { review } from './path.js';
const NAMES = { proven: 'Proven', likely: 'Likely', guess: 'Guess' };

// The three pages of the detective's review: the chain, the walk, the idea. Each case gives pictures and looks.
export function reviewPages({ data, state, picture }) {
  const r = review(state, data), { says, idea, term } = data.review;
  const speech = text => el('p', { class: 'says' }, text), item = (kind, sign, title, ...text) => el('li', { class: kind }, el('b', { class: 'sign', 'aria-hidden': 'true' }, sign), el('div', {}, el('h3', {}, title), text.map(t => t && el('p', {}, t))));
  const chain = r.chain.map(({ cause, mark, honest }) => mark
    ? item('yes', '\u2713', cause.text, mark === honest ? `You found it. ${NAMES[mark]} was the honest mark.` : `You found it. You said ${NAMES[mark]}. From what you saw, ${NAMES[honest]} was the honest mark.`)
    : item('no', '\u2013', cause.text, 'This link was missing from your chain.'));
  const wrong = r.wrong.map(({ cause, mark }) => item('off', '\u00d7', cause.text, `You said ${NAMES[mark]}. ${cause.why}`));
  const trust = { word: t => `${t.cause.text}. You said ${NAMES[t.mark]}, but only on one person's word (${t.visit.place}). That makes it Likely.`, blind: t => `${t.cause.text}. You said ${NAMES[t.mark]}, but nothing you visited showed it. That makes it a Guess. A good one.`, shy: t => `${t.cause.text}. You said ${NAMES[t.mark]}, but you had seen enough to say ${NAMES[t.honest]}.`, memory: t => `${t.visit.place}: you called it Solid. It is somebody's memory or opinion, so it is Shaky.`, thing: t => `${t.visit.place}: you called it Shaky. It is a thing or a document, so it is Solid.` };
  const stop = v => v ? el('div', { class: 'stop' }, picture(v.id), el('span', {}, v.place)) : el('div', { class: 'stop none' }, el('span', {}, 'A visit not used'));
  const differ = r.rows.some(x => x.yours !== x.best);
  return [
    { title: 'Your chain', parts: [speech(r.wrong.length ? says.chain.wrong : r.found === 4 ? says.chain.all : says.chain.some), el('ul', { class: 'verdicts' }, chain, wrong)] },
    { title: 'Your walk', parts: [speech(differ ? says.walk.differ : says.walk.same),
      el('div', { class: 'walk' }, el('div', { class: 'heads' }, el('h2', {}, 'You'), el('h2', {}, 'The best walk near yours')),
        el('ol', {}, r.rows.map(x => { const same = x.yours === x.best; return el('li', { class: same ? 'same' : 'differs' }, stop(x.yours), el('b', { class: 'sign' }, same ? '=' : '\u2260'), stop(x.best), !same && el('p', {}, x.yours && `${x.yours.place}: ${data.review.visits[x.yours.id]} `, el('span', {}, `${x.best.place}: ${data.review.visits[x.best.id]}`))); }))),
      el('h2', {}, 'How far you trusted it'), r.trust.length ? el('ul', { class: 'trust' }, r.trust.map(t => el('li', {}, trust[t.kind](t)))) : el('p', {}, says.trust)] },
    { title: 'What the street teaches', parts: [el('p', { class: 'idea' }, idea), el('p', { class: 'term' }, term), speech(says.idea)] },
  ];
}
