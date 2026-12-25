// The hearing table, as pure functions. Positions are parts (0 to 1) of the way across the table.
export const SEATS = ['water', 'gas', 'city', 'contractor'];
// Who answers for a seat. With five players the fifth one is in the chair and only asks.
export const holder = (players, seat) => SEATS.indexOf(seat) % Math.min(players, 4) + 1;
export const START = 0.2, MAT = 0.6, RAIL = 0.72;
// A pushed file slides, slows down and stops, at the latest at the wooden rail. v is parts per second.
export function glide({ y, v }, dt) { const drag = 2.6, y1 = y + v * dt, v1 = v * Math.exp(-drag * dt); if (y1 >= RAIL) return { y: RAIL, v: 0 }; if (y1 <= START - 0.06) return { y: START - 0.06, v: 0 }; return { y: y1, v: Math.abs(v1) < 0.02 ? 0 : v1 }; }
export const arrived = y => y >= MAT;
// What waiting costs: everybody on the stopped site drinks tea.
export const teas = seconds => 12 + Math.floor(seconds / 9);
// Three stamps. Only one of them closes the case.
export const closes = choice => choice === 'live';
