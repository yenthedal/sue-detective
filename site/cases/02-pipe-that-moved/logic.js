// Where things are, in metres across the road. 0 is today's east edge, plus is away from the road. Pure functions.
export const PLACE = { west: -8.8, oldEdge: -3, edge: 0, pipe: -1, holes: 2, milestone: 4.3 };
export const OFFSET = 2; // the drawing: this far outside the east road edge
export const VIEW = { from: -11, to: 9 };
export const across = m => (m - VIEW.from) / (VIEW.to - VIEW.from); // metres -> 0 to 1 over the sheet
export const metres = f => VIEW.from + f * (VIEW.to - VIEW.from);
export const round = m => Math.round(m * 10) / 10;

// Is the hole on the pipe? Accepted within 0.3 m.
export const digs = m => Math.abs(round(m) - PLACE.pipe) <= 0.3 + 1e-9;
export function reading(m) { const r = round(m); return r === 0 ? "On today's road edge" : `${Math.abs(r).toFixed(1)} m ${r > 0 ? 'outside' : 'inside'} today's road edge`; }

// Do two sheets lie on each other? Offsets are parts of the sheet width.
export const matches = (dx, dy, near = 0.022) => Math.hypot(dx, dy) <= near;
// The clear sheet straightens as it comes closer.
export const tilt = (dx, dy, most = 5) => most * Math.min(1, Math.max(0, Math.hypot(dx, dy) - 0.022) / 0.2);
