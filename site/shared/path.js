import { VISITS, choose, honestMark } from './score.js';
// What the review needs to know. Pure functions, no page.
const LINKS = [1, 2, 3, 4], ORDER = ['guess', 'likely', 'proven'];
const solidFor = (path, link) => path.some(v => v.type === 'solid' && v.links.includes(link));

// Every way to spend the visits that gives a Solid clue for all four links.
export const bestPaths = visits => choose(visits, VISITS).filter(p => LINKS.every(l => solidFor(p, l)));

// The best path nearest to the one the player took, so that only real differences are shown.
export function nearestBest(seen, visits) {
  const same = p => p.filter(v => seen.includes(v.id)).length;
  return bestPaths(visits).reduce((a, b) => same(b) > same(a) ? b : a).map(v => v.id);
}

export function review({ picks, seen, sorts }, { causes, visits }) {
  const pick = id => picks.find(p => p.id === id), byId = id => visits.find(v => v.id === id);
  const chain = causes.filter(c => c.link).sort((a, b) => a.link - b.link).map(c => ({ cause: c, mark: pick(c.id)?.mark ?? null, honest: honestMark(c.link, seen, visits) }));
  const best = nearestBest(seen, visits), both = seen.filter(id => best.includes(id)), only = seen.filter(id => !best.includes(id)), passed = best.filter(id => !seen.includes(id));
  // set each different visit beside the one about the same link, if there is one
  const spare = [...only], partner = id => { const i = spare.findIndex(s => byId(s).links.some(l => byId(id).links.includes(l))); return i < 0 ? null : spare.splice(i, 1)[0]; };
  const pairs = passed.map(id => [partner(id), id]).map(([mine, id]) => [mine ?? spare.shift(), id]);
  const witness = link => visits.find(v => seen.includes(v.id) && v.type === 'shaky' && v.links.includes(link));
  const trust = [
    ...chain.filter(r => r.mark && ORDER.indexOf(r.mark) > ORDER.indexOf(r.honest)).map(r => ({ kind: r.honest === 'likely' ? 'word' : 'blind', cause: r.cause, mark: r.mark, honest: r.honest, visit: witness(r.cause.link) })),
    ...chain.filter(r => r.mark && ORDER.indexOf(r.mark) < ORDER.indexOf(r.honest)).map(r => ({ kind: 'shy', cause: r.cause, mark: r.mark, honest: r.honest })),
    ...seen.map(byId).filter(v => sorts[v.id] && sorts[v.id] !== v.type).map(v => ({ kind: v.type === 'shaky' ? 'memory' : 'thing', visit: v })),
  ];
  return {
    chain, trust, found: chain.filter(r => r.mark).length,
    wrong: picks.map(p => ({ cause: causes.find(c => c.id === p.id), mark: p.mark })).filter(r => !r.cause.link),
    // one row per visit: the same place on both sides, or two different ones
    rows: [...both.map(id => ({ yours: byId(id), best: byId(id) })), ...pairs.map(([mine, id]) => ({ yours: byId(mine) ?? null, best: byId(id) }))],
  };
}
