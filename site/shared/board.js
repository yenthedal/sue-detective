import { el } from './text.js';
import { MARKS, MAX_LINKS } from './score.js';

const NAMES = { proven: 'Proven', likely: 'Likely', guess: 'Guess', solid: 'Solid', shaky: 'Shaky' };

// Evidence board and accusation. It only builds plain elements; each case gives it its own look.
// state: { seen, sorts: {}, picks: [] } is changed in place, so the board can be closed and opened again.
export function board({ data, state, say, onDone, onBack }) {
  const clues = data.visits.filter(v => state.seen.includes(v.id));
  const count = el('p', { class: 'count' }), done = el('button', { class: 'btn main', onclick: onDone }, 'Show {detective.short} the chain');

  const sortCard = v => {
    const buttons = ['solid', 'shaky'].map(kind => el('button', { class: 'mark', onclick: () => { state.sorts[v.id] = state.sorts[v.id] === kind ? undefined : kind; paint(); } }, NAMES[kind]));
    const paint = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', state.sorts[v.id] === ['solid', 'shaky'][i]));
    paint();
    return el('li', { class: 'clue' }, el('h3', {}, v.place), el('p', {}, v.clue), el('div', { class: 'marks', role: 'group', 'aria-label': `Sort: ${v.place}` }, buttons));
  };

  const cards = data.causes.map(cause => {
    const buttons = MARKS.map(mark => el('button', { class: 'mark', onclick: () => pick(cause.id, mark) }, NAMES[mark]));
    return { id: cause.id, buttons, node: el('li', { class: 'cause' }, el('h3', {}, cause.text), el('div', { class: 'marks', role: 'group', 'aria-label': 'How sure are you?' }, buttons)) };
  });
  function pick(id, mark) {
    const old = state.picks.find(p => p.id === id);
    if (old?.mark === mark) state.picks = state.picks.filter(p => p !== old);
    else if (old) old.mark = mark;
    else if (state.picks.length >= MAX_LINKS) { count.classList.remove('nudge'); void count.offsetWidth; count.classList.add('nudge'); return say('Four links is the limit. Tap a chosen mark again to put one back.'); }
    else state.picks.push({ id, mark });
    paint();
  }
  function paint() {
    for (const card of cards) {
      const mine = state.picks.find(p => p.id === card.id);
      card.node.classList.toggle('chosen', !!mine);
      card.buttons.forEach((b, i) => b.setAttribute('aria-pressed', mine?.mark === MARKS[i]));
    }
    const n = state.picks.length;
    count.textContent = n >= MAX_LINKS ? `${n} of ${MAX_LINKS} links chosen. Tap a chosen mark again to put one back.` : `${n} of ${MAX_LINKS} links chosen.`;
    done.disabled = !n;
  }
  paint();
  return el('div', { class: 'board' },
    el('section', {}, el('h2', {}, 'What you found'), el('p', {}, 'Solid is a thing or a document. Shaky is a memory or an opinion. You decide.'),
      clues.length ? el('ul', { class: 'clues' }, clues.map(sortCard)) : el('p', {}, 'Nothing yet. A bold way to work.')),
    el('section', {}, el('h2', {}, 'What caused it?'), el('p', {}, 'Choose up to four links by saying how sure you are. Wrong links cost points, and cost more when you were sure.'),
      el('ul', { class: 'causes' }, cards.map(c => c.node))),
    el('div', { class: 'foot' }, count, el('div', { class: 'row' }, onBack && el('button', { class: 'btn', onclick: onBack }, 'Back to the street'), done)));
}
