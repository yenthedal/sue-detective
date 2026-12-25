import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAST } from '../site/shared/config.js';
import { fill, el } from '../site/shared/text.js';

const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const files = readdirSync(site, { recursive: true }).filter(f => /\.(html|css|js|svg|json|md)$/.test(f)).map(f => [f, readFileSync(join(site, f), 'utf8')]);

test("the detective's name is only in config.js", () => {
  const names = new RegExp(`\\b(${[CAST.detective.short, ...CAST.detective.name.split(' ')].join('|')})\\b`); // a capital letter, so the word "deeper" is allowed
  for (const [f, text] of files) if (f !== join('shared', 'config.js')) assert.ok(!names.test(text), f);
});
test('no trade terms in the case before the review', () => {
  for (const [f, text] of files.filter(([f]) => f.startsWith('cases'))) assert.ok(!/\bSUE\b|subsurface|\bGPR\b|radar|quality level|trial hole|test pit|vacuum excavat|electromagnetic/i.test(text), f);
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
