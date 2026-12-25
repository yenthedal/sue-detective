import { settings, onSettings } from './settings.js';
// Small sound kit. Every sound is made here from noise and simple waves. Each case builds its own set with it.
let ctx, master, hiss;

// Browsers allow sound only after a tap, so this is called from the first one.
export function wake() {
  if (!ctx) {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Ctx) return;
    ctx = new Ctx(); master = ctx.createGain(); master.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    onSettings(s => master.gain.setTargetAtTime(s.mute ? 0 : 0.8, ctx.currentTime, 0.03));
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
export const ready = () => !!ctx && ctx.state === 'running' && !settings.mute;

function envelope(gain, at, attack, length) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + length); g.connect(master); return g; }
export function noise({ length = 0.1, gain = 0.3, type = 'bandpass', freq = 1000, to = freq, q = 1, attack = 0.004, delay = 0 }) {
  if (!ready()) return; const at = ctx.currentTime + delay, src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  src.buffer = hiss; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
  src.connect(f).connect(envelope(gain, at, attack, length)); src.start(at, Math.random() * 2); src.stop(at + length + 0.05);
}
export function tone({ freq = 440, to = freq, length = 0.2, gain = 0.2, type = 'sine', attack = 0.004, delay = 0 }) {
  if (!ready()) return; const at = ctx.currentTime + delay, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(to, at + length);
  o.connect(envelope(gain, at, attack, length)); o.start(at); o.stop(at + length + 0.05);
}
// A lasting background: layers of filtered noise or waves. level(0..1) fades it.
export function background(layers) {
  if (!ctx) return null; const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
  const nodes = layers.map(l => {
    const g = ctx.createGain(); g.gain.value = l.gain; const f = ctx.createBiquadFilter(); f.type = l.filter || 'lowpass'; f.frequency.value = l.freq || 800; f.Q.value = l.q || 0.7;
    const src = l.wave ? ctx.createOscillator() : ctx.createBufferSource(); if (l.wave) { src.type = l.wave; src.frequency.value = l.pitch; } else { src.buffer = hiss; src.loop = true; }
    src.connect(f).connect(g).connect(out); src.start();
    if (l.wobble) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = l.wobble; a.gain.value = l.gain * 0.35; o.connect(a).connect(g.gain); o.start(); }
    return src;
  });
  return { level: (v, t = 0.8) => out.gain.setTargetAtTime(v, ctx.currentTime, t), nodes };
}
