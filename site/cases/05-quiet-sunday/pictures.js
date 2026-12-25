import { shut, garden, moment, wheelPicture } from './art.js';
import data from './data.js';
// Pictures for the printed version.
export const fonts = 'paper', face = 'Cut', bright = 1.04;
export const visitPicture = id => shut(id, 1.2);
export const extraPictures = () => data.order.shuffled.map(id => moment(id, 1.6));
export function scenePicture() { const k = 1.3, d = document.createElement('canvas'); d.width = 1200 * k; d.height = 620 * k; const x = d.getContext('2d'); [0, 1, 2, 3].forEach(i => x.drawImage(garden(i, k), 300 * i * k, 0, 300 * k, 620 * k, 300 * i * k, 0, 300 * k, 620 * k)); x.drawImage(wheelPicture(2), 8 * k, 8 * k, 150 * k, 150 * k); return { canvas: d, tags: data.visits.map((v, i) => ({ name: v.place, x: 0.13 + (i % 4) * 0.247, y: i < 4 ? 0.4 : 0.93 })) }; }
