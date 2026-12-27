import { el, fill } from '../../shared/text.js';
import { VISITS, BEST, scoreCase, verdict } from '../../shared/score.js';
import { board } from '../../shared/board.js';
import data from './data.js';
import { settings, onSettings } from '../../shared/settings.js';
import { guide, openHelp, helpOpen } from '../../shared/help.js';
import { HAND } from './hand.js';
import { lab, printout } from './lab.js';
import { makeStage } from './stage.js';
import { closeUp, figure, teaGlass } from './art.js';
import { reviewPages } from '../../shared/review.js';
import { ownPhones, portion } from '../../shared/own.js';
import { ACTS } from './rewind.js';
import { begin, play, weather } from './noises.js';

const app = document.getElementById('app'), live = document.getElementById('say');
const say = text => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = fill(text); }); };
document.title = fill(`Case ${data.number}: ${data.title} | {game.title}`);

const MINUTES = 6;
let state, now = '', tool = null, clock = null, hand = null, redo = null, jobs = [];
const dpr = Math.min(2, devicePixelRatio || 1);
const fresh = (players, group, own) => ({ players, group, own, seen: [], who: {}, sorts: {}, picks: [], left: MINUTES * 60 });
const team = () => state.players > 1, turn = () => state.seen.length % state.players + 1, own = () => state?.own && !state.joined, visits = () => own() ? portion(state.own.size, state.own.me) : VISITS, visitsLeft = () => visits() - state.seen.length;

const stage = makeStage(() => redo?.());
onSettings(v => document.documentElement.classList.toggle('calm', v.calm));
const after = (ms, fn) => jobs.push(setTimeout(fn, settings.calm ? 0 : ms));

// Any tap ends a running movement at once. The first tap also starts the sound.
addEventListener('pointerdown', e => { begin(); app.style.setProperty('--x', `${e.clientX}px`); app.style.setProperty('--y', `${e.clientY}px`); for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations !== Infinity) try { a.finish(); } catch { /* endless */ } }, true);
addEventListener('keydown', begin, true);

// After the board the weather belongs to the ending. Everywhere else it rains.
const LATE = ['closing', 'result', 'review', 'rewind'];
function show(name, ...parts) {
  now = name;
  tool?.stop(); tool = null; hand?.stop(); hand = null; redo = null; clearInterval(clock); jobs.forEach(clearTimeout); jobs = [];
  document.body.classList.toggle('out', name === 'street' || name === 'closing');
  if (!LATE.includes(name)) dusk();
  app.className = name; app.replaceChildren(...parts, name !== 'street' && name !== 'closing' ? el('button', { class: 'btn round corner', 'aria-label': 'Help', onclick: () => help() }, '?') : ''); scrollTo(0, 0);
  const head = app.querySelector('h1'); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
const useTool = t => { tool = t; t.start(); };
const sheet = (title, ...parts) => el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('h1', {}, title), parts));
const btn = (text, onclick, main) => el('button', { class: main ? 'btn main' : 'btn', onclick }, text);

/* ---------- start, call, practice ---------- */
function start() {
  const begin = (n, group, own) => { state = fresh(n, group, own); call(); };
  show('start', sheet(data.title, el('p', {}, 'Who is on the case tonight?'),
    el('div', { class: 'row' }, btn('On my own', () => begin(1), true), btn('With a class, on one screen', () => begin(1, true))),
    el('p', { style: 'margin-top:16px' }, 'Or a team that passes one device around:'),
    el('div', { class: 'row' }, [2, 3, 4, 5].map(n => btn(`${n} players`, () => begin(n)))),
    el('p', { style: 'margin-top:16px' }, 'Or a team where everybody has a phone:'), el('div', { class: 'row' }, btn('Everybody has a phone', () => phones.pick(own => begin(1, false, own)))),
    el('p', { class: 'small', style: 'margin-top:16px' }, 'Case 1. About 12 minutes. Draft: the story is invented and its technical content is not yet checked.')));
}
function call() {
  show('call', sheet('The call', data.call.map(p => el('p', {}, p)), el('div', { class: 'row' }, btn('Take the case', () => { play.pick(); yard(); }, true))));
  guest();
}

function yard() {
  const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Watch once, or tap to start.');
  const go = btn('Skip to the street', street);
  const t = lab({ site: data.sites.yard, demo: true, onDemoEnd: () => { note.textContent = 'Your turn. Three old things are buried in this sand. Find them.'; }, onChange: r => {
    note.textContent = r.found === r.total ? 'All three. You can drive it.' : `${r.found} of ${r.total} found.`;
    if (r.found === r.total) { go.textContent = 'Go to the street'; go.classList.add('main'); }
  } });
  show('yard', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, 'First, a minute in the yard'), el('p', {}, 'Push the scanner along the sand. Turn the dial to look lower.'), t.node, note, el('div', { class: 'row' }, go))));
  useTool(t);
}

/* ---------- the street ---------- */
const time = s => s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Time is up';
function street() {
  if (!stage.scene) return after(60, street);
  const left = visitsLeft(), tick = el('span', { class: 'clock' }, time(state.left)), scene = el('main', { class: 'scene' });
  const status = left ? `${left} of ${visits()} visits left` : 'No visits left';
  show('street', el('header', { class: 'bar' }, el('h1', { class: 'goal' }, data.goal), el('span', { class: 'left' }, status), tick, el('button', { class: 'btn round', 'aria-label': 'Help', onclick: () => help(true) }, '?')), scene,
    el('footer', { class: 'bar' }, el('p', {}, own() ? (left ? 'Say where you go, so that nobody goes there twice.' : 'Your visits are done. Show your code.') : left ? (team() ? `Choose together. Player ${turn()} goes to look.` : state.group ? 'Let the class choose the next place.' : 'Tap a place to visit it.') : 'Time to put it all together.'), btn(own() ? 'Show my code' : 'Open the evidence board', left ? early : boardScreen, !left)));
  const lay = () => {
    const k = stage.unit(), { spots } = stage.scene;
    scene.style.height = stage.height() + 'px';
    scene.replaceChildren(...data.visits.map(v => {
      const been = state.seen.includes(v.id), s = spots[v.id];
      return el('button', { class: been ? 'place been' : 'place', style: `left:${(s.x - s.w / 2) * k}px;top:${(s.y - s.h) * k}px;width:${s.w * k}px;height:${s.h * k}px`, onclick: () => { play.pick(); visit(v); } }, el('span', { class: 'tag' }, v.place, been && el('small', {}, team() ? `player ${state.who[v.id]}` : 'visited')));
    }));
    // keep every label on the screen and clear of the others
    const done = [];
    for (const tag of [...scene.querySelectorAll('.tag')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)) {
      const r = tag.getBoundingClientRect(), dx = Math.max(6 - r.left, Math.min(0, innerWidth - 6 - r.right)); let dy = 0;
      for (const q of done) if (r.left + dx < q.right + 4 && q.left < r.right + dx + 4 && r.top + dy < q.bottom + 3 && q.top < r.bottom + dy + 3) dy = q.bottom + 4 - r.top;
      tag.style.marginLeft = `${dx}px`; tag.style.marginTop = `${dy}px`; done.push({ left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy });
    }
    hand?.stop(); if (left) hand = guide(scene, HAND, () => data.visits.filter(v => !state.seen.includes(v.id)).map(v => [spots[v.id].x * k - 8, (spots[v.id].y - spots[v.id].h * 0.35) * k]), { first: left === visits() ? 900 : 5000 });
  };
  lay(); redo = lay;
  clock = setInterval(() => { if (helpOpen() || state.left <= 0) return; state.left--; tick.textContent = time(state.left); if (!state.left) say('Time is up. Finish your thought, then open the board.'); }, 1000);
}
function early() {
  const n = visitsLeft();
  show('ask', sheet(own() ? 'Finish your visits now?' : 'Open the board now?', el('p', {}, `You still have ${n} ${n === 1 ? 'visit' : 'visits'}. Once the board is open, the street is closed.`), el('div', { class: 'row' }, btn('Keep looking', street, true), btn(own() ? 'Show my code' : 'Open the board', boardScreen))));
}
function help(outside) {
  tool?.skip?.();
  openHelp({
    demo: () => lab({ site: data.sites.yard, demo: true }),
    steps: [`${own() ? `You can visit ${visits()} of the 8 places on the street. Your team visits the others.` : `Visit ${VISITS} of the 8 places on the street.`} The clock is stopped while you read this.`, ...(state && team() ? ['Only one player sees each clue, then tells the others from memory.'] : []), ...(state?.own ? ['Talk to your team, but keep your screen to yourself. At the end your phone shows a code for the shared board.'] : []), 'The scanner: push it along, turn the dial to look lower.', 'On the board, choose up to four links in the chain of causes.', 'For each link say how sure you are: Proven, Likely or Guess. Honest marks score best.'],
    actions: [...(outside ? [['Practise in the yard', yard], ['Facilitator: go to the board', boardScreen]] : []), ...(state && !LATE.includes(now) ? [['Facilitator: go to the review', () => reviewScreen(0)]] : [])],
  });
}

function visit(v) {
  if (own() && (state.seen.includes(v.id) || !visitsLeft())) return show('ask', sheet(v.place, el('p', {}, state.seen.includes(v.id) ? 'You were there. Tell your team what you remember.' : 'Your visits are all used. Your team is waiting for your code.'), el('div', { class: 'row' }, !visitsLeft() && btn('Show my code', boardScreen, true), btn('Back to the street', street, visitsLeft() > 0))));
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
  const next = isNew && team() ? () => told(v, who) : isNew && own() ? () => show('ask', sheet('Tell your team', el('p', {}, `What did you find at: ${v.place}? Say it from memory. Do not show your screen.`), el('div', { class: 'row' }, btn('I have told them', street, true)))) : street, text = [el('p', { class: 'finding' }, v.clue), el('p', {}, v.found)];
  if (v.lab && isNew) return scan(v, next, text);
  const leave = btn(isNew && (team() || own()) ? 'Fold it away' : isNew ? 'Pin it and go on' : 'Back to the street', () => { if (isNew) play.pin(); next(); }, true), open = btn(v.who ? 'Listen' : 'Turn it over', () => flip(), true);
  const back = el('div', { class: 'side back' }, el('h1', {}, v.who || v.place), text), card = el('div', { class: `card${v.who ? ' person' : ''}` }, el('div', { class: 'side front' }, v.lab ? '' : closeUp(v.id, dpr * 1.2), el('span', { class: 'label' }, v.who || v.place)), back);
  const flip = () => { if (card.classList.contains('over')) return; card.classList.add('over'); v.who ? play.tap() : play.turn(); back.inert = false; open.replaceWith(leave); leave.focus({ preventScroll: true }); say(v.clue); };
  back.inert = true; card.addEventListener('click', flip);
  show('visit', el('main', { class: 'page' }, card, el('div', { class: 'row middle' }, open)));
  if (v.lab || !isNew) { card.classList.add('over'); back.inert = false; open.replaceWith(leave); }
}
function scan(v, next, text) {
  const paper = el('div', { class: 'print', hidden: true }, text), hint = el('p', { class: 'note' }, 'Push it along the market street, all the way, as deep as the dial goes.');
  const leave = btn(team() || own() ? 'Fold it away' : 'Pin it and go on', () => { play.pin(); next(); }, true); leave.hidden = true;
  const read = btn('Read the printout', () => reveal());
  const reveal = () => { if (!paper.hidden) return; paper.hidden = false; hint.hidden = true; read.remove(); leave.hidden = false; play.turn(); say(v.clue); };
  const t = lab({ site: data.sites.street, onChange: r => { if (r.covered > 0.75) reveal(); } });
  show('visit', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, v.place), hint, t.node, paper, el('div', { class: 'row' }, leave, read)))); useTool(t);
}
function told(v, who) { show('ask', sheet(`Player ${who}, tell the others`, el('p', {}, `What did you find at: ${v.place}? From memory, no peeking.`), el('div', { class: 'row' }, btn('I have told them', street, true)))); }

/* ---------- board and result ---------- */
const phones = ownPhones({ data, show, sheet, btn, state: () => state, board: () => boardScreen(), again: () => again() });
function boardScreen() {
  if (own()) return phones.share();
  show('boarding', el('main', { class: 'page' }, el('h1', {}, team() ? 'The evidence board, open for everybody' : 'The evidence board'), board({ data, state, say, onDone: judge, noise: play })));
}
// The street answers first: rain, lamps, tea, stamp. Then the sheet with the score.
function judge() {
  const v = verdict(scoreCase(state.picks, state.seen, data).score);
  if (v !== 'closed') return result();
  const words = el('p', { class: 'words', 'aria-live': 'polite' }, 'The rain stops.'), cup = el('div', { class: 'cup' }, teaGlass(false, false, dpr), el('div', { class: 'stream' }), el('div', { class: 'tea' }, teaGlass(true, false, dpr)));
  const on = btn('See the result', result, true), low = el('div', { class: 'low' }, words, on);
  show('closing', el('main', {}, el('h1', { class: 'hidden-text' }, 'Case closed'), cup, low));
  stage.rain(0); weather(0.04);
  const n = stage.lampCount(), step = 2600 / n; for (let i = 1; i <= n; i++) after(1400 + i * step, () => { stage.light(i); if (i % Math.ceil(n / 14) === 1 || n < 14) play.lamp(Math.floor(i * 14 / n)); });
  after(1500, () => { words.textContent = 'The market lamps come on, one by one.'; });
  after(4500, () => { words.textContent = 'The tea stall owner pours a cup.'; cup.classList.add('pour'); play.pour(); });
  after(6600, () => { app.firstChild.append(el('div', { class: 'stamp big' }, 'Case closed')); play.stamp(); });
}
function dusk() { stage.dry(false); stage.back(false); stage.rain(1); stage.light(0); weather(1); }
const guest = () => { const g = figure(dpr * 1.4); g.classList.add('visitor'); app.querySelector('.page').prepend(g); };
const again = () => { state = fresh(state.own ? 1 : state.players, state.group, state.own); street(); };
const office = () => el('a', { class: 'btn', href: '../../index.html' }, 'Back to the office');
function result() {
  const { score } = scoreCase(state.picks, state.seen, data), v = verdict(score), [title, line] = data.endings[v], cold = v === 'cold';
  const go = [btn('Hear what {detective.short} thinks', () => { play.turn(); reviewScreen(0); }, !cold), btn(v === 'closed' ? 'Play again' : 'Go round again', again, cold)];
  show('result', sheet(title, cold ? el('div', { class: 'coldcup' }, teaGlass(true, true, dpr)) : el('div', { class: 'stamp' }, title), el('p', { class: 'score' }, `${score} of ${BEST}`), el('p', {}, line), el('div', { class: 'row' }, cold ? go.reverse() : go))); guest();
  if (v === 'closed') { stage.rain(0); stage.light(stage.lampCount()); } else if (v === 'nearly') after(450, play.stamp); else after(300, play.cold);
}

/* ---------- review and rewind ---------- */
const thumb = id => id === 'scan' ? printout(data.sites.street) : closeUp(id, 0.5);
function reviewScreen(n) {
  const pages = reviewPages({ data, state, picture: thumb }), page = pages[n], turn = to => { play.turn(); reviewScreen(to); };
  show('review', el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('p', { class: 'small count' }, `{detective.name}, ${n + 1} of ${pages.length}`), el('h1', {}, page.title), page.parts,
    el('div', { class: 'row' }, n < pages.length - 1 ? btn('Next page', () => turn(n + 1), true) : btn('Turn the evening back', rewind, true), n > 0 && btn('Page before', () => turn(n - 1)))))); guest();
}
function rewind() {
  stage.back(true); stage.light(0); stage.rain(1); weather(0.5); play.back();
  const tried = state.tried ||= [], pictures = { word: () => closeUp('report', 0.7), cover: () => closeUp('lid', 0.7), hole: () => ACTS.hole({}, () => {}).node.querySelector('canvas') };
  show('rewind', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, 'The evening before'), el('p', {}, data.rewind.intro),
    el('div', { class: 'choices' }, data.rewind.choices.map(c => el('button', { class: 'choice', onclick: () => { play.pick(); act(c); } }, pictures[c.id](), el('span', {}, c.title), tried.includes(c.id) && el('small', {}, 'tried')))),
    el('div', { class: 'row' }, btn('Back to the review', () => reviewScreen(2)), office()))));
  after(1800, () => { stage.back(false); stage.rain(0.35); stage.dry(true); });
}
function act(c) {
  stage.back(false); stage.rain(0.35); const on = btn('See what happens', () => morning(c), true); on.disabled = true;
  const t = ACTS[c.act](c, () => { on.disabled = false; });
  show('rewind', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, c.title), t.node, el('div', { class: 'row' }, on, btn('Choose another', rewind))))); stage.dry(true); useTool(t);
}
function morning(c) {
  if (!state.tried.includes(c.id)) state.tried.push(c.id);
  show('closing', el('main', {}, el('h1', { class: 'hidden-text' }, 'What happens now'), el('div', { class: 'slip' }, el('p', {}, c.after), el('p', { class: 'finding' }, data.rewind.dry)), el('div', { class: 'low' }, el('p', { class: 'words' }, data.rewind.end),
    el('div', { class: 'row' }, state.tried.length < 3 && btn('Change something else', rewind), btn('Play again', again), office()))));
  stage.dry(true); stage.rain(0); weather(0.04); stage.light(stage.lampCount()); [0, 2, 4, 5].forEach((k, i) => after(200 + i * 160, () => play.lamp(k)));
}

start();
