import { el, fill } from './text.js';
document.title = fill('{game.title}: how to play');
const list = (...a) => el('ol', {}, a.map(t => el('li', {}, t))), part = (title, ...p) => [el('h2', {}, title), p];
document.querySelector('main').replaceChildren(...[
  el('h1', {}, 'How to play'),
  el('p', {}, 'Something has gone wrong under the street. Look at a few clues, find the causes, and say how sure you are.'),
  el('table', {}, el('tr', {}, ['Who', 'Devices', 'Choose this'].map(t => el('th', {}, t))), [['One player', 'One', 'On my own'], ['2 to 5 players', 'One for the team', '2, 3, 4 or 5 players'], ['2 to 5 players', 'One each', 'Everybody has a phone'], ['A class', 'One big screen', 'With a class']].map(r => el('tr', {}, r.map(t => el('td', {}, t))))),
  part('Every game', list('Read the call and try the practice.', 'There are eight places and only five visits. Choose well.', 'Open the evidence board. A thing or a document is Solid. A memory or an opinion is Shaky.', 'Choose up to four causes. Say Proven, Likely or Guess. Being sure and wrong costs the most.', 'Listen to {detective.short}, then go back and change one decision.')),
  part('One phone for the team', list('Choose the next place together.', 'Only the player on the screen looks. The others look away.', 'That player tells the others from memory and passes the phone on.', 'After five visits, everybody looks at the board together.')),
  part('Everybody has a phone', list('Sit together. Everybody opens the same case and takes a different player number.', 'The team has five visits together. Each phone shows how many are yours.', 'Say where you go, look alone, and tell the others from memory.', 'At the end each phone shows a code. Choose one phone for the board and type in the codes of the others.', 'Choose the causes together. The team gets one score.')),
  part('Several teams', list('Make teams of three or four. All teams play the same case.', 'Say "start" together and give 15 minutes.', 'Open "Team scores" on the big screen and type in the points.', 'Play Case 1 first. Play Case 6 last. It has its own way, with one phone for each team and no team scores.')),
  el('p', {}, 'The "?" button shows the help and stops the clock.'),
  el('div', { class: 'foot' }, el('a', { class: 'btn', href: 'index.html' }, 'Back to the office'), el('a', { class: 'btn', href: 'scores.html' }, 'Team scores')),
].flat(3));
