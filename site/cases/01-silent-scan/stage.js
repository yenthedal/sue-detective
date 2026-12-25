import { settings, onSettings } from '../../shared/settings.js';
import { el } from '../../shared/text.js';
import { helpOpen } from '../../shared/help.js';
import { paintStreet } from './art.js';

// The painted street behind every screen, with moving rain, water and light on top.
export function makeStage(onPaint) {
  const air = el('canvas', { class: 'air' }), torch = el('div', { class: 'torch' }), lamps = el('div', { class: 'lamps' }), box = el('div', { id: 'stage', 'aria-hidden': 'true' }, air, lamps, torch);
  document.body.prepend(box);
  let scene, size = '', w = 0, h = 0, wet = 1, aim = 1, dry = false, flow = 1, drops = [], jets = [], rings = [], last = 0;
  const g = air.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
  function paint() {
    w = box.clientWidth; h = box.clientHeight; const now = `${w}x${h}${dry}`; if (now === size || !w) return; size = now;
    const old = scene?.canvas; setTimeout(() => old?.remove(), 900); scene = paintStreet(w, h, Math.min(2, devicePixelRatio || 1), dry); scene.canvas.className = 'paint'; old ? old.after(scene.canvas) : box.prepend(scene.canvas);
    air.width = w; air.height = h; drops = Array.from({ length: Math.min(260, w * h / 3600) }, () => drop(rnd(-0.2, 1))); jets = []; rings = [];
    lamps.replaceChildren(...scene.lamps.map(([x, y, r]) => { const k = w / scene.W; return el('i', { style: `left:${x * k}px;top:${y * k}px;width:${2 * r * k}px;height:${2 * r * k}px` }); }));
    if (settings.calm) still(); onPaint(scene);
  }
  const drop = y => ({ x: rnd(0, 1.08), y, l: rnd(10, 26), v: rnd(0.75, 1.25), a: rnd(0.16, 0.42) });
  const floor = () => scene.ey * w / scene.W;
  function draw(dt) {
    const k = w / scene.W, end = floor(); g.clearRect(0, 0, w, h); wet += (aim - wet) * Math.min(1, dt * 1.6);
    for (const d of drops.slice(0, Math.round(drops.length * wet))) {
      d.y += d.v * dt * 1.35 * flow; if (d.y < -0.2) d.y = 1; const x = (d.x - d.y * 0.09) * w, y = d.y * end; if (y > end) { Object.assign(d, drop(rnd(-0.15, 0))); }
      let near = 0; for (const [lx, ly, r] of scene.lit) near = Math.max(near, 1 - Math.hypot(x / k - lx, y / k - ly) / r);
      g.strokeStyle = near > 0.1 ? `rgba(255,233,180,${d.a + near * 0.4})` : `rgba(211,223,207,${d.a})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - d.l * 0.13, Math.min(end, y + d.l)); g.stroke();
    }
    if (Math.random() < 0.75 * wet) rings.push({ x: rnd(0, w), y: rnd(scene.hy * k + 14, end - 4), t: 0 });
    rings = rings.filter(r => (r.t += dt * 2.4) < 1); for (const r of rings) { g.strokeStyle = `rgba(238,240,212,${0.55 * (1 - r.t)})`; g.beginPath(); g.ellipse(r.x, r.y, 2 + r.t * 9, 1 + r.t * 3, 0, 0, 7); g.stroke(); }
    const [jx, jy, jd] = scene.gush, u = jd * k; if (wet > 0.05 && flow > 0 && !dry) for (let i = 0; i < 7; i++) jets.push({ x: jx * k, y: jy * k, vx: rnd(0.1, 0.85) * u, vy: -rnd(1.7, 3) * u, t: 0, r: rnd(0.8, 2.6) });
    jets = jets.filter(j => (j.t += dt) < 1.6 && j.y < jy * k + u * 0.3); for (const j of jets) { j.vy += 3.9 * u * dt; j.x += j.vx * dt; j.y += j.vy * dt; g.strokeStyle = j.r > 2 ? 'rgba(160,192,180,.55)' : 'rgba(243,239,210,.62)'; g.lineWidth = j.r; g.lineCap = 'round'; g.beginPath(); g.moveTo(j.x, j.y); g.lineTo(j.x - j.vx * 0.045, j.y - j.vy * 0.045); g.stroke(); }
  }
  const still = () => { if (scene) { wet = aim; jets = []; for (let i = 0; i < 45; i++) draw(0.03); } };
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000); if (dt < 0.024) return; last = t; if (scene && !settings.calm && !document.hidden && !helpOpen()) draw(dt); }
  requestAnimationFrame(loop); onSettings(() => still());
  addEventListener('pointermove', e => { torch.style.setProperty('--x', `${e.clientX}px`); torch.style.setProperty('--y', `${e.clientY + (document.body.classList.contains('out') ? scrollY : 0)}px`); });
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(paint, scene ? 250 : 0); }).observe(box);
  return { get scene() { return scene; }, unit: () => w / scene.W, height: () => h, dry(v) { dry = v; paint(); }, back(on) { flow = on ? -2.4 : 1; }, rain(v) { aim = v; if (settings.calm) still(); }, light(n) { [...lamps.children].forEach((l, i) => l.classList.toggle('on', i < n)); }, lampCount: () => lamps.children.length };
}
