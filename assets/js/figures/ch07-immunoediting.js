// ch07-immunoediting · Figure 7.2 "Selection under immune pressure", on the Focus kit (assets/js/focus/).
//
// A seeded agent simulation of a varied tumour under killer T-cell pressure, drawn as a crowd on a
// patch of tissue (the kit's canvas crowd()), with a column that counts the outcome: the tumour's
// size over time (shared/chart.js, on the plate), "Who is left?" meters, the kills against the new
// cells, and a loupe on the mechanism of the moment. Each tumour cell shows its visibility as 0–4 MHC
// class I pins carrying a neoantigen (the kit's hot mhcPin); a hidden cell shows none (no MHC at all,
// FIGURE-AUDIT §4 rule 3) and carries a hatch (rule 15). Killer T cells leave a venule along the
// left edge, touch cells and trigger with a chance that rises with the pins; a triggered T cell kills
// (the cell shrinks and fades, rule 6, crowd scale) and holds back division near it for a while
// (IFN-γ-like cytostasis); a miss is a contact that fails to trigger, so it does neither. Each contact
// shows the recognition ring (rule 5). Cells never change their own pins: daughters inherit them with
// small drift and a rare large loss, 0 pins is absorbing (lost MHC or neoantigens do not come back),
// and selection does the rest. Elimination, equilibrium and escape emerge from that; nothing is
// scripted. The transplant test moves 40 living cells into a fresh host.
//
// Controls (the live figure's, all kept): Play guided run / Pause / Resume, Speed 1× 2× 4×, phase
// chips (they follow the run, and show none while no phase is detected: a transplant, a run without
// T cells; a click jumps a fresh guided run there; reduced motion: stills), Immune pressure Off | On
// (mid-run Off removes the T cells; none chosen during a transplant, whose host has its own T cells;
// a click grows a fresh tumour), Transplant test (from escape or N > 100; "Try again" in the caption
// resamples), and More: New random tumor, Replay, Strong immune pressure. Hover, tap or keyboard names
// any cell (local naming over the crowd; see kit requests). Captions are the draft's steps
// (content/drafts/07-escape.md), shown as the run reaches them.
//
// Accuracy (CONTENT.md doubts, ACCURACY.md): equilibrium is held by killing (kills ≈ new cells) and its
// cells are mostly still visible (faint); hidden cells dominate only at escape. A rare founder (about 1
// in 140) is hidden already. The recipient host has the T-cell count of the "Strong" setting and is
// called a fresh host, not a strong one. A transplant is a contest: kills of the many easy-to-spot cells
// of an unedited tumour draw in more T cells, which then clear the faint ones in about half the samples
// without a hidden cell; a hidden cell is never killed, so a sample holding one always grows. Over many
// unedited tumours about 40% of transplants are rejected, as in 2001.
//
// The model (createSim, phaseDetector) is DOM-free and exported so it can be tuned headlessly
// (tools/out/batch3/ch07-immunoediting/). Parts the kit lacks are drawn below in its grammar:
// edCell (a tumour cell with 0–4 neoantigen pins, hatched when hidden), edDividing, hatchDisc, and
// the meters and tally rows.
import * as F from '../focus/index.js';
import { rng, fixedStep, rateToP, spatialHash, walk, relax } from './shared/agents.js';
import { scale as ckScale, chartRoot, axis as ckAxis, axisBreak, line as ckLine } from './shared/chart.js';

const ID = 'ch07-immunoediting';
const { INK, g, el } = F;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth01 = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

// ====================================================================== model
export const PARAMS = {
  world: 400, rC: 6, rT: 4, N0: 40, K: 600,
  b: 0.25,                                      // division rate per s (logistic: × (1 − N/K))
  sd: 0.035, bigLoss: 0.002, lossFactor: 0.1,   // inheritance of v at division (drift, rare large loss)
  vHi: [0.4, 1], vLo: [0.25, 0.45], loFrac: 0.3, // founders: varied from the start
  hidFrac: 0.007, vHid: [0, 0.06],              // a rare founder is hidden already (a pre-existing clone)
  pack: 1.3,
  T: { off: 0, on: 11, strong: 17 },
  tSpeed: 40, seekR: 80, turn: 1.4, startR: [45, 120],
  qMax: 0.9, qExp: 2.2,                         // kill chance per contact q = 0.9 v^2.2 (0 for a 0-pin cell)
  killPause: 0.8, memory: 2.5,                  // after a kill the T cell pauses; it re-tests a cell after `memory` s
  supR: 25, supMult: 0.1, actTau: 6,            // cytostasis (IFN-γ) near T cells that recently triggered
  recruit: 0.8, recruitCap: 2.5, recruitDecay: 0.12,   // each kill draws in more T cells
  spawnGap: 0.15,
};
export const dotsOf = (v) => Math.round(v * 4);
const tierOf = (dots) => (dots >= 3 ? 0 : dots >= 1 ? 1 : 2);   // easy | faint | hidden

export function createSim({ seed = 1, pressure = 'on', K, world, seedCells, params = {} } = {}) {
  const p = { ...PARAMS, ...params };
  if (K) p.K = K;
  if (world) p.world = world;
  const R = rng(seed);
  const W = p.world, cx = W / 2, cy = W / 2;
  const tumorR = W * 0.46;
  const vesselX = p.rT + 8;
  let nextId = 1;
  const cells = [], tcells = [], events = [];
  const hash = spatialHash(16);
  const near = [];
  const sim = { p, cells, tcells, events, t: 0, kills: 0, births: 0, pressure, extra: 0, cx, cy, mx: cx, my: cy, seed, lastSpawn: -1, vesselX, tumorR, lin: [] };
  const addCell = (x, y, v, lin) => {
    const id = nextId++;
    const c = { id, x, y, r: p.rC, v, dots: dotsOf(v), sup: 0, born: sim.t, lin, variant: id % 3 };
    cells.push(c);
    sim.lin[lin] = (sim.lin[lin] || 0) + 1;
    return c;
  };
  const vs = seedCells || Array.from({ length: p.N0 }, () => (R() < p.hidFrac ? R.range(p.vHid[0], p.vHid[1]) : R() < p.loFrac ? R.range(p.vLo[0], p.vLo[1]) : R.range(p.vHi[0], p.vHi[1])));
  sim.founders = vs.slice();
  vs.forEach((v, i) => {
    const a = i * 2.39996 + R.range(-0.2, 0.2);
    const d = p.rC * p.pack * Math.sqrt(i + 0.5);
    addCell(cx + Math.cos(a) * d, cy + Math.sin(a) * d, v, i).born = -10;
  });
  const target = () => p.T[sim.pressure] || 0;
  const addT = (x, y, enter) => {
    const id = nextId++;
    const a = { id, x, y, r: p.rT, heading: R.range(0, TAU), rng: rng(R.int(1, 1e9)), pause: 0, mem: new Map(), act: 0, alpha: enter ? 0 : 1, leaving: false, variant: id % 3 };
    if (enter) a.heading = R.range(-0.6, 0.6);
    tcells.push(a);
    return a;
  };
  // patrolling killer T cells, already in the tissue around the young tumour
  for (let i = 0; i < target(); i++) {
    const a = R.range(0, TAU), d = R.range(p.startR[0], p.startR[1]);
    addT(clamp(cx + Math.cos(a) * d, vesselX + 6, W - 6), clamp(cy + Math.sin(a) * d, 6, W - 6), false);
  }
  const bounds = { x0: 0, y0: 0, x1: W, y1: W };
  const qOf = (c) => (c.dots === 0 ? 0 : p.qMax * Math.pow(c.v, p.qExp));
  sim.setPressure = (pr) => { sim.pressure = pr; if (pr === 'off') sim.extra = 0; };
  sim.step = (dt) => {
    sim.t += dt;
    const t = sim.t;
    hash.build(cells);
    if (cells.length) {
      let sx = 0, sy = 0;
      for (const c of cells) { sx += c.x; sy += c.y; }
      sim.mx = sx / cells.length; sim.my = sy / cells.length;
    }
    // T-cell numbers: base + recruited extra (more kills → more T cells arrive)
    const base = target();
    sim.extra *= Math.exp(-p.recruitDecay * dt);
    const want = base === 0 ? 0 : Math.round(base + sim.extra);
    let present = 0;
    for (const a of tcells) if (!a.leaving) present++;
    if (present < want && t - sim.lastSpawn >= p.spawnGap) { addT(vesselX, R.range(20, W - 20), true); sim.lastSpawn = t; }
    else if (present > want) {
      let pick = null;
      for (const a of tcells) if (!a.leaving && (!pick || a.act < pick.act)) pick = a;
      if (pick) pick.leaving = true;
    }
    // T cells: patrol, touch, sometimes kill
    for (let i = tcells.length - 1; i >= 0; i--) {
      const a = tcells[i];
      if (a.leaving) { a.alpha -= dt / 0.8; if (a.alpha <= 0) { tcells.splice(i, 1); continue; } }
      else if (a.alpha < 1) a.alpha = Math.min(1, a.alpha + dt / 0.6);
      a.act *= Math.exp(-dt / p.actTau);
      for (const [id, exp] of a.mem) if (exp < t) a.mem.delete(id);
      if (a.pause > 0) { a.pause -= dt; continue; }
      if (a.leaving) { walk(a, dt, { speed: p.tSpeed * 0.5, turn: p.turn, bounds }); continue; }
      let best = null, bd = Infinity;
      hash.each(a.x, a.y, p.seekR, (c) => {
        if (a.mem.has(c.id)) return;
        const d = (c.x - a.x) ** 2 + (c.y - a.y) ** 2;
        if (d < bd) { bd = d; best = c; }
      });
      const bias = best ? Math.atan2(best.y - a.y, best.x - a.x) : (cells.length ? Math.atan2(sim.my - a.y, sim.mx - a.x) : null);
      walk(a, dt, { speed: p.tSpeed, turn: p.turn, bias: () => bias, bounds });
      hash.near(a.x, a.y, p.rT + p.rC + 1, near);
      for (const c of near) {
        if (c.dead || a.mem.has(c.id)) continue;
        a.mem.set(c.id, t + p.memory);
        if (c.dots === 0) break;                 // nothing on display: nothing to recognise
        // a contact triggers the T cell with chance q; a miss is a contact that fails to trigger, so it
        // neither kills nor releases IFN-γ (killing needs less antigen than cytokine release)
        if (R() < qOf(c)) {
          a.act = 1;
          c.dead = true;
          sim.kills++;
          a.pause = p.killPause;
          sim.extra = Math.min(base * (p.recruitCap - 1), sim.extra + p.recruit);
          events.push({ type: 'kill', cell: c, tcell: a, t });
        } else events.push({ type: 'miss', cell: c, tcell: a, t });
        break;
      }
    }
    for (let i = cells.length - 1; i >= 0; i--) if (cells[i].dead) { sim.lin[cells[i].lin]--; cells.splice(i, 1); }
    // cytostasis: engaged T cells hold back division nearby
    for (const c of cells) c.sup = 0;
    for (const a of tcells) {
      if (a.leaving || a.act <= 0.01) continue;
      const s = a.act;
      hash.each(a.x, a.y, p.supR + p.rC, (c) => { if (s > c.sup) c.sup = s; });
    }
    // division with inheritance (+ a rare large loss: lost MHC, or a lost dominant neoantigen)
    const crowd = Math.max(0, 1 - cells.length / p.K);
    const n0 = cells.length;
    for (let i = 0; i < n0; i++) {
      const c = cells[i];
      const rate = p.b * crowd * (1 - (1 - p.supMult) * c.sup);
      if (R() >= rateToP(rate, dt)) continue;
      let v = c.v + R.gauss() * p.sd;
      if (R() < p.bigLoss) v = c.v * p.lossFactor;
      v = clamp(c.dots === 0 ? Math.min(c.v, v) : v, 0, 1);   // 0 pins is absorbing: lost MHC or neoantigens do not come back
      const off = Math.hypot(c.x - sim.mx, c.y - sim.my) > 2;
      const ang = off ? Math.atan2(c.y - sim.my, c.x - sim.mx) + R.gauss() * 1.1 : R.range(0, TAU);
      const nc = addCell(c.x + Math.cos(ang) * p.rC * 0.9, c.y + Math.sin(ang) * p.rC * 0.9, v, c.lin);
      sim.births++;
      events.push({ type: 'birth', cell: nc, parent: c, t });
    }
    // mechanics
    hash.build(cells);
    relax(cells, { hash, iterations: 1, strength: 0.45 });
    for (const c of cells) {
      const dx = c.x - cx, dy = c.y - cy, d = Math.hypot(dx, dy);
      if (d > tumorR) { c.x = cx + dx / d * tumorR; c.y = cy + dy / d * tumorR; }
    }
  };
  sim.stats = () => {
    const n = [0, 0, 0];
    let sv = 0;
    for (const c of cells) { n[tierOf(c.dots)]++; sv += c.v; }
    const k = cells.length || 1;
    return { N: cells.length, n, easy: n[0] / k, faint: n[1] / k, hidden: n[2] / k, meanV: cells.length ? sv / k : 0 };
  };
  return sim;
}

/** Phase detection on N sampled at 4 Hz (smoothed over 2 s). */
export function phaseDetector({ N0 = 40 } = {}) {
  const S = [];
  const det = { phase: 'elimination', bands: [{ phase: 'elimination', t0: 0, t1: null }], done: null, quietSince: null, riseSince: null, lastQuiet: null, fell: false, smooth: N0, slope: 0, frozen: false };
  det.push = (t, N) => {
    S.push({ t, N, s: 0 });
    const k = S.length;
    let sum = 0, n = 0;
    for (let i = Math.max(0, k - 8); i < k; i++) { sum += S[i].N; n++; }
    const s = sum / n;
    S[k - 1].s = s;
    const back = S[Math.max(0, k - 13)];
    const slope = k > 12 ? (s - back.s) / (t - back.t) : 0;
    det.slope = slope; det.smooth = s;
    if (det.done || det.frozen) return;
    if (N === 0) { det.done = 'eliminated'; det.bands[det.bands.length - 1].t1 = t; return; }
    if (s < 0.9 * N0 || t >= 8) det.fell = true;
    const quiet = det.fell && k > 12 && Math.abs(slope) < Math.max(1, 0.05 * s) && s > 5 && s < 150;
    if (quiet) { if (det.quietSince == null) det.quietSince = t; det.lastQuiet = t; } else det.quietSince = null;
    if (det.phase === 'elimination' && det.quietSince != null && t - det.quietSince > 4) {
      det.phase = 'equilibrium';
      det.bands[0].t1 = det.quietSince;
      det.bands.push({ phase: 'equilibrium', t0: det.quietSince, t1: null });
    }
    if (s > 200 && slope > 0) { if (det.riseSince == null) det.riseSince = t; } else det.riseSince = null;
    if (det.phase !== 'escape' && det.riseSince != null && t - det.riseSince >= 3) {
      det.phase = 'escape';
      const last = det.bands[det.bands.length - 1];
      let t0 = det.lastQuiet;
      if (t0 == null || t0 < last.t0) {
        t0 = last.t0;
        for (let i = S.length - 1; i > 0; i--) if (S[i].s <= Math.max(N0, 30)) { t0 = S[i].t; break; }
      }
      last.t1 = Math.max(last.t0, t0);
      det.bands.push({ phase: 'escape', t0: last.t1, t1: null });
    }
  };
  /** Stop detecting (pressure removed, free play): close the open band at t. */
  det.freeze = (t) => { if (det.frozen || det.done) return; det.frozen = true; const last = det.bands[det.bands.length - 1]; if (last.t1 == null) last.t1 = t; };
  return det;
}

// ====================================================================== in-stage text (captions are the draft's)
const TXT = {
  hud: { ready: 'Ready', elimination: 'Elimination', equilibrium: 'Equilibrium', escape: 'Escape', eliminated: 'Eliminated', off: 'No immune pressure', removed: 'T cells removed', on: 'Immune pressure on', tx: 'Transplant test', txRej: 'Transplant · rejected', txGrew: 'Transplant · grew' },
  count: (n) => (n === 0 ? 'no tumor cells' : n === 1 ? '1 tumor cell' : `${n} tumor cells`),
  bannerElim: 'Eliminated — no tumor ever becomes visible',
  bannerRej: 'Rejected by the new host',
  host: 'Moved into a fresh host with a working immune system.',
  hostShort: ['Moved into a fresh host with a', 'working immune system.'],
  legend: ['Red pins: neoantigens shown on MHC class I.', 'More pins, easier for T cells to spot.'],
  foot: '“Hidden” stands for several real changes: fewer neoantigens, or loss of MHC class I. NK cells, which can kill cells that lose MHC class I, are not shown.',
  chart: 'Tumor cells over time', chartTx: 'Tumor cells in the new host', xTitle: 'time → (in people, often years)',
  bands: { elimination: 'Elimination', equilibrium: 'Equilibrium', escape: 'Escape', noT: 'No T cells' },
  who: 'Who is left?', whoGloss: 'share of living tumor cells',
  tiers: [['Easy to spot', '3–4 pins'], ['Faint', '1–2 pins'], ['Hidden', 'no pins']],
  tally: { start: 'Since the start', plateau: 'Since the plateau began', removed: 'Since the T cells were removed', host: 'In the new host', off: 'Since the start' },
  killed: 'Killed', newCells: 'New cells',
  verdict: { equal: 'about equal: the tumor holds its size', grow: 'more new cells than killed: it grows', shrink: 'more killed than new cells: it shrinks', none: 'no T cells: nothing is killed' },
  grid: 'The 40 cells moved in', gridGloss: 'none of its descendants left',
  hints: {
    ready: 'Press “Play guided run” to grow a small, varied tumor while killer T cells patrol it.',
    start: 'Killer T cells are patrolling the young tumor…',
    off: 'Immune pressure is off: no T cells patrol this patch.',
    offGrown: 'Immune pressure is off: this tumor grew without being edited. Try the transplant test.',
    tx: 'Transplant test running…',
    rej: 'Rejected by the new host.', grew: 'It grew in the new host.',
  },
};

// names on hover, tap or keyboard: [name, gloss]
const NAME = {
  easy: (n) => ['Tumor cell, easy to spot', `It shows ${n} neoantigens on MHC class I, so killer T cells recognize it and often kill it.`],
  faint: (n) => ['Faint tumor cell', `It shows ${n === 1 ? 'one neoantigen' : 'two neoantigens'} on MHC class I: T cells often miss it.`],
  hidden: ['Hidden tumor cell', 'No neoantigen on MHC class I: killer T cells have nothing to recognize.'],
  dividing: (n) => ['Dividing tumor cell', `Its daughters inherit about the same pins (${n === 0 ? 'none' : n}).`],
  dying: ['Killed tumor cell', 'It dies by apoptosis: it shrinks and breaks up.'],
  t: ['Killer T cell', 'Activated. It kills tumor cells whose neoantigens it recognizes, and holds back division near it.'],
  tLeaving: ['Killer T cell, leaving', 'Removed with the others: nothing holds the tumor back now.'],
  tissue: ['Healthy tissue cell', 'Shows only self peptides, so T cells leave it alone.'],
  vessel: ['Venule', 'A small blood vessel; killer T cells leave the blood here.'],
  loupeT: ['Killer T cell', 'Its receptor reads the peptides held by MHC class I.'],
};

// ====================================================================== layouts and geometry (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 872 }, compact: { w: 328, h: 1010 } };
// world (400 × 400) → stage: S px per unit from (px, py). col: the readout column.
const GEO = {
  desktop: {
    S: 1.6, px: 40, py: 58, field: { x1: 772, y0: 46, y1: 716 }, vessel: [[-60, 92], [24, 140], [46, 300], [44, 520], [30, 740]], vw: 30,
    hud: [24, 30], r: { c: 8.6, t: 6.2, tis: 13.5 },
    chart: { x: 792, y: 64, w: 336, top: 112, bot: 268 }, who: { x: 792, y: 324, w: 336, rowH: 40 }, tally: { x: 792, y: 492, w: 336 },
    legend: { x: 792, y: 616, w: 336 }, foot: { x: 792, y: 664, w: 336, chars: 56 },
    banner: { cx: 360, cy: 600 },
  },
  tablet: {
    S: 1.1, px: 80, py: 52, field: { x1: null, y0: 44, y1: 502 }, vessel: [[-40, 96], [70, 150], [86, 280], [84, 420], [74, 520]], vw: 24,
    hud: [16, 28], r: { c: 6.1, t: 4.6, tis: 10.5 },
    chart: { x: 16, y: 532, w: 280, top: 580, bot: 716 }, who: { x: 322, y: 532, w: 262, rowH: 38 }, tally: { x: 322, y: 680, w: 262 },
    legend: { x: 16, y: 786, w: 568 }, foot: { x: 16, y: 828, w: 568, chars: 92 },
    banner: { cx: 300, cy: 440 },
  },
  compact: {
    S: 0.82, px: 0, py: 58, field: { x1: null, y0: 50, y1: 392 }, vessel: [[-30, 70], [6, 120], [6, 260], [4, 400]], vw: 18,
    hud: [12, 24], r: { c: 4.6, t: 3.8, tis: 8.2 },
    chart: { x: 12, y: 420, w: 304, top: 470, bot: 584 }, who: { x: 12, y: 630, w: 304, rowH: 36 }, tally: { x: 12, y: 786, w: 304 },
    legend: { x: 12, y: 902, w: 304 }, foot: { x: 12, y: 940, w: 304, chars: 48 },
    banner: { cx: 164, cy: 318 },
  },
};
// guided seeds (tools/out/batch3/ch07-immunoediting/fix/): with pressure on, a clear fall, a plateau held by killing
// (kills ≈ new cells) and an escape; with pressure off, a tumour whose 40-cell transplants are rejected about half the time
const GUIDED = { wide: 69, compact: 274 };
const GUIDED_OFF = { wide: 16, compact: 32 };
const SPEEDS = [1, 2, 4];
const PIN_ANG = { 1: [-90], 2: [-122, -58], 3: [-140, -90, -40], 4: [-150, -110, -70, -30] };
const DIV_SEEDS = [119, 269, 313, 290];      // cancerCell('dividing') seeds whose axes lie at 0°, 45°, 90°, 135°
const DIV_T = 0.5;                           // s (sim): a division is drawn this long
const DIE_T = 1.1;                           // s (sim): a killed cell shrinks and fades
const RING_T = 0.6;                          // s (sim): the recognition ring at a contact

// ====================================================================== local parts (kit grammar)
/** diagonal hatch clipped to a disc (rule 15's hatch for the hidden cells; sprites can paint it) */
function hatchDisc(p, x, y, r, { color, w = 1, step = 3.2, opacity = 0.8 } = {}) {
  const grp = g(p, { class: 'imed-hatch', opacity });
  const id = F.uid(p, 'imh');
  const cp = el('clipPath', { id }, grp);
  el('path', { d: F.circleD(x, y, r) }, cp);
  const L = g(grp, { 'clip-path': `url(#${id})` });
  for (let k = -2 * r; k <= 2 * r; k += step) el('line', { x1: x + k - r, y1: y + r, x2: x + k + r, y2: y - r, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, L);
  return grp;
}
const pinSize = (r) => ({ len: Math.max(2.6, r * 0.34), pr: Math.max(1.7, r * 0.2) });
/** a tumour cell with its visibility: v neoantigen pins (MHC I + neoantigen) on the upper rim; v = 0: no pins, hatched */
function edCell(p, { x = 0, y = 0, r = 9, seed = 1, v = 2, emph = 'subject', opacity } = {}) {
  const grp = g(p, opacity != null ? { opacity } : {});
  const c = F.cancerCell(grp, { x, y, r, seed, emph, mhc: 0 });
  const t = F.tone('cancer', emph);
  if (v === 0) hatchDisc(grp, x, y, r * 0.84, { color: t.line, w: Math.max(0.8, r * 0.1), step: Math.max(2.4, r * 0.36), opacity: emph === 'faint' ? 0.5 : 0.8 });
  const { len, pr } = pinSize(r);
  for (const a of PIN_ANG[v] || []) { const [px, py, n] = c.edge(a, 0.3); F.mhcPin(grp, { x: px, y: py, ang: n, len, r: pr, role: 'hot' }); }
  return { grp, x, y, r, edge: c.edge, at: c.at };
}
/** the same cell dividing: pinched in two along its seed's axis, the pins on the upper rim of the pair */
function edDividing(p, { x = 0, y = 0, r = 9, seed = 1, v = 2, emph = 'subject' } = {}) {
  const grp = g(p);
  const c = F.cancerCell(grp, { x, y, r, seed, emph, state: 'dividing' });
  const t = F.tone('cancer', emph);
  if (v === 0) for (const [nx, ny] of c.at.nuclei) hatchDisc(grp, nx, ny, r * 0.42, { color: t.line, w: Math.max(0.8, r * 0.09), step: Math.max(2.4, r * 0.3), opacity: emph === 'faint' ? 0.5 : 0.8 });
  const { len, pr } = pinSize(r * 0.9);
  const angs = PIN_ANG[v] || [];
  angs.forEach((a) => { const [px, py, n] = c.edge(a, 0.3); F.mhcPin(grp, { x: px, y: py, ang: n, len, r: pr, role: 'hot' }); });
  return { grp, x, y, r: r * 1.1, edge: c.edge, at: c.at };
}
function ringGlyph(p, { r = 6, emph = 'subject' } = {}) {
  const grp = g(p, { opacity: emph === 'subject' ? 1 : 0.7 });
  F.recognition(grp, { x: 0, y: 0, r, chip: false, lw: 1.2 });
  return { grp, r };
}

// ====================================================================== the figure
const CSS = `
[data-figure="${ID}"] .imed-transplant.is-hidden { display: none; }
[data-figure="${ID}"] .imed-transplant.is-fresh { animation: imed-fade 0.6s ease both; }
[data-figure="${ID}"] .imed-transplant.is-pulse { animation: imed-pulse 1.6s ease-in-out 1; }
@keyframes imed-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes imed-pulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 0%, transparent); }
  45% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--accent) 28%, transparent); } }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .imed-transplant.is-pulse, [data-figure="${ID}"] .imed-transplant.is-fresh { animation: none; }
}
[data-figure="${ID}"] .imed-more { position: relative; }
[data-figure="${ID}"] .imed-more__panel {
  position: absolute; right: 0; bottom: calc(100% + 6px); z-index: 20; width: max-content; max-width: min(19rem, 86vw);
  display: flex; flex-direction: column; align-items: stretch; gap: 10px; padding: 12px;
  background: var(--surface); border-radius: var(--r-md, 10px);
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.16), inset 0 0 0 1px var(--rule); }
[data-figure="${ID}"] .imed-more__panel[hidden] { display: none; }
[data-figure="${ID}"] .imed-more__panel .btn { justify-content: flex-start; }
[data-figure="${ID}"] .imed-cap { margin: 0; color: var(--ink); }
[data-figure="${ID}"] .imed-cap b { font-weight: 650; }
[data-figure="${ID}"] .imed-cap--hint { color: var(--ink-2); }
[data-figure="${ID}"] .imed-again {
  margin-left: 0.35em; padding: 0; border: 0; background: none; font: inherit; font-family: var(--font-ui); font-size: 0.92em; font-weight: 600;
  color: var(--accent); text-decoration: underline; text-underline-offset: 0.18em; cursor: pointer; min-height: 44px; }
[data-figure="${ID}"] .imed-again:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 3px; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn { min-height: 44px; }
  [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

/** Math.hypot(dx, dy) < r, decided on the squared distance except where the two could disagree (the
 *  annotations test thousands of candidate places against every cell) */
function within(dx, dy, r) {
  if (!(r > 0)) return Math.hypot(dx, dy) < r;
  const d2 = dx * dx + dy * dy, r2 = r * r;
  return d2 < r2 * (1 - 1e-9) || (d2 <= r2 * (1 + 1e-9) && Math.hypot(dx, dy) < r);
}

export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, text: CSS }));
  const RM = () => ctx.reducedMotion;
  const gsap = ctx.gsap;
  const capSteps = ctx.steps || [];
  const tags = [ctx.tag('Illustrative'), ctx.tag('Time compressed')];

  // ---------------------------------------------------------------- run state
  let run = null;
  let pressure = 'on', strong = false, speed = 2;
  let xMax = 60;
  let E = null;            // what draw() made for the current layout
  let cr = null, crLay = null;
  let layName = null;
  const compactNow = () => ctx.compact;
  const worldFor = (cmp) => (cmp ? { world: 400, K: 400 } : { world: 400, K: 600 });
  const levelOf = () => (pressure === 'off' ? 'off' : strong ? 'strong' : 'on');

  function newRun({ kind = 'guided', seed, seedCells = null, source = null } = {}) {
    const cmp = compactNow();
    const wk = worldFor(cmp);
    const level = kind === 'transplant' ? 'strong' : levelOf();
    const s = seed ?? (kind === 'guided' ? (level === 'off' ? GUIDED_OFF : GUIDED)[cmp ? 'compact' : 'wide'] : 1);
    const sim = createSim({ seed: s, pressure: level, seedCells, ...wk });
    run = {
      kind, seed: s, level0: level, sim, wk, source,
      det: phaseDetector({ N0: seedCells ? seedCells.length : PARAMS.N0 }),
      hist: [{ t: 0, N: sim.cells.length, k: 0, b: 0 }], nextSample: 0.25,
      noT: level === 'off' ? [{ t0: 0, t1: null }] : [],
      caption: null, outcome: null, ended: false, started: false, playing: false, offDuringEq: null, pulsed: false,
      ghosts: [], rings: [], lin0: seedCells ? seedCells.map((v) => dotsOf(v)) : null,
    };
    xMax = 60;
    annKey = null;
    tumorAg.clear(); tAg.clear();
    // the controls describe this run: no phase chip for a transplant or a run without T cells; no pressure in a transplant
    if (kind === 'transplant' || level === 'off') clearSeg(snapSeg); else snapSeg.set(0);
    if (kind === 'transplant') clearSeg(pressureSeg); else pressureSeg.set(pressure);
    if (E) { buildChart(); setColumn(); }
    syncAgents();
    updateAll();
    return run;
  }

  // ---------------------------------------------------------------- crowd kinds (per layout's radii)
  function kindsFor(name) {
    const R = GEO[name].r;
    const k = {};
    for (let v = 0; v <= 4; v++) {
      k[`c${v}`] = { draw: edCell, opts: { r: R.c, v }, seeds: [1, 2, 3], emph: ['context', 'subject'] };
      k[`d${v}`] = { draw: edDividing, opts: { r: R.c * 1.22, v }, seeds: DIV_SEEDS, emph: ['context', 'subject'] };
    }
    k.dying = { draw: F.cancerCell, opts: { r: R.c, state: 'apoptotic' }, seeds: [4, 5], emph: ['subject'] };
    k.ring = { draw: ringGlyph, opts: { r: R.c * 0.62 }, emph: ['subject'] };
    k.t = { draw: F.tCell, opts: { r: R.t, kind: 'cd8', state: 'activated' }, dirs: 8, emph: ['faint', 'context', 'subject'] };
    k.tis = { draw: F.healthyCell, opts: { r: R.tis, sides: 6 }, seeds: [3, 7, 11, 19, 23, 29], emph: ['faint'] };
    return k;
  }

  // ---------------------------------------------------------------- agents (stage units), rebuilt from the sim
  let tissue = [];             // static per layout
  let agents = [];
  const tumorAg = new Map();   // sim cell id → agent
  const tAg = new Map();
  const X = (wx) => E.G.px + wx * E.G.S, Y = (wy) => E.G.py + wy * E.G.S;
  let eTarget = { tum: 1.6, hid: 1.6, t: 1.6 };

  function tumorKind(c, now) {
    if (c.divUntil > now && c.partner && !c.partner.dead) return 'div';
    if (c.hideUntil > now) return 'hide';
    return 'alive';
  }
  function syncAgents() {
    if (!E || !run) return;
    const sim = run.sim, now = sim.t, G = E.G;
    const list = [];
    for (const a of tissue) list.push(a);
    const alive = new Set();
    for (const c of sim.cells) {
      alive.add(c.id);
      let a = tumorAg.get(c.id);
      if (!a) { a = { kind: 'c0', x: 0, y: 0, v: c.variant, e: c.dots ? eTarget.tum : eTarget.hid, cell: c, grp: 'tumor', r: G.r.c }; tumorAg.set(c.id, a); }
      const st = tumorKind(c, now);
      if (st === 'hide') continue;
      if (st === 'div') {
        const q = c.partner;
        a.kind = `d${c.dots}`;
        a.x = X((c.x + q.x) / 2); a.y = Y((c.y + q.y) / 2);
        const ang = ((Math.atan2(q.y - c.y, q.x - c.x) * 180) / Math.PI + 360) % 180;
        a.v = Math.round(ang / 45) % 4;
        a.scale = 1; a.r = G.r.c * 1.3; a.div = true;
      } else {
        a.kind = `c${c.dots}`;
        a.x = X(c.x); a.y = Y(c.y); a.v = c.variant; a.div = false; a.r = G.r.c;
        const age = now - c.born;
        a.scale = age < 0.35 ? 0.8 + 0.2 * smooth01(age / 0.35) : 1;
      }
      list.push(a);
    }
    for (const id of tumorAg.keys()) if (!alive.has(id)) tumorAg.delete(id);
    // killed cells: shrink and fade
    for (let i = run.ghosts.length - 1; i >= 0; i--) {
      const gh = run.ghosts[i], k = (now - gh.t) / DIE_T;
      if (k >= 1 || k < 0) { if (k >= 1) run.ghosts.splice(i, 1); continue; }
      gh.ag.x = X(gh.x); gh.ag.y = Y(gh.y);
      gh.ag.scale = 1 - 0.4 * smooth01(k); gh.ag.alpha = 1 - smooth01((k - 0.35) / 0.65);
      list.push(gh.ag);
    }
    for (let i = run.rings.length - 1; i >= 0; i--) {
      const rg = run.rings[i], k = (now - rg.t) / RING_T;
      if (k >= 1 || k < 0) { if (k >= 1) run.rings.splice(i, 1); continue; }
      rg.ag.x = X(rg.x); rg.ag.y = Y(rg.y); rg.ag.alpha = 1 - smooth01((k - 0.4) / 0.6);
      list.push(rg.ag);
    }
    const tl = new Set();
    for (const t of sim.tcells) {
      tl.add(t.id);
      let a = tAg.get(t.id);
      if (!a) { a = { kind: 't', x: 0, y: 0, v: 0, e: eTarget.t, tc: t, grp: 't', r: G.r.t }; tAg.set(t.id, a); }
      a.x = X(t.x); a.y = Y(t.y); a.alpha = t.alpha; a.r = G.r.t;
      a.dir = ((t.heading * 180) / Math.PI + 360) % 360;
      list.push(a);
    }
    for (const id of tAg.keys()) if (!tl.has(id)) tAg.delete(id);
    agents = list;
    if (cr) cr.agents = list;
  }
  /** drain the sim's events: divisions, kills (a ghost), contacts (a ring) */
  function drainEvents() {
    const sim = run.sim;
    for (const e of sim.events) {
      if (e.type === 'birth') {
        e.parent.divUntil = e.t + DIV_T; e.parent.partner = e.cell;
        e.cell.hideUntil = e.t + DIV_T; e.cell.born = e.t + DIV_T;
      } else {
        const c = e.cell, a = e.tcell;
        run.rings.push({ t: e.t, x: (c.x + a.x) / 2, y: (c.y + a.y) / 2, ag: { kind: 'ring', x: 0, y: 0, e: 2, grp: 'none' } });
        if (e.type === 'kill') run.ghosts.push({ t: e.t, x: c.x, y: c.y, ag: { kind: 'dying', x: 0, y: 0, v: c.id % 2, e: 2, grp: 'dying', r: E ? E.G.r.c : 6 } });
      }
    }
    sim.events.length = 0;
    if (run.ghosts.length > 60) run.ghosts.splice(0, run.ghosts.length - 60);
    if (run.rings.length > 60) run.rings.splice(0, run.rings.length - 60);
  }

  // ---------------------------------------------------------------- emphasis (the value rule, per situation)
  function situation() {
    if (!run) return 'ready';
    if (run.kind === 'transplant') return run.outcome === 'rejected' ? 'txRej' : run.outcome === 'grew' ? 'txGrew' : 'tx';
    if (run.sim.cells.length === 0) return 'eliminated';
    if (run.level0 === 'off' && run.noT.length === 1 && run.noT[0].t1 == null) return 'off';
    if (run.sim.pressure === 'off') return 'removed';
    if (!run.started) return 'ready';
    if (run.det.frozen && run.toggled) return run.det.phase === 'escape' ? 'escape' : 'on';
    return run.det.phase;
  }
  const E_OF = {
    ready: { tum: 1.7, hid: 1.7, t: 1.6 }, elimination: { tum: 1.5, hid: 1.5, t: 2 }, equilibrium: { tum: 1.6, hid: 1.6, t: 2 },
    escape: { tum: 1, hid: 2, t: 1 }, eliminated: { tum: 1, hid: 1, t: 1.4 }, off: { tum: 1.8, hid: 1.8, t: 1 }, removed: { tum: 1.8, hid: 1.8, t: 1 },
    on: { tum: 1.6, hid: 1.6, t: 1.8 }, tx: { tum: 1.7, hid: 1.7, t: 1.6 }, txRej: { tum: 1.7, hid: 1.7, t: 1.2 }, txGrew: { tum: 1, hid: 2, t: 1 },
  };
  /** move every agent's emphasis toward its target; true while any still moves (snaps when dt is null) */
  function settleEmphasis(dt) {
    const tg = E_OF[situation()] || E_OF.ready;
    eTarget = tg;
    let moving = false;
    const k = dt == null ? 1 : 1 - Math.exp(-dt * 5);
    for (const a of agents) {
      let want;
      if (a.grp === 'tumor') want = a.cell.dots ? tg.tum : tg.hid;
      else if (a.grp === 't') want = tg.t;
      else continue;
      const d = want - a.e;
      if (Math.abs(d) > 0.01) { a.e += d * k; moving = true; } else a.e = want;
    }
    // tissue under text or under the tumour gives way
    for (const a of tissue) {
      const want = a.ko || a.cov ? 0 : 1;
      const d = want - (a.alpha ?? 1);
      if (Math.abs(d) > 0.01) { a.alpha = (a.alpha ?? 1) + d * (dt == null ? 1 : 1 - Math.exp(-dt * 8)); moving = true; } else a.alpha = want;
    }
    return moving;
  }
  /** tissue cells covered by the tumour (checked at each sample) */
  function coverTissue() {
    if (!E || !run) return;
    const rr = (E.G.r.tis + E.G.r.c) * 0.8;
    const hash = spatialHash(rr * 2);
    const pts = run.sim.cells.map((c) => ({ x: X(c.x), y: Y(c.y) }));
    hash.build(pts);
    for (const a of tissue) { let hit = false; hash.each(a.x, a.y, rr, () => { hit = true; }); a.cov = hit; }
  }

  // ---------------------------------------------------------------- simulation driving
  const stepper = fixedStep((dt) => { if (run && !run.ended) simStep(dt); }, { dt: 1 / 60, max: 10 });
  function simStep(dt) {
    const sim = run.sim;
    sim.step(dt);
    drainEvents();
    if (sim.t >= run.nextSample) {
      run.nextSample += 0.25;
      run.hist.push({ t: sim.t, N: sim.cells.length, k: sim.kills, b: sim.births });
      if (run.kind !== 'transplant' && run.level0 !== 'off') run.det.push(sim.t, sim.cells.length);
      run.dirty = true;
      checkRun();
    }
  }
  let annT = 0;
  function onFrame(dt) {
    if (!run || !E) return false;
    if (dt === null) { syncAgents(); settleEmphasis(null); trackAnnotations(); return false; }
    const playing = run.playing && !run.ended;
    if (playing) stepper(dt * speed);
    syncAgents();
    if (run.dirty) { run.dirty = false; coverTissue(); updateAll(); }
    const moving = settleEmphasis(dt);
    annT += dt;
    trackAnnotations();
    // a card on a crowd cell follows it (and closes when it is gone); keyboard stops follow what is shown
    const P = proxyCurrent();
    if (P) { if (!P.agent || !agents.includes(P.agent)) names.hide(); else { P.g.setAttribute('transform', `translate(${F.fx(P.agent.x)} ${F.fx(P.agent.y)})`); names.refresh(); } }
    if (annT > 1) { annT = 0; placeProxies(); names.sync(); }
    return playing || moving || annFades > 0;
  }

  // ---------------------------------------------------------------- run logic: phases, captions, endings
  function checkRun() {
    const sim = run.sim, N = sim.cells.length, det = run.det;
    if (run.kind === 'transplant') {
      if (!run.outcome && N === 0) endTransplant('rejected');
      else if (!run.outcome && N > 200) endTransplant('grew');
      if (run.outcome === 'grew' && N >= 0.95 * run.wk.K) finish();
      if (N > 100) showTransplantButton(false);
      return;
    }
    if (run.level0 !== 'off' && !det.frozen) {
      if (det.phase === 'elimination' && sim.kills > 0 && run.caption == null) setCaption(0);
      if (det.phase === 'equilibrium' && run.caption !== 1 && run.caption !== 6) setCaption(1);
      if (det.phase === 'escape' && run.caption !== 2) { setCaption(2); showTransplantButton(true); }
    }
    if (run.offDuringEq != null && run.caption !== 6 && det.smooth > Math.max(100, run.offDuringEq * 3)) setCaption(6);
    if (N > 100) showTransplantButton(true);
    if (N === 0) {
      ctx.announce('Eliminated: no tumor ever becomes visible.');
      finish();
    } else if (N >= 0.95 * run.wk.K) {
      finish();
      if (!run.pulsed && transplantShown && !RM()) {
        run.pulsed = true;
        transplantBtn.el.classList.remove('is-pulse');
        void transplantBtn.el.offsetWidth;
        transplantBtn.el.classList.add('is-pulse');
      }
    }
  }
  function finish() {
    run.ended = true;
    run.playing = false;
    if (run.det) run.det.freeze?.(run.sim.t);
    run.dirty = true;
    updateAll();
    syncPlay();
    if (E) { placeProxies(); names.sync(); }
  }
  function endTransplant(outcome) {
    run.outcome = outcome;
    const src = run.source;
    if (src.edited) setCaption(3, { again: true });
    else if (src.unedited) setCaption(outcome === 'rejected' ? 4 : 5, { again: true });
    else setAgainOnly(outcome === 'rejected' ? TXT.hints.rej : TXT.hints.grew);
    if (outcome === 'rejected') { ctx.announce('Rejected by the new host.'); finish(); }
    else ctx.announce('The transplanted tumor grew.');
    updateAll();
  }

  // ---------------------------------------------------------------- captions (verbatim from the draft)
  const capWrap = ctx.h('div', { class: 'imed-caps', 'aria-live': 'polite' });
  ctx.caption.append(capWrap);
  function setHint(text) {
    capWrap.replaceChildren(ctx.h('p', { class: 'imed-cap imed-cap--hint' }, text));
    if (run) run.caption = null;
  }
  function setAgainOnly(text) {
    const p = ctx.h('p', { class: 'imed-cap imed-cap--hint' }, text);
    p.append(' ', ctx.h('button', { type: 'button', class: 'imed-again', onClick: () => tryAgain() }, 'Try again'));
    capWrap.replaceChildren(p);
  }
  function setCaption(i, { again = false } = {}) {
    const st = capSteps[i];
    if (!st) return;
    if (run) run.caption = i;
    if (i <= 2 && run && run.kind !== 'transplant') snapSeg.set(i);   // the phase chips follow the run
    const p = ctx.h('p', { class: 'imed-cap' });
    p.innerHTML = boldLead(st.html || st.text);
    if (again) p.append(' ', ctx.h('button', { type: 'button', class: 'imed-again', onClick: () => tryAgain() }, 'Try again'));
    capWrap.replaceChildren(p);
  }

  // ---------------------------------------------------------------- drawing (focusStage)
  // while a name card is open the figure's own labels step back, so the card never sits on them
  const names = F.namer(ctx, { order: () => tabOrder(), onChange: (rec) => labelsShown(!rec) });
  function labelsShown(on) {
    if (!ann) return;
    for (const L of ann.labels) F.setAlpha(L.lab.grp, on ? 1 : 0);
    if (ann.loupe) F.setAlpha(ann.loupe.lp.labels, on ? 1 : 0);
  }
  function tabOrder() {
    const s = situation();
    if (s === 'escape' || s === 'txGrew') return ['imed-tumor', 'imed-t', 'imed-dying', 'imed-vessel', 'imed-tissue'];
    if (s === 'elimination' || s === 'equilibrium' || s === 'txRej') return ['imed-t', 'imed-tumor', 'imed-dying', 'imed-vessel', 'imed-tissue'];
    return ['imed-tumor', 'imed-t', 'imed-dying', 'imed-vessel', 'imed-tissue'];
  }

  function makeTissue(name, L) {
    const G = GEO[name], f = G.field, r = G.r.tis;
    const x0 = Math.max(L.x0, -40) + r, x1 = (f.x1 ?? L.x1) - r * 0.6;
    const q = F.rng(31), dx = r * 2.45, dy = r * 2.15;
    const vc = F.spline(G.vessel);
    const out = [];
    let row = 0;
    for (let y = f.y0 + r; y < f.y1 - r * 0.5; y += dy, row++) {
      for (let x = x0 + (row % 2) * dx / 2; x < x1; x += dx) {
        const jx = x + (q() - 0.5) * r * 0.5, jy = y + (q() - 0.5) * r * 0.4;
        // clear of the venule's walls
        let dv = Infinity;
        for (const pt of vc.pts) dv = Math.min(dv, Math.hypot(pt[0] - jx, pt[1] - jy));
        if (dv < G.vw / 2 + r * 0.95) continue;
        out.push({ kind: 'tis', x: jx, y: jy, v: Math.floor(q() * 6), e: 0, alpha: 1, grp: 'tissue', r });
      }
    }
    return out;
  }

  function draw(root, L) {
    names.hide();
    const G = GEO[L.name];
    layName = L.name;
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, { kinds: kindsFor(L.name), onFrame, ground: (p) => drawGround(p, L.name) });
      crLay = L.name;
    }
    E = { G, L, root };
    const base = g(root, { class: 'imed' });
    E.base = base;
    // the venule's name target (the venule itself is painted under the crowd)
    const vc = F.spline(G.vessel);
    const vhit = el('path', { d: F.polyD(vc.pts), fill: 'none', stroke: 'transparent', 'stroke-width': G.vw, 'pointer-events': 'stroke', class: 'imed-vessel' }, base);
    names.add(vhit, { kind: 'imed-vessel', name: NAME.vessel[0], gloss: NAME.vessel[1], fill: F.tone('rbc').text, pad: 0 });
    // HUD: the clock (phase) and the count
    E.hudG = g(base, { class: 'imed-hud' });
    E.clock = F.clock(E.hudG, { x: G.hud[0], y: G.hud[1], value: TXT.hud.ready });
    E.count = F.text(E.hudG, G.hud[0] + 22, G.hud[1] + 18, '', 'fk-gloss fk-num', { fill: INK.type2 });
    // column: chart, meters (or the transplant grid), tally, legend, footnote
    E.chartG = g(base, { class: 'imed-chart' });
    E.whoG = g(base, { class: 'imed-who' });
    E.gridG = g(base, { class: 'imed-grid' });
    E.tallyG = g(base, { class: 'imed-tally' });
    drawWho();
    drawTally();
    drawLegend(base);
    // annotations: labels and the loupe (per situation), banner and host label
    E.annG = g(base, { class: 'imed-ann' });
    E.bannerG = g(base, { class: 'imed-banner' });
    E.hostG = g(E.hudG, { class: 'imed-host' });
    drawHost();
    E.proxyG = g(base, { class: 'imed-proxies' });
    makeProxies();
    E.lpHit = g(base, { class: 'imed-lp-hit' });
    E.lpCircle = el('circle', { cx: 0, cy: 0, r: 10, fill: 'none' }, E.lpHit);
    E.lpHit.style.display = 'none';
    names.add(E.lpHit, { kind: 'imed-loupe', name: () => LOUPE_NAME[ann?.loupe?.kind]?.[0] || '', gloss: () => LOUPE_NAME[ann?.loupe?.kind]?.[1] || '', pad: 0 });
    // the crowd
    tissue = makeTissue(L.name, L);
    tumorAg.clear(); tAg.clear();
    if (run) { buildChart(); setColumn(); }
    syncAgents();
    cr.layout(root, L, agents);
    annKey = null;
    if (run) { coverTissue(); updateAll(true); }
    settleEmphasis(null);
    cr.draw();
  }

  function drawGround(p, name) {
    const G = GEO[name];
    const c = F.spline(G.vessel);
    F.vesselAlong(p, { c, w: G.vw, kind: 'blood', emph: 'context', rbc: [0.12, 0.3, 0.46, 0.63, 0.8, 0.94], seed: 5 });
  }

  // ---- the legend and the footnote
  function drawLegend(p) {
    const G = E.G, Lg = G.legend, F2 = G.foot;
    const r = 11;
    edCell(p, { x: Lg.x + 12, y: Lg.y + 6, r, seed: 6, v: 3 });
    F.lines(p, Lg.x + 34, Lg.y + 4, TXT.legend, 'fk-gloss', { fill: INK.type2 });
    F.lines(p, F2.x, F2.y + 8, F.wrap(TXT.foot, F2.chars), 'fk-note', { fill: INK.type3, lh: 15 });
  }
  /** the transplant's host, as the HUD's third line (the live figure's label) */
  function drawHost() {
    const G = E.G, ls = E.L.name === 'desktop' ? [TXT.host] : TXT.hostShort;
    F.lines(E.hostG, G.hud[0] + 22, G.hud[1] + 35, ls, 'fk-gloss', { fill: INK.type });
    F.setAlpha(E.hostG, 0);
  }

  // ---- "Who is left?": three meters, keyed by their drawn cells, counts at the ends
  function drawWho() {
    const W = E.G.who, p = E.whoG, cmp = E.L.name === 'compact';
    F.text(p, W.x, W.y, TXT.who, 'fk-name', { fill: INK.type });
    F.text(p, W.x + (cmp ? 106 : 108), W.y, TXT.whoGloss, 'fk-gloss', { fill: INK.type3 });
    const y0 = W.y + 26, labW = cmp ? 112 : 134, barX = W.x + labW, barW = W.w - labW - (cmp ? 38 : 44);
    const t = F.tone('cancer', 'subject');
    E.meters = TIERS_V.map((v, i) => {
      const cy = y0 + i * W.rowH + 10;
      edCell(p, { x: W.x + 11, y: cy + 3, r: 9.5, seed: 3 + i, v });
      F.text(p, W.x + 28, cy - 1, TXT.tiers[i][0], 'fk-gloss', { fill: INK.type, attrs: { 'font-weight': 600 } });
      F.text(p, W.x + 28, cy + 14, TXT.tiers[i][1], 'fk-gloss', { fill: INK.type3 });
      el('rect', { x: barX, y: cy - 6, width: barW, height: 13, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, p);
      const fillG = g(p);
      const s = F.solid(fillG, `M${barX},${cy - 6}h0.1v13h-0.1Z`, { lit: t.lit, sh: t.sh, line: t.line }, { size: 13, line: true, lw: 1 });
      let clipR = null;
      if (v === 0) {
        const id = F.uid(p, 'imhb');
        const cp = el('clipPath', { id }, p);
        clipR = el('rect', { x: barX, y: cy - 6, width: 0, height: 13 }, cp);
        const hl = g(p, { 'clip-path': `url(#${id})`, opacity: 0.85 });
        for (let k = -14; k < barW + 14; k += 4) el('line', { x1: barX + k, y1: cy + 7, x2: barX + k + 13, y2: cy - 6, stroke: t.line, 'stroke-width': 1.1 }, hl);
      }
      const num = F.text(p, barX + barW + 8, cy + 5, '0', 'fk-gloss fk-num', { fill: INK.type2 });
      return { s, clipR, num, barX, barW, cy, w: 0 };
    });
  }
  const TIERS_V = [4, 2, 0];
  function setWho(n, total) {
    if (!E?.meters) return;
    E.meters.forEach((m, i) => {
      const w = total ? Math.max(n[i] ? 2 : 0, (m.barW * n[i]) / total) : 0;
      if (Math.abs(w - m.w) > 0.05) {
        m.w = w;
        m.s.set(`M${m.barX},${m.cy - 6}h${Math.max(0.1, w)}v13h${-Math.max(0.1, w)}Z`);
        F.setAlpha(m.s.grp, w > 0.2 ? 1 : 0);
        m.clipR?.setAttribute('width', F.fx(w));
      }
      const s = String(n[i]);
      if (m.num.textContent !== s) m.num.textContent = s;
    });
  }

  // ---- kills against new cells, from a reference point that the phase names
  function drawTally() {
    const T = E.G.tally, p = E.tallyG, cmp = E.L.name === 'compact';
    E.tallyHead = F.caps(p, T.x, T.y, TXT.tally.start, { fill: INK.type2 });
    const labW = cmp ? 100 : 112, barX = T.x + labW, barW = T.w - labW - (cmp ? 38 : 44);
    const rows = [
      { name: TXT.killed, icon: (q, x, y) => F.cancerCell(q, { x, y, r: 9, seed: 4, state: 'apoptotic', emph: 'subject' }), role: (() => { const t = F.tone('cd8', 'context'); return { lit: t.lit, sh: t.sh, line: t.line }; })() },
      { name: TXT.newCells, icon: (q, x, y) => F.cancerCell(q, { x, y, r: 8.5, seed: DIV_SEEDS[0], state: 'dividing', emph: 'subject' }), role: (() => { const t = F.tone('cancer', 'context'); return { lit: t.lit, sh: t.sh, line: t.line }; })() },
    ];
    E.tally = rows.map((R, i) => {
      const cy = T.y + 26 + i * 30;
      R.icon(p, T.x + 11, cy);
      F.text(p, T.x + 28, cy + 5, R.name, 'fk-gloss', { fill: INK.type });
      el('rect', { x: barX, y: cy - 6, width: barW, height: 13, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, p);
      const s = F.solid(g(p), `M${barX},${cy - 6}h0.1v13h-0.1Z`, R.role, { size: 13, line: true, lw: 1 });
      const num = F.text(p, barX + barW + 8, cy + 5, '0', 'fk-gloss fk-num', { fill: INK.type2 });
      return { s, num, barX, barW, cy, w: -1 };
    });
    E.verdict = F.text(p, T.x, T.y + 26 + 2 * 30 + 4, '', 'fk-gloss', { fill: INK.type2 });
  }
  function setTally() {
    if (!E?.tally || !run) return;
    const s = situation(), sim = run.sim, H = run.hist;
    let head = TXT.tally.start, ref = H[0];
    const eqB = run.det.bands.find((b) => b.phase === 'equilibrium');
    if (run.kind === 'transplant') head = TXT.tally.host;
    else if (s === 'removed') { head = TXT.tally.removed; const t0 = run.noT[run.noT.length - 1]?.t0 ?? 0; ref = nearestHist(t0); }
    else if (eqB && (s === 'equilibrium' || s === 'escape' || s === 'on' || s === 'eliminated')) { head = TXT.tally.plateau; ref = nearestHist(eqB.t0); }
    const k = sim.kills - ref.k, b = sim.births - ref.b, mx = Math.max(k, b, 1);
    if (E.tallyHead.textContent !== head.toUpperCase() && E.tallyHead.textContent !== head) E.tallyHead.textContent = head;
    [k, b].forEach((n, i) => {
      const m = E.tally[i], w = (m.barW * n) / mx;
      if (Math.abs(w - m.w) > 0.05) { m.w = w; m.s.set(`M${m.barX},${m.cy - 6}h${Math.max(0.1, w)}v13h${-Math.max(0.1, w)}Z`); F.setAlpha(m.s.grp, w > 0.2 ? 1 : 0); }
      const str = String(n);
      if (m.num.textContent !== str) m.num.textContent = str;
    });
    const noT = run.sim.pressure === 'off' && run.level0 === 'off' || s === 'removed';
    const v = noT && k === 0 ? TXT.verdict.none : k + b < 4 ? '' : b > k * 1.25 ? TXT.verdict.grow : k > b * 1.25 ? TXT.verdict.shrink : TXT.verdict.equal;
    if (E.verdict.textContent !== v) E.verdict.textContent = v;
  }
  function nearestHist(t) {
    const H = run.hist;
    let best = H[0];
    for (const h of H) { if (h.t <= t + 1e-6) best = h; else break; }
    return best;
  }

  // ---- the transplant grid: the 40 cells moved in, each struck when its line dies out
  function drawGrid() {
    const p = E.gridG, W = E.G.who, cmp = E.L.name === 'compact';
    p.replaceChildren();
    E.grid = null;
    if (!run || run.kind !== 'transplant' || !run.lin0) return;
    F.text(p, W.x, W.y, TXT.grid, 'fk-name', { fill: INK.type });
    F.verdictMark(p, { x: W.x + 6, y: W.y + 13, kind: 'no', s: 11, color: INK.type, w: 1.7 });
    F.text(p, W.x + 17, W.y + 17, TXT.gridGloss, 'fk-gloss', { fill: INK.type3 });
    const cols = 10, step = cmp ? 30 : Math.min(32, (W.w - 8) / cols), r = cmp ? 7.6 : 8.4, rowStep = cmp ? 26 : step - 2;
    E.grid = run.lin0.map((dots, i) => {
      const cx = W.x + 12 + (i % cols) * step, cy = W.y + (cmp ? 42 : 46) + Math.floor(i / cols) * rowStep;
      const q = g(p);
      edCell(q, { x: cx, y: cy + 2, r, seed: 1 + (i % 7), v: dots, emph: 'context' });
      const x = F.verdictMark(p, { x: cx, y: cy + 2, kind: 'no', s: r * 1.9, color: INK.type, w: 1.9 });
      F.setAlpha(x, 0);
      return { x, dead: false };
    });
  }
  function setGrid() {
    if (!E?.grid || !run) return;
    E.grid.forEach((m, i) => {
      const dead = !(run.sim.lin[i] > 0);
      if (dead !== m.dead) { m.dead = dead; F.setAlpha(m.x, dead ? 1 : 0); }
    });
  }
  /** the column shows the meters, or (in a transplant test) the 40 cells */
  function setColumn() {
    if (!E) return;
    const tx = run?.kind === 'transplant';
    drawGrid();
    F.setAlpha(E.whoG, tx ? 0 : 1);
    F.setAlpha(E.gridG, tx ? 1 : 0);
  }

  // ---- the size chart (shared/chart.js, on the plate)
  function buildChart() {
    if (!E || !run) return;
    const C = E.G.chart, p = E.chartG, cmp = E.L.name === 'compact';
    p.replaceChildren();
    const ck = chartRoot(p);
    const tx = run.kind === 'transplant';
    E.chartTitle = F.text(p, C.x, C.y, tx ? TXT.chartTx : TXT.chart, 'fk-name', { fill: INK.type });
    const K = run.wk.K;
    const x0 = C.x + (cmp ? 30 : 34), x1 = C.x + C.w - 6;
    const sx = ckScale({ domain: [0, xMax], range: [x0, x1] });
    // a log axis, so the small phases (40 cells falling to about 25, and holding) stand clear of the floor
    // and the escape still fits; 0 (an eliminated or rejected tumour) sits on the baseline, below a break
    const ylog = ckScale({ type: 'log', domain: [1, K], range: [C.bot - 16, C.top] });
    const sy = (N) => (N <= 0 ? C.bot : ylog(Math.max(1, N)));
    const bandsG = g(ck, { class: 'imed-bands' });
    const ticks = Math.abs(ylog(100) - ylog(K)) >= 22 ? [10, 100, K] : [10, 100];
    ckAxis(ck, { scale: ylog, orient: 'left', at: x0, ticks, grid: [x0, x1], tickSize: 0, line: false, labelClass: 'fk-gloss fk-num' });
    ckAxis(ck, { scale: ckScale({ domain: [0, 1], range: [C.bot, C.top] }), orient: 'left', at: x0, ticks: [0], tickSize: 0, line: false, labelClass: 'fk-gloss fk-num' });
    el('line', { x1: x0, x2: x0, y1: C.top, y2: C.bot, class: 'ck-axis' }, ck);
    axisBreak(ck, { x: x0, y: C.bot - 8, orient: 'v', size: 5 });
    ckAxis(ck, { scale: sx, orient: 'bottom', at: C.bot, ticks: [], tickSize: 0 });
    F.text(p, (x0 + x1) / 2, C.bot + 22, TXT.xTitle, 'fk-gloss', { fill: INK.type2, anchor: 'middle' });
    const ln = ckLine(ck, [], { color: F.tone('cancer', 'subject').line, width: 2.6, wipe: false });
    const dot = el('circle', { r: 4.5, fill: F.tone('cancer', 'subject').line, stroke: INK.plate, 'stroke-width': 2 }, ck);
    const labG = g(p, { class: 'imed-bandlabels' });
    const noteG = g(p, { class: 'imed-plateau' });
    E.ch = { sx, sy, x0, x1, top: C.top, bot: C.bot, gridY: [...ticks.map((v) => sy(v)), C.bot], bandsG, path: ln.path, dot, labG, noteG, bands: [], labKey: '', noteKey: '' };
    drawChart();
  }
  const BAND_FILL = () => ({
    elimination: { fill: F.tone('cd8', 'faint').lit, op: 0.32 },
    equilibrium: { fill: INK.type3, op: 0.1 },
    escape: { fill: F.tone('cancer', 'faint').lit, op: 0.5 },
    noT: { fill: INK.paper, op: 1, dash: true },
  });
  function drawChart() {
    if (!E?.ch || !run) return;
    const ch = E.ch, tNow = run.sim.t;
    if (tNow > xMax - 1.5) { xMax = Math.ceil((tNow + 25) / 20) * 20; buildChart(); return; }
    const { sx, sy } = ch;
    // the line and the now dot
    const H = run.hist;
    let d = '';
    for (let i = 0; i < H.length; i++) d += `${i ? 'L' : 'M'}${F.fx(sx(H[i].t))},${F.fx(sy(H[i].N))}`;
    ch.path.setAttribute('d', d);
    const last = H[H.length - 1];
    ch.dot.setAttribute('cx', F.fx(sx(last.t))); ch.dot.setAttribute('cy', F.fx(sy(last.N)));
    // bands (rects updated in place)
    const bands = [];
    if (run.level0 !== 'off' && run.kind !== 'transplant' && run.started) for (const b of run.det.bands) bands.push({ phase: b.phase, t0: b.t0, t1: b.t1 ?? tNow, open: b.t1 == null });
    for (const b of run.noT) bands.push({ phase: 'noT', t0: b.t0, t1: b.t1 ?? tNow, open: b.t1 == null });
    const BF = BAND_FILL();
    while (ch.bands.length < bands.length) {
      const grp = g(ch.bandsG, { class: 'fk-ground', 'data-fk-ground': '' });
      const rect = el('rect', { x: 0, y: ch.top, width: 0, height: ch.bot - ch.top }, grp);
      ch.bands.push({ grp, rect, edge: null });
    }
    ch.bands.forEach((B, i) => {
      const b = bands[i];
      if (!b) { F.setAlpha(B.grp, 0); return; }
      F.setAlpha(B.grp, 1);
      const st = BF[b.phase];
      const bx0 = sx(b.t0), bx1 = sx(Math.max(b.t0, b.t1));
      B.rect.setAttribute('x', F.fx(bx0)); B.rect.setAttribute('width', F.fx(Math.max(0, bx1 - bx0)));
      B.rect.setAttribute('fill', st.fill); B.rect.setAttribute('fill-opacity', st.op);
      if (st.dash) {
        if (!B.edge) B.edge = el('line', { y1: ch.top, y2: ch.bot, stroke: INK.type3, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, B.grp);
        B.edge.setAttribute('x1', F.fx(bx0)); B.edge.setAttribute('x2', F.fx(bx0));
      }
    });
    // band names: a strip above the plot, in time order, each as near its band's middle as the others
    // allow; a second row only when one row cannot hold them all; a tick joins each name to its band
    const active = run.det.done || run.det.frozen ? null : run.det.phase;
    const key = bands.map((b) => `${b.phase}${Math.round(sx(b.t0))}-${Math.round(sx(b.t1))}`).join('|') + active;
    if (key !== ch.labKey) {
      ch.labKey = key;
      ch.labG.replaceChildren();
      const shown = bands.filter((b) => b.phase === 'noT' || b.phase === 'elimination' || sx(b.t1) - sx(b.t0) > 1);
      const gap = 14, lo = ch.x0 - 28, hi = ch.x1;
      const items = shown.map((b) => {
        const name = TXT.bands[b.phase];
        const t = F.caps(ch.labG, 0, 0, name, { fill: b.phase === active || (b.phase === 'noT' && b.open) ? INK.type : INK.type2 });
        let w; try { w = t.getComputedTextLength(); } catch { w = name.length * 8.4; }
        const bx0 = sx(b.t0), bx1 = Math.max(sx(b.t1), bx0 + 1);
        return { t, w, bx0, bx1, want: (bx0 + bx1) / 2 - w / 2 };
      });
      const fitRow = (list) => {
        // forward: no overlaps; backward: inside the plot's right end
        let end = lo - gap;
        for (const it of list) { it.x = Math.max(it.want, end + gap, lo); end = it.x + it.w; }
        let start = hi + gap;
        for (let i = list.length - 1; i >= 0; i--) { const it = list[i]; it.x = Math.min(it.x, start - gap - it.w); start = it.x; }
        return list.every((it) => it.x >= lo - 0.5);
      };
      const one = fitRow(items);
      const rowY = [ch.top - 28, ch.top - 11];
      if (one) items.forEach((it) => { it.row = 1; });
      else { const r0 = items.filter((_, i) => i % 2 === 0), r1 = items.filter((_, i) => i % 2 === 1); fitRow(r0); fitRow(r1); r0.forEach((it) => { it.row = 0; }); r1.forEach((it) => { it.row = 1; }); }
      for (const it of items) {
        it.t.setAttribute('x', F.fx(it.x)); it.t.setAttribute('y', F.fx(rowY[it.row]));
        const ax = clamp(it.x + it.w / 2, it.bx0 + 1, it.bx1 - 1);
        const fromX = clamp(ax, it.x + 2, it.x + it.w - 2);
        el('path', { d: F.polyD([[fromX, rowY[it.row] + 4], [ax, ch.top - 1]]), class: 'fk-lead' }, ch.labG);
      }
    }
    // the plateau, named once there is one (its own band only)
    const eq = bands.find((b) => b.phase === 'equilibrium');
    let nk = '';
    if (eq && sx(eq.t1) - sx(eq.t0) > 30) {
      const inB = H.filter((h) => h.t >= eq.t0 && h.t <= eq.t1);
      const mean = inB.length ? inB.reduce((a, h) => a + h.N, 0) / inB.length : last.N;
      const n = Math.max(5, Math.round(mean / 5) * 5);
      const mx = (sx(eq.t0) + sx(eq.t1)) / 2;
      nk = `${n}|${Math.round(mx)}`;
      if (nk !== ch.noteKey) {
        ch.noteKey = nk;
        ch.noteG.replaceChildren();
        // just above the plateau (else just below it), inside the plot, clear of the grid lines and of the
        // line itself (the fall before it, the rise after it); a leader only when it has to stand off
        const ty = sy(mean), name = `about ${n} cells`;
        const pts = H.map((h) => [sx(h.t), sy(h.N)]);
        const b0 = F.measureLabel(ch.noteG, { x: mx, y: ty, name, anchor: 'middle' });
        const boxAt = ([x, y]) => ({ x0: b0.x0 + x - mx, x1: b0.x1 + x - mx, y0: b0.y0 + y - ty, y1: b0.y1 + y - ty });
        const fits = (b) => b.x0 >= ch.x0 + 2 && b.x1 <= ch.x1 && b.y0 >= ch.top + 2 && b.y1 <= ch.bot - 3 && ch.gridY.every((gy) => b.y0 - 2 > gy || b.y1 + 2 < gy)
          && !pts.some(([x, y]) => x > b.x0 - 5 && x < b.x1 + 5 && y > b.y0 - 2 && y < b.y1 + 2);
        // the nearest place to the plateau (above it before below, sliding along it if the fall or the rise
        // is in the way); none when no place is clear (a plateau that is really a slow rise, on a phone)
        const cands = [];
        for (const d of [-10, -15, -21, -28, -36, -46, 19, 25, 33, 41]) for (const dx of [0, 20, -20, 40, -40, 60, -60, 80, -80]) cands.push([mx + dx, ty + d, Math.abs(d) + (d > 0 ? 12 : 0) + Math.abs(dx) * 0.6]);
        cands.sort((p, q) => p[2] - q[2]);
        const at = cands.find((c) => fits(boxAt(c)));
        if (at) {
          const b = boxAt(at), gap = at[1] < ty ? ty - b.y1 : b.y0 - ty, off = at[0] < sx(eq.t0) || at[0] > sx(eq.t1);
          F.label(ch.noteG, { x: at[0], y: at[1], name, anchor: 'middle', fill: INK.type, to: gap > 10 || off ? [[mx, ty + (at[1] < ty ? -3 : 3)]] : null });
        }
      }
    } else if (ch.noteKey) { ch.noteKey = ''; ch.noteG.replaceChildren(); }
  }

  // ---------------------------------------------------------------- annotations: labels and the loupe
  // Each situation names a loupe (a staged picture of its mechanism, joined to a live source cell) and
  // two or three crowd labels. Places are chosen when the situation starts: the loupe beside a cell it
  // can magnify (short rays), each label beside a cell it names (short leaders), all clear of every crowd
  // cell (T cells included), the venule, the HUD, the tags and each other (the label audit cannot see
  // the canvas). They are chosen again if the growing tumour reaches them, and once when a run stops if
  // a T cell has walked under a label.
  let annKey = null, annFades = 0, ann = null, annCheckT = 0;
  const ANN = {
    ready: { loupe: 'easy', labels: ['tumor', 'tcells'] },
    elimination: { loupe: 'easy', labels: ['tcells', 'killed'] },
    equilibrium: { loupe: 'faint', labels: ['killed', 'dividing', 'tcells'] },
    on: { loupe: 'faint', labels: ['killed'] },
    escape: { loupe: 'nothing', labels: ['hiddenDiv', 'tfew'] },
    eliminated: { loupe: null, labels: ['tnone'] },
    off: { loupe: null, labels: ['easyOff', 'dividingFree'] },
    removed: { loupe: null, labels: ['removed', 'dividingFree'] },
    tx: { loupe: 'easy', labels: ['hostT'] },
    txRej: { loupe: 'killed', labels: ['hostT'] },
    txGrew: { loupe: 'nothing', labels: ['hiddenDiv', 'hostT'] },
    txGrewNew: { loupe: 'nothing', labels: ['hiddenNew', 'hostT'] },
  };
  // the loupe's fixed places per layout (when none beside a source is clear), in order of preference; sides: where its labels go
  const LOUPES = {
    desktop: [{ cx: 250, cy: 212, r: 108, sides: ['right', 'rightHigh', 'below'] }, { cx: 664, cy: 152, r: 92, sides: ['below', 'left'] }, { cx: 668, cy: 590, r: 88, sides: ['above', 'left'] }],
    tablet: [{ cx: 196, cy: 168, r: 82, sides: ['right', 'rightHigh', 'below'] }, { cx: 516, cy: 118, r: 62, sides: ['below', 'left'] }, { cx: 516, cy: 430, r: 60, sides: ['above', 'left'] }],
    compact: [{ cx: 92, cy: 136, r: 54, sides: ['right', 'rightHigh'] }, { cx: 282, cy: 112, r: 42, sides: ['below', 'left'] }, { cx: 282, cy: 340, r: 40, sides: ['above', 'left'] }],
  };
  // fixed label places per layout (when none beside a cell is clear): [x, y, anchor]
  const SLOT = {
    desktop: { tl: [92, 128, 'start'], ml: [92, 410, 'start'], bl: [92, 660, 'start'], bc: [300, 690, 'start'], br: [596, 676, 'start'], mr: [626, 420, 'start'], tr: [500, 100, 'start'], tc: [300, 110, 'start'] },
    tablet: { tl: [104, 92, 'start'], ml: [104, 300, 'start'], bl: [104, 476, 'start'], br: [430, 478, 'start'], mr: [470, 300, 'start'], tr: [350, 80, 'start'] },
    compact: { tl: [20, 84, 'start'], bl: [20, 372, 'start'], br: [192, 374, 'start'], mr: [236, 230, 'start'], tr: [180, 82, 'start'], ml: [20, 230, 'start'] },
  };
  const isT = (a) => a.grp === 't' && (a.alpha ?? 1) > 0.6;
  const LAB = {
    tcells: { slots: ['tl', 'bl', 'ml', 'tc'], name: 'Killer T cells', gloss: ['arrive from the blood'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    tumor: { slots: ['bc', 'bl', 'br', 'mr'], name: 'A young tumor', gloss: ['each cell shows 0–4 pins'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor', pick: (at) => nearestAgent((a) => a.grp === 'tumor', at) },
    killed: { slots: ['br', 'mr', 'bc', 'bl'], name: 'Killed', gloss: ['shrinks and breaks up'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.4, pick: (at) => nearestAgent((a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.4, at) },
    dividing: { slots: ['bl', 'bc', 'ml', 'br'], name: 'Dividing', gloss: ['away from T cells'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.div, at) },
    dividingFree: { slots: ['br', 'bc', 'mr', 'bl'], name: 'Dividing', gloss: ['nothing holds them back'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.div, at) },
    hiddenDiv: { slots: ['br', 'bc', 'mr', 'bl'], name: 'Hidden cells divide', gloss: ['unchecked'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots === 0, pref: (a) => a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0 && a.div, at) || nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0, at) },
    hiddenNew: { slots: ['br', 'bc', 'mr', 'bl'], name: 'New hidden cells', gloss: ['arose as the', 'survivors divided'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots === 0, pref: (a) => a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0 && a.div, at) || nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0, at) },
    tfew: { slots: ['tl', 'ml', 'bl', 'tc'], name: 'Killer T cells', gloss: ['few targets left'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    tnone: { slots: ['tl', 'bl', 'ml'], name: 'Killer T cells', gloss: ['nothing left to find'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    easyOff: { slots: ['tl', 'ml', 'tc', 'bl'], name: 'Easy to spot', gloss: ['never edited'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots >= 3, pref: (a) => !a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots >= 3 && !a.div, at) },
    removed: { slots: ['tl', 'ml', 'bl'], name: 'T cells removed', gloss: ['none leave the blood'], fill: () => F.tone('cd8').text, pick: () => vesselPoint() },
    hostT: { slots: ['bl', 'tl', 'ml', 'bc'], name: 'Killer T cells', gloss: ['the new host’s own'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
  };
  function vesselPoint() { const c = F.spline(E.G.vessel); const [x, y] = c.at(0.36); return { x: x + E.G.vw / 2, y, r: 2, fixed: true }; }
  function nearestAgent(test, at) {
    let best = null, bd = Infinity;
    for (const a of agents) {
      if (!test(a)) continue;
      const d = Math.hypot(a.x - at[0], a.y - at[1]);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  const rimOf = (a, from) => {
    if (!a) return null;
    if (a.fixed) return [a.x, a.y];
    const r = (a.r || 6) * (a.scale ?? 1) + 1.5, d = Math.hypot(from[0] - a.x, from[1] - a.y) || 1;
    return [a.x + ((from[0] - a.x) / d) * r, a.y + ((from[1] - a.y) / d) * r];
  };
  /** of the cells a label may name (its own test, `ok`), the nearest whose straight leader crosses no tumour cell and no other text */
  function clearPick(Ls, box, pts, taken, avoid = []) {
    const first = Ls.pick([(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2]);
    if (!first || first.fixed) return first;
    const test = (a) => (!Ls.ok || Ls.ok(a)) && a.grp === first.grp && (a.grp !== 'tumor' || (a.cell.dots === 0) === (first.cell.dots === 0)) && (a.alpha ?? 1) > 0.5 && (first.grp !== 'tumor' || !!a.div === !!first.div);
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    const cands = agents.filter(test).map((a) => [Math.hypot(a.x - cx, a.y - cy), a]).sort((p, q) => p[0] - q[0]).slice(0, 16);
    for (const [, a] of cands) {
      const t = rimOf(a, [cx, cy]), s0 = F.leaderFrom(box, t);
      let ok = true;
      for (let k = 1; k < 14 && ok; k++) {
        const u = k / 14, x = s0[0] + (t[0] - s0[0]) * u, y = s0[1] + (t[1] - s0[1]) * u;
        if (taken.some((b) => x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3)) ok = false;
        else if (u < 0.9 && pts.some((c) => c !== a && Math.hypot(c.x - x, c.y - y) < (c.r || 6) + 1)) ok = false;
      }
      if (ok && avoid.some(([p, q]) => segsCross(s0, t, p, q))) ok = false;
      if (ok) return a;
    }
    return null;
  }
  /** whether segments ab and cd cross */
  function segsCross(a, b, c, d) {
    const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
  }
  // ---- what a place must keep clear of
  const tumourPts = () => agents.filter((a) => a.grp === 'tumor' || a.grp === 'dying');
  /** every crowd mark text keeps off: tumour cells, the dying, T cells, contact rings (the audit cannot see the canvas) */
  const crowdPts = () => agents.filter((a) => a.grp === 'tumor' || a.grp === 'dying' || (a.grp === 't' && (a.alpha ?? 1) > 0.25) || a.kind === 'ring');
  const boxHits = (b, pts, m = 8) => pts.some((a) => { const r = (a.r || 6) * (a.scale ?? 1) + m; return a.x + r > b.x0 && a.x - r < b.x1 && a.y + r > b.y0 && a.y - r < b.y1; });
  const boxOver = (b, c, m = 6) => b.x0 - m < c.x1 && b.x1 + m > c.x0 && b.y0 - m < c.y1 && b.y1 + m > c.y0;
  const boxCircle = (b, c, m = 10) => { const nx = clamp(c.cx, b.x0, b.x1), ny = clamp(c.cy, b.y0, b.y1); return Math.hypot(nx - c.cx, ny - c.cy) < c.r + m; };
  /** a segment (a leader, a loupe ray) through a box */
  const boxSeg = (b, [p, q], m = 4) => {
    const n = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5));
    for (let i = 0; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; if (x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m) return true; }
    return false;
  };
  /** how far text keeps off a crowd cell (phones have less room) */
  const crowdM = () => (E.L.name === 'compact' ? 4 : 8);
  const shiftBox = (m, x, y) => ({ x0: m.x0 + x, x1: m.x1 + x, y0: m.y0 + y, y1: m.y1 + y, nameY: m.nameY + y });
  /** inside the design box (the narrowest plate this layout is drawn on) and the patch */
  function inField(b) {
    const f = E.G.field, x1 = Math.min(f.x1 ?? E.L.w, E.L.w) - 4;
    return b.x0 >= 4 && b.x1 <= x1 && b.y0 >= 4 && b.y1 <= Math.min(f.y1 + 4, E.L.h - 4);
  }
  function hudBox() {
    const [hx, hy] = E.G.hud, rows = run?.kind === 'transplant' ? (E.L.name === 'desktop' ? 3 : 4) : 2;
    return { x0: hx - 4, y0: hy - 18, x1: hx + (run?.kind === 'transplant' ? (E.L.name === 'desktop' ? 470 : 300) : 190), y1: hy + 6 + (rows - 1) * 17 };
  }
  /** the stage tags (HTML in the stage's corner), in stage units */
  function tagBoxes() {
    const inv = E.root.getScreenCTM()?.inverse();
    if (!inv) return [];
    const out = [];
    for (const t of tags) {
      const r = t.el.getBoundingClientRect();
      if (!r.width) continue;
      const p0 = new DOMPoint(r.left, r.top).matrixTransform(inv), p1 = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
      out.push({ x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y });
    }
    return out;
  }
  /** while a run plays, places keep farther off the tumour (most of all where it grows), so they last */
  const growM = () => (!run || !run.playing || run.ended ? 0 : ['escape', 'equilibrium', 'txGrew', 'tx', 'off', 'removed', 'on'].includes(situation()) ? 34 : 18);
  /** the tumour's centre (else the patch's) */
  function tumourMid() {
    const T = tumourPts();
    if (!T.length) return [E.L.w / 2, (E.G.field.y0 + E.G.field.y1) / 2];
    let x = 0, y = 0;
    for (const a of T) { x += a.x; y += a.y; }
    return [x / T.length, y / T.length];
  }
  /** the venule as a row of discs (its wall included), for text to keep off */
  function vesselPts() {
    const c = F.spline(E.G.vessel), r = E.G.vw / 2 + 1, out = [];
    for (let i = 0; i <= 60; i++) { const [x, y] = c.at(i / 60); out.push({ x, y, r, grp: 'vessel' }); }
    return out;
  }
  const DIRS = Array.from({ length: 16 }, (_, k) => [Math.cos((k * TAU) / 16), Math.sin((k * TAU) / 16)]);

  function buildAnnotations(key) {
    const spec = ANN[key] || { loupe: null, labels: [] };
    const olds = [...E.annG.querySelectorAll(':scope > .imed-ann-set')];
    const set = g(E.annG, { class: 'imed-ann-set' });
    ann = { key, set, labels: [], loupe: null, boxes: [], fixed: [], rays: [], stillOk: !run || !run.playing || run.ended };
    // text keeps off every crowd cell and the venule (both on the canvas, unseen by the audit)
    const pts = tumourPts(), crowd = [...crowdPts(), ...vesselPts()], gm = growM();
    const fixed = [hudBox(), ...tagBoxes()];
    E.bannerG.replaceChildren();
    if (key === 'eliminated' || key === 'txRej') fixed.push(drawBanner(key === 'eliminated' ? TXT.bannerElim : TXT.bannerRej));
    ann.fixed = fixed;
    const taken = fixed.slice();
    // the loupe first, beside its source cell; it shows an easy-to-spot cell only while there is one to magnify
    const lkind = spec.loupe === 'easy' && !agents.some((a) => a.grp === 'tumor' && a.cell.dots >= 3) ? 'faint' : spec.loupe;
    if (lkind) ann.loupe = placeLoupe(set, lkind, pts, crowd, taken, gm);
    if (!ann.loupe) E.lpHit.style.display = 'none';
    // the crowd labels keep off the loupe's source ring and rays too, and their leaders cross none of them
    const segs = [];
    let obst = crowd;
    if (ann.loupe) {
      const s = ann.loupe.src, c = ann.loupe.at;
      obst = [...crowd, { x: s.x, y: s.y, r: 15 }];
      for (const t of F.tangents(s.x, s.y, 13, c.cx, c.cy, c.r)) segs.push(t);
    }
    ann.rays = segs.slice();
    for (const id of spec.labels) {
      const Ls = LAB[id];
      const placed = placeNear(Ls, set, obst, taken, segs, gm) || placeSlot(Ls, set, obst, taken, segs);
      if (!placed) continue;
      const lab = F.label(set, { x: placed.x, y: placed.y, name: Ls.name, gloss: Ls.gloss, anchor: placed.anchor, fill: Ls.fill(), to: [placed.rim] });
      taken.push(placed.box);
      segs.push([placed.s0, placed.rim]);
      ann.labels.push({ id, lab, tgt: placed.tgt, at: placed.at, box: placed.box, len0: Math.hypot(placed.rim[0] - placed.s0[0], placed.rim[1] - placed.s0[1]) });
    }
    ann.boxes = taken.slice(fixed.length);
    F.setAlpha(E.hostG, run?.kind === 'transplant' ? 1 : 0);
    // every older set fades out (one still fading in is turned round; one fading out goes on), then the new
    // one fades in: the two are never seen together, so one set's text never sits on the other's
    const fade = !RM() && ctx.visible;
    for (const o of olds) {
      if (!fade) { gsap.killTweensOf(o); o.remove(); continue; }
      if (o.dataset.out) continue;
      o.dataset.out = '1';
      gsap.killTweensOf(o);
      annFades++;
      gsap.to(o, { autoAlpha: 0, duration: F.DUR.quick, ease: F.EASE.fade, onComplete: () => { o.remove(); annFades--; } });
    }
    if (!fade) annFades = 0;
    if (fade && olds.length) { F.setAlpha(set, 0); gsap.to(set, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade, delay: F.DUR.quick }); }
    keepTissueClear();
    placeProxies();
    names.sync();
    if (names.current) labelsShown(false);
  }
  /** the cells a label may name, the outermost first (their labels can sit beside them); preferred ones first */
  function nearTargets(Ls) {
    if (!Ls.ok) { const p = Ls.pick([0, 0]); return p ? [[p, 0]] : []; }
    const [mx, my] = tumourMid(), out = (a) => Math.hypot(a.x - mx, a.y - my);
    const list = agents.filter((a) => Ls.ok(a) && (a.alpha ?? 1) > 0.5);
    const pre = list.filter((a) => !Ls.pref || Ls.pref(a)).sort((p, q) => out(q) - out(p)).slice(0, 20);
    const rest = Ls.pref ? list.filter((a) => !Ls.pref(a)).sort((p, q) => out(q) - out(p)).slice(0, 20) : [];
    return [...pre.map((a) => [a, 0]), ...rest.map((a) => [a, 40])];
  }
  /** whether a leader from s0 to t (on tgt's rim) keeps off text, other cells, the loupe and other lines */
  function leaderClear(s0, t, tgt, obst, taken, segs) {
    const lo = ann.loupe?.at;
    const n = Math.max(6, Math.ceil(Math.hypot(t[0] - s0[0], t[1] - s0[1]) / 6));
    for (let k = 1; k < n; k++) {
      const u = k / n, x = s0[0] + (t[0] - s0[0]) * u, y = s0[1] + (t[1] - s0[1]) * u;
      if (taken.some((b) => x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3)) return false;
      if (lo && within(x - lo.cx, y - lo.cy, lo.r + 3)) return false;
      if (u < 0.9 && obst.some((c) => c !== tgt && within(c.x - x, c.y - y, (c.r || 6) * (c.scale ?? 1) + 1.5))) return false;
    }
    return !segs.some(([p, q]) => segsCross(s0, t, p, q));
  }
  /**
   * a crowd label beside the cell it names: of the places around the cells it may name, the one with the
   * shortest leader whose block keeps off every crowd mark, the loupe, its rays and the other text, and
   * whose leader crosses no cell, text or other line
   */
  function placeNear(Ls, set, obst, taken, segs, gm) {
    const tg = nearTargets(Ls);
    if (!tg.length) return null;
    const M = {};
    // the three blocks measured in one pass (F.labels, measure: true: measureLabel for several)
    const ANS = ['start', 'end', 'middle'];
    F.labels(ANS.map((an) => [set, { x: 0, y: 0, name: Ls.name, gloss: Ls.gloss, anchor: an, to: null, measure: true }])).forEach((r, i) => { M[ANS[i]] = r.box; });
    const cands = [];
    for (const [a, pen] of tg) {
      const ar = a.fixed ? 2 : (a.r || 6) * (a.scale ?? 1);
      for (const [ux, uy] of DIRS) {
        const an = ux > 0.38 ? 'start' : ux < -0.38 ? 'end' : 'middle', m = M[an];
        const hw = (m.x1 - m.x0) / 2, hh = (m.y1 - m.y0) / 2;
        const R = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-3 ? hh / Math.abs(uy) : Infinity);
        for (const d of [18, 27, 38, 52, 72, 100]) {
          const rr = ar + d + gm + R, cx = a.x + ux * rr, cy = a.y + uy * rr;
          const x = cx - (m.x0 + m.x1) / 2, y = cy - (m.y0 + m.y1) / 2;
          const box = shiftBox(m, x, y), rim = rimOf(a, [cx, cy]), s0 = F.leaderFrom(box, rim);
          cands.push({ x, y, anchor: an, box, tgt: a, at: [cx, cy], rim, s0, score: Math.hypot(rim[0] - s0[0], rim[1] - s0[1]) + pen + (an === 'middle' ? 8 : 0) });
        }
      }
    }
    cands.sort((p, q) => p.score - q.score);
    const lo = ann.loupe?.at;
    for (const c of cands) {
      const b = c.box;
      if (!inField(b) || taken.some((t) => boxOver(b, t)) || (lo && boxCircle(b, lo)) || segs.some((s) => boxSeg(b, s)) || boxHits(b, obst, crowdM() + gm)) continue;
      if (leaderClear(c.s0, c.rim, c.tgt, obst, taken, segs)) return c;
    }
    return null;
  }
  /** the layout's fixed places (when no place beside a cell is clear) */
  function placeSlot(Ls, set, obst, taken, segs) {
    const S = SLOT[E.L.name], lo = ann.loupe?.at;
    for (const sk of Ls.slots) {
      const [x, y, anchor] = S[sk] || [];
      if (x == null) continue;
      const box = F.measureLabel(set, { x, y, name: Ls.name, gloss: Ls.gloss, anchor });
      if (!inField(box) || boxHits(box, obst, crowdM()) || taken.some((t) => boxOver(box, t)) || (lo && boxCircle(box, lo)) || segs.some((s) => boxSeg(box, s))) continue;
      const tgt = clearPick(Ls, box, obst, taken, segs);
      if (!tgt) continue;
      const at = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2], rim = rimOf(tgt, at);
      return { x, y, anchor, box, tgt, at, rim, s0: F.leaderFrom(box, rim) };
    }
    return null;
  }
  /** has the growing tumour reached a label or the loupe? (still: has any crowd cell reached a label?) */
  function annClash(still = false) {
    if (!ann) return false;
    const pts = tumourPts();
    if (ann.loupe) { const c = ann.loupe.at; if (pts.some((a) => Math.hypot(a.x - c.cx, a.y - c.cy) < c.r + (a.r || 6) * 0.5)) return true; }
    const hit = still ? crowdPts() : pts;
    return ann.boxes.some((b) => boxHits(b, hit, 2));
  }
  function drawBanner(text) {
    const B = E.G.banner, cmp = E.L.name === 'compact';
    const t = F.text(E.bannerG, B.cx, B.cy, text, cmp ? 'fk-name' : 'fk-head', { fill: INK.type, anchor: 'middle' });
    let bb; try { bb = t.getBBox(); } catch { bb = { x: B.cx - 150, y: B.cy - 16, width: 300, height: 20 }; }
    const pad = cmp ? 12 : 18;
    const r = el('rect', { x: bb.x - pad, y: bb.y - pad + 2, width: bb.width + 2 * pad, height: bb.height + 2 * pad - 4, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1, 'data-fk-ground': '' }, E.bannerG);
    E.bannerG.insertBefore(r, t);
    return { x0: bb.x - pad, y0: bb.y - pad + 2, x1: bb.x + bb.width + pad, y1: bb.y + bb.height + pad - 2 };
  }

  // ---- the loupe interiors: staged pictures of the mechanism
  const LOUPE_NAME = {
    easy: ['Recognition, magnified', 'A killer T cell’s receptor meets a neoantigen on MHC class I; the ring marks the contact.'],
    faint: ['A faint cell, magnified', 'Two neoantigens: a touching T cell often fails to trigger.'],
    nothing: ['Nothing to recognize, magnified', 'Hidden cells show no neoantigen on MHC class I, so the T cell passes by.'],
    killed: ['A kill, magnified', 'The tumor cell dies by apoptosis; the killer T cell moves on.'],
  };
  function loupeLabels(kind) {
    const cT = F.tone('cancer').text, tT = F.tone('cd8').text;
    // at: the point that orders the labels; c: the circle each names (local units), its leader ends on the rim facing it
    if (kind === 'easy' || kind === 'faint') return [
      { at: kind === 'easy' ? [64, -10] : [70, 18], c: kind === 'easy' ? [30, -16, 36] : [36, 10, 36], name: kind === 'easy' ? 'Easy to spot' : 'Faint', gloss: [kind === 'easy' ? 'recognized, then killed' : 'often missed'], fill: cT },
      { at: kind === 'easy' ? [44, 66] : [46, 80], c: kind === 'easy' ? [22, 62, 26] : [26, 76, 24], name: 'Hidden', gloss: ['nothing to recognize'], fill: cT },
    ];
    if (kind === 'nothing') return [{ at: [-30, 24], c: [-28, 24, 30], name: 'Nothing to recognize', gloss: ['no neoantigen on MHC I'], fill: cT }];
    if (kind === 'killed') return [{ at: [40, 40], c: [16, 18, 42], name: 'Killed', gloss: ['shrinks and breaks up'], fill: cT }, { at: [-44, -44], c: [-44, -44, 22], name: 'Moves on', gloss: [], fill: tT }];
    return [];
  }
  /** where a loupe label's leader ends: on the rim of the thing it names, facing the label's block */
  function loupeTarget(Lp, sp, box) {
    const k = Lp.r / 108, cx = Lp.cx + sp.c[0] * k, cy = Lp.cy + sp.c[1] * k, r = sp.c[2] * k * 0.8;
    const s0 = F.leaderFrom(box, [cx, cy]), d = Math.hypot(s0[0] - cx, s0[1] - cy) || 1;
    return [cx + ((s0[0] - cx) / d) * r, cy + ((s0[1] - cy) / d) * r];
  }
  // where a loupe's labels go on each side, and the way that side faces
  const SIDE_DIR = { right: [1, 0], rightHigh: [0.71, -0.71], left: [-1, 0], below: [0, 1], above: [0, -1] };
  /**
   * the loupe's labels: on the side of Lp whose blocks keep clear (of every crowd mark, the text so far,
   * each other) with the shortest leaders, a side that faces the source counting against it (its rays
   * come from there). Upper label to the upper target (beside the loupe), left label to the left target
   * (under or over it): no crossing. M caches the measured blocks. → { out, sum } or null
   */
  function loupePlan(set, kind, Lp, crowd, taken, M, u = null) {
    const specs = loupeLabels(kind).sort((a, b) => a.at[1] - b.at[1]);
    if (!specs.length) return { out: [], sum: 0 };
    const byX = specs.slice().sort((a, b) => a.at[0] - b.at[0]);
    const n = specs.length;
    let best = null;
    for (const side of Lp.sides) {
      const out = [];
      let sum = 0, ok = true;
      for (let i = 0; i < n && ok; i++) {
        const sp = specs[i], left = byX.indexOf(sp) === 0;
        const dy = n === 1 ? 0 : (i === 0 ? -0.34 : 0.4) * Lp.r, dyHi = n === 1 ? -0.3 * Lp.r : (i === 0 ? -0.7 : -0.08) * Lp.r;
        let x, y, anchor;
        if (side === 'right') { x = Lp.cx + Lp.r + 16; y = Lp.cy + dy; anchor = 'start'; }
        else if (side === 'rightHigh') { x = Lp.cx + Lp.r * 0.9 + 16; y = Lp.cy + dyHi; anchor = 'start'; }
        else if (side === 'left') { x = Lp.cx - Lp.r - 16; y = Lp.cy + dy; anchor = 'end'; }
        else {
          const j = n === 1 ? -1 : left ? 0 : 1;
          x = n === 1 ? Lp.cx : Lp.cx + (j === 0 ? -0.12 : 0.12) * Lp.r; anchor = n === 1 ? 'middle' : j === 0 ? 'end' : 'start';
          y = side === 'below' ? Lp.cy + Lp.r + 26 : Lp.cy - Lp.r - 30;
        }
        const key = `${sp.name}|${anchor}`;
        if (!M.has(key)) M.set(key, F.measureLabel(set, { x: 0, y: 0, name: sp.name, gloss: sp.gloss, anchor }));
        const box = shiftBox(M.get(key), x, y);
        if (!inField(box) || boxHits(box, crowd, crowdM()) || taken.some((t) => boxOver(box, t)) || out.some((o) => boxOver(box, o.box))) { ok = false; break; }
        const t = loupeTarget(Lp, sp, box), s0 = F.leaderFrom(box, t);
        sum += Math.hypot(t[0] - s0[0], t[1] - s0[1]);
        out.push({ ...sp, x, y, anchor, box, t });
      }
      if (!ok) continue;
      if (u) { const d = SIDE_DIR[side]; sum += Math.max(0, -(d[0] * u[0] + d[1] * u[1])) * 60; }
      if (!best || sum < best.sum) best = { out, sum };
    }
    return best;
  }
  /**
   * the loupe beside its source, so its rays stay short: places around the outermost cells it can
   * magnify, the nearest that keeps clear of the tumour, the venule, the HUD and the tags and whose
   * labels fit (a T cell hidden under it counts against it); else the layout's fixed places
   */
  function placeLoupe(set, kind, pts, crowd, taken, gm) {
    const P = LOUPES[E.L.name], f = E.G.field, fx1 = Math.min(f.x1 ?? E.L.w, E.L.w);
    const vpts = F.spline(E.G.vessel).pts, vw = E.G.vw;
    const M = new Map();
    const clearOfTumour = (c, m) => !pts.some((a) => within(a.x - c.cx, a.y - c.cy, c.r + (a.r || 6) + m));
    const okCircle = (c) => c.cx - c.r >= 6 && c.cx + c.r <= fx1 - 6 && c.cy - c.r >= f.y0 + 2 && c.cy + c.r <= f.y1 - 2
      && !vpts.some((q) => within(q[0] - c.cx, q[1] - c.cy, c.r + vw / 2 + 4))
      && !taken.some((b) => boxCircle(b, c, 6)) && clearOfTumour(c, 10 + gm);
    const tests = LOUPE_TESTS[kind] || [];
    const [mx, my] = tumourMid(), outer = (a) => Math.hypot(a.x - mx, a.y - my);
    const srcs = [];
    tests.forEach((test, ti) => {
      const list = agents.filter((a) => test(a) && !srcs.some(([b]) => b === a)).sort((p, q) => outer(q) - outer(p)).slice(0, 24);
      for (const a of list) srcs.push([a, ti]);
    });
    const cands = [];
    for (const r of [P[0].r, P[1].r]) for (const [s, ti] of srcs) for (const [ux, uy] of DIRS) for (const gap of [34, 46, 62, 84]) {
      cands.push({ c: { cx: s.x + ux * (r + gap), cy: s.y + uy * (r + gap), r }, u: [ux, uy], score: gap + ti * 80 + (r === P[0].r ? 0 : 24) });
    }
    cands.sort((p, q) => p.score - q.score);
    let best = null, tried = 0;
    for (const cd of cands) {
      if (best && cd.score >= best.score) break;
      if (!okCircle(cd.c)) continue;
      const Lp = { ...cd.c, sides: Object.keys(SIDE_DIR) };
      if (!pickLoupeSource(kind, Lp)) continue;
      const plan = loupePlan(set, kind, Lp, crowd, taken, M, cd.u);
      if (!plan) continue;
      const hidT = agents.reduce((n, a) => n + (a.grp === 't' && Math.hypot(a.x - Lp.cx, a.y - Lp.cy) < Lp.r + (a.r || 4) + 4 ? 1 : 0), 0);
      const score = cd.score + hidT * 40 + plan.sum * 0.25;
      if (!best || score < best.score) best = { Lp, plan, score };
      if (++tried >= 40) break;
    }
    if (best) { const lo = drawLoupe(set, kind, best.Lp, best.plan.out, taken); if (lo) return lo; }
    // the fixed places: first with labels; on phones, a loupe without them before none at all
    const fixedOk = (Lp) => clearOfTumour(Lp, 10) && !taken.some((b) => boxCircle(b, Lp, 6)) && pickLoupeSource(kind, Lp);
    for (const Lp of P) {
      if (!fixedOk(Lp)) continue;
      const plan = loupePlan(set, kind, Lp, crowd, taken, M);
      if (plan) { const lo = drawLoupe(set, kind, Lp, plan.out, taken); if (lo) return lo; }
    }
    if (E.L.name === 'compact') for (const Lp of P) if (fixedOk(Lp)) { const lo = drawLoupe(set, kind, Lp, [], taken); if (lo) return lo; }
    return null;
  }
  function drawLoupe(set, kind, Lp, placedL, taken) {
    const k = Lp.r / 108;
    // the source: one whose joining lines keep off the loupe's labels
    const avoid = placedL.map((L) => L.box);
    const src = pickLoupeSource(kind, Lp, avoid);
    if (!src) return null;
    const lp = F.loupe(set, { cx: Lp.cx, cy: Lp.cy, r: Lp.r, from: { x: src.x, y: src.y, r: 13 }, layout: E.L.name, k });
    const I = lp.inner;
    if (kind === 'easy' || kind === 'faint') {
      const v = kind === 'easy' ? 4 : 2;
      const cell = edCell(I, { x: kind === 'easy' ? 30 : 36, y: kind === 'easy' ? -16 : 10, r: 36, seed: 4, v });
      const [px, py, pn] = cell.edge(kind === 'easy' ? -150 : -122, 0.3);
      const tip = F.polar(px, py, 36 * 0.34 + 2 * 36 * 0.2, pn);
      const tc = F.polar(tip[0], tip[1], 23, pn);
      F.tCell(I, { x: tc[0], y: tc[1], r: 22, kind: 'cd8', state: 'activated', polarity: pn + 180 });
      // the contact; the activating "+" only where the T cell triggers (a faint cell is often missed)
      F.recognition(I, { x: tip[0] - 1, y: tip[1] + 1, r: 10, ang: -100, chip: kind === 'easy' });
      if (kind === 'easy') edCell(I, { x: 22, y: 62, r: 26, seed: 9, v: 0 });
      else edCell(I, { x: 26, y: 76, r: 24, seed: 9, v: 0 });
    } else if (kind === 'nothing') {
      edCell(I, { x: -28, y: 24, r: 30, seed: 9, v: 0 });
      edCell(I, { x: 34, y: 30, r: 27, seed: 2, v: 0 });
      F.tCell(I, { x: 4, y: -36, r: 19, kind: 'cd8', state: 'activated', polarity: 100 });
    } else if (kind === 'killed') {
      F.cancerCell(I, { x: 16, y: 18, r: 42, seed: 4, state: 'apoptotic' });
      F.tCell(I, { x: -44, y: -44, r: 22, kind: 'cd8', state: 'activated', polarity: -135 });
    }
    for (const L of placedL) {
      F.label(lp.labels, { x: L.x, y: L.y, name: L.name, gloss: L.gloss, anchor: L.anchor, fill: L.fill, to: [L.t] });
      taken.push(L.box);
    }
    // the loupe's picture is named too (one target per layout, moved here: the namer keeps every record)
    E.lpCircle.setAttribute('cx', F.fx(Lp.cx)); E.lpCircle.setAttribute('cy', F.fx(Lp.cy)); E.lpCircle.setAttribute('r', F.fx(Lp.r - 4));
    E.lpHit.style.display = '';
    const lines = [...lp.grp.querySelectorAll(':scope > line')], ring = lp.grp.querySelector(':scope > circle');
    return { lp, kind, src, lines, ring, at: Lp, avoid };
  }
  // the cells a loupe can magnify, by preference
  const LOUPE_TESTS = {
    easy: [(a) => a.grp === 'tumor' && a.cell.dots >= 3, (a) => a.grp === 'tumor' && a.cell.dots >= 1],
    faint: [(a) => a.grp === 'tumor' && a.cell.dots >= 1 && a.cell.dots <= 2, (a) => a.grp === 'tumor' && a.cell.dots >= 1],
    nothing: [(a) => a.grp === 'tumor' && a.cell.dots === 0],
    killed: [(a) => a.grp === 'dying', (a) => a.grp === 't'],
  };
  function pickLoupeSource(kind, Lp, avoid = []) {
    const far = (a) => Math.hypot(a.x - Lp.cx, a.y - Lp.cy) > Lp.r + 24;
    // the lines joining a source to the loupe must cross none of the loupe's labels, nor their leaders
    // (each label's region runs to the rim point facing it, where its leader enters)
    const zones = avoid.map((b) => {
      const ang = Math.atan2((b.y0 + b.y1) / 2 - Lp.cy, (b.x0 + b.x1) / 2 - Lp.cx), rx = Lp.cx + Math.cos(ang) * Lp.r, ry = Lp.cy + Math.sin(ang) * Lp.r;
      return { x0: Math.min(b.x0, rx) - 4, y0: Math.min(b.y0, ry) - 4, x1: Math.max(b.x1, rx) + 4, y1: Math.max(b.y1, ry) + 4 };
    });
    const clearOf = (a) => F.tangents(a.x, a.y, 13, Lp.cx, Lp.cy, Lp.r).every((t) => {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, x = t[0][0] + (t[1][0] - t[0][0]) * u, y = t[0][1] + (t[1][1] - t[0][1]) * u;
        if (zones.some((z) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1)) return false;
      }
      return true;
    });
    const tests = LOUPE_TESTS[kind] || [];
    // with nothing to avoid every candidate is clear: the nearest of the first kind there is (the first
    // in the crowd's order among equals, as the sort below keeps it), found without sorting every kind
    if (!zones.length) {
      for (const test of tests) {
        let best = null, bd = Infinity;
        for (const a of agents) {
          if (!test(a) || !far(a)) continue;
          const d = Math.hypot(a.x - Lp.cx, a.y - Lp.cy);
          if (d < bd) { bd = d; best = a; }
        }
        if (best) return best;
      }
      return null;
    }
    // by preference: the first kind with a clear candidate, else the nearest of the first kind there is
    const lists = tests.map((test) => agents.filter((a) => test(a) && far(a)).map((a) => [Math.hypot(a.x - Lp.cx, a.y - Lp.cy), a]).sort((p, q) => p[0] - q[0]).map(([, a]) => a));
    for (const L of lists) { const a = L.find(clearOf); if (a) return a; }
    for (const L of lists) if (L.length) return L[0];
    return null;
  }
  /** each frame: leaders follow their cells, the loupe's source ring follows its cell (re-picked if gone) */
  function trackAnnotations() {
    if (!E || !run) return;
    // a transplant of an unedited tumour that grew: none of the 40 was hidden, so its hidden cells are new
    const key = situation() === 'txGrew' && run.source?.unedited ? 'txGrewNew' : situation();
    const now = performance.now();
    let tick = false;
    if (key !== annKey) { annKey = key; annCheckT = now; buildAnnotations(key); }
    else if (now - annCheckT > 400) { annCheckT = now; tick = true; if (annClash()) buildAnnotations(key); }
    if (!ann) return;
    // places were chosen clear of every crowd cell; once a run stops (a pause, an end), check once that no
    // T cell has since walked under a label, and place again if one has
    const still = !run.playing || run.ended;
    if (!still) ann.stillOk = false;
    else if (!ann.stillOk) { ann.stillOk = true; if (annClash(true)) { annCheckT = now; buildAnnotations(key); } }
    for (const L of ann.labels) {
      // a target that is gone, or no longer what the label says (a division that ended, a body faded), is re-picked
      // with the same clear-leader test as at first; with none, the label hides until there is one
      // so is one whose cell has walked off: its leader grown long, or crossing another (checked every 400 ms)
      const Ls = LAB[L.id];
      const others = () => ann.labels.filter((o) => o !== L).map((o) => { const q = o.last || rimOf(o.tgt, o.at); return [F.leaderFrom(o.box, q), q]; });
      const gone = !L.tgt.fixed && (!agents.includes(L.tgt) || (Ls.ok && !Ls.ok(L.tgt)));
      let strayed = false;
      if (!gone && tick && !L.tgt.fixed) {
        const q = rimOf(L.tgt, L.at), s0 = F.leaderFrom(L.box, q);
        strayed = Math.hypot(q[0] - s0[0], q[1] - s0[1]) > Math.max(60, 2 * L.len0) || [...others(), ...ann.rays].some(([a, b]) => segsCross(s0, q, a, b));
      }
      if (gone || strayed) {
        const n = clearPick(Ls, L.box, still ? crowdPts() : tumourPts(), [...ann.fixed, ...ann.boxes.filter((b) => b !== L.box)], [...others(), ...ann.rays]);
        if (n) { L.tgt = n; L.last = null; } else if (gone) { L.lab.grp.setAttribute('display', 'none'); continue; }
      }
      if (L.lab.grp.getAttribute('display') === 'none') L.lab.grp.removeAttribute('display');
      const p = rimOf(L.tgt, L.at);
      if (p && (Math.abs(p[0] - (L.last?.[0] ?? -1)) > 0.3 || Math.abs(p[1] - (L.last?.[1] ?? -1)) > 0.3)) { L.lab.retarget(p); L.last = p; }
    }
    const lo = ann.loupe;
    if (lo) {
      if (!agents.includes(lo.src)) { const n = pickLoupeSource(lo.kind, lo.at, lo.avoid); if (n) lo.src = n; }
      const s = lo.src, Lp = lo.at, r = 13;
      if (lo.ring) { lo.ring.setAttribute('cx', F.fx(s.x)); lo.ring.setAttribute('cy', F.fx(s.y)); }
      const tg = F.tangents(s.x, s.y, r, Lp.cx, Lp.cy, Lp.r);
      lo.lines.forEach((ln, i) => {
        const t = tg[i];
        if (!t) { ln.setAttribute('opacity', 0); return; }
        ln.setAttribute('opacity', 0.7);
        ln.setAttribute('x1', F.fx(t[0][0])); ln.setAttribute('y1', F.fx(t[0][1])); ln.setAttribute('x2', F.fx(t[1][0])); ln.setAttribute('y2', F.fx(t[1][1]));
      });
    }
  }
  /** tissue cells under any text in the patch give way (the audit does not see the canvas) */
  function keepTissueClear() {
    const boxes = [];
    const inv = E.root.getScreenCTM()?.inverse();
    const push = (node) => {
      if (!node) return;
      for (const t of node.querySelectorAll('text')) {
        let b; try { b = t.getBBox(); } catch { continue; }
        if (!b.width) continue;
        const m = inv && t.getScreenCTM() ? inv.multiply(t.getScreenCTM()) : null;
        const k = m ? m.a : 1, ox = m ? m.e : 0, oy = m ? m.f : 0;
        boxes.push([b.x * k + ox - 6, b.y * k + oy - 4, (b.x + b.width) * k + ox + 6, (b.y + b.height) * k + oy + 4]);
      }
    };
    push(E.annG); push(E.bannerG); push(E.hudG);
    // the stage tags (HTML in the stage's corner) too
    for (const b of tagBoxes()) boxes.push([b.x0 - 6, b.y0 - 4, b.x1 + 6, b.y1 + 6]);
    const lo = ann?.loupe?.at;
    for (const a of tissue) {
      const r = a.r * 0.9;
      a.ko = boxes.some((b) => a.x + r > b[0] && a.x - r < b[2] && a.y + r > b[1] && a.y - r < b[3]) || !!(lo && Math.hypot(a.x - lo.cx, a.y - lo.cy) < lo.r + r * 0.2);
    }
  }

  // ---------------------------------------------------------------- readouts, all at once
  function updateAll(instant = false) {
    if (!run || !E) return;
    drawChart();
    const st = run.sim.stats();
    setWho(st.n, st.N);
    setTally();
    setGrid();
    E.clock.set(hudValue());
    const c = TXT.count(st.N);
    if (E.count.textContent !== c) E.count.textContent = c;
    if (instant) trackAnnotations();
  }
  function hudValue() {
    if (run.kind === 'transplant') return run.outcome === 'rejected' ? TXT.hud.txRej : run.outcome === 'grew' ? TXT.hud.txGrew : TXT.hud.tx;
    if (run.sim.cells.length === 0) return TXT.hud.eliminated;
    if (run.level0 === 'off') return TXT.hud.off;
    if (run.det.frozen && run.toggled) return run.sim.pressure === 'off' ? TXT.hud.removed : TXT.hud.on;
    if (!run.started) return TXT.hud.ready;
    return TXT.hud[run.det.phase];
  }

  // ---------------------------------------------------------------- naming over the crowd (local; see kit requests)
  const GROUPS = {
    tumor: { kind: 'imed-tumor', test: (a) => a.grp === 'tumor' },
    t: { kind: 'imed-t', test: (a) => a.grp === 't' && (a.alpha ?? 1) > 0.35 },
    dying: { kind: 'imed-dying', test: (a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.35 },
    tissue: { kind: 'imed-tissue', test: (a) => a.grp === 'tissue' && (a.alpha ?? 1) > 0.35 },
  };
  let proxies = {};
  function nameOfAgent(a) {
    if (!a) return ['', ''];
    if (a.grp === 'tumor') {
      const n = a.cell.dots;
      if (a.div) return NAME.dividing(n);
      return n === 0 ? NAME.hidden : n >= 3 ? NAME.easy(n) : NAME.faint(n);
    }
    if (a.grp === 't') return a.tc?.leaving ? NAME.tLeaving : NAME.t;
    if (a.grp === 'dying') return NAME.dying;
    return NAME.tissue;
  }
  const fillOf = (a) => (a?.grp === 't' ? F.tone('cd8').text : a?.grp === 'tissue' ? F.tone('healthy').text : F.tone('cancer').text);
  function makeProxies() {
    proxies = {};
    for (const [k, Gp] of Object.entries(GROUPS)) {
      const pg = g(E.proxyG, { class: 'imed-proxy', 'pointer-events': 'none' });
      el('circle', { r: 6, fill: 'none' }, pg);
      const P = { g: pg, key: k, agent: null };
      P.rec = names.add(pg, {
        kind: Gp.kind, name: () => nameOfAgent(P.agent)[0], gloss: () => nameOfAgent(P.agent)[1], fill: fillOf(null),
        at: () => (P.agent ? [P.agent.x, P.agent.y, Math.max(5, (P.agent.r || 6) * (P.agent.scale ?? 1))] : [0, 0, 6]),
      });
      pg.querySelector('.fk-hitpad')?.setAttribute('pointer-events', 'none');
      proxies[k] = P;
    }
  }
  function placeProxies() {
    for (const P of Object.values(proxies)) {
      // the first one shown: top-most, and not under the loupe's paper
      const lo = ann?.loupe?.at;
      const seen = (a) => !lo || Math.hypot(a.x - lo.cx, a.y - lo.cy) > lo.r + (a.r || 6);
      const first = agents.filter((a) => GROUPS[P.key].test(a) && seen(a)).sort((a, b) => a.y - b.y || a.x - b.x)[0] || null;
      if (!P.agent || !agents.includes(P.agent) || !seen(P.agent)) P.agent = first;
      P.g.style.display = P.agent ? '' : 'none';
      if (P.agent) P.g.setAttribute('transform', `translate(${F.fx(P.agent.x)} ${F.fx(P.agent.y)})`);
      P.rec.fill = fillOf(P.agent);
    }
  }
  function showAgent(a, opt) {
    const k = Object.keys(GROUPS).find((key) => GROUPS[key].test(a));
    const P = k && proxies[k];
    if (!P) return;
    P.agent = a;
    P.g.style.display = '';
    P.g.setAttribute('transform', `translate(${F.fx(a.x)} ${F.fx(a.y)})`);
    P.rec.fill = fillOf(a);
    names.show(P.rec, opt);
  }
  const proxyCurrent = () => Object.values(proxies).find((P) => P.rec === names.current) || null;
  let hoverA = null, pinnedA = null, downPre = null, downAt = null;
  function bindNaming(root) {
    const hitAt = (e) => {
      if (!cr) return null;
      const a = cr.hit(...cr.at(e));
      return a && a.grp && a.grp !== 'none' ? a : null;
    };
    ctx.on(root, 'pointerdown', (e) => { downAt = [e.clientX, e.clientY]; downPre = proxyCurrent() ? pinnedA : null; }, { capture: true });
    ctx.on(root, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      if (e.target.closest?.('[data-fk-name]') && !e.target.closest('.imed-proxy')) return;
      const a = hitAt(e);
      root.style.cursor = a ? 'pointer' : '';
      if (names.current && !proxyCurrent()) return;
      if (pinnedA && proxyCurrent()) return;
      if (a && a !== hoverA) { hoverA = a; showAgent(a, {}); }
      else if (!a && hoverA) { hoverA = null; if (proxyCurrent()) names.hide(); }
    });
    ctx.on(root, 'pointerleave', () => { if (hoverA && !pinnedA && proxyCurrent()) names.hide(); hoverA = null; });
    ctx.on(root, 'click', (e) => {
      const named = e.target.closest?.('[data-fk-name]');
      if (named && !named.classList.contains('imed-proxy')) return;
      if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;
      const a = hitAt(e);
      if (!a) { pinnedA = null; return; }
      if (downPre === a) { pinnedA = null; if (proxyCurrent()) names.hide(); return; }
      pinnedA = a; hoverA = a;
      showAgent(a, { pin: true, say: true });
    });
    ctx.on(root, 'keydown', (e) => {
      const pg = e.target.closest?.('.imed-proxy');
      if (!pg) return;
      const P = Object.values(proxies).find((q) => q.g === pg);
      if (!P) return;
      if (e.key === 'Enter' || e.key === ' ') { pinnedA = names.current === P.rec ? P.agent : null; return; }
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (!dir || !P.agent) return;
      let best = null, bs = Infinity;
      for (const b of agents) {
        if (b === P.agent || !GROUPS[P.key].test(b)) continue;
        const dx = b.x - P.agent.x, dy = b.y - P.agent.y, d = Math.hypot(dx, dy);
        if (!d) continue;
        const cos = (dx * dir[0] + dy * dir[1]) / d;
        if (cos < 0.5) continue;
        const sc = d * (2 - cos);
        if (sc < bs) { bs = sc; best = b; }
      }
      if (!best) return;
      e.preventDefault();
      pinnedA = null;
      showAgent(best, { say: true });
    });
  }

  // ---------------------------------------------------------------- the stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS, names, draw,
    onLayout: () => { names.hide(); cr?.wake(); names.sync(); },
  });
  bindNaming(st.root);

  // ---------------------------------------------------------------- controls (the live figure's)
  const playLabels = { play: 'Play guided run', pause: 'Pause' };
  let playBtn = null;
  if (!RM()) {
    playBtn = ctx.ui.playPause({ playing: false, labels: playLabels, onChange: (on) => onPlay(on) });
    playBtn.el.classList.add('btn--primary');
  }
  const snapSeg = ctx.ui.segmented({
    label: RM() ? 'Guided run' : 'Jump to phase', hideLabel: !RM(), value: RM() ? null : 0,
    options: [{ value: 0, label: 'Elimination' }, { value: 1, label: 'Equilibrium' }, { value: 2, label: 'Escape' }],
    onChange: (v) => (RM() ? showSnapshot(v) : jumpToPhase(v)),
  });
  if (!RM()) ctx.ui.segmented({ label: 'Speed', value: speed, options: SPEEDS.map((v) => ({ value: v, label: `${v}×` })), onChange: (v) => { speed = v; } });
  const pressureSeg = ctx.ui.segmented({ label: 'Immune pressure', value: 'on', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }], onChange: (v) => onPressure(v) });
  const transplantBtn = ctx.ui.button({ label: 'Transplant test', icon: 'arrowRight', onClick: () => startTransplant() });
  transplantBtn.el.classList.add('imed-transplant', 'is-hidden');
  let transplantShown = false;
  function showTransplantButton(on) {
    if (on === transplantShown) return;
    transplantShown = on;
    transplantBtn.el.classList.toggle('is-hidden', !on);
    transplantBtn.el.classList.toggle('is-fresh', on);
  }
  ctx.ui.spacer();
  const moreWrap = ctx.h('div', { class: 'imed-more' });
  ctx.controls.append(moreWrap);
  const moreBtn = ctx.ui.button({ label: 'More', icon: 'chevronDown', variant: 'ghost', parent: moreWrap, onClick: () => toggleMenu() });
  const panelId = ctx.uid('more');
  moreBtn.el.setAttribute('aria-expanded', 'false');
  moreBtn.el.setAttribute('aria-controls', panelId);
  const panel = ctx.h('div', { class: 'imed-more__panel', id: panelId, hidden: true, role: 'group', 'aria-label': 'More options' });
  moreWrap.append(panel);
  if (!RM()) {
    ctx.ui.button({ label: 'New random tumor', icon: 'reset', variant: 'ghost', parent: panel, onClick: () => { toggleMenu(false); freshRun({ kind: 'free', seed: 100 + Math.floor(Math.random() * 1e6) }); } });
    ctx.ui.button({ label: 'Replay', icon: 'replay', variant: 'ghost', parent: panel, onClick: () => { toggleMenu(false); replay(); } });
  }
  ctx.ui.toggle({ label: 'Strong immune pressure', checked: false, parent: panel, onChange: (on) => onStrong(on) });
  /** no option chosen (the control does not describe this run); the first option stays a Tab stop */
  function clearSeg(seg) {
    seg.set(null);
    const b = seg.el.querySelector('.segmented__opt');
    if (b) b.tabIndex = 0;
  }
  function toggleMenu(force) {
    const open = force ?? panel.hidden;
    panel.hidden = !open;
    moreBtn.el.setAttribute('aria-expanded', String(open));
  }
  ctx.on(document, 'pointerdown', (e) => { if (!panel.hidden && !moreWrap.contains(e.target)) toggleMenu(false); });
  ctx.on(moreWrap, 'keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { toggleMenu(false); moreBtn.el.focus(); } });

  function syncPlay() {
    if (!playBtn) return;
    const playing = !!(run && run.playing && !run.ended);
    playLabels.play = run && run.started && !run.ended ? 'Resume' : 'Play guided run';
    playBtn.set(playing);
  }
  function onPlay(on) {
    if (on) {
      if (!run || run.ended || (run.kind === 'transplant' && run.outcome)) freshRun({ kind: 'guided' });
      else start();
    } else {
      if (run) run.playing = false;
      ctx.announce('Simulation paused');
      syncPlay();
      wake();
    }
  }
  function start() {
    if (!run) return;
    if (!run.started) {
      run.started = true;
      if (run.kind !== 'transplant') setHint(run.level0 === 'off' ? TXT.hints.off : TXT.hints.start);
    }
    run.playing = true;
    updateAll();
    syncPlay();
    wake();
  }
  function wake() { if (!cr) return; if (RM()) { syncAgents(); settleEmphasis(null); trackAnnotations(); cr.draw(); } else cr.wake(); }
  function freshRun(opts) {
    newRun(opts);
    showTransplantButton(false);
    if (RM()) { computeTo(opts.until ?? null); return; }
    start();
  }
  function replay() {
    if (!run) return freshRun({ kind: 'guided' });
    if (run.kind === 'transplant') return tryAgain();
    freshRun({ kind: run.kind, seed: run.seed });
  }
  function onPressure(v) {
    pressure = v;
    if (RM()) {
      if (v === 'off') { newRun({ kind: 'free', seed: GUIDED_OFF[compactNow() ? 'compact' : 'wide'] }); computeTo('cap'); setHint(TXT.hints.offGrown); }
      else { snapSeg.set(2); showSnapshot(2); }
      return;
    }
    if (run && !run.started && run.kind !== 'transplant') { newRun({ kind: 'guided' }); wake(); return; }
    if (!run || run.ended || run.kind === 'transplant') { freshRun({ kind: 'guided' }); return; }
    applyPressureLive();
  }
  function onStrong(on) {
    strong = on;
    if (on && pressure === 'off') { pressure = 'on'; if (run?.kind !== 'transplant') pressureSeg.set('on'); }
    if (RM()) { onPressure(pressure); return; }
    if (run && !run.started && run.kind !== 'transplant') { newRun({ kind: run.kind, seed: run.seed }); wake(); return; }
    if (!run || run.ended || run.kind === 'transplant') return;
    applyPressureLive();
  }
  function applyPressureLive() {
    const sim = run.sim, lvl = levelOf(), prev = sim.pressure;
    if (lvl === prev) return;
    sim.setPressure(lvl);
    run.toggled = true;
    if (lvl === 'off') {
      if (run.det.phase === 'equilibrium' && !run.det.frozen) run.offDuringEq = run.det.smooth;
      run.det.freeze(sim.t);
      clearSeg(snapSeg);                       // phases are no longer detected
      run.noT.push({ t0: sim.t, t1: null });
      ctx.announce('T cells removed');
    } else if (prev === 'off') {
      const open = run.noT[run.noT.length - 1];
      if (open && open.t1 == null) open.t1 = sim.t;
      ctx.announce('T cells return');
    }
    run.dirty = true;
    if (!run.playing && !run.ended) start();
    updateAll();
    wake();
  }

  // ---------------------------------------------------------------- transplant test
  let lastSource = null;
  function startTransplant(src) {
    const source = src || snapshotSource();
    if (!source || !source.vs.length) return;
    lastSource = source;
    const R = rng(source.seed + source.tries * 7919);
    const pool = source.vs.slice(), pick = [];
    for (let i = 0; i < 40 && pool.length; i++) pick.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    newRun({ kind: 'transplant', seed: 9000 + source.seed + source.tries * 31, seedCells: pick, source });
    showTransplantButton(false);
    if (source.edited) setCaption(3);
    else setHint(TXT.hints.tx);
    ctx.announce('Transplant test started');
    if (RM()) { computeTo('transplant'); return; }
    start();
  }
  function snapshotSource() {
    if (!run || !run.sim.cells.length) return null;
    const vs = run.sim.cells.map((c) => c.v);
    const meanV = vs.reduce((a, b) => a + b, 0) / vs.length;
    const neverPressured = run.level0 === 'off' && run.noT.length === 1 && run.noT[0].t1 == null;
    return { vs, meanV, edited: meanV < 0.3, unedited: neverPressured && meanV >= 0.3, seed: Math.floor(Math.random() * 1e6), tries: 0 };
  }
  function tryAgain() {
    if (!lastSource) return;
    lastSource.tries++;
    startTransplant(lastSource);
  }

  // ---------------------------------------------------------------- reduced motion: computed stills
  function computeTo(until) {
    const sim = run.sim, det = run.det;
    let guard = 0;
    const stopAt = {
      0: () => sim.kills > 0 && (det.smooth <= 0.8 * PARAMS.N0 || sim.t >= 7 || det.phase !== 'elimination'),
      1: () => det.phase === 'equilibrium' && sim.t >= (det.bands[1]?.t0 ?? 0) + 8,
      2: () => det.phase === 'escape' && sim.cells.length >= 0.6 * run.wk.K,
      cap: () => run.ended,
      transplant: () => run.ended || !!run.outcome,
    }[until] || (() => run.ended);
    run.started = true;
    while (!stopAt() && !run.ended && guard++ < 60 * 240) simStep(1 / 60);
    run.dirty = false;
    coverTissue();
    syncAgents();
    updateAll(true);
    wake();
  }
  function jumpToPhase(i) {
    showSnapshot(i);
    snapSeg.set(i);
    if (!run.ended) start();
  }
  function showSnapshot(i) {
    if (pressure === 'off') { pressure = 'on'; pressureSeg.set('on'); }
    newRun({ kind: 'guided' });
    computeTo(i);
    if (i === 0) setCaption(0);
    if (run.sim.cells.length > 100 || (i === 2 && run.sim.cells.length)) showTransplantButton(true);   // not after an elimination
  }

  // ---------------------------------------------------------------- start
  let lastCmp = compactNow();
  ctx.onResize(() => {
    const cmp = compactNow();
    if (cmp !== lastCmp && run && !run.started) { newRun({ kind: run.kind, seed: run.kind === 'guided' ? undefined : run.seed }); wake(); }
    lastCmp = cmp;
  });
  newRun({ kind: 'guided' });
  if (RM()) { showSnapshot(0); snapSeg.set(0); }
  else { setHint(TXT.hints.ready); updateAll(true); wake(); }
  names.sync();

  if (/[?&]imed-debug/.test(location.search)) fig.__imed = { get run() { return run; }, get cr() { return cr; }, names, fast(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n && !run.ended; i++) simStep(1 / 60); updateAll(true); wake(); }, start, startTransplant, setSpeed: (v) => { speed = v; } };

  return {
    destroy() { if (run) run.playing = false; cr?.destroy(); names.hide(); },
  };
}

/** Bold a short lead phrase ("Elimination.") without changing the writer's words. */
function boldLead(html) {
  const m = /^([A-Z][^.<]{0,24}?\.)(\s)/.exec(html);
  if (!m || m[1].split(/\s+/).length > 3) return html;
  return `<b>${m[1]}</b>${html.slice(m[1].length)}`;
}
