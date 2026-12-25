import { wake, noise, tone, background } from '../../shared/sound.js';
// Case 4: a big quiet room, a clock that tries and fails, stamps, files, ribbon.
let air, on = false, loud = 1, alive = false;
export function level(v) { loud = v; air?.level(v, 0.8); }
const tick = (g = 0.16, f = 1900, d = 0) => { noise({ length: 0.025, gain: g, freq: f, q: 6, delay: d }); tone({ freq: f * 0.42, length: 0.05, gain: g * 0.4, delay: d }); };
export const runClock = v => { alive = v; };
export const play = {
  begin() {
    wake(); if (on) return; air = background([{ gain: 0.035, filter: 'lowpass', freq: 190, wobble: 0.13 }, { gain: 0.008, filter: 'bandpass', freq: 1200, q: 0.6, wobble: 0.09 }]); if (!air) return; on = true; air.level(1); document.addEventListener('visibilitychange', () => air.level(document.hidden ? 0 : loud, 0.2));
    let n = 0; const beat = () => { if (!document.hidden) { if (alive) tick(n++ % 2 ? 0.2 : 0.26, n % 2 ? 1700 : 2100); else { tick(0.11, 2000); tick(0.07, 1300, 0.16); } } setTimeout(beat, alive ? 1000 : 2000); }; beat();
    const paper = () => { if (!document.hidden && loud) noise({ length: 0.35, gain: 0.03, freq: 2600, to: 1700, q: 0.7, attack: 0.1 }); setTimeout(paper, 7000 + Math.random() * 11000); }; setTimeout(paper, 5000);
  },
  scrape: () => noise({ length: 0.13, gain: 0.1, freq: 760, to: 520, q: 0.7, attack: 0.03 }), bump: () => { tone({ freq: 128, to: 74, length: 0.14, gain: 0.32 }); noise({ length: 0.05, gain: 0.16, type: 'lowpass', freq: 700 }); },
  ribbon: () => { noise({ length: 0.38, gain: 0.12, freq: 3300, to: 5200, q: 1.2, attack: 0.1 }); noise({ length: 0.22, gain: 0.12, freq: 1800, to: 900, q: 0.6, attack: 0.05, delay: 0.3 }); },
  pick: () => { tone({ freq: 760, to: 700, length: 0.12, gain: 0.08, type: 'triangle' }); noise({ length: 0.05, gain: 0.12, freq: 1500 }); }, tap: () => noise({ length: 0.04, gain: 0.16, freq: 900, q: 1.5 }), turn: () => noise({ length: 0.32, gain: 0.17, freq: 2800, to: 1300, q: 0.6, attack: 0.09 }),
  pin: () => { tone({ freq: 170, to: 105, length: 0.13, gain: 0.3 }); noise({ length: 0.05, gain: 0.13, freq: 1000 }); }, string: n => noise({ length: 0.4, gain: 0.1, freq: 3000 + n * 250, to: 4700, q: 1.4, attack: 0.12 }),
  move: () => noise({ length: 0.09, gain: 0.08, freq: 3300, q: 2, attack: 0.02 }), lift: () => noise({ length: 0.08, gain: 0.08, freq: 1200 }), drop: () => play.thud(),
  thud: () => { tone({ freq: 104, to: 44, length: 0.22, gain: 0.6 }); noise({ length: 0.07, gain: 0.4, type: 'lowpass', freq: 1500 }); noise({ length: 0.09, gain: 0.07, freq: 2700, delay: 0.17 }); },
  saw: () => { for (let i = 0; i < 4; i++) noise({ length: 0.24, gain: 0.13, freq: i % 2 ? 1500 : 2100, q: 2, attack: 0.05, delay: i * 0.26 }); }, engrave: () => { noise({ length: 0.12, gain: 0.07, freq: 5200, q: 4, attack: 0.02 }); },
  stamp: () => { play.thud(); [392, 494, 587, 784].forEach((f, i) => tone({ freq: f, length: 0.9, gain: 0.05, type: 'triangle', delay: 0.25 + i * 0.12 })); }, cold: () => { play.thud(); tone({ freq: 196, to: 147, length: 0.9, gain: 0.08, type: 'triangle', delay: 0.4 }); }, back: () => { for (let i = 0; i < 3; i++) play.string(i); for (let i = 0; i < 8; i++) tick(0.12, 1500, i * 0.11); },
};
