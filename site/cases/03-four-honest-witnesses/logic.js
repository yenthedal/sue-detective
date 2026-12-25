// The interview, as pure functions. A story is told line by line; the player may stop it twice.
export const STOPS = 2;
export const begin = lines => ({ lines, at: 0, asked: [], over: false });
export const next = s => s.at < s.lines.length - 1 ? { ...s, at: s.at + 1 } : { ...s, over: true };
export const mayAsk = (s, kind) => s.asked.length < STOPS && !s.asked.includes(kind);
export const ask = (s, kind) => mayAsk(s, kind) ? { ...s, asked: [...s.asked, kind] } : s;
export const stopsLeft = s => STOPS - s.asked.length;
// Kept strips: one for each person and question, in the order they were asked.
export const keep = (strips, strip) => strips.some(t => t.id === strip.id && t.kind === strip.kind) ? strips : [...strips, strip];
// Reading time for a line of speech, in milliseconds.
export const readTime = text => 1100 + text.length * 48;
// The windows of the town come on one by one, then street by street.
export const lightsAt = (t, all) => Math.min(all, Math.floor(t <= 0 ? 0 : 1 + t * t * all));
