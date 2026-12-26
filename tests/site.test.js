import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAST } from '../site/shared/config.js';
import { fill, el } from '../site/shared/text.js';

const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const cases = {}; for (const d of readdirSync(join(site, 'cases'))) cases[join('cases', d, 'data.js')] = (await import(`../site/cases/${d}/data.js`)).default; // the review and the facilitator's notes may use trade terms
const files = readdirSync(site, { recursive: true }).filter(f => /\.(html|css|js|svg|json|md)$/.test(f)).map(f => [f, readFileSync(join(site, f), 'utf8')]);

test("the detective's name is only in config.js", () => {
  const names = new RegExp(`\\b(${[CAST.detective.short, ...CAST.detective.name.split(' ')].join('|')})\\b`); // a capital letter, so the word "deeper" is allowed
  for (const [f, text] of files) if (f !== join('shared', 'config.js')) assert.ok(!names.test(text), f);
});
test('no trade terms in the case before the review', () => {
  for (const [f, text] of files.filter(([f]) => f.startsWith('cases')).map(([f, text]) => f.endsWith('data.js') ? [f, JSON.stringify({ ...cases[f], review: 0, teach: 0 })] : [f, text])) assert.ok(!/\bSUE\b|subsurface|\bGPR\b|radar|quality level|trial hole|test pit|vacuum excavat|electromagnetic|\bdatum\b|as-built|benchmark/i.test(text), f);
});
test('every {word} in the story can be filled in', () => { for (const [, text] of files) for (const [token] of text.matchAll(/\{(detective|game)\.\w+\}/g)) assert.ok(!fill(token).includes('{')); });
test('nothing is loaded from another site and links are relative', () => {
  for (const [f, text] of files) { assert.ok(!/(src|href)="\/|url\(["']?\/|from '\/|https?:\/\/(?!www\.w3\.org)/.test(text), f); }
});
test('lists of lists of elements are added as elements, not as words', () => {
  globalThis.document = { createElement: () => ({ nodeType: 1, kids: [], append(k) { this.kids.push(k); }, setAttribute() {} }) };
  const p = el('p'), box = el('div', {}, 'a', [p, [p, [false, 'b']]]);
  delete globalThis.document;
  assert.deepEqual(box.kids, ['a', p, p, 'b']);
});
test('every open case has its files, and its title matches the desk', async () => {
  const { CASES } = await import('../site/shared/cases.js'); assert.equal(CASES.length, 6);
  for (const c of CASES.filter(c => c.open)) { assert.equal(cases[join('cases', c.folder, 'data.js')].title, c.title); for (const f of ['index.html', 'style.css', 'data.js', 'logic.js', 'pictures.js']) assert.ok(readdirSync(join(site, 'cases', c.folder)).includes(f), f); }
});
test('no trade terms on the desk or in the players\' help', () => { for (const [f, text] of files.filter(([f]) => ['index.html', join('shared', 'office.js'), join('shared', 'cases.js'), join('shared', 'help.js'), join('shared', 'board.js'), join('shared', 'print.js'), join('shared', 'game.js')].includes(f))) assert.ok(!/\bSUE\b|subsurface|\bGPR\b|trial hole/i.test(text), f); });
test('players cannot walk into the answers: only the leader page links to the printed sheets', () => { const linking = files.filter(([, text]) => /print\.html|leaders\.html/.test(text)).map(([f]) => f).sort(); assert.deepEqual(linking, [join('shared', 'leaders.js'), join('shared', 'print.js')]); });
