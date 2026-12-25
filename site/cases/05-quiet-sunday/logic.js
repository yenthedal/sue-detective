// The season wheel, as pure functions. Time is counted in seasons: 0 is spring 2021, 20 is spring 2026.
export const FIRST = 0, LAST = 20, YEARS = [2021, 2022, 2023, 2024, 2025, 2026], SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const clamp = t => Math.min(LAST, Math.max(FIRST, t));
export const seasonOf = t => ((Math.round(t) % 4) + 4) % 4;
export const label = t => `${SEASONS[seasonOf(t)]} ${2021 + Math.floor(Math.round(clamp(t)) / 4)}`;
export const when = (season, year) => (year - 2021) * 4 + SEASONS.indexOf(season);
// One full turn of the wheel is one year. The short way round counts, so the wheel never jumps.
export const turned = (from, to) => { let d = (to - from) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d / 90; };
export const fits = (t, at) => Math.round(clamp(t)) === at;
// How strongly each of the four season pictures shows.
export const blend = t => { const a = Math.floor(t), f = t - a, k = f < 0.3 ? 0 : f > 0.7 ? 1 : (f - 0.3) / 0.4, o = [0, 0, 0, 0]; o[a % 4] += 1 - k; o[(a + 1) % 4] += k; return o; };
export const grown = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
// Somewhere there is a drip. It gets quicker.
export const dripEvery = t => t < 4 ? 0 : Math.round(5200 - 3900 * grown(t, 4, 19.5));
// Five moments in the right order.
export const ORDER = ['scrape', 'cover', 'rust', 'reading', 'burst'];
export const wrongPlaces = list => ORDER.map((id, i) => list[i] === id ? -1 : i).filter(i => i >= 0);
export const inOrder = list => list.length === ORDER.length && !wrongPlaces(list).length;
