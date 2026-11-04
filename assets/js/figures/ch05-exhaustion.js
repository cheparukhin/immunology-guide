// ch05-exhaustion · Figure 5.4 "Exhaustion and the stem-like reserve", on the Focus kit (assets/js/focus/).
//
// One map of one CD8 clone's response, left to right: the lymph node (where the stem-like reserve
// lives) → its hilum → the infected tissue or tumour, with a column that counts and keys the
// outcome, and the day 0–60 chart on the plate below. A DETERMINISTIC KEYFRAMED model
// (FIGURE-AUDIT §2A): every curve, cell, mark, label and readout is a pure function of
// (scenario, day, cut, reveal), so Back, dot jumps and reduced motion land on identical frames.
//   Step 1  acute: expansion, clearance, contraction to a few memory cells (day 60).
//   Step 2  chronic: function falls, PD-1 and its brake chip accumulate (day 20); the reserve is
//           already drawn in the node (resting cells with one PD-1), not yet named.
//   Step 3  TOX marks every exhausted-family cell; the padlock "terminal (TCF1 lost)" marks the
//           terminal cells, mostly in the tissue, and the node's cells show TCF1 (day 27).
//   Step 4  the reserve is named "stem-like (progenitor)"; one stem-like cell divides: one daughter
//           stays (it keeps TCF1), the other loses TCF1 and leaves for the tissue (day 35).
//   Step 5  the PD-1 brake is released (every chip goes 'off'): the reserve divides, a wave of
//           new TOX+ effector-like cells reaches the tissue and kills; terminal cells barely change
//           (day 45). The release lasts until day 50; by day 60 the cells re-exhaust.
//   Free (after step 5, §4 rule 21): Acute | Chronic, Play/Pause, Replay, "Release the PD-1 brake"
//   and, once used, "Remove the stem-like reserve, then try again". Play advances the day on
//   ctx.loop (8 days/s); under reduced motion it steps through the keyframes as still snapshots.
//
// Cells match ch08-two-brakes, which reuses this figure's vocabulary: a stem-like cell is the kit's
// resting killer with one PD-1 pin, a terminal cell its exhausted killer (eight PD-1 pins). This
// figure adds the marks (local parts, kit requests): TOX as dark squares on the chromatin, TCF1 as
// a pale diamond on it, the padlock beside the cell and the PD-1 brake chip ('on' / 'off').
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper. Hover,
// tap or keyboard names any cell (F.namer); the four functions are in its card and in the ledger.
import * as F from '../focus/index.js';

const ID = 'ch05-exhaustion';
const { g, el, polar, INK, ROLE } = F;

const LAYOUTS = { desktop: { w: 1152, h: 760 }, tablet: { w: 600, h: 870 }, compact: { w: 328, h: 1024 } };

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
/** the chronic schedule until day 35, then a tail (release, noreserve) */
const after35 = (chronic, tail) => [...chronic.filter(([a]) => a < 35), ...tail];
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
// terminal differentiation day per tissue slot (null: stays exhausted, not terminal); the small
// cast (tablet, phone) draws W0..W2 only
const TERM = { large: [22, 25, 33, null, 24], small: [25, 33, 22] };

const N1C = [[3.5, 'eff'], [11.5, 'stem']], N2C = [[4, 'eff'], [12, 'stem']];
const CAST = {
  // node: N0..N2 become the reserve in chronic infection; N2 (as D) and N1 (as D2) divide
  // acute: the effectors contract over two weeks; a few become memory cells
  N0: sched([[0, 'naive'], [3, 'eff'], [22, 'mem']], [[0, 'naive'], [3, 'eff'], [11, 'stem']]),
  N1: sched([[3.5, 'eff'], [15, null]], N1C, stemGap(N1C, DIV.release2)),
  N2: sched([[6, 'eff'], [23.5, 'mem']], stemGap(N2C, DIV.chronic), stemGap(N2C, DIV.release), stemGap(N2C, DIV.chronic.slice(0, 1))),
  N3: sched([[4.5, 'eff'], [14, null]], [[4.5, 'eff'], [13, null]], [[4.5, 'eff'], [13, null], [37, 'new'], [47, null]]),
  N4: sched([[5, 'eff'], [18, null]], [[5, 'eff'], [14, null]], [[5, 'eff'], [14, null], [38.5, 'new'], [48, null]]),
  D: sched([[3, 'div'], [6, null]], divSegs(DIV.chronic), divSegs(DIV.release), divSegs(DIV.chronic.slice(0, 1))),
  D2: sched([], [], divSegs(DIV.release2), []),
};
// tissue: W0..W4 docked on targets T0..T4 (CASTS: the small cast's W0..W2)
const CASTS = { ...CAST };
for (const [cast, n] of [[CAST, 5], [CASTS, 3]]) {
  const term = TERM[n === 5 ? 'large' : 'small'];
  for (let i = 0; i < n; i++) {
    const ac = [[6 + 0.5 * i, 'eff'], i === 1 ? [23, 'mem'] : i === 3 ? [24.5, 'mem'] : [[14, 0, 17, 0, 19.5][i], null]];
    const ch = [[6 + 0.5 * i, 'eff'], [12 + 0.6 * i, 'worn']];
    if (term[i]) ch.push([term[i], 'term']);
    cast[`W${i}`] = sched(ac, ch, ch, after35(ch, [[35, term[i] ? 'termS' : 'worn']]));
  }
}
// the release wave: four new effector-like cells travel from the node to targets; after day 50
// (the brake returns) they wear out again
const WAVE = [{ t0: 35.5, from: 'Db' }, { t0: 37, from: 'N3' }, { t0: 39, from: 'N4' }, { t0: 40.5, from: 'N3' }];
const TRAVEL = 3;
WAVE.forEach((w, i) => { CAST[`V${i}`] = CASTS[`V${i}`] = sched([], [], [[w.t0, 'new'], [52 + i, 'worn'], [56 + i * 0.6, 'term']], []); });

// ================================================================== geometry per layout
// Positions in layout units. Cells: T-cell radius rT, target radius rC. Docked cells sit on a target
// at an angle (deg). The small cast (tablet, compact) draws at most six T cells per compartment.
const DESK = {
  rT: 20, rC: 30, small: false, hud: [24, 36], tags: [1128, 32, 20],
  node: { cx: 212, cy: 260, rx: 186, ry: 166, follicles: [-140, -95, -50, 140], fr: 0.09 },
  nodeCaps: [212, 124],
  N: { N0: [138, 196], N1: [104, 288], N2: [206, 262], N3: [300, 200], N4: [316, 318] },
  divAng: { D: -14, D2: 24 },
  arrow: [[376, 260], [468, 260]],
  tissue: { x: 476, y: 84, w: 404, h: 352 },
  tissueCaps: [494, 110],
  T: [[566, 192], [694, 178], [818, 270], [606, 346], [762, 372]],
  th: [0.05, 0.2, 0.35, 0.55, 0.72],
  W: [200, 60, 150, 330, 225],
  V: [[3, 200], [2, 60], [1, 180], [0, 68]],
  pop: [[212, 458, 'middle'], [880, 458, 'end']],
  read: { x: 904, y: 100, w: 228 },
  key: { x: 904, y: 300, step: 38, gloss: true },
  chart: { x: 24, y: 478, w: 1104, h: 224, compact: false },
  foot: { x: 24, y: 728, lines: ['Simplified. In chronic viral infection in mice, stem-like cells sit mainly in lymphoid tissue;', 'in tumors they are also found in niches inside the tumor. Curves are illustrative.'] },
  labels: {
    mem: { x: 92, y: 366, to: ['N2', 140] },
    cleared: { x: 494, y: 422 },
    worn: { x: 494, y: 404, to: ['W3', 215] },
    term: { x: 494, y: 418, to: ['W4', 220] },
    stem: { x: 92, y: 366, to: ['N1', 120] },
    stays: { dy: 34 },
    newc: { x: 706, y: 112, to: ['V2', -60] },
    removed: { x: 212, y: 330, anchor: 'middle' },
  },
};
const COMPACT = {
  rT: 15, rC: 24, small: true, hud: [16, 30], tags: [312, 26, 18],
  node: { cx: 150, cy: 150, rx: 136, ry: 80, follicles: [-130, -60, 150], fr: 0.12 },
  nodeCaps: [150, 96],
  N: { N0: [92, 138], N1: [66, 186], N2: [146, 178], N3: [220, 140] },
  divAng: { D: -10, D2: 20 },
  arrow: [[272, 150], [306, 150], [306, 272]],
  route: [[266, 150], [288, 150]],
  tissue: { x: 16, y: 282, w: 296, h: 226 },
  tissueCaps: [30, 306],
  T: [[90, 360], [226, 344], [112, 444], [250, 440]],
  th: [0.05, 0.3, 0.72, 0.55],
  W: [200, 60, 330],
  V: [[3, 200], [1, 150], [0, 30]],
  pop: [[290, 256, 'end'], [16, 530, 'start']],
  read: { x: 16, y: 560, w: 178 },
  // offExtra: room for the two gloss lines under the two-line "PD-1 brake released"
  key: { x: 202, y: 560, step: 34, gloss: false, wrap: true, offExtra: 30 },
  chart: { x: 16, y: 752, w: 296, h: 194, compact: true },
  foot: { x: 16, y: 964, lines: ['Simplified. In chronic viral infection in mice,', 'stem-like cells sit mainly in lymphoid tissue;', 'in tumors they are also found in niches inside', 'the tumor. Curves are illustrative.'] },
  labels: {
    mem: { x: 16, y: 256, to: ['N0', 150], gloss: false },
    cleared: { x: 30, y: 496 },
    worn: { x: 30, y: 496, to: ['W2', 200], gloss: false },
    term: { x: 30, y: 496, to: ['W2', 210] },
    stem: { x: 16, y: 256, to: ['N1', 150], gloss: false },
    stays: { dy: 27 },
    newc: { x: 312, y: 530, anchor: 'end', to: ['V0', 100], gloss: false },
    removed: { x: 150, y: 168, anchor: 'middle' },
  },
};
const TABLET = {
  rT: 16, rC: 25, small: true, hud: [16, 32], tags: [584, 28, 19],
  node: { cx: 148, cy: 222, rx: 132, ry: 146, follicles: [-140, -95, -50, 140], fr: 0.1 },
  nodeCaps: [148, 110],
  N: { N0: [100, 180], N1: [82, 262], N2: [156, 236], N3: [210, 180] },
  divAng: { D: -12, D2: 22 },
  arrow: [[262, 222], [306, 222]],
  tissue: { x: 314, y: 76, w: 270, h: 300 },
  tissueCaps: [328, 100],
  T: [[376, 176], [510, 160], [398, 300], [528, 296]],
  th: [0.05, 0.3, 0.72, 0.55],
  W: [200, 60, 330],
  V: [[3, 200], [1, 150], [0, 30]],
  pop: [[148, 396, 'middle'], [584, 396, 'end']],
  read: { x: 16, y: 434, w: 268 },
  key: { x: 314, y: 434, step: 34, gloss: true },
  chart: { x: 16, y: 606, w: 568, h: 196, compact: false, mid: true },
  foot: { x: 16, y: 826, lines: ['Simplified. In chronic viral infection in mice, stem-like cells sit mainly', 'in lymphoid tissue; in tumors they are also found in niches inside the tumor.', 'Curves are illustrative.'] },
  labels: {
    mem: { x: 40, y: 330, to: ['N2', 150] },
    cleared: { x: 328, y: 362 },
    worn: { x: 328, y: 362, to: ['W2', 200], gloss: false },
    term: { x: 328, y: 362, to: ['W2', 200] },
    stem: { x: 40, y: 330, to: ['N1', 130] },
    stays: { dy: 28 },
    newc: { x: 570, y: 124, anchor: 'end', to: ['V1', -80], gloss: false },
    removed: { x: 148, y: 300, anchor: 'middle' },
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

// ================================================================== local parts (kit requests)
// Drawn in the kit's grammar (solid, ROLE, tone(), the value rule).

/** TOX on the chromatin: three small paper squares (light, so they read on the killer's dark nucleus) */
function toxMark(p, nx, ny, r) {
  const grp = g(p);
  const h = Math.max(3.2, r * 0.17);
  for (const [u, v] of [[-0.3, -0.2], [0.1, -0.34], [-0.06, 0.12]]) {
    el('path', { d: F.rrect(nx + u * r, ny + v * r, h, h, h * 0.2), fill: INK.paper }, grp);
  }
  return grp;
}
/** TCF1 on the chromatin: one larger paper diamond, outlined */
function tcf1Mark(p, nx, ny, r) {
  const k = Math.max(3.8, r * 0.21);
  const grp = g(p);
  el('path', { d: F.shapeD('diamond', nx + 0.3 * r, ny + 0.26 * r, k), fill: INK.paper, stroke: INK.type, 'stroke-width': 0.9 }, grp);
  return grp;
}
/** the padlock "terminal (TCF1 lost)": a shackle and a body, at (x, y) (its body's centre) */
function lockMark(p, x, y, k = 5.5) {
  const grp = g(p);
  el('path', { d: `M${r2(x - k * 0.52)},${r2(y - k * 0.2)}V${r2(y - k * 0.75)}A${r2(k * 0.52)},${r2(k * 0.52)} 0 0 1 ${r2(x + k * 0.52)},${r2(y - k * 0.75)}V${r2(y - k * 0.2)}`, fill: 'none', stroke: INK.type2, 'stroke-width': Math.max(1.4, k * 0.26) }, grp);
  F.solid(grp, F.rrect(x, y + k * 0.32, k * 1.7, k * 1.25, k * 0.22), { lit: F.mix(INK.type2, INK.plate, 0.25), sh: INK.type2, line: INK.type }, { size: k * 1.7, e: Math.max(0.8, k * 0.16), line: true, lw: 0.9 });
  el('circle', { cx: x, cy: y + k * 0.28, r: Math.max(0.9, k * 0.16), fill: INK.plate }, grp);
  return grp;
}
/** a T cell dividing: two lobes pinched at the furrow, a nucleus in each. → { grp, a, b } */
function dividingT(p, { x, y, r, ang = 0, emph = 'subject' }) {
  const grp = g(p);
  const t = F.tone('cd8', emph), d = 1.3 * r, h = Math.sqrt(r * r - (d / 2) ** 2);
  const [ax, ay] = polar(x, y, d / 2, ang + 180), [bx, by] = polar(x, y, d / 2, ang);
  const [p1x, p1y] = polar(x, y, h, ang - 90), [p2x, p2y] = polar(x, y, h, ang + 90);
  const body = `M${r2(p1x)},${r2(p1y)}A${r2(r)},${r2(r)} 0 1 1 ${r2(p2x)},${r2(p2y)}A${r2(r)},${r2(r)} 0 1 1 ${r2(p1x)},${r2(p1y)}Z`;
  F.cellBody(grp, body, t, { size: 2 * r, lw: Math.max(1.6, r * 0.12) });
  const nr = r * 0.56, nuc = { lit: t.nuc, sh: t.nucSh, line: t.line };
  const na = polar(ax, ay, r * 0.1, ang + 180), nb = polar(bx, by, r * 0.1, ang);
  F.solid(grp, F.circleD(na[0], na[1], nr), nuc, { size: 2 * nr });
  F.solid(grp, F.circleD(nb[0], nb[1], nr), nuc, { size: 2 * nr });
  return { grp, a: { x: ax, y: ay, r: r * 0.9, nuc: na }, b: { x: bx, y: by, r: r * 0.9, nuc: nb } };
}
/** the infected tissue / tumour patch: a pale sand wash (ground; its name sits on it) */
function tissueField(p, { x, y, w, h }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, rx: 18, fill: F.mix(F.tone('healthy', 'faint').wash, INK.plate, 0.25), 'data-fk-ground': '' }, grp);
  return grp;
}
/** ✓ ≈ ✕ as paths (rule 10), centred at (x, y), size s */
function sign(p, x, y, kind, s = 10) {
  const col = kind === 'no' ? INK.type3 : INK.type;
  const a = { fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (kind === 'yes') return el('path', { ...a, d: `M${r2(x - s * 0.45)},${r2(y + s * 0.02)}L${r2(x - s * 0.12)},${r2(y + s * 0.36)}L${r2(x + s * 0.5)},${r2(y - s * 0.42)}` }, p);
  if (kind === 'no') return el('path', { ...a, d: `M${r2(x - s * 0.36)},${r2(y - s * 0.36)}L${r2(x + s * 0.36)},${r2(y + s * 0.36)}M${r2(x + s * 0.36)},${r2(y - s * 0.36)}L${r2(x - s * 0.36)},${r2(y + s * 0.36)}` }, p);
  const w = (dy) => `M${r2(x - s * 0.48)},${r2(y + dy)}C${r2(x - s * 0.22)},${r2(y + dy - s * 0.3)} ${r2(x + s * 0.0)},${r2(y + dy + s * 0.12)} ${r2(x + s * 0.02)},${r2(y + dy)}S${r2(x + s * 0.3)},${r2(y + dy - s * 0.26)} ${r2(x + s * 0.48)},${r2(y + dy - s * 0.04)}`;
  return el('path', { ...a, 'stroke-width': 1.6, d: w(-s * 0.18) + w(s * 0.2) }, p);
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
  // labels step back while a name card is open (their leaders would cross it)
  const names = F.namer(ctx, { chars: 44, onChange: (rec) => E?.labs.classList.toggle('is-off', !!rec) });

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
    const e = { G, L, cast: G.small ? CASTS : CAST, slots: {}, targets: [], labels: {}, key: {}, ledger: {}, movers: {} };
    const back = g(root), scene = g(root), read = g(root), chartG = g(root);
    const labs = g(root, { class: 'ex-labels', style: 'pointer-events:none' });
    e.root = root; e.scene = scene; e.labs = labs;
    const art = g(scene), tgtL = g(art), cellL = g(art), moveL = g(art);

    // places: the node, the route out through its hilum, the tissue
    const N = G.node;
    e.node = F.lymphNode(back, { cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: 0, emph: 'context', follicles: N.follicles, fr: N.fr });
    F.caps(back, G.nodeCaps[0], G.nodeCaps[1], 'Lymph node', { anchor: 'middle', fill: F.tone('lymph').text });
    tissueField(back, G.tissue);
    // the tissue's name follows the mode: an acute infection has no tumor
    e.tissueCap = {
      acute: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue', { fill: F.tone('healthy').text }),
      chronic: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue / tumor', { fill: F.tone('healthy').text }),
    };
    e.arrow = F.arrow(back, G.arrow, { color: INK.lead, w: 1.4, head: 7 });
    e.arrowBusy = F.arrow(back, G.arrow, { color: T8(), w: 2.2, head: 8 });
    alpha(e.arrowBusy, 0);
    e.hilumAt = [G.arrow[0][0] - 6, G.arrow[0][1]];
    e.entryAt = G.arrow[G.arrow.length - 1];
    // where a leaving cell is shown on its way out: along the arrow (on phones only out of the
    // hilum: the arrow runs down the plate's edge)
    e.route = G.route || [e.hilumAt, ...G.arrow.slice(1, -1), e.entryAt];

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
    const nodeSlots = G.small ? ['N0', 'N1', 'N2', 'N3'] : ['N0', 'N1', 'N2', 'N3', 'N4'];
    const nW = G.small ? 3 : 5, nV = G.small ? 3 : 4;
    const looksOf = (id) => {
      const s = new Set();
      for (const segs of Object.values(e.cast[id])) for (const [, k] of segs) if (k) s.add(k);
      return [...s];
    };
    for (const id of nodeSlots) {
      const [x, y] = G.N[id];
      e.slots[id] = drawSlot(cellL, id, x, y, rT, looksOf(id), { polarity: id === 'N3' || id === 'N4' ? 0 : -30, out: -5 });
    }
    // dividing cells at N2 (D) and N1 (D2)
    for (const [id, at] of [['D', 'N2'], ['D2', 'N1']]) {
      const [x, y] = G.N[at];
      e.slots[id] = drawSlot(cellL, id, x, y, rT, ['div'], { ang: G.divAng[id] });
    }
    // tissue cells, docked
    for (let i = 0; i < nW; i++) {
      const tg = e.targets[i];
      const a = G.W[i];
      const [x, y] = polar(tg.x, tg.y, tg.r * 0.96 + rT + 4, a);
      const looks = looksOf(`W${i}`).filter((k) => !(G.small && k === 'mem' && i !== 1));
      e.slots[`W${i}`] = drawSlot(cellL, `W${i}`, x, y, rT, looks, { polarity: a + 180, out: a });
    }
    // the wave (movers): drawn at the origin, placed each render
    for (let i = 0; i < nV; i++) {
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
      const tg = e.targets[0];
      s.dock = polar(tg.x, tg.y, tg.r + rT * 2.6, 120);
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

    // the HUD and the stage tags, in the stage (an HTML pill would cover the name cards)
    {
      const [hx, hy] = G.hud;
      el('circle', { cx: hx + 7, cy: hy - 5, r: 7, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4 }, read);
      el('path', { d: `M${hx + 7},${hy - 9.5}V${hy - 5}H${hx + 10.5}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, read);
      e.hud = F.text(read, hx + 22, hy, 'Day 0', 'fk-name fk-num', { fill: INK.type });
      const [tx, ty, step] = G.tags;
      F.caps(read, tx, ty, 'Illustrative', { anchor: 'end', fill: INK.type2 });
      F.caps(read, tx, ty + step, 'Time compressed', { anchor: 'end', fill: INK.type2 });
    }
    drawLabels(e);
    drawPop(e, read);
    drawLedger(e, read);
    drawSources(e, read);
    drawKey(e, read);
    drawChart(e, chartG);
    F.lines(read, G.foot.x, G.foot.y, G.foot.lines, 'fk-note', { fill: INK.type3, lh: 15 });
    return e;
  }

  /** one T-cell slot: every look it can show, drawn once, stacked; each look carries its marks.
   *  out: the side facing away from its target (marks go there) */
  function drawSlot(p, id, x, y, r, looks, { polarity = -30, ang = 0, out = -5 } = {}) {
    const slot = { id, x, y, r, looks: {}, div: null };
    for (const look of looks) {
      const w = g(p);
      const m = drawLook(w, look, x, y, r, { polarity, ang, out, seed: 3 + id.charCodeAt(0) + (Number(id.slice(1)) || 0) * 7 });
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
        const card = CARD[look === 'termS' ? 'term' : look];
        names.add(w, { kind: look === 'termS' ? 'term' : look, name: card.name, gloss: card.gloss, fill: T8() });
      }
      alpha(w, 0);
      slot.looks[look] = { grp: w, ...m };
      if (look === 'div') slot.div = m;
    }
    return slot;
  }

  /** a cell's look, and its marks in fixed slots → { cell, tox, tcf1, lock, on, off, halves }:
   *  TOX and TCF1 on the chromatin; the brake chip and the padlock just outside the membrane, on the
   *  side away from the target, between PD-1 pins */
  function drawLook(p, look, x, y, r, { polarity, ang, out: side, seed }) {
    const out = {};
    const pinAt = (c, a) => { const [px, py, pa] = c.edge(a); F.pd1Pin(p, { x: px, y: py, ang: pa, len: Math.max(3.5, r * 0.27), r: Math.max(2, r * 0.13) }); };
    // the gap between the kit's PD-1 pins (n of them, from 12°) nearest to angle a
    const gap = (a, n) => { const st = 360 / n, b = 12 + st / 2; return b + st * Math.round((a - b) / st); };
    const cr = Math.max(5.5, r * 0.3);
    const chips = (c, a, o = cr + 2) => {
      const [cx, cy] = c.edge(a, o);
      out.on = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'on' });
      out.off = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'off' });
    };
    const lock = (c, a) => { const k = Math.max(4.6, r * 0.27); const [lx, ly] = c.edge(a, k + 3); out.lock = lockMark(p, lx, ly, k); };
    const nucMarks = (c, { tcf1 = false } = {}) => {
      out.tox = toxMark(p, c.at.nucleus[0], c.at.nucleus[1], c.r);
      if (tcf1) out.tcf1 = tcf1Mark(p, c.at.nucleus[0], c.at.nucleus[1], c.r);
    };
    switch (look) {
      case 'naive': out.cell = F.tCell(p, { x, y, r, kind: 'cd8', state: 'naive', emph: 'subject', granules: false }); break;
      case 'eff': out.cell = F.tCell(p, { x, y, r: r * 0.92, kind: 'cd8', state: 'activated', polarity, emph: 'subject', granules: true }); break;
      case 'mem': out.cell = F.tCell(p, { x, y, r: r * 0.96, kind: 'cd8', state: 'memory', emph: 'subject', granules: true }); break;
      case 'stem': {
        // ch08-two-brakes' stem-like cell: the resting killer with one PD-1 pin (moderate PD-1); no
        // granules (it kills poorly)
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'resting', emph: 'subject', granules: false });
        pinAt(c, -20);
        out.cell = c;
        nucMarks(c, { tcf1: true });
        chips(c, -64);
        break;
      }
      case 'worn': {
        // losing function: the exhausted look at subject strength (half drained), four PD-1 pins
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'exhausted', emph: 'subject', pd1: 4, seed });
        out.cell = c;
        nucMarks(c);
        chips(c, gap(side - 50, 4));
        break;
      }
      case 'term': case 'termS': {
        // ch08-two-brakes' terminal cell: the kit's exhausted killer, eight PD-1 pins
        const c = F.tCell(p, { x, y, r, kind: 'cd8', state: 'exhausted', emph: look === 'termS' ? 'subject' : 'context', pd1: 8, seed });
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
        const d = dividingT(p, { x, y, r: r * 0.95, ang });
        out.halves = d;
        // TOX in both daughters (both stay in the exhausted family); TCF1 only in the one that stays
        // (a): the one that leaves (b) loses it and becomes an effector-like cell
        out.tox = g(p);
        for (const h of [d.a, d.b]) out.tox.append(toxMark(p, h.nuc[0], h.nuc[1], h.r));
        out.tcf1 = tcf1Mark(p, d.a.nuc[0], d.a.nuc[1], d.a.r);
        const hh = r * 0.95 * 0.76;
        const [cx, cy] = polar(x, y, hh + cr + 2, ang - 90);
        out.on = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'on' });
        out.off = F.chip(p, { x: cx, y: cy, r: cr, sign: -1, state: 'off' });
        out.cell = { x, y, r, edge: (a, o = 0) => [...polar(x, y, r * 1.3 + o, a), a] };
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
      const c = s && Object.values(s.looks)[0]?.cell;
      if (s?.dock) return polar(s.dock[0], s.dock[1], G.rT + out, a);
      return c ? c.edge(a, out).slice(0, 2) : [s.x, s.y];
    };
    const mk = (key, o) => {
      const lb = F.label(labs, o);
      alpha(lb.grp, 0);
      e.labels[key] = lb.grp;
    };
    const gl = (k, lines) => (Lb[k].gloss === false ? [] : lines);
    mk('mem', { x: Lb.mem.x, y: Lb.mem.y, name: 'Memory T cells', gloss: gl('mem', ['few, fully functional']), fill: T8(), to: tgt(Lb.mem.to) });
    mk('cleared', { x: Lb.cleared.x, y: Lb.cleared.y, name: 'Infection cleared', gloss: [], fill: F.tone('healthy').text });
    mk('worn', { x: Lb.worn.x, y: Lb.worn.y, name: 'Losing function', gloss: gl('worn', ['PD-1 piles up']), fill: T8(), to: tgt(Lb.worn.to) });
    mk('term', { x: Lb.term.x, y: Lb.term.y, name: 'terminally exhausted', gloss: [], fill: T8('context'), to: tgt(Lb.term.to) });
    mk('termB', { x: Lb.term.x, y: Lb.term.y - (G.small ? 0 : 16), name: 'terminally exhausted', gloss: G.small ? [] : ['barely respond'], fill: T8('context'), to: tgt(Lb.term.to) });
    mk('termS', { x: Lb.term.x, y: Lb.term.y - (G.small ? 0 : 16), name: 'terminally exhausted', gloss: G.small ? [] : ['barely respond'], fill: T8(), to: tgt(Lb.term.to) });
    mk('stem', { x: Lb.stem.x, y: Lb.stem.y, name: 'stem-like (progenitor)', gloss: gl('stem', ['the reserve renews itself']), fill: T8(), to: tgt(Lb.stem.to) });
    mk('stemB', { x: Lb.stem.x, y: Lb.stem.y, name: 'stem-like (progenitor)', gloss: gl('stem', ['divides']), fill: T8(), to: tgt(Lb.stem.to) });
    mk('newc', { x: Lb.newc.x, y: Lb.newc.y, anchor: Lb.newc.anchor || 'start', name: 'New effector-like cells', gloss: gl('newc', ['from the reserve, TOX+']), fill: T8(), to: tgt(Lb.newc.to) });
    mk('removed', { x: Lb.removed.x, y: Lb.removed.y, anchor: Lb.removed.anchor, name: 'Reserve removed', gloss: ['no stem-like cells left'], fill: T8() });
  }

  function drawPop(e, p) {
    e.pop = e.G.pop.map(([x, y, anchor]) => {
      const t = F.text(p, x, y, [['T cells: ', 'fk-gloss', INK.type2], ['few', 'fk-name', INK.type]], 'fk-gloss', { anchor });
      return { t, word: t.lastChild };
    });
  }

  // ---------------------------------------------------------------- function per cell (steps 1–4)
  function drawLedger(e, p) {
    const { G } = e, R = G.read;
    const icon = (q, k, x, y) => {
      const r = 10;
      if (k === 'eff') F.tCell(q, { x, y, r, kind: 'cd8', state: 'activated', polarity: -20, emph: 'subject', granules: false });
      else if (k === 'mem') F.tCell(q, { x, y, r: r * 0.92, kind: 'cd8', state: 'memory', emph: 'subject', granules: false });
      else if (k === 'stem') F.tCell(q, { x, y, r, kind: 'cd8', state: 'resting', emph: 'subject', granules: false });
      else if (k === 'worn' || k === 'exh') F.tCell(q, { x, y, r, kind: 'cd8', state: 'exhausted', emph: 'subject', pd1: 4, seed: 5 });
      else F.tCell(q, { x, y, r, kind: 'cd8', state: 'exhausted', emph: 'context', pd1: 6, seed: 6 });
    };
    // columns per variant: [look, name]; the worn variant compares the same cells at day 8 and day 20
    const VAR = {
      eff: [['eff', 'Effector']], mem: [['mem', 'Memory']], worn: [['eff', 'Day 8'], ['worn', 'Day 20']],
      exh: [['exh', 'Exhausted'], ['term', 'Terminal']], stem: [['stem', 'Stem-like'], ['term', 'Terminal']],
    };
    const cw = 62, c1 = R.x + R.w - cw / 2, c0 = c1 - cw;
    const rowH = G.small ? 23 : 26;
    for (const [v, cols] of Object.entries(VAR)) {
      const q = g(p);
      F.caps(q, R.x, R.y, 'Function per cell', { fill: INK.type2 });
      const cx = (j) => (cols.length === 1 ? c1 : j ? c1 : c0);
      cols.forEach(([k, name], j) => {
        icon(q, k, cx(j), R.y + 30);
        F.text(q, cx(j), R.y + 60, name, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      });
      const y0 = R.y + 86;
      FN.forEach((f, i) => {
        const yy = y0 + i * rowH;
        el('line', { x1: R.x, x2: R.x + R.w, y1: yy - rowH + 8, y2: yy - rowH + 8, stroke: INK.frame, 'stroke-width': 1 }, q);
        F.text(q, R.x, yy, f, 'fk-gloss', { fill: INK.type });
        cols.forEach(([k], j) => sign(q, cx(j), yy - 4.5, FUN[k][i], 10));
      });
      alpha(q, 0);
      e.ledger[v] = q;
    }
  }

  // ---------------------------------------------------------------- new T cells since release (step 5, free)
  function drawSources(e, p) {
    const { G } = e, R = G.read, narrow = R.w < 200;
    const q = g(p);
    if (narrow) { F.caps(q, R.x, R.y, 'New T cells', { fill: INK.type2 }); F.caps(q, R.x, R.y + 16, 'since release', { fill: INK.type2 }); }
    else F.caps(q, R.x, R.y, 'New T cells since release', { fill: INK.type2 });
    const top = R.y + (narrow ? 42 : 28);
    const rowGap = narrow ? 50 : 58;
    const ir = narrow ? 7.5 : 9, step = narrow ? 18 : 25;
    const rows = [
      { name: 'from the reserve', n: narrow ? 7 : 8, kind: 'new' },
      { name: 'from terminal cells', n: 1, kind: 'term' },
    ];
    e.src = rows.map((row, k) => {
      const y = top + k * rowGap;
      F.text(q, R.x, y, row.name, 'fk-name', { fill: INK.type });
      const word = F.text(q, R.x + R.w, narrow ? y + 22 : y, 'none', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      const icons = [];
      for (let i = 0; i < row.n; i++) {
        const w = g(q);
        const cx = R.x + ir + 1 + i * step, cy = y + (narrow ? 18 : 22);
        if (row.kind === 'new') {
          // the new effector-like cell's two PD-1 pins (blocking PD-1 does not remove it)
          const c = F.tCell(w, { x: cx, y: cy, r: ir, kind: 'cd8', state: 'activated', polarity: 0, emph: 'subject', granules: false });
          for (const a of [100, -100]) { const [px, py, pa] = c.edge(a); F.pd1Pin(w, { x: px, y: py, ang: pa, len: 3.5, r: 2 }); }
        }
        else F.tCell(w, { x: cx, y: cy, r: ir, kind: 'cd8', state: 'exhausted', pd1: 5, emph: 'context', seed: 7 });
        alpha(w, 0);
        icons.push(w);
      }
      const none = el('line', { x1: R.x, x2: R.x + 56, y1: y + (narrow ? 18 : 22), y2: y + (narrow ? 18 : 22), stroke: INK.frame, 'stroke-width': 1.4 }, q);
      return { word, icons, none };
    });
    alpha(q, 0);
    e.ledger.src = q;
  }

  // ---------------------------------------------------------------- the marks, named once
  function drawKey(e, p) {
    const { G } = e, K = G.key, rT = 11;
    const head = F.caps(p, K.x, K.y, 'Marks', { fill: INK.type2 });
    e.keyHead = head;
    alpha(head, 0);
    const cellAt = (q, x, y, st = 'resting') => F.tCell(q, { x, y, r: rT, kind: 'cd8', state: st, emph: 'subject', granules: false, pd1: st === 'exhausted' ? 0 : 8 });
    // [name, gloss, name on two lines (phones), icon, gloss on phones (lines; shown even without K.gloss)]
    const D = {
      mem: ['Memory T cell', 'the hairline ring', ['Memory', 'T cell'], (q, x, y) => cellAt(q, x, y, 'memory')],
      brakeOn: ['PD-1 brake on', 'an inhibitory signal', ['PD-1 brake', 'on'], (q, x, y) => F.chip(q, { x, y, r: 8, sign: -1, state: 'on' })],
      brakeOff: ['PD-1 brake released', 'until treatment stops, day 50', ['PD-1 brake', 'released'], (q, x, y) => F.chip(q, { x, y, r: 8, sign: -1, state: 'off' }), ['until treatment', 'stops, day 50']],
      tox: ['TOX', 'every exhausted-family cell', ['TOX'], (q, x, y) => { const c = cellAt(q, x, y); toxMark(q, c.at.nucleus[0], c.at.nucleus[1], rT * 1.2); }],
      // the gloss names the reserve only once step 4 does (render switches it)
      tcf1: ['TCF1', 'kept by the reserve', ['TCF1'], (q, x, y) => { const c = cellAt(q, x, y); tcf1Mark(q, c.at.nucleus[0], c.at.nucleus[1], rT * 1.2); }],
      lock: ['terminal (TCF1 lost)', '', ['terminal', '(TCF1 lost)'], (q, x, y) => lockMark(q, x, y - 1, 6)],
    };
    for (const [k, [name, gloss, two, icon, glossTwo]] of Object.entries(D)) {
      const q = g(p);
      icon(q, K.x + 11, -4);
      if (K.wrap) F.lines(q, K.x + 30, 0, two, 'fk-gloss', { fill: INK.type, lh: 15 });
      else F.text(q, K.x + 30, 0, name, 'fk-gloss', { fill: INK.type });
      if (gloss && K.gloss) {
        const t = F.text(q, K.x + 30, 15, gloss, 'fk-gloss', { fill: INK.type3 });
        if (k === 'tcf1') e.tcf1Gloss = t;
      } else if (glossTwo) F.lines(q, K.x + 30, 15 * two.length, glossTwo, 'fk-gloss', { fill: INK.type3, lh: 15 });
      alpha(q, 0);
      e.key[k] = q;
    }
  }

  // ---------------------------------------------------------------- the chart (drawn on the plate, kit grammar)
  function drawChart(e, p) {
    const { G } = e, C = G.chart, cmp = C.compact;
    const cd8 = F.tone('cd8', 'subject');
    const ghostCol = F.tone('cd8', 'context').line;
    const SER = [
      { id: 'A', name: 'Antigen', color: ROLE.hot.lit, text: ROLE.hot.text, dash: '8 6', w: 2.6 },
      { id: 'T', name: 'Specific T cells', color: cd8.line, text: cd8.text, dash: null, w: 2.8 },
      { id: 'F', name: 'Function per cell', color: INK.type2, text: INK.type2, dash: '0.1 6', w: 3.2 },
    ];
    // header: the y title and a legend in a row of its own (each name has its own room)
    F.caps(p, C.x, C.y + 12, 'Relative level', { fill: INK.type2 });
    const legend = [...SER, { id: 'g1', name: cmp ? 'no release' : 'T cells, no release', color: ghostCol, text: INK.type3, dash: null, w: 2.2, ghost: 'release' }, { id: 'g2', name: cmp ? 'with the reserve' : 'T cells, with the reserve', color: ghostCol, text: INK.type3, dash: null, w: 2.2, ghost: 'noreserve' }];
    e.legendGhost = {};
    let lx = C.x + (cmp ? 0 : C.mid ? 136 : 170), ly = C.y + 12;
    const colW = (C.w - 0) / 2;
    legend.forEach((s, i) => {
      const q = g(p);
      if (cmp) { const j = Math.min(i, 3); lx = C.x + (j % 2) * colW; ly = C.y + 32 + Math.floor(j / 2) * 19; }
      else if (C.mid && i >= 3) { lx = C.x; ly = C.y + 34; }
      el('line', { x1: lx, x2: lx + 24, y1: ly - 4.5, y2: ly - 4.5, stroke: s.color, 'stroke-width': s.w, 'stroke-dasharray': s.dash, 'stroke-linecap': 'round' }, q);
      const t = F.text(q, lx + 31, ly, s.name, 'fk-gloss', { fill: s.ghost ? INK.type3 : s.text });
      if (s.ghost) { e.legendGhost[s.ghost] = q; alpha(q, 0); }
      if (!cmp && i < 3) lx += 31 + measure(t) + 26;
    });
    const top = C.y + (cmp ? 64 : C.mid ? 70 : 50);
    const x0 = C.x + (cmp ? 6 : 16), x1 = C.x + C.w - (cmp ? 10 : 18), y0 = top + (cmp ? 20 : 26), y1 = C.y + C.h - 24;
    const X = (d) => x0 + ((x1 - x0) * d) / 60, Y = (v) => y1 - (y1 - y0) * v;
    e.X = X; e.Y = Y; e.y0 = y0; e.y1 = y1;
    // bands (behind): the release, named in the strip above the curves
    e.bands = {};
    const bandW = F.mix(F.ramp('lymph').wash, INK.plate, 0.35);
    // the release band says why it ends (treatment stops), shortened to fit narrower plates
    const BAND = {
      release: cmp ? ['Released to day 50'] : [C.mid ? 'Released' : 'PD-1 brake released', ' until day 50 (treatment stops)'],
      noreserve: cmp ? ['No reserve'] : ['Released, no reserve', ', until day 50'],
    };
    for (const [k, [name, rest]] of Object.entries(BAND)) {
      const q = g(p);
      el('rect', { x: X(35), y: top, width: X(50) - X(35), height: y1 - top, fill: bandW, class: 'fk-ground', 'data-fk-ground': '' }, q);
      if (cmp) F.text(q, X(35) - 5, top + 13, name, 'fk-gloss', { fill: INK.type2, anchor: 'end' });
      else F.text(q, X(35) + 7, top + 15, [[name, 'fk-gloss', INK.type2], [rest, 'fk-gloss', INK.type3]], 'fk-gloss');
      alpha(q, 0);
      e.bands[k] = q;
    }
    // axes: no numbers on y; day ticks
    el('line', { x1: x0, y1: top, x2: x0, y2: y1, stroke: INK.lead, 'stroke-width': 1 }, p);
    el('line', { x1: x0, y1, x2: x1, y2: y1, stroke: INK.lead, 'stroke-width': 1 }, p);
    for (let d = 0; d <= 60; d += cmp ? 20 : 10) {
      el('line', { x1: X(d), y1, x2: X(d), y2: y1 + 4, stroke: INK.lead, 'stroke-width': 1 }, p);
      F.text(p, X(d), y1 + 18, d === 60 ? 'Day 60' : String(d), 'fk-gloss fk-num', { fill: INK.type3, anchor: d === 60 ? 'end' : d === 0 ? 'start' : 'middle' });
    }
    // the comparison curve, then the three series, then the playhead
    e.ghost = el('path', { d: '', fill: 'none', stroke: ghostCol, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
    e.series = SER.map((s) => ({ ...s, path: el('path', { d: '', fill: 'none', stroke: s.color, 'stroke-width': s.w, 'stroke-dasharray': s.dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p) }));
    // the playhead: a rule from the curves' top down (the band's name strip above stays clear)
    e.head = g(p);
    el('line', { x1: 0, y1: y0 - 4, x2: 0, y2: y1, stroke: INK.type2, 'stroke-width': 1.2 }, e.head);
  }
  const measure = (t) => { try { return t.getComputedTextLength(); } catch { return t.textContent.length * 7; } };

  // ================================================================ render: a pure function of the state
  const cur = () => (owner === 'free' ? FS : SS);
  /** TOX is shown on the cells (step 3 on; free play from about day 15) */
  const wornIsExhausted = () => { const S = cur(); return model(S.scen, S.day).tox * S.rv.tox > 0.5; };
  /** the reserve carries its name, "stem-like (progenitor)" (step 4 on; free play once TOX shows) */
  const stemNamed = () => cur().rv.stem > 0.5 && wornIsExhausted();
  function render(S) {
    if (!E) return;
    const M = model(S.scen, S.day);
    const { G } = E, rv = S.rv, d = S.day, scen = S.scen;
    textOf(E.hud, `Day ${Math.floor(d + 1e-6)}`);
    alpha(E.scene, 1 - S.veil);
    alpha(E.tissueCap.acute, scen === 'acute' ? 1 - S.veil : 0);
    alpha(E.tissueCap.chronic, scen === 'acute' ? 0 : 1 - S.veil);
    const reserveK = scen === 'noreserve' && d >= 35 - 1e-6 ? 1 - S.cut : 1;
    const toxA = M.tox * rv.tox;
    const chipOn = (look) => (look === 'worn' ? M.brake : M.chronic ? 1 : 0) * (1 - M.block);
    let sig = '';

    // T cells in the node and the tissue
    for (const [id, s] of Object.entries(E.slots)) {
      const segs = E.cast[id][scen];
      const on = looksAt(segs, d);
      for (const [look, L] of Object.entries(s.looks)) {
        let a = on[look] || 0;
        if ((look === 'stem' || look === 'div') && M.chronic) a *= reserveK;
        alpha(L.grp, a);
        if (a > 0.5) sig += `${id}${look}`;
        markAlphas(L, look, M, rv, toxA, chipOn(look));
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
      const on = looksAt(E.cast[id][scen], d);
      const src = s.from || [E.divB('D').x, E.divB('D').y];
      const { x, y, a: k } = travel(s.path(src), clamp01((d - w.t0) / TRAVEL));
      setA(s.wrap, 'transform', `translate(${r2(x)} ${r2(y)})`);
      const offNew = 1 - clamp01((d - 52 - i) / XF);   // it turns 'worn' at day 52 + i
      for (const [look, L] of Object.entries(s.looks)) {
        const a = scen !== 'release' || d < w.t0 ? 0 : look === 'new' ? k * offNew : (on[look] || 0);
        alpha(L.grp, a);
        if (a > 0.5) sig += `${id}${look}`;
        markAlphas(L, look, M, rv, toxA, chipOn(look));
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
    const L = E.labels, term = (scen === 'chronic' || scen === 'release' || scen === 'noreserve') ? smooth((d - 23) / 1.2) * rv.lock : 0;
    const relK = M.rel ? smooth((d - 36) / 1) : 0;
    alpha(L.mem, scen === 'acute' ? smooth((d - 25.5) / 1.5) : 0);
    alpha(L.cleared, scen === 'acute' ? smooth((d - 19) / 1.5) : 0);
    alpha(L.worn, M.chronic ? smooth((d - 12.5) / 1.5) * (1 - smooth((d - 21.4) / 0.6)) : 0);
    alpha(L.term, term * (1 - relK));
    alpha(L.termB, scen === 'release' ? term * relK : 0);
    alpha(L.termS, scen === 'noreserve' ? term * relK : 0);
    // the reserve's name: from step 4 (free play: as TOX shows, with the card's name)
    const stemK = M.chronic ? rv.stem * smooth((toxA - 0.3) / 0.4) * smooth((d - 12.5) / 1.5) * reserveK : 0;
    const burst = scen === 'release' ? relK * (1 - smooth((d - 50) / 1)) : 0;
    alpha(L.stem, stemK * (1 - burst));
    alpha(L.stemB, stemK * burst);
    alpha(L.newc, scen === 'release' ? smooth((d - 40.5) / 1) * (1 - smooth((d - 51) / 1)) : 0);
    alpha(L.removed, scen === 'noreserve' && d >= 35 - 1e-6 ? smooth((S.cut - 0.65) / 0.35) : 0);

    // population words
    M.pop.forEach((v, i) => textOf(E.pop[i].word, popWord(i === 0 && reserveK < 1 ? lerp(0.02, v, reserveK) : v)));

    // the readout column: function per cell (steps 1–4), new T cells since release (step 5)
    // (nothing before the first effectors, around day 5: naive cells have no functions to list)
    const led = scen === 'acute' ? [[4.5, 'eff'], [22, 'mem']] : M.rel ? [[4.5, 'eff'], [13, 'worn'], [23, 'exh'], [31, 'stem'], [35.5, 'src']] : [[4.5, 'eff'], [13, 'worn'], [23, 'exh'], [31, 'stem']];
    const ledOn = looksAt(led, d);
    if (reserveK < 1) { ledOn.stem = (ledOn.stem || 0) * reserveK; ledOn.src = Math.max(ledOn.src || 0, 1 - reserveK); }   // the reserve just removed
    for (const [k, q] of Object.entries(E.ledger)) alpha(q, ledOn[k] || 0);
    sourcesAt(M, d);

    // the key: entries in the order they are introduced, packed from the top
    const show = {
      mem: scen === 'acute' ? smooth((d - 22) / 1.5) : 0,
      brakeOn: M.chronic ? smooth((M.brake - 0.3) / 0.4) * (1 - smooth((M.block - 0.3) / 0.4)) : 0,
      brakeOff: M.chronic ? smooth((M.block - 0.3) / 0.4) : 0,
      tox: M.chronic ? smooth((toxA - 0.3) / 0.4) : 0,
      tcf1: M.chronic ? rv.tcf1 * smooth((d - 12) / 1.5) * reserveK : 0,
      lock: term,
    };
    // (the released brake shares the brake's row; on phones its gloss lines push the rows below
    // down as it fades in)
    const K = G.key;
    let ky = K.y + 28, kPrev = ky;
    alpha(E.keyHead, Math.max(...Object.values(show)) > 0.01 ? 1 : 0);
    for (const k of ['mem', 'brakeOn', 'brakeOff', 'tox', 'tcf1', 'lock']) {
      const a = show[k];
      alpha(E.key[k], a);
      const extra = k === 'brakeOff' ? (K.offExtra || 0) * a : 0;
      if (k === 'brakeOff' && show.brakeOn > 0.01 && a > 0.01) { setA(E.key[k], 'transform', `translate(0 ${r2(kPrev)})`); ky += extra; continue; }
      setA(E.key[k], 'transform', `translate(0 ${r2(ky)})`);
      if (a > 0.01) { kPrev = ky; ky += K.step + extra; }
    }
    textOf(E.tcf1Gloss, stemNamed() ? 'kept by the reserve' : 'kept by cells in the node');

    renderChart(S, M);
    // the names that change with the state (TOX shown, the reserve named) refresh the accessible names too
    sig += `${toxA > 0.5 ? 'x' : ''}${stemNamed() ? 'n' : ''}`;
    if (owner === 'free' && sig !== lastSig) { lastSig = sig; names.sync(); }
  }
  let lastSig = '';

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
    markAlphas(L, 'new', M, rv, toxA, 1 - M.block);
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

  function sourcesAt(M, d) {
    if (!E.src) return;
    const rel = M.rel;
    const [res, ter] = E.src;
    const nRes = M.scen === 'release' ? res.icons.filter((_, i) => d >= 36 + i * 1.1).length : 0;
    res.icons.forEach((w, i) => alpha(w, M.scen === 'release' ? smooth((d - 36 - i * 1.1) / 0.5) : 0));
    textOf(res.word, nRes === 0 ? 'none' : nRes <= 2 ? 'few' : nRes <= 5 ? 'some' : 'many');
    alpha(res.none, rel && nRes === 0 ? 1 : 0);
    const nT = rel && d >= 41 ? 1 : 0;
    ter.icons.forEach((w) => alpha(w, rel ? smooth((d - 41) / 0.5) : 0));
    textOf(ter.word, nT ? 'barely any' : 'none');
    alpha(ter.none, rel && !nT ? 1 : 0);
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
      setA(s.path, 'd', p.length > 1 ? F.polyD(p) : '');
    }
    const gs = S.scen === 'release' ? 'chronic' : S.scen === 'noreserve' ? 'release' : null;
    const gOn = gs && d >= 35 - 1e-6;
    setA(E.ghost, 'd', gOn ? F.polyD(pts(CURVE[gs].T, 35, 60)) : '');
    alpha(E.legendGhost.release, S.scen === 'release' && gOn ? 1 : 0);
    alpha(E.legendGhost.noreserve, S.scen === 'noreserve' && gOn ? 1 : 0);
    alpha(E.bands.release, S.scen === 'release' && gOn ? 1 : 0);
    alpha(E.bands.noreserve, S.scen === 'noreserve' && gOn ? 1 : 0);
    for (const s of E.series) alpha(s.path, 1 - S.veil);
    setA(E.head, 'transform', `translate(${r2(E.X(d))} 0)`);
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
