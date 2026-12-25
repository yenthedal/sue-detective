import data from './data.js';
import { closeUp, paintStreet } from './art.js';
import { printout } from './lab.js';
// Pictures for the printed version.
export const visitPicture = id => id === 'scan' ? printout(data.sites.street) : closeUp(id, 1.2);
export function scenePicture() { const s = paintStreet(1500, 900, 1.3); return { canvas: s.canvas, tags: data.visits.map(v => ({ name: v.place, x: s.spots[v.id].x / s.W, y: s.spots[v.id].y / s.H })) }; }
