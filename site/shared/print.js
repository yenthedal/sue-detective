import { el, fill } from './text.js';
import { CASES } from './cases.js';
import { VISITS, BEST, MAX_LINKS } from './score.js';
import { bestPaths } from './path.js';

// Paper version of a case, made from the same data.js as the screen version.
const app = document.getElementById('app'), wanted = Number(new URLSearchParams(location.search).get('case') || 1), entry = CASES.find(c => c.number === wanted && c.open);
if (!entry) app.replaceChildren(el('div', { class: 'tools' }, el('h1', {}, 'That case is not on the shelf yet.'), el('a', { class: 'btn', href: 'leaders.html' }, 'Back to the leader page')));
else {
  const [{ default: data }, art] = await Promise.all([import(`../cases/${entry.folder}/data.js`), import(`../cases/${entry.folder}/pictures.js`)]);
  document.body.classList.add(`look-${art.fonts || 'typed'}`); document.body.style.setProperty('--bright', art.bright || 1.3); await document.fonts.load(`20px ${art.face || 'Elite'}`); await document.fonts.ready;
  const foot = name => el('p', { class: 'foot' }, `{game.title}, case ${data.number}: ${data.title}. ${name}. Draft. The story is invented.`);
  const paper = (name, cls, ...parts) => el('section', { class: `paper ${cls}` }, parts, foot(name));
  const list = (items, tag = 'ul') => el(tag, {}, items.map(i => el('li', {}, i))), table = (cls, heads, rows) => el('table', { class: cls }, el('thead', {}, el('tr', {}, heads.map(h => el('th', {}, h)))), el('tbody', {}, rows.map(r => el('tr', {}, r.map(d => el('td', {}, d))))));
  // A case may bring its own sheets, when it does not work like the others.
  const standard = () => {
  const scene = art.scenePicture(), truth = data.causes.filter(c => c.link).sort((a, b) => a.link - b.link), wrong = data.causes.filter(c => !c.link), name = id => data.visits.find(v => v.id === id).place;

  const sheet = paper('Scene sheet', '', el('h1', {}, data.title), data.call.map(p => el('p', {}, p)),
    el('div', { class: 'scene' }, scene.canvas, scene.tags.map(t => el('span', { style: `left:${Math.min(91, Math.max(9, t.x * 100))}%;top:${t.y * 100}%` }, t.name))),
    el('h2', {}, data.goal), list([
      `Lay the ${data.visits.length} place cards on the table, picture side up. You may visit only ${VISITS}.`,
      'Choose a place together. One player takes the card, reads the inside alone, and tells the others from memory. Take turns.',
      'After the last visit, open all the visited cards. Put each one under Solid (a thing or a document) or Shaky (a memory or an opinion).',
      `Choose up to ${MAX_LINKS} cause cards for your chain. Put a mark on each: Proven, Likely or Guess. Wrong links cost points, and cost more when you were sure.`,
      `Write your chain on the score sheet. ${data.extra ? 'Do the last action on its own sheet. ' : ''}Then the leader reads what really happened.`], 'ol'));
  const clues = [];
  for (let i = 0; i < data.visits.length; i += 4) clues.push(paper(`Place cards ${i / 4 + 1}. Cut on the dashed lines, fold on the dotted line, words inside`, '', data.visits.slice(i, i + 4).map(v => el('div', { class: 'fold' }, el('div', {}, art.visitPicture(v.id), el('p', { class: 'name' }, v.place)), el('div', {}, el('h3', {}, v.who || v.place), el('p', { class: 'clue' }, v.clue), el('p', {}, v.found))))));
  const causes = paper('Cause cards and marks. Cut on the dashed lines', '', el('div', { class: 'causes' }, data.causes.map(c => el('div', {}, c.text))), el('h2', {}, 'Marks: how sure are you?'), el('div', { class: 'causes marks' }, Array(4).fill(['Proven', 'Likely', 'Guess']).flat().map(m => el('div', {}, m))), el('h2', {}, 'Headings for the table'), el('div', { class: 'causes sorts' }, ['Solid', 'Shaky', 'Our chain'].map(m => el('div', {}, m))));
  const extra = data.extra && paper(data.extra.name ?? 'Two sheets to cut out', '', el('h1', {}, data.extra.title), el('p', {}, data.extra.text), el('div', { class: data.extra.labels.length > 2 ? 'pairs' : '' }, art.extraPictures().map((c, i) => el('div', { class: 'cut' }, c, el('p', {}, data.extra.labels[i])))));
  const score = paper('Score sheet', 'last', el('h1', {}, 'Score sheet'), el('p', {}, 'Team: ______________________   Date: ______________'),
    el('h2', {}, 'Our visits'), table('write places', ['', 'Place', 'Solid or Shaky?'], Array.from({ length: VISITS }, (_, i) => [i + 1, '', ''])),
    el('h2', {}, 'Our chain'), table('write chain', ['', 'Cause', 'Proven, Likely or Guess?', 'Points'], Array.from({ length: MAX_LINKS }, (_, i) => [i + 1, '', '', ''])),
    el('h2', {}, 'Counting'), table('tight', ['What you chose', 'Points'], [['A true link', '+2'], ['...with the honest mark', '+1 more'], ['A wrong idea marked Guess', '-1'], ['A wrong idea marked Likely', '-2'], ['A wrong idea marked Proven', '-3']]),
    table('tight', ['What you saw for that link', 'Honest mark'], [['At least one Solid clue', 'Proven'], ['Only Shaky clues', 'Likely'], ['No clue', 'Guess']]),
    el('p', { class: 'big' }, `Total: ______ of ${BEST} (never below 0)`), el('p', {}, `10 to ${BEST}: case closed. 6 to 9: nearly there. 0 to 5: the trail goes cold. Go round again.`));
  const lead = paper('Leader sheet 1. Keep this away from the players', 'leader', el('h1', {}, 'For the leader: what happened'), el('p', { class: 'big' }, data.review.idea), el('p', {}, data.review.term),
    el('h2', {}, 'The true chain'), list(truth.map(c => c.text), 'ol'), el('h2', {}, 'Ideas that do not hold'), list(wrong.map(c => `${c.text}. ${c.why}`)),
    el('h2', {}, 'The places'), table('tight', ['Place', 'Kind', 'Link', 'In the review'], data.visits.map(v => [v.place, v.type === 'solid' ? 'Solid' : 'Shaky', v.links.join(', '), data.review.visits[v.id]])),
    el('h2', {}, `The best walks (a Solid clue for every link)`), el('ul', { class: 'tight' }, bestPaths(data.visits).map(p => el('li', {}, p.map(v => name(v.id)).join(', ')))));
  const guide = paper('Leader sheet 2. Keep this away from the players', 'leader', el('h1', {}, 'For the leader: the session'), el('h2', {}, 'Time plan'), table('tight', ['Part', 'Minutes'], [...data.teach.plan, ['Together', data.teach.plan.reduce((a, p) => a + p[1], 0)]]),
    el('p', {}, data.teach.paper),
    el('h2', {}, 'Rewind: change one decision'), el('p', {}, data.teach.rewind), list(data.rewind.choices.map(c => `${c.title}. ${c.after}`)),
    el('h2', {}, 'Three questions to talk about'), list(data.teach.questions, 'ol'), el('h2', {}, 'Common wrong ideas'), list(data.teach.ideas.map(i => i.join(' '))), el('h2', {}, 'A low score?'), el('p', {}, data.endings.cold[1]));
  return [sheet, clues, causes, extra, score, lead, guide];
  };
  const sheets = art.sheets ? art.sheets({ el, paper, list, table, data }) : standard();

  // keep the labels on the picture apart
  const apart = () => { const done = []; for (const t of [...document.querySelectorAll('.scene span')].sort((a, b) => a.offsetTop - b.offsetTop)) { let top = t.offsetTop; const l = t.offsetLeft - t.offsetWidth / 2; for (const d of done) if (l < d.r + 3 && d.l < l + t.offsetWidth + 3 && top < d.b + 2 && d.t < top + t.offsetHeight + 2) top = d.b + 3; t.style.top = `${top / t.parentNode.clientHeight * 100}%`; done.push({ l, r: l + t.offsetWidth, t: top, b: top + t.offsetHeight }); } };

  document.title = fill(`{game.title}: ${data.title}, printed`);
  const run = players => { document.body.classList.toggle('players', players); print(); };
  app.replaceChildren(el('div', { class: 'tools' }, el('h1', {}, `${data.title}, on paper`), el('button', { class: 'btn', onclick: () => run(true) }, 'Print the players\' sheets'), el('button', { class: 'btn', onclick: () => run(false) }, 'Print everything'), el('a', { class: 'btn', href: 'leaders.html' }, 'Back to the leader page'), el('p', {}, art.note ?? 'A4, one side. The last two sheets are for the leader and give the answer away.')),
    el('div', { class: 'scroll' }, sheets));
  apart(); document.body.dataset.ready = 'yes';
}
