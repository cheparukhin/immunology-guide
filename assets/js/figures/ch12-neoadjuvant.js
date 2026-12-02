// ch12-neoadjuvant · Before or after surgery? (Chapter 12, "Treat first, operate later")
//
// Two patients, one lane each, with the same columns: the visible tumor, a lymph node, the blood and
// three micrometastases (deposits A, B, C). In a lane each T-cell clone is one straight chain (a row
// on wide stages, a column on phones): the dendritic cell that presents its antigen, the clone's
// cells, the deposit carrying the same antigen. The lanes differ only where the antigen supply does.
//   1 both patients: dendritic cells already carry antigen from each tumor (a dying cell, danger signals)
//   2 after surgery: the tumor and its lymph vessel are cut out; one dendritic cell brings A's antigen
//     and seats it in one clone's receptor; two clones face nothing
//   3 before surgery: the tumor in place keeps sending all three antigens; each seats in its clone
//   4 the clones whose antigen is seated divide: one row of four against three; the drug sits on PD-1
//   5 copies ride the blood; a receptor fits only its own deposit (A cleared, B passed by) against all
//     three cleared, and copies attack the tumor in place
//   6 outcome: B and C grow back (one possible course) against a slide of dead remains; after the last
//     step, "No surgery" swaps in the no-surgery course of a different cancer
//
// Grammar: an antigen is a hot key on an MHC stalk (pepKeyPin); a receptor is a gold lock whose paper
// recess the key seats in; a misfit stops short, its recess empty. The one dashed outline means cut out.
// Local parts in the kit's grammar (kit requests): keyLock, tcrLock, drugOnPd1, removedSite, cutVessel,
// scalpel, timeStrip, lockChips, slide. keyMark and pepKeyPin are copied unchanged from ch08-two-brakes.
import * as F from '../focus/index.js';

const { g, el, fx, polar, INK, ROLE } = F;
const ID = 'ch12-neoadjuvant';
const LAYOUTS = { desktop: { w: 1152, h: 792 }, tablet: { w: 600, h: 470 }, compact: { w: 328, h: 886 } };
const KEYS = ['triangle', 'star', 'diamond'];
const LETTERS = ['A', 'B', 'C'];
const CLOCK = ['Diagnosis', 'Weeks 0–3', 'Weeks 0–6', 'Weeks 3–8', 'Weeks 6–9', 'Up to month 24'];
const NOTE = 'Illustrative: real tumors prime many more clones.';
const REC = { triangle: 0.6, star: 0.58, diamond: 0.6 };      // a lock's recess, as a fraction of the lock
const akr = (G, shape) => G.KR * REC[shape] * 0.95;           // the antigen key that seats in it

const CSS = `
[data-figure="${ID}"] .fig__controls .na-locked { display: none; }
[data-figure="${ID}"] .fig__step-text[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn { min-height: 44px; }
  [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

// ================================================================== local parts (kit requests)
// from ch08-two-brakes, unchanged (kit request: one shared key-on-MHC pin)
/** a clone key: an ochre shape (the receptor's) or a peptide's, in role (the kit's shapeD()) */
function keyMark(p, x, y, shape, r, a = -90, role = 'gold') {
  return F.solid(p, F.shapeD(shape, x, y, r, a), role, { size: 2 * r, e: Math.max(0.8, r * 0.22), line: true, lw: 0.9 });
}
/** MHC I at cell scale whose peptide is a key (role 'hot': a tumour peptide; 'pep': a self peptide) */
function pepKeyPin(p, { x, y, a, len, kr, shape, role }) {
  const grp = g(p);
  const [hx, hy] = polar(x, y, len, a);
  el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: ROLE.self.line, 'stroke-width': Math.max(1.2, kr * 0.38) }, grp);
  const [kx, ky] = polar(x, y, len + kr * 0.9, a);
  keyMark(grp, kx, ky, shape, kr, a + 180, role);
  return { grp, tip: polar(x, y, len + 2 * kr, a) };
}
/** an antigen on a cell: pepKeyPin from the cell's edge at angle a → { grp, key } (key: the key's centre) */
function antigenOn(p, cell, { a, len, kr, shape }) {
  const [ex, ey] = cell.edge(a, 0);
  const pin = pepKeyPin(p, { x: ex, y: ey, a, len, kr, shape, role: 'hot' });
  return { grp: pin.grp, key: polar(ex, ey, len + kr * 0.9, a) };
}

/** a clone's receptor tip as a lock: a gold key shape with a paper recess of the same shape, its point
 *  toward ang. A key seated in it is the antigen's own key, drawn by its pin on top. */
function keyLock(p, { x, y, r, shape, ang = -90, opacity = 1 }) {
  const grp = g(p, { class: 'na-lock', opacity: opacity < 1 ? opacity : null });
  F.cloneKey(grp, { x, y, r, shape, role: 'gold', ang });
  el('path', { d: F.shapeD(shape, x, y, r * REC[shape], ang), fill: INK.paper, stroke: ROLE.gold.line, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, grp);
  return grp;
}
/** a T-cell receptor at cell scale whose tip is its clone's lock, pointing along ang → the lock's centre */
function tcrLock(p, cell, { ang, shape, kr, stalk = 4, opacity = 1 }) {
  const [ex, ey] = cell.edge(ang, 0);
  const c = polar(ex, ey, stalk + kr * 1.05, ang);
  el('line', { x1: fx(ex), y1: fx(ey), x2: fx(c[0]), y2: fx(c[1]), stroke: ROLE.ink.lit, 'stroke-width': 1.8, opacity: opacity < 1 ? opacity : null }, p);
  keyLock(p, { x: c[0], y: c[1], r: kr, shape, ang, opacity });
  return c;
}
/** PD-1 with the drug on it, at cell scale: the kit's pd1Pin capped by the drug yPin (rule 9) */
function drugOnPd1(p, cell, { ang, size = 8, opacity = 1 }) {
  const grp = g(p, { class: 'na-drug', opacity: opacity < 1 ? opacity : null });
  const [ex, ey] = cell.edge(ang, 0);
  F.pd1Pin(grp, { x: ex, y: ey, ang, len: 4, r: 2.4 });
  const [hx, hy] = polar(ex, ey, 4 + size * 0.95, ang);
  F.yPin(grp, { x: hx, y: hy, ang, size });
  return grp;
}
/** the site a tumour was cut from: an empty outline (dashed: the figure's one sign for "cut out") */
function removedSite(p, { x, y, r }) {
  return el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: 'none', stroke: INK.type3, 'stroke-width': 1.5, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }, p);
}
/** a lymph vessel cut out with the tumour: its outline, dashed, stopping short of both ends */
function cutVessel(p, vc, w) {
  const L = [], R = [];
  for (let i = 0; i <= 16; i++) {
    const [x, y, deg] = vc.at(0.1 + (0.8 * i) / 16);
    L.push(polar(x, y, w / 2, deg - 90)); R.push(polar(x, y, w / 2, deg + 90));
  }
  const d = F.polyD([...L, ...R.reverse()], true);
  return el('path', { d, fill: 'none', stroke: INK.type3, 'stroke-width': 1.5, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
}
/** surgery: a scalpel, blade down to the left, (x, y) its centre */
function scalpel(p, { x, y, s = 1, color = INK.type }) {
  const grp = g(p, { class: 'na-scalpel', transform: `translate(${fx(x)},${fx(y)}) rotate(-38) scale(${s})` });
  el('path', { d: 'M-12,0.5C-8,-3.6 -3,-4.2 0,-2.6V2.6Z', fill: INK.paper, stroke: color, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, grp);
  el('path', { d: 'M0,-2.2H11.5Q13.5,-2.2 13.5,0Q13.5,2.2 11.5,2.2H0Z', fill: color, stroke: color, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, grp);
  return grp;
}
/** a lane's time strip: week 0 to week 12, a break, month 24. events: [{ id, kind: 'dose' | 'cut', w }
 *  or { id, tail: 0..1 } for a dose past the break]; edge: the end dates flush with the strip's ends
 *  → { grp, marks: { id: { grp, x } }, ph, X, xm } */
function timeStrip(p, { x, y, u, brk, tail, size, cutS, events, labels, labY, tf = null, edge = false }) {
  const grp = g(p, { class: 'na-time' });
  const x12 = x + 12 * u, xb = x12 + brk / 2, xt = x12 + brk, xm = xt + tail;
  const line = (a, b) => el('line', { x1: fx(a), y1: y, x2: fx(b), y2: y, stroke: INK.type3, 'stroke-width': 1.2 }, grp);
  line(x - 6, xb - 5); line(xb + 5, xm + 6);
  for (const dx of [-3, 3]) el('line', { x1: fx(xb + dx - 2), y1: y + 5, x2: fx(xb + dx + 2), y2: y - 5, stroke: INK.type3, 'stroke-width': 1.2 }, grp);
  const X = (e) => (e.tail != null ? xt + (tf?.[e.id] ?? e.tail) * tail : x + e.w * u);
  const marks = {};
  for (const e of events) {
    const ex = X(e), m = g(grp);
    if (e.kind === 'cut') scalpel(m, { x: ex, y: y - 12 * cutS, s: cutS });
    else F.yPin(m, { x: ex, y: y - size * 1.25, ang: 90, size });
    el('line', { x1: fx(ex), y1: y - 2.5, x2: fx(ex), y2: y + 2.5, stroke: INK.type3, 'stroke-width': 1.2 }, m);
    marks[e.id] = { grp: m, x: ex };
  }
  const ph = g(grp, { class: 'na-now' });
  el('path', { d: `M0,${y + 2.5}l4.6,7.5h-9.2Z`, fill: INK.type }, ph);
  if (labels) {
    F.text(grp, edge ? x - 6 : x, labY, 'Week 0', 'fk-gloss', { anchor: edge ? 'start' : 'middle', fill: INK.type2 });
    F.text(grp, x12, labY, 'Week 12', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    F.text(grp, edge ? xm + 6 : xm, labY, 'Month 24', 'fk-gloss', { anchor: edge ? 'end' : 'middle', fill: INK.type2 });
  }
  return { grp, marks, ph, X, xm };
}
/** the count of clones: one lock per clone, full when the clone expanded, pale when it did not */
function lockChips(p, { x, y, r, gap }) {
  const grp = g(p, { class: 'na-chips' });
  return { grp, chips: KEYS.map((shape, i) => keyLock(grp, { x: x + i * gap, y: y + (shape === 'triangle' ? r * 0.15 : 0), r, shape })) };
}
/** a pathologist's slide: a paper slip holding what was cut out */
function slide(p, { x, y, w, h }) {
  const grp = g(p, { class: 'na-slide' });
  el('rect', { x: fx(x - w / 2), y: fx(y - h / 2), width: fx(w), height: fx(h), rx: 5, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.2, class: 'fk-ground' }, grp);
  return grp;
}

// ================================================================== geometry
// Wide stages: chains are rows, read left to right. Phones and tablets: chains are columns, read down.
// The strip sits under its lane's title, on the lane's left margin. In the node the rows are 74 apart and
// the drug sits low on the side away from the row's next cell, so no receptor meets the drug above it.
const WIDE_STRIP = { x: 46, u: 15, brk: 26, tail: 104, size: 8.5, cutS: 1, edge: true, tf: { t1: 0.12, t2: 0.31, t3: 0.5, v1: 0.1, v2: 0.26 } };
function geoWide(id, y0) {
  const yc = y0 + 192, row = (k) => yc + 5 + (k - 1) * 74, fx0 = 436, cw = 42;
  const dep = (k) => [840, row(k)];
  return {
    C: false, id, y0, yc, row,
    T: 15, KR: 9.5, DCR: 15, CR: 30, DR: 12.5, DS: 8.5, TDC: 13, stalk: 4, pin: 4,
    title: [40, y0 + 24],
    strip: { ...WIDE_STRIP, y: y0 + 58, labY: y0 + 80, labels: id === 'adj' },
    // the tumour's docking cells face down and left, where its T cells have room; their drug sits
    // across their path, not out toward the frame
    tum: [168, yc], ring: [30, 90, 150, 210, 270, 330], shapes: ['diamond', 'star', 'triangle', 'star', 'triangle', 'diamond'],
    dock: { diamond: 0, triangle: 2, star: 3 }, dockPin: null, dead5: [0, 1, 2, 3], tumDrug: { star: 270, triangle: 90, diamond: 90 },
    cut: 60,
    vessel: [[256, yc + 2], [280, yc - 8], [306, yc + 5], [334, yc]], vw: 24, valves: [0.55],
    node: { cx: 470, cy: yc, rx: 160, ry: 136 }, nodeCap: [470, y0 + 46, 'middle'],
    slot: (k, i) => [fx0 + cw * i, row(k)], dcPinAng: 0,
    fAng: 180, freeAng: -90, dockAng: 0, drugAng: 130, fDrugAng: 90,
    blood: { pts: [[680, yc - 104], [680, yc + 110]], w: 34, rbc: [0.05, 0.34, 0.68, 0.96] },
    bloodCap: [680, yc + 134, 'middle'], bloodCopy: (k) => [680, row(k)],
    dep, depCells: [[-13, 0, 180], [9, -11.5, -28], [9, 11.5, 28]],
    letter: (k) => [888, row(k) + 5],
    grown: [
      [[-13, 0, 12.5], [9, -11.5, 12.5], [9, 11.5, 12.5], [31, -3, 12], [49, -14, 11], [53, 9, 12.5], [72, -4, 11.5], [91, 9, 10.5], [93, -14, 10], [111, -3, 9.5]],
      [[-13, 0, 12.5], [9, -11.5, 12.5], [9, 11.5, 12.5], [31, 1, 12.5], [29, 25, 11.5], [51, -10, 12], [53, 14, 12.5], [74, 1, 11.5], [50, 37, 10.5], [73, 26, 11], [95, 12, 11]],
    ],
    grownKeys: [[[0, 180], [4, -90], [7, 70]], [[0, 180], [8, 90], [10, 0]]],
    letterGrown: (k) => [k === 1 ? 986 : 966, row(k) + 5],
    scans: [840, yc + 134, 'middle'],
    counts: { chips: [384, y0 + 346], r: 8.5, gap: 26, text: [456, y0 + 352], dep: [784, y0 + 352] },
    tumLab: () => [168, yc + 124, 'middle'],
    note: [40, y0 + 352],
    route: id === 'adj' ? { from: [dep(0)[0] - 36, row(0) - 24], ctrl: [692, yc - 156], toDeg: -38 } : null,
    dying: [168 + 30 * 3.05, yc + 2], danger: [[168 + 30 * 3.35, yc - 20, 6, 0], [168 + 30 * 3.55, yc + 22, 5, 20]],
    slideBox: { x: 168, y: yc + 6, w: 112, h: 52, rr: 6, live: 5 },
    labels: {
      one: { x: 40, y: y0 + 104 }, nothing: { x: 478, y: yc + 36 }, nofit: { x: 910, y: row(1) - 4 },
      relapse: { x: 1010, y: yc + 34 }, stream: { x: 236, y: y0 + 96 }, streamGloss: ['keep bringing', 'all three'],
      path: { x: 168, y: yc + 88, anchor: 'middle' }, cr: { x: 168, y: yc + 88, anchor: 'middle' },
      removed: [168, yc - 30],
      drug: { x: 478, y: row(0) + 50 }, persist: { x: 680, y: y0 + 74, anchor: 'middle' },
    },
  };
}
// columns (phones, tablets): one lane in a frame 296 wide at (ox, oy); `dates` puts the strip's dates in.
// The deposits sit DROP below the blood, so a copy that does not fit stops short of its key while still
// in the blood; the band starts right of the counts, so A's dendritic cell goes round it, not along it.
const TALL_TOP = 4, TALL_DROP = 20;
function geoTall(id, ox, oy, dates) {
  const X = (x) => ox + x, d = dates ? 0 : -10, Y = (y) => oy + y + d + TALL_TOP, YT = (y) => oy + y;
  const col = (k) => X(164 + 49 * k);
  const dep = (k) => [col(k), Y(334 + TALL_DROP)];
  return {
    C: true, id, y0: oy, yc: Y(178), row: () => Y(178), col,
    T: 11, KR: 7.6, DCR: 11.5, CR: 12.5, DR: 9.5, DS: 0, TDC: 0, stalk: 3, pin: 3,
    title: [X(6), YT(16)],
    strip: { x: X(24), y: YT(44), u: 12, brk: 20, tail: 80, size: 6.3, cutS: 0.78, labY: YT(68), labels: dates,
      tf: { t1: 0.12, t2: 0.36, t3: 0.6, v1: 0.1, v2: 0.26 } },
    tum: [X(50), Y(112)], ring: [30, 90, 150, 210, 270, 330], shapes: ['diamond', 'star', 'triangle', 'star', 'diamond', 'triangle'],
    // the docking keys fan out below the tumour, so its three T cells stand apart
    dock: { diamond: 0, star: 1, triangle: 2 }, dockPin: { triangle: 110, star: 90, diamond: 70 }, dead5: [0, 1, 2, 4],
    cut: 34,
    vessel: [[X(90), Y(114)], [X(104), Y(119)], [X(116), Y(130)], [X(127), Y(138)]], vw: 12, valves: [],
    node: { cx: X(204), cy: Y(176), rx: 92, ry: 90 }, nodeCap: [X(292), Y(78), 'end'],
    slot: (k, i) => [col(k), Y(170 + 22 * i)], dcPinAng: 90,
    fAng: -90, freeAng: 180, dockAng: 90, drugAng: 0,
    blood: { pts: [[X(122), Y(285)], [X(296), Y(285)]], w: 22, rbc: [0.1, 0.32, 0.52, 0.72, 0.93] },
    bloodCap: [X(292), Y(269), 'end'], bloodCopy: null,
    dep, depCells: [[0, -9, -90], [-10, 8, 112], [10, 8, 68]],
    letter: (k) => [col(k), Y(380 + TALL_DROP)],
    grown: [
      [[0, -9, 9.5], [-10, 8, 9.5], [10, 8, 9.5], [-10, -25, 9], [10, -26, 9.5], [1, 23, 8.5]],
      [[0, -9, 9.5], [-10, 8, 9.5], [10, 8, 9.5], [-9, -26, 9.5], [11, -24, 8.5], [-2, 23, 8.5], [16, 21, 7]],
    ],
    grownKeys: [[[3, 215]], [[4, -35]]],
    letterGrown: (k) => [col(k), Y(380 + TALL_DROP)],
    scans: [X(6), Y(380 + TALL_DROP), 'start'],
    counts: { chips: [X(14), Y(248)], r: 6.8, gap: 21, lines: [X(6), Y(272)], dep: [X(6), Y(340)] },
    tumLab: (which) => (which === 'plain' ? [X(50), Y(174), 'middle'] : which === 'shrinking' ? [X(6), Y(210), 'start'] : [X(6), Y(174), 'start']),
    note: null,
    // from deposit A, under the blood, round its left end, into the node's lower-left rim (toDeg)
    route: id === 'adj' ? { from: [col(0) - 17, Y(338)], via: [[X(119), Y(316)], [X(112), Y(286)], [X(117), Y(266)]], toDeg: 140 } : null,
    dying: null, danger: [],
    slideBox: { x: X(50), y: Y(112), w: 92, h: 42, rr: 4.4, live: 4 },
    labels: {
      one: { x: X(6), y: Y(176) }, nothing: { x: X(188), y: Y(204) }, nofit: { x: X(236), y: Y(309) },
      relapse: { x: X(6), y: Y(380) }, stream: null, persist: id === 'neo' ? { x: X(6), y: Y(380) } : null,
      path: { x: X(6), y: Y(170), anchor: 'start' }, cr: { x: X(6), y: Y(166), anchor: 'start' },
      removed: [X(50), Y(117)],
    },
  };
}

// ================================================================== states
// Every value is a function of the step (−1: before step 1, then 0..5) and the variant of step 6
// ('surgery' | 'none'). A step tweens whatever differs from the step before it.
const at7 = (arr) => (i) => arr[i + 1];
const LAST = 5;
const REMAINS = [1, 3, 5];   // the tumor cells (0: the centre) left as faint remains without surgery
// the drug-only patient has a different cancer, with no distant deposits drawn
const noDeposits = (id, i, V) => id === 'neo' && i === LAST && V === 'none';

// the time strips: events and where "now" stands (weeks, a tail event id, or 'end')
const STRIP = {
  adj: {
    events: [{ id: 'cut', kind: 'cut', w: 0 }, { id: 'd3', w: 3 }, { id: 'd6', w: 6 }, { id: 'd9', w: 9 }, { id: 'd12', w: 12 },
      { id: 't1', tail: 0.12 }, { id: 't2', tail: 0.27 }, { id: 't3', tail: 0.42 }],
    now: (i) => [-0.4, -0.4, 3, 3, 6, 9, 'end'][i + 1],
    shown: () => true,
  },
  neo: {
    events: [{ id: 'd0', w: 0 }, { id: 'd3', w: 3 }, { id: 'd6', w: 6 }, { id: 'cut', kind: 'cut', w: 9 }, { id: 'v9', w: 9 }, { id: 'd12', w: 12 },
      { id: 't1', tail: 0.12 }, { id: 't2', tail: 0.27 }, { id: 't3', tail: 0.42 }, { id: 'v1', tail: 0.1 }, { id: 'v2', tail: 0.2 }],
    now: (i, V) => (i === LAST && V === 'none' ? 'v2' : [-0.4, -0.4, -0.4, 6, 7, 8, 9][i + 1]),
    // the no-surgery course: no scalpel, doses every three weeks to month 6
    shown: (id, i, V) => {
      const none = i === LAST && V === 'none';
      if (id === 'cut' || id === 't1' || id === 't2' || id === 't3') return !none;
      if (id === 'v9' || id === 'v1' || id === 'v2') return none;
      return true;
    },
  },
};

// ================================================================== the figure
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-css`)) document.head.append(ctx.h('style', { id: `${ID}-css`, text: CSS }));
  const gsap = ctx.gsap;
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');

  let variant = 'surgery';
  let OPS = [], MOVES = [], CUSTOM = [];
  let stepper = null;
  const stepNow = () => (stepper ? stepper.index : -1);
  const names = F.namer(ctx, { order: ['tumor', 'antigen', 'danger', 'vessel', 'dc', 'node', 'naive', 'clone', 'drug', 'blood', 'deposit', 'subclone', 'probe', 'relapse', 'removed', 'slide', 'count', 'time', 'clockHud'] });

  // registry: what draw() made, as functions of the step
  const op = (node, f, cue = 'show') => { if (node) OPS.push({ node, f, cue }); return node; };
  const mv = (node, pos, cue = 'move', via = null) => { if (node) MOVES.push({ node, pos, cue, via }); return node; };

  // ---------------------------------------------------------------- one lane
  function drawLane(root, G, id) {
    const neo = id === 'neo', adj = !neo;
    const laneG = g(root, { class: `na-lane na-${id}` });
    op(laneG, at7(adj ? [1, 1, 1, 0.55, 1, 1, 1] : [1, 1, 0.4, 1, 1, 1, 1]), 'lane');
    const ground = g(laneG), cells = g(laneG), tcells = g(laneG), dcs = g(laneG), keysL = g(laneG), labs = g(laneG);
    const ink2 = INK.type2;
    const expanded = (k) => neo || k === 0;

    // ---- title
    const t1 = F.text(labs, G.title[0], G.title[1], [[neo ? 'Before surgery' : 'After surgery', 'fk-head'], [neo ? '  neoadjuvant' : '  adjuvant', 'fk-gloss', ink2]], 'fk-head', { fill: INK.type });
    if (neo) {
      op(t1, (i, V) => (i === LAST && V === 'none' ? 0 : 1), 'title');
      const tv = g(labs);
      F.text(tv, G.title[0], G.title[1], [['Drug only', 'fk-head'], [G.C ? '  a different cancer' : '  a different cancer: rectal, mismatch-repair deficient', 'fk-gloss', ink2]], 'fk-head', { fill: INK.type });
      op(tv, (i, V) => (i === LAST && V === 'none' ? 1 : 0), 'title');
    }

    // ---- the time strip
    const SD = STRIP[id];
    const ts = timeStrip(labs, { ...G.strip, events: SD.events });
    const phX = (i, V) => { const n = SD.now(i, V); return n === 'end' ? ts.xm : typeof n === 'string' ? ts.marks[n].x : G.strip.x + n * G.strip.u; };
    mv(ts.ph, (i, V) => [phX(i, V), 0], 'ph');
    for (const e of SD.events) {
      const m = ts.marks[e.id];
      op(m.grp, (i, V) => (!SD.shown(e.id, i, V) ? 0 : m.x <= phX(i, V) + 0.5 ? 1 : 0.32), 'ph');
    }
    names.add(ts.grp, { kind: 'time', name: neo ? 'Before surgery: the schedule' : 'After surgery: the schedule',
      gloss: () => (neo && stepNow() === LAST && variant === 'none'
        ? ['Drug every three weeks for six months, no surgery.', 'The triangle marks the time shown.']
        : neo ? ['Three doses, then surgery, then more doses:', 'the same total as after surgery.', 'The triangle marks the time shown.']
          : ['Surgery first, then the drug every three weeks', 'for about a year. The triangle marks the time shown.']) });

    // ---- grounds: the lymph vessel, the node, the blood
    const vc = F.spline(G.vessel);
    const vIn = g(ground);
    F.vesselAlong(vIn, { c: vc, w: G.vw, kind: 'lymph', emph: 'context', valves: G.valves, blind: true });
    op(vIn, adj ? at7([1, 1, 0, 0, 0, 0, 0]) : (i, V) => (i === LAST && V === 'surgery' ? 0 : 1), 'cut');
    names.add(vIn, { kind: 'vessel', name: 'Lymph vessel', gloss: ['Dendritic cells travel in lymph', 'from the tumor to the lymph node.'], fill: F.tone('lymph').text });
    const vCut = g(ground);
    cutVessel(vCut, vc, G.vw);
    op(vCut, adj ? at7([0, 0, 1, 1, 1, 1, 1]) : (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'cut');
    names.add(vCut, { kind: 'vessel', name: 'Removed with the tumor', gloss: ['Surgery often takes the nearest lymph', 'nodes and vessels too: the node drawn', 'stands for another one.'], pad: 6 });
    const nodeG = g(ground);
    const N = F.lymphNode(nodeG, { ...G.node, emph: 'context', core: [0.84, 0.82] });
    if (G.route?.toDeg != null) {
      // the route ends just outside the node's rim
      const [x, y] = N.rim(G.route.toDeg), dx = x - G.node.cx, dy = y - G.node.cy, l = Math.hypot(dx, dy);
      G.route.to = [x + (dx / l) * 3, y + (dy / l) * 3];
    }
    names.add(nodeG, { kind: 'node', name: 'Lymph node', fill: F.tone('lymph').text,
      gloss: () => (adj && stepNow() >= 1 ? ['Stands for any node that receives antigen.', 'Dendritic cells show antigen to T cells;', 'a clone whose receptor fits divides.']
        : ['Dendritic cells show antigen to T cells;', 'a clone whose receptor fits divides.']) });
    const bloodG = g(ground);
    F.vesselAlong(bloodG, { c: F.spline(G.blood.pts), w: G.blood.w, kind: 'blood', emph: 'context', rbc: G.blood.rbc, seed: neo ? 7 : 5 });
    names.add(bloodG, { kind: 'blood', name: 'Blood', fill: F.tone('rbc').text, gloss: ['Expanded T cells leave the node', 'and circulate through every tissue.'] });

    // ---- the tumour: subject, context and dead looks per cell; its antigens
    const [tx0, ty0] = G.tum;
    const tumG = g(cells), tumKeysG = g(keysL);
    const ringXY = G.ring.map((a) => polar(tx0, ty0, G.CR * 1.86, a));
    const all = [[tx0, ty0, null], ...ringXY.map((q, j) => [q[0], q[1], j])];
    const tumKey = {};   // shape -> { key, a } on the docking cell
    // a named group that vanishes is faded as a whole, its parts kept as they were, so that its hit
    // pad fits the same shape whichever way the reader reached the step
    const tumAlive = (j, i, V) => {
      if (adj) return true;
      if (i === LAST && V === 'surgery') i = 4;          // cut out: faded as a whole (below)
      if (i <= 3) return true;
      if (i === 4) return j == null || !G.dead5.includes(j);
      return false;
    };
    op(tumG, adj ? (i) => (i <= 0 ? 1 : 0) : (i, V) => (i === LAST && V === 'surgery' ? 0 : 1), adj ? 'tumOut' : 'tum');
    op(tumKeysG, adj ? (i) => (i <= 0 ? 1 : 0) : (i) => (i === LAST ? 0 : 1), adj ? 'tumOut' : 'tum');
    all.forEach(([x, y, j], n) => {
      const sub = g(tumG), ctxL = g(tumG), dead = g(tumG);
      const seed = 4 + n * 7;
      const cS = F.cancerCell(sub, { x, y, r: G.CR, seed, emph: 'subject' });
      if (neo) {
        F.cancerCell(ctxL, { x, y, r: G.CR, seed, emph: 'context' }); F.cancerCell(dead, { x, y, r: G.CR, seed, emph: 'context', state: 'apoptotic' });
        const s4 = (i, V) => (i === LAST && V === 'surgery' ? 4 : i);
        op(sub, (i) => (i <= 2 ? 1 : 0), 'tum');
        op(ctxL, (i, V) => { const t = s4(i, V); return (t === 3 || t === 4) && tumAlive(j, t) ? 1 : 0; }, 'tum');
        // no surgery (a clinical complete response): three faint, scattered remains, not a mass
        op(dead, (i, V) => { const t = s4(i, V); return t === 4 && !tumAlive(j, t) ? 1 : t === LAST ? (REMAINS.includes(n) ? 0.25 : 0) : 0; }, 'kill');
      }
      if (j == null) return;
      const shape = G.shapes[j], docking = G.dock[shape] === j;
      const a = docking && G.dockPin ? G.dockPin[shape] : G.ring[j];
      const kg = g(tumKeysG);
      const ag = antigenOn(kg, cS, { a, len: G.pin, kr: akr(G, shape), shape });
      if (docking) tumKey[shape] = { key: ag.key, a };
      if (neo) op(kg, (i) => { const t = Math.min(i, 4); return tumAlive(j, t) || (t === 4 && docking) ? 1 : 0; }, 'kill');
    });
    names.add(tumG, { kind: 'tumor', name: 'Tumor', fill: F.tone('cancer').text,
      gloss: ['The visible tumor (in stage III melanoma,', 'often in a lymph node). Between them,', 'its cells show all three antigens.'] });
    names.add(tumKeysG, { kind: 'antigen', name: 'Neoantigens on MHC', fill: ROLE.hot.text, gloss: ['Mutant peptides held by MHC.', 'Each shape stands for one neoantigen.'], pad: 4 });
    // a dying cell at the vessel's mouth and its danger signals: what matures the dendritic cells
    if (G.dying) {
      const dyG = g(cells);
      F.apoptoticBody(dyG, { x: G.dying[0], y: G.dying[1], r: 6.5, entity: 'cancer', emph: 'context', seed: 4 });
      for (const [x, y, r, rot] of G.danger) F.danger(dyG, { x, y, r, rot });
      op(dyG, adj ? at7([0, 1, 0, 0, 0, 0, 0]) : at7([0, 1, 1, 1, 1, 0, 0]), (i) => (i === 1 ? 'tumOut' : 'show'));
      names.add(dyG, { kind: 'danger', name: 'Danger signals', fill: F.tone('mast').text,
        gloss: ['Released by dying tumor cells; they', 'make dendritic cells mature, so they', 'can prime T cells.'] });
    }

    // ---- the cut-out site, and what the pathologist sees
    const cutG = g(ground);
    removedSite(cutG, { x: tx0, y: ty0, r: G.cut });
    op(cutG, adj ? at7([0, 0, 1, 1, 1, 1, 1]) : (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'cut');
    names.add(cutG, { kind: 'removed', name: 'Removed tumor', gloss: neo ? ['Cut out after three doses.'] : ['Cut out first: it no longer', 'supplies antigen.'], pad: 4 });
    if (adj || !G.C) {
      const remWord = F.text(labs, G.labels.removed[0], neo ? G.slideBox.y - G.slideBox.h / 2 - 12 : G.labels.removed[1], 'Removed', G.C ? 'fk-gloss' : 'fk-name', { anchor: 'middle', fill: ink2 });
      op(remWord, adj ? at7([0, 0, 1, 1, 1, 1, 1]) : (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'cut');
    }
    if (neo) {
      const sG = g(cells), B = G.slideBox;
      slide(sG, B);
      // at least ten dead remains for one small living cell: a major pathologic response
      const cols = 6, rows = 2, dx = (B.w - 16) / cols, dy = (B.h - 12) / rows;
      let n = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (r === 1 && c === 3) continue;
        const x = B.x - B.w / 2 + 8 + dx * (c + 0.5) + (r ? dx * 0.22 : -dx * 0.1), y = B.y - B.h / 2 + 6 + dy * (r + 0.5) + ((c % 2) ? 1.5 : -1.5);
        F.apoptoticBody(sG, { x, y, r: B.rr, entity: 'cancer', emph: 'context', seed: 40 + n++, chromatin: 1, lw: 1.2 });
      }
      F.cancerCell(sG, { x: B.x - B.w / 2 + 8 + dx * 3.72, y: B.y - B.h / 2 + 6 + dy * 1.5, r: B.live, seed: 61, emph: 'subject' });
      op(sG, (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'slide');
      sG.setAttribute('data-na', 'slide');
      names.add(sG, { kind: 'slide', name: 'Pathology slide', fill: F.tone('cancer').text,
        gloss: ['Dead tumor cells and one living one:', '10% or less still viable is a major', 'pathologic response.'] });
    }

    // ---- dendritic cells: in the node, presenting a key to the clone's founder; in transit in the vessel
    // founder looks first: the DC's key must land in the founder's lock
    const founderLock = [];
    const T = [];   // per row: { f, c1, c2, c3, tc }
    // a T cell's look: the cell and its receptor (named as the cell) and, beside them, the drug on its
    // PD-1 (named on its own, so its hit target is not under the cell's)
    const tLook = (p, { shape, state, lockAng, drug, emph = 'subject', polarity = -30 }) => {
      const grp = g(p), body = g(grp);
      const c = F.tCell(body, { x: 0, y: 0, r: G.T, kind: 'cd8', state, emph, granules: false, pd1: 0, polarity });
      const o = emph === 'subject' ? 1 : 0.55;
      const lock = tcrLock(body, c, { ang: lockAng, shape, kr: G.KR, stalk: G.stalk, opacity: o });
      let dg = null;
      if (drug && G.DS) {
        dg = drugOnPd1(grp, c, { ang: drug, size: G.DS, opacity: o });
        names.add(dg, { kind: 'drug', name: 'Anti-PD-1 drug on PD-1', fill: ROLE.knot.text || INK.type, pad: 6,
          gloss: ['It blocks PD-1, the brake the tumor', 'uses to switch activated T cells off.', 'It kills nothing itself.'] });
      }
      return { grp, body, lock, c, dg };
    };
    const tName = (k, kind) => ({
      naive: { kind: 'naive', name: `T cell, ${KEYS[k]} clone`, fill: F.tone('cd8').text, gloss: () => (expanded(k) && stepNow() >= 1 && (adj || stepNow() >= 2)
        ? ['Its receptor fits the antigen', 'the dendritic cell shows.'] : ['Unexpanded: no antigen of its', 'shape has reached the node.']) },
      clone: { kind: 'clone', name: `Copies of the ${KEYS[k]} clone`, fill: F.tone('cd8').text, gloss: ['Identical T cells, one receptor:', 'the drug sits on each one’s PD-1.'] },
    }[kind]);

    KEYS.forEach((shape, k) => {
      const s0 = G.slot(k, 0);
      // the founder (naive until its antigen arrives)
      const fW = g(tcells, { class: 'na-t' });
      const fNs = tLook(fW, { shape, state: 'naive', lockAng: G.fAng });
      const fNc = tLook(fW, { shape, state: 'naive', lockAng: G.fAng, emph: 'context' });
      founderLock[k] = [s0[0] + fNs.lock[0], s0[1] + fNs.lock[1]];
      const row = { f: fW };
      if (expanded(k)) {
        const fR = tLook(fW, { shape, state: 'resting', lockAng: G.fAng, drug: G.fDrugAng ?? G.drugAng });
        op(fNc.grp, at7([1, 1, 0, 0, 0, 0, 0]), 'look');
        op(fNs.grp, at7([0, 0, 1, 1, 0, 0, 0]), 'look');
        op(fR.grp, at7([0, 0, 0, 0, 1, 0, 0]), (i) => (i === 4 ? (neo ? 'leave' : 'look') : 'look'));
        names.add(fNs.body, tName(k, 'naive')); names.add(fNc.body, tName(k, 'naive'));
        names.add(fR.body, tName(k, 'clone'));
        // after surgery the founder probes deposit B, finds no fit and moves on
        if (adj) {
          const pr = tLook(fW, { shape, state: 'activated', lockAng: G.dockAng, drug: G.dockAng + 180, polarity: G.dockAng });
          op(pr.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'out'));
          names.add(pr.body, { kind: 'probe', name: `${KEYS[0][0].toUpperCase() + KEYS[0].slice(1)} clone at deposit B`, fill: F.tone('cd8').text, gloss: ['Its receptor does not fit B’s antigen:', 'it passes by and keeps patrolling.'] });
          row.probeLook = pr;
        }
      } else {
        op(fNc.grp, at7([1, 1, 0, 0, 0, 0, 1]), 'look');
        op(fNs.grp, at7([0, 0, 1, 1, 1, 1, 0]), 'look');
        names.add(fNs.body, tName(k, 'naive')); names.add(fNc.body, tName(k, 'naive'));
      }
      gsap.set(fW, { x: s0[0], y: s0[1] });
      row.fLooks = { fNs, fNc };
      T[k] = row;
    });

    const dcPos = [];
    const dcNodeLook = (p, shape, k, emph) => {
      const grp = g(p);
      const c = F.dendritic(grp, { x: 0, y: 0, r: G.DCR, arms: 6, seed: 3 + k, emph });
      const a = G.dcPinAng, kr = akr(G, shape);
      const [ex, ey] = c.edge(a, 0);
      const len = G.C ? 3.5 : 5;
      pepKeyPin(grp, { x: ex, y: ey, a, len, kr, shape, role: 'hot' });
      return { grp, key: polar(ex, ey, len + kr * 0.9, a) };
    };
    const dcTransitLook = (p, shape, k, emph = 'context') => {
      const grp = g(p);
      const c = F.dendritic(grp, { x: 0, y: 0, r: G.TDC || G.DCR, arms: 5, seed: 9 + k, emph });
      const [ex, ey] = c.edge(-90, 0);
      pepKeyPin(grp, { x: ex, y: ey, a: -90, len: 4, kr: akr(G, shape), shape, role: 'hot' });
      return { grp };
    };
    const vAt = (t) => { const q = vc.at(t); return [q[0], q[1] + 2]; };
    const vPath = (t0, t1, n = 4) => Array.from({ length: n }, (_, m) => vAt(t0 + ((t1 - t0) * (m + 1)) / n));

    KEYS.forEach((shape, k) => {
      if (adj && k > 0) return;
      const W = g(dcs, { class: 'na-dc' });
      const S = dcNodeLook(W, shape, k, 'subject'), Cx = dcNodeLook(W, shape, k, 'context');
      const P = [founderLock[k][0] - S.key[0], founderLock[k][1] - S.key[1]];
      dcPos[k] = P;
      const dcName = { kind: 'dc', name: 'Dendritic cell', fill: F.tone('dc').text,
        gloss: adj ? ['It carries antigen from deposit A', 'and shows it on MHC to T cells.'] : ['It took up antigen from dying tumor cells', 'and shows it on MHC to T cells.'] };
      names.add(S.grp, dcName); names.add(Cx.grp, dcName);
      if (adj && k === 0) {
        // after surgery: the one dendritic cell, from deposit A along its route
        const r = G.route, start = r.from;
        op(S.grp, at7([0, 0, 1, 0, 0, 0, 0]), (i) => (i === 1 ? 'dcShow' : 'show'));
        op(Cx.grp, at7([0, 0, 0, 1, 1, 1, 1]), 'show');
        mv(W, at7([start, start, P, P, P, P, P]), 'dcIn', (i) => (i === 1 ? routePts(r, 8).slice(2, -1).map((q) => [q[0], q[1] - 4]) : null));
        gsap.set(W, { x: start[0], y: start[1] });
        return;
      }
      // before surgery: the triangle and diamond cells are already in the vessel; the star follows at step 3
      const tT = k === 0 ? 0.72 : k === 2 ? 0.3 : null;
      const tr = dcTransitLook(W, shape, k);
      if (G.C) {
        // phones: no cells in the vessel; they enter the node at step 3
        op(tr.grp, () => 0);
        op(S.grp, at7([0, 0, 0, 1, 0, 0, 0]), (i) => (i === 2 ? 'dcIn' : 'show'));
        op(Cx.grp, at7([0, 0, 0, 0, 1, 1, 1]), 'show');
        const from = [N.rim ? N.rim(180)[0] + 6 : P[0] - 30, P[1]];
        mv(W, at7([from, from, from, P, P, P, P]), 'dcIn');
        gsap.set(W, { x: from[0], y: from[1] });
        return;
      }
      const v0 = vAt(0), vt = tT != null ? vAt(tT) : v0;
      op(tr.grp, at7(tT != null ? [0, 1, 1, 0, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 0]), (i) => (i === 2 ? 'dcLook' : 'dcMove'));
      op(S.grp, at7([0, 0, 0, 1, 0, 0, 0]), (i) => (i === 2 ? 'dcLook' : 'show'));
      op(Cx.grp, at7([0, 0, 0, 0, 1, 1, 1]), 'show');
      mv(W, at7([v0, vt, vt, P, P, P, P]), (i) => (i === 0 ? 'dcMove' : 'dcIn'), (i) => {
        if (i === 0 && tT != null) return vPath(0, tT, 3).slice(0, -1);
        if (i === 2) return [...vPath(tT ?? 0, 1, 2), [P[0] - 18, P[1] + (k - 1) * 12]];
        return null;
      });
      gsap.set(W, { x: v0[0], y: v0[1] });
      // the star cell enters at step 3: show its transit look while it travels
      if (tT == null) CUSTOM.push((tl, i) => { if (i === 2) { F.fade(tl, tr.grp, 1, 0.35, 0.3); F.fade(tl, tr.grp, 0, cue(2, 'dcLook')[0], 0.4); } });
    });
    // more dendritic cells behind them (before surgery), and the two in the vessel at diagnosis (after)
    if (!G.C) {
      const behind = neo ? [['star', 0.3, 1], ['triangle', 0.72, 0]] : [['triangle', 0.72, 0], ['diamond', 0.3, 2]];
      behind.forEach(([shape, t, k]) => {
        const W = g(dcs, { class: 'na-dc' });
        const tr = dcTransitLook(W, shape, k + 3);
        names.add(tr.grp, { kind: 'dc', name: 'Dendritic cell, in the lymph', fill: F.tone('dc').text, gloss: ['It carries a tumor antigen', 'to the lymph node.'] });
        const v0 = vAt(0), vt = vAt(t);
        if (neo) {
          op(tr.grp, (i, V) => (i >= 2 && i <= 4 ? 1 : 0), (i) => (i === 2 ? 'tdIn' : 'out'));
          mv(W, at7([v0, v0, v0, vt, vt, vt, vt]), 'tdIn', (i) => (i === 2 ? vPath(0, t, 3).slice(0, -1) : null));
        } else {
          op(tr.grp, at7([0, 1, 0, 0, 0, 0, 0]), (i) => (i === 0 ? 'dcMove' : 'tumOut'));
          mv(W, at7([v0, vt, vt, vt, vt, vt, vt]), 'dcMove', (i) => (i === 0 ? vPath(0, t, 3).slice(0, -1) : null));
        }
        gsap.set(W, { x: v0[0], y: v0[1] });
      });
    }

    // ---- the clones' copies: they divide in place, then ride their row
    KEYS.forEach((shape, k) => {
      if (!expanded(k)) return;
      const R = T[k], s = (i) => G.slot(k, i);
      // the deposit's docking key, for the copy that kills there
      const dcell = G.depCells[0], dp = G.dep(k);
      const dKr = akr(G, shape);
      const dockKey = (kk, gap = 0) => {
        const [px, py] = G.dep(kk), [ox, oy, a] = G.depCells[0];
        const c = { edge: (deg) => polar(px + ox, py + oy, G.DR, deg) };
        const [ex, ey] = c.edge(a);
        return polar(ex, ey, G.pin + akr(G, KEYS[kk]) * 0.9 + gap, a);
      };
      void dcell; void dp; void dKr;
      const copy = (stays) => {
        const W = g(tcells, { class: 'na-t' });
        const rS = tLook(W, { shape, state: 'resting', lockAng: G.freeAng, drug: G.drugAng });
        const rC = stays ? tLook(W, { shape, state: 'resting', lockAng: G.freeAng, drug: G.drugAng, emph: 'context' }) : null;
        names.add(rS.body, tName(k, 'clone')); if (rC) names.add(rC.body, tName(k, 'clone'));
        gsap.set(W, { x: s(0)[0], y: s(0)[1] });
        return { W, rS, rC };
      };
      const c1 = copy(true), c2 = copy(!G.bloodCopy), c3 = copy(false);
      if (neo && k === 2 && c3.rS.dg) c3.rS.dg.setAttribute('data-na', 'drug');
      // c1 stays in the node, sliding to the row's end
      op(c1.rS.grp, at7([0, 0, 0, 0, 1, 1, 0]), (i) => (i === 3 ? 'divide' : 'ctx'));
      op(c1.rC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
      mv(c1.W, at7([s(0), s(0), s(0), s(0), s(1), s(3), s(3)]), (i) => (i === 3 ? 'divide' : 'move'));
      // c2 rides the blood (wide stages); on phones it stays in the node
      if (G.bloodCopy) {
        const bS = tLook(c2.W, { shape, state: 'activated', lockAng: G.dockAng, drug: G.dockAng + 180, polarity: G.dockAng });
        const bC = tLook(c2.W, { shape, state: 'activated', lockAng: G.dockAng, drug: G.dockAng + 180, polarity: G.dockAng, emph: 'context' });
        names.add(bS.body, { kind: 'clone', name: `${shape[0].toUpperCase() + shape.slice(1)} clone, in the blood`, fill: F.tone('cd8').text, gloss: ['Activated copies circulate,', 'checking every tissue they reach.'] });
        names.add(bC.body, { kind: 'clone', name: `${shape[0].toUpperCase() + shape.slice(1)} clone, in the blood`, fill: F.tone('cd8').text, gloss: ['Activated copies circulate,', 'checking every tissue they reach.'] });
        op(c2.rS.grp, at7([0, 0, 0, 0, 1, 0, 0]), (i) => (i === 3 ? 'divide' : 'look'));
        op(bS.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'ctx'));
        op(bC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
        const B = G.bloodCopy(k);
        mv(c2.W, at7([s(0), s(0), s(0), s(0), s(2), B, B]), (i) => (i === 3 ? 'divide' : 'move'));
      } else {
        op(c2.rS.grp, at7([0, 0, 0, 0, 1, 1, 0]), (i) => (i === 3 ? 'divide' : 'ctx'));
        op(c2.rC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
        mv(c2.W, at7([s(0), s(0), s(0), s(0), s(2), s(2), s(2)]), 'divide');
      }
      // c3 docks on its own deposit
      const dS = tLook(c3.W, { shape, state: 'activated', lockAng: G.dockAng, drug: G.dockAng + 180, polarity: G.dockAng });
      const dC = tLook(c3.W, { shape, state: 'activated', lockAng: G.dockAng, drug: G.dockAng + 180, polarity: G.dockAng, emph: 'context' });
      const dn = { kind: 'clone', name: `${shape[0].toUpperCase() + shape.slice(1)} clone at deposit ${LETTERS[k]}`, fill: F.tone('cd8').text, gloss: ['Its receptor fits the antigen there:', 'it kills those cells.'] };
      names.add(dS.body, dn); names.add(dC.body, dn);
      const K = dockKey(k), D = [K[0] - dS.lock[0], K[1] - dS.lock[1]];
      R.dockAt = D;
      op(c3.rS.grp, at7([0, 0, 0, 0, 1, 0, 0]), (i) => (i === 3 ? 'divide' : 'look'));
      op(dS.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'ctx'));
      op(dC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
      if (neo) op(c3.W, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
      mv(c3.W, at7([s(0), s(0), s(0), s(0), s(3), D, D]), (i) => (i === 3 ? 'divide' : 'move'),
        G.C ? (i) => (i === 4 ? [[s(3)[0], G.blood.pts[0][1]]] : null) : null);
      // the founder: after surgery it probes B; before surgery it leaves for the tumour. It stops a key's
      // width or more short of B's star, its lock's recess empty
      if (adj) {
        const KB = dockKey(1, G.C ? 17 : 22), lk = R.probeLook.lock, PB = [KB[0] - lk[0], KB[1] - lk[1]];
        const bx = G.C ? null : G.bloodCopy(0)[0];
        mv(R.f, at7([s(0), s(0), s(0), s(0), s(0), PB, PB]), 'move', (i) => (i === 4
          ? (G.C ? [[s(0)[0] - 30, s(0)[1]], [s(0)[0] - 30, G.blood.pts[0][1]], [PB[0], G.blood.pts[0][1]]] : [[s(0)[0], s(0)[1] - 30], [bx, G.row(0) - 30], [bx, G.row(1) - 22]])
          : null));
      } else {
        const W = g(tcells, { class: 'na-t' });
        const tk = tumKey[shape];
        const tc = tLook(W, { shape, state: 'activated', lockAng: tk.a + 180, drug: G.tumDrug?.[shape] ?? tk.a, polarity: tk.a + 180 });
        names.add(tc.body, { kind: 'clone', name: `${shape[0].toUpperCase() + shape.slice(1)} clone in the tumor`, fill: F.tone('cd8').text, gloss: ['Copies also reach the tumor itself', 'and kill the cells that fit.'] });
        const Pt = [tk.key[0] - tc.lock[0], tk.key[1] - tc.lock[1]];
        const from = polar(Pt[0], Pt[1], 26, tk.a);
        op(tc.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'arrive' : 'out'));
        mv(W, at7([from, from, from, from, from, Pt, Pt]), 'arrive');
        gsap.set(W, { x: from[0], y: from[1] });
        mv(R.f, at7([s(0), s(0), s(0), s(0), s(0), [s(0)[0] - 20, s(0)[1]], [s(0)[0] - 20, s(0)[1]]]), 'leave');
      }
    });

    // ---- the deposits (micrometastases): three cells each, the same key; dead remains; regrowth
    const depG = g(cells), depKeysG = g(keysL);
    if (neo) op(depKeysG, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
    KEYS.forEach((shape, k) => {
      const [px, py] = G.dep(k), kr = akr(G, shape);
      const grows = adj && k > 0;
      const alive = (i) => (neo ? i <= 3 : k === 0 ? i <= 3 : true);
      const one = g(depG);
      if (grows) op(one, at7([1, 1, 1, 1, 1, 1, 0]), 'grow');
      else if (neo) op(one, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
      G.depCells.forEach(([ox, oy, a], n) => {
        const A = g(one), D = g(one), seed = 20 + n + k * 5;
        const cA = F.cancerCell(A, { x: px + ox, y: py + oy, r: G.DR, seed, emph: 'context' });
        const cD = F.cancerCell(D, { x: px + ox, y: py + oy, r: G.DR, seed, emph: 'context', state: 'apoptotic' });
        op(A, (i) => (alive(i) ? 1 : 0), grows ? 'grow' : 'kill');
        op(D, (i) => (!alive(i) && !grows ? 1 : 0), 'kill');
        const kA = g(depKeysG);
        antigenOn(kA, cA, { a, len: G.pin, kr, shape });
        if (n === 0) {
          // the docking key stays, seated, on the dying cell
          const kD = g(depKeysG);
          const eA = cA.edge(a, 0), eD = cD.edge(a, 0);
          antigenOn(kD, cD, { a, len: G.pin + Math.hypot(eA[0] - eD[0], eA[1] - eD[1]), kr, shape });
          op(kA, (i) => (alive(i) && !(grows && i === LAST) ? 1 : 0), grows ? 'grow' : 'kill');
          op(kD, (i) => (!alive(i) && !grows ? 1 : 0), 'kill');
        } else op(kA, (i) => (alive(i) && !(grows && i === LAST) ? 1 : 0), grows ? 'grow' : 'kill');
      });
      one.setAttribute('data-na', `dep-${id}-${LETTERS[k]}`);
      names.add(one, k === 0
        ? { kind: 'deposit', name: 'Micrometastasis A', fill: F.tone('cancer').text, gloss: ['A few cancer cells that spread', 'before surgery: too few for any scan.'] }
        : { kind: 'subclone', name: `Micrometastasis ${LETTERS[k]}`, fill: F.tone('cancer').text, gloss: ['A subclone: it carries antigens deposit A', 'lacks. A broader set of clones is more', 'likely to cover each deposit.'] });
      // B and C grow back after surgery first: irregular masses of living cells (subject)
      if (grows) {
        const gr = g(cells), gk = g(keysL);
        const keyed = new Map(G.grownKeys[k - 1]);   // the outer cells that show the antigen, and which way
        G.grown[k - 1].forEach(([ox, oy, r], n) => {
          const c = F.cancerCell(gr, { x: px + ox, y: py + oy, r, seed: 30 + n + k * 11, emph: 'subject' });
          if (keyed.has(n)) antigenOn(gk, c, { a: keyed.get(n), len: G.pin, kr, shape });
        });
        op(gr, at7([0, 0, 0, 0, 0, 0, 1]), 'grow');
        op(gk, at7([0, 0, 0, 0, 0, 0, 1]), 'grow');
        names.add(gr, { kind: 'relapse', name: `Deposit ${LETTERS[k]}, grown back`, fill: F.tone('cancer').text, gloss: ['No clone that fits its antigen', 'was primed: it grows into a', 'relapse that scans can see.'] });
      }
      // its letter
      const lp = G.letter(k), lg = grows ? G.letterGrown(k) : lp;
      const L = g(labs);
      F.text(L, 0, 0, LETTERS[k], 'fk-name', { anchor: 'middle', fill: F.tone('cancer').text });
      mv(L, at7([lp, lp, lp, lp, lp, lp, lg]), 'grow');
      if (neo) op(L, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
      gsap.set(L, { x: lp[0], y: lp[1] });
    });

    // ---- words where the eye is
    const tumWord = (str, which, f) => {
      const [x, y, anchor] = G.tumLab(which);
      const t = G.C && which !== 'plain'
        ? F.label(labs, { x, y, name: 'Tumor', gloss: [str.replace('Tumor, ', '')], anchor, fill: F.tone('cancer').text }).grp
        : F.text(labs, x, y, str, 'fk-name', { anchor, fill: F.tone('cancer').text });
      op(t, f, 'lab');
      return t;
    };
    if (adj) tumWord('Tumor', 'plain', at7([1, 1, 0, 0, 0, 0, 0]));
    else {
      tumWord('Tumor', 'plain', at7([1, 1, 1, 0, 1, 0, 0]));
      tumWord('Tumor, still in place', 'still', at7([0, 0, 0, 1, 0, 0, 0]));
      tumWord('Tumor, shrinking', 'shrinking', at7([0, 0, 0, 0, 0, 1, 0]));
    }
    const LB = G.labels;
    if (adj) {
      // the route of the one antigen that still arrives
      const rG = g(labs);
      F.arrow(rG, routePts(G.route, G.route.via ? 40 : 14), { color: F.tone('dc', 'context').line, w: 1.4, head: 6 });
      op(rG, at7([0, 0, 1, 1, 0, 0, 0]), (i) => (i === 1 ? 'route' : 'show'));
      const one = G.C
        ? F.label(labs, { x: LB.one.x, y: LB.one.y, gloss: ['One dendritic', 'cell brings', 'A’s antigen'], fill: F.tone('dc').text, to: [[dcPos[0][0] - 16, dcPos[0][1] + 6]] })
        : F.label(labs, { x: LB.one.x, y: LB.one.y, name: 'One dendritic cell', gloss: ['with antigen from deposit A'], fill: F.tone('dc').text, to: [[dcPos[0][0] - 12, dcPos[0][1] - 12]] });
      op(one.grp, at7([0, 0, 1, 0, 0, 0, 0]), 'lab');
      // on phones and tablets the lines are short, clear of the node's rim
      const no = F.label(labs, { x: LB.nothing.x, y: LB.nothing.y, name: 'Nothing to fit', gloss: G.C ? ['these two', 'clones stay', 'single'] : ['these two clones', 'stay single'], fill: F.tone('cd8').text });
      op(no.grp, at7([0, 0, 1, 1, 1, G.C ? 0 : 1, 0]), 'lab');
      const nf = F.label(labs, { x: LB.nofit.x, y: LB.nofit.y, name: 'No fit', gloss: G.C ? [] : ['passed by'], fill: F.tone('cd8').text });
      op(nf.grp, at7([0, 0, 0, 0, 0, 1, 0]), 'lab');
      const rl = F.label(labs, { x: LB.relapse.x, y: LB.relapse.y, name: 'Relapse', gloss: ['one possible course'], fill: F.tone('cancer').text });
      op(rl.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'lab');
      if (G.scans) {
        const sc = F.text(labs, G.scans[0], G.scans[1], 'too small for scans', 'fk-gloss', { anchor: G.scans[2], fill: ink2 });
        op(sc, at7([1, 1, 1, 1, 1, 1, 0]), 'lab');
      }
      // once, where the clones first carry it: what the Y on a T cell is
      if (LB.drug) {
        const [sx, sy] = G.slot(0, 2), tip = polar(sx, sy, G.T + 4 + G.DS * 1.45, G.drugAng);
        const dt = F.label(labs, { x: LB.drug.x, y: LB.drug.y, name: 'Drug on PD-1', fill: ROLE.knot.text || INK.type, to: [tip] });
        op(dt.grp, at7([0, 0, 0, 0, 1, 0, 0]), 'lab');
      }
    } else {
      if (LB.stream) {
        const sv = vAt(0.3);
        const s = F.label(labs, { x: LB.stream.x, y: LB.stream.y, name: 'Dendritic cells', gloss: LB.streamGloss || ['keep bringing all three'], fill: F.tone('dc').text, to: [[sv[0], sv[1] - 30]] });
        op(s.grp, at7([0, 0, 0, 1, 0, 0, 0]), 'lab');
      }
      if (G.note) {
        const nt = F.note(labs, G.note[0], G.note[1], NOTE);
        op(nt, at7([0, 0, 0, 0, 1, 0, 0]), 'lab');
      } else {
        // phones: the note sits where the deposit count will stand
        const nt = F.lines(labs, G.counts.dep[0], G.counts.dep[1] - 4, ['Illustrative: real', 'tumors prime many', 'more clones.'], 'fk-note', { fill: INK.type3, lh: 15 });
        op(nt, at7([0, 0, 0, 0, 1, 0, 0]), 'lab');
      }
      const pth = G.C
        ? F.label(labs, { x: LB.path.x, y: LB.path.y, name: 'Pathology', gloss: ['almost no viable', 'cancer left'], anchor: LB.path.anchor, fill: INK.type })
        : F.label(labs, { x: LB.path.x, y: LB.path.y, name: 'Pathology report', gloss: ['viable cancer left: almost none', '(a major pathologic response)'], anchor: LB.path.anchor, fill: INK.type });
      op(pth.grp, (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'lab');
      const cr = G.C
        ? F.label(labs, { x: LB.cr.x, y: LB.cr.y, gloss: ['Rectal cancer,', 'mismatch-repair', 'deficient:', 'no sign of cancer'], anchor: LB.cr.anchor, fill: INK.type })
        : F.label(labs, { x: LB.cr.x, y: LB.cr.y, name: 'Clinical complete response', gloss: ['no sign of cancer on any exam'], anchor: LB.cr.anchor, fill: INK.type });
      op(cr.grp, (i, V) => (i === LAST && V === 'none' ? 1 : 0), 'lab');
    }
    // at the outcome the T cells step back to context: they are still there
    if (LB.persist) {
      const pz = G.bloodCopy
        ? F.label(labs, { x: LB.persist.x, y: LB.persist.y, name: 'Clones persist', anchor: LB.persist.anchor, fill: F.tone('cd8').text, to: [[G.bloodCopy(0)[0], G.bloodCopy(0)[1] - G.T - 1]] })
        : F.label(labs, { x: LB.persist.x, y: LB.persist.y, name: 'Clones persist', fill: F.tone('cd8').text, to: [[T[0].dockAt[0] - G.T - 1, T[0].dockAt[1]]] });
      // on phones it points at the copy on deposit A, which the no-surgery course does not draw
      op(pz.grp, G.bloodCopy ? at7([0, 0, 0, 0, 0, 0, 1]) : (i, V) => (i === LAST && !noDeposits(id, i, V) ? 1 : 0), 'lab');
    }
    // the names that stay
    F.caps(labs, G.nodeCap[0], G.nodeCap[1], 'Lymph node', { fill: F.tone('lymph').text, anchor: G.nodeCap[2] });
    F.caps(labs, G.bloodCap[0], G.bloodCap[1], 'Blood', { fill: F.tone('rbc').text, anchor: G.bloodCap[2] });

    // ---- the counts
    const CC = G.counts;
    const chips = lockChips(labs, { x: CC.chips[0], y: CC.chips[1], r: CC.r, gap: CC.gap });
    chips.chips.forEach((c, k) => op(c, (i) => (i >= 3 && expanded(k) ? 1 : 0.3), 'count'));
    names.add(chips.grp, { kind: 'count', name: 'Clones expanded', gloss: ['One receptor per clone: full when', 'that clone divided on treatment.'] });
    const nExp = neo ? 3 : 1;
    const depShown = (i, V) => (i >= 4 && !noDeposits(id, i, V) ? 1 : 0);
    const cnt = (n, f, x, y, rest) => {
      const t = G.C
        ? F.lines(labs, x, y, [[[`${n} of 3`, 'fk-head fk-num', INK.type]], ...rest], 'fk-gloss', { fill: ink2, lh: 16 })
        : F.text(labs, x, y, [[`${n} of 3`, 'fk-head fk-num', INK.type], [` ${rest.join(' ')}`, 'fk-gloss', ink2]], 'fk-gloss', { fill: ink2 });
      op(t, f, 'count');
      return t;
    };
    if (G.C) {
      const [x, y] = CC.lines;
      cnt(0, at7([1, 1, 1, 1, 0, 0, 0]), x, y, ['clones expanded', 'on treatment']);
      cnt(nExp, at7([0, 0, 0, 0, 1, 1, 1]), x, y, ['clones expanded', 'on treatment']);
      cnt(nExp, depShown, CC.dep[0], CC.dep[1], ['deposits cleared']);
    } else {
      const [x, y] = CC.text;
      cnt(0, at7([1, 1, 1, 1, 0, 0, 0]), x, y, ['clones expanded on treatment']);
      cnt(nExp, at7([0, 0, 0, 0, 1, 1, 1]), x, y, ['clones expanded on treatment']);
      cnt(nExp, depShown, CC.dep[0], CC.dep[1], ['deposits cleared']);
    }
    return { laneG, N };
  }

  function routePts(r, n) {
    if (r.via) { const s = F.spline([r.from, ...r.via, r.to]); return Array.from({ length: n + 1 }, (_, m) => s.at(m / n).slice(0, 2)); }
    const out = [];
    for (let m = 0; m <= n; m++) {
      const t = m / n, u = 1 - t;
      out.push([u * u * r.from[0] + 2 * u * t * r.ctrl[0] + t * t * r.to[0], u * u * r.from[1] + 2 * u * t * r.ctrl[1] + t * t * r.to[1]]);
    }
    return out;
  }

  // ---------------------------------------------------------------- the stage
  function draw(root, L) {
    OPS = []; MOVES = []; CUSTOM = [];
    const hud = g(root, { class: 'na-hud' });
    const wide = L.name === 'desktop', tab = L.name === 'tablet';
    const clockG = g(hud);
    F.clock(clockG, { x: wide ? 24 : 8, y: wide ? 34 : 22, value: '' });
    CLOCK.forEach((v, k) => {
      const t = F.text(clockG, (wide ? 24 : 8) + 22, wide ? 34 : 22, v, 'fk-name fk-num', { fill: INK.type });
      op(t, (i) => (Math.max(0, i) === k ? 1 : 0), 'clock');
    });
    names.add(clockG, { kind: 'clockHud', name: 'Time', gloss: ['From diagnosis to two years on;', 'time is compressed.'] });
    // what the strip's marks mean
    const legend = (x, y) => {
      const lg = g(hud);
      scalpel(lg, { x: x + 6, y: y - 5, s: wide ? 0.95 : 0.8 });
      F.text(lg, x + 20, y, 'surgery', 'fk-gloss', { fill: INK.type2 });
      F.yPin(lg, { x: x + 92, y: y - 9, ang: 90, size: wide ? 8.5 : 6.5 });
      F.text(lg, x + 104, y, 'drug dose', 'fk-gloss', { fill: INK.type2 });
      return lg;
    };
    if (wide) {
      legend(200, 34);
      el('line', { x1: 40, y1: 414, x2: 1112, y2: 414, stroke: INK.frame, 'stroke-width': 1 }, root);
      drawLane(root, geoWide('adj', 52), 'adj');
      drawLane(root, geoWide('neo', 422), 'neo');
    } else if (tab) {
      legend(196, 22);
      el('line', { x1: 298, y1: 62, x2: 298, y2: 456, stroke: INK.frame, 'stroke-width': 1 }, root);
      drawLane(root, geoTall('adj', 0, 56, true), 'adj');
      drawLane(root, geoTall('neo', 300, 56, true), 'neo');
    } else {
      legend(16, 878);
      el('line', { x1: 16, y1: 456, x2: 312, y2: 456, stroke: INK.frame, 'stroke-width': 1 }, root);
      drawLane(root, geoTall('adj', 16, 44, true), 'adj');
      drawLane(root, geoTall('neo', 16, 464, false), 'neo');
    }
    reset();
  }

  // ---------------------------------------------------------------- steps
  // cues: [at, duration] per step
  const CUES = [
    { dcMove: [0.3, 2.0], show: [0.6, 0.5], lab: [1.0, 0.5], ph: [0.2, 0.6], clock: [0, 0.3] },
    { lane: [0, 0.6], tumOut: [0.3, 0.7], cut: [1.0, 0.6], ph: [0.4, 1.4], route: [1.5, 0.5], dcIn: [1.7, 2.0], dcShow: [1.7, 0.4], dcLook: [3.6, 0.4], lab: [3.4, 0.5], show: [3.6, 0.4], clock: [0, 0.3] },
    { lane: [0, 0.6], ph: [0.3, 1.8], dcMove: [0.4, 2.2], dcIn: [0.4, 2.4], dcLook: [2.6, 0.4], tdIn: [1.4, 1.6], show: [2.6, 0.5], lab: [2.6, 0.5], title: [0, 0.3], clock: [0, 0.3] },
    { lane: [0, 0.6], look: [0.4, 0.4], divide: [0.6, 1.1], count: [1.8, 0.5], ph: [0.3, 1.4], lab: [2.0, 0.5], show: [0.4, 0.5], clock: [0, 0.3] },
    { look: [0.5, 0.45], move: [0.3, 1.8], leave: [0.3, 0.6], arrive: [0.7, 1.0], kill: [2.0, 0.7], count: [2.4, 0.5], ph: [0.3, 1.6], lab: [2.5, 0.5], ctx: [0.5, 0.5], out: [0.3, 0.5], show: [0.4, 0.5], tum: [2.0, 0.7], clock: [0, 0.3] },
    { out: [0.2, 0.6], tum: [0.2, 0.8], kill: [0.4, 1.0], cut: [0.9, 0.6], slide: [1.3, 0.6], grow: [0.6, 1.6], ctx: [0.3, 0.6], look: [0.3, 0.6], ph: [0.3, 1.4], lab: [2.2, 0.5], title: [0.3, 0.5], count: [0.3, 0.4], show: [0.3, 0.6], clock: [0, 0.3] },
  ];
  const cue = (i, name) => CUES[i]?.[name] || [0.2, 0.5];
  const hideCue = { lab: [0, 0.35], title: [0, 0.3], clock: [0, 0.3] };

  function stateAt(i) {
    const V = variant;
    for (const o of OPS) gsap.set(o.node, { autoAlpha: o.f(i, V) });
    for (const m of MOVES) { const [x, y] = m.pos(i, V); gsap.set(m.node, { x, y }); }
  }
  function reset() { stateAt(-1); }

  function enter(tl, i) {
    const V = variant;
    for (const o of OPS) {
      const a = o.f(i - 1, V), b = o.f(i, V);
      if (a === b) continue;
      const name = typeof o.cue === 'function' ? o.cue(i) : o.cue;
      const [at, dur] = b < a && hideCue[name] ? hideCue[name] : cue(i, name);
      F.fade(tl, o.node, b, at, dur);
    }
    for (const m of MOVES) {
      const a = m.pos(i - 1, V), b = m.pos(i, V);
      if (a[0] === b[0] && a[1] === b[1]) continue;
      const name = typeof m.cue === 'function' ? m.cue(i) : m.cue;
      const [at, dur] = cue(i, name);
      const via = m.via ? m.via(i, V) : null;
      if (!via || !via.length) { tl.to(m.node, { x: b[0], y: b[1], duration: dur, ease: F.EASE.move }, at); continue; }
      const pts = [a, ...via, b], lens = pts.slice(1).map((q, n) => Math.hypot(q[0] - pts[n][0], q[1] - pts[n][1]));
      const tot = lens.reduce((s, v) => s + v, 0) || 1;
      tl.to(m.node, { keyframes: pts.slice(1).map((q, n) => ({ x: q[0], y: q[1], duration: (dur * lens[n]) / tot, ease: n === pts.length - 2 ? 'power2.out' : n === 0 ? 'power1.in' : 'none' })) }, at);
    }
    for (const c of CUSTOM) c(tl, i, V);
  }

  // ---------------------------------------------------------------- stage, stepper, controls
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Two patients, the same drug: before or after surgery' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  void st;

  // the no-surgery course's caption is the draft's static caption: it moves into step 6
  const capP = ctx.caption.querySelector(':scope > p');
  const noSurgeryHtml = capP ? capP.innerHTML : '';
  const noSurgeryText = capP ? capP.textContent.trim() : '';
  if (capP) capP.remove();

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 6 }, (_, i) => ({ enter: (tl) => enter(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: F.EASE.move },
    phases: [
      { label: 'Two patients', steps: [0] },
      { label: 'Antigen supply', steps: [1, 2] },
      { label: 'T cells', steps: [3, 4] },
      { label: 'Outcome', steps: [5] },
    ],
    onChange(i, info) {
      names.hide();
      names.syncAfter(stepper);
      if (variant === 'none' && i === LAST && !info?.initial && noSurgeryText) ctx.announce(`Step 6 of 6, Outcome. ${noSurgeryText}`);
    },
    onComplete() { variantCtl?.el.classList.remove('na-locked'); },
  });

  let paintCaption = () => {};
  const step6 = ctx.caption.querySelectorAll('.fig__steps > .fig__step')[5];
  const surgeryP = step6?.querySelector('.fig__step-text');
  if (step6 && surgeryP && noSurgeryHtml) {
    const alt = ctx.h('p', { class: 'fig__step-text na-nosurgery', hidden: true, html: noSurgeryHtml });
    step6.append(alt);
    paintCaption = () => { surgeryP.hidden = variant === 'none'; alt.hidden = variant !== 'none'; };
  }
  // guided, then free (rule 21): after the last step, the before-surgery patient's last step can be
  // swapped for the no-surgery course of a different cancer
  const variantCtl = ctx.ui.segmented({
    label: 'Before-surgery patient, last step',
    options: [{ value: 'surgery', label: 'Surgery' }, { value: 'none', label: 'No surgery' }],
    value: variant,
    onChange: (v) => {
      variant = v;
      paintCaption();
      names.hide();
      stepper.rebuild();
      if (stepper.index !== LAST) stepper.go(LAST);
      names.syncAfter(stepper);
      ctx.announce(v === 'none' ? `Showing the no-surgery course. ${noSurgeryText}` : `Showing surgery after the drug. ${ctx.steps?.[LAST]?.text || ''}`.trim());
    },
  });
  variantCtl.el.classList.add('na-locked');

  return { destroy() { names.hide(); } };
}
