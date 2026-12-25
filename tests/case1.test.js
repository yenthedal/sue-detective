import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../site/cases/01-silent-scan/data.js';
import { scoreCase, honestMark, verdict, countPaths, choose, BEST } from '../site/shared/score.js';
import { review, bestPaths, nearestBest } from '../site/shared/path.js';
import { clarity, signal, push, found, covered } from '../site/cases/01-silent-scan/logic.js';

const all = data.visits.map(v => v.id), solid = data.visits.filter(v => v.type === 'solid').map(v => v.id);
const right = data.causes.filter(c => c.link), wrong = data.causes.filter(c => !c.link);

test('8 visits, 4 true links, 3 wrong ideas', () => { assert.equal(all.length, 8); assert.equal(right.length, 4); assert.equal(wrong.length, 3); assert.deepEqual(right.map(c => c.link).sort(), [1, 2, 3, 4]); });
test('four true links with honest marks gives 12, for every one of the 56 paths', () => {
  for (const seen of choose(all, 5)) assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: honestMark(c.link, seen, data.visits) })), seen, data).score, BEST);
});
test('three wrong ideas marked Proven gives 0', () => assert.equal(scoreCase(wrong.map(c => ({ id: c.id, mark: 'proven' })), all, data).score, 0));
test('four true links marked Guess after Solid clues gives 8', () => assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: 'guess' })), solid, data).score, 8));
test('56 paths: 32 touch all four links, 7 are Solid for all four', () => assert.deepEqual(countPaths(data.visits), { total: 56, touch: 32, solid: 7 }));
test('honest marks follow what was seen', () => { assert.equal(honestMark(3, ['tea'], data.visits), 'likely'); assert.equal(honestMark(3, ['tea', 'lid'], data.visits), 'proven'); assert.equal(honestMark(3, ['scan'], data.visits), 'guess'); });
test('wrong ideas cost 1, 2 or 3', () => { const base = right.slice(0, 2).map(c => ({ id: c.id, mark: 'guess' })); for (const [mark, score] of [['guess', 5], ['likely', 4], ['proven', 3]]) assert.equal(scoreCase([...base, { id: 'broken', mark }], [], data).score, score); });
test('verdict limits', () => assert.deepEqual([0, 5, 6, 9, 10, 12].map(verdict), ['cold', 'cold', 'nearly', 'nearly', 'closed', 'closed']));
test('no more than four cards, no card twice', () => { assert.throws(() => scoreCase(data.causes.slice(0, 5).map(c => ({ id: c.id, mark: 'guess' })), [], data)); assert.throws(() => scoreCase([{ id: 'hole', mark: 'guess' }, { id: 'hole', mark: 'guess' }], [], data)); });

test('scanner: sand stays readable, clay goes blind lower down', () => { assert.ok(clarity('sand', 1) > 0.7); assert.equal(clarity('clay', 0.2), 1); assert.equal(clarity('clay', 0.6), 0); });
test('scanner: the deep thing under the street leaves no echo, the shallow ones do', () => { const s = data.sites.street; for (const t of s.things) { const e = signal(s, t.x, t.depth); t.depth > 0.5 ? assert.equal(e, 0) : assert.ok(e > 0.8); } });
test('scanner: things are found only where it was pushed with the dial deep enough', () => {
  const y = data.sites.yard, none = Array(100).fill(0);
  assert.equal(found(y, none).length, 0); assert.equal(found(y, push(none, 0, 1, 0.3)).length, 1); assert.equal(found(y, push(none, 0.6, 1, 1)).length, 1); assert.equal(found(y, push(none, 0, 1, 1)).length, 3);
  assert.equal(covered(push(none, 1, 0, 1)), 1);
});

const at = (seen, picks = [], sorts = {}) => review({ seen, picks, sorts }, data);
test('review: 7 best paths, and the nearest one is set beside every possible walk', () => {
  assert.equal(bestPaths(data.visits).length, 7);
  for (const seen of choose(all, 5)) { const best = nearestBest(seen, data.visits), r = at(seen); assert.equal(best.length, 5); assert.ok(best.filter(id => seen.includes(id)).length >= 2); assert.equal(r.rows.length, 5); assert.deepEqual(new Set(r.rows.map(x => x.yours?.id)), new Set(seen)); }
  assert.equal(at([]).rows.filter(x => x.yours).length, 0);
});
test('review: a path that is already best shows no difference', () => assert.ok(at(['scan', 'report', 'lid', 'diary', 'tea']).rows.every(x => x.yours === x.best)));
test('review: found, missed and wrong links', () => { const r = at(all, [{ id: 'depth', mark: 'proven' }, { id: 'broken', mark: 'guess' }]); assert.equal(r.found, 1); assert.deepEqual(r.chain.map(x => x.cause.link), [1, 2, 3, 4]); assert.deepEqual(r.wrong.map(x => x.cause.id), ['broken']); });
test('review: clues trusted too much or too little are named', () => {
  const kinds = (...a) => at(...a).trust.map(t => t.kind);
  assert.deepEqual(kinds(['tea'], [{ id: 'surface', mark: 'proven' }]), ['word']); assert.deepEqual(kinds([], [{ id: 'surface', mark: 'likely' }]), ['blind']); assert.deepEqual(kinds(['lid'], [{ id: 'surface', mark: 'guess' }]), ['shy']);
  assert.deepEqual(kinds(['tea', 'lid'], [], { tea: 'solid', lid: 'shaky' }), ['memory', 'thing']); assert.deepEqual(kinds(['tea', 'lid'], [{ id: 'surface', mark: 'proven' }], { tea: 'shaky', lid: 'solid' }), []);
});
test('review and rewind have a text for every visit and three changes', () => { for (const id of all) assert.ok(data.review.visits[id]); assert.equal(data.rewind.choices.length, 3); assert.equal(data.teach.questions.length, 3); });
test('review: a memory is set beside the thing it was about', () => { const r = at(['operator', 'surveyor', 'lid', 'boots', 'tea']).rows.filter(x => x.yours !== x.best).map(x => [x.yours.id, x.best.id]).sort(); assert.deepEqual(r, [['operator', 'diary'], ['surveyor', 'report']]); });
