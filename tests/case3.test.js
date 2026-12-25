import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../site/cases/03-four-honest-witnesses/data.js';
import { STOPS, begin, next, ask, mayAsk, stopsLeft, keep, readTime, lightsAt } from '../site/cases/03-four-honest-witnesses/logic.js';
test('case 3: a story can be stopped twice, once with each question', () => {
  let s = begin(['a', 'b']); assert.equal(STOPS, 2); s = ask(s, 'say'); assert.ok(!mayAsk(s, 'say')); assert.ok(mayAsk(s, 'hear')); assert.equal(ask(s, 'say'), s); s = ask(s, 'hear'); assert.equal(stopsLeft(s), 0); assert.ok(!mayAsk(s, 'hear'));
  s = next(s); assert.equal(s.at, 1); assert.ok(!s.over); s = next(s); assert.ok(s.over);
});
test('case 3: a strip is kept once', () => { const a = { id: 'x', kind: 'say', text: 't' }; assert.equal(keep(keep([], a), a).length, 1); assert.equal(keep([a], { ...a, kind: 'hear' }).length, 2); });
test('case 3: every witness has a story and two exact answers', () => { const people = data.visits.filter(v => v.who); assert.equal(people.length, 4); for (const v of people) { assert.ok(v.story.length >= 3 && v.say && v.hear); assert.ok(v.story.reduce((a, l) => a + readTime(l), 0) < 16000); } });
test('case 3: the windows start dark and end all lit', () => { assert.equal(lightsAt(0, 90), 0); assert.equal(lightsAt(0.01, 90), 1); assert.equal(lightsAt(1, 90), 90); assert.ok(lightsAt(0.5, 90) < 45); });
