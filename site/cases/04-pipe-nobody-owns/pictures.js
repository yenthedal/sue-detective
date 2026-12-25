import { closedFile, hearing } from './art.js';
import data from './data.js';
// Pictures for the printed version.
export const fonts = 'engraved', face = 'FellCaps', bright = 1.12;
export const visitPicture = id => { const v = data.visits.find(x => x.id === id); return closedFile(v.seat, v.file, 1.2); };
export function scenePicture() { const w = 1100, h = 560, p = hearing(w, h, 1.6); return { canvas: p.canvas, tags: data.visits.map(v => ({ name: v.place, x: p.spots[v.id].x / w, y: (p.spots[v.id].tag + 12) / h })) }; }
