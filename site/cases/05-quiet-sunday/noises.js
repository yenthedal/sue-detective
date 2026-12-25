import { wake, noise, tone, background } from '../../shared/sound.js';
import { dripEvery } from './logic.js';
// Case 5: a garden on a Sunday. Birds, a bicycle bell, paper and glue. And somewhere a drip.
let air, on = false, loud = 1, wet = 0;
export function level(v) { loud = v; air?.level(v, 0.8); }
// The drip follows the wheel: nothing in the first year, quicker every year after.
export const time = t => { wet = t === null ? 0 : dripEvery(t); };
const bird = () => { const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone({ freq: f * (1 + (i % 2) * 0.12), to: f * (1.25 - (i % 3) * 0.2), length: 0.09, gain: 0.028, delay: i * 0.13 }); };
const bell = (g = 0.03) => { for (const d of [0, 0.16]) for (const f of [2093, 3140, 4435]) tone({ freq: f, length: 0.5, gain: g / (f / 2093), delay: d }); };
export const play = {
  begin() {
    wake(); if (on) return; air = background([{ gain: 0.02, filter: 'bandpass', freq: 700, q: 0.4, wobble: 0.07 }, { gain: 0.007, filter: 'highpass', freq: 3500, wobble: 0.15 }]); if (!air) return; on = true; air.level(1); document.addEventListener('visibilitychange', () => air.level(document.hidden ? 0 : loud, 0.2));
    const quiet = () => document.hidden || !loud; const sing = () => { if (!quiet()) bird(); setTimeout(sing, 1600 + Math.random() * 4200); }; sing(); const ride = () => { if (!quiet()) bell(); setTimeout(ride, 23000 + Math.random() * 20000); }; setTimeout(ride, 9000); const drip = () => { if (!quiet() && wet) { tone({ freq: 1150, to: 1700, length: 0.05, gain: 0.05 }); tone({ freq: 640, to: 900, length: 0.09, gain: 0.03, delay: 0.05 }); } setTimeout(drip, wet || 1200); }; drip();
  },
  click: () => noise({ length: 0.03, gain: 0.12, freq: 1700, q: 3 }), glue: () => { noise({ length: 0.22, gain: 0.16, type: 'lowpass', freq: 900, attack: 0.03 }); tone({ freq: 150, to: 95, length: 0.12, gain: 0.25, delay: 0.16 }); }, snip: () => { noise({ length: 0.07, gain: 0.13, freq: 4200, q: 2 }); noise({ length: 0.05, gain: 0.15, freq: 2600, q: 2, delay: 0.09 }); },
  pick: () => play.snip(), tap: () => noise({ length: 0.04, gain: 0.14, freq: 1400, q: 1.4 }), turn: () => noise({ length: 0.42, gain: 0.15, freq: 1500, to: 3200, q: 0.5, attack: 0.16 }), pin: () => play.glue(), string: n => { noise({ length: 0.24, gain: 0.08, freq: 2000 + n * 300, to: 3000, q: 1, attack: 0.08 }); }, lift: () => noise({ length: 0.1, gain: 0.1, freq: 2600, attack: 0.03 }), move: () => noise({ length: 0.08, gain: 0.06, freq: 2100, attack: 0.02 }), drop: () => play.glue(),
  pop: i => { const f = [523, 587, 659, 784, 880, 1047][i % 6]; tone({ freq: f, to: f * 1.02, length: 0.35, gain: 0.07, type: 'triangle' }); }, shelve: () => { noise({ length: 0.12, gain: 0.12, freq: 700, to: 400, attack: 0.03 }); tone({ freq: 190, to: 130, length: 0.08, gain: 0.2, delay: 0.09 }); },
  stamp: () => { tone({ freq: 120, to: 60, length: 0.18, gain: 0.45 }); noise({ length: 0.06, gain: 0.25, type: 'lowpass', freq: 1200 }); bell(0.06); }, cold: () => { bird(); tone({ freq: 440, to: 330, length: 0.4, gain: 0.06, type: 'triangle', delay: 0.5 }); }, back: () => { for (let i = 0; i < 5; i++) noise({ length: 0.2, gain: 0.12, freq: 2600, to: 1300, q: 0.5, attack: 0.07, delay: i * 0.2 }); },
};
