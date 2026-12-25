import { wake, noise, tone, background } from '../../shared/sound.js';
// Case 2: cicadas at noon, paper sliding on wood, a pencil, brass.
let air, on = false, loud = 1;
export function level(v) { loud = v; air?.level(v, 0.8); }
export const play = {
  begin() {
    wake(); if (on) return; air = background([{ gain: 0.022, filter: 'bandpass', freq: 4700, q: 9, wobble: 17 }, { gain: 0.016, filter: 'bandpass', freq: 5600, q: 12, wobble: 23 }, { gain: 0.012, filter: 'bandpass', freq: 3900, q: 8, wobble: 0.21 }, { gain: 0.03, filter: 'lowpass', freq: 260, wobble: 0.09 }]); if (!air) return; on = true; air.level(1);
    document.addEventListener('visibilitychange', () => air.level(document.hidden ? 0 : loud, 0.2));
    const bird = () => { if (!document.hidden && loud > 0.5) { const f = 1900 + Math.random() * 700; [0, 0.13, 0.3].forEach((d, i) => tone({ freq: f + i * 120, to: f * 1.18, length: 0.09, gain: 0.018, delay: d })); } setTimeout(bird, 6000 + Math.random() * 9000); }; setTimeout(bird, 3000);
  },
  slide: () => noise({ length: 0.22, gain: 0.09, freq: 1700, to: 2600, q: 0.6, attack: 0.08 }),
  click: () => { tone({ freq: 1250, to: 900, length: 0.05, gain: 0.2 }); tone({ freq: 1880, length: 0.35, gain: 0.05, delay: 0.03 }); noise({ length: 0.04, gain: 0.2, freq: 2200 }); },
  scratch: () => { for (let i = 0; i < 2; i++) noise({ length: 0.09, gain: 0.09, freq: 4200 + i * 700, q: 2.5, attack: 0.02, delay: i * 0.1 }); },
  pick: () => noise({ length: 0.2, gain: 0.13, freq: 1500, to: 3200, q: 0.6, attack: 0.05 }),
  turn: () => { noise({ length: 0.26, gain: 0.2, freq: 3200, to: 1200, q: 0.6, attack: 0.06 }); noise({ length: 0.07, gain: 0.1, freq: 700, delay: 0.24 }); },
  pin: () => { tone({ freq: 340, to: 240, length: 0.12, gain: 0.22 }); tone({ freq: 2100, length: 0.4, gain: 0.035 }); noise({ length: 0.05, gain: 0.2, freq: 900 }); },
  string: n => { for (let i = 0; i < 3; i++) noise({ length: 0.1, gain: 0.08, freq: 3600 + n * 300 + i * 200, q: 3, attack: 0.03, delay: i * 0.09 }); },
  tape: () => { for (let i = 0; i < 9; i++) noise({ length: 0.02, gain: 0.09, freq: 2900 + i * 90, q: 5, delay: i * 0.035 }); },
  tap: () => noise({ length: 0.03, gain: 0.13, freq: 2100, q: 3 }),
  dig: () => { for (const d of [0, 0.3]) { noise({ length: 0.2, gain: 0.28, freq: 800, to: 350, q: 0.8, delay: d }); noise({ length: 0.12, gain: 0.1, freq: 1900, delay: d + 0.15 }); } },
  lift: () => { noise({ length: 0.9, gain: 0.26, type: 'lowpass', freq: 240, to: 620, attack: 0.3 }); tone({ freq: 62, to: 90, length: 0.8, gain: 0.25, attack: 0.2 }); },
  kiss: () => { tone({ freq: 700, to: 1500, length: 0.09, gain: 0.16 }); noise({ length: 0.03, gain: 0.2, freq: 2600, delay: 0.09 }); },
  stamp: () => { tone({ freq: 150, to: 60, length: 0.2, gain: 0.5 }); noise({ length: 0.07, gain: 0.4, type: 'lowpass', freq: 1300 }); [523, 659, 784].forEach((f, i) => tone({ freq: f, length: 0.6, gain: 0.04, type: 'triangle', delay: 0.18 + i * 0.09 })); },
  cold: () => { tone({ freq: 330, to: 262, length: 0.4, gain: 0.08, type: 'triangle' }); tone({ freq: 262, to: 196, length: 0.7, gain: 0.08, type: 'triangle', delay: 0.35 }); },
  back: () => { for (let i = 0; i < 14; i++) noise({ length: 0.03, gain: 0.16, freq: 1500 + i * 60, q: 4, delay: i * i * 0.008 }); },
};
