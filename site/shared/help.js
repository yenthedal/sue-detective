import { el } from './text.js';
import { settings, change } from './settings.js';

// A moving hand. path() gives the places to visit, in pixels inside box. It comes back after a pause without a tap.
export function guide(box, picture, path, { first = 900, again = 5000 } = {}) {
  const hand = el('div', { class: 'hand', 'aria-hidden': 'true', svg: picture }); box.append(hand); let timer, move;
  const go = () => {
    const p = path(); if (!p.length) return; hand.classList.add('show');
    if (settings.calm) { hand.style.transform = `translate(${p[0][0]}px, ${p[0][1]}px)`; return; }
    const frames = p.flatMap(([x, y], i) => [{ transform: `translate(${x}px, ${y}px)`, offset: i / p.length }, { transform: `translate(${x}px, ${y}px) scale(.86)`, offset: (i + 0.25) / p.length }, { transform: `translate(${x}px, ${y}px)`, offset: (i + 0.4) / p.length }]);
    move = hand.animate([...frames, { ...frames[0], offset: 1 }], { duration: p.length * 1300, iterations: Infinity, easing: 'ease-in-out' });
  };
  const rest = () => { hand.classList.remove('show'); move?.cancel(); clearTimeout(timer); timer = setTimeout(go, again); };
  box.addEventListener('pointerdown', rest); box.addEventListener('keydown', rest); timer = setTimeout(go, first);
  return { rest, stop() { clearTimeout(timer); move?.cancel(); hand.remove(); } };
}

// The "?" sheet. demo() returns { node, stop } and plays by itself. Everything behind the sheet waits.
export function openHelp({ demo, steps, actions = [], onClose }) {
  const show = demo(), box = el('dialog', { class: 'help', 'aria-label': 'How it works' });
  const swap = (key, on, off) => { const b = el('button', { class: 'btn', onclick: () => { change(key, !settings[key]); paint(); } }), paint = () => { b.textContent = settings[key] ? on : off; }; paint(); return b; };
  const close = then => () => { box.close(); then?.(); };
  box.append(el('h2', { tabindex: -1, autofocus: true }, 'How it works'), el('div', { class: 'demo', inert: true }, show.node), el('ol', {}, steps.map(s => el('li', {}, s))),
    el('div', { class: 'row' }, el('button', { class: 'btn main', onclick: close() }, 'Back to the case'), swap('mute', 'Sound is off', 'Sound is on'), swap('calm', 'Calm movement is on', 'Calm movement is off')),
    actions.length && el('div', { class: 'row' }, actions.map(([text, run]) => el('button', { class: 'btn', onclick: close(run) }, text))));
  box.addEventListener('close', () => { show.stop(); box.remove(); onClose?.(); });
  document.body.append(box); box.showModal(); box.scrollTop = 0; show.start?.(); return box;
}
export const helpOpen = () => !!document.querySelector('dialog[open]');
