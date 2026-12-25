import { el } from '../../shared/text.js';
import { VISITS } from '../../shared/score.js';
import { settings } from '../../shared/settings.js';
import { createGame } from '../../shared/game.js';
import { guide } from '../../shared/help.js';
import { HAND } from '../../shared/hand.js';
import data from './data.js';
import { closeUp, portrait, room, town, four, planSheet, bookSheet, waitingRoom, teaRing } from './art.js';
import { interview, scrap } from './interview.js';
import { keep, lightsAt } from './logic.js';
import { acts } from './rewind.js';
import { play, level } from './noises.js';

const dpr = Math.min(2, devicePixelRatio || 1), nameOf = id => data.visits.find(v => v.id === id).place;
createGame(data, play, g => {
  const strips = () => g.state.strips ??= [];
  // Two strips side by side, as large as they go. Tap a strip to lay it down.
  function compare() {
    const slots = [el('div', { class: 'slot' }), el('div', { class: 'slot' })]; let turn = 0;
    const lay = (s, i, b) => { const slot = slots[turn]; slot.replaceChildren(scrap(s.text, nameOf(s.id), i)); turn = 1 - turn; play.tear(); };
    const list = strips().map((s, i) => el('button', { class: `scrap t${i % 3}`, onclick: () => lay(s, i) }, el('small', {}, nameOf(s.id)), s.text));
    g.show('compare', el('main', { class: 'page' }, el('h1', {}, 'The exact words'), el('p', { class: 'note' }, 'Tap a strip to lay it under the lamp. Two fit side by side.'), el('div', { class: 'slots' }, slots), el('div', { class: 'heap' }, list), el('div', { class: 'row' }, g.btn('Back to the table', g.field, true)))); strips().slice(0, 2).forEach((s, i) => { slots[i].append(scrap(s.text, nameOf(s.id), i)); });
  }
  const talk = v => reveal => interview({ id: v.id, story: v.story, say: v.say, hear: v.hear, asks: data.ask, onKeep: (kind, text) => { g.state.strips = keep(strips(), { id: v.id, kind, text }); }, onEnd: reveal });
  return {
    mood: name => level(name === 'closing' ? 0.4 : 1),
    portrait: () => el('div', { class: 'portrait' }, portrait('detective', dpr * 0.8, 440, 430)),
    picture: (id, k = 1) => closeUp(id, dpr * k),
    mark: v => el('div', { class: `mark-ring ${v}` }, teaRing(dpr), v === 'cold' ? '' : el('b', {}, v === 'closed' ? 'Case closed' : 'Nearly there')),
    practice: ({ demo, onDemoEnd, onDone }) => { let done = false; return interview({ id: 'seller', story: data.practice.story, say: data.practice.say, hear: data.practice.hear, asks: data.ask, demo, onDemoEnd, onKeep: () => { if (!done) { done = true; onDone(); } } }); },
    tools: Object.fromEntries(data.visits.filter(v => v.tool).map(v => [v.id, talk(v)])),
    besideBoard: () => strips().length > 0 && el('section', { class: 'words-kept' }, el('h2', {}, 'The exact words'), el('div', { class: 'heap' }, strips().map((s, i) => scrap(s.text, nameOf(s.id), i)))),

    // You sit at the table. Four people opposite, four things in front of you.
    field({ tick, status, hint, open, visit }) {
      const table = el('main', { class: 'room' }), left = g.left(), n = strips().length; let hand, was = '';
      const slate = el('aside', { class: 'slate' }, el('h1', { class: 'goal' }, data.goal), el('div', { class: 'glasses', role: 'img', 'aria-label': status }, Array.from({ length: VISITS }, (_, i) => el('i', { class: i < left ? '' : 'used' }))), el('span', { class: 'left' }, status), tick, el('p', {}, hint), !g.team() && n > 0 && g.btn(`Compare the words (${n})`, compare), open, g.helpButton());
      function build() {
        const w = table.clientWidth, h = table.clientHeight, now = `${w}x${h}`; if (!w || now === was) return; was = now; const { canvas, spots } = room(w, h, dpr), seen = g.state.seen;
        table.replaceChildren(canvas, el('div', { class: 'lamp', 'aria-hidden': 'true' }), ...data.visits.map(v => { const s = spots[v.id], pw = Math.max(64, s.w), top = s.y - s.h / 2, been = seen.includes(v.id); return el('button', { class: `place${been ? ' been' : ''}`, style: `left:${s.x - pw / 2}px;top:${top}px;width:${pw}px;height:${s.tag - top + 34}px`, onclick: () => visit(v) }, el('span', { class: 'tag' }, v.place, been && el('small', {}, g.team() ? `player ${g.state.who[v.id]}` : v.who ? 'heard' : 'seen'))); }));
        hand?.stop(); if (left) hand = guide(table, HAND, () => data.visits.filter(v => !seen.includes(v.id)).map(v => [spots[v.id].x - 8, spots[v.id].y]), { first: left === VISITS ? 900 : 5000 });
      }
      let later; const watch = new ResizeObserver(() => { clearTimeout(later); if (!was) build(); else later = setTimeout(build, 200); });
      return { nodes: [slate, table], start() { build(); watch.observe(table); }, stop() { hand?.stop(); watch.disconnect(); clearTimeout(later); } };
    },

    // The windows come on again, and four people want tea at the same time.
    closing(v, next) {
      const W = Math.min(1500, innerWidth), H = Math.max(560, innerHeight), t = town(W, H, Math.min(1.5, dpr)), over = el('canvas', { width: W, height: H }), x = over.getContext('2d'), words = el('p', { class: 'words', 'aria-live': 'polite' }, data.closing.dark), people = el('div', { class: 'people' }, el('p', { class: 'shout' }, data.closing.tea), four(dpr));
      const order = t.windows.map((w, i) => [Math.sin(i * 91.7), w]).sort((a, b) => a[0] - b[0]).map(p => p[1]); let lit = 0, frame;
      const glow = n => { for (; lit < n; lit++) { const [a, b, c, d] = order[lit]; x.fillStyle = 'rgba(255,205,110,.16)'; x.fillRect(a - 6, b - 6, c + 12, d + 12); x.fillStyle = lit % 4 ? '#ffd27a' : '#ffe9b8'; x.fillRect(a + 1, b + 1, c - 2, d - 2); if (lit < 24 || lit % 9 === 0) play.light(lit); } };
      const main = el('main', {}, t.canvas, over, el('h1', { class: 'hidden-text' }, 'The lights'), people, el('div', { class: 'low' }, words, g.btn('Go on', next, true))); g.show('closing', main);
      const t0 = performance.now(), step = now => { const f = settings.calm ? 1 : Math.min(1, (now - t0 - 1100) / 3200); glow(lightsAt(f, order.length)); if (f < 1) frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step); g.use({ stop: () => cancelAnimationFrame(frame) });
      g.after(1300, () => { words.textContent = data.closing.light; }); g.after(4700, () => { people.classList.add('in'); }); g.after(5500, () => { people.classList.add('shouting'); words.textContent = data.closing.back; play.four(); });
      if (v === 'closed') g.after(7600, () => { main.append(el('div', { class: 'chalked' }, 'Case closed')); play.stamp(); });
    },
    acts, rewindTop: () => el('div', { class: 'wallclock', 'aria-hidden': 'true' }, el('i', {}), el('i', {})),
    choicePicture: x => x.id === 'drawing' ? planSheet(0.8) : x.id === 'book' ? bookSheet(0.8) : waitingRoom(0.8),
    after(x, buttons) {
      const W = Math.min(1500, innerWidth), H = Math.max(560, innerHeight), t = town(W, H, Math.min(1.5, dpr)), over = el('canvas', { width: W, height: H }), q = over.getContext('2d'); t.windows.forEach(([a, b, c, d], i) => { if (i % 7) return; q.fillStyle = '#ffd27a'; q.fillRect(a + 1, b + 1, c - 2, d - 2); });
      g.show('closing', el('main', {}, t.canvas, over, el('h1', { class: 'hidden-text' }, 'What happens now'), el('div', { class: 'slip' }, el('p', {}, x.after), el('p', { class: 'finding' }, data.rewind.dry)), el('div', { class: 'low' }, el('p', { class: 'words' }, data.rewind.end), buttons))); play.drop();
    },
  };
});
