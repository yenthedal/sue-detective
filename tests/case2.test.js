import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../site/cases/02-pipe-that-moved/data.js';
import { scoreCase, honestMark, countPaths, choose, BEST } from '../site/shared/score.js';
import { bestPaths, review } from '../site/shared/path.js';
import { PLACE, OFFSET, digs, reading, across, metres, matches, tilt } from '../site/cases/02-pipe-that-moved/logic.js';

const all = data.visits.map(v => v.id), solid = data.visits.filter(v => v.type === 'solid').map(v => v.id), right = data.causes.filter(c => c.link), wrong = data.causes.filter(c => !c.link);
test('case 2: 8 visits, 4 true links, 3 wrong ideas, each link with one Solid and one Shaky clue', () => {
  assert.equal(all.length, 8); assert.equal(right.length, 4); assert.equal(wrong.length, 3);
  for (const l of [1, 2, 4, 3]) { const k = data.visits.filter(v => v.links.includes(l)).map(v => v.type).sort(); assert.deepEqual(k, l === 2 ? ['solid', 'solid'] : ['shaky', 'solid']); }
});
test('case 2: honest marks give 12 on every path', () => { for (const seen of choose(all, 5)) assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: honestMark(c.link, seen, data.visits) })), seen, data).score, BEST); });
test('case 2: three wrong ideas marked Proven give 0', () => assert.equal(scoreCase(wrong.map(c => ({ id: c.id, mark: 'proven' })), all, data).score, 0));
test('case 2: four true links marked Guess after Solid clues give 8', () => assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: 'guess' })), solid, data).score, 8));
test('case 2: 56 paths, 32 touch all four links, 7 are Solid for all four', () => { assert.deepEqual(countPaths(data.visits), { total: 56, touch: 32, solid: 7 }); assert.equal(bestPaths(data.visits).length, 7); });
test('case 2: old edge plus 2.0 m, with the road 3.0 m wider, is 1.0 m inside the present edge', () => {
  assert.equal(PLACE.edge - PLACE.oldEdge, 3); assert.equal(PLACE.oldEdge + OFFSET, PLACE.pipe); assert.equal(PLACE.pipe, -1); assert.equal(PLACE.edge + OFFSET, PLACE.holes); assert.equal(PLACE.holes - PLACE.pipe, 3); assert.equal((PLACE.milestone - PLACE.pipe).toFixed(1), '5.3');
});
test('case 2: a hole within 0.3 m finds the pipe', () => { for (const m of [-1, -1.3, -0.7, -1.34, -0.66]) assert.ok(digs(m), String(m)); for (const m of [-1.4, -0.6, 0, 1, 2, -3]) assert.ok(!digs(m), String(m)); });
test('case 2: the reading says how far and on which side', () => { assert.equal(reading(-1), "1.0 m inside today's road edge"); assert.equal(reading(2), "2.0 m outside today's road edge"); assert.equal(reading(0.02), "On today's road edge"); assert.ok(Math.abs(metres(across(-1)) + 1) < 1e-9); });
test('case 2: sheets click only when they lie on each other', () => { assert.ok(matches(0, 0)); assert.ok(matches(0.01, 0.01)); assert.ok(!matches(0.05, 0)); assert.ok(!matches(across(0) - across(-3), 0), 'matching the two road edges is not a fit'); assert.equal(tilt(0, 0), 0); assert.ok(tilt(0.3, 0) > 4); });
test('case 2: review and rewind have all their texts', () => { for (const id of all) assert.ok(data.review.visits[id]); assert.equal(data.rewind.choices.length, 2); assert.equal(data.teach.questions.length, 3); assert.equal(review({ picks: [], seen: [], sorts: {} }, data).rows.length, 5); for (const c of wrong) assert.ok(c.why); });
