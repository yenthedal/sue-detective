import { closeUp, room } from './art.js';
import data from './data.js';
// Pictures for the printed version.
export const fonts = 'charcoal', face = 'Brush', bright = 1.35;
export const visitPicture = id => closeUp(id, 1.1);
export function scenePicture() { const w = 1000, h = 660, p = room(w, h, 1.6); return { canvas: p.canvas, tags: data.visits.map(v => ({ name: v.place, x: p.spots[v.id].x / w, y: p.spots[v.id].tag / h })) }; }
