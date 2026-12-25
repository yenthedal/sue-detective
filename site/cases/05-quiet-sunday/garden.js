import { el } from '../../shared/text.js';
import { settings } from '../../shared/settings.js';
import { HAND } from '../../shared/hand.js';
import { GW, GH, WET, BURST, garden, pieceFor, pieceInfo, piecePicture, wetPicture, burstPicture, wheelPicture } from './art.js';
import { FIRST, LAST, YEARS, blend, clamp, grown, label, turned } from './logic.js';
import { play } from './noises.js';

const scale = () => Math.min(1.5, Math.max(0.8, innerWidth * Math.min(2, devicePixelRatio || 1) / GW * 0.7));
const copy = src => { const d = el('canvas', { width: src.width, height: src.height }); d.getContext('2d').drawImage(src, 0, 0); return d; };
const put = (node, [x, y, w, h]) => { node.style.cssText = `left:${x / GW * 100}%;top:${y / GH * 100}%;width:${w / GW * 100}%;height:${h / GH * 100}%`; return node; };

// The same fence through five years. set(t) shows one moment. Scraps that are stuck in show from their own moment on.
export function view(pins = []) {
  const k = scale(), seasons = [0, 1, 2, 3].map(i => copy(garden(i, k))), wet = put(wetPicture(k), WET), burst = put(burstPicture(k), BURST), date = el('span', { class: 'date' }), box = el('div', { class: 'garden' }, seasons, wet), stuck = [];
  wet.classList.add('bit'); burst.classList.add('bit', 'burst'); box.append(burst, date); let now = 0;
  const add = (id, fresh) => (pieceFor[id] || []).forEach(q => { const info = pieceInfo(q), pic = put(piecePicture(q, k * 1.3), info.b); pic.classList.add('bit'); if (fresh) pic.classList.add('fresh'); box.insertBefore(pic, burst); stuck.push([pic, info]); set(now); });
  function set(t) {
    now = t; blend(t).forEach((o, i) => { seasons[i].style.opacity = i === Math.floor(t) % 4 ? 1 : o; seasons[i].style.zIndex = i === Math.floor(t) % 4 ? 0 : 1; seasons[i].style.visibility = o || i === Math.floor(t) % 4 ? '' : 'hidden'; });
    wet.style.opacity = grown(t, 3, 19); const b = grown(t, 19.35, 20); burst.style.opacity = b ? 1 : 0; burst.style.transform = `scaleY(${b})`; burst.classList.toggle('full', b === 1);
    stuck.forEach(([pic, i]) => { const on = Math.min(grown(t, i.from - 0.5, i.from + 0.1), 1 - grown(t, i.to, i.to + 0.5)); pic.style.opacity = on; if (i.grow) { const g = grown(t, ...i.grow); pic.style.transform = `scale(${0.25 + 0.75 * g}, ${0.3 + 0.7 * g})`; } });
    date.textContent = label(t);
  }
  pins.forEach(id => add(id)); return { node: box, set, add };
}

// The years under the picture, with a pin for each scrap that is already in the book.
export function years(pins = []) {
  const mark = el('b', { class: 'now' }), node = el('div', { class: 'years', 'aria-hidden': 'true' }, YEARS.map((y, i) => el('span', { style: `left:${i / 5 * 100}%` }, y)), pins.map(([at, n]) => el('i', { style: `left:${at / LAST * 100}%;margin-top:${-n * 7}px` })), mark);
  return { node, set: t => { mark.style.left = t / LAST * 100 + '%'; } };
}

// The season wheel: one full turn is one year. Drag it round, flick it, or use the arrow keys.
export function wheel({ t, onTurn = () => {}, onRest = () => {}, finger = true }) {
  const face = el('div', { class: 'face' }, wheelPicture(2)), hand = el('div', { class: 'hand', 'aria-hidden': 'true', svg: HAND }), node = el('div', { class: 'wheel', role: 'slider', tabindex: 0, 'aria-label': 'Season wheel. Arrow keys turn it', 'aria-valuemin': FIRST, 'aria-valuemax': LAST }, face, el('u', {}), hand);
  let grip = null, v = 0, frame = 0, timer, over = false, last = 0;
  const draw = () => { face.style.transform = `rotate(${t * 90}deg)`; node.setAttribute('aria-valuenow', Math.round(t)); node.setAttribute('aria-valuetext', label(t)); onTurn(t); };
  const go = n => { const b = clamp(n); if (Math.floor(b * 3) !== Math.floor(t * 3)) play.click(); if (b !== n) v = 0; t = b; draw(); };
  const angle = e => { const r = node.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  // After a flick the wheel runs on and settles in the middle of a season.
  function coast() { cancelAnimationFrame(frame); let was = performance.now(); const step = now => { const dt = Math.min(0.04, (now - was) / 1000); was = now; v *= Math.exp(-2.6 * dt); if (Math.abs(v) > 0.6) go(t + v * dt); else { const to = Math.round(t), d = to - t; if (Math.abs(d) < 0.02) { t = to; draw(); return onRest(t); } go(t + d * Math.min(1, dt * 9)); } if (!over) frame = requestAnimationFrame(step); }; if (settings.calm) { t = Math.round(t); draw(); return onRest(t); } frame = requestAnimationFrame(step); }
  node.addEventListener('pointerdown', e => { if (over) return; cancelAnimationFrame(frame); node.setPointerCapture(e.pointerId); grip = angle(e); v = 0; last = performance.now(); rest(); });
  node.addEventListener('pointermove', e => { if (grip === null || over) return; const a = angle(e), d = turned(grip, a), now = performance.now(); grip = a; if (now > last) v = v * 0.6 + 0.4 * Math.max(-9, Math.min(9, d / ((now - last) / 1000))); last = now; go(t + d); });
  const drop = () => { if (grip === null) return; grip = null; if (performance.now() - last > 90) v = 0; coast(); }; node.addEventListener('pointerup', drop); node.addEventListener('pointercancel', drop);
  node.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d && !over) { e.preventDefault(); cancelAnimationFrame(frame); go(Math.round(t) + d); onRest(t); rest(); } });
  const point = () => { hand.classList.add('show'); if (!settings.calm) hand.classList.add('round'); }, rest = (ms = 5000) => { hand.classList.remove('show', 'round'); clearTimeout(timer); if (finger && !over) timer = setTimeout(point, ms); };
  draw(); return { node, start: ms => rest(ms ?? 1000), stop() { over = true; cancelAnimationFrame(frame); clearTimeout(timer); hand.classList.remove('show', 'round'); }, to: n => { t = clamp(n); draw(); }, hand, get t() { return t; } };
}
