import { closeUp, planPicture, streetSheet } from './art.js';
import data from './data.js';
// Pictures for the printed version.
export const fonts = 'draft', face = 'Draft', bright = 1.05;
export const visitPicture = id => closeUp(id, 1.2);
export function scenePicture() { const w = 1000, h = 640, p = planPicture(w, h, 1.6); return { canvas: p.canvas, tags: data.visits.map(v => ({ name: v.place, x: p.spots[v.id].x / w, y: (p.spots[v.id].y + p.spots[v.id].h / 2) / h })) }; }
export const extraPictures = () => [streetSheet(false, 560, 1.6), streetSheet(true, 560, 1.6)];
