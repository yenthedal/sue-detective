import { el, fill } from './text.js';
import { VISITS, BEST, scoreCase, verdict } from './score.js';
import { board } from './board.js';
import { settings, onSettings } from './settings.js';
import { openHelp, helpOpen } from './help.js';
import { reviewPages } from './review.js';
import { ownPhones, portion } from './own.js';

// The course of a case: call, practice, visits, board, result, review, rewind. It has no looks of its own.
// The case gives the pictures, sounds, places and tools through `make(g)`, and its own style.css.
export function createGame(data, play, make) {
  const app = document.getElementById('app'), live = document.getElementById('say');
  const say = text => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = fill(text); }); };
  document.title = fill(`Case ${data.number}: ${data.title} | {game.title}`);
  let tool = null, clock = null, jobs = [], now = '';
  const g = { app, data, say, play, state: null };
  const team = g.team = () => g.state.players > 1, turn = g.turn = () => g.state.seen.length % g.state.players + 1, own = () => g.state?.own && !g.state.joined, visits = g.visits = () => own() ? portion(g.state.own.size, g.state.own.me) : VISITS, left = g.left = () => visits() - g.state.seen.length;
  const fresh = (players, group, own) => { g.state = { players, group, own, seen: [], who: {}, sorts: {}, picks: [], tried: [], solved: false, left: 6 * 60 }; };
  g.after = (ms, fn) => jobs.push(setTimeout(fn, settings.calm ? 0 : ms));
  onSettings(v => document.documentElement.classList.toggle('calm', v.calm));

  // Any tap ends a running movement at once. The first tap also starts the sound.
  addEventListener('pointerdown', () => { play.begin(); for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations !== Infinity) try { a.finish(); } catch { /* endless */ } }, true);
  addEventListener('keydown', play.begin, true);

  const btn = g.btn = (text, onclick, main) => el('button', { class: main ? 'btn main' : 'btn', onclick }, text);
  const sheet = g.sheet = (title, ...parts) => el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('h1', {}, title), parts));
  g.helpButton = place => el('button', { class: `btn round${place ? ` ${place}` : ''}`, 'aria-label': 'Help', onclick: () => help() }, '?');
  g.use = t => { tool = t; t.start?.(); };
  const show = g.show = (name, ...parts) => {
    tool?.stop?.(); tool = null; clearInterval(clock); jobs.forEach(clearTimeout); jobs = []; now = name;
    app.className = name; app.replaceChildren(...parts, name === 'field' || name === 'closing' ? '' : g.helpButton('corner')); scrollTo(0, 0); c.mood?.(name);
    const head = app.querySelector('h1'); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
  };
  // Who looks at a clue in a team: the next player, unless the case gives each player their own seat.
  const reader = v => c.reader?.(v) ?? turn(), words = (key, ...a) => c.words?.[key]?.(...a);
  const row = (...b) => el('div', { class: 'row' }, b), office = g.office = () => el('a', { class: 'btn', href: '../../index.html' }, 'Back to the office');

  function start() {
    const begin = (n, group, own) => { fresh(n, group, own); call(); };
    show('start', sheet(data.title, el('p', {}, data.who), row(btn('On my own', () => begin(1), true), btn('With a class, on one screen', () => begin(1, true))),
      el('p', { style: 'margin-top:16px' }, 'Or a team that passes one device around:'), row([2, 3, 4, 5].map(n => btn(`${n} players`, () => begin(n)))),
      el('p', { style: 'margin-top:16px' }, 'Or a team where everybody has a phone:'), row(btn('Everybody has a phone', () => phones.pick(own => begin(1, false, own)))),
      el('p', { class: 'small', style: 'margin-top:16px' }, `Case ${data.number}. About 12 minutes. Draft: the story is invented and its technical content is not yet checked.`)));
  }
  function call() { show('call', sheet('The call', c.portrait(), data.call.map(p => el('p', {}, p)), row(btn('Take the case', () => { play.pick(); practice(); }, true)))); }
  function practice() {
    const note = el('p', { class: 'note', 'aria-live': 'polite' }, 'Watch once, or tap to start.'), go = btn('Skip to the visits', field);
    const t = c.practice({ demo: true, onDemoEnd: () => { note.textContent = data.practice.turn; }, onDone: () => { note.textContent = data.practice.done; go.textContent = 'Start the visits'; go.classList.add('main'); } });
    show('practice', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, data.practice.title), el('p', {}, data.practice.text), t.node, note, row(go)))); g.use(t);
  }

  /* ---------- visits ---------- */
  g.time = () => { const s = g.state.left; return s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Time is up'; };
  function field() {
    show('field'); const n = left(), tick = el('span', { class: 'clock' }, g.time());
    const t = c.field({ tick, status: n ? `${n} of ${visits()} visits left` : 'No visits left', hint: !n ? own() ? 'Your visits are done. Show your code.' : 'Time to put it all together.' : own() ? 'Say where you go, so that nobody goes there twice.' : team() ? words('hint') ?? `Choose together. Player ${turn()} goes to look.` : g.state.group ? 'Let the class choose the next place.' : 'Tap a place to visit it.', open: btn(own() ? 'Show my code' : 'Open the evidence board', n ? early : accuse, !n), visit });
    app.replaceChildren(...t.nodes); g.use(t); app.querySelector('h1').tabIndex = -1;
    clock = setInterval(() => { if (helpOpen() || g.state.left <= 0) return; g.state.left--; tick.textContent = g.time(); if (!g.state.left) say('Time is up. Finish your thought, then open the board.'); }, 1000);
  }
  g.field = () => field();
  function early() { const n = left(); show('ask', sheet(own() ? 'Finish your visits now?' : 'Open the board now?', el('p', {}, `You still have ${n} ${n === 1 ? 'visit' : 'visits'}. Once the board is open, the visits are over.`), row(btn('Keep looking', field, true), btn(own() ? 'Show my code' : 'Open the board', accuse)))); }
  function visit(v) {
    play.pick();
    if (own() && (g.state.seen.includes(v.id) || !left())) return show('ask', sheet(v.place, el('p', {}, g.state.seen.includes(v.id) ? 'You were there. Tell your team what you remember.' : 'Your visits are all used. Your team is waiting for your code.'), row(!left() && btn('Show my code', accuse, true), btn('Go back', field, left() > 0))));
    if (g.state.seen.includes(v.id)) return team() ? show('ask', sheet(v.place, el('p', {}, `Player ${g.state.who[v.id]} was there. Ask them what they saw.`), row(btn('Go back', field, true)))) : clue(v);
    if (!left()) return show('ask', sheet(v.place, el('p', {}, 'Five visits, and they are all used. The board is waiting.'), row(btn('Open the evidence board', accuse, true), btn('Go back', field))));
    if (!team()) return clue(v);
    show('ask', sheet(`Give this to player ${reader(v)}`, el('p', {}, words('give', v) ?? 'Everybody else looks away. Remember what you see: you will tell it, not show it.'), row(btn(`I am player ${reader(v)}`, () => clue(v), true), btn('Choose another place', field))));
  }
  function clue(v) {
    const isNew = !g.state.seen.includes(v.id), who = reader(v);
    if (isNew) { g.state.who[v.id] = who; g.state.seen.push(v.id); }
    const next = isNew && team() ? () => show('ask', sheet(`Player ${who}, tell the others`, el('p', {}, words('tell', v) ?? `What did you find at: ${v.place}? From memory, no peeking.`), row(btn('I have told them', field, true)))) : own() && isNew ? () => show('ask', sheet('Tell your team', el('p', {}, `What did you find at: ${v.place}? Say it from memory. Do not show your screen.`), row(btn('I have told them', field, true)))) : field;
    const leave = btn(!isNew ? 'Go back' : team() || own() ? 'Put it away' : 'Pin it and go on', () => { if (isNew) play.pin(); next(); }, true), text = [el('p', { class: 'finding' }, v.clue), el('p', {}, v.found)];
    if (v.tool && isNew) {
      const paper = el('div', { class: 'print', hidden: true }, text), hint = el('p', { class: 'note' }, v.tool.hint), read = btn(v.tool.skip, () => reveal()); leave.hidden = true;
      const reveal = () => { if (!paper.hidden) return; paper.hidden = false; hint.hidden = true; read.remove(); leave.hidden = false; play.turn(); say(v.clue); };
      const t = c.tools[v.id](reveal); show('visit', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, v.place), hint, t.node, paper, row(leave, read)))); return g.use(t);
    }
    const open = btn(v.open || (v.who ? 'Listen' : 'Unfold it'), () => flip(), true), back = el('div', { class: 'back' }, el('h1', {}, v.who || v.place), text), card = el('div', { class: `card${v.who ? ' person' : ''}` }, el('div', { class: 'front' }, c.picture(v.id)), back);
    const flip = quiet => { if (card.classList.contains('over')) return; card.classList.add('over'); if (quiet !== true) { v.who ? play.tap() : play.turn(); say(v.clue); } back.inert = false; open.replaceWith(leave); leave.focus({ preventScroll: true }); };
    back.inert = true; card.addEventListener('click', () => flip()); show('visit', el('main', { class: 'page' }, card, el('div', { class: 'row middle' }, open))); if (!isNew) flip(true);
  }

  /* ---------- board, ending, review ---------- */
  const phones = ownPhones({ data, show, sheet, btn, state: () => g.state, board: () => accuse(), again: () => again() });
  function accuse() { if (own()) return phones.share(); show('boarding', el('main', { class: 'page' }, el('h1', {}, team() ? 'The evidence board, open for everybody' : 'The evidence board'), c.besideBoard?.(), board({ data, state: g.state, say, onDone: judge, noise: play }))); }
  g.verdict = () => verdict(scoreCase(g.state.picks, g.state.seen, data).score);
  // A cold trail goes straight to a second try. Otherwise the case may ask for one last action first.
  function judge() { const v = g.verdict(); if (v === 'cold') return result(); const end = () => c.closing(v, result); c.last ? c.last(end) : end(); }
  function result() {
    const { score } = scoreCase(g.state.picks, g.state.seen, data), v = verdict(score), [title, line] = data.endings[v], cold = v === 'cold';
    const go = [btn('Hear what {detective.short} thinks', () => { play.turn(); cold && c.last && !g.state.solved ? c.last(() => c.closing(v, () => review(0))) : review(0); }, !cold), btn(v === 'closed' ? 'Play again' : 'Go round again', again, cold)];
    show('result', sheet(title, c.portrait(), c.mark(v), el('p', { class: 'score' }, `${score} of ${BEST}`), el('p', {}, line), row(cold ? go.reverse() : go))); v === 'cold' ? g.after(300, play.cold) : g.after(300, play.stamp);
  }
  const again = g.again = () => { const s = g.state; fresh(s.own ? 1 : s.players, s.group, s.own); field(); };
  function review(n) {
    const pages = reviewPages({ data, state: g.state, picture: id => c.picture(id, 0.5) }), page = pages[n], to = m => { play.turn(); review(m); };
    show('review', el('main', { class: 'page' }, el('section', { class: 'sheet' }, el('p', { class: 'small count' }, `{detective.name}, ${n + 1} of ${pages.length}`), el('h1', {}, page.title), page.parts,
      row(n < pages.length - 1 ? btn('Next page', () => to(n + 1), true) : btn(data.rewind.button, rewind, true), n > 0 && btn('Page before', () => to(n - 1))))));
  }
  function rewind() {
    play.back();
    show('rewind', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, c.rewindTop?.(), el('h1', {}, data.rewind.title), el('p', {}, data.rewind.intro),
      el('div', { class: 'choices' }, data.rewind.choices.map(x => el('button', { class: 'choice', onclick: () => { play.pick(); act(x); } }, c.choicePicture(x), el('span', {}, x.title), g.state.tried.includes(x.id) && el('small', {}, 'tried')))), row(btn('Back to the review', () => review(2)), office()))));
  }
  function act(x) {
    const on = btn('See what happens', () => { if (!g.state.tried.includes(x.id)) g.state.tried.push(x.id); c.after(x, row(g.state.tried.length < data.rewind.choices.length && btn('Change something else', rewind), btn('Play again', again), office())); }, true); on.disabled = true;
    const t = c.acts[x.id](x, () => { on.disabled = false; }); show('rewind', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, x.title), t.node, row(on, btn('Choose another', rewind))))); g.use(t);
  }
  const LATE = ['start', 'digging', 'closing', 'result', 'review', 'rewind'];
  function help() {
    tool?.skip?.(); const team1 = g.state && team();
    openHelp({ demo: () => c.practice({ demo: true, onDone() {}, onDemoEnd() {} }), steps: [`${own() ? `You can visit ${visits()} of the ${data.visits.length} places. Your team visits the others.` : `Visit ${VISITS} of the ${data.visits.length} places.`} The clock is stopped while you read this.`, team1 && 'Only one player sees each clue, then tells the others from memory.', g.state?.own && 'Talk to your team, but keep your screen to yourself. At the end your phone shows a code for the shared board.', data.practice.help, 'On the board, choose up to four links in the chain of causes.', 'For each link say how sure you are: Proven, Likely or Guess. Honest marks score best.'].filter(Boolean),
      actions: [...(now === 'field' ? [['Practise again', practice], ['Facilitator: go to the board', accuse]] : []), ...(g.state && (!LATE.includes(now) || now === 'digging') ? [['Facilitator: go to the review', () => review(0)]] : [])] });
  }
  const c = make(g); start(); return g;
}
