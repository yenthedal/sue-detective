// Best team first. Teams with the same points share a place. Teams without points are left out.
export function ranking(teams) { const list = teams.filter(t => t.points !== '').map(t => ({ name: t.name.trim(), points: +t.points })).sort((a, b) => b.points - a.points); return list.map(t => ({ ...t, place: 1 + list.filter(o => o.points > t.points).length })); }
