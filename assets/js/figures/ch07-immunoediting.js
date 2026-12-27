// ch07-immunoediting · Figure 7.2 "Selection under immune pressure", on the Focus kit (assets/js/focus/).
//
// A seeded agent simulation of a varied tumour under killer T-cell pressure, seen through a camera: while the tumour is
// small it fills the field, its cells large enough to count their pins, and the camera draws back as it grows (aim,
// tendCam; a still or a new run is a cut). The crowd is the kit's canvas crowd(), given the world's units; the tissue
// under it (weave) is painted by the module on a canvas of its own, since it moves with the camera; the venule, drawn to
// the same scale, keeps its outer wall at the field's left edge: T cells come into view as they leave it. A column counts the outcome: the
// tumour's size over time (shared/chart.js, on the plate), "Who is left?" meters with the key to the pins, and the kills
// against the new cells. A loupe goes one step closer, to a T cell's receptor and what it finds: there a neoantigen is grey with its
// one changed residue red (the kit's mutPin). In the crowd, too small for that, each tumour cell shows
// its visibility as 0–4 MHC class I pins with a red cap (the kit's hot mhcPin); a hidden cell shows none (no MHC
// at all, FIGURE-AUDIT §4 rule 3), much deeper in tone and hatched in its cytoplasm (rule 15). Killer T cells touch
// cells (drawn, they go round a cell and never over it: dock) and trigger with a chance that rises with the pins; a
// triggered T cell kills (the cell shrinks and fades, rule 6, crowd scale; the recognition ring of rule 5 marks the
// contact) and holds back division near it for a while (IFN-γ-like cytostasis); a miss is a contact that fails to
// trigger, so it does neither and has no ring. Cells never change their own pins: daughters inherit them with
// small drift and a rare large loss, 0 pins is absorbing (lost MHC or neoantigens do not come back),
// and selection does the rest. Elimination, equilibrium and escape emerge from that; nothing is
// scripted. The transplant test moves 40 living cells into a fresh mouse.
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
// in 140) is hidden already. The recipient mouse has the T-cell count of the "Strong" setting and is
// called a fresh one, not a strong one. The loupe shows no kind of cell that the tally says is absent.
// A transplant is a contest: kills of the many easy-to-spot cells of an unedited tumour draw in more
// T cells, which then clear the faint ones in about half the samples without a hidden cell; a hidden
// cell is never killed, so a sample holding one always grows. Over many unedited tumours about 40% of
// transplants are rejected, as in 2001.
//
// The model (createSim, phaseDetector) is DOM-free and exported so it can be tuned headlessly
// (tools/out/batch3/ch07-immunoediting/). Drawn below from the kit's parts: edBody and edPins (a tumour cell,
// alive or dividing, and its 0–4 neoantigen pins), killer (the lens's T cell with its receptors), lensArt (the lens's
// pictures) and weave (the tissue's cells).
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
  spawnGap: 0.15, exit: 16,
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
      if (a.alpha < 1) a.alpha = Math.min(1, a.alpha + dt / 0.6);
      a.act *= Math.exp(-dt / p.actTau);
      for (const [id, exp] of a.mem) if (exp < t) a.mem.delete(id);
      if (a.pause > 0) { a.pause -= dt; continue; }
      if (a.leaving) {
        // it crawls away from the tumour until it is out of the patch
        const out = Math.atan2(a.y - sim.my, a.x - sim.mx);
        walk(a, dt, { speed: p.tSpeed * 1.25, turn: p.turn * 0.6, bias: () => out });
        if (a.x < -p.exit || a.x > W + p.exit || a.y < -p.exit || a.y > W + p.exit) tcells.splice(i, 1);
        continue;
      }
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

/**
 * The tumour as it is drawn. In the model the cells of a young one stand as far apart as the killing has left them;
 * drawn, they close up toward their middle until they touch (ox, oy: how far each is moved, in the world's units), less
 * and less as the tumour grows and packs itself. At every size they are kept from lying on one another. The model
 * never reads it.
 */
export function gather(cells, dt) {
  const n = cells.length, young = clamp((170 - n) / 90, 0, 1), pull = GATHER.pull * young, apart = GATHER.packed + (GATHER.apart - GATHER.packed) * young, k = Math.min(1, dt * GATHER.back);
  let mx = 0, my = 0;
  for (const c of cells) { c.ox ??= 0; c.oy ??= 0; mx += (c.x + c.ox) / n; my += (c.y + c.oy) / n; }
  for (const c of cells) { c.ox += (mx - c.x - c.ox) * pull * dt - c.ox * k; c.oy += (my - c.y - c.oy) * pull * dt - c.oy * k; }
  // the pairs near enough to touch, from a grid of the places they stand at
  const W = 40, at = (v) => clamp(Math.floor(v / 13) + 4, 1, W - 2), boxes = new Map(), pairs = [];
  cells.forEach((c, i) => {
    const u = at(c.x + c.ox), v = at(c.y + c.oy), by = [];
    for (let q = v - 1; q <= v + 1; q++) for (let p = u - 1; p <= u + 1; p++) { const b = boxes.get(q * W + p); if (b) by.push(...b); }
    for (const j of by.sort((p, q) => p - q)) pairs.push(c, cells[j]);
    const b = boxes.get(v * W + u);
    if (b) b.push(i); else boxes.set(v * W + u, [i]);
  });
  for (let it = 0; it < 2; it++) for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i + 1], dx = a.x + a.ox - b.x - b.ox, dy = a.y + a.oy - b.y - b.oy, d2 = dx * dx + dy * dy;
    if (d2 >= apart ** 2) continue;
    const d = Math.sqrt(d2) || 0.01, q = ((apart - d) / d) * 0.25;
    a.ox += dx * q; a.oy += dy * q; b.ox -= dx * q; b.oy -= dy * q;
  }
}
const GATHER = { pull: 0.6, back: 0.4, apart: 12.4, packed: 11.9 };
/** how far a T cell at (x, y) is moved with the cells about it, so that it stands by the same cell in the picture as in the model → [dx, dy] */
export function drift(cells, x, y) {
  let w = 0, ox = 0, oy = 0, near = Infinity;
  for (const c of cells) {
    const d2 = (c.x - x) ** 2 + (c.y - y) ** 2;
    if (d2 < near) near = d2;
    const u = 1 / (d2 + 20) ** 1.5;
    w += u; ox += u * (c.ox || 0); oy += u * (c.oy || 0);
  }
  const k = w ? clamp(1.7 - Math.sqrt(near) / 40, 0, 1) / w : 0;
  return [ox * k, oy * k];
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
  host: 'Moved into a fresh mouse with a working immune system.',
  hostShort: ['Moved into a fresh mouse', 'with a working immune system.'],
  legend: ['Red-tipped pins: neoantigens on MHC class I.', 'More pins, easier for T cells to spot.'],
  foot: '“Hidden” stands for several real changes: fewer neoantigens, or loss of MHC class I. NK cells, which can kill cells that lose MHC class I, are not shown.',
  chart: 'Tumor cells over time', chartTx: 'Tumor cells in the new host', xTitle: 'time → (in people, often years)', xTitleTx: 'time → (in mice, weeks)',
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
const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 848 }, compact: { w: 328, h: 1010 } };
// The world is the model's 400 × 400. field: the patch of tissue on the stage (x1 null: to the plate's edge). zoom: the
// camera's scales, px per world unit, the closest first; room: where the tumour may stand; box: the size at which the
// camera draws back from the last but one (fill: and from the closer ones, at less of it, so that a tumour that has
// grown fills more of the field); vessel: the venule's course, whose outer wall stands vw / 2 to its right; at: the tumour's middle while there is room over it for a loupe of radius lens; side: the side of
// the field it stands on when there is not (the loupe takes the other upper corner).
const GEO = {
  desktop: {
    zoom: [4, 3.2, 2.6, 2.15, 1.8], room: { x0: 64, y0: 66, x1: 760, y1: 708 }, box: [600, 590], at: [404, 396], lens: 90, side: -1,
    field: { x1: 772, y0: 46, y1: 716, bottom: 740 }, vessel: [[-70, 92], [14, 140], [36, 300], [34, 520], [20, 740]], vw: 30,
    hud: [24, 30], pin: 1,
    chart: { x: 792, y: 64, w: 336, top: 112, bot: 262 }, who: { x: 792, y: 322, w: 336, rowH: 38 }, tally: { x: 792, y: 528, w: 336 },
    foot: { x: 792, y: 652, w: 336, chars: 56 },
    banner: { cx: 410, cy: 648 },
  },
  tablet: {
    zoom: [3.5, 2.8, 2.25, 1.85, 1.55, 1.3], room: { x0: 44, y0: 58, x1: 588, y1: 496 }, box: [490, 402], at: [316, 290], lens: 72, side: -1,
    field: { x1: null, y0: 44, y1: 502, bottom: 508 }, vessel: [[-46, 84], [10, 138], [20, 270], [12, 400], [-40, 506]], vw: 24,
    hud: [16, 28], pin: 1,
    chart: { x: 16, y: 532, w: 280, top: 580, bot: 716 }, who: { x: 322, y: 532, w: 262, rowH: 34 }, tally: { x: 322, y: 720, w: 262 },
    foot: { x: 16, y: 778, w: 280, chars: 46 },
    banner: { cx: 316, cy: 456 },
  },
  compact: {
    zoom: [2.7, 2.15, 1.72, 1.38, 1.12, 0.92], room: { x0: 16, y0: 58, x1: 317, y1: 410 }, box: [300, 350], at: [176, 270], lens: 52, side: 1,
    field: { x1: null, y0: 50, y1: 416, bottom: 422 }, vessel: [[-33, 66], [2, 116], [5, 230], [0, 340], [-30, 420]], vw: 18,
    hud: [12, 24], pin: 1.15,
    chart: { x: 12, y: 444, w: 304, top: 484, bot: 600 }, who: { x: 12, y: 650, w: 304, rowH: 33 }, tally: { x: 12, y: 838, w: 304 },
    foot: { x: 12, y: 948, w: 304, chars: 48 },
    banner: { cx: 164, cy: 376 },
  },
};
// in the world's units: a tumour cell, a T cell (its outline: about two thirds of a tumour cell), how far a pin reaches,
// the pitch of the tissue's cells, the venule's width and a red cell's radius (its face about 0.7 as wide as a T cell)
const SIZE = { c: 5.9, t: 4.2, pin: 3.2, tis: 14, vessel: 17, red: 3 };
const fill = (i, n) => 0.8 + (0.2 * i) / Math.max(1, n - 2);
// the guided run's seeds (tools/out/batch3/ch07-immunoediting/fix/). On: a clear fall, a plateau held by killing (kills ≈
// new cells) and an escape. Strong: the tumour is cleared, as about 6 in 10 are at either size, in the same run at every
// width. Off: a tumour whose 40-cell transplants are rejected about half the time
const GUIDED = { on: { wide: 69, compact: 274 }, strong: { wide: 69, compact: 69 }, off: { wide: 16, compact: 32 } };
const SPEEDS = [1, 2, 4];
const DIV_SEEDS = [119, 269, 313, 290];      // cancerCell('dividing') seeds whose axes lie at 0°, 45°, 90°, 135°
const DIV_T = 0.5;                           // s (sim): a division is drawn this long
const DIE_T = 1.1;                           // s (sim): a killed cell shrinks, and fades at the end
const CAM_T = 1.1;                           // s: the camera draws back

// ====================================================================== parts (of the kit's cells and pins)
// where a cell's pins stand (screen degrees), by its number of pins and its look: spread unevenly round it
const PIN_AT = {
  1: [[-70], [-130], [20], [-20], [-165], [-100]],
  2: [[-140, -30], [-95, 25], [-170, -60], [-120, 40], [-60, 150], [-20, -110]],
  3: [[-150, -80, -5], [-120, -50, 35], [175, -110, -35], [-160, -65, 20], [-90, -20, 160], [-135, -40, 60]],
  4: [[-160, -100, -40, 20], [-130, -70, -10, 170], [-175, -115, -50, 35], [-145, -85, -20, 50], [-165, -90, -35, 40], [-120, -55, 5, 155]],
};
const KEY_AT = { 2: [-118, -20], 3: [-158, -92, -24], 4: [172, -132, -80, -26] };   // on a cell in the column, clear of its name
const SEEDS = [1, 2, 3, 4, 5, 6];
// a hidden cell's tone: the same plum, deep enough to tell the cell by value alone. Its cytoplasm is darkened (dL) and
// washed with the nucleus's plum (wash: how much), which keeps it from going grey
const HIDDEN = { dL: -0.13 }, WASH = 0.27;
const washed = (hex) => F.mix(hex, F.CELL.cancer.nuc.base, WASH);
/** the crowd's line: a dark tone of the cell's own hue, fine enough that packed cells do not go black */
const lineOf = (entity, emph, k = 0.55) => { const { deep, core } = F.quiet(F.cellSet(entity).nuc, emph); return F.mix(deep, core, k); };
const CROWD_LW = 1;
/** a T cell's body: a step deeper than the kit's, so that it parts from a faint tumour cell by tone alone; in the lens as in the crowd */
const blueOf = (emph) => { const { base, deep, core } = F.quiet(F.CELL.killer.cyt, emph); return { lit: F.mix(base, deep, 0.7), sh: F.mix(deep, core, 0.3) }; };
/** a T cell of the crowd */
function crowdT(p, { emph = 'subject', ...o }) {
  const c = F.tCell(p, { emph, lw: CROWD_LW, ...o });
  c.body.recolor({ ...blueOf(emph), ink: lineOf('cd8', emph) });
  return c;
}
/** a killed cell of the crowd */
function crowdDead(p, o) { const c = F.cancerCell(p, { ...o, state: 'apoptotic', lw: CROWD_LW }); c.body.recolor({ ink: lineOf('cancer', o.emph) }); return c; }
/** a tumour cell's body, a little larger or smaller by its seed; hidden: much deeper, its cytoplasm hatched round a clear nucleus */
function edBody(p, { x = 0, y = 0, r = 9, seed = 1, state = 'alive', hidden = false, emph = 'subject', level = 'M' } = {}) {
  const rr = state === 'dividing' ? r : r * (0.95 + 0.12 * ((seed * 0.618) % 1));
  const c = F.cancerCell(p, { x, y, r: rr, seed, state, emph, level, lw: r < 24 ? CROWD_LW : null, ...(hidden ? HIDDEN : {}) });
  if (r < 24) c.body.recolor({ ink: lineOf('cancer', emph, hidden ? 0.9 : 0.55) });
  if (!hidden) return c;
  const k = 1 - Math.max(1.1, r * 0.06) / rr, room = Math.max(0.7, r * 0.05);
  const holes = c.at.halves ? c.at.halves.map((h) => [h.nuc[0], h.nuc[1], h.nr * 1.06 + room]) : [[c.nucleus.x, c.nucleus.y, c.nucleus.r * 1.06 + room]];
  const inner = (q) => c.poly().map(([a, b]) => [x + (a - x) * q, y + (b - y) * q]), ring = ([hx, hy, hr], q = 1) => Array.from({ length: 18 }, (_, i) => [hx + Math.cos((i * TAU) / 18) * hr * q, hy + Math.sin((i * TAU) / 18) * hr * q]);
  const polys = [inner(k), ...holes.map((h) => ring(h))];
  // (under the nucleus's edge: the nucleus is as dark as the wash)
  el('path', { d: [inner(1 - 0.3 / rr), ...holes.map((h) => ring([h[0], h[1], h[2] - room], 0.86))].map((q) => F.polyD(q, true)).join(''), fill: F.nucleusOf(F.CELL.cancer, emph).base, 'fill-opacity': WASH, 'fill-rule': 'evenodd' }, c.grp);
  el('path', { d: F.I.hatch(polys, { ang: -45, gap: Math.max(2.9, r * 0.17), w: Math.max(0.7, r * 0.035), even: true, phase: 0.5, min: 1.2 }), fill: F.cloneTone(HIDDEN, emph).line }, c.grp);
  return c;
}
/**
 * its neoantigens on MHC class I, `reach` px tall: drawn larger and brought down, so that the pen stays fine, with the
 * peptide, which is what is counted, half as large again
 */
function edPins(p, c, at, reach, emph = 'subject') {
  for (const a of at || []) {
    const [px, py, n] = c.edge(a, 0.2), m = F.mhcPin(g(p, { transform: `translate(${F.fx(px)} ${F.fx(py)}) scale(${(reach / 12).toFixed(3)})` }), { x: 0, y: 0, ang: n, len: 3.6, r: 3.6, role: 'hot', emph });
    m.bead.setAttribute('transform', `translate(${F.fx(m.head[0])} ${F.fx(m.head[1])}) scale(1.5) translate(${F.fx(-m.head[0])} ${F.fx(-m.head[1])})`);
  }
}
/** the pins alone, for the crowd's layer over the bodies: those of the body drawn with the same options */
function pinSprite(p, { v, reach, emph, ...o }) {
  const grp = g(p), c = edBody(g(null), { ...o, emph });
  edPins(grp, c, PIN_AT[v][SEEDS.indexOf(o.seed)] || PIN_AT[v][DIV_SEEDS.indexOf(o.seed)], reach, emph);
  return { grp, r: o.r };
}
/** a tumour cell with v pins, whole: the column's key and the transplant's 40 */
function edCell(p, { x, y, r, seed = 1, v = 2, reach = r * 0.6, at = PIN_AT[v]?.[seed % 6], emph = 'subject' }) {
  const grp = g(p), pg = g(grp), c = edBody(grp, { x, y, r, seed, hidden: v === 0, emph });
  edPins(pg, c, at, reach, emph);
  return { grp, x, y, r };
}
/** the tumour's own ground under one cell of a cluster: together they are one patch (a cell alone has none) */
function bedDisc(p, { r = 14 } = {}) {
  const grp = g(p);
  el('circle', { cx: 0, cy: 0, r, fill: F.mix(F.GROUND.tumour, F.GROUND.healthy, 0.3) }, grp);
  return { grp, r };
}
// the lens's receptors and neoantigen pins (the kit's 'mut': grey, one bead red): one size each, whether free or bound to each other
const TCR = { len: 9, cup: 7.6 }, NEO = { len: 8, r: 6.2 };
/** a killer T cell of the lens with its receptors (tcrs: degrees): at rest a round one, its granules beside its nucleus; pressed on its target (dock) a blast, its granules at the contact */
function killer(p, { r = 25, tcrs = [], state = 'resting', ...o }) {
  const c = F.tCell(p, { r, kind: 'cd8', state, granules: true, level: 'M', nucleus: state === 'activated' ? { k: 1.2 } : null, ...o });
  c.body.recolor(blueOf('subject'));
  if (!c.pins && tcrs.length) { c.pins = g(c.grp, { class: 'fk-pins' }); c.grp.insertBefore(c.pins, c.grp.firstChild); }
  for (const a of tcrs) { const [px, py, n] = c.edge(a, 0.4); F.tcrPin(c.pins, { x: px, y: py, ang: n, ...TCR }); }
  return c;
}
// The lens's pictures, in its local units (rim at 108): one tumour cell and the T cell that meets it, close enough to see
// what its receptor finds. f = [1 | -1, 1 | -1] mirrors the places, not the drawing, so that the cell its label names
// faces the side the label stands on. pins: where the cell's neoantigens stand (degrees); parts: what a label may
// name, [x, y, r, the degrees kept clear of its leader].
const LENS = {
  easy: { pins: [-78, -14, 44], parts: { cell: [28, 24, 43, [-78, -14, 44, -146, -168, -124]] } },
  faint: { pins: [-34, 44], parts: { cell: [18, 20, 48, [-34, 44]], t: [-51, -45, 31, []] } },
  nothing: { parts: { cell: [24, 24, 50, []], hid: [-62, 84, 42, []], t: [-52, -43, 31, []] } },
  killed: { parts: { cell: [30, 28, 41, []], t: [-50, -45, 31, [-70, -12, 108, 158]] } },
  unedited: { pins: [-128, -62, 8, 74], parts: { cell: [16, 2, 52, [-128, -62, 8, 74]], hid: [-84, 66, 48, []], by: [-92, -58, 46, []] } },
  spared: { pins: [-58, 28], parts: { cell: [16, 2, 52, [-58, 28]], hid: [-84, 66, 48, []], by: [-92, -58, 46, []] } },
};
const flipDeg = (deg, [fx, fy]) => { const t = (deg * Math.PI) / 180; return (Math.atan2(Math.sin(t) * fy, Math.cos(t) * fx) * 180) / Math.PI; };
function lensArt(I, kind, f = [1, 1]) {
  const A = (deg) => flipDeg(deg, f), at = (k) => { const [x, y, r] = LENS[kind].parts[k]; return { x: x * f[0], y: y * f[1], r }; };
  const pins = (LENS[kind].pins || []).map((d) => ({ deg: A(d), pin: 'mut' }));
  const t = (tcrs, hof) => killer(I, { ...at('t'), hof: A(hof), seed: 3, tcrs: tcrs.map(A) });
  if (kind === 'easy') {
    // one of its pins is held by the T cell's receptor, and the T cell triggers: its granules lie at the contact
    const cell = F.cancerCell(I, { ...at('cell'), seed: 4, pins, pinSize: NEO });
    // (the bound pair is as tall as the free ones: the T cell stands off by the two of them)
    const D = F.dock(I, { a: { draw: killer, r: 29, state: 'activated', tcrs: [-84, 128].map(A) }, b: cell, ang: A(-146), press: 0.1, pairs: [{ a: { pin: 'tcr', ...TCR }, b: { pin: 'mut', ...NEO } }] });
    F.recognition(I, { x: D.pairs[0].at[0], y: D.pairs[0].at[1], r: 19, ang: A(-62), chip: true, chipR: 7.5, lw: 1.4 });
  } else if (kind === 'faint') {
    // two pins, and the T cell passes where there is none: its receptors stay empty
    F.cancerCell(I, { ...at('cell'), seed: 4, pins, pinSize: NEO });
    t([-70, -12, 108, 158], -150);
  } else if (kind === 'nothing') {
    edBody(I, { ...at('cell'), seed: 4, hidden: true });
    edBody(I, { ...at('hid'), seed: 9, hidden: true });
    t([-70, -12, 108, 158], -150);
  } else if (kind === 'killed') {
    const c = at('cell');
    F.cancerCell(I, { x: c.x, y: c.y, r: 57, seed: 4, state: 'apoptotic' });
    t([-70, -12, 108, 158], -150);
  } else {
    // no T cell: one of the crowd, its neighbours beside it
    F.cancerCell(I, { ...at('hid'), seed: 9, emph: 'context', pins: [{ deg: A(-8), pin: 'mut' }], pinSize: NEO });
    F.cancerCell(I, { ...at('by'), seed: 6, emph: 'context' });
    F.cancerCell(I, { ...at('cell'), seed: 4, pins, pinSize: NEO });
  }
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
[data-figure="${ID}"] .imed-under { opacity: 0 !important; }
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
  const guidedSeed = () => GUIDED[levelOf()][compactNow() ? 'compact' : 'wide'];

  /** (a guided run has its level's own seed) */
  function newRun({ kind = 'guided', seed = 1, seedCells = null, source = null } = {}) {
    const cmp = compactNow();
    const wk = worldFor(cmp);
    const level = kind === 'transplant' ? 'strong' : levelOf();
    const s = kind === 'guided' ? guidedSeed() : seed;
    const sim = createSim({ seed: s, pressure: level, seedCells, ...wk });
    run = {
      kind, seed: s, level0: level, sim, wk, source,
      det: phaseDetector({ N0: seedCells ? seedCells.length : PARAMS.N0 }),
      hist: [{ t: 0, N: sim.cells.length, k: 0, b: 0 }], nextSample: 0.25,
      noT: level === 'off' ? [{ t0: 0, t1: null }] : [],
      caption: null, outcome: null, ended: false, started: false, playing: false, offDuringEq: null, pulsed: false,
      ghosts: [], ext: null, framed: false, lin0: seedCells ? seedCells.map((v) => dotsOf(v)) : null,
    };
    xMax = 60;
    annKey = null;
    tumorAg.clear(); tAg.clear();
    for (let i = 0; i < 90; i++) gather(sim.cells, 1 / 20);     // (it starts closed up)
    // the controls describe this run: no phase chip for a transplant or a run without T cells; no pressure in a transplant
    if (kind === 'transplant' || level === 'off') clearSeg(snapSeg); else snapSeg.set(0);
    if (kind === 'transplant') clearSeg(pressureSeg); else pressureSeg.set(pressure);
    if (E) { buildChart(); setColumn(); }
    cutCam();
    syncAgents();
    updateAll();
    return run;
  }

  // ---------------------------------------------------------------- crowd kinds
  // Each picture is drawn SPRITE px per world unit and then set in the world's units: the crowd paints it at whatever
  // scale the camera stands at. grow: how much longer the pins are on a phone, where they are smallest
  const SPRITE = 2.9;
  const inWorld = (draw) => (p, o) => { const grp = g(p, { transform: `scale(${(1 / SPRITE).toFixed(4)})` }); return { grp, r: draw(grp, o).r / SPRITE }; };
  function kindsFor(name) {
    const c = SIZE.c * SPRITE, t = SIZE.t * SPRITE, reach = SIZE.pin * GEO[name].pin * SPRITE, two = ['context', 'subject'];
    const div = { r: c * 1.3, state: 'dividing' };
    const k = {
      bed: { draw: bedDisc, opts: { r: c * 1.32 }, emph: ['subject'] },
      cell: { draw: edBody, opts: { r: c }, seeds: SEEDS, emph: two },
      hid: { draw: edBody, opts: { r: c, hidden: true }, seeds: SEEDS, emph: two },
      divcell: { draw: edBody, opts: div, seeds: DIV_SEEDS, emph: two },
      divhid: { draw: edBody, opts: { ...div, hidden: true }, seeds: DIV_SEEDS, emph: two },
      dying: { draw: crowdDead, opts: { r: c * 1.1, level: 'M' }, seeds: [4, 5], emph: ['subject'] },
      // (an activated T cell is drawn about 1.28 times its r)
      t: { draw: crowdT, opts: { r: t / 1.28, kind: 'cd8', state: 'activated', granules: 'rear', level: 'M', nucleus: { k: 1.3 } }, dirs: 8, emph: ['faint', 'context', 'subject'] },
    };
    for (let v = 1; v <= 4; v++) {
      k[`p${v}`] = { draw: pinSprite, opts: { v, r: c, reach }, seeds: SEEDS, emph: two };
      k[`q${v}`] = { draw: pinSprite, opts: { v, ...div, reach }, seeds: DIV_SEEDS, emph: two };
    }
    for (const q of Object.values(k)) q.draw = inWorld(q.draw);
    return k;
  }

  // ---------------------------------------------------------------- the camera
  // cam: { S, x, y, lv }, the world at S px per unit from (x, y) on the stage; move: the way to another; fit: the camera
  // the crowd's pictures were last made for (while it moves they are scaled, at rest they are made anew); annHold: until
  // when the labels wait after a move, so that the pictures are made in one frame and the places sought in another
  let cam = null, move = null, fit = null, camT = 0, annHold = 0;
  function setCam(c) {
    cam = c;
    const S = c.S;
    Object.assign(E.G, { S, px: c.x, py: c.y, r: { c: SIZE.c * S, t: SIZE.t * S, pin: SIZE.pin * E.G.pin * S, src: SIZE.c * 1.25 * S + 4 } });
  }
  /**
   * the tumour's box in the world, its pins included (the last there was, once it is gone): run.ext as it is drawn, the
   * T cells among its cells having moved them a little apart (sx, sy), and run.size without that, which sets the scale
   */
  function measure() {
    const cs = run.sim.cells, m = SIZE.c + SIZE.pin;
    if (!cs.length) return;
    const box = (sx, sy) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const c of cs) { const x = c.x + c.ox + sx(c), y = c.y + c.oy + sy(c); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m };
    };
    run.ext = box((c) => c.sx || 0, (c) => c.sy || 0);
    run.size = box(() => 0, () => 0);
  }
  /**
   * the camera for the tumour as it is: the closest scale at which it fits its box, the tumour where it leaves room for
   * the loupe if there is one. from: the level it stands at now, which it leaves for a wider view a little ahead of the
   * tumour (more so at a high speed), and for a closer one only when the tumour has shrunk well inside its frame. (A
   * large tumour in a phone's still is seen from a step farther off, run.wider, where it leaves its labels no room)
   */
  function aim(from = null) {
    const { zoom, box } = E.G, e = run.size, w0 = e.x1 - e.x0, h0 = e.y1 - e.y0;
    const level = (k) => { const i = zoom.findIndex((S, j) => w0 * S * k <= box[0] * fill(j, zoom.length) && h0 * S * k <= box[1] * fill(j, zoom.length)); return i < 0 ? zoom.length - 1 : i; };
    if (RM() && E.L.name === 'compact' && !run.wider && run.sim.cells.length > 170 && w0 * zoom[level(1)] > 260) run.wider = Math.min(zoom.length - 1, level(1) + 1);
    let lv = Math.max(level(1), run.wider || 0);
    if (from != null) lv = level(1 + 0.02 * speed) > from ? level(1.06 + 0.03 * speed) : Math.min(from, level(1.4));
    const lensed = !!ANN[situation()]?.loupe, c = frame(lv, lensed);
    // (a step wider where it would leave the loupe no place at all)
    return lensed && lv !== from && lv < zoom.length - 1 && !lensRoom(c) ? frame(lv + 1, true) : c;
  }
  /** the camera at a level: the tumour in the middle of its room, or, for a loupe, where that has a corner left */
  function frame(lv, lensed) {
    const { zoom, room, at, lens, side } = E.G, e = run.ext, S = zoom[lv], w = (e.x1 - e.x0) * S, h = (e.y1 - e.y0) * S, place = (c, half, lo, hi) => (2 * half > hi - lo ? (lo + hi) / 2 : clamp(c, lo + half, hi - half));
    let [cx, cy] = [(room.x0 + room.x1) / 2, (room.y0 + room.y1) / 2];
    if (lensed) {
      const over = 2 * lens + 44;
      if (room.y1 - room.y0 - h >= over) [cx, cy] = at; else { cx = side < 0 ? room.x0 + w / 2 : room.x1 - w / 2; cy = room.y1 - h / 2; }
    }
    cx = place(cx, w / 2, room.x0, room.x1); cy = place(cy, h / 2, room.y0, room.y1);
    return { S, lv, x: cx - ((e.x0 + e.x1) / 2) * S, y: cy - ((e.y0 + e.y1) / 2) * S };
  }
  /** whether a loupe has a place clear of the tumour's cells and the corner's text, seen through camera c (on a phone with some room for its words) */
  function lensRoom(c) {
    const f = E.G.field, r = LOUPES[E.L.name][1].r + (E.L.name === 'compact' ? 12 : 0), x1 = Math.min(f.x1 ?? E.L.w, E.L.w) - 10 - r, hud = hudBox(), cs = run.sim.cells.map((q) => [c.x + (q.x + q.ox) * c.S, c.y + (q.y + q.oy) * c.S]), off = r + SIZE.c * c.S + 6;
    for (let x = E.wall + 6 + r; x <= x1 + 1; x += 12) for (let y = f.y0 + 4 + r; y <= f.y1 - 6 - r; y += 12) if (!boxCircle(hud, { cx: x, cy: y, r }, 6) && !cs.some(([a, b]) => within(a - x, b - y, off))) return true;
    return !cs.length;
  }
  /** the camera put where the tumour is, at once */
  function cutCam() {
    if (!E || !run) return;
    measure(); move = null; setCam(aim()); restCam();
  }
  /** at rest: the crowd's pictures made at the camera's scale, the ground and its cells as they stand */
  function restCam() {
    camT = 0;
    if (fit?.S !== cam.S) { fit = cam; cr.layout(camRoot, E.L, shown); }
    // the ground has a canvas of its own, under the crowd's (the label audit reads both)
    if (!gcv) { gcv = ctx.h('canvas', { class: 'fig__canvas fk-crowd', 'aria-hidden': 'true' }); Object.assign(gcv.style, LAYER); }
    if (!gcv.parentNode) cr.canvas.before(gcv);
    cr.canvas.__fkCrowd = { get agents() { return paint.filter((a) => a.kind !== 'bed'); }, radius: (k) => cr.radius(k) * cam.S };
    placeTissue();
    E.vessel = vesselAt(cam.S);
    E.vhit.setAttribute('d', F.polyD(E.vessel.pts)); E.vhit.setAttribute('stroke-width', F.fx(E.vessel.w));
    cancelAnimationFrame(groundRaf);
    groundRaf = requestAnimationFrame(() => { measureStage(); paintGround(); });
  }
  /** whether the camera's scale is changing (nothing is said of the crowd then) */
  const zooming = () => !!move && move.a.S !== move.b.S;
  /** each frame of a run: follow a move, or start one when the tumour has outgrown the frame or drifted out of it → true while it moves */
  function tendCam(dt) {
    if (move) {
      move.t += dt;
      // (a pan bends toward where the tumour has got to by now)
      if (!zooming()) {
        measure();
        const { b, c, q } = move, to = frame(b.lv, !!ANN[situation()]?.loupe), k = 1 - Math.exp(-dt * 5);
        q[0] += (to.x + c[0] * to.S - q[0]) * k; q[1] += (to.y + c[1] * to.S - q[1]) * k;
        move.b = { ...b, x: q[0] - c[0] * b.S, y: q[1] - c[1] * b.S };
        if (Math.hypot(move.b.x - wide?.to.x, move.b.y - wide?.to.y) > 20 * b.S) widen({ a: cam, b: move.b });
      }
      const u = smooth01(move.t / CAM_T), S = move.a.S * (move.b.S / move.a.S) ** u, mid = [0, 1].map((i) => move.p[i] + (move.q[i] - move.p[i]) * u);
      const was = cam;
      setCam({ S, lv: move.b.lv, x: mid[0] - move.c[0] * S, y: mid[1] - move.c[1] * S });
      if (!zooming()) carryLabels(cam.x - was.x, cam.y - was.y);
      if (u >= 1) { setCam(move.b); move = null; restCam(); annHold = performance.now() + 60; }
      paintGround();
      return true;
    }
    // (once more as the run ends)
    if (run.ended ? run.framed : !run.playing || (camT += dt) < 0.3) return false;
    run.framed = run.ended;
    camT = 0;
    measure();
    const to = aim(cam.lv), e = run.ext, { room } = E.G, c = [(e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2], p = [X(c[0]), Y(c[1])], q = [to.x + c[0] * to.S, to.y + c[1] * to.S];
    const out = Math.max(room.x0 - X(e.x0), X(e.x1) - room.x1, room.y0 - Y(e.y0), Y(e.y1) - room.y1), far = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (to.lv === cam.lv && !(out > 8 && far > 12) && far < 110) return false;
    move = { t: 0, a: cam, b: to, c, p, q, v: vesselAt(to.S) };
    widen(move);
    if (to.lv !== cam.lv) clearAnn();
    return true;
  }
  /** what the crowd takes for its root: the stage's, seen through the camera its pictures are made for */
  const camRoot = {
    get isConnected() { return !!E?.root.isConnected; },
    before(c) { E.root.before(c); },
    getScreenCTM() { const m = E.root.getScreenCTM(); return m && { a: m.a * fit.S, d: m.d * fit.S, e: m.e + m.a * fit.x, f: m.f + m.d * fit.y }; },
  };
  let shown = [];
  /** the crowd as its canvas takes it: in the world's units, scaled while the camera moves */
  function show() {
    if (!cr || !fit) return;
    const k = cam.S / fit.S;
    shown = paint.map((a) => ({ kind: a.kind, x: (a.x - fit.x) / fit.S, y: (a.y - fit.y) / fit.S, v: a.v, e: a.e, dir: a.dir, alpha: a.alpha, scale: (a.scale ?? 1) * k }));
    cr.agents = shown;
  }

  // ---------------------------------------------------------------- agents (stage units), rebuilt from the sim
  let tissue = [];             // the ground's body cells that are in view, on the stage
  let agents = [];             // what a label, a card or the loupe may name: tumour cells, the dying, T cells
  const tumorAg = new Map();   // sim cell id → agent
  const tAg = new Map();
  const X = (wx) => E.G.px + wx * E.G.S, Y = (wy) => E.G.py + wy * E.G.S;
  let eTarget = { tum: 2, hid: 2, t: 2 };

  function tumorKind(c, now) {
    if (c.divUntil > now && c.partner && !c.partner.dead) return 'div';
    if (c.hideUntil > now) return 'hide';
    return 'alive';
  }
  /**
   * The crowd's agents from the model. dt: the frame's time, over which a T cell is eased to its place (null: at once).
   * Painted back to front: the tumour's ground, its cells, their pins, the hidden cells, the dying, T cells, the dying
   * cell that a label names. In a picture that stands still no cell is half there: one on its way in or out, or fading, is shown
   * whole or not at all.
   */
  function syncAgents(dt = null) {
    if (!E || !run) return;
    E.x1 = E.stage.view.x1;
    const sim = run.sim, now = sim.t, G = E.G;
    const cells = [], ghosts = [], ts = [], rest = resting();
    const alive = new Set();
    for (const c of sim.cells) {
      alive.add(c.id);
      let a = tumorAg.get(c.id);
      if (!a) {
        a = { kind: 'cell', x: 0, y: 0, v: 0, e: c.dots ? eTarget.tum : eTarget.hid, cell: c, grp: 'tumor', r: G.r.c, bed: { kind: 'bed', e: 2, alpha: null }, pin: { kind: '' } };
        tumorAg.set(c.id, a);
      }
      const st = tumorKind(c, now);
      if (st === 'hide') continue;
      if (st === 'div') {
        const q = c.partner;
        a.kind = c.dots ? 'divcell' : 'divhid';
        a.x = X((c.x + c.ox + q.x + q.ox) / 2); a.y = Y((c.y + c.oy + q.y + q.oy) / 2);
        const ang = ((Math.atan2(q.y + q.oy - c.y - c.oy, q.x + q.ox - c.x - c.ox) * 180) / Math.PI + 360) % 180;
        a.v = Math.round(ang / 45) % 4;
        a.scale = 1; a.r = G.r.c * 1.3; a.div = true;
      } else {
        a.kind = c.dots ? 'cell' : 'hid';
        a.x = X(c.x + c.ox); a.y = Y(c.y + c.oy); a.v = c.look ?? (c.id * 7) % SEEDS.length; a.div = false; a.r = G.r.c;
        const age = now - c.born;
        a.scale = age < 0.35 ? 0.8 + 0.2 * smooth01(age / 0.35) : 1;
      }
      cells.push(a);
    }
    for (const id of tumorAg.keys()) if (!alive.has(id)) tumorAg.delete(id);
    // killed cells: shrink, and fade at the end
    unsettled = false;
    const toward = (a, want, s = 0.2) => { a.alpha = dt == null || a.alpha == null ? want : a.alpha + clamp(want - a.alpha, -dt / s, dt / s); if (Math.abs(a.alpha - want) > 0.001) unsettled = true; };
    for (let i = run.ghosts.length - 1; i >= 0; i--) {
      const gh = run.ghosts[i], k = (now - gh.t) / DIE_T;
      if (k >= 1 || k < 0) { if (k >= 1) run.ghosts.splice(i, 1); continue; }
      gh.ag.x = X(gh.x); gh.ag.y = Y(gh.y); gh.ag.r = G.r.c * 0.92;
      gh.ag.scale = 1 - 0.4 * smooth01(k); if (rest) toward(gh.ag, k < 0.75 ? 1 : 0); else gh.ag.alpha = 1 - smooth01((k - 0.6) / 0.4);
      ghosts.push(gh.ag);
    }
    const tl = new Set();
    for (const t of sim.tcells) {
      tl.add(t.id);
      let a = tAg.get(t.id);
      if (!a) { a = { kind: 't', x: 0, y: 0, v: 0, e: eTarget.t, tc: t, grp: 't', r: G.r.t, wx: null, wy: 0 }; tAg.set(t.id, a); }
      const [ox, oy] = drift(sim.cells, t.x, t.y);
      a.x = X(t.x + ox); a.y = Y(t.y + oy); a.r = G.r.t;
      ts.push(a);
    }
    for (const id of tAg.keys()) if (!tl.has(id)) tAg.delete(id);
    for (const a of cells) { a.x0 = a.x; a.y0 = a.y; }
    dock(ts, cells, ghosts, dt, rest);
    for (const a of cells) for (const c of a.div ? [a.cell, a.cell.partner] : [a.cell]) { c.sx = (a.x - a.x0) / G.S; c.sy = (a.y - a.y0) / G.S; }
    turn(cells, ts, ghosts, dt);
    for (const a of ts) {
      const seen = a.gone || onText(a) ? 0 : a.tc.alpha * inView(a);
      toward(a, rest ? +(seen > 0.5 && whole(a)) : seen, rest ? 0.2 : 0.1 / speed);
      if (!rest) a.alpha = Math.min(a.alpha, inView(a));       // (one that hurries off is gone by the field's edge)
      // it faces the way it crawls, and a cell it is killing
      const t = a.tc, prey = t.pause > 0 && t.prey;
      a.dir = (((prey ? Math.atan2(Y(prey.y) - a.y, X(prey.x) - a.x) : t.heading) * 180) / Math.PI + 360) % 360;
    }
    // a killed cell and the T cell that stands at it, as the loupe rings them
    for (const gh of ghosts) {
      let by = null, bd = (G.r.c + G.r.t) * 1.4;
      for (const a of ts) { const d = Math.hypot(a.x - gh.x, a.y - gh.y); if (d < bd && a.alpha > 0.5) { bd = d; by = a; } }
      gh.ring = by && { x: (gh.x + by.x) / 2 + ((by.x - gh.x) / bd) * (G.r.t - gh.r) / 2, y: (gh.y + by.y) / 2 + ((by.y - gh.y) / bd) * (G.r.t - gh.r) / 2, r: (bd + gh.r + G.r.t) / 2 + 3 };
    }
    agents = [...cells, ...ghosts, ...ts];
    const beds = [], pins = [], hash = spatialHash(G.r.c * 2.7).build(cells), kb = dt == null ? 1 : 1 - Math.exp(-dt * 6);
    for (const a of cells) {
      // the ground is the tumour's where its cells crowd, none under a cell with one or two beside it
      const want = clamp((hash.near(a.x, a.y, G.r.c * 2.7, beside).length - 3) / 2, 0, 1);
      Object.assign(a.bed, { x: a.x, y: a.y, scale: a.scale, alpha: a.bed.alpha == null ? want : a.bed.alpha + (want - a.bed.alpha) * kb });
      beds.push(a.bed);
      if (a.cell.dots) { Object.assign(a.pin, { kind: `${a.div ? 'q' : 'p'}${a.cell.dots}`, x: a.x, y: a.y, v: a.v, e: pinE(a), scale: a.scale }); pins.push(a.pin); }
    }
    const named = ann?.labels.find((L) => L.tgt?.grp === 'dying')?.tgt;
    // (no pin lies on a hidden cell, whose sign is that it has none)
    paint = [...beds, ...ts.filter((a) => a.dive), ...cells.filter((a) => a.cell.dots), ...pins, ...cells.filter((a) => !a.cell.dots), ...ghosts.filter((a) => a !== named), ...ts.filter((a) => !a.dive), ...ghosts.filter((a) => a === named)];
  }
  /**
   * Which of its six looks a cell has: the one whose pins its neighbours cover least, so that they can be counted, and a
   * hidden cell has none lying on it. Chosen as the cell first appears, and anew where the picture stands still
   */
  function turn(cells, ts, ghosts, dt) {
    const todo = cells.filter((a) => !a.div && a.cell.dots && ((dt == null && RM()) || a.cell.look == null));
    if (!todo.length) return;
    const rc = E.G.r.c, reach = rc * 3.2, hash = spatialHash(reach).build([...cells, ...ts, ...ghosts]);
    for (const a of todo) {
      const by = hash.near(a.x, a.y, reach).filter((b) => b !== a), first = (a.cell.id * 7) % SEEDS.length;
      let best = first, least = Infinity;
      for (let i = 0; i < SEEDS.length && least > 0; i++) {
        const v = (first + i) % SEEDS.length;
        let cost = 0;
        for (const [x, y] of headsOf(a, v)) for (const b of by) if (within(b.x - x, b.y - y, b.r * 0.95)) cost += b.grp === 'tumor' ? (b.cell.dots ? 1 : 4) : 3;
        if (cost < least) { least = cost; best = v; }
      }
      a.cell.look = a.v = best;
    }
  }
  /** where the heads of a cell's pins stand, in look v */
  const headsOf = (a, v = a.v) => (PIN_AT[a.cell.dots]?.[v] || []).map((d) => F.polar(a.x, a.y, a.r + E.G.r.pin * 0.8, d));
  let paint = [], unsettled = false;      // unsettled: a cell is on its way to being shown whole or not at all
  const beside = [];
  /** whether the run stands still: before it starts, paused, ended, or a computed still */
  const resting = () => !run.playing || run.ended;
  /** how fully a T cell is seen: not before it has left the venule's wall, nor past the edges of the field */
  function inView(a) {
    const f = E.G.field;
    return clamp((a.x - E.wall) / a.r / 0.35 - 0.4, 0, 1) * clamp(((f.x1 ? f.x1 - 14 : E.x1 - 2) - a.r - a.x) / 5, 0, 1) * clamp((a.y - a.r - 1) / 5, 0, 1) * clamp(((f.x1 ? E.L.h : f.y1) - a.r - 2 - a.y) / 5, 0, 1);
  }
  /** the text with a place of its own: the clock's and the stamps' (there also while the labels are gone, as the camera moves), and the banner's */
  const fixedText = () => ann?.fixed || [hudBox(), ...stamps];
  let stamps = [];      // the stamps' boxes, as the labels were last placed
  /** whether a cell that found no way round it stands on some text */
  const onText = (a) => [...(ann?.boxes || []), ...fixedText()].some((b) => boxCircle(b, { cx: a.x, cy: a.y, r: a.r }, 2));
  /** whether the plate's edge leaves a cell whole */
  const whole = (a) => { const m = a.r + 1; return a.x < E.x1 - m && a.y > m && a.y < E.L.h - m; };
  /**
   * What a T cell crawls round and not under: the labels, the corners' text and the lens, each an outline (clockwise)
   * with room for the cell
   */
  function hedges() {
    const m = E.G.r.t + 6, lo = ann?.loupe?.at, fixed = fixedText(), tags = E.L.name === 'compact' ? fixed.filter((b) => b.tag) : [];
    // (on a phone a cell between the clock and the stamps would read as a sign of theirs)
    const top = tags.length ? [{ x0: E.L.x0 - 60, y0: -60, x1: E.L.x1 + 60, y1: Math.max(...tags.map((b) => b.y1)) }] : [];
    // (farther from the ends of a line of text: a cell there would read as its sign; not where the text is about T cells)
    const own = new Set((ann?.labels || []).filter((L) => LAB[L.id].ok === isT).map((L) => L.box));
    const out = [...(ann?.boxes || []), ...fixed, ...top].map((b) => { const e = m + (own.has(b) ? 0 : SIGN); return [[b.x0 - e, b.y0 - m], [b.x1 + e, b.y0 - m], [b.x1 + e, b.y1 + m], [b.x0 - e, b.y1 + m]]; });
    // (the leaders too, but for those that end on a T cell)
    for (const L of ann?.labels || []) {
      if (L.lost || L.tgt.grp === 't') continue;
      const [p, q] = leaderOf(L), w = (E.G.r.t + 3) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1), nx = (p[1] - q[1]) * w, ny = (q[0] - p[0]) * w;
      out.push([[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]]);
    }
    if (lo) out.push(Array.from({ length: 12 }, (_, i) => F.polar(lo.cx, lo.cy, (lo.r + m) / Math.cos(TAU / 24), i * 30)));
    return out;
  }
  /** px a T cell keeps beside a line of text, besides its distance over and under it */
  const SIGN = 16;
  /** the stretch of segment pq inside a hedge, by its px (0: none) */
  function inside(h, p, q) {
    let t0 = 0, t1 = 1;
    for (let i = 0; i < h.length; i++) {
      const [ax, ay] = h[i], [bx, by] = h[(i + 1) % h.length], nx = by - ay, ny = ax - bx, dp = (p[0] - ax) * nx + (p[1] - ay) * ny, dq = (q[0] - ax) * nx + (q[1] - ay) * ny;
      if (dp >= 0 && dq >= 0) return 0;
      if (dp > 0) t0 = Math.max(t0, dp / (dp - dq)); else if (dq > 0) t1 = Math.min(t1, dp / (dp - dq));
    }
    return Math.max(0, t1 - t0) * Math.hypot(q[0] - p[0], q[1] - p[1]);
  }
  /** where a T cell may stand: on the field, clear of the venule's wall and the plate's edge */
  function inYard([x, y]) {
    const f = E.G.field, r = E.G.r.t;
    return x > E.wall + r && x < (f.x1 ?? E.x1) - r && y > r + 2 && y < (f.x1 ? E.L.h : f.y1) - r - 2;
  }
  const within1 = (h, p) => h.every(([ax, ay], i) => { const [bx, by] = h[(i + 1) % h.length]; return (p[0] - ax) * (by - ay) + (p[1] - ay) * (ax - bx) < -0.01; });
  /** a point moved out of the hedges it lies in, `far` px clear of them, to the nearest place where a cell may stand */
  function outOf(hs, p, far = 0) {
    for (let k = 0; k < 3; k++) {
      const h = hs.find((q) => within1(q, p));
      if (!h) break;
      const at = h.map(([ax, ay], i) => { const [bx, by] = h[(i + 1) % h.length], vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, t = clamp(((p[0] - ax) * vx + (p[1] - ay) * vy) / l, 0, 1), n = (0.5 + far) / Math.sqrt(l); return [ax + vx * t + vy * n, ay + vy * t - vx * n]; }).sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]));
      p = at.find((q) => inYard(q) && !hs.some((o) => o !== h && within1(o, q))) || at.find(inYard) || at[0];
    }
    return p;
  }
  /** the next point on a T cell's way from p to q, round the hedges between */
  function wayTo(hs, p, q) {
    for (const h of hs) {
      if (inside(h, p, q) < 1) continue;
      let best = null, bd = Infinity;
      for (const v of h) {
        const d = Math.hypot(v[0] - p[0], v[1] - p[1]) + Math.hypot(v[0] - q[0], v[1] - q[1]);
        if (d < bd && inYard(v) && Math.hypot(v[0] - p[0], v[1] - p[1]) > 1 && inside(h, p, v) < 1) { bd = d; best = v; }
      }
      if (best) return best;
    }
    return q;
  }
  const pinE = (a) => Math.min(2, a.e + 0.6);       // pins stay a step fuller than their cell
  /**
   * The model lets a T cell cross the tumour's cells and the text; a drawn one goes round them, and stands against the
   * cell it touches. It is drawn toward its place in the model from where it was last drawn, no faster than a crawling
   * cell can hurry, then moved off the cells and the T cells it overlaps, so that it slides round what stands in its
   * way; a T cell left far behind goes straight through, behind the cells. The tumour's cells make room for the T cells among them and for
   * the dying, each moving those next to it on, so that none lies on another or on the venule's wall.
   */
  function dock(ts, cells, ghosts, dt, rest) {
    const { c: rc, t: rt } = E.G.r, hs = hedges(), lo = ann?.loupe?.at, k = dt == null ? 1 : 1 - Math.exp(-dt * 12 * Math.max(1, speed)), most = dt == null ? Infinity : dt * speed * PARAMS.tSpeed * E.G.S * 2.6;
    const stand = (a) => ((a.tc.id * 0.618) % 1) * rt;          // (each at its own distance, so that they do not line up along a label)
    for (const a of ts) {
      a.gone = false;
      if (dt == null || a.wx == null) {
        // (one that is well under the lens stays there, unseen)
        a.gone = !!lo && Math.hypot(a.x - lo.cx, a.y - lo.cy) < lo.r - 2 * rt;
        if (!a.gone) [a.x, a.y] = outOf(hs, [a.x, a.y], stand(a));
        a.dive = false;
        continue;
      }
      if (rest) { a.dive = false; a.x = X(a.wx); a.y = Y(a.wy); continue; }
      const p = outOf(hs, [X(a.wx), Y(a.wy)], stand(a)), q = outOf(hs, [a.x, a.y], stand(a)), v = wayTo(hs, p, q), d = Math.hypot(v[0] - p[0], v[1] - p[1]) || 0.01, step = Math.min(v === q ? d * k : d, most);
      a.dive = v === q && d > rc * 3;
      a.x = p[0] + ((v[0] - p[0]) / d) * step; a.y = p[1] + ((v[1] - p[1]) / d) * step;
    }
    const reach = rc * 2.6 + rt, solid = [...cells, ...ghosts], hash = spatialHash(reach).build(solid), near = ts.map((a) => hash.near(a.x, a.y, reach));
    const off = (a, b, want, share) => { const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 0.01; if (d < want) { a.x += (dx / d) * (want - d) * share; a.y += (dy / d) * (want - d) * share; } };
    const size = (c) => (c.r || rc) * (c.scale ?? 1) * (c.div ? 0.88 : 1), pairs = [];
    solid.forEach((a, i) => { a.nth = i; });
    for (const a of solid) for (const b of hash.near(a.x, a.y, rc * 2.9)) if (b.nth < a.nth && !(a.grp === 'dying' && b.grp === 'dying')) pairs.push([a, b, size(a) + size(b)]);
    for (let it = 0; it < (cells.length < 170 ? 12 : 8); it++) {
      ts.forEach((a, i) => {
        if (a.gone) return;
        if (!a.dive) for (const c of near[i]) {
          const want = size(c) + rt + rc * 0.04;
          if (c.grp === 'tumor') off(c, a, want, 0.45 * (a.alpha ?? 1));
          off(a, c, want, 0.5);
        }
        for (const b of ts) if (b !== a && !b.gone) off(a, b, 2 * rt + 0.6, 0.5);
        [a.x, a.y] = outOf(hs, [a.x, a.y], stand(a));
      });
      // (a later one in solid is a dying cell, which stays where it was killed)
      for (const [a, b, want] of pairs) {
        if (Math.abs(a.x - b.x) >= want || Math.abs(a.y - b.y) >= want) continue;
        const fixed = a.grp === 'dying';
        if (!fixed) off(a, b, want, 0.45);
        off(b, a, want, fixed ? 0.7 : 0.45);
      }
      for (const c of cells) c.x = Math.max(c.x, E.wall + size(c) * 1.07 + 2);
    }
    // (at rest one that is on its way out of the venule stands beside its wall)
    if (rest) for (const a of ts) if (a.x > E.wall + rt * 0.32) a.x = Math.max(a.x, E.wall + rt + 1);
    for (const a of ts) if (!a.gone) { a.wx = (a.x - E.G.px) / E.G.S; a.wy = (a.y - E.G.py) / E.G.S; }
  }
  /** drain the sim's events: divisions, kills (a ghost), contacts */
  function drainEvents() {
    const sim = run.sim;
    for (const e of sim.events) {
      if (e.type === 'birth') {
        e.parent.divUntil = e.t + DIV_T; e.parent.partner = e.cell;
        e.cell.hideUntil = e.t + DIV_T; e.cell.born = e.t + DIV_T; e.cell.ox = e.parent.ox; e.cell.oy = e.parent.oy;
      } else {
        const c = e.cell, a = e.tcell;
        a.prey = e.type === 'kill' ? { x: c.x + c.ox, y: c.y + c.oy } : null;
        if (e.type === 'kill') run.ghosts.push({ t: e.t, x: c.x + c.ox, y: c.y + c.oy, ag: { kind: 'dying', x: 0, y: 0, v: c.id % 2, e: 2, grp: 'dying', r: 6 } });
      }
    }
    sim.events.length = 0;
    if (run.ghosts.length > 60) run.ghosts.splice(0, run.ghosts.length - 60);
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
    ready: { tum: 2, hid: 2, t: 2 }, elimination: { tum: 2, hid: 2, t: 2 }, equilibrium: { tum: 2, hid: 2, t: 2 },
    escape: { tum: 1.2, hid: 2, t: 1.8 }, eliminated: { tum: 1, hid: 1, t: 2 }, off: { tum: 2, hid: 2, t: 1 }, removed: { tum: 2, hid: 2, t: 1 },
    on: { tum: 2, hid: 2, t: 2 }, tx: { tum: 2, hid: 2, t: 2 }, txRej: { tum: 2, hid: 2, t: 2 }, txGrew: { tum: 1.2, hid: 2, t: 1.8 },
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
      if (a.pin) a.pin.e = pinE(a);
    }
    return moving;
  }
  /** whether a body cell of the ground is seen (it can be named): not under the tumour, the loupe or text */
  function tissueSeen(t) {
    const lo = ann?.loupe?.at, rr = t.r + E.G.r.c * 0.6;
    if (lo && Math.hypot(t.x - lo.cx, t.y - lo.cy) < lo.r + t.r) return false;
    if ([hudBox(), ...(ann ? [...ann.fixed, ...ann.boxes] : [])].some((b) => t.x > b.x0 - 4 && t.x < b.x1 + 4 && t.y > b.y0 - 4 && t.y < b.y1 + 4)) return false;
    return !agents.some((a) => within(a.x - t.x, a.y - t.y, rr));
  }

  // ---------------------------------------------------------------- simulation driving
  const stepper = fixedStep((dt) => { if (run && !run.ended) simStep(dt); }, { dt: 1 / 60, max: 10 });
  function simStep(dt) {
    const sim = run.sim;
    sim.step(dt);
    drainEvents();
    gather(sim.cells, dt);
    if (sim.t >= run.nextSample) {
      run.nextSample += 0.25;
      measure();
      run.hist.push({ t: sim.t, N: sim.cells.length, k: sim.kills, b: sim.births });
      if (run.kind !== 'transplant' && run.level0 !== 'off') run.det.push(sim.t, sim.cells.length);
      run.dirty = true;
      checkRun();
    }
  }
  let annT = 0;
  /** a picture that stands still: the crowd, what is said of it, and the crowd again, now that it knows where the text is (then what that has upset) */
  function still() {
    const again = () => { syncAgents(); trackAnnotations(); };
    again(); settleEmphasis(null); again();
    for (let k = 0; k < 3 && ann && !ann.settled && resting(); k++) { ann.settled = true; settlePlaces(ann.key, true); again(); }
    // (the same for one that has turned out to leave them none)
    if (RM() && E.L.name === 'compact' && ann && !run.stepped && run.sim.cells.length > 170 && cam.lv < E.G.zoom.length - 1 && (waiting(0).length || (ann.key !== 'txGrewNew' && ANN[ann.key]?.loupe && !ann.loupe))) {
      run.stepped = true; run.wider = cam.lv + 1;
      clearAnn(); cutCam();
      return still();
    }
    show(); layRays();
  }
  function onFrame(dt) {
    if (!run || !E) return false;
    if (dt === null) { still(); return false; }
    const playing = run.playing && !run.ended;
    if (playing) stepper(dt * speed);
    const camera = tendCam(dt);
    syncAgents(dt);
    if (run.dirty) { run.dirty = false; updateAll(); }
    const moving = settleEmphasis(dt);
    show();
    annT += dt;
    const was = ann;
    trackAnnotations();
    layRays();
    // a card on a crowd cell follows it (and closes when it is gone); keyboard stops follow what is shown
    const P = proxyCurrent();
    if (P) { if (!shownStill(P.agent)) names.hide(); else { P.g.setAttribute('transform', `translate(${F.fx(P.agent.x)} ${F.fx(P.agent.y)})`); names.refresh(); underCard(); } }
    if (annT > 1) { annT = 0; placeProxies(); names.sync(); }
    return playing || moving || camera || unsettled || annFades > 0 || !ann || ann !== was;      // (once more when the words are new: the T cells make way)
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
    } else if (N >= 0.95 * run.wk.K && !awaitDivision()) {
      finish();
      if (!run.pulsed && transplantShown && !RM()) {
        run.pulsed = true;
        transplantBtn.el.classList.remove('is-pulse');
        void transplantBtn.el.offsetWidth;
        transplantBtn.el.classList.add('is-pulse');
      }
    }
  }
  /**
   * whether a tumour that has grown since its T cells were removed is to run on a moment: its last picture says that
   * cells divide, so it ends as one is dividing where a label can stand beside it (4 s at most)
   */
  function awaitDivision() {
    if (!run.toggled || run.sim.pressure !== 'off' || ann?.key !== 'removed') return false;
    run.full ??= run.sim.t;
    if (run.sim.t - run.full > 4) return false;
    syncAgents();
    const probe = g(E.annG), room = findPlaces(['dividingFree'], probe, 0).size > 0;
    probe.remove();
    return !room;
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
  // (a card hides the labels it lies on, and keeps off the lens, or its own off the cell it magnifies, off the corner's
  // text and the cells that labels name)
  const names = F.namer(ctx, { order: () => tabOrder(), keepOut: (rec) => keepOff(rec), onChange: () => seatCard() });
  let onEnds = false;      // whether the open card may lie on cells that labels name (it had no other place off the lens)
  function keepOff(rec) {
    if (!E || !run) return [];
    const lo = ann?.loupe, on = proxyCurrent()?.agent, ends = onEnds ? [] : (ann?.labels || []).filter((L) => !L.lost && !L.tgt.fixed && L.tgt !== on).map((L) => L.tgt);
    return [hudBox(), ...(lo ? [lensBox(rec.kind === 'imed-loupe' ? ringAt(lo.src) : lo.at)] : []), ...ends.map((a) => lensBox({ cx: a.x, cy: a.y, r: a.r }))];
  }
  const cardBox = () => { const p = names.current && E.root.querySelector('.fk-card-plate'), n = (k) => +p.getAttribute(k); return p && { x0: n('x'), y0: n('y'), x1: n('x') + n('width'), y1: n('y') + n('height') }; };
  /** once a card is open: placed again if it lies on the lens though it need not */
  function seatCard() {
    const lo = ann?.loupe, b = cardBox();
    if (!b) onEnds = false;
    else if (!onEnds && lo && names.current.kind !== 'imed-loupe' && boxOver(b, lensBox(lo.at), 0)) { onEnds = true; names.refresh(); }
    underCard();
  }
  /** a label whose cell the card covers steps back with it; the lens's own card needs no line through the cell it magnifies */
  function underCard() {
    const b = cardBox(), lo = ann?.loupe, line = E?.root.querySelector('.fk-card > .fk-lead');
    for (const L of ann?.labels || []) { const q = b && !L.tgt.fixed && (L.last || rimOf(L.tgt, L.at)); L.lab.grp.classList.toggle('imed-under', !!q && boxCircle(b, { cx: q[0], cy: q[1], r: 0 }, 3)); }
    if (b && line && lo && names.current.kind === 'imed-loupe') line.remove();
  }
  const ringAt = (a) => { const q = ringOf(a); return { cx: q.x, cy: q.y, r: q.r }; };
  const lensBox = ({ cx, cy, r }) => ({ x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r });
  function tabOrder() {
    const s = situation();
    if (s === 'escape' || s === 'txGrew') return ['imed-tumor', 'imed-t', 'imed-dying', 'imed-vessel', 'imed-tissue'];
    if (s === 'elimination' || s === 'equilibrium' || s === 'txRej') return ['imed-t', 'imed-tumor', 'imed-dying', 'imed-vessel', 'imed-tissue'];
    return ['imed-tumor', 'imed-t', 'imed-dying', 'imed-vessel', 'imed-tissue'];
  }

  // ---- the ground: the tissue's cells, seen through the camera, and the venule at the field's edge
  const LAYER = { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' };
  let woven = null, gcv = null, groundRaf = 0, stageMap = null, wide = null;
  const vessels = new Map(), RBC = [0.1, 0.17, 0.26, 0.33, 0.41, 0.46, 0.55, 0.62, 0.71, 0.77, 0.86, 0.94];
  /**
   * the venule as the camera sees it at S px per unit: as wide, against the cells, at every scale, its outer wall where
   * the field begins (from close by its far side lies outside the picture) → { ops, pts its middle, w, S }
   */
  function vesselAt(S) {
    const key = `${layName}/${S}`;
    if (!vessels.has(key)) {
      const G = E.G, w = SIZE.vessel * S, base = F.spline(G.vessel, 10).pts, c = F.spline(base.map(([x, y, deg]) => F.polar(x, y, (G.vw - w) / 2, deg - 90)));
      const { ops } = F.glyph((p) => { F.vesselAlong(p, { c, w, kind: 'blood', emph: 'context', rbc: RBC, red: SIZE.red * S, seed: 5 }); return { r: 0 }; });
      vessels.set(key, { ops, pts: c.pts, w, S });
    }
    return vessels.get(key);
  }
  /**
   * The tissue's body cells in the world: each takes what lies nearer to its centre than to any other's, the centres
   * strewn unevenly and some left out, so that the cells differ in size and shape as they do in a section.
   * → [{ x, y, r, v: [x, y, ...] its corners, n: [x, y, rx, ry, lean] its nucleus, tone: 0..2 }]
   */
  function weave() {
    const q = F.rng(11), P = SIZE.tis, X0 = -76, Y0 = -170, N = 39, dy = P * 0.87, M = 51, px = new Float64Array(N * M), py = new Float64Array(N * M), out = [];
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * N + i, gone = q() < 0.09; px[k] = gone ? NaN : X0 + (i + (j % 2) / 2 + (q() - 0.5) * 0.86) * P; py[k] = Y0 + (j + (q() - 0.5) * 0.86) * dy; }
    for (let j = 1; j < M - 1; j++) for (let i = 1; i < N - 1; i++) {
      const o = j * N + i, x = px[o], y = py[o], near = [];
      if (x !== x) continue;
      for (let b = Math.max(0, j - 3); b <= Math.min(M - 1, j + 3); b++) for (let a = Math.max(0, i - 2); a <= Math.min(N - 1, i + 2); a++) { const k = b * N + a; if (k !== o && px[k] === px[k]) { const u = px[k] - x, v = py[k] - y; near.push([u, v, u * u + v * v]); } }
      near.sort((a, b) => a[2] - b[2]);
      // the square round its centre, cut along the middle of the way to each neighbour, the nearest first
      let poly = [-P * 2, -P * 2, P * 2, -P * 2, P * 2, P * 2, -P * 2, P * 2], far = Infinity;
      for (const [u, v, d2] of near) {
        if (d2 > 4 * far) break;
        const h = d2 / 2, cut = [];
        far = 0;
        for (let k = 0, m = poly.length; k < m; k += 2) {
          const ax = poly[k], ay = poly[k + 1], bx = poly[(k + 2) % m], by = poly[(k + 3) % m], da = ax * u + ay * v - h, db = bx * u + by * v - h;
          if (da <= 0) { cut.push(ax, ay); far = Math.max(far, ax * ax + ay * ay); }
          if (da <= 0 !== db <= 0) { const t = da / (da - db), cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t; cut.push(cx, cy); far = Math.max(far, cx * cx + cy * cy); }
        }
        poly = cut;
      }
      const n = poly.length / 2;
      let cx = 0, cy = 0, r = 0, lean = 0, reach = 0;
      for (let k = 0; k < 2 * n; k += 2) { cx += poly[k] / n; cy += poly[k + 1] / n; }
      for (let k = 0; k < 2 * n; k += 2) { const d = Math.hypot(poly[k] - cx, poly[k + 1] - cy); r += d / n; if (d > reach) { reach = d; lean = Math.atan2(poly[k + 1] - cy, poly[k] - cx); } }
      if (n < 4 || r < P * 0.3) continue;
      const nr = P * (0.12 + 0.05 * q());
      for (let k = 0; k < 2 * n; k += 2) { poly[k] += x; poly[k + 1] += y; }
      out.push({ x: x + cx, y: y + cy, r, v: poly, n: [x + cx * 0.6 + (q() - 0.5) * r * 0.3, y + cy * 0.6 + (q() - 0.5) * r * 0.3, nr * 1.25, nr * 0.85, lean], tone: Math.floor(q() * 3) });
    }
    return out;
  }
  /** the patch's edge is no straight line */
  const ripple = (v, a, b) => 9 * Math.sin(v / a) + 4 * Math.sin(v / b);
  /** whether a cell of the tissue is part of the patch: its right (on a narrow plate its lower) edge follows whole cells */
  function inPatch(t) {
    const f = E.G.field, x = X(t.x), y = Y(t.y), r = t.r * E.G.S;
    return f.x1 ? x + r * 0.7 < f.x1 + ripple(y, 47, 19) && x > -r && y > -r && y < E.L.h + r : y + r < f.bottom + 3 && y > -r && x > E.L.x0 - r && x < E.L.x1 + r;
  }
  function placeTissue() { tissue = woven.filter(inPatch).map((t) => ({ grp: 'tissue', x: X(t.x), y: Y(t.y), r: t.r * E.G.S })); }
  /** the stage as the ground's canvas sees it: px per unit and its origin, in device px */
  function measureStage() {
    const m = E.root.getScreenCTM(), rc = gcv?.getBoundingClientRect();
    if (!m || !rc?.width) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    stageMap = { S: m.a * d, e: (m.e - rc.left) * d, f: (m.f - rc.top) * d, W: Math.round(rc.width * d), H: Math.round(rc.height * d) };
  }
  /** the tissue's cells painted on q, whose units are the world's */
  function strew(q, seen) {
    const gr = F.GROUND.healthy, { base, deep } = F.CELL.healthy.cyt, k = 0.92, bodies = [new Path2D(), new Path2D(), new Path2D()], nuclei = new Path2D();
    for (const t of woven) {
      if (!seen(t)) continue;
      const { v, n } = t, m = v.length, p = bodies[t.tone], at = (i) => t.x + (v[i % m] - t.x) * k, up = (i) => t.y + (v[(i + 1) % m] - t.y) * k;
      // the corners rounded off: a side's straight middle, then a curve about the corner
      let ax = at(0), ay = up(0), bx = at(2), by = up(2);
      p.moveTo(ax + (bx - ax) * 0.58, ay + (by - ay) * 0.58);
      for (let i = 4; i <= m + 2; i += 2) { const cx = at(i), cy = up(i); p.quadraticCurveTo(bx, by, bx + (cx - bx) * 0.42, by + (cy - by) * 0.42); p.lineTo(bx + (cx - bx) * 0.58, by + (cy - by) * 0.58); bx = cx; by = cy; }
      p.closePath();
      nuclei.moveTo(n[0] + n[2] * Math.cos(n[4]), n[1] + n[2] * Math.sin(n[4]));
      nuclei.ellipse(n[0], n[1], n[2], n[3], n[4], 0, TAU);
    }
    // what lies between the cells is a shade deeper than they are; it rims the patch too
    q.strokeStyle = F.mix(gr, deep, 0.2); q.lineWidth = SIZE.tis * 0.15; q.lineJoin = 'round';
    for (const p of bodies) q.stroke(p);
    [0.1, 0.17, 0.24].forEach((u, i) => { q.fillStyle = F.mix(gr, base, u); q.fill(bodies[i]); });
    q.fillStyle = F.mix(gr, deep, 0.19); q.fill(nuclei);
  }
  /** the ground: at rest drawn afresh, cell by cell; while the camera moves, a wide picture of it (widen) moved along */
  function paintGround() {
    if (!gcv || !stageMap) return;
    const { S, e, f, W, H } = stageMap, q = gcv.getContext('2d'), F0 = E.G.field;
    if (gcv.width !== W || gcv.height !== H) { gcv.width = W; gcv.height = H; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H);
    if (move && wide) {
      const s = (S * cam.S) / wide.S, x = e + S * cam.x + wide.x * S * cam.S, y = f + S * cam.y + wide.y * S * cam.S;
      q.save(); q.beginPath(); q.moveTo(0, 0);
      if (F0.x1) { for (let v = 0; v <= H; v += 6) q.lineTo(e + S * (F0.x1 - 10 + ripple((v - f) / S, 47, 19)), v); q.lineTo(0, H); } else { q.lineTo(0, f + S * (F0.bottom - 12)); for (let u = 0; u <= W; u += 6) q.lineTo(u, f + S * (F0.bottom - 12 + 0.6 * ripple((u - e) / S, 41, 17))); q.lineTo(W, 0); }
      q.closePath(); q.clip();
      if (Math.abs(s - 1) < 1e-6) q.drawImage(wide.img, Math.round(x), Math.round(y)); else q.drawImage(wide.img, x, y, wide.img.width * s, wide.img.height * s);
      q.restore();
    } else {
      wide = null;
      q.setTransform(S * cam.S, 0, 0, S * cam.S, e + S * cam.x, f + S * cam.y);
      strew(q, inPatch);
    }
    q.setTransform(S, 0, 0, S, e, f);
    // (while the scale changes, the two pictures of the venule pass into each other, each scaled from its outer wall)
    const at = (v, alpha) => { const k = cam.S / v.S, y = (F0.y0 + F0.y1) / 2; q.save(); q.translate(E.wall * (1 - k), y * (1 - k)); q.scale(k, k); F.paintOps(q, v.ops, alpha); q.restore(); };
    at(E.vessel, 1);
    if (zooming()) at(move.v, smooth01(move.t / CAM_T));
  }
  /** a picture of all the tissue that a move shows on its way from a to b (more: a pan may end a little off b) */
  function widen({ a, b }) {
    if (!stageMap) return;
    const { S, e, f, W, H } = stageMap, k = S * (a.S === b.S ? a.S : Math.min(a.S, b.S) * 1.15), m = SIZE.tis * 1.5;
    const side = (c) => [(-e / S - c.x) / c.S, (-f / S - c.y) / c.S, ((W - e) / S - c.x) / c.S, ((H - f) / S - c.y) / c.S], [p, r] = [side(a), side(b)];
    const more = a.S === b.S ? 30 : 1, x0 = Math.min(p[0], r[0]) - more, y0 = Math.min(p[1], r[1]) - more, x1 = Math.max(p[2], r[2]) + more, y1 = Math.max(p[3], r[3]) + more, img = document.createElement('canvas'), q = img.getContext('2d');
    img.width = Math.ceil((x1 - x0) * k); img.height = Math.ceil((y1 - y0) * k);
    q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    strew(q, (t) => t.x > x0 - m && t.x < x1 + m && t.y > y0 - m && t.y < y1 + m);
    wide = { img, x: x0, y: y0, S: k, to: b };
  }
  function draw(root, L, stage) {
    names.hide();
    const G = { ...GEO[L.name] };
    layName = L.name;
    E = { G, L, root, stage, x1: L.x1 };      // x1: the plate's right edge
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, { kinds: kindsFor(L.name), onFrame });
      crLay = L.name;
    }
    fit = null;
    woven ??= weave();
    const base = g(root, { class: 'imed' });
    E.base = base;
    // the venule's name target (the venule itself is painted under the crowd)
    const vc = F.spline(G.vessel);
    E.wall = Math.max(...vc.pts.map(([x]) => x)) + G.vw / 2;      // T cells come into view past it
    const vhit = E.vhit = el('path', { d: F.polyD(vc.pts), fill: 'none', stroke: 'transparent', 'stroke-width': G.vw, 'pointer-events': 'stroke', class: 'imed-vessel' }, base);
    names.add(vhit, { kind: 'imed-vessel', name: NAME.vessel[0], gloss: NAME.vessel[1], fill: F.tone('rbc').text, pad: 0 });
    // HUD: the clock (phase) and the count
    E.hudG = g(base, { class: 'imed-hud' });
    E.clock = F.clock(E.hudG, { x: G.hud[0], y: G.hud[1], value: TXT.hud.ready });
    E.count = F.text(E.hudG, G.hud[0] + 22, G.hud[1] + 18, '', 'fk-gloss fk-num', { fill: INK.type2 });
    // column: chart, meters (or the transplant grid), tally, legend, footnote
    E.chartG = g(base, { class: 'imed-chart' });
    E.whoG = g(base, { class: 'imed-who' });
    E.keyG = g(base, { class: 'imed-key' });
    E.gridG = g(base, { class: 'imed-grid' });
    E.tallyG = g(base, { class: 'imed-tally' });
    drawWho();
    drawTally();
    drawKey(base);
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
    // the crowd, and the tissue under it
    blocks.clear();
    tumorAg.clear(); tAg.clear(); stamps = [];
    if (run) { buildChart(); setColumn(); }
    cutCam();
    syncAgents();
    cutCam();            // (framed anew, now that the T cells have their places)
    syncAgents();
    annKey = null;
    if (run) updateAll(true);
    settleEmphasis(null);
    show();
    layRays();
    cr.draw();
  }

  // ---- the key to the pins, which heads the meters and the transplant's 40 cells alike, and the footnote
  function drawKey(p) {
    const W = E.G.who, F2 = E.G.foot;
    F.lines(E.keyG, W.x, W.y + 18, TXT.legend, 'fk-gloss', { fill: INK.type2 });
    F.lines(p, F2.x, F2.y + 8, F.wrap(TXT.foot, F2.chars), 'fk-note', { fill: INK.type3, lh: 15 });
  }
  /** the transplant's host, as the HUD's third line (the live figure's label) */
  function drawHost() {
    const G = E.G, ls = E.L.name === 'desktop' ? [TXT.host] : TXT.hostShort;
    F.lines(E.hostG, G.hud[0] + 22, G.hud[1] + 35, ls, 'fk-gloss', { fill: INK.type });
    F.setAlpha(E.hostG, 0);
  }

  // ---- "Who is left?": three meters, keyed by their drawn cells, counts at the ends
  const BAR = 10;
  const barD = (x, cy, w) => `M${x},${cy - BAR / 2}h${Math.max(0.1, w)}v${BAR}h${-Math.max(0.1, w)}Z`;
  /** a bar's full length, under it: a shade of the plate */
  const track = (p, x, cy, w) => el('rect', { x, y: cy - BAR / 2, width: w, height: BAR, fill: F.mix(INK.plate, F.RULE, 0.6), 'data-fk-ground': '' }, p);
  function drawWho() {
    const W = E.G.who, p = E.whoG, cmp = E.L.name === 'compact';
    F.text(p, W.x, W.y, TXT.who, 'fk-name', { fill: INK.type });
    F.text(p, W.x + (cmp ? 106 : 108), W.y, TXT.whoGloss, 'fk-gloss', { fill: INK.type3 });
    const y0 = W.y + 50, labW = cmp ? 112 : 134, barX = W.x + labW, barW = W.w - labW - (cmp ? 38 : 44);
    E.meters = TIERS_V.map((v, i) => {
      const h = F.cloneTone(HIDDEN, 'subject'), t = v ? F.tone('cancer', 'subject') : { lit: washed(h.lit), sh: washed(h.sh), line: h.line };
      const cy = y0 + i * W.rowH + 10;
      edCell(p, { x: W.x + 12, y: cy + 3, r: 10, seed: 3 + i, v, at: KEY_AT[v] });
      F.text(p, W.x + 34, cy - 1, TXT.tiers[i][0], 'fk-gloss', { fill: INK.type, attrs: { 'font-weight': 600 } });
      F.text(p, W.x + 34, cy + 14, TXT.tiers[i][1], 'fk-gloss', { fill: INK.type3 });
      track(p, barX, cy, barW);
      const fillG = g(p);
      const s = F.solid(fillG, barD(barX, cy, 0.1), { lit: t.lit, sh: t.sh, line: t.line }, { size: BAR, line: true, lw: 0.8 });
      let clipR = null;
      if (v === 0) {
        const id = F.uid(p, 'imhb');
        const cp = el('clipPath', { id }, p);
        clipR = el('rect', { x: barX, y: cy - BAR / 2, width: 0, height: BAR }, cp);
        const hl = g(p, { 'clip-path': `url(#${id})`, opacity: 0.85 });
        for (let k = -14; k < barW + 14; k += 4) el('line', { x1: barX + k, y1: cy + BAR / 2, x2: barX + k + BAR, y2: cy - BAR / 2, stroke: t.line, 'stroke-width': 1.1 }, hl);
      }
      const num = F.text(p, barX + barW + 8, cy + 5, '0', 'fk-gloss fk-num', { fill: INK.type2 });
      return { s, clipR, num, barX, barW, cy, w: -1 };
    });
  }
  const TIERS_V = [4, 2, 0];
  function setWho(n, total) {
    if (!E?.meters) return;
    E.meters.forEach((m, i) => {
      const w = total ? Math.max(n[i] ? 2 : 0, (m.barW * n[i]) / total) : 0;
      if (Math.abs(w - m.w) > 0.05) {
        m.w = w;
        m.s.set(barD(m.barX, m.cy, w));
        F.setAlpha(m.s.grp, w > 0.2 ? 1 : 0);
        m.clipR?.setAttribute('width', F.fx(w));
      }
      const s = String(n[i]);
      if (m.num.textContent !== s) m.num.textContent = s;
    });
  }

  // ---- kills against new cells, from a reference point that the phase names
  const TALLY = 28;
  function drawTally() {
    const T = E.G.tally, p = E.tallyG, cmp = E.L.name === 'compact';
    E.tallyHead = F.caps(p, T.x, T.y, TXT.tally.start, { fill: INK.type2 });
    const labW = cmp ? 100 : 112, barX = T.x + labW, barW = T.w - labW - (cmp ? 38 : 44);
    const rows = [
      { name: TXT.killed, icon: (q, x, y) => F.cancerCell(q, { x, y, r: 10.5, seed: 4, state: 'apoptotic', level: 'M', lw: 0.95 }), role: (() => { const t = F.tone('cd8', 'context'); return { lit: t.lit, sh: t.sh, line: t.line }; })() },
      { name: TXT.newCells, icon: (q, x, y) => edBody(q, { x, y, r: 10.5, seed: DIV_SEEDS[0], state: 'dividing' }), role: (() => { const t = F.tone('cancer', 'context'); return { lit: t.lit, sh: t.sh, line: t.line }; })() },
    ];
    E.tally = rows.map((R, i) => {
      const cy = T.y + 24 + i * TALLY;
      R.icon(p, T.x + 11, cy);
      F.text(p, T.x + 34, cy + 5, R.name, 'fk-gloss', { fill: INK.type });
      track(p, barX, cy, barW);
      const s = F.solid(g(p), barD(barX, cy, 0.1), R.role, { size: BAR, line: true, lw: 0.8 });
      const num = F.text(p, barX + barW + 8, cy + 5, '0', 'fk-gloss fk-num', { fill: INK.type2 });
      return { s, num, barX, barW, cy, w: -1 };
    });
    E.verdict = F.text(p, T.x, T.y + 24 + 2 * TALLY + 4, '', 'fk-gloss', { fill: INK.type2 });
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
      if (Math.abs(w - m.w) > 0.05) { m.w = w; m.s.set(barD(m.barX, m.cy, w)); F.setAlpha(m.s.grp, w > 0.2 ? 1 : 0); }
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
    // (beside the title where there is room, else under it, the key to the pins a line lower)
    const wide = E.L.name === 'desktop', [mx, my] = wide ? [W.x + 172, W.y] : [W.x, W.y + 17];
    F.verdictMark(p, { x: mx + 6, y: my - 4, kind: 'no', s: 11, color: INK.type, w: 1.7 });
    F.text(p, mx + 17, my, TXT.gridGloss, 'fk-gloss', { fill: INK.type3 });
    const cols = 10, step = cmp ? 30 : Math.min(32, (W.w - 8) / cols), r = wide ? 9 : 8.2, rowStep = wide ? 30 : 26, top = wide ? 58 : 70;
    E.grid = run.lin0.map((dots, i) => {
      const cx = W.x + 12 + (i % cols) * step, cy = W.y + top + Math.floor(i / cols) * rowStep;
      const q = g(p);
      const cell = (emph) => { q.replaceChildren(); edCell(q, { x: cx, y: cy + 2, r, seed: 1 + ((i * 5) % 7), v: dots, reach: 4.6, emph }); };
      cell('subject');
      const x = F.verdictMark(p, { x: cx, y: cy + 2, kind: 'no', s: r * 1.9, color: INK.type, w: 1.9 });
      F.setAlpha(x, 0);
      return { x, cell, dead: false };
    });
  }
  function setGrid() {
    if (!E?.grid || !run) return;
    E.grid.forEach((m, i) => {
      const dead = !(run.sim.lin[i] > 0);
      if (dead !== m.dead) { m.dead = dead; F.setAlpha(m.x, dead ? 1 : 0); m.cell(dead ? 'context' : 'subject'); }
    });
  }
  /** the column shows the meters, or (in a transplant test) the 40 cells */
  function setColumn() {
    if (!E) return;
    const tx = run?.kind === 'transplant';
    drawGrid();
    F.setAlpha(E.whoG, tx ? 0 : 1);
    F.setAlpha(E.gridG, tx ? 1 : 0);
    if (tx && E.L.name !== 'desktop') E.keyG.setAttribute('transform', 'translate(0 17)'); else E.keyG.removeAttribute('transform');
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
    F.text(p, (x0 + x1) / 2, C.bot + 20, tx ? TXT.xTitleTx : TXT.xTitle, 'fk-gloss', { fill: INK.type2, anchor: 'middle' });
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
    // the plateau, named once there is one: the middle of the counts from where its band begins to the last that is no
    // higher, so that the rise at its end, which is told as escape only later, does not lift the number as it comes
    const band = bands.find((b) => b.phase === 'equilibrium'), inB = band ? H.filter((h) => h.t >= band.t0 && h.t <= band.t1) : [], top = inB.length ? nearestHist(band.t0).N * 1.1 : 0;
    while (inB.length && inB[inB.length - 1].N > top) inB.pop();
    const eq = inB.length ? { t0: band.t0, t1: inB[inB.length - 1].t } : null;
    let nk = '';
    if (eq && sx(eq.t1) - sx(eq.t0) > 30) {
      const level = inB.map((h) => h.N).sort((a, b) => a - b)[inB.length >> 1];
      const n = Math.max(5, Math.round(level / 5) * 5);
      const mx = (sx(eq.t0) + sx(eq.t1)) / 2, cuts = bands.filter((b) => b.phase === 'noT').map((b) => sx(b.t0));
      nk = `${n}|${Math.round(mx)}|${cuts.map(Math.round)}`;
      const nb = ch.noteBox, [lx, ly] = [sx(last.t), sy(last.N)];
      if (nk !== ch.noteKey || (nb && lx > nb.x0 - 5 && lx < nb.x1 + 5 && ly > nb.y0 - 2 && ly < nb.y1 + 2)) {
        ch.noteKey = nk; ch.noteBox = null;
        ch.noteG.replaceChildren();
        // its leader ends on the line, where the line is at that number, as near the band's middle as can be
        const end = inB.map((h) => [sx(h.t), sy(h.N)]).sort((p, q) => Math.abs(p[1] - sy(n)) * 6 + Math.abs(p[0] - mx) - Math.abs(q[1] - sy(n)) * 6 - Math.abs(q[0] - mx))[0] || [mx, sy(level)];
        // just above the plateau (else just below it), inside the plot, clear of the grid lines and of the line itself (the
        // fall before it, the rise after it), on its own side of the dashed line where the T cells were removed; in two
        // lines where one is too long. A leader only when it has to stand off
        const ty = sy(level), pts = H.map((h) => [sx(h.t), sy(h.N)]);
        // the nearest place to the plateau (above it before below, sliding along it if the fall or the rise
        // is in the way); none when no place is clear (a plateau that is really a slow rise, on a phone)
        const cands = [];
        for (const d of [-10, -15, -21, -28, -36, -46, 19, 25, 33, 41]) for (const dx of [0, 10, -10, 20, -20, 30, -30, 40, -40, 60, -60, 80, -80]) cands.push([mx + dx, ty + d, Math.abs(d) + (d > 0 ? 12 : 0) + Math.abs(dx) * 0.6]);
        cands.sort((p, q) => p[2] - q[2]);
        for (const [name, gloss] of [[`about ${n} cells`, []], [`about ${n}`, ['cells']]]) {
          const b0 = F.measureLabel(ch.noteG, { x: mx, y: ty, name, gloss, anchor: 'middle' });
          const boxAt = ([x, y]) => ({ x0: b0.x0 + x - mx, x1: b0.x1 + x - mx, y0: b0.y0 + y - ty, y1: b0.y1 + y - ty });
          const fits = (b) => b.x0 >= ch.x0 + 2 && b.x1 <= ch.x1 && b.y0 >= ch.top + 2 && b.y1 <= ch.bot - 3 && ch.gridY.every((gy) => b.y0 - 2 > gy || b.y1 + 2 < gy) && !cuts.some((x) => (x > mx ? b.x1 + 4 > x : b.x0 - 4 < x))
            && !pts.some(([x, y]) => x > b.x0 - 5 && x < b.x1 + 5 && y > b.y0 - 2 && y < b.y1 + 2);
          const at = cands.find((c) => fits(boxAt(c)));
          if (!at) continue;
          const b = ch.noteBox = boxAt(at), gap = at[1] < ty ? end[1] - b.y1 : b.y0 - end[1], off = at[0] < sx(eq.t0) || at[0] > sx(eq.t1);
          F.label(ch.noteG, { x: at[0], y: at[1], name, gloss, anchor: 'middle', fill: INK.type, to: gap > 10 || off ? [end] : null });
          break;
        }
      }
    } else if (ch.noteKey) { ch.noteKey = ''; ch.noteBox = null; ch.noteG.replaceChildren(); }
  }

  // ---------------------------------------------------------------- annotations: labels and the loupe
  // Each situation names a loupe (a staged picture of its mechanism, joined to a live source cell) and
  // two or three crowd labels. Places are chosen when the situation starts: the loupe beside a cell it
  // can magnify (short rays), each label beside a cell it names (short leaders), all clear of every crowd
  // cell (T cells included), the venule, the HUD, the tags and each other (the label audit cannot see
  // the canvas). While a run plays the crowd moves under them: a label whose cell is gone or has walked off
  // takes another close by or waits, the loupe takes another source or place when its lines come to run over
  // the crowd (tendLoupe), and what the growing tumour reaches is placed again. When a run stops all of it is
  // looked over once more (settlePlaces).
  let annKey = null, annFades = 0, ann = null, annCheckT = 0;
  const ANN = {
    ready: { loupe: 'easy', labels: ['tumor', 'tcells', 'easy', 'faint'] },
    elimination: { loupe: 'easy', labels: ['tcells', 'killed', 'easy', 'faint'] },
    equilibrium: { loupe: 'faint', labels: ['tcells', 'hidden', 'killed', 'dividing'] },
    on: { loupe: 'faint', labels: ['killed'] },
    escape: { loupe: 'nothing', labels: ['hiddenDiv', 'tfew'] },
    eliminated: { loupe: null, labels: ['tnone'] },
    off: { loupe: 'unedited', labels: ['easyOff', 'dividingFree'] },
    removed: { loupe: 'spared', labels: ['removed', 'dividingFree'] },
    tx: { loupe: 'easy', labels: ['hostT'] },
    txRej: { loupe: 'killed', labels: ['hostT'] },
    txGrew: { loupe: 'nothing', labels: ['hiddenDiv', 'hostT'] },
    txGrewNew: { loupe: 'nothing', labels: ['hiddenNew', 'hostT'] },
  };
  // the loupe's fixed places per layout (when none beside a source is clear), in order of preference; sides: where its labels go
  const LOUPES = {
    desktop: [{ cx: 660, cy: 152, r: 90, sides: ['left', 'above', 'below'] }, { cx: 676, cy: 134, r: 80, sides: ['above', 'below', 'left'] }, { cx: 176, cy: 184, r: 88, sides: ['right', 'rightHigh', 'below'] }, { cx: 664, cy: 610, r: 88, sides: ['above', 'left'] }],
    tablet: [{ cx: 506, cy: 140, r: 72, sides: ['left', 'below'] }, { cx: 520, cy: 124, r: 62, sides: ['below', 'left'] }, { cx: 116, cy: 132, r: 60, sides: ['right', 'rightHigh', 'below'] }, { cx: 516, cy: 426, r: 60, sides: ['above', 'left'] }],
    compact: [{ cx: 76, cy: 114, r: 52, sides: ['right', 'rightHigh'] }, { cx: 72, cy: 108, r: 46, sides: ['right', 'rightHigh', 'below'] }, { cx: 268, cy: 114, r: 48, sides: ['left', 'below'] }, { cx: 270, cy: 360, r: 46, sides: ['above', 'left'] }, { cx: 72, cy: 360, r: 46, sides: ['above', 'right'] }],
  };
  // fixed label places per layout (when none beside a cell is clear): [x, y, anchor]
  const SLOT = {
    desktop: { tl: [76, 116, 'start'], ml: [76, 400, 'start'], bl: [76, 664, 'start'], bc: [330, 692, 'start'], br: [596, 676, 'start'], mr: [636, 420, 'start'], tr: [470, 100, 'start'], tc: [300, 100, 'start'] },
    tablet: { tl: [48, 86, 'start'], ml: [48, 300, 'start'], bl: [48, 476, 'start'], br: [430, 478, 'start'], mr: [470, 300, 'start'], tr: [340, 80, 'start'] },
    compact: { low: [11, 382, 'start'], tl: [20, 80, 'start'], bl: [20, 392, 'start'], br: [192, 394, 'start'], mr: [220, 240, 'start'], tr: [180, 82, 'start'], ml: [20, 230, 'start'] },
  };
  const isT = (a) => a.grp === 't' && !a.dive && (a.alpha ?? 1) > 0.6 && a.y > a.r && a.y < E.L.h - a.r;
  const farFromT = (a) => !agents.some((t) => t.grp === 't' && within(t.x - a.x, t.y - a.y, E.G.r.c * 3.4));
  // the venule's wall, for a label: a point on its near side at u along it, or the nearest to a block's middle
  const vesselPoint = (u) => { const [x, y] = F.spline(E.G.vessel).at(u); return { x: x + E.G.vw / 2, y, r: 2, fixed: true }; };
  const VESSEL_AT = [0.36, 0.3, 0.44, 0.52, 0.6, 0.68, 0.76];
  const nearVessel = (at) => VESSEL_AT.map(vesselPoint).sort((p, q) => Math.hypot(p.x - at[0], p.y - at[1]) - Math.hypot(q.x - at[0], q.y - at[1]))[0];
  const LAB = {
    tcells: { slots: ['tl', 'bl', 'ml', 'tc', 'low'], name: 'Killer T cells', gloss: ['arrive from the blood'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    tumor: { slots: ['bc', 'bl', 'br', 'mr'], name: 'A young tumor', gloss: ['each cell shows 0–4 pins'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor', pick: (at) => nearestAgent((a) => a.grp === 'tumor', at) },
    killed: { slots: ['br', 'mr', 'bc', 'bl'], name: 'Killed', gloss: ['shrinks and breaks up'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.4, pick: (at) => nearestAgent((a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.4, at) },
    easy: { slots: ['bc', 'br', 'bl', 'mr'], name: 'Easy to spot', gloss: ['recognized,', 'then killed'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && !a.div && a.cell.dots >= 3, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && !a.div && a.cell.dots >= 3, at) },
    faint: { slots: ['bc', 'br', 'bl', 'mr'], name: 'Faint', gloss: ['often missed'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && !a.div && (a.cell.dots === 1 || a.cell.dots === 2), pick: (at) => nearestAgent((a) => a.grp === 'tumor' && !a.div && (a.cell.dots === 1 || a.cell.dots === 2), at) },
    hidden: { slots: ['ml', 'bl', 'bc', 'br'], name: 'Hidden', gloss: ['nothing to recognize'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots === 0, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0, at) },
    dividing: { slots: ['bl', 'bc', 'ml', 'br'], name: 'Dividing', gloss: ['away from T cells'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.div && farFromT(a), pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.div && farFromT(a), at) },
    dividingFree: { slots: ['br', 'bc', 'mr', 'bl'], name: 'Dividing', gloss: ['nothing holds them back'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.div, at) },
    hiddenDiv: { slots: ['br', 'bc', 'mr', 'bl'], name: 'Hidden cells divide', gloss: ['unchecked'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots === 0, pref: (a) => a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0 && a.div, at) || nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0, at) },
    hiddenNew: { short: true, slots: ['br', 'bc', 'mr', 'bl'], name: 'New hidden cells', gloss: ['arose as the', 'survivors divided'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots === 0, pref: (a) => a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0 && a.div, at) || nearestAgent((a) => a.grp === 'tumor' && a.cell.dots === 0, at) },
    tfew: { slots: ['tl', 'ml', 'bl', 'tc', 'low'], name: 'Killer T cells', gloss: ['few targets left'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    tnone: { slots: ['tl', 'bl', 'ml', 'low'], name: 'Killer T cells', gloss: ['nothing left to find'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
    easyOff: { slots: ['tl', 'ml', 'tc', 'bl'], name: 'Easy to spot', gloss: ['never edited'], fill: () => F.tone('cancer').text, ok: (a) => a.grp === 'tumor' && a.cell.dots >= 3, pref: (a) => !a.div, pick: (at) => nearestAgent((a) => a.grp === 'tumor' && a.cell.dots >= 3 && !a.div, at) },
    removed: { slots: ['tl', 'ml', 'bl'], name: 'T cells removed', gloss: ['none leave the blood'], fill: () => F.tone('cd8').text, pick: nearVessel },
    hostT: { slots: ['bl', 'tl', 'ml', 'bc', 'low'], name: 'Killer T cells', gloss: ['the new host’s own'], fill: () => F.tone('cd8').text, ok: isT, pick: (at) => nearestAgent(isT, at) },
  };
  function nearestAgent(test, at) {
    let best = null, bd = Infinity;
    for (const a of agents) {
      if (!test(a)) continue;
      const d = Math.hypot(a.x - at[0], a.y - at[1]);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  /**
   * the point of a cell's outline that faces `from` (a dividing cell is pinched at the waist); of a tumour cell's, just
   * inside it, so that the end belongs to no neighbour, and clear of its pins
   */
  const rimOf = (a, from) => {
    if (!a) return null;
    if (a.fixed) return [a.x, a.y];
    let q = Math.atan2(from[1] - a.y, from[0] - a.x);
    if (a.grp === 'tumor' && !a.div && a.cell.dots) {
      const pins = PIN_AT[a.cell.dots][a.v], deg = (q * 180) / Math.PI, off = (d) => pins.every((p) => Math.abs(((deg + d - p + 540) % 360) - 180) >= 24);
      q += (([0, 8, -8, 16, -16, 24, -24, 32, -32, 40, -40].find(off) ?? 0) * Math.PI) / 180;
    }
    const r = (a.r || 6) * (a.scale ?? 1) * (a.grp === 't' ? 1 : 0.9) * (a.div ? 0.8 + 0.3 * Math.cos(2 * (q - (a.v * Math.PI) / 4)) : 1);
    return [a.x + Math.cos(q) * r, a.y + Math.sin(q) * r];
  };
  // the longest leader a crowd label may have: a label that has none so short waits for a cell nearer by
  const LEAD = { desktop: 104, tablet: 84, compact: 66 };
  /** of the cells a label may name (its own test, `ok`), the nearest whose straight leader is short enough and crosses no cell, line or other text */
  function clearPick(Ls, box, pts, taken, avoid = [], max = LEAD[E.L.name]) {
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, first = Ls.pick([cx, cy]);
    if (!first || first.fixed) return first;
    const test = (a) => (!Ls.ok || Ls.ok(a)) && a.grp === first.grp && (a.grp !== 'tumor' || (a.cell.dots === 0) === (first.cell.dots === 0)) && (a.alpha ?? 1) > 0.5 && (first.grp !== 'tumor' || !!a.div === !!first.div);
    const cands = agents.filter(test).map((a) => [Math.hypot(a.x - cx, a.y - cy), a]).sort((p, q) => p[0] - q[0]).slice(0, 24);
    for (const [, a] of cands) {
      const t = rimOf(a, [cx, cy]), s0 = F.leaderFrom(box, t);
      if (Math.hypot(t[0] - s0[0], t[1] - s0[1]) <= max && !boxHits(box, [a], 6) && leaderClear(s0, t, a, pts, taken, avoid)) return a;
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
  /** every crowd mark text keeps off: tumour cells, the dying, T cells, those half faded too (the audit cannot see the canvas) */
  const crowdPts = () => agents.filter((a) => a.grp === 'tumor' || a.grp === 'dying' || (a.grp === 't' && (a.alpha ?? 1) > 0.05));
  /** (a cell's pins count with it) */
  const boxHits = (b, pts, m = 8) => pts.some((a) => { const r = (a.r || 6) * (a.scale ?? 1) + m + (a.cell?.dots ? E.G.r.pin * 0.7 : 0); return a.x + r > b.x0 && a.x - r < b.x1 && a.y + r > b.y0 && a.y - r < b.y1; });
  /** whether a T cell stands level with a block of text and close to its end, where it reads as the text's own sign */
  const signed = (b, pts) => pts.some((a) => a.grp === 't' && a.y > b.y0 - 2 && a.y < b.y1 + 2 && a.x + a.r > b.x0 - SIGN - 2 && a.x - a.r < b.x1 + SIGN + 2);
  const boxOver = (b, c, m = 6) => b.x0 - m < c.x1 && b.x1 + m > c.x0 && b.y0 - m < c.y1 && b.y1 + m > c.y0;
  const boxCircle = (b, c, m = 10) => { const nx = clamp(c.cx, b.x0, b.x1), ny = clamp(c.cy, b.y0, b.y1); return Math.hypot(nx - c.cx, ny - c.cy) < c.r + m; };
  /** a segment (a leader, a loupe ray) through a box */
  const boxSeg = (b, [p, q], m = 4) => {
    const n = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5));
    for (let i = 0; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; if (x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m) return true; }
    return false;
  };
  /** how far text keeps off a crowd cell (phones have less room) */
  const crowdM = () => (E.L.name === 'compact' ? 3.5 : 10);
  /** a line broken into two of about the same length */
  function halve(line) { let n = Math.ceil(line.length / 2), out; do out = F.wrap(line, n++); while (out.length > 2); return out; }
  /** a label's block at (0, 0) for each anchor, its three measured in one pass, once per layout (each measurement makes the browser lay the stage out) */
  const blocks = new Map();
  function blocksOf(set, name, gloss) {
    const key = `${name}|${gloss.join('|')}`, ANS = ['start', 'end', 'middle'];
    if (!blocks.has(key)) {
      const M = {};
      F.labels(ANS.map((an) => [set, { x: 0, y: 0, name, gloss, anchor: an, to: null, measure: true }])).forEach((r, i) => { M[ANS[i]] = r.box; });
      blocks.set(key, M);
    }
    return blocks.get(key);
  }
  const shiftBox = (m, x, y) => ({ x0: m.x0 + x, x1: m.x1 + x, y0: m.y0 + y, y1: m.y1 + y, nameY: m.nameY + y });
  /** inside the design box (the narrowest plate this layout is drawn on) and the patch */
  function inField(b) {
    const f = E.G.field, x1 = Math.min(f.x1 ?? E.L.w, E.L.w) - 8;
    return b.x0 >= (E.L.name === 'compact' ? 6 : 8) && b.x1 <= x1 && b.y0 >= 4 && b.y1 <= Math.min(f.y1 + 4, E.L.h - 4);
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
  const growM = () => (!run || !run.playing || run.ended ? 0 : (['escape', 'txGrew', 'tx', 'off', 'removed'].includes(situation()) ? 26 : 12) * (E.L.name === 'compact' ? 0.5 : 1));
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
  const LOUPE_DIRS = Array.from({ length: 32 }, (_, k) => [Math.cos((k * TAU) / 32), Math.sin((k * TAU) / 32)]);

  function buildAnnotations(key) {
    const spec = ANN[key] || { loupe: null, labels: [] };
    const kinds = loupeKinds(spec);
    // it stays where it is when the same situation is laid out again (or the run begins) and nothing has reached it
    const was = ann && (ann.key === key || (ann.key === 'ready' && key === 'elimination')) ? ann.loupe : null;
    const kept = was && !was.stale && kinds.includes(was.kind) && was.set.parentNode === E.annG && agents.includes(was.src) && !loupeHit(was, crowdPts()) ? was : null;
    const olds = [...E.annG.querySelectorAll(':scope > .imed-ann-set')].filter((o) => o !== kept?.set);
    const lset = kept ? kept.set : g(E.annG, { class: 'imed-ann-set' }), set = g(E.annG, { class: 'imed-ann-set' });
    const before = ann ? [...ann.boxes, ...(ann.loupe ? [lensBox(ann.loupe.at)] : [])] : [];
    ann = { key, set, labels: [], loupe: null, boxes: [], fixed: [], rays: [], stillOk: !run || !run.playing || run.ended };
    // text keeps off every crowd cell and the venule (both on the canvas, unseen by the audit); in a phone's still the
    // T cells make way for the loupe
    const pts = tumourPts(), crowd = [...(RM() && E.L.name === 'compact' ? pts : crowdPts()), ...vesselPts()], gm = growM();
    const far = { desktop: 40, tablet: 30, compact: 20 }[E.L.name], fixed = [{ ...hudBox(), far }, ...(stamps = tagBoxes().map((b) => ({ ...b, far: 8, tag: true })))];
    E.bannerG.replaceChildren();
    if (key === 'eliminated' || key === 'txRej') fixed.push({ ...drawBanner(key === 'eliminated' ? TXT.bannerElim : TXT.bannerRej), far });
    ann.fixed = fixed;
    const taken = fixed.slice();
    // the loupe first, beside its source cell
    if (kept) { ann.loupe = kept; taken.push(...kept.avoid); }
    else {
      let at = null;
      for (const kind of kinds) { const f = findLoupe(lset, kind, pts, crowd, taken, gm); if (f && (!at || f.cross < at.cross)) at = f; if (at && at.cross <= (at.kind === 'easy' && ann.stillOk ? 3 : 1) * CROSS) break; }
      if (at) { ann.loupe = drawLoupe(lset, at.kind, at.Lp, at.plan, taken, crowd); if (ann.loupe) ann.loupe.set = lset; }
    }
    if (!ann.loupe) E.lpHit.style.display = 'none';
    ann.boxes = taken.slice(fixed.length);
    placeLabels(spec.labels.filter(needed).filter((id) => !EXTRA.includes(id)), set);
    placeLabels(spec.labels.filter(needed).filter((id) => EXTRA.includes(id)), set);
    F.setAlpha(E.hostG, run?.kind === 'transplant' ? 1 : 0);
    // every older set fades out (one still fading in is turned round; one fading out goes on), and the new one fades
    // in: after it where the two overlap, so that one set's text never sits on the other's, else as it goes
    const after = [...ann.boxes, ...(ann.loupe ? [lensBox(ann.loupe.at)] : [])];
    if (olds.length) swapSets(olds, kept ? [set] : [lset, set], before.some((p) => after.some((q) => boxOver(p, q))));
    placeProxies();
    names.sync();
  }
  // (named only where the other labels leave room)
  const EXTRA = ['easy', 'faint'];
  /** (a crowd label does not say again what the loupe's says) */
  const needed = (id) => !(ann.loupe && { easy: 'easy', faint: 'faint', hidden: 'nothing', easyOff: 'unedited' }[id] === ann.loupe.kind);
  /** what a situation's loupe may show, by preference: only a kind of cell that there is */
  const loupeKinds = ({ loupe }) => {
    const there = (lo, hi) => run.sim.cells.some((c) => c.dots >= lo && c.dots <= hi);
    if (loupe !== 'easy' && loupe !== 'faint') return loupe && !(loupe === 'unedited' && !there(3, 4)) && !(loupe === 'spared' && !there(1, 2)) ? [loupe] : [];
    const list = [...(loupe === 'easy' && there(3, 4) ? ['easy'] : []), ...(there(1, 2) ? ['faint'] : [])];
    return list.length || !there(0, 0) ? list : ['nothing'];
  };
  /** the clearest place there is for a loupe of one of `kinds`, of those that will do (ok), or null */
  function seekLoupe(kinds, ok) {
    const probe = g(E.annG), all = [...crowdPts(), ...vesselPts()], pts = tumourPts();
    let at = null;
    for (const kind of kinds) {
      const f = findLoupe(probe, kind, pts, all, ann.fixed, growM());
      if (f && ok(f) && !(at?.cross <= f.cross)) at = f;
      if (at?.cross <= CROSS) break;
    }
    probe.remove();
    return at;
  }
  /**
   * where the crowd labels `ids` can go (set: where their text is measured; gm: how far more they keep off the crowd):
   * each clear of the crowd, the venule, the loupe with its source ring and rays, and the text there is → id → place
   */
  function findPlaces(ids, set, gm) {
    const obst = [...crowdPts(), ...vesselPts()], old = ann.labels.filter((L) => ids.includes(L.id));
    const fading = ann.fading && performance.now() < ann.fading.until ? ann.fading.boxes : [];      // a loupe on its way out
    traceRays();
    if (ann.loupe) { const q = ringOf(ann.loupe.src); obst.push({ x: q.x, y: q.y, r: q.r + 2 }); }
    const bare = obst.filter((a) => a.grp !== 't'), seen = new Map();
    const places = (order, ban = []) => {
      const taken = [...ann.fixed, ...fading, ...ann.boxes.filter((q) => !old.some((L) => L.box === q))], segs = [...ann.rays, ...ann.labels.filter((L) => !old.includes(L)).map((L) => leaderOf(L))], out = new Map();
      for (const id of order) {
        const seek = (Ls, obst) => {
          const put = (gap, k) => placeNear(Ls, set, obst, taken, segs, gm, gap, DIRS, id === order[0] ? ban : [], k, seen) || placeSlot(Ls, set, obst, taken, segs, gap, k);
          const at = put(16, 1) || put(11, 1) || put(11, 0.4) || placeNear(Ls, set, obst, taken, segs, gm * 0.25, 11, LOUPE_DIRS, [], 0.4, seen);       // well apart from the other text, if there is room
          return at && { ...at, gloss: Ls.gloss };
        };
        // (narrower if it must be, on a phone; in a still the T cells may make way for it; short: or its name alone)
        const Ls = LAB[id], slim = E.L.name === 'compact' && Ls.gloss.length < 2 && Ls.gloss[0].length > 14 && { ...Ls, gloss: halve(Ls.gloss[0]) };
        const at = seek(Ls, obst) || (slim && seek(slim, obst)) || (RM() && (seek(Ls, bare) || (slim && seek(slim, bare)) || (Ls.short && E.L.name === 'compact' && seek({ ...Ls, gloss: [] }, bare)))) || null;
        if (!at) continue;
        taken.push(at.box); segs.push([at.s0, at.rim]);
        out.set(id, at);
      }
      return out;
    };
    // (the first label may have taken the only place of the next: then the other way round)
    let found = places(ids);
    // (one that has no place even by itself is not sought further)
    const most = found.size < ids.length && ids.length > 1 ? found.size + ids.filter((id) => !found.has(id) && places([id]).size).length : found.size;
    if (found.size < most) { const f = places(ids.slice().reverse()); if (f.size > found.size) found = f; }
    // (in a picture that stands still there is time to try the first in other places too)
    if (run.started && (!run.playing || run.ended)) for (const order of [ids, ids.slice().reverse()]) {
      const ban = [];
      for (let k = 0; k < 13 && found.size < most; k++) {
        const f = places(order, ban), b = f.get(order[0])?.box;
        if (f.size > found.size) found = f;
        if (!b) break;
        ban.push([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]);
      }
    }
    return found;
  }
  /** the crowd labels `ids` drawn into `set`; one that has no place waits (trackAnnotations tries again) → the labels placed */
  function placeLabels(ids, set) {
    if (!ids.length) return [];
    const found = findPlaces(ids, set, growM());
    return ids.filter((id) => found.has(id)).map((id) => {
      const at = found.get(id), Ls = LAB[id];
      const lab = F.label(set, { x: at.x, y: at.y, name: Ls.name, gloss: at.gloss, anchor: at.anchor, fill: Ls.fill(), to: [at.rim] });
      const L = { id, lab, tgt: at.tgt, at: at.at, box: at.box, len0: Math.hypot(at.rim[0] - at.s0[0], at.rim[1] - at.s0[1]) };
      ann.boxes.push(at.box); ann.labels.push(L);
      return L;
    });
  }
  /** a label's leader as it stands: from its block to its cell's rim */
  const leaderOf = (L) => { const q = L.last || rimOf(L.tgt, L.at); return [F.leaderFrom(L.box, q), q]; };
  /** whether what a label names is gone, or no longer what it says */
  const targetGone = (L) => !L.tgt.fixed && (!agents.includes(L.tgt) || (!!LAB[L.id].ok && !LAB[L.id].ok(L.tgt)));
  const longLeader = (L) => { const [p, q] = leaderOf(L); return Math.hypot(p[0] - q[0], p[1] - q[1]) > LEAD[E.L.name] * 1.15; };
  /** whether a leader runs over ground, off every tumour cell but its own (still: off the T cells too) */
  const overGround = (L, still = false) => L.tgt.fixed || leaderClear(...leaderOf(L), L.tgt, still ? crowdPts() : tumourPts(), [], []);
  /** the loupe's ring round its source: one cell, or a killed cell with the T cell at it → { x, y, r } */
  const ringOf = (a) => a.ring || { x: a.x, y: a.y, r: E.G.r.src };
  /** whether a loupe lies on the ring round a source */
  const onRing = (a, Lp) => { const q = ringOf(a); return within(q.x - Lp.cx, q.y - Lp.cy, Lp.r + q.r + 3); };
  const raysOf = (a, Lp) => { const q = ringOf(a); return F.tangents(q.x, q.y, q.r, Lp.cx, Lp.cy, Lp.r); };
  /** the loupe's two joining lines as they stand (its source moves) */
  function traceRays() { const lo = ann.loupe; ann.rays = lo ? raysOf(lo.src, lo.at) : []; }
  /** the cells a label may name, the outermost first (their labels can sit beside them); preferred ones first */
  function nearTargets(Ls) {
    if (!Ls.ok) return VESSEL_AT.map((u, i) => [vesselPoint(u), i * 6]);
    const [mx, my] = tumourMid(), out = (a) => Math.hypot(a.x - mx, a.y - my);
    const list = agents.filter((a) => Ls.ok(a) && (a.alpha ?? 1) > 0.5);
    const pre = list.filter((a) => !Ls.pref || Ls.pref(a)).sort((p, q) => out(q) - out(p)).slice(0, 20);
    const rest = Ls.pref ? list.filter((a) => !Ls.pref(a)).sort((p, q) => out(q) - out(p)).slice(0, 20) : [];
    return [...pre.map((a) => [a, 0]), ...rest.map((a) => [a, 40])];
  }
  /** whether a leader from s0 to t (on tgt's rim), its dot included, keeps off text, other cells, the loupe and other lines */
  function leaderClear(s0, t, tgt, obst, taken, segs) {
    const lo = ann.loupe?.at;
    const n = Math.max(6, Math.ceil(Math.hypot(t[0] - s0[0], t[1] - s0[1]) / 4));
    for (let k = 1; k <= n; k++) {
      const u = k / n, x = s0[0] + (t[0] - s0[0]) * u, y = s0[1] + (t[1] - s0[1]) * u;
      if (taken.some((b) => x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3)) return false;
      if (lo && within(x - lo.cx, y - lo.cy, lo.r + 3)) return false;
      if (obst.some((c) => c !== tgt && !(tgt.fixed && c.grp === 'vessel') && within(c.x - x, c.y - y, (c.r || 6) * (c.scale ?? 1) + (c.grp === 't' ? 3 : 1.5)))) return false;
    }
    return !segs.some(([p, q]) => segsCross(s0, t, p, q));
  }
  /**
   * a crowd label beside the cell it names: of the places around the cells it may name, the one with the
   * shortest leader whose block keeps off every crowd mark, the loupe, its rays and the other text, and
   * whose leader crosses no cell, text or other line (ban: centres of places already tried; k: how much of its distance
   * it keeps from the corner's text and the banner, `far`; seen: the places weighed so far in this search, by list, each
   * with what the crowd and the loupe say of it, which stays the same while the other labels are tried here and there)
   */
  function placeNear(Ls, set, obst, taken, segs, gm, gap, dirs = DIRS, ban = [], k = 1, seen = new Map()) {
    const key = `${Ls.name}|${Ls.gloss}|${gm}|${dirs.length}|${obst.length}`, lo = ann.loupe?.at;
    if (!seen.has(key)) seen.set(key, placesNear(Ls, set, gm, dirs));
    for (const c of seen.get(key)) {
      const b = c.box;
      if (c.free === false || ban.some(([x, y]) => within((b.x0 + b.x1) / 2 - x, (b.y0 + b.y1) / 2 - y, 18)) || taken.some((t) => boxOver(b, t, t.far ? t.far * k : gap)) || segs.some((s) => boxSeg(b, s))) continue;
      c.free ??= inField(b) && !(lo && boxCircle(b, lo)) && !boxHits(b, obst, crowdM() + gm) && !(Ls.ok !== isT && signed(b, obst)) && leaderClear(c.s0, c.rim, c.tgt, obst, [], []);
      if (c.free && leaderClear(c.s0, c.rim, c.tgt, [], taken, segs)) return c;
    }
    return null;
  }
  /** the places round the cells a label may name, the shortest leader first */
  function placesNear(Ls, set, gm, dirs) {
    const tg = nearTargets(Ls), max = LEAD[E.L.name];
    if (!tg.length) return [];
    const M = blocksOf(set, Ls.name, Ls.gloss);
    const cands = [];
    for (const [a, pen] of tg) {
      const ar = a.fixed ? 2 : (a.r || 6) * (a.scale ?? 1);
      for (const [ux, uy] of dirs) {
        const an = ux > 0.38 ? 'start' : ux < -0.38 ? 'end' : 'middle', m = M[an];
        const hw = (m.x1 - m.x0) / 2, hh = (m.y1 - m.y0) / 2;
        const R = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-3 ? hh / Math.abs(uy) : Infinity);
        for (const d of [18, 27, 38, 52, 72, 100]) {
          const rr = ar + d + gm + R, cx = a.x + ux * rr, cy = a.y + uy * rr;
          const x = cx - (m.x0 + m.x1) / 2, y = cy - (m.y0 + m.y1) / 2;
          const box = shiftBox(m, x, y), rim = rimOf(a, [cx, cy]), s0 = F.leaderFrom(box, rim);
          const len = Math.hypot(rim[0] - s0[0], rim[1] - s0[1]);
          if (len <= max) cands.push({ x, y, anchor: an, box, tgt: a, at: [cx, cy], rim, s0, score: len + pen + (an === 'middle' ? 8 : 0) });
        }
      }
    }
    return cands.sort((p, q) => p.score - q.score);
  }
  /** the layout's fixed places (when no place beside a cell is clear) */
  function placeSlot(Ls, set, obst, taken, segs, gap, k = 1) {
    const S = SLOT[E.L.name], lo = ann.loupe?.at;
    for (const sk of Ls.slots) {
      const [x, y, anchor] = S[sk] || [];
      if (x == null) continue;
      const box = shiftBox(blocksOf(set, Ls.name, Ls.gloss)[anchor], x, y);
      if (!inField(box) || boxHits(box, obst, crowdM()) || (Ls.ok !== isT && signed(box, obst)) || taken.some((t) => boxOver(box, t, t.far ? t.far * k : gap)) || (lo && boxCircle(box, lo)) || segs.some((s) => boxSeg(box, s))) continue;
      const tgt = clearPick(Ls, box, obst, taken, segs);
      if (!tgt) continue;
      const at = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2], rim = rimOf(tgt, at);
      return { x, y, anchor, box, tgt, at, rim, s0: F.leaderFrom(box, rim) };
    }
    return null;
  }
  /** has the growing tumour reached the loupe (still: or any crowd cell its labels)? */
  function loupeHit(lo, hit = tumourPts()) {
    const c = lo.at;
    return !clearOf(tumourPts(), c, -(E.G.r.c * 0.1)) || lo.avoid.some((b) => boxHits(b, hit, 2));
  }
  function drawBanner(text) {
    const B = E.G.banner, cmp = E.L.name === 'compact';
    const t = F.text(E.bannerG, B.cx, B.cy, text, cmp ? 'fk-name' : 'fk-head', { fill: INK.type, anchor: 'middle' });
    let bb; try { bb = t.getBBox(); } catch { bb = { x: B.cx - 150, y: B.cy - 16, width: 300, height: 20 }; }
    const pad = cmp ? 8 : 18;
    const r = el('rect', { x: bb.x - pad, y: bb.y - pad + 2, width: bb.width + 2 * pad, height: bb.height + 2 * pad - 4, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1, 'data-fk-ground': '' }, E.bannerG);
    E.bannerG.insertBefore(r, t);
    return { x0: bb.x - pad, y0: bb.y - pad + 2, x1: bb.x + bb.width + pad, y1: bb.y + bb.height + pad - 2 };
  }

  // ---- the loupe interiors: staged pictures of the mechanism
  const LOUPE_NAME = {
    easy: ['Recognition, magnified', 'A killer T cell’s receptor meets a neoantigen on MHC class I; the ring marks the contact.'],
    faint: ['A faint cell, magnified', 'Two neoantigens: a passing T cell often fails to trigger.'],
    nothing: ['Nothing to recognize, magnified', 'Hidden cells show no neoantigen on MHC class I, so the T cell passes by.'],
    killed: ['A kill, magnified', 'The tumor cell dies by apoptosis; the killer T cell moves on.'],
    unedited: ['An unedited cell, magnified', 'Four neoantigens on MHC class I. No T cells have killed such cells here, so many are left.'],
    spared: ['A faint cell, magnified', 'With the T cells gone, nothing finds it, and it divides.'],
  };
  /** what the loupe's labels name (LENS's parts), the picture mirrored by f: at, the point that orders the labels */
  function loupeLabels(kind, f, side) {
    const cT = F.tone('cancer').text, tT = F.tone('cd8').text;
    const L = {
      easy: [['cell', 'Easy to spot', E.L.name === 'compact' && SIDE_DIR[side][0] ? ['recognized,', 'then killed'] : ['recognized, then killed'], cT]],
      faint: [['cell', 'Faint', ['often missed'], cT]],
      nothing: [['cell', 'Nothing to recognize', ['no neoantigen on MHC I'], cT]],
      killed: [['cell', 'Killed', ['shrinks and breaks up'], cT], ['t', 'Moves on', [], tT]],
      unedited: [['cell', 'Easy to spot', ['never edited'], cT]],
      spared: [['cell', 'Faint', ['no T cells to find it'], cT]],
    }[kind] || [];
    return L.map(([part, name, gloss, fill]) => { const [x, y, r, keep] = LENS[kind].parts[part]; return { at: [x * f[0], y * f[1]], r, keep: keep.map((d) => flipDeg(d, f)), name, gloss, fill }; });
  }
  /** where a loupe label's leader ends: on the rim of the cell it names, facing the label's block, clear of the cell's pins */
  function loupeTarget(Lp, sp, box) {
    const k = Lp.r / 108, cx = Lp.cx + sp.at[0] * k, cy = Lp.cy + sp.at[1] * k, r = sp.r * k * 0.93;
    const s0 = F.leaderFrom(box, [cx, cy]), a0 = (Math.atan2(s0[1] - cy, s0[0] - cx) * 180) / Math.PI;
    const clear = (a) => sp.keep.every((d) => Math.abs(((a - d + 540) % 360) - 180) >= 21);
    const a = ([0, 6, -6, 12, -12, 18, -18, 24, -24, 32, -32, 40, -40].map((d) => a0 + d).find(clear) ?? a0) * (Math.PI / 180);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }
  // where a loupe's labels go on each side, and the way that side faces
  const SIDE_DIR = { right: [1, 0], rightHigh: [0.71, -0.71], left: [-1, 0], below: [0, 1], above: [0, -1] };
  // how the picture is mirrored for each side, so that the T cell stands away from the labels
  const SIDE_FLIP = { right: [1, 1], rightHigh: [1, 1], left: [-1, 1], below: [1, 1], above: [1, -1] };
  /**
   * the loupe's labels: on the side of Lp whose blocks keep clear (of every crowd mark, the text so far,
   * each other) with the shortest leaders, a side that faces the source counting against it (its rays
   * come from there; solo: only the main cell's; slide: a lone label may stand higher or lower beside the lens than its
   * middle, up of its radii). Upper label to the upper target (beside the loupe), left label to the left target
   * (under or over it): no crossing. → { out, sum, flip } or null
   */
  function loupePlan(set, kind, Lp, crowd, taken, u = null, solo = false, slide = false) {
    let best = null;
    for (const side of Lp.sides) for (const up of slide && SIDE_DIR[side][0] && !SIDE_DIR[side][1] ? [0, -0.4, 0.4, -0.8, 0.8] : [0]) {
      const specs = loupeLabels(kind, SIDE_FLIP[side], side).slice(0, solo ? 1 : 9).sort((a, b) => a.at[1] - b.at[1]), byX = specs.slice().sort((a, b) => a.at[0] - b.at[0]), n = specs.length;
      const out = [];
      let sum = 0, ok = true;
      for (let i = 0; i < n && ok; i++) {
        const sp = specs[i], left = byX.indexOf(sp) === 0;
        if (up && n > 1) { ok = false; break; }
        const dy = n === 1 ? up * Lp.r : (i === 0 ? -0.34 : 0.4) * Lp.r, dyHi = n === 1 ? -0.3 * Lp.r : (i === 0 ? -0.7 : -0.08) * Lp.r;
        let x, y, anchor;
        if (side === 'right') { x = Lp.cx + Lp.r + 16; y = Lp.cy + dy; anchor = 'start'; }
        else if (side === 'rightHigh') { x = Lp.cx + Lp.r * 0.9 + 16; y = Lp.cy + dyHi; anchor = 'start'; }
        else if (side === 'left') { x = Lp.cx - Lp.r - 16; y = Lp.cy + dy; anchor = 'end'; }
        else {
          const j = n === 1 ? -1 : left ? 0 : 1;
          x = n === 1 ? Lp.cx : Lp.cx + (j === 0 ? -1 : 1) * Math.max(0.12 * Lp.r, 13); anchor = n === 1 ? 'middle' : j === 0 ? 'end' : 'start';
          y = side === 'below' ? Lp.cy + Lp.r + 26 : Lp.cy - Lp.r - 13 - 17 * sp.gloss.length;
        }
        const box = shiftBox(blocksOf(set, sp.name, sp.gloss)[anchor], x, y);
        if (!inField(box) || boxHits(box, crowd, crowdM()) || taken.some((t) => boxOver(box, t, t.far ? Math.max(8, t.far / 2) : 12)) || out.some((o) => boxOver(box, o.box))) { ok = false; break; }
        const t = loupeTarget(Lp, sp, box), s0 = F.leaderFrom(box, t);
        sum += Math.hypot(t[0] - s0[0], t[1] - s0[1]);
        // (a leader over another cell of the picture: only if there is no other way)
        const q = Lp.r / 108;
        if (specs.some((o) => o !== sp && Array.from({ length: 13 }, (_, j) => j / 13).some((v) => within(s0[0] + (t[0] - s0[0]) * v - Lp.cx - o.at[0] * q, s0[1] + (t[1] - s0[1]) * v - Lp.cy - o.at[1] * q, (o.r + 3) * q)))) sum += 400;
        out.push({ ...sp, x, y, anchor, box, t });
      }
      if (!ok) continue;
      sum += Math.abs(up) * 20;
      if (u) { const d = SIDE_DIR[side]; sum += Math.max(0, -(d[0] * u[0] + d[1] * u[1])) * 60; }
      if (!best || sum < best.sum) best = { out, sum, flip: SIDE_FLIP[side] };
    }
    return best;
  }
  /**
   * the loupe beside its source, so its rays stay short: places around the outermost cells it can
   * magnify, the nearest that keeps clear of the tumour, the venule, the HUD and the tags and whose
   * labels fit (a T cell hidden under it counts against it, and lines that run over the crowd much more); else the
   * layout's fixed places; else, with less room, the same again with one label, for its main cell. Never without a name
   * → { kind, Lp, plan, cross (how many cells its lines run over) } or null
   */
  function findLoupe(set, kind, pts, crowd, taken, gm) {
    let best = null;
    // (while a run plays, with room for the tumour to grow into, or else with less)
    for (const m of gm ? [gm * 1.5, gm * 0.5] : [0]) for (const solo of [false, true]) {
      const f = findLoupeWith(set, kind, pts, crowd, taken, m, solo);
      if (f && (!best || f.cross < best.cross)) best = f;
      if (best && best.cross <= CROSS) return best;
    }
    return best;
  }
  function findLoupeWith(set, kind, pts, crowd, taken, gm, solo) {
    const P = LOUPES[E.L.name], f = E.G.field, fx1 = Math.min(f.x1 ?? E.L.w, E.L.w);
    const vpts = F.spline(E.G.vessel).pts, vw = E.G.vw;
    const okCircle = (c) => c.cx - c.r >= 10 && c.cx + c.r <= fx1 - 10 && c.cy - c.r >= f.y0 + 2 && c.cy + c.r <= f.y1 - 6
      && !vpts.some((q) => within(q[0] - c.cx, q[1] - c.cy, c.r + vw / 2 + 4))
      && !taken.some((b) => boxCircle(b, c, 6)) && staysClear(pts, c, (E.L.name === 'compact' ? 5 : 10) + gm);
    const tests = LOUPE_TESTS[kind] || [];
    // its sources: the outermost cell it can magnify on each side of the tumour (eighteen sectors), and how deep it lies
    const [mx, my] = tumourMid(), srcs = [], sector = (a) => Math.floor((Math.atan2(a.y - my, a.x - mx) / TAU) * 18);
    tests.forEach((test, ti) => {
      if (srcs.length > 5) return;              // enough of the kind it prefers
      const far = new Map();
      for (const a of agents) {
        if (!test(a) || srcs.some(([b]) => b === a)) continue;
        const d = Math.hypot(a.x - mx, a.y - my), k = sector(a);
        if (!(far.get(k)?.[1] >= d)) far.set(k, [a, d]);
      }
      for (const [a] of far.values()) srcs.push([a, ti, deepOf(a) + atRisk(a) / 1.5]);
    });
    // (for the young tumour of the mount, which leaves room on every side, a coarser search does)
    const fine = run.started, cands = [];
    for (const r of [P[0].r, P[1].r]) for (const [s, ti, deep] of srcs) for (const [ux, uy] of fine ? LOUPE_DIRS : DIRS) for (const gap of (fine ? [20, 34, 52, 74, 100] : [20, 40, 66]).map((d) => d + E.G.r.src)) {
      cands.push({ c: { cx: s.x + ux * (r + gap), cy: s.y + uy * (r + gap), r }, u: [ux, uy], score: gap + ti * 80 + deep * 1.5 + (r === P[0].r ? 0 : 24) + Math.max(0, s.y + uy * (r + gap) - my) * 0.4 + Math.max(0, E.wall + 70 - (s.x + ux * (r + gap) - r)) * 0.6 + (E.G.side > 0 ? Math.max(0, s.x + ux * (r + gap) - E.L.w / 2) * 3 : 0) + ((cands.length * 0.618) % 1) * 8 });
    }
    cands.sort((p, q) => p.score - q.score);
    // (places alike in distance come in a mixed order, so that the ones tried lie on every side)
    let best = null, tried = 0;
    for (const cd of cands) {
      if ((best && cd.score >= best.score) || tried >= (!fine ? 60 : solo ? 90 : 180)) break;
      if (!okCircle(cd.c)) continue;
      tried++;
      const Lp = { ...cd.c, sides: Object.keys(SIDE_DIR) };
      if (!pickLoupeSource(kind, Lp)) continue;
      const plan = loupePlan(set, kind, Lp, crowd, taken, cd.u, solo);
      if (!plan) continue;
      // (a T cell cut by the rim counts more than one hidden whole)
      const hidT = agents.reduce((n, a) => { const d = a.grp === 't' ? Math.hypot(a.x - Lp.cx, a.y - Lp.cy) - Lp.r : Infinity; return n + (d > a.r + 4 ? 0 : d > -a.r ? 2 : 1); }, 0);
      let score = cd.score + hidT * 40 + plan.sum * 0.25;
      if (best && score >= best.score) continue;
      const src = loupeSource(kind, Lp, plan.out.map((L) => L.box), crowd, true), cross = crossed(src, Lp, crowd);
      if (!src) continue;
      score += raysOver(src, Lp, crowd) * 24 + deepOf(src) + (cross > CROSS ? 300 : 0);
      if ((!best || score < best.score) && tied(src, Lp, taken)) best = { kind, Lp, plan, score, cross };
    }
    if (best && best.cross <= CROSS) return best;
    const fixed = fixedLoupe(set, kind, pts, crowd, taken, solo);
    return !best || (fixed && fixed.cross < best.cross) ? fixed : best;
  }
  const clearOf = (pts, c, m) => !pts.some((a) => within(a.x - c.cx, a.y - c.cy, c.r + (a.r || 6) + m)
    || (a.cell?.dots && !a.div && within(a.x - c.cx, a.y - c.cy, c.r + a.r + E.G.r.pin + 4) && headsOf(a).some(([x, y]) => within(x - c.cx, y - c.cy, c.r + E.G.r.pin * 0.4 + 2))));
  /** the same where the cells will stand once the camera has panned, too */
  const staysClear = (pts, c, m) => clearOf(pts, c, m) && (!move || zooming() || clearOf(pts, { ...c, cx: c.cx - move.b.x + cam.x, cy: c.cy - move.b.y + cam.y }, m));
  /** of the layout's fixed places, the one with the shortest and clearest lines to a source (solo: only its main cell is named) */
  function fixedLoupe(set, kind, pts, crowd, taken, solo) {
    return LOUPES[E.L.name].filter((Lp) => staysClear(pts, Lp, E.L.name === 'compact' ? 4 : 10) && !taken.some((b) => boxCircle(b, Lp, 6)) && pickLoupeSource(kind, Lp)).map((Lp, i) => {
      const plan = loupePlan(set, kind, Lp, crowd, taken, null, solo, true);
      const boxes = plan && plan.out.map((L) => L.box), clear = plan && loupeSource(kind, Lp, boxes, crowd, true), src = clear || (plan && loupeSource(kind, Lp, boxes, crowd));
      if (!tied(src, Lp, taken)) return null;
      const cross = crossed(src, Lp, crowd) + (clear ? 0 : 50);
      return { kind, Lp, plan, cross, cost: raysOver(src, Lp, crowd) * 24 + deepOf(src) + (cross > CROSS ? 300 : 0) + Math.hypot(src.x - Lp.cx, src.y - Lp.cy) - Lp.r + i * 40 };
    }).filter(Boolean).sort((p, q) => p.cost - q.cost)[0] || null;
  }
  // how many of the crowd's cells the lines of a loupe, which are drawn under them, may meet
  const CROSS = 4;
  /** how many of the crowd's cells the two lines from a source's ring to the loupe run over */
  function crossed(src, Lp, crowd) {
    if (!src) return 0;
    const T = raysOf(src, Lp), q0 = ringOf(src);
    let n = 0;
    for (const c of crowd) {
      if (c === src || within(c.x - Lp.cx, c.y - Lp.cy, Lp.r) || within(c.x - q0.x, c.y - q0.y, q0.r)) continue;
      if (T.some(([p, q]) => { const vx = q[0] - p[0], vy = q[1] - p[1], t = clamp(((c.x - p[0]) * vx + (c.y - p[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1); return within(p[0] + vx * t - c.x, p[1] + vy * t - c.y, (c.r || 6) + 1); })) n++;
    }
    return n;
  }
  /** the same, with those that the source's ring takes in beside its own cell */
  function raysOver(src, Lp, crowd) {
    if (!src) return 0;
    return crossed(src, Lp, crowd) + crowd.reduce((n, c) => n + (c !== src && within(c.x - src.x, c.y - src.y, E.G.r.src + (c.r || 6) * 0.5) ? 1 : 0), 0);
  }
  /** whether a source is close enough to its loupe to be seen as its own, and no text or banner lies on the lines between them */
  function tied(src, Lp, taken) {
    return !!src && within(src.x - Lp.cx, src.y - Lp.cy, Lp.r * 2.6 + 60) && !raysOf(src, Lp).some((t) => taken.some((b) => boxSeg(b, t, 0)));
  }
  /** what counts against a tumour cell as the loupe's source: T cells close to it, which may kill it at once */
  const atRisk = (a) => (!run.playing || a.grp !== 'tumor' || !a.cell.dots ? 0 : Math.min(60, 20 * agents.reduce((n, t) => n + (t.grp === 't' && within(t.x - a.x, t.y - a.y, E.G.r.c * 4) ? 1 : 0), 0)));
  /** how deep in the tumour a cell lies: px from its outermost cell on that side (eighteen sectors) */
  let deepAs = null, deepIn = null;
  function deepOf(a) {
    if (deepAs !== agents) {
      const [mx, my] = tumourMid(), edge = new Map(), sector = (q) => Math.floor((Math.atan2(q.y - my, q.x - mx) / TAU) * 18), far = (q) => Math.hypot(q.x - mx, q.y - my);
      for (const q of tumourPts()) edge.set(sector(q), Math.max(edge.get(sector(q)) || 0, far(q)));
      deepAs = agents; deepIn = (q) => Math.max(0, (edge.get(sector(q)) || 0) - far(q));
    }
    return deepIn(a);
  }
  /** the loupe's source: of the cells it can magnify whose lines keep off its labels, a near one whose lines cross few others (strict: null when
   *  all have lines over the labels) */
  function loupeSource(kind, Lp, avoid, crowd, strict = false) {
    const tests = LOUPE_TESTS[kind] || [], list = [];
    for (const a of agents) {
      const ti = tests.findIndex((t) => t(a));
      if (ti >= 0 && !onRing(a, Lp)) list.push([a, Math.hypot(a.x - Lp.cx, a.y - Lp.cy) + ti * 80 + atRisk(a)]);
    }
    list.sort((p, q) => p[1] - q[1]);
    let best = null, bc = Infinity;
    for (const [a, d] of list) {
      if (d >= bc) break;
      const wide = !avoid.length || linesClear(a, Lp, avoid);
      if (!wide && !linesClear(a, Lp, avoid, 2)) continue;
      const c = d + raysOver(a, Lp, crowd) * 24 + deepOf(a) * 1.5 + (wide ? 0 : 30);         // (lines close by a label: rather not)
      if (c < bc) { bc = c; best = a; }
    }
    return best || (strict ? null : list[0]?.[0] || null);
  }
  function drawLoupe(set, kind, Lp, plan, taken, crowd) {
    const k = Lp.r / 108, placedL = plan.out;
    // the source: one whose joining lines keep off the loupe's labels
    const avoid = placedL.map((L) => L.box);
    const src = loupeSource(kind, Lp, avoid, crowd);
    if (!src) return null;
    const lp = F.loupe(set, { cx: Lp.cx, cy: Lp.cy, r: Lp.r, from: ringOf(src), layout: E.L.name, k });
    // the rim: a fine even line, so that the picture inside is what leads
    lp.rim.remove();
    // its two lines run over the ground, under the crowd
    if (!rays) { rays = el('svg', { 'aria-hidden': 'true', focusable: 'false' }); Object.assign(rays.style, LAYER); }
    cr.canvas.before(rays);
    lp.under = lp.tangents.map((l) => { l.style.display = 'none'; const c = l.cloneNode(false); c.style.display = ''; return c; });
    lp.grp.insertBefore(el('circle', { cx: Lp.cx, cy: Lp.cy, r: Lp.r, fill: 'none', stroke: F.INK2, 'stroke-width': 1.5 }), lp.labels);
    lensArt(lp.inner, kind, plan.flip);
    for (const L of placedL) {
      F.label(lp.labels, { x: L.x, y: L.y, name: L.name, gloss: L.gloss, anchor: L.anchor, fill: L.fill, to: [L.t] });
      taken.push(L.box);
    }
    // the loupe's picture is named too (one target per layout, moved here: the namer keeps every record)
    E.lpCircle.setAttribute('cx', F.fx(Lp.cx)); E.lpCircle.setAttribute('cy', F.fx(Lp.cy)); E.lpCircle.setAttribute('r', F.fx(Lp.r - 4));
    E.lpHit.style.display = '';
    return { lp, kind, src, at: Lp, avoid };
  }
  // the cells a loupe can magnify, by preference
  const LOUPE_TESTS = {
    easy: [(a) => a.grp === 'tumor' && !a.div && a.cell.dots >= 3],
    faint: [(a) => a.grp === 'tumor' && !a.div && (a.cell.dots === 1 || a.cell.dots === 2)],
    nothing: [(a) => a.grp === 'tumor' && !a.div && a.cell.dots === 0, (a) => a.grp === 'tumor' && a.cell.dots === 0],
    // (a killed cell with its killer; a T cell only when no killed cell is left)
    killed: [(a) => a.grp === 'dying' && !!a.ring, (a) => a.grp === 'dying', (a) => a.grp === 't' && !agents.some((q) => q.grp === 'dying')],
    unedited: [(a) => a.grp === 'tumor' && !a.div && a.cell.dots === 4, (a) => a.grp === 'tumor' && !a.div && a.cell.dots === 3],
    spared: [(a) => a.grp === 'tumor' && !a.div && a.cell.dots === 2, (a) => a.grp === 'tumor' && !a.div && a.cell.dots === 1],
  };
  /**
   * whether the lines joining a source to the loupe cross none of its labels, nor their leaders (each label's region
   * runs to the rim point facing it, where its leader enters), with m px to spare
   */
  function linesClear(a, Lp, avoid, m = 7) {
    const zones = avoid.map((b) => {
      const ang = Math.atan2((b.y0 + b.y1) / 2 - Lp.cy, (b.x0 + b.x1) / 2 - Lp.cx), rx = Lp.cx + Math.cos(ang) * Lp.r, ry = Lp.cy + Math.sin(ang) * Lp.r;
      return { x0: Math.min(b.x0, rx) - m, y0: Math.min(b.y0, ry) - m, x1: Math.max(b.x1, rx) + m, y1: Math.max(b.y1, ry) + m };
    });
    return raysOf(a, Lp).every((t) => {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, x = t[0][0] + (t[1][0] - t[0][0]) * u, y = t[0][1] + (t[1][1] - t[0][1]) * u;
        if (zones.some((z) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1)) return false;
      }
      return true;
    });
  }
  function pickLoupeSource(kind, Lp, avoid = []) {
    const far = (a) => !onRing(a, Lp);
    const tests = LOUPE_TESTS[kind] || [];
    // with nothing to avoid every candidate is clear: the nearest of the first kind there is (the first
    // in the crowd's order among equals, as the sort below keeps it), found without sorting every kind
    if (!avoid.length) {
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
    for (const L of lists) { const a = L.find((q) => linesClear(q, Lp, avoid)); if (a) return a; }
    for (const L of lists) if (L.length) return L[0];
    return null;
  }
  /** each frame: leaders follow their cells, the loupe's source ring follows its cell (re-picked if gone) */
  function trackAnnotations() {
    if (!E || !run || zooming() || (!ann && performance.now() < annHold)) return;
    // a transplant of an unedited tumour that grew: none of the 40 was hidden, so its hidden cells are new
    const key = situation() === 'txGrew' && run.source?.unedited ? 'txGrewNew' : situation();
    const now = performance.now();
    let tick = false;
    if (key !== annKey) { annKey = key; annCheckT = now; buildAnnotations(key); }
    else if (now - annCheckT > 260 || ann?.labels.some((L) => !L.lost && boxHits(L.box, tumourPts(), -2))) { annCheckT = now; tick = true; settlePlaces(key, false); }
    if (!ann) return;
    // places were chosen clear of every crowd cell; once a run stops (a pause, an end), check once that no
    // T cell has since walked under a label and that each label has its cell close by, and place again if not
    const still = !run.playing || run.ended;
    if (!still) ann.stillOk = false;
    else if (!ann.stillOk) { ann.stillOk = true; annCheckT = now; settlePlaces(key, true); }
    for (const L of ann.labels) {
      // a target that is gone, or no longer what the label says (a division that ended, a body faded), is re-picked
      // with the same clear-leader test as at first; with none, the label hides until there is one
      // so is one whose cell has walked off: its leader grown long, or crossing a cell, a line or its own words
      const Ls = LAB[L.id];
      const others = () => ann.labels.filter((o) => o !== L && !o.lost).map(leaderOf);
      const gone = targetGone(L);
      let strayed = false;
      if (!gone && (tick || (!still && !L.lost)) && !L.tgt.fixed) {
        const under = boxHits(L.box, [L.tgt], 2);
        const q = rimOf(L.tgt, L.at), s0 = F.leaderFrom(L.box, q);
        strayed = under || Math.hypot(q[0] - s0[0], q[1] - s0[1]) > Math.min(LEAD[E.L.name], Math.max(60, 2 * L.len0)) || !leaderClear(s0, q, L.tgt, crowdPts(), [L.box, ...ann.fixed], [...others(), ...ann.rays]);
      }
      // (once it is hidden it stays so until a check finds it a clear cell)
      if (L.lost && !tick) continue;
      if (gone || strayed) {
        L.last = null;
        const n = clearPick(Ls, L.box, crowdPts(), [...ann.fixed, ...ann.boxes.filter((b) => b !== L.box)], [...others(), ...ann.rays]);
        if (n) L.tgt = n; else if (gone || longLeader(L) || boxHits(L.box, [L.tgt], 2) || !overGround(L, true)) { L.lab.grp.setAttribute('display', 'none'); L.lost ||= now; continue; }
      }
      if (L.lost) { L.lost = 0; L.lab.grp.removeAttribute('display'); }
      const p = rimOf(L.tgt, L.at);
      if (p && (Math.abs(p[0] - (L.last?.[0] ?? -1)) > 0.3 || Math.abs(p[1] - (L.last?.[1] ?? -1)) > 0.3)) { L.lab.retarget(L.off ? [p[0] - L.off[0], p[1] - L.off[1]] : p); L.last = p; }
    }
    // (what some labels name is short-lived, a division or a death: they are tried at every check)
    if (tick && !still) replaceLabels(waiting(500));
    const lo = ann.loupe;
    if (!lo) {
      // a loupe that had no room is tried again now and then
      if (tick && !still && ANN[ann.key]?.loupe && now - loupeTried > 600) { loupeTried = now; const at = seekLoupe(loupeKinds(ANN[ann.key]), (f) => f.cross <= CROSS); if (at) moveLoupe(at); }
      return;
    }
    let gone = !agents.includes(lo.src);
    if (gone) { const n = loupeSource(lo.kind, lo.at, lo.avoid, tumourPts()); if (n) { lo.src = n; gone = false; if (!still) tick = true; } }
    if (gone && still) { lo.stale = true; buildAnnotations(key); return; }
    if (!still && (gone || tick || loupeHit(lo))) {
      const at = tendLoupe(lo, now, gone);
      if (at) { annCheckT = now; moveLoupe(at); return; }
      // the tumour has no such cell any more, or leaves it no room: the lens goes until there is another it can show
      if (gone || lo.out) { swapSets([lo.set], [], false); E.lpHit.style.display = 'none'; ann.boxes = ann.boxes.filter((b) => !lo.avoid.includes(b)); ann.loupe = null; ann.rays = []; return; }
    }
    lo.lp.source.set(ringOf(lo.src));
  }
  /** the loupe's two lines as they stand, on their own layer between the ground and the crowd */
  let rays = null;
  function layRays() {
    if (!rays) return;
    const lo = zooming() ? null : ann?.loupe;
    if (!lo) { rays.replaceChildren(); return; }
    if (rays.firstChild !== lo.lp.under[0]) rays.replaceChildren(...lo.lp.under);
    for (const k of ['viewBox', 'preserveAspectRatio']) if (E.root.hasAttribute(k) && rays.getAttribute(k) !== E.root.getAttribute(k)) rays.setAttribute(k, E.root.getAttribute(k));
    lo.lp.tangents.forEach((l, i) => { for (const k of ['x1', 'y1', 'x2', 'y2']) lo.lp.under[i].setAttribute(k, l.getAttribute(k)); });
    const op = (n) => (n.style.visibility === 'hidden' ? 0 : +(n.style.opacity || 1));
    rays.style.opacity = op(lo.set) * op(lo.lp.source.grp);
  }
  /** all annotations go: the camera moves, and they are placed anew once it stands */
  function clearAnn() {
    if (!ann) return;
    swapSets([...E.annG.querySelectorAll(':scope > .imed-ann-set')], [], false);
    E.bannerG.replaceChildren(); E.lpHit.style.display = 'none';
    names.hide();
    ann = null; annKey = null;
  }
  /** the crowd's labels go along with their cells as the camera pans */
  function carryLabels(dx, dy) {
    for (const L of ann?.labels || []) {
      if (L.tgt.fixed) continue;
      L.off = [(L.off?.[0] || 0) + dx, (L.off?.[1] || 0) + dy];
      L.lab.grp.setAttribute('transform', `translate(${F.fx(L.off[0])} ${F.fx(L.off[1])})`);
      for (const k of ['x', 'y']) for (const i of [0, 1]) L.box[k + i] += k === 'x' ? dx : dy;
      L.at = [L.at[0] + dx, L.at[1] + dy];
      F.setAlpha(L.lab.grp, astray(L) ? 0 : 1);        // (it is placed anew at the next check)
    }
  }
  /** whether a label has been carried off the field, or onto the venule, the corner's text or the loupe and its words */
  const astray = (L) => !inField(L.box) || boxHits(L.box, vesselPts(), 3) || ann.fixed.some((b) => boxOver(L.box, b, 4)) || (!!ann.loupe && (boxCircle(L.box, ann.loupe.at, 4) || ann.loupe.avoid.some((b) => boxOver(L.box, b, 4))));
  /** one set of annotations gives way to another: at once if a run stands still, else as it fades in (over: before it) */
  function swapSets(olds, news, over) {
    const fade = !RM() && ctx.visible;
    for (const o of olds) {
      if (!fade) { gsap.killTweensOf(o); o.remove(); continue; }
      if (o.dataset.out) continue;
      o.dataset.out = '1';
      gsap.killTweensOf(o);
      annFades++;
      gsap.to(o, { autoAlpha: 0, duration: over ? F.DUR.quick * 0.4 : F.DUR.quick, ease: F.EASE.fade, onComplete: () => { o.remove(); annFades--; } });
    }
    if (!fade) annFades = 0;
    if (fade) for (const o of news) { F.setAlpha(o, 0); gsap.to(o, { autoAlpha: 1, duration: F.DUR.quick, ease: F.EASE.fade, delay: over ? F.DUR.quick * 0.4 : 0, onUpdate: layRays }); }
  }
  /** the loupe goes to a better place (findLoupe's), or comes back; the crowd's labels stay, but for those in its way */
  function moveLoupe(at) {
    const old = ann.loupe, set = g(null, { class: 'imed-ann-set' });
    E.annG.prepend(set);
    ann.boxes = ann.boxes.filter((b) => !old?.avoid.includes(b));
    const lo = ann.loupe = drawLoupe(set, at.kind, at.Lp, at.plan, [], crowdPts());
    traceRays();
    if (!lo) { set.remove(); E.lpHit.style.display = 'none'; swapSets(old ? [old.set] : [], [], false); return; }
    lo.set = set;
    ann.boxes.push(...lo.avoid);
    const is = [lensBox(lo.at), ...lo.avoid], was = old ? [lensBox(old.at), ...old.avoid] : [];
    for (const L of ann.labels.filter((o) => !needed(o.id))) { L.lab.grp.remove(); ann.labels = ann.labels.filter((o) => o !== L); ann.boxes = ann.boxes.filter((b) => b !== L.box); }
    const inWay = ann.labels.filter((L) => is.some((b) => boxOver(L.box, b)) || ann.rays.some((r) => boxSeg(L.box, r) || (!L.lost && segsCross(...leaderOf(L), ...r)))).map((L) => L.id);
    swapSets(old ? [old.set] : [], [set], was.some((p) => is.some((q) => boxOver(p, q))));
    ann.fading = { boxes: was, until: performance.now() + 400 };
    if (inWay.length) replaceLabels(inWay, true);
  }
  /** the labels of this situation that have no place, or have had no cell to name for `ms` */
  const waiting = (ms) => (ANN[ann.key]?.labels || []).filter(needed).filter((id) => { const L = ann.labels.find((o) => o.id === id); return !L || (L.lost && performance.now() - L.lost >= ms); });
  /**
   * What the crowd, or a line of the loupe, has reached is placed again: all of it if that is the loupe, else the labels concerned. still: the
   * run has stopped; a T cell under a label counts too, and labels without a cell close by
   */
  function settlePlaces(key, still) {
    const hit = still ? crowdPts() : tumourPts();
    if (still && ann.loupe && (ann.loupe.loose || onRing(ann.loupe.src, ann.loupe.at) || crossed(ann.loupe.src, ann.loupe.at, tumourPts()) > CROSS)) ann.loupe.stale = true;
    if (ann.loupe ? ann.loupe.stale || (still && loupeHit(ann.loupe, hit)) : still && ANN[ann.key]?.loupe) { buildAnnotations(key); return; }
    // (at a stop, the best source for it as the crowd now stands)
    if (still && ann.loupe) { const lo = ann.loupe, n = loupeSource(lo.kind, lo.at, lo.avoid, crowdPts(), true); if (n && crossed(n, lo.at, tumourPts()) <= CROSS) lo.src = n; }
    traceRays();
    const reached = ann.labels.filter((L) => boxHits(L.box, hit, 2) || ann.rays.some((q) => boxSeg(L.box, q, 0)) || (L.off && astray(L)) || (still && LAB[L.id].ok !== isT && signed(L.box, hit))).map((L) => L.id);
    if (reached.length) replaceLabels(reached, true);
    if (still) { const off = ann.labels.filter((L) => !L.lost && !targetGone(L) && !overGround(L, true)).map((L) => L.id); replaceLabels(off, true); replaceLabels([...new Set([...waiting(0), ...ann.labels.filter((L) => targetGone(L) || longLeader(L)).map((L) => L.id)])].filter((id) => !off.includes(id))); }
  }
  /** the labels `ids` placed anew where a cell of their kind now is, if there is room (drop: gone from their old place in any case) */
  function replaceLabels(ids, drop = false) {
    for (const id of ids) {
      const old = ann.labels.find((L) => L.id === id), { labels, boxes } = ann;
      ann.labels = labels.filter((L) => L !== old); ann.boxes = boxes.filter((b) => b !== old?.box);
      const set = g(E.annG, { class: 'imed-ann-set' }), placed = placeLabels([id], set).length;
      if (placed || drop) old?.lab.grp.remove(); else { ann.labels = labels; ann.boxes = boxes; }
      if (!placed) { set.remove(); continue; }
      if (!RM() && ctx.visible) { F.setAlpha(set, 0); gsap.to(set, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade }); }
    }
  }
  /**
   * The loupe in a moving crowd: when its lines have come to run over more than a few cells, or its source is gone, it
   * takes a source whose lines are clear, or, if there is none, a better place (→ findLoupe's, else null); so it does
   * when its source or the tumour has come under it (with no place left, out: it goes). Lines that run over words, or while it looks for a place over a crowd, are not drawn.
   */
  let loupeTried = 0;
  function tendLoupe(lo, now, gone) {
    // (T cells crawl across the lines and are gone: the tumour's cells are what counts)
    const pts = tumourPts(), clear = (a) => !gone && linesClear(a, lo.at, lo.avoid, 2), good = (a) => clear(a) && !onRing(a, lo.at) && crossed(a, lo.at, pts) <= CROSS && tied(a, lo.at, []);
    const hit = loupeHit(lo, pts);
    let ok = !hit && good(lo.src), at = null;
    if (!ok && !gone && !hit) { const n = loupeSource(lo.kind, lo.at, lo.avoid, pts, true); if (n && n !== lo.src && good(n)) { lo.src = n; ok = true; } }
    // (one that the crowd has closed over gives way to one at its edge, if there is one)
    else if (ok && deepOf(lo.src) > E.G.r.c * 1.6) { const n = loupeSource(lo.kind, lo.at, lo.avoid, pts, true); if (n && n !== lo.src && good(n) && deepOf(n) < E.G.r.c) lo.src = n; }
    if (ok) lo.badT = 0; else lo.badT ||= now;
    // a few cells more are borne for a while
    const cross = gone ? Infinity : crossed(lo.src, lo.at, pts), loose = !ok && (hit || cross > 2 * CROSS || !clear(lo.src) || onRing(lo.src, lo.at));
    if (!ok && now - lo.badT >= (loose ? 0 : 1500) && now - loupeTried > (hit ? 200 : 1000)) {
      loupeTried = now;
      at = seekLoupe(lo.kind === 'easy' ? ['easy', 'faint'] : [lo.kind], (f) => f.cross <= CROSS || (loose && f.cross < cross));
      lo.stuck = !at; lo.out = hit && !at;
    }
    F.setAlpha(lo.lp.source.grp, !loose || (lo.stuck && clear(lo.src) && !onRing(lo.src, lo.at)) ? 1 : 0);
    lo.loose = loose;
    return at;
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
    t: { kind: 'imed-t', test: (a) => a.grp === 't' && (a.alpha ?? 1) > 0.35 && a.y > a.r },
    dying: { kind: 'imed-dying', test: (a) => a.grp === 'dying' && (a.alpha ?? 1) > 0.35 },
    tissue: { kind: 'imed-tissue', test: (a) => a.grp === 'tissue' && tissueSeen(a) },
  };
  const poolOf = (key) => (key === 'tissue' ? tissue : agents);
  /** whether what a card is on is still there to be seen */
  const shownStill = (a) => !!a && (a.grp === 'tissue' ? tissue.includes(a) && tissueSeen(a) : agents.includes(a));
  let proxies = {};
  function nameOfAgent(a) {
    if (!a) return ['', ''];
    if (a.grp === 'tumor') {
      const n = a.cell.dots;
      if (a.div) return NAME.dividing(n);
      return n === 0 ? NAME.hidden : n >= 3 ? NAME.easy(n) : NAME.faint(n);
    }
    if (a.grp === 't') return a.tc?.leaving && run.sim.pressure === 'off' ? NAME.tLeaving : NAME.t;
    if (a.grp === 'dying') return NAME.dying;
    return NAME.tissue;
  }
  /** a card's gloss in lines, none of them a lone short word */
  function cardLines(str) {
    const n = E.L.name === 'compact' ? 30 : 38, ls = F.wrap(str, n), alone = (q) => q.length > 1 && !q[q.length - 1].includes(' ');
    for (const m of alone(ls) ? [n + 1, n + 2, n - 2, n - 4, n - 6] : []) { const q = F.wrap(str, m); if (!alone(q)) return q; }
    return ls;
  }
  const fillOf = (a) => (a?.grp === 't' ? F.tone('cd8').text : a?.grp === 'tissue' ? F.tone('healthy').text : F.tone('cancer').text);
  function makeProxies() {
    proxies = {};
    for (const [k, Gp] of Object.entries(GROUPS)) {
      const pg = g(E.proxyG, { class: 'imed-proxy', 'pointer-events': 'none' });
      el('circle', { r: 6, fill: 'none' }, pg);
      const P = { g: pg, key: k, agent: null };
      P.rec = names.add(pg, {
        kind: Gp.kind, name: () => nameOfAgent(P.agent)[0], gloss: () => cardLines(nameOfAgent(P.agent)[1]), fill: fillOf(null),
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
      if (!shownStill(P.agent) || !seen(P.agent)) {
        P.agent = P.key === 'tissue' ? tissue.find((a) => a.x > E.L.x0 + a.r && a.y > a.r && tissueSeen(a)) || null
          : agents.filter((a) => GROUPS[P.key].test(a) && seen(a)).sort((a, b) => a.y - b.y || a.x - b.x)[0] || null;
      }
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
    onEnds = false;
    names.show(P.rec, opt);
    seatCard();
  }
  const proxyCurrent = () => Object.values(proxies).find((P) => P.rec === names.current) || null;
  let hoverA = null, pinnedA = null, keyA = null, downPre = null, downAt = null;
  function bindNaming(root) {
    const hitAt = (e) => {
      if (!cr?.view || !E || move) return null;
      const m = E.root.getScreenCTM(), { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), least = 12 / m.a;      // a finger's or a pointer's 24 px at least
      let best = null, bd = 1;
      for (const a of agents) {
        if (a.grp === 'none' || (a.alpha ?? 1) < 0.35) continue;
        const d = Math.hypot(a.x - x, a.y - y) / Math.max((a.r || 6) * (a.scale ?? 1) * 1.08, least);
        if (d <= bd) { bd = d; best = a; }
      }
      if (best) return best;
      for (const t of tissue) { const d = Math.hypot(t.x - x, t.y - y) / (t.r * 1.4); if (d <= bd) { bd = d; best = t; } }
      return best && tissueSeen(best) ? best : null;
    };
    ctx.on(root, 'pointerdown', (e) => { downAt = [e.clientX, e.clientY]; downPre = proxyCurrent() ? pinnedA : null; }, { capture: true });
    // the pointer has left what it was on: the card goes, or is again that of the cell the keyboard stands on (the page
    // scrolling under a still pointer counts as leaving, and closes the keyboard's card with the pointer's)
    const keyed = () => !!keyA && shownStill(keyA) && !!document.activeElement?.matches?.('.imed-proxy') && root.contains(document.activeElement);
    const unhover = () => {
      hoverA = null;
      if (keyed()) showAgent(keyA, {}); else if (proxyCurrent()) names.hide();
    };
    ctx.on(root, 'pointerout', (e) => { if (e.pointerType === 'mouse' && !names.current && keyed()) showAgent(keyA, {}); });
    ctx.on(root, 'focusin', (e) => { keyA = Object.values(proxies).find((q) => q.g === e.target)?.agent || null; });
    ctx.on(root, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      if (e.target.closest?.('[data-fk-name]') && !e.target.closest('.imed-proxy')) return;
      const a = hitAt(e);
      root.style.cursor = a ? 'pointer' : '';
      if (names.current && !proxyCurrent()) return;
      if (pinnedA && proxyCurrent()) return;
      if (a && a !== hoverA) { hoverA = a; showAgent(a, {}); }
      else if (!a && hoverA) unhover();
    });
    ctx.on(root, 'pointerleave', () => { if (hoverA && !pinnedA) unhover(); hoverA = null; });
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
      if (e.key === 'Escape') keyA = null;
      if (!pg) return;
      const P = Object.values(proxies).find((q) => q.g === pg);
      if (!P) return;
      if (e.key === 'Enter' || e.key === ' ') { pinnedA = names.current === P.rec ? P.agent : null; return; }
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (!dir || !P.agent) return;
      let best = null, bs = Infinity;
      for (const b of poolOf(P.key)) {
        if (b === P.agent) continue;
        const dx = b.x - P.agent.x, dy = b.y - P.agent.y, d = Math.hypot(dx, dy);
        if (!d) continue;
        const cos = (dx * dir[0] + dy * dir[1]) / d;
        if (cos < 0.5) continue;
        const sc = d * (2 - cos);
        if (sc < bs && GROUPS[P.key].test(b)) { bs = sc; best = b; }
      }
      if (!best) return;
      e.preventDefault();
      pinnedA = null; keyA = best;
      showAgent(best, { say: true });
    });
  }

  // ---------------------------------------------------------------- the stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS, names, draw,
    onLayout: () => { names.hide(); cr?.wake(); names.sync(); },
  });
  bindNaming(st.root);
  // (the stage fits itself to a new size in the same event: the ground is measured after it)
  ctx.onResize(() => { cancelAnimationFrame(groundRaf); groundRaf = requestAnimationFrame(() => { measureStage(); paintGround(); }); });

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
  function wake() { if (!cr) return; if (RM()) { still(); cr.draw(); } else cr.wake(); }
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
      if (v === 'off') { newRun({ kind: 'free', seed: guidedSeed() }); computeTo('cap'); setHint(TXT.hints.offGrown); }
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
    // (a still shows who is there: none on its way out, none still coming in)
    for (let i = sim.tcells.length - 1; i >= 0; i--) if (sim.tcells[i].leaving) sim.tcells.splice(i, 1); else sim.tcells[i].alpha = 1;
    clearAnn();
    cutCam();
    syncAgents();
    cutCam();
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
    if (cmp !== lastCmp && run && !run.started) { newRun({ kind: run.kind, seed: run.seed }); wake(); }
    lastCmp = cmp;
  });
  newRun({ kind: 'guided' });
  if (RM()) { showSnapshot(0); snapSeg.set(0); }
  else { setHint(TXT.hints.ready); updateAll(true); wake(); }
  names.sync();

  if (/[?&]imed-debug/.test(location.search)) fig.__imed = { get run() { return run; }, get cr() { return cr; }, names, fast(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n && !run.ended; i++) simStep(1 / 60); updateAll(true); wake(); }, start, startTransplant, setSpeed: (v) => { speed = v; } };

  return {
    destroy() { if (run) run.playing = false; cancelAnimationFrame(groundRaf); cr?.destroy(); gcv?.remove(); rays?.remove(); names.hide(); },
  };
}

/** Bold a short lead phrase ("Elimination.") without changing the writer's words. */
function boldLead(html) {
  const m = /^([A-Z][^.<]{0,24}?\.)(\s)/.exec(html);
  if (!m || m[1].split(/\s+/).length > 3) return html;
  return `<b>${m[1]}</b>${html.slice(m[1].length)}`;
}
