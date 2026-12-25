// Sound on or off, calm movement on or off. Remembered if the browser allows it.
const KEY = 'case-settings';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* no storage, no problem */ }
const system = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
export const settings = { mute: !!saved.mute, calm: saved.calm ?? system };
const listeners = [];
export const onSettings = fn => { listeners.push(fn); fn(settings); };
export function change(key, value) {
  settings[key] = value; saved[key] = value;
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* fine */ }
  listeners.forEach(fn => fn(settings));
}
