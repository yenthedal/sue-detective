import { el } from '../../shared/text.js';
import { VISITS } from '../../shared/score.js';
import { createGame } from '../../shared/game.js';
import { guide } from '../../shared/help.js';
import { HAND } from '../../shared/hand.js';
import data from './data.js';
import { tablePicture, planPicture, closeUp, gardenSheet, streetPhoto, streetSheet, deskCorner, teacup, asphalt, pipeHole, leaderPicture, tapePicture } from './art.js';
import { sheets } from './sheets.js';
import { digTool } from './dig.js';
import { acts } from './rewind.js';
import { play, level } from './noises.js';

const dpr = Math.min(2, devicePixelRatio || 1);
// the wooden table behind everything
const table = el('div', { id: 'table', 'aria-hidden': 'true' }); document.body.prepend(table); let size = '';
const lay = () => { const w = innerWidth, h = innerHeight, now = `${w}`; if (now === size) return; size = now; const p = tablePicture(w, Math.max(h, 700), Math.min(1.5, dpr)); table.replaceChildren(p); }; lay();
let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(lay, 250); });

const NS = 'http://www.w3.org/2000/svg', draw = (tag, props) => { const n = document.createElementNS(NS, tag); for (const k in props) n.setAttribute(k, props[k]); return n; };

createGame(data, play, g => ({
  mood: name => level(name === 'closing' ? 1.4 : 1),
  portrait: () => el('div', { class: 'portrait' }, deskCorner(dpr)),
  picture: (id, k = 1.2) => closeUp(id, dpr * k),
  mark: v => v === 'cold' ? el('div', { class: 'coldcup' }, teacup(true, dpr)) : el('div', { class: 'stamp' }, el('b', {}, v === 'closed' ? 'Closed' : 'Nearly'), el('small', {}, `Case ${data.number}`)),
  practice: ({ demo, onDemoEnd, onDone }) => sheets({ under: gardenSheet(false, 1.2), film: gardenSheet(true, 1.2), from: [0.2, -0.11], label: 'Move the clear sheet', demo, onDemoEnd, onMatch: onDone }),
  tools: { photo: reveal => sheets({ under: streetPhoto(false, 1.6), film: streetPhoto(true, 1.6), from: [-0.2, 0.12], label: 'Move the old photo', blink: true, onMatch: () => g.after(1700, reveal) }) },

  // The town plan with eight places. A yellow tape shows the way walked so far.
  field({ tick, status, hint, open, visit }) {
    const plan = el('main', { class: 'plan' }), left = g.left(); let hand, seenSize = '';
    const block = el('aside', { class: 'block' }, el('h1', { class: 'goal' }, data.goal), el('div', { class: 'weights', role: 'img', 'aria-label': status }, Array.from({ length: VISITS }, (_, i) => el('i', { class: i < left ? '' : 'used' }))), el('span', { class: 'left' }, status), tick, el('p', {}, hint), open, g.helpButton());
    function build() {
      const w = plan.clientWidth, h = plan.clientHeight, now = `${w}x${h}`; if (!w || now === seenSize) return; seenSize = now;
      const { canvas, spots } = planPicture(w, h, dpr), web = draw('svg', { class: 'way', 'aria-hidden': 'true' }), seen = g.state.seen;
      seen.slice(1).forEach((id, i) => { const a = spots[seen[i]], b = spots[id], d = `M${a.x} ${a.y}L${b.x} ${b.y}`, fresh = i === seen.length - 2; for (const cls of ['band', 'ticks']) web.append(draw('path', { d, class: cls + (fresh ? ' fresh' : ''), ...(cls === 'band' ? { pathLength: 1 } : {}) })); if (fresh) play.tape(); });
      const places = data.visits.map(v => { const s = spots[v.id], pw = Math.max(48, s.w), ph = Math.max(48, s.h), been = seen.includes(v.id); return el('button', { class: `place${been ? ' been' : ''}`, style: `left:${s.x - pw / 2}px;top:${s.y - ph / 2}px;width:${pw}px;height:${ph}px`, onclick: () => visit(v) }, el('span', { class: 'tag' }, v.place, been && el('small', {}, g.team() ? `player ${g.state.who[v.id]}` : 'visited'))); });
      plan.replaceChildren(canvas, web, ...places);
      // keep every label on the plan and clear of the others
      const done = [], frame = plan.getBoundingClientRect(); for (const tag of [...plan.querySelectorAll('.tag')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)) { const r = tag.getBoundingClientRect(), dx = Math.max(frame.left + 4 - r.left, Math.min(0, frame.right - 4 - r.right)); let dy = 0; for (const q of done) if (r.left + dx < q.r + 4 && q.l < r.right + dx + 4 && r.top + dy < q.b + 3 && q.t < r.bottom + dy + 3) dy = q.b + 4 - r.top; tag.style.marginLeft = `${dx}px`; tag.style.marginTop = `${dy}px`; done.push({ l: r.left + dx, r: r.right + dx, t: r.top + dy, b: r.bottom + dy }); }
      hand?.stop(); if (left) hand = guide(plan, HAND, () => data.visits.filter(v => !seen.includes(v.id)).map(v => [spots[v.id].x - 8, spots[v.id].y - 4]), { first: left === VISITS ? 900 : 5000 });
    }
    let later; const watch = new ResizeObserver(() => { clearTimeout(later); if (!seenSize) build(); else later = setTimeout(build, 200); });
    return { nodes: [plan, block], start() { build(); watch.observe(plan); }, stop() { hand?.stop(); watch.disconnect(); clearTimeout(later); } };
  },

  last(next) {
    let miss = 0; const note = el('p', { class: 'note', 'aria-live': 'polite' }, data.dig.text);
    const t = digTool({ onMatch: () => { note.textContent = data.dig.match; }, onDig: hit => { if (hit) { g.state.solved = true; return next(); } note.textContent = ''; note.append(el('span', {}, data.dig.miss[Math.min(miss++, data.dig.miss.length - 1)])); } });
    g.show('digging', el('main', { class: 'page' }, el('section', { class: 'sheet wide' }, el('h1', {}, data.dig.title), note, t.node))); g.use(t);
  },

  // The asphalt lifts like a lid, the pipe is there, the crew leader kisses the tape.
  closing(v, next) {
    const words = el('p', { class: 'words', 'aria-live': 'polite' }, data.closing.lift), lid = el('div', { class: 'lid' }, asphalt(400, 400, dpr)), hole = el('div', { class: 'hole' }, pipeHole(dpr), lid), man = el('div', { class: 'kiss' }, tapePicture(dpr), leaderPicture(dpr));
    const main = el('main', {}, asphalt(Math.min(1600, innerWidth), Math.max(560, innerHeight), 1), el('h1', { class: 'hidden-text' }, 'The hole'), hole, man, el('div', { class: 'low' }, words, g.btn('Go on', next, true))); g.show('closing', main);
    g.after(900, () => { hole.classList.add('open'); play.lift(); }); g.after(2700, () => { words.textContent = data.closing.there; }); g.after(4500, () => { man.classList.add('in'); words.textContent = data.closing.kiss; }); g.after(5900, () => { man.classList.add('smack'); play.kiss(); });
    if (v === 'closed') g.after(7000, () => { main.append(el('div', { class: 'stamp big' }, el('b', {}, 'Closed'), el('small', {}, `Case ${data.number}`))); play.stamp(); });
  },
  acts, rewindTop: () => el('div', { class: 'years', 'aria-hidden': 'true' }, el('span', {}, 'Today'), el('span', {}, '2011'), el('span', {}, '1998')),
  choicePicture: x => x.id === 'milestone' ? streetSheet(true, 460, 0.8, 34) : streetSheet(false, 460, 0.8, 34),
  after(x, buttons) {
    const main = el('main', {}, asphalt(Math.min(1600, innerWidth), Math.max(560, innerHeight), 1), el('h1', { class: 'hidden-text' }, 'What happens now'), el('div', { class: 'hole open' }, pipeHole(dpr), el('div', { class: 'lid' }, asphalt(400, 400, dpr))), el('div', { class: 'slip' }, el('p', {}, x.after), el('p', { class: 'finding' }, data.rewind.dry)), el('div', { class: 'low' }, el('p', { class: 'words' }, data.rewind.end), buttons)); g.show('closing', main); play.lift();
  },
}));
