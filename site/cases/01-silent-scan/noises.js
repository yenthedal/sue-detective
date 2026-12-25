import { wake, ready, noise, tone, background } from '../../shared/sound.js';
// Case 1: rain on canvas, a tired generator, the soft tick of the scanner.
let rain, engine, started = false, wet = 1;
export function begin() {
  wake(); if (started) return; rain = background([{ gain: 0.1, filter: 'lowpass', freq: 900 }, { gain: 0.035, filter: 'highpass', freq: 3800 }, { gain: 0.05, filter: 'bandpass', freq: 420, q: 0.5, wobble: 0.13 }]); if (!rain) return; started = true;
  engine = background([{ wave: 'sawtooth', pitch: 47, filter: 'lowpass', freq: 150, gain: 0.05, wobble: 7 }, { wave: 'triangle', pitch: 94, filter: 'lowpass', freq: 240, gain: 0.02, wobble: 5.5 }]);
  rain.level(1); engine.level(1);
  const drip = () => { if (!document.hidden && Math.random() < wet) { const f = 900 + Math.random() * 1500; tone({ freq: f, to: f * 1.5, length: 0.07, gain: 0.018 + Math.random() * 0.02 }); } setTimeout(drip, 180 + Math.random() * 700); }; drip();
  document.addEventListener('visibilitychange', () => { rain.level(document.hidden ? 0 : wet, 0.2); engine.level(document.hidden ? 0 : wet, 0.2); });
}
export const weather = level => { wet = level; rain?.level(level, 0.7); engine?.level(level, 0.9); };
export const play = {
  tick: deep => { noise({ length: 0.03, gain: 0.16, freq: 2600 - deep * 1500, q: 5 }); },
  dial: () => noise({ length: 0.025, gain: 0.12, freq: 3600, q: 3 }),
  echo: () => { tone({ freq: 640, to: 610, length: 0.35, gain: 0.07 }); tone({ freq: 960, length: 0.3, gain: 0.03, delay: 0.05 }); },
  pick: () => noise({ length: 0.16, gain: 0.16, freq: 1300, to: 3000, q: 0.8, attack: 0.03 }),
  turn: () => { noise({ length: 0.2, gain: 0.22, freq: 2800, to: 900, q: 0.7, attack: 0.05 }); noise({ length: 0.06, gain: 0.16, freq: 500, delay: 0.19 }); },
  pin: () => { tone({ freq: 210, to: 90, length: 0.09, gain: 0.3 }); noise({ length: 0.04, gain: 0.25, freq: 1800 }); },
  string: n => { tone({ freq: 196 * [1, 1.125, 1.25, 1.5][n % 4], length: 0.5, gain: 0.13, type: 'triangle' }); noise({ length: 0.03, gain: 0.1, freq: 2400 }); },
  dig: () => { noise({ length: 0.22, gain: 0.3, freq: 700, to: 320, q: 0.8, attack: 0.02 }); noise({ length: 0.12, gain: 0.12, freq: 1500, delay: 0.2 }); },
  back: () => { noise({ length: 1.6, gain: 0.16, freq: 500, to: 2600, q: 1, attack: 1.2 }); for (let i = 0; i < 12; i++) tone({ freq: 880 - i * 30, length: 0.05, gain: 0.04, delay: i * i * 0.011 }); },
  tap: () => noise({ length: 0.03, gain: 0.12, freq: 1500, q: 2 }),
  lamp: n => { noise({ length: 0.02, gain: 0.1, freq: 3000 }); tone({ freq: 392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12), length: 0.9, gain: 0.045, delay: 0.02 }); },
  pour: () => { for (let i = 0; i < 9; i++) tone({ freq: 330 + i * 45, to: 380 + i * 50, length: 0.2, gain: 0.04, delay: i * 0.17 }); noise({ length: 1.6, gain: 0.07, freq: 1100, to: 2300, q: 1.5, attack: 0.2 }); },
  stamp: () => { tone({ freq: 120, to: 42, length: 0.28, gain: 0.6 }); noise({ length: 0.09, gain: 0.5, type: 'lowpass', freq: 900 }); noise({ length: 0.12, gain: 0.08, freq: 300, delay: 0.1 }); },
  cold: () => { tone({ freq: 294, to: 247, length: 0.45, gain: 0.08, type: 'triangle' }); tone({ freq: 220, to: 185, length: 0.7, gain: 0.08, type: 'triangle', delay: 0.4 }); },
};
export const soundReady = ready;
