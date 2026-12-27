import test from 'node:test';
import assert from 'node:assert/strict';
import { portion, makeCode, readCode, join } from '../site/shared/own.js';
import { CASES } from '../site/shared/cases.js';
const all = await Promise.all(CASES.slice(0, 5).map(async c => (await import(`../site/cases/${c.folder}/data.js`)).default)), d = all[0], ids = d.visits.map(v => v.id);
test('own phones: a team of any size shares exactly five visits', () => { for (const n of [2, 3, 4, 5]) { const p = Array.from({ length: n }, (_, i) => portion(n, i + 1)); assert.equal(p.reduce((a, b) => a + b), 5); assert.ok(Math.max(...p) - Math.min(...p) <= 1); } });
test('own phones: every code reads back, and no two are the same', () => { const codes = new Set(); for (const c of all) for (let me = 1; me <= 5; me++) for (let m = 0; m < 256; m++) { const seen = c.visits.filter((v, i) => m >> i & 1).map(v => v.id), code = makeCode(c.number, me, seen, c.visits); assert.match(code, /^[A-HJ-NP-Z2-9]{4}$/); assert.deepEqual(readCode(` ${code.slice(0, 2).toLowerCase()}-${code.slice(2)}`, c.visits), { number: c.number, me, seen }); codes.add(code); } assert.equal(codes.size, 5 * 5 * 256); });
test('own phones: one wrong letter is caught almost always', () => { let bad = 0, n = 0; for (let me = 1; me <= 3; me++) for (let i = 0; i < 8; i++) for (let j = i; j < 8; j++) { const code = makeCode(1, me, [ids[i], ids[j]], d.visits); for (let k = 0; k < 4; k++) for (const s of 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') if (s !== code[k]) { n++; const r = readCode(code.slice(0, k) + s + code.slice(k + 1), d.visits); if (r && r.number === 1 && r.me === me && r.seen.length <= 2) bad++; } } assert.ok(bad / n < 0.005, `${bad} of ${n}`); });
test('own phones: joining puts the clues together and explains what is wrong', () => {
  const c2 = makeCode(1, 2, [ids[2], ids[0]], d.visits), c3 = makeCode(1, 3, [ids[4]], d.visits), me = { me: 1, size: 3 }, mine = [ids[0], ids[1]];
  const r = join(d, me, mine, { 2: c2, 3: c3 }); assert.deepEqual([...r.seen].sort(), [ids[0], ids[1], ids[2], ids[4]].sort()); assert.equal(r.who[ids[0]], 1); assert.equal(r.who[ids[4]], 3);
  assert.equal(join(d, me, mine, { 2: '', 3: c3 }).seen.length, 3);
  for (const [codes, says] of [[{ 2: 'AAAA' }, /not right/], [{ 2: c3 }, /player 3/], [{ 2: makeCode(2, 2, [], all[1].visits) }, /another case/], [{ 3: makeCode(1, 3, [ids[4], ids[5]], d.visits) }, /too many/]]) assert.match(join(d, me, mine, codes).wrong, says);
});
import { ranking } from '../site/shared/ranking.js';
test('team scores: best first, equal points share a place, empty teams are left out', () => { assert.deepEqual(ranking([{ name: 'A', points: '6' }, { name: 'B', points: '12' }, { name: 'C', points: '' }, { name: 'D', points: '6' }, { name: 'E', points: '0' }]).map(t => [t.name, t.place]), [['B', 1], ['A', 2], ['D', 2], ['E', 4]]); });
