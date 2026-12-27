// ch02-inflammation · Figure 2.2 "Anatomy of an inflammation", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 (owns the four signs and the adhesion cascade), §4 A, B, D, F and rules 1, 2, 6,
// 10, 12, 16, 17, 21, 22.
//
// One side-on section through skin that stays put for all nine steps: the epidermis's layers, a
// splinter and its bacteria, a resident macrophage and mast cell among collagen and fibroblasts, a
// free nerve ending, a lymph capillary (closed at its start, taking up fluid through flap junctions in
// its wall from step 4), and along the bottom, the largest thing in the picture, the blood path in
// order: a small artery with a muscle wall, capillaries, then a venule whose upper wall is a row of
// endothelial cells with real junctions. Each step makes one mechanism the subject, and a magnified
// view (a window at the section's right, under the skin, on wide stages; under the section on narrow ones) shows it as
// parts that fit or fail:
//   1 splinter     bacteria carried in; one divides in two
//   2 alarm        a bacterium docks in the macrophage's sensors (+): cytokines and a chemokine
//                  gradient, densest beside it; the mast cell releases histamine
//   3 redness/heat histamine and prostaglandins relax the small artery upstream: cut across, its
//                  muscle ring thins and its lumen widens 1.4×, about 4× the blood per second
//                  (illustrative); the venule fills
//   4 swelling     two junctions part: fluid and proteins pass a gap a red cell can't; the blood left
//                  behind stacks into rouleaux; collagen spreads, the skin bulges
//   5 pain         prostaglandins (from the macrophage) and bradykinin (cut from a leaked blood
//                  protein) sit in their receptors on a nerve ending: it fires; the signal runs to
//                  the spinal cord. From here the mast cell is spent (refilling takes days)
//   6 rolling      selectin bonds form in front of a neutrophil and break behind it, so it turns
//                  along the wall
//   7 stick, out   a wall chemokine in its receptor (+) opens integrins that reach ICAM-1; one
//                  folded double at its knee does not. In order: rolling, stopped, squeezing through a
//                  junction, out
//   8 pus          neutrophils engulf bacteria (a phagosome); most of the dead died by apoptosis;
//                  a monocyte arrives in the venule
//   9 resolution   the splinter is out, its track closed; no bacteria, no signals; macrophages
//                  hold dead neutrophils; the artery tightens, junctions close, the lymph
//                  capillary drains the fluid
// Blood never flows on its own (§4 F): its speed is the red cells' number and packing and the
// length of the flow arrow. The four signs light in an HTML strip above the stage. Captions are the
// draft's steps (content/drafts/02-innate.md). Hover, tap or keyboard names every part (F.namer).
//
// The scene is the kit's: skinSection, arteriole and arterySection, vesselWall (whose junctions open:
// open(j, w)), squeezingCell (set(k): the one neutrophil that is really pushed through the wall, on the
// step's own tween), lymphCapillary, the cells and the traced adhesion proteins. Drawn here, in the
// kit's hand: the capillary bed between artery and venule (a tube that splits round islands of tissue
// and joins again), the nerve ending, a seven-helix receptor, prostaglandin, the nerve's trace of
// spikes, and the splinter's closed track.
//
// The mount draws what stands there before step 1. The rest has its groups, places and names from the start and waits (later() in draw()): it
// is drawn in the browser's idle time, or when the stepper comes to a step that shows it. A step's changes are one tween (play()):
// there are hundreds of them, and a tween each would take GSAP longer to set up than the scene to draw.
import * as F from '../focus/index.js';

const ID = 'ch02-inflammation';
const { g, el, fx, INK, PAPER, PEN, mix, tone, ramp, polar, polyD } = F;
const MOVE = F.EASE.move;
const D2R = Math.PI / 180;
const N = 9;

const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 872 }, compact: { w: 328, h: 812 } };

const CLOCK = ['0 min', 'First minutes', 'First minutes', 'First hour', 'First hour', 'Hours', 'Hours', 'First day', 'Days'];
const PHASES = [
  { label: 'The alarm', short: 'Alarm', steps: [0, 1] },
  { label: 'The four signs', short: 'Four signs', steps: [2, 3, 4] },
  { label: 'Neutrophils arrive', short: 'Neutrophils', steps: [5, 6, 7] },
  { label: 'Resolution', short: 'Resolution', steps: [8] },
];
// the four signs: lit from the step their mechanism starts until the resolution
const SIGNS = [
  { label: 'Redness', icon: 'drop', from: 2, anchor: 'rbc' },
  { label: 'Heat', icon: 'thermometer', from: 2, anchor: 'rbc' },
  { label: 'Swelling', icon: 'swell', from: 3, anchor: 'lymph' },
  { label: 'Pain', icon: 'bolt', from: 4, anchor: 'linker' },
];
const SWELL_ICON = '<path d="M9.2 9.2L4.6 4.6M4.6 8.6v-4h4"/><path d="M14.8 9.2l4.6-4.6M15.4 4.6h4v4"/><path d="M9.2 14.8l-4.6 4.6M4.6 15.4v4h4"/><path d="M14.8 14.8l4.6 4.6M19.4 15.4v4h-4"/><circle cx="12" cy="12" r="2.7"/>';

// ------------------------------------------------------------------ inks (all from the palette)
const RB = ramp('rbc'), LY = ramp('lymph'), LK = ramp('linker'), EN = ramp('endothelium'), NE = ramp('neutrophil');
// the blood in the vessels, paler than the kit's own, so that the neutrophils and the wall lead in it
const LUMEN = mix(F.GROUND.blood, PAPER, 0.4);
// the receptors of the lining and of the neutrophil at molecular scale: each cell's hue, deep enough to lead
const own = (key) => { const c = F.cellSet(key).cyt; return F.T(mix(c.deep, c.core, 0.42), mix(c.deep, c.core, 0.8), mix(c.core, PEN, 0.3), mix(c.base, PAPER, 0.5)); };
const LINING = own('endothelium'), NEUT = (({ nuc }) => F.T(mix(nuc.base, PAPER, 0.22), nuc.deep, nuc.core, mix(nuc.base, PAPER, 0.72)))(F.cellSet('neutrophil'));
// the splinter once its bacteria are the story: the same wood at about half its strength, its edge and grain kept
const SPENT_WOOD = (({ lit, sh, line, ink, nucSh, wash }) => { const w = (c, k) => mix(mix(c, F.COLLAGEN.core, 0.5), PAPER, k); return { lit: w(lit, 0.57), sh: w(sh, 0.53), line: w(line, 0.3), ink: w(ink, 0.2), nucSh: w(nucSh, 0.5), wash: mix(w(lit, 0.57), PAPER, 0.7) }; })(tone('splinter', 'subject'));
// a prostaglandin's own ink, one in every step, whichever cell sends it
const PG = (({ nuc, ink }) => ({ fill: nuc, ink, text: tone('macrophage').text }))(tone('macrophage'));
const INKS = {
  fluid: { lit: mix(LY.mid, LY.body, 0.2), sh: mix(LY.mid, LY.rim, 0.3) },
  fluidText: F.textOn(LY.rim),
  peptide: F.T(mix(LY.mid, LY.rim, 0.12), mix(LY.mid, LY.rim, 0.45), LY.rim),
  nerveText: F.textOn(LK.rim),
  sensorText: F.textOn(F.MOL.sensor.core),
  lining: F.textOn(EN.rim),
  neut: F.textOn(NE.rim),
};

// ------------------------------------------------------------------ names (hover, tap, keyboard)
const NAMES = {
  skin: ['Skin (epidermis)', 'Flattened dead cells on top, living cells below, dividing at the base.'],
  skinFlushed: ['Skin (epidermis)', 'Red and warm over the site: more blood flows through the vessels beneath.'],
  splinter: ['Splinter', 'Millimeters long: hundreds of times the length of a cell.'],
  bacteria: ['Bacteria', 'Rods from soil and skin; some double every half hour.'],
  dividing: ['A dividing bacterium', 'Pinching in two: one becomes two.'],
  macrophage: ['Macrophage', 'A resident eater of microbes and debris; it raises the alarm.'],
  macrophage2: ['New macrophage', 'A monocyte from the blood that has become a macrophage.'],
  mast: ['Mast cell', 'Packed with granules of histamine, released within minutes.'],
  mastSpent: ['Mast cell, emptied', 'Its granules are spent; refilling takes days to weeks.'],
  track: ['Splinter track, closed', 'The splinter is out; the skin has closed over its path.'],
  fibroblast: ['Fibroblast', 'The cell that lays down collagen; it rebuilds the tissue.'],
  collagen: ['Collagen fibers', 'The tissue\'s strong protein mesh; fluid pushes it apart.'],
  nerve: ['Nerve ending', 'A pain-sensing fiber with free endings in the skin.'],
  artery: ['Small artery', 'Its muscle sets how much blood enters the area.'],
  capillary: ['Capillaries', 'Tubes one red cell wide, between artery and venule.'],
  venule: ['Venule', 'The small vein where white blood cells leave the blood.'],
  lining: ['Vessel lining (endothelium)', 'Flat cells joined at junctions that can part.'],
  rbc: ['Red blood cells', 'Too big for these leak gaps, and unable to pry junctions open as neutrophils do.'],
  neutrophil: ['Neutrophil', 'The first white blood cell to arrive; it eats bacteria.'],
  deadNeutrophil: ['Dead neutrophil', 'Most die by apoptosis, shrunk and broken up; in pus, many also burst.'],
  monocyte: ['Monocyte', 'Arrives after the neutrophils and becomes a macrophage.'],
  cytokine: ['Inflammatory cytokines', 'TNF, IL-1, IL-6. TNF and IL-1 make the vessel lining sticky; IL-6 acts farther away (fever).'],
  chemokine: ['Chemokines', 'Attracting signals from the macrophage: densest near it, thinner toward the vessel.'],
  histamine: ['Histamine', 'A small amine from the mast cell\'s granules.'],
  pg: ['Prostaglandins', 'Lipid messengers made at the site: they relax arteries and sensitize nerves.'],
  fluid: ['Leaked fluid', 'Plasma from the blood; it swells the tissue.'],
  protein: ['Blood proteins', 'Antibodies and complement, carried out with the fluid.'],
  bradykinin: ['Bradykinin', 'A short peptide cut from a leaked blood protein.'],
  selectin: ['Selectin', 'On the inflamed lining: grabs and lets go fast.'],
  psgl1: ['PSGL-1', 'The neutrophil\'s sugar-tipped rod that selectins grab.'],
  integrin: ['Integrin (LFA-1)', 'The neutrophil\'s grip: bent and idle until switched on.'],
  icam: ['ICAM-1', 'On the lining: what an open integrin grips.'],
  receptor: ['Chemokine receptor', 'Seven helices in the neutrophil\'s membrane.'],
  wallChemo: ['Chemokine on the wall', 'Held by a sugar chain on the lining.'],
  sensor: ['Sensor (pattern-recognition receptor)', 'Binds a molecule all such bacteria carry.'],
  lymph: ['Lymph capillary', 'Closed at its start; fluid enters by flap junctions in its wall.'],
  pus: ['Pus', 'Dead neutrophils and bacteria in the fluid.'],
  nerveRcpt: ['Receptors on the nerve ending', 'Each holds one messenger; together they make it fire more easily.'],
  spikes: ['Nerve signals', 'Electrical spikes, more of them now; they travel to the spinal cord.'],
  plasma: ['Plasma', 'The fluid part of blood, small enough to pass the gap.'],
  perSecond: ['Blood per second', 'Illustrative: about four times as much through the relaxed artery.'],
};
const NAME_FILL = {
  splinter: tone('splinter').text, bacteria: tone('bacteria').text, dividing: tone('bacteria').text, macrophage: tone('macrophage').text,
  sensor: INKS.sensorText, cytokine: tone('macrophage').text, chemokine: tone('macrophage').text, artery: INK.type, perSecond: tone('rbc').text,
  lining: INKS.lining, rbc: tone('rbc').text, plasma: INKS.fluidText, protein: tone('bCell').text, fluid: INKS.fluidText, nerve: INKS.nerveText,
  nerveRcpt: INKS.nerveText, pg: PG.text, bradykinin: INKS.fluidText, spikes: INK.type, neutrophil: INKS.neut, selectin: INKS.lining,
  psgl1: INKS.neut, icam: INKS.lining, integrin: INKS.neut, receptor: INKS.neut, wallChemo: tone('macrophage').text,
  deadNeutrophil: INKS.neut, pus: INKS.neut, fibroblast: tone('fibroblast').text, mast: tone('mast').text, mastSpent: tone('mast').text,
  lymph: INKS.fluidText, track: tone('healthy').text,
};
const ORDER = [
  ['splinter', 'bacteria', 'dividing', 'skin', 'venule'],
  ['macrophage', 'sensor', 'cytokine', 'chemokine', 'mast', 'histamine', 'bacteria'],
  ['artery', 'histamine', 'pg', 'venule', 'rbc', 'mast'],
  ['lining', 'fluid', 'protein', 'rbc', 'lymph', 'collagen', 'skin'],
  ['nerve', 'pg', 'bradykinin', 'macrophage', 'fluid', 'mastSpent'],
  ['neutrophil', 'selectin', 'psgl1', 'lining', 'rbc'],
  ['neutrophil', 'wallChemo', 'receptor', 'integrin', 'icam', 'lining'],
  ['neutrophil', 'deadNeutrophil', 'pus', 'bacteria', 'monocyte', 'chemokine'],
  ['macrophage', 'macrophage2', 'deadNeutrophil', 'lymph', 'track', 'artery', 'fibroblast'],
];

// ================================================================== local parts
const at0 = (x, y, a = 0) => ({ transform: `translate(${fx(x)} ${fx(y)})${a ? ` rotate(${fx(a)})` : ''}` });
const smooth = (t) => { const q = Math.min(1, Math.max(0, t)); return q * q * (3 - 2 * q); };

const fine = (v) => Math.round(v * 1e4) / 1e4;
/** from string a to string b, alike but for their numbers: (k) → the string k of the way (0: a, 1: b, and beyond them a little when it overshoots) */
function between(a, b) {
  const num = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
  let parts = null, from, to;
  return (k) => {
    if (k === 0 || k === 1) return k ? b : a;
    if (!parts) { parts = b.split(num); from = a.match(num).map(Number); to = b.match(num).map(Number); }
    let d = parts[0];
    for (let i = 0; i < to.length; i++) d += fine(from[i] + (to[i] - from[i]) * k) + parts[i + 1];
    return d;
  };
}
/**
 * One tween for all of a step's changes: items [{ at, dur (s), ease, set(k) }], k the eased share of the way (0 at its start, 1 at its end); last: s,
 * the least it takes. The stepper plays each step through once and back when it builds its timeline, for GSAP to read the
 * start values: here there is nothing to read, so that pass is left out.
 */
function play(tl, items, last) {
  const total = Math.max(last, ...items.map((q) => q.at + q.dur));
  let now = 0, primed = 0;
  const time = { get t() { return now; }, set t(t) {
    now = t;
    if (primed < 2) { if (primed ? t <= 0 : t > 0) primed++; return; }
    for (const q of items) {
      const p = t <= q.at ? 0 : t >= q.at + q.dur - 1e-6 ? 1 : (t - q.at) / q.dur;
      if (p !== q.p) { q.p = p; q.set(p === 1 ? 1 : p && q.ease(p)); }
    }
  } };
  for (const q of items) q.p = 0;
  tl.to(time, { t: total, duration: total, ease: 'none' }, 0);
}
/** a value read the first time it is asked for */
const once = (make) => { let v; return () => (v ??= make()); };

/**
 * The skin, flat and swollen: one kit skinSection whose paths go from one outline to the other (the same points in both): v, 0 flat,
 * 1 swollen, which a step tweens; and over its living layers the flush, a wash of the red cells' colour fading out from the
 * site. The swollen one is drawn, read and taken away when it is first asked for (ready()).
 */
function skinOf(p, S, x0, x1) {
  const opts = { x0, x1, y: S.y, th: S.th, cell: S.cell, rete: S.rete, dermis: 0, seed: 4 };
  const bump = (x) => -S.A * Math.exp(-Math.pow((x - S.bx) / S.bs, 2));
  const grp = g(p, { class: 'inf-skin' });
  const A = F.skinSection(grp, opts), paths = [...A.grp.querySelectorAll('path')];
  const half = S.bs * 2.5, id = F.uid(p, 'flush'), gr = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: S.bx - half, y1: 0, x2: S.bx + half, y2: 0 }, grp);
  for (const [o, a] of [[0, 0], [0.24, 0.16], [0.5, 0.62], [0.76, 0.16], [1, 0]]) el('stop', { offset: o, 'stop-color': RB.body, 'stop-opacity': a }, gr);
  const xs = [];
  for (let x = Math.max(x0, S.bx - half); x <= Math.min(x1, S.bx + half); x += 6) xs.push(x);
  const dOf = (K) => polyD([...xs.map((x) => [x, K.yC(x)]), ...xs.slice().reverse().map((x) => [x, K.yJ(x)])], true);
  const flush = el('path', { d: dOf(A), fill: `url(#${id})`, class: 'fk-ground' }, grp);
  const ways = once(() => {
    const tmp = g(p), B = F.skinSection(tmp, { ...opts, surface: bump }), pb = [...B.grp.querySelectorAll('path')], out = [];
    paths.forEach((node, i) => { const d0 = node.getAttribute('d'), d1 = pb[i]?.getAttribute('d'); if (d1 && d1 !== d0) out.push([node, between(d0, d1)]); });
    out.push([flush, between(flush.getAttribute('d'), dOf(B))]);
    tmp.remove();
    return out;
  });
  let v = 0;
  return { grp, flush, yS: A.yS, yJ: A.yJ, ready: ways, get v() { return v; }, set v(k) { if (k === v) return; v = k; for (const [node, way] of ways()) node.setAttribute('d', way(k)); } };
}

/** a band of wall between two rows of points (the lumen's side, the tissue's), as one closed outline */
const bandD = (inner, outer) => polyD([...inner, ...outer.slice().reverse()], true);
/**
 * The capillaries between the small artery (its lumen's half-width ra, at x0) and the venule (h, at x1): three tubes one
 * red cell wide (w), round two islands of tissue, their walls tk thick. Its outer walls follow the artery and the venule as these widen:
 * at(ra, h) gives their paths at one width, for a tween.
 */
function capillaryBed(p, { x0, x1, y, w, spread, tk, th, thL, ra, h }) {
  const grp = g(p, { class: 'inf-capillary' }), t = tone('endothelium', 'context'), N = 26, u = (i) => i / N, X = (v) => x0 + (x1 - x0) * v;
  // how far the outer tubes' middles lie from the axis: together at the artery, spread, together again at the venule
  const off = (v) => spread * Math.pow(Math.sin(Math.PI * (0.05 + 0.86 * v)), 0.85);
  const side = (sg, ra2, h2) => {
    const inn = [], out = [];
    for (let i = 0; i <= N; i++) {
      const v = u(i), a = 1 - smooth(v / 0.3), b = smooth((v - 0.66) / 0.34), mid = off(v) + w / 2, r = mid + (ra2 - mid) * a + (h2 - mid) * b, tw = tk * (1 - b) + (sg < 0 ? th : thL) * b;
      inn.push([X(v), y + sg * r]); out.push([X(v), y + sg * (r + tw)]);
    }
    return { inn, out };
  };
  const at = (ra2, h2) => { const a = side(-1, ra2, h2), b = side(1, ra2, h2); return { lumen: bandD(a.inn, b.inn), top: bandD(a.inn, a.out), bot: bandD(b.inn, b.out) }; };
  const D = at(ra, h), els = {};
  els.lumen = el('path', { d: D.lumen, fill: LUMEN, class: 'fk-ground' }, grp);
  for (const k of ['top', 'bot']) els[k] = el('path', { d: D[k], fill: t.lit, stroke: t.ink, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, grp);
  for (const sg of [-1, 1]) {
    const a = [], b = [];
    for (let i = 0; i <= N; i++) { const v = u(i), far = off(v) - w / 2, near = w / 2; if (far - near > 1.5 && X(v) < x1 - 7) { a.push([X(v), y + sg * far]); b.push([X(v), y + sg * near]); } }
    if (a.length < 4) continue;
    const ring = [...a, ...b.reverse()], d = F.I.toD(F.I.spline(ring.filter((_, i) => i % 2 === 0), true, 0.5), 1);
    el('path', { d, fill: PAPER, stroke: t.ink, 'stroke-width': fx(2 * tk + 1.4), 'stroke-linejoin': 'round' }, grp);
    el('path', { d, fill: PAPER, stroke: t.lit, 'stroke-width': fx(2 * tk - 0.6), 'stroke-linejoin': 'round' }, grp);
    el('path', { d, fill: PAPER, stroke: t.ink, 'stroke-width': 1, 'stroke-linejoin': 'round' }, grp);
    // a flat nucleus in the wall, where the island is fullest
    const [nx, ny] = [X(0.4), y + sg * (off(0.4) - w / 2 + tk * 0.45)];
    el('path', { d: F.ellipseD(nx, ny, tk * 1.7, tk * 0.46), fill: t.nuc, stroke: mix(t.ink, t.line, 0.6), 'stroke-width': 0.6 }, grp);
  }
  return { grp, els, at, tube: (k, v) => { const e = 0.02, y1 = (q) => y + k * off(q); return [X(v), y1(v), Math.atan2(y1(v + e) - y1(v - e), X(v + e) - X(v - e)) / D2R]; } };
}

/** a rope of changing width along points: ink under, colour over (w: [start, end] px) */
function rope(p, pts, w, t, { lw = 1 } = {}) {
  const ch = F.I.spline(pts, false, 0.5), d = (k) => F.I.stroke(ch, w[0] + k, w[1] + k, null, 1);
  el('path', { d: d(0), fill: t.ink, stroke: t.ink, 'stroke-width': 2 * lw, 'stroke-linejoin': 'round', class: 'fk-pen' }, p);
  return () => el('path', { d: d(0), fill: t.lit, stroke: t.lit, 'stroke-width': 0.4 }, p);
}
/**
 * A free nerve ending in the tissue: a bare fibre, thinning as it climbs, that gives off twigs of unlike length under the
 * skin, each tapering and a little swollen on its way and at its tip (varicosities, where it senses). twigs: each a course of points from the
 * fibre to its tip
 */
function nerveEnding(p, { trunk, twigs, w = 4.4, emph = 'context' }) {
  const quiet = emph !== 'subject', t0 = tone('linker', emph), t = quiet ? { ...t0, lit: mix(t0.lit, PAPER, 0.42), ink: mix(t0.ink, PAPER, 0.1) } : t0;
  const grp = g(p, { class: 'inf-nerve' }), c = F.spline([...trunk.slice().reverse()], 80), over = [], lw = emph === 'subject' ? 1.1 : 0.8;
  over.push(rope(grp, c.pts.filter((_, i) => i % 8 === 0).map(([x, y]) => [x, y]), [w * 1.25, w * 0.8], t, { lw }));
  for (const tw of twigs) over.push(rope(grp, tw, [w * 0.74, w * 0.26], t, { lw }));
  const beads = twigs.flatMap((tw, i) => { const s = F.spline(tw, 16); return [[...s.at(1).slice(0, 2), w * 0.4], [...s.at(0.5 + 0.1 * (i % 2)).slice(0, 2), w * 0.4]]; });
  for (const [x, y, r] of beads) el('circle', { cx: fx(x), cy: fx(y), r: fx(r + lw), fill: t.ink, class: 'fk-pen' }, grp);
  for (const f of over) f();
  for (const [x, y, r] of beads) el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: t.lit }, grp);
  return { grp, c };
}

/**
 * Prostaglandin, a lipid messenger: a ring of five carbons and the two chains that trail from it side by side, a
 * hairpin. s = 1: about 13 px long. Its ring leads: ang is the way its chains trail.
 */
function prostaglandin(p, { x, y, s = 1, ang = 0 }) {
  const { fill, ink } = PG, grp = g(p, { class: 'inf-pg', ...at0(x, y, ang) }), r = 2.9 * s;
  const ring = Array.from({ length: 5 }, (_, i) => polar(0, 0, r, 180 + i * 72));
  const tail = (q, L) => F.I.toD(F.I.spline([[r * 0.4, q * 1.5 * s], [r + 1.6 * s, q * 2.5 * s], [r + 3.6 * s, q * 1.7 * s], [r + 5.6 * s, q * 2.6 * s], [r + L * s, q * 2 * s]], false, 0.5), 1);
  const d = tail(-1, 8.4) + tail(1, 7.2), rd = F.roundedD(ring, r * 0.3), pen = Math.max(0.6, 0.42 * s), w = 1.25 * s;
  const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { ...a, d, stroke: ink, 'stroke-width': fx(w + 2 * pen) }, grp);
  el('path', { d: rd, fill: ink, stroke: ink, 'stroke-width': fx(2 * pen), 'stroke-linejoin': 'round' }, grp);
  el('path', { ...a, d, stroke: fill, 'stroke-width': fx(w) }, grp);
  el('path', { d: rd, fill }, grp);
  return grp;
}
/** bradykinin: a peptide of nine amino acids, in the blue of the blood plasma it is cut from; n beads of radius r,
 *  about (x, y) or along a course of points */
function bradykinin(p, { x = 0, y = 0, ang = 0, r = 1.8, n = 9, bow = 0.16, along = null }) {
  const L = (n - 1) * r * 2.05, pts = along || Array.from({ length: 7 }, (_, i) => { const u = i / 6 - 0.5, a = ang * D2R, v = (4 * u * u - 0.5) * L * bow + Math.sin(i * 2.1) * r * 0.5; return [x + u * L * Math.cos(a) - v * Math.sin(a), y + u * L * Math.sin(a) + v * Math.cos(a)]; });
  const grp = g(p, { class: 'inf-bk' });
  F.beadChain(grp, { along: pts, n, r, role: INKS.peptide });
  return grp;
}
/**
 * A seven-helix receptor (the chemokine receptor, the prostaglandin's, bradykinin's): seven rods through the membrane, three
 * behind and four before them, leaning in a bundle, with the pocket between their outer ends. Drawn upright from the
 * membrane's outer face (y = 0), then turned: ang is the way out of the cell. seat: a group between the two rows,
 * where a messenger is drawn, in the same upright frame about its own mouth (0, 0).
 */
function sevenHelix(p, { x, y, th, ang = -90, w = th * 1.7, set = NEUT, emph = 'subject' }) {
  const rot = ang + 90, grp = g(p, { class: 'inf-receptor', ...at0(x, y, rot) }), c = F.quiet(set, emph), ink = F.inkAt(emph), d0 = w / 5.2;
  const rod = (q, u, lean, top, foot, back) => {
    const a = [u * w - lean * w, -top * th], b = [u * w + lean * w * 0.6, th * (1 + foot)], m = [(a[0] + b[0]) / 2 + d0 * 0.16 * (u < 0 ? -1 : 1), (a[1] + b[1]) / 2];
    const ch = F.I.spline([a, m, b], false, 0.5), base = back ? mix(c.base, c.deep, 0.75) : mix(c.base, c.paper, 0.12), h = d0 / 2;
    el('path', { d: F.I.toD(ch, 1), fill: 'none', stroke: ink, 'stroke-width': fx(d0 + 1.9), 'stroke-linecap': 'round' }, q);
    el('path', { d: F.I.toD(ch, 1), fill: 'none', stroke: base, 'stroke-width': fx(d0), 'stroke-linecap': 'round' }, q);
    if (d0 < 4) return;
    // the helix's turns: short slanted lines across the rod
    let turns = '';
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / (d0 * 0.72)), k = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let i = 0; i <= n; i++) { const v = i / n, px = a[0] + (b[0] - a[0]) * v + (m[0] - (a[0] + b[0]) / 2) * 4 * v * (1 - v), py = a[1] + (b[1] - a[1]) * v; turns += `M${fx(px - k[1] * -h * 0.86 - k[0] * h * 0.3)},${fx(py - k[0] * h * 0.86 - k[1] * h * 0.3)}L${fx(px + k[1] * -h * 0.86 + k[0] * h * 0.3)},${fx(py + k[0] * h * 0.86 + k[1] * h * 0.3)}`; }
    el('path', { d: turns, fill: 'none', stroke: mix(c.deep, c.core, back ? 0.8 : 0.5), 'stroke-width': fx(Math.max(0.6, d0 * 0.11)), 'stroke-linecap': 'round' }, q);
  };
  const back = g(grp), seat = g(grp, at0(0, -th * 0.2)), front = g(grp);
  rod(back, -0.3, -0.03, 0.42, 0.12, true); rod(back, 0.3, 0.03, 0.5, 0.2, true); rod(back, 0, 0.01, 0.34, 0.3, true);
  rod(front, -0.46, 0.05, 0.36, 0.3); rod(front, 0.47, -0.05, 0.3, 0.16); rod(front, -0.15, -0.045, 0.12, 0.24); rod(front, 0.17, 0.045, 0.1, 0.34);
  return { grp, seat, front, mouth: polar(x, y, th * 0.45, ang) };
}

/** a round cell's nucleus turned deg about the cell's middle: the cell rolls, and the light on its body stays */
const turned = (cell, deg = 0) => { const n = cell.grp.querySelector('.fk-nucleus'); n?.setAttribute('transform', `${n.getAttribute('transform') || ''} rotate(${fx(deg)})`); return cell; };
/** a neutrophil that has eaten: the kit's, with a bacterium shut in a phagosome */
function eatingNeutrophil(p, { x, y, r, seed = 3, emph = 'subject', at = 40, off = 0.46, cup = null }) {
  const grp = g(p, { class: 'inf-eating' }), n = F.neutrophil(grp, { x, y, r, seed, emph, cup });
  const [px, py] = polar(x, y, r * off, at);
  F.phagosome(grp, { x: px, y: py, r: r * 0.42, host: 'neutrophil', holds: 'bacterium', ang: at + 70, emph, cargo: emph });
  return { ...n, grp };
}
/** a mast cell whose granules are spent, all but a few: the kit's cell, emptied, so that it lies exactly on the full one */
function spentMast(p, { x, y, r, emph = 'faint' }) {
  const m = F.mastCell(p, { x, y, r, release: 0, emph });
  m.grp.querySelectorAll('.fk-granules').forEach((q) => q.remove());
  for (const [a, d, q] of [[112, 0.68, 0.075], [138, 0.74, 0.055], [128, 0.52, 0.05]]) { const [gx, gy] = polar(x, y, r * d, a); F.dot(m.grp, gx, gy, Math.max(1.1, r * q), 'granM'); }
  return m;
}

// ================================================================== geometry
// Desktop: one wide section, the venule along its lower third, and a window at its right, between skin and venule. Tablet and phone:
// the section on top and the window under it, the phone's arrangement spread to the tablet's width. In every one the
// blood vessel is the largest thing there, for the story's main event happens in its wall. Sizes keep the real order
// (a neutrophil 1.7 × a red cell, a macrophage 1.5 × a neutrophil, bacteria far smaller).
function wide() {
  const W = 1152, H = 660;
  const ven = { x0: 280, x1: W + 8, y: 540, h0: 55, h1: 76, th: 19, thL: 13, step: 98 };
  const rN = 32, face = ven.y - ven.h1;
  return {
    name: 'desktop', W, H, wide: true, k: 1,
    clock: [16, 34],
    skin: { y: 62, th: 52, A: 18, bx: 470, bs: 170, cell: 19, rete: { amp: 4.5, period: 122 } },
    spl: { tip: [414, 218], ang: 51, len: 430, w: 52, slide: 150 },
    bact: { cx: 444, cy: 250, rx: 54, ry: 30, len: 14, w: 6.4 },
    rN, rR: 18.6, roll: face + 7 + rN,
    mac: [626, 260, 47], mac2: [440, 306, 43],
    mast: [112, 326, 31],
    fibro: [[734, 224, 78, 15, -10], [70, 158, 74, 14, 10]],
    coll: [[6, 134, 214, 150, 3, 0], [654, 150, 800, 158, 3, 0], [688, 304, 800, 294, 4, 1], [196, 286, 330, 296, 3, 1]],
    nerve: {
      twigs: [[[560, 180], [562, 163], [574, 146], [589, 127]], [[560, 180], [553, 166], [546, 154], [546, 139]], [[557, 210], [546, 200], [532, 194], [524, 181]]],
      at: [558, 158, 42], bk: [[528, 146, 62], [508, 168, 34]], pg: [[626, 193, 62], [599, 169, 40], [636, 159, 48], [608, 140, 22]],
      trunk: [[560, 180], [556, 214], [536, 292], [474, 356], [350, 396], [180, 409], [-8, 412]], w: 3.6,
    },
    art: { x1: 106, y: ven.y, rest: [19, 21], open: [27, 13], cell: 22 },
    bed: { w: 26, spread: 60, tk: 4 },
    ven, leaks: [378, 574], exit: 672, gapW: 12, exitW: 17,
    lymph: [[270, 228], [200, 224], [96, 212], [-14, 200]], lymphW: 38, lymphFlaps: [{ t: 0.14, side: 1 }, { t: 0.34, side: 1 }],
    flow: { x: 1010, y: ven.y + 4, yd: ven.y + 4, len: [58, 98, 32] },
    // q: each one's own size, a share of rN; turn: how far its nucleus has come round (it rolls)
    actors: [
      { id: 'p1', q: 1.02, turn: 70, poses: { 0: [752, ven.y + 18, 'roundC'], to: 4 } },
      { id: 'p2', q: 0.95, turn: -60, poses: { 0: [1098, ven.y - 22, 'roundC'], to: 4 } },
      { id: 'A', q: 0.96, turn: 20, poses: { 5: [334, 'roll', 'round'], 6: [352, 'roll', 'round'] } },
      { id: 'B', q: 1.03, turn: 128, poses: { 5: [470, 'roll', 'round'], 6: [498, 'wall', 'flat'], 7: [590, 366, 'crawl', -130] } },
      { id: 'C', q: 0.98, turn: -96, poses: { 5: [664, 'roll', 'round'] } },
      { id: 'D', q: 1.05, turn: 196, poses: { 5: [782, 'roll', 'round'] } },
      { id: 'O', q: 1.02, poses: { 6: [560, 360, 'crawl', -124] } },
      { id: 'J', poses: { 7: [516, 238, 'eat', 215] } },
      { id: 'H', q: 1.05, poses: { 7: [384, 264, 'eat', -15] } },
      { id: 'E', poses: { 7: [508, 314, 'dead'], 8: [512, 256, 'deadM'] } },
      { id: 'F', q: 1.05, poses: { 7: [414, 322, 'dead'] } },
      { id: 'G', poses: { 7: [460, 306, 'deadS'], 8: [412, 368, 'deadS'] } },
      { id: 'K', q: 0.94, poses: { 7: [462, 346, 'dead'] } },
      { id: 'M', poses: { 7: [430, face + 43, 'mono'] } },
    ],
    pus: [400, 322],
    view: { x: 808, y: 122, w: 328, h: 312, z: 0.94, band: 22 },
    src: [[440, 244, 46], [577, 270, 31], [52, ven.y, 40], [574, face - 9, 28], [562, 148, 38], [470, face + 16, 26, [[808, 326], [808, 434]]], [525, face + 5, 22, [[808, 326], [808, 434]]], [516, 238, 41], [626, 260, 58]],
  };
}
function tall(W) {
  const ph = W < 400, sx = W / 328, sy = ph ? 1 : 1.07, k = ph ? 1 : 1.2;
  const P = (x, y) => [x * sx, y * sy], X = (x) => x * sx, Y = (y) => y * sy;
  const H = ph ? 812 : 872;
  const ven = { x0: X(114), x1: W + 6, y: Y(356), h0: 36 * k, h1: 50 * k, th: 13 * k, thL: 9 * k, step: X(56) };
  const rN = 20 * k, face = ven.y - ven.h1, exit = X(278), Q = (x, y) => (list) => list.map(([a, b]) => [X(x) + a * k, Y(y) + b * k]), top = Q(196, ph ? 134 : 137), vy = ph ? 446 : 488;
  return {
    name: ph ? 'compact' : 'tablet', W, H, wide: false, k,
    clock: [12, 26],
    skin: { y: Y(66), th: 30 * k, A: 8 * k, bx: X(150), bs: X(90), cell: 12.5 * k, rete: { amp: 2.6 * k, period: 84 * k } },
    spl: { tip: P(114, 148), ang: ph ? 42 : 27, len: 230 * sx, w: 29 * k, slide: 90 * k },
    bact: { cx: X(138), cy: Y(170), rx: X(30), ry: 19 * k, len: 9.4 * k, w: 4.4 * k },
    rN, rR: 11.8 * k, roll: face + 6 * k + rN,
    mac: [...P(244, 176), 29 * k], mac2: [...P(134, 214), 26 * k],
    mast: [...P(33, 222), 19 * k],
    fibro: [[...P(300, 144), 44 * k, 9 * k, -14]],
    coll: [[...P(2, 112), ...P(70, 120), 3, 0], [...P(268, 236), ...P(326, 230), 3, 1]],
    nerve: {
      twigs: [top([[0, 0], [1.5, -11], [8, -19], [15, -28]]), top([[0, 0], [-4, -8], [-8, -14], [-7, -22]]), Q(194, 155)([[0, 0], [-7, -5], [-14, -9], [-17, -17]])],
      at: [...top([[0, -12]])[0], 24 * k], bk: ph ? [[178, 116, 66], [161, 138, 14]] : [[334, 124, 66], [314, 149, 14]], pg: ph ? [[231, 133, 48], [212, 127, 76]] : [[411, 151, 30], [393, 137, 15], [401, 170, 45], [381, 156, 30]],
      trunk: [P(196, 134), P(194, 155), P(184, 200), P(146, 238), P(80, 254), P(-6, 258)], w: 3.4 * k,
    },
    art: { x1: X(56), y: ven.y, rest: [12 * k, 13 * k], open: [17 * k, 8 * k], cell: 16.5 * k },
    bed: { w: 16 * k, spread: 34 * k, tk: 3 * k },
    ven, leaks: [X(170), X(226)], exit, gapW: 9 * k, exitW: 12 * k,
    lymph: [P(84, 184), P(60, 183), P(22, 177), P(-10, 172)], lymphW: 25 * k, lymphFlaps: [{ t: 0.2, side: 1 }, { t: 0.52, side: 1 }],
    flow: { x: W - 27 * k, y: ven.y + 18 * k, yd: ven.y + 38 * k, len: [28 * k, 44 * k, 16 * k] },
    actors: [
      { id: 'p1', poses: { 0: [X(246), ven.y + 10 * k, 'roundC'], 1: [X(246), ven.y + 10 * k, 'roundC'], 2: [X(246), ven.y + 10 * k, 'roundC'], 3: [X(ph ? 246 : 282), ven.y + (ph ? 10 : 4) * k, 'roundC'], to: 4 } },
      { id: 'A', q: 0.97, turn: 20, poses: { 5: [X(139), 'roll', 'round'], 6: [X(140), 'roll', 'round'] } },
      { id: 'B', q: 1.03, turn: 128, poses: { 5: [X(200), 'roll', 'round'], 6: [X(203), 'wall', 'flat'], 7: [...P(214, 238), 'crawl', -135] } },
      { id: 'C', q: 1, turn: -96, poses: { 5: [exit, 'roll', 'round'] } },
      { id: 'O', poses: { 6: [...P(204, 236), 'crawl', -126] } },
      { id: 'J', poses: { 7: [...P(178, 166), 'eat', 215] } },
      { id: 'H', q: 1.05, poses: { 7: [...P(102, 180), 'eat', -15] } },
      { id: 'E', poses: { 7: [...P(160, 204), 'dead'], 8: [...P(176, 184), 'deadM'] } },
      { id: 'F', q: 1.06, poses: { 7: [...P(120, 214), 'dead'] } },
      { id: 'M', poses: { 7: [X(194), face + 28 * k, 'mono'] } },
    ],
    pus: P(120, 214),
    view: ph ? { x: 0, y: vy, w: W, h: 354, z: 1, band: 26 } : { x: (W - 480) / 2, y: vy, w: 480, h: 372, z: 1.12, band: 26 },
    src: [ph ? [...P(134, 166), 30] : [...P(138, 169), 57], [X(244) - 31 * k, Y(183), 21 * k], [X(28), ven.y, 27 * k], [X(226), face - 6 * k, 19 * k], [...top([[0, -13]])[0], 24 * k], [X(200), face + 10 * k, 18 * k], [X(203) + 13 * k, face + 4 * k, 15 * k, ph ? [[130, vy], [243, vy]] : [[200, vy], [490, vy]]], [...P(178, 166), 25 * k], [...P(244, 176), 37 * k]],
  };
}

// ================================================================== the magnified views (local units)
// Each draws into p round (0, 0), inside x ±160 and y ±112 (a wall runs on to ±X, past the window's sides), in a window at least 328 × 330 at that size (G.view.z scales
// it: the desktop's, at the section's right between the skin and the venule, is lower), and returns its labels: at (the leader's target), name, gloss, fill
// and a slot in the window's top or bottom band (tl, tr, bl, br), or a fixed place [x, y, anchor] (local units) for
// titles and readouts.
function viewDivide(p, R) {
  const ang = 51, tip = [-40, -22], L = 330, [cx, cy] = polar(...tip, -L / 2, ang);
  F.splinter(R(p, 'splinter'), { x: cx, y: cy, len: L, w: 104, ang, emph: 'subject' });
  const bg = R(p, 'bacteria');
  const B = (x, y, a, seed, flagella = 0, len = 44) => F.bacterium(bg, { x, y, len, w: 18, ang: a, flagella, emph: 'subject', seed });
  B(-66, -26, 58, 3, 0, 40); B(-6, -4, 24, 4); B(34, -46, -38, 6, 1); B(112, -52, 12, 5); B(-34, 44, -64, 8, 1); B(-112, 66, 18, 7); B(98, 14, 64, 2);
  F.bacterium(R(p, 'dividing'), { x: 58, y: 84, len: 88, w: 20, ang: -14, state: 'dividing', emph: 'subject', seed: 4 });
  return [
    { at: [112, -52], name: 'Bacteria', gloss: ['carried in on the splinter'], fill: tone('bacteria').text, slot: 'tr' },
    { at: [62, 91], name: 'Dividing', gloss: ['one cell becomes two'], fill: tone('bacteria').text, slot: 'br' },
  ];
}
function viewSense(p, R) {
  // the macrophage's edge is pressed flat against its prey: three sensors stand on it side by side, each with its two
  // horseshoes closed on the bacterium's wall
  const n = 203, d = 58, cx = 80, cy = 36, k = 0.68, bw = 42;
  const m = F.macrophage(R(p, 'macrophage'), { x: cx, y: cy, r: 86, emph: 'subject', seed: 4, flat: { ang: n, d }, nucleus: { at: [0.24, 0.2] } });
  const [fx0, fy0] = polar(cx, cy, d + 1, n), reach = 50 * k;
  const [bx, by] = polar(fx0, fy0, reach + bw / 2 - 3, n);
  F.bacterium(R(p, 'bacteria'), { x: bx, y: by, len: 158, w: bw, ang: n + 90, flagella: 0, emph: 'context', seed: 5 });
  const sg = R(p, 'sensor', { pad: 6 }), feet = [-42, 0, 42].map((o) => polar(fx0, fy0, o, n + 90));
  for (const [x, y] of feet) F.tlr(sg, { x, y, ang: n + 90, k, th: 5, prof: 'flagellin' });
  const [qx, qy] = polar(fx0, fy0, -24, n);
  F.chip(p, { x: qx, y: qy, r: 11, sign: 1, state: 'on' });
  const cg = R(p, 'cytokine', { pad: 6 }), kg = R(p, 'chemokine', { pad: 6 });
  for (const [x, y] of [[62, -66], [96, -64], [80, -88], [122, -82], [140, -58], [106, -104], [146, -106]]) F.cytokine(cg, { x, y, r: 5.4, from: 'macrophage' });
  for (const [x, y] of [[36, -78], [50, -98], [18, -92], [28, -110], [-4, -98], [70, -112], [-18, -112]]) F.cytokine(kg, { x, y, r: 3.2, from: 'macrophage' });
  return [
    { at: polar(...polar(...feet[0], reach * 0.66, n), 12, n - 90), name: 'Sensors grip it', gloss: ['pattern-recognition receptors'], fill: INKS.sensorText, slot: 'bl' },
    { at: [106, -104], name: 'Cytokines, chemokines', gloss: ['begin to pour out within the hour'], fill: tone('macrophage').text, slot: 'tr' },
    { at: m.edge(72, -4).slice(0, 2), name: 'Macrophage', gloss: [], fill: tone('macrophage').text, slot: 'br' },
  ];
}
function viewArtery(p, R) {
  F.arterySection(R(p, 'artery'), { x: -80, y: -46, r: 25, th: 24, rbc: [[-0.1, 0.05]], emph: 'context', seed: 2 });
  F.arterySection(R(p, 'artery'), { x: 78, y: -46, r: 35, th: 15, rbc: [[-0.42, -0.34], [0.42, -0.12], [-0.12, 0.44]], emph: 'subject', seed: 2 });
  F.arrow(p, [[-22, -46], [18, -46]], { color: INK.type2 });
  // blood per second through each: a count of red cells (flow rises with the radius to the fourth power)
  const row = (x0, n, emph) => { const rg = R(p, 'perSecond'); for (let i = 0; i < n; i++) F.redBloodCell(rg, { x: x0 + i * 20, y: 48, r: 8.4, view: 'face', emph }); };
  row(-80, 1, 'context');
  row(78 - 30, 4, 'subject');
  return [
    { name: 'At rest', caps: true, fill: INK.type2, fixed: [-80, 24, 'middle'] },
    { name: 'Relaxed', caps: true, fill: INK.type, fixed: [78, 24, 'middle'] },
    { name: 'Small artery, cut across', caps: true, fill: INK.type2, slot: 'tc' },
    { name: '1.4× wider, about 4× the blood', gloss: ['red cells per second: flow rises', 'with the radius to the fourth power'], note: 'Illustrative', fill: tone('rbc').text, fixed: [0, 88, 'middle'] },
  ];
}
function viewGap(p, R, X) {
  const y = 6, th = 34, gw = 30, face = y + th / 2;
  el('rect', { x: -220, y, width: 440, height: 240, fill: LUMEN, class: 'fk-ground' }, p);
  F.vesselWall(R(p, 'lining'), { x0: -X, x1: X, y, th, side: 1, cell: X, j0: 0, gaps: [{ at: 0, w: gw }], emph: 'subject', seed: 3 });
  F.redBloodCell(R(p, 'rbc'), { x: 4, y: face + 37, r: 46, view: 'tilt', lie: 0.62, ang: -7, emph: 'subject' });
  F.verdictMark(p, { x: 72, y: face + 30, kind: 'no', s: 12 });
  const q = F.rng(31), fg = R(p, 'plasma', { pad: 4 }), yg = R(p, 'protein', { pad: 4 });
  // the plasma: thick below, one stream through the gap, a plume above it
  for (const [x, yy] of [[-74, 58], [-98, 84], [-60, 98], [72, 92], [106, 62], [128, 94], [-126, 104], [4, 108], [40, 112], [-140, 72]]) F.dot(fg, x, yy, 3.4, INKS.fluid);
  for (let i = 0; i < 46; i++) { const u = Math.pow(q(), 0.7), v = (q() - 0.5) * 2, x = v * (9 + u * 92), yy = y + 6 - u * 116; if (yy < -14 || Math.abs(x) < 9) F.dot(fg, x, yy, 3.4, INKS.fluid); }
  for (const [x, yy, a] of [[1, y - 2, -82], [-30, -40, -112], [34, -62, -58], [-62, -80, -128], [84, -92, -84]]) F.yPin(yg, { x, y: yy, ang: a, size: 15, variant: 'antibody', lobed: true });
  F.verdictMark(p, { x: 52, y: -26, kind: 'yes', s: 12 });
  return [
    { at: [-30, -42], name: 'Fluid and proteins pass', gloss: ['through the parted junction'], fill: INKS.fluidText, slot: 'tl' },
    { at: [38, face + 42], name: 'Red cells are too big', gloss: ['for this gap'], fill: tone('rbc').text, slot: 'br' },
    { name: 'Tissue', caps: true, fill: INK.type2, fixed: [-150, y - th / 2 - 14, 'start'] },
    { name: 'Blood', caps: true, fill: INK.type2, fixed: [-150, face + 24, 'start'] },
  ];
}
function viewNerve(p0, R) {
  // one twig of the nerve ending, magnified: a fibre that comes in from the lower right, swells on its way and ends
  // in a bulb, its receptors in the bulb's membrane
  const cx = -36, cy = -10, RB2 = 40;
  const p = R(p0, 'nerve'), fl = R(p0, 'fluid', { pad: 4 }), rcg = R(p0, 'nerveRcpt', { pad: 4 }), top = g(p0);
  const c = F.spline([[cx, cy], [6, 14], [58, 32], [116, 40], [190, 50], [250, 54]], 75), t = tone('linker');
  const half = (s) => { const u = s - 0.0; return 11 + 7 * Math.exp(-Math.pow((u - 118) / 26, 2)) + 9 * Math.exp(-Math.pow((u - 26) / 13, 2)); };
  const L = [], Rr = [], k0 = c.pts.findIndex(([x, y]) => Math.hypot(x - cx, y - cy) > 30);
  c.pts.slice(k0).forEach(([x, y, a], i) => { const s = ((i + k0) / 75) * c.len, h = half(s); L.push(polar(x, y, h, a - 90)); Rr.push(polar(x, y, h, a + 90)); });
  // round the bulb from the fibre's upper side, anticlockwise, to its lower
  const a0 = Math.atan2(L[0][1] - cy, L[0][0] - cx) / D2R - 16, a1 = Math.atan2(Rr[0][1] - cy, Rr[0][0] - cx) / D2R + 16 - 360, cap = [];
  for (let i = 0; i <= 18; i++) { const a = a0 + ((a1 - a0) * i) / 18; cap.push(polar(cx, cy, RB2 * (1 + 0.025 * Math.sin(a * D2R * 3)), a)); }
  const pick = (q) => q.filter((_, i) => i % 5 === 0);
  F.cellBody(p, F.I.toD(F.I.spline([...pick(L).reverse(), ...cap, ...pick(Rr)], true, 0.5), 1), t, { size: 74 });
  // the tracks inside it
  for (const o of [-5, 1, 6]) el('path', { d: polyD(c.pts.slice(k0 + 2).map(([x, y, a]) => polar(x, y, o, a + 90))), fill: 'none', stroke: mix(t.sh, t.line, 0.45), 'stroke-width': 0.8, 'stroke-dasharray': '22 5 34 7' }, p);
  for (const [x, y] of [[-128, 58], [-108, 88], [-150, 58], [-76, 100], [-32, 84], [-150, -52], [-112, -92], [6, -84], [50, -52], [-134, -78], [74, -80], [98, -22], [136, -2], [-92, 72]]) F.dot(fl, x, y, 3.4, INKS.fluid);
  // receptors in its membrane, each holding its messenger: two prostaglandins (from the macrophage), one bradykinin
  const at = [], pale = F.T(mix(LK.wash, PAPER, 0.25), mix(LK.wash, LK.body, 0.7), LK.mid);
  for (const [a, kind] of [[-178, 'pg'], [-112, 'bk'], [-46, 'pg']]) {
    const [ex, ey] = polar(cx, cy, RB2 + 1, a), rc = sevenHelix(rcg, { x: ex, y: ey, th: 17, w: 21, ang: a, set: pale });
    const nm = g(rcg, at0(...polar(ex, ey, 9, a), a + 90)), q = R(nm, kind === 'pg' ? 'pg' : 'bradykinin', { pad: 6 });
    if (kind === 'pg') prostaglandin(q, { x: 0, y: -1, s: 2.3, ang: -84 }); else bradykinin(q, { r: 3, n: 9, along: [[0, 6], [0, -2], [2, -9], [9, -14], [18, -13], [25, -18], [27, -27]] });
    const [bx, by] = polar(ex, ey, 9, a), c1 = Math.cos((a + 90) * D2R), s1 = Math.sin((a + 90) * D2R);
    at.push(kind === 'pg' ? [bx, by] : [bx + 26 * c1 + 24 * s1, by + 26 * s1 - 24 * c1]);
  }
  F.chip(top, { x: cx, y: cy + 4, r: 11, sign: 1, state: 'on' });
  // pressure from the swelling
  F.arrow(top, [[-152, 24], [-88, 12]], { color: INK.type2, w: 1.5 });
  F.arrow(top, [[-112, 78], [-68, 38]], { color: INK.type2, w: 1.5 });
  // the nerve fires: a train of spikes under its fibre
  let x = 0;
  const y0 = 84, tr = [[x, y0]];
  for (let i = 0; i < 4; i++) { tr.push([x + 15, y0], [x + 17.4, y0 - 5], [x + 19.6, y0 - 25], [x + 21, y0 - 25], [x + 23.4, y0 + 2.5], [x + 26, y0 + 4.5], [x + 30, y0 + 0.6]); x += 27; }
  tr.push([x + 14, y0]);
  el('path', { d: polyD(tr), fill: 'none', stroke: INK.type, 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, R(p0, 'spikes', { pad: 4 }));
  F.arrow(top, [[x + 20, y0], [x + 40, y0]], { color: INK.type, w: 1.4 });
  return [
    { at: at[0], name: 'Prostaglandins', gloss: ['from the macrophage'], fill: tone('macrophage').text, slot: 'tl' },
    { at: at[1], name: 'Bradykinin', gloss: ['cut from a blood protein'], fill: INKS.fluidText, slot: 'tr' },
    { at: [-92, 60], name: 'Pressure', gloss: ['from the swelling'], fill: INK.type, slot: 'bl' },
    { at: [72.5, y0 - 14], name: 'It fires more easily', gloss: ['spikes run to the spinal', 'cord, then the brain'], fill: INKS.nerveText, slot: 'br' },
  ];
}
/**
 * One selectin of the lining caught on a PSGL-1: the PSGL-1 stands on the neutrophil's edge at deg, the selectin hangs from
 * the wall's face (y = yF), leant so that its head holds the sugar.
 */
function selectinBond(sg, ps, cell, { deg, yF, s, len, side = 1 }) {
  const [ex, ey] = cell.edge(deg), q = F.psgl1(ps, { x: ex, y: ey, s, len, dir: -1, ang: deg + 90, tm: false, host: null, role: NEUT }), [tx, ty] = q.at.tip;
  // the selectin's own vector, foot to seat, hanging straight (measured on one drawn and taken away)
  const probe = F.selectin(sg, { x: 0, y: 0, s, dir: 1, tm: false }), [vx, vy] = probe.at.tip; probe.grp.remove();
  const m = Math.hypot(vx, vy), rest = Math.atan2(vy, vx) / D2R, dy = Math.min(m * 0.995, ty - yF), want = side > 0 ? 180 - Math.asin(dy / m) / D2R : Math.asin(dy / m) / D2R;
  const [hx] = polar(0, 0, m, want);
  F.selectin(sg, { x: tx - hx, y: yF, s, dir: 1, ang: want - rest, tm: false, role: LINING });
  return [tx, ty];
}
function viewRoll(p, R, X) {
  const wy = -106, th = 28, yF = wy + th / 2, s = 2.9;
  el('rect', { x: -220, y: wy, width: 440, height: 400, fill: LUMEN, class: 'fk-ground' }, p);
  const lg = R(p, 'lining');
  F.vesselWall(lg, { x0: -X, x1: X, y: wy, th, side: 1, cell: X, j0: 92, emph: 'subject', seed: 5 });
  const cx = -22, r = 62, cy = yF + 56 + r;
  const nc = F.neutrophil(R(p, 'neutrophil'), { x: cx, y: cy, r, emph: 'subject', seed: 5 });
  const psg = R(p, 'psgl1', { pad: 4 }), slg = R(p, 'selectin', { pad: 4 });
  for (const [deg, side] of [[-104, 1], [-84, 1], [-64, -1]]) selectinBond(slg, psg, nc, { deg, yF, s, len: 9.4, side });
  // behind: the sugar let go; in front: a new bond closing
  const [bx, by] = nc.edge(-134), loose = F.psgl1(psg, { x: bx, y: by, s, len: 9.4, dir: -1, ang: -44, tm: false, role: NEUT });
  const [fx1, fy1] = nc.edge(-44);
  F.psgl1(psg, { x: fx1, y: fy1, s, len: 9.4, dir: -1, ang: 46, tm: false, role: NEUT });
  const back = F.selectin(slg, { x: -108, y: yF, s, dir: 1, ang: 8, tm: false, role: LINING });
  const fore = F.selectin(slg, { x: 66, y: yF, s, dir: 1, ang: 16, tm: false, role: LINING });
  F.selectin(slg, { x: 118, y: yF, s, dir: 1, ang: -4, tm: false, role: LINING });
  F.selectin(slg, { x: -150, y: yF, s, dir: 1, ang: -5, tm: false, role: LINING });
  F.verdictMark(p, { x: (loose.at.tip[0] + back.at.tip[0]) / 2 - 2, y: (loose.at.tip[1] + back.at.tip[1]) / 2 + 2, kind: 'no', s: 10 });
  const arc = [];
  for (let a = 148; a >= 40; a -= 6) arc.push(polar(cx, cy, r + 14, a));
  F.arrow(p, arc, { color: INK.type2, w: 1.5 });
  F.arrow(p, [[-150, 132], [-70, 132]], { color: INK.type2, w: 1.5 });
  return [
    { at: fore.at.head, name: 'Selectins catch', gloss: ['in front'], fill: INKS.lining, fixed: [152, 10, 'end'] },
    { at: loose.at.sugar, name: 'Let go', gloss: ['behind'], fill: INKS.lining, fixed: [-152, 10, 'start'] },
    { name: 'Vessel lining', caps: true, fill: INKS.lining, slot: 'tc' },
    { name: 'Blood flow', caps: true, fill: INK.type2, fixed: [-60, 137, 'start'] },
  ];
}
function viewGrip(p, R) {
  const yL = -72, yN = 62, s = 4.8, cleft = yN - yL;
  F.contactGround(p, { box: [-220, -240, 220, 240], s, top: 'endothelium', bottom: 'neutrophil', face: yL, gap: cleft / s });
  // the pair scaled to the cleft, as the kit's adhesionPair() (its two feet 33.6 Å apart, 39.7 nm between the membranes)
  const k = cleft / (39.7 * s), dx = 1.68 * s * k, top = { y: yL, s, k, dir: 1 }, bot = { y: yN, s, k, dir: -1 };
  const icg = R(p, 'icam', { pad: 4 }), ing = R(p, 'integrin', { pad: 4 });
  const tones = { lfa: NEUT, icam: LINING };
  F.icam1(icg, { ...top, x: -126, role: tones.icam, emph: 'context' });
  const bent = F.lfa1(ing, { ...bot, x: -112, state: 'bent', role: tones.lfa, emph: 'context' });
  const pair = (x) => { const a = F.icam1(icg, { ...top, x: x + dx, role: tones.icam }), b = F.lfa1(ing, { ...bot, x: x - dx, state: 'open', role: tones.lfa }); return { a, b }; };
  pair(48); const P2 = pair(118);
  // the chemokine, held by a sugar chain of the lining, in its receptor
  const rc = sevenHelix(R(p, 'receptor', { pad: 4 }), { x: -34, y: yN, th: F.SYN.th * s, w: 40, ang: -90 }), wc = R(p, 'wallChemo', { pad: 6 });
  const chain = [], y1 = yN - 24;
  for (let i = 0; i <= 11; i++) chain.push([-34 + Math.sin(i * 1.25) * (4.5 - i * 0.18), yL + ((y1 - yL) * i) / 11]);
  F.beadChain(wc, { pts: chain, r: 2.5, role: F.T(mix(F.COLLAGEN.base, F.COLLAGEN.deep, 0.4), F.COLLAGEN.deep, F.COLLAGEN.core) });
  F.cytokine(rc.seat, { x: 0, y: -10, r: 10, from: 'macrophage' });
  F.chip(p, { x: -34, y: yN + 42, r: 11, sign: 1, state: 'on' });
  F.arrow(p, [[-18, yN + 42], [41, yN + 42], [41, yN + 25]], { color: INK.type2, w: 1.5 });
  return [
    { at: [P2.b.at.tip[0] - 6, P2.b.at.tip[1] + 3], name: 'Integrins grip ICAM-1', gloss: [], fill: INK.type, slot: 'tr' },
    { at: [-43, yN - 15], via: [[-70, yN + 36], [-70, yN - 15]], name: 'Chemokine on the wall', gloss: ['switches integrins on'], fill: tone('macrophage').text, slot: 'bl' },
    { at: [bent.at.knee[0] + 13, bent.at.knee[1] + 8], name: 'Still bent: no grip', gloss: [], fill: INK.type2, slot: 'tl' },
    { name: 'Vessel lining', caps: true, fill: INKS.lining, fixed: [0, yL - 26, 'middle'] },
    { name: 'Neutrophil', caps: true, fill: INKS.neut, fixed: [150, yN + 46, 'end'] },
  ];
}
function viewEngulf(p0, R) {
  const cx = -52, cy = -2, r = 66, p = R(p0, 'neutrophil');
  const n = eatingNeutrophil(p, { x: cx, y: cy, r, seed: 8, at: 88, off: 0.54, cup: { deg: -40, prey: { len: 40, w: 17 }, close: 0.62 } });
  const [bx, by] = n.cup.at.prey;
  F.bacterium(R(p0, 'bacteria'), { x: bx, y: by, len: 40, w: 17, ang: n.cup.at.ang, flagella: 0, emph: 'subject' });
  // a neutrophil that has died: shrunk and broken into fragments, among dead bacteria and fluid
  const dg = R(p0, 'deadNeutrophil'), pg = R(p0, 'pus', { pad: 4 });
  F.neutrophil(dg, { x: 96, y: 26, r: 34, state: 'dying', seed: 4, emph: 'subject' });
  F.apoptoticBody(dg, { x: 134, y: 74, r: 11, entity: 'neutrophil', seed: 7, chromatin: 1, emph: 'subject' });
  F.bacterium(pg, { x: 60, y: 86, len: 34, w: 14, ang: 20, state: 'broken', emph: 'context' });
  F.bacterium(pg, { x: 100, y: 108, len: 30, w: 13, ang: -36, state: 'broken', emph: 'context', seed: 5 });
  for (const [x, y] of [[40, 62], [146, 100], [72, 118], [30, 100], [130, 122]]) F.dot(pg, x, y, 3.4, INKS.fluid);
  const [ex, ey] = polar(cx, cy, r * 0.54, 88);
  return [
    { at: [ex - 10, ey + 6], name: 'Eaten', gloss: ['a bacterium in a phagosome'], fill: INKS.neut, slot: 'bl' },
    { at: [bx - 3, by - 5], name: 'Engulfing the next', gloss: [], fill: INKS.neut, slot: 'tl' },
    { at: [98, 6], name: 'Dead neutrophil', gloss: ['most shrink and break up', '(apoptosis); some burst'], fill: INKS.neut, slot: 'tr' },
  ];
}
function viewClear(p, R) {
  const fb = R(p, 'fibroblast');
  F.collagen(fb, { x0: 40, y0: -112, x1: 170, y1: -122, n: 3, gap: 9, amp: 2.6, wave: 13, emph: 'context' });
  F.fibroblast(fb, { x: 112, y: -92, len: 90, w: 18, ang: -8, emph: 'context' });
  const m = F.macrophage(R(p, 'macrophage'), { x: 22, y: 20, r: 88, emph: 'subject', seed: 3, phagosomes: [EATEN] });
  F.apoptoticBody(R(p, 'deadNeutrophil'), { x: -118, y: -62, r: 15, entity: 'neutrophil', seed: 6, chromatin: 2, emph: 'context' });
  return [
    { at: m.at.phagosomes[0].slice(0, 2), name: 'A dead neutrophil, eaten', gloss: [], fill: tone('macrophage').text, slot: 'bl' },
    { at: m.edge(-140, -5).slice(0, 2), name: 'Repair mode', gloss: ['its signals turn to healing'], fill: tone('macrophage').text, slot: 'tl' },
  ];
}
/** the dead neutrophil inside the resident macrophage, the same in the section and in its window */
const EATEN = { deg: 8, d: 0.34, r: 0.36, holds: 'cell', entity: 'neutrophil', seed: 3 };
const VIEWS = [viewDivide, viewSense, viewArtery, viewGap, viewNerve, viewRoll, viewGrip, viewEngulf, viewClear];

// ================================================================== overview labels per step
// { name, gloss, fill, at: the text's place, anchor, to: leader targets (land: the rim of the nearest chemokine) }; lumen: the text lies in the blood, whose red
// cells keep clear of it
function overviewLabels(G) {
  const W = G.W, V = G.ven, k = G.k;
  const face = V.y - V.h1, outer = face - V.th, foot = V.y + V.h1 + V.thL, rest = V.y - V.h0 - V.th;
  const mt = tone('macrophage').text, ms = tone('mast').text;
  const c = F.spline(G.lymph), f1 = G.lymphFlaps[1], [lfx, lfy, lfd] = c.at(f1.t), flapOut = polar(...polar(lfx, lfy, G.lymphW / 2 + 11 * k, lfd - 90 * f1.side), -3 * k, lfd);   // the drop outside it
  const spS = (q) => polar(G.spl.tip[0], G.spl.tip[1], -G.spl.len * q, G.spl.ang), mastE = polar(G.mast[0], G.mast[1], G.mast[2] - 2, -22);
  if (G.wide) {
    const px = 184, art = 440;
    return [
      [{ name: 'Splinter', gloss: ['far larger than any cell'], fill: INK.type, at: [332, 28], to: [spS(0.6)] },
        { name: 'Small blood vessel', gloss: ['a venule'], fill: INK.type, at: [560, 414], to: [[600, rest + 7]] },
        { caps: 'Skin', fill: tone('healthy').text, at: [520, 52], anchor: 'start' }],
      [{ name: 'Histamine', gloss: ['from the mast cell'], fill: ms, at: [px, 322], to: [mastE] },
        { name: 'Chemokine gradient', gloss: ['densest near the macrophage'], fill: mt, at: [px + 40, 366], to: [[524, 284]], land: true }],
      [{ name: 'Small artery relaxes', gloss: ['more warm blood', 'from the core'], fill: INK.type, at: [16, art], to: [[94, V.y - 38.5]] },
        { name: 'The venule fills', gloss: ['red, hot skin'], fill: INK.type, at: [560, 398], to: [[600, outer + 7]] },
        { name: 'Histamine and prostaglandins', gloss: ['from the mast cell and others'], fill: ms, at: [px, 322], to: [mastE] }],
      [{ name: 'Fluid leaks out', gloss: ['through parted junctions'], fill: INKS.fluidText, at: [636, 392], to: [[G.leaks[1] + 4, outer - 10]] },
        { name: 'Skin swells', gloss: [], fill: INK.type, at: [600, 30], to: [[548, 54]] },
        { name: 'Blood left behind thickens and slows', gloss: [], fill: INK.type, at: [640, face + 32], lumen: true }],
      [{ name: 'Nerve ending', gloss: [], fill: INKS.nerveText, at: [612, 30], to: [[580, 138]] },
        { name: 'Pain signal', gloss: ['to the spinal cord,', 'then the brain'], fill: INKS.nerveText, at: [16, art], to: [[40, 412]] }],
      [{ name: 'Neutrophils roll', gloss: ['along the wall'], fill: INKS.neut, at: [571, V.y + 34], anchor: 'middle', lumen: true, to: [[490, G.roll + 22], [652, G.roll + 22]] },
        { name: 'Blood flow has slowed', gloss: [], fill: INK.type, at: [G.flow.x, G.flow.y + 32], anchor: 'middle', lumen: true }],
      [{ name: 'Rolling', gloss: [], fill: INKS.neut, at: [352, G.roll + 53], anchor: 'middle', lumen: true },
        { name: 'Stops, flattens', gloss: [], fill: INKS.neut, at: [498, G.roll + 53], anchor: 'middle', lumen: true },
        { name: 'Squeezing out', gloss: [], fill: INKS.neut, at: [676, G.roll + 53], anchor: 'middle', lumen: true },
        { name: 'Out in the tissue', gloss: [], fill: INKS.neut, at: [618, 348], anchor: 'start' }],
      [{ name: 'Pus', gloss: ['dead neutrophils', 'and bacteria'], fill: INKS.neut, at: [px + 40, 322], to: [[407, 319]] },
        { name: 'Monocyte', gloss: ['becomes a macrophage'], fill: mt, at: [486, face + 43], lumen: true, to: [[466, face + 41]] }],
      [{ name: 'Fluid drains away', gloss: ['into a lymph vessel'], fill: INKS.fluidText, at: [16, 274], to: [flapOut] },
        { name: 'Splinter out', gloss: ['the skin has closed'], fill: INK.type, at: [332, 28], to: [polar(...splinterTrack(G).u, 15.5, -8)], dot: false },
        { name: 'New macrophage', gloss: ['from a monocyte'], fill: mt, at: [px + 60, 340], to: [[410, 311]] },
        { name: 'Small artery tightens', gloss: [], fill: INK.type, at: [16, art + 14], to: [[72, V.y - 39]] },
        { name: 'Junctions closed, less blood', gloss: [], fill: INK.type2, at: [560, 424], to: [[574, rest + 5]] }],
    ];
  }
  const sx = W / 328, sy = G.name === 'compact' ? 1 : 1.07, X = (x) => x * sx, Y = (y) => y * sy, ph1 = G.name === 'compact';
  const below = foot + 18, mid = W / 2;
  return [
    [{ name: 'Splinter', gloss: [], fill: INK.type, at: [X(86), Y(52)], to: [spS(ph1 ? 0.4 : 0.44)] },
      { name: 'Small blood vessel', gloss: [], fill: INK.type, at: [mid, below], anchor: 'middle', to: [[mid, V.y + V.h0 + V.thL * 0.5]] }],
    [{ name: 'Histamine', gloss: [], fill: ms, at: [X(62), Y(226)], to: [mastE] }],
    [{ name: 'Small artery relaxes', gloss: [], fill: INK.type, at: [12, below], to: [[X(47), V.y + 25 * k]] }],
    [{ name: 'Fluid leaks out', gloss: [], fill: INKS.fluidText, at: [X(ph1 ? 163 : 180), face + 73 * k], anchor: 'middle', lumen: true, to: [[G.leaks[1], face + 6 * k]] }],
    [{ name: 'Nerve ending', gloss: [], fill: INKS.nerveText, at: [X(196) + 30 * k, Y(118)] }],
    [{ name: 'Neutrophils roll', gloss: [], fill: INKS.neut, at: [X(ph1 ? 186 : 196), G.roll + 42 * k], anchor: 'middle', lumen: true }],
    // on one line under the three cells; on the phone, where that line is too short, the longer two are broken
    [['Rolling', null, 140], ['Stops,', 'flattens', 203], ['Squeezing', 'out', 278]].map(([a, b, x]) => ({ name: ph1 || !b ? a : `${a} ${b}`, gloss: ph1 && b ? [[[b, 'fk-name', INKS.neut]]] : [], fill: INKS.neut, at: [X(x), G.roll + 37 * k], anchor: 'middle', lumen: true })),
    [{ name: 'Pus', gloss: [], fill: INKS.neut, at: [X(88), Y(240)], anchor: 'end', to: [[G.pus[0] - 10 * k, G.pus[1] + 6 * k]] }],
    [{ name: 'Junctions closed, less blood', gloss: [], fill: INK.type2, at: [mid, below], anchor: 'middle' },
      { name: 'Fluid drains away', gloss: [], fill: INKS.fluidText, at: [X(10), Y(149)], to: [c.at(0.42).slice(0, 2)] }],
  ];
}

// ================================================================== the four-signs strip (HTML, above the stage)
const CSS = `
[data-figure="${ID}"] .inf-signs { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.45rem 0.55rem; margin: 0 0 var(--s-3); padding: 0; list-style: none; }
[data-figure="${ID}"] .inf-sign {
  display: inline-flex; align-items: center; gap: 0.42rem; min-height: 2.1rem;
  padding: 0.3rem 0.85rem 0.3rem 0.6rem; border-radius: 999px;
  font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 500; line-height: 1; letter-spacing: 0.01em;
  color: var(--ink-3); background: transparent; box-shadow: inset 0 0 0 1.5px var(--rule-strong);
  transition: color .45s ease, background-color .45s ease, box-shadow .45s ease;
}
[data-figure="${ID}"] .inf-sign svg { width: 1.15rem; height: 1.15rem; flex-shrink: 0; overflow: visible; }
[data-figure="${ID}"] .inf-sign .fig-icon { fill: none; stroke: currentColor; transition: fill .45s ease, stroke .45s ease; }
[data-figure="${ID}"] .inf-sign[data-lit="true"] { color: var(--ink); font-weight: 600; background: color-mix(in srgb, var(--sc) 16%, var(--surface)); box-shadow: inset 0 0 0 1.5px var(--sc); }
[data-figure="${ID}"] .inf-sign[data-lit="true"] .fig-icon { fill: var(--sc); stroke: var(--ink); }
[data-figure="${ID}"] .inf-sign__state { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .inf-sign, [data-figure="${ID}"] .inf-sign .fig-icon { transition: none; } }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .inf-signs { gap: 0.32rem; flex-wrap: nowrap; }
  [data-figure="${ID}"] .inf-sign { gap: 0.28rem; padding: 0.26rem 0.55rem 0.26rem 0.42rem; font-size: 0.75rem; min-height: 2rem; }
  [data-figure="${ID}"] .inf-sign svg { width: 0.95rem; height: 0.95rem; }
}
[data-figure="${ID}"] .inf-named .inf-labels { opacity: 0; }
`;

// ================================================================== mount
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, html: CSS }));
  ctx.tag('Not to scale');
  ctx.tag('Time compressed');

  // ---- the four signs
  const signsEl = ctx.h('ul', { class: 'inf-signs', 'aria-label': 'The four signs of inflammation' });
  const signEls = SIGNS.map((s) => {
    const ico = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ico.setAttribute('viewBox', '0 0 24 24');
    ico.setAttribute('aria-hidden', 'true');
    if (s.icon === 'swell') { const gi = ctx.iconSVG('spark', { x: 12, y: 12, size: 24 }, ico); gi.innerHTML = SWELL_ICON; } else ctx.iconSVG(s.icon, { x: 12, y: 12, size: 24 }, ico);
    const state = ctx.h('span', { class: 'inf-sign__state', text: ': not yet' });
    const li = ctx.h('li', { class: 'inf-sign', 'data-lit': 'false', style: `--sc:${ramp(s.anchor).mid}` }, ico, ctx.h('span', { text: s.label }), state);
    li.state = state;
    signsEl.append(li);
    return li;
  });
  ctx.stage.before(signsEl);
  const setSigns = (i) => SIGNS.forEach((s, k) => {
    const on = i >= s.from && i <= 7;
    signEls[k].setAttribute('data-lit', String(on));
    signEls[k].state.textContent = on ? ': present' : ': not yet';
  });
  setSigns(0);

  let E = null, stepper = null, st = null, idle = null;
  // Drawing what waits the moment its step is asked for would count as time played, and the step would start partway in: GSAP's next
  // tick passes for one frame, however long it took (then its own limits are back)
  const uncounted = () => { const { ticker } = ctx.gsap; ticker.lagSmoothing(33, 16); requestAnimationFrame(() => ticker.lagSmoothing(500, 33)); };
  const stepIdx = () => (stepper ? stepper.index : 0);
  const names = F.namer(ctx, {
    chars: 34,
    order: () => ORDER[stepIdx()] || ORDER[0],
    onChange: (rec) => st?.root.classList.toggle('inf-named', !!rec && names.pinned),
  });
  const nameOf = (key, fill, extra = {}) => ({ kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill, ...extra });

  // ---------------------------------------------------------------- the step tables
  // Everything a step changes is registered once in draw(): an element and its value at each step
  // (-1: before step 1). reset() sets the -1 values; each step tweens only what changes.
  const on = (...s) => (i) => (s.includes(i) ? 1 : 0);
  const span = (a, b, v = 1) => (i) => (i >= a && i <= b ? v : 0);

  function* draw(root, L) {
    const G = L.name === 'desktop' ? wide() : tall(L.w);
    G.ven.x1 = G.ven.x0 + G.ven.step * Math.ceil((L.x1 + 8 - G.ven.x0) / G.ven.step);
    const T = { vis: [], tr: [], at: [], pr: [] };
    const V = (node, f, at = 0.15, { outDur = 0.35 } = {}) => { if (node) T.vis.push({ node, f, at, outDur }); return node; };
    const TR = (node, f, at = 0.1) => { if (node) T.tr.push({ node, f, at }); return node; };
    // attributes: f gives one of two sets, always the same two objects
    const AT = (node, f, at = 0.1) => { if (node) T.at.push({ node, f, at }); return node; };
    // a number a step moves on its own tween: node is { get v, set v } round a kit handle (open(), set())
    const PR = (node, f, at = 0.1, dur = 0.9) => { T.pr.push({ node, f, at, dur }); return node; };
    // what the scene before step 1 does not show waits for its step, f as V takes it: a drawing in a group that is there, in its place
    let waiting = [];
    const later = (f, work) => { if (f(-1)) work(); else waiting.push({ f, work }); };
    /** a group in p that shows by f, drawn when it is to be seen: draw(group) */
    const when = (p, f, draw, at, opts) => { const w = V(g(p), f, at, opts); later(f, () => draw(w)); return w; };
    const e = { G, T }, k = G.k, x0 = L.x0 - 4, x1 = L.x1 + 4, V0 = G.ven;

    const ground = g(root), tissue = g(root), vessels = g(root), lines = g(root), blood = g(root), signals = g(root), cells = g(root), front = g(root);
    const labs = g(root, { class: 'inf-labels' }), views = g(root), hud = g(root);
    const wide2 = (i) => i >= 2 && i <= 7, face = V0.y - V0.h1, outer = face - V0.th;

    // ---- the labels' places first (every block measured in one pass): blood and signals keep clear of them
    const OL = overviewLabels(G);
    const mItems = OL.map((list) => list.filter((o) => !o.caps).map((o) => [labs, { x: o.at[0], y: o.at[1], anchor: o.anchor || 'start', name: o.name, gloss: o.gloss, to: null, measure: true }]));
    const mBoxes = F.labels(mItems.flat()).map((r) => r.box);
    let mk = 0;
    const boxes = mItems.map((list) => list.map(() => mBoxes[mk++]));
    const clearOf = (steps, pad = 6) => (x, y) => !steps.some((i) => boxes[i].some((b) => x > b.x0 - pad && x < b.x1 + pad && y > b.y0 - pad && y < b.y1 + pad));

    // ---- the skin: flat, and raised over the site from step 4; flushed while the small artery is open (steps 3–8)
    const sk = skinOf(ground, G.skin, x0, x1);
    const flushed = () => stepIdx() >= 2 && stepIdx() <= 7;
    names.add(sk.grp, nameOf('skin', tone('healthy').text, { gloss: () => (flushed() ? NAMES.skinFlushed[1] : NAMES.skin[1]) }));
    const swollen = (i) => (i >= 3 && i <= 7 ? 1 : 0);
    PR(sk, swollen, 0.3);
    later(swollen, sk.ready);
    V(sk.flush, (i) => (i >= 2 && i <= 4 ? 1 : i >= 5 && i <= 7 ? 0.6 : 0), 0.3, { outDur: 0.8 });

    // ---- connective tissue: collagen (spread by the fluid near the site) and fibroblasts
    const coll = g(tissue);
    for (const [ax, ay, bx, by, n, swells] of G.coll) {
      const cg = F.collagen(coll, { x0: ax, y0: ay, x1: bx, y1: by, n, gap: 9 * k, amp: 3 * k, wave: 19 * k, emph: 'faint' });
      if (!swells) continue;
      const Lx = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / Lx, ny = (bx - ax) / Lx;
      cg.fibres.forEach((f, j) => { const off = (j - (n - 1) / 2) * 6 * k; TR(f, (i) => (i >= 3 && i <= 7 ? `translate(${fx(nx * off)} ${fx(ny * off)})` : 'translate(0 0)'), 0.3); });
    }
    names.add(coll, nameOf('collagen', INK.type2));
    G.fibro.forEach(([fxp, fyp, len, w, ang], i) => names.add(F.fibroblast(tissue, { x: fxp, y: fyp, len, w, ang, seed: i + 2, emph: 'faint' }).grp, nameOf('fibroblast', tone('fibroblast').text)));

    // ---- the nerve ending (subject at step 5)
    const nerveC = nerveEnding(tissue, { ...G.nerve, emph: 'faint' });
    names.add(nerveC.grp, nameOf('nerve', INKS.nerveText));
    // (on a phone its trunk crosses the messengers between the bacteria and the macrophage: after step 5 it is half as strong)
    V(nerveC.grp, (i) => (i === 4 ? 0 : i > 4 && L.name === 'compact' ? 0.5 : 1), 0.1);
    names.add(when(tissue, on(4), (w) => nerveEnding(w, { ...G.nerve, w: G.nerve.w * 1.25, emph: 'subject' }), 0.1), nameOf('nerve', INKS.nerveText, { at: () => G.nerve.at }));
    // the pain signal runs along the trunk toward its exit
    const sig = g(tissue);
    for (const t of [0.1, 0.27, 0.44]) {
      const a = nerveC.c.at(t), b = nerveC.c.at(t - 0.06);
      F.arrow(sig, [[a[0], a[1] - 9 * k], [b[0], b[1] - 9 * k]], { color: INK.type, w: 1.6, head: 6 });
    }
    V(sig, on(4), 0.9);

    // ---- the lymph capillary: closed at its start, taking up fluid through the flaps in its wall from step 4; the
    // subject at step 9, when it drains
    const lyc = F.spline(G.lymph), lw = G.lymphW;
    let flaps = null;   // (in the same places in every look)
    for (const [emph, f] of [['faint', (i) => (i === 3 || i === 8 ? 0 : 1)], ['context', on(3)], ['subject', on(8)]]) {
      names.add(when(tissue, f, (w) => { flaps = F.lymphCapillary(w, { c: lyc, w: lw, flaps: G.lymphFlaps, valves: [0.62], emph, seed: 3 }).flaps; }, 0.1), nameOf('lymph', INKS.fluidText));
    }
    const nearLymph = (x, y, pad = 4) => lyc.pts.some(([px, py]) => Math.hypot(x - px, y - py) < lw / 2 + pad);

    yield;
    // ---- the blood's way in: the small artery (tight or relaxed), the capillaries, the venule
    const A = G.art, ax0 = L.x0 - 6, nM = Math.round((A.x1 - ax0) / A.cell);
    for (const [r, th, emph, f] of [[...A.rest, 'context', (i) => (i <= 1 ? 1 : 0)], [...A.rest, 'subject', on(8)], [...A.open, 'context', span(3, 7)], [...A.open, 'subject', on(2)]]) {
      names.add(when(vessels, f, (w) => F.arteriole(w, { x0: ax0, x1: A.x1, y: A.y, r, th, n: nM, emph, seed: 2 }).lumen.setAttribute('fill', LUMEN), 0.1), nameOf('artery', INK.type));
    }
    const bed = capillaryBed(vessels, { x0: A.x1, x1: V0.x0 + 1, y: V0.y, w: G.bed.w, spread: G.bed.spread, tk: G.bed.tk, th: V0.th, thL: V0.thL, ra: A.rest[0], h: V0.h0 });
    names.add(bed.grp, nameOf('capillary', INK.type2));
    const bedAt = [bed.at(A.rest[0], V0.h0), bed.at(A.open[0], V0.h1)];
    for (const key of ['lumen', 'top', 'bot']) { const d = bedAt.map((q) => ({ d: q[key] })); AT(bed.els[key], (i) => d[wide2(i) ? 1 : 0], 0.1); }
    // red cells on the way: more, and closer, once the artery relaxes
    // in the artery they tumble free, in the capillaries, one cell wide, each is pressed into a parachute or a slipper
    for (const [open, list] of [[false, [0.3, 0.78]], [true, [0.14, 0.44, 0.78]]]) {
      const visible = A.x1 - Math.max(0, L.x0), free = F.redMix(open ? 2 : 6), tight = F.redMix(4, { tight: true });
      when(vessels, open ? span(2, 7) : (i) => (i <= 1 || i === 8 ? 1 : 0), (rg) => {
        list.forEach((u, i) => F.redBloodCell(rg, { x: A.x1 - visible * u, y: A.y + [-4, 5, -1][i] * (open ? 1.6 : 0.6) * k, r: (G.wide ? 13 : 8.4 * k), ...free(i), emph: 'context' }));
        (open ? [[-1, 0.34], [-1, 0.64], [0, 0.24], [0, 0.56], [1, 0.42], [1, 0.7]] : [[-1, 0.44], [0, 0.6], [1, 0.36]]).forEach(([q, u], i) => {
          if (!G.wide && i % 2 && open) return;
          const [x, y, a] = bed.tube(q, u), v = tight(i * 3 + 1, a), bent = v.view === 'chute' || v.view === 'slipper';
          F.redBloodCell(rg, { x, y, r: G.bed.w * 0.46, ...v, ...(bent ? {} : { view: 'chute', ang: a, skew: 0.1 }), emph: 'context' });
        });
      }, 0.2);
    }

    // the venule: a lumen between two walls, which part when it fills. Its upper wall is the story's stage: the context wall,
    // and the subject one of steps 4, 6 and 7, whose junctions open together
    const dh = V0.h1 - V0.h0;
    const lumen = el('rect', { x: V0.x0, y: V0.y - V0.h0, width: V0.x1 - V0.x0, height: 2 * V0.h0, fill: LUMEN, class: 'fk-ground' }, vessels);
    const full = [V0.h0, V0.h1].map((h) => ({ y: V0.y - h, height: 2 * h }));
    AT(lumen, (i) => full[wide2(i) ? 1 : 0], 0.1);
    const lowerW = g(vessels), upper = g(vessels);
    // behind the upper wall the blood's tint runs out into the tissue: what shows in a junction that has parted
    {
      const id = F.uid(upper, 'seep'), y0 = V0.y - V0.h0 - V0.th, gr = el('linearGradient', { id, x1: 0, y1: 1, x2: 0, y2: 0 }, upper);
      for (const [o, a] of [[0, 1], [0.7, 1], [1, 0.3]]) el('stop', { offset: o, 'stop-color': LUMEN, 'stop-opacity': a }, gr);
      el('rect', { x: V0.x0 + 2, y: y0, width: V0.x1 - V0.x0 - 2, height: V0.th + 0.5, fill: `url(#${id})`, class: 'fk-ground' }, upper);
    }
    F.vesselWall(lowerW, { x0: V0.x0, x1: V0.x1, y: V0.y + V0.h0 + V0.thL / 2, th: V0.thL, side: -1, cell: V0.step * 1.07, emph: 'context', seed: 6 });
    const wallOf = (p, emph) => F.vesselWall(p, { x0: V0.x0, x1: V0.x1, y: V0.y - V0.h0 - V0.th / 2, th: V0.th, side: 1, cell: V0.step, j0: G.exit, emph, seed: 2 });
    const wallC = wallOf(upper, 'context'), leads = (i) => i === 3 || i === 5 || i === 6, parted = new Map();   // parted: how far each junction stands open
    let wallS = null;
    V(wallC.grp, (i) => (leads(i) ? 0 : 1), 0.1);
    when(upper, (i) => (leads(i) ? 1 : 0), (w) => { wallS = wallOf(w, 'subject'); for (const [j, q] of parted) wallS.open(j, q); }, 0.1);
    TR(upper, (i) => `translate(0 ${fx(wide2(i) ? -dh : 0)})`, 0.1);
    TR(lowerW, (i) => `translate(0 ${fx(wide2(i) ? dh : 0)})`, 0.1);
    names.add(upper, nameOf('lining', INKS.lining));
    names.add(lowerW, nameOf('venule', INKS.lining));
    // junctions that part: two leaks (steps 4 to 8) and, at step 7, the one a neutrophil squeezes through
    const door = (x, f) => {
      const j = wallC.junction(x);
      parted.set(j, 0); wallC.open(j, 0);
      PR({ get v() { return parted.get(j); }, set v(q) { if (q === parted.get(j)) return; parted.set(j, q); wallC.open(j, q); wallS?.open(j, q); } }, f, 0.2);
      return wallC.js[j];
    };
    const leakX = G.leaks.map((x) => door(x, (i) => (i >= 3 && i <= 7 ? G.gapW : 0)));
    door(G.exit, on2(6, G.exitW));

    // selectins (steps 6, 7) and wall chemokines (step 7) on the inflamed lining, at cell scale
    // (where each stands is settled now, in one go)
    const sels = [], chems = [], jit = F.rng(9), inflamed = G.wide ? [304, 800] : [V0.x0 + 14 * k, G.W - 6];
    for (let x = inflamed[0]; x < inflamed[1]; x += (13 + jit() * 15) * k) {
      if (Math.abs(x - G.exit) < 13 * k || leakX.some((q) => Math.abs(x - q) < 11 * k)) continue;
      sels.push({ x, y: face - 0.5, s: 0.74 * k, dir: 1, tm: false, ang: (jit() - 0.5) * 24, role: LINING });
    }
    for (let x = inflamed[0] + 7 * k; x < inflamed[1]; x += (17 + jit() * 22) * k) if (Math.abs(x - G.exit) > 15 * k) chems.push({ x, y: face + 3.4 * k, r: 2.9 * k, from: 'macrophage' });
    const selG = V(g(front), span(5, 6), 0.3), few = 8;
    for (let i = 0; i < sels.length; i += few) later(span(5, 6), () => { for (const q of sels.slice(i, i + few)) F.selectin(selG, q); });
    names.add(selG, nameOf('selectin', INKS.lining, { pad: 6 }));
    names.add(when(front, on(6), (w) => { for (const q of chems) F.cytokine(w, q); }, 0.3), nameOf('wallChemo', tone('macrophage').text, { pad: 6 }));
    yield;

    // ---- blood: one pool of red cells, placed per step (sparse, many, stacked into rouleaux)
    const nPool = G.wide ? 36 : 18;
    names.add(blood, nameOf('rbc', tone('rbc').text));
    const poseOf = (a) => { const P = {}; let last = null; for (const [i, q] of Object.entries(a.poses)) if (i !== 'to') last = [+i, q]; for (const [i, q] of Object.entries(a.poses)) if (i !== 'to') P[i] = q; if (a.poses.to != null) for (let i = last[0]; i <= a.poses.to; i++) P[i] = last[1]; return P; };
    const yOf = (y, q = 1) => (y === 'roll' ? G.roll + (q - 1) * G.rN : y === 'wall' ? face + 3 : y);
    const actors = G.actors.map((a) => ({ ...a, poses: Object.fromEntries(Object.entries(poseOf(a)).map(([i, [x, y, look, ang]]) => [i, { x, y: yOf(y, a.q), look, ang }])) }));
    const keepOut = (i) => [
      ...actors.map((a) => a.poses[i]).filter((q) => q && q.y > outer - 4).map((q) => [q.x, q.look === 'flat' ? q.y + G.rN * 0.6 : q.y, q.look === 'mono' ? G.rN * 1.25 : q.look === 'flat' ? G.rN * 1.35 : G.rN * 1.05]),
      ...(i === 6 ? [[G.exit, face + G.rN * 0.7, G.rN * 1.1]] : []),
    ];
    const aq = Math.max(...G.flow.len) / 2, bar = (i) => { const y = wide2(i) ? G.flow.yd : G.flow.y; return { x0: G.flow.x - aq - 4, x1: G.flow.x + aq + 6, y0: y - 5, y1: y + 5 }; };   // the flow arrow keeps its strip of lumen clear
    const layouts = [];
    for (let i = -1; i < N; i++) {
      const kind = i <= 1 || i === 8 ? 'rest' : i === 2 ? 'many' : 'crowded', lb = i < 0 ? [] : boxes[i].filter((_, j) => OL[i].filter((o) => !o.caps)[j].lumen);
      layouts.push(bloodLayout(G, { kind, h: wide2(i) ? V0.h1 : V0.h0, right: Math.min(L.x1, G.W + 40), keep: keepOut(i), clear: [bar(i), ...lb, ...(i === 5 || i === 6 ? [{ x0: V0.x0, x1: G.exit + G.rN, y0: face, y1: G.roll + G.rN * 1.1 }] : [])], n: nPool, seed: kind === 'rest' ? 3 : kind === 'many' ? 5 : 7 }));
    }
    // free, each is seen from its own side (twelve drawings, dealt out and each turned a little more by its layout: drawing
    // all of them anew would cost a frame or two); in a stack all stand on edge, turned the same way. Each look is drawn only for
    // the cells that some step shows in it
    const mixOf = F.redMix(8), looks = [['context', 0, (i) => i <= 1 || i === 8], ['subject', 0, (i) => i === 2], ['context', 1, (i) => i >= 3 && i <= 7]];
    V(blood, (i) => (i >= 5 && i <= 7 ? 0.6 : 1), 0.2);   // all of it steps back at once while the neutrophils lead, so that no disc shows through another
    for (let j = 0; j < nPool; j++) {
      const w = g(blood, { transform: 'translate(0 0) rotate(0)' });
      for (const [emph, stacked, f] of looks) {
        if (!layouts.some((q, i) => f(i - 1) && q[j])) continue;
        const own = V(g(w), (i) => (f(i) ? 1 : 0), 0.2);
        later((i) => f(i) && layouts[i + 1][j], () => F.redBloodCell(own, { x: 0, y: 0, r: G.rR * [1, 1.05, 0.96][j % 3], ...(stacked ? { view: 'tilt', lie: STACK.lie, ang: 90 } : mixOf(j % 12)), emph }));
      }
      // a hidden cell holds the place it last had (or will have), so it never moves while unseen
      const placeAt = (i) => {
        for (let d = 0; d < 2 * N; d++) for (const q of [i - d, i + d]) { const s = layouts[q + 1]?.[j]; if (q >= -1 && q < N && s) return s; }
        return [G.ven.x0, G.ven.y, 0];
      };
      TR(w, (i) => { const s = placeAt(i); return `translate(${fx(s[0])} ${fx(s[1])}) rotate(${fx(s[2])})`; }, 0.1);
      V(w, (i) => (layouts[i + 1][j] ? 1 : 0), 0.2);
    }
    yield;
    // the flow arrow: its length is the speed
    G.flow.len.forEach((len, q) => {
      const ag = g(front), y = q ? G.flow.yd : G.flow.y;
      F.arrow(ag, [[G.flow.x - len / 2, y], [G.flow.x + len / 2, y]], { color: INK.type2, w: 1.7, head: 7 });
      V(ag, q === 0 ? (i) => (i <= 1 || i === 8 ? 1 : 0) : q === 1 ? on(2) : span(3, 7), 0.4);
    });

    // ---- bacteria: a cluster at the splinter's tip that grows, is eaten, and is gone
    for (const b of bacteriaPlan(G)) {
      const draw1 = (emph, f) => names.add(when(cells, f, (w) => F.bacterium(w, { x: b.x, y: b.y, len: G.bact.len * (b.div ? 1.7 : b.len), w: G.bact.w, ang: b.ang, flagella: 0, wall: 'thin', state: b.div ? 'dividing' : 'whole', emph, seed: b.seed }), i0(b)), nameOf(b.div ? 'dividing' : 'bacteria', tone('bacteria').text, { pad: 5 }));
      const alive = (i) => i >= b.from && i <= b.to, lead = (i) => i === 0 || i === 1 || i === 7;
      draw1('subject', (i) => (alive(i) && lead(i) ? 1 : 0));
      draw1('context', (i) => (alive(i) && !lead(i) ? 1 : 0));
      if (b.dead) names.add(when(cells, on(7), (w) => F.bacterium(w, { x: b.x, y: b.y, len: G.bact.len, w: G.bact.w, ang: b.ang, flagella: 0, wall: 'thin', state: 'broken', emph: 'faint', seed: b.seed }), 0.4), nameOf('pus', INKS.neut, { pad: 5 }));
    }

    // ---- the splinter: it slides in at step 1, and stands back once its bacteria are the story
    const sp = G.spl, ca = Math.cos(sp.ang * D2R), sa = Math.sin(sp.ang * D2R);
    const splW = g(tissue, { transform: 'translate(0 0)' });
    const splOf = (w, emph, own) => F.splinter(w, { tone: own, x: sp.tip[0] - (sp.len / 2) * ca, y: sp.tip[1] - (sp.len / 2) * sa, len: sp.len, w: sp.w, ang: sp.ang, emph });
    when(splW, on(0), (w) => splOf(w, 'subject'), 0);
    const splF = V(g(splW), (i) => (i === 0 ? 0 : 1), 0);
    later(span(1, 7), () => splOf(splF, 'context', SPENT_WOOD));
    names.add(splW, nameOf('splinter', tone('splinter').text));
    // out at step 9: drawn back along its axis as it fades, its track in the epidermis closed
    const outside = (i) => i < 0 || i === 8;
    TR(splW, (i) => (outside(i) ? `translate(${fx(-ca * sp.slide)} ${fx(-sa * sp.slide)})` : 'translate(0 0)'), 0);
    V(splW, (i) => (outside(i) ? 0 : 1), 0, { outDur: 0.8 });
    const tk = g(ground, { class: 'inf-track' });
    later(on(8), () => {
      const { u: [ux, uy], j: [jx, jy] } = splinterTrack(G), t = tone('healthy', 'context');
      el('path', { d: F.I.stroke(F.I.spline([[ux, uy + 2], [(ux + jx) / 2 + 1.5, (uy + jy) / 2], [jx, jy]], false, 0.5), 5 * k, 2 * k, null, 1), fill: mix(t.sh, t.line, 0.25), stroke: mix(t.sh, t.line, 0.5), 'stroke-width': 0.7 }, tk);
      // the scab: a low broken crust, ragged at its edges, cracked across
      const q = G.wide ? 1 : 0.8 * k, cr = (list) => list.map(([x, y]) => [ux + x * q, uy + y * q]), crust = mix(RB.mid, RB.rim, 0.62);
      el('path', { d: F.roundedD(cr([[-17, 1.2], [-14.5, -2.6], [-10.5, -2.2], [-8.6, -5.6], [-3.4, -4.6], [-1, -7.4], [3.6, -5.2], [5.4, -6.4], [8.8, -3], [12.4, -3.6], [15.5, 0.6], [11, 1.8], [8.6, 3.6], [3.4, 2.2], [-0.6, 4.4], [-5.6, 2.4], [-11, 3.4]]), 1.1 * q), fill: crust, stroke: t.ink, 'stroke-width': 1, 'stroke-linejoin': 'round' }, tk);
      for (const line of [[[-8.6, -5.4], [-6.6, -2], [-8, 1.4]], [[3.4, -5], [1.6, -1.6], [3.6, 1.8]], [[8.8, -2.8], [9.6, 0.6]]]) el('path', { d: polyD(cr(line)), fill: 'none', stroke: mix(crust, PEN, 0.55), 'stroke-width': 0.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tk);
    });
    names.add(tk, nameOf('track', tone('healthy').text, { pad: 6 }));
    V(tk, on(8), 0.6);

    // ---- resident cells: the macrophage and the mast cell; at the end a second macrophage
    const [mx, my, mr] = G.mac;
    const mac = (p, emph, o = {}) => F.macrophage(p, { x: mx, y: my, r: mr, emph, seed: 2, level: 'M', ...o });
    // (at one level of detail at every size: small, it would lose the ruffle that tells it)
    // (its signals leave from its edge: they too may be the first to ask for the one that sends them)
    const macG = V(g(cells), (i) => (i === 1 || i === 4 ? 1 : 0), 0.1), macS = once(() => mac(macG, 'subject'));
    later((i) => i === 1 || i === 4, macS);
    names.add(macG, nameOf('macrophage', tone('macrophage').text));
    names.add(when(cells, (i) => (i === 1 || i === 4 || i === 8 ? 0 : 1), (w) => mac(w, 'context'), 0.1), nameOf('macrophage', tone('macrophage').text));
    names.add(when(cells, on(8), (w) => mac(w, 'subject', { phagosomes: [EATEN] }), 0.3), nameOf('macrophage', tone('macrophage').text));
    // at step 2 one bacterium lies against the macrophage's edge, held there: what the window shows
    names.add(when(cells, on(1), (w) => { const [x, y, a] = macS().edge(176, G.bact.w * 0.5 + 2.5 * k); F.bacterium(w, { x, y, len: G.bact.len * 1.15, w: G.bact.w, ang: a + 90, flagella: 0, wall: 'thin', emph: 'subject', seed: 9 }); }, 0.3), nameOf('bacteria', tone('bacteria').text, { pad: 5 }));
    const [m2x, m2y, m2r] = G.mac2;
    names.add(when(cells, on(8), (w) => F.macrophage(w, { x: m2x, y: m2y, r: m2r, emph: 'subject', seed: 5, level: 'M', phagosomes: [{ ...EATEN, deg: 34, seed: 6 }] }), 0.4), nameOf('macrophage2', tone('macrophage').text));
    const [ax, ay, ar] = G.mast;
    for (const [release, emph, f] of [[1, 'subject', span(1, 2)], [0, 'context', on(0)], [1, 'context', on(3)]]) names.add(when(cells, f, (w) => F.mastCell(w, { x: ax, y: ay, r: ar, release, emph }), 0.1), nameOf('mast', tone('mast').text));
    // from step 5 on, emptied: refilling its granules takes days to weeks
    names.add(when(cells, span(4, 8), (w) => spentMast(w, { x: ax, y: ay, r: ar, emph: 'faint' }), 0.1), nameOf('mastSpent', tone('mast').text));

    // ---- neutrophils, a monocyte, and the dead: one wrapper per actor, its looks cross-fading
    for (const a of actors) drawActor(cells, a, G, { when, TR, names, nameOf });
    // the one that goes through the wall: from the lumen (step 6) half-way out (step 7), its junction opening round it
    {
      let through = 0.5, q = null;
      const w = when(cells, on(6), (p) => { q = F.squeezingCell(p, { x: G.exit, y: outer + V0.th / 2, ang: -90, r: G.rN * 1.22, gap: G.exitW + 4, wall: V0.th, k: 0.5, entity: 'neutrophil', emph: 'subject', seed: 2 }); q.set(through); }, 0.1);
      names.add(w, nameOf('neutrophil', INKS.neut));
      PR({ get v() { return through; }, set v(z) { through = z; q?.set(z); } }, (i) => (i < 6 ? 0.04 : i === 6 ? 0.56 : 1), 0.2, 1.1);
    }

    // ---- signals (kept clear of the labels shown while they are)
    // (their places come from one run of random numbers: they are found in this order, whichever step asks first)
    const sg = signals, rnd = F.rng(17), sent = span(1, 7);
    // cytokines, let go by the macrophage on every side but the one where the chemokines crowd (step 2)
    const rims = [], rim = (deg, out) => { const a = Math.round(deg / 3), d = (rims[a] ??= (([x, y]) => Math.hypot(x - mx, y - my))(macS().edge(a * 3, 0))); return polar(mx, my, d + out, deg); };   // a place `out` px off the macrophage's edge
    const cyt = g(sg), cytAt = [], apart = (list, x, y, d) => list.every(([u, v]) => Math.hypot(x - u, y - v) >= d);
    later(sent, () => {
      for (let j = 0; j < 90 && cytAt.length < (G.wide ? 14 : 8); j++) {
        const [x, y] = rim(-34 + rnd() * 156, (8 + Math.pow(rnd(), 1.3) * (G.wide ? 58 : 27)) * k);
        if (!clearOf([1])(x, y) || x > G.W - 6 || !apart(cytAt, x, y, 13 * k) || G.fibro.some(([u, v, l, h]) => Math.abs(x - u) < l / 2 + 7 * k && Math.abs(y - v) < h / 2 + 9 * k)) continue;
        F.cytokine(cyt, { x, y, r: 4.2 * k, from: 'macrophage' });
        cytAt.push([x, y]);
      }
    });
    names.add(cyt, nameOf('cytokine', tone('macrophage').text, { pad: 6 }));
    V(cyt, on(1), 0.4);
    // the chemokine gradient: from the macrophage, densest at its edge toward the bacteria, thinning on the way to the
    // venule (steps 2–8). Each lies at a share t of the way out; the farther out, the wider apart, and the lower the fan hangs
    const che = g(sg), cheAt = [];
    let onChe = null;   // the label that points at one of them
    later(sent, () => {
      const B = G.bact, n = G.wide ? 92 : 46, reach = (G.wide ? 196 : 104) * k, [dx, dy] = macS().edge(176, 5 * k), cleared = clearOf([1, 2, 3, 4, 5, 6, 7]);
      for (let j = 0; j < 900 && cheAt.length < n; j++) {
        const t = Math.pow(rnd(), 1.75), [x, y] = rim(184 - 52 * Math.sqrt(t) + (rnd() - 0.5) * (92 + 26 * t), 5 * k + t * reach);
        if (y > outer - 5 * k || (x < B.cx + B.rx && y < B.cy + B.ry) || x < 4 || x > (G.wide ? G.view.x - 10 : G.W - 4) || !apart(cheAt, x, y, (6.4 + 13 * t) * k) || !apart(cytAt, x, y, 9 * k)) continue;
        if (Math.hypot((x - B.cx) / (B.rx + 5 * k), (y - B.cy) / (B.ry + 6 * k)) < 1 || Math.hypot(x - dx, y - dy) < 10 * k || nearLymph(x, y) || nerveC.c.pts.some(([u, v]) => Math.hypot(x - u, y - v) < 5 * k) || !cleared(x, y)) continue;
        F.cytokine(che, { x, y, r: 2.5 * k, from: 'macrophage' });
        cheAt.push([x, y]);
      }
      onChe?.();
    });
    names.add(che, nameOf('chemokine', tone('macrophage').text, { pad: 4 }));
    V(che, (i) => (i === 1 || i === 7 ? 1 : i === 6 ? 0.7 : i >= 2 && i <= 5 ? 0.3 : 0), 0.5);
    // histamine from the mast cell's granules, drifting to the small artery (steps 2–4)
    const his = g(sg);
    const PGA = [[16, 118], [30, 72], [48, 108], [66, 82]].map(([d, a]) => [...polar(ax, ay, ar + d * k, a), a]), hisAt = [];
    later(sent, () => {
      for (let j = 0; j < 160 && hisAt.length < (G.wide ? 22 : 12); j++) {
        const t = Math.pow(rnd(), 1.3), [x, y] = polar(ax, ay, ar + (7 + t * (G.wide ? 104 : 52)) * k, 50 + rnd() * 100);
        if (y > A.y - A.open[0] - A.open[1] - 5 || x < 4 || !clearOf([1, 2, 3])(x, y) || !apart(hisAt, x, y, 8 * k) || !apart(PGA, x, y, 10 * k)) continue;
        F.dot(his, x, y, 2.4 * k, 'granM');
        hisAt.push([x, y]);
      }
    });
    names.add(his, nameOf('histamine', tone('mast').text, { pad: 6 }));
    V(his, (i) => (i === 1 || i === 2 ? 1 : i === 3 ? 0.4 : 0), 0.4);
    // prostaglandins: from the mast cell toward the artery (step 3); from the macrophage to the nerve (step 5)
    const pgA = g(sg), pgB = g(sg);
    later(on(2), () => { for (const [x, y, a] of PGA) if (clearOf([2])(x, y)) prostaglandin(pgA, { x, y, s: (G.wide ? 1.5 : 1.15) * k, ang: a + 180 }); });
    later(on(4), () => { for (const [x, y, ang] of G.nerve.pg) prostaglandin(pgB, { x, y, s: (G.wide ? 1.4 : 1.1) * k, ang }); });
    names.add(pgA, nameOf('pg', PG.text, { pad: 6 }));
    names.add(pgB, nameOf('pg', PG.text, { pad: 6 }));
    V(pgA, on(2), 0.5);
    V(pgB, on(4), 0.4);
    // leaked fluid and blood proteins, spreading from the parted junctions (steps 4–8), draining at 9
    const flu = g(sg), pro = g(sg), bk = g(sg), drain = g(sg), upt = g(sg);
    later(span(3, 7), () => {
      const q = F.rng(41), avoid = [[mx, my, mr + 10], [G.bact.cx, G.bact.cy, G.bact.rx + 4], [ax, ay, ar + 6]], ok = clearOf([3, 4, 5, 6, 7]);
      for (let j = 0; j < (G.wide ? 104 : 46); j++) {
        const gx = leakX[j % leakX.length], d = (4 + Math.pow(q(), 1.25) * (G.wide ? 210 : 105)) * k, a = -90 + (q() - 0.5) * (40 + Math.min(100, d * 1.2));
        const [x, y] = polar(gx, outer - 4, d, a);
        if (y < G.skin.y + G.skin.th + 12 || x < 4 || x > (G.wide ? G.view.x - 10 : G.W - 4) || avoid.some(([vx, vy, vr]) => Math.hypot(x - vx, y - vy) < vr) || nearLymph(x, y, 5) || !ok(x, y)) continue;
        F.dot(flu, x, y, 2.5 * k, INKS.fluid);
      }
      // through each gap: a file of drops out of the lumen
      for (const gx of leakX) for (const [dx, dy] of [[-1, 12], [3, 3], [-3, -6], [2, -14], [-1, -23]]) F.dot(flu, gx + dx * k, outer + V0.th / 2 + dy * k, 2.5 * k, INKS.fluid);
      for (const gx of leakX) for (const [d, a] of [[30, -84], [52, -114], [66, -64]]) { const [x, y] = polar(gx, outer - 4, d * k, a); if (clearOf([3, 4, 5, 6, 7], 10)(x, y)) F.yPin(pro, { x, y, ang: -90 + (q() - 0.5) * 90, size: 8 * k, variant: 'antibody' }); }
    });
    later(on(4), () => { for (const [x, y, ang] of G.nerve.bk) bradykinin(bk, { x, y, ang, r: 1.7 * k, n: 7 }); });
    {
      // uptake (steps 4–9): at each flap a drop outside, one in the opening, one just in; more drops inside, carried on
      const fr = 2.6 * k;
      later(span(3, 8), () => {
        for (const fl of flaps) for (const [d, s] of [[-11, -3], [-1, 1], [10, 6]]) { const [x, y] = polar(...polar(fl.x, fl.y, d * k, fl.n + 180), s * k, lyc.at(fl.t)[2]); F.dot(upt, x, y, fr, INKS.fluid); }
      });
      const inside = (into, t, v) => { const [x, y, d] = lyc.at(t); F.dot(into, ...polar(x, y, v * lw * 0.3, d + 90), fr, INKS.fluid); };
      for (const [t, v] of [[0.07, -0.4], [0.24, -0.5], [0.46, 0.5], [0.55, -0.7]]) later(span(3, 8), () => inside(upt, t, v));
      // at step 9 the drain is full: more drops inside along its length
      later(on(8), () => { for (let j = 0; j < (G.wide ? 17 : 10); j++) inside(drain, 0.03 + j * (G.wide ? 0.046 : 0.078), Math.sin(j * 2.4) * 0.95); });
    }
    names.add(flu, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    names.add(pro, nameOf('protein', tone('bCell').text, { pad: 6 }));
    names.add(bk, nameOf('bradykinin', INKS.fluidText, { pad: 6 }));
    names.add(drain, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    names.add(upt, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    V(flu, (i) => (i === 3 ? 1 : i === 4 ? 0.6 : i >= 5 && i <= 7 ? 0.42 : 0), 0.4);
    V(upt, (i) => (i === 3 || i === 8 ? 1 : i >= 4 && i <= 7 ? 0.5 : 0), 0.6);
    V(pro, (i) => (i === 3 ? 1 : i === 4 ? 0.5 : i >= 5 && i <= 7 ? 0.35 : 0), 0.5);
    V(bk, on(4), 0.6);
    V(drain, on(8), 0.5);

    // ---- the magnified views
    // ---- each window waits for its step too, but for the one on screen
    const VW = G.view, ccx = VW.x + VW.w / 2, ccy = VW.y + VW.h / 2, hw = VW.w / 2, hh = VW.h / 2;
    const slotAt = (slot, lb) => {
      const n = 1 + (lb.gloss?.length || 0);
      const xL = -(hw - 14), xR = hw - 14, yT = -(hh - VW.band), yB = hh - (G.wide ? 11 : 14) - (n - 1) * F.TYPE.glossStep - (n > 1 ? F.TYPE.nameToGloss - F.TYPE.glossStep : 0);
      return { tl: [xL, yT, 'start'], tr: [xR, yT, 'end'], tc: [0, yT, 'middle'], bl: [xL, yB, 'start'], br: [xR, yB, 'end'], bc: [0, yB, 'middle'] }[slot];
    };
    const now = stepIdx(), hook = () => { for (const r of names.records) r.node.setAttribute('data-inf', r.kind); };   // data-inf: for the states file
    for (let i = 0; i < N; i++) {
      // the source: its two lines pass behind the cells, its ring lies over them (step 3's window lies far from the
      // artery it cuts across: the ring alone)
      const [sx2, sy2, sr, ends = VW] = G.src[i], under = g(lines), over = g(front), src = { x: sx2, y: sy2, r: sr };
      later(on(i), () => {
        if (i !== 2) for (const ln of F.sourceRing(under, { ...src, to: ends, side: G.wide ? 'left' : 'top', inset: G.wide ? 0 : 8 }).lines) if (ends === VW) breakLine(ln, boxes[i]);
        F.sourceRing(over, src);
      });
      V(under, on(i), 0.55); V(over, on(i), 0.55);
      const vg = g(views, { class: 'inf-view' });
      V(vg, on(i), 0.55);
      if (i === now) e.view = () => fillView(vg, i); else later(on(i), () => fillView(vg, i));
    }
    const fillView = (vg, i) => {
      const mg = F.magnifier(vg, VW);
      const inner = g(mg.inner, { transform: `translate(${fx(ccx)} ${fx(ccy)}) scale(${VW.z})` });
      const map = (lx, ly) => [ccx + lx * VW.z, ccy + ly * VW.z];
      const lg = g(vg);
      const reg = (pp, key, extra = {}) => { const w = g(pp); names.add(w, nameOf(key, NAME_FILL[key] || INK.type, { ...(key === 'integrin' && !G.wide ? { gloss: ['The neutrophil\'s grip:', 'bent and idle until', 'switched on.'] } : {}), ...extra, keepOut: (i === 6 && gripOff[key]) || null })); return w; };
      // the integrins and ICAM-1s of step 7's window fill it from side to side: a card on them would hide what they hold. On a
      // wide stage theirs lie beside the window; under it, the integrins' lies below them, clear of the chemokine's name
      const gripOff = { integrin: G.wide ? [{ x0: VW.x, y0: 0, x1: G.W, y1: G.H }] : [{ x0: VW.x, y0: VW.y, x1: VW.x + VW.w, y1: ccy + 80 }, { x0: VW.x, y0: ccy + 80, x1: VW.x + VW.w * 0.49, y1: G.H }], icam: G.wide ? [{ x0: VW.x, y0: 0, x1: G.W, y1: G.H }] : [] };
      for (const lb of VIEWS[i](inner, reg, Math.max(190, hw / VW.z + 6))) {
        const [lx, ly, anchor] = lb.fixed || slotAt(lb.slot, lb), [tx, ty] = lb.fixed ? map(lx, ly) : [ccx + lx, ccy + ly];
        if (lb.caps) { F.caps(lg, tx, ty, lb.name, { anchor, fill: lb.fill }); continue; }
        const lab = F.label(lg, { x: tx, y: ty, anchor, name: lb.name, gloss: lb.gloss || [], fill: lb.fill, to: lb.at ? map(lb.at[0], lb.at[1]) : null, via: lb.via?.map(([a, b]) => map(a, b)) });
        if (lb.note) F.note(lg, tx, lab.box.y1 + 14, lb.note, { anchor });
      }
      hook();
    };
    yield;
    // ---- overview labels, per step
    const B = F.labelBatch();   // measured in one pass
    OL.forEach((list, i) => {
      const lg = g(labs);
      for (const o of list) {
        if (o.caps) { F.caps(lg, o.at[0], o.at[1], o.caps, { anchor: o.anchor, fill: o.fill }); continue; }
        // (a chemokine is smaller than a leader's dot: its leader comes from the text's right end, stops at its rim, and has none)
        const x0 = boxes[i][list.filter((q) => !q.caps).indexOf(o)].x1, near = ([tx, ty]) => { const [x, y] = cheAt.reduce((p, q) => (Math.hypot(q[0] - tx, q[1] - ty) < Math.hypot(p[0] - tx, p[1] - ty) ? q : p)), d = Math.hypot(x - x0, y - o.at[1]); return [x - ((x - x0) / d) * 3.4, y - ((y - o.at[1]) / d) * 3.4]; };
        const lab = B.add(lg, { x: o.at[0], y: o.at[1], anchor: o.anchor || 'start', name: o.name, gloss: o.gloss, fill: o.fill, to: o.land ? null : o.to, dot: o.dot ?? !o.land });
        if (o.land) onChe = () => o.to.forEach((to, i) => lab.retarget(near(to), { i }));   // (once they are there)
      }
      V(lg, on(i), 0.9);
    });
    B.end();

    // ---- the clock
    e.clock = F.clock(hud, { x: G.clock[0], y: G.clock[1], value: CLOCK[stepIdx()] });
    e.view();
    hook();
    // what a step needs (it goes from the end of the one before it), and one piece at a time of all the rest, the next steps' first
    const first = (q) => { for (let i = 0; i < N; i++) if (q.f(i)) return i; return N; };
    waiting = waiting.map((q) => [first(q), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q);
    e.need = (i) => { const go = waiting.filter((q) => q.f(i) || q.f(i - 1)); waiting = waiting.filter((q) => !go.includes(q)); for (const q of go) q.work(); if (go.length) uncounted(); };
    e.rest = () => { waiting.shift()?.work(); return !waiting.length; };
    if (stepper) e.need(now);
    E = e;
  }
  /** the drawings that wait, in idle time: from the end of the mount, when the stage has its shape (and its words their size) */
  function fillLater() { idle?.cancel(); idle = F.later(() => { if (!E.rest()) return false; names.sync(); return true; }); }

  function i0(b) { return b.from === 0 ? 0.8 : 0.3; }
  function on2(s, v) { return (i) => (i === s ? v : 0); }

  function reset() {
    if (!E) return;
    names.hide();
    for (const v of E.T.vis) F.setAutoAlpha(v.node, v.f(-1));   // gsap.set's write, without its read
    for (const t of E.T.tr) t.node.setAttribute('transform', t.f(-1));
    for (const a of E.T.at) for (const [key, v] of Object.entries(a.f(-1))) a.node.setAttribute(key, v);
    for (const q of E.T.pr) q.node.v = q.f(-1);
  }

  function enterStep(tl, i) {
    const items = [], add = (at, dur, ease, set) => items.push({ at, dur, ease, set });
    for (const v of E.T.vis) {
      const a = v.f(i - 1), b = v.f(i);
      if (a === b) continue;
      // (what GSAP's autoAlpha writes: hidden only at 0)
      const { style } = v.node, set = (k) => { style.opacity = String(fine(a + (b - a) * k)); style.visibility = (k === 1 ? b : k === 0 ? a : 1) ? 'inherit' : 'hidden'; };
      if (b < a) add(0, v.outDur, F.EASE.fade, set); else add(v.at, 0.5, F.EASE.fade, set);
    }
    for (const t of E.T.tr) {
      const a = t.f(i - 1), b = t.f(i), way = between(a, b);
      if (a !== b) add(t.at, i === 0 ? 1.2 : 0.9, MOVE, (k) => t.node.setAttribute('transform', way(k)));
    }
    for (const t of E.T.at) {
      const a = t.f(i - 1), b = t.f(i);
      if (a !== b) for (const key in b) { const way = between(String(a[key]), String(b[key])); add(t.at, 0.9, MOVE, (k) => t.node.setAttribute(key, way(k))); }
    }
    for (const q of E.T.pr) {
      const a = q.f(i - 1), b = q.f(i);
      if (a !== b) add(q.at, q.dur, MOVE, (k) => { q.node.v = k === 1 ? b : Math.round((a + (b - a) * k) * 1e6) / 1e6; });
    }
    play(tl, items, 1.5);
  }

  // ---------------------------------------------------------------- stage, stepper
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Anatomy of an inflammation' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); fillLater(); },
  });
  await F.breathe();

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: N }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    phases: PHASES,
    onChange(i) {
      E?.need(i);
      names.hide();
      setSigns(i);
      E?.clock.set(CLOCK[i]);
      names.syncAfter(stepper);
    },
  });
  fillLater();

  return {
    destroy() { idle?.cancel(); names.hide(); signsEl.remove(); },
  };
}

// ================================================================== helpers outside mount
/** a rouleau, red cells stacked face to face like coins and seen at a slant: each one's narrow axis over its long one, and the step
 *  from one to the next as a share of its radius (its thickness) */
const STACK = { lie: 0.5, step: 0.5 };
/**
 * Where the pool's red cells lie at one step: → [[x, y, rot] | null per cell]. keep: discs they keep off (the white cells),
 * clear: boxes (the flow arrow, names in the lumen). 'rest': a few, apart; 'many': the lumen full; 'crowded': stacked
 * face to face (rouleaux), as the blood thickens when plasma leaves it.
 */
function bloodLayout(G, { kind, h, right, keep, clear, n, seed }) {
  const V = G.ven, r = G.rR, q = F.rng(seed), out = [], x0 = V.x0 + r * 1.1, x1 = right - r * 0.6;
  const free = (x, y, m) => !keep.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr + m) && !clear.some((b) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m);
  const lip = r * 0.5, room = (y, m) => y - V.y > m + lip - h && y - V.y < h - m - lip * 0.5;   // clear of the nuclei that bulge from the walls, most from the upper
  if (kind === 'crowded') {
    // each stack leans its own way and holds three to five
    const stacks = [];
    for (let i = 0; i < 400 && out.length < n; i++) {
      const m = Math.min(3 + Math.floor(q() * 3), n - out.length); if (m < 3) break;
      const x = x0 + q() * (x1 - x0), y = V.y + (q() - 0.5) * 2 * (h - r * 1.15), tilt = (q() - 0.5) * 50, half = ((m - 1) / 2) * r * STACK.step + r * STACK.lie;
      if (stacks.some(([sx, sy, sh]) => Math.hypot((x - sx) / (half + sh + r * 0.7), (y - sy) / (r * 2.25)) < 1)) continue;
      const discs = Array.from({ length: m }, (_, j) => [...polar(x, y, (j - (m - 1) / 2) * r * STACK.step, tilt), tilt]);
      if (!discs.every(([dx, dy]) => free(dx, dy, r * 0.95) && room(dy, r * 1.02))) continue;
      stacks.push([x, y, half]); out.push(...discs);
    }
  } else {
    const many = kind === 'many', gap = many ? r * 2.05 : r * 3.6, max = many ? n : Math.round(n * 0.3);
    for (let i = 0; i < 900 && out.length < max; i++) {
      const x = x0 + q() * (x1 - x0), y = V.y + (q() - 0.5) * 2 * (h - r * 1.05);
      if (!room(y, r * 1.05) || !free(x, y, r * 0.95) || out.some(([ox, oy]) => Math.hypot(x - ox, y - oy) < gap)) continue;
      out.push([x, y, (q() - 0.5) * 26]);
    }
  }
  // from the right to the left, the order they are drawn in: the discs of a stack show their left faces
  out.sort((a, b) => b[0] - a[0]);
  return Array.from({ length: n }, (_, j) => out[j] || null);
}

/** a source line that would run through a label: broken there, going on beyond it */
function breakLine(ln, boxes) {
  const [ax, ay, bx, by] = ['x1', 'y1', 'x2', 'y2'].map((q) => +ln.getAttribute(q)), cuts = [];
  for (const b of boxes) {
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[ax, bx - ax, b.x0 - 5, b.x1 + 5], [ay, by - ay, b.y0 - 2, b.y1 + 2]]) {
      if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) t1 = -1; continue; }
      const u = (lo - p) / d, v = (hi - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    if (t1 > t0) cuts.push([t0, t1]);
  }
  let t = 0;
  for (const [t0, t1] of [...cuts.sort((p, q) => p[0] - q[0]), [1, 1]]) {
    if (t0 - t > 0.01) { const q = ln.cloneNode(); for (const [k, v] of [['x1', ax + (bx - ax) * t], ['y1', ay + (by - ay) * t], ['x2', ax + (bx - ax) * t0], ['y2', ay + (by - ay) * t0]]) q.setAttribute(k, fx(v)); ln.before(q); }
    t = Math.max(t, t1);
  }
  ln.remove();
}

/** where the splinter's axis crosses the flat epidermis: u at its surface, j at the junction below */
function splinterTrack(G) {
  const sp = G.spl, S = G.skin, on = (y) => { const s = (sp.tip[1] - y) / Math.sin(sp.ang * D2R); return [sp.tip[0] - s * Math.cos(sp.ang * D2R), y]; };
  return { u: on(S.y), j: on(S.y + S.th) };
}

/** the bacteria: where each sits, from which step to which, which divide and which die in the pus */
function bacteriaPlan(G) {
  const B = G.bact, q = F.rng(23), out = [], n = 20;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + (q() - 0.5) * 0.5, d = Math.sqrt((i + 0.6) / n) * (0.92 + q() * 0.16);
    const x = B.cx + Math.cos(a) * B.rx * d, y = B.cy + Math.sin(a) * B.ry * d;
    // counts: 10 at the start, 12 in the first minutes, 16 by the first hour, 20 by hours; 8 left alive
    // on the first day (the rest eaten, a few dead in the pus); none at the end
    const from = i < 10 ? 0 : i < 12 ? 1 : i < 16 ? 3 : 5;
    const to = i % 5 === 0 || i % 5 === 3 ? 7 : 6;
    out.push({ x, y, ang: q() * 180, len: 0.86 + q() * 0.3, seed: i + 1, from, to, div: i === 4 || i === 13, dead: to === 6 && i % 3 === 0 });
  }
  return out;
}

/** a neutrophil (or the monocyte) whose looks cross-fade and whose wrapper moves between its poses */
function drawActor(p, a, G, { when, TR, names, nameOf }) {
  const steps = Object.keys(a.poses).map(Number).sort((x, y) => x - y), r = G.rN * (a.q || 1), seed = a.id.charCodeAt(0);
  const w = g(p), keyAt = (i) => { const q = a.poses[i]; return q ? `${q.look}|${q.ang ?? ''}` : null; };
  for (const key of new Set(steps.map(keyAt))) {
    const [look, ang] = key.split('|'), o = { x: 0, y: 0, r, seed: seed * 3 }, kind = look.startsWith('dead') ? 'deadNeutrophil' : look === 'mono' ? 'monocyte' : 'neutrophil';
    names.add(when(w, (i) => (keyAt(i) === key ? 1 : 0), (lg) => {
      if (look === 'round') turned(F.neutrophil(lg, { ...o, lobes: 3 + (seed % 2) }), a.turn);
      else if (look === 'roundC') turned(F.neutrophil(lg, { ...o, emph: 'context' }), a.turn);
      // pressed along the wall (y = 0) and spread on it, its front already ahead
      else if (look === 'flat') F.neutrophil(lg, { ...o, y: r * 0.56, r: r * 1.04, state: 'crawling', polarity: 0, seed: 7, flat: { ang: -90, d: r * 0.56 } });
      else if (look === 'crawl') F.neutrophil(lg, { ...o, state: 'crawling', polarity: +ang, seed: 8 });
      else if (look === 'eat') eatingNeutrophil(lg, { ...o, at: +ang });
      else if (look === 'dead') F.neutrophil(lg, { ...o, r: r * 0.74, state: 'dying' });
      else if (look === 'deadM') F.apoptoticBody(lg, { ...o, r: r * 0.5, entity: 'neutrophil', chromatin: 2, emph: 'context' });
      else if (look === 'deadS') F.apoptoticBody(lg, { ...o, r: r * 0.36, entity: 'neutrophil', chromatin: 1 });
      else if (look === 'mono') F.monocyte(lg, { ...o, r: r * 1.2 });
    }, 0.25), nameOf(kind, kind === 'monocyte' ? tone('macrophage').text : INKS.neut));
  }
  // hold the last (or next) pose while hidden, so a cell appears where it is, and moves only when shown
  TR(w, (i) => { const q = a.poses[[...steps].reverse().find((s) => s <= i) ?? steps[0]]; return `translate(${fx(q.x)} ${fx(q.y)})`; }, 0.1);
}
