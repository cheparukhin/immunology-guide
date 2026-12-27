// ch06-clonal-evolution · Figure 6.1 "Evolution in a patch of tissue", on the Focus kit (assets/js/focus/).
//
// One piece of lining tissue in oblique view, the same in every state. Its top face is the sheet seen from above:
// the simulation's hex grid, one cell per site, drawn as a pavement (sixteen polygons of one uneven mosaic, on a
// canvas crowd, F.crowd). Its front face is the cut edge: the sheet's front row in profile (F.liningCell, one cell
// thick on F.basementMembrane) and, under the membrane, the connective tissue, drawn as the model's stroma rows,
// which border only the front row (the direction's ruling 2: invasion fills a grid beneath the cut row). Its right
// face shows the sheet's last column the same way, in the shade; its lower edge is torn. The family tree stands
// beside the block, trunk down on desktop and across on tablets and phones: one node per driver clone (area ∝ its
// cells), the clones that died out hollow (in a free run the first few of each row, and the number of the rest), then the
// cancer's trunk, which runs on past its founder by a driver for each one that has swept through the cancer since, and its
// lettered branches, each a subclone of the kit's (F.CLONE: a turn of hue, a step of lightness and a pattern; FIGURE-AUDIT §2 G, §4 rule 15).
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
const I = F.I;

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
// lineage's cells nearest the cut edge. Seeds were searched so that every step plays out. hold (drawing only): the columns
// where a shred of the membrane is left standing when cells have crossed on either side.
export const GRIDS = {
  wide: { cols: 25, epi: 15, stroma: 7, driverYears: 4.2, seed: 66853, d1: 26, extras: [37, 38.5, 40, 41, 42.5, 44, 45], second: 48.5, third: 54, near: 64, hold: [2, 5, 6, 9, 13, 19, 23] },
  tall: { cols: 15, epi: 14, stroma: 6, driverYears: 5.5, seed: 68339, d1: 26, extras: [37, 38.5, 40, 41.5, 43, 44.5], second: 48.5, third: 54, near: 20, hold: [2, 5, 11] },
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
const LAYOUTS = { desktop: { w: 1152, h: 540 }, tablet: { w: 600, h: 696 }, compact: { w: 328, h: 838 } };
// The block: C × R sites at pitch p; a row toward the back moves right by s and up by q. yF: the top face's
// front edge; colH: the front row's height in profile; mem: the membrane's thickness; sp: the stroma's row
// step. The tree: vert (trunk down) or across; dt between trunk nodes (dtF: in free play, where the trunk may grow past the
// last of them by up to stem); combs of other clones, branches; head: where its heading stands, and how it is set; lift: how
// far a tree across stands above its row until its first comb grows (and in free play).
const GEO = {
  desktop: {
    grid: 'wide', p: 21, q: 13, s: 5, x0: 20, yF: 301, colH: 53, mem: 8, sp: 17.4, sPad: 12, sBot: 11,
    clock: [20, 42],
    tree: { vert: true, x: 722, y: 104, dt: 86, dtF: 80, stem: 62, lift: [0, 0], busT: 0, stub0: 44, stubStep: 32, stubLen: 34, nStub: 7, rS: 5, r0: 12, rMin: 8, rMax: 17, fan: 64, fan2: 46, fan2F: 46, rise: 56, rise2: 42, rB: 10.5, nTick: 6, combGap: 26, head: [722, 60, 'middle'] },
    read: { x: 916, y: 218, w: 190 }, share: { x: 916, y: 392, w: 190 }, tally: { x: 916, y: 404 }, sum: { x: 916, y: 96 },
  },
  tablet: {
    grid: 'wide', p: 19, q: 11.8, s: 4.75, x0: 14, yF: 262, colH: 49, mem: 7.5, sp: 16, sPad: 11, sBot: 11,
    clock: [14, 30],
    tree: { vert: false, x: 26, y: 600, dt: 72, dtF: 60, stem: 56, lift: [44, 44], busT: 24, stub0: 24, stubStep: 15, stubLen: 28, nStub: 7, rS: 4.8, r0: 11, rMin: 8, rMax: 15, fan: 48, fan2: 30, fan2F: 48, rise: 34, rise2: 26, rB: 9.5, nTick: 4, combGap: 24, head: [14, 474, 'start'] },
    read: { x: 352, y: 474, w: 220 }, share: { x: 352, y: 640, w: 220 }, tally: { x: 352, y: 652 }, sum: { x: 352, y: 486 },
  },
  compact: {
    grid: 'tall', p: 17.5, q: 11.1, s: 2.8, x0: 10, yF: 260, colH: 47, mem: 6, sp: 15.2, sPad: 10, sBot: 11,
    clock: [4, 24],
    tree: { vert: false, x: 18, y: 558, dt: 70, dtF: 58, stem: 50, lift: [33, 22], busT: 24, stub0: 22, stubStep: 12, stubLen: 26, nStub: 6, rS: 4.4, r0: 10, rMin: 7.5, rMax: 14, fan: 46, fan2: 28, fan2F: 64, rise: 32, rise2: 26, rB: 11, nTick: 4, combGap: 22, head: [4, 463, 'start'] },
    read: { x: 4, y: 0, w: 314 }, share: { x: 4, y: 0, w: 314 }, tally: { x: 4, y: 0 }, sum: { x: 4, y: 0 },
  },
};

// ============================================================================ LOCAL PARTS
// What the kit has no form of: a cell of the sheet seen obliquely, in its own place of the pavement; the block's
// side face and torn edge, which follow the block's projection; and the tree's limbs.

const { COLLAGEN } = F;
const hash = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

// a branch is drawn as one of the kit's subclones (F.CLONE: hue, lightness and pattern; FIGURE-AUDIT §4 rule 15).
// Subclone 0 is the trunk's own plum; the top branches take 1 and 2 (warm, cool), and a branch inside another takes
// its parent's side, nearer the plum (3, 4)
function branchSlots(branches) {
  const slot = [];
  let top = 0;
  branches.forEach((b, k) => {
    if (b.parent < 0 || slot[b.parent] == null) { slot[k] = [1, 2, 3][Math.min(2, top)]; top++; }
    else slot[k] = { 1: 3, 2: 4, 3: 1, 4: 2 }[slot[b.parent]];
  });
  return slot;
}
const cancerTone = (emph = 'subject', k = 0) => F.cloneTone(k, emph);
/** a lit-up limb of the tree: filled in its nuclei's full colour */
const fullTone = (k = 0) => { const t = cancerTone('subject', k); return { lit: t.nuc, sh: t.nucSh, line: t.ink, ink: t.ink }; };

// how far a lining cell's body has gone toward the cancer cell's plum, by its drivers (0, 1, 2); from the first
// driver on its nucleus is the cancer cell's
const BODY = [0, 0.2, 0.52];
// a normal cell has one look, in every state and on every face of the block, whatever the subject is: nothing about it
// changes, and the plum stays the one dark nucleus. A cell with drivers takes its emphasis from the state
const NORMAL = 0.42;
/** a cell's emphasis (0 faint, 1 context, 2 subject: the crowd's scale) as the kit's */
const emphK = (e) => (e >= 1 ? 0.5 * e : F.EMPH.faint + (0.5 - F.EMPH.faint) * e);
/** the look of a lining cell by its number of drivers, as tone() gives a cell's */
function liningTone(d, emph = 'context') {
  const h = F.tone('healthy', emph), c = F.tone('cancer', emph), k = BODY[d];
  return { lit: mix(h.lit, c.lit, k), sh: mix(h.sh, c.sh, k), line: mix(h.line, c.line, k), nuc: d ? c.nuc : h.nuc, nucSh: d ? c.nucSh : h.nucSh, ink: h.ink };
}

/** the round of a small cell: a crescent of its shade inside the outline, away from the light (the kit models a cell from 22 px) */
function modelled(cell, t, k = 0.3) {
  const bg = cell.body.grp, line = bg.querySelector('.fk-b-line');
  if (bg.querySelector('.fk-b-shade')) return cell;
  const d = I.halfTone(I.parse(cell.body.d), I.LIGHT, cell.r * k);
  bg.insertBefore(el('path', { class: 'fk-b-shade', d, fill: mix(t.lit, t.sh, 2.1), 'fill-rule': 'evenodd', opacity: 0.62 }), line);
  return cell;
}
/** a lining cell on its own (a tree node, the shed cell), by its number of drivers */
function liningAt(p, { x, y, r, d = 0, emph = 'context', seed = 8 }) {
  const t = liningTone(d, emph), c = F.healthyCell(p, { x, y, r, seed, emph, nucleus: { k: [1, 1.12, 1.24][d] } });
  return modelled(c.recolor(t), t);
}
/** a cancer cell, plain (k 0) or of a branch */
function cancerAt(p, { x, y, r, k = 0, emph = 'subject', seed = 1, lw = null }) {
  return modelled(F.cancerCell(p, { x, y, r, seed, clone: k, emph, lw }), cancerTone(emph, k));
}

// The pavement. The sheet's cells are the polygons of one uneven hexagonal mosaic that repeats every 4 × 4 sites, so
// that sixteen shapes tile the sheet wall to wall. A corner is shared by three cells: it has one name on the
// lattice (in half columns and thirds of a row), and its offset from the regular place follows from the name.
const CORNERS = [[1, 1], [0, 2], [-1, 1], [-1, -1], [0, -2], [1, -1]];   // at 30°, 90° ... 330° on the screen
const TILES = 16;
const tileOf = (c, r) => (c & 3) + 4 * (r & 3);
/** corner k of the cell at column c, row r: { key, u, v }, about the cell's centre, in the sheet's plane (1: the pitch) */
function corner(c, r, k) {
  const [a, b] = CORNERS[k], kx = 2 * c + (r & 1) + a, ky = 3 * r + b, mx = ((kx % 8) + 8) % 8, my = ((ky % 12) + 12) % 12;
  return { key: `${kx},${ky}`, u: a / 2 + hash(mx, my, 1) * 0.095, v: b * 0.2887 + hash(mx, my, 2) * 0.095 };
}
/** a convex outline drawn out downward by h (a raised cell's flank): path data */
function prismD(pts, h) {
  const L = pts.reduce((a, b) => (b[0] < a[0] ? b : a)), R = pts.reduce((a, b) => (b[0] > a[0] ? b : a));
  return F.polyD(pts, true) + F.polyD(pts.map(([x, y]) => [x, y + h]), true) + F.polyD([L, R, [R[0], R[1] + h], [L[0], L[1] + h]], true);
}
function flank(p, pts, h, t) {
  const d = prismD(pts, h);
  el('path', { d, fill: t.ink, stroke: t.ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, p);
  el('path', { d, fill: mix(t.sh, t.line, 0.3) }, p);
}
const shear = (M, x, y) => `matrix(1,0,${fx(-M[0])},${fx(M[1])},${fx(x)},${fx(y)})`;
/** a lining cell in the sheet, seen obliquely (M = [shear, squash]): its own polygon of the pavement; one of a crowded patch stands up out of it */
function sheetCell(p, { x = 0, y = 0, r, pitch, M, d = 0, tile = 0, emph = 'context' }) {
  if (d === 0) emph = NORMAL;
  const grp = g(p), t = liningTone(d, emph), q = F.rng(tile * 31 + 7 + d), k = pitch * 0.975;
  const pts = CORNERS.map((_, i) => { const a = corner(tile & 3, tile >> 2, i); return [a.u * k, a.v * k]; });
  if (d === 2) flank(grp, pts.map(([u, v]) => [x + u - M[0] * v, y + M[1] * v]), pitch * 0.42, t);
  const nr = r * [0.41, 0.42, 0.48][d], oval = 0.04 + q() * 0.1;
  const cell = F.shapedCell(g(grp, { transform: shear(M, x, y) }), {
    r, shape: F.roundedD(pts, pitch * (d === 2 ? 0.28 : 0.17)), emph, lw: d === 2 || emph === 'subject' ? 1.05 : 0.85, seed: tile + 1,
    nucleus: { at: [(q() - 0.5) * 0.3, (q() - 0.5) * 0.26], rx: nr * (1 + oval), ry: nr * (1 - oval), ang: q() * 180, entity: d ? 'cancer' : 'healthy' },
  });
  cell.body.recolor(t);
  // the nucleus is outlined, as the same cell's is at the cut edge, on a phone too
  if (!d) { const nu = cell.grp.querySelector('.fk-n-base'); nu?.setAttribute('stroke', mix(t.nucSh, t.ink, 0.6)); nu?.setAttribute('stroke-width', 0.8); }
  modelled(cell, t, d === 2 ? 0.34 : 0.26);
  return { grp, r };
}
// Every cell on the canvas is one kind (one keyboard stop, arrow keys to the next cell); its look is the variant:
// first the lining cells (drivers 0–2, one per shape of the pavement), then the cancer cells (view, subclone, shape).
const SHAPES = 4, LINING = 3 * TILES;
const LETTERED = 5;                            // the fewest cells of a branch that carry its letter
const PILE = 5;                                // the most rows of cancer cells at the cut edge, above the membrane
const SEEDS = Array.from({ length: LINING + 2 * F.CLONE.length * SHAPES }, (_, v) => 1000 + v);
const liningV = (d, tile) => d * TILES + tile;
const cancerV = (view, k, shape) => LINING + (view * F.CLONE.length + k) * SHAPES + (shape % SHAPES);
function cellSprite(p, o) {
  const v = o.seed - 1000;
  if (v < LINING) return sheetCell(p, { ...o, d: Math.floor(v / TILES), tile: v % TILES });
  const w = v - LINING, shape = w % SHAPES, k = Math.floor(w / SHAPES) % F.CLONE.length, lw = o.emph === 'subject' ? 1.15 : 0.95;
  // at the cut edge and beneath it: the cell seen from the side
  if (w >= F.CLONE.length * SHAPES) { cancerAt(p, { x: o.x, y: o.y, r: o.rf, seed: shape + 5, emph: o.emph, k, lw }); return { grp: p, r: o.r }; }
  const t = cancerTone(o.emph, k), R = o.pitch * 0.56;
  flank(p, Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * Math.PI, u = Math.cos(a) * R * 0.94, s = Math.sin(a) * R * 0.94; return [o.x + u - o.M[0] * s, o.y + o.M[1] * s]; }), o.pitch * 0.36, t);
  cancerAt(g(p, { transform: shear(o.M, o.x, o.y) }), { x: 0, y: 0, r: R, seed: shape + 2, emph: o.emph, k, lw });
  return { grp: p, r: o.r };
}

const FIELD = mix(COLLAGEN.paper, COLLAGEN.base, 0.2);             // the tissue beneath the membrane
const FIELD_SIDE = mix(COLLAGEN.paper, COLLAGEN.base, 0.62);       // and on the block's shaded side
const BLOCK_LINE = mix(COLLAGEN.core, INK.pen, 0.25);
const SHEET = mix(COLLAGEN.core, COLLAGEN.deep, 0.3);              // the basement membrane, a denser brown than the fibres
const TORN = mix(COLLAGEN.core, INK.pen, 0.55);                    // and its torn ends
const MEMBRANE_TEXT = F.textOn(mix(COLLAGEN.core, INK.pen, 0.45));
// a clone's outline on the top face: the subject's in the cancer's deep line, another clone's in its paler one
const OUTLINE = F.tone('cancer', 'subject').line, OUTLINE2 = F.tone('cancer', 'context').line;
const MEASURED = mix(INK.type3, INK.paper, 0.4);   // the measured range: a neutral band, not the model's plum

/** an intact stretch of the basement membrane: the kit's band in the figure's brown */
function sheetBand(p, o, fill = SHEET) {
  const { grp } = F.basementMembrane(p, { fibrils: false, emph: 'subject', ...o });
  grp.querySelector('.fk-bm-band')?.setAttribute('fill', fill);
  return grp;
}
/**
 * A strip of torn membrane along `mid` (points): w(t) half as wide, dark(t) from the intact brown (0) to the torn end's (1),
 * t from 0 to 1 along it. Opaque, over the cells at the breach; its upper edge carries the heavier line, from line0 on.
 */
function tornStrip(p, mid, w, dark, line0 = 0) {
  const n = mid.length - 1, up = Math.sign(mid[n][0] - mid[0][0]) || 1;
  const at = mid.map((q, i) => {
    const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = (up * w(i / n)) / l, dx = b[0] - a[0], dy = b[1] - a[1];
    return { out: [q[0] + dy * h, q[1] - dx * h], in: [q[0] - dy * h, q[1] + dx * h] };
  });
  const line = (pts, stroke, sw) => el('path', { d: F.polyD(pts), fill: 'none', stroke, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'butt' }, p);
  const edge = [...at.map((q) => q.out), ...at.map((q) => q.in).reverse()], pen = mix(TORN, INK.pen, 0.6), steps = Math.min(8, n), i0 = (k) => Math.round((k / steps) * n);
  line(edge.slice(2, -2), FIELD, 3.6);
  for (let k = 0; k < steps; k++) {
    const part = at.slice(i0(k), i0(k + 1) + 1), c = mix(SHEET, TORN, clamp(dark((k + 0.5) / steps), 0, 1));
    if (part.length > 1) el('path', { d: F.polyD([...part.map((q) => q.out), ...part.map((q) => q.in).reverse()], true), fill: c, stroke: c, 'stroke-width': 0.5 }, p);
  }
  line(at.slice(Math.round(n * line0)).map((q) => q.in), pen, 0.8);
  line(at.map((q) => q.out), pen, 1.5);
}
/** the fibres that fray from a torn end at (x, y), which points along ang (degrees) */
function frays(p, x, y, ang, len, seed) {
  let d = '';
  for (let i = 0; i < 3; i++) { const a = ang + (i - 1) * 24 + hash(seed, i, 14) * 12, [u, v] = F.polar(x, y, len * (0.75 + 0.35 * hash(seed, i, 15)), a), [cu, cv] = F.polar(x, y, len * 0.5, a - 12); d += `M${fx(x)},${fx(y)}Q${fx(cu)},${fx(cv)} ${fx(u)},${fx(v)}`; }
  el('path', { d, fill: 'none', stroke: mix(TORN, INK.pen, 0.35), 'stroke-width': 0.9, 'stroke-linecap': 'round' }, p);
}
/**
 * A torn end of the membrane at (x, y), its middle: from `back` px before it the band darkens and bends down into the breach
 * (dir 1: to the right), `drop` px deep; lean 0 curls it under, 1 leaves it pointing into the breach, frayed.
 */
function tornEnd(p, x, y, dir, th, back, drop, lean, seed) {
  const pts = [[-back, 0], [-back * 0.45, 0], [th * (0.25 * lean - 0.02), drop * 0.13], [th * (0.36 + 0.5 * lean), drop * 0.45], [th * (0.44 + 0.95 * lean), drop * 0.75], [th * (0.26 + 1.5 * lean), drop]].map(([u, v]) => [x + dir * u, y + v]);
  const mid = I.flat(I.spline(pts, false, 0.5), 4), n = mid.length - 1, [q, e] = [mid[n - 1], mid[n]];
  tornStrip(p, mid, (t) => th * 0.5 * (1 - (0.62 + 0.16 * lean) * t ** 0.8) * (t > 0.999 ? 0.6 : 1), (t) => t * 1.7, 0.3);
  if (lean > 0.45) frays(p, q[0], q[1], (Math.atan2(e[1] - q[1], e[0] - q[0]) * 180) / Math.PI, th * 1.2, seed);
}
/**
 * A shred of the membrane left standing between two breaches, x0 to x1: a piece of the same band, broken off at both ends,
 * tilted, sunk and bent down at one of them; no two alike
 */
function shred(p, x0, x1, y, th, seed) {
  const h = (k) => hash(seed, k, 16), len = x1 - x0, side = h(1) > 0 ? 1 : 0, tilt = h(2) * 0.12, sink = th * (0.04 + 0.26 * Math.abs(h(3))), deep = th * (0.35 + 0.65 * Math.abs(h(4))), n = 12;
  const at = (t, v) => { const u = side ? t : 1 - t, k = tilt + (side ? 1 : -1) * deep * 3 * u ** 2 / len, l = Math.hypot(1, k); return [x0 + len * t - (k * v) / l, y + sink + tilt * len * (t - 0.5) + deep * u ** 3 + v / l]; };
  const w = th * 0.47, run = (t0, t1, v) => Array.from({ length: n + 1 }, (_, i) => at(t0 + ((t1 - t0) * i) / n, v));
  // each end is broken across in two or three steps
  const jag = (k) => [0.32, -0.12, -0.5].map((v, i) => [Math.abs(h(k + i)) * 0.42 * th / len, v * 2 * w]);
  const top = run(0.02, 0.98, -w), foot = run(0.99, 0.01, w), R = jag(6).reverse().map(([d, v]) => at(1 - d, v)), Lf = jag(9).map(([d, v]) => at(d, v));
  const d = F.polyD([...top, ...R, ...foot, ...Lf], true), pen = mix(TORN, INK.pen, 0.6), dark = mix(SHEET, TORN, 0.55), line = (dd, stroke, sw) => el('path', { d: dd, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, p);
  line(d, FIELD, 3.6);
  el('path', { d, fill: SHEET }, p);
  const end = [...run(0.99, 0.8, -w), ...run(0.86, 0.99, w), ...[...R].reverse()], other = [...run(0.02, 0.16, -w), ...run(0.1, 0.01, w), ...Lf];
  for (const q of side ? [end] : [other]) el('path', { d: F.polyD(q, true), fill: dark }, p);
  line(d, pen, 0.8);
  line(F.polyD(top), pen, 1.5);
}

/** a limb of the family tree along points, w0 px wide at its start and w1 at its end, in wash and pen */
function limb(p, pts, w0, w1, t) {
  const d = I.stroke(I.spline(pts, false, 0.5), w0, w1, null, 2);
  return F.solid(p, d, { lit: t.lit, sh: mix(t.lit, t.sh, 1.6), line: t.line, ink: t.ink }, { size: w0, e: w0 * 0.2, line: true, lw: 0.8 }).grp;
}

/** a proportion strip: `part` of `whole` drawn as a length, in the trunk's full plum or a branch's tone and pattern */
function shareBar(p, { x, y, w, h = 10, part, whole, tone, hatch = null }) {
  const grp = g(p, { class: 'ce-share' });
  el('rect', { x, y, width: w, height: h, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, grp);
  const pw = whole ? Math.max(2, (w * part) / whole) : 0;
  if (!pw) return grp;
  el('rect', { x, y, width: fx(pw), height: h, fill: tone.lit }, grp);
  const box = [[x + 1, y + 1], [x + pw - 1, y + 1], [x + pw - 1, y + h - 1], [x + 1, y + h - 1]], strokes = (ang, gap) => I.hatch([box], { ang, gap, w: 1, even: true, phase: 0.5, min: 1.5 });
  let d = '';
  if (hatch === 'diag' || hatch === 'cross') d += strokes(-45, 4.4);
  if (hatch === 'cross') d += strokes(45, 4.4);
  if (hatch === 'bars') d += strokes(0, 3.1);
  if (hatch === 'dots') for (let i = 0, u = x + 4; u < x + pw - 2; i++, u += 3.6) d += F.circleD(u, y + h * (i % 2 ? 0.7 : 0.3), 1.05);
  if (d) el('path', { d, fill: tone.hatch }, grp);
  el('rect', { x, y, width: fx(pw), height: h, fill: 'none', stroke: tone.line, 'stroke-width': 1 }, grp);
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
/** a driver mutation on a line of the tree; cased: with a pale edge, on a limb in its full colour; ang: the line's way, along which it lies */
const diamond = (p, [x, y], k = 4.2, fill = INK.type, cased = false, ang = -90) => el('path', { d: F.shapeD('diamond', x, y, k * 0.95, ang), fill, ...(cased ? { stroke: INK.paper, 'stroke-width': 1.3, 'paint-order': 'stroke' } : {}) }, p);

// readout words: a teaching model's output is a word, never a percentage (FIGURE-AUDIT §4 rule 19)
// (each word's band brackets its fraction, narrowly enough that the bar beside it agrees: a seventh from 12.5 to 15.5%, a sixth to 18.5%, a fifth to 22%)
const WORDS = [[1e-9, 'None'], [0.03, 'Hardly any'], [0.075, 'About one in twenty'], [0.125, 'About one in ten'], [0.155, 'About one in seven'], [0.185, 'About one in six'], [0.22, 'About a fifth'], [0.29, 'About a quarter'], [0.365, 'About a third'], [0.45, 'About two in five'], [0.57, 'About half'], [0.995, 'Most'], [2, 'All']];
const driverWords = (f) => WORDS.find(([lim]) => f < lim)[1];
const sheetWords = (f) => (f < 0.07 ? 'a small patch' : f < 0.13 ? 'about a tenth of the sheet' : f < 0.21 ? 'about a fifth of the sheet' : f < 0.3 ? 'about a quarter of the sheet' : f < 0.42 ? 'about a third of the sheet' : 'half the sheet or more');
const ORD = ['', '1st driver', '2nd driver', '3rd driver'];
/** the name of the drivers the trunk carries past the 3rd: how many of them → [which, noun] */
const laterName = (n) => (n > 2 ? [`4th–${n + 3}th`, 'drivers'] : n > 1 ? ['4th, 5th', 'drivers'] : ['4th', 'driver']);
const TAB_RY = 474;                            // tablet: the readout column's first line, level with the tree's heading
const METER = 104;                             // phone: the meter's first line, above the stage's foot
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
  const storyModel = () => createTissue({ cols: G.cols, rows: G.epi + G.stroma, epiRows: G.epi, seed: G.seed, randomDrivers: false });
  let ahead = null;                                              // the story run through once in idle time, for its snapshots
  function makeStory() {
    storyM = storyModel();
    storyEv = storyEvents(G);
    snaps = new Map([[0, storyM.snapshot()]]);
    // a step taken before this is through runs the model itself, to the same state (one seed, one course)
    const m = storyModel(), end = Math.round(STEP_END[STEP_END.length - 1] * TICKS_PER_YEAR);
    ahead?.cancel();
    ahead = F.later(() => { runStoryTo(m, Math.min(end, m.tick + 20)); return m.tick >= end; });
  }
  function runStoryTo(m, tick) {
    while (m.tick < tick) {
      for (const ev of storyEv) if (ev.tick === m.tick) applyStoryEvent(m, ev, G);
      m.step();
      const t = m.tick;
      if ((t % 200 === 0 || STEP_END.some((y) => Math.round(y * TICKS_PER_YEAR) === t)) && !snaps.has(t)) snaps.set(t, m.snapshot());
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
    runStoryTo(storyM, target);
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
  function siteXY(i) {
    const c = i % GE.C, r = Math.floor(i / GE.C);
    const u = c + (r & 1) * 0.5;
    if (r < GE.R) { const j = GE.R - 1 - r; return [GE.xL + GE.p / 2 + u * GE.p + j * GE.s, GE.yF - GE.q * (j + 0.56)]; }
    const k = r - GE.R;
    return [GE.xL + GE.p / 2 + u * GE.p + hash(c, k, 3) * 1.8, GE.sTop + GE.sPad + k * GE.sp + hash(c, k, 4) * 1.4];
  }

  // ---------------------------------------------------------------- the crowd's kinds
  function kindsFor() {
    const base = { r: GE.r, M: GE.M, pitch: GE.p };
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
    const all = `${d + p} mutations in this model:`, kinds = `${d ? plural(d, 'driver') : 'no driver'}, ${plural(p, 'passenger')}`;
    const out = L.name === 'compact' ? [all, kinds] : [`${all} ${kinds}`];   // one line is as wide as a phone's stage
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
    E?.washes?.cancel();
    E = e;
    // a mat in the plate's colour round the block, over the canvas: the block's faces cut the cells at its edges as a
    // blade would (its outline follows the bulge, drawFront())
    e.mat = el('path', { d: '', fill: INK.plate, 'fill-rule': 'evenodd', class: 'fk-ground ce-mat', 'data-fk-ground': '', 'pointer-events': 'none' }, root);
    e.cards = g(root, { class: 'ce-hits' });         // named parts of the block (transparent targets)
    e.side = g(root, { class: 'ce-side' });          // the right face: tissue, membrane, the last column's cells
    drawSide(g(e.side));
    e.sideCells = g(e.side);
    e.fibs = drawFibroblasts(g(root, { class: 'fk-ground', 'data-fk-ground': '', 'pointer-events': 'none' }));
    e.front = g(root, { class: 'ce-front' });        // the cut edge: columns, membrane
    e.cols = new Map();
    // a column's wash is a gradient kept with the stage: every look's is made once the figure stands, in idle time, so
    // that none is first made by the step that needs it
    const looks = [{ emph: NORMAL, d: 0 }, ...[1, 0.7, 0.6, 1.6, 2].flatMap((k) => [1, 2].map((d) => ({ emph: emphK(k), d })))];
    e.washes = F.later(() => {
      const { emph, d } = looks.pop(), p = g(e.front);
      F.liningCell(p, { x0: 0, x1: GE.p, top: 0, bot: GE.colH, toward: { entity: 'cancer', body: BODY[d], nucleus: d ? 1 : 0 }, emph });
      p.remove();
      return !looks.length;
    });
    e.sheet = g(root, { class: 'ce-sheet' });        // on the top face: contour, rings, the shed cell
    e.tree = g(root, { class: 'ce-tree' });
    e.lab = g(root, { class: 'ce-labs' });
    e.read = g(root, { class: 'ce-read' });
    e.hud = g(root, { class: 'ce-hud' });
    e.sig = {};
    e.clock = F.clock(e.hud, { x: GE.clock[0], y: GE.clock[1], value: 'Year 0' });
    // the block's named parts
    const memHit = el('rect', { x: GE.xL, y: GE.yM - 6, width: GE.xR - GE.xL, height: 12, fill: 'transparent' }, e.cards);
    names.add(memHit, { kind: 'membrane', name: 'Basement membrane', gloss: ['a thin sheet of protein mesh under the lining;', 'here only cells with three drivers cross it'], fill: MEMBRANE_TEXT, pad: 0,
      // its card stands clear of the breach, of the cells going through it and of the tree
      keepOut: () => [...(E.gaps || []).map(([a, b]) => [a - 4 * GE.p, GE.yF - 34, b - a + 8 * GE.p, GE.yB - GE.yF + 34]), ...(GE.tree.vert ? [[GE.tree.x - 60, GE.tree.y - 24, 240, L.h - GE.tree.y]] : [])] });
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
    for (let k = 0; k < 4; k++) W.node.push(wrap(e.treeNodes, { rec: { kind: `node-${k}`, name: k ? ORD[k] : 'Original cell', gloss: () => nodeGloss(W.node[k].c, k), fill: k >= 2 ? F.tone('cancer').text : INK.type, pad: 12, keepOut: () => treeBoxes(k) } }));
    for (let j = 0; j < 3 * GE.tree.nStub; j++) W.stub.push(wrap(e.treeNodes, { cls: 'ce-stub', rec: { kind: 'comb', name: () => stubName(W.stub[j].c), gloss: () => stubGloss(W.stub[j].c), fill: INK.type, pad: 5, keepOut: () => treeBoxes(-1) } }));
    W.shed = wrap(root, { cls: 'ce-shed', rec: { kind: 'shed', name: 'Died out', gloss: ['the last cell of a small clone was shed,', 'and a neighbor’s daughter took its place;', 'its ring marks where it stood'], fill: INK.type, pad: 6 } });
    W.meter = wrap(e.readNames, { rec: { kind: 'meter', name: 'Cells with a driver', gloss: ['the share of the sheet’s cells with at least', 'one driver: the model’s output, not data'], fill: INK.type, pad: 6 } });
    W.measured = wrap(e.readNames, { rec: { kind: 'measured', name: 'Measured: 18–32% of cells', gloss: ['carried a driver in normal eyelid skin,', 'a thicker lining than this one,', 'of four people aged 55 to 73'], fill: INK.type, pad: 2 } });
    render();
  }

  /** what the card of the tree's node k (-1: of a stub) keeps off: the tree's heading, the other nodes, the combs, the branches and the readouts beside them, so
   *  that it lies on names, and a node's takes the place of the node's own */
  function treeBoxes(k) {
    const v = E.v, T = GE.tree, at = (x, y, r) => ({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
    const combs = v.combs.map((q) => { const [ax, ay] = v.P(q.bt, 0), [bx, by] = q.end; return { x0: Math.min(ax, bx), y0: Math.min(ay, by) - T.rS, x1: Math.max(ax, bx) + T.rS, y1: Math.max(ay, by) + T.rS }; });
    const [hx, hy, anchor] = T.head, head = [anchor === 'middle' ? hx - 48 : hx, hy - 12, 96, 15];
    return [head, ...v.nodes.filter((q) => q.k !== k).map((q) => at(q.x, q.y, q.r)), ...combs, ...v.branchPts.map((b) => at(b.x, b.y, b.r)), ...(L.name === 'compact' ? [[0, L.h - METER - 14, L.w, METER]] : [[GE.read.x - 4, T.vert ? 200 : TAB_RY - 14, GE.read.w, L.h]])];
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

  // the block's torn lower edge: how far it rises and falls, u px along the front face and on round the side
  const tear = (u) => 2.4 * Math.sin(u * 0.043 + 0.7) + 1.7 * Math.sin(u * 0.117 + 2.1) + 0.8 * Math.sin(u * 0.31);
  function tornEdge() {
    const { xL, xR, bx, by, yB } = GE, W = xR - xL, n = Math.round(W / 7), m = 14;
    return {
      front: Array.from({ length: n + 1 }, (_, i) => [xL + (W * i) / n, yB + tear((W * i) / n)]),
      side: Array.from({ length: m + 1 }, (_, i) => [xR + (bx * i) / m, yB - (by * i) / m + tear(W + i * 14)]),
    };
  }
  /** the faces under the crowd: the floor the sheet's cells stand on, and the connective tissue beneath the membrane */
  function drawGround(p) {
    const { xL, xR, bx, by, yF, yM, sTop, yB } = GE;
    const h = F.tone('healthy', 'context'), H = yB - sTop, W = xR - xL, small = L.name === 'compact';
    const X = (u) => xL + u * W, Y = (v) => sTop + v * H;
    el('path', { d: `M${fx(xL)},${fx(yM)}V${fx(yF)}L${fx(xL + bx)},${fx(yF - by)}H${fx(xR + bx)}L${fx(xR)},${fx(yF)}V${fx(yM)}Z`, fill: mix(h.sh, h.line, 0.12) }, p);
    F.tissueGround(p, { kind: 'stroma', x: xL, y: yM, w: W, h: yB + 8 - yM, cell: small ? 17 : 22, seed: 4, fill: FIELD });
    // bundles of collagen and a capillary, clear of the places the block's names take
    // (on a tablet the names can stack at either end, so the ends are left to the ground's own fibres there)
    const wide = L.name === 'desktop';
    const bundles = small ? [[[0.32, 0.13], [0.44, 0.19], [0.56, 0.12], [0.69, 0.17]], [[0.5, 0.62], [0.66, 0.55], [0.84, 0.62], [1, 0.56]]]
      : [[[0.34, 0.14], [0.45, 0.2], [0.56, 0.12], [0.68, 0.18]], [[0.43, 0.95], [0.54, 0.88], [0.66, 0.95], [0.77, 0.9]], [[0.29, 0.52], [0.41, 0.6], [0.53, 0.53], [0.64, 0.59]], ...(wide ? [[[0.55, 0.45], [0.7, 0.37], [0.84, 0.46], [1, 0.38]]] : [])];
    bundles.forEach((b, i) => F.collagenBand(p, { pts: I.flat(I.spline(b.map(([u, v]) => [X(u), Y(v)]), false), 10), width: small ? 9 : 12, n: 2, ground: false, seed: i + 3, emph: 'context' }));
    // the capillary runs at the block's left and out through its torn edge: the story's cancer grows down beside it, not into it
    const vessel = F.capillary(p, { pts: (small ? [[-0.05, 0.5], [0.13, 0.55], [0.26, 0.55], [0.35, 0.7], [0.4, 1.1]] : [[-0.03, 0.66], [0.1, 0.7], [0.23, 0.67], [0.32, 0.76], [0.375, 1.1]]).map(([u, v]) => [X(u), Y(v)]), r: small ? 5.5 : 7, emph: 'faint', seed: 5 });
    if (E) E.vessel = Array.from({ length: 24 }, (_, i) => [...vessel.at(i / 23).slice(0, 2), small ? 9 : 11]);
    // its red cells, each where neither wall has a nucleus standing in: by distance along the tube, as the nuclei lie
    // (the phone's tube is too thin to show them)
    for (const t of small ? [0.16, 0.42, 0.52, 0.82] : [39.2, 71.6, 104, 157.5, 196].map((s) => s / vessel.c.len)) { const [x, y, deg] = vessel.at(t); F.redBloodCell(vessel.grp, { x, y, r: small ? 3.1 : 4.1, view: 'tilt', lie: small ? 0.64 : 0.56, ang: deg + 90 + hash(t * 40, 1, 2) * (small ? 24 : 9), emph: 'context', lw: 0.8 }); }
  }
  /** the fibroblasts between the fibres, [x, y, angle, length], clear of the names on the cut edge; one that the cancer has reached is gone */
  function drawFibroblasts(p) {
    const { xL, xR, sTop, yB } = GE, H = yB - sTop, small = L.name === 'compact', Y = (v) => sTop + v * H, X = (u) => xL + u * (xR - xL);
    const at = small ? [[X(0.37), Y(0.3), -5, 40], [X(0.83), Y(0.82), -4, 40]]
      : [[xL + 190, Y(0.29), -7, 50], [X(0.57), Y(0.36), 6, 54], [X(0.5), Y(0.77), -5, 54], [X(0.88), Y(0.29), 8, 46]];
    return at.map(([x, y, ang, len], i) => {
      const w = small ? 8 : 10, c = Math.cos((ang * Math.PI) / 180) * len * 0.46, d = Math.sin((ang * Math.PI) / 180) * len * 0.46;
      const { grp } = F.fibroblast(p, { x, y, len, w, ang, seed: i * 7 + 3, emph: 'context', lw: 0.9 });
      return { grp, a: [x - c, y - d], b: [x + c, y + d], w };
    });
  }
  /** the still parts of the block's outside: its shaded side (tissue and membrane), its edges, the fibres that hang from the torn one */
  function drawSide(p) {
    const { xR, xL, bx, by, yM, yB, mem } = GE, up = yM - mem / 2, { front, side } = tornEdge();
    const face = [[xR, up], [xR + bx, up - by], ...[...side].reverse()];
    el('path', { d: F.polyD(face, true), fill: FIELD_SIDE }, p);
    el('path', { d: I.hatch([face], { ang: -(Math.atan2(by, bx) * 180) / Math.PI, gap: 4.6, w: 0.75, trim: 0.3, bow: 0.02, seed: 3 }), fill: COLLAGEN.deep, opacity: 0.5 }, p);
    // (its band stands off the edge's line, so it is cut with the face)
    const id = F.uid(p, 'side');
    el('path', { d: F.polyD(face, true) }, el('clipPath', { id }, p));
    sheetBand(g(p, { 'clip-path': `url(#${id})` }), { pts: [[xR - 3, up + (3 * by) / bx], [xR + bx + 3, up - by - (3 * by) / bx]], th: mem * 0.8 }, mix(SHEET, INK.pen, 0.1));
    const line = (d, w) => el('path', { d, fill: 'none', stroke: BLOCK_LINE, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
    line(`M${fx(xL)},${fx(yM)}V${fx(yB + tear(0))}`, 0.9);
    line(F.polyD(front), 1.5);
    line(F.polyD(side), 1.5);
    line(`M${fx(xR)},${fx(yM + mem / 2)}V${fx(front[front.length - 1][1])}`, 1.1);
    line(`M${fx(xR + bx)},${fx(yM - by)}V${fx(side[side.length - 1][1])}`, 1.3);
    let d = '';
    front.forEach(([x, y], i) => { if (i > 1 && i % 5 === 2) d += `M${fx(x)},${fx(y - 1)}q${fx(hash(i, 1, 5) * 3)},3 ${fx(hash(i, 2, 5) * 5)},${fx(5 + hash(i, 3, 5) * 1.5)}`; });
    el('path', { d, fill: 'none', stroke: COLLAGEN.deep, 'stroke-width': 1.1, 'stroke-linecap': 'round' }, p);
  }

  function buildAgents() {
    const list = [];
    const { C, R } = GE, Gd = GE.Gd, N = C * (R + Gd.stroma);
    for (let r = 0; r < R; r++) {
      // each row's half column of space at one end is filled by a cell the blade has halved: more of its neighbour's clone
      const row = Array.from({ length: C }, (_, c) => c);
      if (r & 1) row.unshift(-1); else row.push(C);
      for (const c of row) {
        const i = r * C + clamp(c, 0, C - 1), [x, y] = siteXY(i);
        const x0 = x + (c - clamp(c, 0, C - 1)) * GE.p;
        list.push({ kind: 'cell', x: x0, y, y0: y, e: 1, v: liningV(0, tileOf(c, r)), tile: tileOf(c, r), site: i, role: 'top', hidden: false });
      }
    }
    // the front row's cancer cells pile up where its columns stood (as many rows as the bulge holds; also in the half
    // column at the row's end)
    for (let k = PILE - 1; k >= 0; k--) for (let c = -(R - 1 & 1); c < C + (R & 1); c++) { const c1 = clamp(c, 0, C - 1); list.push({ kind: 'cell', x: 0, y: 0, e: 2, v: LINING, site: (R - 1) * C + c1, dx: (c - c1) * GE.p, role: 'pile', k, hidden: true }); }
    for (let i = C * R; i < N; i++) { const [x, y] = siteXY(i); list.push({ kind: 'cell', x, y, e: 2, v: LINING, site: i, role: 'under', hidden: true }); }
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
    let subj = () => true;      // step 1, and a run before its first driver: the sheet itself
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
    if ((v.step === 1 || v.step === 5) && !cardSel) v.outline = null;   // (step 5: its subject is below the membrane)
    // step 3: the other first-driver clones still alive ("a few grow into patches"), outlined lightly, a half step deeper
    v.co = null;
    if (v.step === 3 && !v.free && !v.pick && !cardSel && v.d1) v.co = (i) => S.occ[i] && S.drv[i] === 1 && S.clone[i] !== v.d1.id;
    v.recede = v.step === 5 && !v.free && !cardSel;
    // the subclone each cancer cell is drawn as (0: the trunk's plain plum, which a lit trunk gives every cell)
    v.slot = v.cancer ? branchSlots(v.cancer.branches) : [];
    v.brK = (i) => { const mb = brOf(i); return mb >= 0 ? v.slot[mb] ?? 0 : 0; };
    v.hueK = (i) => (v.pick?.type === 'trunk' ? 0 : v.brK(i));
    // the bulge: how far each site of two or more drivers lies inside its patch (the front edge is a cut, not a rim)
    const hmaxBase = L.name === 'compact' ? 20 : 27;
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
    const rise = Array.from(dep, (k) => (k ? hmax * Math.min(1, (k - 0.35) / 3.2) ** 1.2 : 0));
    // a cell shut in by the bulge is carried up with it
    const lift = rise.slice(), shut = new Uint8Array(NE);
    for (let i = 0; i < NE; i++) {
      if (dep[i]) continue;
      let n = 0, up = 0, sum = 0;
      for (let q = 0; q < m.nbN[i]; q++) { const j = m.nb[i * 6 + q]; if (j < NE) { n++; if (rise[j]) { up++; sum += rise[j]; } } }
      if (up >= 3 && up >= n - 1) { lift[i] = sum / up + 1.5; shut[i] = 1; }
    }
    v.h = (i) => (i < NE ? lift[i] : 0);
    v.shut = (i) => shut[i] === 1;
    return v;
  }
  // step 5: the other clones recede a little toward faint, so the cells crossing the membrane are the one deep thing; so do
  // the cancer cells outside a branch that is lit up
  const emphOf = (v, i) => {
    const d = v.S.drv[i];
    if (!d) return 1;
    if (v.subj(i)) return 2;
    if (v.co && v.co(i)) return 1.6;
    if (v.pick) return d >= 3 ? 0.1 : 0.6;
    return v.recede ? 0.7 : 1;
  };
  const lookOf = (v, i) => (v.S.drv[i] ? emphK(emphOf(v, i)) : NORMAL);

  // ---------------------------------------------------------------- render a frame
  function render() {
    if (!E || !cr || !storyM) return;
    const f = story.free, showStory = f < 0.5;
    const m = showStory ? storyM : freeM;
    const a = showStory ? 1 - 2 * f : 2 * f - 1;
    const step = showStory ? clamp(Math.round(story.step), 1, 6) : 7;
    const v = viewOf(m, step);
    E.v = v;
    drawFront(v, a);
    placeAgents(v, a);
    drawSheetMarks(v, a);
    drawTree(v, a);
    drawLabels(v, a);
    drawReadouts(v, a);
    E.clock.set(`Year ${Math.floor(m.tick / TICKS_PER_YEAR)}`);
    if (E.needSync) { E.needSync = false; names.sync(); }
    cr.draw();
    if (names.current && cr) names.refresh();
    // the subject's leader is out while an open card lies on it, or lights another clone
    if (E.lead) {
      const lit = cardSel?.type === 'clone' ? cardSel.id : cardSel?.type === 'cell' ? v.S.clone[cardSel.site] : 0, other = !v.pick && !!lit && lit !== v.nodes[subjectNode(v)]?.c.id;
      const pl = names.current ? E.root.querySelector('.fk-card-plate') : null, [x, y, w, h] = pl ? ['x', 'y', 'width', 'height'].map((k) => Number(pl.getAttribute(k))) : [];
      E.lead.grp.style.visibility = other || (pl && E.lead.pts.some((q, j) => j && segBox(E.lead.pts[j - 1], q, [x, x + w, y, y + h], 2))) ? 'hidden' : '';
    }
  }

  function placeAgents(v, a) {
    const { S } = v;
    for (const ag of E.agents) {
      const i = ag.site;
      ag.alpha = a;
      if (ag.role === 'top') {
        const d = S.drv[i];
        ag.e = emphOf(v, i);
        ag.y = ag.y0 - v.h(i);
        ag.v = d >= 3 ? cancerV(0, v.hueK(i), i * 7 + (S.born[i] & 7)) : liningV(d, ag.tile);
        continue;
      }
      if (ag.role === 'pile') {
        const on = S.drv[i] >= 3;
        ag.hidden = !on;
        if (!on) continue;
        // rows from the membrane up, each set half a cell off the one below; the top one lies under the sheet's own front row
        const top = GE.yF - v.h(i) + GE.r * 0.55, bot = GE.yM - GE.mem / 2 - GE.rf * 0.92, n = Math.max(2, Math.min(PILE, 1 + Math.round((bot - top) / (GE.p * 0.84))));
        ag.hidden = ag.k >= n;
        ag.x = siteXY(i)[0] + ag.dx + (ag.k % 2 ? 0.25 : -0.25) * GE.p + hash(i, ag.k, 7) * 1.2;
        ag.y = bot - ((bot - top) * ag.k) / (n - 1) + hash(i, ag.k, 9) * 1.1;
        // over a breach they sink into it, the lowest one on its way through
        if (E.gaps?.some(([ga, gb]) => ag.x > ga + 2 && ag.x < gb - 2)) ag.y += (GE.mem + 2) * (1 - ag.k / (n - 1));
        ag.e = emphOf(v, i);
        ag.v = cancerV(1, v.hueK(i), i * 3 + ag.k);
        continue;
      }
      // beneath the membrane
      const on = !!S.occ[i];
      ag.hidden = !on;
      if (!on) continue;
      ag.e = emphOf(v, i);
      ag.v = cancerV(1, v.hueK(i), i * 5 + (S.born[i] & 3));
    }
    for (const f of E.fibs) {
      const met = E.agents.some((q) => q.role === 'under' && !q.hidden && segDist(f.a, f.b, [q.x, q.y]) < GE.rf + f.w / 2 + 6);
      f.grp.style.display = met ? 'none' : '';
    }
  }

  // ---------------------------------------------------------------- the cut edge (SVG)
  function drawFront(v, a) {
    const { S } = v, { C, R, xL, xR, yF, yM, mem, p } = GE;
    const row = [];
    for (let c = 0; c < C; c++) {
      const i = (R - 1) * C + c;
      row.push({ c, i, d: S.drv[i], x: siteXY(i)[0], H: v.h(i), e: lookOf(v, i) });
    }
    // the membrane is open where a cell has crossed it (cells beneath then spread under its intact stretches), the tear a
    // little wider than the cells, by its own amount at each end. Where a neighbour crossed first, some columns keep a
    // shred, so that in a full overrun the line still runs across the cut edge; its two ends stand, at the block's corners
    const crossed = (c) => c >= 0 && c < C && S.xing[c] >= 0, before = (c, d) => crossed(d) && S.xing[d] < S.xing[c];
    const open = (c) => crossed(c) && !(GE.Gd.hold.includes(c) && (before(c, c - 1) || before(c, c + 1)));
    const gaps = [], jag = (c, k) => p * 0.26 * Math.abs(hash(c, k, 13));
    for (let c = 0; c < C; c++) {
      if (!open(c)) continue;
      let c1 = c; while (open(c1 + 1)) c1++;
      const x = (k) => siteXY(R * C + k)[0] - hash(k, 0, 3) * 1.8;
      gaps.push([Math.max(x(c) - p / 2 - 0.5 - jag(c, 0), xL + p * 0.5), Math.min(x(c1) + p / 2 + 0.5 + jag(c1, 1), xR - p * 0.75)]);
      c = c1;
    }
    // the last column's cells, on the block's right face: each row's drivers, bulge and (a cancer cell's) subclone
    const last = [];
    for (let r = R - 1; r >= 0; r--) { const i = r * C + C - 1; last.push({ d: Math.min(3, S.drv[i]), H: v.h(i), k: v.hueK(i), e: lookOf(v, i) }); }
    const lift = []; for (let r = R - 1; r >= 0; r--) lift.push(v.h(r * C));
    // cancer cells massed at the block's corner beneath the membrane run on round it, the farther the more of them there
    // are: for each row of the tissue, how many cells deep, and the last one's subclone
    const round = [];
    for (let k = 0; k < GE.Gd.stroma; k++) {
      const i = (R + k) * C + C - 1;
      if (!S.occ[i] || !S.occ[i - 1]) continue;
      let n = 0; for (let j = 0; j < 4; j++) n += S.occ[i - j] ? 1 : 0;
      round.push({ row: k, n: Math.round(n * 1.4 + hash(k, 5, 2) * 1.6), k: v.hueK(i), e: lookOf(v, i) });
    }
    // where the first row of cells beneath lies against the membrane: no fibrils there
    const against = [];
    for (let c = 0; c < C; c++) if (S.occ[R * C + c]) against.push(siteXY(R * C + c)[0]);
    const sig = `${row.map((q) => `${q.d}/${fx(q.e)}/${fx(q.H)}`).join(',')}|${gaps.map((q) => q.map(fx).join('-')).join(',')}|${last.map((q) => `${q.d}/${fx(q.e)}/${q.k}/${fx(q.H)}`).join(',')}|${round.map((q) => [q.row, q.n, q.k, fx(q.e)].join('/')).join(',')}|${against.map(fx).join(',')}|${lift.map(fx).join(',')}|${a.toFixed(2)}`;
    if (E.sig.front === sig) return;
    E.sig.front = sig;
    E.front.setAttribute('opacity', fx(a));
    drawMat(lift, last);
    drawSideCells(last, round, a);
    // a column is drawn once and kept while it looks the same
    const old = E.cols, foot = yM - mem / 2;
    E.cols = new Map();
    const column = (x0, x1, H, d, e, seed, o = {}) => {
      const key = [fx(x0), fx(x1), fx(H), d, e, seed].join('/');
      let grp = old.get(key);
      if (grp) old.delete(key);
      else {
        const lean = (x) => (x <= xL + 1 || x >= xR - 1 ? 0 : hash(Math.round(x), d === 2 ? 1 : 0, 6) * p * 0.07);
        grp = F.liningCell(E.front, { x0, x1, top: yF + 1.5 - H + hash(seed, d, 8) * 1.4, bot: foot, lean: [lean(x0), lean(x1)], toward: { entity: 'cancer', body: BODY[d], nucleus: d ? 1 : 0 }, seed: seed + 1, emph: e, lw: e >= 0.999 ? 1.35 : 1.05, ...o }).grp;
      }
      E.front.append(grp);
      E.cols.set(key, grp);
    };
    let run = [];
    const flush = () => {
      if (!run.length) return;
      // two drivers: more cells than sites, narrower and taller, their nuclei at two heights as crowded cells' are
      const end = run[run.length - 1], xa = run[0].c ? run[0].x - p / 2 : xL, xb = end.c < C - 1 ? end.x + p / 2 : xR;
      const nC = Math.max(run.length + 1, Math.round((xb - xa) / (p * 0.68))), cw = (xb - xa) / nC;
      for (let k = 0; k < nC; k++) {
        const x = xa + (k + 0.5) * cw, t = (x - run[0].x) / p, q = run[clamp(Math.round(t), 0, run.length - 1)];
        column(xa + k * cw, xa + (k + 1) * cw, q.H + 6 * Math.sin((Math.PI * (k + 0.5)) / nC), 2, q.e, (run[0].c * 3 + k) % 23, { nucleus: { at: [0.5, k % 2 ? 0.7 : 0.45], k: 1.12 } });
      }
      run = [];
    };
    for (const q of row) {
      if (q.d === 2) { run.push(q); continue; }
      flush();
      if (q.d >= 3) continue;
      const x0 = q.x - p / 2, at = [0.5 + hash(q.c, 1, 4) * 0.05, 0.63 + hash(q.c, 2, 4) * 0.05];
      // the row's half column of space, at the end it leaves it: a cell the blade has halved
      if (q.c === 0 && x0 > xL + 1) column(xL, x0, q.H, q.d, q.e, C, { nucleus: false });
      column(x0, x0 + p, q.H, q.d, q.e, q.c, { nucleus: { at } });
      if (q.c === C - 1 && x0 + p < xR - 1) column(x0 + p, xR, q.H, q.d, q.e, C, { nucleus: false });
    }
    flush();
    for (const grp of old.values()) grp.remove();
    // the membrane lies over the cells' feet; it is drawn again only when a cell has crossed it or come up against it
    const ms = `${gaps.map((q) => q.map(fx).join('-')).join(',')}|${against.map(fx).join(',')}`;
    if (E.memb && E.sig.memb === ms) E.front.append(E.memb);
    else { E.memb?.remove(); E.sig.memb = ms; drawMembrane(gaps, against); }
    E.gaps = gaps;
  }
  /** the membrane on the cut edge: its intact stretches, the fibrils that anchor them in the tissue, and at each breach two torn ends */
  function drawMembrane(gaps, against) {
    const { xL, xR, yM, mem, sTop, rf, p: p1 } = GE, p = E.memb = g(E.front), y = yM - mem / 2;
    const cuts = gaps.filter(([a, b]) => b > a).sort((q, w) => q[0] - w[0]);
    // between two breaches a short piece is a shred, its ends over the cells beside it; a longer one is an intact stretch
    // with a torn end each side
    let from = xL, was = xL, d = '';
    const ends = [], shreds = [];
    for (const [a, b] of [...cuts, [xR, xR]]) {
      const tl = from > xL, tr = a < xR, len = a - from;
      if (tl && tr && len < p1 * 2.4) { const u = Math.round(from + a); shreds.push([Math.max(was + 5, from - p1 * (0.3 + 0.16 * hash(u, 1, 17))), Math.min(b - 5, a + p1 * (0.3 + 0.16 * hash(u, 2, 17)))]); was = a; from = b; continue; }
      const back = Math.min(mem * 1.7, len / (tl && tr ? 2 : 1.4)), x0 = from + (tl ? back : 0), x1 = a - (tr ? back : 0);
      if (x1 - x0 > 1) sheetBand(p, { x0: x0 - (tl ? 0.4 : 0), x1: x1 + (tr ? 0.4 : 0), y, th: mem, seed: 2 });
      if (tl) ends.push([from, -1, back]);
      if (tr) ends.push([a, 1, back]);
      was = a; from = b;
    }
    for (let x = xL + 5, i = 0; x < xR - 3; i++, x += 7.5 + hash(i, 1, 9) * 2.6) {
      if (cuts.some(([a, b]) => x > a - mem * 1.6 && x < b + mem * 1.6) || against.some((q) => Math.abs(q - x) < rf + 2)) continue;
      d += `M${fx(x)},${fx(sTop)}q${fx(hash(i, 2, 9))},${fx(3)} ${fx(hash(i, 3, 9) * 1.8)},${fx(6 + hash(i, 4, 9) * 2)}`;
    }
    if (d) el('path', { d, fill: 'none', stroke: mix(COLLAGEN.core, COLLAGEN.deep, 0.5), 'stroke-width': 0.7, 'stroke-linecap': 'round' }, p);
    for (const [x, dir, back] of ends) { const u = Math.round(x), lean = (hash(u, dir, 11) + 1) / 2; tornEnd(p, x, yM, dir, mem, back, mem * (1.95 - 1.15 * lean) * (1 + hash(u, dir, 8) * 0.16), lean, u); }
    for (const [x0, x1] of shreds) shred(p, x0, x1, yM, mem, Math.round(x0 * 1.3 + x1));
  }
  /** the mat: everything but the block's outline, which rises with the cells at its left and right edges and is open behind */
  function drawMat(lift, last) {
    const { xL, xR, bx, by, yF, yB, q, s, R } = GE, yT = yF - by, { front } = tornEdge();
    const o = [Math.max(L.x0 ?? 0, xL - 28), yT - 30, Math.min(L.x1 ?? L.w, xR + bx + 28), yB + 24];
    const left = lift.map((h, j) => [xL + s * (j + 0.5), yF - q * (j + 0.5) - h]), right = last.map((c, j) => [xR + s * (j + 0.5), yF - q * (j + 0.5) - c.H]);
    const block = [[xL, front[0][1]], [xL, yF - lift[0]], ...left, [xL + bx, yT - lift[R - 1]], [xL + bx, o[1]], [xR + bx, o[1]], [xR + bx, yT - last[R - 1].H], ...right.reverse(), [xR, yF - last[0].H], [xR, front[front.length - 1][1]], ...[...front].reverse()];
    E.mat.setAttribute('d', `M${fx(o[0])},${fx(o[1])}H${fx(o[2])}V${fx(o[3])}H${fx(o[0])}Z${F.polyD(block, true)}`);
  }
  /**
   * The side face's cells, in the shade: the sheet's last column, slivers of cells standing on the membrane, and beneath it
   * the cancer cells that have come round the block's corner (`round`)
   */
  function drawSideCells(last, round, a) {
    const { xR, yF, yM, mem, q, s, R, rf } = GE, foot = yM - mem / 2, n = 10;
    // u: rows back from the front edge; y: the height on the front edge's own scale
    const P = (u, y) => [xR + s * u, y - q * u], top = (j) => yF - (j <= 0 ? last[0].H : j >= R ? last[R - 1].H : (last[j - 1].H + last[j].H) / 2);
    let svg = '';
    last.forEach((c, j) => {
      const t = c.d >= 3 ? cancerTone(c.e, c.k) : liningTone(c.d, c.e), y0 = top(j), y1 = top(j + 1), ym = Math.min(y0, y1) - 1.6;
      const body = [P(j, foot), P(j, y0), P(j + 0.5, (y0 + y1) / 2 - 1.8), P(j + 1, y1), P(j + 1, foot)];
      svg += `<path d="${F.polyD(body, true)}" fill="${mix(t.sh, t.line, 0.16)}" stroke="${mix(t.ink, t.sh, 0.25)}" stroke-width="0.8" stroke-linejoin="round"/>`;
      const at = c.d === 2 ? (j % 2 ? 0.7 : 0.45) : 0.63, H = foot - ym;
      for (const v0 of c.d >= 3 ? [0.22, 0.52, 0.82] : [at]) svg += `<path d="${F.polyD(Array.from({ length: n }, (_, i) => { const w = (i / n) * 2 * Math.PI; return P(j + 0.5 + Math.cos(w) * 0.32, ym + H * v0 + Math.sin(w) * 5.4); }), true)}" fill="${t.nucSh}"/>`;
    });
    const oval = (u, y, w, h, m) => F.polyD(Array.from({ length: m }, (_, i) => { const t = (i / m) * 2 * Math.PI; return P(u + Math.cos(t) * w, y + Math.sin(t) * h); }), true);
    for (const c of round) {
      const t = cancerTone(c.e, c.k), y0 = GE.sTop + GE.sPad + c.row * GE.sp;
      for (let j = c.n - 1; j >= 0; j--) {
        const u = ((R + c.row) & 1 ? 0.12 : 0.55) + j * 1.06, y = y0 + hash(c.row, j, 6) * 1.5;
        svg += `<path d="${oval(u, y, 0.56, rf * 0.9, 14)}" fill="${mix(t.sh, t.line, 0.16)}" stroke="${mix(t.ink, t.sh, 0.25)}" stroke-width="0.8" stroke-linejoin="round"/><path d="${oval(u, y, 0.3, rf * 0.46, n)}" fill="${t.nucSh}"/>`;
      }
    }
    E.sideCells.replaceChildren();
    E.sideCells.setAttribute('opacity', fx(a));
    F.put(E.sideCells, svg);
  }

  // ---------------------------------------------------------------- the top face's marks: contour, rings, the shed cell
  // the corners at the two ends of a cell's side, by the model's direction index (E, W, NW, NE, SW, SE), clockwise
  const SIDES = [[5, 0], [2, 3], [3, 4], [4, 5], [1, 2], [0, 1]];
  /**
   * The outline of the sites that pass `test`, on the top face: the cells' own walls, joined into lines with soft
   * corners, open where the block's cut or a pile of cancer cells ends them. → its path and the midpoints of its sides,
   * each with its site
   */
  function contour(v, test) {
    const { S, m } = v, { C, R, M, p } = GE, NE = C * R;
    const at = new Map(), next = new Map(), from = new Map(), pts = [];
    for (let i = 0; i < NE; i++) {
      if (!S.occ[i] || !test(i)) continue;
      const [x, y0] = siteXY(i), y = y0 - v.h(i), c = i % C, r = Math.floor(i / C);
      const K = CORNERS.map((_, k) => corner(c, r, k));
      // a corner stands at the mean height of the outlined cells that meet in it
      for (const k of K) { const w = at.get(k.key) || [0, 0, 0]; w[0] += x + (k.u - M[0] * k.v) * p; w[1] += y + M[1] * k.v * p; w[2]++; at.set(k.key, w); }
      for (let q = 0; q < m.nbN[i]; q++) {
        const j = m.nb[i * 6 + q];
        if (j < NE && (test(j) || v.shut(j))) continue;   // (no line round a lone cell the bulge has shut in)
        // a pile of cancer cells runs on over the front edge: its outline stops there
        if (j >= NE && (r !== R - 1 || S.drv[i] >= 3)) continue;
        const [a, b] = SIDES[m.nbDir[i * 6 + q]];
        next.set(K[a].key, K[b].key); from.set(K[a].key, i);
      }
    }
    const xy = (k) => { const w = at.get(k); return [w[0] / w[2], w[1] / w[2]]; };
    for (const [a, b] of next) { const A = xy(a), B = xy(b); pts.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, from.get(a)]); }
    const ends = new Set(next.values()), starts = [...next.keys()], done = new Set();
    let d = '';
    // the open lines first (from a corner no side runs into), then the closed ones
    for (const s of [...starts.filter((k) => !ends.has(k)), ...starts]) {
      if (done.has(s)) continue;
      const line = [xy(s)];
      let k = s;
      while (next.has(k) && !done.has(k)) { done.add(k); k = next.get(k); line.push(xy(k)); }
      const closed = k === s;
      if (closed) { d += F.roundedD(line.slice(0, -1), 3.4); continue; }
      line.forEach((q, i) => {
        if (!i) { d += `M${fx(q[0])},${fx(q[1])}`; return; }
        const z = line[i + 1];
        if (!z) { d += `L${fx(q[0])},${fx(q[1])}`; return; }
        const b = line[i - 1], la = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1, lz = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1, ra = Math.min(3.4, la * 0.45), rz = Math.min(3.4, lz * 0.45);
        d += `L${fx(q[0] + ((b[0] - q[0]) / la) * ra)},${fx(q[1] + ((b[1] - q[1]) / la) * ra)}Q${fx(q[0])},${fx(q[1])} ${fx(q[0] + ((z[0] - q[0]) / lz) * rz)},${fx(q[1] + ((z[1] - q[1]) / lz) * rz)}`;
      });
    }
    return { d, pts };
  }
  /** the largest piece of the sites on the top face that pass `test`: a leader goes to it, not to a cell that has strayed */
  function mainPiece(v, test) {
    const NE = GE.C * GE.R, seen = new Uint8Array(NE);
    let best = [];
    for (let i = 0; i < NE; i++) {
      if (seen[i] || !test(i)) continue;
      const piece = [i]; seen[i] = 1;
      for (let k = 0; k < piece.length; k++) for (let q = 0; q < v.m.nbN[piece[k]]; q++) { const j = v.m.nb[piece[k] * 6 + q]; if (j < NE && !seen[j] && test(j)) { seen[j] = 1; piece.push(j); } }
      if (piece.length > best.length) best = piece;
    }
    return new Set(best);
  }
  function drawSheetMarks(v, a) {
    const { S } = v, { C, R, M } = GE, NE = C * R;
    // the outline of the subject, on the top face; in step 3 a lighter one round the other clones still alive
    const { d, pts: cpts } = v.outline ? contour(v, v.outline) : { d: '', pts: [] };
    const d2 = v.co ? contour(v, v.co).d : '';
    const main = v.outline ? mainPiece(v, v.outline) : null;
    E.cpts = main ? cpts.filter((q) => main.has(q[2])) : cpts;
    E.strays = [];
    if (main) for (let i = 0; i < NE; i++) if (v.outline(i) && !main.has(i)) { const [x, y] = siteXY(i); E.strays.push([x, y - v.h(i), GE.r + 3.5]); }
    // hollow rings where the first-driver clones that died out ended (step 3), each over the ordinary cell
    // that took its place (EARLY-ACCURACY 5); the latest one's last cell is drawn shed, lifted out of the sheet
    const rings = [];
    if (v.step === 3 && !v.free) {
      for (const c of S.clones) if (c.id > 0 && c.depth === 1 && c.label === '' && c.dead >= 0 && c.deadAt != null && c.deadAt < NE) rings.push({ i: c.deadAt, t: c.dead });
      rings.sort((p, q) => q.t - p.t);
    }
    E.rings = rings.map((q) => { const [x, y] = siteXY(q.i); return [x, y - v.h(q.i), q.i]; });
    E.shedPt = null;
    if (rings.length) { const [x, y] = E.rings[0]; E.shedPt = [x - GE.r * 0.6, y - GE.r * 1.85, GE.r]; }
    const sig = `${d}|${d2}|${E.rings.map((q) => q.map(fx).join(' ')).join(',')}|${a.toFixed(2)}`;
    if (E.sig.sheet === sig) return;
    E.sig.sheet = sig;
    E.sheet.replaceChildren();
    E.sheet.setAttribute('opacity', fx(a));
    showW(E.W.shed, false, a);
    if (E.shedPt) showW(E.W.shed, true, a);
    const stroke = (dd, c, w) => el('path', { d: dd, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, E.sheet);
    if (d2) stroke(d2, OUTLINE2, 1.3);
    if (d) stroke(d, OUTLINE, L.name === 'compact' ? 1.5 : 1.7);
    for (const [x, y] of E.rings) ring(E.sheet, x, y, GE.r * 0.74, GE.r * 0.74 * M[1], 1.6);
    if (E.shedPt) { const [x, y, r] = E.shedPt; liningAt(E.W.shed.inner, { x, y, r, d: 1, emph: 'subject', seed: 9 }); }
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
    // across, a tree with no comb yet stands higher, near its heading; it comes down as the second clone arises
    const second = S.clones[2]?.t0;
    v.ty = T.y - T.lift[v.free ? 1 : 0] * (second == null ? 1 : 1 - clamp((S.tick - second) / TICKS_PER_YEAR, 0, 1));
    const P = (t, o) => (T.vert ? [T.x + o, v.ty + t] : [T.x + t, v.ty - o]);
    v.P = P;
    const nodeR = (n) => clamp(1.5 * Math.sqrt(Math.max(1, n)), T.rMin, T.rMax);
    v.ts = spine.map((_, k) => k * (v.free ? T.dtF : T.dt));
    // a node's area follows its own cells (MUST-FIX 4); the cancer's founder stands for the whole cancer
    v.nodes = spine.map((c, k) => {
      const [x, y] = P(v.ts[k], 0);
      const n = k === 3 && v.cancer ? v.cancer.size : c.size;
      return { c, x, y, r: k === 0 ? T.r0 : n ? nodeR(n) : T.rS + 1, k };   // a clone with no cells of its own left: a small node
    });
    // combs: each spine node's other children (the first-driver clones off the original cell, and so on)
    const combs = [];
    // (across, a free run has room for one comb: off a later node only its largest living clone is drawn, low over the
    // line; the rest are in the first comb's count)
    const across = v.free && !T.vert;
    v.inTree = spine.length - 1; v.died = 0;
    let undrawn = 0;
    for (let k = 0; k < spine.length && k < 3; k++) {
      const par = spine[k], nextId = spine[k + 1]?.id;
      const kids = S.clones.filter((c) => c.parent === par.id && c.id !== nextId && c.depth <= 3);
      if (!kids.length) continue;
      const alive = kids.filter((c) => v.lin[c.id] > 0).sort((p, q) => v.lin[q.id] - v.lin[p.id]);
      const dead = kids.filter((c) => !v.lin[c.id]).sort((p, q) => q.dead - p.dead);
      v.inTree += kids.length; v.died += dead.length;
      if (across && k) {
        undrawn += kids.length - (alive.length ? 1 : 0);
        if (!alive.length) continue;
        const o = T.stub0, bt = v.ts[k] + 18, len = 24, end = P(bt + len, o);
        combs.push({ k, more: 0, all: kids.length + (nextId != null ? 1 : 0), alive, dead, show: [alive[0]], bt, len, oMax: o, stubs: [{ c: alive[0], alive: true, o, at: end }], end });
        continue;
      }
      // in free play a comb shows the first of many, and the number of the rest (drawLabels()): four stubs on desktop
      // leave a gutter between the combs and the readout column, five across leave the number its place under the heading
      const show = [...alive, ...dead].slice(0, v.free ? (T.vert ? 4 : 5) : T.nStub);
      const bt = k === 0 ? T.busT : v.ts[k] + (T.vert ? T.combGap : T.busT);
      const step = v.free ? T.stubStep * 0.86 : T.stubStep;
      const oMax = T.stub0 + (show.length - 1) * step;
      const len = T.stubLen, stubs = show.map((c, j) => { const o = T.stub0 + j * step; return { c, alive: v.lin[c.id] > 0, o, at: P(bt + len, o) }; });
      combs.push({ k, more: kids.length - show.length, all: kids.length + (nextId != null ? 1 : 0), alive, dead, show, bt, len, oMax, stubs, end: P(bt + len, oMax) });
    }
    if (undrawn && combs[0]) combs[0].more += undrawn;
    v.combs = combs;
    v.trunkOn = (v.free ? !!v.cancer : story.trunk > 0.5) && spine.length === 4;
    v.ticksOn = (v.free || story.ticks > 0.5) && v.trunkOn;
    // past the cancer's founder: a short stem with a mark for each driver that every cancer cell has inherited since
    v.later = []; v.fork = null;
    const nLater = v.trunkOn && v.ticksOn && v.cancer ? Math.max(0, trunkMut(v).drivers - 3) : 0;
    if (nLater) {
      const t0 = v.ts[3] + v.nodes[3].r + 9, step = Math.min(13, (T.stem - v.nodes[3].r - 18) / Math.max(1, nLater - 1));
      for (let j = 0; j < nLater; j++) v.later.push(t0 + j * step);
      v.fork = v.later[nLater - 1] + 9;
    }
    // each driver marked on the stem or on a branch founded a clone that lives on: the tally counts it with the rest of the tree
    if (v.free && v.trunkOn) {
      const own = new Set(), Cn = v.cancer;
      for (const from of [Cn.mrca, ...Cn.branches.map((b) => b.node)]) for (let y = from; y && y !== Cn.root; y = y.parent) if (y.driver) own.add(y);
      v.inTree += own.size;
    }
    // drivers that every top branch has and the trunk lacks: past the trunk's end those branches still run together, with one
    // mark for each, and part after it
    v.joint = []; v.split = v.fork;
    const tops = v.ticksOn && v.branchesOn ? v.cancer.branches.filter((b) => b.parent < 0) : [];
    if (tops.length > 1) {
      const own = tops.map((b) => { const q = new Set(); for (let y = b.node; y && y !== v.cancer.mrca && y !== v.cancer.root; y = y.parent) if (y.driver) q.add(y); return q; });
      const n = [...own[0]].filter((y) => own.every((q) => q.has(y))).length, t0 = v.fork ?? v.ts[3] + v.nodes[3].r;
      for (let j = 0; j < n; j++) v.joint.push(t0 + 9 + j * 11);
      if (n) v.split = v.joint[n - 1] + 8;
    }
    const base = v.split ?? v.ts[3];
    // branches off the trunk's end: the top ones fan out on alternate sides, a nested one hangs off its parent
    v.branchPts = [];
    if (v.trunkOn && v.branchesOn && v.cancer) {
      const pos = [], fan2 = v.free ? T.fan2F : T.fan2;
      let top = 0;
      v.cancer.branches.forEach((b, k) => {
        let t, o;
        if (b.parent < 0 || !pos[b.parent]) {
          if (T.vert) { const side = top % 2 ? -1 : 1; t = base + T.fan; o = side * T.rise * (1 + Math.floor(top / 2) * 1.05); }
          else { t = base + T.fan; o = T.rise + top * (T.rise2 * 2); }
          top++;
        }
        else {
          // a branch in a nested branch hangs straight on from it (down on desktop, up across), clear of its letter
          const pp = pos[b.parent], deep = pp.nested;
          if (!deep) { t = pp.t + fan2; o = pp.o + Math.sign(pp.o || 1) * T.rise2; }
          else if (T.vert) { t = pp.t + fan2; o = pp.o; }
          else { t = pp.t; o = pp.o + T.rise2 * 1.2; }
        }
        pos[k] = { t, o, nested: !(b.parent < 0 || !pos[b.parent]) };
      });
      // a trunk that has grown leaves the fan less room before the stage's foot, or, with a letter beside each tip, its
      // side (tablets: the readouts)
      if ((v.split != null || (v.free && !T.vert)) && pos.length) {
        const cap = (T.vert ? L.h - 12 - T.y : (L.name === 'compact' ? L.w : GE.read.x - 6) - 20.5 - T.x) - T.rB, far = Math.max(...pos.map((q) => q.t));
        if (far > cap) for (const q of pos) q.t = base + ((q.t - base) * (cap - base)) / (far - base);
      }
      // across (tablets, phones), free play: a run can fill the block, and then its names stand in a row under it;
      // the fan is pressed down to stay under that row
      if (v.free && !T.vert && pos.length) {
        const cap = v.ty - (GE.yB + 44) - T.rB, hi = Math.max(...pos.map((q) => q.o));
        if (hi > cap) for (const q of pos) q.o *= cap / hi;
      }
      v.cancer.branches.forEach((b, k) => {
        const { t, o, nested } = pos[k];
        const [x, y] = P(t, o);
        const from = !nested ? { t: v.split ?? v.ts[3] + v.nodes[3].r * 0.6, o: 0 } : { t: pos[b.parent].t + T.rB * 0.6, o: pos[b.parent].o };
        v.branchPts[k] = { x, y, t, o, from, r: T.rB, letter: b.letter, parent: b.parent };
      });
    }
  }
  /** a branch's limb as a curve, 0 where it leaves the trunk or its parent to 1 at its tip */
  function branchWay({ P }, b) {
    const dt = b.t - b.from.t, A = P(b.from.t, b.from.o), c1 = P(b.from.t + dt * 0.55, b.from.o), c2 = P(b.from.t + dt * 0.3, b.o), B = [b.x, b.y];
    return (t) => [0, 1].map((q) => (1 - t) ** 3 * A[q] + 3 * (1 - t) ** 2 * t * c1[q] + 3 * (1 - t) * t * t * c2[q] + t ** 3 * B[q]);
  }
  function drawTree(v, a) {
    treeLayout(v);
    const T = GE.tree, P = v.P;
    const sel = v.pick, brSel = sel?.type === 'branch';
    const inSel = (k) => { for (let x = k; x >= 0; x = v.cancer.branches[x]?.parent ?? -1) if (x === sel.k) return true; return false; };
    const sig = JSON.stringify([v.nodes.map((n) => [n.c.id, fx(n.r), n.c.p0]), v.combs.map((q) => [q.k, q.stubs.map((s) => [s.c.id, s.alive ? 1 : 0])]), v.trunkOn, v.ticksOn, sel, v.step, v.slot, fx(v.ty), v.later.map(fx), v.joint.map(fx),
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
    const wayOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R, along = wayOf(P(0, 0), P(1, 0));   // the way the trunk runs, and the stubs with it
    // combs
    for (const wr of [...E.W.stub, ...E.W.node]) showW(wr, false, a);
    let stubN = 0;
    for (const cb of v.combs) {
      if (cb.k > 0 || nodes.length === 1) line(P(ts[cb.k], 0), P(cb.bt, 0), quiet, 1.4);
      line(P(cb.bt, 0), P(cb.bt, cb.oMax), quiet, 1.4);
      for (const s of cb.stubs) {
        line(P(cb.bt, s.o), P(cb.bt + cb.len - 5, s.o), quiet, 1.4);
        diamond(p, P(cb.bt + cb.len * 0.42, s.o), 3, s.alive ? INK.type2 : quiet, false, along);
        const wr = E.W.stub[stubN++];
        if (!wr) continue;
        wr.c = s.c; wr.rec.sel = s.alive ? { type: 'clone', id: s.c.id } : null;
        showW(wr, true, a);
        if (s.alive) treeNode(wr.inner, s.at[0], s.at[1], T.rS + 1.2, s.c.depth, cardSel?.id === s.c.id ? 'subject' : 'context');
        else ring(wr.inner, s.at[0], s.at[1], T.rS, T.rS, 1.4);
      }
    }
    // the spine: the lineage line, then (step 5 on) the trunk, a limb in the cancer's plum, with its passengers as ticks
    const hot = v.trunkOn && !brSel, full = hot && sel?.type === 'trunk';
    const end = v.fork != null ? P(v.fork, 0) : null;
    if (v.joint.length) {
      const lit = brSel && v.cancer.branches[sel.k]?.parent < 0, t0 = v.fork ?? ts[3];   // lit with a branch that starts here
      limb(p, [0, 0.5, 1].map((u) => P(t0 + (v.split - t0) * u, 0)), lit ? 9 : 7, lit ? 9 : 5.6, lit ? fullTone(v.slot[sel.k]) : cC);
      for (const t of v.joint) diamond(p, P(t, 0), 3.4, INK.type, lit, along);
    }
    if (v.trunkOn) limb(p, [...nodes.map((n) => [n.x, n.y]), ...(end ? [end] : [])], full ? 11 : hot ? 10 : 7, full ? 9.5 : hot ? 8 : 5.6, full ? fullTone() : hot ? cT : cC);
    else for (let k = 1; k < nodes.length; k++) line([nodes[k - 1].x, nodes[k - 1].y], [nodes[k].x, nodes[k].y], INK.type3, 2);
    if (v.ticksOn) {
      for (let k = 1; k < nodes.length; k++) {
        const t0 = ts[k - 1] + nodes[k - 1].r + 6, t1 = ts[k] - nodes[k].r - 16;
        const nPas = Math.max(0, v.spine[k].p0 - v.spine[k - 1].p0), nt = clamp(Math.round(nPas / 6), 1, T.nTick);
        for (let j = 0; j < nt; j++) { const t = t0 + ((t1 - t0) * (j + 0.5)) / nt; line(P(t, -2.9), P(t, 2.9), full ? cT.lit : hot ? cT.nuc : cC.nuc, 1.3); }
      }
    }
    // a driver diamond on each edge into a driver node, and on the stem one for each driver since, a tick before each next
    for (let k = 1; k < nodes.length; k++) diamond(p, P(ts[k] - nodes[k].r - 9, 0), 4.4, INK.type, full, along);
    v.later.forEach((t, j) => {
      if (j && t - v.later[j - 1] > 11) line(P(t - 6.5, -2.9), P(t - 6.5, 2.9), full ? cT.lit : hot ? cT.nuc : cC.nuc, 1.3);
      diamond(p, P(t, 0), 4.4, INK.type, full, along);
    });
    // the trunk as a button: tap or Enter lights every cancer cell
    E.trunkBtn = null;
    if (v.trunkOn) {
      const A = [nodes[0].x, nodes[0].y], B = end || [nodes[3].x, nodes[3].y], r0 = T.r0 + 4, r3 = end ? 0 : nodes[3].r + 4;
      const band = (w) => (T.vert ? `M${fx(A[0] - w)},${fx(A[1] + r0)}H${fx(A[0] + w)}V${fx(B[1] - r3)}H${fx(A[0] - w)}Z` : `M${fx(A[0] + r0)},${fx(A[1] - w)}H${fx(B[0] - r3)}V${fx(A[1] + w)}H${fx(A[0] + r0)}Z`);
      const bt = g(p, { class: 'ce-btn ce-hit', tabindex: 0, role: 'button', 'aria-pressed': sel?.type === 'trunk' ? 'true' : 'false', 'aria-label': `Trunk: its mutations are in every cancer cell (${v.cancer?.size ?? 0}). Light them up.` });
      el('path', { d: band(20), fill: 'transparent' }, bt);
      el('path', { d: band(13), class: 'ce-ring', fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }, bt);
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
      const lit = brSel && inSel(k), tn = cancerTone(lit ? 'subject' : 'context', v.slot[k]);
      const bz = branchWay(v, b), A = bz(0), B = [b.x, b.y];
      limb(p, [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(bz), lit ? 9 : 5.6, lit ? 6.6 : 4.4, lit ? fullTone(v.slot[k]) : tn);
      // its passengers, across it, and its own drivers, the last one just before its tip: at points of the limb's own curve
      const tick = (u) => {
        const [x, y] = bz(u), q0 = bz(u - 0.02), q1 = bz(u + 0.02), l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, w = lit ? 2.4 : 1.8;
        line([x - ((q1[1] - q0[1]) / l) * w, y + ((q1[0] - q0[0]) / l) * w], [x + ((q1[1] - q0[1]) / l) * w, y - ((q1[0] - q0[0]) / l) * w], lit ? tn.lit : tn.nuc, 1.1);
      };
      const own = v.ticksOn ? v.cancer.branches[k].drivers - (b.parent < 0 ? v.joint.length : 0) : 0;
      if (own) {
        // spaced by the way along the curve, sp apart, up to 6 px short of the tip; several are small enough to lie inside the limb
        const run = [0]; for (let n = 1, q = A; n <= 40; n++) { const z = bz(n / 40); run.push(run[n - 1] + Math.hypot(z[0] - q[0], z[1] - q[1])); q = z; }
        const uAt = (l) => { let n = 1; while (n < 40 && run[n] < l) n++; return (n - 1 + clamp((l - run[n - 1]) / (run[n] - run[n - 1] || 1), 0, 1)) / 40; };
        const l1 = run[40] - T.rB - 6, l0 = b.parent >= 0 ? T.rB * 0.4 + 4 : run[40] * 0.3, sp = Math.min(own > 1 ? 12 : 10, Math.max(0, l1 - l0) / own);
        for (let j = 0; j < Math.min(3, own + 1); j++) if (sp > 8.5 && l1 - (j + 0.5) * sp > l0) tick(uAt(l1 - (j + 0.5) * sp));
        for (let j = 0; j < own; j++) { const u = uAt(l1 - j * sp); diamond(p, bz(u), own > 1 ? clamp((sp - 3) / 2.6, 1.9, 2.7) : 3.4, INK.type, lit, wayOf(bz(u - 0.02), bz(u + 0.02))); }
      } else if (v.ticksOn) for (const u of [0.42, 0.52, 0.62]) tick(u);
      const r = lit ? T.rB + 1.5 : T.rB;
      const bg = g(p, { class: 'ce-btn ce-hit', tabindex: 0, role: 'button', 'aria-pressed': brSel && sel.k === k ? 'true' : 'false', 'aria-label': `Branch ${b.letter}: ${branchText(v, k)}, in this model; in ${v.cancer.branches[k].size} of the ${v.cancer.size} cancer cells. Light them up.` });
      el('circle', { cx: fx(B[0]), cy: fx(B[1]), r: Math.max(22, r + 8), fill: 'transparent' }, bg);
      cancerAt(bg, { x: B[0], y: B[1], r, seed: 6 + k, emph: lit ? 'subject' : 'context', k: v.slot[k] });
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
    if (d >= 3) return cancerAt(p, { x, y, r, seed: 4, emph });
    return liningAt(p, { x, y, r, seed: 8 + (d ? 1 : 0), d, emph });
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
    if (pick.type === 'trunk') ctx.announce(`Trunk: ${trunkText(v)}, in this model. Its mutations are in every ${secondCancer(v) ? 'cell of this cancer' : 'cancer cell'}${trunkMut(v).founder ? ', inherited from the founding cell' : ''}.`);
    else { const b = v.cancer.branches[pick.k]; if (b) ctx.announce(`Branch ${b.letter}: ${branchText(v, pick.k)}, in this model. Its mutations are in ${b.size} of the ${v.cancer.size} cancer cells.`); }
  }
  /** the mutations every cancer cell shares: those of the living cancer cells' most recent common ancestor (founder: that
   *  is still the cell that founded the cancer, not a later one whose descendants took it over) */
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
    return { drivers, passengers: top.p, founder: top === Cn.root };
  }
  /** faulty repair can found a second cancer: is one alive beside the one the tree shows? */
  const secondCancer = (v) => v.S.occList.some((i) => v.S.drv[i] >= 3 && !v.inCancer(i));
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
      F.caps(lab, GE.xL + GE.bx + 2, GE.yF - GE.by - 16, 'Lining cells, seen from above', { fill: INK.type2 });
    }
  }

  /**
   * The block's names, set where the picture leaves room: under the membrane at either end, at the foot of
   * the tissue beneath, or, once the cancer fills it, below the block or beside it (the label audit cannot see the crowd,
   * so the cells beneath are tested here).
   */
  function blockNames(p, v, avoid = []) {
    const compact = L.name === 'compact';
    const { xL, xR, yM, mem, yB, rf } = GE;
    const under = E.agents.filter((q) => q.role === 'under' && !q.hidden);
    const free = ([x0, x1, y0, y1]) => !under.some((q) => q.x + rf > x0 - 3 && q.x - rf < x1 + 3 && q.y + rf > y0 - 3 && q.y - rf < y1 + 3)
      && !(E.gaps || []).some(([ga, gb]) => gb > x0 - 10 && ga < x1 + 10 && y0 < yM + 16)
      && !avoid.some((pts) => pts.some((q, k) => k && segBox(pts[k - 1], q, [x0, x1, y0, y1], 4)));
    const top = yM + mem / 2 + (compact ? 20 : 23);   // clear of the fibrils that anchor the membrane
    const out = [];   // labels that go below the block, left to right
    if (compact) {
      const mw = 72, R = [xR - 6 - mw, xR - 6, top - 13, top + 19], Lf = [xL + 6, xL + 6 + mw, top - 13, top + 19];
      const side = free(R) ? 'R' : free(Lf) ? 'L' : null;
      if (side) F.lines(p, side === 'R' ? xR - 6 : xL + 6, top, ['Basement', 'membrane'], 'fk-gloss', { anchor: side === 'R' ? 'end' : null, fill: INK.type, lh: 15 });
      else out.push('membrane');
      // (in two lines, clear of the capillary)
      if (free([xL + 6, xL + 70, yB - 36, yB - 6])) F.lines(p, xL + 6, yB - 25, ['Tissue', 'beneath'], 'fk-caps', { fill: INK.type3, lh: 15 });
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
    // below the block: the membrane's name, at the foot of a leader that runs up beside the block's left edge to the
    // membrane's cut end there (it stands in every state); then the face's name and the tissue's
    let x = xL;
    const y = yB + (compact ? 20 : 18);
    for (const k of out) {
      if (k === 'membrane') {
        const lx = xL - (compact ? 5 : L.name === 'tablet' ? 7 : 10);
        const named = g(p, { class: 'fk-label' });
        F.text(named, lx - (compact ? 1 : 2), y - (compact ? 2 : 0), 'Basement membrane', compact ? 'fk-gloss' : 'fk-name', { fill: INK.type });
        F.leader(named, [[lx, y - 15], [lx, yM], [xL + 2.5, yM]], { dot: true });
        x += compact ? 136 : 164;
      } else if (k === 'view') { F.lines(p, x, y, ['The cut edge,', 'seen from the side'], 'fk-caps', { fill: INK.type2, lh: 16 }); x += 170; }
      // (on a tablet the readout column starts just under the block's right end: beside the tissue's side face instead)
      else if (k === 'tissue' && L.name === 'tablet') F.lines(p, xR + 25, yB - 15, ['Tissue', 'beneath'], 'fk-caps', { fill: INK.type3, lh: 16 });
      else if (k === 'tissue') {
        const hit = (bx) => avoid.some((pts) => pts.some((q, j) => j && segBox(pts[j - 1], q, bx, 4)));
        let right = true, yy = y - (compact ? 2 : 0);
        if (right && hit([xR - 124, xR, y - 12, y + 2])) right = false;
        // the membrane's name may hold the row's left end: then under it
        if (!right && out.includes('membrane')) yy += 17;
        F.caps(p, right ? xR : xL - (compact ? 6 : 0), yy, 'Tissue beneath', { fill: INK.type3, anchor: right ? 'end' : null });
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
    const sig = JSON.stringify([step, sub, v.nodes.map((n) => [fx(n.x), fx(n.y), fx(n.r)]), v.combs.map((q) => [q.k, q.alive.length, q.dead.length, q.stubs.length, q.all, q.more, fx(q.end[0]), fx(q.end[1])]), v.later.map(fx), v.branchPts.map((b) => [b.letter, fx(b.x), fx(b.y)]), v.pick,
      hs(E.cpts), E.rings, E.shedPt, gaps, under, hs(E.agents.filter((q) => q.role === 'under' && !q.hidden).map((q) => [q.x, q.y])), v.cancer ? [v.cancer.size, v.cancer.branches.map((b) => b.size)] : 0, v.slot,
      hs(v.S.occList.filter((i) => v.S.drv[i] >= 3).map((i) => siteXY(i))), sheetWords((v.d1?.size || 0) / (GE.C * GE.R)), a.toFixed(2), story.lab.toFixed(2), hintDone, v.trunkOn, v.ticksOn, v.free && [v.inTree, v.died]]);
    if (E.sig.lab === sig) return;
    E.sig.lab = sig;
    if (names.current) E.needSync = true;        // the namer looks again for the words its open card lies on
    if (E.labG) E.labG.remove();
    const lab = g(E.lab, { class: 'ce-dyn' });
    E.labG = lab; E.lead = null;
    lab.setAttribute('opacity', fx(a));
    const steady = g(lab);       // in every state
    const per = g(lab, { opacity: fx(v.free ? 1 : story.lab) });   // the step's own words, faded in as it ends
    const keep = [];             // boxes of the tree's words, which the one leader keeps clear of
    const boxOf = (node) => { try { const b = node.getBBox(); return [b.x, b.x + b.width, b.y, b.y + b.height]; } catch { return null; } };
    const kept = (node) => { const b = boxOf(node); if (b) keep.push(b); return node; };
    // ---- the tree's heading and names (on a tablet, a line lower once the names of a block full of cancer stand under it)
    const nodes = v.nodes, n0 = nodes[0], tab = L.name === 'tablet';
    kept(F.caps(steady, T.head[0], T.head[1] + (tab && v.free && v.cancer ? 11 : 0), 'Family tree', { fill: INK.type2, anchor: T.head[2] }));
    const gloss = {
      1: [sheetWords((v.d1?.size || 0) / (GE.C * GE.R)) + ',', 'still one cell thick'],
      2: ['crowded into a bulge;', 'the membrane holds'],
      3: ['its cells cross the', 'membrane: now a cancer'],
    };
    if (vert) {
      kept(F.text(steady, n0.x, n0.y - n0.r - 9, 'Original cell', 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
      for (let k = 1; k < nodes.length; k++) {
        const nd = nodes[k];
        if (k === sub) kept(F.label(per, { x: nd.x + nd.r + 12, y: nd.y - 3, name: ORD[k], gloss: gloss[k], fill: k >= 2 ? cTx : INK.type }).grp);
        else kept(F.text(steady, nd.x + nd.r + 12, nd.y + 5, ORD[k], 'fk-gloss', { fill: INK.type2 }));
      }
      if (v.later.length) kept(F.text(steady, T.x + T.rS + 13, v.P((v.later[0] + v.later[v.later.length - 1]) / 2, 0)[1] + 5, laterName(v.later.length).join(' '), 'fk-gloss', { fill: INK.type2 }));
    } else {
      // across: each name under its node, pushed right only as far as the one before it needs
      const ny = n0.y + T.rMax + 18;
      kept(F.lines(steady, n0.x - n0.r, ny, ['Original', 'cell'], 'fk-gloss', { fill: INK.type2, lh: 15 }));
      // (in free play the nodes stand closer, and each driver's name in two lines under its own)
      if (v.free) for (let k = 1; k < nodes.length; k++) kept(F.lines(steady, Math.max(nodes[k].x, n0.x - n0.r + 76), ny, ORD[k].split(' '), 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 }));
      if (v.free && v.later.length) kept(F.lines(steady, Math.max(v.P(v.later[0], 0)[0] - 4, nodes[3].x + 27), ny, laterName(v.later.length), 'fk-gloss', { fill: INK.type2, lh: 15 }));
      let end = n0.x - n0.r + 52;
      // on a phone the subject's name and outcome stand as a block midway between the tree's names and the meter (where step 6
      // puts the trunk's or a branch's share), its name in the row coloured only
      const bold = (k) => k === sub && !compact, slot = (k, lines) => F.label(per, { x: 4, y: (ny + 17 + L.h - METER - 10) / 2 + 6 - lines.length * 8.5, name: k ? ORD[k] : 'Original cell', gloss: lines, fill: k >= 2 ? cTx : INK.type }).grp;
      if (compact && step === 1) kept(slot(0, ['the sheet before any driver']));
      for (let k = 1; k < nodes.length && !v.free; k++) {
        const nd = nodes[k], isSub = k === sub, w = ORD[k].length * (bold(k) ? 7.8 : 6.6);
        let cx = Math.max(nd.x, end + 8 + w / 2);
        cx = Math.min(cx, L.w - 4 - w / 2);
        kept(F.text(isSub ? per : steady, cx, ny, ORD[k], bold(k) ? 'fk-name' : 'fk-gloss', { anchor: 'middle', fill: isSub ? (k >= 2 ? cTx : INK.type) : INK.type2 }));
        end = cx + w / 2;
        if (isSub && compact) kept(slot(k, gloss[k]));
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
      } else kept(F.text(steady, cb0.end[0] + 12, v.ty - (T.stub0 + cb0.oMax) / 2 + 5, txt, step === 3 ? 'fk-name' : 'fk-gloss', { fill: step === 3 ? INK.type : INK.type2 }));
      // across, the comb's words stand at its middle, clear of the block's names above it
    }
    // free play: how many driver clones the tree counts and how many of them died out (a clone whose lineage lives on in the
    // cancer is not dead). The run makes more: the rest, most of which die inside the cancer, have no place in the tree
    if (v.free && v.combs.length) {
      const all = plural(v.inTree, 'driver clone'), dead = `${v.died} died out`;
      if (vert) kept(F.label(steady, { x: GE.sum.x, y: GE.sum.y, name: `${all} in this tree`, gloss: [dead], fill: INK.type }).grp);
      else {
        // across, three short lines clear of the branches: level with the comb's middle, and over the trunk's name or a
        // living clone drawn off a later node
        const c0 = v.combs[0], up = Math.max((T.stub0 + c0.oMax) / 2 + 12, v.trunkOn || v.combs.some((q) => q.k) ? 70 : 51);
        kept(F.lines(steady, c0.end[0] + 12, v.ty - up, [all, 'in this tree,', dead], 'fk-gloss', { fill: INK.type2 }));
      }
    }
    // and, by each comb that shows only its first few, how many more there are: at its end, or, across, over its stem
    if (v.free) for (const cb of v.combs) if (cb.more > 0) kept(F.text(steady, cb.end[0] + (vert ? T.rS + 7 : -cb.len), cb.end[1] + (vert ? 5 : -T.rS - 6), `+${cb.more}`, 'fk-gloss', { anchor: vert ? null : 'middle', fill: INK.type2 }));
    // ---- the trunk's name, its marks keyed, the branch letters
    if (v.trunkOn) {
      const brSel = v.pick?.type === 'branch';
      // (across, clear of a living clone that stands off the 1st driver)
      const aside = !vert && v.free && v.combs.some((q) => q.k === 1);
      const mid = vert ? [nodes[0].x - 16, (nodes[1].y + nodes[2].y) / 2 + 5] : aside ? [(nodes[2].x + nodes[2].r + nodes[3].x - nodes[3].r) / 2, nodes[0].y - 17] : [(nodes[1].x + nodes[2].x) / 2, nodes[0].y - 14];
      kept(F.text(steady, mid[0], mid[1], 'Trunk', brSel ? 'fk-gloss' : 'fk-name', { anchor: vert ? 'end' : 'middle', fill: brSel ? INK.type2 : cTx }));
      if (v.ticksOn) {
        // a diamond is a driver, a tick a passenger (the key stands off a branch's tip that hangs down beside it)
        const kg = g(steady, { class: 'ce-key' });
        const beside = vert && v.branchPts.some((b) => b.x < n0.x && b.y + b.r > L.h - 34);
        const [kx, ky] = vert ? [n0.x - (beside ? 40 : 72), L.h - 18] : [n0.x - n0.r, keyY(v)], k2 = [kx + 70, ky];
        diamond(kg, [kx + 4, ky - 4], 4, INK.type, false, vert ? -90 : 0);
        F.text(kg, kx + 14, ky, 'driver', 'fk-gloss', { fill: INK.type2 });
        el('path', { d: `M${fx(k2[0] + 1.5)},${fx(k2[1] - 8)}v7M${fx(k2[0] + 6.5)},${fx(k2[1] - 8)}v7`, stroke: cancerTone('subject').nuc, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, kg);
        F.text(kg, k2[0] + 14, k2[1], 'passengers', 'fk-gloss', { fill: INK.type2 });
        kept(kg);
      }
      // down the stage each letter stands beside its tip; across, where the tips are close, it is the block's own badge, on
      // the rim of its tip
      if (vert) v.branchPts.forEach((b, k) => {
        const on = !brSel || v.pick.k === k, left = b.o < 0;
        kept(F.text(steady, b.x + (left ? -b.r - 8 : b.r + 8), b.y + 5, b.letter, on && brSel ? 'fk-name' : 'fk-gloss', { anchor: left ? 'end' : null, fill: on && brSel ? cancerTone('subject', v.slot[k]).text : INK.type2 }));
      });
      else tipBadges(steady, v, keep).forEach(kept);
    }
    // ---- step 3 (desktop): the other first-driver clone still alive, named on the plate above the block
    if (!v.free && step === 3 && v.co && vert) {
      const pts = [];
      for (let i = 0; i < GE.C * GE.R; i++) if (v.co(i)) { const [x, y] = siteXY(i); pts.push([x, y - v.h(i)]); }
      if (pts.length >= 3) {
        const lx = GE.xR + 14, ly = GE.yF - GE.by - 34, A = [lx + 30, ly + 22];
        const tgt = pts.reduce((b, q) => (Math.hypot(q[0] - A[0], q[1] - A[1]) < Math.hypot(b[0] - A[0], b[1] - A[1]) ? q : b));
        const named = g(per, { class: 'fk-label' }), B = [tgt[0] + GE.r * 0.4, tgt[1] - GE.r * 0.4];
        kept(F.lines(named, lx, ly, ['Another clone', 'that survived'], 'fk-gloss', { fill: INK.type2 }));
        F.leader(named, [A, B], { dot: true });
        for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4; keep.push([Math.min(A[0] + (B[0] - A[0]) * t0, A[0] + (B[0] - A[0]) * t1), Math.max(A[0] + (B[0] - A[0]) * t0, A[0] + (B[0] - A[0]) * t1), Math.min(A[1] + (B[1] - A[1]) * t0, A[1] + (B[1] - A[1]) * t1), Math.max(A[1] + (B[1] - A[1]) * t0, A[1] + (B[1] - A[1]) * t1)]); }
      }
    }
    // ---- the one leader, from the subject's node to the subject on the block, clear of the words above
    // on a tablet the readout column stands under the block's right end: the leader keeps out of it too
    const keepL = L.name === 'tablet' ? [...keep, [GE.read.x - 6, L.w, TAB_RY - 16, L.h]] : keep;
    // (on a phone a free run needs none: the letters tie the tree to the block, and the row under it is full of names; nor
    // does step 2, whose patch is the one outlined thing on the sheet, far from its node)
    let plan = compact && (v.free || step === 2) ? null : leaderPlan(v, sub, keepL);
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
      if (!(v.free && crosses)) { E.lead = { grp: g(plan.layer === 'per' ? per : steady), pts: plan.pts }; F.leader(E.lead.grp, plan.pts); }
    }
    if (v.trunkOn) letterBadges(steady, v);
    // ---- step 3: a clone that died out, its last cell shed (on phones its card says it)
    if (!v.free && step === 3 && E.shedPt && !compact) {
      const [sx, sy, sr] = E.shedPt;
      const capsEnd = GE.xL + GE.bx + 2 + (vert ? 258 : 234), yTop = GE.yF - GE.by;
      const lx = Math.max(capsEnd + 18, sx + 30);
      const via = sx < capsEnd + 6 ? [[capsEnd + 6, yTop + 4]] : null;
      // (on desktop in three short lines, clear of the other clone's name; on a tablet in two, under the stage's tags)
      F.label(per, { x: lx, y: yTop - (vert ? 60 : 40), name: 'Died out', gloss: vert ? ['its last cell was shed,', 'and a neighbor’s daughter', 'took its place'] : ['its last cell was shed, and', 'a neighbor’s daughter took its place'], fill: INK.type, to: [[sx + sr * 0.5, sy - sr * 0.85]], via });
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
      // its letter stands on its cells and joins the two: a leader, which would cross the other limbs, only where it has
      // too few cells to carry one
      if (v.S.occList.reduce((n, i) => n + (v.S.drv[i] >= 3 && v.inCancer(i) && v.S.memb[i] === v.pick.k ? 1 : 0), 0) >= LETTERED) return null;
      const b = v.branchPts[v.pick.k];
      from = [b.x, b.y - b.r - 4];
      via = vert ? [b.x, nodes[3].y + nodes[3].r + 14] : null;
      layer = 'steady';
      let deep = 0; for (let i = NE; i < v.m.N; i++) if (v.S.occ[i] && v.subj(i)) deep++;
      kind = deep >= 3 ? 'mass' : 'outline';
    }
    if (!from) return null;
    let cands = [];
    if (kind === 'outline') {
      cands = [...(E.cpts || [])];
      // from a tree under the block: the foot of the clone's own cells at the cut edge, if it reaches that
      if (!vert) for (let c = 0; c < GE.C; c++) { const i = (GE.R - 1) * GE.C + c; if (v.S.drv[i] < 3 && v.subj(i)) cands.push([siteXY(i)[0], GE.yM - GE.mem / 2 - 5]); }
      cands.sort((p, q) => Math.hypot(p[0] - from[0], p[1] - from[1]) - Math.hypot(q[0] - from[0], q[1] - from[1]));
    } else {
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
    if (kind === 'outline') blockers.push(...(E.strays || []));   // (nor the clone's own cells that have strayed from its patch)
    if (kind === 'outline' && !vert) blockers.push(...(E.vessel || []));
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
    // or, from a tree under the block, up through a point just below it
    if (!t && !vert && !via) for (const c of cands.slice(0, 40)) {
      const p = [c[0] - 0.14 * (c[0] - from[0]), GE.yB + 16];
      if (clear(p) && !keep.some((q) => segBox(p, c, q, 3)) && !blockers.some(([x, y, r]) => segDist(p, c, [x, y]) < r)) return { pts: [from, p, c], layer };
    }
    t = t || cands[0];
    return { pts: via ? [from, via, t] : [from, t], layer };
  }
  /** across, the key line (driver, passengers) goes under the tree's names */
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
  /** a branch's letter on a disc in its deep tone, paler while a branch it does not belong to is picked (a picked branch's
   *  own branches are lit with it) */
  function letterBadge(p, v, k, x, y, r = 9.5) {
    const tn = cancerTone('subject', v.slot[k]), brSel = v.pick?.type === 'branch';
    let up = k; while (brSel && up >= 0 && up !== v.pick.k) up = v.cancer.branches[up].parent;
    const grp = g(p, { class: 'fk-badge' });
    el('circle', { cx: fx(x), cy: fx(y), r, fill: brSel && up < 0 ? mix(tn.line, INK.plate, 0.5) : tn.line, stroke: INK.paper, 'stroke-width': 1.4 }, grp);
    F.text(grp, x, y + 4.3, v.cancer.branches[k].letter, 'fk-key', { anchor: 'middle', fill: INK.white });
    return grp;
  }
  /** the branch letters on the tips of a tree across: each badge laps over its own tip's rim, on the first side where it
   *  clears the limbs, the other tips and badges, the tree's words (keep) and the stage's edge or the readouts */
  function tipBadges(p, v, keep) {
    const R = 8, xMax = (L.name === 'compact' ? L.w : GE.read.x - 6) - R, set = [];
    const limbs = v.branchPts.map((b) => { const bz = branchWay(v, b); return Array.from({ length: 21 }, (_, i) => bz(i / 20)); });
    return v.branchPts.map((b, k) => {
      const at = (a) => F.polar(b.x, b.y, b.r + R - 5, a);
      const hidden = ([x, y]) => Math.max(0, x - xMax) * 9
        + limbs.flat().reduce((s, q) => s + Math.max(0, R + 3 - Math.hypot(x - q[0], y - q[1])), 0)
        + v.branchPts.reduce((s, q) => s + (q === b ? 0 : 3 * Math.max(0, R + 2 + q.r - Math.hypot(x - q.x, y - q.y))), 0)
        + set.reduce((s, q) => s + 3 * Math.max(0, 2 * R + 3 - Math.hypot(x - q[0], y - q[1])), 0)
        + keep.reduce((s, [x0, x1, y0, y1]) => s + 3 * Math.max(0, R + 1 - Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1))), 0);
      const sides = [-40, 40, -140, 140, -90, 90].map(at), c = sides.find((q) => hidden(q) < 0.01) || sides.reduce((m, q) => (hidden(q) < hidden(m) ? q : m));
      set.push(c);
      const grp = letterBadge(p, v, k, c[0], c[1], R);
      grp.setAttribute('pointer-events', 'none');   // a tap on it goes to the tip's button under it
      return grp;
    });
  }
  /** the branch letters on their territories: a badge on the cell nearest the middle of each branch's cells */
  function letterBadges(p, v) {
    if (!v.cancer || !v.branchesOn) return;
    const S = v.S, NE = GE.C * GE.R, set = [];
    v.cancer.branches.forEach((b, k) => {
      let sx = 0, sy = 0, n = 0;
      const pts = [];
      for (const i of S.occList) {
        if (S.drv[i] < 3 || !v.inCancer(i) || S.memb[i] !== k) continue;
        let [x, y] = siteXY(i);
        if (i < NE) y -= v.h(i);
        pts.push([x, y]); sx += x; sy += y; n++;
      }
      if (n < LETTERED) return;
      const mx = sx / n, my = sy / n;
      // (two clones that grow through one another have one middle: a letter keeps clear of those set before it)
      const cost = (w) => Math.hypot(w[0] - mx, w[1] - my) + 6 * set.reduce((s, q) => Math.max(s, 46 - Math.hypot(w[0] - q[0], w[1] - q[1])), 0);
      const c = pts.reduce((q, w) => (cost(w) < cost(q) ? w : q));
      set.push(c);
      letterBadge(p, v, k, c[0], c[1]);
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
    const sig = JSON.stringify([word, fx(Q.w * Math.min(1, v.f)), shareOn, share, share && (share.k >= 0 ? branchText(v, share.k) : `${trunkText(v)} ${trunkMut(v).founder}`), v.cancer ? [v.cancer.size, v.cancer.branches.map((b) => b.size)] : 0, v.slot, runsKey, tallyOn, a.toFixed(2), hintDone, v.step, L.name]);
    if (E.sig.read === sig) return;
    E.sig.read = sig;
    E.read.replaceChildren();
    E.read.setAttribute('opacity', fx(a));
    const p = g(E.read);
    // where each block goes: the right-hand column on desktop and tablets, stacked under the tree on phones. On a
    // phone the meter stands at the foot of the stage in every step, and the trunk's or a branch's share, the hint
    // or the tally midway between it and the tree. A share replaces the tally while it is shown.
    let ry, sy, ty;
    if (compact) { ry = L.h - METER; ty = GE.tree.y + GE.tree.rMax + 82; }
    else if (L.name === 'tablet') { ry = TAB_RY; ty = 613; sy = 611; }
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
        // all of them were in the cell that founded the cancer, unless some have swept through it since
        const founder = !b && trunkMut(v).founder, other = secondCancer(v);
        if (!b) { F.text(sg, sx, 34 + dy, founder ? 'inherited from the founding cell' : 'shared by every cancer cell', 'fk-gloss', { fill: INK.type2 }); dy += 16; }
        // the trunk's share in words, not a count: in the story's wide grid the cancer has as many cells as its founder has
        // passengers (150), and the two numbers have nothing to do with each other. Where the line above has the words, the count
        const of = other ? 'cells of this cancer' : 'cancer cells';
        const inW = b ? `in ${b.size} of the ${v.cancer.size} ${of}` : founder ? `in every ${other ? 'cell of this cancer' : 'cancer cell'}` : `in all ${v.cancer.size} ${of}`;
        // on a phone the trunk's count stands beside a shorter bar
        const beside = compact && !b && !other, bw = beside ? 150 : GE.share.w;
        shareBar(sg, { x: sx, y: 28 + dy, w: bw, part: share.part, whole: v.cancer.size, tone: b ? tn : F.ROLE.plum, hatch: b ? F.CLONE[v.slot[share.k]].hatch : null });
        if (beside) { F.text(sg, sx + bw + 8, 37 + dy, inW, 'fk-gloss', { fill: INK.type2 }); end = 38 + dy; }
        else { F.text(sg, sx, 58 + dy, inW, 'fk-gloss', { fill: INK.type2 }); end = 58 + dy; }
      } else if (!v.free && hintDone < 2) {
        F.text(sg, sx, 10, hintDone >= 1 ? 'Now tap a branch' : 'Tap the trunk', 'fk-name', { fill: cTx });
        F.text(sg, sx, 28, hintDone >= 1 ? 'its mutations are in only some cells' : 'then a branch', 'fk-gloss', { fill: INK.type2 });
        end = 28;
      }
      if (compact) sy = (keyY(v) + 4 + ry - 10 - (end - 11)) / 2 + 1;
      sg.setAttribute('transform', `translate(0 ${fx(sy)})`);
    }
    // the model's readout: a word and a meter filled to the share it names; the measured range on a strip of its
    // own below it, to the same scale, with its source (rule 19: never on the model's meter)
    const W = Q.w;
    // (on a phone the word stands at the end of the heading's line)
    F.caps(p, Q.x, ry, 'Cells with a driver', { fill: INK.type2 });
    F.text(p, compact ? Q.x + W : Q.x, compact ? ry : ry + 22, word, 'fk-name', { fill: INK.type, anchor: compact ? 'end' : null });
    const mg = E.W.meter.inner, by = compact ? ry + 10 : ry + 32;
    mg.replaceChildren();
    showW(E.W.meter, true, a);
    el('rect', { x: Q.x, y: by, width: W, height: 7, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, mg);
    const R = F.ROLE.plum;
    if (v.f > 0) el('rect', { x: Q.x, y: by, width: fx(Math.max(1.5, W * Math.min(1, v.f))), height: 7, fill: R.lit, stroke: R.line, 'stroke-width': 1 }, mg);
    F.text(p, Q.x, by + 22, 'in this model, not measured', 'fk-note', { fill: INK.type3 });
    const mm = E.W.measured.inner;
    mm.replaceChildren();
    showW(E.W.measured, true, a);
    // (that lining is not this one: it is many cells thick)
    const tight = compact || L.name === 'tablet', my = by + (tight ? 43 : 50), sk = my + 22;
    F.lines(mm, Q.x, my, ['Measured in another lining', '(normal eyelid skin): 18–32%'], 'fk-gloss', { fill: INK.type2 });
    el('rect', { x: Q.x, y: sk, width: W, height: 5, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, mm);
    el('rect', { x: fx(Q.x + W * 0.18), y: sk, width: fx(W * 0.14), height: 5, fill: MEASURED, stroke: INK.type3, 'stroke-width': 1 }, mm);
    F.note(mm, Q.x, sk + (tight ? 21 : 23), 'Martincorena et al., Science 2015');
    E.needSync = true;
    // free play: a tile per run, filled when it made a cancer
    if (tallyOn && !share) {
      const tx = Q.x;
      F.caps(p, tx, ty, 'Cancer by year 80', { fill: INK.type2 });
      // phones and tablets: each row's tiles and words on one line
      const inline = compact || L.name === 'tablet', maxT = compact ? 6 : inline ? 4 : 12;
      // what the model counts: a growth above the membrane is drawn in the cancer's colours and is not yet one
      const note = compact ? ['cells across the membrane, in this model; not a lifetime risk'] : ['counted once cells cross the membrane;', 'in this model, not a lifetime risk'], dn = (note.length - 1) * 15;
      F.lines(p, tx, ty + (inline ? 16 : 17), note, 'fk-note', { fill: INK.type3, lh: 15 });
      [['faulty', 'Faulty repair'], ['normal', 'Normal repair']].forEach(([k, name], j) => {
        const list = runs[k], y = ty + dn + (inline ? 26 + j * 20 : 28 + j * 42), n = list.length, yes = list.filter(Boolean).length;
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
  return { destroy() { loop.pause(); names.hide(); E?.washes?.cancel(); ahead?.cancel(); cr?.destroy(); } };
}
