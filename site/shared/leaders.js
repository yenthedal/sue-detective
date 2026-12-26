import { el, fill } from './text.js';
import { CASES } from './cases.js';
// For the person who leads a session. The office page does not link here, because the printed sheets hold the answers.
document.title = fill('{game.title}: for the leader');
document.querySelector('main').replaceChildren(el('h1', {}, 'For the leader'),
  el('p', {}, 'Each case can be printed and played on paper. The printed sheets include the answers, so please do not send this page to players.'),
  ...CASES.filter(c => c.open).map(c => el('p', {}, el('a', { class: 'btn', href: `print.html?case=${c.number}` }, `Print case ${c.number}: ${c.title}`))),
  el('p', {}, el('a', { class: 'btn', href: 'index.html' }, 'Back to the office')));
