// The shared promises of docs/CASES.md, for cases 3 to 5.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { scoreCase, honestMark, countPaths, choose, BEST } from '../site/shared/score.js';
import { bestPaths, review } from '../site/shared/path.js';
const COUNTS = { 3: { total: 56, touch: 37, solid: 4 }, 4: { total: 56, touch: 32, solid: 4 }, 5: { total: 56, touch: 32, solid: 7 } };
const dir = new URL('../site/cases/', import.meta.url);
for (const folder of readdirSync(dir).filter(f => /^0[345]/.test(f))) {
  const { default: data } = await import(new URL(`${folder}/data.js`, dir)), n = data.number, all = data.visits.map(v => v.id), right = data.causes.filter(c => c.link), wrong = data.causes.filter(c => !c.link);
  test(`case ${n}: 8 visits, 4 true links, 3 wrong ideas`, () => { assert.equal(all.length, 8); assert.deepEqual(right.map(c => c.link).sort(), [1, 2, 3, 4]); assert.equal(wrong.length, 3); for (const c of wrong) assert.ok(c.why); });
  test(`case ${n}: honest marks give 12 on every path`, () => { for (const seen of choose(all, 5)) assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: honestMark(c.link, seen, data.visits) })), seen, data).score, BEST); });
  test(`case ${n}: three wrong ideas marked Proven give 0`, () => assert.equal(scoreCase(wrong.map(c => ({ id: c.id, mark: 'proven' })), all, data).score, 0));
  test(`case ${n}: true links marked Guess after Solid clues give 8`, () => assert.equal(scoreCase(right.map(c => ({ id: c.id, mark: 'guess' })), data.visits.filter(v => v.type === 'solid').map(v => v.id), data).score, 8));
  test(`case ${n}: the number of paths matches docs/CASES.md`, () => { assert.ok(COUNTS[n], 'write the expected numbers here'); assert.deepEqual(countPaths(data.visits), COUNTS[n]); assert.equal(bestPaths(data.visits).length, COUNTS[n].solid); });
  test(`case ${n}: review, rewind and leader texts are complete`, () => { for (const id of all) assert.ok(data.review.visits[id], id); assert.ok(data.rewind.choices.length >= 2); assert.equal(data.teach.questions.length, 3); const time = data.teach.plan.reduce((a, p) => a + p[1], 0); assert.ok(time >= 12 && time <= 15, String(time)); assert.equal(review({ picks: [], seen: [], sorts: {} }, data).rows.length, 5); });
}
