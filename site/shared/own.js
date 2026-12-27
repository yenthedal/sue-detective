import { el } from './text.js';
import { VISITS } from './score.js';
// A team where every player has their own phone. The phones never talk to each other: a short code carries what a player has seen.
const SIGNS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ROOM = 2 ** 20, MIX = 387421, check = n => (n * 37 + 11) % 61;
let BACK = 1n; for (let i = 0; i < 20; i++) BACK = BACK * (2n - BigInt(MIX) * BACK) % BigInt(ROOM); BACK = Number((BACK + BigInt(ROOM)) % BigInt(ROOM)); // turns MIX round again
// Five visits for the whole team: 3 and 2, or 2, 2 and 1, and so on.
export const portion = (size, me) => Math.floor(VISITS / size) + (me <= VISITS % size ? 1 : 0);
export function makeCode(number, me, seen, visits) {
  const mask = visits.reduce((m, v, i) => m + (seen.includes(v.id) ? 2 ** i : 0), 0), plain = mask + (me - 1) * 256 + (number - 1) * 2048;
  let n = (plain * 64 + check(plain)) * MIX % ROOM, code = ''; for (let i = 0; i < 4; i++) { code = SIGNS[n % 32] + code; n = Math.floor(n / 32); } return code;
}
// Gives { number, me, seen } or null when it is not one of our codes.
export function readCode(text, visits) {
  const code = String(text).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 4 || [...code].some(s => !SIGNS.includes(s))) return null;
  const n = Number(BigInt([...code].reduce((a, s) => a * 32 + SIGNS.indexOf(s), 0)) * BigInt(BACK) % BigInt(ROOM)), plain = Math.floor(n / 64), me = Math.floor(plain / 256) % 8 + 1;
  if (n % 64 !== check(plain) || me > 5) return null; return { number: Math.floor(plain / 2048) + 1, me, seen: visits.filter((v, i) => plain >> i & 1).map(v => v.id) };
}
// Puts the codes of the others beside what this phone has seen. codes: { 2: 'K7QM', ... }. Gives { seen, who } or { wrong }.
export function join({ number, visits }, { me, size }, seen, codes) {
  const parts = [{ me, seen }];
  for (const [player, text] of Object.entries(codes)) {
    if (!text.trim()) continue; const r = readCode(text, visits);
    if (!r) return { wrong: `Player ${player}: this code is not right. Read it out once more.` };
    if (r.number !== number) return { wrong: `Player ${player}: this code is from another case.` };
    if (r.me !== +player) return { wrong: `This is the code of player ${r.me}, not of player ${player}.` };
    if (r.seen.length > portion(size, r.me)) return { wrong: `Player ${player} has made too many visits. Did everybody choose the same team size?` };
    parts.push(r);
  }
  const who = {}; for (const p of parts.sort((a, b) => a.me - b.me)) for (const id of p.seen) who[id] ??= p.me; return { seen: Object.keys(who), who };
}

// The pages. ui: { data, show, sheet, btn, state(), board(), again() }
export function ownPhones(ui) {
  const { data, btn } = ui, row = (...b) => el('div', { class: 'row' }, b), page = (title, ...parts) => ui.show('ask', ui.sheet(title, parts)), office = () => el('a', { class: 'btn', href: '../../index.html' }, 'Back to the office'), big = 'font-size:clamp(46px,14vw,76px);letter-spacing:.14em;line-height:1.1;margin:8px 0 16px;font-weight:700;font-variant-numeric:lining-nums';
  const pick = begin => page('Everybody has a phone', el('p', {}, 'Sit together. Everybody opens this case. How many are in your team?'), row([2, 3, 4, 5].map(n => btn(`${n} in the team`, () => page('Which player are you?', el('p', {}, 'Every player takes a different number.'), row(Array.from({ length: n }, (_, i) => btn(`I am player ${i + 1}`, () => begin({ me: i + 1, size: n })))))))));
  function share() {
    const s = ui.state(); page('Your code', el('p', { class: 'owncode', style: big }, makeCode(data.number, s.own.me, s.seen, data.visits)), el('p', {}, `You are player ${s.own.me}. Tell your team what you found. Then choose one phone for the evidence board, and read this code out to it.`), row(btn('The board is on my phone', enter, true), btn('It is on another phone', wait)));
  }
  const wait = () => page('Look at the other phone', el('p', {}, 'Sit around the phone with the board and choose the causes together. Your visits are done.'), row(btn('Show my code again', share, true), btn('Play once more', ui.again), office()));
  function enter() {
    const s = ui.state(), others = Array.from({ length: s.own.size }, (_, i) => i + 1).filter(n => n !== s.own.me), wrong = el('p', { role: 'alert', style: 'font-weight:700;min-height:1.4em' });
    const fields = others.map(n => el('input', { id: `code${n}`, maxlength: 6, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', style: 'font:inherit;font-size:26px;letter-spacing:.12em;text-transform:uppercase;width:6.2em;max-width:100%;min-height:50px;padding:4px 10px;border:2px solid currentColor;background:#fffdf4;color:#1d1a16' }));
    const go = () => { const r = join(data, s.own, s.seen, Object.fromEntries(others.map((n, i) => [n, fields[i].value]))); if (r.wrong) { wrong.textContent = r.wrong; return; } Object.assign(s, r, { players: s.own.size, joined: true }); ui.board(); };
    fields.forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    page('Join the clues', el('p', {}, 'Type in the code of every other player. If somebody could not play, leave it empty.'), others.map((n, i) => el('p', { style: 'display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center' }, el('label', { for: `code${n}` }, `Player ${n}`), fields[i])), wrong, row(btn('Open the evidence board', go, true), btn('Show my code', share)));
  }
  return { pick, share };
}
