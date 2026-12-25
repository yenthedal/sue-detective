import { el, fill } from '../../shared/text.js';
import { settings, onSettings } from '../../shared/settings.js';
import { openHelp, helpOpen } from '../../shared/help.js';
import data from './data.js';
import { MOMENTS, SPARE, VISITS, LOST, shortcuts, bonus, daysUsed, outcome, named, score, best, verdict, undo } from './logic.js';
import { stage, tuba, spring, lit, autumn } from './stage.js';
import { sky, rainSheet, garland, sweets, daySheet, portrait, closeUp, cardBack, mirror, chair, petal } from './art.js';
import { play, setMode } from './noises.js';

// This case has its own course: run the job, come back in autumn, look, name the causes, turn the last card.
const app = document.getElementById('app'), live = document.getElementById('say'), root = document.documentElement, dpr = Math.min(2, devicePixelRatio || 1);
document.title = fill(`Case ${data.number}: ${data.title} | {game.title}`);
const back = el('div', { id: 'sky', 'aria-hidden': 'true' }), rain = el('div', { id: 'rain', 'aria-hidden': 'true' }); document.body.prepend(back, rain); let size = 0, wait;
const lay = () => { if (innerWidth === size) return; size = innerWidth; const h = Math.max(700, innerHeight); back.replaceChildren(sky(size, h, 0), sky(size, h, 1)); }; lay(); addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(lay, 250); }); rain.append(rainSheet(), rainSheet()); rain.querySelectorAll('canvas').forEach(q => { const u = q.toDataURL(); rain.style.setProperty('--rain', `url(${u})`); }); rain.replaceChildren();
let s = null, tool = null, jobs = [], clock = 0, now = '', part = 1;
const say = t => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = fill(t); }); }, after = (ms, fn) => jobs.push(setTimeout(fn, settings.calm ? 0 : ms)), team = () => s.players > 1;
onSettings(v => root.classList.toggle('calm', v.calm));
addEventListener('pointerdown', () => { play.begin(); for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations !== Infinity) try { a.finish(); } catch { /* endless */ } }, true); addEventListener('keydown', play.begin, true);
const btn = (text, onclick, main) => el('button', { class: main ? 'btn main' : 'btn', onclick }, text), row = (...b) => el('div', { class: 'row' }, b), office = () => el('a', { class: 'btn', href: '../../index.html' }, 'Back to the office'), helpButton = (cls = '') => el('button', { class: `btn round ${cls}`, 'aria-label': 'Help', onclick: help }, '?');
const board = (title, ...parts) => el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('h1', {}, title), parts)), me = () => s.name || (team() || s.group ? 'my friends' : 'my friend');
// Which season it is: spring is yellow with a band, autumn is grey with rain. The colours run out slowly.
function season(autumnal) { root.classList.toggle('autumn', autumnal); setMode(autumnal ? 'rain' : 'band'); }
function show(name, ...parts) { tool?.stop?.(); tool = null; clearInterval(clock); jobs.forEach(clearTimeout); jobs = []; now = name; app.className = name; app.replaceChildren(...parts, ['job', 'field', 'again', 'fade'].includes(name) ? '' : helpButton('corner')); scrollTo(0, 0); const h = app.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
const use = t => { tool = t; t.start(); };

function start() {
  part = 1; season(false); const name = el('input', { id: 'name', maxlength: 18, autocomplete: 'off' }), begin = (players, group) => { s = { players, group, name: name.value.trim(), choices: {}, step: 0, turn: 0, seen: [], who: {}, picks: [], left: 300, fixed: null }; call(); };
  show('start', board(data.title, el('p', {}, data.who), el('p', { class: 'badge' }, el('label', { for: 'name' }, data.name), name), row(btn('On my own', () => begin(1), true), btn('With a class, on one screen', () => begin(1, true))), el('p', {}, 'Or a team that passes one device around:'), row([2, 3, 4, 5].map(n => btn(`${n} players`, () => begin(n)))), el('p', { class: 'small' }, `Case ${data.number}. About 14 minutes. Draft: the story is invented and its technical content is not yet checked.`)));
}
function call() { play.phone(); show('call', board('The call', data.call.map(p => el('p', {}, p)), row(btn('Take the job', () => { play.tap(); practice(); }, true)))); }
function practice() {
  const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Watch once, or tap to start.'), go = btn('Skip to the job', job), t = tuba({ demo: true, onDemoEnd: () => { note.textContent = data.practice.turn; }, onDone: () => { note.textContent = data.practice.done; go.textContent = 'Start the job'; go.classList.add('main'); } });
  show('practice', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, data.practice.title), el('p', {}, data.practice.text), t.node, note, row(go)))); use(t);
}

/* ---------- part 1: run the job ---------- */
const FACE = { check: 0, worker: 0.1, marks: 0, spot: 0.1, handover: 2.2, scrape: 0 }; // from where each moment can be seen
function job() {
  part = 1; season(false); const m = data.moments[s.step], text = el('p', { class: 'client', 'aria-live': 'polite' }, s.step ? data.moments[s.step - 1].client : 'My lamp! I am so happy.'), hint = el('p', { class: 'hint', 'aria-live': 'polite' }), days = el('div', { class: 'days', role: 'img', 'aria-label': `${bonus(s.choices)} of ${SPARE} spare days left` }, Array.from({ length: SPARE }, (_, i) => el('i', { class: i < SPARE - daysUsed(s.choices) ? '' : 'used' }, daySheet(1.5))));
  const who = team() ? `Player ${s.step % s.players + 1} decides.` : '', call = el('button', { class: 'place call', onclick: () => ask() }, m.who), view = stage({ look: () => spring(s.step, s.choices), turn: s.turn, spots: [{ id: m.id, at: m.spot, z: 118, node: call }], onTurn: list => { hint.textContent = `${who} ${list.length ? 'Somebody is waving. Tap the sign.' : 'Somebody is calling. Turn the corner.'}`; } });
  const area = el('div', { class: 'area' }, view.node), bar = el('aside', { class: 'bar' }, el('h1', { class: 'goal' }, data.goal), days, el('span', { class: 'left' }, `${bonus(s.choices)} spare days left`), el('div', { class: 'phone' }, el('b', {}, 'The client'), text), hint, helpButton());
  function ask() {
    play.tap(); s.turn = view.turn; const flip = s.step % 2, sides = [['care', m.care, 'One day'], ['short', m.short, 'No time at all']]; if (flip) sides.reverse();
    const sheet = el('div', { class: 'ask', role: 'group', 'aria-label': m.who }, el('h2', { tabindex: -1 }, m.who), el('p', {}, m.text), who && el('p', { class: 'hint' }, who), el('div', { class: 'signs' }, sides.map(([k, t, cost]) => el('button', { class: 'post', onclick: () => choose(k) }, el('b', {}, t), el('small', {}, cost))))); area.append(sheet); sheet.querySelector('h2').focus(); call.hidden = true;
  }
  function choose(k) { play.sign(); s.choices[m.id] = k; if (k === 'care') play.day(); s.step++; s.turn = view.turn; s.step < MOMENTS.length ? job() : finish(); }
  show('job', el('main', { class: 'field' }, area, bar)); use(view);
}
function finish() {
  const n = bonus(s.choices), f = data.finish, view = stage({ look: () => lit(s.choices), turn: s.turn, hand: false }), go = btn(f.go, fade, true);
  show('done', el('main', { class: 'field' }, el('div', { class: 'area' }, view.node), el('aside', { class: 'bar end' }, el('h1', { class: 'goal' }, f.title), el('p', {}, n ? f.some : f.none), n > 0 && el('div', { class: 'boxes', role: 'img', 'aria-label': `${n} boxes of sweets` }, Array.from({ length: n }, () => sweets(1.5))), go))); use(view); view.turnTo(Math.round(s.turn / Math.PI / 2) * Math.PI * 2 + 0.25); play.fanfare();
}
// The colour runs out of the street, the rain begins, and a phone rings.
function fade() {
  part = 2; const end = outcome(s.choices), t0 = performance.now(), grey = () => settings.calm ? 1 : Math.min(1, Math.max(0, (performance.now() - t0 - 500) / 2600)), view = stage({ look: () => { const k = grey(); return k < 0.35 ? { ...lit(s.choices), grey: k } : autumn('none', s.choices, k); }, turn: s.turn, hand: false });
  show('fade', el('main', { class: 'field' }, el('div', { class: 'area' }, view.node), el('p', { class: 'title' }, data.later))); use(view); season(true); after(4300, () => play.phone()); after(5200, () => call2(end)); app.firstChild.addEventListener('click', () => call2(end), { once: true });
}
function call2(end) { season(true); show('call', board('The phone rings', el('div', { class: 'portrait' }, portrait(dpr)), data.call2[end].map(p => el('p', {}, p)), row(btn('Go and look', () => { play.tap(); s.turn = 0; field(); }, true)))); }

/* ---------- part 2: the same corner ---------- */
const kind = id => s.choices[id], left = () => VISITS - s.seen.length, time = () => `${Math.floor(s.left / 60)}:${String(s.left % 60).padStart(2, '0')}`;
function field() {
  const end = outcome(s.choices), n = left(), tick = el('span', { class: 'clock' }, time()), hint = el('p', { class: 'hint' }), spots = data.places.map(p => ({ id: p.id, at: p.spot, z: p.id === 'check' ? 66 : 92, done: () => s.seen.includes(p.id) || !n, node: el('button', { class: `place${s.seen.includes(p.id) ? ' been' : ''}`, onclick: () => look(p) }, p.place, s.seen.includes(p.id) && el('small', {}, team() ? `player ${s.who[p.id]}` : 'seen')) }));
  const view = stage({ look: () => autumn(end, s.choices), turn: s.turn, spots, hand: n > 0, onTurn: list => { const hiding = data.places.filter(p => !s.seen.includes(p.id) && !list.includes(p.id)).length; hint.textContent = !n ? 'Time to put it all together.' : hiding ? 'There is more round the back. Turn the corner.' : team() ? `Choose together. Player ${s.seen.length % s.players + 1} goes to look.` : 'Tap a sign to look there.'; } });
  show('field', el('main', { class: 'field' }, el('div', { class: 'area' }, view.node), el('aside', { class: 'bar' }, el('h1', { class: 'goal' }, data.goal2), el('span', { class: 'left' }, n ? `${n} of ${VISITS} visits left` : 'No visits left'), tick, hint, btn('Open the evidence board', () => n ? early() : accuse(), !n), helpButton()))); use({ start: () => view.start(), stop: () => { s.turn = view.turn; view.stop(); } });
  clock = setInterval(() => { if (!helpOpen() && !document.hidden && s.left > 0) { s.left--; tick.textContent = time(); if (!s.left) hint.textContent = 'It is getting late. Open the board when you are ready.'; } }, 1000);
}
function early() { const n = left(); show('ask2', board('Open the board now?', el('p', {}, `You still have ${n} ${n === 1 ? 'visit' : 'visits'}.`), row(btn('Keep looking', field, true), btn('Open the board', accuse)))); }
function look(p) {
  play.tap(); if (s.seen.includes(p.id)) return team() ? show('ask2', board(p.place, el('p', {}, `Player ${s.who[p.id]} was there. Ask them what they remember.`), row(btn('Back to the corner', field, true)))) : clue(p);
  if (!left()) return show('ask2', board(p.place, el('p', {}, 'Five visits, and they are all used. The board is waiting.'), row(btn('Open the evidence board', accuse, true), btn('Back to the corner', field)))); const who = s.seen.length % s.players + 1;
  if (team()) return show('ask2', board(`Give this to player ${who}`, el('p', {}, 'Everybody else looks away. Remember what you see: you will tell it, not show it.'), row(btn(`I am player ${who}`, () => clue(p, who), true)))); clue(p, who);
}
function clue(p, who) {
  const fresh = !s.seen.includes(p.id), [a, b] = p[kind(p.id)]; if (fresh) { s.seen.push(p.id); s.who[p.id] = who; } p.id === 'handover' && kind(p.id) === 'short' ? play.radio() : play.turn();
  const next = fresh && team() ? () => show('ask2', board(`Player ${who}, tell the others`, el('p', {}, `What did you find at: ${p.place}? From memory, no peeking.`), row(btn('Told them', field, true)))) : field;
  show('visit', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, p.place), el('div', { class: 'inside' }, closeUp(p.id, kind(p.id), dpr * 1.4)), el('div', { class: 'print' }, el('p', { class: 'finding' }, a), el('p', {}, b)), row(btn(!fresh ? 'Back to the corner' : team() ? 'Put it away' : 'Pin it and go on', () => { play.pin(); next(); }, true)))));
}

/* ---------- the cards, and the last one ---------- */
function accuse() {
  const B = data.board, count = el('p', {}, ''), tell = () => { count.textContent = s.picks.length ? `${s.picks.length} ${s.picks.length === 1 ? 'card' : 'cards'} chosen.` : 'No card chosen.'; };
  const cards = data.causes.map(k => { const b = el('button', { class: 'cause', 'aria-pressed': s.picks.includes(k.id), onclick: () => { const on = s.picks.includes(k.id); s.picks = on ? s.picks.filter(x => x !== k.id) : [...s.picks, k.id]; b.setAttribute('aria-pressed', !on); play.pin(); tell(); } }, el('span', {}, k.text)); return b; }); tell();
  show('boarding', el('main', { class: 'page' }, el('h1', {}, B.title), el('section', { class: 'board' }, el('h2', {}, B.found), el('ul', {}, data.places.filter(p => s.seen.includes(p.id)).map(p => el('li', { class: 'clue' }, closeUp(p.id, kind(p.id), 0.6), el('div', {}, el('h3', {}, p.place), el('p', {}, p[kind(p.id)][0]))))), el('h2', {}, B.ask), el('p', {}, B.how), el('div', { class: 'causes' }, cards), el('div', { class: 'foot' }, count, btn(B.done, last, true)))));
}
function last() {
  const M = data.mirror, end = outcome(s.choices), note = el('p', { class: 'says', 'aria-live': 'polite' }, M[end]), place = el('div', { class: 'after' }), card = el('button', { class: 'flipper', 'aria-label': M.turn, onclick: turn }, el('span', { class: 'face' }, cardBack(dpr)), el('span', { class: 'face glass' }, mirror(dpr))); let over = false;
  function turn() { if (over) return; over = true; card.classList.add('over'); play.glass(); after(900, () => { note.textContent = ''; note.append(el('b', {}, team() ? M.team : M.solo), ' ', fill(M.line)); say(`${team() ? M.team : M.solo} ${M.line}`); place.replaceChildren(row(btn('Go on', result, true))); }); }
  place.append(row(btn(M.turn, turn, true))); show('last', el('main', { class: 'page' }, el('section', { class: 'sheet wide lastcard' }, el('div', {}, el('h1', {}, M.title), el('ol', { class: 'chain' }, s.picks.map(id => el('li', {}, data.causes.find(k => k.id === id).text))), note, place), card)));
}
function result() {
  const v = verdict(s.picks, s.choices), [title, line] = data.endings[v], top = best(s.choices), go = [btn('Hear what {detective.short} thinks', () => review(0), v !== 'cold'), btn(v === 'closed' ? 'Play again' : 'Look once more', v === 'closed' ? start : () => { Object.assign(s, { seen: [], who: {}, picks: [], left: 300, turn: 0 }); field(); }, v === 'cold')];
  show('result', board(title, el('div', { class: 'portrait' }, portrait(dpr)), el('div', { class: `stamped ${v}` }, v === 'closed' ? 'Case closed' : v === 'nearly' ? 'Nearly there' : 'Look again'), el('p', { class: 'score' }, top ? `${score(s.picks, s.choices)} of ${top}` : data.endings.clean), el('p', {}, top ? line : data.endings.cleanLine), row(v === 'cold' ? go.reverse() : go))); after(250, play.stamp);
}

/* ---------- quiet and kind ---------- */
function review(n) {
  const R = data.review, end = outcome(s.choices), own = shortcuts(s.choices), hit = named(s.picks, s.choices), lost = LOST[end], pile = (k, cls) => el('div', { class: `pile ${cls}` }, Array.from({ length: k }, () => daySheet(1.2)), !k && el('span', {}, 'None')); let title, parts;
  if (n === 0) { title = 'Your street'; parts = [el('p', { class: 'says' }, R.quote.replace('{player}', me())), el('div', { class: 'heads' }, el('h3', {}, 'Your way'), el('h3', {}, 'The long way')), el('ol', { class: 'way' }, data.moments.map(m => { const short = own.includes(m.id); return el('li', { class: short ? 'differs' : 'same' }, el('span', {}, m[kind(m.id)] ?? m.care), el('b', { class: 'sign' }, short ? '\u2260' : '='), el('span', {}, m.care), el('p', {}, short ? `${R.why[m.id]} ${hit.includes(m.id) ? 'You named it.' : 'This one you did not name.'}` : s.picks.includes(m.id) ? 'You named this one, but it was done with care.' : 'Done with care. The note is still there.')); }))]; }
  if (n === 1) { title = 'The days'; parts = [el('div', { class: 'piles' }, el('div', {}, el('h3', {}, `Saved in spring: ${own.length}`), pile(own.length, 'saved')), el('div', {}, el('h3', {}, `Lost in autumn: ${lost}`), pile(lost, 'lost'))), el('p', {}, R.days[end]), own.length <= 1 && el('div', { class: 'offer' }, el('div', { class: 'chair' }, chair(dpr)), el('p', { class: 'says' }, R.chair))]; }
  if (n === 2) { title = 'What the street teaches'; parts = [el('p', { class: 'idea' }, R.idea), el('p', {}, R.term)]; }
  play.turn(); show('review', board(title, el('p', { class: 'small count' }, `{detective.name}, ${n + 1} of 3`), parts, row(n < 2 ? btn('Next page', () => review(n + 1), true) : btn(data.rewind.button, () => { s.fixed = { ...s.choices }; again(); }, true), n > 0 && btn('Page before', () => review(n - 1)))));
}

/* ---------- turn one sign round, and watch the street again ---------- */
function again() {
  const W = data.rewind, none = !shortcuts(s.choices).length, first = shortcuts(s.fixed).length; let sunny = none || first <= 1; const greyOf = () => sunny ? 0 : { dry: 0.6, flood: 1, near: 0 }[outcome(s.fixed)]; let grey = sunny ? 0 : greyOf(); season(!sunny); if (sunny) setMode('band');
  const paint = () => { grey += (greyOf() - grey) * (settings.calm ? 1 : 0.05); return outcome(s.fixed) === 'near' ? { ...lit(s.fixed), grey: grey < 0.02 ? 0 : grey } : autumn(outcome(s.fixed), s.fixed, grey); }, view = stage({ look: paint, turn: s.turn, hand: false });
  const note = el('p', { class: 'says', 'aria-live': 'polite' }, none ? W.none : W.intro), signs = el('div', { class: 'signs small' }), foot = el('div', { class: 'row' }), area = el('div', { class: 'area' }, view.node);
  const party = () => { play.cheer(); setMode('band'); root.classList.remove('autumn'); for (let i = 0; i < 26; i++) area.append(el('i', { class: 'petal', 'aria-hidden': 'true', style: `left:${(i * 37) % 100}%;--d:${(i % 9) * 0.35}s;--s:${0.6 + (i % 5) * 0.16}` }, petal(1.5))); area.append(el('div', { class: 'stamped big' }, 'The festival is on')); note.textContent = ''; note.append(fill(`${none ? W.none : W.near} ${W.end}`)); foot.replaceChildren(btn('Play again', start), office()); };
  const own = shortcuts(s.choices); signs.replaceChildren(...own.map(id => { const m = data.moments.find(q => q.id === id), b = el('button', { class: 'post', onclick: () => { if (s.fixed[id] === 'care') return; s.fixed = undo(s.fixed, id); b.classList.add('turned'); b.replaceChildren(el('b', {}, m.care), el('small', {}, 'Turned round')); play.sign(); const e = outcome(s.fixed); if (e === 'near') { if (!sunny || first <= 1) { sunny = true; after(900, party); } signs.querySelectorAll('.post:not(.turned)').forEach(q => { q.disabled = true; }); } else note.textContent = W[e]; } }, el('b', {}, m.short), el('small', {}, 'Turn this sign')); return b; }));
  foot.append(btn('Back to the review', () => review(2)), office()); show('again', el('main', { class: 'field' }, area, el('aside', { class: 'bar end' }, el('h1', { class: 'goal' }, W.title), note, signs, foot))); use(view); view.turnTo(Math.round(s.turn / Math.PI / 2) * Math.PI * 2 + 0.2); if (none) after(900, party);
}

function help() {
  tool?.skip?.(); const steps = part === 1 ? [data.practice.help, 'Two signs, one choice. Some choices cost a day. You have six spare days.', 'Every spare day that is left is a box of sweets.', s && team() && 'Take turns: one player decides, then the next one.'] : ['Pull the corner to turn it. Tap a sign to look there. You can visit five of the six places. The clock is stopped while you read this.', s && team() && 'Only one player sees each clue, then tells the others from memory.', 'On the board, choose every card that happened on this street.'];
  const skip = () => { for (const m of MOMENTS) s.choices[m] ??= 'care'; }; openHelp({ demo: () => tuba({ demo: true }), steps: steps.filter(Boolean), actions: !s ? [] : now === 'job' ? [['Practise again', practice], ['Facilitator: finish the job', () => { skip(); s.step = MOMENTS.length; finish(); }]] : ['field', 'visit', 'ask2', 'boarding', 'last'].includes(now) ? [...(now === 'field' ? [['Facilitator: go to the board', accuse]] : []), ['Facilitator: go to the review', () => review(0)]] : ['practice', 'call'].includes(now) && part === 1 ? [['Facilitator: finish the job', () => { skip(); finish(); }]] : [] });
}
start();
