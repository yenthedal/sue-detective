import { wake, noise, tone, background } from '../../shared/sound.js';
// Case 3: a ceiling fan, a train far away, a spoon in a glass, voices without words.
let air, on = false, loud = 1;
export function level(v) { loud = v; air?.level(v, 0.8); }
const spoon = (g = 0.07, d = 0) => { for (const [f, k] of [[2637, 1], [4180, 0.5], [6020, 0.25]]) tone({ freq: f * (1 + Math.random() * 0.012), length: 0.42, gain: g * k, delay: d }); };
export const play = {
  begin() {
    wake(); if (on) return; air = background([{ gain: 0.09, filter: 'lowpass', freq: 210, wobble: 2.3 }, { gain: 0.03, filter: 'bandpass', freq: 640, q: 1.2, wobble: 2.3 }, { wave: 'sine', pitch: 50, gain: 0.012, freq: 200 }]); if (!air) return; on = true; air.level(1);
    document.addEventListener('visibilitychange', () => air.level(document.hidden ? 0 : loud, 0.2));
    const train = () => { if (!document.hidden) { noise({ length: 7, gain: 0.05, type: 'lowpass', freq: 130, to: 260, attack: 3 }); for (const [d, l] of [[1.5, 0.7], [2.5, 1.6]]) for (const f of [311, 370]) tone({ freq: f, to: f * 0.985, length: l, gain: 0.014, type: 'triangle', attack: 0.15, delay: d }); } setTimeout(train, 24000 + Math.random() * 20000); }; setTimeout(train, 5000);
    const stir = () => { if (!document.hidden) for (let i = 0; i < 4; i++) spoon(0.018, i * 0.24); setTimeout(stir, 9000 + Math.random() * 12000); }; setTimeout(stir, 2600);
  },
  talk: (pitch = 130, n = 7) => { for (let i = 0; i < n; i++) { const f = pitch * (0.85 + Math.random() * 0.4), d = i * 0.13 + Math.random() * 0.03; tone({ freq: f, to: f * 0.9, length: 0.11, gain: 0.05, type: 'triangle', attack: 0.02, delay: d }); noise({ length: 0.09, gain: 0.05, freq: 500 + Math.random() * 900, q: 5, attack: 0.02, delay: d }); } },
  tear: () => { for (let i = 0; i < 7; i++) noise({ length: 0.05, gain: 0.17, freq: 2300 + i * 260, q: 0.8, delay: i * 0.03 }); },
  move: () => noise({ length: 0.1, gain: 0.07, freq: 1900, q: 1.5, attack: 0.03 }), lift: () => spoon(0.03), drop: () => { tone({ freq: 190, to: 120, length: 0.12, gain: 0.25 }); spoon(0.05); },
  pick: () => { noise({ length: 0.09, gain: 0.14, freq: 420, q: 0.8 }); noise({ length: 0.2, gain: 0.05, freq: 1500, attack: 0.05, delay: 0.05 }); },
  turn: () => noise({ length: 0.3, gain: 0.17, freq: 2400, to: 900, q: 0.6, attack: 0.08 }),
  pin: () => { tone({ freq: 210, to: 150, length: 0.1, gain: 0.25 }); spoon(0.04, 0.04); },
  string: n => { for (let i = 0; i < 4; i++) noise({ length: 0.07, gain: 0.12, freq: 2600 + n * 200, q: 2, attack: 0.02, delay: i * 0.07 }); },
  tap: () => noise({ length: 0.04, gain: 0.16, freq: 1400, q: 2 }),
  light: i => tone({ freq: 520 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12), length: 0.35, gain: 0.03, type: 'triangle' }),
  four: () => { for (const f of [104, 131, 165, 220]) play.talk(f, 3); spoon(0.08, 0.5); },
  stamp: () => { tone({ freq: 120, to: 52, length: 0.22, gain: 0.5 }); noise({ length: 0.08, gain: 0.35, type: 'lowpass', freq: 1000 }); for (let i = 0; i < 3; i++) spoon(0.07, 0.2 + i * 0.16); },
  cold: () => { spoon(0.05); tone({ freq: 220, to: 165, length: 0.8, gain: 0.08, type: 'triangle', delay: 0.4 }); },
  back: () => { for (let i = 0; i < 12; i++) { tone({ freq: i % 2 ? 1200 : 950, length: 0.03, gain: 0.09, type: 'square', delay: i * 0.09 }); } },
};
export const voices = { seller: 150, surveyor: 185, supervisor: 105, engineer: 128, operator: 118 };
