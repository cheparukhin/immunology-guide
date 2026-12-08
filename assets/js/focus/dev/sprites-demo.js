// Focus sprites dev page (_focus-sprites.html): about 400 lymphocytes drawn on canvas by crowd()
// (sprites.js) from the kit's glyphs, three dendritic cells in the root SVG above them, and labels.
// Nothing moves until the reader acts: a drag pushes cells aside (each springs back to its place) and
// the Subject control cross-fades the value rule. "Measure" runs a scripted drag for 4 s and reports
// frame intervals and per-frame work. window.__sprites = { crowd, measure, audit, result } for tools.
import * as F from '../index.js';
import { crowd as makeCrowd } from '../sprites.js';
import { devContext } from './ctx.js';

const q = new URLSearchParams(location.search);
const N0 = Math.max(10, Math.min(2000, Number(q.get('n')) || 420));
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 560 }, compact: { w: 328, h: 560 } };
const COUNT = { desktop: N0, tablet: Math.round(N0 * 0.6), compact: Math.round(N0 * 0.4) };
const R = 9;                 // every lymphocyte, px at scale 1
const PUSH = 64;             // the drag's reach (px)
const MIX = [['cd8', 0.36], ['cd8a', 0.08], ['cd4', 0.36], ['treg', 0.08], ['b', 0.12]];
const r1 = (v) => Math.round(v * 100) / 100;
const KIND_OF = { cd8: 'killer', cd8a: 'killer', cd4: 'helper', treg: 'treg', b: 'b' };

const KINDS = {
  cd8: { draw: F.killerT, opts: { r: R }, variants: 2, name: 'Killer T cell', gloss: 'Kills infected and cancer cells', fill: F.tone('cd8').text },
  cd8a: { draw: F.tCell, opts: { r: R, kind: 'cd8', state: 'activated' }, dirs: 8, name: 'Activated killer T cell', gloss: ['Has met its target;', 'crawls toward it'], fill: F.tone('cd8').text },
  cd4: { draw: F.helperT, opts: { r: R }, variants: 2, name: 'Helper T cell', gloss: 'Directs other immune cells', fill: F.tone('cd4').text },
  treg: { draw: F.regT, opts: { r: R }, name: 'Regulatory T cell', gloss: 'Holds other T cells back', fill: F.tone('treg').text },
  b: { draw: F.bCell, opts: { r: R }, name: 'B cell', gloss: 'Makes antibodies once activated', fill: F.tone('bCell').text },
};

async function mountCrowd(fig, ctx) {
  const names = F.namer(ctx);
  let subject = 'killer', dragging = false, ptr = null, down = null;
  const fieldOf = (L) => {
    const cx = L.w / 2, cy = L.h / 2 + 12, rx = L.w / 2 - 22, ry = L.h / 2 - 34;
    const ph = 1.3;
    const k = (a) => 1 + 0.05 * Math.sin(3 * a + ph) + 0.03 * Math.sin(5 * a + 2 * ph);
    const rad = (a) => k(a) / Math.hypot(Math.cos(a) / rx, Math.sin(a) / ry);
    return { cx, cy, rx, ry, rad, inside: (x, y, m = 0) => Math.hypot(x - cx, y - cy) <= rad(Math.atan2(y - cy, x - cx)) - m };
  };
  const ground = (p, L) => {
    const f = fieldOf(L), zone = F.ramp('lymph');
    el(p, 'path', { d: F.blobD(f.cx, f.cy, f.rad, { n: 96 }), fill: F.mix(zone.wash, F.INK.plate, 0.35), stroke: F.mix(zone.body, F.INK.plate, 0.55), 'stroke-width': 1.2 });
  };
  const el = (p, tag, a) => F.el(tag, a, p);

  const crowd = makeCrowd(ctx, { kinds: KINDS, names, ground, onFrame: step });
  let agents = [];

  function place(L, labelBox, dcs) {
    const f = fieldOf(L), rnd = F.rng(7 + L.w), want = COUNT[L.name] ?? COUNT.compact;
    const out = [], gap = 2 * R + 4;
    const cell = gap, grid = new Map();
    const key = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    const free = (x, y) => {
      const i0 = Math.floor(x / cell), j0 = Math.floor(y / cell);
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const b of grid.get(`${i},${j}`) || []) if (Math.hypot(b.hx - x, b.hy - y) < gap) return false;
      return true;
    };
    for (let tries = 0; out.length < want && tries < want * 60; tries++) {
      const x = f.cx + (rnd() * 2 - 1) * f.rx, y = f.cy + (rnd() * 2 - 1) * f.ry;
      if (!f.inside(x, y, R + 6)) continue;
      if (x > labelBox.x0 - R && x < labelBox.x1 + R && y > labelBox.y0 - R && y < labelBox.y1 + R) continue;
      if (dcs.some(([dx, dy, dr]) => Math.hypot(x - dx, y - dy) < dr + R + 6)) continue;
      if (!free(x, y)) continue;
      let u = rnd(), kind = MIX[MIX.length - 1][0];
      for (const [k, w] of MIX) { if (u < w) { kind = k; break; } u -= w; }
      const a = { kind, x, y, hx: x, hy: y, vx: 0, vy: 0, v: Math.floor(rnd() * 4), dir: Math.floor(rnd() * 8) * 45, e: 1, et: 1, ev: 0 };
      out.push(a);
      const k = key(x, y);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(a);
    }
    return out;
  }
  const targetE = (a) => (subject === 'none' ? 1 : KIND_OF[a.kind] === subject ? 2 : 1);

  // ---- physics: each cell on a spring to its place; the drag pushes cells out of a disc round the pointer
  const W = 2 * Math.PI * 2.2, Z = 0.78, WE = 2 * Math.PI * 2.6;
  function step(dt) {
    if (dt === null) {
      for (const a of agents) { if (!dragging) { a.x = a.hx; a.y = a.hy; a.vx = a.vy = 0; } a.e = a.et; a.ev = 0; }
      return false;
    }
    const n = 2, h = dt / n;
    let moving = dragging;
    for (let it = 0; it < n; it++) {
      for (const a of agents) {
        let ax = -W * W * (a.x - a.hx) - 2 * Z * W * a.vx, ay = -W * W * (a.y - a.hy) - 2 * Z * W * a.vy;
        if (dragging && ptr) {
          const dx = a.x - ptr[0], dy = a.y - ptr[1], d = Math.hypot(dx, dy) || 1e-3;
          if (d < PUSH) { const k = (PUSH - d) * 1800; ax += (dx / d) * k; ay += (dy / d) * k; }
        }
        a.vx += ax * h; a.vy += ay * h;
        a.x += a.vx * h; a.y += a.vy * h;
      }
    }
    if (dragging || agents.some((a) => a.x !== a.hx || a.y !== a.hy)) separate();
    for (const a of agents) {
      const de = a.et - a.e;
      a.ev += (WE * WE * de - 2 * WE * a.ev) * dt;
      a.e += a.ev * dt;
      if (Math.abs(de) < 0.002 && Math.abs(a.ev) < 0.01) { a.e = a.et; a.ev = 0; } else moving = true;
      const sp = Math.hypot(a.vx, a.vy);
      if (a.kind === 'cd8a' && sp > 25) a.dir = Math.atan2(a.vy, a.vx) * 180 / Math.PI;
      if (sp > 1.5 || Math.abs(a.x - a.hx) > 0.25 || Math.abs(a.y - a.hy) > 0.25) moving = true;
      else if (!dragging) { a.x = a.hx; a.y = a.hy; a.vx = a.vy = 0; }
    }
    return moving;
  }

  let stRef = null;
  // pushed cells don't pile up: overlapping pairs are moved apart, and no cell goes under a dendritic cell
  let obstacles = [];
  const sep = new Map();
  function separate() {
    const c = 2 * R + 2, min = 2 * R + 1;
    sep.clear();
    for (const a of agents) { const k = `${Math.floor(a.x / c)},${Math.floor(a.y / c)}`; let b = sep.get(k); if (!b) sep.set(k, (b = [])); b.push(a); }
    for (const a of agents) {
      const i0 = Math.floor(a.x / c), j0 = Math.floor(a.y / c);
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const b of sep.get(`${i},${j}`) || []) {
        if (b === a) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3;
        if (d >= min) continue;
        const k = (min - d) * 0.25;
        a.x -= (dx / d) * k; a.y -= (dy / d) * k; b.x += (dx / d) * k; b.y += (dy / d) * k;
      }
      for (const [ox, oy, or] of obstacles) {
        const dx = a.x - ox, dy = a.y - oy, d = Math.hypot(dx, dy) || 1e-3;
        if (d < or + R) { a.x = ox + (dx / d) * (or + R); a.y = oy + (dy / d) * (or + R); }
      }
    }
  }

  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { label: 'A crowd of lymphocytes in a lymph node' },
    draw(root, L) {
      const top = F.caps(root, 24, 34, 'T-cell zone of a lymph node');
      const sub = F.note(root, 24, 52, L.name === 'compact' ? 'Drag through the crowd' : 'Drag through the crowd; hover or tap a cell to name it');
      const b1 = top.getBBox(), b2 = sub.getBBox();
      const labelBox = { x0: Math.min(b1.x, b2.x) - 8, y0: b1.y - 8, x1: Math.max(b1.x + b1.width, b2.x + b2.width) + 8, y1: b2.y + b2.height + 8 };
      const DCP = { desktop: [[318, 360], [636, 214], [902, 452]], tablet: [[170, 330], [420, 220], [400, 450]], compact: [[110, 250], [220, 420]] }[L.name];
      const dcs = DCP.map(([x, y], i) => {
        const dc = F.dendritic(root, { x, y, r: 21, arms: 5, seed: 3 + i, pins: true, emph: 'context' });
        names.add(dc.grp, { kind: 'dc', name: 'Dendritic cell', gloss: ['Shows T cells what', 'it has collected'], fill: F.tone('dc').text });
        return [x, y, 21 * 2];
      });
      obstacles = dcs.map(([x, y]) => [x, y, 21 * 1.25]);
      agents = place(L, labelBox, dcs);
      for (const a of agents) a.e = a.et = targetE(a);
      crowd.layout(root, L, agents);
      if (stRef) report();
    },
  });

  stRef = st;
  // ---- reader input: drag pushes; a tap (no drag) names (handled by the crowd)
  const root = st.root;
  root.style.touchAction = 'none';
  ctx.on(root, 'pointerdown', (e) => {
    if (e.button !== 0) return;
    down = [e.clientX, e.clientY];
    try { root.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });
  ctx.on(root, 'pointermove', (e) => {
    if (!down) return;
    if (!dragging && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) return;
    if (!dragging) { dragging = true; names.hide(); }
    ptr = crowd.at(e);
    crowd.wake();
  });
  const end = () => { down = null; if (dragging) { dragging = false; ptr = null; crowd.wake(); } };
  ctx.on(root, 'pointerup', end);
  ctx.on(root, 'pointercancel', end);

  ctx.ui.segmented({
    label: 'Subject',
    value: subject,
    options: [{ value: 'killer', label: 'Killer T' }, { value: 'helper', label: 'Helper T' }, { value: 'treg', label: 'Regulatory T' }, { value: 'b', label: 'B cells' }, { value: 'none', label: 'None' }],
    onChange: (v) => { subject = v; for (const a of agents) a.et = targetE(a); crowd.wake(); },
  });

  // ---- measurement: a scripted drag on a Lissajous path for `sec` seconds
  let result = null;
  async function measure(sec = 4) {
    const L = st.layout, t0 = performance.now(), times = [];
    const s0 = { frames: crowd.stats.frames, drawMs: crowd.stats.drawMs, stepMs: crowd.stats.stepMs };
    dragging = true;
    await new Promise((done) => {
      const tick = (now) => {
        const t = (now - t0) / 1000;
        times.push(now);
        ptr = [L.w / 2 + Math.sin(t * 1.9) * L.w * 0.36, L.h / 2 + 12 + Math.sin(t * 2.7 + 0.6) * L.h * 0.32];
        crowd.wake();
        if (t < sec) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
    dragging = false; ptr = null; crowd.wake();
    const iv = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
    const frames = crowd.stats.frames - s0.frames;
    const work = (crowd.stats.drawMs - s0.drawMs + crowd.stats.stepMs - s0.stepMs) / Math.max(1, frames);
    result = {
      cells: agents.length, layout: L.name, dpr: Math.min(2, devicePixelRatio || 1), seconds: sec, frames,
      fps: Math.round((1000 * (iv.length)) / (times[times.length - 1] - times[0]) * 10) / 10,
      intervalMs: { median: r1(iv[iv.length >> 1]), p95: r1(iv[Math.floor(iv.length * 0.95)]), max: r1(iv[iv.length - 1]) },
      workMs: { perFrame: r1(work), draw: r1((crowd.stats.drawMs - s0.drawMs) / Math.max(1, frames)), step: r1((crowd.stats.stepMs - s0.stepMs) / Math.max(1, frames)) },
      over20ms: iv.filter((v) => v > 20).length,
    };
    report();
    return result;
  }
  ctx.ui.button({ label: 'Measure', onClick: () => measure(4) });

  function report() {
    const s = crowd.stats;
    document.getElementById('perf').textContent = JSON.stringify({ cells: agents.length, layout: stRef?.layout?.name, awake: crowd.awake, frames: s.frames, skipped: s.skipped, lastDrawMs: r1(s.lastDraw), last: result }, null, 1);
  }
  setInterval(() => { if (crowd.awake) report(); }, 250);
  const audit = () => { const r = F.audit(st.root); document.getElementById('audit').textContent = JSON.stringify(r, null, 1); return r; };
  window.__sprites = { crowd, measure, audit, get result() { return result; }, get agents() { return agents; }, names };
  return { crowd, audit };
}

async function boot() {
  const fig = document.getElementById('d-crowd');
  const ctx = await devContext(fig);
  try { await mountCrowd(fig, ctx); } catch (e) { console.error('[sprites dev] failed', e); }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.__sprites?.audit();
  document.documentElement.dataset.ready = '1';
}
boot();
