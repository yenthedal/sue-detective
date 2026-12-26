// Makes docs/for-vignesh.html from the cases and the TO CHECK lists in the notes. Run: node docs/make-check-page.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { CASES } from '../site/shared/cases.js';
import { CAST } from '../site/shared/config.js';
const here = new URL('.', import.meta.url), esc = t => String(t).replace(/\{detective\.(\w+)\}/g, (_, k) => CAST.detective[k]).replace(/&/g, '&amp;').replace(/</g, '&lt;'), li = a => `<ul>${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
let n = 0, body = '';
for (const c of CASES) {
  const d = (await import(`../site/cases/${c.folder}/data.js`)).default, notes = readFileSync(new URL(`NOTES-0${c.number}.md`, here), 'utf8');
  const points = notes.split('## TO CHECK (Vignesh)')[1].split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2));
  const story = d.places
    ? `<h3>Six decisions in spring, and what is found in autumn</h3><table><tr><th>Careful choice (one day)</th><th>Shortcut (no time)</th><th>What the shortcut leaves behind</th></tr>${d.moments.map(m => `<tr><td>${esc(m.care)}</td><td>${esc(m.short)}</td><td>${esc(d.places.find(p => p.id === m.id).short[0])}</td></tr>`).join('')}</table><h3>How it ends</h3>${li([`0 or 1 shortcut: ${esc(d.call2.near[1])}`, `2 or 3: ${esc(d.call2.dry[1])}`, `4 to 6: ${esc(d.call2.flood[1])}`])}`
    : `<h3>The clues</h3>${li(d.visits.map(v => `<b>${esc(v.place)}:</b> ${esc(v.clue)}`))}<h3>The right causes, in order</h3><ol>${d.causes.filter(k => k.link).sort((a, b) => a.link - b.link).map(k => `<li>${esc(k.text)}</li>`).join('')}</ol>`;
  body += `<section><h2>Case ${c.number}: ${esc(d.title)}</h2>${d.call.slice(0, 2).map(p => `<p>${esc(p)}</p>`).join('')}${story}<h3>What the review teaches</h3><p><b>${esc(d.review.idea)}</b> ${esc(d.review.term)}</p><h3>Common wrong ideas, and our answers</h3>${li(d.teach.ideas.map(([a, b]) => `<b>${esc(a)}</b> ${esc(b)}`))}<h3>Please check</h3>${points.map(p => `<div class="point"><b class="no">${++n}</b><div><p>${esc(p.replace(/docs\/CASES\.md/g, 'the case description'))}</p><p class="tick"><i></i> Right <i></i> Please change to:</p><div class="line"></div></div></div>`).join('')}</section>`;
}
writeFileSync(new URL('for-vignesh.html', here), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Six cases to check</title><style>
@page { size: A4; margin: 16mm; } body { font: 16px/1.45 Georgia, serif; color: #1d1a16; max-width: 760px; margin: 0 auto; padding: 24px 16px; } h1 { font-size: 30px; margin: 0 0 8px; } h2 { font-size: 24px; border-bottom: 3px solid #a63425; padding-bottom: 4px; margin: 40px 0 10px; } h3 { font-size: 16px; margin: 16px 0 4px; color: #a63425; break-after: avoid; } p { margin: 0 0 8px; } ul, ol { margin: 0; padding-left: 22px; } table { border-collapse: collapse; width: 100%; font-size: 14px; } th, td { border: 1px solid #8d8578; padding: 5px 7px; text-align: left; vertical-align: top; }
.point { display: grid; grid-template-columns: 38px 1fr; border-top: 1px solid #b8b0a2; padding: 10px 0 6px; break-inside: avoid; } .no { font-size: 20px; } .tick i { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #1d1a16; vertical-align: -2px; margin: 0 5px 0 0; } .tick i + i { margin-left: 18px; } .line { height: 34px; border-bottom: 1px solid #8d8578; } @media print { body { font-size: 11pt; padding: 0; max-width: none; } h2 { break-after: avoid; } }
</style></head><body><h1>Six cases to check</h1><p>These are six short detective games about things that go wrong under the street. All streets, people and companies are invented. Each case stays marked "Draft" until its technical content is checked.</p><p>There are <b>${n} points</b>. Tick "Right", or write what should change. A reply such as "7: right, 8: say ... instead" is enough.</p><p><b>This page gives all the answers away, and the surprise in Case 6.</b> If you want to play, play first. Please do not pass it on to players.</p>${body}</body></html>
`);
console.log(n, 'points');
