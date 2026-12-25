// Scoring for Cases 1 to 5. Pure functions, no page.
export const VISITS = 5, MAX_LINKS = 4, BEST = 12;
export const MARKS = ['proven', 'likely', 'guess'];

// How sure the player can honestly be about a true link, from what they saw.
export function honestMark(link, seen, visits) {
  const found = visits.filter(v => seen.includes(v.id) && v.links.includes(link));
  if (found.some(v => v.type === 'solid')) return 'proven';
  return found.length ? 'likely' : 'guess';
}

const WRONG = { guess: -1, likely: -2, proven: -3 };

// picks: [{ id, mark }]. causes: [{ id, link }], where link is 1 to 4, or 0 for a wrong idea.
export function scoreCase(picks, seen, { causes, visits }) {
  if (picks.length > MAX_LINKS || new Set(picks.map(p => p.id)).size !== picks.length) throw new Error('Pick up to four different cards');
  const rows = picks.map(({ id, mark }) => {
    const cause = causes.find(c => c.id === id);
    if (!cause || !MARKS.includes(mark)) throw new Error(`Bad pick ${id} ${mark}`);
    if (!cause.link) return { id, mark, holds: false, honest: null, points: WRONG[mark] };
    const honest = honestMark(cause.link, seen, visits);
    return { id, mark, holds: true, honest, points: mark === honest ? 3 : 2 };
  });
  return { rows, score: Math.max(0, rows.reduce((sum, r) => sum + r.points, 0)) };
}

export const verdict = score => score >= 10 ? 'closed' : score >= 6 ? 'nearly' : 'cold';

export function choose(list, n) {
  if (n === 0) return [[]];
  return list.flatMap((item, i) => choose(list.slice(i + 1), n - 1).map(rest => [item, ...rest]));
}

// Every way to spend the visits: how many touch all four links, and how many give a Solid clue for all four.
export function countPaths(visits) {
  const all = choose(visits, VISITS), links = [1, 2, 3, 4];
  const covers = (path, ok) => links.every(l => path.some(v => v.links.includes(l) && ok(v)));
  return { total: all.length, touch: all.filter(p => covers(p, () => true)).length, solid: all.filter(p => covers(p, v => v.type === 'solid')).length };
}
