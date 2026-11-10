// ch05-exhaustion · Figure 5.4 "Exhaustion and the stem-like reserve", on the Focus kit (assets/js/focus/).
//
// One map of one CD8 clone's response: the lymph node (where the stem-like reserve lives) → its
// hilum → the infected tissue or tumour, and the day 0–60 chart on the plate below. A DETERMINISTIC
// KEYFRAMED model (FIGURE-AUDIT §2A): every curve, cell, mark, label and readout is a pure function
// of (scenario, day, cut, reveal), so Back, dot jumps and reduced motion land on identical frames.
//   Step 1  acute: expansion, clearance, contraction to a few memory cells (day 60).
//   Step 2  chronic: function falls, PD-1 and its brake chip accumulate (day 20); the reserve is
//           already drawn in the node (resting cells with one PD-1), not yet named.
//   Step 3  TOX marks every exhausted-family cell; the padlock "TCF1 lost" marks the terminal cells,
//           mostly in the tissue, and the node's cells show TCF1 (day 27).
//   Step 4  the reserve is named "stem-like (progenitor)"; one stem-like cell divides: one daughter
//           stays (it keeps TCF1), the other loses TCF1 and leaves for the tissue (day 35).
//   Step 5  the PD-1 brake is released (every chip goes 'off'): the reserve divides, a wave of
//           new TOX+ effector-like cells reaches the tissue and kills; terminal cells barely change
//           (day 45). The release lasts until day 50; by day 60 the cells re-exhaust.
//   Free (after step 5, §4 rule 21): Acute | Chronic, Play/Pause, Replay, "Release the PD-1 brake"
//   and, once used, "Remove the stem-like reserve, then try again". Play advances the day on
//   ctx.loop (8 days/s); under reduced motion it steps through the keyframes as still snapshots.
//
// Staging (the value rule): each state's subject is the cell kind its step is about, drawn at
// subject emphasis; the others recede to context. The losing-function cells lead until about day
// 22, then the terminal cells, then (once named) the stem-like reserve; the release's new cells
// always lead; with the reserve removed the terminal cells lead again. Kinds whose emphasis changes
// (stem-like, losing function, terminal) are drawn at both emphases and cross-fade. Each mark is
// named beside the mark itself, on one representative cell, for as long as it shows; each kind's
// name says what it can still do (as its card's four functions), and with the brake released the
// names count the new cells (from the reserve: many; from terminal cells: barely any; none).
//
// Cells match ch08-two-brakes, which reuses this figure's vocabulary: a stem-like cell is the kit's
// resting killer with one PD-1 pin, a terminal cell its exhausted killer (eight PD-1 pins). The marks
// are the kit's: TOX (F.toxMark) as paper squares on the chromatin, TCF1 (F.tcf1Mark) as a paper
// diamond on it, the padlock (F.lockMark) beside the cell, and the PD-1 brake chip ('on' / 'off').
// The chart is shared/chart.js on the plate. Captions are the draft's steps
// (content/drafts/05-t-cells.md), through the site stepper. Hover, tap or keyboard names any cell
// (F.namer; Tab starts at the T cells).
import * as F from '../focus/index.js';
import { scale as ckScale, chartRoot, axis as ckAxis, line as ckLine, pathD, band as ckBand, cursor as ckCursor, directLabel } from './shared/chart.js';

const ID = 'ch05-exhaustion';
const { g, el, polar, INK, ROLE } = F;

const LAYOUTS = { desktop: { w: 1152, h: 736 }, tablet: { w: 600, h: 928 }, compact: { w: 328, h: 1036 } };

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const r2 = (v) => Math.round(v * 100) / 100;
const T8 = (e = 'subject') => F.tone('cd8', e).text;
const CHRONIC = new Set(['chronic', 'release', 'noreserve']);

// ================================================================== the model (keyframes, days)
// Relative levels 0–1, illustrative (the draft's spec). "Function per cell" starts at day 6, when
// the responding cells become effectors (naive cells do not kill). The release blocks PD-1 from
// day 35 until day 50; then the brake returns and the new cells re-exhaust (Pauken et al. 2016).
const BASE_A = [[0, 0.1], [6, 1], [10, 0.9], [20, 0.8], [35, 0.8]];
const BASE_T = [[0, 0.05], [6, 0.5], [10, 0.9], [20, 0.6], [35, 0.5]];
const BASE_F = [[6, 1], [10, 0.8], [20, 0.5], [35, 0.3]];
const CURVE = {
  acute: { A: [[0, 0.1], [6, 1], [10, 0.2], [14, 0], [60, 0]], T: [[0, 0.05], [6, 0.5], [10, 1], [14, 0.8], [30, 0.1], [60, 0.1]], F: [[6, 1], [60, 1]] },
  chronic: { A: [...BASE_A, [60, 0.8]], T: [...BASE_T, [60, 0.5]], F: [...BASE_F, [60, 0.3]] },
  release: { A: [...BASE_A, [45, 0.4], [50, 0.42], [60, 0.6]], T: [...BASE_T, [40, 0.72], [45, 0.9], [50, 0.84], [60, 0.6]], F: [...BASE_F, [45, 0.6], [50, 0.56], [60, 0.35]] },
  noreserve: { A: [...BASE_A, [45, 0.76], [60, 0.8]], T: [...BASE_T, [42, 0.56], [48, 0.52], [60, 0.42]], F: [...BASE_F, [42, 0.36], [50, 0.31], [60, 0.3]] },
};
// the days Play stops on under reduced motion (the keyframes of the figure on main)
const SNAP = { acute: [0, 6, 10, 14, 30, 60], chronic: [0, 6, 10, 20, 35, 60], release: [0, 6, 10, 20, 35, 40, 45, 60], noreserve: [0, 6, 10, 20, 35, 40, 45, 60] };
// population words per compartment [node, tissue]
const POP0 = [[0, [0.06, 0]], [6, [0.55, 0.35]]];
const POPC = [...POP0, [10, [0.75, 0.9]], [20, [0.4, 0.6]], [35, [0.24, 0.5]]];
const POP = {
  acute: [...POP0, [10, [0.8, 1]], [14, [0.65, 0.8]], [30, [0.14, 0.12]], [60, [0.14, 0.12]]],
  chronic: [...POPC, [60, [0.24, 0.5]]],
  release: [...POPC, [40, [0.78, 0.56]], [45, [0.5, 0.92]], [60, [0.24, 0.66]]],
  noreserve: [...POPC.slice(0, -1), [35, [0.24, 0.5]], [36.5, [0.03, 0.5]], [45, [0.03, 0.52]], [60, [0.02, 0.4]]],
};
const popWord = (p) => (p < 0.03 ? 'none' : p < 0.2 ? 'few' : p < 0.55 ? 'some' : 'many');
// the keyboard's order (F.namer order): T-cell kinds first, the one each step introduces leading
const TAB = ['new', 'div', 'naive', 'eff', 'mem', 'worn', 'stem', 'term'];

/** a keyframe list [[day, v], ...] at day d, monotone cubic (Fritsch–Carlson; no overshoot); null before its first key */
function sample(keys, d) {
  const n = keys.length;
  if (d < keys[0][0] - 1e-9) return null;
  if (d >= keys[n - 1][0]) return keys[n - 1][1];
  const dx = [], sl = [];
  for (let i = 0; i < n - 1; i++) { dx.push(keys[i + 1][0] - keys[i][0]); sl.push((keys[i + 1][1] - keys[i][1]) / dx[i]); }
  const m = keys.map((_, i) => (i === 0 ? sl[0] : i === n - 1 ? sl[n - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : (sl[i - 1] + sl[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (sl[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / sl[i], b = m[i + 1] / sl[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * sl[i]; m[i + 1] = t * b * sl[i]; }
  }
  let i = 0; while (d > keys[i + 1][0]) i++;
  const t = (d - keys[i][0]) / dx[i], t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * dx[i] * m[i] + (-2 * t3 + 3 * t2) * keys[i + 1][1] + (t3 - t2) * dx[i] * m[i + 1];
}
const popAt = (scen, d) => {
  const k = POP[scen];
  let i = 0; while (i < k.length - 2 && d > k[i + 1][0]) i++;
  const [a, pa] = k[i], [b, pb] = k[i + 1];
  const t = clamp01((d - a) / (b - a));
  return [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)];
};

/** everything the picture reads, at (scenario, day) */
function model(scen, day) {
  const C = CURVE[scen], chronic = CHRONIC.has(scen), rel = scen === 'release' || scen === 'noreserve';
  const A = sample(C.A, day) ?? 0;
  return {
    scen, day, chronic, rel,
    A, T: sample(C.T, day) ?? 0, F: sample(C.F, day),
    dA: (sample(C.A, day + 0.15) ?? 0) - (sample(C.A, Math.max(0, day - 0.15)) ?? 0),
    tox: chronic ? smooth((day - 12) / 6) : 0,          // TOX rises in the second week
    brake: chronic ? smooth((day - 10) / 5) : 0,        // PD-1 piles up as function falls
    block: rel ? smooth((day - 35) / 1.2) * (1 - smooth((day - 50) / 1.2)) : 0,   // PD-1 blocked, days 35–50
    pop: popAt(scen, day),
  };
}

// ------------------------------------------------------------------ the cast: who is where, when
// A slot's schedule is a list of [day, look] (look null: absent). Consecutive looks cross-fade over
// XF days from their day; no boundary sits within XF before a step's end day (20, 27, 35, 45, 60).
const XF = 1.6;
// a dividing cell's radius, as a share of the T-cell radius (the kit's dividing T cell is 2.2 r long)
const DIV_R = 1.4;
function looksAt(segs, d) {
  const out = {};
  for (let i = 0; i < segs.length; i++) {
    const [a, look] = segs[i];
    if (!look) continue;
    const b = i + 1 < segs.length ? segs[i + 1][0] : Infinity;
    const on = a <= 0 ? 1 : clamp01((d - a) / XF);
    const off = b === Infinity ? 1 : 1 - clamp01((d - b) / XF);
    const v = Math.min(on, off);
    if (v > 0) out[look] = Math.max(out[look] || 0, v);
  }
  return out;
}
/** sorted, with repeats of one look merged (a repeat would dip while it cross-faded into itself) */
const norm = (segs) => segs.slice().sort((p, q) => p[0] - q[0]).filter((s, i, a) => i === 0 || s[1] !== a[i - 1][1]);
const sched = (acute, chronic, release = chronic, noreserve = chronic) => ({ acute: norm(acute), chronic: norm(chronic), release: norm(release), noreserve: norm(noreserve) });
// divisions in the node (a stem-like cell pinches in two; at `split` one daughter stays, the other leaves)
const DIV = {
  chronic: [{ a: 31, split: 35.5, b: 38.5 }, { a: 46, split: 50.5, b: 53.5 }],
  release: [{ a: 31, split: 35.5, b: 38.5 }, { a: 41, split: 45.8, b: 48.8 }],
  release2: [{ a: 42, split: 46.8, b: 49.8 }],
};
const divSegs = (list) => list.flatMap((v) => [[v.a, 'div'], [v.split, null]]);
/** the stem-like look, hidden while it divides (the dividing look stands in its place) */
const stemGap = (base, list) => [...base, ...list.flatMap((v) => [[v.a, null], [v.split, 'stem']])];
// terminal differentiation day per tissue slot W0..W2 (null: stays exhausted, not terminal, so
// most tissue cells, not all, end up terminal, and the same two carry the padlock from step 3 on)
const TERM = [25, null, 22];

const N1C = [[3.5, 'eff'], [11.5, 'stem']], N2C = [[4, 'eff'], [12, 'stem']];
const CAST = {
  // node: N0..N2 become the reserve in chronic infection; N2 (as D) and N1 (as D2) divide
  // acute: the effectors contract over two weeks; a few become memory cells
  N0: sched([[0, 'naive'], [3, 'eff'], [22, 'mem']], [[0, 'naive'], [3, 'eff'], [11, 'stem']]),
  N1: sched([[3.5, 'eff'], [15, null]], N1C, stemGap(N1C, DIV.release2)),
  N2: sched([[6, 'eff'], [23.5, 'mem']], stemGap(N2C, DIV.chronic), stemGap(N2C, DIV.release), stemGap(N2C, DIV.chronic.slice(0, 1))),
  N3: sched([[4.5, 'eff'], [14, null]], [[4.5, 'eff'], [13, null]], [[4.5, 'eff'], [13, null], [37, 'new'], [47, null]]),
  D: sched([[3, 'div'], [6, null]], divSegs(DIV.chronic), divSegs(DIV.release), divSegs(DIV.chronic.slice(0, 1))),
  D2: sched([], [], divSegs(DIV.release2), []),
};
// tissue: W0..W2 docked on targets T0..T2 (W1 is the tissue's memory cell in acute infection)
for (let i = 0; i < 3; i++) {
  const ac = [[6 + 0.5 * i, 'eff'], i === 1 ? [23, 'mem'] : [[14, 0, 17][i], null]];
  const ch = [[6 + 0.5 * i, 'eff'], [12 + 0.6 * i, 'worn'], ...(TERM[i] ? [[TERM[i], 'term']] : [])];
  CAST[`W${i}`] = sched(ac, ch);
}
// the release wave: three new effector-like cells travel from the node to targets; after day 50
// (the brake returns) they wear out again
const WAVE = [{ t0: 35.5, from: 'Db' }, { t0: 37, from: 'N3' }, { t0: 39, from: 'Db' }];
const TRAVEL = 3;
WAVE.forEach((w, i) => { CAST[`V${i}`] = sched([], [], [[w.t0, 'new'], [52 + i, 'worn'], [56 + i * 0.6, 'term']], []); });
// kinds drawn at both emphases (their subject weight changes with the step)
const DUAL = new Set(['stem', 'worn', 'term']);

// ================================================================== geometry per layout
// Positions in layout units. Cells: T-cell radius rT, target radius rC. Docked cells sit on a target
// at an angle (deg). arrow: the route's points after the hilum. chars: where glosses wrap.
// W2 is the representative tissue cell: its marks are named in a column beside it for as long as
// each mark shows (padlock, TOX, the brake chip on or released), and the type label (losing function,
// terminally exhausted) names it and says what it can still do; N0's TCF1 is named in the node.
// Label specs: { x, y, anchor, to: [slot, deg] } (a leader to the cell's edge) or { mark: 'chip' |
// 'off' | 'lock' | 'tox' | 'tcf1', slot = 'W2', look } (to that mark), with optional gloss lines.
const DESK = {
  rT: 36, rC: 46, hud: [24, 36], tags: [1128, 32, 20], chars: 30,
  node: { cx: 226, cy: 290, rx: 204, ry: 192, hilum: 0, follicles: [-120, -60, 25], fr: 0.08 },
  nodeCaps: [226, 132],
  N: { N0: [160, 222], N1: [116, 350], N2: [252, 306], N3: [352, 218] },
  divAng: { D: -14, D2: 24 },
  arrow: [[540, 290]],
  tissue: { x: 552, y: 80, w: 576, h: 408 },
  tissueCaps: [572, 110],
  T: [[712, 206], [1000, 190], [828, 404], [1060, 410]],
  th: [0.05, 0.3, 0.72, 0.55],
  W: [200, 0, 200],
  // W2's marks: the padlock above it, the brake chip below left (their names stack on the left)
  Wout: [null, null, 190],
  V: [[3, 200], [1, 170], [0, 30]],
  mig: [1086, 300],
  pop: [[226, 512, 'middle'], [1128, 512, 'end']],
  chart: { x: 24, y: 532, w: 1104, h: 190, compact: false },
  labels: {
    mem: { x: 136, y: 420, to: ['N2', 140] },
    cleared: { x: 572, y: 466 },
    stem: { x: 136, y: 420, to: ['N1', 100] },
    stays: { dy: 36 },
    removed: { x: 226, y: 330, anchor: 'middle' },
    tcf1: { x: 36, y: 232, mark: 'tcf1', slot: 'N0', look: 'stem' },
    newc: { x: 790, y: 110, to: ['V2', -90] },
    // the type label in the tissue's centre, the mark names in a column left of W2
    type: { x: 868, y: 268, to: ['W2', -40] },
    lock: { x: 680, y: 346, anchor: 'end', mark: 'lock', look: 'term' },
    tox: { x: 680, y: 386, anchor: 'end', mark: 'tox', look: 'worn' },
    chip: { x: 680, y: 446, anchor: 'end' },
  },
};
// tablet: the node above the tissue (each gets the full width), the tissue arranged as on desktop
const TABLET = {
  rT: 24, rC: 32, hud: [16, 32], tags: [584, 28, 19], chars: 27,
  node: { cx: 300, cy: 190, rx: 220, ry: 116, hilum: 90, follicles: [-120, -60, 165, 15], fr: 0.1 },
  nodeCaps: [300, 106],
  N: { N0: [210, 160], N1: [170, 234], N2: [312, 216], N3: [424, 162] },
  divAng: { D: -14, D2: 20 },
  arrow: [[300, 374]],
  tissue: { x: 16, y: 382, w: 568, h: 290 },
  tissueCaps: [568, 408, 'end'],
  T: [[150, 462], [520, 446], [300, 588], [540, 596]],
  th: [0.05, 0.3, 0.72, 0.55],
  W: [200, 60, 200],
  Wout: [null, null, 190],
  // the new cell on T0 docks to its right, clear of W2's padlock
  V: [[3, 200], [1, 120], [0, 350]],
  mig: [420, 536],
  pop: [[584, 344, 'end'], [584, 696, 'end']],
  chart: { x: 16, y: 716, w: 568, h: 196, compact: false, mid: true },
  labels: {
    mem: { x: 40, y: 340, to: ['N2', 120] },
    cleared: { x: 32, y: 652 },
    stem: { x: 40, y: 340, to: ['N1', 100] },
    stays: { dy: 30 },
    removed: { x: 300, y: 208, anchor: 'middle' },
    tcf1: { x: 110, y: 166, mark: 'tcf1', slot: 'N0', look: 'stem' },
    newc: { x: 340, y: 630, to: ['V0', 120] },
    type: { x: 300, y: 436, to: ['W2', -60] },
    lock: { x: 204, y: 532, anchor: 'end', mark: 'lock', look: 'term' },
    tox: { x: 204, y: 572, anchor: 'end', mark: 'tox', look: 'worn' },
    chip: { x: 204, y: 630, anchor: 'end' },
  },
};
// phone: the node above the tissue, the route down the plate's right edge, the chart below; every
// tissue name stacks in one column left of W2 (top to bottom as their targets), the new cells' name
// at its foot
const COMPACT = {
  rT: 21, rC: 28, hud: [16, 30], tags: [312, 26, 18], chars: 26,
  node: { cx: 152, cy: 168, rx: 136, ry: 98, hilum: 0, follicles: [-150, 60], fr: 0.12 },
  nodeCaps: [140, 100],
  N: { N0: [116, 152], N1: [84, 226], N2: [176, 208], N3: [238, 150] },
  divAng: { D: -12, D2: 20 },
  arrow: [[306, 168], [306, 332]],
  route: [[292, 184], [292, 256]],
  tissue: { x: 16, y: 340, w: 296, h: 472 },
  tissueCaps: [32, 368],
  T: [[96, 424], [250, 404], [262, 560], [272, 700]],
  th: [0.05, 0.3, 0.72, 0.55],
  W: [200, 60, 200],
  // W2's padlock up left, its chips below (the names' leaders come from the left)
  Wout: [null, null, 150],
  V: [[3, 200], [1, 150], [0, 30]],
  mig: [282, 500],
  pop: [[290, 294, 'end'], [312, 836, 'end']],
  chart: { x: 16, y: 852, w: 296, h: 176, compact: true },
  labels: {
    mem: { x: 16, y: 294, to: ['N2', 110], chars: 27 },
    cleared: { x: 32, y: 760 },
    stem: { x: 16, y: 294, to: ['N1', 100], chars: 27 },
    stays: { dy: 27 },
    removed: { x: 152, y: 196, anchor: 'middle' },
    tcf1: { x: 20, y: 160, mark: 'tcf1', slot: 'N0', look: 'stem' },
    newc: { x: 176, y: 764, anchor: 'end', to: ['V0', 130] },
    lock: { x: 176, y: 500, anchor: 'end', mark: 'lock', look: 'term' },
    tox: { x: 176, y: 548, anchor: 'end', mark: 'tox', look: 'worn', gloss: ['in every cell of the', 'exhausted family'] },
    type: { x: 176, y: 616, anchor: 'end', to: ['W2', 150] },
    chip: { x: 176, y: 698, anchor: 'end' },
  },
};
const GEOM = { desktop: DESK, tablet: TABLET, compact: COMPACT };

// ================================================================== words
const FN = ['Proliferate', 'IL-2', 'TNF/IFN-γ', 'Kill'];
const WORD = { yes: 'yes', partial: 'partly', no: 'no' };
const fnLines = (f) => [`${FN[0]}: ${WORD[f[0]]} · ${FN[1]}: ${WORD[f[1]]}`, `${FN[2]}: ${WORD[f[2]]} · ${FN[3]}: ${WORD[f[3]]}`];
// abilities fade in the order of Wherry et al., J Virol 2003: proliferation, IL-2 and killing first,
// then TNF; IFN-γ lasts longest (one threshold per function, in FN order)
const byFn = (fn) => [0.8, 0.7, 0.3, 0.6].map((t) => (fn >= t ? 'yes' : fn >= t - 0.25 ? 'partial' : 'no'));
const FUN = {
  eff: ['yes', 'yes', 'yes', 'yes'], mem: ['yes', 'yes', 'yes', 'yes'],
  worn: byFn(0.5), exh: byFn(0.4), term: ['no', 'no', 'partial', 'partial'],
  stem: ['yes', 'partial', 'partial', 'no'], new: ['partial', 'partial', 'yes', 'yes'],
};
// card names: the accessible names match the figure on main (compare pairs states by them)
const CARD = {
  naive: { name: 'Naive killer T cell', gloss: ['Has not met the virus yet. When a dendritic', 'cell in the lymph node presents a viral', 'peptide that fits its receptor, it divides.'] },
  eff: { name: 'Effector killer T cell', gloss: ['Fully functional against the virus.', ...fnLines(FUN.eff)] },
  mem: { name: 'Memory T cell', gloss: ['Long-lived; few inhibitory receptors.', ...fnLines(FUN.mem)] },
  stem: { name: 'Stem-like (progenitor) exhausted cell', gloss: ['TCF1 kept, TOX+, some PD-1; renews itself.', ...fnLines(FUN.stem)] },
  // the same cells before step 4 names them (TCF1 and TOX join the gloss as their marks appear)
  node: { name: 'Killer T cell in the lymph node', gloss: (tcf1, tox) => [`${tcf1 ? 'TCF1 kept, ' : ''}${tox ? 'TOX+, ' : ''}${tcf1 || tox ? 'some' : 'Some'} PD-1; still divides.`, ...fnLines(FUN.stem)] },
  term: { name: 'Terminally exhausted cell', gloss: ['TCF1 lost; PD-1, TIM-3, LAG-3 high.', ...fnLines(FUN.term)] },
  div: { name: 'Stem-like cell dividing', gloss: ['One daughter stays in the reserve;', 'the other loses TCF1 and leaves', 'as an effector-like cell.'] },
  // acute infection: the clone's first divisions (clonal expansion)
  divA: { name: 'Killer T cell dividing', gloss: ['Activated by a dendritic cell, it divides', 'again and again (clonal expansion).'] },
  new: { name: 'New effector-like cell', gloss: ['From the reserve; TOX+, it wears out again.', ...fnLines(FUN.new)] },
  inf: { name: 'Infected cell', gloss: ['Shows viral peptides on MHC I (in a', 'tumor: a cancer cell with tumor peptides).'] },
  apo: { name: 'Killed infected cell', gloss: ['Killed by a T cell: it dies by apoptosis.'] },
  healthy: { name: 'Healthy cell', gloss: ['The infection is cleared here.'] },
};

// ================================================================== local parts
// Drawn in the kit's grammar (solid, ROLE, tone(), the value rule).

/** the infected tissue / tumour patch: a pale sand wash (ground; its name sits on it) */
function tissueField(p, { x, y, w, h }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, rx: 18, fill: F.mix(F.tone('healthy', 'faint').wash, INK.plate, 0.25), 'data-fk-ground': '' }, grp);
  return grp;
}
/** a seek-safe tween of fn(p), p 0 → 1: the proxy's setter calls fn on every render, suppressed-event seeks included */
function drive(tl, fn, { duration = 1, ease = 'none', pos } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; fn(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration: Math.max(0.001, duration), ease, immediateRender: false }, pos);
}

const CSS = `
[data-figure="${ID}"] .ex-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .ex-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .ex-labels { transition: none; } }
[data-figure="${ID}"] .ex-free { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; width: 100%; }
[data-figure="${ID}"] .ex-free[hidden], [data-figure="${ID}"] .ex-free [hidden] { display: none; }
[data-figure="${ID}"].is-compact .ex-free .btn { flex: 1 1 100%; justify-content: center; white-space: normal; text-align: center; height: auto; min-height: 44px; }
[data-figure="${ID}"].is-compact .ex-free .segmented, [data-figure="${ID}"].is-compact .ex-free .segmented__track { width: 100%; }
[data-figure="${ID}"].is-compact .ex-free .segmented__opt { flex: 1 1 0; justify-content: center; }
`;

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-css`)) document.head.append(ctx.h('style', { id: `${ID}-css`, text: CSS }));

  let E = null;          // what draw() drew for the current layout
  let stepper = null;
  // labels step back while a name card is open (their leaders would cross it); Tab starts at the T
  // cells (the subject in every step: the newest kind first), the infected cells after them
  const names = F.namer(ctx, { chars: 44, order: TAB, onChange: (rec) => E?.labs.classList.toggle('is-off', !!rec) });

  // ---------------------------------------------------------------- attribute cache (render runs every frame in free play)
  const setA = (node, name, v) => {
    if (!node) return;
    const s = typeof v === 'number' ? String(r2(v)) : v;
    const c = node.__a || (node.__a = {});
    if (c[name] !== s) { c[name] = s; node.setAttribute(name, s); }
  };
  const alpha = (node, v) => {
    if (!node) return;
    const q = Math.round(clamp01(v) * 1000) / 1000;
    if (node.__o !== q) { node.__o = q; F.setAlpha(node, q); }
  };
  const textOf = (node, s) => { if (node && node.textContent !== s) node.textContent = s; };

  // ================================================================ drawing
  function draw(root, L) {
    const G = GEOM[L.name];
    const e = { G, L, slots: {}, targets: [], labels: {}, movers: {} };
    const back = g(root), scene = g(root), read = g(root), chartG = g(root);
    const labs = g(root, { class: 'ex-labels', style: 'pointer-events:none' });
    e.root = root; e.scene = scene; e.labs = labs;
    const art = g(scene), tgtL = g(art), cellL = g(art), moveL = g(art);

    // places: the node, the route out through its hilum, the tissue
    const N = G.node;
    e.node = F.lymphNode(back, { cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: N.hilum, emph: 'context', follicles: N.follicles, fr: N.fr });
    F.caps(back, G.nodeCaps[0], G.nodeCaps[1], 'Lymph node', { anchor: 'middle', fill: F.tone('lymph').text });
    tissueField(back, G.tissue);
    // the tissue's name follows the mode: an acute infection has no tumor
    e.tissueCap = {
      acute: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue', { fill: F.tone('healthy').text, anchor: G.tissueCaps[2] }),
      chronic: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue / tumor', { fill: F.tone('healthy').text, anchor: G.tissueCaps[2] }),
    };
    // the route out starts at the hilum (just outside the capsule's indent)
    e.hilumAt = polar(e.node.hilum[0], e.node.hilum[1], 6, N.hilum);
    const route = [e.hilumAt, ...G.arrow];
    F.arrow(back, route, { color: INK.lead, w: 1.4, head: 7 });
    e.arrowBusy = F.arrow(back, route, { color: T8(), w: 2.2, head: 8 });
    alpha(e.arrowBusy, 0);
    // where a leaving cell is shown on its way out: out of the hilum, along the arrow (on phones
    // beside it, inset so the cell stays on the plate: the arrow runs down the plate's edge)
    e.route = G.route ? [e.hilumAt, ...G.route] : route;

    // targets: infected, killed (apoptotic), healthy again (acute)
    const rC = G.rC;
    G.T.forEach(([x, y], i) => {
      const t = { x, y, r: rC, i, looks: {} };
      for (const st of ['infected', 'apoptotic', 'healthy']) {
        const w = g(tgtL);
        F.healthyCell(w, { x, y, r: st === 'apoptotic' ? rC * 0.92 : rC, sides: 6, seed: 4 + i, state: st, mhc: st === 'apoptotic' ? 0 : 7, emph: 'context' });
        const key = st === 'infected' ? 'inf' : st === 'apoptotic' ? 'apo' : 'healthy';
        names.add(w, { kind: key, name: CARD[key].name, gloss: CARD[key].gloss, fill: F.tone('healthy').text });
        alpha(w, 0);
        t.looks[key] = w;
      }
      e.targets.push(t);
    });
    e.tgtSegs = targetSchedules(G);

    // T cells
    const rT = G.rT;
    const looksOf = (id) => {
      const s = new Set();
      for (const segs of Object.values(CAST[id])) for (const [, k] of segs) if (k) s.add(k);
      return [...s];
    };
    for (const id of ['N0', 'N1', 'N2', 'N3']) {
      const [x, y] = G.N[id];
      e.slots[id] = drawSlot(cellL, id, x, y, rT, looksOf(id), { polarity: id === 'N3' ? 0 : -30, out: -5 });
    }
    // dividing cells at N2 (D) and N1 (D2)
    for (const [id, at] of [['D', 'N2'], ['D2', 'N1']]) {
      const [x, y] = G.N[at];
      e.slots[id] = drawSlot(cellL, id, x, y, rT, ['div'], { ang: G.divAng[id] });
    }
    // tissue cells, docked
    for (let i = 0; i < 3; i++) {
      const tg = e.targets[i];
      const a = G.W[i];
      const [x, y] = polar(tg.x, tg.y, tg.r * 0.96 + rT + 4, a);
      e.slots[`W${i}`] = drawSlot(cellL, `W${i}`, x, y, rT, looksOf(`W${i}`), { polarity: a + 180, out: G.Wout?.[i] ?? a });
    }
    // the wave (movers): drawn at the origin, placed each render
    for (let i = 0; i < 3; i++) {
      const [ti, a] = G.V[i];
      const tg = e.targets[ti];
      const dock = polar(tg.x, tg.y, tg.r * 0.96 + rT + 4, a);
      const w = g(moveL);
      const s = drawSlot(w, `V${i}`, 0, 0, rT, looksOf(`V${i}`), { polarity: a + 180, out: a });
      s.wrap = w;
      const from = WAVE[i].from === 'Db' ? null : G.N[WAVE[i].from];
      s.path = (src) => [src, ...e.route, dock];
      s.from = from; s.dock = dock;
      e.movers[`V${i}`] = s;
    }
    // the chronic migrant (one daughter leaving at each chronic division)
    {
      const w = g(moveL);
      const s = drawSlot(w, 'M', 0, 0, rT, ['new'], { polarity: 0 });
      s.wrap = w;
      s.dock = G.mig;
      e.movers.M = s;
    }
    e.divB = (id) => e.slots[id]?.div?.halves?.b;

    // division annotations: "stays" (a short loop under the staying daughter), "leaves" (an arrow on)
    {
      const D = e.slots.D.div.halves, k = G.labels.stays;
      const ann = g(labs);
      const [ax, ay] = [D.a.x, D.a.y + D.a.r + 9];
      const pts = [];
      for (let a = -20; a <= 250; a += 10) pts.push(polar(ax, ay, 8, a));
      F.arrow(ann, pts, { color: T8(), w: 1.4, head: 5 });
      F.text(ann, ax, ay + k.dy - 6, 'stays', 'fk-gloss', { fill: T8(), anchor: 'middle' });
      const ang = G.divAng.D;
      const s0 = polar(D.b.x, D.b.y, D.b.r + 5, ang), s1 = polar(D.b.x, D.b.y, D.b.r + 32, ang);
      F.arrow(ann, [s0, s1], { color: T8(), w: 1.4, head: 6 });
      F.text(ann, s1[0] - 6, s1[1] - 12, 'leaves', 'fk-gloss', { fill: T8(), anchor: 'middle' });
      e.ann = ann;
      alpha(ann, 0);
    }

    // the HUD and the stage tags, in the stage (the kit's clock: the audit reads it)
    {
      const [hx, hy] = G.hud;
      e.hud = F.clock(read, { x: hx, y: hy, value: 'Day 0' });
      const [tx, ty, step] = G.tags;
      F.caps(read, tx, ty, 'Illustrative', { anchor: 'end', fill: INK.type2 });
      F.caps(read, tx, ty + step, 'Time compressed', { anchor: 'end', fill: INK.type2 });
    }
    drawLabels(e);
    drawPop(e, read);
    drawChart(e, chartG);
    return e;
  }

  /** one T-cell slot: every look it can show, drawn once, stacked; each look carries its marks.
   *  A DUAL look is drawn twice, at subject and at context emphasis, inside one named group.
   *  out: the side facing away from its target (marks go there) */
  function drawSlot(p, id, x, y, r, looks, { polarity = -30, ang = 0, out = -5 } = {}) {
    const slot = { id, x, y, r, looks: {}, div: null };
    const seed = 3 + id.charCodeAt(0) + (Number(id.slice(1)) || 0) * 7;
    for (const look of looks) {
      const w = g(p);
      const emphs = DUAL.has(look) ? ['subject', 'context'] : ['subject'];
      const vers = emphs.map((emph) => {
        const q = emphs.length > 1 ? g(w) : w;
        return { grp: q, emph, ...drawLook(q, look, x, y, r, { polarity, ang, out, seed, emph }) };
      });
      if (look === 'worn') {
        names.add(w, {
          kind: 'worn', fill: T8(),
          name: () => (wornIsExhausted() ? 'Exhausted T cell' : 'Killer T cell losing function'),
          gloss: () => (wornIsExhausted() ? ['TOX+: committed to the exhausted family.', ...fnLines(FUN.exh)] : ['The antigen stays: PD-1 piles up.', ...fnLines(FUN.worn)]),
        });
      } else if (look === 'stem') {
        // named "stem-like (progenitor)" only from step 4 (free play: once TOX shows)
        names.add(w, {
          kind: 'stem', fill: T8(),
          name: () => (stemNamed() ? CARD.stem.name : CARD.node.name),
          gloss: () => (stemNamed() ? CARD.stem.gloss : CARD.node.gloss(cur().rv.tcf1 > 0.5, wornIsExhausted())),
        });
      } else if (look === 'div') {
        names.add(w, {
          kind: 'div', fill: T8(),
          name: () => (cur().scen === 'acute' ? CARD.divA.name : CARD.div.name),
          gloss: () => (cur().scen === 'acute' ? CARD.divA.gloss : CARD.div.gloss),
        });
      } else {
        names.add(w, { kind: look, name: CARD[look].name, gloss: CARD[look].gloss, fill: T8() });
      }
      alpha(w, 0);
      slot.looks[look] = { grp: w, vers };
      if (look === 'div') slot.div = vers[0];
    }
    return slot;
  }

  /** a cell's look, and its marks in fixed slots → { cell, tox, tcf1, lock, on, off, halves, at }:
   *  TOX and TCF1 on the chromatin; the brake chip and the padlock just outside the membrane, on the
   *  side away from the target, between PD-1 pins. at: where each mark sits (for its name's leader) */
  function drawLook(p, look, x, y, r, { polarity, ang, out: side, seed, emph }) {
    const out = { at: {} };
    const pinAt = (c, a) => { const [px, py, pa] = c.edge(a); F.pd1Pin(p, { x: px, y: py, ang: pa, len: Math.max(3.5, r * 0.27), r: Math.max(2, r * 0.13) }); };
    // the gap between the kit's PD-1 pins (n of them, from 12°) nearest to angle a
    const gap = (a, n) => { const st = 360 / n, b = 12 + st / 2; return b + st * Math.round((a - b) / st); };
    const cr = Math.max(5.5, r * 0.3);
    const chips = (c, a, o = cr + 2) => {
      const [cx, cy] = c.edge(a, o);
      out.on = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'on' });
      out.off = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'off' });
      out.at.chip = [cx, cy, cr];
    };
    const lock = (c, a) => { const k = Math.max(4.6, r * 0.27); const [lx, ly] = c.edge(a, k + 3); out.lock = F.lockMark(p, { x: lx, y: ly, k }); out.at.lock = [lx, ly + k * 0.2, k * 0.95]; };
    const nucMarks = (c, { tcf1 = false } = {}) => {
      const [nx, ny] = c.at.nucleus;
      out.tox = F.toxMark(p, { x: nx, y: ny, r: c.r });
      out.at.tox = [nx - 0.09 * c.r, ny - 0.14 * c.r, 0.2 * c.r];
      if (tcf1) { out.tcf1 = F.tcf1Mark(p, { x: nx, y: ny, r: c.r }); out.at.tcf1 = [nx + 0.3 * c.r, ny + 0.26 * c.r, Math.max(3.8, c.r * 0.21)]; }
    };
    switch (look) {
      case 'naive': out.cell = F.tCell(p, { x, y, r, kind: 'cd8', state: 'naive', emph: 'subject', granules: false }); break;
      case 'eff': out.cell = F.tCell(p, { x, y, r: r * 0.92, kind: 'cd8', state: 'activated', polarity, emph: 'subject', granules: true }); break;
      case 'mem': out.cell = F.tCell(p, { x, y, r: r * 0.96, kind: 'cd8', state: 'memory', emph: 'subject', granules: true }); break;
      case 'stem': {
        // ch08-two-brakes' stem-like cell: the resting killer with one PD-1 pin (moderate PD-1); no
        // granules (it kills poorly)
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'resting', emph, granules: false });
        pinAt(c, -20);
        out.cell = c;
        nucMarks(c, { tcf1: true });
        chips(c, -64);
        break;
      }
      case 'worn': {
        // losing function: the exhausted look (drained), four PD-1 pins
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'exhausted', emph, pd1: 4, seed });
        out.cell = c;
        nucMarks(c);
        chips(c, gap(side - 50, 4));
        break;
      }
      case 'term': {
        // ch08-two-brakes' terminal cell: the kit's exhausted killer, eight PD-1 pins
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'exhausted', emph, pd1: 8, seed });
        out.cell = c;
        nucMarks(c);
        chips(c, gap(side - 50, 8));
        lock(c, gap(side + 50, 8));
        break;
      }
      case 'new': {
        // a new effector-like cell from the reserve: crawling, granules, TOX (still the exhausted
        // family), two PD-1 pins on its flanks
        const c = F.tCell(p, { x, y, r: r * 0.92, kind: 'cd8', state: 'activated', polarity, emph: 'subject', granules: true });
        pinAt(c, polarity + 100); pinAt(c, polarity - 100);
        out.cell = c;
        nucMarks(c);
        chips(c, polarity + 140);
        break;
      }
      case 'div': {
        // the kit's dividing T cell, pinched along ang: daughter a (toward ang + 180) stays, b leaves
        const c = F.tCell(p, { x, y, r: r * DIV_R, kind: 'cd8', state: 'dividing', ang, emph: 'subject' });
        const [a, b] = c.at.halves;
        out.halves = { a, b };
        // TOX in both daughters (both stay in the exhausted family); TCF1 only in the one that stays
        // (a): the one that leaves (b) loses it and becomes an effector-like cell
        out.tox = g(p);
        for (const h of [a, b]) out.tox.append(F.toxMark(p, { x: h.nuc[0], y: h.nuc[1], r: h.r }));
        out.tcf1 = F.tcf1Mark(p, { x: a.nuc[0], y: a.nuc[1], r: a.r });
        // the brake chip just outside the pinch
        const [cx, cy] = c.edge(ang - 90, cr + 2);
        out.on = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'on' });
        out.off = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'off' });
        out.cell = c;
        break;
      }
      default:
    }
    return out;
  }

  /** each target's schedule from the antigen curve: present while antigen is above its threshold;
   *  when antigen falls below it, the cell is killed (apoptotic), then cleared; in an acute infection
   *  the tissue heals (healthy) once the virus is gone */
  function targetSchedules(G) {
    const out = [];
    G.T.forEach((_, i) => {
      const th = G.th[i], per = {};
      for (const scen of Object.keys(CURVE)) {
        const segs = [];
        let prev = null;
        for (let d = 0; d <= 60.001; d += 0.1) {
          const above = (sample(CURVE[scen].A, d) ?? 0) >= th;
          const t = Math.round(d * 10) / 10;
          if (prev === null) { if (above) segs.push([0, 'inf']); }
          else if (above && !prev) segs.push([t, 'inf']);
          // killed: apoptotic for a few days, then cleared (in an acute infection the tissue heals)
          else if (!above && prev) {
            segs.push([t, 'apo'], [t + 4, null]);
            if (scen === 'acute') segs.push([Math.max(t + 4.5, 15.5 + i * 0.8), 'healthy']);
          }
          prev = above;
        }
        per[scen] = norm(segs);
      }
      out.push(per);
    });
    return out;
  }

  // ---------------------------------------------------------------- labels (drawn hidden; render shows them)
  function drawLabels(e) {
    const { G, labs } = e, Lb = G.labels;
    const tgt = ([id, a], out = 4) => {
      const s = e.slots[id] || e.movers[id];
      const c = s && Object.values(s.looks)[0]?.vers[0].cell;
      if (s?.dock) return polar(s.dock[0], s.dock[1], G.rT + out, a);
      return c ? c.edge(a, out).slice(0, 2) : [s.x, s.y];
    };
    // a mark's rim, on the side facing the label's leader
    // (both emphases of a look are drawn at one place, so either version's marks will do)
    const markTo = (o) => (box) => {
      const v = e.slots[o.slot || 'W2'].looks[o.look].vers[0];
      const [mx, my, mr] = v.at[o.mark === 'off' ? 'chip' : o.mark];
      if (o.mark === 'tox') return [mx, my];
      const sx = box.x1 < mx ? box.x1 : box.x0 > mx ? box.x0 : (box.x0 + box.x1) / 2, sy = box.nameY - 5;
      const a = Math.atan2(sy - my, sx - mx) * 180 / Math.PI;
      return polar(mx, my, mr + 2.5, a);
    };
    /** a label: gloss phrases packed into lines of at most `chars`, then a count line (set by render) */
    e.counts = {};
    const mk = (key, spec, { name, phrases = [], count = null, fill }) => {
      const to = spec.mark ? markTo(spec) : spec.to ? tgt(spec.to) : null;
      const gloss = [...(spec.gloss || pack(phrases, spec.chars || G.chars)), ...(count ? [count] : [])];
      const lb = F.label(labs, { x: spec.x, y: spec.y, anchor: spec.anchor || 'start', to, name, gloss, fill });
      alpha(lb.grp, 0);
      e.labels[key] = lb.grp;
      if (count) { const ts = lb.grp.querySelectorAll('tspan'); e.counts[key] = ts[ts.length - 1]; }
    };
    // what each kind can still do, as in its card (FUN: Proliferate, IL-2, TNF/IFN-γ, Kill)
    mk('mem', Lb.mem, { name: 'Memory T cells', phrases: ['the hairline ring;', 'few, fully functional'], fill: T8() });
    mk('cleared', Lb.cleared, { name: 'Infection cleared', fill: F.tone('healthy').text });
    mk('worn', Lb.type, { name: 'Losing function', phrases: ['stops dividing first;', 'IL-2 and killing fade;', 'TNF/IFN-γ kept'], fill: T8() });
    // the terminal cells' name: in the subject's ink while they lead (step 3, no reserve), else context;
    // with the brake released, the count of new cells they make
    const TERMF = ['cannot divide,', 'no IL-2;', 'kills a little'];
    mk('termS', Lb.type, { name: 'terminally exhausted', phrases: TERMF, fill: T8() });
    mk('term', Lb.type, { name: 'terminally exhausted', phrases: TERMF, fill: T8('context') });
    mk('termB', Lb.type, { name: 'terminally exhausted', phrases: ['barely respond;', 'cannot divide'], count: 'new cells: none', fill: T8('context') });
    mk('termN', Lb.type, { name: 'terminally exhausted', phrases: ['barely respond;', 'cannot divide'], count: 'new cells: none', fill: T8() });
    mk('stem', Lb.stem, { name: 'stem-like (progenitor)', phrases: ['the reserve renews itself:', 'divides, but does not kill'], fill: T8() });
    mk('stemB', Lb.stem, { name: 'stem-like (progenitor)', phrases: ['divides, but does not kill'], fill: T8() });
    mk('newc', Lb.newc, { name: 'New effector-like cells', phrases: ['TOX+; kill, divide partly'], count: 'from the reserve: none', fill: T8() });
    mk('removed', Lb.removed, { name: 'Reserve removed', phrases: ['no stem-like cells left;'], count: 'new cells: none', fill: T8() });
    // the marks, named beside the mark (in context ink) for as long as it shows
    const MK = T8('context');
    mk('lock', Lb.lock, { name: 'terminal (TCF1 lost)', fill: MK });
    mk('tox', Lb.tox, { name: 'TOX', phrases: ['every exhausted-family cell'], fill: MK });
    mk('chipW', { ...Lb.chip, mark: 'chip', look: 'worn' }, { name: 'PD-1 brake on', phrases: ['an inhibitory signal'], fill: MK });
    mk('chipT', { ...Lb.chip, mark: 'chip', look: 'term' }, { name: 'PD-1 brake on', phrases: ['an inhibitory signal'], fill: MK });
    mk('off', { ...Lb.chip, mark: 'off', look: 'term' }, { name: 'PD-1 brake released', phrases: ['until treatment stops,', 'day 50'], fill: MK });
    mk('tcf1', Lb.tcf1, { name: 'TCF1', phrases: ['kept'], fill: MK });
  }
  /** phrases packed greedily into lines of at most `chars` (a longer phrase wraps on its own) */
  function pack(phrases, chars) {
    const out = [];
    for (const ph of phrases) {
      const last = out.length ? out[out.length - 1] : null;
      if (last !== null && last.length + 1 + ph.length <= chars) out[out.length - 1] = `${last} ${ph}`;
      else out.push(...(ph.length > chars ? F.wrap(ph, chars) : [ph]));
    }
    return out;
  }

  function drawPop(e, p) {
    e.pop = e.G.pop.map(([x, y, anchor]) => {
      const t = F.text(p, x, y, [['T cells: ', 'fk-gloss', INK.type2], ['few', 'fk-name', INK.type]], 'fk-gloss', { anchor });
      return { t, word: t.lastChild };
    });
  }

  // ---------------------------------------------------------------- the chart (shared/chart.js, on the plate)
  function drawChart(e, p) {
    const { G } = e, C = G.chart, cmp = C.compact;
    const ck = chartRoot(p);
    const cd8 = F.tone('cd8', 'subject');
    const ghostCol = F.tone('cd8', 'context').line;
    const SER = [
      { id: 'A', name: 'Antigen', color: ROLE.hot.lit, dash: '8 6', w: 2.6 },
      { id: 'T', name: 'Specific T cells', color: cd8.line, dash: null, w: 2.8 },
      { id: 'F', name: 'Function per cell', color: INK.type2, dash: '0.1 6', w: 3.2 },
    ];
    // header: the y title and a legend in a row of its own (each name has its own room); a key is the
    // series' own line, its name in ink (chart.js: only the key carries the series colour)
    F.caps(p, C.x, C.y + 12, 'Relative level', { fill: INK.type2 });
    const legend = [...SER, { id: 'g1', name: cmp ? 'no release' : 'T cells, no release', color: ghostCol, dash: null, w: 2.2, ghost: 'release' }, { id: 'g2', name: cmp ? 'with the reserve' : 'T cells, with the reserve', color: ghostCol, dash: null, w: 2.2, ghost: 'noreserve' }];
    e.legendGhost = {};
    let lx = C.x + (cmp ? 0 : C.mid ? 136 : 170), ly = C.y + 12;
    const colW = (C.w - 0) / 2;
    legend.forEach((s, i) => {
      const q = g(ck);
      if (cmp) { const j = Math.min(i, 3); lx = C.x + (j % 2) * colW; ly = C.y + 32 + Math.floor(j / 2) * 19; }
      else if (C.mid && i >= 3) { lx = C.x; ly = C.y + 34; }
      ckLine(q, [[lx, ly - 4.5], [lx + 24, ly - 4.5]], { color: s.color, width: s.w, dash: s.dash, wipe: false });
      const t = directLabel(q, { x: lx + 24, y: ly, dx: 7, text: s.name, className: 't-small', halo: false }).text;
      if (s.ghost) { e.legendGhost[s.ghost] = q; alpha(q, 0); }
      if (!cmp && i < 3) lx += 31 + measure(t) + 26;
    });
    const top = C.y + (cmp ? 64 : C.mid ? 50 : 34);
    const x0 = C.x + (cmp ? 6 : 16), x1 = C.x + C.w - (cmp ? 10 : 18), y0 = top + (cmp ? 20 : 26), y1 = C.y + C.h - 24;
    const X = ckScale({ domain: [0, 60], range: [x0, x1] }), Y = ckScale({ domain: [0, 1], range: [y1, y0] });
    e.X = X; e.Y = Y; e.y0 = y0; e.y1 = y1;
    // bands (behind): the release, named inside its top edge (on phones from its end: it is narrow)
    e.bands = {};
    const bandW = F.mix(F.ramp('lymph').wash, INK.plate, 0.35);
    const BAND = {
      release: cmp || C.mid ? 'Released to day 50' : 'PD-1 brake released to day 50',
      noreserve: cmp ? 'No reserve' : C.mid ? 'No reserve, to day 50' : 'No reserve, released to day 50',
    };
    for (const [k, label] of Object.entries(BAND)) {
      const b = ckBand(ck, { x0: X(35), x1: X(50), y0: top, y1, color: bandW, opacity: 1, label, labelPos: cmp ? 'top-end' : 'top-start' });
      b.el.classList.add('fk-ground'); b.el.setAttribute('data-fk-ground', '');
      alpha(b.el, 0);
      e.bands[k] = b.el;
    }
    // axes: no numbers on y; day ticks
    ckAxis(ck, { scale: Y, orient: 'left', at: x0, ticks: [], tickSize: 0 });
    ckAxis(ck, { scale: X, orient: 'bottom', at: y1, ticks: cmp ? [0, 20, 40, 60] : [0, 10, 20, 30, 40, 50, 60], format: (d) => (d === 60 ? 'Day 60' : String(d)), tickSize: 4 });
    // the comparison curve, then the three series (their points change every frame: no clip wipe),
    // then the playhead: a cursor that follows the day, display only
    e.ghost = ckLine(ck, [], { color: ghostCol, width: 2.2 }).path;
    e.series = SER.map((s) => ({ ...s, path: ckLine(ck, [], { color: s.color, width: s.w, dash: s.dash, wipe: false }).path }));
    e.head = ckCursor(ctx, ck, { scale: X, domain: [0, 60], step: 0.01, value: 0, y0: y0 - (cmp ? 0 : 4), y1, interactive: false });
  }
  const measure = (t) => { try { return t.getComputedTextLength(); } catch { return t.textContent.length * 7; } };

  // ================================================================ render: a pure function of the state
  const cur = () => (owner === 'free' ? FS : SS);
  /** TOX is shown on the cells (step 3 on; free play from about day 15) */
  const wornIsExhausted = () => { const S = cur(); return model(S.scen, S.day).tox * S.rv.tox > 0.5; };
  /** the reserve carries its name, "stem-like (progenitor)" (step 4 on; free play once TOX shows) */
  const stemNamed = () => cur().rv.stem > 0.5 && wornIsExhausted();
  /** the subject weight of each DUAL kind (1: drawn at subject emphasis, 0: at context): by day,
   *  so free play runs the steps' sequence (losing function to day 22, terminal to day 28, then the
   *  reserve, once it is named) */
  function leads(S, M) {
    const d = S.day;
    const stem = M.chronic ? smooth((d - 28.4) / 1) * S.rv.stem : 0;
    const worn = 1 - smooth((d - 21.6) / 1.2);
    let term = smooth((d - 21.6) / 1.2) * (1 - stem);
    if (S.scen === 'noreserve' && d >= 35 - 1e-6) term = Math.max(term, S.cut);
    return { stem, worn, term };
  }
  function render(S) {
    if (!E) return;
    const M = model(S.scen, S.day);
    const { G } = E, rv = S.rv, d = S.day, scen = S.scen;
    E.hud.set(`Day ${Math.floor(d + 1e-6)}`);
    alpha(E.scene, 1 - S.veil);
    alpha(E.tissueCap.acute, scen === 'acute' ? 1 - S.veil : 0);
    alpha(E.tissueCap.chronic, scen === 'acute' ? 0 : 1 - S.veil);
    const reserveK = scen === 'noreserve' && d >= 35 - 1e-6 ? 1 - S.cut : 1;
    const toxA = M.tox * rv.tox;
    const chipOn = (look) => (look === 'worn' ? M.brake : M.chronic ? 1 : 0) * (1 - M.block);
    const lead = leads(S, M);
    let sig = '';

    // T cells in the node and the tissue (the wave's later looks always lead: they are the release's subject)
    const paint = (id, L, look, a) => {
      alpha(L.grp, a);
      const k = L.vers.length > 1 ? (id[0] === 'V' ? 1 : lead[look]) : 1;
      L.vers.forEach((v, j) => {
        if (L.vers.length > 1) alpha(v.grp, j === 0 ? k : 1 - k);
        markAlphas(v, look, M, rv, toxA, chipOn(look));
      });
    };
    for (const [id, s] of Object.entries(E.slots)) {
      const segs = CAST[id][scen];
      const on = looksAt(segs, d);
      for (const [look, L] of Object.entries(s.looks)) {
        let a = on[look] || 0;
        if ((look === 'stem' || look === 'div') && M.chronic) a *= reserveK;
        paint(id, L, look, a);
        if (a > 0.5) sig += `${id}${look}`;
      }
    }
    // division annotations (chronic divisions, once the reserve is named)
    {
      const v = DIV.chronic.find((q) => d > q.a && d < q.split);
      const k = scen === 'chronic' && v ? smooth((d - v.a - 0.6) / 1) * (1 - smooth((d - v.split + 0.5) / 0.5)) : 0;
      alpha(E.ann, k * rv.stem);
    }
    // movers: the wave (release) and the chronic migrant
    for (const [id, s] of Object.entries(E.movers)) {
      if (id === 'M') { moveMigrant(s, M, d, rv, toxA); continue; }
      const i = Number(id.slice(1)), w = WAVE[i];
      const on = looksAt(CAST[id][scen], d);
      const src = s.from || [E.divB('D').x, E.divB('D').y];
      const { x, y, a: k } = travel(s.path(src), clamp01((d - w.t0) / TRAVEL));
      setA(s.wrap, 'transform', `translate(${r2(x)} ${r2(y)})`);
      const offNew = 1 - clamp01((d - 52 - i) / XF);   // it turns 'worn' at day 52 + i
      for (const [look, L] of Object.entries(s.looks)) {
        const a = scen !== 'release' || d < w.t0 ? 0 : look === 'new' ? k * offNew : (on[look] || 0);
        paint(id, L, look, a);
        if (a > 0.5) sig += `${id}${look}`;
      }
    }
    // targets
    E.targets.forEach((t, i) => {
      const on = looksAt(E.tgtSegs[i][scen], d);
      for (const [k, w] of Object.entries(t.looks)) { const a = on[k] || 0; alpha(w, a); if (a > 0.5) sig += `T${i}${k}`; }
    });
    // the route: busy while the wave leaves
    alpha(E.arrowBusy, scen === 'release' ? smooth((d - 35.5) / 1) * (1 - smooth((d - 47) / 1.5)) : 0);

    // labels
    const L = E.labels, term = M.chronic ? smooth((d - 23) / 1.2) * rv.lock : 0;
    const relK = M.rel ? smooth((d - 36) / 1) : 0;
    alpha(L.mem, scen === 'acute' ? smooth((d - 25.5) / 1.5) : 0);
    alpha(L.cleared, scen === 'acute' ? smooth((d - 19) / 1.5) : 0);
    alpha(L.worn, M.chronic ? smooth((d - 12.5) / 1.5) * (1 - smooth((d - 21.4) / 0.6)) : 0);
    alpha(L.term, term * (1 - relK) * (1 - lead.term));
    alpha(L.termS, term * (1 - relK) * lead.term);
    alpha(L.termB, scen === 'release' ? term * relK : 0);
    alpha(L.termN, scen === 'noreserve' ? term * relK : 0);
    // each mark's name shows with the mark itself, on W2 (TCF1 on N0): the brake chip (on, or released
    // while PD-1 is blocked: the two names trade places), TOX, the padlock
    const w2 = looksAt(CAST.W2[scen], d), w2w = w2.worn || 0, w2t = w2.term || 0;
    alpha(L.chipW, M.chronic ? w2w * M.brake * (1 - M.block) : 0);
    alpha(L.chipT, M.chronic ? w2t * (1 - M.block) : 0);
    alpha(L.off, M.rel ? w2t * M.block : 0);
    alpha(L.tox, toxA * Math.min(1, w2w + w2t));
    alpha(L.lock, w2t * rv.lock);
    alpha(L.tcf1, M.chronic ? rv.tcf1 * (looksAt(CAST.N0[scen], d).stem || 0) * reserveK : 0);
    // the new cells counted beside the cells that make them (the old release tally's words)
    const nRes = scen === 'release' ? Array.from({ length: 8 }, (_, i) => 36 + i * 1.1).filter((t) => d >= t).length : 0;
    const resWord = nRes === 0 ? 'none' : nRes <= 2 ? 'few' : nRes <= 5 ? 'some' : 'many';
    textOf(E.counts.newc, `from the reserve: ${resWord}`);
    const terWord = M.rel && d >= 41 ? 'barely any' : 'none';
    textOf(E.counts.termB, `new cells: ${terWord}`);
    textOf(E.counts.termN, `new cells: ${terWord}`);
    // the reserve's name: from step 4 (free play: as TOX shows, with the card's name)
    const stemK = M.chronic ? rv.stem * smooth((toxA - 0.3) / 0.4) * smooth((d - 12.5) / 1.5) * reserveK * lead.stem : 0;
    const burst = scen === 'release' ? relK * (1 - smooth((d - 50) / 1)) : 0;
    alpha(L.stem, stemK * (1 - burst));
    alpha(L.stemB, stemK * burst);
    alpha(L.newc, scen === 'release' ? smooth((d - 40.5) / 1) * (1 - smooth((d - 51) / 1)) : 0);
    alpha(L.removed, scen === 'noreserve' && d >= 35 - 1e-6 ? smooth((S.cut - 0.65) / 0.35) : 0);

    // population words
    M.pop.forEach((v, i) => textOf(E.pop[i].word, popWord(i === 0 && reserveK < 1 ? lerp(0.02, v, reserveK) : v)));

    renderChart(S, M);
    // the names that change with the state (TOX shown, the reserve named) refresh the accessible names too
    sig += `${toxA > 0.5 ? 'x' : ''}${stemNamed() ? 'n' : ''}`;
    if (owner === 'free' && sig !== lastSig) { lastSig = sig; names.sync(); }
  }
  let lastSig = '';

  /** a look's marks (the brake chip at one strength on every cell: its look never says how strong) */
  function markAlphas(L, look, M, rv, toxA, chip) {
    if (L.tox) alpha(L.tox, look === 'new' || look === 'div' ? (M.chronic ? Math.max(toxA, rv.tox) : 0) : toxA);
    if (L.tcf1) alpha(L.tcf1, M.chronic ? rv.tcf1 : 0);
    if (L.lock) alpha(L.lock, rv.lock);
    if (L.on) alpha(L.on, chip);
    if (L.off) alpha(L.off, M.chronic ? M.block : 0);
  }

  function moveMigrant(s, M, d, rv, toxA) {
    const v = M.scen === 'chronic' ? DIV.chronic.find((q) => d >= q.split && d <= q.b + 0.6) : null;
    const L = s.looks.new;
    if (!v) { alpha(L.grp, 0); setA(s.wrap, 'transform', 'translate(0 0)'); return; }
    const b = E.divB('D');
    const { x, y, a } = travel([[b.x, b.y], ...E.route, s.dock], clamp01((d - v.split) / (v.b - v.split)));
    setA(s.wrap, 'transform', `translate(${r2(x)} ${r2(y)})`);
    alpha(L.grp, a * (1 - smooth((d - v.b) / 0.6)));
    markAlphas(L.vers[0], 'new', M, rv, toxA, 1 - M.block);
  }

  /** a cell leaving the node: out through the hilum along the route (t 0–0.6), then, rather than
   *  crossing the tissue over other cells, it appears at its dock (t 0.7–1). → { x, y, a: alpha } */
  function travel(pts, t) {
    if (t < 0.6) {
      const [x, y] = along(pts.slice(0, -1), F.EASE.fade(t / 0.6));
      return { x, y, a: smooth(t / 0.1) * (1 - smooth((t - 0.48) / 0.1)) };
    }
    const q = pts[pts.length - 1];
    return { x: q[0], y: q[1], a: smooth((t - 0.66) / 0.3) };
  }
  /** the point a fraction t along a polyline */
  function along(pts, t) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
    let k = t * len;
    for (let i = 0; i < seg.length; i++) {
      if (k <= seg[i] || i === seg.length - 1) { const u = seg[i] ? clamp01(k / seg[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; }
      k -= seg[i];
    }
    return pts[pts.length - 1];
  }

  function renderChart(S, M) {
    const d = Math.min(60, Math.max(0, S.day));
    const C = CURVE[S.scen];
    const pts = (keys, a, b) => {
      const out = [];
      for (let t = a; t < b; t += 0.5) { const v = sample(keys, t); if (v != null) out.push([E.X(t), E.Y(v)]); }
      const v = sample(keys, b);
      if (v != null) out.push([E.X(b), E.Y(v)]);
      return out;
    };
    for (const s of E.series) {
      const p = d > 0.01 ? pts(C[s.id], 0, d) : [];
      setA(s.path, 'd', p.length > 1 ? pathD(p) : '');
    }
    const gs = S.scen === 'release' ? 'chronic' : S.scen === 'noreserve' ? 'release' : null;
    const gOn = gs && d >= 35 - 1e-6;
    setA(E.ghost, 'd', gOn ? pathD(pts(CURVE[gs].T, 35, 60)) : '');
    alpha(E.legendGhost.release, S.scen === 'release' && gOn ? 1 : 0);
    alpha(E.legendGhost.noreserve, S.scen === 'noreserve' && gOn ? 1 : 0);
    alpha(E.bands.release, S.scen === 'release' && gOn ? 1 : 0);
    alpha(E.bands.noreserve, S.scen === 'noreserve' && gOn ? 1 : 0);
    for (const s of E.series) alpha(s.path, 1 - S.veil);
    E.head.set(d, { silent: true });
  }

  // ================================================================ guided steps
  // reveals: TOX, the padlock and TCF1 at step 3; the reserve's name (stem) at step 4
  const RV0 = { tox: 0, lock: 0, tcf1: 0, stem: 0 }, RV1 = { tox: 1, lock: 1, tcf1: 1, stem: 1 };
  const SS = { scen: 'acute', day: 0, cut: 1, veil: 0, rv: { ...RV0 } };
  const FS = { scen: 'chronic', day: 35, cut: 1, veil: 0, rv: { ...RV1 } };
  let owner = 'stepper';
  const put = (o) => { Object.assign(SS, o, { rv: { ...SS.rv, ...(o.rv || {}) } }); if (owner === 'stepper') render(SS); };
  const DAY = F.EASE.fade;     // critically damped: the day never runs backward
  const steps = [
    { enter(tl) { drive(tl, (p) => put({ scen: 'acute', day: 60 * DAY(p), cut: 1, veil: 0, rv: RV0 }), { duration: 6 }); } },
    { enter(tl) {
      drive(tl, (p) => put({ scen: p < 0.5 ? 'acute' : 'chronic', day: p < 0.5 ? 60 : 0, cut: 1, veil: Math.sin(Math.PI * p), rv: RV0 }), { duration: 0.8 });
      drive(tl, (p) => put({ scen: 'chronic', day: 20 * DAY(p), cut: 1, veil: 0, rv: RV0 }), { duration: 4.4, pos: 0.8 });
    } },
    { enter(tl) {
      drive(tl, (p) => put({ scen: 'chronic', day: 20, cut: 1, veil: 0, rv: { tox: smooth(p * 1.4), lock: smooth(p * 1.4 - 0.4), tcf1: smooth(p * 1.4 - 0.4), stem: 0 } }), { duration: 1.4 });
      drive(tl, (p) => put({ scen: 'chronic', day: lerp(20, 27, DAY(p)), cut: 1, veil: 0, rv: { tox: 1, lock: 1, tcf1: 1, stem: 0 } }), { duration: 3, pos: 1.4 });
    } },
    { enter(tl) {
      drive(tl, (p) => put({ scen: 'chronic', day: 27, cut: 1, veil: 0, rv: { tox: 1, lock: 1, tcf1: 1, stem: smooth(p) } }), { duration: 1 });
      drive(tl, (p) => put({ scen: 'chronic', day: lerp(27, 35, DAY(p)), cut: 1, veil: 0, rv: RV1 }), { duration: 4.4, pos: 1 });
    } },
    { enter(tl) { drive(tl, (p) => put({ scen: p > 0 ? 'release' : 'chronic', day: lerp(35, 45, DAY(p)), cut: 1, veil: 0, rv: RV1 }), { duration: 5.5 }); } },
  ];
  function reset() { Object.assign(SS, { scen: 'acute', day: 0, cut: 1, veil: 0, rv: { ...RV0 } }); if (owner === 'stepper') render(SS); }

  // ================================================================ free play
  const RATE = 8;            // days per second
  let snapT = 0;
  let released = false;
  const loop = ctx.loop((dt) => {
    if (owner !== 'free') return;
    if (FS.scen === 'noreserve' && FS.day >= 35 - 1e-6 && FS.cut < 1) {
      FS.cut = ctx.reducedMotion ? 1 : Math.min(1, FS.cut + dt / 1.3);
      render(FS);
      return;
    }
    if (FS.day >= 60) { loop.pause(); render(FS); names.sync(); return; }
    if (ctx.reducedMotion) {
      snapT += dt;
      if (snapT < 1.4) return;
      snapT = 0;
      FS.day = SNAP[FS.scen].find((q) => q > FS.day + 1e-6) ?? 60;
    } else FS.day = Math.min(60, FS.day + dt * RATE);
    render(FS);
    if (FS.day >= 60) { loop.pause(); names.sync(); }
  }, { autoplay: false });

  const free = ctx.h('div', { class: 'ex-free' });
  free.hidden = true;
  const goFree = (o, { play = true } = {}) => {
    owner = 'free';
    stepper.pause();
    names.hide();
    Object.assign(FS, { veil: 0, rv: { ...RV1 } }, o);
    snapT = 0;
    seg.set(FS.scen === 'acute' ? 'acute' : 'chronic');
    paintButtons();
    lastSig = '';
    render(FS);
    names.sync();
    if (play) loop.play(); else loop.pause();
  };
  const seg = ctx.ui.segmented({
    label: 'Infection', hideLabel: true, value: 'chronic', parent: free,
    options: [{ value: 'acute', label: 'Acute infection' }, { value: 'chronic', label: 'Chronic infection or tumor' }],
    onChange: (v) => { goFree({ scen: v, day: 0, cut: 1 }); ctx.announce(v === 'acute' ? 'Acute infection, from day 0.' : 'Chronic infection or tumor, from day 0.'); },
  });
  ctx.ui.playPause({ loop, parent: free, onChange: (on) => {
    if (owner !== 'free') goFree({ scen: SS.scen, day: SS.day, cut: SS.cut }, { play: on });
    if (on && FS.day >= 60) { FS.day = 0; FS.cut = 1; render(FS); }
    if (!on) names.sync();
  } });
  ctx.ui.button({ label: 'Replay', icon: 'replay', variant: 'ghost', parent: free, onClick: () => goFree({ scen: owner === 'free' ? FS.scen : SS.scen, day: 0, cut: 1 }, { play: !ctx.reducedMotion }) });
  const releaseBtn = ctx.ui.button({ label: 'Release the PD-1 brake', variant: 'primary', parent: free, onClick: () => {
    released = true;
    goFree({ scen: 'release', day: 35, cut: 1 });
    ctx.announce('PD-1 brake released at day 35. The burst of new T cells comes from the stem-like reserve.');
  } });
  const removeBtn = ctx.ui.button({ label: 'Remove the stem-like reserve, then try again', parent: free, onClick: () => {
    goFree({ scen: 'noreserve', day: 35, cut: ctx.reducedMotion ? 1 : 0 });
    ctx.announce('Stem-like reserve removed, then the PD-1 brake released: only a small, brief effect.');
  } });
  function paintButtons() {
    const scen = owner === 'free' ? FS.scen : (stepper?.index ?? 0) === 0 ? 'acute' : 'chronic';
    releaseBtn.el.hidden = scen === 'acute';
    removeBtn.el.hidden = !released || scen === 'acute';
  }

  // ================================================================ stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Killer T cells in a lymph node and in infected tissue or a tumor, with a day 0 to 60 chart below' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => {
      names.hide();
      stepper?.rebuild();
      lastSig = '';
      render(owner === 'free' ? FS : SS);
      names.sync();
    },
  });
  stepper = ctx.ui.stepper({
    steps,
    reset,
    defaults: { duration: 0.9, ease: F.EASE.move },
    onChange(i) {
      owner = 'stepper';
      loop.pause();
      names.hide();
      if (i === 4) released = true;     // step 5 releases the brake once: the second button appears
      seg.set(i === 0 ? 'acute' : 'chronic');
      paintButtons();
      render(SS);
      names.syncAfter(stepper);
    },
    onComplete() { free.hidden = false; paintButtons(); },
  });
  ctx.controls.append(free);
  paintButtons();

  return {
    destroy() { names.hide(); loop.pause(); free.remove(); },
  };
}
