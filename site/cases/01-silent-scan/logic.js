// Rules of the scanner. Pure functions. Depth and position run from 0 to 1 and are not real measures.

// How crisp an echo is at a depth. Dry sand stays readable; wet clay swallows everything lower down.
export function clarity(ground, depth) {
  if (ground === 'sand') return 1 - depth * 0.25;
  if (depth <= 0.25) return 1;
  return Math.max(0, 1 - (depth - 0.25) / 0.3);
}

// A buried thing shows as a curved echo that bends down to both sides.
export function echo(thing, x, depth) {
  const top = Math.sqrt(thing.depth ** 2 + ((x - thing.x) * 1.5) ** 2), away = Math.abs(x - thing.x);
  const line = Math.exp(-(((depth - top) / 0.016) ** 2)) - 0.6 * Math.exp(-(((depth - top - 0.035) / 0.016) ** 2));
  return line * Math.exp(-((away / 0.11) ** 2));
}

// What the screen can show at one point, 0 to 1 for echoes. Pure noise is added by the page.
export const signal = (site, x, depth) => clarity(site.ground, depth) * site.things.reduce((sum, t) => sum + echo(t, x, depth), 0);

// The scanner fills in columns as it is pushed. A column remembers the deepest dial setting used there.
export function push(columns, from, to, dial) {
  const n = columns.length, a = Math.max(0, Math.floor(Math.min(from, to) * n)), b = Math.min(n - 1, Math.floor(Math.max(from, to) * n));
  return columns.map((d, i) => i >= a && i <= b ? Math.max(d, dial) : d);
}
export const found = (site, columns) => site.things.filter(t => columns[Math.min(columns.length - 1, Math.floor(t.x * columns.length))] >= t.depth + 0.05);
export const covered = (columns, dial = 0.98) => columns.filter(d => d >= dial).length / columns.length;
