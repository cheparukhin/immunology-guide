// ch10-logic-gates · Figure 10.4 "Giving a CAR-T cell a safety check" (Chapter 10, Cell Therapies).
//
// One idea: requiring two markers (A AND B) spares healthy lung sharing marker A, at the cost of
// escape when tumor cells drop marker B.
//   • The window (right; in the middle on tablet and phone) is the picture: one contact magnified, lying as it lies in the
//     tissue, the target on the left, the CAR-T cell on the right. Under Attack A the CAR holds marker A on the cell being
//     killed. Under A AND B one CAR-T cell touches two cells at once, a tumor cell above and a healthy lung cell below: its
//     sensors hold marker A on both, in the two inner rows; the two outer rows are where they differ, B held by the anti-B
//     CAR (+), or B's empty place, dashed. Wherever a CAR kills, a granule stands open beside it and its toxins reach the
//     target's membrane; under A AND B that is over the tumor's rows alone, and with B lost the granules stay whole inside.
//   • The tissue (left; on top): sand lung cells (1–3 A pins, never B) round a tumor nest (4 A + 3 B pins a cell; B-loss strips
//     only B, leaving 4 A), patrolled by CAR-T cells; the ground and the nest's oval bed are the same in every state. The
//     contact the window shows stands on its right-hand side in every still.
//   • Below, quietly: tumor cells over time (shared/chart.js, plate style, no area fill) and two illustrative bars (no
//     percentages). Under reduced motion, clearance states mark a snapshot dot on the descending curve with a dashed tail to 0
//     and a matching sliver of the bar, so the readouts never contradict the live cell being killed at the contact.
//
// Drawn here in the kit's hand (F.PAINT), for want of a part in the kit: the synNotch sensor, whole and as a pin, and its
// cleaved tail; marker B with its forked head, whole, missing and as a pin; the sensor's binding end, and the anti-B CAR's; 4-1BB's
// domain; the phosphates on a signaling CAR's ITAMs, as ch10-build-a-car draws them; the gene as a stretch of the DNA itself.
import * as F from '../focus/index.js';
import { rng, fixedStep, spatialHash, walk, relax } from './shared/agents.js';
import { C, scale as ckScale, chartRoot, axis as ckAxis, pathD } from './shared/chart.js';

const ID = 'ch10-logic-gates';
const RUN_S = 46;
const ARM_PAUSE = 1.6;     // visible pause standing in for hours of anti-B CAR gene induction
const ARMED_FOR = 9.0;     // persistence window before induced anti-B CAR decays without re-priming
const D2R = Math.PI / 180;

const {
  el, g, fx, rrect, polyD, polar, solid, caps, text, lines, label, badge, key: drawKey, chip,
  INK, ROLE, MOL, SYN, PAINT, I, put, tone, mix, clamp, lerp, setAutoAlpha,
} = F;

// Literal layouts (1 unit = 1 CSS px at narrowest width per tier) — parsed by build-content.mjs
const LAYOUTS = {
  desktop: { w: 1152, h: 672 },
  tablet:  { w: 600,  h: 748 },
  compact: { w: 328,  h: 862 },
};

const NOTE_BARS = 'Illustrative bars, not data';
const NOTE_A = 'How much healthy tissue is hit depends on how much antigen those cells carry.';
const NOTE_AND = 'Another vital organ carries B — attacking B alone is unsafe.';

const CSS = `
[data-figure="${ID}"] .lg-footer {
  display: inline-block; margin: 0.65rem 0 0; padding: 0.45rem 0.85rem;
  border-radius: var(--r-md, 10px); background: var(--paper-2);
  box-shadow: inset 0 0 0 1px var(--rule);
  font: 500 var(--text-xs, 13px)/1.35 var(--font-ui); color: var(--ink-2);
}
[data-figure="${ID}"] .lg-footer b { color: var(--ink); font-weight: 650; }
[data-figure="${ID}"] .lg-hint {
  flex-basis: 100%; margin: 0.15rem 0 0;
  font: 400 var(--text-xs, 13px)/1.4 var(--font-ui); color: var(--ink-3);
}
[data-figure="${ID}"] .lg-hint[hidden] { display: none; }
[data-figure="${ID}"] .slider.is-disabled > :not(.slider__value) { opacity: 0.52; }
[data-figure="${ID}"] .slider.is-disabled .slider__value { color: var(--ink-2); }
[data-figure="${ID}"].is-compact .fig__controls { gap: 0.5rem 0.6rem; }
[data-figure="${ID}"].is-compact .fig__controls .segmented { flex: 1 1 100%; display: grid; grid-template-columns: 1fr; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { display: grid; grid-template-columns: repeat(2, 1fr); }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { justify-content: center; }
[data-figure="${ID}"].is-compact .fig__controls .slider { flex: 1 1 100%; }
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ====================================================================== local Focus parts (kit grammar)

/** an outcome's bar: one thin track, filled to the share set(0..1) gives; (x, y) its left end and top, its title over it */
function slimBar(p, { x, y, w, h = 9, role = 'plum', title, small = false } = {}) {
  const grp = g(p, { class: 'fk-slim-bar' });
  if (small) text(grp, x, y - 7, title, 'fk-gloss', { fill: INK.type2 }); else caps(grp, x, y - 9, title, { fill: INK.type2 });
  el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: 2, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, grp);
  const fill = solid(grp, rrect(x + w / 2, y + h / 2, w, h, 1.5), role, { size: h, e: 1.2 });
  setAutoAlpha(fill.grp, 0);
  function set(value = 0) {
    const vw = w * clamp(value, 0, 1);
    if (vw > 0.5) fill.set(rrect(x + Math.max(3, vw) / 2, y + h / 2, Math.max(3, vw), h, 1.5));
    setAutoAlpha(fill.grp, vw > 0.5 ? 1 : 0);
  }
  return { grp, set };
}

// ångströms, y down, the membrane's outer face at 0, the molecule standing up from it (negative) and its tail inside
const memoOf = (make) => { let v = null; return () => (v ??= make()); };
const OUT = MOL.gc;                     // the sensor's Notch core and helix: pale grey blue
const HEAD = Object.freeze({ VL: MOL.cd4, VH: MOL.sensor });   // its binding head: slate blue, where a CAR's is gold
// marker B: a darker, warmer violet than marker A's lilac, its head a step deeper still
const B_BODY = F.T(mix(MOL.antigen.deep, MOL.plum.base, 0.5), mix(MOL.antigen.core, MOL.plum.base, 0.5), mix(MOL.antigen.core, MOL.plum.core, 0.4), MOL.antigen.paper);
const B_HEAD = F.T(mix(MOL.antigen.core, MOL.plum.deep, 0.6), mix(MOL.antigen.core, MOL.plum.core, 0.55), MOL.plum.core, mix(MOL.antigen.base, MOL.plum.paper, 0.4));
const B_TEXT = mix(MOL.antigen.core, MOL.plum.core, 0.5);

const A_HEAD = 'circle';               // marker A's head: the round dome of antigen() and antigenPin(), and what its receptors are cut to
// marker B's head, forked where marker A's is round, and a third taller: points in shares of r about its centre, x across, u out
const FORK = [[1.0, 0.02], [0.9, -0.56], [0.54, -0.96], [-0.04, -0.92], [-0.52, -1.0], [-0.94, -0.6], [-1.02, 0.0], [-1.14, 0.56], [-1.24, 1.06], [-1.08, 1.4],
  [-0.8, 1.36], [-0.67, 1.0], [-0.58, 0.68], [-0.28, 0.46], [0.2, 0.44], [0.51, 0.66], [0.61, 1.06], [0.72, 1.5], [0.98, 1.62], [1.24, 1.26], [1.17, 0.62]];
const FORK_TOP = 1.64;
/** the forked head about (x, y), pointing along ang (path data), as antigenHeadD() is for the kit's heads */
function forkD(x, y, r, ang) {
  const c = Math.cos(ang * D2R), n = Math.sin(ang * D2R);
  return I.toD(I.spline(FORK.map(([u, v]) => [x + (v * c - u * n) * r, y + (v * n + u * c) * r]), true, 0.5), 2);
}
const FV = -22, MARK = Object.freeze({ head: 68.5, r: 14 });   // an scFv's foot above its membrane; a marker's head: its centre and radius
/**
 * The binding end of a receptor, cut to the marker it holds: an scFv's two domains, their end a cup for marker A's
 * round head ('A'), or a low shoulder and one blunt loop of the heavy chain that fills marker B's fork ('B'); along the
 * surface that binds, a thin orange line, the six loops' own colour.
 */
const binder = { A: memoOf(() => makeBinder('A')), B: memoOf(() => makeBinder('B')) };
function makeBinder(kind) {
  const lib = PAINT.libMol('fab', { turned: false }), { head, r } = MARK, low = SYN.gap * 10 + FV - head - FORK_TOP * r - 1.5;
  // the wall at x, in ångströms above the scFv's foot, a hair off the marker's outline (the head stands the other way round;
  // of the fork's two prongs one is the shorter, and the shoulder rises to it, and falls away to both sides)
  const wall = kind === 'A' ? (x) => 74.5 + Math.min(10.5, r * F.antigenDrop(A_HEAD, -x / r)) : (x) => low + 1.6 + 1.6 * Math.tanh(x / 6) - 0.028 * Math.max(0, Math.abs(x) - 10) ** 2;
  // each domain's end is drawn out to the wall; for B squared up as well, so that both make one face with the loop in its middle
  const flat = kind === 'A' ? 1 : 0.5, from = kind === 'A' ? 50 : 40;
  const cutTo = (id, edge) => {
    const src = PAINT.partOf(lib, id), fn = ([x, y]) => { const w = clamp((-y - from) / (edge - from), 0, 1), k = w * w * (3 - 2 * w); return [x, y - k * (wall(x) - edge * flat + y * (1 - flat)) + FV]; };
    const lv = { outline: I.parse(src.M.outline).map((ch) => I.toD(I.mapChain(I.halve(I.halve(I.halve(ch))), fn), 2)).join('') };
    return { ...src, id: `bd${kind}-${id}`, at: fn(src.at), M: lv, S: lv, pen: true, glint: true };
  };
  const line = (pts) => I.toD(I.spline(pts, false, 0.5), 2), run = (a, b, n = 12) => line(Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, FV - wall(x) + 1.9]; }));
  const VL = cutTo('VL', 66), VH = cutTo('VH', 69);
  if (kind === 'A') return { parts: [VL, VH], tint: [run(-15.6, 15.6, 20)] };
  const at = ([u, v]) => [-u * r, -(SYN.gap * 10 - head - v * r)];
  const loop = PAINT.hand('bdB-loop', 'heavy', PAINT.lump([[-0.58, 2.2], [-0.56, 1.7], [-0.54, 1.12], [-0.46, 0.78], [-0.2, 0.59], [0.17, 0.57], [0.4, 0.76], [0.48, 1.12], [0.53, 1.7], [0.6, 2.2], [0.0, 2.4]].map(at), 0.5), { depth: 3.4, glint: true });
  return { parts: [VL, loop, VH], tint: [line([[-0.42, 1.34], [-0.41, 1.14], [-0.34, 0.88], [-0.15, 0.73], [0.13, 0.71], [0.29, 0.86], [0.35, 1.14], [0.36, 1.34]].map(at)), run(-15.5, -8.6, 5), run(8.8, 15.5, 5)] };
}
const binderSvg = (kind, o, before = []) => { const b = binder[kind](), c = F.quiet(MOL.cdr, F.emphOf(o.emph)); return PAINT.paintParts([...before, ...b.parts], o) + `<path d="${b.tint.join('')}" fill="none" stroke="${c.base}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`; };

/** the core of the sensor's outer part, Notch's regulatory region: one domain on the membrane, and over it the three small repeats that keep it shut */
const coreParts = memoOf(() => {
  const lobe = (id, pts, depth) => PAINT.hand(`sn-${id}`, 'gc', PAINT.lump(pts, 0.5), { depth, glint: true });
  return [
    lobe('hd', [[-13, -5], [-16.5, -13], [-15, -23], [-6, -28], [5, -27], [14.5, -22], [16, -12], [12, -4], [1, -2]], 5),
    lobe('lnrC', [[7, -27], [10, -35], [18, -38], [25, -33], [25, -24], [19, -18], [11, -19]], 3),
    lobe('lnrA', [[-9, -26], [-12, -34], [-20, -36], [-26, -30], [-25, -21], [-18, -16], [-11, -18]], 3),
    lobe('lnrB', [[-13, -36], [-10, -45], [-1, -49], [9, -46], [12, -38], [7, -31], [-3, -29], [-10, -31]], 3.6),
  ];
});
const sensorTone = (pt) => HEAD[pt.id.slice(4)] || null;

/**
 * Synthetic Notch anti-A sensor at molecular scale, set as the kit's molecules are ({ x, y } the foot, s px per nm, dir).
 * Its tail is cleaved: the helix ends in a frayed stub, and freeTail() is what left it.
 */
function synNotchSensor(p, { x, y, s, dir = -1 }) {
  const Fr = PAINT.pose({ x, y, s, dir }, -1), grp = g(p, { class: 'fk-synnotch' }), th = SYN.th * 10;
  const o = { ...Fr.paint, id: 'synnotch', node: p, tones: sensorTone };
  const run = (a, b, set, amp, per, w) => ({ d: PAINT.wavy(a, b, amp, per), set, w });
  put(grp, PAINT.ropes([run([0, th + 1], [0, th + 7], MOL.pd1, 1, 9, 4.6), run([0, -44], [0, -60], OUT, 1, 14, 5.4)], o)
    + PAINT.rods([[0, 0]], -1.2, th + 2, 6, OUT, o) + binderSvg('A', o, coreParts()), { transform: Fr.tf });
  return { grp, at: { core: Fr.P(0, -24), head: Fr.P(0, -76), stub: Fr.P(0, th + 11) } };
}

/** the sensor's freed tail, a transcription factor: two deep blue lobes trailing the cut end of their chain; (x, y) its middle, on the page */
const tailParts = memoOf(() => [
  PAINT.hand('tf-a', 'pd1', PAINT.lump([[-15, -3], [-12, -11], [-3, -14], [4, -9], [4, 1], [0, 9], [-9, 10], [-15, 5]], 0.5), { depth: 4, glint: true }),
  PAINT.hand('tf-b', 'pd1', PAINT.lump([[1, -4], [6, -12], [15, -12], [19, -3], [17, 7], [9, 12], [1, 9], [-2, 3]], 0.5), { depth: 4, glint: true }),
]);
function freeTail(p, { x, y, s }) {
  const k = s / 10, o = { k, level: PAINT.levelFor(k), paint: PAINT.paintFor(k), id: 'synnotch-tf', node: p };
  return put(p, PAINT.ropes([{ d: PAINT.wavy([-25, 1], [-10, 0], 2, 9), set: MOL.pd1, w: 4.6 }], o) + PAINT.paintParts(tailParts(), o), { transform: `translate(${fx(x)} ${fx(y)}) scale(${fx(k)})`, class: 'fk-synnotch-tail' });
}

/**
 * Marker B on its cell, built as the kit's antigen() is (the same domain on its stalk) under its own forked head; set as
 * antigen() is. missing: its empty place on a cell that does not carry it, the outline dashed.
 */
function markerB(p, { x, y, s, dir, emph, missing = false }) {
  const Fr = PAINT.pose({ x, y, s, dir }, -1), { sg, k } = Fr, src = PAINT.partOf(PAINT.libMol('cd19', { turned: false }), 'D2'), b = PAINT.boxOf(src), up = -58.5 - b[1];
  const body = PAINT.movePart(PAINT.partOf(PAINT.libMol('cd19', Fr), 'D2'), (sg * -(b[0] + b[2])) / 2, sg * up), headD = forkD(0, sg * -MARK.head, MARK.r, sg > 0 ? -90 : 90), stalk = PAINT.wavy([0, sg], [0, sg * (b[3] + up - 4)], 2.6, 15);
  if (missing) {
    const grp = g(p, { class: 'fk-missing', transform: Fr.tf, fill: INK.paper, stroke: INK.type3, 'stroke-width': fx(1.15 / k), 'stroke-dasharray': `${fx(3.2 / k)} ${fx(2.6 / k)}`, 'stroke-linejoin': 'round' });
    el('path', { d: stalk, fill: 'none' }, grp);
    el('path', { d: body.M.outline }, grp);
    el('path', { d: headD }, grp);
    return { grp };
  }
  const th = Fr.th * 10, o = { ...Fr.paint, emph, id: `mkB${sg}`, node: p, tones: (pt) => (pt.tag === 'head' ? B_HEAD : B_BODY) };
  const grp = put(p, PAINT.rods([[0, sg * -1.6]], sg * -1.2, sg * (th + 2), 5.8, B_BODY, o) + PAINT.ropes([{ d: stalk, set: B_BODY }], o)
    + PAINT.paintParts([body, PAINT.hand(`fork${sg}`, 'antigen', headD, { at: [0, sg * -MARK.head], depth: 4.6, tag: 'head', glint: true })], o), { transform: Fr.tf, class: 'fk-marker-b' });
  return { grp };
}

/** 4-1BB's signalling domain, three soft lobes on the CAR's tail */
const costimParts = memoOf(() => {
  const c = SYN.th * 10 + 19, lobe = (id, pts) => PAINT.hand(`cs-${id}`, 'cd28', PAINT.lump(pts.map(([x, y]) => [x, c + y]), 0.5), { depth: 3.6, glint: true });
  return [
    lobe('a', [[-14.5, -2], [-13.5, -10], [-6, -14], [2, -11], [4, -3], [-1, 4], [-9, 5]]),
    lobe('b', [[0, -11], [8, -14], [14.5, -8], [14, 1], [7, 5], [0, 2], [-2, -5]]),
    lobe('c', [[-9, 4], [-3, -2], [6, -1], [10.5, 5], [7, 12.5], [-1, 14.5], [-8, 11]]),
  ];
});
/** a CAR of this figure at a molecule's foot { x, y, s, dir }: the kit's, its binding end cut to marker A by the kit or to marker B here, its 4-1BB domain modelled as its neighbours are */
function carFor(p, kind, F0, emph) {
  const car = F.car(p, { ...F0, costim: '41bb', binds: A_HEAD, labels: false, emph }), k = F0.s / 10, o = { k, level: PAINT.levelFor(k), paint: PAINT.paintFor(k), emph, node: p };
  if (kind === 'B') {
    const top = -34 + FV, sling = { d: `M-17 ${top - 5}Q0 ${top + 9} 17 ${top - 5}`, set: MOL.linker, w: 3.4 };
    car.parts.scfv.innerHTML = PAINT.ropes([sling], o) + binderSvg('B', { ...o, id: 'cb' });
  }
  car.parts.costim.innerHTML = PAINT.paintParts(costimParts(), { ...o, id: 'cs' });
  return car;
}

/** a CAR whose binding end holds nothing: its hinge slack, its head drawn back from the target's surface */
function slacken(car, { x, y, s }) {
  const k = s / 10;
  car.parts.scfv.setAttribute('transform', `translate(${fx(x)} ${fx(y + 20 * k)}) scale(${fx(k)})`);
  car.parts.hinge.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) scale(${fx(k)} ${fx(k * 0.62)})`);
}

/** a CAR that signals: a phosphate at either edge of each of its tail's three ITAMs, beside the orange bars (ch10-build-a-car's sign; dir -1, 4-1BB) */
function phosphorylate(car, { x, y, s }, emph) {
  const k = s / 10, z0 = SYN.th * 10 + 37, r = Math.max(2.9, 1.9 / k);
  const dots = [0.2, 0.5, 0.8].flatMap((f, i) => [-1, 1].map((sd) => { const at = [1.7 * Math.sin(f * 7.4 - 0.6) + sd * (6.7 + r), z0 + 64 * f]; return PAINT.hand(`phos${i}${sd}/${fx(r)}`, 'phos', I.ellipse(...at, r, r, 0, 8), { at, depth: 1, tag: 'phosphate' }); }));
  put(car.grp, PAINT.paintParts(dots, { k, level: PAINT.levelFor(k), paint: PAINT.paintFor(k), id: 'itamP', node: car.grp, emph }), { transform: `translate(${fx(x)} ${fx(y)}) scale(${fx(k)})`, class: 'fk-car-firing' });
}

function miniClock(p, { x, y, r = 6.2, color = INK.type2 } = {}) {
  const grp = g(p, { class: 'fk-mini-clock' });
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: INK.paper, stroke: color, 'stroke-width': 1.25 }, grp);
  el('path', {
    d: `M${fx(x)},${fx(y - r * 0.56)}V${fx(y)}L${fx(x + r * 0.44)},${fx(y + r * 0.22)}`,
    fill: 'none', stroke: color, 'stroke-width': 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, grp);
  return grp;
}

/**
 * The T cell's nucleus cut open, (x, y) its middle: the anti-B CAR gene as the gold stretch of the DNA's own double strand,
 * between two nucleosomes.
 * → { at: { gene (where a leader ends), read, under (where a transcription factor lands on it, from above and from below) } }
 */
function geneNucleus(p, { x, y, w, h, emph }) {
  const N = F.nucleusWindow(p, { x: x - w / 2, y: y - h / 2, w, h, shape: 'ellipse', entity: 'cd8', emph, pores: 3, seed: 5, dna: false });
  const m = Math.min(w, h), run = w / 2 - 3, R = clamp(m * 0.115, 4.4, 6.8), amp = clamp(m * 0.12, 4.4, 7.4), half = run - 2 * R - 2.4;
  const e = F.emphOf(emph), nuc = F.quiet(F.CELL.killer.nuc, e), line = F.innerInk(nuc, e), strand = F.quiet(MOL.dnaA, e), host = g(N.inner);
  const pen = (d, c, sw) => el('path', { d, fill: 'none', stroke: c, 'stroke-width': fx(sw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, host), cased = (d, c, sw) => { pen(d, line, sw + 1.3); pen(d, c, sw); };
  const u = half + R + 0.4, sw = clamp(R * 0.42, 1.8, 2.8);
  for (const sg of [-1, 1]) cased(I.toD(I.spline([[x + sg * (run + 5), y - sg * R * 0.9], [x + sg * (u + R * 0.6), y - sg * R * 0.7], [x + sg * u, y - sg * R * 0.2]], false, 0.5), 1), strand.base, sw * 0.9);
  F.dnaHelix(host, { x0: x - half - R * 0.5, x1: x + half + R * 0.5, y, amp, period: amp * 3, bw: clamp(amp * 0.4, 2.2, 3), emph, front: MOL.heavy, back: MOL.light });
  for (const sg of [-1, 1]) {
    const cx = x + sg * u, disc = I.toD(I.ellipse(cx, y, R, R * 1.06), 1);
    el('path', { d: disc, fill: mix(nuc.base, INK.paper, 0.22), stroke: line, 'stroke-width': 1.1 }, host);
    for (const o of [-0.42, 0.42]) cased(I.toD(I.spline([[cx + (o - 0.3) * R, y - R * 0.94], [cx + (o + 0.1) * R, y], [cx + (o + 0.24) * R, y + R * 0.94]], false, 0.5), 1), strand.base, sw * 0.72);
  }
  return { at: { gene: [x + half * 0.5, y - amp * 0.7], read: [x - half * 0.15, y - amp - 3.4], under: [x - half * 0.15, y + amp + 3.4] } };
}

/**
 * The sensors' signal inside the CAR-T cell of a close-up, on the page: the tails cleaved from its two sensors go into its one
 * nucleus, to the anti-B CAR gene they switch on, and the new receptor's way to the membrane, with the clock of the hours it
 * takes. nuc: the nucleus's box; tf: the two freed tails' places, over and under it; way: the dashed route's points, its clock
 * at the second; tails: the group the first freed tail is drawn in (its sensor's, over the nucleus), tails2 the other's.
 */
function geneSwitch(p, [tails, tails2], { nuc: [nx, ny, nw, nh], tf, way, s }) {
  const geneHit = g(p, { 'data-hit': 'gene' }), N = geneNucleus(geneHit, { x: nx + nw / 2, y: ny + nh / 2, w: nw, h: nh });
  const lw = clamp(s * 0.2, 1.2, 1.6), hd = clamp(s * 0.72, 4.6, 6), back = (c) => mix(c, INK.paper, 0.36);
  const route = (pts, color, dash) => {
    const ch = I.spline(pts, false, 0.5), a = pts[pts.length - 1], q = I.flat(ch, 8), b = q[q.length - 3], ang = Math.atan2(a[1] - b[1], a[0] - b[0]) / D2R;
    el('path', { d: I.toD(ch, 1), fill: 'none', stroke: color, 'stroke-width': lw, 'stroke-linecap': 'round', 'stroke-dasharray': dash }, p);
    el('path', { d: polyD([polar(a[0], a[1], hd, ang + 152), a, polar(a[0], a[1], hd, ang - 152)], true), fill: color }, p);
  };
  tf.forEach(([x, y], i) => {
    const host = i ? tails2 : tails, sd = i ? -1 : 1, [gx, gy] = i ? N.at.under : N.at.read;
    freeTail(host, { x, y, s });
    // where the tail was cut from the sensor
    el('line', { x1: x - 3.1 * s, x2: x - 3.1 * s, y1: y - 1.5 * s, y2: y + 1.5 * s, stroke: ROLE.ink.line, 'stroke-width': 1.2, 'stroke-dasharray': '2.4 2' }, host);
    route([[x + 2.2 * s, y + sd * 0.3 * s], [lerp(x + 2.2 * s, gx, 0.62), lerp(y, gy, 0.3)], [gx, gy]], i ? back(ROLE.ink.line) : ROLE.ink.line, null);
  });
  route(way, ROLE.drug.line, '3.5 3');
  miniClock(p, { x: way[2][0], y: way[2][1], r: clamp(s * 0.8, 4.8, 7), color: ROLE.ink.text });
  return { geneHit, at: N.at };
}

// ---- pins at cell scale
/** the sensor's pin, as tall as carPin() at the same size: a slate-blue head, flat-mouthed, on the bead of its Notch core */
const SENSOR_PIN = memoOf(() => ({
  core: PAINT.lump([[-0.08, 0.02], [-0.21, -0.16], [-0.18, -0.36], [0, -0.43], [0.19, -0.35], [0.21, -0.15], [0.08, 0.02]], 0.5),
  head: I.parse('M-.08-.4C-.3-.42-.5-.52-.5-.72C-.5-.9-.48-1.05-.38-1.05C-.29-1.05-.27-.93-.2-.9C-.1-.87.1-.87.2-.9C.27-.93.29-1.05.38-1.05C.48-1.05.5-.9.5-.72C.5-.52.3-.42.08-.4Z')[0],
}));
function sensorPin(p, { x, y, ang, size = 7, emph = 'subject' }) {
  const a = (ang + 90) * D2R, c = Math.cos(a) * size, n = Math.sin(a) * size, on = ([u, v]) => [x + u * c - v * n, y + u * n + v * c];
  const e = F.emphOf(emph), ink = F.inkAt(e), lw = clamp(size / 9, 0.8, 1.2), core = F.quiet(OUT, e), head = F.quiet(MOL.sensor, e), G = SENSOR_PIN(), grp = g(p, { class: 'fk-pin' });
  for (const [ch, fill] of [[G.core, core.base], [G.head, mix(head.base, head.paper, 0.12)]]) el('path', { d: I.toD(I.mapChain(ch, on), 2), fill, stroke: ink, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, grp);
  return { grp };
}

/** marker B's pin on a cell's edge, set as antigenPin() is: its shoulder on a stalk, under the forked head, which stays the darker of the two on a dead cell too */
function forkPin(p, { x, y, ang, len = 6, r = 3.2, emph = 'subject' }) {
  const e = F.emphOf(emph), ink = F.inkAt(e), lw = clamp((len + 2 * r) / 12, 0.85, 1.3), b = F.quiet(B_BODY, e), h = F.quiet(B_HEAD, (1 + e) / 2), a = ang * D2R, c = Math.cos(a), n = Math.sin(a), on = ([u, v]) => [x + v * c - u * n, y + v * n + u * c];
  const lo = Math.max(len - 0.75 * r, 0.3 * len), hi = len + 0.5 * r, d = hi - lo, sh = Math.max(0.6, 0.2 * r), grp = g(p, { class: 'fk-pin fk-pin-b' });
  const side = [[sh, -0.7], [sh, lo * 0.92], [r * 0.95, lo + d * 0.24], [r * 1.16, lo + d * 0.6], [r * 0.6, hi]], body = I.spline([...side, ...side.map(([u, v]) => [-u, v]).reverse()].map(on), true, 0.4);
  const o = { stroke: ink, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, H = on([0, len + 0.9 * r]);
  el('path', { d: I.toD(body, 2), fill: mix(b.base, b.paper, 0.35), ...o }, grp);
  el('path', { d: forkD(H[0], H[1], r, ang), fill: h.base, ...o }, grp);
  return { grp };
}
/** a marker's pin by its name */
const markerPin = (p, kind, o) => (kind === 'B' ? forkPin(p, o) : F.antigenPin(p, { ...o, shape: A_HEAD }));
/** the stalk of a marker held in a contact: B's so long that its fork closes round the end of the CAR's pin */
const heldLen = (kind, r) => (kind === 'B' ? 1.4 + 0.5 * r : 1.6);

const ARC_OPEN = 34;   // degrees left open each side of the contact
/** Progress round a pausing CAR-T cell that is making the anti-B CAR, clear of its pins and open toward the cell it holds (at `open` degrees); it fills clockwise. */
function primingArcD(x, y, R, open, frac) {
  const a0 = open + ARC_OPEN, a1 = a0 + (360 - 2 * ARC_OPEN) * clamp(frac, 0.03, 1);
  const [x0, y0] = polar(x, y, R, a0), [x1, y1] = polar(x, y, R, a1);
  return `M${fx(x0)},${fx(y0)}A${fx(R)},${fx(R)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${fx(x1)},${fx(y1)}`;
}

function primingArc(p, { x, y, r: R, open, frac = 0.62 }) {
  const grp = g(p, { class: 'fk-priming-arc', fill: 'none', 'stroke-linecap': 'round' });
  el('path', { d: primingArcD(x, y, R, open, 1), stroke: INK.frame, 'stroke-width': 1.7 }, grp);
  const arc = el('path', { d: primingArcD(x, y, R, open, frac), stroke: ROLE.ink.lit, 'stroke-width': 2.4 }, grp);
  return { grp, arc, R, set: (f) => arc.setAttribute('d', primingArcD(x, y, R, open, f)) };
}
const arcR = (r) => r * 1.32 + pinSize(r) * 1.05 + 5;

/**
 * The edge of a patch of tissue: a line round the cells [x, y] that stand on it, pad px out from their middles, drawn in between
 * them and smoothed, so that it follows its cells.
 */
function patchOf(cells, pad, ease = 9) {
  const n = 120, cx = cells.reduce((v, c) => v + c[0], 0) / cells.length, cy = cells.reduce((v, c) => v + c[1], 0) / cells.length;
  const far = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
    return Math.max(pad, ...cells.map(([x, y]) => { const b = (x - cx) * ux + (y - cy) * uy, off = Math.abs((x - cx) * uy - (y - cy) * ux); return off < pad ? b + Math.sqrt(pad * pad - off * off) : b > 0 ? b - (off - pad) * 0.55 : 0; }));
  });
  const m = Math.round((ease * 3 * n) / 360), w = Array.from({ length: 2 * m + 1 }, (_, j) => Math.exp(-0.5 * (((j - m) * 360) / n / ease) ** 2)), sum = w.reduce((a, b) => a + b, 0);
  return far.map((_, i) => { const r = w.reduce((v, k, j) => v + k * far[(i + j - m + n) % n], 0) / sum, a = (i / n) * 2 * Math.PI; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
}
/** lung tissue, one in every state: loose stroma that ends where its cells do, and in it the pale plum oval that the tumor nest stands on */
function drawTissue(p, M) {
  const [tx, ty] = PLACES[M.name].at, B = M.bed, turn = B.tilt * D2R;
  const bed = Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 2 * Math.PI, u = B.rx * Math.cos(a), v = B.ry * Math.sin(a) * (1 + 0.03 * Math.sin(2 * a + 1)); return [B.cx + u * Math.cos(turn) - v * Math.sin(turn), B.cy + u * Math.sin(turn) + v * Math.cos(turn)]; });
  F.tissueGround(p, { kind: 'stroma', cell: M.compact ? 22 : 30, seed: M.seed, pts: patchOf([...M.slots.map((q) => [q.x, q.y]), [tx, ty - 2.2 * M.rT], [tx + 0.5 * M.rT, ty], [tx, ty + 2.2 * M.rT]], M.rCell * 1.62, M.compact ? 13 : 10) });
  F.tissueGround(p, { kind: 'tumour', fill: mix(F.GROUND.tumour, F.GROUND.stroma, 0.36), pts: bed });
}

function inlineMarkerKey(p, { x, y, gap = 86, pr = 4.5, len = 6.5 } = {}) {
  const grp = g(p, { class: 'fk-marker-key' });
  for (const [px, kind] of [[x, 'A'], [x + gap, 'B']]) {
    markerPin(grp, kind, { x: px, y: y + 5.5, ang: -90, len, r: pr });
    text(grp, px + pr + 7, y + 1, `marker ${kind}`, 'fk-gloss', { fill: INK.type2 });
  }
  return grp;
}

// ====================================================================== cell factories (exact antigen counts)
// Healthy lung carries 1–3 A pins (never B). Tumor carries strictly MORE A:
// 4 A + 3 B when B+; B-loss strips ONLY the 3 B, leaving the exact 4 A.
const TUMOR_PINS = ['A', 'B', 'A', 'B', 'A', 'B', 'A'];
// Every cell wears its own pins; the dead are paler, body and pins, than the living of their kind.
// (a third of a degree off the round number: edge() finds no outline on a ray that runs through one of its corners)
const pinAt = (host, cell, deg, kind, o) => { const [x, y, ang] = cell.edge(deg + 0.3, 0.2); return markerPin(host, kind, { x, y, ang, ...o }); };

// angs: this drawing's own pin angles; slotAngs: the slot's (a cell at the tissue edge keeps its pins inside)
function drawLungCell(p, { x, y, r, nA = 2, seed = 1, state = 'healthy', emph = 'context', pinLen, pinR, angs: customAngs = null, slotAngs = null, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'lung' } : {});
  const cell = F.healthyCell(wrap, { x, y, r: r * sizeOf(seed), sides: 6, seed, state, mhc: 0, emph });
  const baseAng = ((seed * 53) % 360) - 180;
  const angs = customAngs || slotAngs || (
    nA === 1 ? [baseAng]
      : nA === 2 ? [baseAng - 45, baseAng + 135]
      : [baseAng - 70, baseAng + 48, baseAng + 166]
  );
  const pinG = g(cell.grp);
  for (const a0 of angs) pinAt(pinG, cell, a0, 'A', { len: pinLen, r: pinR, emph: state === 'apoptotic' ? 'context' : 'subject' });
  return { ...cell, wrap };
}
/** no two neighbors of one size */
const sizeOf = (seed) => 0.96 + 0.08 * (((seed * 7) % 10) / 9);

function drawTumorCell(p, { x, y, r, hasB = true, seed = 1, state = 'alive', emph = 'subject', ang = -25, pinLen, pinR, pinOff = null, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'tumor' } : {});
  const dead = state === 'apoptotic', o = { len: pinLen, r: pinR, emph: dead ? 'context' : 'subject' };
  if (state === 'dividing') {
    // two daughters still joined at the furrow, together no smaller than a resting cell, sharing its 4 A pins (+ 3 B when hasB)
    const cell = F.dividingCell(wrap, { x, y, r: r * 1.09, entity: 'cancer', progress: 0.8, spindle: false, ang, seed, emph }), pinG = g(cell.grp);
    cell.at.halves.forEach((h, i) => {
      const pole = ang + (i ? 0 : 180), set = (deg, kind) => { const [px, py] = polar(h.x, h.y, h.r - 0.4, pole + deg); markerPin(pinG, kind, { x: px, y: py, ang: pole + deg, ...o }); };
      set(-64, 'A'); set(52, 'A');
      if (hasB) { set(-6, 'B'); if (i) set(100, 'B'); }
    });
    return { ...cell, wrap };
  }
  const cell = F.cancerCell(wrap, { x, y, r: r * sizeOf(seed), seed, state, mhc: 0, neo: false, emph: dead ? 'context' : emph, ang });
  const pinG = g(cell.grp);
  // pinOff: a staged still turns a cell's pins so none points straight at a close neighbour's
  const offset = pinOff ?? (((seed * 37) % 40) - 20);
  TUMOR_PINS.forEach((kind, i) => {
    if (kind === 'A' || hasB) pinAt(pinG, cell, offset + (i * 360) / TUMOR_PINS.length, kind, o);
  });
  return { ...cell, wrap };
}

// a CAR-T cell's receptors by rule: anti-A CARs; sensors alone; sensors and, once primed, anti-B CARs
const isCar = (mode, i) => mode === 'a' || (mode === 'primed' && i % 2 === 0);
const pinSize = (r) => Math.max(6.6, r * 0.5);
const receptorPin = (host, cell, deg, car, o) => { const [x, y, ang] = cell.edge(deg + 0.3, 0.2); return (car ? F.carPin : sensorPin)(host, { x, y, ang, ...o }); };

function drawCarT(p, { x, y, r, polarity = 0, mode = 'a', emph = 'subject', seed = 1, docked = false, meets = null, turn = polarity * 0.15, frac = 0.62, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'cart' } : {});
  // granules gather at the front of a docked killer and trail behind the nucleus of a patrolling one
  const cell = F.tCell(wrap, {
    x, y, r, kind: 'cd8', state: 'activated', polarity, emph, seed,
    granules: docked ? true : 'rear', car: false,
  });
  const pinG = g(cell.grp), size = pinSize(r);
  // meets { kind, r }: the marker its foremost receptor holds, on a target whose surface stands `reach` from this cell's middle
  let reach = null;
  if (meets) {
    reach = cell.edge(0, 0)[0] - x + F.REACH.car({ size }).dock + F.REACH.antigen({ len: 1.6, r: meets.r }).dock - 0.3;
    markerPin(pinG, meets.kind, { x: x + reach, y, ang: 180, len: heldLen(meets.kind, meets.r), r: meets.r });
  }
  (meets ? [0, 60, 120, 180, 240, 300] : [-150, -90, -30, 30, 90, 150]).forEach((a0, i) => receptorPin(pinG, cell, a0 + turn, isCar(mode, i), { size, emph }));
  const pArc = mode === 'priming' ? primingArc(cell.grp, { x, y, r: arcR(r), open: 0, frac }) : null;
  return { ...cell, wrap, pArc, reach };
}

/**
 * A CAR-T cell pressed on its target, one receptor closed on marker A across the gap; (x, y): the CAR-T cell's middle, ang: the
 * way from the target to it (0: it stands on the right). rule 'a': a CAR; 'prime': a sensor, inside the ring that tells how far
 * the pause has run (frac). The pins left over stand round both cells, so that each still carries its full count (nA: a lung
 * cell's; free: their angles).
 * → { target, cart, x, y (the contact's middle), sign: [x, y] (the clear notch over it, for the chip), arcR }
 */
function drawContact(p, M, { x, y, ang = 0, target = 'tumor', hasB = true, rule = 'a', nA = 3, seed = 1, frac = 0.62, free = null }) {
  const { rCell, rT, pinLen, pinR } = M, size = pinSize(rT), held = { len: 1.6, r: pinR }, A = { pin: 'antigen', shape: A_HEAD, ...held }, car = { pin: 'car', size }, [bx, by] = polar(x, y, -reachTo(M), ang);
  const D = F.dock(p, {
    a: { draw: F.tCell, r: rT, kind: 'cd8', state: 'activated', granules: rule === 'prime' ? 'rear' : true, seed: 5 },
    b: { draw: target === 'lung' ? F.healthyCell : F.cancerCell, x: bx, y: by, r: rCell, seed, mhc: 0 },
    ang, gap: gapOf(M), press: 0.1, pairs: [{ a: rule === 'a' ? car : null, b: A, off: 0 }],
  });
  const pins = g(D.grp);
  if (rule !== 'a') { const f = D.contact.at(0).a; sensorPin(pins, { x: f[0], y: f[1], ang: ang + 180, size }); }
  [-84, -42, 0, 42, 84].forEach((deg) => receptorPin(pins, D.a, ang + deg, rule === 'a', { size }));
  const spare = target === 'lung' ? Array(nA - 1).fill('A') : hasB ? ['A', 'B', 'A', 'B', 'A', 'B'] : ['A', 'A', 'A'];
  spare.forEach((kind, i) => pinAt(pins, D.b, free ? free[i] : ang + (spare.length < 3 ? 130 + 100 * i : 96 + (168 * i) / (spare.length - 1)), kind, { len: pinLen, r: pinR }));
  if (rule === 'prime') primingArc(D.grp, { x: D.a.x, y: D.a.y, r: arcR(rT), open: ang + 180, frac });
  D.b.grp.setAttribute('data-hit', target === 'lung' ? 'lung' : 'tumor');
  D.a.grp.setAttribute('data-hit', 'cart');
  return { target: D.b, cart: D.a, x: D.contact.x, y: D.contact.y, sign: polar(D.contact.x, D.contact.y, Math.max(rT, 0.8 * rCell) + 4, Math.cos(ang * D2R) < 0 ? ang + 90 : ang - 90), arcR: arcR(rT) };
}
/** the gap that a CAR on a marker closes, and how far apart that sets the middles of a CAR-T cell and its target */
const gapOf = (M) => F.REACH.antigen({ len: 1.6, r: M.pinR }).dock + F.REACH.car({ size: pinSize(M.rT) }).dock - 0.3;
const reachTo = (M) => 0.9 * (M.rCell + M.rT) + gapOf(M);

const LEAN = 50;   // degrees off the level at which the two cells of drawBoth() stand
/**
 * One primed CAR-T cell pressed on two cells at once, a tumor cell above and a healthy lung cell below it on its left; (x, y): its
 * middle. Its receptors stand as the window's rows do: the two sensors inside, each on marker A, the two anti-B CARs outside,
 * the upper on marker B or facing bare membrane where the tumor has lost it (hasB), the lower always facing bare membrane. The
 * markers' stalks are longer here than in drawContact(), so that each grip stands clear of its neighbor.
 * seeds: the two cells'; nA: the lung cell's A pins. → { target (the tumor cell), lung, cart, x, y (the middle of the grips), sign }
 */
function drawBoth(p, M, { x, y, hasB, nA = 3, seeds = [34, 24] }) {
  const { rCell, rT, pinLen, pinR } = M, size = pinSize(rT), off = rT * 0.56, more = 0.12 * rT, c = Math.cos(LEAN * D2R), n = Math.sin(LEAN * D2R), d = reachTo(M) + more, o = { gap: gapOf(M) + more, press: 0.1, pairs: [] };
  const up = F.dock(p, {
    a: { draw: F.tCell, r: rT, kind: 'cd8', state: 'activated', granules: hasB ? true : 'rear', polarity: 180 + LEAN, hof: 180, flat: { ang: 180 - LEAN, d: rT * 0.9 }, seed: 5 },
    b: { draw: F.cancerCell, x: x - c * d, y: y - n * d, r: rCell, seed: seeds[0], mhc: 0 }, ang: LEAN, ...o,
  });
  const low = F.dock(p, { a: { draw: F.healthyCell, r: rCell, seed: seeds[1], mhc: 0 }, b: up.a, ang: 180 - LEAN, ...o });
  const pins = g(p), put1 = (draw, [px, py], ang, own) => draw(pins, { x: px, y: py, ang, ...own });
  // a grip: the marker's stalk as long as closing on the receptor takes there; [the target's face, the receptor's]
  const grip = (kind, at, [mk, rc], ang) => {
    const len = at.gap - F.REACH.car({ size }).dock - 2 * pinR + 0.3;
    put1((q, w) => markerPin(q, kind, w), at[mk], ang, { len: kind === 'B' ? len + 0.5 * pinR - 0.2 : len, r: pinR });
    put1(kind === 'B' ? F.carPin : sensorPin, at[rc], ang + 180, { size });
  };
  grip('A', up.contact.at(off), ['b', 'a'], LEAN);
  if (hasB) grip('B', up.contact.at(-off), ['b', 'a'], LEAN); else put1(F.carPin, up.contact.at(-off).a, LEAN + 180, { size });
  grip('A', low.contact.at(off), ['a', 'b'], -LEAN);
  put1(F.carPin, low.contact.at(-off).b, 180 - LEAN, { size });
  [-57, -19, 19, 57].forEach((deg, i) => receptorPin(pins, up.a, deg, i % 2 === 0, { size }));
  const spare = hasB ? ['A', 'B', 'A', 'B', 'A'] : ['A', 'A', 'A'], round = hasB ? 42 : 62;
  spare.forEach((kind, i) => pinAt(pins, up.b, 224 + (i - (spare.length - 1) / 2) * round, kind, { len: pinLen, r: pinR }));
  (nA > 2 ? [82, 168] : [128]).forEach((deg) => pinAt(pins, low.a, deg, 'A', { len: pinLen, r: pinR }));
  up.b.grp.setAttribute('data-hit', 'tumor');
  low.a.grp.setAttribute('data-hit', 'lung');
  up.a.grp.setAttribute('data-hit', 'cart');
  return { target: up.b, lung: low.a, cart: up.a, x: x - rT * 0.95, y, sign: [up.contact.x + n * (rT + 7), up.contact.y - c * (rT + 7)] };
}

// ====================================================================== slot geometry per layout
// (a tumor slot's turn sets its pins off its neighbours')
// Desktop: 14 healthy lung (4 nA=1, 5 nA=2, 5 nA=3) + 10 tumor = 24 enlarged cells (B.2)
const DESK_SLOTS = [
  { x: 86,  y: 160, kind: 'lung', nA: 1, seed: 11 }, // 0: surviving 1-A top-left (label target)
  { x: 163, y: 142, kind: 'lung', nA: 2, seed: 12 }, // 1
  { x: 262, y: 134, kind: 'lung', nA: 3, seed: 13 }, // 2: destroyed lung label target
  { x: 340, y: 142, kind: 'lung', nA: 1, seed: 14 }, // 3: surviving 1-A top-right
  { x: 420, y: 158, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 70,  y: 242, kind: 'lung', nA: 3, seed: 16 }, // 5: nA=3 (good for priming)
  { x: 152, y: 226, kind: 'lung', nA: 2, seed: 17 }, // 6: nA=2 (priming CAR-T neighbor!)
  { x: 76,  y: 326, kind: 'lung', nA: 1, seed: 18 }, // 7: surviving 1-A mid-left
  { x: 160, y: 318, kind: 'lung', nA: 3, seed: 19 }, // 8: nA=3 (priming CAR-T neighbor!)
  { x: 118, y: 396, kind: 'lung', nA: 2, seed: 20, angs: [-140, 10] }, // 9 (pins kept inside the tissue edge)
  { x: 202, y: 406, kind: 'lung', nA: 3, seed: 21, angs: [-145, -99, 19] }, // 10 (pins kept inside the tissue edge)
  { x: 288, y: 408, kind: 'lung', nA: 1, seed: 22, angs: [-150] }, // 11: surviving 1-A bottom
  { x: 378, y: 404, kind: 'lung', nA: 2, seed: 23, angs: [-20, 160] }, // 12
  { x: 452, y: 377, kind: 'lung', nA: 3, seed: 24, angs: [-40, 70, 170] }, // 13: lower-right lung (in a still, the lung cell of the contact)

  // Tumor nest (10 cells: indices 14..23; bRank selects 20% = 2, 40% = 4 cleanly)
  { x: 243, y: 221, kind: 'tumor', bRank: 0.08, seed: 31, turn: -72 }, // 14
  { x: 316, y: 208, kind: 'tumor', bRank: 0.55, seed: 32, turn: -159 }, // 15
  { x: 390, y: 221, kind: 'tumor', bRank: 0.30, seed: 33, turn: -47 }, // 16
  { x: 454, y: 232, kind: 'tumor', bRank: 0.36, seed: 34, turn: 66 }, // 17: in a still, the tumor cell of the contact
  { x: 239, y: 289, kind: 'tumor', bRank: 0.72, seed: 35, turn: 103 }, // 18
  { x: 315, y: 281, kind: 'tumor', bRank: 0.16, seed: 36, turn: -178 }, // 19
  { x: 385, y: 286, kind: 'tumor', bRank: 0.85, seed: 37, turn: -173 }, // 20
  { x: 281, y: 346, kind: 'tumor', bRank: 0.62, seed: 38, turn: -101 }, // 21
  { x: 355, y: 343, kind: 'tumor', bRank: 0.04, seed: 39, turn: 101 }, // 22
  { x: 454, y: 303, kind: 'tumor', bRank: 0.90, seed: 40, turn: -96 }, // 23
];

// Tablet: 11 lung (3 nA=1, 4 nA=2, 4 nA=3) + 8 tumor = 19 cells
const TAB_SLOTS = [
  { x: 74,  y: 120, kind: 'lung', nA: 1, seed: 11, angs: [-130] }, // 0
  { x: 146, y: 108, kind: 'lung', nA: 2, seed: 12 }, // 1
  { x: 220, y: 104, kind: 'lung', nA: 3, seed: 13 }, // 2
  { x: 294, y: 106, kind: 'lung', nA: 1, seed: 14 }, // 3
  { x: 368, y: 112, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 66,  y: 188, kind: 'lung', nA: 3, seed: 16 }, // 5
  { x: 140, y: 180, kind: 'lung', nA: 2, seed: 17 }, // 6
  { x: 96,  y: 256, kind: 'lung', nA: 1, seed: 18 }, // 7
  { x: 174, y: 262, kind: 'lung', nA: 3, seed: 19 }, // 8
  { x: 250, y: 264, kind: 'lung', nA: 2, seed: 20 }, // 9
  { x: 328, y: 260, kind: 'lung', nA: 3, seed: 21 }, // 10

  { x: 228, y: 174, kind: 'tumor', bRank: 0.10, seed: 31, turn: -97 }, // 11
  { x: 297, y: 173, kind: 'tumor', bRank: 0.55, seed: 32, turn: -23 }, // 12
  { x: 373, y: 178, kind: 'tumor', bRank: 0.28, seed: 33, turn: 43 }, // 13
  { x: 445, y: 135, kind: 'tumor', bRank: 0.72, seed: 34, turn: 86 }, // 14
  { x: 449, y: 203, kind: 'tumor', bRank: 0.18, seed: 35, turn: 95 }, // 15
  { x: 405, y: 252, kind: 'tumor', bRank: 0.84, seed: 36, turn: 20 }, // 16
  { x: 514, y: 162, kind: 'tumor', bRank: 0.36, seed: 37, turn: 159 }, // 17
  { x: 511, y: 229, kind: 'tumor', bRank: 0.65, seed: 38, turn: -77 }, // 18
];

// Compact phone: 8 lung (2 nA=1, 3 nA=2, 3 nA=3) + 5 tumor = 13 enlarged cells (B.2, B.6)
const PHONE_SLOTS = [
  { x: 46,  y: 96,  kind: 'lung', nA: 1, seed: 11 }, // 0: 1-A survivor
  { x: 108, y: 86,  kind: 'lung', nA: 3, seed: 12, angs: [-95, 165, 97] }, // 1
  { x: 172, y: 88,  kind: 'lung', nA: 2, seed: 13 }, // 2
  { x: 216, y: 88,  kind: 'lung', nA: 1, seed: 14 }, // 3: 1-A survivor
  { x: 40,  y: 150, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 92,  y: 146, kind: 'lung', nA: 3, seed: 16 }, // 5: nA=3
  { x: 64,  y: 198, kind: 'lung', nA: 3, seed: 17, angs: [-130, -80, -28] }, // 6 (pins kept inside the tissue edge)
  { x: 125, y: 209, kind: 'lung', nA: 2, seed: 18 }, // 7

  { x: 162, y: 144, kind: 'tumor', bRank: 0.12, seed: 31, turn: -6 }, // 8
  { x: 227, y: 145, kind: 'tumor', bRank: 0.56, seed: 32, turn: -164 }, // 9
  { x: 283, y: 136, kind: 'tumor', bRank: 0.32, seed: 33, turn: 144 }, // 10
  { x: 187, y: 197, kind: 'tumor', bRank: 0.78, seed: 34, turn: 128 }, // 11
  { x: 279, y: 195, kind: 'tumor', bRank: 0.06, seed: 35, turn: -4 }, // 12
];

/**
 * Where a still's cells stand, so that no receptor or marker of one touches another it does not bind: tumor cells by slot
 * { slot: [x, y, turn of its pins (a dividing pair's axis)] }, patrolling CAR-T cells [x, y, polarity, turn of its pins].
 * at: the middle of the CAR-T cell in the contact that the window shows under A AND B; both: the slots of the tumor and the lung
 * cell it touches; prime: the lung slot a priming CAR-T cell holds and that cell's middle. a: Attack A (dead, gone: the lung
 * slots killed and cleared; onLung, onTumor: the CAR-T cell of the window's contact, on either; last: with the window on the
 * tumor, the lung cell that is being killed meanwhile, [x, y, the way to its CAR-T cell], by the patrol cell `by`, so that both
 * stills count the same lung cells dead); none: A AND B before any loss; part, full: some and all of the tumor grown back without B
 * (divide, dead, open: the slots that divide, that was killed, and that empty as fewer are alive).
 */
const PLACES = {
  desktop: {
    at: [474, 290], both: [17, 13], prime: { slot: 8, at: [212, 314], free: [82, 250] },
    a: { onLung: [488, 342], onTumor: [486, 284], last: { at: [452, 384, 218], by: 3 }, dead: [1, 2, 5, 10, 12], gone: [4, 6, 8, 9], tumor: { 14: [253, 229, 112], 16: [366, 223, 92], 18: [216, 293, -92], 21: [297, 344, 36], 22: [354, 324, -56] }, patrol: [[172, 228, -150, 117], [320, 269, 18, -123], [158, 340, 18, 162], [421, 171, -35, -111]] },
    none: { tumor: { 14: [259, 217, 168], 19: [361, 263, -28], 21: [308, 335, 68] } },
    part: { divide: [14, 19], dead: 16, open: [20, 23, 21, 18, 22], tumor: { 14: [254, 217, -104], 15: [309, 197, -92], 16: [381, 203, -92], 18: [237, 333, -164], 19: [286, 291, -116], 21: [307, 358, 72], 22: [359, 336, -108], 23: [380, 289, 72] }, patrol: [[202, 232, 16, -117], [333, 251, -28, -78], [213, 287, 155, -120]] },
    full: { tumor: { 14: [253, 216, -164], 15: [306, 199, -88], 16: [393, 201, -116], 18: [246, 276, 68], 19: [348, 303, 180], 20: [406, 292, -112], 21: [242, 335, -124], 22: [302, 350, -72], 23: [369, 349, -156] }, patrol: [[187, 266, 16, -30], [302, 263, -18, 24], [348, 235, 140, -174]] },
  },
  tablet: {
    at: [530, 194], both: [17, 10], prime: { slot: 6, at: [188, 184], free: [96] },
    a: { onLung: [530, 236], onTumor: [532, 192], last: { at: [330, 262, 215], by: 1 }, dead: [1, 2, 5, 8], gone: [4, 6, 9], tumor: { 11: [238, 200, 72], 13: [348, 207, 20], 14: [316, 156, 36], 16: [391, 169, 120] }, patrol: [[160, 199, 20, 45], [225, 254, -25, -39]] },
    none: { tumor: { 12: [252, 179, -56], 13: [338, 173, 100], 16: [421, 232, 108] } },
    part: { divide: [11], dead: 16, open: [18, 14, 13, 12, 15], tumor: { 11: [284, 197, 116], 12: [227, 213, 108], 13: [333, 143, -68], 14: [425, 137, 88], 15: [435, 224, 76], 16: [375, 235, -104], 18: [343, 200, 152] }, patrol: [[302, 260, 14, -78], [237, 158, -30, -105]] },
    full: { tumor: { 11: [243, 175, 4], 12: [272, 208, -168], 13: [305, 156, 76], 14: [445, 139, 120], 15: [449, 215, -124], 16: [404, 237, 160], 18: [351, 221, 128] }, patrol: [[201, 222, 14, 147], [383, 175, -30, -60]] },
  },
  compact: {
    at: [290, 148], both: [10, 2], prime: { slot: 5, at: [133, 147], free: [110, 215] },
    a: { onLung: [296, 190], onTumor: [294, 148], last: { at: [163, 93, 135], by: 0 }, dead: [1, 4, 6], gone: [5, 7], tumor: { 8: [194, 139, 76], 11: [166, 187, 56], 12: [212, 192, 60] }, patrol: [[98, 161, 30, -90]] },
    none: { tumor: { 9: [185, 119, -112], 11: [193, 196, -72] } },
    part: { divide: [8], dead: 9, open: [12, 11], tumor: { 8: [190, 130, 132], 9: [228, 152, -44], 11: [151, 168, 148], 12: [190, 192, 160] }, patrol: [[145, 112, 12, 0]] },
    full: { tumor: { 8: [179, 115, -100], 9: [228, 148, 144], 11: [153, 173, -148], 12: [205, 196, 100] }, patrol: [[133, 122, 12, 132]] },
  },
};

function layoutMeta(name) {
  if (name === 'compact') {
    return {
      name, compact: true, tablet: false,
      slots: PHONE_SLOTS, rCell: 17.2, rT: 11.8, pinLen: 3.4, pinR: 3.4, nT: 3,
      seed: 5, bed: { cx: 211, cy: 150, rx: 78, ry: 56, tilt: -16 },
      bounds: { x0: 26, y0: 74, x1: 302, y1: 218 },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, tablet: true,
      slots: TAB_SLOTS, rCell: 19.6, rT: 13.6, pinLen: 3.8, pinR: 3.6, nT: 4,
      seed: 6, bed: { cx: 368, cy: 190, rx: 160, ry: 66, tilt: -6 },
      bounds: { x0: 44, y0: 90, x1: 552, y1: 278 },
    };
  }
  return {
    name, compact: false, tablet: false,
    slots: DESK_SLOTS, rCell: 22.8, rT: 15.5, pinLen: 4.4, pinR: 4.1, nT: 5,
    seed: 7, bed: { cx: 335, cy: 270, rx: 138, ry: 100, tilt: -14 },
    bounds: { x0: 38, y0: 116, x1: 506, y1: 428 },
  };
}

// ====================================================================== still-state model (MUST-FIX 3 & 4)
// All A AND B curves hold the EXACT same priming-delayed decline onset at t = 0.24 regardless of B-loss.
// Clearance states mark a snapshot point (tSnap) on the descending leg with a matching meter sliver.
function evalCurve(pts, t) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, v0] = pts[i - 1], [t1, v1] = pts[i];
    if (t <= t1) return lerp(v0, v1, (t - t0) / (t1 - t0 || 1));
  }
  return pts[pts.length - 1][1];
}

function splitCurve(pts, tSnap) {
  if (tSnap >= 0.999) return { solid: pts, tail: null, dot: pts[pts.length - 1] };
  const sPts = [];
  const tPts = [];
  let inserted = false;
  for (let i = 0; i < pts.length; i++) {
    const [t, v] = pts[i];
    if (t < tSnap - 1e-4) {
      sPts.push([t, v]);
    } else if (!inserted) {
      const vs = evalCurve(pts, tSnap);
      sPts.push([tSnap, vs]);
      tPts.push([tSnap, vs]);
      inserted = true;
      if (t > tSnap + 1e-4) tPts.push([t, v]);
    } else {
      tPts.push([t, v]);
    }
  }
  if (!inserted) sPts.push([tSnap, evalCurve(pts, tSnap)]);
  return { solid: sPts, tail: tPts.length > 1 ? tPts : null, dot: sPts[sPts.length - 1] };
}

function stillSpec(rule, loss, nTumor, nLung, nLungLow) {
  const pct = Math.round(loss * 100);
  const dmgA = (nLung - nLungLow - 1) / nLung;   // losing B changes nothing for the lung: the same cells are dead, the same one is under attack
  if (rule === 'a') {
    const base = [[0, 1], [0.14, 1], [0.22, 0.90], [0.30, 0.72], [0.38, 0.48], [0.46, 0.24], [0.54, 0.08], [0.60, 0], [1, 0]];
    if (pct === 0) {
      // every tumor cell dead, and all but one of the higher-A lung cells; the last of them is being killed right now
      return {
        rule, loss, pct,
        cap: 'ATTACK A · SINGLE TARGET',
        capShort: 'ATTACK A',
        loupeTarget: 'lung',
        curve: base, tSnap: 0.60,
        tumorVal: 0, dmgVal: dmgA,
        note: NOTE_A,
      };
    }
    // 1 remaining B-loss tumor cell actively being killed at the loupe -> matching tumor sliver + snapshot dot
    const liveFrac = 1 / nTumor;
    const tSnap = nTumor >= 8 ? 0.52 : 0.48;
    const curve = base.map(([t, v]) => [t, v]);
    curve.splice(6, 0, [tSnap, liveFrac]);
    return {
      rule, loss, pct,
      cap: `ATTACK A · ${pct}% LACK B`,
      capShort: `ATTACK A · ${pct}% NO B`,
      loupeTarget: 'tumor-a',
      curve, tSnap,
      tumorVal: liveFrac, dmgVal: dmgA,
      note: NOTE_A,
    };
  }
  // A AND B — priming lag fixed at t = 0.24 for ALL loss values (MUST-FIX 3)
  if (pct === 0) {
    const liveFrac = 1 / nTumor;
    const tSnap = 0.55;
    const curve = [[0, 1], [0.24, 1], [0.32, 0.82], [0.40, 0.54], [0.48, 0.28], [tSnap, liveFrac], [0.63, 0], [1, 0]];
    return {
      rule, loss, pct,
      cap: 'A AND B',
      capShort: 'A AND B',
      loupeTarget: 'tumor-ab',
      curve, tSnap,
      tumorVal: liveFrac, dmgVal: 0,
      note: NOTE_AND,
    };
  }
  const u = clamp(loss / 0.4, 0, 1); // 0.5 at 20%, 1.0 at 40%
  const endLive = pct >= 35 ? nTumor : Math.max(2, Math.round(nTumor * lerp(0.45, 0.92, u)));
  const endFrac = pct === 20 ? (nTumor === 10 ? 0.80 : Math.min(0.85, Math.round(nTumor * 0.8) / nTumor)) : endLive / nTumor;
  // the cells with B die at the pace they do when none lacks it, so that the low point is the share without B, and a little regrowth; from there it climbs
  // (to a level it holds, or still climbing)
  const low = loss * 1.08, lowT = 0.61, full = pct >= 35, endT = full ? 0.92 : 1;
  const curve = [[0, 1], [0.24, 1], ...[[0.32, 0.82], [0.40, 0.54], [0.48, 0.28], [0.55, 0.10]].map(([t, v]) => [t, loss + (1 - loss) * v]),
    ...[0, 0.25, 0.5, 0.75, 1].map((w) => [lerp(lowT, endT, w), full ? lerp(low, endFrac, w * w * (3 - 2 * w)) : low * Math.pow(endFrac / low, w)]), ...(full ? [[1, endFrac]] : [])];
  return {
    rule, loss, pct,
    cap: `A AND B · ${pct}% LACK B`,
    capShort: `A AND B · ${pct}% NO B`,
    loupeTarget: 'tumor-a',
    curve, tSnap: 1.0, turns: true,
    tumorVal: endFrac, dmgVal: 0,
    endLiveCount: Math.round(endFrac * nTumor),
    note: NOTE_AND,
  };
}

// ====================================================================== the close-up
/**
 * What stands in the window, from the top: { rows, sac, mid }. rows: y its height (a share of the window's), ag the marker on the
 * target ('A', 'B', or null: B's empty place), rec the receptor facing it (null: none), cell which target (under A AND B: 0 the
 * tumor cell, 1 the lung cell below it), dim: a second copy, drawn back. sac: the height at which a lytic granule opens on the
 * target; mid: where the tumor cell ends and the lung cell begins. tall: the window's height in nm.
 * Marker A stands at the density of its cell: under Attack A the tumor shows one more copy than the lung, and B-loss changes nothing.
 * Under A AND B the rows keep their places when B is lost, and the granules' place, over the anti-B CAR, with them.
 */
function rowsOf(rule, target, tall) {
  const B = target === 'tumor-ab' ? 'B' : null;
  if (rule === 'and') {
    // the least that each step from row to row takes, in nm, and its part of what the window has to spare
    const spare = tall - 46.8, at = (nm, share) => (nm + share * spare) / tall;
    return { sac: at(6.8, 0.06), mid: at(29.7, 0.46), rows: [{ y: at(15.1, 0.1), ag: B, rec: 'carB', cell: 0 }, { y: at(24.1, 0.36), ag: 'A', rec: 'sensor', cell: 0 }, { y: at(35.3, 0.56), ag: 'A', rec: 'sensor', cell: 1 }, { y: at(43.6, 0.8), ag: null, rec: 'carB', cell: 1 }] };
  }
  if (target === 'lung') return { sac: 0.685, rows: [{ y: 0.17, ag: 'A', rec: 'carA' }, { y: 0.43, ag: 'A', rec: 'carA', dim: true }, { y: 0.9, ag: null }] };
  return { sac: 0.718, rows: [{ y: 0.09, ag: 'A', dim: true }, { y: 0.265, ag: 'A', rec: 'carA' }, { y: 0.485, ag: 'A', rec: 'carA', dim: true }, { y: 0.925, ag: B }] };
}
/**
 * The contact at molecular scale in a window, lying as it lies in the tissue: the target on the left, the CAR-T cell on the
 * right. The kit builds a contact standing, so the cells and their molecules are drawn standing with the target above and set
 * on the page with x and y exchanged, which keeps the light upper left.
 *   box     [x, y, w, h]; s: px per nm; strip: px of the target's cytoplasm (its name goes there)
 *   from    the source ring; rule, target: what rowsOf() takes. Under A AND B the target is two cells, their edges turned
 *           away from each other, and the CAR-T cell shows its nucleus and the gene the sensors switch on
 * → page points: { xB, xT (the two outer faces), xIn (the T cell's inner face), mid (between the two targets), tail (where a CAR's tail ends), rows: [y, …], and
 *   the box of the nucleus, nuc, where the window shows it, and that of the granule, sac: { x1, y0, y1, open } }
 */
const SWAP = 'matrix(0 1 1 0 0 0)';
function drawCloseUp(p, { box: [x, y, w, h], s, strip, from = null, rule = 'a', target = 'lung', registerHit = null }) {
  const mg = F.magnifier(p, { x, y, w, h, from }), turned = () => g(mg.inner, { transform: SWAP }), isAnd = rule === 'and', hasB = target === 'tumor-ab', plan = rowsOf(rule, target, h / s), rows = plan.rows, yOf = (r) => y + h * r.y;
  const th = SYN.th * s, xB = x + strip + th, xT = xB + SYN.gap * s, xIn = xT + th, mid = y + h * (plan.mid ?? 0.5), bend = 2.1 * s, edge = 0.5 * s + th / 2 + bend;
  const top = isAnd ? [{ entity: 'cancer', x1: mid, turn: { x: mid - edge, r: bend, side: 1 } }, { entity: 'healthy', x0: mid, turn: { x: mid + edge, r: bend, side: -1 } }] : target === 'lung' ? 'healthy' : 'cancer';
  const ground = F.contactGround(turned(), { box: [y, x, y + h, x + w], s, top, bottom: 'cd8', face: xB, wave: { amp: th * 0.08, length: 26 * s }, over: 6 });
  const at = { xB, xT, xIn, mid, tail: xT + 14.2 * s, rows: rows.map(yOf), nuc: null, sac: null };
  // the two lines to the source leave its ring on the window's side, clear of the cells it stands on
  mg.source?.lines.forEach((ln, i) => { const [x1, y1] = polar(from.x, from.y, from.r, i ? 42 : -42); ln.setAttribute('x1', fx(x1)); ln.setAttribute('y1', fx(y1)); });

  // the nucleus lies in the T cell's cytoplasm, behind the receptors' tails, and the ring of an open card behind them all
  const ringG = g(mg.inner), geneG = isAnd ? g(mg.inner) : null;
  const mol = turned(), foot = (side, r) => ({ ...ground.foot(side, yOf(r)), s });
  // an open card's ring: a receptor's begins at its binding end, a marker's ends at the top of its head
  const ringOf = (o) => ({ ring: { host: ringG, ...o } });
  const holds = (r) => r.rec === 'sensor' ? r.ag === 'A' : r.rec === 'carB' ? r.ag === 'B' : r.ag === 'A';
  // the far copies first, then the markers, and the receptors closing over them
  for (const r of rows.filter((q) => q.dim)) {
    F.antigen(mol, { ...foot('top', r), shape: A_HEAD, labels: false, emph: 'context' });
    if (r.rec) { const F0 = foot('bottom', r); phosphorylate(carFor(mol, 'A', F0, 'context'), F0, 'context'); }
  }
  for (const r of rows.filter((q) => !q.dim)) {
    const lung = rule === 'and' ? r.cell === 1 : target === 'lung', kind = r.ag === 'A' ? 'agA' : r.ag === 'B' ? 'agB' : 'bareB', host = g(mol, { 'data-hit': kind });
    if (r.ag === 'A') F.antigen(host, { ...foot('top', r), shape: A_HEAD, labels: false });
    else markerB(host, { ...foot('top', r), missing: !r.ag });
    registerHit?.(host, r.ag ? kind : lung ? 'bareBLung' : 'bareBTumor', ringOf({ x1: xB + (r.ag === 'A' ? 8.4 : 9.3) * s }), rows.indexOf(r));
  }
  // where a receptor kills, one of the CAR-T cell's lytic granules stands open to the cleft beside it, and its toxins cross to the
  // target: granzymes, and perforin, whose first molecules stand on the target's membrane, foot in. With B lost they wait, whole
  const yc = y + h * plan.sac;
  if (!isAnd || hasB) {
    const t = clamp(0.19 * s, 1.25, 1.6), way = 2.5 * s, G = F.fusedGranule(ground.grp, { band: ground.bottom, x: yc, rx: (isAnd || s < 7 ? 2.3 : 2.7) * s, neck: isAnd || s < 7 ? 0.2 * th : null, s: t, run: SYN.gap * s - 13.5 * t, spread: way, lane: [yc - way - 2.5 * t, yc + way + 2.5 * t], seed: 4 });
    for (const [u, ang] of [[-0.86, 188], [0.1, 173], [0.92, 184]]) { const q = yc + u * way; F.perforin(G.grp, { x: q, y: ground.at(q).yTf + 5 * t, ang, s: t }); }
    at.sac = { x1: G.box[3], y0: G.box[0], y1: G.box[2], open: true };
  } else {
    const set = [[3.3, -1.5, 1.7], [6.4, 1.1, 1.45], [2.7, 2.3, 1.2]];
    set.forEach(([u, v, r], i) => F.granule(mg.inner, { x: xIn + u * s, y: yc + v * s, r: r * s, seed: i + 2 }));
    at.sac = { x1: xIn + 7.9 * s, y0: yc - 3.2 * s, y1: yc + 3.5 * s, open: false };
  }
  const tails = [];
  for (const r of rows.filter((q) => q.rec && !q.dim)) {
    const F0 = foot('bottom', r), on = holds(r);
    if (r.rec === 'sensor') {
      const host = g(mg.inner, { 'data-hit': 'sensor' });
      synNotchSensor(g(host, { transform: SWAP }), F0);
      tails.push(host);
    } else {
      const host = g(mol, { 'data-hit': r.rec }), car = carFor(host, r.rec === 'carA' ? 'A' : 'B', F0);
      if (on) phosphorylate(car, F0); else slacken(car, F0);
      registerHit?.(host, r.rec, ringOf({ x0: xT - (on ? 10.9 : 8.95) * s }), rows.indexOf(r));
    }
    // the + of a killing receptor that holds its marker, over the fit; where it holds nothing there is no sign
    if (on && r.rec !== 'sensor') {
      const cr = clamp(1.05 * s, 5.8, 9), [cx, cy] = polar(xB + 8.4 * s, yOf(r), 2.75 * s + cr + (s < 7 ? 2 : 5), s < 7 ? 62 : -58);
      chip(g(mg.inner, { class: 'fk-over' }), { x: cx, y: cy, r: cr, sign: 1 });
    }
  }
  if (isAnd) {
    // its two sensors' freed tails go to the one nucleus between them; the new receptor goes out to the membrane
    const [yB, yA1, yA2] = at.rows, small = s < 7, nw = (small ? 8.4 : 8.8) * s, nh = (small ? 6.8 : 7.1) * s, nx = xIn + (small ? 7.6 : 8.9) * s, xF = xIn + (small ? 4.1 : 4.7) * s;
    const way = [[nx + nw * 0.72, mid - nh * 0.42], [nx + nw * 0.62, lerp(yB, yA1, small ? 0.6 : 0.74)], [xIn + (small ? 7.4 : 8.6) * s, lerp(yB, yA1, small ? 0.44 : 0.46)], [xIn + 2, yB + 2.3 * s]];
    const G = geneSwitch(geneG, tails, { nuc: [nx, mid - nh / 2, nw, nh], tf: [[xF, yA1], [xF, yA2]], way, s });
    registerHit?.(G.geneHit, 'gene');
    at.nuc = { x0: nx, x1: nx + nw, y0: mid - nh / 2, y1: mid + nh / 2 };
    tails.forEach((host, i) => registerHit?.(host, 'sensor', ringOf({ x0: xT - 10.9 * s }), i + 1, at.nuc));
  }
  return at;
}
/** the target cell's name in its strip of cytoplasm, on two short lines */
const CELL_NAME = { lung: ['Healthy', 'lung'], 'tumor-ab': ['Tumor', '(A + B)'], 'tumor-a': ['Tumor', '(B lost)'] };
const SHORT_NAME = { lung: ['Lung'], 'tumor-ab': ['Tumor', '(A+B)'], 'tumor-a': ['Tumor', '(no B)'] };
function nameCell(p, target, x, y, words = CELL_NAME[target]) {
  const fill = target === 'lung' ? tone('healthy', 'subject').text : ROLE.plum.text;
  return words.map((w, i) => caps(p, x, y + (i - (words.length - 1) / 2) * 16 + 4, w, { anchor: 'middle', fill }));
}

// ====================================================================== population chart
function createChart(root, { x0, x1, y0, y1, titleX, titleY, compact = false } = {}) {
  const ck = chartRoot(root, { plate: true });
  caps(ck, titleX, titleY, 'Tumor cells over time', { fill: INK.type2 });
  const xs = ckScale({ domain: [0, 1], range: [x0, x1] });
  const ys = ckScale({ domain: [0, 1.12], range: [y1, y0] });
  ckAxis(ck, { scale: ys, orient: 'left', at: x0, ticks: [0, 1], format: (v) => (v ? 'at start' : '0'), grid: [x0, x1], tickSize: 0 });
  ckAxis(ck, { scale: xs, orient: 'bottom', at: y1, ticks: [], labels: false, tickSize: 0 });
  text(ck, x1, y1 + (compact ? 14 : 17), 'time →', 'fk-gloss', { anchor: 'end', fill: INK.type3 });

  const snapLine = el('line', {
    x1: fx(x0), y1: fx(y0), x2: fx(x0), y2: fx(y1),
    stroke: INK.lead, 'stroke-width': 1, 'stroke-dasharray': '2.5 2.5',
    opacity: 0, visibility: 'hidden',
  }, ck);
  const tailPath = el('path', {
    d: '', fill: 'none', stroke: C.stroke('cancer'),
    'stroke-width': compact ? 1.8 : 2.1, 'stroke-dasharray': '4 3.5',
    opacity: 0.62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, ck);
  const mainPath = el('path', {
    d: '', fill: 'none', stroke: C.stroke('cancer'),
    'stroke-width': compact ? 2.2 : 2.6,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, ck);
  const dotEl = el('circle', {
    cx: fx(x0), cy: fx(ys(1)), r: compact ? 3.6 : 4.2,
    fill: C.stroke('cancer'), stroke: INK.plate, 'stroke-width': 1.5,
    opacity: 0, visibility: 'hidden',
  }, ck);
  const snapLbl = text(ck, x0, y0 - 4, 'shown', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
  const lowLbl = text(ck, x0, y1, 'cells with B killed', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
  setAutoAlpha([snapLbl, lowLbl], 0);

  /** the curve pts [t, share], solid up to the moment tSnap that the still shows; turns: it falls and rises again, and its low point is named */
  function setCurve(pts, tSnap = 1.0, turns = false) {
    if (!pts || !pts.length) {
      mainPath.setAttribute('d', '');
      tailPath.setAttribute('d', '');
      setAutoAlpha(dotEl, 0);
      setAutoAlpha(snapLine, 0);
      setAutoAlpha(snapLbl, 0);
      return;
    }
    const sp = splitCurve(pts, tSnap);
    mainPath.setAttribute('d', pathD(sp.solid.map(([t, v]) => [xs(t), ys(v)]), 'monotone'));
    tailPath.setAttribute('d', sp.tail ? pathD(sp.tail.map(([t, v]) => [xs(t), ys(v)]), 'monotone') : '');
    const [dt, dv] = sp.dot;
    const dx = xs(dt), dy = ys(dv);
    dotEl.setAttribute('cx', fx(dx));
    dotEl.setAttribute('cy', fx(dy));
    setAutoAlpha(dotEl, 1);
    if (sp.tail && tSnap < 0.98) {
      snapLine.setAttribute('x1', fx(dx));
      snapLine.setAttribute('x2', fx(dx));
      snapLine.setAttribute('y1', fx(y0 + 1));
      snapLine.setAttribute('y2', fx(y1));
      setAutoAlpha(snapLine, 0.75);
      snapLbl.setAttribute('x', fx(Math.max(x0 + 26, Math.min(x1 - 24, dx))));
      setAutoAlpha(snapLbl, 1);
    } else {
      setAutoAlpha(snapLine, 0);
      snapLbl.setAttribute('x', fx(x1 - 16));
      setAutoAlpha(snapLbl, turns ? 1 : 0);
    }
    setAutoAlpha(lowLbl, turns ? 1 : 0);
    if (turns) {
      // under the low point; where the axis leaves no room for it there, under the axis, on the line of 'time' and clear of that word
      const low = pts.reduce((a, b) => (b[1] < a[1] ? b : a)), y = ys(low[1]) + (compact ? 13.5 : 15), fits = y <= y1 - 4;
      lowLbl.setAttribute('x', fx(fits ? xs(low[0]) : Math.min(xs(low[0]), x1 - 108)));
      lowLbl.setAttribute('y', fx(fits ? y : y1 + (compact ? 14 : 17)));
    }
  }
  return { ck, setCurve };
}

// ====================================================================== namer() copy (Rule 22 + Packet Doubts)
function buildNamerDefs(getState) {
  return {
    carA: () => [
      'Anti-A CAR',
      'Single-target receptor (scFv + 4-1BB + CD3ζ). Fires a “+” kill signal once a cell carries enough marker A (≥2 pins here), even without B.',
    ],
    sensor: () => [
      'Anti-A sensor (synNotch)',
      'Synthetic Notch receptor (Roybal et al., 2016). On cells with enough A (≥2 pins here), binding cleaves its tail to induce expression of the anti-B CAR gene; it does not kill.',
    ],
    gene: () => [
      'Anti-B CAR gene',
      'Transcribed (copied into RNA) in the nucleus after the anti-A sensor is cleaved, creating an hours-long delay before the new receptor reaches the surface.',
    ],
    carB: () => [
      'Surface anti-B CAR',
      'Induced by A, it persists for hours before decaying. Triggers killing only on B; distant B-carrying organs remain at risk if primed cells reach them before decay.',
    ],
    agA: () => [
      'Marker A (round head)',
      'Shared surface protein, drawn as 4 pins on tumor and 1–3 on lung to show relative density (real cells carry thousands). Under a synNotch gate, losing A lets tumor cells escape only if A disappears across the local priming niche.',
    ],
    agB: () => [
      'Marker B (forked head)',
      'Second surface protein, absent from lung here but on another vital organ. In cis AND gates (both markers on one cell), losing either marker lets tumor cells escape.',
    ],
    bareBLung: () => [
      'No marker B (lung)',
      'Healthy lung lacks marker B, so the surface anti-B CAR stays off and the lung cell is spared.',
    ],
    bareBTumor: () => {
      const s = getState();
      return s.rule === 'and'
        ? ['No marker B (B-loss tumor)', 'Tumor subclone that dropped B while keeping the same 4 A pins (same relative density). The surface anti-B CAR cannot fire, so these cells escape and divide.']
        : ['No marker B (ignored)', 'Tumor subclone that dropped B while keeping A. The single-target anti-A CAR does not check B and still fires.'];
    },
    lung: () => [
      'Healthy lung cell',
      'Carries marker A only (1–3 drawn pins showing relative density; real cells carry thousands). In Morgan et al. (2010), 10¹⁰ third-generation HER2 CAR-T cells caused respiratory distress within 15 minutes and cytokine release syndrome (death 5 days later); low-level lung HER2 was suspected.',
    ],
    tumor: () => {
      const s = getState();
      return s.loss > 0
        ? ['Tumor cell', 'Carries 4 of marker A plus 3 of marker B, or the 4 A only when B is lost. Losing B keeps the same A density; survivors divide into open space.']
        : ['Tumor cell', 'Irregular cancer cell carrying strictly more A (4 pins) than healthy lung, plus marker B (3 pins).'];
    },
    cart: () => {
      const s = getState();
      if (s.rule === 'a') return ['CAR-T cell (Attack A)', 'Engineered killer T cell carrying anti-A CARs. Kills any cell with enough marker A; granules polarize (shift) to the contact when docked.'];
      return ['CAR-T cell (A AND B)', 'Starts pale with only anti-A sensors, pauses (progress arc) to express the anti-B CAR gene, then displays ochre anti-B CARs to kill B-positive cells.'];
    },
  };
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  const state = {
    rule: 'a',       // 'a' | 'and'
    loss: 0,         // 0..0.4
    mode: 'still',   // 'still' | 'live'
    ended: false,
    tried: { a: false, and: false },
    unlocked: false,
    seedBump: 0,
    liveLoupe: 'lung',
  };

  let V = null;
  let st = null;
  let fadeTw = null;
  let sim = null;

  // Single lifetime ctx.track handle (FIGURES.md §8)
  ctx.track({
    pause() { fadeTw?.pause(); },
    resume() { if (fadeTw && fadeTw.progress() < 1) fadeTw.resume(); },
    stop() { fadeTw?.kill(); fadeTw = null; },
  });

  // Stage tags (max 2, rule 17; "Illustrative" appears ONCE on the entire stage, B.5)
  ctx.tag('Illustrative', 'top-right');
  ctx.tag('Time compressed', 'top-right');

  const nameDefs = buildNamerDefs(() => state);
  const names = F.namer(ctx, {
    order: () => (state.rule === 'a'
      ? ['carA', 'agA', 'agB', 'bareBLung', 'bareBTumor', 'cart', 'lung', 'tumor']
      : ['sensor', 'gene', 'carB', 'agB', 'bareBLung', 'bareBTumor', 'agA', 'cart', 'tumor', 'lung']),
    keepOut: () => V?.keepOutEls || [],
    onChange: (rec) => ringBehind(rec),
  });

  /** in a close-up the ring of an open card passes behind the molecules, and stops where the named one meets its partner; so does the
   *  leader of a card above the window (ring.lead: { x, y }, the way it goes down in the cleft, between the toxins, and the window's top).
   *  rec.seat: () => { x, y }, a place of its own for the card, right of the ring and lower, whose leader runs behind the molecules too; without
   *  y the card stands on the ring and needs no leader */
  let cardRing = null, cardLead = null;
  function ringBehind(rec) {
    cardRing?.remove(); cardRing = null;
    cardLead?.remove(); cardLead = null;
    const kit = rec?.ring && V?.root.querySelector('.fk-card > rect:first-child');
    if (!kit) return;
    const n = (a) => Number(kit.getAttribute(a)), x0 = rec.ring.x0 ?? n('x'), x1 = rec.ring.x1 ?? n('x') + n('width');
    cardRing = el('rect', { x: fx(x0), y: n('y'), width: fx(x1 - x0), height: n('height'), rx: 6, fill: 'none', stroke: kit.getAttribute('stroke'), 'stroke-width': kit.getAttribute('stroke-width') }, rec.ring.host);
    kit.setAttribute('visibility', 'hidden');
    const card = V.root.querySelector('.fk-card'), plate = card.querySelector('.fk-card-plate'), line = card.querySelector('.fk-lead'), way = rec.ring.lead;
    const p = (a) => Number(plate.getAttribute(a));
    if (rec.seat) {
      const words = plate.nextElementSibling, top = n('y'), { x, y = top - 3 - p('height') } = rec.seat(), foot = top + n('height'), from = clamp((top + foot) / 2, y + 14, y + p('height') - 14);
      words.setAttribute('transform', `translate(${fx(x - p('x'))},${fx(y - p('y'))}) ${words.getAttribute('transform') || ''}`);
      plate.setAttribute('x', fx(x)); plate.setAttribute('y', fx(y));
      line?.remove();
      if (y + p('height') > top) cardLead = el('path', { d: F.polyD([[x, from], from <= foot ? [x1, from] : [x1 - 18, foot]]), class: 'fk-lead' }, rec.ring.host);
      return;
    }
    if (!way || !line || !plate) return;
    const y0 = p('y') + p('height');
    if (y0 > way.y || way.x < Math.max(x0, p('x')) + 8 || way.x > Math.min(x1, p('x') + p('width')) - 8) return;
    line.setAttribute('d', F.polyD([[way.x, y0], [way.x, way.y]]));
    cardLead = el('path', { d: F.polyD([[way.x, way.y], [way.x, n('y')]]), class: 'fk-lead' }, rec.ring.host);
  }

  function regHit(node, kind, extra = null) {
    if (!node || !nameDefs[kind]) return;
    const fillMap = {
      carA: ROLE.drug.text, carB: ROLE.drug.text,
      sensor: ROLE.ink.text, gene: ROLE.ink.text, cart: ROLE.ink.text,
      agA: ROLE.antigen.text, agB: B_TEXT,
      bareBLung: INK.type2, bareBTumor: ROLE.plum.text,
      lung: tone('healthy', 'subject').text, tumor: ROLE.plum.text,
    };
    names.add(node, {
      kind,
      fill: fillMap[kind] || INK.type,
      name: () => nameDefs[kind]()[0],
      gloss: () => nameDefs[kind]()[1],
      ...(extra || {}),
    });
  }

  // -------------------------------------------------------------------- controls (100% parity with main)
  const loop = ctx.loop((dt) => {
    if (!V || state.mode !== 'live' || !sim) return;
    stepFixed(dt);
    syncLiveDOM();
  }, { autoplay: false });

  const playCtrl = ctx.ui.playPause({
    loop,
    onChange: (on) => {
      if (!on) return;
      if (ctx.reducedMotion) {
        loop.pause();
        playCtrl.set(false);
        enterStill();
        return;
      }
      if (state.mode !== 'live' || state.ended) startLive();
    },
  });

  ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost',
    onClick: () => {
      state.seedBump++;
      if (ctx.reducedMotion) {
        enterStill();
        ctx.announce('Replayed view.');
        return;
      }
      startLive();
      if (!loop.playing) loop.play();
    },
  });

  ctx.ui.segmented({
    label: 'Targeting rule',
    options: [{ value: 'a', label: 'Attack A' }, { value: 'and', label: 'A AND B' }],
    value: state.rule,
    onChange: (v) => {
      if (v === state.rule) return;
      state.rule = v;
      state.liveLoupe = v === 'a' ? (state.loss > 0 ? 'tumor-a' : 'lung') : (state.loss > 0 ? 'tumor-a' : 'tumor-ab');
      if (ctx.reducedMotion) {
        enterStill();
      } else {
        startLive(true);
        if (!loop.playing) loop.play();
      }
      ctx.announce(v === 'a'
        ? 'Rule: attack cells carrying enough marker A.'
        : 'Rule: marker A induces a receptor for marker B; only then can the cell kill a cell carrying B.');
    },
  });

  function applyLoss(v) {
    const next = clamp(Number(v) || 0, 0, 40) / 100;
    if (Math.abs(next - state.loss) < 1e-4) return;
    state.loss = next;
    state.liveLoupe = state.rule === 'a' ? (next > 0 ? 'tumor-a' : 'lung') : (next > 0 ? 'tumor-a' : 'tumor-ab');
    if (ctx.reducedMotion) {
      enterStill();
    } else {
      startLive(true);
      if (!loop.playing) loop.play();
    }
  }

  const lossSlider = ctx.ui.slider({
    label: 'Antigen loss', min: 0, max: 40, step: 5, value: 0,
    format: (v) => `${v}% of tumor cells lack B`,
    describe: (v) => `${v} percent of tumor cells lack marker B`,
    onInput: applyLoss,
    onChange: applyLoss,
  });
  lossSlider.input.disabled = true;
  lossSlider.el.classList.add('is-disabled');

  const hint = ctx.h('p', {
    class: 'lg-hint',
    text: 'Antigen loss unlocks after you have watched both targeting rules.',
  });
  lossSlider.el.after(hint);

  function markTriedAndMaybeUnlock() {
    state.tried[state.rule] = true;
    if (state.tried.a && state.tried.and && !state.unlocked) {
      state.unlocked = true;
      lossSlider.input.disabled = false;
      lossSlider.el.classList.remove('is-disabled');
      hint.hidden = true;
      ctx.announce('Antigen loss slider unlocked.');
    }
  }

  const footer = ctx.h('p', {
    class: 'lg-footer',
    html: '<b>Experimental.</b> Two-marker CAR-T cells are experimental. Every approved product today uses a single target.',
  });
  ctx.controls.after(footer);

  // -------------------------------------------------------------------- live simulation (shared/agents.js)
  const hash = spatialHash(52);
  const near = [];

  function initSim(M) {
    // Same base seed per rule across loss so pre-kill priming onset stays aligned (MUST-FIX 3)
    const R = rng((state.rule === 'and' ? 911 : 313) + state.seedBump * 17);
    const rl = rng(2024);
    const slots = M.slots.map((s, i) => ({ ...s, i, cell: null, nb: [] }));
    const maxNb = M.rCell * 4.4;
    for (const s of slots) {
      s.nb = slots.filter((q) => q !== s && q.kind === 'tumor' && Math.hypot(q.x - s.x, q.y - s.y) < maxNb);
    }
    const tumorSlots = slots.filter((s) => s.kind === 'tumor');
    const nLoss = Math.round(tumorSlots.length * state.loss);
    const lossSet = new Set(
      [...tumorSlots].sort((a, b) => a.bRank - b.bRank).slice(0, nLoss).map((s) => s.i),
    );
    const cells = slots.map((s, i) => {
      const c = {
        id: i + 1, slot: s, x: s.x, y: s.y, r: M.rCell,
        kind: s.kind, seed: s.seed, nA: s.nA || 4,
        hasB: s.kind === 'tumor' ? !lossSet.has(s.i) : false,
        state: 'alive', // 'alive' | 'dividing' | 'apoptotic'
        divTimer: rl.range(6.5, 10.5),
        divFrac: 0,
        claimed: false,
      };
      s.cell = c;
      return c;
    });
    const ts = [];
    const B = M.bounds;
    for (let i = 0; i < M.nT; i++) {
      ts.push({
        id: 100 + i,
        x: B.x0 - 18 - i * 24,
        y: lerp(B.y0 + 30, B.y1 - 30, (i + 0.5) / M.nT),
        r: M.rT,
        heading: R.range(-0.32, 0.32),
        rng: rng(4000 + i + state.seedBump * 31),
        busy: 0, armed: 0, arming: 0, prey: null,
        ignore: new Map(),
      });
    }
    return {
      M, R, slots, cells, ts,
      nTumor0: tumorSlots.length,
      nLung0: slots.length - tumorSlots.length,
      simT: 0,
      series: [[0, 1]],
      lastLoupeSwitch: -5,
    };
  }

  function stepSim(dt) {
    if (!sim || sim.simT >= RUN_S) return;
    sim.simT += dt;
    const { M, R, cells, ts, simT } = sim;
    const B = M.bounds;
    const live = cells.filter((c) => c.state !== 'apoptotic');
    hash.build(live);

    for (const a of ts) {
      const inside = a.x > B.x0 + a.r * 0.5;
      for (const [cid, until] of a.ignore) if (until < simT) a.ignore.delete(cid);

      if (a.arming > 0) {
        a.arming -= dt;
        if (a.arming <= 0) {
          a.armed = ARMED_FOR;
          if (a.prey && a.prey.hasB && a.prey.state !== 'apoptotic' && !a.prey.claimed) {
            beginKill(a, a.prey);
          } else {
            a.prey = null;
          }
        }
        continue;
      }
      if (a.armed > 0) a.armed = Math.max(0, a.armed - dt);

      if (a.busy > 0) {
        a.busy -= dt;
        if (a.prey) a.heading = Math.atan2(a.prey.y - a.y, a.prey.x - a.x);
        if (a.busy <= 0.25 && a.prey && a.prey.state !== 'apoptotic') {
          a.prey.state = 'apoptotic';
        }
        if (a.busy <= 0) a.prey = null;
        continue;
      }

      let goal = null, bd = 1e9;
      const wantB = state.rule === 'and' && a.armed > 0;
      for (const c of live) {
        if (c.claimed || a.ignore.has(c.id)) continue;
        if (state.rule === 'and' && !wantB && c.kind === 'lung' && c.nA < 2) continue;
        if (wantB && !c.hasB) continue;
        const d = Math.hypot(c.x - a.x, c.y - a.y);
        if (d < bd) { bd = d; goal = c; }
      }
      a.goal = goal?.id ?? null;
      const speed = (M.compact ? 42 : M.tablet ? 50 : 58) * (inside ? 1 : 1.25);
      const bias = !inside ? { angle: 0, strength: 3.2 } : goal ? { x: goal.x, y: goal.y, strength: 1.9 } : null;
      walk(a, dt, { speed, turn: 1.35, bias, bounds: inside ? B : null });
      // it takes up no cell while another CAR-T cell already stands there
      if (!inside || ts.some((b) => b !== a && (b.busy > 0 || b.arming > 0) && Math.hypot(b.x - a.x, b.y - a.y) < 2 * a.r + 12)) continue;

      hash.near(a.x, a.y, a.r + M.rCell + 5, near);
      for (const c of near) {
        if (c.state === 'apoptotic' || c.claimed || a.ignore.has(c.id)) continue;
        if (state.rule === 'a') {
          if (c.kind === 'lung' && c.nA === 1) {
            a.ignore.set(c.id, simT + 14);
            continue;
          }
          beginKill(a, c);
          maybeUpdateLiveLoupe(c.kind === 'lung' ? 'lung' : (c.hasB ? 'tumor-ab' : 'tumor-a'));
          break;
        }
        // A AND B
        if (a.armed > 0) {
          if (c.hasB) {
            beginKill(a, c);
            maybeUpdateLiveLoupe('tumor-ab');
            break;
          }
          if (c.nA >= 2) a.armed = ARMED_FOR;
          a.ignore.set(c.id, simT + 9);
          if (c.kind === 'tumor' && !c.hasB) maybeUpdateLiveLoupe('tumor-a');
          continue;
        }
        // Unprimed: requires nA >= 2 (or tumor) to prime (SHOULD-FIX 5 / ruling 2)
        if (c.kind === 'lung' && c.nA < 2) {
          a.ignore.set(c.id, simT + 10);
          continue;
        }
        a.arming = ARM_PAUSE;
        a.prey = c;
        a.heading = Math.atan2(c.y - a.y, c.x - a.x);
        if (!c.hasB) a.ignore.set(c.id, simT + 9);
        break;
      }
    }
    // the patrols keep their pins clear of one another, and ease off the cells they pass, living or dead; one held by a cell stays
    for (const a of ts) {
      a.fixed = a.busy > 0 || a.arming > 0;
      if (a.fixed || a.x < B.x0) continue;
      for (const c of cells) {
        if (c.id === a.goal) continue;
        const dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy) || 1, min = a.r + c.r * (c.state === 'apoptotic' ? 0.9 : 1) + 7;
        if (d < min) { const k = ((min - d) * 0.14) / d; a.x += dx * k; a.y += dy * k; }
      }
    }
    relax(ts.filter((a) => a.x > B.x0), { strength: 0.3, pad: 1.7 * pinSize(M.rT) });

    // Surviving tumor cells divide into freed neighboring tumor slots, keeping hasB
    for (const c of cells) {
      if (c.kind !== 'tumor' || c.state === 'apoptotic') continue;
      if (c.state === 'dividing') {
        c.divFrac += dt / 1.4;
        if (c.divFrac >= 1) {
          c.state = 'alive';
          c.divFrac = 0;
          const free = c.slot.nb.filter((s) => !s.cell || s.cell.state === 'apoptotic');
          if (free.length) {
            const ns = free[Math.floor(R() * free.length)];
            const target = ns.cell;
            target.hasB = c.hasB;
            target.state = 'alive';
            target.claimed = false;
            target.divTimer = R.range(5.5, 9.0);
          }
        }
        continue;
      }
      c.divTimer -= dt;
      if (c.divTimer > 0) continue;
      c.divTimer = R.range(5.0, 8.2);
      const free = c.slot.nb.filter((s) => !s.cell || s.cell.state === 'apoptotic');
      if (free.length) { c.state = 'dividing'; c.divFrac = 0.01; }
    }

    const tc = cells.filter((c) => c.kind === 'tumor' && c.state !== 'apoptotic').length;
    if (simT / RUN_S - sim.series[sim.series.length - 1][0] >= 0.01) {
      sim.series.push([clamp(simT / RUN_S, 0, 1), tc / sim.nTumor0]);
    }
    if (simT >= 10) markTriedAndMaybeUnlock();
    if (simT >= RUN_S) finishLive();
  }

  function beginKill(a, c) {
    c.claimed = true;
    a.prey = c;
    a.busy = 0.9;
    a.heading = Math.atan2(c.y - a.y, c.x - a.x);
  }

  function maybeUpdateLiveLoupe(nextTarget) {
    if (!sim || !st) return;
    if (state.liveLoupe === nextTarget || sim.simT - sim.lastLoupeSwitch < 2.5) return;
    sim.lastLoupeSwitch = sim.simT;
    state.liveLoupe = nextTarget;
    st.redraw();
    syncLiveDOM();
  }

  function finishLive() {
    state.ended = true;
    loop.pause();
    playCtrl.set(false);
    syncLiveDOM();
    if (!sim) return;
    const tum = sim.cells.filter((c) => c.kind === 'tumor' && c.state !== 'apoptotic').length;
    const dead = sim.cells.filter((c) => c.kind === 'lung' && c.state === 'apoptotic').length;
    const lungWord = dead === 0 ? 'no healthy lung cells were harmed'
      : dead > sim.nLung0 * 0.5 ? 'most healthy lung cells were killed'
      : 'some healthy lung cells were killed';
    const tumWord = tum === 0 ? 'the tumor was cleared'
      : tum >= sim.nTumor0 * 0.6 ? 'the tumor grew back from cells lacking marker B'
      : 'some tumor cells survived';
    ctx.announce(`${state.rule === 'a' ? 'Attack A' : 'A AND B'}: ${tumWord}, and ${lungWord}.`);
  }

  const stepFixed = fixedStep(stepSim, { dt: 1 / 60, max: 6 });

  function enterStill() {
    loop.pause();
    playCtrl.set(false);
    state.mode = 'still';
    state.ended = true;
    sim = null;
    if (ctx.reducedMotion) markTriedAndMaybeUnlock();
    st?.redraw();
  }

  function startLive(withFade = false) {
    state.mode = 'live';
    state.ended = false;
    state.liveLoupe = state.rule === 'a' ? (state.loss > 0 ? 'tumor-a' : 'lung') : (state.loss > 0 ? 'tumor-a' : 'tumor-ab');
    if (st) {
      sim = initSim(layoutMeta(st.layout.name));
      st.redraw();
      syncLiveDOM();
      if (withFade && V?.sceneG && !ctx.reducedMotion && ctx.visible) {
        fadeTw?.kill();
        fadeTw = gsap.fromTo(V.sceneG, { opacity: 0.72 }, { opacity: 1, duration: F.DUR.quick, ease: F.EASE.fade });
      }
    }
  }

  // -------------------------------------------------------------------- live SVG pool (zero alloc/frame)
  function buildLiveField(parent, M) {
    const cellG = g(parent, { class: 'fk-live-cells' });
    const tG = g(parent, { class: 'fk-live-t' });
    const fxG = g(parent, { class: 'fk-live-fx' });
    const cNodes = sim.cells.map((c, idx) => {
      const wrap = g(cellG);
      const isHit = (c.kind === 'lung' && idx === 0) || (c.kind === 'tumor' && idx === sim.nLung0);
      if (c.kind === 'lung') {
        const alive = drawLungCell(wrap, { x: c.x, y: c.y, r: c.r, nA: c.nA, seed: c.seed, slotAngs: c.slot.angs, state: 'healthy', emph: state.rule === 'a' && c.nA === 1 ? 'subject' : 'context', pinLen: M.pinLen, pinR: M.pinR, hit: isHit });
        const dead = drawLungCell(wrap, { x: c.x, y: c.y, r: c.r, nA: c.nA, seed: c.seed, slotAngs: c.slot.angs, state: 'apoptotic', emph: 'context', pinLen: M.pinLen, pinR: M.pinR });
        if (isHit) regHit(alive.wrap, 'lung');
        return { kind: 'lung', alive: alive.wrap, dead: dead.wrap };
      }
      const aliveB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: true, seed: c.seed, state: 'alive', pinLen: M.pinLen, pinR: M.pinR, pinOff: c.slot.turn, hit: isHit });
      const aliveNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: false, seed: c.seed, state: 'alive', pinLen: M.pinLen, pinR: M.pinR, pinOff: c.slot.turn });
      const divB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r * 0.84, hasB: true, seed: c.seed, state: 'dividing', pinLen: M.pinLen, pinR: M.pinR, ang: (idx % 2 ? 22 : -28) });
      const divNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r * 0.84, hasB: false, seed: c.seed, state: 'dividing', pinLen: M.pinLen, pinR: M.pinR, ang: (idx % 2 ? 22 : -28) });
      const deadB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: true, seed: c.seed, state: 'apoptotic', pinLen: M.pinLen, pinR: M.pinR, pinOff: c.slot.turn });
      const deadNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: false, seed: c.seed, state: 'apoptotic', pinLen: M.pinLen, pinR: M.pinR, pinOff: c.slot.turn });
      if (isHit) regHit(aliveB.wrap, 'tumor');
      return { kind: 'tumor', aliveB: aliveB.wrap, aliveNoB: aliveNoB.wrap, divB: divB.wrap, divNoB: divNoB.wrap, deadB: deadB.wrap, deadNoB: deadNoB.wrap };
    });

    const tNodes = sim.ts.map((a, idx) => {
      const wrap = g(tG);
      const isHit = idx === 0;
      const mk = (mode, docked, emph = 'subject', kind = null) => drawCarT(wrap, { x: 0, y: 0, r: a.r, polarity: 0, mode, emph, seed: idx + 1, docked, meets: kind && { kind, r: M.pinR }, hit: isHit && docked === false && mode === (state.rule === 'a' ? 'a' : 'primed') });
      const aRear = state.rule === 'a' ? mk('a', false) : null;
      const aFront = state.rule === 'a' ? mk('a', true, 'subject', 'A') : null;
      const unp = state.rule === 'and' ? mk('unprimed', false, 'context') : null;
      const prm = state.rule === 'and' ? mk('priming', false, 'subject', 'A') : null;
      const pRear = state.rule === 'and' ? mk('primed', false, 'subject') : null;
      const pFront = state.rule === 'and' ? mk('primed', true, 'subject', 'B') : null;
      if (isHit) regHit((aRear || pRear).wrap, 'cart');
      const plus = chip(fxG, { x: 0, y: 0, r: M.compact ? 5.2 : 6, sign: 1 });
      setAutoAlpha(plus, 0);
      return { wrap, aRear, aFront, unp, prm, pRear, pFront, plus, near: 0 };
    });
    return { cNodes, tNodes };
  }

  function syncLiveDOM() {
    if (!sim || !V?.live) return;
    const { cells, ts, nTumor0, nLung0, series } = sim;
    const { cNodes, tNodes } = V.live;
    let aliveTumor = 0, deadLung = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i], nd = cNodes[i];
      if (nd.kind === 'lung') {
        const isDead = c.state === 'apoptotic';
        if (isDead) deadLung++;
        setAutoAlpha(nd.alive, isDead ? 0 : 1);
        setAutoAlpha(nd.dead, isDead ? 1 : 0);
      } else {
        const isDead = c.state === 'apoptotic';
        const isDiv = c.state === 'dividing';
        if (!isDead) aliveTumor++;
        setAutoAlpha(nd.aliveB, !isDead && !isDiv && c.hasB ? 1 : 0);
        setAutoAlpha(nd.aliveNoB, !isDead && !isDiv && !c.hasB ? 1 : 0);
        setAutoAlpha(nd.divB, isDiv && c.hasB ? 1 : 0);
        setAutoAlpha(nd.divNoB, isDiv && !c.hasB ? 1 : 0);
        setAutoAlpha(nd.deadB, isDead && c.hasB ? 1 : 0);
        setAutoAlpha(nd.deadNoB, isDead && !c.hasB ? 1 : 0);
      }
    }
    const B = sim.M.bounds;
    for (let i = 0; i < ts.length; i++) {
      const a = ts[i], nd = tNodes[i];
      const vis = a.x > B.x0 - a.r * 1.4;
      setAutoAlpha(nd.wrap, vis ? 1 : 0);
      // held by a cell, it aims straight at it and settles where its foremost receptor meets the marker; patrolling, it only tilts
      const held = (a.busy > 0 || a.arming > 0) && a.prey, deg = (a.heading / D2R) * (held ? 1 : 0.35);
      let px = a.x, py = a.y;
      nd.near = held ? Math.min(1, nd.near + 0.2) : 0;
      if (held) {
        const dx = a.x - a.prey.x, dy = a.y - a.prey.y, d = Math.hypot(dx, dy) || 1, D = lerp(d, a.prey.r * 0.98 + (nd.aFront || (a.arming > 0 ? nd.prm : nd.pFront)).reach, nd.near);
        px = a.prey.x + (dx / d) * D; py = a.prey.y + (dy / d) * D;
      }
      nd.wrap.setAttribute('transform', `translate(${fx(px)} ${fx(py)}) rotate(${fx(deg)})`);
      if (state.rule === 'a') {
        setAutoAlpha(nd.aRear.wrap, a.busy > 0 ? 0 : 1);
        setAutoAlpha(nd.aFront.wrap, a.busy > 0 ? 1 : 0);
      } else {
        const isArming = a.arming > 0;
        const isArmed = a.armed > 0;
        setAutoAlpha(nd.unp.wrap, !isArming && !isArmed ? 1 : 0);
        setAutoAlpha(nd.prm.wrap, isArming ? 1 : 0);
        setAutoAlpha(nd.pRear.wrap, isArmed && a.busy <= 0 ? 1 : 0);
        setAutoAlpha(nd.pFront.wrap, isArmed && a.busy > 0 ? 1 : 0);
        if (isArming && nd.prm.pArc) {
          nd.prm.pArc.set(1 - a.arming / ARM_PAUSE);
        }
      }
      // the + stands beside the contact, on its upper side
      if (a.busy > 0.2 && a.prey) {
        const dx = px - a.prey.x, dy = py - a.prey.y, d = Math.hypot(dx, dy) || 1, up = dx >= 0 ? -1 : 1, f = (a.prey.r + 5) / d, out = a.r + 7;
        nd.plus.setAttribute('transform', `translate(${fx(a.prey.x + dx * f - (dy / d) * up * out)} ${fx(a.prey.y + dy * f + (dx / d) * up * out)})`);
        setAutoAlpha(nd.plus, 1);
      } else setAutoAlpha(nd.plus, 0);
    }
    V.chart.setCurve(series, 1.0);
    V.mTumor.set(aliveTumor / nTumor0);
    V.mDmg.set(deadLung / nLung0);
  }

  // -------------------------------------------------------------------- the staged field of a still
  /** draws a still's cells; → { source: the ring's place, and the cells its labels point at, by name } */
  function drawStill(fieldG, M, spec) {
    const { slots, rCell, rT, pinLen, pinR } = M, S = PLACES[M.name], pinO = { r: rCell, pinLen, pinR }, [tx, ty] = S.at, [tumSlot, lungSlot] = S.both, out = {}, named = new Set();
    // one cell of each kind answers to its name
    const name1 = (c, kind) => { if (!named.has(kind)) { named.add(kind); regHit(c.wrap || c.grp, kind); } return c; };
    const lung = (idx, state, emph, more = {}) => { const q = slots[idx]; return name1(drawLungCell(fieldG, { x: q.x, y: q.y, ...pinO, nA: q.nA, seed: q.seed, state, emph, slotAngs: q.angs, hit: !named.has('lung'), ...more }), 'lung'); };
    const tumor = (idx, [x, y, turn], o) => drawTumorCell(fieldG, { x, y, ...pinO, seed: slots[idx].seed, ang: turn, pinOff: turn, ...o });
    const patrols = (list, mode) => list.map(([x, y, polarity, turn], i) => name1(drawCarT(fieldG, { x, y, r: rT, polarity, turn, mode, seed: i + 1, hit: !named.has('cart') }), 'cart'));
    const lungs = slots.map((q, i) => i).filter((i) => slots[i].kind === 'lung' && i !== lungSlot), cr = M.compact ? 5.2 : M.tablet ? 5.8 : 6.4;
    const plus = (c) => chip(fieldG, { x: c.sign[0], y: c.sign[1], r: cr, sign: 1 });

    if (spec.rule === 'a') {
      const P = S.a, onLung = spec.pct === 0;
      for (const idx of lungs) {
        if (slots[idx].nA === 1) { const c = lung(idx, 'healthy', 'subject'); if (idx === 0) out.survLung = c; }
        else if (P.dead.includes(idx)) { const c = lung(idx, 'apoptotic', 'context', { hit: false }); if (idx === 2) out.deadLung = c; }
      }
      for (const [key, place] of Object.entries(P.tumor)) {
        const idx = Number(key), c = name1(tumor(idx, place, { hasB: onLung || slots[idx].bRank >= spec.loss, state: 'apoptotic', hit: !named.has('tumor') }), 'tumor');
        if (idx === 16) out.deadTumor = c;
      }
      // the last higher-A lung cell being killed, or the one B-loss tumor cell left (it is the bar's sliver)
      const [ax, ay] = onLung ? P.onLung : P.onTumor, { seed, nA } = slots[lungSlot];
      const c = drawContact(fieldG, M, onLung ? { x: ax, y: ay, target: 'lung', rule: 'a', seed, nA } : { x: ax, y: ay, target: 'tumor', hasB: false, rule: 'a', seed: slots[tumSlot].seed });
      plus(c);
      if (!onLung) { const [lx, ly, ang] = P.last.at, [x, y] = polar(lx, ly, reachTo(M), ang); plus(drawContact(fieldG, M, { x, y, ang, target: 'lung', rule: 'a', seed, nA })); }
      out.source = { x: c.x, y: c.y, r: rCell * 1.62 };
      const walk1 = patrols(onLung ? P.patrol : P.patrol.filter((q, i) => i !== P.last.by), 'a');
      out.cart = walk1[Math.min(2, walk1.length - 1)];
      if (!named.has('cart')) name1(c.cart, 'cart');
      return out;
    }

    // A AND B: every healthy lung cell stays whole
    const prime = spec.pct === 0 ? S.prime : null;
    for (const idx of lungs) {
      if (idx === prime?.slot) continue;
      // at 0 % on the desktop two cells stand clear of the leaders that pass them
      const still = prime && M.name === 'desktop' ? { 2: { x: slots[2].x - 9, angs: [112, 197, 315] }, 9: { x: slots[9].x + 20, angs: [-100, 30] } }[idx] : null;
      const c = lung(idx, 'healthy', 'context', still || {});
      if (idx === 0) out.lung = c;
    }
    const Q = prime ? S.none : (spec.endLiveCount ?? 99) >= slots.filter((q) => q.kind === 'tumor').length ? S.full : S.part;
    const nTumor = slots.filter((q) => q.kind === 'tumor').length, open = Q.open ? Q.open.slice(0, Math.max(0, nTumor - spec.endLiveCount - 1)) : [];
    for (const [key, place] of Object.entries(Q.tumor)) {
      const idx = Number(key);
      if (open.includes(idx)) continue;
      const dead = prime || idx === Q.dead, splits = Q.divide?.includes(idx), c = tumor(idx, place, { hasB: !!dead, state: dead ? 'apoptotic' : splits ? 'dividing' : 'alive', hit: !dead && !named.has('tumor') });
      if (!dead) name1(c, 'tumor');
      if (idx === (prime ? 14 : 15)) out.tumor = c;
    }
    if (prime) {
      // a priming CAR-T cell: its sensor holds A on a lung cell; and one still unprimed, sensors only, holding nothing yet
      out.prm = drawContact(fieldG, M, { x: prime.at[0], y: prime.at[1], target: 'lung', rule: 'prime', nA: slots[prime.slot].nA, seed: slots[prime.slot].seed, frac: 0.64, free: prime.free });
      const at = M.compact ? null : M.tablet ? [100, 158] : [107, 285];
      if (at) out.unp = drawCarT(fieldG, { x: at[0], y: at[1], r: rT, polarity: 14, turn: M.tablet ? -12 : 9, mode: 'unprimed', emph: 'context', seed: M.tablet ? 3 : 1 });
    } else patrols(Q.patrol, 'primed');
    // the primed CAR-T cell of the window, on a tumor cell and on a lung cell at once
    const c = drawBoth(fieldG, M, { x: tx, y: ty, hasB: !!prime, nA: slots[lungSlot].nA, seeds: [slots[tumSlot].seed, slots[lungSlot].seed] });
    if (prime) plus(c);
    if (!named.has('cart')) name1(c.cart, 'cart');
    if (!named.has('tumor')) name1(c.target, 'tumor');
    out.source = { x: c.x, y: c.y, r: rCell * 1.45 };
    return out;
  }
  const lungInk = () => tone('healthy', 'subject').text;
  function labelDesktop(p, T, spec) {
    const put1 = (x, name, gloss, fill, to, more = {}) => label(p, { x, y: 68, name, gloss, fill, to, ...more });
    if (spec.rule === 'a') {
      put1(28, 'Surviving lung', ['little marker A'], lungInk(), T.survLung.edge(-110, 2));
      put1(206, 'Killed lung', ['more marker A'], INK.type2, T.deadLung.edge(-100, 2));
      put1(362, 'Killed tumor', [spec.pct > 0 ? 'with or without B' : 'markers A and B'], ROLE.plum.text, T.deadTumor.edge(-88, 2));
      label(p, { x: 28, y: 466, name: 'CAR-T cell', fill: ROLE.ink.text, to: T.cart.edge(102, 2) });
      return;
    }
    put1(28, 'Healthy lung', ['A only'], lungInk(), T.lung.edge(-110, 2));
    if (spec.pct === 0) {
      put1(182, 'Priming (hours)', null, ROLE.ink.text, polar(T.prm.cart.x, T.prm.cart.y, T.prm.arcR + 2, -92));
      put1(344, 'Killed tumor', null, ROLE.plum.text, T.tumor.edge(-64, 2));
      label(p, { x: 28, y: 466, name: 'Unprimed CAR-T cell', gloss: ['sensor only'], fill: ROLE.ink.text, to: T.unp.edge(95, 2) });   // (down between two lung cells)
    } else {
      const full = spec.endLiveCount >= 10;   // the leader comes down between two lung cells, and between two pins of the cell it names
      put1(280, full ? 'Regrown tumor' : 'Tumor regrowing', [`from the ${spec.pct}% without B`], ROLE.plum.text, T.tumor.edge(-115, 2));
    }
  }
  /** tablet and phone: the outcome in a line under the tissue, the lung's at the left, the tumor's at the right (on the phone in two lines where it must) */
  function labelUnder(p, M, spec) {
    const tab = M.tablet, y = tab ? 316 : 244, full = spec.endLiveCount >= M.slots.filter((q) => q.kind === 'tumor').length;
    const [left, right, fill] = spec.rule === 'a'
      ? [tab ? 'Lung with little marker A survives' : 'Lung with little A survives', tab ? 'Lung with more A and tumor killed' : ['Lung with more A', 'dies, as does the tumor'], INK.type2]
      : spec.pct === 0 ? [tab ? 'Lung spared (A only)' : 'Lung spared', tab ? 'Last tumor cell targeted' : 'Tumor targeted', ROLE.plum.text]
        : ['Lung spared' + (tab ? ' (A only)' : ''), `${full ? 'Tumor regrown' : 'Tumor regrowing'}${tab ? ` from the ${spec.pct}% without B` : ' without B'}`, ROLE.plum.text];
    text(p, tab ? 20 : 14, y, left, 'fk-gloss', { fill: lungInk() });
    lines(p, tab ? 580 : 314, y, [right].flat(), 'fk-gloss', { anchor: 'end', fill, lh: 14.5 });
  }

  // -------------------------------------------------------------------- the window of each layout
  const CART = 'CAR-T cell';
  function drawDesktopCloseUp(container, labelG, target, spec, from) {
    container.replaceChildren();
    const x = 548, y = 62, w = 576, h = 454, s = 8.4, strip = 72, box = [x, y, w, h], and = spec.rule === 'and', hasB = target === 'tumor-ab';
    const capEl = caps(container, x, y - 12, spec.cap, { fill: INK.type2 });
    // a card lies in the window, off what it speaks of: on the other of the two cells (the gene's under the lower sensor), or, under
    // Attack A, between its own row and the granule with its toxins (a CAR's on the lung stands on its ring, right of the plus, so that
    // both pairs of A it counts stay in sight); the longer glosses are set to fit there. A sensor's lies over the
    // window's lower right corner, on words alone, so that both sensors and the gene they switch on stay in sight
    const band = (y0, y1) => [x, y0, w, y1 - y0], at = (share) => y + h * share, chars = and ? { sensor: 31 } : { agA: 60 };
    const clear = (kind, row) => {
      if (kind === 'gene') return [band(y, at(0.7))];
      if (and) return [row < 2 ? band(y, at(0.56)) : band(at(row === 2 ? 0.66 : 0.6), y + h)];
      return [band(C.sac.y0, C.sac.y1), ...(kind === 'agA' ? [band(y, C.rows[row] + 2.9 * s), [0, y, x, h]] : [])];
    };
    const C = drawCloseUp(container, { box, s, strip, from, rule: spec.rule, target, registerHit: (node, kind, extra, row, nuc) => regHit(node, kind, {
      keepOut: () => [...clear(kind, row), ...(nuc ? [{ ...nuc, x0: nuc.x0 + 3 }] : [])],
      ...(chars[kind] ? { gloss: () => F.wrap(nameDefs[kind]()[1], chars[kind]) } : {}), ...(and && kind === 'sensor' ? { seat: () => ({ x: C.tail + 16, y: C.nuc.y1 + 15 }) } : kind === 'carA' && target === 'lung' ? { seat: () => ({ x: C.xB + 12.4 * s }) } : {}), ...extra,
    }) });
    const put1 = (px, py, name, gloss, fill, more = {}) => label(labelG, { x: px, y: py, name, gloss, fill, ...more });
    const col = C.tail + 12, by = C.xB + 5, R = C.rows, ends = [capEl], ySac = (C.sac.y0 + C.sac.y1) / 2;
    // the two steps of priming carry their numbers on discs, as in the phone's key
    const step = (n, px, py, name, gloss, fill) => { badge(labelG, px + 8.4, py - 5, n, { fill, r: 8.4 }); put1(px + 23, py, name, gloss, fill); };
    ends.push(caps(container, x + w - 14, y + h - 14, CART, { anchor: 'end', fill: ROLE.ink.text }));
    if (!and) {
      const lung = target === 'lung', [main, last] = lung ? [R[0], R[2]] : [R[1], R[3]];
      ends.push(...nameCell(container, target, x + strip / 2, y + h / 2));
      put1(col, main - 3, 'Anti-A CAR', ['kills on A (+)'], ROLE.drug.text);
      put1(by, main + 44, 'Marker A', [lung ? 'on lung too' : hasB ? 'on tumor' : 'kept on tumor'], ROLE.antigen.text);
      put1(C.sac.x1 + 26, ySac + 1, 'Granules released', ['their toxins kill', `the ${lung ? 'lung' : 'tumor'} cell`], ROLE.pay.text, { from: [C.sac.x1 + 21, ySac - 4], to: [C.sac.x1 - 1, ySac - 4] });
      put1(C.xB + 10.4 * s, last - 2, hasB ? 'Marker B' : 'No B', [lung ? 'on lung' : 'ignored'], INK.type2);
      return ends;
    }
    ends.push(...nameCell(container, target, x + strip / 2, (y + C.mid) / 2), ...nameCell(container, 'lung', x + strip / 2, (C.mid + y + h) / 2 + 8));
    if (hasB) put1(C.sac.x1 + 26, ySac - 7, 'Granules released', ['onto the tumor cell only'], ROLE.pay.text, { from: [C.sac.x1 + 21, ySac - 4], to: [C.sac.x1 - 1, ySac - 4] });
    else put1(C.sac.x1 + 12, ySac - 3, 'Granules held back', ['nothing is released'], ROLE.pay.text);
    step(2, col, R[0] - 3, 'Surface anti-B CAR', [hasB ? 'kills on B (+)' : 'off'], ROLE.drug.text);
    step(1, C.nuc.x1 + 6, R[1] + 6, 'Primed by A', ['induces the', 'anti-B CAR gene', '(hours)'], ROLE.ink.text);
    put1(col, R[2] + 17, 'Anti-A sensor', null, ROLE.ink.text);
    put1(col, R[3] - 3, 'Anti-B CAR', ['off (primed)'], ROLE.drug.text);
    put1(by, R[0] + 38, hasB ? 'Marker B' : 'No B', [hasB ? 'on tumor' : 'tumor escapes'], hasB ? B_TEXT : ROLE.plum.text);
    put1(by + 14, C.mid - 2, 'Marker A', ['on both'], ROLE.antigen.text);
    put1(by, R[3] - 40, 'No B', ['spared'], lungInk());
    return ends;
  }

  /** tablet and phone: the window with its parts numbered, and their key below */
  function drawBoxedCloseUp(container, keyG, { x, y, w, h, keyY, chars, target, spec }) {
    container.replaceChildren();
    keyG.replaceChildren();
    const box = [x, y, w, h], strip = 58, s = Math.min(5.65, (w - strip - 28) / 36.1), and = spec.rule === 'and', hasB = target === 'tumor-ab', lung = target === 'lung', edge = x + w - 12;
    const C = drawCloseUp(container, { box, s, strip, rule: spec.rule, target, registerHit: (node, kind, extra) => regHit(node, kind, { keepOut: [box], ...extra, ring: extra?.ring && { ...extra.ring, lead: { x: x + strip + (SYN.th + 13) * s, y } } }) }), R = C.rows, ySac = (C.sac.y0 + C.sac.y1) / 2;
    const top = g(container, { class: 'fk-mag-badges' }), signs = [], at = (px, py, n, fill) => signs.push([px, py, n, fill]), cellAt = (t, share) => nameCell(top, t, x + strip / 2 - 1, y + h * share, SHORT_NAME[t]);
    let items;
    if (!and) {
      const [main, last] = lung ? [R[0], R[2]] : [R[1], R[3]];
      cellAt(target, 0.5);
      at(edge, main, 1, ROLE.drug.text);
      if (lung) at(C.xB + 4.4 * s, main - 3.5 * s, 2, ROLE.antigen.text); else at(C.xB + 11.2 * s, R[0], 2, ROLE.antigen.text);
      at(edge, ySac, 3, ROLE.pay.text);
      at(C.xB + 11.4 * s, last, 4, INK.type2);
      items = [
        { n: 1, name: 'Anti-A CAR (kills on A, +)', fill: ROLE.drug.text },
        { n: 2, name: lung ? 'Marker A (on lung too)' : hasB ? 'Marker A (on tumor)' : 'Marker A (kept on tumor)', fill: ROLE.antigen.text },
        { n: 3, name: 'Granules released: toxins kill the cell', fill: ROLE.pay.text },
        { n: 4, name: lung ? 'No B' : hasB ? 'Marker B (ignored)' : 'No B (ignored)', fill: INK.type2 },
      ];
    } else {
      cellAt(target, (C.mid - y) / 2 / h);
      cellAt('lung', (C.mid - y + h) / 2 / h);
      at(edge - 1, C.nuc.y1 + 10, 1, ROLE.ink.text);
      at(edge, R[0], 2, ROLE.drug.text);
      at(edge, ySac, 3, ROLE.pay.text);
      if (!hasB) at(C.xB + 4.4 * s, R[0] + 3.4 * s, 4, INK.type2);
      at(C.xB + 4.4 * s, R[3] - 3.4 * s, 4, INK.type2);
      items = [
        { n: 1, name: 'Anti-A sensor → anti-B CAR gene (hours)', fill: ROLE.ink.text },
        { n: 2, name: hasB ? 'Surface anti-B CAR (kills on B, +)' : 'Surface anti-B CAR (off)', fill: ROLE.drug.text },
        { n: 3, name: hasB ? 'Granules released onto the tumor only' : 'Granules held back', fill: ROLE.pay.text },
        { n: 4, name: hasB ? 'Lung: no B (primed CAR off, spared)' : 'No B: tumor escapes, lung spared', fill: INK.type2 },
      ];
    }
    signs.forEach(([px, py, n, fill]) => badge(top, px, py, n, { fill, r: 8.4 }));
    return drawKey(keyG, x, keyY, items, { chars, gap: 2 });
  }

  // -------------------------------------------------------------------- master draw per layout
  function draw(root, L) {
    fadeTw?.kill(); fadeTw = null;
    root.setAttribute('tabindex', '-1');
    const M = layoutMeta(L.name);
    const nTumor = M.slots.filter((s) => s.kind === 'tumor').length;
    const nLung = M.slots.length - nTumor;
    const nLungLow = M.slots.filter((s) => s.kind === 'lung' && s.nA === 1).length;
    const spec = stillSpec(state.rule, state.loss, nTumor, nLung, nLungLow);
    const keepOutEls = [];
    const sceneG = g(root, { class: 'lg-scene' });
    const labelLayer = g(root, { class: 'lg-labels', style: 'pointer-events:none' });
    if (state.mode === 'live' && (!sim || sim.M.name !== M.name)) sim = initSim(M);
    let chart, mTumor, mDmg, live = null;

    const still = state.mode === 'still' || !sim, target = state.mode === 'live' ? state.liveLoupe : spec.loupeTarget, live0 = (fieldG) => { live = buildLiveField(fieldG, M); };
    if (L.name === 'desktop') {
      const hdr = caps(root, 28, 30, 'Lung tissue with a tumor', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 250, y: 28, pr: 4.4, len: 4.8 });
      drawTissue(sceneG, M);
      const fieldG = g(sceneG, { class: 'fk-field' }), winG = g(sceneG, { class: 'fk-loupes' });
      let T = null;
      if (still) { T = drawStill(fieldG, M, spec); labelDesktop(labelLayer, T, spec); } else live0(fieldG);
      const winEls = drawDesktopCloseUp(winG, g(labelLayer, { class: 'lg-loupe-labels' }), target, spec, T?.source);

      chart = createChart(root, { x0: 84, x1: 500, y0: 566, y1: 632, titleX: 28, titleY: 544 });
      const x = 548, w = 276, y = 553;
      mTumor = slimBar(root, { x, y, w, role: 'plum', title: 'Tumor cells remaining' });
      mDmg = slimBar(root, { x: x + w + 24, y, w, role: 'brake', title: 'Healthy tissue damage' });
      const nt = lines(root, x, 588, [NOTE_BARS, ...F.wrap(spec.note, 88)], 'fk-note', { fill: INK.type2, lh: 24 });
      keepOutEls.push(hdr, mk, ...winEls, mTumor.grp, mDmg.grp, nt);

    } else if (L.name === 'tablet') {
      const hdr = caps(root, 20, 28, 'Lung tissue with a tumor', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 238, y: 26, gap: 80, pr: 4.2, len: 4.6 });
      drawTissue(sceneG, M);
      const fieldG = g(sceneG, { class: 'fk-field' });
      if (still) { F.sourceRing(fieldG, drawStill(fieldG, M, spec).source); labelUnder(labelLayer, M, spec); } else live0(fieldG);

      const capEl = caps(root, 20, 352, spec.capShort, { fill: INK.type2 }), boxG = g(sceneG), keyG = g(root, { class: 'lg-key' });
      drawBoxedCloseUp(boxG, keyG, { x: 20, y: 364, w: 300, h: 264, keyY: 652, chars: 38, target, spec });

      chart = createChart(root, { x0: 392, x1: 580, y0: 384, y1: 484, titleX: 344, titleY: 352 });
      const x = 344, w = 236;
      mTumor = slimBar(root, { x, y: 556, w, role: 'plum', title: 'Tumor cells remaining' });
      mDmg = slimBar(root, { x, y: 608, w, role: 'brake', title: 'Healthy tissue damage' });
      const nt = lines(root, x, 642, [NOTE_BARS, ...F.wrap(spec.note, 36)], 'fk-note', { fill: INK.type2, lh: 18 });
      keepOutEls.push(hdr, mk, capEl, keyG, chart.ck, mTumor.grp, mDmg.grp, nt);

    } else {
      // the header and the marker key keep to the left, clear of the stage's two tags
      const hdr = caps(root, 14, 24, 'Lung tissue', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 20, y: 46, gap: 80, pr: 4.0, len: 4.2 });
      drawTissue(sceneG, M);
      const fieldG = g(sceneG, { class: 'fk-field' });
      if (still) { F.sourceRing(fieldG, drawStill(fieldG, M, spec).source); labelUnder(labelLayer, M, spec); } else live0(fieldG);

      const capEl = caps(root, 14, 268, spec.capShort, { fill: INK.type2 }), boxG = g(sceneG), keyG = g(root, { class: 'lg-key' });
      drawBoxedCloseUp(boxG, keyG, { x: 14, y: 276, w: 300, h: 264, keyY: 564, chars: 44, target, spec });

      chart = createChart(root, { x0: 62, x1: 314, y0: 690, y1: 744, titleX: 14, titleY: 666, compact: true });
      const w = 142, y = 786;
      mTumor = slimBar(root, { x: 14, y, w, h: 8, role: 'plum', title: 'Tumor cells remaining', small: true });
      mDmg = slimBar(root, { x: 172, y, w, h: 8, role: 'brake', title: 'Healthy tissue damage', small: true });
      const nt = lines(root, 14, 814, [NOTE_BARS, ...F.wrap(spec.note, 50)], 'fk-note', { fill: INK.type2, lh: 15.5 });
      keepOutEls.push(hdr, mk, capEl, keyG, mTumor.grp, mDmg.grp, nt);
    }

    if (state.mode === 'still') {
      chart.setCurve(spec.curve, spec.tSnap, spec.turns);
      mTumor.set(spec.tumorVal);
      mDmg.set(spec.dmgVal);
    }
    V = { root, L, M, sceneG, keepOutEls, chart, mTumor, mDmg, live };
    if (state.mode === 'live' && live) syncLiveDOM();
  }

  // Initial state: still snapshot on mount (nothing moves on its own, §4 F; Play starts live sim)
  if (ctx.reducedMotion) markTriedAndMaybeUnlock();
  state.ended = true;

  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 10.4: lung tissue with a tumor, molecular contact close-up, and outcome chart' },
    draw,
    onLayout() {
      names.sync();
    },
  });

  // Ensure namer hides cleanly when page shrinks/focus shifts
  return {
    destroy() {
      loop.pause();
      fadeTw?.kill(); fadeTw = null;
      names.hide();
      footer.remove();
      hint.remove();
    },
  };
}
