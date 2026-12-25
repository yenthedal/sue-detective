import { closeUp } from './art.js';
import { corner } from './corner.js';
import { spring } from './stage.js';
import { MOMENTS, SPARE, LOST } from './logic.js';
// The printed version. This case has two parts, so it brings its own sheets.
export const note = 'A4, one side. Hand out the first sheet only. The second is for later. All the others are for the leader.';
export const fonts = 'street', face = 'Lilita', bright = 1.08;
export const visitPicture = id => closeUp(id, 'care', 1.2);
export function scenePicture() { const canvas = document.createElement('canvas'), world = corner(canvas); world.size(1000, 640, 1.8); world.draw(0, spring(0, {}, false)); return { canvas, tags: [] }; }
export function sheets({ el, paper, list, table, data }) {
  const T = data.teach, moment = id => data.moments.find(m => m.id === id), box = () => el('span', { class: 'tick' });
  const job = paper('Job sheet. Part 1', '', el('h1', {}, data.title), data.call.map(p => el('p', {}, p)), el('div', { class: 'scene' }, scenePicture().canvas), el('h2', {}, data.goal), el('p', {}, `The leader reads six moments aloud. Tick one sign for each. A sign in the first column costs one of your ${SPARE} spare days.`),
    table('job', ['', 'What happens', 'One day', 'No time'], data.moments.map((m, i) => [i + 1, `${m.who}: ${m.text}`, [box(), m.care], [box(), m.short]])), el('p', { class: 'big' }, 'Spare days left: ______   Boxes of sweets: ______'));
  const cards = [['short', 'B'], ['care', 'A']].map(([kind, mark]) => [0, 3].map(n => paper(`Corner cards ${mark}, ${n ? 'second' : 'first'} sheet. Only for the leader to cut and sort`, 'leader', data.places.slice(n, n + 3).map(p => el('div', { class: 'fold' }, el('div', { class: 'plain' }, el('p', { class: 'big' }, p.place)), el('div', {}, closeUp(p.id, kind, 1.1), el('p', { class: 'clue' }, p[kind][0]), el('p', { class: 'mark' }, `${mark}${MOMENTS.indexOf(p.id) + 1}`)))))));
  const causes = paper('Part 2. For the team, six months later', '', el('h1', {}, data.goal2), list(['Six places are on the table. Open five of them. Take turns: one player reads alone and tells the others from memory.', 'After the last one, open all the visited cards.', 'Cut out the cards below. Choose every card that happened on this street. It can be one, or many, or none.', 'Then ask the leader for the last card.'], 'ol'), el('div', { class: 'causes' }, data.causes.map(k => el('div', {}, k.text))), el('p', { class: 'big' }, 'Our cards: ______________________   Points: ______'));
  const lead = paper('Leader sheet 1. Keep this away from the players', 'leader', el('h1', {}, 'For the leader: how it works'), el('p', { class: 'big' }, data.review.idea), el('p', {}, data.review.term), el('p', {}, T.paper), el('h2', {}, 'What happened, and what to read aloud'), table('tight', ['Shortcuts', 'What happened', 'Days lost'], [['0 or 1', data.call2.near[1], LOST.near], ['2 or 3', data.call2.dry[1], LOST.dry], ['4 to 6', data.call2.flood[1], LOST.flood]]),
    el('h2', {}, 'Points'), el('p', {}, 'Two points for each of their own shortcuts that they name. Nothing is lost for having taken them.'), el('h2', {}, 'Every shortcut had a reason'), list(MOMENTS.map(m => `${moment(m).short.replace(/"/g, '')}: ${data.review.why[m]}`)));
  const guide = paper('Leader sheet 2. Keep this away from the players', 'leader', el('h1', {}, 'For the leader: the session'), el('h2', {}, 'Time plan'), table('tight', ['Part', 'Minutes'], [...T.plan, ['Together', T.plan.reduce((a, p) => a + p[1], 0)]]), el('h2', {}, 'At the end, read slowly'), el('p', {}, data.review.quote.replace('{player}', 'my friends')), el('h2', {}, 'Rewind: change one decision'), el('p', {}, T.rewind), el('h2', {}, 'Three questions to talk about'), list(T.questions, 'ol'), el('h2', {}, 'Common wrong ideas'), list(T.ideas.map(i => i.join(' '))));
  return [job, causes, cards, lead, guide];
}
