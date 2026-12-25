import { el, fill } from './text.js';
import { CASES } from './cases.js';
// Pen sketches clipped to the files, one per case. Lines only, 200 x 120.
const SKETCH = [
  '<path d="M10 88c50-5 120 4 180-1M62 80V56l54-3 3 27zM72 54l4-18 28-1 4 18M116 60l34-34M18 110c40-6 60 5 96 0s50-3 70 1"/><circle cx="76" cy="82" r="8"/><circle cx="106" cy="82" r="8"/>',
  '<path d="M24 14l150 6-5 86-148-5zM30 82c50-8 60-42 136-38M30 92c52-6 66-36 136-32" /><path d="M96 24l-20 66M96 24l24 62M84 64h28" /><circle cx="96" cy="20" r="6"/>',
  '<path d="M100 6v24M70 50l14-20h32l14 20zM92 56l-50 48M108 56l50 48M28 112c-2-24 32-24 30 0M72 114c-2-24 26-24 24 0M108 114c0-24 26-24 26 0M146 112c0-24 28-24 28 0"/>',
  '<ellipse cx="100" cy="64" rx="66" ry="34"/><path d="M100 30v68M34 64h132M20 24l22 16M180 24l-22 16M20 106l22-16M180 106l-22-16"/><circle cx="100" cy="64" r="11"/>',
  '<path d="M20 104h160M40 104V62l30-22 30 22v42M60 104V82h18v22M142 104V60M142 62c-24-2-22-34 0-40 24 4 24 38 0 40M142 82l14-12M24 26c10-8 16-2 24-6"/>',
  '<path d="M18 104h166M34 104V34h50v70M46 48h10v12H46zM64 48h10v12H64zM100 104c0-26 40-28 44 0M122 78V56l30-12v18l-30 8M20 20c30 16 60 14 84 2s50-10 78 4M52 27l4 12 6-10M130 17l4 12 7-10"/>'];
const COLORS = ['#9db28f', '#9fb6c4', '#c79f72', '#b9867c', '#d9c27e', '#c9a0a0'], TURNS = [-1.4, 1.1, -0.6, 1.6, -1, 0.8];
document.title = fill('{game.title}: the office');
document.getElementById('desk').replaceChildren(
  el('header', { class: 'plate' }, el('h1', {}, '{game.title}'), el('p', {}, '{detective.name}, {detective.role}')),
  el('ul', { class: 'files' }, CASES.map((c, i) => {
    const inside = [el('span', { class: 'tab' }, `Case ${c.number}`), el('span', { class: 'sketch', 'aria-hidden': 'true', svg: `<svg viewBox="0 0 200 120">${SKETCH[i]}</svg>` }), el('h2', {}, c.title), c.line && el('p', {}, c.line), el('span', { class: 'slip' }, c.open ? 'Open' : 'Not ready yet')], look = `--c:${COLORS[i]};--r:${TURNS[i]}deg`;
    return el('li', {}, c.open ? el('a', { class: 'file', style: look, href: `cases/${c.folder}/index.html` }, inside) : el('div', { class: 'file', style: look }, inside));
  })),
  el('footer', { class: 'foot' }, el('p', {}, 'All six cases are invented. The open ones are drafts and still have to be checked.'), CASES.filter(c => c.open).map(c => el('a', { class: 'btn', href: `print.html?case=${c.number}` }, `Print case ${c.number}`)), el('a', { class: 'btn', href: 'credits.html' }, 'Credits')));
