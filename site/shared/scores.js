import { el, fill } from './text.js';
import { CASES } from './cases.js';
import { BEST } from './score.js';
import { ranking } from './ranking.js';
// Scores of several teams for the big screen. They stay on this device.
document.title = fill('{game.title}: team scores');
const main = document.querySelector('main'), KEY = 'team-scores', calm = matchMedia('(prefers-reduced-motion: reduce)').matches; main.className = 'letter wide';
let s = { game: 1, teams: [1, 2, 3, 4, 5].map(n => ({ name: `Team ${n}`, points: '' })) };
try { const old = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(old?.teams) && old.teams.length && old.teams.every(t => typeof t.name === 'string' && typeof t.points === 'string')) s = { game: Math.min(5, Math.max(1, +old.game || 1)), teams: old.teams.slice(0, 12) }; } catch { /* no storage */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* no storage */ } }, btn = (t, onclick) => el('button', { class: 'btn', onclick }, t), foot = (...b) => el('div', { class: 'foot' }, b), office = () => el('a', { class: 'btn', href: 'index.html' }, 'Back to the office');
function write() {
  const note = el('p', { role: 'alert' }), pick = el('select', { id: 'game', onchange: () => { s.game = +pick.value; keep(); } }, CASES.slice(0, 5).map(c => el('option', { value: c.number, selected: c.number === s.game }, `Case ${c.number}: ${c.title}`)));
  const show = () => { if (s.teams.some(t => t.points !== '' && !/^(\d|1[0-2])$/.test(t.points))) { note.textContent = `Points go from 0 to ${BEST}.`; return; } if (!s.teams.some(t => t.points !== '')) { note.textContent = 'Type in the points first.'; return; } result(); };
  main.replaceChildren(el('h1', {}, 'Team scores'), el('p', { class: 'field' }, el('label', { for: 'game' }, 'Played'), pick),
    el('div', { class: 'teams' }, s.teams.map((t, i) => { const name = el('input', { value: t.name, maxlength: 18, 'aria-label': `Name of team ${i + 1}`, oninput: () => { t.name = name.value; keep(); } }), points = el('input', { class: 'points', value: t.points, inputmode: 'numeric', maxlength: 2, placeholder: '0', 'aria-label': `Points of team ${i + 1}`, oninput: () => { t.points = points.value.trim(); keep(); } }); return el('p', {}, name, points, el('span', {}, `of ${BEST}`), s.teams.length > 2 && btn('Remove', () => { s.teams.splice(i, 1); keep(); write(); })); })),
    note, foot(btn('Show the scores', show), s.teams.length < 12 && btn('Add a team', () => { s.teams.push({ name: `Team ${s.teams.length + 1}`, points: '' }); keep(); write(); }), office()));
}
// The last place comes first and the best team last.
function result() {
  const list = ranking(s.teams), rows = list.map((t, i) => el('li', { class: t.place === 1 ? 'first' : '', style: `--w:${Math.max(3, t.points / BEST * 100)}%;--d:${calm ? 0 : (list.length - 1 - i) * 0.9}s` }, el('b', {}, `${t.place}.`), el('span', { class: 'name' }, t.name || 'A team'), el('span', { class: 'ink', 'aria-hidden': 'true' }), el('b', {}, t.points)));
  main.replaceChildren(el('h1', { tabindex: -1 }, CASES[s.game - 1].title), el('ol', { class: 'rank' }, rows), el('p', {}, 'Now ask every team: what did you find, and what did you miss?'), foot(btn('Change the points', write), btn('Next case', () => { s.teams.forEach(t => { t.points = ''; }); s.game = Math.min(5, s.game + 1); keep(); write(); }), office())); main.querySelector('h1').focus();
}
write();
