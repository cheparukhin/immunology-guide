// ch06-clonal-evolution · Figure 6.1 "Evolution in a patch of tissue", on the Focus kit (assets/js/focus/).
//
// One block of lining tissue in oblique view, the same in every state. Its top face is the sheet seen
// from above: the simulation's hex grid, one cell per site, a canvas crowd (F.crowd) of pre-sheared
// glyphs. Its front face is the cut edge: the sheet's front row in profile (SVG columns, one cell thick
// on the basement membrane) and, under the membrane, the tissue beneath, drawn as the model's stroma
// rows, which border only the front row (the direction's ruling 2: invasion fills a grid beneath the
// cut row). The family tree stands beside the block, trunk down on desktop and across on tablets and
// phones: one node per driver clone (area ∝ its cells), the clones that died out hollow, then the
// cancer's trunk and its lettered, hue-shifted, hatched branches (FIGURE-AUDIT §2 G, §4 rule 15).
//
// A driver count is a look: one, a plum nucleus; two, a narrower, crowded cell, the surface humped over
// its patch; three, the cancer silhouette, called a cancer cell only once its lineage is below the
// membrane. No gene is named on the stage or in a card (EARLY-ACCURACY 1).
//
// The model is main's agent-based Moran competition, kept as it was (createTissue: the same random
// stream, rates, fitness, mutation and branch counting, so one seed and grid give main's numbers; the
// parity check is in the build report). Changed around it: the grids (25 × 15 sites over 7 stroma rows
// wide, 15 × 14 over 6 on phones), the story's seeds and years (the first driver at year 26,
// EARLY-ACCURACY 7), branches lettered from A, kept until they are in every cancer cell (then they are
// trunk) and at most three, and the free-play driver interval, retuned so that the new grids keep
// main's outcome: a cancer within 80 years in about 1 run in 4 with normal repair, in every run with
// faulty repair (headless, 600 runs each).
//
// Guided story: 7 steps through ctx.ui.stepper. Each step tweens a plain `story` object; the scene is a
// pure function of it (the model restores its nearest snapshot and re-runs), so Back, dot jumps and
// reduced motion land in identical states. Step 7 hands over to free play (Play, speed, same run again,
// new run, DNA repair normal | faulty, a tally of runs). Hover, tap or keyboard names cells, tree nodes
// and the block's parts (F.namer); the trunk and the branches are buttons that light up their cells.
import * as F from '../focus/index.js';
import { fixedStep } from './shared/agents.js';

const ID = 'ch06-clonal-evolution';
const { INK, g, el, fx, mix, clamp } = F;

// ============================================================================ MODEL
// main's engine (assets/js/figures/ch06-clonal-evolution.js on main), unchanged but for the lines marked "changed"
// (none of them draws on the random stream, so one seed and grid still give main's numbers)

const TICKS_PER_YEAR = 40;
const BASE_DIV = 0.02;                         // share of cells that divide per tick in plain homeostasis
const FITNESS = [1, 1.2, 1.8, 2.6, 3.2, 3.6, 4];   // relative division rate by number of drivers
const PASSENGERS = 3;                          // mean new passengers per division (normal repair)
const FAULTY = 10;                             // faulty repair multiplies both mutation rates
const BRANCH_EVERY = 4;                        // ticks between branch re-evaluations (part of the sim state)
const BRANCH_SHOW = 0.05, BRANCH_KEEP = 0.03, BRANCH_MAX_SHOW = 0.8;
const BRANCH_MAX_KEEP = 0.9999;                // changed: a branch stays until it is in every cancer cell (main: 0.88)
const BRANCH_MAX_N = 3;                        // changed: three branches at most (main: 4)
const LETTERS = 'ABCDEFG';                     // changed: branches lettered from A (main: from B)
let STAMP = 0;                                 // scratch counter for branch counting (not sim state)

/** Resumable mulberry32 (agents.js' rng has no readable state; snapshots need one). */
function seededRng(seed = 1) {
  let s = seed >>> 0;
  const r = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.get = () => s;
  r.set = (v) => { s = v >>> 0; };
  r.int = (n) => Math.floor(r() * n);
  r.poisson = (lam) => {
    if (lam <= 0) return 0;
    if (lam > 40) { const g = Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r()); return Math.max(0, Math.round(lam + Math.sqrt(lam) * g)); }
    const L = Math.exp(-lam);
    let k = 0, p = 1;
    do { k++; p *= r(); } while (p > L);
    return k - 1;
  };
  return r;
}

/**
 * Agent-based Moran competition on a hex grid (odd rows shifted right).
 * Rows < epiRows are epithelium (always full); the rest is stroma (empty until invaded).
 * A dividing cell puts its daughter into a random neighboring epithelial site, replacing the
 * occupant; only cells with 3+ drivers may also place daughters into stroma sites.
 */
export function createTissue({ cols, rows, epiRows, seed = 1, muD = 0, faulty = false, randomDrivers = true, onEvent = null }) {
  const N = cols * rows;
  const nb = new Int32Array(N * 6).fill(-1);
  const nbDir = new Int8Array(N * 6).fill(-1);
  const nbN = new Uint8Array(N);
  const isEpi = new Uint8Array(N);
  // direction index: 0 E, 1 W, 2 NW, 3 NE, 4 SW, 5 SE (angles used by the outline drawer)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    isEpi[i] = r < epiRows ? 1 : 0;
    const d = r & 1
      ? [[1, 0, 0], [-1, 0, 1], [0, -1, 2], [1, -1, 3], [0, 1, 4], [1, 1, 5]]
      : [[1, 0, 0], [-1, 0, 1], [-1, -1, 2], [0, -1, 3], [-1, 1, 4], [0, 1, 5]];
    let k = 0;
    for (const [dc, dr, dir] of d) {
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || cc >= cols || rr < 0 || rr >= rows) continue;
      nb[i * 6 + k] = rr * cols + cc;
      nbDir[i * 6 + k] = dir;
      k++;
    }
    nbN[i] = k;
  }
  const S = {
    occ: new Uint8Array(N), drv: new Uint8Array(N), clone: new Int32Array(N), pas: new Int32Array(N),
    born: new Int32Array(N), memb: new Int8Array(N).fill(-1), lin: new Array(N).fill(null),
    xing: new Int32Array(cols).fill(-1),   // changed: the tick a cell first crossed into each column (drawing only)
    occList: [], tick: 0, maxD: 0, nodeId: 0, firstInvasion: -1,
    clones: [], cancer: null,      // cancer: { clone, root, founded, invaded, size, branches: [...] }
  };
  let nEpi = 0;
  for (let i = 0; i < N; i++) if (isEpi[i]) { S.occ[i] = 1; S.occList.push(i); nEpi++; }
  S.clones.push({ id: 0, parent: -1, depth: 0, label: 'Original cell', size: nEpi, t0: 0, p0: 0, dead: -1, inCancer: false });
  const R = seededRng(seed);
  const params = { muD, faulty, randomDrivers };
  const fit = (d) => FITNESS[Math.min(d, FITNESS.length - 1)];
  let quiet = false;
  const cand = new Int32Array(6);

  const newNode = (parent, p, driver) => ({ id: ++S.nodeId, parent, p, t: S.tick, driver, cnt: 0, stamp: -1, best: 0 });
  const rootOf = (node) => { while (node && node.parent) node = node.parent; return node; };

  function place(i, j, label) {
    const k = R.poisson(PASSENGERS * (params.faulty ? FAULTY : 1));
    let d = S.drv[i], cl = S.clone[i];
    const driver = label != null;
    const p = S.pas[i] + k;
    if (driver) {
      d += 1;
      const id = S.clones.length;
      S.clones.push({ id, parent: cl, depth: d, label, size: 0, t0: S.tick, p0: p, dead: -1, inCancer: !!S.clones[cl].inCancer });
      cl = id;
    }
    if (S.occ[j]) {
      const oc = S.clones[S.clone[j]];
      oc.size--;
      if (oc.size === 0) { oc.dead = S.tick; oc.deadAt = j; }       // changed: where its last cell was (drawing only)
    } else {
      S.occ[j] = 1;
      S.occList.push(j);
    }
    S.drv[j] = d; S.clone[j] = cl; S.pas[j] = p; S.born[j] = S.tick;
    S.clones[cl].size++;
    if (d > S.maxD) S.maxD = d;
    if (d >= 3) {
      if (driver && d === 3) {
        const root = newNode(null, p, true);
        root.clone = cl;
        S.lin[j] = root;
        S.clones[cl].inCancer = true;
        if (!S.cancer) S.cancer = { clone: cl, root, founded: S.tick, invaded: -1, size: 1, branches: [] };
      } else {
        S.lin[j] = k > 0 || driver ? newNode(S.lin[i], p, driver) : S.lin[i];
      }
      S.memb[j] = S.memb[i];
      if (!isEpi[j]) {
        if (isEpi[i] && S.xing[j % cols] < 0) S.xing[j % cols] = S.tick;   // changed: where it crossed (drawing only)
        if (S.firstInvasion < 0) S.firstInvasion = S.tick;          // a growth that invades is a cancer
        if (S.cancer && S.cancer.invaded < 0 && rootOf(S.lin[j]) === S.cancer.root) S.cancer.invaded = S.tick;
      }
    } else {
      S.lin[j] = null;
      S.memb[j] = -1;
    }
    if (onEvent && !quiet) onEvent(j, k, label, i);
  }

  function divide(i, label = null) {
    const n = nbN[i];
    const inv = S.drv[i] >= 3;
    let m = 0;
    for (let q = 0; q < n; q++) { const j = nb[i * 6 + q]; if (isEpi[j] || inv) cand[m++] = j; }
    if (!m) return -1;
    const j = cand[R.int(m)];
    place(i, j, label);
    return j;
  }

  /** Re-count the cancer's lineage tree and choose which subclones ("branches") to show. */
  function updateBranches() {
    const list = S.occList;
    // if the tracked cancer lineage has died out, follow the largest living one (faulty repair can found several)
    {
      const counts = new Map();
      for (let q = 0; q < list.length; q++) {
        let top = S.lin[list[q]];
        if (!top) continue;
        while (top.parent) top = top.parent;
        counts.set(top, (counts.get(top) || 0) + 1);
      }
      if (!counts.get(S.cancer.root) && counts.size) {
        let best = null;
        for (const [r, n] of counts) if (!best || n > counts.get(best) || (n === counts.get(best) && r.id < best.id)) best = r;
        let inv = -1;
        for (const i of list) if (!isEpi[i] && S.lin[i] && rootOf(S.lin[i]) === best) { inv = S.tick; break; }
        S.cancer = { clone: best.clone, root: best, founded: best.t, invaded: inv, size: counts.get(best), branches: [] };
      }
    }
    const Cn = S.cancer;
    const stamp = ++STAMP;
    const visited = [];
    let total = 0;
    for (let q = 0; q < list.length; q++) {
      let node = S.lin[list[q]];
      if (!node) continue;
      let top = node;
      while (top.parent) top = top.parent;
      if (top !== Cn.root) continue;
      total++;
      while (node) {
        if (node.stamp !== stamp) { node.stamp = stamp; node.cnt = 0; node.best = 0; visited.push(node); }
        node.cnt++;
        node = node.parent;
      }
    }
    Cn.size = total;
    for (const nd of visited) if (nd.parent && nd.parent.stamp === stamp && nd.cnt > nd.parent.best) nd.parent.best = nd.cnt;
    const shownAnc = (nd, set) => { for (let a = nd.parent; a; a = a.parent) if (set.has(a)) return a; return null; };
    // keep the branches already shown while they stay between KEEP and MAX_KEEP …
    const shown = new Map();
    for (const b of Cn.branches) {
      const nd = b.node;
      if (nd.stamp === stamp && total && nd.cnt / total >= BRANCH_KEEP && nd.cnt / total <= BRANCH_MAX_KEEP) shown.set(nd, true);
    }
    // … and drop a nested branch that has become the same set as its parent branch
    for (const nd of [...shown.keys()]) { const a = shownAnc(nd, shown); if (a && nd.cnt >= 0.95 * a.cnt) shown.delete(nd); }
    if (total >= 20) {
      const cands = visited.filter((nd) => nd.parent && !shown.has(nd) && nd.cnt / total >= BRANCH_SHOW && nd.cnt / total <= BRANCH_MAX_SHOW && nd.best !== nd.cnt);
      cands.sort((a, b) => b.cnt - a.cnt || a.id - b.id);
      const eligible = (nd) => {
        for (const o of shown.keys()) for (let x = o.parent; x; x = x.parent) if (x === nd) return false;   // an ancestor of a shown branch
        const anc = shownAnc(nd, shown);
        if (!anc) return true;
        if (nd.cnt > 0.65 * anc.cnt) return false;                                                     // not a real split
        for (const o of shown.keys()) if (shownAnc(o, shown) === anc) return false;                     // one sub-branch each
        return true;
      };
      for (const nd of cands) {
        if (!eligible(nd)) continue;
        if (shown.size >= BRANCH_MAX_N) {
          // a much bigger newcomer replaces the smallest leaf branch (old branches can shrink away)
          let small = null;
          for (const o of shown.keys()) if (![...shown.keys()].some((x) => shownAnc(x, shown) === o) && (!small || o.cnt < small.cnt)) small = o;
          if (!small || nd.cnt < 2 * small.cnt) break;
          shown.delete(small);
          if (!eligible(nd)) { shown.set(small, true); continue; }
        }
        shown.set(nd, true);
      }
    }
    // changed (counts only): the trunk ends at the living cancer cells' most recent common ancestor, the
    // deepest node that holds every one of them (a descendant's id is always larger), and a top-level branch
    // counts its mutations from there, so the trunk's count plus a branch's gives its cells' total
    let mrca = null;
    for (const nd of visited) if (nd.cnt === total && (!mrca || nd.id > mrca.id)) mrca = nd;
    Cn.mrca = mrca;
    const nodes = [...shown.keys()].sort((a, b) => a.id - b.id);
    const idx = new Map(nodes.map((nd, k) => [nd, k]));
    Cn.branches = nodes.map((nd, k) => {
      const par = shownAnc(nd, shown);
      const base = par || mrca || Cn.root;
      let drivers = 0;
      for (let y = nd; y && y !== base; y = y.parent) if (y.driver) drivers++;
      return { node: nd, letter: LETTERS[k], hue: (k % 4) + 1, parent: par ? idx.get(par) : -1, size: nd.cnt, passengers: nd.p - base.p, mut: nd.p, t: nd.t, drivers };
    });
    for (let q = 0; q < list.length; q++) {
      const i = list[q];
      let node = S.lin[i];
      if (!node) continue;
      let m = -1;
      while (node) { const k = idx.get(node); if (k != null) { m = k; break; } node = node.parent; }
      S.memb[i] = m;
    }
  }

  function step() {
    const fmax = fit(S.maxD);
    const lam = BASE_DIV * fmax * S.occList.length;
    let K = Math.floor(lam);
    if (R() < lam - K) K++;
    const mu = params.randomDrivers ? params.muD * (params.faulty ? FAULTY : 1) : 0;
    for (let a = 0; a < K; a++) {
      const i = S.occList[R.int(S.occList.length)];
      if (R() * fmax > fit(S.drv[i])) continue;
      divide(i, mu && R() < mu ? '' : null);
    }
    S.tick++;
    if (S.cancer && S.tick % BRANCH_EVERY === 0) updateBranches();
  }

  /** Scripted driver: a random cell passing `filter` divides; its daughter carries the driver. */
  function scriptDriver(filter, label, prefer = null) {
    let list = [];
    for (const i of S.occList) if (filter(i)) list.push(i);
    if (!list.length) return -1;
    if (prefer) list = prefer(list);
    return divide(list[R.int(list.length)], label);
  }

  function snapshot() {
    return {
      occ: S.occ.slice(), drv: S.drv.slice(), clone: S.clone.slice(), pas: S.pas.slice(), born: S.born.slice(), memb: S.memb.slice(), xing: S.xing.slice(),
      lin: S.lin.slice(), occList: S.occList.slice(), tick: S.tick, maxD: S.maxD, nodeId: S.nodeId, rng: R.get(), firstInvasion: S.firstInvasion,
      clones: S.clones.map((c) => ({ ...c })),
      cancer: S.cancer && { ...S.cancer, branches: S.cancer.branches.map((b) => ({ ...b })) },
      params: { ...params },
    };
  }
  function restore(sn) {
    S.occ.set(sn.occ); S.drv.set(sn.drv); S.clone.set(sn.clone); S.pas.set(sn.pas); S.born.set(sn.born); S.memb.set(sn.memb); S.xing.set(sn.xing);
    S.lin = sn.lin.slice(); S.occList = sn.occList.slice(); S.tick = sn.tick; S.maxD = sn.maxD; S.nodeId = sn.nodeId; R.set(sn.rng); S.firstInvasion = sn.firstInvasion;
    S.clones = sn.clones.map((c) => ({ ...c }));
    S.cancer = sn.cancer && { ...sn.cancer, branches: sn.cancer.branches.map((b) => ({ ...b })) };
    Object.assign(params, sn.params);
  }

  function driverFraction() {
    let n = 0;
    for (let i = 0; i < N; i++) if (isEpi[i] && S.drv[i] > 0) n++;
    return n / nEpi;
  }

  return {
    S, N, cols, rows, epiRows, nEpi, nb, nbDir, nbN, isEpi, R, params,
    get tick() { return S.tick; },
    step, divide, scriptDriver, snapshot, restore, driverFraction, rootOf,
    setQuiet(q) { quiet = q; },
  };
}

// ============================================================================ STORY

// Grids: the sheet's sites (cols × epi), over `stroma` rows of tissue beneath the front row.
// driverYears: in free play, a driver arises somewhere in the sheet once in this many model years with
// normal repair (faulty: ten times as often); tuned so that a run of 80 years makes a cancer about 1 time
// in 4 (normal) and every time (faulty). The story's drivers are scripted: the first into a cell near the
// middle, then unnamed first drivers away from it (most die out), then the second and third drivers into the
// lineage's cells nearest the cut edge. Seeds were searched so that every step plays out.
export const GRIDS = {
  wide: { cols: 25, epi: 15, stroma: 7, driverYears: 4.2, seed: 66853, d1: 26, extras: [37, 38.5, 40, 41, 42.5, 44, 45], second: 48.5, third: 54, near: 64 },
  tall: { cols: 15, epi: 14, stroma: 6, driverYears: 5.5, seed: 68339, d1: 26, extras: [37, 38.5, 40, 41.5, 43, 44.5], second: 48.5, third: 54, near: 20 },
};
// model years at the end of steps 1–6 (step 5 holds at 59: cells first cross at 54–55, and by 59 they fill a
// tongue of tissue beneath, through a breach two cells wide)
export const STEP_END = [18, 36, 47, 53, 59, 62];
const STEP_SECONDS = [4.5, 6, 6.5, 5, 5, 5.5, 1.2];             // animation length of each step
const FREE_YEARS = 80;
const SPEEDS = { 1: 0.5, 4: 2, 16: 8 };                         // model years per second

export function storyEvents(G) {
  return [
    { year: G.d1, label: 'd1', target: 'd1' },
    ...G.extras.map((year) => ({ year, label: '', target: 'extra' })),
    { year: G.second, label: 'd2', target: 'd2' },
    { year: G.third, label: 'd3', target: 'd3' },
  ].map((e) => ({ ...e, tick: Math.round(e.year * TICKS_PER_YEAR) }));
}

export function applyStoryEvent(m, ev, G) {
  const S = m.S, cols = m.cols;
  const cloneBy = (lab) => S.clones.findIndex((c) => c.label === lab);
  const rc = (i) => [i % cols, Math.floor(i / cols)];
  const lowest = (frac) => (list) => {
    const rs = list.map((i) => Math.floor(i / cols));
    const sorted = [...rs].sort((a, b) => b - a);
    const cut = sorted[Math.max(0, Math.floor(sorted.length * frac) - 1)];
    return list.filter((i, k) => rs[k] >= cut);
  };
  if (ev.target === 'd1') {
    const cx = cols / 2, cy = m.epiRows * 0.6;
    return m.scriptDriver((i) => S.clone[i] === 0 && m.isEpi[i], ev.label,
      (list) => list.map((i) => [i, (rc(i)[0] - cx) ** 2 + (rc(i)[1] - cy) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 8).map((a) => a[0]));
  }
  if (ev.target === 'extra') {
    const first = cloneBy('d1');
    let sx = 0, sy = 0, n = 0;
    for (const i of S.occList) if (S.clone[i] === first) { const [c, r] = rc(i); sx += c; sy += r; n++; }
    const cx = n ? sx / n : cols / 2, cy = n ? sy / n : m.epiRows / 2;
    return m.scriptDriver((i) => {
      const [c, r] = rc(i);
      return S.clone[i] === 0 && m.isEpi[i] && (c - cx) ** 2 + (r - cy) ** 2 > G.near && c > 1 && c < cols - 2 && r > 1 && r < m.epiRows - 2;
    }, ev.label);
  }
  if (ev.target === 'd2') return m.scriptDriver((i) => S.clone[i] === cloneBy('d1'), ev.label, lowest(0.4));
  if (ev.target === 'd3') return m.scriptDriver((i) => S.clone[i] === cloneBy('d2'), ev.label, lowest(0.4));
  return -1;
}
// ============================================================================ END MODEL

// ============================================================================ LAYOUTS (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 540 }, tablet: { w: 600, h: 720 }, compact: { w: 328, h: 856 } };
// The block: C × R sites at pitch p; a row toward the back moves right by s and up by q. yF: the top face's
// front edge; colH: the front row's height in profile; mem: the membrane's thickness; sp: the stroma's row
// step. The tree: vert (trunk down) or across; dt between trunk nodes; combs of other clones, branches.
const GEO = {
  desktop: {
    grid: 'wide', p: 20, q: 12.4, s: 5, x0: 44, yF: 292, colH: 50, mem: 6, sp: 16.8, sPad: 11, sBot: 14,
    clock: [44, 42],
    tree: { vert: true, x: 722, y: 104, dt: 86, busT: 0, stub0: 44, stubStep: 32, stubLen: 34, nStub: 7, rS: 5, r0: 12, rMin: 8, rMax: 17, fan: 64, fan2: 46, rise: 56, rise2: 42, rB: 10.5, nTick: 6, combGap: 26 },
    read: { x: 916, y: 218, w: 190 }, share: { x: 916, y: 392, w: 190 }, tally: { x: 916, y: 404 }, sum: { x: 916, y: 96 },
  },
  tablet: {
    grid: 'wide', p: 19, q: 11.8, s: 4.75, x0: 14, yF: 262, colH: 48, mem: 6, sp: 16, sPad: 10, sBot: 12,
    clock: [14, 30],
    tree: { vert: false, x: 26, y: 600, dt: 72, busT: 24, stub0: 24, stubStep: 15, stubLen: 28, nStub: 7, rS: 4.8, r0: 11, rMin: 8, rMax: 15, fan: 48, fan2: 30, rise: 34, rise2: 26, rB: 9.5, nTick: 4, combGap: 24 },
    read: { x: 352, y: 486, w: 220 }, share: { x: 352, y: 640, w: 220 }, tally: { x: 352, y: 652 }, sum: { x: 352, y: 486 },
  },
  compact: {
    grid: 'tall', p: 18, q: 11.4, s: 3.2, x0: 4, yF: 260, colH: 44, mem: 5, sp: 15.2, sPad: 10, sBot: 12,
    clock: [4, 24],
    tree: { vert: false, x: 18, y: 558, dt: 70, busT: 24, stub0: 22, stubStep: 12, stubLen: 26, nStub: 6, rS: 4.4, r0: 10, rMin: 7.5, rMax: 14, fan: 46, fan2: 28, rise: 32, rise2: 26, rB: 11, nTick: 4, combGap: 22 },
    read: { x: 4, y: 0, w: 220 }, share: { x: 4, y: 0, w: 220 }, tally: { x: 4, y: 0 }, sum: { x: 4, y: 0 },
  },
};

// ============================================================================ LOCAL PARTS (kit grammar)
// Kit requests: cancerCell({ hue, hatch }), a lining cell seen obliquely, a columnar cell in profile,
// the basement membrane at cell scale, a hatch mark for a small cell, a proportional share bar.

/** a colour turned by `deg` of hue in OKLab (rule 15: a subclone is the cancer tone within ±25°) */
function hueShift(hex, deg) {
  const [L, a, b] = F.oklab(hex), C = Math.hypot(a, b), h = Math.atan2(b, a) + (deg * Math.PI) / 180;
  return F.fromOklab([L, C * Math.cos(h), C * Math.sin(h)]);
}
const shiftTone = (t, deg) => (deg ? { ...t, lit: hueShift(t.lit, deg), sh: hueShift(t.sh, deg), line: hueShift(t.line, deg), nuc: hueShift(t.nuc, deg), nucSh: hueShift(t.nucSh, deg), text: F.textOn(hueShift(t.text, deg)) } : t);
// a branch's tone: hue (±25° at most) and hatch (FIGURE-AUDIT §4 rule 15). Slot 0 is the trunk's own plum; the top
// branches take slots 1 and 2 (warm, cool), and a branch inside another takes its parent's side, nearer the plum (3, 4)
const BR = [{ hue: 0, hatch: null }, { hue: 22, hatch: 'diag' }, { hue: -22, hatch: 'dots' }, { hue: 10, hatch: 'cross' }, { hue: -10, hatch: 'bars' }];
function branchSlots(branches) {
  const slot = [];
  let top = 0;
  branches.forEach((b, k) => {
    if (b.parent < 0 || slot[b.parent] == null) { slot[k] = [1, 2, 3][Math.min(2, top)]; top++; }
    else slot[k] = { 1: 3, 2: 4, 3: 1, 4: 2 }[slot[b.parent]];
  });
  return slot;
}
const cancerTone = (emph = 'subject', k = 0) => shiftTone(F.tone('cancer', emph), BR[k].hue);

/** the look of a lining cell by its number of drivers (0, 1, 2): body, nucleus, line, nucleus size */
function liningTone(d, emph = 'context') {
  const t = F.tone('healthy', emph), c = F.tone('cancer', emph);
  if (d === 0) return { body: { lit: t.lit, sh: t.sh }, nuc: { lit: t.nuc, sh: t.nucSh }, line: t.line, nr: 0.33 };
  // a one-driver cell's mark stays readable as context; faint (step 5's receding sheet) pales it
  const cs = F.tone('cancer', 'subject'), k1 = emph === 'subject' ? 1 : emph === 'faint' ? 0.35 : 0.62;
  if (d === 1) return { body: { lit: t.lit, sh: t.sh }, nuc: { lit: mix(c.lit, cs.lit, k1), sh: mix(c.sh, cs.sh, k1) }, line: emph === 'subject' ? mix(t.line, c.line, 0.35) : t.line, nr: 0.4 };
  return { body: { lit: mix(t.lit, c.lit, 0.42), sh: mix(t.sh, c.sh, 0.42) }, nuc: { lit: c.nuc, sh: c.nucSh }, line: mix(t.line, c.line, 0.6), nr: 0.5 };
}

/** hatch marks on a small cell (rule 15), in the cell's own line ink: 'diag', 'dots', 'cross', 'bars' */
function hatchMark(p, x, y, r, kind, color, w = 1.1) {
  const grp = g(p, { class: 'ce-hatch' });
  const k = r * 0.5;
  const ln = (x1, y1, x2, y2) => el('line', { x1: fx(x + x1), y1: fx(y + y1), x2: fx(x + x2), y2: fx(y + y2), stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  if (kind === 'diag' || kind === 'cross') for (const o of [-0.5, 0.5]) ln(-k + o * r, k * 0.9, k + o * r, -k * 0.9);
  if (kind === 'cross') for (const o of [-0.5, 0.5]) ln(-k + o * r, -k * 0.9, k + o * r, k * 0.9);
  if (kind === 'bars') for (const o of [-0.38, 0.38]) ln(-k * 1.1, o * r, k * 1.1, o * r);
  if (kind === 'dots') for (const [u, v] of [[-0.42, -0.36], [0.42, -0.36], [-0.42, 0.4], [0.42, 0.4]]) el('circle', { cx: fx(x + u * r), cy: fx(y + v * r), r: fx(Math.max(1.1, r * 0.13)), fill: color }, grp);
  return grp;
}

/** a cancer cell in a branch's tone (the kit's cancerCell silhouette, recoloured; kit request: cancerCell({ hue, hatch })) */
function cloneCell(p, { x = 0, y = 0, r = 10, seed = 1, emph = 'subject', k = 0, lw = null }) {
  const q = F.rng(seed * 7919 + 13), rot = q() * Math.PI, nu = [q() - 0.5, q() - 0.5];
  const R = (a) => r * (1 + 0.07 * Math.sin(2 * (a - rot)) + 0.05 * Math.sin(3 * a + rot));
  const t = cancerTone(emph, k), grp = g(p, { class: 'fk-cancer' });
  F.cellBody(grp, F.blobD(x, y, R, { n: 28 }), t, { size: 2 * r, lw: lw ?? (emph === 'faint' ? 1 : 1.3) });
  F.dot(grp, x + nu[0] * r * 0.3, y + nu[1] * r * 0.3, r * 0.42, { lit: t.nuc, sh: t.nucSh });
  if (BR[k].hatch) hatchMark(grp, x, y, r, BR[k].hatch, mix(t.line, t.sh, emph === 'subject' ? 0.15 : 0.5), emph === 'subject' ? 1.15 : 0.9);
  return { grp, x, y, r };
}

const shear = (M, x, y) => `matrix(1,0,${fx(-M[0])},${fx(M[1])},${fx(x)},${fx(y)})`;
/** one lining cell on the sheet's top face, seen obliquely (M = [shear, squash]); d: its drivers (0–2) */
function topCell(p, { x = 0, y = 0, r, d = 0, emph = 'context', M, seed = 1 }) {
  const grp = g(p, { transform: shear(M, x, y) });
  const T = liningTone(d, emph), rr = d === 2 ? r * 0.92 : r;
  const q = F.rng(seed * 31 + 7), nx = (q() - 0.5) * rr * 0.16, ny = (q() - 0.5) * rr * 0.16;
  el('circle', { cx: 0, cy: 0, r: fx(rr), fill: T.body.sh, stroke: T.line, 'stroke-width': emph === 'subject' ? 1.3 : 0.9 }, grp);
  el('circle', { cx: fx(-rr * 0.1), cy: fx(-rr * 0.15), r: fx(rr * 0.86), fill: T.body.lit }, grp);
  F.dot(grp, nx, ny, rr * T.nr, T.nuc);
  return { grp, r };
}
/** a cancer cell's sprite: seed encodes the view (0 top, sheared; 1 front), the branch tone and the shape */
// every cell on the canvas is one kind (one keyboard stop, arrow keys to the next cell); its look is the variant:
// 0–8 lining cells (drivers 0–2, three shapes each), 9–38 cancer cells (view, branch tone, shape)
const SEEDS = [...Array.from({ length: 9 }, (_, v) => 200 + v), ...Array.from({ length: 30 }, (_, v) => 100 + v)];
const lineV = (d, j) => d * 3 + (j % 3);
const cancerV = (view, k, shape) => 9 + view * 15 + k * 3 + (shape % 3);
function cellSprite(p, o) {
  if (o.seed >= 200) { const v = o.seed - 200; return topCell(p, { ...o, d: Math.floor(v / 3), seed: (v % 3) + 1 }); }
  return cancerSprite(p, o);
}
function cancerSprite(p, { x = 0, y = 0, r, rf, M, emph = 'subject', seed = 100 }) {
  const v = seed - 100, view = Math.floor(v / 15), k = Math.floor((v % 15) / 3), shape = v % 3;
  if (view === 0) {
    const grp = g(p, { transform: shear(M, x, y) });
    cloneCell(grp, { x: 0, y: 0, r: r * 1.04, seed: shape + 2, emph, k, lw: emph === 'subject' ? 1.5 : 1.1 });
    return { grp, r };
  }
  return cloneCell(p, { x, y, r: rf, seed: shape + 5, emph, k, lw: emph === 'subject' ? 1.4 : 1.1 });
}

/** one lining cell at the cut edge, in profile: a column standing on the membrane, its nucleus low */
function columnCell(p, { x, w, yTop, yBase, d = 0, emph = 'context', nucAt = 0.62 }) {
  const T = liningTone(d, emph), h = yBase - yTop, rc = Math.min(w * 0.42, 7);
  const x0 = x - w / 2, x1 = x + w / 2;
  const dd = `M${fx(x0)},${fx(yBase)}V${fx(yTop + rc)}Q${fx(x0)},${fx(yTop)} ${fx(x0 + rc)},${fx(yTop)}H${fx(x1 - rc)}Q${fx(x1)},${fx(yTop)} ${fx(x1)},${fx(yTop + rc)}V${fx(yBase)}Z`;
  const grp = g(p, { class: 'ce-col' });
  F.solid(grp, dd, { lit: T.body.lit, sh: T.body.sh }, { size: w, line: T.line, lw: emph === 'subject' ? 1.5 : 1.1 });
  const ny = yTop + h * nucAt, nrx = w * (0.2 + T.nr * 0.36), nry = nrx * 1.5;
  F.solid(grp, F.ellipseD(x, ny, nrx, Math.min(nry, h * 0.2)), T.nuc, { size: nrx * 2, e: 1.4 });
  return grp;
}

const fbT = F.tone('fibroblast', 'subject');
const MEMBRANE = { line: mix(fbT.line, INK.type, 0.35), lit: fbT.lit };
// a clone's outline on the top face: the subject's in the cancer's deep line, another clone's in its paler one
const OUTLINE = F.tone('cancer', 'subject').line, OUTLINE2 = F.tone('cancer', 'context').line;
const MEASURED = mix(INK.type3, INK.paper, 0.4);   // the measured range: a neutral band, not the model's plum
/** the basement membrane at the cut edge: a band from x0 to x1, missing over each gap, its torn ends bent
 *  down into the breach by the cells that pushed through (invading cells digest it: EARLY-ACCURACY 9) */
function basementMembrane(p, { x0, x1, y, th = 6, gaps = [] }) {
  const grp = g(p, { class: 'ce-membrane' });
  const seg = (a, b) => {
    if (b - a < 1) return;
    const d = `M${fx(a)},${fx(y)}H${fx(b)}`;
    el('path', { d, fill: 'none', stroke: MEMBRANE.line, 'stroke-width': th, 'stroke-linecap': 'butt' }, grp);
    el('path', { d: `M${fx(a + 1)},${fx(y - th * 0.18)}H${fx(b - 1)}`, fill: 'none', stroke: MEMBRANE.lit, 'stroke-width': th * 0.3, opacity: 0.55 }, grp);
  };
  // dir +1: the breach lies to the right of x (the band's end at a gap's left side)
  const flap = (x, dir, len) => {
    const tx = x + dir * len * 0.55, ty = y + len * 0.85;
    el('path', { d: `M${fx(x - dir * 2)},${fx(y)}Q${fx(x + dir * len * 0.3)},${fx(y)} ${fx(tx)},${fx(ty)}`, fill: 'none', stroke: MEMBRANE.line, 'stroke-width': fx(th * 0.82), 'stroke-linecap': 'round' }, grp);
    el('path', { d: `M${fx(x + dir * len * 0.4)},${fx(y + len * 0.3)}l${fx(dir * len * 0.35)},${fx(len * 0.75)}`, fill: 'none', stroke: MEMBRANE.line, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, grp);
  };
  let at = x0;
  for (const [ga, gb] of gaps) {
    seg(at, ga);
    const len = clamp((gb - ga) / 2 - 4, 3, th * 1.9);
    if (ga > x0 + 2) flap(ga, 1, len);
    if (gb < x1 - 2) flap(gb, -1, len);
    at = gb;
  }
  seg(at, x1);
  return grp;
}

/** a proportion strip: `part` of `whole` drawn as a length */
function shareBar(p, { x, y, w, h = 10, part, whole, tone, hatch = null }) {
  const grp = g(p, { class: 'ce-share' });
  el('rect', { x, y, width: w, height: h, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, grp);
  const pw = whole ? Math.max(2, (w * part) / whole) : 0;
  if (pw) el('rect', { x, y, width: fx(pw), height: h, fill: tone.lit, stroke: tone.line, 'stroke-width': 1 }, grp);
  if (hatch && pw) for (let k = 6; k < pw - 3; k += 9) hatchMark(grp, x + k, y + h / 2, 4.4, hatch, mix(tone.line, tone.sh, 0.15), 1);
  return grp;
}

/** does the segment a–b come within m of the box [x0, x1, y0, y1]? */
function segBox(a, b, [x0, x1, y0, y1], m = 0) {
  for (let k = 0; k <= 24; k++) { const t = k / 24, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m) return true; }
  return false;
}
function segDist(a, b, c) {
  const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1;
  const t = Math.min(1, Math.max(0, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / L2));
  return Math.hypot(a[0] + vx * t - c[0], a[1] + vy * t - c[1]);
}

/**
 * Stable ids in a group that is redrawn: the kit numbers clip paths and labels from a counter, so a redraw would
 * give the same picture new ids (and the stepper check would see every redraw as a change). Renumber them by
 * their order in the group.
 */
function fixIds(grp, prefix) {
  const map = new Map();
  let n = 0;
  for (const node of grp.querySelectorAll('[id]')) { const id = `${ID}-${prefix}${n++}`; map.set(node.id, id); node.id = id; }
  const lab = new Map();
  for (const node of grp.querySelectorAll('[data-fk-label]')) {
    const v = node.getAttribute('data-fk-label');
    if (!v) continue;
    if (!lab.has(v)) lab.set(v, `${ID}-${prefix}l${lab.size}`);
    node.setAttribute('data-fk-label', lab.get(v));
  }
  if (!map.size) return;
  for (const node of grp.querySelectorAll('[clip-path], [mask]')) for (const at of ['clip-path', 'mask']) {
    const m = /url\(#([^)]+)\)/.exec(node.getAttribute(at) || '');
    if (m && map.has(m[1])) node.setAttribute(at, `url(#${map.get(m[1])})`);
  }
}

/** a hollow ring: a clone that died out (tree) or where its last cell stood (sheet) */
const ring = (p, x, y, rx, ry = rx, w = 1.5) => el('ellipse', { cx: fx(x), cy: fx(y), rx: fx(rx), ry: fx(ry), fill: 'none', stroke: INK.type2, 'stroke-width': w }, p);
const diamond = (p, [x, y], k = 4.2, fill = INK.type) => el('path', { d: `M${fx(x - k)},${fx(y)}L${fx(x)},${fx(y - k)}L${fx(x + k)},${fx(y)}L${fx(x)},${fx(y + k)}Z`, fill }, p);

// readout words: a teaching model's output is a word, never a percentage (FIGURE-AUDIT §4 rule 19)
// (each word's band brackets its fraction: a fifth from 13 to 21%, a quarter from 21 to 30%)
const WORDS = [[1e-9, 'None'], [0.04, 'Hardly any'], [0.13, 'About one in ten'], [0.21, 'About a fifth'], [0.3, 'About a quarter'], [0.42, 'About a third'], [0.6, 'About half'], [0.995, 'Most'], [2, 'All']];
const driverWords = (f) => WORDS.find(([lim]) => f < lim)[1];
const sheetWords = (f) => (f < 0.07 ? 'a small patch' : f < 0.13 ? 'about a tenth of the sheet' : f < 0.21 ? 'about a fifth of the sheet' : f < 0.3 ? 'about a quarter of the sheet' : f < 0.42 ? 'about a third of the sheet' : 'half the sheet or more');
const ORD = ['', '1st driver', '2nd driver', '3rd driver'];
const TAB_RY = 478;                            // tablet: the readout column's first line
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const CSS = `
[data-figure="${ID}"] .ce-free { display: contents; }
[data-figure="${ID}"] .ce-free[hidden] { display: none; }
[data-figure="${ID}"] .ce-btn { cursor: pointer; outline: none; }
[data-figure="${ID}"] .ce-btn .ce-ring { opacity: 0; }
[data-figure="${ID}"] .ce-btn:focus-visible .ce-ring { opacity: 1; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn, [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

// ============================================================================ THE FIGURE
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, text: CSS }));
  const RM = () => ctx.reducedMotion;
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');

  // ---------------------------------------------------------------- models
  let gridKey = null, G = null;
  let storyM = null, freeM = null, snaps = new Map(), storyEv = [];
  // free play's first seed: its first three runs with normal repair make no cancer on either grid (caption 7: most
  // never do), and its faulty run fills the block, with dead clones off each of the trunk's first three nodes
  let freeSeed = 42, freeFaulty = false, freeOutcome = null, freeDone = false;
  const runs = { normal: [], faulty: [] };                       // each run: true when it made a cancer
  const story = { t: 0, step: 1, lab: 0, trunk: 0, ticks: 0, free: 0 };
  let speed = 4;

  const muDFor = (Gd) => 1 / (Gd.driverYears * BASE_DIV * TICKS_PER_YEAR * Gd.cols * Gd.epi);
  function makeStory() {
    storyM = createTissue({ cols: G.cols, rows: G.epi + G.stroma, epiRows: G.epi, seed: G.seed, randomDrivers: false });
    storyEv = storyEvents(G);
    snaps = new Map([[0, storyM.snapshot()]]);
    runStoryTo(Math.round(STEP_END[STEP_END.length - 1] * TICKS_PER_YEAR));
    storyM.restore(snaps.get(0));
  }
  function runStoryTo(tick) {
    while (storyM.tick < tick) {
      for (const ev of storyEv) if (ev.tick === storyM.tick) applyStoryEvent(storyM, ev, G);
      storyM.step();
      const t = storyM.tick;
      if ((t % 200 === 0 || STEP_END.some((y) => Math.round(y * TICKS_PER_YEAR) === t)) && !snaps.has(t)) snaps.set(t, storyM.snapshot());
    }
  }
  function syncStory() {
    if (!storyM) return;
    const target = Math.round(story.t * TICKS_PER_YEAR);
    if (target === storyM.tick) return;
    if (target < storyM.tick || target - storyM.tick > 400) {
      let best = 0;
      for (const k of snaps.keys()) if (k <= target && k > best) best = k;
      if (best > storyM.tick || target < storyM.tick) storyM.restore(snaps.get(best));
    }
    runStoryTo(target);
  }
  function makeFree() {
    freeM = createTissue({ cols: G.cols, rows: G.epi + G.stroma, epiRows: G.epi, seed: freeSeed, muD: muDFor(G), faulty: freeFaulty });
    freeOutcome = null; freeDone = false;
  }

  // ---------------------------------------------------------------- drawing state
  let E = null, cr = null, crLay = null, GE = null, L = null;
  let pick = null;               // the trunk or a branch, lit up by its button: { type: 'trunk' } | { type: 'branch', k }
  let cardSel = null;            // what the open name card names: { type: 'clone', id } | { type: 'cell', site }
  let hintDone = 0;              // step 6: 0 tap the trunk, 1 tap a branch, 2 done

  const names = F.namer(ctx, { onChange: onCard });
  function onCard(rec) {
    let next = null;
    if (rec?.sel) next = rec.sel;
    else if (rec && String(rec.kind).startsWith('crowd:')) { const a = agentOf(rec); if (a && a.site >= 0) next = { type: 'cell', site: a.site, pinned: names.pinned }; }
    cardSel = next;
    if (E) E.lab.style.visibility = rec ? 'hidden' : '';
    render();
  }
  /** the crowd cell a crowd proxy's card is about */
  function agentOf(rec) {
    const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(rec?.node?.getAttribute('transform') || '');
    if (!m || !cr) return null;
    const x = Number(m[1]), y = Number(m[2]), kind = String(rec.kind).slice(6);
    let best = null, bd = 1;
    for (const a of cr.agents) { if (a.kind !== kind || a.hidden) continue; const d = Math.abs(a.x - x) + Math.abs(a.y - y); if (d < bd) { bd = d; best = a; } }
    return best;
  }
  const curModel = () => (story.free < 0.5 ? storyM : freeM);
  const curAgent = () => agentOf(names.current);

  // ---- geometry of the block
  function geom(name) {
    const Q = GEO[name], Gd = GRIDS[Q.grid];
    const C = Gd.cols, R = Gd.epi;
    const M = [Q.s / (Q.p * 0.866), Q.q / (Q.p * 0.866)];
    const xL = Q.x0, xR = Q.x0 + (C + 0.5) * Q.p, bx = R * Q.s, by = R * Q.q;
    const yM = Q.yF + Q.colH + Q.mem / 2, sTop = yM + Q.mem / 2;
    const yB = sTop + Q.sPad + (Gd.stroma - 1) * Q.sp + Q.p * 0.5 + Q.sBot;
    const r = Q.p / 2 - 0.3, rf = Q.p / 2 + 0.4;
    return { ...Q, Gd, C, R, M, xL, xR, bx, by, yM, sTop, yB, r, rf };
  }
  // a site's position: top face (r < epi; j counts rows from the front) or tissue beneath (r ≥ epi)
  const hash = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  function siteXY(i) {
    const c = i % GE.C, r = Math.floor(i / GE.C);
    const u = c + (r & 1) * 0.5;
    if (r < GE.R) { const j = GE.R - 1 - r; return [GE.xL + GE.p / 2 + u * GE.p + j * GE.s, GE.yF - GE.q * (j + 0.56)]; }
    const k = r - GE.R;
    return [GE.xL + GE.p / 2 + u * GE.p + hash(c, k, 3) * 1.8, GE.sTop + GE.sPad + k * GE.sp + hash(c, k, 4) * 1.4];
  }

  // ---------------------------------------------------------------- the crowd's kinds
  function kindsFor() {
    const base = { r: GE.r, M: GE.M };
    return { cell: { draw: cellSprite, opts: { ...base, rf: GE.rf }, seeds: SEEDS, name: () => cellName(), gloss: () => cellGloss(), fill: INK.type, label: 'A cell of the sheet: arrow keys move to the next' } };
  }
  // cells are called cancer cells once their lineage is below the membrane (EARLY-ACCURACY, packet doubt 6)
  function invadedLineage(m, site) {
    const S = m.S;
    if (!S.lin[site]) return false;
    const top = m.rootOf(S.lin[site]);
    for (const i of S.occList) if (!m.isEpi[i] && S.lin[i] && m.rootOf(S.lin[i]) === top) return true;
    return false;
  }
  function cellName() {
    const a = curAgent(), m = curModel();
    if (!a || !m) return 'Cell';
    const d = m.S.drv[a.site];
    if (d < 3) return ['Normal cell', 'Cell with one driver', 'Cell with two drivers'][d];
    return invadedLineage(m, a.site) ? 'Cancer cell' : 'Cell with three drivers';
  }
  function cellGloss() {
    const a = curAgent(), m = curModel();
    if (!a || !m || !m.S.occ[a.site]) return [];
    const S = m.S, d = S.drv[a.site], p = S.pas[a.site];
    const out = [`${d + p} mutations in this model: ${d ? plural(d, 'driver') : 'no driver'}, ${plural(p, 'passenger')}`];
    if (d >= 3 && !invadedLineage(m, a.site)) out.push('not yet invasive: still above the membrane');
    else if (d) out.push(`its clone: ${plural(S.clones[S.clone[a.site]].size, 'cell')}`);
    return out;
  }

  // ---------------------------------------------------------------- draw (one layout)
  function draw(root, Lay) {
    L = Lay;
    GE = geom(L.name);
    const key = GEO[L.name].grid;
    if (key !== gridKey) {
      gridKey = key;
      G = { ...GRIDS[key] };
      const dev = new URLSearchParams(location.search).get(`ce-seed-${key}`);   // dev: try another story seed
      if (dev) G.seed = Number(dev);
      makeStory(); makeFree(); syncStory();
    }
    const e = { root, L };
    E = e;
    // a mat in the plate's colour round the block, over the canvas: the block's faces cut the cells at its edges
    // as a blade would, so the block keeps its edges when the cancer overgrows it (the judge's flaw 1)
    {
      const { xL, xR, bx, by, yF, yB } = GE, yT = yF - by - 2;
      const o = [Math.max(L.x0 ?? 0, xL - 28), yT - 26, Math.min(L.x1 ?? L.w, xR + bx + 28), yB + 24];
      const d = `M${fx(o[0])},${fx(o[1])}H${fx(o[2])}V${fx(o[3])}H${fx(o[0])}Z`
        + `M${fx(xL)},${fx(yB)}V${fx(yF)}L${fx(xL + bx)},${fx(yT)}H${fx(xR + bx)}V${fx(yB - by)}L${fx(xR)},${fx(yB)}Z`;
      el('path', { d, fill: INK.plate, 'fill-rule': 'evenodd', class: 'fk-ground ce-mat', 'data-fk-ground': '', 'pointer-events': 'none' }, root);
    }
    e.cards = g(root, { class: 'ce-hits' });         // named parts of the block (transparent targets)
    e.front = g(root, { class: 'ce-front' });        // the cut edge: columns, membrane
    e.sheet = g(root, { class: 'ce-sheet' });        // on the top face: contour, rings, the shed cell
    e.tree = g(root, { class: 'ce-tree' });
    e.lab = g(root, { class: 'ce-labs' });
    e.read = g(root, { class: 'ce-read' });
    e.hud = g(root, { class: 'ce-hud' });
    e.sig = {};
    e.clock = F.clock(e.hud, { x: GE.clock[0], y: GE.clock[1], value: 'Year 0' });
    // the block's named parts
    const memHit = el('rect', { x: GE.xL, y: GE.yM - 6, width: GE.xR - GE.xL, height: 12, fill: 'transparent' }, e.cards);
    names.add(memHit, { kind: 'membrane', name: 'Basement membrane', gloss: ['a thin sheet of protein mesh under the lining;', 'here only cells with three drivers cross it'], fill: F.textOn(MEMBRANE.line), pad: 0 });
    // the crowd: the top face's cells, the front row's cancer cells, the cells beneath
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, { names, kinds: kindsFor(), ground: (p) => drawGround(p) });
      crLay = L.name;
    }
    e.agents = buildAgents();
    cr.layout(root, L, e.agents);
    // the share bar's tone and the trunk and branch buttons are drawn by render(); the readouts' fixed parts here
    drawFixedLabels();
    // named things whose looks change from frame to frame: a wrapper each, registered once per layout (so its
    // name record and keyboard stop persist); render() redraws only the wrapper's inner group
    const W = { node: [], stub: [] };
    e.W = W;
    const wrap = (parent, spec) => { const w = g(parent, { class: spec.cls || null }); const inner = g(w, { class: 'ce-in' }); const rec = names.add(w, spec.rec); const wr = { w, inner, rec, on: true }; showW(wr, false); return wr; };
    e.treeNodes = g(root, { class: 'ce-tree-nodes' });
    e.readNames = g(root, { class: 'ce-read-names' });
    for (let k = 0; k < 4; k++) W.node.push(wrap(e.treeNodes, { rec: { kind: `node-${k}`, name: k ? ORD[k] : 'Original cell', gloss: () => nodeGloss(W.node[k].c, k), fill: k >= 2 ? F.tone('cancer').text : INK.type, pad: 4 } }));
    for (let j = 0; j < 3 * GE.tree.nStub; j++) W.stub.push(wrap(e.treeNodes, { cls: 'ce-stub', rec: { kind: 'comb', name: () => stubName(W.stub[j].c), gloss: () => stubGloss(W.stub[j].c), fill: INK.type, pad: 5 } }));
    W.shed = wrap(root, { cls: 'ce-shed', rec: { kind: 'shed', name: 'Died out', gloss: ['the last cell of a small clone was shed,', 'and a neighbor’s daughter took its place;', 'its ring marks where it stood'], fill: INK.type, pad: 6 } });
    W.meter = wrap(e.readNames, { rec: { kind: 'meter', name: 'Cells with a driver', gloss: ['the share of the sheet’s cells with at least', 'one driver: the model’s output, not data'], fill: INK.type, pad: 6 } });
    W.measured = wrap(e.readNames, { rec: { kind: 'measured', name: 'Measured: 18–32% of cells', gloss: ['carried a driver in normal eyelid skin', 'of four people aged 55 to 73'], fill: INK.type, pad: 2 } });
    render();
  }

  /** show or hide a named wrapper (a hidden one answers nothing: the namer skips it) */
  function showW(wr, on, a = 1) {
    if (on !== wr.on) {
      wr.inner.replaceChildren();
      if (!on) el('rect', { x: 0, y: 0, width: 1, height: 1, fill: 'none' }, wr.inner);   // a fixed fit while hidden
    }
    wr.on = on;
    wr.w.style.visibility = on ? '' : 'hidden';
    wr.w.setAttribute('opacity', fx(a));
  }
  const stubName = (c) => (c && E.v?.lin?.[c.id] > 0 ? `A clone with ${plural(c.depth, 'driver')}` : 'A clone that died out');

  /** the block's faces, painted under the crowd: top face, side face (in shade), tissue beneath */
  function drawGround(p) {
    const { xL, xR, bx, by, yF, yM, sTop, yB } = GE;
    const hT = F.tone('healthy', 'context'), fT = F.tone('fibroblast', 'faint'), fC = F.tone('fibroblast', 'context');
    const side = (y0, y1, fill) => el('path', { d: `M${fx(xR)},${fx(y0)}L${fx(xR + bx)},${fx(y0 - by)}V${fx(y1 - by)}L${fx(xR)},${fx(y1)}Z`, fill }, p);
    side(yF, yM, mix(hT.sh, hT.line, 0.12));
    side(yM, yB, mix(fT.sh, fC.sh, 0.8));
    el('path', { d: `M${fx(xR)},${fx(yM)}L${fx(xR + bx)},${fx(yM - by)}`, stroke: mix(MEMBRANE.line, INK.plate, 0.3), 'stroke-width': GE.mem * 0.7 }, p);
    el('path', { d: `M${fx(xL)},${fx(yF)}L${fx(xL + bx)},${fx(yF - by)}H${fx(xR + bx)}L${fx(xR)},${fx(yF)}Z`, fill: mix(hT.sh, hT.line, 0.08) }, p);
    el('rect', { x: xL, y: yF, width: xR - xL, height: yB - yF, fill: mix(fT.sh, fT.lit, 0.45) }, p);
    // the tissue beneath: a few collagen fibres and fibroblasts, so it reads as tissue, not an empty slab
    const H = yB - sTop, W = xR - xL;
    const fibres = L.name === 'compact' ? [[0.06, 0.62, 0.42, 0.7], [0.55, 0.82, 0.96, 0.74]] : [[0.03, 0.55, 0.3, 0.62], [0.36, 0.86, 0.62, 0.8], [0.7, 0.5, 0.97, 0.58]];
    for (const [a, b, c, d] of fibres) F.collagen(p, { x0: xL + a * W, y0: sTop + b * H, x1: xL + c * W, y1: sTop + d * H, n: 3, gap: 5, amp: 2.2, wave: 11, color: mix(fC.line, fT.lit, 0.55) });
    const fib = L.name === 'compact' ? [[0.2, 0.42, -8, 46], [0.78, 0.5, 6, 48]] : [[0.17, 0.4, -7, 58], [0.83, 0.38, 5, 56], [0.5, 0.66, -4, 62]];
    for (const [u, v, ang, len] of fib) F.fibroblast(p, { x: xL + u * W, y: sTop + v * H, len, w: 10, ang, emph: 'faint' });
  }

  function buildAgents() {
    const list = [];
    const { C, R } = GE, Gd = GE.Gd, N = C * (R + Gd.stroma);
    for (let i = 0; i < C * R; i++) {
      const [x, y] = siteXY(i);
      list.push({ kind: 'cell', x, y, x0: x, y0: y, e: 1, v: i % 3, site: i, role: 'top', hidden: false });
    }
    // the front row's cancer cells pile up where its columns stood (three per site)
    for (let c = 0; c < C; c++) for (let k = 0; k < 3; k++) list.push({ kind: 'cell', x: 0, y: 0, e: 2, v: 9, site: (R - 1) * C + c, role: 'pile', k, hidden: true });
    for (let i = C * R; i < N; i++) { const [x, y] = siteXY(i); list.push({ kind: 'cell', x, y, e: 2, v: 9, site: i, role: 'under', hidden: true }); }
    return list;
  }

  // ---------------------------------------------------------------- the view of a state
  /**
   * Everything a frame draws, derived from the model and the story: each site's drivers and look, the
   * subject (deep) and the rest (pale), the bulge over two-driver patches, the trunk and branches.
   */
  function viewOf(m, step) {
    const S = m.S, { C, R } = GE, NE = C * R;
    const v = { m, S, step, free: step === 7 };
    const cl = (lab) => S.clones.find((c) => c.label === lab) || null;
    v.d1 = cl('d1'); v.d2 = cl('d2'); v.d3 = cl('d3');
    v.f = m.driverFraction();
    v.cancer = S.cancer && S.cancer.size > 0 ? S.cancer : null;
    v.branchesOn = v.free || story.ticks > 0.5;
    // the lineage of the cancer: cells whose lineage node descends from the cancer's founder
    const inCancer = (i) => !!(v.cancer && S.lin[i] && m.rootOf(S.lin[i]) === v.cancer.root);
    v.inCancer = inCancer;
    v.invaded = false;
    for (let i = NE; i < m.N; i++) if (S.occ[i] && inCancer(i)) { v.invaded = true; break; }
    // the subject
    let subj = () => false;
    if (!v.free) {
      if (step === 2 || step === 3) subj = (i) => v.d1 && S.clone[i] === v.d1.id;
      else if (step === 4) subj = (i) => v.d2 && S.clone[i] === v.d2.id;
      else if (step === 5) subj = (i) => S.drv[i] >= 3;
      else if (step === 6) subj = (i) => S.drv[i] >= 3;
    } else {
      const maxD = Math.min(3, (() => { let x = 0; for (const i of S.occList) if (S.drv[i] > x) x = S.drv[i]; return x; })());
      if (maxD >= 1) subj = (i) => Math.min(3, S.drv[i]) === maxD;
    }
    // a lit-up trunk or branch, or an open card on a clone, takes over the subject
    v.pick = null;
    const brOf = (i) => (v.branchesOn && S.drv[i] >= 3 && inCancer(i) ? S.memb[i] : -1);
    const inBranch = (mb, k) => { for (let x = mb; x >= 0; x = v.cancer.branches[x]?.parent ?? -1) if (x === k) return true; return false; };
    if (pick && v.cancer && (step >= 6)) {
      if (pick.type === 'trunk') { v.pick = pick; subj = (i) => S.drv[i] >= 3 && inCancer(i); }
      else if (pick.type === 'branch' && v.cancer.branches[pick.k]) { v.pick = pick; subj = (i) => inBranch(brOf(i), pick.k); }
    }
    let ring = null;
    if (!v.pick && cardSel) {
      if (cardSel.type === 'clone') {
        const id = cardSel.id;
        const desc = new Set([id]);
        for (const c of S.clones) if (desc.has(c.parent)) desc.add(c.id);
        subj = (i) => S.occ[i] && desc.has(S.clone[i]);
      } else if (cardSel.type === 'cell' && S.occ[cardSel.site] && S.clone[cardSel.site] !== 0) {
        const id = S.clone[cardSel.site];
        ring = (i) => S.occ[i] && S.clone[i] === id;
        if (cardSel.pinned) subj = ring;
      }
    }
    v.subj = subj;
    v.outline = ring || (v.step >= 2 && !v.free ? subj : v.pick || cardSel?.type === 'clone' ? subj : null);
    if (v.step === 6 && !v.free && !v.pick && !(cardSel?.type === 'clone')) v.outline = (i) => S.drv[i] >= 3 && inCancer(i);
    if ((v.step === 1 || v.step === 5) && !cardSel) v.outline = null;   // step 5's subject is below the membrane (judge's flaw 6)
    // step 3: the other first-driver clones still alive ("a few grow into patches"), outlined lightly, a half step deeper
    v.co = null;
    if (v.step === 3 && !v.free && !v.pick && !cardSel && v.d1) v.co = (i) => S.occ[i] && S.drv[i] === 1 && S.clone[i] !== v.d1.id;
    v.recede = v.step === 5 && !v.free && !cardSel;
    // the branch tone of each cancer cell (0: the trunk's plum); a lit trunk paints every cell plum, hatches kept
    v.slot = v.cancer ? branchSlots(v.cancer.branches) : [];
    v.brK = (i) => { const mb = brOf(i); return mb >= 0 ? v.slot[mb] ?? 0 : 0; };
    v.hueK = (i) => (v.pick?.type === 'trunk' ? 0 : v.brK(i));
    // the bulge: how far each site of two or more drivers lies inside its patch (the front edge is a cut, not a rim)
    const hmaxBase = L.name === 'compact' ? 17 : 22;
    let n2 = 0; for (let i = 0; i < NE; i++) if (S.drv[i] >= 2) n2++;
    const hmax = hmaxBase * (1 - 0.65 * clamp((n2 / NE - 0.3) / 0.7, 0, 1));
    const dep = new Int16Array(NE);
    let frontier = [];
    for (let i = 0; i < NE; i++) {
      if (S.drv[i] < 2) continue;
      let edge = m.nbN[i] < 6 && Math.floor(i / C) !== R - 1;
      if (!edge && Math.floor(i / C) === R - 1) edge = i % C === 0 || i % C === C - 1;
      for (let q = 0; q < m.nbN[i] && !edge; q++) { const j = m.nb[i * 6 + q]; if (j < NE && S.drv[j] < 2) edge = true; }
      if (edge) { dep[i] = 1; frontier.push(i); }
    }
    for (let k = 2; frontier.length && k < 40; k++) {
      const next = [];
      for (const i of frontier) for (let q = 0; q < m.nbN[i]; q++) { const j = m.nb[i * 6 + q]; if (j < NE && S.drv[j] >= 2 && !dep[j]) { dep[j] = k; next.push(j); } }
      frontier = next;
    }
    v.h = (i) => (i < NE && dep[i] ? hmax * Math.min(1, (dep[i] - 0.35) / 3.2) ** 0.8 : 0);
    return v;
  }
  // step 5: the rest of the sheet recedes a little toward faint, so the cells crossing the membrane are the one deep thing
const emphOf = (v, i) => (v.subj(i) ? 2 : v.co && v.co(i) ? 1.6 : v.recede ? 0.3 : 1);

  // ---------------------------------------------------------------- render a frame
  function render() {
    if (!E || !cr || !storyM) return;
    const f = story.free, showStory = f < 0.5;
    const m = showStory ? storyM : freeM;
    const a = showStory ? 1 - 2 * f : 2 * f - 1;
    const step = showStory ? clamp(Math.round(story.step), 1, 6) : 7;
    const v = viewOf(m, step);
    E.v = v;
    placeAgents(v, a);
    drawFront(v, a);
    drawSheetMarks(v, a);
    drawTree(v, a);
    drawLabels(v, a);
    drawReadouts(v, a);
    E.clock.set(`Year ${Math.floor(m.tick / TICKS_PER_YEAR)}`);
    if (E.needSync) { E.needSync = false; names.sync(); }
    cr.draw();
    if (names.current && cr) names.refresh();
  }

  function placeAgents(v, a) {
    const { S } = v, { C, R } = GE, NE = C * R;
    for (const ag of E.agents) {
      const i = ag.site;
      ag.alpha = a;
      if (ag.role === 'top') {
        const d = S.drv[i];
        ag.e = emphOf(v, i);
        ag.y = ag.y0 - v.h(i);
        ag.v = d >= 3 ? cancerV(0, v.hueK(i), (i * 7 + (S.born[i] & 7)) % 3) : lineV(d, i + S.born[i]);
        continue;
      }
      if (ag.role === 'pile') {
        const on = S.drv[i] >= 3;
        ag.hidden = !on;
        if (!on) continue;
        const [x] = siteXY(i), H = v.h(i), topY = GE.yF - H + GE.r * 0.6, bot = GE.yM - GE.mem / 2 - GE.rf * 0.9;
        const n = 3, t = (ag.k + 0.5) / n;
        ag.x = x + (ag.k % 2 ? 2.4 : -2.4) + hash(i, ag.k, 7) * 1.6;
        ag.y = topY + (bot - topY) * t;
        ag.e = emphOf(v, i);
        ag.v = cancerV(1, v.hueK(i), (i + ag.k) % 3);
        continue;
      }
      // beneath the membrane
      const on = !!S.occ[i];
      ag.hidden = !on;
      if (!on) continue;
      ag.e = emphOf(v, i);
      ag.v = cancerV(1, v.hueK(i), (i * 5 + (S.born[i] & 3)) % 3);
    }
    void NE;
  }

  // ---------------------------------------------------------------- the cut edge (SVG)
  function drawFront(v, a) {
    const { S } = v, { C, R, xL, xR, yF, yM, mem, p } = GE;
    const row = [];
    for (let c = 0; c < C; c++) {
      const i = (R - 1) * C + c;
      row.push({ c, i, d: S.drv[i], x: siteXY(i)[0], H: v.h(i), e: v.subj(i) ? 'subject' : 'context' });
    }
    // the membrane is open where a cell has crossed it (cells beneath then spread under its intact stretches);
    // where cells crossed all along a long stretch (free play, overrun) it is perforated: a hole at each crossing,
    // shreds between, so its line still runs across the cut edge
    const runs = [];
    for (let c = 0; c < C; c++) {
      if (S.xing[c] < 0) continue;
      const x = siteXY(R * C + c)[0] - hash(c, 0, 3) * 1.8;
      if (runs.length && c === runs[runs.length - 1].c1 + 1) { runs[runs.length - 1].c1 = c; runs[runs.length - 1].xs.push(x); } else runs.push({ c1: c, xs: [x] });
    }
    const gaps = [];
    for (const { xs } of runs) {
      if (xs.length <= 8) gaps.push([xs[0] - p / 2 + 1.5, xs[xs.length - 1] + p / 2 - 1.5]);
      else for (const x of xs) gaps.push([x - p * 0.28, x + p * 0.28]);
    }
    const sig = `${row.map((q) => `${q.d}${q.e[0]}${fx(q.H)}`).join(',')}|${gaps.map((q) => q.map(fx).join('-')).join(',')}|${a.toFixed(2)}`;
    if (E.sig.front === sig) return;
    E.sig.front = sig;
    E.front.replaceChildren();
    E.front.setAttribute('opacity', fx(a));
    const fg = g(E.front);
    let run = [];
    const flush = () => {
      if (!run.length) return;
      const xa = run[0].x - p / 2, xb = run[run.length - 1].x + p / 2;
      const nC = Math.max(run.length + 1, Math.round((xb - xa) / (p * 0.68))), cw = (xb - xa) / nC;
      for (let k = 0; k < nC; k++) {
        const x = xa + (k + 0.5) * cw, t = (x - run[0].x) / p, q = run[clamp(Math.round(t), 0, run.length - 1)];
        const H = q.H + 6 * Math.sin((Math.PI * (k + 0.5)) / nC);
        columnCell(fg, { x, w: cw - 1.2, yTop: yF - H, yBase: yM - mem / 2, d: 2, emph: q.e, nucAt: k % 2 ? 0.72 : 0.5 });
      }
      run = [];
    };
    for (const q of row) {
      if (q.d === 2) { run.push(q); continue; }
      flush();
      if (q.d >= 3) continue;
      columnCell(fg, { x: q.x, w: p - 1.6, yTop: yF + 1, yBase: yM - mem / 2, d: q.d, emph: q.e });
    }
    flush();
    basementMembrane(fg, { x0: xL + 3, x1: xR - 3, y: yM, th: mem, gaps });
    E.gaps = gaps;
    fixIds(E.front, 'fr');
  }

  // ---------------------------------------------------------------- the top face's marks: contour, rings, the shed cell
  function hexV(ang, M) {
    const R6 = GE.p / Math.sqrt(3), x = R6 * Math.cos((ang * Math.PI) / 180), y = R6 * Math.sin((ang * Math.PI) / 180);
    return [x - M[0] * y, M[1] * y];
  }
  const HEX_ANG = [0, 180, 240, 300, 120, 60];   // E, W, NW, NE, SW, SE (the model's direction index)
  /** the contour round the sites that pass `test`, on the top face: its path and the midpoints of its edges */
  function contour(v, test) {
    const { S, m } = v, { C, R, M } = GE, NE = C * R;
    let d = '';
    const pts = [];
    for (let i = 0; i < NE; i++) {
      if (!S.occ[i] || !test(i)) continue;
      const [x, y0] = siteXY(i), y = y0 - v.h(i);
      const have = new Set();
      const edge = (dir) => {
        const ang = HEX_ANG[dir], v1 = hexV(ang - 30, M), v2 = hexV(ang + 30, M);
        d += `M${fx(x + v1[0])},${fx(y + v1[1])}L${fx(x + v2[0])},${fx(y + v2[1])}`;
        pts.push([x + (v1[0] + v2[0]) / 2, y + (v1[1] + v2[1]) / 2]);
      };
      for (let q = 0; q < m.nbN[i]; q++) {
        const j = m.nb[i * 6 + q], dir = m.nbDir[i * 6 + q];
        have.add(dir);
        if (j < NE && test(j)) continue;
        if (j >= NE && Math.floor(i / C) !== R - 1) continue;
        edge(dir);
      }
      for (let dir = 0; dir < 6; dir++) if (!have.has(dir)) edge(dir);
    }
    return { d, pts };
  }
  function drawSheetMarks(v, a) {
    const { S } = v, { C, R, M } = GE, NE = C * R;
    // the outline of the subject, on the top face; in step 3 a lighter one round the other clones still alive
    const { d, pts: cpts } = v.outline ? contour(v, v.outline) : { d: '', pts: [] };
    const d2 = v.co ? contour(v, v.co).d : '';
    E.cpts = cpts;
    // hollow rings where the first-driver clones that died out ended (step 3), each over the ordinary cell
    // that took its place (EARLY-ACCURACY 5); the latest one's last cell is drawn shed, lifted out of the sheet
    const rings = [];
    if (v.step === 3 && !v.free) {
      for (const c of S.clones) if (c.id > 0 && c.depth === 1 && c.label === '' && c.dead >= 0 && c.deadAt != null && c.deadAt < NE) rings.push({ i: c.deadAt, t: c.dead });
      rings.sort((p, q) => q.t - p.t);
    }
    E.rings = rings.map((q) => { const [x, y] = siteXY(q.i); return [x, y - v.h(q.i), q.i]; });
    E.shedPt = null;
    if (rings.length) { const [x, y] = E.rings[0]; E.shedPt = [x, y - GE.r * 1.25, GE.r * 0.95]; }
    const sig = `${d}|${d2}|${E.rings.map((q) => q.map(fx).join(' ')).join(',')}|${a.toFixed(2)}`;
    if (E.sig.sheet === sig) return;
    E.sig.sheet = sig;
    E.sheet.replaceChildren();
    E.sheet.setAttribute('opacity', fx(a));
    showW(E.W.shed, false, a);
    if (E.shedPt) showW(E.W.shed, true, a);
    if (d2) el('path', { d: d2, fill: 'none', stroke: OUTLINE2, 'stroke-width': 1.1, 'stroke-linecap': 'round' }, E.sheet);
    if (d) el('path', { d, fill: 'none', stroke: OUTLINE, 'stroke-width': L.name === 'compact' ? 1.35 : 1.5, 'stroke-linecap': 'round' }, E.sheet);
    for (const [x, y] of E.rings) ring(E.sheet, x, y, GE.r * 0.82, GE.r * 0.82 * M[1]);
    if (E.shedPt) {
      const [x, y, r] = E.shedPt;
      const T = liningTone(1, 'subject');
      const sg = E.W.shed.inner;
      F.solid(sg, F.circleD(x, y, r), { lit: T.body.lit, sh: T.body.sh }, { size: 2 * r, line: T.line, lw: 1.4 });
      F.dot(sg, x, y, r * 0.42, T.nuc);
    }
    fixIds(E.sheet, 'sh');
    fixIds(E.W.shed.w, 'sd');
  }

  // ---------------------------------------------------------------- the family tree
  /** the lineage the tree's spine follows: the deepest living clone (the story's own lineage wins ties) */
  function spineOf(v) {
    const S = v.S;
    const lin = S.clones.map((c) => c.size);
    for (let k = S.clones.length - 1; k > 0; k--) lin[S.clones[k].parent] += lin[k];
    v.lin = lin;
    let focus = null;
    const better = (p, q) => p.depth - q.depth || (p.label ? 1 : 0) - (q.label ? 1 : 0) || lin[p.id] - lin[q.id];
    for (const c of S.clones) {
      if (c.id === 0 || c.depth > 3 || !lin[c.id]) continue;
      if (!focus || better(c, focus) > 0) focus = c;
    }
    if (v.cancer) focus = S.clones[v.cancer.clone];
    const spine = [S.clones[0]];
    if (focus) { const chain = []; for (let c = focus; c && c.id !== 0; c = S.clones[c.parent]) chain.unshift(c); spine.push(...chain); }
    return spine.slice(0, 4);
  }
  /** where everything in the tree goes (every frame; the drawing is redone only when this changes) */
  function treeLayout(v) {
    const T = GE.tree, S = v.S;
    const spine = spineOf(v);
    v.spine = spine;
    const P = (t, o) => (T.vert ? [T.x + o, T.y + t] : [T.x + t, T.y - o]);
    v.P = P;
    const nodeR = (n) => clamp(1.5 * Math.sqrt(Math.max(1, n)), T.rMin, T.rMax);
    v.ts = spine.map((_, k) => k * T.dt);
    // a node's area follows its own cells (MUST-FIX 4); the cancer's founder stands for the whole cancer
    v.nodes = spine.map((c, k) => {
      const [x, y] = P(v.ts[k], 0);
      const n = k === 3 && v.cancer ? v.cancer.size : c.size;
      return { c, x, y, r: k === 0 ? T.r0 : n ? nodeR(n) : T.rS + 1, k };   // a clone with no cells of its own left: a small node
    });
    // combs: each spine node's other children (the first-driver clones off the original cell, and so on)
    const combs = [];
    const maxK = v.free && !T.vert ? 1 : 3;
    for (let k = 0; k < spine.length && k < maxK; k++) {
      const par = spine[k], nextId = spine[k + 1]?.id;
      const kids = S.clones.filter((c) => c.parent === par.id && c.id !== nextId && c.depth <= 3);
      if (!kids.length) continue;
      const alive = kids.filter((c) => v.lin[c.id] > 0).sort((p, q) => v.lin[q.id] - v.lin[p.id]);
      const dead = kids.filter((c) => !v.lin[c.id]).sort((p, q) => q.dead - p.dead);
      // in free play a comb is a sample of many (its count is in words): four stubs on desktop leave a gutter
      // between the combs and the readout column
      const show = [...alive, ...dead].slice(0, v.free ? (T.vert ? 4 : T.nStub - 1) : T.nStub);
      const bt = k === 0 ? T.busT : v.ts[k] + (T.vert ? T.combGap : T.busT);
      const step = v.free ? T.stubStep * 0.86 : T.stubStep;
      const oMax = T.stub0 + (show.length - 1) * step;
      const stubs = show.map((c, j) => { const o = T.stub0 + j * step; return { c, alive: v.lin[c.id] > 0, o, at: P(bt + T.stubLen, o) }; });
      combs.push({ k, all: kids.length + (nextId != null ? 1 : 0), alive, dead, show, bt, oMax, stubs, end: P(bt + T.stubLen, oMax), top: P(bt + T.stubLen, oMax) });
    }
    v.combs = combs;
    v.trunkOn = (v.free ? !!v.cancer : story.trunk > 0.5) && spine.length === 4;
    v.ticksOn = (v.free || story.ticks > 0.5) && v.trunkOn;
    // branches off the cancer's founder: the top ones fan out on alternate sides, a nested one hangs off its parent
    v.branchPts = [];
    if (v.trunkOn && v.branchesOn && v.cancer) {
      const pos = [];
      let top = 0;
      v.cancer.branches.forEach((b, k) => {
        let t, o;
        if (b.parent < 0 || !pos[b.parent]) {
          if (T.vert) { const side = top % 2 ? -1 : 1; t = v.ts[3] + T.fan; o = side * T.rise * (1 + Math.floor(top / 2) * 1.05); }
          else { t = v.ts[3] + T.fan; o = T.rise + top * (T.rise2 * 2); }
          top++;
        }
        else {
          // a branch in a nested branch hangs straight on from it (down on desktop, up across), clear of its letter
          const pp = pos[b.parent], deep = pp.nested;
          if (!deep) { t = pp.t + T.fan2; o = pp.o + Math.sign(pp.o || 1) * T.rise2; }
          else if (T.vert) { t = pp.t + T.fan2; o = pp.o; }
          else { t = pp.t; o = pp.o + T.rise2 * 1.2; }
        }
        pos[k] = { t, o, nested: !(b.parent < 0 || !pos[b.parent]) };
      });
      // across (tablets, phones), free play: a run can fill the block, and then its names stand in a row under it;
      // the fan is pressed down to stay under that row
      if (v.free && !T.vert && pos.length) {
        const cap = T.y - (GE.yB + 44) - T.rB, hi = Math.max(...pos.map((q) => q.o));
        if (hi > cap) for (const q of pos) q.o *= cap / hi;
      }
      v.cancer.branches.forEach((b, k) => {
        const { t, o, nested } = pos[k];
        const [x, y] = P(t, o);
        const from = !nested ? { t: v.ts[3] + v.nodes[3].r * 0.6, o: 0 } : { t: pos[b.parent].t + T.rB * 0.6, o: pos[b.parent].o };
        v.branchPts[k] = { x, y, t, o, from, r: T.rB, letter: b.letter, parent: b.parent };
      });
    }
  }
  function drawTree(v, a) {
    treeLayout(v);
    const T = GE.tree, P = v.P;
    const sel = v.pick, brSel = sel?.type === 'branch';
    const inSel = (k) => { for (let x = k; x >= 0; x = v.cancer.branches[x]?.parent ?? -1) if (x === sel.k) return true; return false; };
    const sig = JSON.stringify([v.nodes.map((n) => [n.c.id, fx(n.r), n.c.p0]), v.combs.map((q) => [q.k, q.stubs.map((s) => [s.c.id, s.alive ? 1 : 0])]), v.trunkOn, v.ticksOn, sel, v.step, v.slot,
      v.branchPts.map((b) => [b.letter, b.parent, fx(b.x), fx(b.y)]), v.cancer ? [v.cancer.size, v.cancer.branches.map((b) => [b.size, b.passengers, b.drivers])] : 0, a.toFixed(2), cardSel?.type === 'clone' ? cardSel.id : -1]);
    if (E.sig.tree === sig) return;
    E.sig.tree = sig;
    E.tree.replaceChildren();
    E.tree.setAttribute('opacity', fx(a));
    const p = g(E.tree);
    const quiet = mix(INK.type3, INK.plate, 0.3);
    const line = (A, B, stroke, w, par = p) => el('path', { d: `M${fx(A[0])},${fx(A[1])}L${fx(B[0])},${fx(B[1])}`, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round' }, par);
    const cT = cancerTone('subject'), cC = cancerTone('context');
    const nodes = v.nodes, ts = v.ts;
    // combs
    for (const wr of [...E.W.stub, ...E.W.node]) showW(wr, false, a);
    let stubN = 0;
    for (const cb of v.combs) {
      if (cb.k > 0) line(P(ts[cb.k], 0), P(cb.bt, 0), quiet, 1.4);
      line(P(cb.bt, 0), P(cb.bt, cb.oMax), quiet, 1.4);
      for (const s of cb.stubs) {
        line(P(cb.bt, s.o), P(cb.bt + T.stubLen - 5, s.o), quiet, 1.4);
        diamond(p, P(cb.bt + T.stubLen * 0.42, s.o), 3, s.alive ? INK.type2 : quiet);
        const wr = E.W.stub[stubN++];
        if (!wr) continue;
        wr.c = s.c; wr.rec.sel = s.alive ? { type: 'clone', id: s.c.id } : null;
        showW(wr, true, a);
        if (s.alive) treeNode(wr.inner, s.at[0], s.at[1], T.rS + 1.2, s.c.depth, cardSel?.id === s.c.id ? 'subject' : 'context');
        else ring(wr.inner, s.at[0], s.at[1], T.rS, T.rS, 1.4);
      }
    }
    // the spine: the lineage line, then (step 5 on) the trunk, thick and plum, with its passengers as ticks
    const hot = v.trunkOn && !brSel;
    for (let k = 1; k < nodes.length; k++) line([nodes[k - 1].x, nodes[k - 1].y], [nodes[k].x, nodes[k].y], v.trunkOn ? (hot ? cT.lit : cC.sh) : INK.type3, v.trunkOn ? (hot ? 8 : 6) : 2.4);
    if (v.ticksOn) {
      for (let k = 1; k < nodes.length; k++) {
        const t0 = ts[k - 1] + nodes[k - 1].r + 6, t1 = ts[k] - nodes[k].r - 16;
        const nPas = Math.max(0, v.spine[k].p0 - v.spine[k - 1].p0), nt = clamp(Math.round(nPas / 6), 1, T.nTick);
        for (let j = 0; j < nt; j++) { const t = t0 + ((t1 - t0) * (j + 0.5)) / nt; line(P(t, -2.6), P(t, 2.6), INK.paper, 1.2); }
      }
    }
    // a driver diamond on each edge into a driver node
    for (let k = 1; k < nodes.length; k++) diamond(p, P(ts[k] - nodes[k].r - 9, 0), 4.4, INK.type);
    // the trunk as a button: tap or Enter lights every cancer cell
    E.trunkBtn = null;
    if (v.trunkOn) {
      const A = [nodes[0].x, nodes[0].y], B = [nodes[3].x, nodes[3].y], r0 = T.r0 + 4, r3 = nodes[3].r + 4;
      const d = T.vert ? `M${fx(A[0] - 13)},${fx(A[1] + r0)}H${fx(A[0] + 13)}V${fx(B[1] - r3)}H${fx(A[0] - 13)}Z` : `M${fx(A[0] + r0)},${fx(A[1] - 13)}H${fx(B[0] - r3)}V${fx(A[1] + 13)}H${fx(A[0] + r0)}Z`;
      const bt = g(p, { class: 'ce-btn ce-hit', tabindex: 0, role: 'button', 'aria-pressed': sel?.type === 'trunk' ? 'true' : 'false', 'aria-label': `Trunk: its mutations are in every cancer cell (${v.cancer?.size ?? 0}). Light them up.` });
      el('path', { d, fill: 'transparent' }, bt);
      el('path', { d, class: 'ce-ring', fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }, bt);
      bindBtn(bt, { type: 'trunk' });
      E.trunkBtn = bt;
    }
    // nodes
    const subK = subjectNode(v);
    nodes.forEach((n, k) => {
      const wr = E.W.node[k];
      wr.c = n.c; wr.rec.sel = k ? { type: 'clone', id: n.c.id } : null;
      showW(wr, true, a);
      if (k === 0) treeNode(wr.inner, n.x, n.y, n.r, 0, 'context');
      else treeNode(wr.inner, n.x, n.y, n.r, k, k === subK || cardSel?.id === n.c.id ? 'subject' : 'context');
    });
    // branches
    E.branchBtns = [];
    v.branchPts.forEach((b, k) => {
      const on = !brSel || inSel(k), tn = cancerTone(on && brSel ? 'subject' : 'context', v.slot[k]);
      const A = P(b.from.t, b.from.o), c1 = P(b.from.t + (b.t - b.from.t) * 0.55, b.from.o), c2 = P(b.from.t + (b.t - b.from.t) * 0.3, b.o), B = [b.x, b.y];
      el('path', { d: `M${fx(A[0])},${fx(A[1])}C${fx(c1[0])},${fx(c1[1])} ${fx(c2[0])},${fx(c2[1])} ${fx(B[0])},${fx(B[1])}`, fill: 'none', stroke: brSel && on ? tn.lit : tn.sh, 'stroke-width': brSel && on ? 6 : 3.4, 'stroke-linecap': 'round' }, p);
      if (v.ticksOn) for (let j = 0; j < 3; j++) { const u = 0.6 + j * 0.1, tt = b.from.t + (b.t - b.from.t) * u; line(P(tt, b.o - 2.4), P(tt, b.o + 2.4), INK.paper, 1.1); }
      const r = brSel && on ? T.rB + 1.5 : T.rB;
      const bg = g(p, { class: 'ce-btn ce-hit', tabindex: 0, role: 'button', 'aria-pressed': brSel && sel.k === k ? 'true' : 'false', 'aria-label': `Branch ${b.letter}: ${branchText(v, k)}, in this model; in ${v.cancer.branches[k].size} of the ${v.cancer.size} cancer cells. Light them up.` });
      el('circle', { cx: fx(B[0]), cy: fx(B[1]), r: Math.max(22, r + 8), fill: 'transparent' }, bg);
      cloneCell(bg, { x: B[0], y: B[1], r, seed: 6, emph: brSel && on ? 'subject' : 'context', k: v.slot[k], lw: 1.5 });
      el('circle', { cx: fx(B[0]), cy: fx(B[1]), r: r + 5, class: 'ce-ring', fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }, bg);
      bindBtn(bg, { type: 'branch', k });
      E.branchBtns.push(bg);
    });
    fixIds(E.tree, 'tr');
    fixIds(E.treeNodes, 'tn');
    E.needSync = true;
  }
  /** which spine node is the state's subject (0: none) */
  function subjectNode(v) {
    if (v.free) return v.nodes.length - 1;
    if (v.step === 2 || v.step === 3) return 1;
    if (v.step === 4) return 2;
    if (v.step === 5) return 3;
    if (v.step === 6) return v.pick?.type === 'branch' ? 0 : 3;
    return 0;
  }

  /** a tree node: the cell of its clone's look, sized by its cells */
  function treeNode(p, x, y, r, d, emph) {
    if (d >= 3) return cloneCell(p, { x, y, r, seed: 4, emph, lw: 1.6 }).grp;
    const T = liningTone(d, emph);
    el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: T.body.sh, stroke: T.line, 'stroke-width': emph === 'subject' ? 1.6 : 1.2 }, p);
    el('circle', { cx: fx(x - r * 0.1), cy: fx(y - r * 0.14), r: fx(r * 0.86), fill: T.body.lit }, p);
    F.dot(p, x, y, r * (T.nr + 0.04), T.nuc);
    return p;
  }
  function stubGloss(c) {
    const m = curModel(), S = m.S, cc = S.clones[c.id];
    if (!cc) return [];
    const yr = (t) => Math.floor(t / TICKS_PER_YEAR);
    if (cc.dead >= 0 && !E.v.lin[cc.id]) return [`arose in year ${yr(cc.t0)}; gone by year ${yr(cc.dead)},`, 'by chance, while still a few cells'];
    return [`${plural(cc.size, 'cell')} today, in this model`];
  }
  function nodeGloss(c, k) {
    const m = curModel(), S = m.S, cc = S.clones[c.id];
    if (!cc) return [];
    if (k === 0) { let n = 0; for (const i of S.occList) if (S.drv[i] === 0) n++; return ['the sheet before any driver;', `${plural(n, 'cell')} still carry none`]; }
    const out = [`${plural(cc.depth, 'driver')} and ${plural(cc.p0, 'passenger')}, in this model`];
    if (k === 3 && E.v.cancer) out.push(`founded the cancer: ${plural(E.v.cancer.size, 'cell')} now`);
    else out.push(cc.size ? `${plural(cc.size, 'cell')} with exactly these drivers` : 'all its cells have since gained more drivers');
    return out;
  }

  function bindBtn(node, sel) {
    const fire = (e) => { e.stopPropagation(); doPick(sel); };
    node.addEventListener('click', fire);
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(e); } });
  }
  function doPick(sel) {
    const same = pick && sel && pick.type === sel.type && pick.k === sel.k;
    pick = same ? null : sel;
    names.hide();
    if (pick && story.free < 0.5) { if (pick.type === 'trunk' && hintDone < 1) hintDone = 1; else if (pick.type === 'branch') hintDone = 2; }
    const focusLabel = document.activeElement?.getAttribute?.('aria-label');
    render();
    // the buttons were redrawn: keep the keyboard focus on the one pressed
    if (focusLabel) { const again = [E.trunkBtn, ...(E.branchBtns || [])].find((b) => b && b.getAttribute('aria-label').split(':')[0] === focusLabel.split(':')[0]); again?.focus({ preventScroll: true }); }
    const v = E.v;
    if (!pick || !v.cancer) { ctx.announce('Selection cleared'); return; }
    if (pick.type === 'trunk') ctx.announce(`Trunk: ${trunkText(v)}, in this model. Its mutations are in all ${v.cancer.size} cancer cells, inherited from the founding cell.`);
    else { const b = v.cancer.branches[pick.k]; if (b) ctx.announce(`Branch ${b.letter}: ${branchText(v, pick.k)}, in this model. Its mutations are in ${b.size} of the ${v.cancer.size} cancer cells.`); }
  }
  /** the mutations every cancer cell shares: those of the living cancer cells' most recent common ancestor */
  function trunkMut(v) {
    const S = v.S, Cn = v.cancer;
    let common = null;
    // the node the branches count from (the last recount); before the first recount, the live cells' own
    if (Cn.mrca) common = [Cn.mrca];
    else for (const i of S.occList) {
      if (!v.inCancer(i)) continue;
      const path = [];
      for (let nd = S.lin[i]; nd; nd = nd.parent) path.unshift(nd);
      if (!common) common = path;
      else { let k = 0; while (k < common.length && k < path.length && common[k] === path[k]) k++; common = common.slice(0, k); }
    }
    const top = common && common.length ? common[common.length - 1] : Cn.root;
    // the founder's three drivers, and any later driver that every cancer cell has inherited
    let drivers = S.clones[Cn.clone].depth;
    for (let y = top; y && y !== Cn.root; y = y.parent) if (y.driver) drivers++;
    return { drivers, passengers: top.p };
  }
  const trunkText = (v) => { const t = trunkMut(v); return `${plural(t.drivers, 'driver')} and ${plural(t.passengers, 'passenger')}`; };
  /** a branch's own mutations: on top of the trunk's, or of its parent branch's when it hangs off one */
  const branchText = (v, k) => {
    const b = v.cancer.branches[k], par = b.parent >= 0 ? v.cancer.branches[b.parent] : null;
    return `${b.drivers ? `${plural(b.drivers, 'driver')} and ` : ''}${plural(b.passengers, 'passenger')} on top of ${par ? `branch ${par.letter}’s` : 'the trunk'}`;
  };

  // ---------------------------------------------------------------- words on the stage
  function drawFixedLabels() {
    const lab = g(E.lab, { class: 'ce-fixed' });
    if (L.name === 'compact') {
      F.caps(lab, 4, 74, 'Lining cells, seen from above', { fill: INK.type2 });
      F.caps(lab, 4, 90, 'and, at the cut edge, from the side', { fill: INK.type2 });
    } else {
      F.caps(lab, GE.xL + GE.bx + 2, GE.yF - GE.by - 12, 'Lining cells, seen from above', { fill: INK.type2 });
    }
  }

  /**
   * The block's names, set where the picture leaves room: under the membrane at either end, at the foot of
   * the tissue beneath, or, once the cancer fills it, below the block (the label audit cannot see the crowd,
   * so the cells beneath are tested here).
   */
  function blockNames(p, v, avoid = []) {
    const compact = L.name === 'compact';
    const { xL, xR, yM, mem, yB, rf } = GE;
    const under = E.agents.filter((q) => q.role === 'under' && !q.hidden);
    const free = ([x0, x1, y0, y1]) => !under.some((q) => q.x + rf > x0 - 3 && q.x - rf < x1 + 3 && q.y + rf > y0 - 3 && q.y - rf < y1 + 3)
      && !(E.gaps || []).some(([ga, gb]) => gb > x0 - 10 && ga < x1 + 10 && y0 < yM + 16)
      && !avoid.some((pts) => pts.some((q, k) => k && segBox(pts[k - 1], q, [x0, x1, y0, y1], 4)));
    const top = yM + mem / 2 + 17;
    const out = [];   // labels that go below the block, left to right
    // a leader from below the block up to the membrane, only where no cell beneath lies on its way
    const clearUp = (x) => !under.some((q) => Math.abs(q.x - x) < rf + 3 && q.y + rf > yM);
    if (compact) {
      const mw = 72, R = [xR - 6 - mw, xR - 6, top - 13, top + 19], Lf = [xL + 6, xL + 6 + mw, top - 13, top + 19];
      const side = free(R) ? 'R' : free(Lf) ? 'L' : null;
      if (side) F.lines(p, side === 'R' ? xR - 6 : xL + 6, top, ['Basement', 'membrane'], 'fk-gloss', { anchor: side === 'R' ? 'end' : null, fill: INK.type, lh: 15 });
      else out.push('membrane');
      const tw = 112, BL = [xL + 6, xL + 6 + tw, yB - 22, yB - 6], BR2 = [xR - 6 - tw, xR - 6, yB - 22, yB - 6];
      const memLeft = !side && !(E.gaps || []).some(([ga]) => ga < xL + 24) && clearUp(xL + 10);   // its leader runs up the left edge
      if (free(BL) && !memLeft) F.caps(p, xL + 6, yB - 10, 'Tissue beneath', { fill: INK.type3 });
      else if (free(BR2)) F.caps(p, xR - 6, yB - 10, 'Tissue beneath', { fill: INK.type3, anchor: 'end' });
      else out.push('tissue');
    } else {
      const mw = 146, vw = 156;
      const box = (side, y0, w, h) => (side === 'R' ? [xR - 10 - w, xR - 10, y0, y0 + h] : [xL + 10, xL + 10 + w, y0, y0 + h]);
      const text = (side, y, str, cls, fill) => F.text(p, side === 'R' ? xR - 10 : xL + 10, y, str, cls, { anchor: side === 'R' ? 'end' : null, fill });
      const view = (side, y) => F.lines(p, side === 'R' ? xR - 10 : xL + 10, y, ['The cut edge,', 'seen from the side'], 'fk-caps', { anchor: side === 'R' ? 'end' : null, fill: INK.type2, lh: 16 });
      const mSide = free(box('R', top - 13, mw, 17)) ? 'R' : free(box('L', top - 13, mw, 17)) ? 'L' : null;
      if (mSide) text(mSide, top, 'Basement membrane', 'fk-name', INK.type); else out.push('membrane');
      const other = mSide === 'R' ? 'L' : 'R';
      if (mSide && free(box(other, top - 12, vw, 30))) view(other, top);
      else if (mSide && free(box(mSide, top + 12, vw, 32))) view(mSide, top + 26);
      else out.push('view');
      const tw = 124, tSide = free(box('R', yB - 26, tw, 16)) ? 'R' : free(box('L', yB - 26, tw, 16)) ? 'L' : null;
      if (tSide) text(tSide, yB - 12, 'Tissue beneath', 'fk-caps', INK.type3); else out.push('tissue');
    }
    // below the block: the membrane's name with a leader to the membrane's intact end (desktop: round the
    // block's left edge), then the face's name and the tissue's
    let x = xL;
    const y = yB + 20;
    const leftCut = (E.gaps || []).some(([ga]) => ga < xL + 24);
    let memSide = leftCut;
    for (const k of out) {
      if (k === 'membrane') {
        if (compact) {
          const clash = (rt) => avoid.some((pts) => pts.some((q, j) => j && (segBox(pts[j - 1], q, rt ? [xR - 136, xR, y - 14, y + 2] : [xL, xL + 136, y - 14, y + 2], 4) || segBox(pts[j - 1], q, rt ? [xR - 12, xR - 8, yM, y] : [xL + 8, xL + 12, yM, y], 2))));
          let right = leftCut;
          if (clash(right) && !clash(!right) && !(E.gaps || []).some(([ga, gb]) => (right ? ga < xL + 24 : gb > xR - 24))) right = !right;
          memSide = right;
          const lx = right ? xR - 10 : xL + 10;
          F.text(p, right ? xR - 2 : xL + 2, y - 2, 'Basement membrane', 'fk-gloss', { anchor: right ? 'end' : null, fill: INK.type });
          if (clearUp(lx)) F.leader(p, [[lx, y - 15], [lx, yM + mem / 2 + 1]], { dot: true });
          if (!right) x += 136;
        } else {
          // the cells beneath cover the membrane's ends: its name heads the row of the block's names, no leader
          // (the membrane's line and shreds stay drawn across the cut edge)
          F.text(p, x + 2, y, 'Basement membrane', 'fk-name', { fill: INK.type });
          x += 164;
        }
      } else if (k === 'view') { F.lines(p, x, y, ['The cut edge,', 'seen from the side'], 'fk-caps', { fill: INK.type2, lh: 16 }); x += 170; }
      else if (k === 'tissue') {
        // on a tablet the readout column starts just under the block's right end
        const rd = L.name === 'tablet' ? [GE.read.x - 8, L.w, TAB_RY - 16] : null;
        const hit = (bx) => avoid.some((pts) => pts.some((q, j) => j && segBox(pts[j - 1], q, bx, 4))) || !!(rd && bx[1] > rd[0] && bx[0] < rd[1] && bx[3] > rd[2]);
        let right = !compact || !(out.includes('membrane') && memSide), yy = y - (compact ? 2 : 0);
        if (right && hit([xR - 124, xR, y - 12, y + 2])) right = false;
        else if (!right && hit([xL, xL + 124, y - 12, y + 2])) right = true;
        // on a phone the membrane's name may hold the other end of the row: then a second row; wider, under it
        if (compact && out.includes('membrane') && right === memSide) yy += 17;
        const under = !compact && !right && out.includes('membrane');
        if (under) yy += 17;
        F.caps(p, right ? xR : under ? xL + 2 : xL, yy, 'Tissue beneath', { fill: INK.type3, anchor: right ? 'end' : null });
      }
    }
  }

  function drawLabels(v, a) {
    const T = GE.tree, compact = L.name === 'compact', vert = T.vert;
    const cTx = F.tone('cancer').text;
    const step = v.step, subK = subjectNode(v);
    const sub = !v.free && step >= 2 && step <= 5 ? subK : 0;
    const under = E.agents.reduce((s, q) => s + (q.role === 'under' && !q.hidden ? 1 : 0), 0);
    const gaps = (E.gaps || []).map((q) => q.map(Math.round).join('-')).join(',');
    const hs = (pts) => (pts || []).reduce((h, q) => (Math.imul(h, 31) + Math.round(q[0] * 100) * 7 + Math.round(q[1] * 100)) | 0, 7);
    const sig = JSON.stringify([step, sub, v.nodes.map((n) => [fx(n.x), fx(n.y), fx(n.r)]), v.combs.map((q) => [q.k, q.alive.length, q.dead.length, q.stubs.length, q.all, fx(q.end[0]), fx(q.end[1])]), v.branchPts.map((b) => [b.letter, fx(b.x), fx(b.y)]), v.pick,
      hs(E.cpts), E.rings, E.shedPt, gaps, under, hs(E.agents.filter((q) => q.role === 'under' && !q.hidden).map((q) => [q.x, q.y])), v.cancer ? [v.cancer.size, v.cancer.branches.map((b) => b.size)] : 0, v.slot,
      hs(v.S.occList.filter((i) => v.S.drv[i] >= 3).map((i) => siteXY(i))), sheetWords((v.d1?.size || 0) / (GE.C * GE.R)), a.toFixed(2), story.lab.toFixed(2), hintDone, v.trunkOn, v.ticksOn, v.free && v.combs.reduce((s, q) => s + q.all, 0)]);
    if (E.sig.lab === sig) return;
    E.sig.lab = sig;
    if (E.labG) E.labG.remove();
    const lab = g(E.lab, { class: 'ce-dyn' });
    E.labG = lab;
    lab.setAttribute('opacity', fx(a));
    const steady = g(lab);       // in every state
    const per = g(lab, { opacity: fx(v.free ? 1 : story.lab) });   // the step's own words, faded in as it ends
    const keep = [];             // boxes of the tree's words, which the one leader keeps clear of
    const boxOf = (node) => { try { const b = node.getBBox(); return [b.x, b.x + b.width, b.y, b.y + b.height]; } catch { return null; } };
    const kept = (node) => { const b = boxOf(node); if (b) keep.push(b); return node; };
    // ---- the tree's names
    const nodes = v.nodes, n0 = nodes[0];
    const gloss = {
      1: [sheetWords((v.d1?.size || 0) / (GE.C * GE.R)) + ',', 'still one cell thick'],
      2: ['crowded into a bulge;', 'the membrane holds'],
      3: ['its cells cross the', 'membrane: now a cancer'],
    };
    if (vert) {
      kept(F.text(steady, n0.x - n0.r - 8, n0.y + 5, 'Original cell', 'fk-gloss', { anchor: 'end', fill: INK.type2 }));
      for (let k = 1; k < nodes.length; k++) {
        const nd = nodes[k];
        if (k === sub) kept(F.label(per, { x: nd.x + nd.r + 12, y: nd.y - 3, name: ORD[k], gloss: gloss[k], fill: k >= 2 ? cTx : INK.type }).grp);
        else kept(F.text(steady, nd.x + nd.r + 12, nd.y + 5, ORD[k], 'fk-gloss', { fill: INK.type2 }));
      }
    } else {
      // across: each name under its node, pushed right only as far as the one before it needs
      const ny = n0.y + T.rMax + 18;
      kept(F.lines(steady, n0.x - n0.r, ny, ['Original', 'cell'], 'fk-gloss', { fill: INK.type2, lh: 15 }));
      let end = n0.x - n0.r + 52;
      // on a phone the subject's name and outcome stand as a block in the readout slot above the meter (where step 6
      // puts the trunk's or a branch's share), its name in the row coloured only
      const bold = (k) => k === sub && !compact;
      for (let k = 1; k < nodes.length; k++) {
        const nd = nodes[k], isSub = k === sub, w = ORD[k].length * (bold(k) ? 7.8 : 6.6);
        let cx = Math.max(nd.x, end + 8 + w / 2);
        cx = Math.min(cx, L.w - 4 - w / 2);
        kept(F.text(isSub ? per : steady, cx, ny, ORD[k], bold(k) ? 'fk-name' : 'fk-gloss', { anchor: 'middle', fill: isSub ? (k >= 2 ? cTx : INK.type) : INK.type2 }));
        end = cx + w / 2;
        if (isSub && compact) kept(F.label(per, { x: 4, y: L.h - 192, name: ORD[k], gloss: gloss[k], fill: k >= 2 ? cTx : INK.type }).grp);
        else if (isSub) {
          const gw = Math.max(...gloss[k].map((s) => s.length)) * 6.6;
          const gx = clamp(cx, gw / 2 + 4, L.w - gw / 2 - 4);
          kept(F.lines(per, gx, ny + 32, gloss[k], 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
        }
      }
    }
    // ---- the comb: how many of the first-driver clones died out
    const cb0 = v.combs.find((q) => q.k === 0);
    if (cb0 && !v.free) {
      const txt = `${cb0.dead.length} of ${cb0.all} died out`;
      if (vert) {
        const at = [cb0.end[0] + 16, cb0.end[1] + 5];
        if (step === 3) kept(F.label(per, { x: at[0], y: at[1] - 4, name: txt, gloss: ['each while still', 'a few cells'], fill: INK.type }).grp);
        else kept(F.text(steady, at[0], at[1], txt, 'fk-gloss', { fill: INK.type2 }));
      } else kept(F.text(steady, cb0.end[0] + 12, T.y - (T.stub0 + cb0.oMax) / 2 + 5, txt, step === 3 ? 'fk-name' : 'fk-gloss', { fill: step === 3 ? INK.type : INK.type2 }));
      // across, the comb's words stand at its middle, clear of the block's names above it
    }
    // free play: how many driver clones arose and died out (a clone whose lineage lives on in the cancer is not dead)
    if (v.free && v.combs.length) {
      const all = v.combs.reduce((s, q) => s + q.alive.length + q.dead.length, 0) + (v.spine.length - 1);
      const dead = v.combs.reduce((s, q) => s + q.dead.length, 0);
      if (vert) kept(F.label(steady, { x: GE.sum.x, y: GE.sum.y, name: `${all} driver clones arose`, gloss: [`${dead} died out`], fill: INK.type }).grp);
      else kept(F.lines(steady, v.combs[0].end[0] + 12, T.y - v.combs[0].oMax + 5, [`${all} driver clones arose,`, `${dead} died out`], 'fk-gloss', { fill: INK.type2 }));
    }
    // ---- the trunk's name, its marks keyed, the branch letters
    if (v.trunkOn) {
      const brSel = v.pick?.type === 'branch';
      const mid = vert ? [nodes[0].x - 16, (nodes[1].y + nodes[2].y) / 2 + 5] : [(nodes[1].x + nodes[2].x) / 2, nodes[0].y - 14];
      kept(F.text(steady, mid[0], mid[1], 'Trunk', brSel ? 'fk-gloss' : 'fk-name', { anchor: vert ? 'end' : 'middle', fill: brSel ? INK.type2 : cTx }));
      if (v.ticksOn) {
        // a diamond is a driver, a tick a passenger (the judge's flaw 3)
        const kg = g(steady, { class: 'ce-key' });
        const [kx, ky] = vert ? [nodes[0].x - 92, (nodes[2].y + nodes[3].y) / 2 - 8] : [n0.x - n0.r, keyY(v)];
        diamond(kg, [kx + 4, ky - 4], 4);
        F.text(kg, kx + 14, ky, 'driver', 'fk-gloss', { fill: INK.type2 });
        const k2 = vert ? [kx, ky + 20] : [kx + 70, ky];
        el('path', { d: `M${fx(k2[0] + 1.5)},${fx(k2[1] - 9)}v9M${fx(k2[0] + 6.5)},${fx(k2[1] - 9)}v9`, stroke: INK.type2, 'stroke-width': 1.4 }, kg);
        F.text(kg, k2[0] + 14, k2[1], 'passengers', 'fk-gloss', { fill: INK.type2 });
        kept(kg);
      }
      v.branchPts.forEach((b, k) => {
        const on = !brSel || v.pick.k === k;
        const left = vert ? b.o < 0 : b.x + b.r + 20 > L.w;   // across: the letter goes left of a tip at the stage's edge
        const lx = vert ? b.x + (left ? -b.r - 8 : b.r + 8) : b.x + (left ? -b.r - 7 : b.r + 7);
        kept(F.text(steady, lx, b.y + 5, b.letter, on && brSel ? 'fk-name' : 'fk-gloss', { anchor: left ? 'end' : null, fill: on && brSel ? cancerTone('subject', v.slot[k]).text : INK.type2 }));
      });
    }
    // ---- step 3 (desktop): the other first-driver clone still alive, named on the plate beside the block
    if (!v.free && step === 3 && v.co && vert) {
      const pts = [];
      for (let i = 0; i < GE.C * GE.R; i++) if (v.co(i)) { const [x, y] = siteXY(i); pts.push([x, y - v.h(i)]); }
      if (pts.length >= 3) {
        const lx = GE.xR + GE.bx + 5, my = pts.reduce((s, q) => s + q[1], 0) / pts.length;
        const ly = clamp(my - 8, GE.yF - GE.by + 52, GE.yF - 60);
        const tgt = pts.reduce((b, q) => (Math.hypot(q[0] - lx, q[1] - ly) < Math.hypot(b[0] - lx, b[1] - ly) ? q : b));
        kept(F.lines(per, lx, ly, ['Another clone', 'that survived'], 'fk-gloss', { fill: INK.type2 }));
        const A = [lx - 5, ly - 4], B = [tgt[0] + GE.r * 0.55, tgt[1] - 1];
        F.leader(per, [A, B], { dot: true });
        for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4; keep.push([Math.min(A[0] + (B[0] - A[0]) * t0, A[0] + (B[0] - A[0]) * t1), Math.max(A[0] + (B[0] - A[0]) * t0, A[0] + (B[0] - A[0]) * t1), Math.min(A[1] + (B[1] - A[1]) * t0, A[1] + (B[1] - A[1]) * t1), Math.max(A[1] + (B[1] - A[1]) * t0, A[1] + (B[1] - A[1]) * t1)]); }
      }
    }
    // ---- the one leader, from the subject's node to the subject on the block, clear of the words above
    // on a tablet the readout column stands under the block's right end: the leader keeps out of it too
    const keepL = L.name === 'tablet' ? [...keep, [GE.read.x - 6, L.w, TAB_RY - 16, L.h]] : keep;
    let plan = leaderPlan(v, sub, keepL);
    let bn = g(steady, { class: 'ce-block-names' });
    // on a phone the block's names keep to one row under it and the leader finds its way round them; where it
    // cannot, they make way for the leader as on the other layouts
    blockNames(bn, v, plan && !compact ? [plan.pts] : []);
    if (plan) {
      let more = [...bn.children].map(boxOf).filter(Boolean);
      const hits = (pl) => more.some((b) => pl.pts.some((q, j) => j && segBox(pl.pts[j - 1], q, b, 2)));
      if (hits(plan)) {
        const again = leaderPlan(v, sub, [...keepL, ...more]);
        if (again && !hits(again)) plan = again;
        else if (compact) {
          bn.remove();
          bn = g(steady, { class: 'ce-block-names' });
          blockNames(bn, v, [plan.pts]);
          more = [...bn.children].map(boxOf).filter(Boolean);
        }
        if (plan !== again && hits(plan)) {
          // through the widest gap between the names in the way, then on to the nearest cell it can reach
          const row = more.filter((b) => plan.pts.some((q, j) => j && segBox(plan.pts[j - 1], q, b, 2)));
          const y0 = Math.min(...row.map((b) => b[2])), y1 = Math.max(...row.map((b) => b[3]));
          const inRow = more.filter((b) => b[3] > y0 - 2 && b[2] < y1 + 2).sort((p, q) => p[0] - q[0]);
          let best = null, x = GE.xL;
          const xEnd = L.name === 'tablet' ? Math.min(GE.xR, GE.read.x - 6) : GE.xR;
          for (const b of [...inRow, [xEnd, xEnd, y0, y1]]) { if (b[0] - x > 16 && (!best || b[0] - x > best[1] - best[0])) best = [x, b[0]]; x = Math.max(x, b[1]); }
          if (best) {
            const via = [(best[0] + best[1]) / 2, (y0 + y1) / 2], from = plan.pts[0], to = plan.pts[plan.pts.length - 1];
            const NE = GE.C * GE.R, cells = [];
            for (let i = NE; i < v.m.N; i++) if (v.S.occ[i] && v.subj(i)) { const [cx, cy] = siteXY(i); cells.push([cx, cy + GE.rf * 0.85]); }
            cells.sort((p, q) => Math.hypot(p[0] - via[0], p[1] - via[1]) - Math.hypot(q[0] - via[0], q[1] - via[1]));
            plan = { pts: [from, via, cells[0] || to], layer: plan.layer };
          }
        }
      }
      // in free play the cancer can fill everything round the tree: no leader rather than one through words
      const crosses = [...keepL, ...more].some((b) => plan.pts.some((q, j) => j && segBox(plan.pts[j - 1], q, b, 1)));
      if (!(v.free && crosses)) F.leader(plan.layer === 'per' ? per : steady, plan.pts);
    }
    if (v.trunkOn) letterBadges(steady, v);
    // ---- step 3: a clone that died out, its last cell shed (on phones its card says it)
    if (!v.free && step === 3 && E.shedPt && !compact) {
      const [sx, sy, sr] = E.shedPt;
      const capsEnd = GE.xL + GE.bx + 2 + 258, yTop = GE.yF - GE.by;
      const lx = Math.max(capsEnd + 18, sx + 30);
      const via = sx < capsEnd + 6 ? [[capsEnd + 6, yTop + 4]] : null;
      F.label(per, { x: lx, y: yTop - 44, name: 'Died out', gloss: ['its last cell was shed, and a', 'neighbor’s daughter took its place'], fill: INK.type, to: [[sx + sr * 0.5, sy - sr * 0.85]], via });
    }
    fixIds(lab, 'lb');
  }
  /**
   * The one leader of a state, from the subject's node to the subject: the nearest point of its outline on the
   * top face, or its deepest cell below the membrane; the first whose line crosses no word and no ring.
   */
  function leaderPlan(v, sub, keep) {
    const T = GE.tree, vert = T.vert, nodes = v.nodes, NE = GE.C * GE.R;
    const fromOf = (nd) => (vert ? [nd.x - nd.r - 3, nd.y + 2] : [nd.x, nd.y - nd.r - 4]);
    let from = null, via = null, layer = 'per', kind = null;
    if (!v.free && !v.pick && sub && nodes[sub]) { from = fromOf(nodes[sub]); kind = sub <= 2 ? 'outline' : 'mass'; }
    else if (!v.free && v.step === 6 && !v.pick && nodes[3]) { from = fromOf(nodes[3]); kind = 'mass'; }
    else if (v.pick?.type === 'trunk' && nodes[3]) { from = fromOf(nodes[3]); kind = 'mass'; layer = 'steady'; }
    else if (v.pick?.type === 'branch' && v.branchPts[v.pick.k]) {
      const b = v.branchPts[v.pick.k];
      from = [b.x, b.y - b.r - 4];
      via = vert ? [b.x, nodes[3].y + nodes[3].r + 14] : null;
      layer = 'steady';
      let deep = 0; for (let i = NE; i < v.m.N; i++) if (v.S.occ[i] && v.subj(i)) deep++;
      kind = deep >= 3 ? 'mass' : 'outline';
    }
    if (!from) return null;
    let cands = [];
    if (kind === 'outline') cands = [...(E.cpts || [])].sort((p, q) => Math.hypot(p[0] - from[0], p[1] - from[1]) - Math.hypot(q[0] - from[0], q[1] - from[1]));
    else {
      const list = [];
      for (let i = NE; i < v.m.N; i++) {
        if (!v.S.occ[i] || !v.subj(i)) continue;
        const [x, y] = siteXY(i);
        list.push([x, y, vert ? y + x * 0.35 : y - Math.abs(x - from[0]) * 0.4]);
      }
      list.sort((p, q) => q[2] - p[2]);
      cands = list.map(([x, y]) => (vert ? [x + GE.rf * 0.8, y + GE.rf * 0.3] : [x, y + GE.rf * 0.85]));
      if (!cands.length) { const pt = massPoint(v); if (pt) cands = [pt]; }
    }
    if (!cands.length) return null;
    const blockers = (E.rings || []).map(([x, y]) => [x, y, GE.r + 2]);
    if (E.shedPt) blockers.push([E.shedPt[0], E.shedPt[1], GE.r + 3]);
    const a0 = via || from;
    const clear = (t) => !keep.some((b) => segBox(a0, t, b, 3) || (via && segBox(from, via, b, 3))) && !blockers.some(([x, y, r]) => segDist(a0, t, [x, y]) < r);
    let t = cands.slice(0, 160).find(clear);
    if (!t && !via) {
      // round the first word box in the way: through a point just past one of its corners
      const b = keep.find((q) => segBox(from, cands[0], q, 3));
      if (b) {
        for (const p of [[b[1] + 10, b[3] + 8], [b[0] - 10, b[3] + 8], [b[1] + 10, b[2] - 8], [b[0] - 10, b[2] - 8]]) {
          if (keep.some((q) => segBox(from, p, q, 3))) continue;
          const t2 = cands.slice(0, 160).find((c) => !keep.some((q) => segBox(p, c, q, 3)) && !blockers.some(([x, y, r]) => segDist(p, c, [x, y]) < r));
          if (t2) return { pts: [from, p, t2], layer };
        }
      }
    }
    t = t || cands[0];
    return { pts: via ? [from, via, t] : [from, t], layer };
  }
  /** the phone's key line (driver, passengers) goes under the tree's names */
  const keyY = (v) => v.nodes[0].y + GE.tree.rMax + 56;
  /** a point on the cancer below the membrane, for the founder's leader: its lowest, rightmost cell */
  function massPoint(v) {
    const { S } = v, NE = GE.C * GE.R;
    let best = null, bs = -Infinity;
    for (let i = NE; i < v.m.N; i++) {
      if (!S.occ[i] || (v.pick?.type === 'branch' && !v.subj(i))) continue;
      const [x, y] = siteXY(i), s = y + x * 0.35;
      if (s > bs) { bs = s; best = [x + GE.rf * 0.8, y + GE.rf * 0.3]; }
    }
    if (best) return best;
    for (let i = 0; i < NE; i++) if (S.drv[i] >= 3 && (!v.pick || v.subj(i))) { const [x, y] = siteXY(i), s = x; if (s > bs) { bs = s; best = [x + GE.r, y - v.h(i)]; } }
    return best;
  }
  /** the branch letters on their territories: a badge on the cell nearest the middle of each branch's cells */
  function letterBadges(p, v) {
    if (!v.cancer || !v.branchesOn) return;
    const S = v.S, NE = GE.C * GE.R, brSel = v.pick?.type === 'branch';
    v.cancer.branches.forEach((b, k) => {
      let sx = 0, sy = 0, n = 0;
      const pts = [];
      for (const i of S.occList) {
        if (S.drv[i] < 3 || !v.inCancer(i) || S.memb[i] !== k) continue;
        let [x, y] = siteXY(i);
        if (i < NE) y -= v.h(i);
        pts.push([x, y]); sx += x; sy += y; n++;
      }
      if (n < 5) return;
      const mx = sx / n, my = sy / n;
      const c = pts.reduce((q, w) => (Math.hypot(w[0] - mx, w[1] - my) < Math.hypot(q[0] - mx, q[1] - my) ? w : q));
      const tn = cancerTone('subject', v.slot[k]), dim = brSel && v.pick.k !== k;
      const grp = g(p, { class: 'fk-badge' });
      el('circle', { cx: fx(c[0]), cy: fx(c[1]), r: 9.5, fill: dim ? mix(tn.line, INK.plate, 0.4) : tn.line, stroke: INK.paper, 'stroke-width': 1.4 }, grp);
      F.text(grp, c[0], c[1] + 4.3, b.letter, 'fk-key', { anchor: 'middle', fill: INK.white });
    });
  }

  // ---------------------------------------------------------------- readouts
  function drawReadouts(v, a) {
    const compact = L.name === 'compact', Q = GE.read, cTx = F.tone('cancer').text;
    const word = driverWords(v.f);
    const shareOn = !!v.cancer && v.trunkOn && (v.step === 6 || v.free);
    const tallyOn = v.free;
    const share = shareOn ? (v.pick?.type === 'branch' && v.cancer.branches[v.pick.k] ? { k: v.pick.k, part: v.cancer.branches[v.pick.k].size } : v.pick?.type === 'trunk' ? { k: -1, part: v.cancer.size } : null) : null;
    const runsKey = `${runs.normal.join('')}|${runs.faulty.join('')}`;
    const sig = JSON.stringify([word, fx(Q.w * Math.min(1, v.f)), shareOn, share, share && (share.k >= 0 ? branchText(v, share.k) : trunkText(v)), v.cancer ? [v.cancer.size, v.cancer.branches.map((b) => b.size)] : 0, v.slot, runsKey, tallyOn, a.toFixed(2), hintDone, v.step, L.name]);
    if (E.sig.read === sig) return;
    E.sig.read = sig;
    E.read.replaceChildren();
    E.read.setAttribute('opacity', fx(a));
    const p = g(E.read);
    // where each block goes: the right-hand column on desktop and tablets, stacked under the tree on phones. On a
    // phone the meter stands at the foot of the stage in every step, and the trunk's or a branch's share, the hint
    // or the tally above it, so no step ends in an empty band. A share replaces the tally while it is shown.
    let ry, sy, ty;
    if (compact) { ry = L.h - 116; ty = ry - 86; }
    else if (L.name === 'tablet') { ry = TAB_RY; sy = 632; ty = 614; if (tallyOn) sy = 614; }
    else if (tallyOn) { ry = 168; ty = sy = 340; }
    else { ry = Q.y; sy = GE.share.y; }
    // the trunk's or a branch's share of the cancer, drawn at 0 and moved into place once its height is known
    if (shareOn) {
      const sx = GE.share.x, sg = g(p);
      let dy = 0, end = 0;
      if (share) {
        const b = share.k >= 0 ? v.cancer.branches[share.k] : null;
        const tn = cancerTone('subject', b ? v.slot[share.k] : 0);
        // the counts are the model's: "in this model" beside the heading where it fits, else under it; a count
        // too long for the column breaks before "on top of"
        const room = L.w - sx - 14;
        const head = F.text(sg, sx, 0, b ? `Branch ${b.letter}’s mutations` : 'The trunk’s mutations', 'fk-name', { fill: b ? tn.text : cTx });
        const qual = el('tspan', { dx: 8, class: 'fk-note', style: { fill: INK.type3 }, text: 'in this model' }, head);
        if (head.getComputedTextLength() > room) { qual.remove(); F.text(sg, sx, 17, 'in this model', 'fk-note', { fill: INK.type3 }); dy = 17; }
        const cnt = b ? branchText(v, share.k) : `${trunkText(v)},`, cut = cnt.indexOf(' on top of ');
        const ct = F.text(sg, sx, 18 + dy, cnt, 'fk-gloss', { fill: INK.type2 });
        if (cut > 0 && ct.getComputedTextLength() > room) {
          ct.remove();
          F.lines(sg, sx, 18 + dy, [cnt.slice(0, cut), cnt.slice(cut + 1)], 'fk-gloss', { fill: INK.type2 });
          dy += F.TYPE.glossStep;
        }
        // the trunk's mutations were all in the cell that founded the cancer (the judge's flaw 3)
        if (!b) { F.text(sg, sx, 34 + dy, 'inherited from the founding cell', 'fk-gloss', { fill: INK.type2 }); dy += 16; }
        // faulty repair can found a second cancer: the trunk is this one's
        let other = 0;
        for (const i of v.S.occList) if (v.S.drv[i] >= 3 && !v.inCancer(i)) other++;
        const of = other ? 'cells of this cancer' : 'cancer cells';
        const inW = b ? `in ${b.size} of the ${v.cancer.size} ${of}` : `in all ${v.cancer.size} ${of}`;
        // on a phone the trunk's count stands beside a shorter bar
        const beside = compact && !b && !other, bw = beside ? 150 : GE.share.w;
        shareBar(sg, { x: sx, y: 28 + dy, w: bw, part: share.part, whole: v.cancer.size, tone: tn, hatch: b ? BR[v.slot[share.k]].hatch : null });
        if (beside) { F.text(sg, sx + bw + 8, 37 + dy, inW, 'fk-gloss', { fill: INK.type2 }); end = 38 + dy; }
        else { F.text(sg, sx, 58 + dy, inW, 'fk-gloss', { fill: INK.type2 }); end = 58 + dy; }
      } else if (!v.free && hintDone < 2) {
        F.text(sg, sx, 10, hintDone >= 1 ? 'Now tap a branch' : 'Tap the trunk', 'fk-name', { fill: cTx });
        F.text(sg, sx, 28, hintDone >= 1 ? 'its mutations are in only some cells' : 'then a branch', 'fk-gloss', { fill: INK.type2 });
        end = 28;
      }
      if (compact) sy = ry - 24 - end;
      sg.setAttribute('transform', `translate(0 ${fx(sy)})`);
    }
    // the model's readout: a word and a meter filled to the share it names; the measured range on a strip of its
    // own below it, to the same scale, with its source (rule 19: never on the model's meter)
    const W = Q.w;
    F.caps(p, Q.x, ry, 'Cells with a driver', { fill: INK.type2 });
    F.text(p, Q.x, ry + 25, word, 'fk-head', { fill: INK.type });
    const mg = E.W.meter.inner;
    mg.replaceChildren();
    showW(E.W.meter, true, a);
    el('rect', { x: Q.x, y: ry + 35, width: W, height: 9, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, mg);
    const R = F.ROLE.plum;
    if (v.f > 0) el('rect', { x: Q.x, y: ry + 35, width: fx(Math.max(1.5, W * Math.min(1, v.f))), height: 9, fill: R.lit, stroke: R.line, 'stroke-width': 1 }, mg);
    F.text(p, Q.x, ry + 60, 'in this model, not measured', 'fk-note', { fill: INK.type3 });
    const mm = E.W.measured.inner;
    mm.replaceChildren();
    showW(E.W.measured, true, a);
    const one = compact || L.name === 'tablet', my = ry + (compact ? 82 : 86), sk = my + (one ? 6 : 22);
    if (one) F.text(mm, Q.x, my, 'Measured in normal eyelid skin: 18–32%', 'fk-gloss', { fill: INK.type2 });
    else F.lines(mm, Q.x, my, ['Measured in normal', 'eyelid skin: 18–32%'], 'fk-gloss', { fill: INK.type2 });
    el('rect', { x: Q.x, y: sk, width: W, height: 5, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, mm);
    el('rect', { x: fx(Q.x + W * 0.18), y: sk, width: fx(W * 0.14), height: 5, fill: MEASURED, stroke: INK.type3, 'stroke-width': 1 }, mm);
    F.note(mm, Q.x, sk + 23, 'Martincorena et al., Science 2015');
    E.needSync = true;
    // free play: a tile per run, filled when it made a cancer
    if (tallyOn && !share) {
      const tx = Q.x;
      F.caps(p, tx, ty, 'Cancer by year 80', { fill: INK.type2 });
      // phones and tablets: each row's tiles and words on one line
      const inline = compact || L.name === 'tablet', maxT = compact ? 6 : inline ? 4 : 12;
      F.text(p, tx, ty + (inline ? 16 : 17), 'in this model, not a lifetime risk', 'fk-note', { fill: INK.type3 });
      [['faulty', 'Faulty repair'], ['normal', 'Normal repair']].forEach(([k, name], j) => {
        const list = runs[k], y = ty + (inline ? 26 + j * 20 : 28 + j * 42), n = list.length, yes = list.filter(Boolean).length;
        list.slice(-maxT).forEach((on, q) => {
          const x = tx + q * 15;
          if (on) el('rect', { x, y, width: 12, height: 12, fill: R.lit, stroke: R.line, 'stroke-width': 1 }, p);
          else el('rect', { x: x + 0.5, y: y + 0.5, width: 11, height: 11, fill: INK.paper, stroke: INK.type3, 'stroke-width': 1 }, p);
        });
        if (!n) el('rect', { x: tx + 0.5, y: y + 0.5, width: 11, height: 11, fill: 'none', stroke: INK.frame, 'stroke-width': 1 }, p);
        F.text(p, inline ? tx + Math.max(1, Math.min(maxT, n)) * 15 + 4 : tx, inline ? y + 11 : y + 27, n ? `${name}: ${yes} of ${plural(n, 'run')}` : `${name}: not run yet`, 'fk-gloss', { fill: n ? INK.type : INK.type3 });
      });
    }
  }

  // ---------------------------------------------------------------- the free run
  const freeStep = fixedStep(() => {
    if (!freeM) return;
    freeM.step();
    const S = freeM.S;
    if (!freeOutcome && S.firstInvasion >= 0) {
      freeOutcome = { year: Math.floor(S.firstInvasion / TICKS_PER_YEAR) };
      ctx.announce(`Year ${freeOutcome.year}: a clone with three drivers crossed the basement membrane. That is a cancer.`);
    }
  }, { dt: 1 / TICKS_PER_YEAR, max: 400 });
  let rmAcc = 0;
  const loop = ctx.loop((dt) => {
    if (!E || story.free < 1 || !freeM) return;
    if (RM()) { rmAcc += dt; if (rmAcc < 0.25) return; }
    const yrs = (RM() ? rmAcc : dt) * SPEEDS[speed];
    rmAcc = 0;
    const end = FREE_YEARS * TICKS_PER_YEAR;
    freeStep(Math.min(yrs, (end - freeM.tick) / TICKS_PER_YEAR + 1e-6));
    if (freeM.tick >= end) finishRun();
    render();
  }, { autoplay: false });
  function finishRun() {
    if (freeDone) return;
    freeDone = true;
    loop.pause();
    runs[freeM.params.faulty ? 'faulty' : 'normal'].push(!!freeOutcome);
    ctx.announce(freeOutcome ? `Run complete. A cancer formed in year ${freeOutcome.year}.` : 'Run complete: 80 years and no cancer.');
    render();
  }

  // ---------------------------------------------------------------- stepper
  const ease = 'none';
  const steps = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
    enter(tl) {
      const upd = () => { syncStory(); render(); };
      const dur = STEP_SECONDS[i];
      tl.to(story, { lab: 0, duration: 0.25, ease: 'power1.out', onUpdate: render }, 0);
      tl.set(story, { step: i + 1 }, 0.25);
      if (i < 6) tl.to(story, { t: STEP_END[i], duration: dur, ease, onUpdate: upd }, 0.25);
      if (i === 4) tl.to(story, { trunk: 1, duration: 0.6, ease: F.EASE.fade, onUpdate: render }, dur - 0.4);
      if (i === 5) tl.to(story, { ticks: 1, duration: 0.6, ease: F.EASE.fade, onUpdate: render }, 0.4);
      if (i === 6) tl.to(story, { free: 1, duration: dur, ease: 'power1.inOut', onUpdate: () => { syncStory(); render(); } }, 0.25);
      tl.to(story, { lab: 1, duration: 0.5, ease: F.EASE.fade, onUpdate: render }, 0.25 + (i < 6 ? dur : dur) - 0.2);
    },
  }));
  const freeRow = ctx.h('div', { class: 'ce-free', hidden: true });
  let stepper = null;

  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 6.1: a block of lining tissue, seen from above and at its cut edge, in which mutant clones grow, die out and invade, beside the family tree of its driver clones' },
    draw,
    onLayout: () => { names.hide(); if (stepper) stepper.rebuild(); else render(); names.sync(); },
  });
  void st;
  stepper = ctx.ui.stepper({
    steps,
    reset() { Object.assign(story, { t: 0, step: 1, lab: 0, trunk: 0, ticks: 0, free: 0 }); syncStory(); render(); },
    onChange(i) {
      pick = null; cardSel = null; hintDone = 0;
      names.hide();
      const inFree = i === 6;
      freeRow.hidden = !inFree;
      if (inFree) { makeFree(); loop.pause(); } else loop.pause();
      syncStory();
      render();
      names.syncAfter(stepper);
    },
    onComplete() { freeRow.hidden = stepper.index !== 6; },
  });

  // ---------------------------------------------------------------- free-play controls
  ctx.controls.append(freeRow);
  const play = ctx.ui.playPause({ loop, parent: freeRow, onChange: (on) => {
    if (on && freeM && freeDone) { freeSeed = (freeSeed * 7 + 13) % 99991; makeFree(); }
    ctx.announce(on ? 'Simulation running' : 'Simulation paused');
  } });
  void play;
  ctx.ui.segmented({ label: 'Speed', parent: freeRow, value: 4, options: [{ value: 1, label: '1×' }, { value: 4, label: '4×' }, { value: 16, label: '16×' }], onChange: (val) => { speed = Number(val); } });
  ctx.ui.button({ label: 'Same run again', icon: 'replay', variant: 'ghost', parent: freeRow, onClick: () => { makeFree(); pick = null; names.hide(); render(); loop.play(); } });
  ctx.ui.button({ label: 'New run', icon: 'reset', variant: 'ghost', parent: freeRow, onClick: () => { freeSeed = (freeSeed * 7 + 13) % 99991; makeFree(); pick = null; names.hide(); render(); loop.play(); } });
  ctx.ui.segmented({
    label: 'DNA repair', parent: freeRow, value: 'normal',
    options: [{ value: 'normal', label: 'Normal' }, { value: 'faulty', label: 'Faulty (10× mutations)' }],
    onChange: (val) => { freeFaulty = val === 'faulty'; if (freeM) freeM.params.faulty = freeFaulty; ctx.announce(freeFaulty ? 'Faulty DNA repair: ten times more mutations from now on' : 'Normal DNA repair'); render(); },
  });

  // a tap on the plate away from everything clears a lit trunk or branch; Escape too
  ctx.on(E.root, 'click', (e) => {
    if (!pick) return;
    if (e.target.closest?.('.ce-btn, [data-fk-name]')) return;
    if (cr?.hit(...cr.at(e))) return;
    pick = null; render();
  });
  ctx.on(fig, 'keydown', (e) => { if (e.key === 'Escape' && pick) { pick = null; render(); } });

  names.sync();
  fig.__ce = { story, render, syncStory, get E() { return E; }, get cr() { return cr; }, get models() { return { storyM, freeM }; }, cellPoint };
  /** a crowd cell's centre in client px (states files): the first visible cell of a kind */
  function cellPoint(look, test = () => true) {
    const S = curModel().S, ok = (q) => { const d = S.drv[q.site]; return look === 'n0' ? d === 0 : look === 'n1' ? d === 1 : look === 'n2' ? d === 2 : d >= 3; };
    const a = cr.agents.find((q) => !q.hidden && ok(q) && test(q));
    if (!a) return null;
    const m = E.root.getScreenCTM(), pt = new DOMPoint(a.x, a.y).matrixTransform(m);
    return [pt.x, pt.y];
  }
  return { destroy() { loop.pause(); names.hide(); cr?.destroy(); } };
}
