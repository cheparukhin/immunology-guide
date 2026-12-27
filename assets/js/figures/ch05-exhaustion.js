// ch05-exhaustion · Figure 5.4 "Exhaustion and the stem-like reserve", on the Focus kit (assets/js/focus/).
//
// One map of one CD8 clone's response: the lymph node (where the stem-like reserve lives, round a dendritic
// cell) → its hilum → a piece of infected tissue or tumour, with the lead cell's names in the margin; under them
// the day 0–60 chart and the state's comparison. A DETERMINISTIC KEYFRAMED model (FIGURE-AUDIT §2A): every curve,
// cell, mark, label and readout is a pure function of (scenario, day, cut, reveal), so Back, dot jumps and
// reduced motion land on identical frames.
//   Step 1  acute: expansion, clearance, contraction to a few memory cells (day 60).
//   Step 2  chronic: function falls, PD-1 piles up and meets PD-L1 (day 20); the reserve is already drawn in
//           the node (resting cells with one PD-1), not yet named.
//   Step 3  TOX marks every exhausted-family cell; the terminal cells (TCF1 lost) close their chromatin, and the
//           node's cells show TCF1 (day 27).
//   Step 4  the reserve is named "stem-like (progenitor)"; one stem-like cell divides: one daughter stays (it
//           keeps TCF1), the other loses TCF1 and leaves for the tissue (day 35).
//   Step 5  a drug antibody covers every PD-1: the reserve divides, a wave of new TOX+ effector-like cells reaches
//           the tissue and kills; the terminal cells, just as covered, barely change (day 45). The release lasts
//           until day 50; by day 60 the cells re-exhaust.
//   Free (after step 5, §4 rule 21): Acute | Chronic, Play/Pause, Replay, "Release the PD-1 brake"
//   and, once used, "Remove the stem-like reserve, then try again". Play advances the day on
//   ctx.loop (8 days/s); under reduced motion it steps through the keyframes as still snapshots.
//
// The brake is a contact. A killer in the tissue is docked (F.dock): its receptor closed on a viral peptide, and
// beside that pair one PD-1 on the target's PD-L1, with the "−" at the pair and nowhere else. In the node the same
// pair stands between one stem-like cell and the dendritic cell. While PD-1 is blocked the pair is parted: every
// PD-1 on every cell carries an antibody, and PD-L1 stands free.
//
// A T cell's state is told by the cell: fresh (deep blue, round or crawling, a large open nucleus, granules),
// losing function (the kit's exhausted cell, grade 0, three PD-1), terminal (grade 1, five PD-1: pale and slack, the
// nucleus small and dark, its chromatin closed in bands). Its tone never says whether it is the step's subject.
//
// The tissue is drawn, not framed: pale body cells packed round the infected ones and round the lane the T cells
// come in by, its edge the edge of its cells. The two infected cells that the worn killers hold (T0, T1) live
// through the release; the three that the new cells reach are killed, and until each is cleared its corpse stays held:
// it lies against its killer, whose receptor is still closed on the last of its MHC.
//
// The population words count the cells drawn in each place (none, few: 1–2, some: 3, many: 4 or more).
// The chart is shared/chart.js on the plate. Captions are the draft's steps (content/drafts/05-t-cells.md), through
// the site stepper. Hover, tap or keyboard names any cell (F.namer; Tab starts at the T cells).
//
// The mount draws what step 1 opens on. Every other look, label and table has a stage of its own (LATER): 1, what an acute
// infection shows from day 6 on; 2, what a chronic one adds; 3, the release and the cells that travel. They are drawn in that
// order in idle time, or as soon as the state on show needs them (render), or a control is pressed that leads to one.
import * as F from '../focus/index.js';
import { scale as ckScale, chartRoot, axis as ckAxis, line as ckLine, pathD, band as ckBand, cursor as ckCursor, directLabel } from './shared/chart.js';

const ID = 'ch05-exhaustion';
const { g, el, polar, INK, ROLE } = F;

const LAYOUTS = { desktop: { w: 1152, h: 736 }, tablet: { w: 600, h: 960 }, compact: { w: 328, h: 1086 } };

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
/** a place's population word, from the number of T cells drawn there */
const countWord = (n) => (n < 1 ? 'none' : n <= 2 ? 'few' : n === 3 ? 'some' : 'many');
// the keyboard's order (F.namer order): T-cell kinds first, the one each step introduces leading
const TAB = ['new', 'div', 'naive', 'eff', 'mem', 'worn', 'stem', 'term', 'dc'];

/** a keyframe list's intervals and the curve's slope at each key, worked out once: { dx, m } */
const SLOPES = new WeakMap();
function slopes(keys) {
  if (SLOPES.has(keys)) return SLOPES.get(keys);
  const n = keys.length, dx = [], sl = [];
  for (let i = 0; i < n - 1; i++) { dx.push(keys[i + 1][0] - keys[i][0]); sl.push((keys[i + 1][1] - keys[i][1]) / dx[i]); }
  const m = keys.map((_, i) => (i === 0 ? sl[0] : i === n - 1 ? sl[n - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : (sl[i - 1] + sl[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (sl[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / sl[i], b = m[i + 1] / sl[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * sl[i]; m[i + 1] = t * b * sl[i]; }
  }
  const out = { dx, m };
  SLOPES.set(keys, out);
  return out;
}
/** a keyframe list [[day, v], ...] at day d, monotone cubic (Fritsch–Carlson; no overshoot); null before its first key */
function sample(keys, d) {
  const n = keys.length;
  if (d < keys[0][0] - 1e-9) return null;
  if (d >= keys[n - 1][0]) return keys[n - 1][1];
  const { dx, m } = slopes(keys);
  let i = 0; while (d > keys[i + 1][0]) i++;
  const t = (d - keys[i][0]) / dx[i], t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * dx[i] * m[i] + (-2 * t3 + 3 * t2) * keys[i + 1][1] + (t3 - t2) * dx[i] * m[i + 1];
}

/** everything the picture reads, at (scenario, day) */
function model(scen, day) {
  const C = CURVE[scen], chronic = CHRONIC.has(scen), rel = scen === 'release' || scen === 'noreserve';
  const A = sample(C.A, day) ?? 0;
  return {
    scen, day, chronic, rel,
    A, T: sample(C.T, day) ?? 0, F: sample(C.F, day),
    tox: chronic ? smooth((day - 12) / 6) : 0,          // TOX rises in the second week
    brake: chronic ? smooth((day - 10) / 5) : 0,        // PD-1 piles up as function falls
    block: rel ? smooth((day - 35) / 1.2) * (1 - smooth((day - 50) / 1.2)) : 0,   // PD-1 blocked, days 35–50
  };
}

// ------------------------------------------------------------------ the cast: who is where, when
// A slot's schedule is a list of [day, look] (look null: absent). Consecutive looks cross-fade over
// XF days from their day; no boundary sits within XF before a step's end day (20, 27, 35, 45, 60).
const XF = 1.6;
// a dividing cell's radius, as a share of the T-cell radius (the kit's dividing T cell is 2.2 r long)
const DIV_R = 1.36;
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
// most tissue cells, not all, end up terminal, and the same two are terminal from step 3 on)
const TERM = [25, null, 22];

const N1C = [[3.5, 'eff'], [11.5, 'stem']], N2C = [[4, 'eff'], [12, 'stem']];
const CAST = {
  // node: N0..N2 become the reserve in chronic infection, N0 at the dendritic cell; N2 (as D) and N1 (as D2) divide
  // acute: the effectors contract over two weeks; a few become memory cells
  N0: sched([[0, 'naive'], [3, 'eff'], [22, 'mem']], [[0, 'naive'], [3, 'eff'], [11, 'stem']]),
  N1: sched([[3.5, 'eff'], [15, null]], N1C, stemGap(N1C, DIV.release2)),
  N2: sched([[6, 'eff'], [23.5, 'mem']], stemGap(N2C, DIV.chronic), stemGap(N2C, DIV.release), stemGap(N2C, DIV.chronic.slice(0, 1))),
  N3: sched([[7, 'eff'], [14, null]], [[7, 'eff'], [13, null]]),
  D: sched([[3, 'div'], [6, null]], divSegs(DIV.chronic), divSegs(DIV.release), divSegs(DIV.chronic.slice(0, 1))),
  D2: sched([], [], divSegs(DIV.release2), []),
  // a fourth killer in the tissue; in chronic infection it wears out, and dies once a new cell has come in from the node
  X: sched([[7.5, 'eff'], [13.8, null]], ...[38, 37.2, 48].map((end) => [[7.5, 'eff'], [12.8, 'worn'], [end, null]])),
  // the second memory cell, patrolling the cleared tissue
  R: sched([[23.6, 'mem']], []),
};
// tissue: W0 and W2 docked on the target T0, W1 on T1 (W0 is one of the tissue's two memory cells in acute
// infection; R the other)
for (let i = 0; i < 3; i++) {
  const ac = [[6 + 0.5 * i, 'eff'], [[23, 15.5, 17][i], i ? null : 'mem']];
  const ch = [[6 + 0.5 * i, 'eff'], [12 + 0.6 * i, 'worn'], ...(TERM[i] ? [[TERM[i], 'term']] : [])];
  CAST[`W${i}`] = sched(ac, ch);
}
// the release wave: five new effector-like cells travel from the node to targets, the last of them between the two
// at day 45; after day 50 (the brake returns) they wear out again
const WAVE = [35.5, 36.8, 38.1, 39.4, 44].map((t0, i) => ({ t0, worn: 51.5 + 0.7 * i, term: 56.2 + 0.5 * i }));
const TRAVEL = 3;
WAVE.forEach((w, i) => { CAST[`V${i}`] = sched([], [], [[w.t0, 'new'], [w.worn, 'worn'], [w.term, 'term']], []); });
// and in chronic infection the daughter that leaves at each division: it docks where V0 or X would, and wears out in its turn
DIV.chronic.forEach((v, i) => { CAST[`M${i}`] = sched([], [[v.split, 'new'], [[45, 57][i], 'worn']], [], []); });
// every cell that travels: its scenario, the day it sets out, how long it takes, and the dividing cell it comes from
const MOVE = { ...Object.fromEntries(WAVE.map((w, i) => [`V${i}`, { scen: 'release', t0: w.t0, days: TRAVEL, lane: i % 2 }])), ...Object.fromEntries(DIV.chronic.map((v, i) => [`M${i}`, { scen: 'chronic', t0: v.split, days: v.b - v.split, lane: 0, from: 'D' }])) };
const DOCK_OF = { M0: 'V0', M1: 'X' };
// who kills a target, by scenario: its corpse keeps against them (V4 comes to one already dead, and touches nothing)
const KILLERS = { acute: ['W0', 'W1', 'W2', 'X'], release: ['V0', 'V1', 'V2', 'V3'] };
// the docked cells that outlive their target, and the looks they then have once it is cleared: free of it, in the same place (an
// acute infection's effectors move off a little, clear of the healed tissue)
const LOOSE = { W0: ['eff'], W1: ['eff'], W2: ['eff'], X: ['eff'], V0: ['new', 'worn', 'term'], V1: ['new', 'worn', 'term'], V2: ['new', 'worn'], V4: ['new', 'worn'] };
// days a killed target stays before it is cleared: until the killers on it are done (acute), past day 45 (release)
const STAY = { acute: 5, release: 4.5 };
// where each slot is counted (a dividing cell stands in its parent's place)
const PLACE = { D: 'N2', D2: 'N1' };
// the stage at which a look of a cell that is there from the start is first needed (none: step 1 opens on it, or comes to it at once)
const LATER = { mem: 1, worn: 2, term: 2, stem: 2 };
// a crawling cell's outline reaches 1.2 r: drawn at this share of rT, it reads as the same size as a round one
const CRAWL = 0.88;

// ================================================================== geometry per layout
// Positions in layout units. rT: a T cell's radius (each differs a little: SIZE); rC: an infected cell's; gap: what
// lies between a docked cell and its target, room for PD-1 on PD-L1.
// T: the tissue's five infected cells, each unlike the next: [x, y, k (its size), sides, seed, virions, pins:
//   [[deg, pin], ...] on what of its rim is free].  dock: where each tissue slot sits, as [target, deg, the side of the
//   contact its PD-1 stands on (1: clockwise round the target)]; V: the wave's docks. W0mem: where W0 rests once it is a
//   memory cell; R: the other one.
// virion: a virion's radius in every infected cell.
// lead: how much larger the lead pair's contact (W2 on T0) is drawn.
// dc: the dendritic cell [x, y, r, seed], dcName: its name; N: the node's slots; N0 is docked on it at `at0` = [deg, side, how far off]; mem: where one
//   rests as a memory cell, its ring clear of everything; eff: where one stands, and the way it faces, as an effector, drawn out as it crawls.
// pins: where each cell's PD-1 stand (degrees round it), clear of its neighbours and of the names' leaders: first the place of the one
//   that a contact holds, once it is parted from it.
// tissue: the ground the cells are packed in, the packing radius of the pale ones, and `lane`: where none of them stands
//   besides the killers' own places: the way in from the node.
// route: after the hilum, the arrow's points; `out`, where a leaving cell is shown last (or its whole way); go: the way it faces;
//   keepWay: the arrow stays while a cell is on it, where there is room for its head below the cell.
// seat: where the card of a kind opens (its top left corner), while the readout is a table of functions (the tally is longer).
// read: the state's comparison (`across`: a cell kind to a row, its functions across; else a function to a row).
// labels: { x, y, anchor, to: [slot, deg, look] } (a leader to the cell's rim; `alt`, to that one while it shows) or { mark, slot = 'W2', look } (to a mark);
//   `from`: where the leader starts, where the block's own side will not do. stays, leaves: the signs at the two daughters, by the
//   angle (`deg`) and the distance (`off`) from the daughter's rim.
const DESK = {
  rT: 44, rC: 52, virion: 7, gap: 27, lead: 1.3, hud: [24, 36], tags: [1128, 32, 20], chars: 30,
  node: { cx: 172, cy: 274, rx: 150, ry: 212, hilum: 0, follicles: [-60, 48, 130], fr: 0.17, core: [0.87, 0.86] },
  nodeCaps: [176, 50],
  dc: [116, 164, 40, 14], at0: [18, 1, 101], dcName: [178, 104, 'middle'],
  N: { N1: [92, 292], N2: [206, 346], N3: [142, 408] }, mem: { N0: [226, 212] },
  divAng: { D: -24, D2: 68 },
  pins: { N0: [136], N1: [-38], N2: [16], D: [78, 8], D2: [186, 30], G: [-54, 98], W0: [-46, -104, 88, 60, 116], W1: [220, 150, 118], W2: [36, -108, 192, -38, 156], X: [164, -46, 92],
    V0: [-120, 176, -62, -160, 20], V1: [-24, 172, -100, 28, 210], V2: [8, 128, 60, 96, 170], V3: [-98, -2, 118, 78, -50], V4: [-30, 98, 40, -70, 130] },
  route: [[452, 274]], out: [[404, 274]], go: 0,
  tissue: { cx: 690, cy: 283, rx: 244, ry: 224, cell: 31, seed: 5, lane: [[486, 280, 46], [560, 320, 30], [604, 300, 34], [690, 280, 30]], beside: ['V3', 'W2'], fibres: [[518, 258, 124, 5], [566, 298, 130, -6], [674, 262, 104, 12], [560, 222, 100, -18], [644, 232, 88, 20], [506, 334, 110, 8], [630, 346, 118, -5], [540, 288, 84, 10]] },
  tissueCaps: [470, 50],
  T: [[866, 424, 1.2, 6, 4, 4, [[42, 'mhc'], [-28, 'neo']]], [796, 120, 0.98, 5, 9, 3, [[172, 'neo']]], [506, 442, 0.95, 7, 6, 2, [[-24, 'neo'], [-134, 'mhc']]], [664, 446, 1.02, 5, 13, 5, [[-140, 'mhc'], [-38, 'neo']]], [602, 126, 0.94, 6, 8, 3, [[182, 'mhc'], [10, 'neo']]]],
  th: [0.05, 0.3, 0.5, 0.52, 0.45],
  dock: { W0: [0, 197, 1], W1: [1, 102, 1], W2: [0, -84, 1], X: [4, 46, 1] },
  V: [[3, -88, 1], [2, -80, -1], [4, 116, 1], [1, 20, 1], [4, 46, 1]],
  R: [742, 290], W0mem: [566, 262],
  pop: [[176, 520, 'middle'], [704, 524, 'middle']],
  read: { x: 756, y: 546, w: 372, across: true },
  chart: { x: 24, y: 534, w: 712, h: 190, mid: true },
  labels: {
    mem: { x: 182, y: 442, anchor: 'middle', to: ['N2', 104, 'mem'], chars: 32 },
    cleared: { x: 968, y: 392, to: ['T0', -24] },
    stem: { x: 184, y: 442, anchor: 'middle', to: ['N2', 104, 'stem'], alt: ['D', 124, 'div'], chars: 32 },
    stays: { deg: -100, dx: 0, dy: -13, anchor: 'middle' }, leaves: { deg: -58, dx: -8, dy: -8, anchor: 'middle' },
    removed: { x: 180, y: 320, anchor: 'middle' },
    tcf1: { x: 58, y: 360, mark: 'tcf1', slot: 'N1', look: 'stem' },
    newc: { x: 968, y: 112, to: ['V3', -20, 'new'] },
    type: { x: 968, y: 194, to: ['W2', -68] },
    tox: { x: 968, y: 284, mark: 'tox', look: 'worn' },
    chip: { x: 968, y: 346 },
    pair: { x: 808, y: 306, anchor: 'end', chars: 36, from: [812, 322] },
  },
};
// tablet: the node at the top left with the comparison beside it, the tissue under both with its names in the margin at its
// right, the chart below; the T cells come in from above
const TABLET = {
  rT: 33, rC: 40, virion: 5.8, gap: 20, lead: 1.35, hud: [16, 32], tags: [584, 28, 19], chars: 22,
  node: { cx: 164, cy: 208, rx: 146, ry: 146, hilum: 64, follicles: [-60, 188, 8], fr: 0.16, core: [0.86, 0.86] },
  nodeCaps: [176, 48],
  dc: [116, 154, 33, 14], at0: [16, 1, 79], dcName: [118, 100, 'start'],
  N: { N1: [90, 246], N2: [202, 254], N3: [250, 186] }, mem: { N0: [202, 188], N2: [112, 241] },
  divAng: { D: -10, D2: 20 },
  pins: { N0: [36], N1: [-40], N2: [28], D: [-26, 20], D2: [-62, -28], G: [-4, 104], W0: [-46, -98, 90, 56, 128], W1: [18, 110, -146], W2: [36, -98, 196, -20, 164], X: [134, -42, 76],
    V0: [-58, -106, -142, -20, -64], V1: [-52, 82, -72, -106, 200], V2: [-14, 150, 10, 110, 190], V3: [-14, 46, 110, -60, -112], V4: [-30, 92, 40, -70, 130] },
  route: [[240, 412]], out: [[245, 382]], go: 80,
  tissue: { cx: 220, cy: 580, rx: 206, ry: 176, cell: 24, seed: 7, lane: [[230, 424, 34], [212, 500, 34], [206, 560, 28], [290, 600, 34], [428, 580, 34, true], [430, 660, 36, true]], beside: ['V3', 'W2'], fibres: [[224, 470, 90, 80], [196, 540, 100, 66], [236, 560, 80, 96], [150, 440, 70, 24]] },
  tissueCaps: [16, 390],
  T: [[342, 676, 1.18, 6, 4, 4, [[-24, 'neo'], [36, 'mhc']]], [320, 456, 0.98, 5, 9, 3, [[-150, 'neo']]], [58, 678, 0.95, 7, 6, 2, [[14, 'neo']]], [178, 712, 1.02, 5, 13, 5, [[-138, 'mhc'], [-34, 'neo']]], [66, 480, 0.94, 6, 8, 3, [[-28, 'neo']]]],
  th: [0.05, 0.3, 0.5, 0.52, 0.45],
  size: { W0: 0.92, V0: 0.98, V1: 0.92 },
  dock: { W0: [0, 190, 1], W1: [1, 136, -1], W2: [0, -82, 1], X: [4, 16, 1] },
  V: [[3, -81, 1], [2, -40, -1], [4, 78, -1], [1, 26, 1], [4, 16, 1]],
  R: [230, 588], W0mem: [150, 538],
  pop: [[16, 362, 'start'], [16, 774, 'start']],
  read: { x: 360, y: 104, w: 224 },
  seat: { div: [366, 354] },
  chart: { x: 16, y: 788, w: 568, h: 168, mid: true },
  labels: {
    mem: { x: 152, y: 304, anchor: 'middle', to: ['N2', 60, 'mem'], chars: 18 },
    cleared: { x: 446, y: 660, to: ['T0', -20] },
    stem: { x: 148, y: 306, anchor: 'middle', to: ['N1', 74, 'stem'], alt: ['D2', 100, 'div'], chars: 16 },
    stays: { deg: -114, dx: -12, dy: 4, anchor: 'end', off: 30.5 }, leaves: { deg: 86, dx: 7, dy: -11, anchor: 'start', off: 21 },
    removed: { x: 164, y: 230, anchor: 'middle' },
    tcf1: { x: 236, y: 160, mark: 'tcf1', slot: 'N0', look: 'stem' },
    newc: { x: 396, y: 430, to: ['V3', -64, 'new'] },
    type: { x: 446, y: 548, to: ['W2', -34] },
    tox: { x: 446, y: 610, mark: 'tox', look: 'worn', gloss: ['every exhausted-', 'family cell'] },
    chip: { x: 446, y: 674 },
    pair: { x: 304, y: 572, anchor: 'end', from: [308, 603] },
  },
};
// phone: node, tissue, the lead cell's names round its foot, the comparison, the chart
const COMPACT = {
  rT: 26, rC: 32, virion: 5, gap: 16.5, lead: 1.5, hud: [16, 30], tags: [312, 26, 18], chars: 27,
  node: { cx: 164, cy: 138, rx: 148, ry: 86, hilum: 66, follicles: [-64, 146], fr: 0.155, core: [0.86, 0.86] },
  nodeCaps: [16, 50, 'start'],
  dc: [85, 116, 24, 49], at0: [9, 1, 67], dcName: [101, 84, 'start'],
  N: { N1: [150, 184], N2: [249, 151], N3: [207, 177] }, mem: { N0: [169, 146], N2: [240, 121] }, eff: { N1: [144, 187, 8], N2: [254, 131] },
  divAng: { D: 168, D2: 6 },
  pins: { N0: [36], N1: [176], N2: [-24], D: [-20, -138], D2: [204, 172], G: [20, 146], W0: [152, -52, -94, -136, 188], W1: [-58, 142, 188], W2: [56, -76, 150, -112, -150], X: [160, -34, 78],
    V0: [128, 176, 90, -142, -100], V1: [-118, -40, 40, 90, -80], V2: [-52, 62, 20, -30, -100], V3: [-6, 54, 90, -40, 130], V4: [-30, 92, 40, -4, 130] },
  route: [[209, 331]], out: [[196, 220], [215, 270]], go: 84, keepWay: true,
  tissue: { cx: 164, cy: 476, rx: 154, ry: 150, cell: 18, seed: 6, lane: [[204, 338, 24], [160, 444, 26], [170, 480, 24], [152, 518, 24], [154, 414, 22], [40, 594, 40, true], [84, 600, 34, true], [214, 622, 18, true], [122, 558, 14, true], [108, 510, 22]], beside: ['V3', 'W2'], fibres: [[152, 440, 74, 80], [178, 458, 46, 100], [206, 350, 44, 90], [128, 442, 56, 96]] },
  tissueCaps: [16, 322],
  T: [[240, 580, 1.06, 6, 4, 4, [[20, 'neo'], [-20, 'mhc']]], [286, 436, 0.98, 5, 9, 3, []], [44, 508, 0.95, 7, 6, 2, [[-62, 'neo']]], [266, 360, 0.98, 5, 13, 4, [[118, 'neo']]], [46, 386, 0.94, 6, 8, 3, [[84, 'neo']]]],
  th: [0.05, 0.3, 0.5, 0.52, 0.45],
  dock: { W0: [0, -108, 1], W1: [1, 184, 1], W2: [0, 182, -1], X: [4, 42, 1] },
  V: [[3, 174, 1], [2, -14, -1], [4, -8, -1], [1, 100, -1], [4, 42, 1]],
  R: [196, 504], W0mem: [116, 454],
  pop: [[316, 238, 'end'], [316, 322, 'end']],
  read: { x: 16, y: 705, w: 296, slim: true },
  chart: { x: 16, y: 834, w: 296, h: 247, compact: true },
  labels: {
    mem: { x: 16, y: 240, to: ['N0', 104, 'mem'], chars: 27 },
    cleared: { x: 16, y: 636, to: ['T0', 150] },
    stem: { x: 16, y: 240, to: ['N1', 128, 'stem'], alt: ['D2', 140, 'div'], chars: 27 },
    stays: { deg: -122, dx: 12, dy: 4, anchor: 'start', off: 23 }, leaves: { deg: 100, dx: 8, dy: -6, anchor: 'start', off: 10 },
    removed: { x: 196, y: 150, anchor: 'middle' },
    tcf1: { x: 187, y: 100, mark: 'tcf1', slot: 'N0', look: 'stem' },
    newc: { x: 16, y: 276, to: ['G0', 186, 'new'] },
    type: { x: 16, y: 636, to: ['W2', 120], chars: 20 },
    tox: { x: 16, y: 574, mark: 'tox', look: 'worn', gloss: ['every exhausted-', 'family cell'] },
    chip: { x: 168, y: 636 },
    pair: { x: 168, y: 487, anchor: 'end', gloss: ['receptor on', 'a viral peptide'], from: [172, 514] },
  },
};
const GEOM = { desktop: DESK, tablet: TABLET, compact: COMPACT };
// each T cell's size, as a share of rT: no two docked neighbours alike (a layout's own `size` goes before it)
const SIZE = { W0: 0.95, W1: 1, W2: 1.17, X: 0.93, V0: 1.02, V1: 0.95, V2: 0.98, V3: 0.95, V4: 0.93, N0: 1, N1: 0.96, N2: 1.02, N3: 0.95, R: 0.96 };

// ================================================================== words
// the marks' names (drawLabels), which a name card keeps off (but for the receptor's: a card may lie on it, and it goes meanwhile)
const MARKS = ['tox', 'chipW', 'chipT', 'off', 'tcf1'];
// the state on show, for a card whose words follow it
let SHOWN = () => ({ day: 0 });
const FN = ['Proliferate', 'IL-2', 'IFN-γ', 'Kill'];
const WORD = { yes: 'yes', partial: 'partly', no: 'no' };
const fnLines = (f) => [`${FN[0]}: ${WORD[f[0]]} · ${FN[1]}: ${WORD[f[1]]}`, `${FN[2]}: ${WORD[f[2]]} · ${FN[3]}: ${WORD[f[3]]}`];
// abilities fade in the order of Wherry et al., J Virol 2003: IL-2 first, with killing, then TNF; IFN-γ lasts
// longest. The capacity to proliferate falls early too, but not to nothing at once (Wherry and Kurachi, Nat Rev
// Immunol 2015). One threshold per function, in FN order
const byFn = (fn) => [0.7, 0.8, 0.3, 0.6].map((t) => (fn >= t ? 'yes' : fn >= t - 0.25 ? 'partial' : 'no'));
const FUN = {
  eff: ['yes', 'yes', 'yes', 'yes'], mem: ['yes', 'yes', 'yes', 'yes'],
  worn: byFn(0.5), exh: byFn(0.4), term: ['no', 'no', 'partial', 'partial'],
  stem: ['yes', 'partial', 'partial', 'no'], new: ['partial', 'partial', 'yes', 'yes'],
};
// the column's function tables: one column while the clone expands (effectors) and, in an acute
// infection, once memory cells form (the baseline for the later tables); then two kinds compared per
// step (step 2: the same cells at day 8 and day 20; step 3: exhausted and terminal; step 4:
// stem-like and terminal), every value from FUN
const TABLE = {
  eff: [['eff', 'Effector']],
  mem: [['mem', 'Memory']],
  worn: [['eff', 'Day 8'], ['worn', 'Day 20']],
  exh: [['exh', 'Exhausted'], ['term', 'Terminal']],
  stem: [['stem', 'Stem-like'], ['term', 'Terminal']],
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
  healthy: { name: 'Healthy cell', gloss: () => [SHOWN().day > 12 ? 'The infection is cleared here.' : 'The virus has not reached it.'] },
  dc: { name: 'Dendritic cell', gloss: ['Shows the T cells the viral peptide. Its', 'PD-L1 can hold PD-1 here too.'] },
};

// ================================================================== local parts
// Drawn in the kit's grammar (solid, ROLE, tone(), the value rule).

const rad = F.D2R, turnOf = (d) => ((d + 180) % 360 + 360) % 360 - 180;
/** the T cells are the subject: on a phone too they keep the modelled nucleus of the wide layout's */
const levelOf = (r) => (r >= 12 ? 'M' : null);
/** where a killer of radius r sits, docked on the infected cell t from the side deg */
const siteOf = (t, deg, r, gap) => polar(t.x, t.y, t.r * 0.92 + gap + r * 0.84, deg);

/**
 * The infected tissue or tumour: body cells packed round the infected ones (T: { x, y, r }) and round the places kept
 * open (`open`: [x, y, r]: the killers' and the lane they come in by; with a fourth item, off the tissue's ground), pressed on one another and on the infected; its
 * ground is what lies between and just round them, so its edge is theirs. → { list: the pale cells as [x, y, r], flats: for each
 * infected cell, where its neighbours press on it; lay(outlines): draws the ground, once the infected cells have an outline }
 */
function* tissue(p, G, T, open) {
  const { cx, cy, rx, ry, cell, seed } = G.tissue, ground = { class: 'fk-ground', 'data-fk-ground': '' }, off = g(null);
  const pts = Array.from({ length: 90 }, (_, i) => { const t = (i / 90) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = 1 + 0.02 * Math.sin(3 * t + seed) + 0.014 * Math.sin(5 * t + 2 * seed); return [cx + rx * k * Math.sign(c) * Math.abs(c) ** 0.62, cy + ry * k * Math.sign(s) * Math.abs(s) ** 0.62]; });
  const nest = (o) => F.tumourNest(off, { draw: false, ground: false, dividing: 0, cell, seed, pts, ...o }), inf = T.map((t) => ({ x: t.x, y: t.y, r: t.r * 0.8 }));
  const laid = nest({ special: [...inf, ...open.map(([x, y, r]) => ({ x, y, r }))] }).cells.map((c) => ({ x: c.x, y: c.y, r: c.r / 1.3 }));
  const near = laid.filter((c) => open.every(([x, y, r]) => Math.hypot(c.x - x, c.y - y) > r + c.r * 0.8));
  const set = nest({ cells: near, special: inf });
  const base = g(p), host = g(p), pale = [];
  for (const [i, c] of set.cells.entries()) {
    if (i % 12 === 0) yield;
    pale.push(F.healthyCell(host, { x: c.x, y: c.y, r: c.r * 0.96, seed: seed * 7 + i, sides: 5 + (i % 3), flat: c.flat, emph: 0.34, nucleus: { k: 0.9 + 0.3 * ((i * 0.618) % 1), at: [0.12 * Math.sin(i * 2.4), 0.12 * Math.cos(i * 1.7)] } }).outline());
  }
  const lane = open.filter((q) => !q[3]).map(([x, y, r], i) => F.blobD(x, y, (a) => r * (0.98 + 0.05 * Math.sin(3 * a + i) + 0.03 * Math.sin(5 * a + 2 * i)), { n: 20 })).join('');
  const heart = F.I.toD(F.I.spline(pts.filter((_, i) => i % 3 === 0).map(([x, y], i) => { const k = 0.74 + 0.03 * Math.sin(i * 1.9 + seed) + 0.025 * Math.sin(i * 0.8); return [cx + (x - cx) * k, cy + (y - cy) * k]; }), true, 0.5), 1);   // (and whatever is left between them)
  const tint = F.mix(F.GROUND.healthy, F.CELL.healthy.cyt.base, 0.2), w = cell * 0.3, edge = F.mix(tint, F.CELL.healthy.cyt.deep, 0.42);
  // loose collagen in the lane: fibres in twos and threes, along the way in
  const R = F.rng(seed * 53 + 7), fib = (G.tissue.fibres || []).map(([x, y, len, deg]) => {
    const a = deg * rad, m = 2 + (R() < 0.5 ? 1 : 0), ph = R() * 6, wl = cell * (0.36 + R() * 0.14), am = cell * 0.085;
    return Array.from({ length: m }, (_, j) => { const o = (j - (m - 1) / 2) * cell * 0.17, l0 = -len / 2 + R() * len * 0.2, l1 = len / 2 - R() * len * 0.2, P = []; for (let v = l0; v <= l1; v += cell * 0.18) { const u = o + am * Math.sin(v / wl + ph + j * 0.6) + am * 0.7 * Math.sin(v / wl / 2.6 + ph); P.push([x + Math.cos(a) * v - Math.sin(a) * u, y + Math.sin(a) * v + Math.cos(a) * u]); } return F.I.toD(F.I.spline(P, false, 0.5), 1); }).join('');
  }).join('');
  const lay = (inf) => {
    // (kinds of outline apart: two that run opposite ways would cut each other out)
    const kinds = [pale.join(''), inf.join(''), lane, heart], coat = (col, sw) => kinds.forEach((d) => el('path', { ...ground, d, fill: col, stroke: col, 'stroke-width': r2(sw), 'stroke-linejoin': 'round' }, base));
    coat(edge, w + 2);
    coat(tint, w);
    if (fib) el('path', { ...ground, d: fib, fill: 'none', stroke: F.mix(tint, F.COLLAGEN.base, 0.95), 'stroke-width': r2(Math.max(1.1, cell * 0.055)), 'stroke-linecap': 'round' }, base);
  };
  return { lay, list: set.cells.map((c) => [c.x, c.y, c.r * 0.9]), flats: set.places.map((q) => q.flat || []) };
}

/** n angles round a cell from `start`, unevenly spaced */
const strewn = (n, seed, start = 0) => { const R = F.rng(seed * 41 + 9); return Array.from({ length: n }, (_, i) => start + ((i + (R() - 0.5) * 0.5) * 360) / n); };
/** a cell's group of pins, under its body (none on the detached cell that dock() measures) */
const pinsOf = (c) => { if (!c.pins) { c.pins = g(null, { class: 'fk-pins' }); c.grp.insertBefore(c.pins, c.grp.firstChild); } return c.pins; };
const shown = (c) => !!c.grp.parentNode?.parentNode;
const PD1 = (r) => ({ len: Math.max(4.4, r * 0.18), r: Math.max(2.7, r * 0.118) });
/** a drug antibody's size on a cell of radius r */
const YS = (r) => Math.max(6.2, r * 0.205);
/** PD-1 on cell c at deg, and the antibody that covers it while the brake is released (into `drug`), held by one arm */
function pd1(c, deg, r, drug, i = 0) {
  if (!shown(c)) return null;
  const [x, y, ang] = c.edge(deg), pin = F.pd1Pin(pinsOf(c), { x, y, ang, ...PD1(r) });
  return { pin, y: F.yPin(drug, { tip: pin.tip, ang, arm: 1 + (i % 2), size: YS(r), lobed: true }) };
}
/** a terminal cell's nucleus: closed for good, small and dark, its chromatin drawn together in dense bands from wall to wall */
function seal(c, seed) {
  const N = c.nucleus, grp = N?.grp;
  if (!grp || !grp.querySelector('.fk-n-paper')) return c;
  const n = F.CELL.exhausted.nuc, lit = F.mix(n.deep, n.core, 0.18), sh = n.core, id = F.uid(shown(c) ? c.grp : grp, 'seal'), R = F.rng(seed * 23 + 5), t0 = -34 + R() * 26, r = N.r;
  N.recolor({ lit, sh });
  const clip = el('clipPath', { id }, grp), line = grp.querySelector('.fk-n-line');
  el('path', { d: grp.querySelector('.fk-n-paper').getAttribute('d') }, clip);
  grp.querySelector('.fk-n-core')?.setAttribute('opacity', '0.55');
  const bands = [[-0.56, 0.27, 0.2], [0.02, 0.34, -0.16], [0.6, 0.24, 0.14]].map(([v, w, b]) => { const P = (u, k) => { const a = t0 * rad, q = v + k; return [(u * Math.cos(a) - q * Math.sin(a)) * r, (u * Math.sin(a) + q * Math.cos(a)) * r]; }, e = () => (R() - 0.5) * 0.08; return F.I.toD(F.I.spline([P(-1.2, -w / 2 + e()), P(-0.4, b - w * 0.42 + e()), P(0.35, b * 0.7 - w * 0.6 + e()), P(1.2, -w / 2), P(1.2, w / 2), P(0.4, b * 0.7 + w * 0.42 + e()), P(-0.35, b + w * 0.6 + e()), P(-1.2, w / 2)], true, 0.5), 1); });
  grp.insertBefore(el('path', { d: bands.join(''), fill: F.mix(n.core, INK.pen, 0.42), 'clip-path': `url(#${id})`, class: 'fk-n-tex' }), line);
  return c;
}
/** one T cell in one of its looks: the kit's cell of that state. flat: pressed on a target (its granules gather there; a
 *  crawling cell's trail behind the nucleus); contact: the side that target is or was on */
function killer(p, look, { x, y, r, seed = 5, polarity = -30, contact = null, flat = null, granules = true }) {
  const o = { x, y, r, seed, flat, kind: 'cd8', emph: 'subject', level: levelOf(r) }, gran = granules && (flat ? true : 'rear'), hof = contact != null ? { hof: contact } : {};
  switch (look) {
    case 'naive': return F.tCell(p, { ...o, state: 'naive', granules: false });
    case 'eff': case 'new': return F.tCell(p, { ...o, state: 'activated', polarity, granules: gran, nucleus: { nucleolus: look === 'eff' } });
    case 'mem': return F.tCell(p, { ...o, state: 'memory', granules });
    case 'stem': return F.tCell(p, { ...o, ...hof, state: 'resting', granules: false, nucleus: { nucleolus: false } });
    case 'worn': case 'exh': return F.tCell(p, { ...o, ...hof, state: 'exhausted', grade: 0, pd1: false });
    default: return seal(F.tCell(p, { ...o, ...hof, state: 'exhausted', grade: 1, pd1: false }), seed);
  }
}
// PD-1 on each kind's cells, the one in a contact included
const PINS = { stem: 1, new: 2, worn: 3, exh: 3, term: 5 };
/** a cell kind for the readouts: the stage's look, with its PD-1 and no marks */
function glyph(p, kind, x, y, r) {
  const c = killer(p, kind, { x, y, r: kind === 'eff' || kind === 'new' ? r * CRAWL : r, polarity: -16, granules: r >= 12, seed: { eff: 5, worn: 8, term: 12 }[kind] ?? 6 });
  const n = kind === 'new' ? 0 : PINS[kind] || 0;
  strewn(n, 4 + n, -60).forEach((deg) => { const [px, py, ang] = c.edge(deg); F.pd1Pin(pinsOf(c), { x: px, y: py, ang, len: r * 0.22, r: Math.max(1.9, r * 0.125) }); });
  return c;
}
/** lays the open name card at [x, y] (its top left corner; less far right where the stage, `w` wide, ends), and its line to the ring anew */
function seatCard(root, w, [x0, y]) {
  const layer = root.querySelector('.fk-card'), [ring, plate, body] = [':scope > circle, :scope > rect', '.fk-card-plate', ':scope > g'].map((q) => layer?.querySelector(q));
  if (!ring || !plate || !body || ring === plate) return;
  const n = (e, k) => Number(e.getAttribute(k)), r = n(ring, 'r'), box = r ? [n(ring, 'cx') - r, n(ring, 'cy') - r, 2 * r, 2 * r] : ['x', 'y', 'width', 'height'].map((k) => n(ring, k)), x = Math.min(x0, w - 10 - n(plate, 'width'));
  body.setAttribute('transform', `translate(${F.fx(x - n(plate, 'x'))},${F.fx(y - n(plate, 'y'))}) ${body.getAttribute('transform')}`);
  plate.setAttribute('x', F.fx(x)); plate.setAttribute('y', F.fx(y));
  layer.querySelector('.fk-lead')?.remove();
  const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, p = [F.clamp(cx, x, x + n(plate, 'width')), F.clamp(cy, y, y + n(plate, 'height'))];
  const beside = p[0] < box[0] || p[0] > box[0] + box[2], q = r ? polar(cx, cy, r, Math.atan2(p[1] - cy, p[0] - cx) / F.D2R) : [F.clamp(p[0], box[0], box[0] + box[2]), beside ? cy : F.clamp(p[1], box[1], box[1] + box[3])];
  el('path', { d: F.polyD([p, q]), class: 'fk-lead' }, layer);
}
/**
 * drawnScale(root), in draw() → (fn) => fn(), then or later, with the stage at the scale it had then. The browser rounds a font's metrics at
 * the size the text has on the screen, and a stage can change its scale as its figure mounts: so a label drawn later gets the box, and
 * its leader the start, that the mount would have given it. (The viewBox is put back within the same task: nobody sees it.)
 */
function drawnScale(root) {
  const scale = () => root.getScreenCTM()?.a || 1, drawn = scale();
  return (fn) => {
    const k = drawn / scale(), was = root.getAttribute('viewBox');
    if (Math.abs(k - 1) < 1e-4) return fn();
    root.setAttribute('viewBox', was.split(' ').map((v, i) => (i < 2 ? v : v / k)).join(' '));
    try {
      const out = fn(), last = g(root);
      void F.label(last, { x: 0, y: 0, name: '.' }).box;   // (the kit measures all labels that wait when one is read)
      last.remove();
      return out;
    } finally { root.setAttribute('viewBox', was); }
  };
}
/** a seek-safe tween of fn(p), p 0 → 1: the proxy's setter calls fn on every render, suppressed-event seeks included */
function drive(tl, fn, { duration = 1, ease = 'none', pos } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; fn(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration: Math.max(0.001, duration), ease, immediateRender: false }, pos);
}

const CSS = `
[data-figure="${ID}"] .fk-svg [data-fk-name]:focus-visible { outline-offset: 0; }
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
  let now = null;        // ... and the drawing under way
  let stepper = null;
  // an open name card keeps off the lead cell's marks, the places' names, the readout and the chart. Tab starts at
  // the T cells (the subject in every step: the newest kind first), the infected cells after them
  const names = F.namer(ctx, {
    chars: 44, order: TAB,
    onChange: (rec) => { const at = rec && E.G.seat?.[rec.kind]; if (at && !(E.ledger.src?.__o > 0)) seatCard(E.root, E.L.w, at); },
    keepOut: () => (E ? [...MARKS.filter((k) => (E.labels[k]?.__o || 0) >= 0.05).map(boxOf), ...E.caps()] : []),
  });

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
  const measure = (t) => { try { return t.getComputedTextLength(); } catch { return t.textContent.length * 7; } };

  /** the widths of some words set as a gloss, read together */
  const widths = (p, words) => { const ts = words.map((w) => F.text(p, 0, 0, w, 'fk-gloss')), out = ts.map(measure); ts.forEach((t) => t.remove()); return out; };

  // ================================================================ drawing
  // what waits (LATER, 1 to 3), in the order it is drawn
  let late = null;
  const nextJob = (k = 3) => { for (let i = 1; i <= k; i++) if (E.jobs[i].length) return E.jobs[i].shift(); return null; };
  /** all that a state of stage k shows, drawn now */
  const need = (k) => {
    if (!E || !k) return;
    for (let job; (job = nextJob(k));) job();
    if (k === 3) late?.cancel();   // (nothing is left, and the state that asked is rendered and named by what asked)
  };
  /** the rest in idle time; once all is drawn the state on show is rendered again, so that it stands as that has it */
  function startLate() {
    late?.cancel();
    late = F.later(() => { const job = nextJob(); if (job) { job(); return false; } render(cur()); names.sync(); return true; });
  }
  function* draw(root, L) {
    const G = GEOM[L.name];
    const e = { G, L, slots: {}, targets: [], labels: {}, blocks: {}, boxes: {}, movers: {}, ledger: {}, jobs: [null, [], [], []], asDrawn: drawnScale(root) };
    const later = (k, fn) => e.jobs[k].push(fn);
    e.later = later;
    now = e;
    const back = g(root), scene = g(root), col = g(root), read = g(root), chartG = g(root);
    const labs = g(root, { class: 'ex-labels', style: 'pointer-events:none' });
    e.root = root; e.scene = scene; e.labs = labs; e.col = col;
    const art = g(scene), tgtL = g(art), cellL = g(art), moveL = g(art);
    const N = G.node, { rT, rC } = G, rOf = (id) => rT * (G.size?.[id] || SIZE[id] || 1);

    // places: the node, the vessel that leaves it at its hilum and the route on from there, the tissue
    const way = g(back), w = rC * 0.5, out = 20, port = { w, c: ({ rim }) => { const [hx, hy] = rim(N.hilum); return F.spline([-w / 2, 0, out].map((d) => polar(hx, hy, d, N.hilum))); } };
    e.node = F.lymphNode(back, { cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: N.hilum, emph: 'context', core: N.core, follicles: N.follicles, fr: N.fr, cells: 'stipple', ports: [port] });
    F.vesselAlong(way, { c: e.node.ports[0].c, w, kind: 'lymph' });
    const nodeCap = F.caps(back, G.nodeCaps[0], G.nodeCaps[1], 'Lymph node', { anchor: G.nodeCaps[2] || 'middle', fill: F.tone('lymph').text });
    // the infected cells, and the killers' places by them
    const T = G.T.map(([x, y, k, sides, seed, virions, pins], i) => ({ x, y, r: rC * k, sides, seed, virions, pins, i, looks: {}, seats: {}, due: [] }));
    const docked = { ...G.dock, ...Object.fromEntries(G.V.map((q, i) => [`V${i}`, q])) };
    const kOf = (id) => (id === 'W2' ? G.lead : 1);   // the lead pair's contact is drawn larger
    const sites = Object.fromEntries(Object.entries(docked).map(([id, [ti, deg]]) => [id, [...siteOf(T[ti], deg, rOf(id), G.gap * kOf(id)), rOf(id)]]));
    yield;
    const field = yield* tissue(back, G, T, [...Object.entries(sites).map(([id, [x, y, r]]) => [x, y, r + rT * 0.18, G.tissue.beside?.includes(id)]), ...G.tissue.lane, [...G.R, rT], [...G.W0mem, rT]]);
    // the tissue's name follows the mode: an acute infection has no tumor
    e.tissueCap = {
      acute: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue', { fill: F.tone('healthy').text }),
      chronic: F.caps(back, G.tissueCaps[0], G.tissueCaps[1], 'Infected tissue / tumor', { fill: F.tone('healthy').text }),
    };
    // the route out starts at that vessel's mouth
    e.hilumAt = polar(e.node.hilum[0], e.node.hilum[1], out + 5, N.hilum);
    e.arrow = F.arrow(back, [e.hilumAt, ...G.route], { color: INK.type2, w: 1.6, head: 8 });
    // where a leaving cell is shown on its way out: from inside the hilum, along the arrow
    e.route = G.out.length > 1 ? G.out : [polar(e.node.hilum[0], e.node.hilum[1], -rT * 1.1, N.hilum), e.hilumAt, ...G.out];

    // the dendritic cell in the node, context: what one of the reserve is held by
    yield;
    {
      const [x, y, r, seed] = G.dc, w = g(art, null), c = F.dendritic(w, { x, y, r, seed, emph: 0.4 });
      art.insertBefore(w, cellL);
      e.dc = { cell: c, seats: {}, i: null, x, y };
      names.add(w, { kind: 'dc', name: CARD.dc.name, gloss: CARD.dc.gloss, fill: F.tone('dc').text });
    }

    // targets: infected, killed (apoptotic), healthy (before the virus reaches them, and in an acute infection after it). Each
    // is pressed by its neighbours and flat where a killer docks; its free pins stand on what rim is left
    for (const [i, t] of T.entries()) {
      yield;
      const seats = Object.values(docked).filter(([ti]) => ti === i).map(([, a]) => a).filter((a, j, all) => all.indexOf(a) === j);
      const flat = [...field.flats[i].map((q) => ({ ang: q.ang, d: Math.min(q.d, t.r) })), ...seats.map((ang) => ({ ang, d: t.r * 0.92 }))];
      const len = Math.max(3.5, rT * 0.15), pr = Math.max(2.5, rT * 0.1);
      for (const key of ['inf', 'apo', 'healthy']) {
        const w = g(tgtL);
        t.looks[key] = w;
        if (key === 'apo') later(1, () => { corpse(t, i, w, docked); names.add(w, spec); });
        else {
          const c = F.healthyCell(w, { x: t.x, y: t.y, r: t.r, seed: t.seed, sides: t.sides, flat, ...(key === 'inf' ? { state: 'infected', virions: [], emph: 'subject', pins: t.pins.map(([deg, pin]) => ({ deg, pin, len, r: pr })) } : { emph: 0.42 }) });
          if (key === 'inf') { t.cell = c; F.virions(c.virions, { x: t.x, y: t.y, r: t.r * 1.08, n: t.virions, size: G.virion }); t.pdl1 = g(w, { class: 'fk-pins' }); }
        }
        const spec = { kind: key, name: CARD[key].name, gloss: CARD[key].gloss, fill: F.tone('healthy').text, keepOut: () => heldBy(i) };
        if (key !== 'apo') names.add(w, spec);
        alpha(w, 0);
      }
      e.targets.push(t);
    }
    yield;
    field.lay(T.map((t) => t.cell.outline()));
    e.tgtSegs = targetSchedules(G);

    // T cells
    const looksOf = (id) => {
      const s = new Set();
      for (const segs of Object.values(CAST[id])) for (const [, k] of segs) if (k) s.add(k);
      return [...s];
    };
    const nodeAt = { ...G.N, N0: polar(e.dc.x, e.dc.y, G.at0[2], G.at0[0]) };
    for (const id of ['N0', 'N1', 'N2', 'N3']) {
      yield;
      const [x, y] = nodeAt[id];
      e.slots[id] = drawSlot(cellL, id, x, y, rOf(id), looksOf(id), { polarity: { N0: 30, N1: -50, N3: 0 }[id] ?? -30, seat: id === 'N0' ? { tg: e.dc, deg: G.at0[0], side: G.at0[1], only: 'stem' } : null });
      e.slots[id].where = 'node';
    }
    // dividing cells at N2 (D) and N1 (D2)
    for (const [id, at] of [['D', 'N2'], ['D2', 'N1']]) {
      const [x, y] = G.N[at], p = g(cellL), divides = () => { e.slots[id] = drawSlot(p, id, x, y, rT, ['div'], { ang: G.divAng[id] }); e.slots[id].where = 'node'; };
      if (id === 'D') divides(); else later(2, divides);
    }
    // a killer docked on its target
    const slot = (p, id, looks, whole = true) => {
      const [ti, deg, side] = docked[id];
      return drawSlot(p, id, 0, 0, rOf(id), looks, { whole, seat: { tg: e.targets[ti], deg, side, k: kOf(id), rest: G.W0mem } });
    };
    for (const id of ['W2', 'W1', 'W0', 'X']) { yield; e.slots[id] = slot(cellL, id, looksOf(id), false); e.slots[id].where = 'tissue'; }
    later(1, () => { e.slots.R = drawSlot(cellL, 'R', G.R[0], G.R[1], rOf('R'), ['mem'], { whole: true }); e.slots.R.where = 'tissue'; });
    yield;
    // The cells that travel (MOVE): each drawn at its dock, where it appears once it has left the node; the cells on their way
    // out, crawling along the route, two by turns (never more are out at once); the wave's name and the tally
    for (const [id, as] of Object.entries(DOCK_OF)) docked[id] = docked[as];
    e.out = [];
    for (const id of Object.keys(MOVE)) later(3, () => { e.movers[id] = slot(g(moveL), id, looksOf(id)); });
    later(3, () => { e.out = [0, 1].map((i) => { const w = g(moveL), c = drawSlot(w, `G${i}`, ...G.out[G.out.length - 1], rT * 0.96, ['new'], { polarity: G.go, whole: true }); c.wrap = w; return c; }); });
    later(3, () => e.label('newc', G.labels.newc, { name: 'New effector-like cells', phrases: ['from the reserve'], fill: T8() }));
    later(3, () => drawSources(e, col));
    e.divB = (id) => e.slots[id]?.div?.halves?.b;

    // division annotations: "stays" (a short loop under the staying daughter), "leaves" (an arrow on)
    {
      const D = e.slots.D.div.halves, k = G.labels.stays, ann = g(labs, { class: 'fk-label' }), [ax, ay] = polar(D.a.x, D.a.y, D.a.r + (k.off ?? 12), k.deg), pts = [];
      for (let a = -20; a <= 250; a += 10) pts.push(polar(ax, ay, 7, a + k.deg - 90));
      F.arrow(ann, pts, { color: T8(), w: 1.6, head: 5 });
      F.text(ann, ax + k.dx, ay + k.dy, 'stays', 'fk-gloss', { fill: T8(), anchor: k.anchor });
      const v = G.labels.leaves, r0 = D.b.r + (v.off ?? 6), s0 = polar(D.b.x, D.b.y, r0, v.deg), s1 = polar(D.b.x, D.b.y, r0 + Math.max(18, rT * 0.55), v.deg);
      F.arrow(ann, [s0, s1], { color: T8(), w: 1.6, head: 7 });
      F.text(ann, s1[0] + v.dx, s1[1] + v.dy, 'leaves', 'fk-gloss', { fill: T8(), anchor: v.anchor });
      e.ann = ann;
      alpha(ann, 0);
    }

    // (the one cell here that is no T cell, named)
    F.text(back, G.dcName[0], G.dcName[1], 'dendritic cell', 'fk-gloss', { anchor: G.dcName[2], fill: F.tone('dc').text });

    // the HUD and the stage tags, in the stage (the kit's clock: the audit reads it). A card keeps off the tags, the places' names, the
    // readout and the chart (caps(), measured when the first one opens)
    {
      const [hx, hy] = G.hud;
      e.hud = F.clock(read, { x: hx, y: hy, value: 'Day 0' });
      const [tx, ty, step] = G.tags;
      const tags = [F.caps(read, tx, ty, 'Illustrative', { anchor: 'end', fill: INK.type2 }), F.caps(read, tx, ty + step, 'Time compressed', { anchor: 'end', fill: INK.type2 })];
      const { read: R, chart: C } = G;
      let caps = null;
      e.caps = () => (caps ??= [...e.asDrawn(() => [nodeCap, e.tissueCap.chronic, ...tags].map((t) => t.getBBox())), [R.x, R.y - 12, R.w, R.across ? 184 : R.slim ? 128 : 260], [C.x, C.y, C.w, C.h]]);
    }
    yield;
    drawLabels(e);
    drawPop(e, read);
    drawLedger(e, col);
    yield;
    drawChart(e, chartG);
    return e;
  }

  /** target t killed: shrunken, drawn against whoever killed it (t.lean: how far, by scenario), and still held by the MHC that
   *  each killer's receptor is closed on (t.stubs, filled as the killers are drawn) */
  function corpse(t, i, w, docked) {
    t.stubs = {}; t.lean = {};
    for (const scen of Object.keys(KILLERS)) t.stubs[scen] = g(w, { class: 'fk-pins' });
    t.body = g(w);
    t.corpse = F.dyingCell(t.body, { x: t.x, y: t.y, r: t.r, entity: 'healthy', seed: t.seed, emph: 0.8, fragments: 3 + (i % 3) });
    for (const [scen, ids] of Object.entries(KILLERS)) {
      const by = ids.filter((id) => docked[id]?.[0] === i).map((id) => docked[id][1]), lean = [0, 0];
      for (const deg of by) { const [ex, ey] = t.corpse.edge(deg), d = t.r * 0.92 - Math.hypot(ex - t.x, ey - t.y), [vx, vy] = polar(0, 0, d / by.length, deg); lean[0] += vx; lean[1] += vy; }
      t.lean[scen] = lean;
    }
    for (const fn of t.due) fn();
  }
  /** the MHC of a killed target, from its corpse to the peptide a killer's receptor holds (tip) */
  function stub(t, scen, tip, r) {
    const [lx, ly] = t.lean[scen], [ex, ey] = t.corpse.edge(Math.atan2(tip[1] - t.y - ly, tip[0] - t.x - lx) / rad, -1), x = ex + lx, y = ey + ly;
    F.mhcPin(t.stubs[scen], { x, y, ang: Math.atan2(tip[1] - y, tip[0] - x) / rad, len: Math.max(1.5, Math.hypot(tip[0] - x, tip[1] - y) - 2 * r), r, role: 'hot' });
  }

  /** one T-cell slot: every look it can show, drawn once, stacked; each look carries its marks.
   *  seat: { tg, deg, side }, docked on that target from that side (then x and y are where it comes to lie; `only`: in that look
   *  alone). → slot.looks[look] = { grp, cell, ...its marks };
   *  slot.free[look]: the same once its target has gone (LOOSE); slot.on: that target. A look that step 1 does not open on is
   *  drawn later (LATER), in its place in the stack, unless `whole` */
  function drawSlot(p, id, x, y, r, looks, { polarity = -30, ang = 0, seat = null, whole = false } = {}) {
    const slot = { id, x, y, r, looks: {}, free: {}, div: null, on: seat ? seat.tg.i : null };
    const seed = 3 + id.charCodeAt(0) + (Number(id.slice(-1)) || 0) * 7;
    for (const [look, free] of looks.flatMap((k) => (seat && LOOSE[id]?.includes(k) ? [[k, false], [k, true]] : [[k, false]]))) {
      const w = g(p), on = seat && (!seat.only || seat.only === look) ? seat : null, k = whole ? 0 : LATER[look] ?? (free ? 1 : 0);
      if (k) now.later(k, () => fill(w, look, free, on)); else fill(w, look, free, on);
    }
    function fill(w, look, free, on) {
      const Lk = drawLook(w, id, look, free ? slot.x : x, free ? slot.y : y, r, { polarity, ang, seed, seat: on, free });
      Lk.grp = w;
      if (on && look !== 'mem' && !free) { slot.x = Lk.cell.x; slot.y = Lk.cell.y; }
      const at = look === 'div' ? null : { at: () => { const [ox, oy] = w.parentNode?.__off || [0, 0]; return [Lk.cell.x + ox, Lk.cell.y + oy, r * (look === 'mem' ? 1.36 : 1.26)]; } };   // (the ring goes round the cell, not its pins)
      if (look === 'worn') {
        names.add(w, {
          ...at,
          kind: 'worn', fill: T8(),
          name: () => (wornIsExhausted() ? 'Exhausted T cell' : 'Killer T cell losing function'),
          gloss: () => (wornIsExhausted() ? ['TOX+: committed to the exhausted family.', ...fnLines(FUN.exh)] : ['The antigen stays: PD-1 piles up.', ...fnLines(FUN.worn)]),
        });
      } else if (look === 'stem') {
        // named "stem-like (progenitor)" only from step 4 (free play: once TOX shows)
        names.add(w, {
          ...at,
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
        names.add(w, { ...at, kind: look, name: CARD[look].name, gloss: CARD[look].gloss, fill: T8() });
      }
      if (Lk.tox) Lk.toxBars = [...Lk.tox.querySelectorAll('path')];
      alpha(w, 0);
      slot[free ? 'free' : 'looks'][look] = Lk;
      if (look === 'div') slot.div = Lk;
    }
    return slot;
  }

  /** a cell's look, and what it carries → { cell, tox, tcf1, bound, drug, halves, at }: TOX and TCF1 on the chromatin; `bound`,
   *  the PD-1 held by its target's PD-L1 and the "−" at that pair; `drug`, the antibodies on every PD-1 and the one that has
   *  parted the pair. at: where each mark sits (for its name's leader) */
  function drawLook(p, id, look, x, y, r, { polarity, ang, seed, seat, free }) {
    const out = { at: {} }, nucMarks = (c, { tcf1 = false } = {}) => {
      const [nx, ny] = c.at.nucleus;
      out.tox = F.toxMark(p, { x: nx, y: ny, r });
      out.at.tox = [out.tox.at[0] + r * 0.18, out.tox.at[1] - r * 0.14, 0];   // the row's near end
      if (tcf1) { out.tcf1 = F.tcf1Mark(p, { x: nx, y: ny, r }); out.at.tcf1 = [...out.tcf1.at, Math.max(3.8, r * 0.21)]; }
    };
    const { G, dc } = now;
    if (look === 'div') {
      // the kit's dividing T cell, pinched along ang: daughter a (toward ang + 180) stays, b leaves
      const c = F.tCell(p, { x, y, r: r * DIV_R, kind: 'cd8', state: 'dividing', ang, seed, level: levelOf(r) });
      const [a, b] = c.at.halves;
      out.halves = { a, b };
      // TOX in both daughters (both stay in the exhausted family); TCF1 only in the one that stays
      // (a): the one that leaves (b) loses it and becomes an effector-like cell
      out.tox = g(p);
      for (const h of [a, b]) out.tox.append(F.toxMark(p, { x: h.nuc[0], y: h.nuc[1], r: h.r * 1.18 }));
      out.tcf1 = F.tcf1Mark(p, { x: a.nuc[0], y: a.nuc[1], r: a.r * 1.18 });
      out.drug = g(p);
      out.pins = g(p);
      G.pins[id].forEach((deg, i) => { const q = pd1(c, deg, r, out.drug, i); if (q) out.pins.append(q.pin.grp); });
      out.cell = c;
      return out;
    }
    const own = look === 'eff' || look === 'new' ? r * CRAWL : r, opts = { r: own, seed, polarity };
    let edge = null;   // the side its contact is or was on
    if (!seat) { const [mx, my, way = polarity] = (look === 'mem' && G.mem[id]) || (look === 'eff' && G.eff?.[id]) || [x, y]; out.cell = killer(p, look, { ...opts, x: mx, y: my, polarity: way }); }
    else if (look === 'mem') out.cell = killer(p, look, { ...opts, x: seat.rest[0], y: seat.rest[1] });   // (a memory cell binds nothing: it rests clear of the healthy cells)
    else if (free) {
      // its target has gone: the same cell without the flat face and the receptor; an effector turns and moves off
      const [fx, fy] = look === 'eff' ? polar(x, y, r * 0.3, seat.deg) : [x, y];
      edge = seat.deg + 180;
      out.cell = killer(p, look, { ...opts, x: fx, y: fy, contact: edge, polarity: look === 'eff' ? seat.deg : edge });
    } else {
      // docked: pressed on its target, its receptor closed on a viral peptide; beside that pair the target's PD-L1 (both
      // of the target's pins are its own, and drawn once for each place)
      const { tg, deg, side, k = 1 } = seat, first = !tg.seats[deg], rP = G.rT * k, o = side * G.rT * (k > 1 ? 0.5 : 0.43), cup = Math.max(3.4, rP * 0.142), rMhc = Math.max(2.8, rP * 0.112);
      edge = deg + 180;
      const D = F.dock(p, { a: { draw: (q, c) => killer(q, look, { ...opts, x: c.x, y: c.y, flat: c.flat, contact: edge, polarity: edge }), r: own }, b: tg.cell, ang: deg, gap: G.gap * k,
        pairs: [{ a: { pin: 'tcr', cup }, b: { pin: 'neo', r: rMhc }, off: -o * 0.86 }] });
      const M = D.contact.at(o), L1 = { len: rP * 0.12, r: Math.max(2.9, rP * 0.118) };
      if (first) {
        tg.seats[deg] = true;
        if (tg === dc) { tg.mhc = D.pairs[0].b.grp; tg.pdl1 = g(tg.cell.pins); alpha(tg.mhc, 0); alpha(tg.pdl1, 0); }
        F.pdl1Pin(tg.pdl1, { x: M.b[0], y: M.b[1], ang: deg, ...L1 });
        const scen = Object.keys(KILLERS).find((k) => KILLERS[k].includes(id));
        // (or once the corpse is drawn)
        const tip = D.pairs[0].b.tip, hold = () => stub(tg, scen, tip, rMhc);
        if (tg !== dc && scen) { if (tg.corpse) hold(); else tg.due.push(hold); }
      } else D.pairs[0].b.grp.remove();
      out.cell = D.a;
      out.at.pair = [...D.pairs[0].at, cup * 1.3];
      if (PINS[look] && look !== 'new') {
        const P = PD1(rP), len = M.gap - F.REACH.pdl1(L1).dock - 0.8 * P.r + 0.4;
        out.bound = g(p);
        F.pd1Pin(out.bound, { x: M.a[0], y: M.a[1], ang: edge, len: Math.max(2.4, len), r: P.r });
        const cr = Math.max(6, G.rT * 0.17) * Math.min(1.15, k), t = side * (Math.abs(o) + P.r + cr + 2.5), [mx, my] = [D.contact.x, D.contact.y], a = (deg + 90) * rad;
        const cx = mx + Math.cos(a) * t, cy = my + Math.sin(a) * t;
        F.chip(out.bound, { x: cx, y: cy, r: cr, sign: -1 });
        out.at.chip = [cx, cy, cr];
      }
    }
    const c = out.cell;
    if (look === 'naive' || look === 'eff' || look === 'mem') return out;
    nucMarks(c, { tcf1: look === 'stem' });
    { const [nx, ny] = c.at.nucleus; out.at.nuc = [nx, ny, c.nucleus?.r || r * 0.5]; }
    // its free PD-1 and the drug on each; the one that was held stands beside the contact, covered
    const [apart, ...rest] = G.pins[id] || G.pins[DOCK_OF[id] || id[0]];
    out.drug = g(p);
    if (out.bound) {
      const q = pd1(c, apart, r, out.drug, seat.side > 0 ? 1 : 0);
      if (q) { out.drug.insertBefore(q.pin.grp, out.drug.firstChild); out.at.drug = [...q.y.at.sign, 0]; }
    }
    (out.bound ? rest.slice(0, PINS[look] - 1) : [apart, ...rest].slice(0, PINS[look])).forEach((deg, i) => pd1(c, deg, r, out.drug, i));
    return out;
  }
  /** each target's schedule from the antigen curve: healthy until the antigen first passes its threshold, then infected;
   *  when antigen falls below it, the cell is killed (apoptotic), then cleared (STAY); in an acute
   *  infection the tissue heals (healthy) once the virus is gone */
  function targetSchedules(G) {
    const out = [], A = {};
    for (const scen of Object.keys(CURVE)) { A[scen] = []; for (let d = 0; d <= 60.001; d += 0.1) A[scen].push(sample(CURVE[scen].A, d) ?? 0); }
    G.T.forEach((_, i) => {
      const th = G.th[i], per = {};
      for (const scen of Object.keys(CURVE)) {
        const segs = [];
        let prev = null;
        for (let d = 0, n = 0; d <= 60.001; d += 0.1, n++) {
          const above = A[scen][n] >= th;
          const t = Math.round(d * 10) / 10;
          if (prev === null) segs.push([0, above ? 'inf' : 'healthy']);
          else if (above && !prev) segs.push([t, 'inf']);
          else if (!above && prev) {
            const gone = t + (STAY[scen] ?? 4);
            segs.push([t, 'apo'], [gone, null]);
            if (scen === 'acute') segs.push([Math.max(gone + 0.5, 15.5 + i * 0.8), 'healthy']);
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
    // a cell's rim, for a kind's name
    const tgt = ([id, a, look]) => {
      if (id[0] === 'T') return e.targets[+id[1]].cell.edge(a, -2).slice(0, 2);
      const s = id[0] === 'G' ? e.out[+id[1]] : e.slots[id] || e.movers[id];
      return (look ? s.looks[look] : Object.values(s.looks)[0]).cell.edge(a, -0.5).slice(0, 2);
    };
    e.rimOf = tgt;
    // a mark's rim, on the side facing the label's leader
    const markTo = (o) => (box) => {
      const v = e.slots[o.slot || 'W2'].looks[o.look], [mx, my, mr] = v.at[o.mark];
      if (!mr) return [mx, my];
      const sx = box.x1 < mx ? box.x1 : box.x0 > mx ? box.x0 : (box.x0 + box.x1) / 2, sy = box.nameY - 5;
      return polar(mx, my, mr - 0.5, Math.atan2(sy - my, sx - mx) / rad);
    };
    /** a label: gloss phrases packed into lines of at most `chars` */
    const mk = (key, spec, { name, phrases = [], fill }) => {
      const to = spec.mark ? markTo(spec) : spec.to ? tgt(spec.to) : null;
      const gloss = (phrases.length && spec.gloss) || pack(phrases, spec.chars || G.chars);
      const lb = F.label(labs, { x: spec.x, y: spec.y, anchor: spec.anchor || 'start', to, from: spec.from, name, gloss, fill });
      alpha(lb.grp, 0);
      e.labels[key] = lb.grp; e.blocks[key] = lb;
    };
    e.label = mk;
    // the kinds' names, in the killer's ink; what each can still do is the readout's table
    e.later(1, () => e.asDrawn(() => {
      mk('mem', Lb.mem, { name: 'Memory T cells', phrases: ['fully functional'], fill: T8() });
      mk('cleared', Lb.cleared, { name: 'Infection cleared', fill: F.tone('healthy').text });
    }));
    e.later(2, () => e.asDrawn(() => drawNames(e)));
  }
  /** the names of what a chronic infection shows, and of its marks */
  function drawNames(e) {
    const { labels: Lb } = e.G, mk = e.label;
    mk('worn', { ...Lb.type, to: [...Lb.type.to, 'worn'] }, { name: 'Losing function', fill: T8() });
    mk('term', { ...Lb.type, to: [...Lb.type.to, 'term'] }, { name: 'terminally exhausted', phrases: ['TCF1 lost,', 'chromatin closed'], fill: T8() });
    mk('stem', Lb.stem, { name: 'stem-like (progenitor)', phrases: ['the reserve renews itself'], fill: T8() });
    mk('stemB', Lb.stem, { name: 'stem-like (progenitor)', fill: T8() });
    mk('removed', Lb.removed, { name: 'Reserve removed', phrases: ['no stem-like cells left'], fill: T8() });
    // the marks, named beside the mark (in context ink; the brake in the ink of its "−") for as long as it shows; a gloss line with the name where the
    // mark is introduced (the brake while W2 still loses function, step 2; the released one, step 5), the name alone after
    // it; TOX keeps its gloss: its name points at a terminal cell, and must not read as "TOX means terminal"
    const MK = T8('context');
    mk('tox', Lb.tox, { name: 'TOX', phrases: ['every exhausted-family cell'], fill: MK });
    mk('pair', { ...Lb.pair, mark: 'pair', look: 'worn' }, { name: 'Recognition', phrases: ['T-cell receptor on', 'a viral peptide'], fill: MK });
    mk('chipW', { ...Lb.chip, mark: 'chip', look: 'worn' }, { name: 'PD-1 brake on', phrases: ['PD-L1 holds PD-1:', 'an inhibitory signal'], fill: ROLE.brake.text });
    mk('chipT', { ...Lb.chip, mark: 'chip', look: 'term' }, { name: 'PD-1 brake on', fill: ROLE.brake.text });
    mk('off', { ...Lb.chip, mark: 'drug', look: 'term' }, { name: 'PD-1 brake released', phrases: ['a drug covers PD-1', 'until treatment stops,', 'day 50'], fill: MK });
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

  // ---------------------------------------------------------------- function per cell
  /** a table's key: ✓ yes · ≈ partly · ✕ no (the marks as paths, never font glyphs) */
  function keyRow(q, x, y) {
    let lx = x;
    const key = [['yes', `${WORD.yes} ·`], ['partial', `${WORD.partial} ·`], ['no', WORD.no]], ws = now.keyW ??= widths(q, key.map(([, word]) => word));   // (the same words under each table)
    key.forEach(([kind, word], i) => {
      F.verdictMark(q, { x: lx + 5, y: y - 4.5, kind, s: 10 });
      F.text(q, lx + 14, y, word, 'fk-gloss', { fill: INK.type2 });
      lx += 14 + ws[i] + 6;
    });
  }
  function drawLedger(e, p) {
    const R = e.G.read, rule = (q, x0, x1, y) => el('line', { x1: x0, x2: x1, y1: y, y2: y, stroke: INK.frame, 'stroke-width': 1 }, q);
    const table = (v, cols) => {
      const q = g(p);
      F.caps(q, R.x, R.y, 'Function per cell', { fill: INK.type2 });
      if (R.across) {
        // a cell kind to a row, large enough to compare, and its four functions across
        const fx = [148, 214, 283, 350].map((d) => R.x + d), y0 = R.y + 28, rowH = 56, gr = 20;
        FN.forEach((f, i) => F.text(q, fx[i], y0, f, 'fk-gloss', { anchor: 'middle', fill: INK.type }));
        cols.forEach(([k, name], j) => {
          const cy = y0 + 38 + j * rowH;
          rule(q, R.x, R.x + R.w, cy - rowH / 2);
          glyph(q, k, R.x + 26, cy, gr);
          F.text(q, R.x + 59, cy + 4.5, name, 'fk-gloss', { fill: INK.type });
          FN.forEach((_, i) => F.verdictMark(q, { x: fx[i], y: cy, kind: FUN[k][i], s: 11 }));
        });
        keyRow(q, R.x, y0 + 38 + cols.length * rowH - 6);
      } else {
        const gr = R.slim ? 13 : 20, cw = R.slim ? 78 : 76, c1 = R.x + R.w - cw / 2 + 2, c0 = c1 - cw, rowH = R.slim ? 20 : 29, gy = R.y + (R.slim ? 8 : 46), ny = gy + gr + (R.slim ? 16 : 24);
        // (a single kind stands in the right-hand column)
        const colX = (j) => (cols.length === 1 || j ? c1 : c0);
        cols.forEach(([k, name], j) => { glyph(q, k, colX(j), gy, gr); F.text(q, colX(j), ny, name, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }); });
        const y0 = ny + rowH + (R.slim ? 0 : 2);
        FN.forEach((f, i) => {
          const yy = y0 + i * rowH;
          rule(q, R.x, R.x + R.w, yy - rowH + (R.slim ? 6 : 8));
          F.text(q, R.x, yy, f, 'fk-gloss', { fill: INK.type });
          cols.forEach(([k], j) => F.verdictMark(q, { x: colX(j), y: yy - 4.5, kind: FUN[k][i], s: 10 }));
        });
        keyRow(q, R.x, R.slim ? ny : y0 + 4 * rowH + 2);
      }
      alpha(q, 0);
      e.ledger[v] = q;
    };
    for (const [v, cols] of Object.entries(TABLE)) { const k = { eff: 0, mem: 1 }[v] ?? 2; if (k) e.later(k, () => table(v, cols)); else table(v, cols); }
  }

  // ---------------------------------------------------------------- new T cells since the release (step 5, free)
  function drawSources(e, p) {
    const R = e.G.read, q = g(p), tall = !R.across && !R.slim;
    if (tall) { F.caps(q, R.x, R.y, 'New T cells', { fill: INK.type2 }); F.caps(q, R.x, R.y + 16, 'since release', { fill: INK.type2 }); } else F.caps(q, R.x, R.y, 'New T cells since release', { fill: INK.type2 });
    // the reserve's cells in one row, three and two in a slim column; each row's word at its end
    const ir = R.across ? 18 : tall ? 19 : 13, step = R.across ? 48 : tall ? 54 : 35, per = tall ? 3 : 5, line = 56, dy = R.across ? 34 : tall ? 34 : 25;
    const y0 = R.y + (tall ? 48 : R.across ? 30 : 24), y1 = y0 + (tall ? 164 : R.across ? 76 : 57);
    const rows = [
      { name: 'from the reserve', n: WAVE.length, kind: 'new', y: y0 },
      { name: 'from terminal cells', n: 1, kind: 'term', y: y1 },
    ];
    e.src = rows.map((row) => {
      const gy = row.y + dy, last = gy + Math.floor((row.n - 1) / per) * line;
      F.text(q, R.x, row.y, row.name, 'fk-name', { fill: INK.type });
      const word = tall ? F.text(q, R.x + R.w, last + 5, 'none', 'fk-gloss', { anchor: 'end', fill: INK.type2 })
        : F.text(q, R.x + 5 * step + 14, last + 5, 'none', 'fk-gloss', { fill: INK.type2 });
      const icons = [];
      for (let i = 0; i < row.n; i++) {
        const w = g(q);
        glyph(w, row.kind, R.x + ir * 1.12 + 4 + (i % per) * step, gy + Math.floor(i / per) * line, ir);
        alpha(w, 0);
        icons.push(w);
      }
      const none = el('line', { x1: R.x, x2: R.x + 56, y1: gy, y2: gy, stroke: INK.frame, 'stroke-width': 1.4 }, q);
      return { word, icons, none, gy, last };
    });
    alpha(q, 0);
    e.ledger.src = q;
  }

  // ---------------------------------------------------------------- the chart (shared/chart.js, on the plate)
  function drawChart(e, p) {
    const { G } = e, C = G.chart, cmp = C.compact;
    const ck = chartRoot(p);
    const cd8 = F.tone('cd8', 'subject');
    const ghostCol = F.mix(cd8.line, INK.plate, 0.48);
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
    let lx = C.x + (cmp ? 0 : 138), ly = C.y + 12;
    const colW = (C.w - 0) / 2, SPECIFIC = ['Specific T cells', 'T cells, no reserve'];
    const name = (p, text, x = 0, y = 0) => directLabel(p, { x, y, dx: 7, text, className: 't-small', halo: false }).text;
    // (the names that stand in one row: their widths, read together; the T cells' has two)
    const [wA, w1, w2, wF] = cmp ? [] : (() => { const q = g(ck), ts = [SER[0].name, ...SPECIFIC, SER[2].name].map((s) => name(q, s)), out = ts.map(measure); q.remove(); return out; })();
    legend.forEach((s, i) => {
      const q = g(ck);
      if (cmp) { const j = Math.min(i, 3); lx = C.x + (j % 2) * colW; ly = C.y + 30 + Math.floor(j / 2) * 18; }
      else if (i >= 3) { lx = C.x; ly = C.y + 32; }
      ckLine(q, [[lx, ly - 4.5], [lx + 24, ly - 4.5]], { color: s.color, width: s.w, dash: s.dash, wipe: false });
      if (s.id === 'T') {   // (its name says so once the reserve is gone)
        e.nameT = SPECIFIC.map((text, j) => { const h = g(q); name(h, text, lx + 24, ly); alpha(h, 1 - j); return h; });
      } else name(q, s.name, lx + 24, ly);
      if (s.ghost) { e.legendGhost[s.ghost] = q; alpha(q, 0); }
      if (!cmp && i < 3) lx += 31 + [wA, Math.max(w1, w2), wF][i] + (s.id === 'T' ? 18 : 26);
    });
    const top = C.y + (cmp ? 57 : 44);
    const x0 = C.x + (cmp ? 6 : 16), x1 = C.x + C.w - (cmp ? 10 : 18), y0 = top + (cmp ? 29 : 24), y1 = C.y + C.h - 24;
    const X = ckScale({ domain: [0, 60], range: [x0, x1] }), Y = ckScale({ domain: [0, 1], range: [y1, y0] });
    e.X = X; e.Y = Y; e.y0 = y0; e.y1 = y1;
    // the release, a band behind, named inside its top edge (on phones, where it is narrow, in two short lines)
    e.band = ckBand(ck, { x0: X(35), x1: X(50), y0: top, y1, color: F.mix(F.ramp('lymph').wash, INK.plate, 0.35), opacity: 1, label: cmp ? null : 'Released to day 50' }).el;
    if (cmp) ['Released', 'to day 50'].forEach((t, i) => F.text(e.band, (X(35) + X(50)) / 2, top + 12.5 + 13 * i, t, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
    e.band.classList.add('fk-ground'); e.band.setAttribute('data-fk-ground', '');
    alpha(e.band, 0);
    // axes: no numbers on y; day ticks
    ckAxis(ck, { scale: Y, orient: 'left', at: x0, ticks: [], tickSize: 0 });
    ckAxis(ck, { scale: X, orient: 'bottom', at: y1, ticks: cmp ? [0, 20, 40, 60] : [0, 10, 20, 30, 40, 50, 60], format: (d) => (d === 60 ? 'Day 60' : String(d)), tickSize: 4 });
    // the comparison curve, then the three series (their points change every frame: no clip wipe),
    // then the playhead: a cursor that follows the day, display only
    e.ghost = ckLine(ck, [], { color: ghostCol, width: 2.2 }).path;
    e.series = SER.map((s) => ({ ...s, path: ckLine(ck, [], { color: s.color, width: s.w, dash: s.dash, wipe: false }).path }));
    e.head = ckCursor(ctx, ck, { scale: X, domain: [0, 60], step: 0.01, value: 0, y0, y1, interactive: false });
  }

  /** a label's box, text and leader, for the card */
  function boxOf(k) {
    if (!E.boxes[k]) { const b = E.asDrawn(() => E.blocks[k].grp.getBBox()); E.boxes[k] = { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height }; }
    return E.boxes[k];
  }
  /** the boxes of the T cells now docked on target i: its name card keeps off them */
  const heldBy = (i) => (need(2), E ? [...Object.values(E.slots), ...Object.values(E.movers)].filter((s) => s.on === i && Object.entries(s.looks).some(([k, L]) => k !== 'mem' && L.grp.__o > 0.5)).map((s) => ({ x0: s.x - s.r, x1: s.x + s.r, y0: s.y - s.r, y1: s.y + s.r })) : []);
  let markSig = '';
  /** a card open while a mark's name appears or goes is placed again, off the names now shown */
  function keepOff() {
    const sig = MARKS.map((k) => ((E.labels[k]?.__o || 0) >= 0.05 ? 1 : 0)).join('');
    if (sig === markSig) return;
    markSig = sig;
    names.refresh();
  }

  // ================================================================ render: a pure function of the state
  const cur = () => (owner === 'free' ? FS : SS);
  SHOWN = cur;
  /** TOX is shown on the cells (step 3 on; free play from about day 15) */
  const wornIsExhausted = () => { const S = cur(); return model(S.scen, S.day).tox * S.rv.tox > 0.5; };
  /** the reserve is named "stem-like (progenitor)", on its card and on the stage (step 4 on; free
   *  play once TOX shows) */
  const stemNamed = () => cur().rv.stem > 0.5 && wornIsExhausted();
  function render(S) {
    if (!E) return;
    const M = model(S.scen, S.day);
    const rv = S.rv, d = S.day, scen = S.scen;
    need(M.rel || (scen === 'chronic' && d >= DIV.chronic[0].split) ? 3 : M.chronic ? 2 : d > 6 ? 1 : 0);
    E.hud.set(`Day ${Math.floor(d + 1e-6)}`);
    alpha(E.scene, 1 - S.veil);
    alpha(E.col, 1 - S.veil);
    alpha(E.tissueCap.acute, scen === 'acute' ? 1 - S.veil : 0);
    alpha(E.tissueCap.chronic, scen === 'acute' ? 0 : 1 - S.veil);
    const reserveK = scen === 'noreserve' && d >= 35 - 1e-6 ? 1 - S.cut : 1;
    const toxA = M.tox * rv.tox;
    let sig = '';

    // T cells in the node and the tissue
    const paint = (L, look, a) => {
      alpha(L.grp, a);
      markAlphas(L, look, M, rv, toxA);
    };
    // the targets, and which are there to be held (infected, or killed and not yet cleared)
    const held = E.targets.map((t, i) => {
      const on = looksAt(E.tgtSegs[i][scen], d);
      for (const [k, w] of Object.entries(t.looks)) { const a = on[k] || 0; alpha(w, a); if (a > 0.5) sig += `T${i}${k}`; }
      alpha(t.pdl1, M.brake);
      const by = scen === 'acute' ? 'acute' : 'release';
      if (t.body) {
        for (const [k, q] of Object.entries(t.stubs)) alpha(q, k === by ? 1 : 0);
        setA(t.body, 'transform', `translate(${t.lean[by].map(r2).join(' ')})`);
      }
      return { alive: on.inf || 0, there: Math.min(1, (on.inf || 0) + (on.apo || 0)) };
    });
    /** a cell's look at strength a: docked while its target is there (V4: alive), else free of it. → how strongly it shows */
    const paintOn = (id, s, look, a) => {
      const k = s.on == null || look === 'mem' ? 1 : held[s.on][id === 'V4' ? 'alive' : 'there'], f = s.free[look];
      paint(s.looks[look], look, a * k);
      if (f) paint(f, look, a * (1 - k));
      if (a > 0.5) sig += `${id}${look}${k > 0.5 ? '' : 'f'}`;
      return a * (f ? Math.max(k, 1 - k) : k);
    };
    // the cells drawn in each place (a dividing cell stands in its parent's place), for the words
    const placed = { node: {}, tissue: {} };
    for (const [id, s] of Object.entries(E.slots)) {
      const segs = CAST[id][scen];
      const on = looksAt(segs, d);
      let vis = 0;
      for (const look of Object.keys(s.looks)) {
        let a = on[look] || 0;
        if ((look === 'stem' || look === 'div') && M.chronic) a *= reserveK;
        vis = Math.max(vis, paintOn(id, s, look, a));
      }
      const pl = PLACE[id] || id, bag = placed[s.where];
      bag[pl] = Math.max(bag[pl] || 0, vis);
    }
    // the dendritic cell shows the peptide and PD-L1 to the cell it holds
    const atDc = M.chronic ? looksAt(CAST.N0[scen], d).stem || 0 : 0;
    alpha(E.dc.mhc, atDc);
    alpha(E.dc.pdl1, atDc);
    // division annotations (chronic divisions, once the reserve is named)
    {
      const v = DIV.chronic.find((q) => d > q.a && d < q.split);
      const k = scen === 'chronic' && v ? smooth((d - v.a - 0.6) / 1) * (1 - smooth((d - v.split + 0.5) / 0.5)) : 0;
      alpha(E.ann, k * rv.stem);
    }
    // the cells that travel (the release's wave, a chronic division's daughter): on their way out, then at their docks
    const out = [null, null];
    for (const [id, s] of Object.entries(E.movers)) {
      const w = MOVE[id], live = scen === w.scen && d >= w.t0, on = looksAt(CAST[id][scen], d), tt = clamp01((d - w.t0) / w.days);
      const from = w.from ? [[E.divB(w.from).x, E.divB(w.from).y]] : [], q = travel([...from, ...E.route, [s.x, s.y]], tt);
      if (live && q.out) out[w.lane] = q;
      let vis = 0;
      for (const look of Object.keys(s.looks)) vis = Math.max(vis, paintOn(id, s, look, !live || q.out ? 0 : look === 'new' && tt < 1 ? q.a : on[look] || 0));
      // counted in the tissue once docked
      placed.tissue[id] = tt >= 0.66 ? vis : 0;
    }
    E.out.forEach((s, i) => {
      const q = out[i];
      s.wrap.__off = q ? [q.x - s.x, q.y - s.y] : [0, 0];
      setA(s.wrap, 'transform', `translate(${r2(s.wrap.__off[0])} ${r2(s.wrap.__off[1])})`);
      paint(s.looks.new, 'new', q ? q.a : 0);
      if (q && q.a > 0.5) sig += `G${i}`;
    });
    alpha(E.arrow, E.G.keepWay ? 1 : 1 - Math.max(...out.map((q) => (q ? q.a : 0))));   // (a cell on its way shows the way)

    // labels
    const L = E.labels, named = (k, v) => alpha(L[k], v);
    named('mem', scen === 'acute' ? smooth((d - 25.5) / 1.5) : 0);
    named('cleared', scen === 'acute' ? smooth((d - 19) / 1.5) : 0);
    named('worn', M.chronic ? smooth((d - 12.5) / 1.5) * (1 - smooth((d - 21.4) / 0.6)) : 0);
    named('term', M.chronic ? smooth((d - 23) / 1.2) * rv.lock : 0);
    // each mark's name shows with the mark itself, on W2 (TCF1 on a node cell): the receptor on its peptide (until step 4), the
    // brake beside it (on, or released while PD-1 is blocked: one name goes, then the other comes), TOX
    const w2 = looksAt(CAST.W2[scen], d), w2w = w2.worn || 0, w2t = w2.term || 0;
    named('pair', M.chronic ? (w2w + w2t) * smooth((d - 12.5) / 1.5) * (1 - smooth((d - 27.5) / 1.5)) : 0);
    named('chipW', M.chronic ? w2w * M.brake * (1 - M.block) : 0);
    named('chipT', M.chronic ? w2t * clamp01(1 - 2 * M.block) : 0);
    named('off', M.rel ? w2t * clamp01(2 * M.block - 1) : 0);
    named('tox', toxA * Math.min(1, w2w + w2t));
    named('tcf1', M.chronic ? rv.tcf1 * (looksAt(CAST[E.G.labels.tcf1.slot][scen], d).stem || 0) * reserveK * smooth((d - 14.6) / 0.8) : 0);
    // the reserve's name: from step 4 (free play: once TOX shows, about day 15, as its name card
    // does); its gloss with it until day 35 (the end of step 4), then the name alone
    const stemK = M.chronic ? rv.stem * smooth((toxA - 0.5) / 0.3) * reserveK : 0;
    const stemG = 1 - smooth((d - 35.5) / 1);
    named('stem', stemK * stemG);
    named('stemB', stemK * (1 - stemG));
    // (its leader goes to the pair while its cell divides)
    const { to, alt } = E.G.labels.stem, inTwo = E.slots[alt[0]]?.looks.div.grp.__o > 0.5;
    if (E.blocks.stem && inTwo !== E.inTwo) { E.inTwo = inTwo; for (const k of ['stem', 'stemB']) E.blocks[k].retarget(E.rimOf(inTwo ? alt : to)); }
    named('newc', scen === 'release' ? smooth((d - 41.5) / 1) * (1 - smooth((d - 51) / 1)) : 0);
    named('removed', scen === 'noreserve' && d >= 35 - 1e-6 ? smooth((S.cut - 0.65) / 0.35) : 0);
    keepOff();

    // population words: the cells drawn in each place
    ['node', 'tissue'].forEach((k, i) => textOf(E.pop[i].word, countWord(Object.values(placed[k]).filter((v) => v > 0.4).length)));

    // the readout: the function table (effectors from the first ones, around day 5; then memory in an
    // acute infection, once memory cells form; worn, exhausted, stem-like in a chronic one), the
    // tally once the brake is released (nothing before day 5: naive cells have no functions to list)
    const led = [[4.5, 'eff'], ...(scen === 'acute' ? [[24.5, 'mem']] : [[13, 'worn'], [23, 'exh'], [31, 'stem'], ...(M.rel ? [[35.5, 'src']] : [])])];
    const ledOn = looksAt(led, d);
    ledOn.stem = (ledOn.stem || 0) * rv.stem;
    if (reserveK < 1) { ledOn.stem *= reserveK; ledOn.src = Math.max(ledOn.src || 0, 1 - reserveK); }   // the reserve just removed
    // one picture at a time: the outgoing one fades out over the first half of a change, the next
    // fades in over the second (they share a place)
    for (const [k, q] of Object.entries(E.ledger)) alpha(q, clamp01(2 * (ledOn[k] || 0) - 1));
    sourcesAt(M, d);

    renderChart(S, M);
    // the names that change with the state (TOX shown, the reserve named) refresh the accessible names too
    sig += `${toxA > 0.5 ? 'x' : ''}${stemNamed() ? 'n' : ''}`;
    if (owner === 'free' && sig !== lastSig) { lastSig = sig; names.sync(); }
  }
  let lastSig = '';

  const TOX_INK = [INK.paper, F.mix(INK.paper, F.cellSet('cd8').nuc.base, 0.42)];
  /** a look's marks, and its PD-1: held in the contact, or (while the brake is released) all under the drug */
  function markAlphas(L, look, M, rv, toxA) {
    if (L.tox) {
      alpha(L.tox, look === 'new' || look === 'div' ? (M.chronic ? Math.max(toxA, rv.tox) : 0) : toxA);
      // once it has been taught it steps back, but for the cell that carries its name
      if (L !== E.slots.W2.looks.term && L !== E.slots.W2.looks.worn) for (const q of L.toxBars) setA(q, 'fill', TOX_INK[rv.stem > 0.5 ? 1 : 0]);
    }
    if (L.tcf1) alpha(L.tcf1, M.chronic ? rv.tcf1 : 0);
    if (L.bound) alpha(L.bound, M.brake * (1 - M.block));
    if (L.pins) alpha(L.pins, M.chronic ? 1 : 0);
    if (L.drug) { alpha(L.drug, M.block); setA(L.drug, 'display', M.block > 0 ? 'inline' : 'none'); }   // (out of the cell's box too, which the focus outline follows)
  }

  /** the tally: one glyph per new T cell since the release, from the reserve and from terminal cells */
  function sourcesAt(M, d) {
    if (!E.src) return;
    const [res, ter] = E.src;
    const rel = M.rel;
    const nRes = M.scen === 'release' ? res.icons.filter((_, i) => d >= 36 + i * 1.1).length : 0;
    res.icons.forEach((w, i) => alpha(w, M.scen === 'release' ? smooth((d - 36 - i * 1.1) / 0.5) : 0));
    textOf(res.word, countWord(nRes));
    alpha(res.none, rel && nRes === 0 ? 1 : 0);
    const nT = rel && d >= 41 ? 1 : 0;
    setA(res.word, 'y', (nRes > 0 ? res.last : res.gy) + 5);
    ter.icons.forEach((w) => alpha(w, rel ? smooth((d - 41) / 0.5) : 0));
    textOf(ter.word, nT ? 'barely any' : 'none');
    alpha(ter.none, rel && !nT ? 1 : 0);
  }

  /** a cell leaving the node: out through the hilum along the route (t 0–0.6), then, rather than
   *  crossing the tissue over other cells, it appears at its dock (t 0.7–1).
   *  → { x, y, a: alpha, out: still on the way out } */
  function travel(pts, t) {
    if (t < 0.6) {
      const [x, y] = along(pts.slice(0, -1), F.EASE.fade(t / 0.6));
      return { x, y, a: smooth(t / 0.1) * (1 - smooth((t - 0.48) / 0.1)), out: true };
    }
    const q = pts[pts.length - 1];
    return { x: q[0], y: q[1], a: smooth((t - 0.66) / 0.3), out: false };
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
    alpha(E.band, gOn ? 1 : 0);
    E.nameT.forEach((q, j) => alpha(q, (S.scen === 'noreserve' && gOn ? 1 : 0) === j ? 1 : 0));
    for (const s of E.series) alpha(s.path, 1 - S.veil);
    E.head.set(d, { silent: true });
  }

  // ================================================================ guided steps
  // reveals: TOX, the terminal cells' name (lock) and TCF1 at step 3; the reserve's name (stem) at step 4
  const RV0 = { tox: 0, lock: 0, tcf1: 0, stem: 0 }, RV1 = { tox: 1, lock: 1, tcf1: 1, stem: 1 };
  const SS = { scen: 'acute', day: 0, cut: 1, veil: 0, rv: { ...RV0 } };
  const FS = { scen: 'chronic', day: 35, cut: 1, veil: 0, rv: { ...RV1 } };
  let owner = 'stepper';
  // (the stepper runs through every step while it is built: only the state it comes to rest on is drawn)
  let building = true;
  const put = (o) => { Object.assign(SS, o, { rv: { ...SS.rv, ...(o.rv || {}) } }); if (owner === 'stepper' && !building) render(SS); };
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
  function reset() { Object.assign(SS, { scen: 'acute', day: 0, cut: 1, veil: 0, rv: { ...RV0 } }); if (owner === 'stepper' && !building) render(SS); }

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
    *draw(root, L) { E = yield* draw(root, L); if (stepper) startLate(); },
    onLayout: () => {
      names.hide();
      building = true;
      stepper?.rebuild();
      building = !stepper;
      lastSig = '';
      render(owner === 'free' ? FS : SS);
      names.sync();
    },
  });
  await F.breathe();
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
  building = false;
  render(SS);
  ctx.controls.append(free);
  paintButtons();
  startLate();
  // (a press on a control leads to a chronic infection: its looks are there before the timeline comes to them)
  for (const type of ['pointerdown', 'click', 'keydown']) ctx.on(fig, type, (ev) => { if (ev.key !== 'Tab' && ev.key !== 'Shift' && !ctx.stage.contains(ev.target)) need(2); }, { capture: true });

  return {
    destroy() { names.hide(); loop.pause(); late?.cancel(); free.remove(); },
  };
}
