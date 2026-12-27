// ch12-neoadjuvant · Before or after surgery? (Chapter 12, "Treat first, operate later")
//
// Two patients, one lane each, the same body in the same places: the visible tumor in its tissue, a lymph vessel to
// a lymph node, the blood, and the far tissue that hides three micrometastases (deposits A, B, C), whose own thin lymph
// vessel drains to the same node. The lanes differ where the antigen comes from, and there at a glance: a dark tumor
// and a node full of dividing cells in the one, a hole and one small family of cells in the other.
//   1 both patients: dendritic cells already carry antigen from each tumor (a dying cell, danger signals)
//   2 after surgery: the tumor and its lymph vessel are cut out; one dendritic cell brings A's antigen along the far
//     tissue's vessel and seats it in one clone's receptor; two clones face nothing
//   3 before surgery: the tumor in place keeps sending all three antigens; each seats in its clone
//   4 the clones whose antigen is seated divide: one family against three; the drug sits on PD-1
//   5 copies leave by the node's vessel for the blood, the founder and one more stay; a receptor fits only its own deposit
//     (A cleared, B passed by)
//     against all three cleared, and copies attack the tumor in place
//   6 outcome: B and C grow back (one possible course) against a slide of dead remains; after the last
//     step, "No surgery" swaps in the no-surgery course of a different cancer
//
// Over both lanes stands one schedule, a row for each patient on one axis: the only thing that differs.
//
// Grammar: an antigen is a vermilion knob on MHC (keyPin); a T cell's receptor is a blue cup lined in gold, its hollow cut to
// that knob (clonePin), and the hollow's shape is what tells one clone from another. Cups and knobs are as large as that
// takes and no larger, so that the tumor, or the hole where it was, is what the eye meets first: KR in the node, where a cup
// is seen whole; KT, a little more, at the tumor and the deposits, where a knob stands alone until a copy's cup, of its size, takes it; what would compete with
// them is left out: the drug is drawn only on the copies that go to a tumor or a deposit (none on small stages). A misfit
// stops short of the knob. What was cut out leaves a hole in the tissue (cutHole).
// The figure's own drawings: bodyCells, cutHole, glassSlide, schedule.
import * as F from '../focus/index.js';

const { g, el, fx, polar, INK, ROLE } = F;
const ID = 'ch12-neoadjuvant';
const LAYOUTS = { desktop: { w: 1152, h: 800 }, tablet: { w: 600, h: 656 }, compact: { w: 328, h: 986 } };
const KEYS = ['finger', 'slab', 'bulb'];   // each clone's key (narrow, wide, round), and the letter of the deposit it fits
const LETTERS = ['A', 'B', 'C'];
// (the last is the no-surgery course's: its row stops at month 6, the other patient's at month 24)
const CLOCK = ['Diagnosis', 'Weeks 0–3', 'Weeks 0–6', 'Weeks 3–8', 'Weeks 6–9', 'Up to month 24', 'Months 6–24'];
const NOTE = 'Illustrative: real tumors prime many more clones.';

const CSS = `
[data-figure="${ID}"] .fig__controls .na-locked { display: none; }
[data-figure="${ID}"] .fig__step-text[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn { min-height: 44px; }
  [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

// ================================================================== parts at cell scale
/** an antigen on a cell: a keyed knob on MHC from the cell's edge at angle a → { grp, key } (key: the knob's centre) */
function antigenOn(p, cell, { a, len, kr, shape, emph = 'subject' }) {
  const [x, y] = cell.edge(a, 0), pin = F.keyPin(p, { x, y, ang: a, len, r: kr, shape, role: 'hot', emph });
  return { grp: pin.grp, key: pin.head };
}
/** an antigen whose knob stands at `head`, on a cell's edge at deg: the seated knob of a cell that has shrunk away */
function antigenTo(p, cell, { deg, head, kr, shape }) {
  const [x, y] = cell.edge(deg, 0), dx = head[0] - x, dy = head[1] - y;
  F.keyPin(p, { x, y, ang: Math.atan2(dy, dx) / F.D2R, len: Math.hypot(dx, dy) - F.REACH.key({ len: 0, r: kr }).dock, r: kr, shape, role: 'hot' });
}
/** the outlines of a mass of cells as points, { c, deg, x, y }: what rimOf() measures against */
const outlineOf = (cells) => cells.flatMap((c) => Array.from({ length: 60 }, (_, i) => { const [x, y] = c.handle.edge(i * 6, 0); return { c, deg: i * 6, x, y }; }));
/** where a pin leaning along screen angle a leaves a mass (its outline points) about (cx, cy): of the places within
 *  `lean` degrees of a, the one whose knob, `out` px away, stands clearest of the cells → { c, deg, a, x, y }: the cell, the
 *  angle on it, the pin's own angle, its foot */
function rimOf(pts, cx, cy, a, out, lean = 16) {
  let pick = null, most = -1e9;
  for (let t = a - lean; t <= a + lean; t += 4) {
    const ux = Math.cos(t * F.D2R), uy = Math.sin(t * F.D2R);
    let best = null, far = -1e9;
    for (const q of pts) { const v = (q.x - cx) * ux + (q.y - cy) * uy - 3 * Math.abs((q.y - cy) * ux - (q.x - cx) * uy); if (v > far) { far = v; best = q; } }
    const hx = best.x + ux * out, hy = best.y + uy * out;
    let clear = 1e9;
    for (const q of pts) clear = Math.min(clear, Math.hypot(q.x - hx, q.y - hy));
    clear -= Math.abs(t - a) * 0.12;
    if (clear > most) { most = clear; pick = { ...best, a: t }; }
  }
  return pick;
}
/** where rimOf() finds each pin of each patient's tumor, [the cell, deg, a, x, y] by `${a}/${lean}`: a long search that always ends the same. of: the sign of
 *  the numbers it was made from; after a change to them it is searched for again */
const RIMS = {
  desktop: {
    adj: { of: 460865218, at: { '146/4': [16, 156, 142, 82.5131522, 337.48809153], '103/4': [5, 96, 103, 127.82958426, 371.55706439], '47/4': [17, 30, 47, 207.30556457, 348.00676641], '-160/16': [1, 186, -160, 74.76782267, 260.03741765], '-92/16': [15, 264, -92, 145.3271737, 203.51173176], '-38/16': [11, 330, -38, 215.2194389, 233.82752971] } },
    neo: { of: 2236079600, at: { '146/4': [16, 156, 142, 82.5131522, 687.48809153], '103/4': [5, 96, 103, 127.82958426, 721.55706439], '47/4': [17, 30, 47, 207.30556457, 698.00676641], '-160/16': [1, 186, -160, 74.76782267, 610.03741765], '-92/16': [15, 264, -92, 145.3271737, 553.51173176], '-38/16': [11, 330, -38, 215.2194389, 583.82752971] } },
  },
  tablet: {
    adj: { of: 2478966436, at: { '126/4': [0, 120, 130, 45.88294114, 268.86408211], '95/4': [5, 132, 91, 69.87482806, 284.37691373], '48/4': [3, 84, 44, 94.22289765, 262.03242714], '-156/16': [1, 216, -156, 39.03372798, 225.1634078], '-94/16': [6, 246, -94, 67.93811933, 199.10577363], '-34/16': [4, 330, -34, 101.25073806, 218.7624783] } },
    neo: { of: 762007623, at: { '126/4': [0, 120, 130, 45.88294114, 544.86408211], '95/4': [5, 132, 91, 69.87482806, 560.37691373], '48/4': [3, 84, 44, 94.22289765, 538.03242714], '-156/16': [1, 216, -156, 39.03372798, 501.1634078], '-94/16': [6, 246, -94, 67.93811933, 475.10577363], '-34/16': [4, 330, -34, 101.25073806, 494.7624783] } },
  },
  compact: {
    adj: { of: 3375867600, at: { '123/4': [0, 102, 123, 43.25418706, 239.26932943], '93/4': [5, 132, 93, 59.92936105, 248.75594341], '59/4': [5, 36, 63, 80.32261003, 246.15474922], '-156/16': [1, 216, -156, 31.68385847, 196.50329953], '-92/16': [6, 258, -92, 61.78725136, 177.12526799], '-30/16': [4, 342, -30, 93.07774171, 192.79718504] } },
    neo: { of: 2180407105, at: { '123/4': [0, 102, 123, 43.25267435, 667.27143966], '93/4': [5, 132, 93, 59.92936105, 676.75594341], '59/4': [5, 36, 63, 80.32261003, 674.15474922], '-156/16': [1, 216, -156, 31.69400063, 624.50704035], '-92/16': [6, 258, -92, 61.78725136, 605.12526799], '-30/16': [4, 342, -30, 93.07774171, 620.79718504] } },
  },
};
/** the seat of the receptor's tip and the place of the drug, from the cell's middle, on the T cells that tSeat() draws late: [the sign of the look, x, y, x, y] */
const SEATS = {
  desktop: { 'adj drug': [4203536072, -4.3736781, 35.62074959, -26.47746051, -0.82378889], 'adj dock 0': [2687335935, 0, -44.4848, -10.12342778, 29.6244597], 'adj probe': [3444090115, 0, -44.4848, -27.15536165, 11.28334472], 'neo dock 0': [1443363919, 0, -44.4848, -10.48297639, 29.45111725], 'neo tumor 0': [2912876276, 10.00428326, -43.3333116, -29.65037145, 1.71962052], 'neo dock 1': [1448350558, 0, -44.4848, 11.32790334, 28.7188177], 'neo tumor 1': [4212211796, -30.38862128, -32.58780661, 28.41904078, 8.49996353], 'neo dock 2': [4055966531, 0, -44.4848, -12.41056667, 27.86297922], 'neo tumor 2': [2761125325, 35.02007874, -27.36068416, -24.61597918, -16.55273379] },
  tablet: { 'adj dock 0': [2229812125, 0, -32.888, 0, 0], 'adj probe': [2610744237, 0, -32.888, 0, 0], 'neo dock 0': [3343909392, 0, -32.888, 0, 0], 'neo tumor 0': [2670172645, 0.57305118, -32.83007984, 0, 0], 'neo dock 1': [448254637, 0, -32.888, 0, 0], 'neo tumor 1': [46863203, -23.60900366, -22.79894982, 0, 0], 'neo dock 2': [2560549857, 0, -32.888, 0, 0], 'neo tumor 2': [1761243225, 21.09475496, -25.13975001, 0, 0] },
  compact: { 'adj dock 0': [258777003, 0, 32.888, 0, 0], 'adj probe': [2744540814, -25.89059986, 20.22795353, 0, 0], 'neo dock 0': [1935546162, 0, 32.888, 0, 0], 'neo tumor 0': [1634780969, 17.91812768, -27.59149704, 0, 0], 'neo dock 1': [3970884642, 0, 32.888, 0, 0], 'neo tumor 1': [3942484573, -14.95202443, -29.34500022, 0, 0], 'neo dock 2': [20083499, 0, 32.888, 0, 0], 'neo tumor 2': [2329675145, 1.71548645, -32.73343136, 0, 0] },
};
const sign = (v) => [...JSON.stringify(v)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
/** the drug antibody, its hinge at (x, y) and its stem along ang. Each size and level is drawn once for every 15 degrees
 *  on a stage and copied from there, turned the rest of the way */
let drugs = new Map();
function drugY(p, { x, y, ang, size, emph = 'subject' }) {
  const a = Math.round(ang / 15) * 15, key = `${a}/${size}/${emph}`, at = `translate(${fx(x)},${fx(y)}) rotate(${fx(ang - a)})`;
  if (drugs.has(key)) { const c = drugs.get(key).cloneNode(true); c.setAttribute('transform', at); return p.appendChild(c); }
  const grp = g(p, { transform: at });
  F.yPin(grp, { x: 0, y: 0, ang: a, size, emph });
  drugs.set(key, grp);
  return grp;
}
/** the drug at cell scale: one small antibody across two PD-1 on the cell's edge at ang, its stem outward */
function drugOnPd1(p, cell, { ang, size, emph }) {
  const grp = g(p, { class: 'na-drug' }), w = (5.5 / 7) * size, len = 2.8, r = 2.1;
  const d = Math.asin(Math.min(0.9, w / cell.r)) / F.D2R, [ax, ay] = cell.edge(ang - d), [bx, by] = cell.edge(ang + d), [ex, ey] = cell.edge(ang);
  const x = (ax + bx) / 2, y = (ay + by) / 2, n = Math.atan2(by - ay, bx - ax) / F.D2R - 90, ux = Math.cos(n * F.D2R), uy = Math.sin(n * F.D2R);
  const over = Math.max(0, (ex - x) * ux + (ey - y) * uy), at = (u, v) => [x - uy * u + ux * v, y + ux * u + uy * v];
  for (const s of [-1, 1]) { const [px, py] = at(s * w, -1.4); F.pd1Pin(grp, { x: px, y: py, ang: n, len: len + over + 1.4, r, emph }); }
  const [hx, hy] = at(0, over + len + 0.6 * r + (6 / 7) * size);
  drugY(grp, { x: hx, y: hy, ang: n, size, emph });
  return { grp, sign: [hx, hy] };
}

// ================================================================== the figure's own drawings
/** a patch of the body's own tissue: packed sand cells, quiet, that ends where its cells end. keep: [{ x, y, r }] places
 *  left free for other cells; bed: the tint between and round them */
function bodyCells(p, { pts, cell, seed, keep = [], dense = 1, bed = true }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' }), S = F.CELL.healthy, tint = F.GROUND.healthy, q = F.rng(seed + 7);
  const lay = F.tumourNest(grp, { pts, cell, seed, special: keep, draw: false, ground: false, gap: 2.2, grow: 1.22 });
  lay.grp.remove();
  let walls = '', nuclei = '';
  for (const c of lay.cells) {
    if (q() > dense) continue;
    const p1 = q() * 6, r0 = (t) => c.r * (1 + 0.05 * Math.sin(2 * t + p1) + 0.03 * Math.sin(3 * t + 2 * p1)), n = 14;
    const rf = (t) => { let r = r0(t); for (const f of c.flat || []) { const k = Math.cos(t - f.ang * F.D2R); if (k > 0.05) r = Math.min(r, f.d / k + (r - f.d / k) * 0.05); } return r; };
    walls += F.I.toD(F.I.spline(Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2 + p1, r = rf(t); return [c.x + Math.cos(t) * r, c.y + Math.sin(t) * r]; }), true, 0.42), 1);
    const nr = c.r * (0.27 + q() * 0.05), nx = c.x + (q() - 0.5) * c.r * 0.32, ny = c.y + (q() - 0.5) * c.r * 0.32, na = q() * 6;
    nuclei += F.I.toD(F.I.spline(Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return [nx + Math.cos(t) * nr * (1 + 0.12 * Math.sin(2 * t + na)), ny + Math.sin(t) * nr * (0.94 + 0.1 * Math.sin(2 * t + na))]; }), true, 0.5), 1);
  }
  if (bed) el('path', { d: walls, fill: tint, stroke: tint, 'stroke-width': cell * 0.55, 'stroke-linejoin': 'round', class: 'fk-ground' }, grp);
  el('path', { d: walls, fill: F.mix(tint, S.cyt.base, 0.42), stroke: F.mix(tint, S.cyt.core, 0.34), 'stroke-width': 0.9, 'stroke-linejoin': 'round', class: 'fk-ground' }, grp);
  el('path', { d: nuclei, fill: F.mix(tint, S.nuc.base, 0.36), stroke: F.mix(tint, S.nuc.deep, 0.36), 'stroke-width': 0.7, class: 'fk-ground' }, grp);
  return grp;
}
/** what surgery leaves: a hole through the tissue in the outline of what was taken, its near walls in shade.
 *  outlines: path data; the first is cut, then the next opens into it; depth: how far down its floor lies
 *  → one group per outline */
function cutHole(p, outlines, depth) {
  const id = F.uid(p, 'na'), wall = F.mix(F.COLLAGEN.base, F.COLLAGEN.deep, 0.85), edge = F.mix(INK.pen, F.COLLAGEN.core, 0.35);
  for (const d of outlines) el('path', { d, fill: edge, stroke: edge, 'stroke-width': 2.2, 'stroke-linejoin': 'round', class: 'fk-ground' }, p);
  return outlines.map((d, i) => {
    const grp = g(p);
    el('path', { d }, el('clipPath', { id: `${id}-${i}` }, grp));
    el('path', { d, fill: wall, class: 'fk-ground' }, grp);
    const inG = g(grp, { 'clip-path': `url(#${id}-${i})` });
    el('path', { d, fill: F.mix(wall, INK.paper, 0.5), transform: `translate(${fx(0.45 * depth)},${fx(0.6 * depth)})`, class: 'fk-ground' }, inG);
    el('path', { d, fill: INK.paper, transform: `translate(${fx(0.8 * depth)},${fx(depth)})`, class: 'fk-ground' }, inG);
    return grp;
  });
}
/** a polygon's outline moved d px out from its middle (cx, cy) */
const swollen = (pts, cx, cy, d) => pts.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / l) * d, y + ((y - cy) / l) * d]; });
/** a vessel's own outline, w wide, between t0 and t1 along its curve */
function vesselD(vc, w, t0, t1) {
  const L = [], R = [];
  for (let i = 0; i <= 16; i++) { const [x, y, deg] = vc.at(t0 + ((t1 - t0) * i) / 16); L.push(polar(x, y, w / 2, deg - 90)); R.push(polar(x, y, w / 2, deg + 90)); }
  return F.polyD([...L, ...R.reverse()], true);
}
/** an uneven round region, `flat` its squareness (2: an ellipse) */
function blob(cx, cy, rx, ry, seed, flat = 2.5) {
  const q = F.rng(seed), a = q() * 6, b = q() * 6, n = 72;
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), k = Math.pow(Math.abs(c) ** flat + Math.abs(s) ** flat, -1 / flat) * (1 + 0.035 * Math.sin(3 * t + a) + 0.025 * Math.sin(5 * t + b));
    return [cx + c * k * rx, cy + s * k * ry];
  });
}
/** a point of a slide's slice (−1..1 each way) in the slide's own frame */
const sliceAt = ({ w, h }) => { const lx = -w * 0.33, cx = lx + (w / 2 - lx) / 2, sx = (w / 2 - lx) / 2 - w * 0.035, sy = h * 0.37; return (u, v) => [cx + u * sx, v * sy]; };
/** where the slide's twelve remains lie on its slice, in `cols` columns and `rows` rows, a little uneven → [[u, v]] */
function sliceSpots([cols, rows], seed = 17) {
  const q = F.rng(seed), v0 = rows > 2 ? 0.62 : 0.43;
  return Array.from({ length: cols * rows }, (_, n) => { const c = n % cols, r = (n - c) / cols; return [-0.8 + (1.6 * c) / (cols - 1) + (r % 2 ? 0.05 : -0.05) + (q() - 0.5) * 0.09, v0 * ((2 * r) / (rows - 1) - 1) + ((q() - 0.5) * 0.26 + (c % 2 ? 0.1 : -0.1)) * (rows > 2 ? 0.5 : 1)]; });
}
/** a pathologist's slide: a strip of glass, one end frosted for writing, under its cover glass a stained slice of
 *  what was cut out → { grp, at(u, v) }: draw into grp; at: a point of the slice (−1..1 each way) */
function glassSlide(p, { x, y, w, h, tilt = 0 }) {
  const grp = g(p, { class: 'na-slide', transform: `translate(${fx(x)},${fx(y)}) rotate(${tilt})` });
  const steel = ROLE.rcpt, glass = F.mix(INK.paper, steel.lit, 0.34), X = w / 2, Y = h / 2, lw = F.clamp(w / 120, 0.9, 1.3);
  const box = (x0, y0, x1, y1, r) => F.roundedD([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
  const body = box(-X, -Y, X, Y, 2.4), lx = -X + w * 0.17;
  el('path', { d: body, fill: F.mix(steel.sh, INK.pen, 0.3), transform: `translate(${fx(1.4 * lw)},${fx(2.6 * lw)})` }, grp);
  el('path', { d: body, fill: glass, stroke: INK.pen, 'stroke-width': lw, class: 'fk-ground' }, grp);
  el('path', { d: box(-X + 0.8, -Y + 0.8, lx, Y - 0.8, 1.6), fill: F.mix(steel.lit, steel.sh, 0.25) }, grp);
  [-0.42, -0.14, 0.14].forEach((v, i) => el('path', { d: `M${fx(-X + w * 0.035)},${fx(v * h)}q${fx(w * 0.03)},${i % 2 ? 1.2 : -1.2} ${fx(w * [0.095, 0.07, 0.085][i])},0`, fill: 'none', stroke: F.mix(steel.line, INK.pen, 0.3), 'stroke-width': 1, 'stroke-linecap': 'round' }, grp));
  // the slice, stained pink, and its cover glass
  const at = sliceAt({ w, h }), q = F.rng(9);
  const pts = Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * Math.PI * 2, k = 0.95 + 0.07 * Math.sin(3 * t + 1) + 0.05 * (q() - 0.5), c = Math.cos(t), s = Math.sin(t), m = Math.pow(Math.abs(c) ** 3 + Math.abs(s) ** 3, -1 / 3); return at(c * m * k, s * m * k); });
  const slice = F.I.toD(F.I.spline(pts, true, 0.5), 2);
  el('path', { d: slice, fill: F.mix(F.GROUND.tumour, F.MOL.pepsection.base, 0.22), stroke: F.mix(F.MOL.pepsection.core, F.CELL.cancer.cyt.core, 0.6), 'stroke-width': 0.9, class: 'fk-ground' }, grp);
  el('path', { d: box(lx + w * 0.012, -Y + h * 0.055, X - w * 0.012, Y - h * 0.055, 1), fill: 'none', stroke: F.mix(steel.sh, steel.line, 0.3), 'stroke-width': 0.8 }, grp);
  return { grp, at };
}
/** the count of clones: one small receptor per clone on its stalk, each leaning its own way, as cells carry them (upright
 *  side by side, the three hollows read as letters); full when the clone expanded, pale when it did not; x, y: the row's
 *  left end and the line the stalks stand on; gap: the ground between two */
const CHIP_LEAN = [-20, 13, -30];
function cloneChips(p, { x, y, r, gap }) {
  const grp = g(p, { class: 'na-chips' }), len = 0.8 * r, { tip } = F.REACH.clone({ len, r });
  let end = x - gap;
  return { grp, chips: KEYS.map((shape, k) => {
    const c = g(grp), t = CHIP_LEAN[k] * F.D2R, { half } = F.cloneSocket(g(null), { x: 0, y: 0, r, shape, lined: true });
    // how far the leaning tip reaches to either side of its stalk's foot
    const w = half * Math.cos(t), far = tip * Math.sin(t), near = len * Math.sin(t), foot = end + gap + w - Math.min(near, far);
    F.clonePin(c, { x: foot, y, ang: CHIP_LEAN[k] - 90, len, r, shape, emph: FREE_TIP.subject });
    end = foot + Math.max(near, far) + w;
    return c;
  }) };
}

// ================================================================== the schedule
// Week 0 to week 12, a break in the axis, months 3 to 24. The last dose is at about a year; what follows is follow-up.
const MONTH = (m) => (m - 3) / 21;   // a month's place on the axis past the break, 0..1
const STRIP = {
  adj: {
    events: [{ id: 'cut', kind: 'cut', w: 0 }, { id: 'd3', w: 3 }, { id: 'd6', w: 6 }, { id: 'd9', w: 9 }, { id: 'd12', w: 12 },
      { id: 't1', tail: MONTH(6) }, { id: 't2', tail: MONTH(9) }, { id: 't3', tail: MONTH(12) }],
    now: (i) => [-0.4, -0.4, 3, 3, 6, 9, 'end'][i + 1],
    shown: () => true,
  },
  neo: {
    events: [{ id: 'd0', w: 0 }, { id: 'd3', w: 3 }, { id: 'd6', w: 6 }, { id: 'cut', kind: 'cut', w: 9 }, { id: 'v9', w: 9 }, { id: 'd12', w: 12 },
      { id: 't1', tail: MONTH(6) }, { id: 't2', tail: MONTH(9) }, { id: 't3', tail: MONTH(12) }, { id: 'v1', tail: MONTH(3.6) }, { id: 'v2', tail: MONTH(6) }],
    now: (i, V) => (i === LAST && V === 'none' ? 'v2' : [-0.4, -0.4, -0.4, 6, 7, 8, 'end'][i + 1]),
    // the no-surgery course: no scalpel, doses every three weeks to month 6
    shown: (id, i, V) => {
      const none = i === LAST && V === 'none';
      if (id === 'cut' || id === 't1' || id === 't2' || id === 't3') return !none;
      if (id === 'v9' || id === 'v1' || id === 'v2') return none;
      return true;
    },
  },
};
/** one patient's row of the schedule: its line, its marks, a bead at the time shown. lasts: the month of the last dose, one
 *  for each course the row can show
 *  → { grp, rails: one line for each of lasts, marks: { id: { grp, x } }, ph, xm } */
function scheduleRow(p, { x, u, brk, tail, size, cutS }, y, events, lasts) {
  const grp = g(p, { class: 'na-time' });
  const x12 = x + 12 * u, xb = x12 + brk / 2, xt = x12 + brk, xm = xt + tail;
  const line = (to, a, b, dash = null) => el('line', { x1: fx(a), y1: y, x2: fx(b), y2: y, stroke: INK.type3, 'stroke-width': 1.2, 'stroke-dasharray': dash }, to);
  line(grp, x - 5, xb - 4);
  // solid while there are doses, broken after the last
  const rails = lasts.map((m) => { const r = g(grp), end = xt + MONTH(m) * tail; line(r, xb + 4, end + 5); line(r, end + 9, xm, '2.5 3.5'); return r; });
  for (const dx of [-2.6, 2.6]) el('line', { x1: fx(xb + dx - 2), y1: y + 4.6, x2: fx(xb + dx + 2), y2: y - 4.6, stroke: INK.type3, 'stroke-width': 1.2 }, grp);
  el('line', { x1: fx(xm), y1: y - 4, x2: fx(xm), y2: y + 4, stroke: INK.type3, 'stroke-width': 1.2 }, grp);
  const marks = {};
  for (const e of events) {
    const ex = e.tail != null ? xt + e.tail * tail : x + e.w * u, m = g(grp);
    if (e.kind === 'cut') F.scalpel(m, { x: ex + 9 * cutS, y: y - 11 * cutS, s: cutS });
    else drugY(m, { x: ex, y: y - size * 1.22, ang: 90, size });
    el('line', { x1: fx(ex), y1: y - 2.5, x2: fx(ex), y2: y + 2.5, stroke: INK.type3, 'stroke-width': 1.2 }, m);
    marks[e.id] = { grp: m, x: ex };
  }
  // now: a bead hanging from the line
  const ph = g(grp, { class: 'na-now' });
  el('path', { d: `M-0.9,${y - 3}H0.9V${y + 4}H-0.9Z`, fill: INK.type }, ph);
  el('circle', { cx: 0, cy: y + 6.4, r: 3.4, fill: INK.type }, ph);
  return { grp, rails, marks, ph, xm };
}

// ================================================================== geometry
// KR: the radius of a key in the node and the blood; KT: at the tumor and the deposits, { kr: the same there, pin: the knob's
// stalk, len: that of the copy's receptor }.
// Every lane reads the same way: the tumor, its lymph vessel, the node, the vessel by which T cells leave it for the
// blood, and the far tissue that the blood runs through, with a thin lymph vessel of its own back to the node.
// On wide stages it is one strip read left to right; on phones the far tissue lies under the node.
// In the node each clone has a place about its dendritic cell: `at` is the founder's, from the node's middle; `dc` the
// way that cell's antigen faces; a copy's `rec` and `drug` the angles of its receptor and of the drug on it; `job` where
// it goes in step 5 (the founder stays, its receptor on the antigen). On small stages the clones stand side by side in the
// order of the deposits they fit, A, B, C. Every receptor and drug lies on the node's blue field, clear of the capsule, of
// the pale lobe at the hilum (it stands elsewhere on tablets than on phones), of other cells and of the words between them.
const FAMILIES = {
  wide: [
    { at: [74, -44], dc: 180, look: [4, 50], copies: [
      { at: [66, -10], rec: 81, job: 'stay' }, { at: [38, -46], rec: -69, job: 'blood' }, { at: [32, -13], rec: 97, drug: -179, job: 'dock' }] },
    { at: [-74, -44], dc: 0, look: [5, 63], copies: [
      { at: [-41, -63], rec: 21, job: 'stay' }, { at: [-64, -88], rec: 153, job: 'blood' }, { at: [-26, -94], rec: -5, drug: -146, job: 'dock' }] },
    { at: [-60, 63], dc: 0, look: [4, 30], copies: [
      { at: [-57, 29], rec: -167, job: 'stay' }, { at: [-24, 22], rec: -123, job: 'blood' }, { at: [-25, 56], rec: 15, drug: 104, job: 'dock' }] },
  ],
  tablet: [
    { at: [-60, -4], dc: 90, look: [5, 125], copies: [{ at: [-53, 28], rec: -157, job: 'stay' }, { at: [-57, 54], rec: 0, job: 'dock' }] },
    { at: [-6, 0], dc: 90, look: [4, 42], copies: [{ at: [7, 23], rec: 178, job: 'stay' }, { at: [-5, 46], rec: 84, job: 'dock' }] },
    { at: [46, -6], dc: 90, look: [4, 89], copies: [{ at: [39, 20], rec: 99, job: 'stay' }, { at: [69, 6], rec: -81, job: 'dock' }] },
  ],
  phone: [
    { at: [-55, -6], dc: 90, look: [5, 125], copies: [{ at: [-54, 21], rec: 101, job: 'stay' }, { at: [-76, 10], rec: -90, job: 'dock' }] },
    { at: [-2, -1], dc: 90, look: [4, 42], copies: [{ at: [7, 25], rec: 51, job: 'stay' }, { at: [-19, 20], rec: 95, job: 'dock' }] },
    { at: [56, -6], dc: 90, look: [5, 96], copies: [{ at: [59, 21], rec: 82, job: 'stay' }, { at: [35, 11], rec: -98, job: 'dock' }] },
  ],
};
// how strongly a receptor's tip is drawn on a cell of each emphasis while it holds nothing: full gold is a tip on its antigen
const FREE_TIP = { subject: 0.9, context: 0.6 };
/** desktop: a strip 1152 wide, the plate's edges for its ends */
function geoWide(id, y0, L) {
  const Y = (y) => y0 + y, cy = Y(175), dep = (k) => [[866, Y(108)], [980, Y(106)], [1090, Y(109)]][k];
  return {
    big: true, id, y0, fam: FAMILIES.wide,
    T: 16.2, TN: 14, KR: 6.5, KT: { kr: 7.4, pin: 2.9, len: 2.5 }, DCR: 18, DR: 17, DS: 7.6, TDC: 10.5, len: 3, pin: 3.4, lw: 2,
    title: [40, Y(20)],
    near: blob(64, Y(178), 228, 143, 4), nearCells: { pts: blob(64, Y(178), 238, 150, 4), cell: 22, seed: 6, clear: 1.38 },
    tum: { cx: 148, cy: Y(182), rx: 87, ry: 84, cell: 17.5, seed: 29 },
    pins: [['bulb', 146, 1], ['finger', 103, 1], ['slab', 47, 1], ['slab', -160], ['bulb', -92], ['finger', -38]],
    remains: [-150, 5, 70], doom: [146, 103, 47, 72, 122], tumDrug: { bulb: 215, finger: 178, slab: 20 }, hole: 9, depth: 10,
    vessel: [[236, Y(170)], [262, Y(163)], [292, Y(168)], [334, Y(166)]], vw: 42, dcIn: [0.16, 0.5],
    node: { cx: 515, cy, rx: 200, ry: 145, hilum: 12, core: [0.9, 0.87] }, nodeCap: [515, Y(14), 'middle'],
    cap: { pts: [[826, Y(64)], [796, Y(57)], [752, Y(56)], [706, Y(72)], [656, Y(104)]], w: 21 },
    route: [0.2, 0.7],
    eff: { pts: [[680, Y(200)], [724, Y(204)], [760, Y(222)], [778, Y(248)], [784, Y(284)]], w: 30 },
    blood: { pts: [[612, Y(266)], [664, Y(281)], [760, Y(285)], [880, Y(279)], [1020, Y(286)], [L.x1 + 30, Y(278)]], w: 54, rbc: id === 'adj' ? [0.245, 0.532, 0.727] : [0.245, 0.64], red: 11 },
    bloodCap: [1128, Y(284), 'end'], bloodCopy: (k) => [[826, Y(283)], [914, Y(281)], [1020, Y(286)]][k], bloodAng: [6, -9, 4],
    far: { pts: farPts(794, Y(40), L.x1 + 60, Y(326)), cell: 23, seed: 3 },
    dep, depCells: [[0, 1.12, 90], [-1.06, -0.7, 192], [1.02, -0.76, -30]], depPins: [[0], [0], [0]], dock: -90,
    letter: (k) => [dep(k)[0] + 35, dep(k)[1] + 38],
    grown: [{ cx: 976, cy: Y(140), rx: 50, ry: 72, cell: 14.5, seed: 5 }, { cx: 1088, cy: Y(142), rx: 49, ry: 74, cell: 14.5, seed: 8 }],
    grownPins: [[-128, 56], [-52, 124]],
    letterGrown: (k) => [dep(k)[0] + (k === 1 ? -46 : 46), Y(222)],
    head: [980, Y(20), 'middle'],
    counts: { chips: [386, Y(341)], r: 4.6, gap: 2.5, text: [470, Y(341)], dep: [912, Y(341)] },
    tumLab: [148, Y(56), 'middle'],
    note: [40, Y(341), 'start'],
    dying: [252, Y(226)], danger: [[229, Y(241), 6, 0], [276, Y(235), 5, 20], [243, Y(253), 4.4, 50]],
    slideBox: { x: 149, y: Y(188), w: 148, h: 62, tilt: -7, grid: [6, 2], rr: 6.4, live: 7 },
    labels: {
      one: { x: 742, y: Y(20), anchor: 'middle' }, nothing: { x: 366, y: Y(172) }, nofit: { x: 1010, y: Y(180) },
      relapse: { x: 1034, y: Y(229), anchor: 'middle' }, stream: { x: 278, y: Y(94), anchor: 'middle' },
      path: { x: 148, y: Y(294), anchor: 'middle' }, cr: { x: 148, y: Y(294), anchor: 'middle' },
      removed: [152, Y(188)], drug: { x: 536, y: Y(238), from: [518, Y(225)], anchor: 'middle' }, persist: { at: [-14, -4], of: [0, 0, 176], from: [35, -10] },
      dying: { x: 262, y: Y(281), anchor: 'middle' },
      clones: { x: 535, y: Y(172), anchor: 'middle' },
    },
  };
}
// "Clones persist" stands in the node, in the same place in both lanes: `at`, from the node's middle; `of` the copy it points
// at, one that both patients have (family, copy, the angle on it); `from` where its leader starts
const PERSIST = { phone: { at: [0, 74], of: [0, 0, 32], from: [-37, 62] }, tablet: { at: [-14, 67], of: [0, 0, 78], from: [-46, 56] } };
/** the far tissue's region: from x0 it runs on past x1, its left side rounded */
const farPts = (x0, y0, x1, y1) => { const h = y1 - y0; return [[x0 + 60, y0], [x1, y0 - 4], [x1, y1], [x0 + 70, y1 + 2], [x0 + 18, y1 - h * 0.1], [x0 - 2, y0 + h * 0.55], [x0 + 10, y0 + h * 0.2]]; };
/** tablet: the same strip, 600 wide */
function geoTablet(id, y0, L) {
  const Y = (y) => y0 + y, dep = (k) => [[413, Y(88)], [485, Y(86)], [556, Y(89)]][k];
  return {
    big: false, id, y0, fam: FAMILIES.tablet,
    T: 12, TN: 10.4, KR: 4.3, KT: { kr: 5.4, pin: 2, len: 2 }, DCR: 12, DR: 11, DS: 0, TDC: 0, len: 2.4, pin: 2.6, pinDc: 4.8, lw: 1.7,
    title: [16, Y(16)],
    near: blob(28, Y(142), 118, 104, 4), nearCells: { pts: blob(28, Y(142), 126, 110, 4), cell: 16, seed: 6, clear: 1.5 },
    tum: { cx: 71, cy: Y(136), rx: 44, ry: 43, cell: 11.4, seed: 80 },
    pins: [['bulb', 126, 1], ['finger', 95, 1], ['slab', 48, 1], ['slab', -156], ['bulb', -94], ['finger', -34]],
    remains: [-120, -30, 150], doom: [126, 95, 48], hole: 6, depth: 7,
    vessel: [[116, Y(128)], [128, Y(124)], [146, Y(126)], [168, Y(126)]], vw: 18,
    node: { cx: 252, cy: Y(136), rx: 106, ry: 99, hilum: 28, core: [0.88, 0.88] }, nodeCap: [252, Y(60), 'middle'],
    cap: { pts: [[387, Y(69)], [373, Y(61)], [352, Y(66)], [326, Y(84)]], w: 13 },
    route: [0.2, 0.7],
    eff: { pts: [[330, Y(170)], [352, Y(176)], [372, Y(188)], [382, Y(210)]], w: 20 },
    blood: { pts: [[292, Y(196)], [330, Y(209)], [400, Y(208)], [500, Y(212)], [L.x1 + 20, Y(206)]], w: 30, rbc: [0.2, 0.36, 0.7], red: 6.8 },
    bloodCap: [590, Y(212), 'end'], bloodCopy: null,
    far: { pts: farPts(376, Y(46), L.x1 + 40, Y(232)), cell: 16, seed: 3 },
    dep, depCells: [[0, 1.12, 90], [-1.06, -0.7, 208], [1.02, -0.76, -30]], depPins: [[0], [0], [0]], dock: -90,
    letter: (k) => [dep(k)[0] + 27, dep(k)[1] + 27],
    grown: [{ cx: 484, cy: Y(116), rx: 33, ry: 48, cell: 10.4, seed: 5 }, { cx: 556, cy: Y(117), rx: 31, ry: 48, cell: 10.4, seed: 8 }],
    grownPins: [[-128], [-126]],
    letterGrown: (k) => (k === 1 ? [450, Y(158)] : [589, Y(84)]),
    head: [592, Y(16), 'end'], cardY: Y(188), end: L.h - 6,
    counts: { chips: [14, Y(262)], r: 4.3, gap: 1.5, text: [82, Y(260)], dep: [372, Y(260)] },
    tumLab: [14, Y(66), 'start'],
    note: [592, Y(260), 'end'],
    dying: null, danger: [],
    slideBox: { x: 71, y: Y(138), w: 78, h: 43, tilt: -5, grid: [4, 3], rr: 4.4, live: 5.2 },
    labels: {
      one: { x: 318, y: Y(35) }, nothing: { x: 268, y: Y(164), anchor: 'middle' }, nofit: { x: 508, y: Y(137) },
      relapse: { x: 592, y: Y(185), anchor: 'end' }, stream: null, persist: PERSIST.tablet, clones: { x: 235, y: Y(163), anchor: 'middle' },
      path: { x: 14, y: Y(202) }, cr: { x: 14, y: Y(196) }, removed: [73, Y(140)],
    },
  };
}
/** phones: the tumor and the node above, the far tissue and its blood under them */
function geoPhone(id, y0, L) {
  const Y = (y) => y0 + y, dep = (k) => [[126, Y(366)], [206, Y(366)], [286, Y(364)]][k];
  return {
    big: false, phone: true, id, y0, fam: FAMILIES.phone,
    T: 12, TN: 10.4, KR: 4.3, KT: { kr: 5.4, pin: 2, len: 2 }, DCR: 12, DR: 12, DS: 0, TDC: 0, len: 2.4, pin: 2.6, pinDc: 4.8, lw: 1.7,
    title: [8, Y(16)],
    near: blob(18, Y(110), 104, 82, 4), nearCells: { pts: blob(18, Y(110), 110, 88, 4), cell: 15, seed: 6, clear: 1.45 },
    tum: { cx: 62.5, cy: Y(93), rx: 35, ry: 35, cell: 11, seed: 80 },
    pins: [['finger', 123, 1], ['bulb', 93, 1], ['slab', 59, 1], ['slab', -156], ['bulb', -92], ['finger', -30]],
    remains: [-120, -20, 170], doom: [123, 93, 59], hole: 6, depth: 6.4,
    vessel: [[97, Y(98)], [107, Y(98)], [119, Y(103)], [139, Y(109)]], vw: 15,
    node: { cx: 220, cy: Y(130), rx: 103, ry: 102, hilum: 80, core: [0.88, 0.87] }, nodeCap: [220, Y(50), 'middle'],
    // from beside deposit A, behind the blood, to the node
    cap: { pts: [[86, Y(350)], [84, Y(318)], [94, Y(283)], [113, Y(250)], [140, Y(218)], [164, Y(199)]], w: 13 },
    route: [0.1, 0.84],
    eff: { pts: [[236, Y(204)], [242, Y(224)], [250, Y(238)], [260, Y(254)]], w: 17 },
    blood: { pts: [[-20, Y(263)], [70, Y(260)], [180, Y(255)], [270, Y(252)], [L.x1 + 20, Y(254)]], w: 24, rbc: [0.13, 0.33, 0.62], red: 6 },
    bloodCap: [320, Y(257), 'end'], bloodCopy: null,
    far: { pts: [[-20, Y(267)], [L.x1 + 20, Y(260)], [L.x1 + 20, Y(402)], [-20, Y(404)]], cell: 17, seed: 3 },
    dep, depCells: [[0, -1.12, -90], [-1.06, 0.7, 152], [1.02, 0.74, 30]], depPins: [[0], [0], [0]], dock: 90, probe: 142, ring: [-4, 1.75],
    letter: (k) => [dep(k)[0], Y(402)],
    grown: [{ cx: 206, cy: Y(357), rx: 36, ry: 34, cell: 10.8, seed: 5 }, { cx: 287, cy: Y(357), rx: 34, ry: 34, cell: 10.8, seed: 8 }],
    grownPins: [[-128], [-52]],
    letterGrown: (k) => [dep(k)[0], Y(405)],
    head: [8, Y(420), 'start'],
    counts: { chips: [8, Y(211)], r: 4.3, gap: 1.5, lines: [79, Y(209)], rest: 8, dep: null },
    tumLab: [8, Y(36), 'start'],
    note: [8, Y(434), 'start'],
    dying: null, danger: [],
    slideBox: { x: 60, y: Y(94), w: 66, h: 39, tilt: -5, grid: [4, 3], rr: 4, live: 4.8 },
    labels: {
      one: { x: 8, y: Y(309) }, nothing: { x: 248, y: Y(156), anchor: 'middle' }, nofit: { x: 192, y: Y(322), anchor: 'end' },
      relapse: { x: 238, y: Y(297), anchor: 'middle' }, stream: null, persist: PERSIST.phone, clones: { x: 220, y: Y(166), anchor: 'middle' },
      path: { x: 8, y: Y(153) }, cr: { x: 8, y: Y(128) }, removed: [63, Y(98)],
    },
  };
}

// ================================================================== states
// Every value is a function of the step (−1: before step 1, then 0..5) and the variant of step 6
// ('surgery' | 'none'). A step tweens whatever differs from the step before it.
const at7 = (arr) => (i) => arr[i + 1];
const LAST = 5;
// the drug-only patient has a different cancer, with no distant deposits drawn
const noDeposits = (id, i, V) => id === 'neo' && i === LAST && V === 'none';
const laneShown = (id) => at7(id === 'adj' ? [1, 1, 1, 0.55, 1, 1, 1] : [1, 1, 0.4, 1, 1, 1, 1]);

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
  const seats = new Map();   // a named node -> where its card stands, on a stage where the kit's place hides what it speaks of
  const names = F.namer(ctx, { onChange: (rec) => { const seat = rec && seats.get(rec.node); if (seat) seatCard(rec.node, seat); }, order: ['tumor', 'antigen', 'danger', 'vessel', 'dc', 'node', 'naive', 'clone', 'drug', 'blood', 'deposit', 'subclone', 'probe', 'relapse', 'removed', 'slide', 'count', 'time', 'clockHud'] });

  /** the open name card moved to its seat: seat(ring, w, h) → [its corner's x, y, the x of its leader, straight up or down
   *  to the ring] */
  function seatCard(node, seat) {
    const card = node.ownerSVGElement?.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), body = card?.querySelector(':scope > g'), c = card?.querySelector('circle');
    if (!plate || !body || !c) return;
    const num = (n, k) => +n.getAttribute(k), ring = { cx: num(c, 'cx'), cy: num(c, 'cy'), r: num(c, 'r') };
    const [x, y, lx] = seat(ring, num(plate, 'width'), num(plate, 'height'));
    body.setAttribute('transform', `translate(${fx(x - num(plate, 'x'))},${fx(y - num(plate, 'y'))}) ${body.getAttribute('transform')}`);
    plate.setAttribute('x', fx(x)); plate.setAttribute('y', fx(y));
    card.querySelector(':scope > .fk-lead')?.remove();
    el('path', { d: F.polyD([[lx, ring.cy + Math.sqrt(ring.r ** 2 - (lx - ring.cx) ** 2)], [lx, y]]), class: 'fk-lead' }, card);
  }

  // registry: what draw() made, as functions of the step
  // what no reader sees before a later step is drawn in the browser's idle time, or when the stepper comes to that step
  let waiting = [], idle = null;
  const wait = (step, work) => { waiting.push([step, work]); };
  // Drawing it the moment its step is asked for would count as time played, and the step would start partway in: GSAP's next
  // tick passes for one frame, however long it took (then its own limits are back)
  const uncounted = () => { const { ticker } = ctx.gsap; ticker.lagSmoothing(33, 16); requestAnimationFrame(() => ticker.lagSmoothing(500, 33)); };
  const need = (step) => { const now = waiting.filter((q) => q[0] <= step); waiting = waiting.filter((q) => q[0] > step); for (const [, work] of now) work(); if (now.length) uncounted(); };
  const op = (node, f, cue = 'show') => { if (node) OPS.push({ node, f, cue }); return node; };
  const mv = (node, pos, cue = 'move', via = null) => { if (node) MOVES.push({ node, pos, cue, via }); return node; };

  // ---------------------------------------------------------------- one lane
  function* drawLane(root, G, id, share) {
    const neo = id === 'neo', adj = !neo, Nx = G.node.cx, Ny = G.node.cy;
    const laneG = g(root, { class: `na-lane na-${id}` });
    op(laneG, laneShown(id), 'lane');
    const ground = g(laneG), cells = g(laneG), tcells = g(laneG), dcs = g(laneG), keysL = g(laneG), labs = g(laneG);
    const ink2 = INK.type2;
    const expanded = (k) => neo || k === 0;

    // ---- title
    const t1 = F.text(labs, G.title[0], G.title[1], [[neo ? 'Before surgery' : 'After surgery', 'fk-head'], [neo ? '  neoadjuvant' : '  adjuvant', 'fk-gloss', ink2]], 'fk-head', { fill: INK.type });
    if (neo) {
      op(t1, (i, V) => (i === LAST && V === 'none' ? 0 : 1), 'title');
      const tv = g(labs);
      F.text(tv, G.title[0], G.title[1], [['Drug only', 'fk-head'], [G.phone ? '  a different cancer' : '  a different cancer: rectal, mismatch-repair deficient', 'fk-gloss', ink2]], 'fk-head', { fill: INK.type });
      op(tv, (i, V) => (i === LAST && V === 'none' ? 1 : 0), 'title');
    }

    // ---- grounds: the tumour's tissue, the far tissue with its blood and its lymph vessel, the node
    const nearG = g(ground);
    F.tissueGround(nearG, { kind: 'stroma', fill: F.mix(F.GROUND.stroma, F.COLLAGEN.base, 0.26), pts: G.near, cell: G.big ? 27 : 18, seed: neo ? 12 : 5 });
    bodyCells(nearG, { ...G.nearCells, dense: 0.8, bed: false, keep: [{ x: G.tum.cx, y: G.tum.cy, r: G.tum.rx * G.nearCells.clear }] });
    yield;
    // (both patients' far tissue is one drawing, set down twice)
    const farG = g(ground);
    if (share.far) {
      farG.append(share.far.node.cloneNode(true));
      farG.setAttribute('transform', `translate(0,${fx(G.y0 - share.far.y0)})`);
    } else share.far = { node: bodyCells(farG, { ...G.far, keep: [0, 1, 2].map((k) => ({ x: G.dep(k)[0], y: G.dep(k)[1], r: G.DR * 2.1 })) }), y0: G.y0 };
    if (neo) {   // where no deposits are drawn, the tissue's own cells
      const fill = g(ground);
      for (const k of [0, 1, 2]) wait(5, () => bodyCells(fill, { pts: blob(...G.dep(k), G.DR * 2.15, G.DR * 2.15, k + 2, 2), cell: G.far.cell * 0.92, seed: 11 + k }));
      op(fill, (i, V) => (noDeposits(id, i, V) ? 1 : 0), 'tum');
    }
    // (the far tissue's own lymph vessel passes behind the blood where the two cross, and with it the way of the antigen)
    const capC = F.spline(G.cap.pts), capG = g(ground);
    F.vesselAlong(capG, { c: capC, w: G.cap.w, kind: 'lymph', emph: 'context', blind: true });
    names.add(capG, { kind: 'vessel', name: 'Lymph vessel of the far tissue', gloss: adj ? ['It drains to the same node. After surgery', 'the little antigen that still arrives', 'comes this way, from the deposits.'] : ['It drains to the same node.'], fill: F.tone('lymph').text });
    const routeG = g(ground);
    const bloodG = g(ground);
    if (G.eff) {
      const effG = g(ground);
      F.vesselAlong(effG, { c: F.spline(G.eff.pts), w: G.eff.w, kind: 'lymph', emph: 'context' });
      ground.insertBefore(effG, bloodG);
      names.add(effG, { kind: 'vessel', name: 'Lymph vessel, leaving', gloss: ['Expanded T cells leave the node in', 'lymph, which drains into the blood.'], fill: F.tone('lymph').text });
    }
    F.vesselAlong(bloodG, { c: F.spline(G.blood.pts), w: G.blood.w, kind: 'blood', emph: 'context', seed: neo ? 7 : 5, rbc: G.blood.rbc, red: G.blood.red });
    names.add(bloodG, { kind: 'blood', name: 'Blood', fill: F.tone('rbc').text, gloss: ['Expanded T cells leave the node', 'and circulate through every tissue.'] });
    const vc = F.spline(G.vessel), vIn = g(ground);
    F.vesselAlong(vIn, { c: vc, w: G.vw, kind: 'lymph', emph: 'context', blind: true });
    op(vIn, adj ? at7([1, 1, 0, 0, 0, 0, 0]) : (i, V) => (i === LAST && V === 'surgery' ? 0 : 1), 'cut');
    names.add(vIn, { kind: 'vessel', name: 'Lymph vessel', gloss: ['Dendritic cells travel in lymph', 'from the tumor to the lymph node.'], fill: F.tone('lymph').text });
    // ---- what surgery leaves: a hole where the tumour lay, and one where its vessel ran
    const nestOf = (p, o) => F.tumourNest(p, { cx: G.tum.cx, cy: G.tum.cy, rx: G.tum.rx, ry: G.tum.ry, cell: G.tum.cell, seed: G.tum.seed, wobble: 0.05, dividing: 1, ...o });
    const tumG = g(cells), nest = nestOf(tumG, { emph: 'subject', draw: adj ? 'cells' : false });
    const cutG = g(ground);
    const gone = adj ? at7([0, 0, 1, 1, 1, 1, 1]) : (i, V) => (i === LAST && V === 'surgery' ? 1 : 0);
    op(cutG, gone, 'cut');
    const [vCut, siteG] = cutHole(cutG, [vesselD(F.spline([[G.tum.cx, G.tum.cy], ...G.vessel]), G.vw * 0.8, 0.12, 1), F.polyD(swollen(nest.pts, G.tum.cx, G.tum.cy, G.hole), true)], G.depth);
    names.add(vCut, { kind: 'vessel', name: 'Removed with the tumor', gloss: ['Surgery often takes the nearest lymph', 'nodes and vessels too: the node drawn', 'stands for another one.'], pad: 6 });
    names.add(siteG, { kind: 'removed', name: 'Removed tumor', gloss: neo ? ['Cut out after three doses.'] : ['Cut out first: it no longer', 'supplies antigen.'], pad: 4 });
    // (the slide lies in the hole of the second: there the word stands over the slide, or on small stages over the hole, with
    // the week, for the clock has moved on)
    const S = G.slideBox, over = neo && !G.big;
    op(F.text(labs, over ? G.tumLab[0] : G.labels.removed[0], over ? G.tumLab[1] : neo ? S.y - S.h / 2 - 20 : G.labels.removed[1], neo ? 'Removed, week 9' : 'Removed', G.big || over ? 'fk-name' : 'fk-gloss', { anchor: over ? G.tumLab[2] : 'middle', fill: ink2 }), gone, 'cut');
    // the node, its capsule open where its vessels meet it; once the tumour's vessel is cut out, closed there
    const nodeG = g(ground), farPorts = [{ c: capC, w: G.cap.w }, ...(G.eff ? [{ c: F.spline(G.eff.pts), w: G.eff.w }] : [])];
    const nodeOf = (p, ports) => F.lymphNode(p, { ...G.node, emph: 'context', lw: G.lw, ports });
    const shutG = g(nodeG), openG = g(nodeG);
    wait(adj ? 1 : 5, () => nodeOf(shutG, farPorts));
    nodeOf(openG, [{ c: vc, w: G.vw }, ...farPorts]);
    op(openG, (i, V) => 1 - gone(i, V), 'cut');
    op(shutG, gone, 'cut');
    names.add(nodeG, { kind: 'node', name: 'Lymph node', fill: F.tone('lymph').text,
      gloss: () => (adj && stepNow() >= 1 ? ['Stands for any node that receives antigen.', 'Dendritic cells show antigen to T cells;', 'a clone whose receptor fits divides.']
        : ['Dendritic cells show antigen to T cells;', 'a clone whose receptor fits divides.']) });

    yield;
    // ---- the tumour: subject, context and dead looks per cell; its antigens
    const { cx: tx0, cy: ty0 } = G.tum;
    const tumKeysG = g(keysL), tumKey = {};   // shape -> { key, a } on the docking cell
    const toward = (list, a) => list.reduce((m, c) => { const v = (c.x - tx0) * Math.cos(a * F.D2R) + (c.y - ty0) * Math.sin(a * F.D2R); return v > m[1] ? [c, v] : m; }, [null, -1e9])[0];
    const s4 = (i, V) => (i === LAST && V === 'surgery' ? 4 : i);   // cut out: faded as a whole, its parts kept as they were
    // a named group that vanishes is faded as a whole, so that its hit pad fits the same shape whichever way the
    // reader reached the step
    op(tumG, adj ? (i) => (i <= 0 ? 1 : 0) : (i, V) => (i === LAST && V === 'surgery' ? 0 : 1), adj ? 'tumOut' : 'tum');
    op(tumKeysG, adj ? (i) => (i <= 0 ? 1 : 0) : (i) => (i === LAST ? 0 : 1), adj ? 'tumOut' : 'tum');
    // where a pin leaves the tumor: found before (RIMS), or searched for
    let tumLine = null;
    const keyOut = G.KT.pin + 1.15 * G.KT.kr, kept = RIMS[share.name]?.[id], known = kept?.of === sign([G.tum, G.pins, G.near[0], keyOut]) && kept.at;
    const rim = (a, lean) => {
      const q = known?.[`${a}/${lean}`];
      return q ? { c: nest.cells[q[0]], deg: q[1], a: q[2], x: q[3], y: q[4] } : rimOf(tumLine ||= outlineOf(nest.cells), tx0, ty0, a, keyOut, lean);
    };
    if (neo) {
      op(nest.ground, (i, V) => (i === LAST && V === 'none' ? 0 : 1), 'tum');
      const deadG = g(tumG), ctxDoom = g(tumG), ctxLive = g(tumG), sub = g(tumG);
      const cell = (p, c, emph, state = 'alive') => { const h = F.cancerCell(p, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: state === 'alive' ? c.flat : null, nucleus: state === 'alive' ? c.nucleus : null, emph, state }); if (state === 'alive') nest.nucleate(c, h, emph); return h; };
      for (const c of nest.cells) c.handle = cell(sub, c, 'subject');
      for (const c of nest.cells) wait(4, () => cell(c.doomed ? ctxDoom : ctxLive, c, 'context'));
      const roots = G.pins.filter((q) => q[2]).map((q) => rim(q[1], 4).c), doomed = new Set([...roots, ...G.doom.map((a) => toward(nest.cells, a))]);
      const left = new Set(G.remains.map((a) => toward(nest.cells, a)));      // without surgery three scattered remains fade away
      nest.cells.forEach((c) => {
        c.doomed = doomed.has(c);
        if (!c.doomed && !left.has(c)) return;
        const dg = g(deadG);
        wait(4, () => { c.dead = cell(dg, c, 'context', 'apoptotic'); });
        op(dg, (i, V) => { const t = s4(i, V); return t === 4 ? (c.doomed ? 1 : 0) : t === LAST && left.has(c) ? 0.4 : 0; }, 'kill');
      });
      op(sub, (i) => (i <= 3 ? 1 : 0), 'tum');
      op(ctxLive, (i, V) => (s4(i, V) === 4 ? 1 : 0), 'tum');
      op(ctxDoom, () => 0, 'kill');
    }
    for (const [shape, a0, dock] of G.pins) {
      const { c, deg, a, x, y } = rim(a0, dock ? 4 : 16), kg = g(tumKeysG), key = F.keyPin(kg, { x, y, ang: a, len: G.KT.pin, r: G.KT.kr, shape, role: 'hot' }).head;
      if (dock) tumKey[shape] = { key, a };
      if (!neo || !c.doomed) continue;
      op(kg, (i) => (i <= 3 ? 1 : 0), 'kill');
      if (!dock) continue;
      // the docking knob stays, seated, on the dying cell
      const kd = g(tumKeysG);
      wait(4, () => antigenTo(kd, c.dead, { deg, head: key, kr: G.KT.kr, shape }));
      op(kd, (i) => (i >= 4 ? 1 : 0), 'kill');
    }
    names.add(tumG, { kind: 'tumor', name: 'Tumor', fill: F.tone('cancer').text,
      gloss: ['The visible tumor (in stage III melanoma,', 'often in a lymph node). Between them,', 'its cells show all three antigens.'] });
    names.add(tumKeysG, { kind: 'antigen', name: 'Neoantigens on MHC', fill: ROLE.hot.text, gloss: ['Mutant peptides held by MHC.', 'Each shape stands for one neoantigen.'], pad: 4 });
    // a dying cell at the vessel's mouth and its danger signals: what matures the dendritic cells
    if (G.dying) {
      const dyG = g(cells);
      F.dyingCell(dyG, { x: G.dying[0], y: G.dying[1], r: 11, entity: 'cancer', emph: 'context', seed: 4 });
      for (const [x, y, r, rot] of G.danger) F.danger(dyG, { x, y, r, rot });
      op(dyG, adj ? at7([0, 1, 0, 0, 0, 0, 0]) : at7([0, 1, 1, 1, 1, 0, 0]), (i) => (i === 1 ? 'tumOut' : 'show'));
      names.add(dyG, { kind: 'danger', name: 'Danger signals', fill: F.tone('mast').text,
        gloss: ['Released by dying tumor cells; they', 'make dendritic cells mature, so they', 'can prime T cells.'] });
    }

    // ---- what the pathologist sees
    let liveAt = null;
    if (neo) {
      const sG = g(cells), B = G.slideBox, spots = sliceSpots(B.grid), alive = 9;
      wait(5, () => {
        const sl = glassSlide(sG, B), q = F.rng(23);
        // at least ten dead remains for one small living cell: a major pathologic response
        spots.forEach((uv, n) => {
          const [x, y] = sl.at(...uv);
          if (n === alive) F.cancerCell(sl.grp, { x, y, r: B.live, seed: 61, emph: 'subject' });
          else F.apoptoticBody(sl.grp, { x, y, r: B.rr * (0.84 + q() * 0.32), entity: 'cancer', emph: 'faint', seed: 40 + n, chromatin: 1, lw: 1 });
        });
      });
      const at = sliceAt(B)(...spots[alive]), t = B.tilt * F.D2R;
      liveAt = [B.x + at[0] * Math.cos(t) - (at[1] + B.live) * Math.sin(t), B.y + at[0] * Math.sin(t) + (at[1] + B.live) * Math.cos(t)];
      op(sG, (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'slide');
      sG.setAttribute('data-na', 'slide');
      names.add(sG, { kind: 'slide', name: 'Pathology slide', fill: F.tone('cancer').text,
        gloss: G.phone ? ['Dead tumor cells and one', 'living one: 10% or less', 'still viable is a major', 'pathologic response.'] : ['Dead tumor cells and one living one:', '10% or less still viable is a major', 'pathologic response.'] });
      // on phones under the slide, over the note it explains: above it stands the lane's own name
      if (G.phone) seats.set(sG, ({ cx, cy, r }) => [G.title[0] - 2, cy + r + 8, cx]);
    }

    yield;
    // ---- dendritic cells and T cells: in the node each clone's founder stands at its place, and the cell that shows its
    // antigen beside it, the knob in the founder's receptor
    const founderLock = [], T = [];
    // a T cell's look: the cell and its receptor (kr, len: its key and its stalk; named as the cell; held: its tip is on its antigen) and, beside
    // them, the drug on its PD-1 (named on its own, so its hit target is not under the cell's)
    let last = neo ? 40 : 3;
    const nextSeed = () => (last = (last * 7 + 3) % 97);
    const onDrug = { kind: 'drug', name: 'Anti-PD-1 drug on PD-1', fill: ROLE.knot.text || INK.type, pad: 6,
      gloss: ['It blocks PD-1, the brake the tumor', 'uses to switch activated T cells off.', 'It kills nothing itself.'] };
    const tGroups = (p) => { const grp = g(p); return { grp, body: g(grp), drugG: g(grp) }; };
    const tLook = (p, { state, shape, lockAng, kr = G.KR, len = G.len, held = false, drug = null, emph = 'subject', granules = 'auto', r = G.T, x = 0, y = 0, seed = nextSeed() }, into = null) => {
      const { grp, body, drugG } = into || tGroups(p);
      const c = F.tCell(body, { x, y, r, kind: 'cd8', state, emph, granules, polarity: lockAng, hof: lockAng + 40, seed });
      const [ex, ey] = c.edge(lockAng, 0), lock = F.clonePin(body, { x: ex, y: ey, ang: lockAng, len, r: kr, shape, emph: held ? emph : FREE_TIP[emph] }).seat;
      let dg = null, sign = null;
      if (drug != null && G.DS) {
        ({ grp: dg, sign } = drugOnPd1(drugG, c, { ang: drug, size: G.DS, emph }));
        if (!into) names.add(dg, onDrug);
      }
      return { grp, body, lock, c, dg, sign, seed };
    };
    /** a T cell that later steps show, from `step` on: its group and its seed now, its drawing and its name when there is time (then `done` gets it) */
    const tLater = (p, step, look, name, done = null) => { const grp = g(p), seed = look.seed ?? nextSeed(); wait(step, () => { const t = tLook(grp, { ...look, seed }); names.add(t.body, name); done?.(t); }); return { grp, seed }; };
    /** the same cell as context, for the last step */
    const tQuiet = (p, look, seed, name) => tLater(p, 5, { ...look, seed, emph: 'context' }, name);
    /** another look of a cell that is there, for `step`: its groups and its names now (a kind's first stays the first), its drawing when there is time */
    const tTurn = (p, step, look, name) => { const t = tGroups(p); if (look.drug != null && G.DS) names.add(t.drugG, onDrug); names.add(t.body, name); wait(step, () => tLook(p, look, t)); return t; };
    /** one whose receptor's seat (lock) and drug's place (sign) the scene goes by before it shows: known from before (SEATS), or drawn at once */
    const tSeat = (p, step, key, look, name) => {
      const full = { ...look, seed: look.seed ?? nextSeed() }, q = SEATS[share.name]?.[`${id} ${key}`];
      if (q?.[0] === sign([G.T, G.KR, G.len, G.DS, full])) return { ...tTurn(p, step, full, name), seed: full.seed, lock: [q[1], q[2]], sign: [q[3], q[4]] };
      const t = tLook(p, full);
      names.add(t.body, name);
      return t;
    };
    const tName = (k, kind) => ({
      naive: { kind: 'naive', name: `T cell of clone ${LETTERS[k]}`, fill: F.tone('cd8').text, gloss: () => (expanded(k) && stepNow() >= 1 && (adj || stepNow() >= 2)
        ? ['Its receptor fits the antigen', 'the dendritic cell shows.'] : ['Unexpanded: no antigen of its', 'shape has reached the node.']) },
      clone: { kind: 'clone', name: `Copies of clone ${LETTERS[k]}`, fill: F.tone('cd8').text, gloss: G.big ? ['Identical T cells, one receptor. The drug', 'sits on each one’s PD-1 (drawn on a few).'] : ['Identical T cells, one receptor:', 'the drug sits on each one’s PD-1.'] },
    }[kind]);
    const place = ([x, y]) => [Nx + x, Ny + y];

    KEYS.forEach((shape, k) => {
      const fam = G.fam[k], s0 = place(fam.at), fAng = fam.dc + 180;
      // the founder (naive until its antigen arrives); its looks share one seed, so that it stays one cell
      const fW = g(tcells, { class: 'na-t' });
      const naive = { shape, state: 'naive', lockAng: fAng, r: G.TN, granules: false };
      const seed = nextSeed();
      const fNs = tTurn(fW, 1, { ...naive, held: expanded(k), seed }, tName(k, 'naive'));
      const fNc = tLook(fW, { ...naive, emph: 'context', seed });
      names.add(fNc.body, tName(k, 'naive'));
      founderLock[k] = [s0[0] + fNc.lock[0], s0[1] + fNc.lock[1]];
      const row = { s0 };
      if (expanded(k)) {
        // it grows away from the dendritic cell, its receptor still on the knob
        const grew = polar(0, 0, G.T - G.TN, fAng + 180);
        const rest = { shape, state: 'resting', lockAng: fAng, held: true, x: grew[0], y: grew[1], seed };
        const fR = tTurn(fW, 3, rest, tName(k, 'clone')), fQ = tQuiet(fW, rest, seed, tName(k, 'clone'));
        op(fNc.grp, at7([1, 1, 0, 0, 0, 0, 0]), 'look');
        op(fNs.grp, at7([0, 0, 1, 1, 0, 0, 0]), 'look');
        op(fR.grp, at7([0, 0, 0, 0, 1, 1, 0]), (i) => (i === 3 ? 'look' : 'ctx'));
        op(fQ.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
      } else {
        op(fNc.grp, at7([1, 1, 0, 0, 0, 0, 1]), 'look');
        op(fNs.grp, at7([0, 0, 1, 1, 1, 1, 0]), 'look');
      }
      fW.setAttribute('transform', `translate(${fx(s0[0])},${fx(s0[1])})`);   // it never moves
      T[k] = row;
    });

    const dcPos = [];
    const dcNodeLook = (p, shape, k, emph) => {
      const grp = g(p), [arms, sd] = G.fam[k].look;
      const c = F.dendritic(grp, { x: 0, y: 0, r: G.DCR, arms, seed: sd, emph });
      return { grp, c, key: antigenOn(grp, c, { a: G.fam[k].dc, len: G.pinDc ?? G.pin, kr: G.KR, shape, emph }).key };
    };
    // in the vessel the one behind holds its antigen up and forward, clear of the one ahead
    const dcTransitLook = (p, shape, ahead, emph = 'context') => {
      const grp = g(p);
      const c = F.dendritic(grp, { x: 0, y: 0, r: G.TDC || G.DCR, arms: 4, seed: ahead ? 9 : 40, emph });
      antigenOn(grp, c, { a: ahead ? 3 : -44, len: 2.4, kr: G.KR * 0.8, shape });
      return { grp };
    };
    const vAt = (t) => { const q = vc.at(t); return [q[0], q[1]]; };
    const vPath = (t0, t1, n = 4) => Array.from({ length: n }, (_, m) => vAt(t0 + ((t1 - t0) * (m + 1)) / n));

    KEYS.forEach((shape, k) => {
      if (adj && k > 0) return;
      const W = g(dcs, { class: 'na-dc' });
      const S = dcNodeLook(W, shape, k, 'subject'), Cx = { grp: g(W) };
      wait(3, () => dcNodeLook(Cx.grp, shape, k, 'context'));
      const P = [founderLock[k][0] - S.key[0], founderLock[k][1] - S.key[1]];
      dcPos[k] = P;
      const dcName = { kind: 'dc', name: 'Dendritic cell', fill: F.tone('dc').text,
        gloss: adj ? ['It carries antigen from deposit A', 'and shows it on MHC to T cells.'] : ['It took up antigen from dying tumor cells', 'and shows it on MHC to T cells.'] };
      names.add(S.grp, dcName); names.add(Cx.grp, dcName);
      if (adj) {
        // after surgery: the one dendritic cell, from deposit A along the far tissue's vessel
        const u0 = G.phone ? 0.62 : 0, along = Array.from({ length: 6 }, (_, m) => capC.at(u0 + ((1 - u0) * m) / 5).slice(0, 2)), start = along[0];
        op(S.grp, at7([0, 0, 1, 1, 0, 0, 0]), (i) => (i === 1 ? 'dcShow' : 'show'));
        op(Cx.grp, at7([0, 0, 0, 0, 1, 1, 1]), 'show');
        mv(W, at7([start, start, P, P, P, P, P]), 'dcIn', (i) => (i === 1 ? along.slice(1) : null));
        return;
      }
      // across the node, between the clones that wait
      const across = k === 0 ? [[Nx - 70, Ny + 6], [Nx + 30, Ny + 4]] : [];
      const inPath = G.big ? across : k === 1 ? [] : [[Nx - 66, Ny + 2], ...(k === 2 ? [[Nx + 14, Ny - 2]] : [])];
      // before surgery: the cells with A's and C's antigens are already in the vessel; B's follows at step 3
      const tT = k === 0 ? G.dcIn?.[0] : k === 2 ? G.dcIn?.[1] : null;
      if (!G.big) {
        // small stages: no cells in the vessel; they enter the node at step 3
        op(S.grp, at7([0, 0, 0, 1, 0, 0, 0]), (i) => (i === 2 ? 'dcIn' : 'show'));
        op(Cx.grp, at7([0, 0, 0, 0, 1, 1, 1]), 'show');
        const from = vAt(1);
        mv(W, at7([from, from, from, P, P, P, P]), 'dcIn', (i) => (i === 2 && inPath.length ? inPath : null));
        return;
      }
      const tr = { grp: g(W) }, show = () => dcTransitLook(tr.grp, shape, k === 2);
      if (tT != null) show(); else wait(2, show);
      const v0 = vAt(0.12), vt = tT != null ? vAt(tT) : v0, first = k === 2 ? 'dcMove' : 'dcNext';   // one behind the other
      op(tr.grp, at7(tT != null ? [0, 1, 1, 0, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 0]), (i) => (i === 2 ? 'dcLook' : first));
      op(S.grp, at7([0, 0, 0, 1, 0, 0, 0]), (i) => (i === 2 ? 'dcLook' : 'show'));
      op(Cx.grp, at7([0, 0, 0, 0, 1, 1, 1]), 'show');
      mv(W, at7([v0, vt, vt, P, P, P, P]), (i) => (i === 0 ? first : 'dcIn'), (i) => {
        if (i === 0 && tT != null) return vPath(0.12, tT, 3).slice(0, -1);
        if (i === 2) return [...vPath(tT ?? 0.12, 1, 2), ...inPath];
        return null;
      });
      // the cell with B's antigen enters at step 3: show its transit look while it travels
      if (tT == null) CUSTOM.push((tl, i) => { if (i === 2) { F.fade(tl, tr.grp, 1, 0.35, 0.3); F.fade(tl, tr.grp, 0, cue(2, 'dcLook')[0], 0.4); } });
    });
    // more dendritic cells behind them (before surgery), and the two in the vessel at diagnosis (after)
    if (G.big) {
      const behind = neo ? [['slab', G.dcIn[0]], ['finger', G.dcIn[1]]] : [['finger', G.dcIn[0]], ['bulb', G.dcIn[1]]];
      behind.forEach(([shape, t], n) => {
        const W = g(dcs, { class: 'na-dc' });
        const tr = { grp: g(W) }, show = () => dcTransitLook(tr.grp, shape, n === 1);
        if (neo) wait(2, show); else show();
        names.add(tr.grp, { kind: 'dc', name: 'Dendritic cell, in the lymph', fill: F.tone('dc').text, gloss: ['It carries a tumor antigen', 'to the lymph node.'] });
        const v0 = vAt(0.12), vt = vAt(t);
        if (neo) {
          op(tr.grp, (i) => (i >= 2 && i <= 4 ? 1 : 0), (i) => (i === 2 ? (n ? 'tdIn' : 'tdNext') : 'out'));
          mv(W, at7([v0, v0, v0, vt, vt, vt, vt]), n ? 'tdIn' : 'tdNext', (i) => (i === 2 ? vPath(0.12, t, 3).slice(0, -1) : null));
        } else {
          op(tr.grp, at7([0, 1, 0, 0, 0, 0, 0]), (i) => (i === 0 ? (n ? 'dcMove' : 'dcNext') : 'tumOut'));
          mv(W, at7([v0, vt, vt, vt, vt, vt, vt]), n ? 'dcMove' : 'dcNext', (i) => (i === 0 ? vPath(0.12, t, 3).slice(0, -1) : null));
        }
      });
    }

    yield;
    // ---- the deposits (micrometastases): three cells pressed together, one shape of antigen; dead remains; regrowth
    const depG = g(cells), depKeysG = g(keysL), dockKey = [];
    let noFit = null;
    if (neo) op(depKeysG, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
    KEYS.forEach((shape, k) => {
      const [px, py] = G.dep(k), { kr, pin } = G.KT;
      const grows = adj && k > 0;
      const alive = (i) => (neo ? i <= 3 : k === 0 ? i <= 3 : true);
      const one = g(depG);
      if (grows) op(one, at7([1, 1, 1, 1, 1, 1, 0]), 'grow');
      else if (neo) op(one, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
      const lean = [0, 7, -8][k] * F.D2R;   // each deposit turned a little its own way
      const turned = (u, v) => [u * Math.cos(lean) - v * Math.sin(lean), u * Math.sin(lean) + v * Math.cos(lean)];
      const trio = F.tumourNest(one, { cx: px, cy: py, r: G.DR * 2.15, wobble: 0.07, cell: G.DR, seed: 7 + k + (neo ? 5 : 0), draw: false, dividing: 0, grow: 1.22, cells: G.depCells.map(([u, v], n) => { const [a, b] = turned(u, v); return { x: px + a * G.DR, y: py + b * G.DR, r: G.DR * (n === k ? 1.08 : 0.98) }; }) });
      const A = g(one), D = g(one);
      op(A, (i) => (alive(i) ? 1 : 0), grows ? 'grow' : 'kill');
      op(D, (i) => (!alive(i) && !grows ? 1 : 0), 'kill');
      trio.cells.forEach((q, n) => {
        const a = G.depCells[n][2], cA = F.cancerCell(A, { x: q.x, y: q.y, r: q.r, seed: q.seed, flat: q.flat, nucleus: q.nucleus, emph: 'context' });
        let cD = null;
        if (!grows) wait(4, () => { cD = F.cancerCell(D, { x: q.x, y: q.y, r: q.r, seed: q.seed, emph: 'context', state: 'apoptotic' }); });
        if (!G.depPins[k].includes(n)) return;
        const kA = g(depKeysG), key = antigenOn(kA, cA, { a, len: pin, kr, shape }).key;
        op(kA, (i) => (alive(i) && !(grows && i === LAST) ? 1 : 0), grows ? 'grow' : 'kill');
        if (n) return;
        dockKey[k] = key;
        if (grows) return;
        // the docking knob stays, seated, on the dying cell
        const kD = g(depKeysG);
        wait(4, () => antigenTo(kD, cD, { deg: a, head: key, kr, shape }));
        op(kD, (i) => (!alive(i) ? 1 : 0), 'kill');
      });
      one.setAttribute('data-na', `dep-${id}-${LETTERS[k]}`);
      const ring = { fill: F.tone('cancer').text, at: () => [px, py + (G.ring?.[0] ?? 0), G.DR * (G.ring?.[1] ?? 2)],
        keepOut: () => (adj && k === 1 && stepNow() === 4 && noFit?.box ? [noFit.box, [T[0].gap[0] - G.T, Math.min(T[0].gap[1], T[0].probeAt[1]) - G.T, 2 * G.T, 2 * G.T + 20], [G.letter(k)[0] - 12, G.letter(k)[1] - 14, 24, 18]] : []) };   // the card on B leaves the misfit in view
      names.add(one, k === 0
        ? { kind: 'deposit', name: 'Micrometastasis A', ...ring, gloss: ['A few cancer cells that spread', 'before surgery: too few for any scan.'] }
        : { kind: 'subclone', name: `Micrometastasis ${LETTERS[k]}`, ...ring, gloss: ['A subclone: it carries antigens deposit A', 'lacks. A broader set of clones is more', 'likely to cover each deposit.'] });
      // on tablets under the T cells, which leaves in view deposit A, that the card speaks of; its leader runs down between
      // two T cells, or, for C, clear of the words "No fit"
      // (on phones the upper patient's lie under the deposits, the leader beside the letter)
      if (G.phone && adj) seats.set(one, (ring, w) => [F.clamp(px - w / 2, 6, 322 - w), G.y0 + 410, px + 12]);
      if (k && !G.big && !G.phone) seats.set(one, (ring, w, h) => [G.head[0] - w, Math.min(G.cardY, G.end - h), px + (k === 2 && adj && stepNow() === 4 ? 11 : -22)]);
      // B and C grow back after surgery first: packed masses of living cells (subject)
      if (grows) {
        const gr = g(cells), gk = g(keysL), M = G.grown[k - 1];
        wait(5, () => {
          const line = outlineOf(F.tumourNest(gr, { ...M, wobble: 0.06, emph: 'subject', dividing: 1 }).cells);
          for (const a of G.grownPins[k - 1]) {
            const q = rimOf(line, M.cx, M.cy, a, keyOut);
            F.keyPin(gk, { x: q.x, y: q.y, ang: q.a, len: pin, r: kr, shape, role: 'hot' });
          }
        });
        op(gr, at7([0, 0, 0, 0, 0, 0, 1]), 'grow');
        op(gk, at7([0, 0, 0, 0, 0, 0, 1]), 'grow');
        names.add(gr, { kind: 'relapse', name: `Deposit ${LETTERS[k]}, grown back`, fill: F.tone('cancer').text, gloss: ['No clone that fits its antigen', 'was primed: it grows into a', 'relapse that scans can see.'] });
      }
      // its letter
      const lp = G.letter(k), lg = grows ? G.letterGrown(k) : lp;
      const Lt = g(labs);
      F.text(Lt, 0, 0, LETTERS[k], 'fk-name', { anchor: 'middle', fill: F.tone('cancer').text });
      mv(Lt, at7([lp, lp, lp, lp, lp, lp, lg]), 'grow');
      if (neo) op(Lt, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
    });

    // ---- the clones' copies: they divide beside the founder, then leave by the node's vessel for the blood
    // the way out of the node: its hilum, the vessel that leaves it, the blood
    const out = G.eff ? [G.eff.pts[0], G.eff.pts[2]] : [G.blood.pts[0]];
    const LB = G.labels;
    let drugSign = null;
    const cup = { kr: G.KT.kr, len: G.KT.len };   // the receptor of a copy at a tumor or a deposit: as large as the knobs there
    KEYS.forEach((shape, k) => {
      if (!expanded(k)) return;
      const R = T[k], fam = G.fam[k], s0 = R.s0;
      fam.copies.forEach((q, n) => {
        const home = place(q.at), W = g(tcells, { class: 'na-t' });
        const look = { shape, state: 'resting', lockAng: q.rec, drug: q.drug ?? null, r: G.T * [0.96, 1.03, 0.98, 1.01][(n + k) % 4] };
        let rS = null;
        if (LB.drug && adj && q.job === 'dock') {   // the label's leader ends on this one's drug
          rS = tSeat(W, 3, 'drug', look, tName(k, 'clone'));
          drugSign = [home[0] + rS.sign[0], home[1] + rS.sign[1]];
        } else rS = tLater(W, 3, look, tName(k, 'clone'), (t) => { if (neo && k === 2 && q.job === 'dock') t.dg?.setAttribute('data-na', 'drug'); });
        if (q.job === 'stay') {
          const rC = tQuiet(W, look, rS.seed, tName(k, 'clone'));
          op(rS.grp, at7([0, 0, 0, 0, 1, 1, 0]), (i) => (i === 3 ? 'divide' : 'ctx'));
          op(rC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
          mv(W, at7([s0, s0, s0, s0, home, home, home]), 'divide');
          return;
        }
        op(rS.grp, at7([0, 0, 0, 0, 1, 0, 0]), (i) => (i === 3 ? 'divide' : 'look'));
        if (q.job === 'blood') {
          const lookB = { shape, state: 'activated', lockAng: G.bloodAng[k], granules: 'rear', r: G.T - 1.5 };
          const bn = { kind: 'clone', name: `Clone ${LETTERS[k]}, in the blood`, fill: F.tone('cd8').text, gloss: ['Activated copies circulate,', 'checking every tissue they reach.'] };
          const bS = tLater(W, 4, lookB, bn), bC = tQuiet(W, lookB, bS.seed, bn), B = G.bloodCopy(k);
          op(bS.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'ctx'));
          op(bC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
          mv(W, at7([s0, s0, s0, s0, home, B, B]), (i) => (i === 3 ? 'divide' : 'move'), (i) => (i === 4 ? out : null));
          return;
        }
        // it docks on its own deposit, its granules at the contact
        const dk = { shape, state: 'activated', lockAng: G.dock, ...cup, held: true, drug: G.dock + [196, 162, 200][k], granules: true };
        const dn = { kind: 'clone', name: `Clone ${LETTERS[k]} at deposit ${LETTERS[k]}`, fill: F.tone('cd8').text, gloss: ['Its receptor fits the antigen there:', 'it kills those cells.'] };
        const dS = tSeat(W, 4, `dock ${k}`, dk, dn), dC = tQuiet(W, dk, dS.seed, dn);
        const K = dockKey[k], D = [K[0] - dS.lock[0], K[1] - dS.lock[1]];
        R.dockAt = D;
        op(dS.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'ctx'));
        op(dC.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'ctx');
        if (neo) op(W, (i, V) => (noDeposits(id, i, V) ? 0 : 1), 'tum');
        mv(W, at7([s0, s0, s0, s0, home, D, D]), (i) => (i === 3 ? 'divide' : 'move'), (i) => (i === 4 ? leaveFor(D) : null));
      });
      // one more copy: after surgery it probes deposit B, finds no fit and moves on (it stops well short of B's knob, its
      // receptor empty); before surgery it goes to the tumor. It comes out of the family, where the copy that stays lies
      const more = g(tcells, { class: 'na-t' }), from0 = place(fam.copies.find((q) => q.job === 'stay').at);
      if (adj) {
        const pr = tSeat(more, 4, 'probe', { shape, state: 'activated', lockAng: G.probe ?? G.dock, ...cup, drug: G.dock - 112, granules: 'rear' },
          { kind: 'probe', name: 'Clone A at deposit B', fill: F.tone('cd8').text, gloss: ['Its receptor does not fit B’s antigen:', 'it passes by and keeps patrolling.'] });
        op(pr.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'look' : 'out'));
        const away = (G.probe ?? G.dock) + 180, free = G.big ? 11 : G.phone ? 8.5 : 7, knob = 1.12 * cup.kr, KB = polar(...dockKey[1], knob + free + 0.8 * cup.kr, away), PB = [KB[0] - pr.lock[0], KB[1] - pr.lock[1]];
        R.gap = polar(...dockKey[1], knob + free / 2, away);   // free: the ground left between B's knob and the cup's lips
        R.probeAt = PB;
        mv(more, at7([from0, from0, from0, from0, from0, PB, PB]), 'move', (i) => (i === 4 ? leaveFor(PB) : null));
      } else {
        const tk = tumKey[shape];
        const tc = tSeat(more, 4, `tumor ${k}`, { shape, state: 'activated', lockAng: tk.a + 180, ...cup, held: true, drug: G.tumDrug?.[shape] ?? tk.a, granules: true },
          { kind: 'clone', name: `Clone ${LETTERS[k]} in the tumor`, fill: F.tone('cd8').text, gloss: ['Copies also reach the tumor itself', 'and kill the cells that fit.'] });
        const Pt = [tk.key[0] - tc.lock[0], tk.key[1] - tc.lock[1]];
        const from = polar(Pt[0], Pt[1], 26, tk.a);
        op(tc.grp, at7([0, 0, 0, 0, 0, 1, 0]), (i) => (i === 4 ? 'arrive' : 'out'));
        mv(more, at7([from, from, from, from, from, Pt, Pt]), 'arrive');
      }
    });
    /** the way from the node to a place in the far tissue: out by its vessel, along the blood, up (or down) to it */
    function leaveFor(P) {
      const by = G.blood.pts[2][1];
      return G.eff ? [...out, [Math.max(P[0] - 34, out[1][0] + 20), by]] : [...out, [Math.max(P[0], G.blood.pts[1][0]), G.blood.pts[1][1] + 8]];
    }

    // ---- words where the eye is (measured together, once both lanes are drawn)
    const label = share.labels.add;
    const tumWord = (str, f) => op(F.text(labs, G.tumLab[0], G.tumLab[1], str, 'fk-name', { anchor: G.tumLab[2], fill: F.tone('cancer').text }), f, 'lab');
    if (adj) tumWord('Tumor', at7([1, 1, 0, 0, 0, 0, 0]));
    else {
      tumWord('Tumor', at7([1, 1, 1, 0, 1, 0, 0]));
      tumWord('Tumor, still in place', at7([0, 0, 0, 1, 0, 0, 0]));
      tumWord('Tumor, shrinking', at7([0, 0, 0, 0, 0, 1, 0]));
    }
    if (adj) {
      const three = label(labs, { x: LB.clones.x, y: LB.clones.y, name: 'Three T-cell clones', gloss: [G.big ? 'each receptor fits one antigen' : 'each fits one antigen'], anchor: LB.clones.anchor, fill: F.tone('cd8').text });
      op(three.grp, at7([1, 1, 0, 0, 0, 0, 0]), 'lab');
      // the way of the one antigen that still arrives: along the far tissue's vessel
      const [a0, a1] = G.route;
      F.arrow(routeG, Array.from({ length: 15 }, (_, m) => capC.at(a0 + ((a1 - a0) * m) / 14).slice(0, 2)), { color: F.tone('dc').line, w: G.big ? 1.5 : 1.3, head: G.big ? 6.5 : 5.5 });
      op(routeG, at7([0, 0, 1, 1, 1, 1, 0]), (i) => (i === 1 ? 'route' : 'show'));
      const one = label(labs, G.big ? { x: LB.one.x, y: LB.one.y, anchor: LB.one.anchor, name: 'A little antigen still arrives', gloss: ['one dendritic cell, from deposit A'], fill: F.tone('dc').text }
        : { x: LB.one.x, y: LB.one.y, gloss: G.phone ? ['A little', 'antigen', 'still arrives'] : ['A little antigen still arrives, from deposit A'], glossFill: F.tone('dc').text });
      op(one.grp, at7([0, 0, 1, 1, 1, 1, 0]), 'lab');
      const no = label(labs, { x: LB.nothing.x, y: LB.nothing.y, anchor: LB.nothing.anchor, name: 'Nothing to fit', gloss: G.big ? ['these two clones', 'stay single'] : ['two clones', 'stay single'], fill: F.tone('cd8').text });
      op(no.grp, at7([0, 0, 1, 1, 1, 1, 0]), 'lab');
      noFit = label(labs, { ...LB.nofit, name: 'No fit', gloss: G.big ? ['passed by'] : [], fill: F.tone('cd8').text, to: [T[0].gap] });
      op(noFit.grp, at7([0, 0, 0, 0, 0, 1, 0]), 'lab');
      const relapse = G.big ? label(labs, { x: LB.relapse.x, y: LB.relapse.y, name: 'Relapse', gloss: ['one possible course'], anchor: LB.relapse.anchor, fill: F.tone('cancer').text })
        : { grp: F.text(labs, LB.relapse.x, LB.relapse.y, [['Relapse', 'fk-name', F.tone('cancer').text], ['  one possible course', 'fk-gloss', ink2]], 'fk-name', { anchor: LB.relapse.anchor }) };
      op(relapse.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'lab');
      // once each: the cell by the vessel's mouth, and, where the clones first carry it, the Y on a T cell
      if (LB.dying) {
        const dy = label(labs, { ...LB.dying, name: 'Dying tumor cell', gloss: ['sheds antigen and', 'danger signals'], fill: F.tone('cancer').text, to: [[G.dying[0] + 6, G.dying[1] + 10]] });
        op(dy.grp, at7([0, 1, 0, 0, 0, 0, 0]), 'lab');
      }
      if (LB.drug) {
        const dt = label(labs, { ...LB.drug, name: 'Drug on PD-1', fill: ROLE.knot.text || INK.type, to: [drugSign] });
        op(dt.grp, at7([0, 0, 0, 0, 1, 0, 0]), 'lab');
      }
    } else {
      if (LB.stream) {
        const sv = vAt(G.dcIn[0]);
        const s = label(labs, { x: LB.stream.x, y: LB.stream.y, name: 'Dendritic cells', gloss: ['keep bringing', 'all three'], anchor: LB.stream.anchor, fill: F.tone('dc').text, to: [[sv[0] + 4, sv[1] - G.TDC * 0.6]] });
        op(s.grp, at7([0, 0, 0, 1, 0, 0, 0]), 'lab');
      }
      op(F.note(labs, G.note[0], G.note[1], NOTE, { anchor: G.note[2] }), at7([0, 0, 0, 0, 1, 0, 0]), 'lab');
      const pth = G.big
        ? label(labs, { x: LB.path.x, y: LB.path.y, name: 'Pathology report', gloss: ['viable cancer left: almost none', '(a major pathologic response)'], anchor: LB.path.anchor, fill: INK.type, to: [liveAt] })
        : { grp: F.lines(labs, LB.path.x, LB.path.y, [[['Pathology', 'fk-name', INK.type]], 'almost no viable', 'cancer left'], 'fk-gloss', { lh: 15, fill: ink2 }) };
      op(pth.grp, (i, V) => (i === LAST && V === 'surgery' ? 1 : 0), 'lab');
      const cr = G.big
        ? label(labs, { x: LB.cr.x, y: LB.cr.y, name: 'Clinical complete response', gloss: ['no sign of cancer on any exam'], anchor: LB.cr.anchor, fill: INK.type })
        : label(labs, { x: LB.cr.x, y: LB.cr.y, gloss: G.phone ? ['Rectal cancer,', 'mismatch-repair', 'deficient: no', 'sign of cancer'] : ['No sign of cancer', 'on any exam'], fill: INK.type });
      op(cr.grp, (i, V) => (i === LAST && V === 'none' ? 1 : 0), 'lab');
    }
    // at the outcome the T cells step back to context: they are still there
    const pz = LB.persist, [pk, pn, pa] = pz.of, [px, py] = place(pz.at);
    const persist = label(labs, { x: px, y: py, anchor: 'middle', name: 'Clones persist', fill: F.tone('cd8').text, to: [polar(...place(G.fam[pk].copies[pn].at), G.T * 0.95, pa)], from: place(pz.from) });
    op(persist.grp, at7([0, 0, 0, 0, 0, 0, 1]), 'lab');
    // the names that stay
    F.caps(labs, G.nodeCap[0], G.nodeCap[1], 'Lymph node', { fill: F.tone('lymph').text, anchor: G.nodeCap[2] });
    F.caps(labs, G.bloodCap[0], G.bloodCap[1], 'Blood', { fill: F.tone('rbc').text, anchor: G.bloodCap[2] });
    const small = adj ? 4 : 3;   // the last step at which they are too small to see
    for (const gloss of [true, false]) {
      const t = F.text(labs, G.head[0], G.head[1], [['Micrometastases', 'fk-name', F.tone('cancer').text], ...(gloss ? [['  too small for scans', 'fk-gloss', ink2]] : [])], 'fk-name', { anchor: G.head[2] });
      op(t, (i, V) => (G.phone ? (gloss && i <= 3 ? 1 : 0) : gloss ? (i <= small ? 1 : 0) : i > small && !noDeposits(id, i, V) && !(adj && i === LAST) ? 1 : 0), 'lab');
    }

    // ---- the counts
    const CC = G.counts;
    const chips = cloneChips(labs, { x: CC.chips[0], y: CC.chips[1], r: CC.r, gap: CC.gap });
    chips.chips.forEach((c, k) => op(c, (i) => (i >= 3 && expanded(k) ? 1 : 0.3), 'count'));
    names.add(chips.grp, { kind: 'count', name: 'Clones expanded', gloss: ['One receptor per clone: full when', 'that clone divided on treatment.'] });
    const nExp = neo ? 3 : 1;
    const depShown = (i, V) => (i >= 4 && !noDeposits(id, i, V) ? 1 : 0);
    const cnt = (n, f, [x, y], rest, anchor = null) => {
      const t = rest.length > 1
        ? g(labs)
        : F.text(labs, x, y, [[`${n} of 3`, 'fk-head fk-num', INK.type], [` ${rest[0]}`, 'fk-gloss', ink2]], 'fk-gloss', { fill: ink2, anchor });
      if (rest.length > 1) { F.text(t, x, y, `${n} of 3`, 'fk-head fk-num', { fill: INK.type }); F.lines(t, CC.rest, y + 15, rest, 'fk-gloss', { fill: ink2, lh: 14 }); }
      op(t, f, 'count');
    };
    const words = CC.lines ? ['clones expanded', 'on treatment'] : ['clones expanded on treatment'], cAt = CC.lines || CC.text;
    cnt(0, at7([1, 1, 1, 1, 0, 0, 0]), cAt, words);
    cnt(nExp, at7([0, 0, 0, 0, 1, 1, 1]), cAt, words);
    cnt(nExp, depShown, CC.dep || G.head, ['deposits cleared']);
  }

  // ---------------------------------------------------------------- the schedule over both lanes
  function drawSchedule(root, S) {
    const hud = g(root, { class: 'na-hud' });
    const clockG = g(hud);
    F.clock(clockG, { x: S.clock[0], y: S.clock[1], value: '' });
    CLOCK.forEach((v, k) => {
      const t = F.text(clockG, S.clock[0] + 22, S.clock[1], v, 'fk-name fk-num', { fill: INK.type });
      op(t, (i, V) => (Math.max(0, i) + (i === LAST && V === 'none' ? 1 : 0) === k ? 1 : 0), 'clock');
    });
    names.add(clockG, { kind: 'clockHud', name: 'Time', gloss: ['From diagnosis to two years on;', 'time is compressed.'] });
    const { x, u, brk, tail } = S.strip, xt = x + 12 * u + brk, alone = (i, V) => i === LAST && V === 'none';
    ['adj', 'neo'].forEach((id, n) => {
      const rowG = g(root), y = S.rows[n], SD = STRIP[id], neo = id === 'neo';
      op(rowG, laneShown(id), 'lane');
      const word = (str) => F.text(rowG, S.name[0], y + 4, str, 'fk-gloss', { anchor: S.name[1], fill: INK.type });
      const t1 = word(S.short ? ['After', 'Before'][n] : ['After surgery', 'Before surgery'][n]);
      if (neo) { op(t1, (i, V) => (alone(i, V) ? 0 : 1), 'title'); op(word('Drug only'), (i, V) => (alone(i, V) ? 1 : 0), 'title'); }
      const ts = scheduleRow(rowG, S.strip, y, SD.events, neo ? [12, 6] : [12]);
      if (neo) ts.rails.forEach((r, k) => op(r, (i, V) => (alone(i, V) === !!k ? 1 : 0), 'ph'));
      const phX = (i, V) => { const m = SD.now(i, V); return m === 'end' ? ts.xm : typeof m === 'string' ? ts.marks[m].x : x + m * u; };
      mv(ts.ph, (i, V) => [phX(i, V), 0], 'ph');
      for (const e of SD.events) {
        const m = ts.marks[e.id];
        op(m.grp, (i, V) => (!SD.shown(e.id, i, V) ? 0 : m.x <= phX(i, V) + 0.5 ? 1 : 0.32), 'ph');
      }
      names.add(ts.grp, { kind: 'time', name: neo ? 'Before surgery: the schedule' : 'After surgery: the schedule',
        gloss: () => (neo && stepNow() === LAST && variant === 'none'
          ? ['Drug every three weeks for six months, no surgery.', 'The black bead marks the time shown.']
          : neo ? ['Three doses, then surgery, then more doses:', 'the same total as after surgery.', 'The black bead marks the time shown.']
            : ['Surgery first, then the drug every three weeks', 'for about a year. The black bead marks the time shown.']) });
    });
    // what the marks are, over the first row; the axis under the second
    const say = (sx, sy, str, anchor = 'middle') => F.text(hud, sx, sy, str, 'fk-gloss', { anchor, fill: INK.type2 });
    say(x, S.markY, 'surgery'); say(x + 7.5 * u, S.markY, 'drug doses');
    // (the drug-only course ends at month 6: its last dose is named too, and on small stages takes week 12's place)
    const xm = xt + tail, x1 = xt + MONTH(12) * tail, x6 = xt + MONTH(6) * tail, both = (t) => op(t, (i, V) => (alone(i, V) ? 0 : 1), 'title'), only = (t) => op(t, (i, V) => (alone(i, V) ? 1 : 0), 'title');
    say(x, S.axisY, 'Week 0');
    const w12 = say(x + 12 * u, S.axisY, 'Week 12');
    if (S.short) { both(w12); only(say(x6 + 7, S.axisY, '6 months', 'end')); say(x1 - 3, S.axisY, '~1 year'); say(xm + 6, S.axisY, 'Month 24', 'end'); say((x1 + xm) / 2 + 6, S.rows[1] - 5, 'follow-up'); }
    else { both(say(x1, S.axisY, 'last dose: about 1 year')); only(say(x6, S.axisY, '6 months')); only(say(x1, S.axisY, 'about 1 year')); say(xm, S.axisY, 'Month 24: follow-up'); }
  }

  // ---------------------------------------------------------------- the stage
  function* draw(root, L) {
    OPS = []; MOVES = []; CUSTOM = [];
    idle?.cancel(); waiting = [];
    seats.clear();
    drugs = new Map();
    const share = { labels: F.labelBatch(), name: L.name };
    const rule = (x0, x1, y) => el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: INK.frame, 'stroke-width': 1 }, root);
    const [geo, S, y0, y1] = L.name === 'desktop'
      ? [geoWide, { clock: [24, 34], name: [306, 'end'], rows: [44, 76], markY: 20, axisY: 99, strip: { x: 330, u: 20, brk: 26, tail: 268, size: 8.4, cutS: 0.95 } }, 104, 454]
      : L.name === 'tablet'
        ? [geoTablet, { short: true, clock: [16, 24], name: [172, 'end'], rows: [44, 72], markY: 22, axisY: 94, strip: { x: 196, u: 10.5, brk: 16, tail: 134, size: 7, cutS: 0.78 } }, 104, 380]
        : [geoPhone, { short: true, clock: [8, 22], name: [8, 'start'], rows: [65, 91], markY: 44, axisY: 112, strip: { x: 75, u: 8.1, brk: 14, tail: 129, size: 6.6, cutS: 0.72 } }, 118, 546];
    drawSchedule(root, S);
    rule(L.name === 'desktop' ? 40 : 12, L.w - (L.name === 'desktop' ? 40 : 12), y1 - 4);
    yield* drawLane(root, geo('adj', y0, L), 'adj', share);
    yield;
    yield* drawLane(root, geo('neo', y1, L), 'neo', share);
    yield;
    share.labels.end();
    reset();
    waiting.sort((a, b) => a[0] - b[0]);
    if (stepper) need(stepper.index);
    idle = F.later(() => { waiting.shift()?.[1](); if (waiting.length) return false; names.sync(); return true; });
  }

  // ---------------------------------------------------------------- steps
  // cues: [at, duration] per step
  const CUES = [
    { dcMove: [0.3, 1.7], dcNext: [1.0, 1.3], show: [0.6, 0.5], lab: [1.0, 0.5], ph: [0.2, 0.6], clock: [0, 0.3] },
    { lane: [0, 0.6], tumOut: [0.3, 0.7], cut: [1.0, 0.6], ph: [0.4, 1.4], route: [1.5, 0.5], dcIn: [1.7, 2.0], dcShow: [1.7, 0.4], dcLook: [3.6, 0.4], lab: [3.4, 0.5], show: [3.6, 0.4], clock: [0, 0.3] },
    { lane: [0, 0.6], ph: [0.3, 1.8], dcMove: [0.4, 2.2], dcIn: [0.4, 2.4], dcLook: [2.6, 0.4], tdIn: [1.4, 1.5], tdNext: [2.1, 1.1], show: [2.6, 0.5], lab: [2.6, 0.5], title: [0, 0.3], clock: [0, 0.3] },
    { lane: [0, 0.6], look: [0.4, 0.4], divide: [0.6, 1.1], count: [1.8, 0.5], ph: [0.3, 1.4], lab: [2.0, 0.5], show: [0.4, 0.5], clock: [0, 0.3] },
    { look: [0.5, 0.45], move: [0.3, 1.8], arrive: [0.7, 1.0], kill: [2.0, 0.7], count: [2.4, 0.5], ph: [0.3, 1.6], lab: [2.5, 0.5], ctx: [0.5, 0.5], out: [0.3, 0.5], show: [0.4, 0.5], tum: [2.0, 0.7], clock: [0, 0.3] },
    { out: [0.2, 0.6], tum: [0.2, 0.8], kill: [0.4, 1.0], cut: [0.9, 0.6], slide: [1.3, 0.6], grow: [0.6, 1.6], ctx: [0.3, 0.6], look: [0.3, 0.6], ph: [0.3, 1.4], lab: [2.2, 0.5], title: [0.3, 0.5], count: [0.3, 0.4], show: [0.3, 0.6], clock: [0, 0.3] },
  ];
  const cue = (i, name) => CUES[i]?.[name] || [0.2, 0.5];
  const hideCue = { lab: [0, 0.35], title: [0, 0.3], clock: [0, 0.3] };

  function stateAt(i) {
    const V = variant;
    F.readTransforms(gsap, MOVES.map((m) => m.node));
    for (const o of OPS) F.setAutoAlpha(o.node, o.f(i, V));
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
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  void st;
  await F.breathe();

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
      need(i);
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

  return { destroy() { idle?.cancel(); names.hide(); } };
}
