import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { HAND } from '../../shared/hand.js';
import { STOPS, begin, next, ask, mayAsk, stopsLeft, readTime } from './logic.js';
import { portrait } from './art.js';
import { play, voices } from './noises.js';

export const scrap = (text, who, i = 0) => el('p', { class: `scrap t${i % 3}` }, who && el('small', {}, who), text);
// A witness tells the story line by line. Two questions can stop it; each brings back the exact words on a strip of paper.
export function interview({ id, story, say, hear, asks, demo = false, onDemoEnd = () => {}, onKeep = () => {}, onEnd = () => {} }) {
  let s = begin(story), timer, idle, showing = false, quiet = true, held = false;
  const face = el('div', { class: 'face' }, portrait(id, Math.min(2, devicePixelRatio || 1))), words = el('p', { class: 'speech', 'aria-live': 'polite' }), hand = el('div', { class: 'hand', 'aria-hidden': 'true', svg: HAND }), kept = el('div', { class: 'kept' }), stops = el('span', { class: 'stops' });
  const buttons = Object.fromEntries(['say', 'hear'].map(k => [k, el('button', { class: 'btn ask', onclick: () => stop(k) }, asks[k])]));
  const node = el('div', { class: 'talk' }, el('div', { class: 'across', onclick: () => { if (!showing && !held) { clearTimeout(timer); go(); } } }, face, words), el('div', { class: 'asks' }, buttons.say, buttons.hear, stops), kept, hand);
  const paint = () => { const n = stopsLeft(s); stops.textContent = n === STOPS ? 'You may ask twice.' : n ? 'One question left.' : 'No questions left.'; for (const k in buttons) buttons[k].disabled = !mayAsk(s, k); };
  function speak() { words.className = 'speech'; words.textContent = ''; words.append(el('span', {}, story[s.at])); if (!quiet) play.talk(voices[id], Math.min(9, 3 + story[s.at].length / 6 | 0)); face.classList.remove('nod'); void face.offsetWidth; face.classList.add('nod'); timer = setTimeout(go, readTime(story[s.at])); }
  function go() { if (s.over) return; s = next(s); if (s.over) { if (!showing) onEnd(); } else speak(); }
  function stop(k) {
    if (showing) endDemo(); if (!mayAsk(s, k)) return; rest(); clearTimeout(timer); s = ask(s, k); held = true; const text = k === 'say' ? say : hear; paint(); play.tear(); setTimeout(() => play.talk(voices[id], 5), 200);
    words.className = 'speech exact'; words.textContent = ''; words.append(el('span', {}, text)); kept.append(scrap(text, null, s.asked.length)); onKeep(k, text); if (k === 'say' ? buttons.hear.disabled : buttons.say.disabled) node.querySelector('.across').focus?.();
    timer = setTimeout(() => { held = false; if (s.over) return; go(); }, readTime(text) + 700);
  }
  const point = () => { const b = Object.values(buttons).find(q => !q.disabled); if (!b) return; hand.style.left = `${b.offsetLeft + b.offsetWidth * 0.6}px`; hand.style.top = `${b.offsetTop + b.offsetHeight * 0.45}px`; hand.classList.add('show'); };
  const rest = () => { hand.classList.remove('show'); clearTimeout(idle); idle = setTimeout(point, 5000); };
  function endDemo() { showing = false; clearTimeout(timer); clearTimeout(idle); hand.classList.remove('show', 'press'); kept.replaceChildren(); s = begin(story); paint(); onDemoEnd(); quiet = false; speak(); idle = setTimeout(point, 1200); }
  function startDemo() { // 5 seconds: a line, a question, the strip
    showing = true; speak(); clearTimeout(timer); timer = setTimeout(() => { point(); timer = setTimeout(() => { hand.classList.add('press'); s = ask(s, 'say'); paint(); words.className = 'speech exact'; words.replaceChildren(el('span', {}, say)); kept.append(scrap(say, null, 1)); timer = setTimeout(endDemo, 2100); }, 1300); }, 1600);
  }
  node.addEventListener('pointerdown', e => { if (showing) { e.preventDefault(); e.stopPropagation(); endDemo(); } else rest(); }, true); paint();
  return { node, start() { if (demo && !settings.calm) return startDemo(); quiet = false; if (demo) onDemoEnd(); speak(); idle = setTimeout(point, demo ? 1200 : 5000); }, skip() { if (showing) endDemo(); }, stop() { clearTimeout(timer); clearTimeout(idle); showing = false; quiet = true; } };
}
