import { el } from '../../shared/text.js';
import { VISITS } from '../../shared/score.js';
import { settings } from '../../shared/settings.js';
import { createGame } from '../../shared/game.js';
import { guide } from '../../shared/help.js';
import { HAND } from '../../shared/hand.js';
import data from './data.js';
import { cloth, hearing, closeUp, medal, trench, clockPicture, deedSheet, minutesSheet } from './art.js';
import { SEATS, holder, teas, closes } from './logic.js';
import { pushFile } from './file.js';
import { acts } from './rewind.js';
import { play, level, runClock } from './noises.js';

const dpr = Math.min(2, devicePixelRatio || 1), floor = el('div', { id: 'floor', 'aria-hidden': 'true' }); document.body.prepend(floor);
let size = 0; const lay = () => { if (innerWidth === size) return; size = innerWidth; floor.replaceChildren(cloth(innerWidth, Math.max(700, innerHeight), 1)); }; lay(); let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(lay, 250); });

createGame(data, play, g => {
  const player = v => holder(g.state.players, v.seat), seatsOf = n => SEATS.filter(s => holder(g.state.players, s) === n).map(s => data.seats[s]).join(' and ');
  const open = v => reveal => { const place = el('div', { class: 'opening' }), t = pushFile({ seat: v.seat, number: v.file, onOpen: () => g.after(650, () => { place.replaceChildren(el('div', { class: 'inside' }, closeUp(v.id, dpr * 1.4))); reveal(); }) }); place.append(t.node); return { ...t, node: place }; };
  return {
    mood: name => { level(1); if (name !== 'closing') runClock(false); },
    portrait: () => el('div', { class: 'portrait' }, medal(dpr)),
    picture: (id, k = 1.2) => closeUp(id, dpr * k),
    mark: v => el('div', { class: `stamped ${v}` }, v === 'closed' ? 'Case closed' : v === 'nearly' ? 'Nearly there' : 'Next time'),
    practice: ({ demo, onDemoEnd, onDone }) => { const t = pushFile({ seat: 'city', number: 1, demo, onDemoEnd, onLand: () => { const n = t.node.parentNode?.querySelector('.note'); if (n) n.textContent = data.practice.pull; }, onOpen: onDone }); return t; },
    tools: Object.fromEntries(data.visits.map(v => [v.id, open(v)])),
    // In a team every player holds one or two seats. A fifth player is in the chair.
    reader: player,
    words: {
      hint: () => `The table chooses a file. ${[1, 2, 3, 4].filter(n => n <= g.state.players).map(n => `Player ${n}: ${seatsOf(n)}`).join('. ')}.${g.state.players === 5 ? ' Player 5 is in the chair.' : ''}`,
      give: v => `${data.seats[v.seat]} holds this file. Everybody else looks away. Remember it: you will be questioned, and you may not look again.`,
      tell: v => `You speak for: ${data.seats[v.seat]}. The table may ask you two questions about: ${v.place}. Answer from memory.`,
    },

    field({ tick, status, hint, open: button, visit }) {
      const table = el('main', { class: 'hearing' }), left = g.left(), cost = el('span', { class: 'cost' }), count = () => { cost.textContent = `Work has stopped. ${teas(360 - g.state.left)} teas so far.`; }; let hand, was = '', timer; count();
      const bar = el('aside', { class: 'bar' }, el('h1', { class: 'goal' }, data.goal), el('div', { class: 'stamps', role: 'img', 'aria-label': status }, Array.from({ length: VISITS }, (_, i) => el('i', { class: i < left ? '' : 'used' }))), el('span', { class: 'left' }, status), tick, cost, el('p', {}, hint), button, g.helpButton());
      function build() {
        const w = table.clientWidth, h = table.clientHeight, now = `${w}x${h}`; if (!w || now === was) return; was = now; const { canvas, spots } = hearing(w, h, dpr), seen = g.state.seen, k = spots.clock;
        table.replaceChildren(canvas, el('i', { class: 'second', 'aria-hidden': 'true', style: `left:${k.x}px;top:${k.y}px;height:${k.r * 0.66}px` }), ...data.visits.map(v => { const s = spots[v.id], pw = Math.max(56, s.w), top = s.y - s.h / 2, been = seen.includes(v.id); return el('button', { class: `place${been ? ' been' : ''}`, style: `left:${s.x - pw / 2}px;top:${top}px;width:${pw}px;height:${Math.max(48, s.tag - top)}px`, onclick: () => visit(v) }, el('span', { class: 'tag' }, v.place, been && el('small', {}, g.team() ? `player ${g.state.who[v.id]}` : 'opened'))); }));
        hand?.stop(); if (left) hand = guide(table, HAND, () => data.visits.filter(v => !seen.includes(v.id)).map(v => [spots[v.id].x - 8, spots[v.id].y]), { first: left === VISITS ? 900 : 5000 });
      }
      let later; const watch = new ResizeObserver(() => { clearTimeout(later); if (!was) build(); else later = setTimeout(build, 200); });
      return { nodes: [table, bar], start() { build(); watch.observe(table); timer = setInterval(count, 1000); }, stop() { hand?.stop(); watch.disconnect(); clearTimeout(later); clearInterval(timer); } };
    },

    // One order, three stamps.
    last(next) {
      const D = data.decide, print = el('b', { class: 'verdict' }), line = el('p', { class: 'note', 'aria-live': 'polite' }, D.text), view = el('div', { class: 'view' }, trench('open', dpr)), row = el('div', { class: 'orders' });
      const lay = () => { print.textContent = ''; print.classList.remove('on'); line.textContent = D.text; view.replaceChildren(trench('open', dpr)); row.replaceChildren(...D.options.map(o => el('button', { class: 'order', onclick: () => choose(o) }, el('b', {}, o.stamp), el('span', {}, o.text)))); };
      const choose = o => { print.textContent = o.stamp; void print.offsetWidth; print.classList.add('on'); play.thud(); if (closes(o.id)) { row.replaceChildren(); g.state.solved = true; return g.after(1500, next); } line.textContent = ''; line.append(o.after); row.replaceChildren(g.btn(D.retry, lay, true)); if (o.id === 'cut') play.saw(); else { view.replaceChildren(trench('covered', dpr), el('span', { class: 'later' }, 'Ten years later')); g.after(1700, () => view.replaceChildren(trench('open', dpr), el('span', { class: 'later' }, 'Ten years later'))); } };
      lay(); g.show('digging', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, D.title), view, el('p', { class: 'matter' }, D.order, ' ', print), line, row)));
    },

    // A brass plate is cut for the pipe, and the clock starts.
    closing(v, next) {
      const [a, b, d] = data.plate, letters = t => [...t].map(q => el('span', {}, q === ' ' ? '\u00a0' : q)), plate = el('div', { class: 'brass' }, el('b', { 'aria-label': a }, letters(a)), el('i', { 'aria-label': b }, letters(b)), el('small', { 'aria-label': d }, letters(d))), words = el('p', { class: 'words', 'aria-live': 'polite' }, data.closing.test), clock = el('div', { class: 'clockface' }, clockPicture(dpr, 0), el('u', { class: 'hour' }), el('u', { class: 'minute' }), el('u', { class: 'sweep' }));
      const main = el('main', {}, el('h1', { class: 'hidden-text' }, 'The pipe gets a name'), el('div', { class: 'stage' }, plate, clock), el('div', { class: 'low' }, words, g.btn('Go on', next, true))); g.show('closing', main);
      const all = [...plate.querySelectorAll('span')]; all.forEach((s, i) => g.after(1500 + i * 70, () => { s.classList.add('cut'); if (i % 2 === 0) play.engrave(); })); if (settings.calm) all.forEach(s => s.classList.add('cut')); g.after(1500, () => { words.textContent = data.closing.plate; });
      const end = 1500 + all.length * 70 + 500; g.after(end, () => { words.textContent = data.closing.clock; clock.classList.add('going'); runClock(true); }); if (v === 'closed') g.after(end + 1800, () => { main.append(el('div', { class: 'stamped big' }, 'Case closed')); play.stamp(); });
    },
    acts, rewindTop: () => el('div', { class: 'flip', 'aria-hidden': 'true' }, ['Today', '2016', 'The land sale'].map(t => el('span', {}, t))),
    choicePicture: x => x.id === 'deed' ? deedSheet(0.9) : minutesSheet(0.9),
    after(x, buttons) { runClock(true); g.show('closing', el('main', {}, el('h1', { class: 'hidden-text' }, 'What happens now'), el('div', { class: 'stage' }, el('div', { class: 'sheet slip' }, el('p', {}, x.after), el('p', { class: 'finding' }, data.rewind.dry)), el('div', { class: 'clockface going' }, clockPicture(dpr, 0), el('u', { class: 'hour' }), el('u', { class: 'minute' }), el('u', { class: 'sweep' }))), el('div', { class: 'low' }, el('p', { class: 'words' }, data.rewind.end), buttons))); play.drop(); },
  };
});
