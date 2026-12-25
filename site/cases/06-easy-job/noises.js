import { wake, noise, tone, background } from '../../shared/sound.js';
// Case 6: a brass band that rehearses. Later there is rain, and one trumpet.
let rain, on = false, mode = 'band', step = 0;
const N = { C3: 131, D3: 147, E3: 165, F3: 175, G3: 196, A3: 220, B3: 247, C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, G2: 98, C2: 65, F2: 87, D2: 73 };
const brass = (n, length, gain, delay = 0, bend = 1) => { if (!N[n]) return; const f = N[n] * bend; tone({ freq: f, length, gain, type: 'sawtooth', attack: 0.03, delay }); tone({ freq: f * 2.003, length: length * 0.8, gain: gain * 0.28, type: 'triangle', attack: 0.03, delay }); };
// Our own little march: bass on the beat, answer after it, a tune on top. The trumpet slips now and then.
const TUNE = ['G4', 'E4', 'G4', 'C5', 'B4', 'A4', 'G4', '', 'A4', 'F4', 'A4', 'D5', 'C5', 'B4', 'A4', '', 'G4', 'G4', 'C5', 'E5', 'D5', 'B4', 'G4', '', 'A4', 'B4', 'C5', 'A4', 'G4', 'D4', 'C4', ''], BASS = ['C3', 'C3', 'F2', 'G2', 'F2', 'D3', 'D3', 'G2', 'C3', 'C3', 'G2', 'G2', 'F2', 'F2', 'G2', 'C3'];
export const setMode = m => { if (m === mode) return; mode = m; step = 0; rain?.level(m === 'rain' ? 1 : 0, 0.8); };
const beat = () => {
  let wait = 270; if (!document.hidden && mode === 'band') { const i = step++ % 40; if (i < 32) { if (i % 2 === 0) { brass(BASS[i >> 1], 0.24, 0.05); noise({ length: 0.09, gain: 0.05, type: 'lowpass', freq: 160 }); } else { brass('E4', 0.09, 0.012); brass('G3', 0.09, 0.014); noise({ length: 0.04, gain: 0.02, freq: 5200 }); } const slip = Math.random() < 0.06; brass(TUNE[i], 0.25, 0.034, 0, slip ? 0.94 : 1); } }
  else if (mode === 'rain') { const line = ['G4', '', 'E4', '', 'C4', '', '', 'D4', '', 'E4', '', '', '', '', '', '', '', '', '', '']; const n = line[step++ % line.length]; if (n && !document.hidden) brass(n, 1.3, 0.022); wait = 850; }
  setTimeout(beat, wait);
};
export const play = {
  begin() { wake(); if (on) return; rain = background([{ gain: 0.05, filter: 'bandpass', freq: 1300, q: 0.4 }, { gain: 0.03, filter: 'lowpass', freq: 300, wobble: 0.1 }]); if (!rain) return; on = true; rain.level(mode === 'rain' ? 1 : 0); document.addEventListener('visibilitychange', () => rain.level(!document.hidden && mode === 'rain' ? 1 : 0, 0.2)); beat(); },
  creak: () => noise({ length: 0.1, gain: 0.05, freq: 520 + Math.random() * 200, q: 5, attack: 0.02 }), tap: () => { tone({ freq: 420, to: 300, length: 0.07, gain: 0.14, type: 'triangle' }); }, sign: () => { tone({ freq: 190, to: 120, length: 0.13, gain: 0.3 }); noise({ length: 0.06, gain: 0.18, freq: 900 }); }, tuba: () => { brass('C2', 0.8, 0.12); brass('G2', 0.5, 0.05, 0.05); }, day: () => noise({ length: 0.24, gain: 0.16, freq: 3000, to: 1400, q: 0.6, attack: 0.05 }),
  phone: () => { for (const d of [0, 0.13, 0.26, 0.39]) { tone({ freq: 1310, length: 0.09, gain: 0.07, delay: d }); tone({ freq: 1650, length: 0.09, gain: 0.06, delay: d + 0.06 }); } }, turn: () => noise({ length: 0.3, gain: 0.15, freq: 2400, to: 1300, q: 0.6, attack: 0.08 }), pin: () => play.sign(), radio: () => noise({ length: 0.7, gain: 0.09, freq: 1900, q: 0.5, attack: 0.1 }), glass: () => { for (const [f, d] of [[1760, 0], [2637, 0.05], [3520, 0.1]]) tone({ freq: f, length: 1.4, gain: 0.03, delay: d }); },
  fanfare: () => { ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => brass(n, i === 3 ? 0.9 : 0.16, 0.07, i * 0.15)); brass('C3', 1.2, 0.06, 0.45); }, stamp: () => { tone({ freq: 110, to: 50, length: 0.2, gain: 0.5 }); noise({ length: 0.07, gain: 0.3, type: 'lowpass', freq: 1300 }); }, cheer: () => { noise({ length: 1.6, gain: 0.1, freq: 1200, to: 1700, q: 0.5, attack: 0.3 }); play.fanfare(); },
};
