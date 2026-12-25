import { el } from '../../shared/text.js';
import { VISITS } from '../../shared/score.js';
import { settings } from '../../shared/settings.js';
import { createGame } from '../../shared/game.js';
import { guide } from '../../shared/help.js';
import { HAND } from '../../shared/hand.js';
import data from './data.js';
import { cover, closeUp, shut, medal, moment, bloom, flowerPicture, bookcase, book, letterBox, flagSpot, leafPicture } from './art.js';
import { LAST, ORDER, inOrder, wrongPlaces } from './logic.js';
import { view, years, wheel } from './garden.js';
import { paste } from './paste.js';
import { acts } from './rewind.js';
import { play, level, time } from './noises.js';

const dpr = Math.min(2, devicePixelRatio || 1), cloth = el('div', { id: 'cloth', 'aria-hidden': 'true' }); document.body.prepend(cloth);
let size = 0; const lay = () => { if (innerWidth === size) return; size = innerWidth; cloth.replaceChildren(cover(innerWidth, Math.max(700, innerHeight), 1)); }; lay(); let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(lay, 250); });

createGame(data, play, g => {
  let now = LAST; const visit = id => data.visits.find(v => v.id === id), move = t => { now = t; time(t); };
  // In a team the garden shows only pins, so nobody sees another player's scrap.
  const inBook = () => g.team() ? [] : ['cat', ...g.state.seen], pinned = () => g.state.seen.map((id, i) => [visit(id).at, g.state.seen.slice(0, i).filter(x => visit(x).at === visit(id).at).length]);
  const glue = v => reveal => { const place = el('div', { class: 'opening' }), t = paste({ id: v.id, at: v.at, from: now === v.at ? (now ? now - 1 : 1) : now, pins: inBook(), onTurn: move, onStuck: () => g.after(1100, () => { place.replaceChildren(el('div', { class: 'inside' }, closeUp(v.id, dpr * 1.4))); reveal(); }) }); place.append(t.node); return { ...t, node: place }; };
  return {
    mood: name => { level(1); if (!['field', 'visit', 'practice'].includes(name)) time(null); else time(now); },
    portrait: () => el('div', { class: 'portrait' }, medal(dpr)),
    picture: (id, k = 1.2) => closeUp(id, dpr * k),
    mark: v => el('div', { class: `stamped ${v}` }, v === 'closed' ? 'Case closed' : v === 'nearly' ? 'Nearly there' : 'Wrong page'),
    practice: ({ demo, onDemoEnd, onDone }) => paste({ id: 'cat', at: data.practice.at, from: LAST, demo, onDemoEnd, onStuck: onDone }),
    tools: Object.fromEntries(data.visits.map(v => [v.id, glue(v)])),

    field({ tick, status, hint, open, visit: go }) {
      const left = g.left(), seen = g.state.seen, garden = view(inBook()), line = years(pinned()), w = wheel({ t: now, finger: false, onTurn: t => { move(t); garden.set(t); line.set(t); } }); let hand;
      const scraps = el('div', { class: 'scraps' }, data.visits.map(v => el('button', { class: `place${seen.includes(v.id) ? ' been' : ''}`, onclick: () => go(v) }, el('span', { class: 'pic' }, shut(v.id, 0.6)), el('span', { class: 'tag' }, v.place, seen.includes(v.id) && el('small', {}, g.team() ? `player ${g.state.who[v.id]}` : 'stuck in')))));
      const main = el('main', { class: 'spread' }, el('header', { class: 'top' }, el('h1', { class: 'goal' }, data.goal), g.helpButton()), el('div', { class: 'picture' }, garden.node, line.node), el('aside', { class: 'facts' }, el('div', { class: 'glue', role: 'img', 'aria-label': status }, Array.from({ length: VISITS }, (_, i) => el('i', { class: i < left ? '' : 'used' }))), el('span', { class: 'left' }, status), tick, el('p', {}, hint), open), el('div', { class: 'turner' }, w.node, el('small', {}, 'Turn me')), scraps);
      return { nodes: [main], start() { w.start(); if (left) hand = guide(main, HAND, () => { const r = main.getBoundingClientRect(); return [...scraps.children].filter(b => !b.classList.contains('been')).map(b => { const q = b.getBoundingClientRect(); return [q.left - r.left + q.width / 2 - 8, q.top - r.top + q.height * 0.4]; }); }, { first: left === VISITS ? 900 : 5000 }); }, stop() { hand?.stop(); w.stop(); } };
    },

    // Five loose pictures, five places on the page.
    last(next) {
      const D = data.order, line = el('p', { class: 'note', 'aria-live': 'polite' }, D.text), slots = el('ol', { class: 'slots' }), pile = el('div', { class: 'pile' }), list = [null, null, null, null, null]; let hand, busy = false;
      const card = (id, act, small) => el('button', { class: 'moment', 'aria-label': D.moments[id], onclick: act }, moment(id, dpr), el('span', { class: small ? 'cap' : '' }, D.moments[id]));
      const draw = () => { slots.replaceChildren(...list.map((id, i) => el('li', {}, id ? card(id, () => { if (busy) return; list[i] = null; play.lift(); draw(); }, true) : el('span', { class: 'empty' }, String(i + 1))))); pile.replaceChildren(...D.shuffled.filter(id => !list.includes(id)).map(id => card(id, () => { if (busy) return; list[list.indexOf(null)] = id; play.glue(); draw(); check(); }))); };
      const check = () => { if (list.includes(null)) { line.textContent = D.text; return; } busy = true; hand?.stop(); if (inOrder(list)) { line.textContent = D.right; g.state.solved = true; play.stamp(); return g.after(1700, next); } const bad = wrongPlaces(list); line.textContent = D.wrong; [...slots.children].forEach((li, i) => { if (bad.includes(i)) li.classList.add('loose'); }); play.string(1); g.after(1100, () => { bad.forEach(i => { list[i] = null; }); busy = false; draw(); }); };
      draw(); const main = el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, D.title), line, slots, pile)); g.show('digging', main); hand = guide(main, HAND, () => { const r = main.getBoundingClientRect(), b = pile.firstChild?.getBoundingClientRect(); return b ? [[b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]] : []; }, { first: 900 }); g.use({ stop: () => hand?.stop() });
    },

    // The last page of the book: the garden, and the poetry.
    closing(v, next) {
      const words = el('p', { class: 'words', 'aria-live': 'polite' }, data.closing.page), garden = el('div', { class: 'photo' }, bloom(dpr)), shelf = el('div', { class: 'case' }, bookcase(dpr)), page = el('div', { class: 'lastpage' }, garden, shelf), main = el('main', {}, el('h1', { class: 'hidden-text' }, 'The last page'), page, el('div', { class: 'low' }, words, g.btn('Go on', next, true))); g.show('closing', main);
      const spots = [6, 14, 21, 33, 40, 47, 56, 66, 74, 82, 89, 95]; g.after(900, () => { words.textContent = data.closing.bloom; }); spots.forEach((x, i) => g.after(1000 + i * 190, () => { garden.append(el('div', { class: 'bud', style: `left:${x}%;top:${74 + (i * 7) % 11}%` }, flowerPicture(i, 1.5))); if (i % 2 === 0) play.pop(i / 2); }));
      for (let i = 0; i < 7; i++) g.after(3700 + i * 260, () => { shelf.append(el('div', { class: 'book', style: `left:${10 + i * 11}%` }, book(i, 1.5))); play.shelve(); }); g.after(3700, () => { words.textContent = data.closing.poetry; }); if (v === 'closed') g.after(6000, () => { page.append(el('div', { class: 'stamped big' }, 'Case closed')); play.stamp(); });
    },
    acts, rewindTop: () => el('div', { class: 'pages', 'aria-hidden': 'true' }, ['2026', '2024', '2021'].map(y => el('span', {}, y))),
    choicePicture: x => x.id === 'report' ? letterBox(0.9) : flagSpot(0.9),
    after(x, buttons) { g.show('closing', el('main', {}, el('h1', { class: 'hidden-text' }, 'What happens now'), el('div', { class: 'lastpage' }, el('div', { class: 'photo' }, bloom(dpr)), el('div', { class: 'told' }, el('p', {}, x.after), el('p', { class: 'finding' }, data.rewind.dry))), el('div', { class: 'low' }, el('p', { class: 'words' }, data.rewind.end), buttons))); play.glue(); },
  };
});
