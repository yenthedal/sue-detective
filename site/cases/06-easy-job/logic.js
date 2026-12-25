// The easy job, as pure functions. choices: { check: 'care' | 'short', ... }
export const MOMENTS = ['check', 'worker', 'marks', 'spot', 'handover', 'scrape'], SPARE = 6, VISITS = 5;
export const shortcuts = choices => MOMENTS.filter(m => choices[m] === 'short');
// Each careful choice takes one of the six spare days. What is left is the bonus.
export const daysUsed = choices => MOMENTS.filter(m => choices[m] === 'care').length;
export const bonus = choices => SPARE - daysUsed(choices);
export const inTime = choices => daysUsed(choices) <= SPARE;
export const ending = n => n <= 1 ? 'near' : n <= 3 ? 'dry' : 'flood';
export const outcome = choices => ending(shortcuts(choices).length);
export const paths = () => Array.from({ length: 64 }, (_, i) => Object.fromEntries(MOMENTS.map((m, k) => [m, i >> k & 1 ? 'short' : 'care'])));
// Two points for every shortcut of their own that the player names. Nothing is lost for having taken one.
export const named = (picks, choices) => shortcuts(choices).filter(m => picks.includes(m));
export const score = (picks, choices) => 2 * named(picks, choices).length;
export const best = choices => 2 * shortcuts(choices).length;
export const verdict = (picks, choices) => { const all = shortcuts(choices).length, hit = named(picks, choices).length; return hit === all ? 'closed' : hit * 2 >= all ? 'nearly' : 'cold'; };
export const undo = (choices, id) => ({ ...choices, [id]: 'care' });
// Days the stopped street costs in this story.
export const LOST = { near: 0, dry: 9, flood: 21 };
