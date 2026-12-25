import { el, fill } from '../../shared/text.js';
import { VISITS, BEST, scoreCase, verdict } from '../../shared/score.js';
import { board } from '../../shared/board.js';
import data from './data.js';
import { ICONS, HAND } from './icons.js';
import { lab } from './lab.js';

const app = document.getElementById('app'), live = document.getElementById('say');
const say = text => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = fill(text); }); };
document.title = fill(`Case ${data.number}: ${data.title} | {game.title}`);

const MINUTES = 6;
let state, tool = null, clock = null, handTimer = null;
const fresh = players => ({ players, seen: [], who: {}, sorts: {}, picks: [], left: MINUTES * 60 });
const team = () => state.players > 1, turn = () => state.seen.length % state.players + 1, visitsLeft = () => VISITS - state.seen.length;

function show(name, ...parts) {
  tool?.stop(); tool = null; clearInterval(clock); clearTimeout(handTimer);
  app.className = name; app.replaceChildren(...parts); scrollTo(0, 0);
  const head = app.querySelector('h1'); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
const sheet = (title, ...parts) => el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('h1', {}, title), parts));
const btn = (text, onclick, main) => el('button', { class: main ? 'btn main' : 'btn', onclick }, text);

/* ---------- start, call, practice ---------- */
function start() {
  const begin = n => { state = fresh(n); call(); };
  show('start', sheet(data.title, el('p', {}, 'Who is on the case tonight?'),
    el('div', { class: 'row' }, btn('On my own', () => begin(1), true), btn('With a class, on one screen', () => begin(1))),
    el('p', {}, 'Or a team that passes one device around:'),
    el('div', { class: 'row' }, [2, 3, 4, 5].map(n => btn(`${n} players`, () => begin(n)))),
    el('p', { class: 'small' }, 'Case 1. About 12 minutes. Draft: the story is invented and its technical content is not yet checked.')));
}
function call() { show('call', sheet('The call', data.call.map(p => el('p', {}, p)), el('div', { class: 'row' }, btn('Take the case', yard, true)))); }

function yard() {
  const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Three old things are buried in this sand. Find them.');
  const go = btn('Skip to the street', street);
  tool = null; const t = lab({ site: data.sites.yard, onChange: r => {
    note.textContent = r.found === r.total ? 'All three. You can drive it.' : `${r.found} of ${r.total} found.${r.covered > 0 || r.found ? '' : ' Turn the dial to look lower, then push again.'}`;
    if (r.found === r.total) { go.textContent = 'Go to the street'; go.classList.add('main'); }
  } });
  show('yard', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, 'First, a minute in the yard'), el('p', {}, 'Push the scanner along the sand. Turn the dial to look lower.'), t.node, note, el('div', { class: 'row' }, go))));
  tool = t;
}

/* ---------- the street ---------- */
const time = s => s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Time is up';
function street() {
  const left = visitsLeft(), tick = el('span', { class: 'clock' }, time(state.left));
  const hand = el('div', { class: 'hand', svg: HAND });
  const places = data.visits.map(v => {
    const been = state.seen.includes(v.id);
    return el('button', { class: `place p-${v.id}${been ? ' been' : ''}`, onclick: () => visit(v) }, el('span', { class: 'pic', svg: ICONS[v.id] }), el('span', { class: 'tag' }, v.place, been && el('small', {}, team() ? ` seen by player ${state.who[v.id]}` : ' visited')));
  });
  const status = left ? `${left} of ${VISITS} visits left` : 'No visits left';
  show('street', el('header', { class: 'bar' }, el('h1', { class: 'goal' }, data.goal), el('span', { class: 'left' }, status), tick, el('button', { class: 'btn round', 'aria-label': 'Help', onclick: help }, '?')),
    el('main', { class: 'scene' }, el('div', { class: 'sky' }), el('div', { class: 'road' }), el('div', { class: 'ground' }), el('div', { class: 'break', 'aria-hidden': 'true' }), places, left === VISITS && hand),
    el('footer', { class: 'bar' }, el('p', {}, left ? (team() ? `Choose together. Player ${turn()} goes to look.` : 'Tap a place to visit it.') : 'Time to put it all together.'), btn('Open the evidence board', left ? early : boardScreen, !left)));
  clock = setInterval(() => { if (state.left > 0) { state.left--; tick.textContent = time(state.left); if (!state.left) say('Time is up. Finish your thought, then open the board.'); } }, 1000);
  handTimer = setTimeout(() => hand.classList.add('show'), 900);
}
function early() {
  const n = visitsLeft();
  show('ask', sheet('Open the board now?', el('p', {}, `You still have ${n} ${n === 1 ? 'visit' : 'visits'}. Once the board is open, the street is closed.`), el('div', { class: 'row' }, btn('Keep looking', street, true), btn('Open the board', boardScreen))));
}
function help() {
  show('ask', sheet('How it works', el('p', {}, 'The clock is stopped while you read this.'),
    el('ol', {}, el('li', {}, `Visit ${VISITS} of the 8 places.`), el('li', {}, 'On the board, choose up to four links in the chain of causes.'), el('li', {}, 'For each link say how sure you are: Proven, Likely or Guess. Honest marks score best.')),
    team() && el('p', {}, 'Team: only one player sees each clue, then tells the others from memory.'),
    el('div', { class: 'row' }, btn('Back to the street', street, true), btn('Try the scanner in the yard', yard), btn('Facilitator: go to the board', boardScreen))));
}

function visit(v) {
  if (state.seen.includes(v.id)) {
    if (!team()) return clue(v);
    return show('ask', sheet(v.place, el('p', {}, `Player ${state.who[v.id]} was there. Ask them what they saw.`), el('div', { class: 'row' }, btn('Back to the street', street, true))));
  }
  if (!visitsLeft()) return show('ask', sheet(v.place, el('p', {}, 'Five visits, and they are all used. The board is waiting.'), el('div', { class: 'row' }, btn('Open the evidence board', boardScreen, true), btn('Back to the street', street))));
  if (!team()) return clue(v);
  show('ask', sheet(`Give this to player ${turn()}`, el('p', {}, 'Everybody else looks away. Remember what you see: you will tell it, not show it.'), el('div', { class: 'row' }, btn(`I am player ${turn()}`, () => clue(v), true), btn('Choose another place', street))));
}
function clue(v) {
  const isNew = !state.seen.includes(v.id), who = turn();
  if (isNew) { state.who[v.id] = who; state.seen.push(v.id); }
  const next = isNew && team() ? () => told(v, who) : street, text = [el('p', { class: 'finding' }, v.clue), el('p', {}, v.found)];
  const out = el('div', { class: 'row' }, btn(isNew && team() ? 'Fold it away' : 'Back to the street', next, !v.lab));
  if (!v.lab || !isNew) return show('visit', sheet(v.who || v.place, el('div', { class: 'big', svg: ICONS[v.id] }), text, out));
  const paper = el('div', { class: 'print', hidden: true }, text), hint = el('p', { class: 'note' }, 'Push it along the market street, all the way, as deep as the dial goes.');
  const open = () => { if (!paper.hidden) return; paper.hidden = false; hint.hidden = true; out.firstChild.classList.add('main'); out.children[1]?.remove(); say(v.clue); };
  out.append(btn('Read the printout', open)); out.firstChild.hidden = true;
  const reveal = () => { open(); out.firstChild.hidden = false; };
  out.children[1].onclick = reveal;
  const t = lab({ site: data.sites.street, onChange: r => { if (r.covered > 0.75) reveal(); } });
  show('visit', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, v.place), hint, t.node, paper, out))); tool = t;
}
function told(v, who) { show('ask', sheet(`Player ${who}, tell the others`, el('p', {}, `What did you find at: ${v.place}? From memory, no peeking.`), el('div', { class: 'row' }, btn('I have told them', street, true)))); }

/* ---------- board and result ---------- */
function boardScreen() {
  show('boarding', el('main', { class: 'page' }, el('h1', {}, team() ? 'The evidence board, open for everybody' : 'The evidence board'), board({ data, state, say, onDone: result })));
}
function result() {
  const { score, rows } = scoreCase(state.picks, state.seen, data), v = verdict(score), [title, line] = data.endings[v];
  const again = () => { state = fresh(state.players); street(); };
  const why = r => { const c = data.causes.find(c => c.id === r.id); return el('li', { class: r.holds ? 'holds' : 'falls' }, el('h3', {}, c.text), el('p', {}, r.holds ? (r.mark === r.honest ? `Holds, and ${label(r.mark)} was honest. +3` : `Holds, but from what you saw the honest mark was ${label(r.honest)}, not ${label(r.mark)}. +2`) : `Does not hold. ${c.why} ${r.points}`)); };
  const details = el('div', { hidden: v === 'cold' }, el('h2', {}, 'Your chain'), el('ul', { class: 'causes' }, rows.map(why)), rows.filter(r => r.holds).length < 4 && el('p', {}, `${4 - rows.filter(r => r.holds).length} of the four links ${rows.filter(r => r.holds).length === 3 ? 'is' : 'are'} still missing.`));
  const row = el('div', { class: 'row' }, btn(v === 'closed' ? 'Play again' : 'Go round again', again, true), btn('New players', start));
  if (v === 'cold') row.append(btn('See my chain first', e => { details.hidden = false; e.currentTarget.remove(); }));
  show('result', sheet(title, el('p', { class: 'score' }, `${score} of ${BEST}`), el('p', {}, line), details, row));
}
const label = m => ({ proven: 'Proven', likely: 'Likely', guess: 'Guess' })[m];

start();
