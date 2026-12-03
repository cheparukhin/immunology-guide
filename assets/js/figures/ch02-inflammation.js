// ch02-inflammation · Figure 2.2 "Anatomy of an inflammation", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 (owns the four signs and the adhesion cascade), §4 A, B, D, F and rules 1, 2, 6,
// 10, 12, 16, 17, 21, 22.
//
// One side-on section through skin that stays put for all nine steps: the epidermis's layers, a
// splinter and its bacteria, a resident macrophage and mast cell among collagen and fibroblasts, a
// free nerve ending, a lymph capillary (closed at its start, taking up fluid through flap junctions
// in its wall from step 4), and along the bottom the blood path in order: a small artery with a
// muscle wall, capillaries, then a venule whose upper wall is a row of endothelial cells with real
// junctions. Each step makes one mechanism the subject, and a magnified view (a window to the right
// of the section on wide stages, under it on narrow ones) shows it as parts that fit or fail:
//   1 splinter     bacteria carried in; one divides in two
//   2 alarm        a bacterium docks in the macrophage's sensors (+): cytokines and a chemokine
//                  gradient; the mast cell releases histamine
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
//   7 stick, out   a wall chemokine in its receptor (+) opens integrins that reach ICAM-1; a bent
//                  one, half as tall, does not. In order: rolling, stopped, squeezing through a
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
// Parts the kit lacks, drawn below with its grammar (kit requests): epidermis (layered skin),
// arteriole and arterySection (a small artery along and across, with its smooth-muscle wall),
// capillary, venuleWall (endothelial tiles whose junctions can part), nerveEnding, pinched
// (a dividing bacterium), prostaglandin (a lipid messenger: ring and two tails), bradykinin (a short
// peptide chain), sensorPin (a pattern-recognition receptor's horseshoe), selectin, psgl1, icam1,
// integrin (bent or open), chemoReceptor, wallChemokine, squeezing (a neutrophil in a junction),
// monocyte, the neutrophil's phagosome, spentMast (a mast cell whose granules are gone: the kit's
// mastCell({ release: 1 }) still holds most of them), lymphStart (a lymph capillary's closed,
// convex start: vesselAlong's `blind` cap is concave) and lymphFlap (a flap junction in its wall),
// and the splinter's closed track in the epidermis.
import * as F from '../focus/index.js';

const ID = 'ch02-inflammation';
const { g, el, fx, INK, mix, tone, ramp, solid, polar, polyD, circleD, rrect } = F;
const MOVE = F.EASE.move;
const D2R = Math.PI / 180;
const N = 9;

const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 860 }, compact: { w: 328, h: 812 } };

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
const RB = ramp('rbc'), LY = ramp('lymph'), LK = ramp('linker'), EN = ramp('endothelium'), MU = ramp('ecm'), NE = ramp('neutrophil'), HE = ramp('healthy');
const LUMEN = mix(tone('rbc', 'faint').wash, INK.paper, 0.35);
const INKS = {
  fluid: { lit: mix(LY.mid, LY.body, 0.2), sh: mix(LY.mid, LY.rim, 0.3) },
  fluidText: F.textOn(LY.rim),
  nerveS: { lit: mix(LK.mid, LK.body, 0.15), sh: LK.mid, line: LK.rim, text: F.textOn(LK.rim) },
  nerveC: { lit: mix(LK.body, LK.wash, 0.5), sh: mix(LK.body, LK.mid, 0.3), line: mix(LK.mid, LK.body, 0.4) },
  muscleS: { lit: mix(MU.body, MU.mid, 0.55), sh: mix(MU.mid, MU.rim, 0.2), line: MU.rim },
  muscleC: { lit: mix(MU.wash, MU.body, 0.6), sh: mix(MU.body, MU.mid, 0.4), line: mix(MU.mid, MU.rim, 0.3) },
  lining: { lit: EN.mid, sh: mix(EN.mid, EN.rim, 0.35), line: EN.rim, text: F.textOn(EN.rim) },
  neut: { lit: mix(NE.mid, NE.rim, 0.45), sh: mix(NE.mid, NE.rim, 0.7), line: NE.rim, text: F.textOn(NE.rim) },
};

// ------------------------------------------------------------------ names (hover, tap, keyboard)
const NAMES = {
  skin: ['Skin (epidermis)', 'Flattened dead cells on top, living cells below, dividing at the base.'],
  skinFlushed: ['Skin (epidermis)', 'Red and warm over the site: more blood flows through the vessels beneath.'],
  splinter: ['Splinter', 'Millimetres long: thousands of times the size of a cell.'],
  bacteria: ['Bacteria', 'Rods from soil and skin; some double every half hour.'],
  dividing: ['A dividing bacterium', 'Pinching in two: one becomes two.'],
  macrophage: ['Macrophage', 'A resident eater of microbes and debris; it raises the alarm.'],
  macrophage2: ['New macrophage', 'A monocyte from the blood that has become a macrophage.'],
  mast: ['Mast cell', 'Packed with granules of histamine, released within minutes.'],
  mastSpent: ['Mast cell, emptied', 'Its granules are spent; refilling takes days to weeks.'],
  track: ['Splinter track, closed', 'The splinter is out; the skin has closed over its path.'],
  fibroblast: ['Fibroblast', 'The cell that lays down collagen; it rebuilds the tissue.'],
  collagen: ['Collagen fibres', 'The tissue\'s strong protein mesh; fluid pushes it apart.'],
  nerve: ['Nerve ending', 'A pain-sensing fibre with free endings under the skin.'],
  artery: ['Small artery', 'Its muscle sets how much blood enters the area.'],
  capillary: ['Capillaries', 'Tubes one red cell wide, between artery and venule.'],
  venule: ['Venule', 'The small vein where white blood cells leave the blood.'],
  lining: ['Vessel lining (endothelium)', 'Flat cells joined at junctions that can part.'],
  rbc: ['Red blood cells', 'Too big for these leak gaps, and unable to pry junctions open as neutrophils do.'],
  neutrophil: ['Neutrophil', 'The first white blood cell to arrive; it eats bacteria.'],
  deadNeutrophil: ['Dead neutrophil', 'Most die by apoptosis, shrunk and broken up; in pus, many also burst.'],
  monocyte: ['Monocyte', 'Arrives after the neutrophils and becomes a macrophage.'],
  cytokine: ['Inflammatory cytokines', 'TNF, IL-1, IL-6. TNF and IL-1 make the vessel lining sticky; IL-6 acts farther away (fever).'],
  chemokine: ['Chemokines', 'Attracting signals, densest at the bacteria: a gradient.'],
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
  sensor: tone('macrophage').text, cytokine: tone('macrophage').text, chemokine: tone('macrophage').text, artery: INK.type, perSecond: tone('rbc').text,
  lining: INKS.lining.text, rbc: tone('rbc').text, plasma: INKS.fluidText, protein: tone('bCell').text, fluid: INKS.fluidText, nerve: INKS.nerveS.text,
  nerveRcpt: INKS.nerveS.text, pg: tone('macrophage').text, bradykinin: INKS.fluidText, spikes: INK.type, neutrophil: INKS.neut.text, selectin: INKS.lining.text,
  psgl1: INKS.neut.text, icam: INKS.lining.text, integrin: INKS.neut.text, receptor: INKS.neut.text, wallChemo: tone('macrophage').text,
  deadNeutrophil: INKS.neut.text, pus: INKS.neut.text, fibroblast: tone('fibroblast').text, mast: tone('mast').text, mastSpent: tone('mast').text,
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

// ================================================================== local parts (kit requests)
const EMOP = { subject: 1, context: 0.55, faint: 0.3 };

/** the epidermis as tweenable paths: band, the dead layer on top, living cells, the basal row */
function epidermisD(S, b, x0, x1) {
  const yT = (x) => S.y - b * S.A * Math.exp(-Math.pow((x - S.bx) / S.bs, 2));
  const yJ = (x) => yT(x) + S.th + S.rete * Math.sin(x * 0.045 + 0.7);
  const xs = [];
  for (let x = x0; x <= x1 + 0.01; x += 8) xs.push(x);
  const top = xs.map((x) => [x, yT(x)]), bot = xs.map((x) => [x, yJ(x)]);
  const band = polyD([...top, ...bot.slice().reverse()], true);
  const kc = S.th * 0.16;                                  // the dead (cornified) layer
  const corn = polyD([...top, ...xs.slice().reverse().map((x) => [x, yT(x) + kc])], true);
  const basal = polyD([...xs.map((x) => [x, yJ(x) - S.th * 0.2]), ...bot.slice().reverse()], true);
  // living cells: rows of cell walls between the dead layer and the basal row
  const rows = 3, cw = S.cell;
  let walls = '', nuc = '';
  for (let r = 0; r < rows; r++) {
    const f0 = (kc + (r * (S.th * 0.64)) / rows) / S.th, f1 = (kc + ((r + 1) * (S.th * 0.64)) / rows) / S.th;
    for (let x = x0 - (r % 2 ? cw / 2 : 0); x <= x1; x += cw) {
      const a = yT(x) + (yJ(x) - yT(x)) * f0, c = yT(x) + (yJ(x) - yT(x)) * f1;
      walls += `M${fx(x)},${fx(a)}L${fx(x)},${fx(c)}`;
      const nx = x + cw / 2, ny = yT(nx) + (yJ(nx) - yT(nx)) * (f0 + f1) / 2;
      nuc += F.ellipseD(nx, ny, cw * 0.16, cw * 0.12);
    }
    const fy = f1;
    walls += polyD(xs.map((x) => [x, yT(x) + (yJ(x) - yT(x)) * fy]));
  }
  // basal cells: tall, close together
  for (let x = x0; x <= x1; x += cw * 0.55) {
    const a = yJ(x) - S.th * 0.2, c = yJ(x);
    walls += `M${fx(x)},${fx(a)}L${fx(x)},${fx(c)}`;
    const nx = x + cw * 0.27;
    nuc += F.ellipseD(nx, yJ(nx) - S.th * 0.1, cw * 0.1, S.th * 0.06);
  }
  // flakes of the dead layer
  let flakes = '';
  for (let x = x0 + 6; x <= x1; x += 22) flakes += `M${fx(x)},${fx(yT(x) + kc * 0.5)}L${fx(x + 13)},${fx(yT(x + 13) + kc * 0.5)}`;
  return { band, corn, basal, walls, nuc, flakes, surf: polyD(top), junc: polyD(bot), yT, yJ };
}
function epidermis(p, S, x0, x1) {
  const grp = g(p, { class: 'fk-ground inf-skin' });
  const A = epidermisD(S, 0, x0, x1), B = epidermisD(S, 1, x0, x1);
  const c = { live: mix(HE.body, HE.wash, 0.35), corn: mix(HE.mid, HE.body, 0.35), basal: mix(HE.body, HE.mid, 0.45), wall: mix(HE.mid, HE.rim, 0.35), nuc: mix(HE.mid, HE.rim, 0.2), line: HE.rim };
  const parts = [
    ['band', { fill: c.live }], ['basal', { fill: c.basal }], ['corn', { fill: c.corn }],
    ['walls', { fill: 'none', stroke: c.wall, 'stroke-width': 0.9 }], ['nuc', { fill: c.nuc }],
    ['flakes', { fill: 'none', stroke: mix(c.corn, HE.rim, 0.4), 'stroke-width': 1 }],
    ['surf', { fill: 'none', stroke: c.line, 'stroke-width': 1.6 }], ['junc', { fill: 'none', stroke: mix(c.wall, HE.rim, 0.3), 'stroke-width': 1.1 }],
  ];
  const items = parts.map(([k, attrs]) => ({ el: el('path', { d: A[k], ...attrs }, grp), d0: A[k], d1: B[k] }));
  // the flush (redness and heat): stepped zones of the living and basal layers, warmer toward the
  // site (S.bx), drawn over the plain layers and under the cell walls, shown while the arteriole is open
  const flush = [];
  const snap = (x) => Math.min(x1, Math.max(x0, x0 + Math.round((x - x0) / 8) * 8));
  FLUSH.forEach(([half, k]) => {
    const xa = snap(S.bx - half * S.bs), xb = snap(S.bx + half * S.bs);
    const Az = epidermisD(S, 0, xa, xb), Bz = epidermisD(S, 1, xa, xb);
    for (const [key, base, before] of [['band', c.live, 1], ['basal', c.basal, 2]]) {
      const node = el('path', { d: Az[key], fill: mix(base, RB.body, k), class: 'inf-flush' }, grp);
      grp.insertBefore(node, items[before].el);
      flush.push({ el: node, d0: Az[key], d1: Bz[key] });
    }
  });
  return { grp, items, flush, yT: A.yT, yJ: A.yJ, yTb: B.yT };
}
// the flush's zones: half-width in units of the bulge's spread (S.bs) and how far each mixes toward
// the red cells' body colour, widest and palest first
const FLUSH = [[2.4, 0.12], [1.8, 0.25], [1.25, 0.37], [0.8, 0.49], [0.4, 0.6]];

/** a small artery along its length, lumen half-width r, wrapped in smooth-muscle cells th thick */
function arteriole(p, { x0, x1, y, r, th, n = 6, emph = 'context' }) {
  const grp = g(p, { class: 'inf-artery' });
  const e = tone('endothelium', emph === 'subject' ? 'context' : 'faint');
  el('rect', { x: x0, y: y - r, width: x1 - x0, height: 2 * r, fill: LUMEN, class: 'fk-ground' }, grp);
  const m = emph === 'subject' ? INKS.muscleS : INKS.muscleC;
  const step = (x1 - x0) / n;
  for (const s of [-1, 1]) {
    const yi = y + s * r, yo = y + s * (r + th), ym = (yi + yo) / 2;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * step + 1, b = a + step - 2, c = (a + b) / 2;
      const d = `M${fx(a)},${fx(ym)}Q${fx(c)},${fx(yo + s * th * 0.15)} ${fx(b)},${fx(ym)}Q${fx(c)},${fx(yi - s * th * 0.15)} ${fx(a)},${fx(ym)}Z`;
      solid(grp, d, m, { size: th, line: true, lw: 1 });
    }
    el('line', { x1: x0, y1: yi, x2: x1, y2: yi, stroke: e.line, 'stroke-width': 1.6 }, grp);
  }
  return grp;
}
/** a capillary on a curve: a tube one red cell wide */
function capillary(p, { pts, r = 6, emph = 'context' }) {
  const e = tone('endothelium', emph), grp = g(p, { class: 'inf-capillary' });
  const c = F.spline(pts, 40);
  const L = c.pts.map(([x, y, d]) => polar(x, y, r, d - 90)), R = c.pts.map(([x, y, d]) => polar(x, y, r, d + 90));
  el('path', { d: polyD([...L, ...R.slice().reverse()], true), fill: LUMEN, class: 'fk-ground' }, grp);
  for (const s of [L, R]) el('path', { d: polyD(s), fill: 'none', stroke: e.line, 'stroke-width': 1.4 }, grp);
  return { grp, c };
}
/** a small artery cut across: lumen radius r, a ring of seven smooth-muscle cells th thick */
function arterySection(p, { x, y, r, th, rbc = [], emph = 'subject' }) {
  const grp = g(p);
  const n = 7, ro = r + th, m = emph === 'subject' ? INKS.muscleS : INKS.muscleC;
  for (let i = 0; i < n; i++) {
    const a0 = (i * 360) / n + 3, a1 = ((i + 1) * 360) / n - 3, am = (a0 + a1) / 2;
    const P = (rad, a) => polar(x, y, rad, a);
    const [ax, ay] = P(r + th / 2, a0), [bx, by] = P(r + th / 2, a1), [ox, oy] = P(ro + th * 0.12, am), [ix, iy] = P(r - th * 0.1, am);
    solid(grp, `M${fx(ax)},${fx(ay)}Q${fx(ox)},${fx(oy)} ${fx(bx)},${fx(by)}Q${fx(ix)},${fx(iy)} ${fx(ax)},${fx(ay)}Z`, m, { size: th, line: true, lw: 1 });
  }
  el('circle', { cx: x, cy: y, r: r - 1, fill: LUMEN, stroke: tone('endothelium', 'context').line, 'stroke-width': 1.6 }, grp);
  for (const [u, v] of rbc) F.redBloodCell(grp, { x: x + u * r, y: y + v * r, r: Math.min(9, r * 0.32), view: 'face', emph });
  return grp;
}
/**
 * one wall of a venule along its length: a row of flat endothelial cells (tiles), each its own group
 * (so a junction can part by narrowing the two cells beside it), a nucleus bulging into the lumen.
 * side +1: the lumen is below (the upper wall). → [{ grp, a, b }]
 */
function venuleWall(p, { x0, x1, y, th, side = 1, cell, j0, emph = 'context' }) {
  const t = tone('endothelium', emph), tiles = [];
  const js = [];
  for (let x = j0; x > x0; x -= cell) js.unshift(x);
  for (let x = j0 + cell; x < x1; x += cell) js.push(x);
  const edges = [x0, ...js, x1 + 4];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i] + (i ? 0.9 : 0), b = edges[i + 1] - 0.9;
    const grp = g(p, { class: 'inf-tile' });
    const top = y - th / 2, h = th, mid = (a + b) / 2, bulge = Math.min(6, th * 0.7), ra = Math.min(h / 2, 4);
    const yl = side > 0 ? top + h : top;
    const d = side > 0
      ? `M${fx(a + ra)},${fx(top)}H${fx(b - ra)}Q${fx(b)},${fx(top)} ${fx(b)},${fx(top + ra)}V${fx(yl - ra)}Q${fx(b)},${fx(yl)} ${fx(b - ra)},${fx(yl)}H${fx(mid + 18)}Q${fx(mid)},${fx(yl + bulge * 1.5)} ${fx(mid - 18)},${fx(yl)}H${fx(a + ra)}Q${fx(a)},${fx(yl)} ${fx(a)},${fx(yl - ra)}V${fx(top + ra)}Q${fx(a)},${fx(top)} ${fx(a + ra)},${fx(top)}Z`
      : `M${fx(a + ra)},${fx(top + h)}H${fx(b - ra)}Q${fx(b)},${fx(top + h)} ${fx(b)},${fx(top + h - ra)}V${fx(top + ra)}Q${fx(b)},${fx(top)} ${fx(b - ra)},${fx(top)}H${fx(mid + 18)}Q${fx(mid)},${fx(top - bulge * 1.5)} ${fx(mid - 18)},${fx(top)}H${fx(a + ra)}Q${fx(a)},${fx(top)} ${fx(a)},${fx(top + ra)}V${fx(top + h - ra)}Q${fx(a)},${fx(top + h)} ${fx(a + ra)},${fx(top + h)}Z`;
    solid(grp, d, t, { size: th, line: true, lw: 1.1 });
    el('ellipse', { cx: fx(mid), cy: fx(side > 0 ? yl + bulge * 0.2 : top - bulge * 0.2), rx: Math.min(13, (b - a) * 0.2), ry: Math.max(2, th * 0.3), fill: t.nuc }, grp);
    tiles.push({ grp, a, b });
  }
  return { tiles, js };
}
/** a free nerve ending: a cased fibre whose end branches into fine tips (tips: [x, y]) */
function nerveEnding(p, { trunk, br, tips, emph = 'context' }) {
  const grp = g(p, { class: 'inf-nerve' });
  const ink = emph === 'subject' ? INKS.nerveS : INKS.nerveC;
  const c = F.spline([...trunk.slice().reverse()], 80);
  const draw = (pts, w) => {
    el('path', { d: polyD(pts), fill: 'none', stroke: ink.line, 'stroke-width': w + 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
    el('path', { d: polyD(pts), fill: 'none', stroke: ink.lit, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  };
  draw(c.pts, emph === 'subject' ? 3.4 : 2.6);
  for (const t of tips) {
    const m = [(br[0] + t[0]) / 2 + (t[0] - br[0]) * 0.1, (br[1] + t[1]) / 2];
    draw(F.spline([br, m, t], 10).pts, 1.6);
    F.dot(grp, t[0], t[1], 2.6, ink);
  }
  return { grp, c };
}
/** a dividing bacterium: a rod pinched at its middle (two nucleoids) */
function pinched(p, { x, y, len, w, ang = 0, emph = 'subject' }) {
  const t = tone('bacteria', emph), grp = g(p, { class: 'fk-bacterium inf-pinched' });
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), L = len / 2, W = w / 2;
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const u = -L + (i / 40) * 2 * L;
    const ends = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(u) - (L - W)) / W, 2))));
    const waist = 1 - 0.42 * Math.exp(-Math.pow(u / (W * 0.8), 2));
    pts.push([u, -W * ends * waist]);
  }
  const outline = [...pts, ...pts.slice().reverse().map(([u, v]) => [u, -v])].map(([u, v]) => P2(u, v));
  F.cellBody(grp, polyD(outline, true), t, { size: w, lw: Math.max(1.6, w * 0.16) });
  for (const s of [-1, 1]) {
    const [cx, cy] = P2(s * L * 0.48, 0);
    el('path', { d: F.ellipseD(cx, cy, L * 0.2, W * 0.3), fill: 'none', stroke: t.nucSh, 'stroke-width': Math.max(0.9, w * 0.08), transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})` }, grp);
  }
  return { grp };
}
/** prostaglandin: a lipid messenger, a five-carbon ring with two tails (a hairpin), in its sender's colour */
function prostaglandin(p, { x, y, s = 1, ang = 0, from = 'macrophage' }) {
  const R = ramp(from), grp = g(p, { class: 'inf-pg', transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` });
  const r = 2.6 * s;
  const ring = Array.from({ length: 5 }, (_, i) => polar(x, y, r, -90 + i * 72));
  const [ax, ay] = ring[1], [bx, by] = ring[4];
  for (const [sx, sy, k] of [[ax, ay, 1], [bx, by, -1]]) {
    el('path', { d: polyD([[sx, sy], [sx + 3.4 * s, sy + k * 0.8 * s], [sx + 6.4 * s, sy + k * 0.2 * s]]), fill: 'none', stroke: R.rim, 'stroke-width': Math.max(1, 1.1 * s), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  }
  solid(grp, polyD(ring, true), { lit: R.mid, sh: mix(R.mid, R.rim, 0.3), line: R.rim }, { size: 2 * r, line: true, lw: Math.max(0.8, 0.9 * s), e: Math.max(0.6, r * 0.3) });
  return grp;
}
/** bradykinin: a short peptide (beads on a string) in the plasma's blue; n beads */
function bradykinin(p, { x, y, ang = 0, r = 1.8, n = 5 }) {
  const grp = g(p, { class: 'inf-bk' });
  const pts = Array.from({ length: n }, (_, i) => polar(x, y, (i - (n - 1) / 2) * r * 1.7, ang + (i % 2 ? 14 : -14)));
  el('path', { d: polyD(pts), fill: 'none', stroke: LY.rim, 'stroke-width': Math.max(0.8, r * 0.5) }, grp);
  for (const [bx, by] of pts) F.dot(grp, bx, by, r, { lit: LY.mid, sh: mix(LY.mid, LY.rim, 0.45) });
  return grp;
}
/** a pattern-recognition receptor on a cell's edge: a stalk and a horseshoe head that opens outward */
function sensorPin(p, { x, y, ang, len = 18, hr = 8, emph = 'subject' }) {
  const t = tone('macrophage', emph), grp = g(p, { class: 'inf-sensor' });
  const [hx, hy] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: t.line, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, grp);
  const [cx, cy] = polar(hx, hy, hr * 0.6, ang);
  const a0 = ang + 180 + 50, a1 = ang + 180 - 50 + 360;
  const out = [], inn = [];
  for (let i = 0; i <= 16; i++) { const a = a0 + ((a1 - a0) * i) / 16; out.push(polar(cx, cy, hr, a)); inn.push(polar(cx, cy, hr * 0.5, a)); }
  solid(grp, polyD([...out, ...inn.reverse()], true), { lit: t.lit, sh: t.sh, line: t.line }, { size: hr, line: true, lw: 1.1 });
  return { grp, cup: [cx, cy] };
}

// adhesion molecules at molecular scale (px), the two halves of each pair
function selectin(p, { x, y, dir = 1, len = 46, ang = 0, emph = 'subject' }) {
  const grp = g(p, { class: 'inf-selectin', opacity: emph === 'subject' ? null : EMOP[emph], transform: ang ? `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` : null });
  const n = 4, seg = (len - 16) / n;
  for (let i = 0; i < n; i++) solid(grp, F.ellipseD(x, y + dir * (seg * (i + 0.5)), 4, seg * 0.55), INKS.lining, { size: 8, line: true, lw: 1 });
  solid(grp, circleD(x, y + dir * (len - 13), 3.4), INKS.lining, { size: 7, line: true, lw: 1 });
  const hy = y + dir * (len - 5);
  solid(grp, `M${fx(x - 7)},${fx(hy - dir * 4)}Q${fx(x)},${fx(hy - dir * 9)} ${fx(x + 7)},${fx(hy - dir * 4)}Q${fx(x + 8)},${fx(hy + dir * 6)} ${fx(x)},${fx(hy + dir * 6)}Q${fx(x - 8)},${fx(hy + dir * 6)} ${fx(x - 7)},${fx(hy - dir * 4)}Z`, INKS.lining, { size: 12, line: true, lw: 1.1 });
  return { grp };
}
function psgl1(p, { x, y, dir = -1, len = 40, ang = 0 }) {
  const grp = g(p, { class: 'inf-psgl1', transform: ang ? `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` : null });
  el('line', { x1: x, y1: y, x2: x, y2: y + dir * (len - 4), stroke: INKS.neut.line, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, grp);
  el('line', { x1: x, y1: y, x2: x, y2: y + dir * (len - 4), stroke: INKS.neut.lit, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, grp);
  solid(grp, rrect(x, y + dir * (len - 2), 7, 6, 2), INKS.neut, { size: 6, line: true, lw: 1 });
  return { grp };
}
function icam1(p, { x, y, dir = 1, dw = 18, dh = 15, emph = 'subject' }) {
  const grp = g(p, { class: 'inf-icam', opacity: emph === 'subject' ? null : EMOP[emph] });
  for (let i = 0; i < 5; i++) solid(grp, rrect(x, y + dir * (dh * (i + 0.5) + i * 1.5), dw, dh, dw * 0.4), INKS.lining, { size: dw, line: true, lw: 1.1 });
  return { grp, tip: [x, y + dir * (5 * dh + 7)] };
}
/** an integrin (LFA-1): α and β legs and a headpiece. open stands tall (len) with a ligand cup; bent
 *  stands half as tall, folded at the knee, its head turned down toward the cell's own membrane */
function integrin(p, { x, y, dir = -1, len = 96, open = true, emph = 'subject' }) {
  const grp = g(p, { class: 'inf-integrin', opacity: emph === 'subject' ? null : EMOP[emph] });
  const hw = 34, hh = 20;
  const legs = (pts) => {
    el('path', { d: polyD(pts), fill: 'none', stroke: INKS.neut.line, 'stroke-width': 8.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
    el('path', { d: polyD(pts), fill: 'none', stroke: INKS.neut.lit, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  };
  if (!open) {
    // up to the knee at half height, then folded back down beside the legs
    const kn = y + dir * len * 0.5;
    const hx = x + 22, hy = y + dir * (hh / 2 + 3);
    for (const dx of [-7, 7]) legs([[x + dx, y], [x + dx * 0.9, kn], [hx - 4 + dx * 0.55, hy + dir * hh * 0.3]]);
    solid(grp, rrect(hx, hy, hw * 0.78, hh, 6), INKS.neut, { size: hh, line: true, lw: 1.2 });
    el('line', { x1: hx, y1: hy - hh / 2, x2: hx, y2: hy + hh / 2, stroke: INKS.neut.line, 'stroke-width': 1 }, grp);
    return { grp, tip: [x, kn + dir * 4] };
  }
  const knee = y + dir * len * 0.62;
  for (const dx of [-8, 8]) legs([[x + dx, y], [x + dx * 0.8, knee], [x + dx * 0.7, y + dir * (len - 16)]]);
  const hx = x, hy = y + dir * (len - 8), ty = hy + dir * hh / 2;
  const cup = `M${fx(hx - hw / 2)},${fx(hy - dir * hh / 2)}V${fx(ty)}H${fx(hx - 10)}Q${fx(hx)},${fx(ty - dir * 11)} ${fx(hx + 10)},${fx(ty)}H${fx(hx + hw / 2)}V${fx(hy - dir * hh / 2)}Z`;
  solid(grp, cup, INKS.neut, { size: hh, line: true, lw: 1.2 });
  el('line', { x1: hx, y1: hy - dir * hh / 2, x2: hx, y2: ty - dir * 6, stroke: INKS.neut.line, 'stroke-width': 1 }, grp);
  return { grp, tip: [hx, ty - dir * 8] };
}
function chemoReceptor(p, { x, y }) {
  const grp = g(p, { class: 'inf-receptor' });
  for (let i = 0; i < 7; i++) solid(grp, rrect(x - 15 + i * 5, y, 4.6, 26, 2), INKS.neut, { size: 4.6, line: true, lw: 0.9 });
  return { grp, pocket: [x, y - 13] };
}
function wallChemokine(p, { x, y, dir = 1, len = 70, r = 5 }) {
  const grp = g(p, { class: 'inf-wallchemo' });
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([x + Math.sin(i * 1.4) * 3, y + dir * (len - r) * (i / 10)]);
  el('path', { d: polyD(pts), fill: 'none', stroke: INK.type3, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  F.cytokine(grp, { x, y: y + dir * len, r, from: 'macrophage' });
  return { grp, dot: [x, y + dir * len] };
}
/** a neutrophil squeezing up through a junction at (x, y): an hourglass, half in the lumen, half out */
function squeezing(p, { x, y, r = 16, gap = 8, emph = 'subject' }) {
  const t = tone('neutrophil', emph), grp = g(p, { class: 'fk-neutrophil inf-squeeze' });
  const up = [x + 2, y - r * 0.95], dn = [x - 3, y + r * 0.85];
  const ru = r * 0.8, rd = r * 0.72, w = gap / 2;
  const d = `M${fx(x - w)},${fx(y)}C${fx(x - w)},${fx(y - 4)} ${fx(up[0] - ru * 1.1)},${fx(up[1] + ru * 0.7)} ${fx(up[0] - ru)},${fx(up[1])}`
    + `A${fx(ru)},${fx(ru)} 0 0 1 ${fx(up[0] + ru)},${fx(up[1])}C${fx(up[0] + ru * 1.1)},${fx(up[1] + ru * 0.7)} ${fx(x + w)},${fx(y - 4)} ${fx(x + w)},${fx(y)}`
    + `C${fx(x + w)},${fx(y + 4)} ${fx(dn[0] + rd * 1.1)},${fx(dn[1] - rd * 0.7)} ${fx(dn[0] + rd)},${fx(dn[1])}`
    + `A${fx(rd)},${fx(rd)} 0 0 1 ${fx(dn[0] - rd)},${fx(dn[1])}C${fx(dn[0] - rd * 1.1)},${fx(dn[1] - rd * 0.7)} ${fx(x - w)},${fx(y + 4)} ${fx(x - w)},${fx(y)}Z`;
  F.cellBody(grp, d, t, { size: 2 * r, lw: Math.max(1.6, r * 0.09) });
  const nt = { lit: mix(t.nuc, t.line, 0.28), sh: mix(t.nucSh, t.line, 0.4) };
  const lobes = [[up[0] - ru * 0.35, up[1] - ru * 0.1], [up[0] + ru * 0.35, up[1] + ru * 0.05], [dn[0], dn[1] + rd * 0.1]];
  el('path', { d: polyD(lobes), fill: 'none', stroke: nt.sh, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, grp);
  for (const [lx, ly] of lobes) solid(grp, circleD(lx, ly, r * 0.2), nt, { size: r * 0.4 });
  return { grp };
}
/** a monocyte: a round cell larger than a neutrophil, a kidney-shaped nucleus, the macrophage's tone */
function monocyte(p, { x, y, r = 19, emph = 'subject' }) {
  const t = tone('macrophage', emph), grp = g(p, { class: 'inf-monocyte' });
  F.cellBody(grp, F.blobD(x, y, (a) => r * (1 + 0.03 * Math.sin(5 * a))), t, { size: 2 * r, lw: Math.max(1.6, r * 0.09) });
  const nx = x + r * 0.06, ny = y + r * 0.04;
  const R = (a) => r * 0.5 * (1 - 0.38 * Math.exp(-Math.pow(Math.atan2(Math.sin(a + 2.2), Math.cos(a + 2.2)) / 0.55, 2)));
  solid(grp, F.blobD(nx, ny, R), { lit: t.nuc, sh: t.nucSh }, { size: r });
  return { grp };
}
/** a mast cell after it has released its granules: the kit's body and nucleus, two granules left
 *  (kit request: mastCell({ state: 'spent' }); release: 1 still holds 17 of its 23 granules) */
function spentMast(p, { x, y, r = 22, seed = 7, emph = 'faint' }) {
  const t = tone('mast', emph), grp = g(p, { class: 'fk-mast inf-mast-spent' });
  const ph = F.rng(seed * 43 + 9)() * 6;
  const R = (a) => r * (1 + 0.04 * Math.sin(3 * a + ph) + 0.025 * Math.sin(7 * a + ph * 2));
  F.cellBody(grp, F.blobD(x, y, R, { n: 72 }), t, { size: 2 * r, lw: Math.max(1.6, r * 0.09) });
  solid(grp, circleD(x + r * 0.04, y + r * 0.04, r * 0.32), { lit: t.nuc, sh: t.nucSh }, { size: r * 0.7 });
  for (const a of [40, 215]) { const [gx, gy] = polar(x, y, r * 0.66, a); F.dot(grp, gx, gy, Math.max(1.3, r * 0.075), 'granM'); }
  return { grp };
}
/** a lymph capillary's closed start: a convex cap bulging back against the flow (pts[0] of c), in
 *  vesselAlong's wash and wall for that emphasis (kit request: vesselAlong's `blind` cap is concave) */
function lymphStart(p, c, w, emph) {
  const [x, y, deg] = c.pts[0];
  const [lx, ly] = polar(x, y, -w / 2, deg - 90), [rx, ry] = polar(x, y, w / 2, deg - 90);
  const arc = `M${fx(lx)},${fx(ly)}A${fx(w / 2)},${fx(w / 2)} 0 0 1 ${fx(rx)},${fx(ry)}`;
  el('path', { d: `${arc}Z`, fill: mix(tone('lymph', emph).wash, INK.paper, 0.15), stroke: 'none', class: 'fk-ground' }, p);
  el('path', { d: arc, fill: 'none', stroke: tone('endothelium', emph === 'subject' ? 'context' : 'faint').line, 'stroke-width': 2 }, p);
}
/** a flap junction in a lymph capillary's wall at t (side -1 or +1): a gap in the wall line and one
 *  endothelial edge swung inward, so fluid can enter but not leave (kit request) */
function lymphFlap(p, c, w, t, side, emph) {
  const [x, y, deg] = c.at(t);
  const wash = mix(tone('lymph', emph).wash, INK.paper, 0.15), line = tone('endothelium', emph === 'subject' ? 'context' : 'faint').line;
  const n = deg + 90 * side;                                         // outward normal of that wall
  const [ax, ay] = polar(...polar(x, y, w / 2, n), -5, deg), [bx, by] = polar(...polar(x, y, w / 2, n), 5, deg);
  el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: wash, 'stroke-width': 4, 'stroke-linecap': 'butt' }, p);
  // the upstream edge swung in, leaning downstream (between the inward normal and the flow)
  const ix = -Math.cos(n * D2R), iy = -Math.sin(n * D2R), dx = Math.cos(deg * D2R), dy = Math.sin(deg * D2R);
  const fl = Math.min(10, w * 0.4), tx = ax + fl * (ix * 0.7 + dx * 0.7), ty = ay + fl * (iy * 0.7 + dy * 0.7);
  el('path', { d: `M${fx(ax)},${fx(ay)}L${fx(tx)},${fx(ty)}`, fill: 'none', stroke: line, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, p);
  return { gap: [(ax + bx) / 2, (ay + by) / 2], n };
}
/** a neutrophil holding an eaten bacterium in a phagosome (the kit's neutrophil plus the bubble) */
function eatingNeutrophil(p, { x, y, r, seed = 3, emph = 'subject', at = 40 }) {
  const grp = g(p, { class: 'inf-eating' });
  const n = F.neutrophil(grp, { x, y, r, seed, emph });
  const t = tone('neutrophil', emph);
  const [px, py] = polar(x, y, r * 0.42, at);
  el('circle', { cx: px, cy: py, r: r * 0.36, fill: mix(t.lit, INK.white, 0.4), stroke: t.line, 'stroke-width': 1.1 }, grp);
  F.bacterium(grp, { x: px, y: py, len: r * 0.5, w: r * 0.22, ang: at + 70, flagella: 0, emph: emph === 'subject' ? 'context' : 'faint' });
  return { grp, edge: n.edge };
}

// ================================================================== geometry
// Desktop: one wide section with a loupe on the right. Tablet and phone: the section on top and a
// window under it, the phone's arrangement scaled to the tablet's width (sizes grow less than spacing).
function wide() {
  const W = 1152, H = 660;
  const ven = { x0: 300, x1: W + 8, y: 532, h0: 34, h1: 48, th: 9, cell: 80, j0: 380 };
  const rN = 16;
  const roll = ven.y - ven.h1 + rN + 1, wallY = ven.y - ven.h1 - ven.th / 2;
  return {
    name: 'desktop', W, H, wide: true,
    clock: [16, 34],
    skin: { y: 62, th: 54, A: 18, bx: 470, bs: 170, rete: 4, cell: 26 },
    spl: { tip: [442, 226], ang: 39, len: 460, w: 30, slide: 150 },
    bact: { cx: 474, cy: 254, rx: 46, ry: 25, len: 8, w: 3.8 },
    rN, rR: 9.5, rB: 8,
    mac: [592, 270, 25], mac2: [432, 334, 24],
    mast: [196, 346, 21],
    fibro: [[690, 262, 60, 11, -14], [112, 176, 54, 10, 14]],
    coll: [[22, 146, 168, 158, 4, 0], [24, 330, 140, 340, 3, 0], [620, 330, 760, 322, 4, 1], [246, 196, 330, 206, 3, 1], [628, 196, 748, 208, 3, 0]],
    nerve: { tips: [[512, 132], [538, 126], [564, 134]], br: [540, 164], trunk: [[540, 164], [538, 222], [530, 312], [492, 388], [402, 440], [240, 456], [-8, 462]] },
    art: { x0: -6, x1: 150, y: ven.y, rest: [9, 13], open: [15, 7] },
    caps: (r) => [[[146, ven.y - r * 0.4], [190, ven.y - 26], [250, ven.y - 30], [ven.x0 + 4, ven.y - 18]], [[146, ven.y + r * 0.4], [190, ven.y + 24], [250, ven.y + 30], [ven.x0 + 4, ven.y + 18]]],
    ven, roll, wallY,
    leaks: [380, 540], exit: 620, gapW: 14,
    lymph: [[300, 250], [240, 248], [160, 244], [60, 236], [-14, 230]], lymphW: 26, lymphFlaps: [0.1, 0.26],
    flow: { x: 980, y: ven.y, len: [56, 96, 30] },
    // the neutrophils, the monocyte and the dead: a pose per step (null: not shown)
    actors: actorsWide(ven, rN, roll, wallY),
    pus: [470, 292],
    view: { kind: 'mag', x: 784, y: 120, w: 352, h: 348 },
    src: [[466, 242, 34], [552, 258, 28], [70, ven.y, 30], [540, wallY, 24], [538, 132, 26], [495, roll, 24], [525, roll - 4, 24], [528, 238, 24], [592, 270, 34]],
  };
}
function actorsWide(ven, r, roll, wallY) {
  const P = (x, y, look, extra = {}) => ({ x, y, look, ...extra });
  const pass = [P(860, ven.y + 6, 'roundC'), P(1100, ven.y - 12, 'roundC')];
  return [
    { id: 'p1', poses: [null, ...Array(5).fill(pass[0]), null, null, null, null] },
    { id: 'p2', poses: [null, ...Array(5).fill(pass[1]), null, null, null, null] },
    { id: 'A', poses: [null, null, null, null, null, null, P(400, roll, 'round'), P(432, roll, 'round'), null, null] },
    { id: 'B', poses: [null, null, null, null, null, null, P(495, roll, 'round'), P(525, roll - 4, 'flat'), P(566, 404, 'crawl', { pol: -125 }), null] },
    { id: 'C', poses: [null, null, null, null, null, null, P(590, roll, 'round'), P(620, wallY, 'squeeze'), P(528, 238, 'eat', { at: 210 }), null] },
    { id: 'D', poses: [null, null, null, null, null, null, P(680, roll, 'round'), P(600, 404, 'crawl', { pol: -150 }), P(470, 290, 'dead'), null] },
    { id: 'H', poses: [null, null, null, null, null, null, null, null, P(432, 236, 'eat', { at: -20 }), null] },
    { id: 'E', poses: [null, null, null, null, null, null, null, null, P(502, 302, 'dead'), P(486, 284, 'deadS')] },
    { id: 'F', poses: [null, null, null, null, null, null, null, null, P(444, 304, 'dead'), P(456, 300, 'deadS')] },
    { id: 'G', poses: [null, null, null, null, null, null, null, null, P(530, 288, 'dead'), null] },
    { id: 'M', kind: 'mono', poses: [null, null, null, null, null, null, null, null, P(442, ven.y - ven.h1 + 21, 'mono'), null] },
  ];
}
function tall(W) {
  const ph = W < 400, sx = W / 328, sy = ph ? 1 : 1.16, k = ph ? 1 : 1.22;
  const P = (x, y) => [x * sx, y * sy];
  const H = ph ? 812 : 860;
  const vy = 336 * sy;
  const ven = { x0: 96 * sx, x1: W + 6, y: vy, h0: 24 * k, h1: 34 * k, th: 7 * k, cell: 62 * k, j0: 150 * sx };
  const rN = 12 * k;
  const roll = ven.y - ven.h1 + rN + 1, wallY = ven.y - ven.h1 - ven.th / 2;
  const gx = (x) => x * sx;
  const view = ph ? { kind: 'mag', x: 0, y: 420, w: W, h: 380 } : { kind: 'mag', x: (W - 380) / 2, y: 486, w: 380, h: 360 };
  return {
    name: ph ? 'compact' : 'tablet', W, H, wide: false, k,
    clock: [12, 30],
    skin: { y: 68 * sy, th: 30 * k, A: 7 * k, bx: 150 * sx, bs: 100 * sx, rete: 3, cell: 18 * k },
    spl: (() => { const t = P(124, 150), b = P(-30, 44), d = Math.hypot(t[0] - b[0], t[1] - b[1]); return { tip: t, ang: Math.atan2(t[1] - b[1], t[0] - b[0]) / D2R, len: d * 1.6, w: 20 * k, slide: 90 * k }; })(),
    bact: { cx: gx(146), cy: 160 * sy, rx: 28 * sx, ry: 16 * sy, len: 6.6 * k, w: 3.2 * k },
    rN, rR: 7 * k, rB: 6.5 * k,
    mac: [...P(234, 178), 19 * k], mac2: [...P(112, 238), 17 * k],
    mast: [...P(36, 250), 15 * k],
    fibro: [[...P(286, 112), 40 * k, 8 * k, -16], [...P(36, 130), 36 * k, 8 * k, 20]],
    coll: [[...P(4, 110), ...P(70, 118), 3, 0], [...P(250, 236), ...P(320, 228), 3, 1], [...P(110, 250), ...P(170, 256), 3, 1], [...P(266, 150), ...P(318, 146), 0, 0]],
    nerve: { tips: [P(196, 110), P(214, 106), P(232, 112)], br: P(214, 132), trunk: [P(214, 132), P(208, 160), P(198, 214), P(150, 262), P(70, 284), P(-6, 290)] },
    art: { x0: -6, x1: 46 * sx, y: ven.y, rest: [6 * k, 9 * k], open: [10 * k, 5 * k] },
    caps: (r) => [[[44 * sx, ven.y - r * 0.4], [64 * sx, ven.y - 18 * k], [ven.x0 + 4, ven.y - 13 * k]], [[44 * sx, ven.y + r * 0.4], [64 * sx, ven.y + 18 * k], [ven.x0 + 4, ven.y + 13 * k]]],
    ven, roll, wallY,
    leaks: [gx(150), gx(150) + ven.cell], exit: gx(150) + 2 * ven.cell, gapW: 10 * k,
    lymph: [P(96, 190), P(60, 188), P(20, 182), P(-10, 178)], lymphW: 18 * k, lymphFlaps: [0.14, 0.4],
    flow: { x: W - 56 * sx, y: ven.y, len: [30 * k, 52 * k, 16 * k] },
    actors: actorsTall(ven, rN, roll, wallY, sx, sy, k),
    pus: P(146, 186),
    view,
    src: [[...P(140, 160), 22 * k], [...P(214, 166), 20 * k], [24 * sx, ven.y, 20 * k], [gx(150), wallY, 16 * k], [...P(214, 112), 18 * k], [gx(170), roll, 17 * k], [gx(186), roll - 3, 17 * k], [...P(176, 158), 17 * k], [...P(234, 178), 24 * k]],
  };
}
function actorsTall(ven, r, roll, wallY, sx, sy, k) {
  const P = (x, y, look, extra = {}) => ({ x: x * sx, y: y * sy, look, ...extra });
  const Q = (x, y, look, extra = {}) => ({ x: x * sx, y, look, ...extra });
  const ex = (150 * sx + 2 * ven.cell) / sx;
  return [
    { id: 'p1', poses: [null, ...Array(5).fill(Q(196, ven.y + 4 * k, 'roundC')), null, null, null, null] },
    { id: 'A', poses: [null, null, null, null, null, null, Q(120, roll, 'round'), Q(140, roll, 'round'), null, null] },
    { id: 'B', poses: [null, null, null, null, null, null, Q(170, roll, 'round'), Q(186, roll - 3, 'flat'), P(214, 252, 'crawl', { pol: -125 }), null] },
    { id: 'C', poses: [null, null, null, null, null, null, Q(230, roll, 'round'), Q(ex, wallY, 'squeeze'), P(176, 158, 'eat', { at: 210 }), null] },
    { id: 'D', poses: [null, null, null, null, null, null, null, P(244, 262, 'crawl', { pol: -150 }), P(146, 190, 'dead'), null] },
    { id: 'H', poses: [null, null, null, null, null, null, null, null, P(118, 150, 'eat', { at: -20 }), null] },
    { id: 'E', poses: [null, null, null, null, null, null, null, null, P(166, 196, 'dead'), P(150, 186, 'deadS')] },
    { id: 'F', poses: [null, null, null, null, null, null, null, null, P(126, 196, 'dead'), null] },
    { id: 'M', kind: 'mono', poses: [null, null, null, null, null, null, null, null, Q(170, ven.y - ven.h1 + 16 * k, 'mono'), null] },
  ];
}

// ================================================================== the magnified views (local units)
// Each draws into p round (0, 0), inside x ±150 and y ±135, in a window at least 328 × 360 (to the
// right of the section on desktop, under it on narrow stages), and returns its labels: at (the
// leader's target), name, gloss, fill and a slot in the window's top or bottom band (tl, tr, bl, br),
// or a fixed place [x, y, anchor] (local units) for titles and readouts.
function viewDivide(p, R) {
  F.splinter(R(p, 'splinter'), { x: -200, y: -168, len: 340, w: 74, ang: 39, emph: 'context' });
  const bg = R(p, 'bacteria');
  const B = (x, y, ang) => F.bacterium(bg, { x, y, len: 36, w: 15, ang, flagella: 0, emph: 'subject', seed: Math.round(Math.abs(x + y)) });
  B(18, -40, 24); B(-60, 32, -32); B(72, 22, 66); B(116, -62, -8); B(-6, 84, 8);
  pinched(R(p, 'dividing'), { x: 74, y: 96, len: 66, w: 15, ang: -16 });
  return [
    { at: [116, -62], name: 'Bacteria', gloss: ['carried in on the splinter'], fill: tone('bacteria').text, slot: 'tr' },
    { at: [74, 108], name: 'Dividing', gloss: ['one cell becomes two'], fill: tone('bacteria').text, slot: 'br' },
  ];
}
function viewSense(p, R) {
  const m = F.macrophage(R(p, 'macrophage'), { x: 98, y: 40, r: 76, emph: 'subject', seed: 4 });
  // the bacterium docks across three sensors: parallel stalks, each as long as it takes for its cup to
  // close on the bacterium's near surface, so the horseshoes visibly hold it
  const ANG = [198, 211, 224], hr = 9, bw = 28;
  const E = ANG.map((a) => m.edge(a, -1));
  const n1 = 211;
  const c1 = polar(E[1][0], E[1][1], 18 + hr * 0.6, n1);
  const [bx, by] = polar(c1[0], c1[1], bw / 2 - 3, n1);
  F.bacterium(R(p, 'bacteria'), { x: bx, y: by, len: 84, w: bw, ang: n1 + 90, flagella: 0, emph: 'context', seed: 5 });
  const v = [Math.cos((n1 + 180) * D2R), Math.sin((n1 + 180) * D2R)];   // from the bacterium toward the cell
  const stalks = [], sg = R(p, 'sensor', { pad: 6 });
  for (const [ex, ey] of E) {
    const reach = ((ex - bx) * v[0] + (ey - by) * v[1]) - (bw / 2 - 3);
    sensorPin(sg, { x: ex, y: ey, ang: n1, len: reach - hr * 0.6, hr });
    stalks.push(polar(ex, ey, (reach - hr * 0.6) * 0.45, n1));
  }
  F.chip(p, { x: 30, y: 54, r: 11, sign: 1, state: 'on' });
  const cg = R(p, 'cytokine', { pad: 6 }), kg = R(p, 'chemokine', { pad: 6 });
  for (const [x, y] of [[50, -62], [86, -78], [122, -52], [100, -112], [138, -96], [30, -96]]) F.cytokine(cg, { x, y, r: 5, from: 'macrophage' });
  for (const [x, y] of [[4, -120], [58, -128], [128, -128], [76, -104], [150, -70]]) F.cytokine(kg, { x, y, r: 3, from: 'macrophage' });
  return [
    { at: stalks[0], name: 'Sensors grip it', gloss: ['pattern-recognition receptors'], fill: tone('macrophage').text, slot: 'bl' },
    { at: [86, -78], name: 'Cytokines, chemokines', gloss: ['begin to pour out within the hour'], fill: tone('macrophage').text, slot: 'tr' },
    { at: [128, 104], name: 'Macrophage', gloss: [], fill: tone('macrophage').text, slot: 'br' },
  ];
}
function viewArtery(p, R) {
  arterySection(R(p, 'artery'), { x: -74, y: -40, r: 22, th: 22, rbc: [[0, 0]], emph: 'context' });
  arterySection(R(p, 'artery'), { x: 72, y: -40, r: 31, th: 12, rbc: [[-0.4, -0.3], [0.42, 0.28]], emph: 'subject' });
  F.arrow(p, [[-28, -40], [24, -40]], { color: INK.type2 });
  // blood per second through each: a count of red cells (flow rises with the radius to the fourth power)
  const row = (x0, n, emph) => { const rg = R(p, 'perSecond'); for (let i = 0; i < n; i++) F.redBloodCell(rg, { x: x0 + i * 19, y: 52, r: 7.5, view: 'face', emph }); };
  row(-74, 1, 'context');
  row(72 - 28.5, 4, 'subject');
  return [
    { name: 'At rest', caps: true, fill: INK.type2, fixed: [-74, 22, 'middle'] },
    { name: 'Relaxed', caps: true, fill: INK.type, fixed: [72, 22, 'middle'] },
    { name: 'Small artery, cut across', caps: true, fill: INK.type2, slot: 'tc' },
    { name: '1.4× wider, about 4× the blood', gloss: ['red cells per second: flow rises', 'with the radius to the fourth power'], note: 'Illustrative', fill: tone('rbc').text, fixed: [0, 92, 'middle'] },
  ];
}
function viewGap(p, R) {
  const en = tone('endothelium', 'subject');
  el('rect', { x: -220, y: 16, width: 440, height: 220, fill: LUMEN, class: 'fk-ground' }, p);
  const gw = 22;
  const tg = R(p, 'lining');
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -230 : gw / 2, xb = s < 0 ? -gw / 2 : 230;
    solid(tg, rrect((xa + xb) / 2, 0, xb - xa, 30, 8), en, { size: 30, line: true, lw: 1.4 });
    el('ellipse', { cx: s * 84, cy: 2, rx: 34, ry: 8, fill: en.nuc }, tg);
  }
  F.redBloodCell(R(p, 'rbc'), { x: 4, y: 33, r: 36, view: 'side', ang: 0, emph: 'subject' });
  F.verdictMark(p, { x: 58, y: 36, kind: 'no', s: 12 });
  const q = F.rng(31), fg = R(p, 'plasma', { pad: 4 }), yg = R(p, 'protein', { pad: 4 });
  for (const [x, y] of [[-70, 44], [-110, 74], [-40, 96], [64, 98], [102, 56], [128, 86], [-92, 116], [22, 118]]) F.dot(fg, x, y, 3, INKS.fluid);
  for (const [x, y, a] of [[0, -4, -80], [-26, -46, -110], [36, -60, -60], [-72, -72, -100], [80, -100, -70]]) F.yPin(yg, { x, y, ang: a, size: 10, variant: 'antibody' });
  for (let i = 0; i < 34; i++) { const a = -90 + (q() - 0.5) * 140, d = 18 + q() * 100; const [x, y] = polar(0, -16, d, a); if (y < -20 && y > -128) F.dot(fg, x, y, 3, INKS.fluid); }
  F.verdictMark(p, { x: 46, y: -30, kind: 'yes', s: 12 });
  return [
    { at: [-26, -50], name: 'Fluid and proteins pass', gloss: ['through the parted junction'], fill: INKS.fluidText, slot: 'tl' },
    { at: [-20, 44], name: 'Red cells are too big', gloss: ['for this gap'], fill: tone('rbc').text, slot: 'br' },
    { name: 'Tissue', caps: true, fill: INK.type2, fixed: [-150, -24, 'start'] },
    { name: 'Blood', caps: true, fill: INK.type2, fixed: [-150, 44, 'start'] },
  ];
}
function viewNerve(p0, R) {
  // a nerve ending, swollen at its tip, in tissue full of fluid; its fibre runs off to the lower right
  const ink = INKS.nerveS;
  const cx = -40, cy = -22;
  const p = R(p0, 'nerve'), fl = R(p0, 'fluid', { pad: 4 }), rcg = R(p0, 'nerveRcpt', { pad: 4 }), pgg = R(p0, 'pg', { pad: 6 }), bkg = R(p0, 'bradykinin', { pad: 6 }), top = g(p0);
  const fib = F.spline([[cx, cy], [16, 18], [76, 44], [140, 60], [210, 70]], 60).pts;
  el('path', { d: polyD(fib), fill: 'none', stroke: ink.line, 'stroke-width': 26, 'stroke-linecap': 'round' }, p);
  el('path', { d: polyD(fib), fill: 'none', stroke: ink.lit, 'stroke-width': 22, 'stroke-linecap': 'round' }, p);
  solid(p, circleD(cx, cy, 34), ink, { size: 68, line: true, lw: 1.6 });
  for (const [x, y] of [[-134, 50], [-112, 84], [-150, 10], [-80, 104], [-30, 86], [-150, -60], [-118, -100], [14, -90], [46, -60], [-6, 116], [80, 112], [116, -24], [140, 20]]) F.dot(fl, x, y, 3, INKS.fluid);
  // receptors on its surface, each holding its messenger: two prostaglandins (from the macrophage), one bradykinin
  const at = [];
  for (const [a, kind] of [[-150, 'pg'], [-108, 'bk'], [-66, 'pg']]) {
    const [ex, ey] = polar(cx, cy, 34, a), [hx, hy] = polar(cx, cy, 44, a);
    el('line', { x1: ex, y1: ey, x2: hx, y2: hy, stroke: ink.line, 'stroke-width': 3, 'stroke-linecap': 'round' }, rcg);
    const [rx, ry] = polar(cx, cy, 50, a);
    solid(rcg, circleD(rx, ry, 7), { lit: ink.lit, sh: ink.sh, line: ink.line }, { size: 14, line: true, lw: 1.1 });
    const [mx, my] = polar(cx, cy, 62, a);
    if (kind === 'pg') prostaglandin(pgg, { x: mx, y: my, s: 2.2, ang: a + 180, from: 'macrophage' });
    else bradykinin(bkg, { x: mx, y: my, ang: a + 90, r: 3.4, n: 5 });
    at.push([mx, my]);
  }
  F.chip(top, { x: cx, y: cy, r: 11, sign: 1, state: 'on' });
  // pressure from the swelling
  F.arrow(top, [[-150, -6], [-90, -14]], { color: INK.type2, w: 1.4 });
  F.arrow(top, [[-128, 62], [-80, 22]], { color: INK.type2, w: 1.4 });
  // the nerve fires: a train of spikes along its fibre
  const base = (u) => 62 + (u - 10) * 0.22;
  let x = 10;
  const tr = [[x, base(x)]];
  for (let k = 0; k < 4; k++) { x += 14; tr.push([x, base(x)]); tr.push([x + 3, base(x) - 26]); tr.push([x + 6, base(x + 6) + 5]); x += 6; tr.push([x, base(x)]); }
  tr.push([x + 14, base(x + 14)]);
  el('path', { d: polyD(tr), fill: 'none', stroke: INK.type, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, R(p0, 'spikes', { pad: 4 }));
  F.arrow(top, [[x + 18, base(x + 18)], [x + 42, base(x + 42)]], { color: INK.type, w: 1.4 });
  return [
    { at: at[0], name: 'Prostaglandins', gloss: ['from the macrophage'], fill: tone('macrophage').text, slot: 'tl' },
    { at: at[1], name: 'Bradykinin', gloss: ['cut from a blood protein'], fill: INKS.fluidText, slot: 'tr' },
    { at: [-114, 40], name: 'Pressure', gloss: ['from the swelling'], fill: INK.type, slot: 'bl' },
    { at: [70, 74], name: 'It fires more easily', gloss: ['spikes run to the spinal', 'cord, then the brain'], fill: INKS.nerveS.text, slot: 'br' },
  ];
}
function viewRoll(p, R) {
  const en = tone('endothelium', 'subject');
  const wy = -112, wth = 24, yF = wy + wth / 2;
  const lg = R(p, 'lining'), slg = R(p, 'selectin', { pad: 4 }), psg = R(p, 'psgl1', { pad: 4 });
  solid(lg, rrect(-90, wy, 200, wth, 8), en, { size: wth, line: true, lw: 1.3 });
  solid(lg, rrect(116, wy, 200, wth, 8), en, { size: wth, line: true, lw: 1.3 });
  el('ellipse', { cx: -90, cy: wy + 2, rx: 30, ry: 6, fill: en.nuc }, lg);
  const cx = -14, r = 56, cy = yF + 44 + r;
  const nc = F.neutrophil(R(p, 'neutrophil'), { x: cx, y: cy, r, emph: 'subject', seed: 5 });
  const pts = {};
  for (const [a, kind] of [[-124, 'snap'], [-104, 'hold'], [-88, 'hold'], [-70, 'hold'], [-54, 'new']]) {
    const [ex, ey] = nc.edge(a);
    const lp = kind === 'new' ? 28 : 24;
    const tp = polar(ex, ey, lp, a);
    psgl1(psg, { x: ex, y: ey, dir: -1, len: lp, ang: a + 90 });
    const fxp = tp[0] + (kind === 'snap' ? 18 : kind === 'new' ? -4 : 6);
    const dist = Math.hypot(tp[0] - fxp, tp[1] - yF), ang = Math.atan2(tp[1] - yF, tp[0] - fxp) / D2R - 90;
    selectin(slg, { x: fxp, y: yF, dir: 1, len: Math.max(24, kind === 'snap' ? dist - 16 : dist), ang });
    pts[kind] = tp;
  }
  for (const x of [96, 126]) selectin(slg, { x, y: yF, dir: 1, len: 40 });
  F.verdictMark(p, { x: pts.snap[0] - 16, y: pts.snap[1] + 2, kind: 'no', s: 10 });
  const arc = [];
  for (let a = 140; a >= 34; a -= 6) arc.push(polar(cx, cy, r + 18, a));
  F.arrow(p, arc, { color: INK.type2 });
  F.arrow(p, [[-150, 132], [-70, 132]], { color: INK.type2, w: 1.4 });
  return [
    { at: [pts.new[0] + 6, pts.new[1] + 4], name: 'Selectins catch', gloss: ['in front'], fill: INKS.lining.text, fixed: [150, -28, 'end'] },
    { at: [pts.snap[0] - 6, pts.snap[1] + 10], name: 'Let go', gloss: ['behind'], fill: INKS.lining.text, fixed: [-150, -28, 'start'] },
    { name: 'Vessel lining', caps: true, fill: INKS.lining.text, slot: 'tc' },
    { name: 'Blood flow', caps: true, fill: INK.type2, fixed: [-60, 137, 'start'] },
  ];
}
function viewGrip(p, R) {
  const yL = -80, yN = 64;
  el('rect', { x: -220, y: -240, width: 440, height: 240 + yL, fill: tone('endothelium', 'subject').wash, class: 'fk-ground' }, p);
  el('rect', { x: -220, y: yN, width: 440, height: 180, fill: tone('neutrophil', 'subject').wash, class: 'fk-ground' }, p);
  F.membrane(p, -220, 220, yL, 14, F.membraneTone('endothelium', 'subject'));
  F.membrane(p, -220, 220, yN, 14, F.membraneTone('neutrophil', 'subject'));
  const fL = yL + 7, fN = yN - 7;
  const icg = R(p, 'icam', { pad: 4 }), ing = R(p, 'integrin', { pad: 4 });
  icam1(icg, { x: -112, y: fL, dir: 1, emph: 'context' });
  const bi = integrin(ing, { x: -120, y: fN, dir: -1, len: 48, open: false, emph: 'context' });
  const rc = chemoReceptor(R(p, 'receptor', { pad: 4 }), { x: -40, y: fN + 6 });
  const ck = wallChemokine(R(p, 'wallChemo', { pad: 6 }), { x: -40, y: fL, dir: 1, len: rc.pocket[1] - fL - 8, r: 8 });
  F.chip(p, { x: -40, y: fN + 42, r: 11, sign: 1, state: 'on' });
  F.arrow(p, [[-24, fN + 42], [38, fN + 42], [38, fN + 16]], { color: INK.type2 });
  const ic = icam1(icg, { x: 38, y: fL, dir: 1 });
  integrin(ing, { x: 38, y: fN, dir: -1, len: fN - ic.tip[1] + 6, open: true });
  const ic2 = icam1(icg, { x: 110, y: fL, dir: 1 });
  integrin(ing, { x: 110, y: fN, dir: -1, len: fN - ic2.tip[1] + 6, open: true });
  return [
    { at: [110, ic2.tip[1] - 4], name: 'Integrins grip ICAM-1', gloss: [], fill: INK.type, slot: 'tr' },
    { at: [ck.dot[0] - 9, ck.dot[1]], name: 'Chemokine on the wall', gloss: ['switches integrins on'], fill: tone('macrophage').text, slot: 'bl' },
    { at: [bi.tip[0] - 8, bi.tip[1] - 8], name: 'Still bent: no grip', gloss: [], fill: INK.type2, slot: 'tl' },
    { name: 'Vessel lining', caps: true, fill: INKS.lining.text, fixed: [0, -98, 'middle'] },
    { name: 'Neutrophil', caps: true, fill: INKS.neut.text, fixed: [150, 116, 'end'] },
  ];
}
function viewEngulf(p0, R) {
  const cx = -40, cy = -16, r = 60;
  const p = R(p0, 'neutrophil');
  const n = F.neutrophil(p, { x: cx, y: cy, r, emph: 'subject', seed: 8 });
  const t = tone('neutrophil', 'subject');
  // inside: a bacterium in a phagosome
  el('circle', { cx: cx - 18, cy: cy + 18, r: 19, fill: mix(t.lit, INK.white, 0.4), stroke: t.line, 'stroke-width': 1.3 }, p);
  F.bacterium(p, { x: cx - 18, y: cy + 18, len: 26, w: 11, ang: 30, flagella: 0, emph: 'context' });
  // at its edge: arms of membrane closing round the next one
  const [bx, by] = n.edge(-38, 8);
  for (const s of [-1, 1]) {
    const [ax, ay] = n.edge(-38 + s * 22, -2), [tx, ty] = polar(bx, by, 16, -38 + s * 64), [ix, iy] = n.edge(-38 + s * 8, -4);
    F.cellBody(p, `M${fx(ax)},${fx(ay)}Q${fx((ax + tx) / 2 + s * 4)},${fx((ay + ty) / 2 - 6)} ${fx(tx)},${fx(ty)}Q${fx((ax + tx) / 2 - s * 2)},${fx((ay + ty) / 2 + 2)} ${fx(ix)},${fx(iy)}Z`, t, { size: 16, lw: 2 });
  }
  F.bacterium(R(p0, 'bacteria'), { x: bx, y: by, len: 28, w: 12, ang: -38 + 90, flagella: 0, emph: 'subject' });
  // a neutrophil that has died: shrunk and broken into fragments, among dead bacteria and fluid
  const dg = R(p0, 'deadNeutrophil'), pg = R(p0, 'pus', { pad: 4 });
  F.apoptoticBody(dg, { x: 84, y: 72, r: 26, entity: 'neutrophil', seed: 4, chromatin: 2, emph: 'subject' });
  F.apoptoticBody(dg, { x: 122, y: 40, r: 12, entity: 'neutrophil', seed: 7, chromatin: 1, emph: 'subject' });
  for (const [x, y, a] of [[36, 104, 20], [128, 88, -40], [100, 116, 60]]) F.bacterium(pg, { x, y, len: 22, w: 9, ang: a, flagella: 0, emph: 'faint' });
  for (const [x, y] of [[56, 64], [148, 64], [70, 122], [134, 120], [20, 84]]) F.dot(pg, x, y, 3, INKS.fluid);
  return [
    { at: [cx - 26, cy + 26], name: 'Eaten', gloss: ['a bacterium in a phagosome'], fill: INKS.neut.text, slot: 'bl' },
    { at: [bx - 4, by - 6], name: 'Engulfing the next', gloss: [], fill: INKS.neut.text, slot: 'tl' },
    { at: [104, 56], name: 'Dead neutrophil', gloss: ['most shrink and break up', '(apoptosis); some burst'], fill: INKS.neut.text, slot: 'tr' },
  ];
}
function viewClear(p, R) {
  const m = F.macrophage(R(p, 'macrophage'), { x: 24, y: 14, r: 86, emph: 'subject', seed: 3, engulfed: { entity: 'neutrophil', seed: 3 } });
  F.apoptoticBody(R(p, 'deadNeutrophil'), { x: -122, y: -70, r: 15, entity: 'neutrophil', seed: 6, chromatin: 2, emph: 'context' });
  const fb = R(p, 'fibroblast');
  F.fibroblast(fb, { x: 110, y: -112, len: 84, w: 15, ang: -10, emph: 'context' });
  F.collagen(fb, { x0: 54, y0: -128, x1: 150, y1: -134, n: 2, gap: 7, amp: 2.2, wave: 10 });
  return [
    { at: m.at.engulfed, name: 'A dead neutrophil, eaten', gloss: [], fill: tone('macrophage').text, slot: 'bl' },
    { at: [-50, -44], name: 'Repair mode', gloss: ['its signals turn to healing'], fill: tone('macrophage').text, slot: 'tl' },
  ];
}
const VIEWS = [viewDivide, viewSense, viewArtery, viewGap, viewNerve, viewRoll, viewGrip, viewEngulf, viewClear];

// ================================================================== overview labels per step
// [key, name, gloss, fill, text place, leader targets]; text places per arrangement
function overviewLabels(G) {
  const W = G.W, V = G.ven;
  const lower = V.y + V.h1 + V.th;
  const bt = tone('bacteria').text, mt = tone('macrophage').text, ms = tone('mast').text;
  const [lfx, lfy, lfd] = F.spline(G.lymph).at(G.lymphFlaps[1]), flapOut = polar(lfx, lfy, G.lymphW / 2 + 7, lfd - 90);
  if (G.wide) {
    const below = 616;
    const P2 = 404, P3 = 252;
    return [
      [{ name: 'Splinter', gloss: ['far larger than any cell'], fill: INK.type, at: [300, 28], to: [[224, 46]] },
        { name: 'Small blood vessel', gloss: ['a venule'], fill: INK.type, at: [620, below], to: [[620, V.y + V.h0 + V.th]] },
        { caps: 'Skin', fill: tone('healthy').text, at: [16, 100], anchor: 'start' }],
      [{ name: 'Histamine', gloss: ['from the mast cell'], fill: ms, at: [P3, 300], to: [[214, 330]] },
        { name: 'Chemokine gradient', gloss: ['densest at the bacteria'], fill: mt, at: [P3, 374], to: [[418, 410]] }],
      [{ name: 'Small artery relaxes', gloss: ['more warm blood', 'from the core'], fill: INK.type, at: [16, P2], to: [[60, V.y - 15 - 7]] },
        { name: 'The venule fills', gloss: ['red, hot skin'], fill: INK.type, at: [620, below], to: [[620, lower]] },
        { name: 'Histamine and prostaglandins', gloss: ['from the mast cell and others'], fill: ms, at: [P3, 292], to: [[214, 330]] }],
      [{ name: 'Fluid leaks out', gloss: ['through parted junctions'], fill: INKS.fluidText, at: [P3, 392], to: [[372, G.wallY - 12]] },
        { name: 'Skin swells', gloss: [], fill: INK.type, at: [600, 30], to: [[560, 52]] },
        { name: 'Blood left behind thickens and slows', gloss: [], fill: INK.type, at: [620, below], to: [[620, lower]] }],
      [{ name: 'Nerve ending', gloss: [], fill: INKS.nerveS.text, at: [600, 30], to: [[558, 122]] },
        { name: 'Pain signal', gloss: ['to the spinal cord,', 'then the brain'], fill: INKS.nerveS.text, at: [16, P2], to: [[40, 459]] }],
      [{ name: 'Neutrophils roll', gloss: ['along the wall'], fill: INKS.neut.text, at: [430, below], to: [[495, G.roll + 18], [590, G.roll + 18]] },
        { name: 'Blood flow has slowed', gloss: [], fill: INK.type, at: [W - 16, below], anchor: 'end', to: [[G.flow.x, G.flow.y + 8]] }],
      [{ name: 'Rolling', gloss: [], fill: INK.type2, at: [340, below], to: [[432, G.roll + 18]] },
        { name: 'Stops, flattens', gloss: [], fill: INKS.neut.text, at: [470, below + 22], to: [[525, G.roll + 10]] },
        { name: 'Squeezing out', gloss: [], fill: INKS.neut.text, at: [624, below], to: [[618, G.wallY + 16]] },
        { name: 'Out in the tissue', gloss: [], fill: INK.type2, at: [632, 420], to: [[612, 410]] }],
      [{ name: 'Pus', gloss: ['dead neutrophils', 'and bacteria'], fill: INKS.neut.text, at: [P3, 330], to: [[440, 300]] },
        { name: 'Monocyte', gloss: ['becomes a macrophage'], fill: mt, at: [470, below], to: [[442, lower - 8]] }],
      [{ name: 'Fluid drains away', gloss: ['into a lymph vessel'], fill: INKS.fluidText, at: [16, 296], to: [flapOut] },
        { name: 'Splinter out', gloss: ['the skin has closed'], fill: INK.type, at: [300, 28], to: [splinterTrack(G).u] },
        { name: 'New macrophage', gloss: ['from a monocyte'], fill: mt, at: [P3, 392], to: [[420, 352]] },
        { name: 'Small artery tightens', gloss: [], fill: INK.type, at: [16, P2], to: [[60, V.y - 9 - 13]] },
        { name: 'Junctions closed, less blood', gloss: [], fill: INK.type2, at: [620, below], to: [[620, lower]] }],
    ];
  }
  const below = lower + 26;
  const k = G.k, sx = W / 328, sy = G.name === 'compact' ? 1 : 1.16;
  const X = (x) => x * sx, Y = (y) => y * sy;
  const drainAt = F.spline(G.lymph).at(0.3).slice(0, 2);   // inside the lymph capillary, among its drops
  return [
    [{ name: 'Splinter', gloss: [], fill: INK.type, at: [X(120), Y(58)], to: [[X(46), Y(92)]] },
      { name: 'Small blood vessel', gloss: [], fill: INK.type, at: [W / 2, below], anchor: 'middle', to: [[W / 2, lower]] }],
    [{ name: 'Histamine', gloss: [], fill: ms, at: [X(56), Y(220)], to: [[G.mast[0] + G.mast[2] * 0.7, G.mast[1] - G.mast[2] * 0.7]] }],
    [{ name: 'Small artery relaxes', gloss: [], fill: INK.type, at: [12, below], to: [[X(22), lower - V.h1 + 6 * k]] }],
    [{ name: 'Fluid leaks out', gloss: [], fill: INKS.fluidText, at: [W / 2, below], anchor: 'middle', to: [[G.leaks[1], G.wallY - 10]] }],
    // beside its tips, left of the loupe's ring (the ring's fan lines cut off the room to the right)
    [{ name: 'Nerve ending', gloss: [], fill: INKS.nerveS.text, at: [G.nerve.tips[0][0] - X(4) - 4, G.nerve.tips[0][1] + 4], anchor: 'end' }],
    [{ name: 'Neutrophils roll', gloss: [], fill: INKS.neut.text, at: [W / 2, below], anchor: 'middle', to: [[G.actors.find((a) => a.id === 'B').poses[6].x, G.roll + G.rN]] }],
    [{ name: 'Squeezing out', gloss: [], fill: INKS.neut.text, at: [W / 2, below], anchor: 'middle', to: [[G.exit, G.wallY + 12]] }],
    [{ name: 'Pus', gloss: [], fill: INKS.neut.text, at: [W / 2, below], anchor: 'middle', to: [[G.pus[0] - 6, G.pus[1] + 16]] }],
    [{ name: 'Junctions closed, less blood', gloss: [], fill: INK.type2, at: [W / 2, below], anchor: 'middle', to: [[W / 2, lower]] },
      { name: 'Fluid drains away', gloss: [], fill: INKS.fluidText, at: [X(12), Y(160)], to: [drainAt] }],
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
  const { gsap } = ctx;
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

  let E = null, stepper = null, st = null;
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

  function draw(root, L) {
    const G = L.name === 'desktop' ? wide() : tall(L.w);
    G.X0 = L.x0; G.X1 = L.x1;
    G.ven.x1 = L.x1 + 8;
    G.art.x0 = L.x0 - 6;
    const T = { vis: [], tr: [], at: [] };
    const V = (node, f, at = 0.15, { outDur = 0.35 } = {}) => { if (node) T.vis.push({ node, f, at, outDur }); return node; };
    const TR = (node, f, at = 0.1) => { if (node) T.tr.push({ node, f, at }); return node; };
    const AT = (node, f, at = 0.1) => { if (node) T.at.push({ node, f, at }); return node; };
    const e = { G, T };
    const x0 = L.x0 - 4, x1 = L.x1 + 4;
    const sz = G.wide ? 1 : G.k;

    const ground = g(root), tissue = g(root), vessels = g(root), blood = g(root), cells = g(root), signals = g(root), front = g(root);
    const labs = g(root, { class: 'inf-labels' }), views = g(root), hud = g(root);

    // ---- the skin
    const sk = epidermis(ground, G.skin, x0, x1);
    const flushed = () => stepIdx() >= 2 && stepIdx() <= 7;
    names.add(sk.grp, nameOf('skin', tone('healthy').text, { gloss: () => (flushed() ? NAMES.skinFlushed[1] : NAMES.skin[1]) }));
    for (const it of sk.items) AT(it.el, (i) => ({ d: i >= 3 && i <= 7 ? it.d1 : it.d0 }), 0.3);
    // red and warm over the site while the small artery is open (steps 3–8)
    for (const it of sk.flush) {
      AT(it.el, (i) => ({ d: i >= 3 && i <= 7 ? it.d1 : it.d0 }), 0.3);
      V(it.el, span(2, 7), 0.3, { outDur: 0.8 });
    }

    // ---- connective tissue: collagen (spread by the fluid near the site) and fibroblasts
    const coll = g(tissue);
    for (const [ax, ay, bx, by, n, swells] of G.coll) {
      if (!n) continue;
      const cg = F.collagen(coll, { x0: ax, y0: ay, x1: bx, y1: by, n, gap: 9 * sz, amp: 2.4 * sz, wave: 12 * sz });
      if (swells) {
        const Lx = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / Lx, ny = (bx - ax) / Lx;
        [...cg.children].forEach((f, j) => {
          const off = (j - (n - 1) / 2) * 6 * sz;
          TR(f, (i) => (i >= 3 && i <= 7 ? `translate(${fx(nx * off)} ${fx(ny * off)})` : 'translate(0 0)'), 0.3);
        });
      }
    }
    names.add(coll, nameOf('collagen', INK.type2));
    for (const [fxp, fyp, len, w, ang] of G.fibro) {
      const f = F.fibroblast(tissue, { x: fxp, y: fyp, len, w, ang, emph: 'context' });
      names.add(f.grp, nameOf('fibroblast', tone('fibroblast').text));
    }

    // ---- the nerve ending (subject at step 5)
    const nv = G.nerve;
    const nerveC = nerveEnding(tissue, { ...nv, emph: 'context' });
    const nerveS = nerveEnding(tissue, { ...nv, emph: 'subject' });
    names.add(nerveC.grp, nameOf('nerve', INKS.nerveS.text));
    names.add(nerveS.grp, nameOf('nerve', INKS.nerveS.text));
    V(nerveC.grp, (i) => (i === 4 ? 0 : 1), 0.1);
    V(nerveS.grp, on(4), 0.1);
    // the pain signal runs along the trunk toward its exit
    const sig = g(tissue);
    {
      const c = nerveS.c, n = c.pts.length;
      for (const t of [0.12, 0.3, 0.48]) {
        const a = c.at(t), b = c.at(t - 0.05);
        F.arrow(sig, [[a[0], a[1] - 7 * sz], [b[0], b[1] - 7 * sz]], { color: INKS.nerveS.line, w: 1.6, head: 6 });
      }
      void n;
    }
    V(sig, on(4), 0.9);

    // ---- the lymph capillary: there from the start (context), closed at its start, taking up fluid
    // through flap junctions in its lower wall from step 4; the subject at step 9, when it drains
    const lyc = F.spline(G.lymph), lw = G.lymphW;
    const lymOf = (emph) => {
      const grp = g(tissue, { class: 'inf-lymph' });
      F.vesselAlong(grp, { c: lyc, w: lw, kind: 'lymph', valves: [0.55], emph });
      lymphStart(grp, lyc, lw, emph);
      const flaps = G.lymphFlaps.map((t) => lymphFlap(grp, lyc, lw, t, Math.sin((lyc.at(t)[2] + 90) * D2R) > 0 ? 1 : -1, emph));
      names.add(grp, nameOf('lymph', INKS.fluidText));
      return { grp, flaps };
    };
    const lymC = lymOf('context'), lymS = lymOf('subject');
    V(lymC.grp, (i) => (i === 8 ? 0 : 1), 0.1);
    V(lymS.grp, on(8), 0.1);
    const nearLymph = (x, y, pad = 4) => lyc.pts.some(([px, py]) => Math.hypot(x - px, y - py) < lw / 2 + pad);

    // ---- vessels: the small artery (tight or relaxed), capillaries, the venule
    const A = G.art, V0 = G.ven;
    const artTight = g(vessels), artOpen = g(vessels);
    arteriole(artTight, { x0: A.x0, x1: A.x1, y: A.y, r: A.rest[0], th: A.rest[1], n: G.wide ? 5 : 3, emph: 'context' });
    const artTightS = g(vessels);
    arteriole(artTightS, { x0: A.x0, x1: A.x1, y: A.y, r: A.rest[0], th: A.rest[1], n: G.wide ? 5 : 3, emph: 'subject' });
    arteriole(artOpen, { x0: A.x0, x1: A.x1, y: A.y, r: A.open[0], th: A.open[1], n: G.wide ? 5 : 3, emph: 'context' });
    const artOpenS = g(vessels);
    arteriole(artOpenS, { x0: A.x0, x1: A.x1, y: A.y, r: A.open[0], th: A.open[1], n: G.wide ? 5 : 3, emph: 'subject' });
    for (const [node, f] of [[artTight, (i) => (i <= 1 ? 1 : 0)], [artTightS, on(8)], [artOpen, span(3, 7)], [artOpenS, on(2)]]) {
      names.add(node, nameOf('artery', INK.type));
      V(node, f, 0.1);
    }
    // red cells in the artery: more, closer, once it relaxes
    for (const [open, n] of [[false, G.wide ? 3 : 2], [true, G.wide ? 5 : 3]]) {
      const rg = g(vessels);
      const step = (A.x1 - A.x0 - 20) / n;
      for (let j = 0; j < n; j++) F.redBloodCell(rg, { x: A.x0 + 16 + j * step, y: A.y + (j % 2 ? 2 : -2) * (open ? 1 : 0.3), r: (open ? 7.5 : 6.5) * sz, view: 'side', ang: 90, emph: 'context' });
      V(rg, open ? span(2, 7) : (i) => (i <= 1 || i === 8 ? 1 : 0), 0.2);
    }
    for (const r of [A.rest[0], A.open[0]]) {
      const cg = g(vessels);
      for (const pts of G.caps(r)) {
        const c = capillary(cg, { pts, r: 5 * sz, emph: 'context' });
        for (const t of [0.35, 0.7]) { const [x, y, d] = c.c.at(t); F.redBloodCell(cg, { x, y, r: 6 * sz, view: 'side', ang: d + 90, emph: 'context' }); }
      }
      names.add(cg, nameOf('capillary', INK.type2));
      V(cg, r === A.rest[0] ? (i) => (i <= 1 || i === 8 ? 1 : 0) : span(2, 7), 0.1);
    }

    // the venule: a lumen, two walls of tiles; the walls part when it fills
    const dh = V0.h1 - V0.h0;
    const lumen = el('rect', { x: V0.x0, y: V0.y - V0.h0, width: V0.x1 - V0.x0, height: 2 * V0.h0, fill: LUMEN, class: 'fk-ground' }, vessels);
    const wide2 = (i) => i >= 2 && i <= 7;
    AT(lumen, (i) => (wide2(i) ? { y: V0.y - V0.h1, height: 2 * V0.h1 } : { y: V0.y - V0.h0, height: 2 * V0.h0 }), 0.1);
    const upper = g(vessels), lowerW = g(vessels);
    const up = venuleWall(upper, { x0: V0.x0, x1: V0.x1, y: V0.y - V0.h0 - V0.th / 2, th: V0.th, side: 1, cell: V0.cell, j0: V0.j0 });
    venuleWall(lowerW, { x0: V0.x0, x1: V0.x1, y: V0.y + V0.h0 + V0.th / 2, th: V0.th, side: -1, cell: V0.cell, j0: V0.j0 - V0.cell / 2 });
    const endcap = el('path', { d: `M${fx(V0.x0)},${fx(V0.y - V0.h0 - 4)}Q${fx(V0.x0 - 18 * sz)},${fx(V0.y)} ${fx(V0.x0)},${fx(V0.y + V0.h0 + 4)}`, fill: 'none', stroke: tone('endothelium', 'context').line, 'stroke-width': 1.6 }, vessels);
    AT(endcap, (i) => ({ d: wide2(i) ? `M${fx(V0.x0)},${fx(V0.y - V0.h1 - 4)}Q${fx(V0.x0 - 22 * sz)},${fx(V0.y)} ${fx(V0.x0)},${fx(V0.y + V0.h1 + 4)}` : `M${fx(V0.x0)},${fx(V0.y - V0.h0 - 4)}Q${fx(V0.x0 - 18 * sz)},${fx(V0.y)} ${fx(V0.x0)},${fx(V0.y + V0.h0 + 4)}` }), 0.1);
    TR(upper, (i) => `translate(0 ${fx(wide2(i) ? -dh : 0)})`, 0.1);
    TR(lowerW, (i) => `translate(0 ${fx(wide2(i) ? dh : 0)})`, 0.1);
    names.add(upper, nameOf('lining', INKS.lining.text));
    names.add(lowerW, nameOf('venule', INKS.lining.text));
    // junctions that part: two leaks (steps 4–8) and, at step 7, the one a neutrophil squeezes through
    const gapAt = (i) => [...(i >= 3 && i <= 7 ? G.leaks.map((x) => [x, G.gapW]) : []), ...(i === 6 ? [[G.exit, G.gapW * 0.8]] : [])];
    for (const t of up.tiles) {
      TR(t.grp, (i) => {
        let a = t.a, b = t.b;
        for (const [x, w] of gapAt(i)) {
          if (Math.abs(x - t.b) < 3) b = x - w / 2;
          if (Math.abs(x - t.a) < 3) a = x + w / 2;
        }
        if (a === t.a && b === t.b) return 'matrix(1 0 0 1 0 0)';
        const k = (b - a) / (t.b - t.a);
        return `matrix(${fx(k)} 0 0 1 ${fx(a - t.a * k)} 0)`;
      }, 0.2);
    }
    // selectins and wall chemokines on the inflamed lining (cell scale)
    const lineY = V0.y - V0.h1;
    const selG = g(front), chemW = g(front);
    for (let x = G.wide ? 330 : V0.x0 + 10; x < (G.wide ? 800 : G.W - 10); x += G.wide ? 18 : 14) {
      el('line', { x1: x, y1: lineY + 0.5, x2: x, y2: lineY + 4.2 * sz, stroke: INKS.lining.line, 'stroke-width': 1.3 }, selG);
      el('circle', { cx: x, cy: lineY + 5.2 * sz, r: 1.8 * sz, fill: INKS.lining.lit, stroke: INKS.lining.line, 'stroke-width': 0.8 }, selG);
    }
    for (let x = G.wide ? 338 : V0.x0 + 17; x < (G.wide ? 800 : G.W - 10); x += G.wide ? 26 : 20) F.cytokine(chemW, { x, y: lineY + 3 * sz, r: 2.4 * sz, from: 'macrophage' });
    names.add(selG, nameOf('selectin', INKS.lining.text, { pad: 6 }));
    names.add(chemW, nameOf('wallChemo', tone('macrophage').text, { pad: 6 }));
    V(selG, span(5, 6), 0.3);
    V(chemW, on(6), 0.3);

    // ---- blood: one pool of red cells, placed per step (sparse, many, stacked into rouleaux)
    const pool = [];
    const nPool = G.wide ? 54 : 26, rR = G.rR;
    for (let j = 0; j < nPool; j++) {
      const w = g(blood, { transform: 'translate(0 0) rotate(0)' });
      const c = g(w), s2 = g(w);
      F.redBloodCell(c, { x: 0, y: 0, r: rR, view: 'side', ang: 90, emph: 'context' });
      F.redBloodCell(s2, { x: 0, y: 0, r: rR, view: 'side', ang: 90, emph: 'subject' });
      V(c, (i) => (i === 2 ? 0 : 1), 0.2);
      V(s2, on(2), 0.2);
      pool.push(w);
    }
    names.add(blood, nameOf('rbc', tone('rbc').text));
    const keepOut = (i) => G.actors.map((a) => a.poses[i + 1]).filter((p2) => p2 && p2.y > V0.y - V0.h1 - 8 && p2.y < V0.y + V0.h1 + 8).map((p2) => [p2.x, p2.y, (p2.look === 'mono' ? 21 : G.rN) * 1.1]);
    const aq = Math.max(...G.flow.len) / 2, bar = [G.flow.x - aq, G.flow.x + aq + 4, G.flow.y];   // the flow arrow keeps its strip of lumen clear
    const layouts = [];
    for (let i = -1; i < N; i++) {
      const kind = i <= 1 || i === 8 ? 'rest' : i === 2 ? 'many' : 'crowded';
      const h = wide2(i) ? V0.h1 : V0.h0;
      layouts.push(bloodLayout(G, { kind, h, keep: keepOut(i), bar, n: nPool, seed: kind === 'rest' ? 3 : kind === 'many' ? 5 : 7 }));
    }
    pool.forEach((w, j) => {
      // a hidden cell holds the place it last had (or will have), so it never moves while unseen
      const placeAt = (i) => {
        for (let d = 0; d < 2 * N; d++) for (const k of [i - d, i + d]) { const s = layouts[k + 1]?.[j]; if (k >= -1 && k < N && s) return s; }
        return [G.ven.x0, G.ven.y, 0];
      };
      TR(w, (i) => { const s = placeAt(i); return `translate(${fx(s[0])} ${fx(s[1])}) rotate(${fx(s[2])})`; }, 0.1);
      V(w, (i) => (layouts[i + 1][j] ? 1 : 0), 0.2);
    });
    // the flow arrow: its length is the speed
    G.flow.len.forEach((len, k) => {
      const ag = g(front);
      F.arrow(ag, [[G.flow.x - len / 2, G.flow.y], [G.flow.x + len / 2, G.flow.y]], { color: INK.type2, w: 1.6, head: 7 });
      V(ag, k === 0 ? (i) => (i <= 1 || i === 8 ? 1 : 0) : k === 1 ? on(2) : span(3, 7), 0.4);
    });

    // ---- bacteria: a cluster at the splinter's tip that grows, is eaten, and is gone
    const bac = bacteriaPlan(G);
    for (const b of bac) {
      const draw1 = (emph) => {
        const w = g(cells);
        if (b.div) pinched(w, { x: b.x, y: b.y, len: G.bact.len * 1.7, w: G.bact.w, ang: b.ang, emph });
        else F.bacterium(w, { x: b.x, y: b.y, len: G.bact.len, w: G.bact.w, ang: b.ang, flagella: 0, emph, seed: b.seed });
        names.add(w, nameOf(b.div ? 'dividing' : 'bacteria', tone('bacteria').text, { pad: 5 }));
        return w;
      };
      const s = draw1('subject'), c = draw1('context');
      const alive = (i) => i >= b.from && i <= b.to;
      V(s, (i) => (alive(i) && (i === 0 || i === 7) ? 1 : 0), i0(b));
      V(c, (i) => (alive(i) && i !== 0 && i !== 7 ? 1 : 0), i0(b));
      if (b.dead) { const d = g(cells); F.bacterium(d, { x: b.x, y: b.y, len: G.bact.len, w: G.bact.w, ang: b.ang, flagella: 0, emph: 'faint', seed: b.seed }); names.add(d, nameOf('pus', INKS.neut.text, { pad: 5 })); V(d, on(7), 0.4); }
    }

    // ---- the splinter: it slides in at step 1
    const sp = G.spl, ca = Math.cos(sp.ang * D2R), sa = Math.sin(sp.ang * D2R);
    const spc = [sp.tip[0] - (sp.len / 2) * ca, sp.tip[1] - (sp.len / 2) * sa];
    const splW = g(cells, { transform: 'translate(0 0)' });
    const splS = g(splW), splC = g(splW);
    F.splinter(splS, { x: spc[0], y: spc[1], len: sp.len, w: sp.w, ang: sp.ang, emph: 'subject' });
    F.splinter(splC, { x: spc[0], y: spc[1], len: sp.len, w: sp.w, ang: sp.ang, emph: 'context' });
    names.add(splW, nameOf('splinter', tone('splinter').text));
    // out at step 9: drawn back along its axis as it fades, its track in the epidermis closed
    const outside = (i) => i < 0 || i === 8;
    TR(splW, (i) => (outside(i) ? `translate(${fx(-ca * sp.slide)} ${fx(-sa * sp.slide)})` : 'translate(0 0)'), 0);
    V(splW, (i) => (outside(i) ? 0 : 1), 0, { outDur: 0.8 });
    V(splS, on(0), 0);
    V(splC, (i) => (i === 0 ? 0 : 1), 0);
    {
      const { u: [ux, uy], j: [jx, jy] } = splinterTrack(G);
      const tk = g(ground, { class: 'inf-track' });
      el('path', { d: `M${fx(ux)},${fx(uy)}L${fx(jx)},${fx(jy)}`, fill: 'none', stroke: mix(HE.mid, HE.rim, 0.25), 'stroke-width': 3.2 * sz, 'stroke-linecap': 'round' }, tk);
      el('ellipse', { cx: fx(ux), cy: fx(uy - 1), rx: fx(6.5 * sz), ry: fx(2.6 * sz), fill: mix(HE.rim, RB.rim, 0.35), stroke: 'none' }, tk);
      names.add(tk, nameOf('track', tone('healthy').text, { pad: 6 }));
      V(tk, on(8), 0.6);
    }

    // ---- resident cells: the macrophage and the mast cell; at the end a second macrophage
    const [mx, my, mr] = G.mac;
    const macS = F.macrophage(cells, { x: mx, y: my, r: mr, emph: 'subject', seed: 2 });
    const macC = F.macrophage(cells, { x: mx, y: my, r: mr, emph: 'context', seed: 2 });
    const macE = F.macrophage(cells, { x: mx, y: my, r: mr, emph: 'subject', seed: 2, engulfed: { deg: 200, size: 0.32, entity: 'neutrophil', seed: 3 } });
    for (const m of [macS, macC, macE]) names.add(m.grp, nameOf('macrophage', tone('macrophage').text));
    V(macS.grp, on(1), 0.1);
    V(macC.grp, (i) => (i === 1 || i === 8 ? 0 : 1), 0.1);
    V(macE.grp, on(8), 0.3);
    const [m2x, m2y, m2r] = G.mac2;
    const mac2 = F.macrophage(cells, { x: m2x, y: m2y, r: m2r, emph: 'subject', seed: 5, engulfed: { deg: 30, size: 0.32, entity: 'neutrophil', seed: 2 } });
    names.add(mac2.grp, nameOf('macrophage2', tone('macrophage').text));
    V(mac2.grp, on(8), 0.4);
    const [ax, ay, ar] = G.mast;
    const mastS = F.mastCell(cells, { x: ax, y: ay, r: ar, release: 1, emph: 'subject' });
    const mastC = F.mastCell(cells, { x: ax, y: ay, r: ar, release: 0, emph: 'context' });
    const mastR = F.mastCell(cells, { x: ax, y: ay, r: ar, release: 1, emph: 'context' });
    // from step 5 on, emptied: refilling its granules takes days to weeks
    const mastF = spentMast(cells, { x: ax, y: ay, r: ar, emph: 'faint' });
    for (const m of [mastS, mastC, mastR]) names.add(m.grp, nameOf('mast', tone('mast').text));
    names.add(mastF.grp, nameOf('mastSpent', tone('mast').text));
    V(mastC.grp, on(0), 0.1); V(mastS.grp, on(1), 0.1); V(mastR.grp, span(2, 3), 0.1); V(mastF.grp, span(4, 8), 0.1);

    // ---- neutrophils, a monocyte, and the dead: one wrapper per actor, its looks cross-fading
    for (const a of G.actors) drawActor(cells, a, G, { V, TR, names, nameOf });

    // ---- signals (kept clear of the labels shown while they are)
    const OL = overviewLabels(G);
    // every block measured in one pass (F.labels with measure: true is measureLabel for many)
    const mItems = OL.map((list) => list.filter((o) => !o.caps).map((o) => [labs, { x: o.at[0], y: o.at[1], anchor: o.anchor || 'start', name: o.name, gloss: o.gloss, to: null, measure: true }]));
    const mBoxes = F.labels(mItems.flat()).map((r) => r.box);
    let mk = 0;
    const boxes = mItems.map((list) => list.map(() => mBoxes[mk++]));
    const clearOf = (steps, pad = 6) => (x, y) => !steps.some((i) => boxes[i].some((b) => x > b.x0 - pad && x < b.x1 + pad && y > b.y0 - pad && y < b.y1 + pad));
    const sg = signals;
    const rnd = F.rng(17);
    // cytokines from the macrophage, spreading toward the vessel (step 2)
    const cyt = g(sg);
    for (let j = 0; j < (G.wide ? 14 : 8); j++) {
      // narrow stages: only beside and below the cell, so its name card (above them) clears the HUD tags
      const a = (G.wide ? 30 + j * 22 : -10 + j * 27) + rnd() * 10, d = mr + (G.wide ? 14 : 9) + (j % 3) * (G.wide ? 16 : 9);
      const [x, y] = polar(mx, my, d, a);
      if (clearOf([1])(x, y)) F.cytokine(cyt, { x, y, r: 3.2 * sz, from: 'macrophage' });
    }
    names.add(cyt, nameOf('cytokine', tone('macrophage').text, { pad: 6 }));
    V(cyt, on(1), 0.4);
    // the chemokine gradient: densest at the bacteria, thinning toward the venule (steps 2–8)
    const che = g(sg);
    {
      const bx = G.bact.cx, by = G.bact.cy, wy = V0.y - V0.h1 - V0.th;
      const n = G.wide ? 70 : 34;
      for (let j = 0; j < n; j++) {
        const t = Math.pow(rnd(), 1.7), y = by + t * (wy - by - 6), spread = (G.wide ? 60 : 30) + t * (G.wide ? 210 : 90);
        const x = bx + (mx - bx) * 0.4 + (rnd() - 0.5) * 2 * spread;
        if (Math.hypot(x - mx, y - my) < mr + 6 || nearLymph(x, y) || x < 4 || x > (G.wide ? G.view.x - 8 : G.W - 4) || !clearOf([1, 2, 3, 4, 5, 6, 7])(x, y)) continue;
        F.cytokine(che, { x, y, r: 1.8 * sz, from: 'macrophage' });
      }
    }
    names.add(che, nameOf('chemokine', tone('macrophage').text, { pad: 4 }));
    V(che, (i) => (i === 1 || i === 6 || i === 7 ? 1 : i >= 2 && i <= 5 ? 0.26 : 0), 0.5);
    // histamine from the mast cell's granules, drifting to the small artery (steps 2–4)
    const his = g(sg);
    for (let j = 0; j < (G.wide ? 18 : 10); j++) {
      const t = j / (G.wide ? 18 : 10), [x, y] = polar(ax, ay, ar + 8 * sz + t * (G.wide ? 90 : 46), 80 + (j % 5) * 26 + rnd() * 14);
      const yy = Math.min(y, A.y - A.open[0] - A.open[1] - 4);
      if (clearOf([1, 2, 3])(x, yy)) F.dot(his, x, yy, 1.8 * sz, 'granM');
    }
    names.add(his, nameOf('histamine', tone('mast').text, { pad: 6 }));
    V(his, (i) => (i === 1 ? 1 : i === 2 ? 0.85 : i === 3 ? 0.3 : 0), 0.4);
    // prostaglandins: from the mast cell toward the artery (step 3); from the macrophage to the nerve (step 5)
    const pgA = g(sg), pgB = g(sg);
    for (let j = 0; j < (G.wide ? 6 : 4); j++) {
      const [x, y] = polar(ax, ay, ar + 18 * sz + j * 15 * sz, 120 + j * 12);
      if (clearOf([2])(x, y)) prostaglandin(pgA, { x, y, s: 1.3 * sz, ang: j * 50, from: 'mast' });
    }
    const tips = G.nerve.tips;
    for (let j = 0; j < (G.wide ? 9 : 5); j++) {
      const t = (j + 0.5) / (G.wide ? 9 : 5), tp = tips[j % tips.length];
      const x = mx + (tp[0] - mx) * t + (rnd() - 0.5) * 22 * sz, y = my - mr + (tp[1] + 12 * sz - (my - mr)) * t;
      if (clearOf([4])(x, y)) prostaglandin(pgB, { x, y, s: 1.3 * sz, ang: j * 70, from: 'macrophage' });
    }
    names.add(pgA, nameOf('pg', tone('mast').text, { pad: 6 }));
    names.add(pgB, nameOf('pg', tone('macrophage').text, { pad: 6 }));
    V(pgA, on(2), 0.5);
    V(pgB, on(4), 0.4);
    // leaked fluid and blood proteins, spreading from the parted junctions (steps 4–8), draining at 9
    const flu = g(sg), pro = g(sg), bk = g(sg), drain = g(sg), upt = g(sg);
    {
      const q = F.rng(41);
      const avoid = [[mx, my, mr + 10], [G.bact.cx, G.bact.cy, G.bact.rx + 6], [ax, ay, ar + 6]];
      const nf = G.wide ? 90 : 40;
      for (let j = 0; j < nf; j++) {
        const gx = G.leaks[j % G.leaks.length];
        const a = -90 + (q() - 0.5) * 150, d = 10 * sz + Math.pow(q(), 0.8) * (G.wide ? 220 : 120);
        const [x, y] = polar(gx, G.wallY - 6, d, a);
        if (y < (G.skin.y + G.skin.th + 10) || x < 4 || x > (G.wide ? G.view.x - 8 : G.W - 4) || avoid.some(([vx, vy, vr]) => Math.hypot(x - vx, y - vy) < vr) || nearLymph(x, y, 5) || !clearOf([3, 4, 5, 6, 7])(x, y)) continue;
        F.dot(flu, x, y, 2 * sz, INKS.fluid);
      }
      for (const gx of G.leaks) for (let j = 0; j < 3; j++) {
        const [x, y] = polar(gx, G.wallY - 6, (18 + j * 22) * sz, -90 + (j - 1) * 35);
        if (clearOf([3, 4, 5, 6, 7], 9)(x, y)) F.yPin(pro, { x, y, ang: -90 + (q() - 0.5) * 80, size: 6 * sz, variant: 'antibody' });
      }
      for (const [tx, ty] of tips) bradykinin(bk, { x: tx - 6 * sz, y: ty + 16 * sz, ang: 20, r: 1.6 * sz, n: 4 });
      // uptake (steps 4–9): at each flap a drop outside, one in the opening, one just in; more drops
      // inside, carried downstream
      const fr = 2 * sz;
      for (const fl of lymC.flaps) {
        const [gx0, gy0] = fl.gap, inw = fl.n + 180;
        for (const [d, s] of [[-7, 0], [0, 0], [7, 2]]) { const [x, y] = polar(...polar(gx0, gy0, d * sz, inw), s * sz, lyc.at(0)[2]); F.dot(upt, x, y, fr, INKS.fluid); }
      }
      for (const t of [0.06, 0.18, 0.34, 0.5, 0.7]) { const [x, y, d] = lyc.at(t); const [px, py] = polar(x, y, (t * 37 % 1 - 0.5) * lw * 0.4, d + 90); F.dot(upt, px, py, fr, INKS.fluid); }
      // at step 9 the drain is full: more drops inside along its length
      for (let j = 0; j < (G.wide ? 12 : 7); j++) { const t = 0.03 + j * (G.wide ? 0.06 : 0.1); const [x, y, d] = lyc.at(t); const [px, py] = polar(x, y, ((j * 7) % 5 - 2) * lw * 0.09, d + 90); F.dot(drain, px, py, fr, INKS.fluid); }
    }
    names.add(flu, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    names.add(pro, nameOf('protein', tone('bCell').text, { pad: 6 }));
    names.add(bk, nameOf('bradykinin', INKS.fluidText, { pad: 6 }));
    names.add(drain, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    names.add(upt, nameOf('fluid', INKS.fluidText, { pad: 4 }));
    V(flu, (i) => (i === 3 ? 1 : i >= 4 && i <= 7 ? 0.6 : 0), 0.4);
    V(upt, (i) => (i === 3 || i === 8 ? 1 : i >= 4 && i <= 7 ? 0.6 : 0), 0.6);
    V(pro, (i) => (i === 3 ? 1 : i >= 4 && i <= 7 ? 0.5 : 0), 0.5);
    V(bk, on(4), 0.6);
    V(drain, on(8), 0.5);

    // ---- the magnified views
    e.views = [];
    const VW = G.view;
    const ccx = VW.x + VW.w / 2, ccy = VW.y + VW.h / 2, hw = VW.w / 2, hh = VW.h / 2;
    const corners = G.wide ? [[VW.x, VW.y + 8], [VW.x, VW.y + VW.h - 8]] : [[VW.x + 8, VW.y], [VW.x + VW.w - 8, VW.y]];
    const slotAt = (slot, lb) => {
      const lines = 1 + (lb.gloss?.length || 0);
      const xL = -(hw - 14), xR = hw - 14, yT = -(hh - 26), yB = hh - 14 - (lines - 1) * F.TYPE.glossStep - (lines > 1 ? F.TYPE.nameToGloss - F.TYPE.glossStep : 0);
      return { tl: [xL, yT, 'start'], tr: [xR, yT, 'end'], tc: [0, yT, 'middle'], bl: [xL, yB, 'start'], br: [xR, yB, 'end'], bc: [0, yB, 'middle'] }[slot];
    };
    for (let i = 0; i < N; i++) {
      const vg = g(views, { class: 'inf-view' });
      const [sx2, sy2, sr] = G.src[i];
      el('circle', { cx: sx2, cy: sy2, r: sr, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, vg);
      if (i !== 2) for (const [qx2, qy2] of corners) {
        const [qx, qy] = polar(sx2, sy2, sr, Math.atan2(qy2 - sy2, qx2 - sx2) / D2R);
        el('line', { x1: qx, y1: qy, x2: qx2, y2: qy2, stroke: INK.lead, 'stroke-width': 1, opacity: 0.7 }, vg);
      }
      const mg = F.magnifier(vg, { x: VW.x, y: VW.y, w: VW.w, h: VW.h });
      const inner = g(mg.inner, { transform: `translate(${fx(ccx)} ${fx(ccy)})` });
      const map = (lx, ly) => [ccx + lx, ccy + ly];
      const lg = g(vg);
      const reg = (pp, key, extra = {}) => { const w = g(pp); names.add(w, nameOf(key, NAME_FILL[key] || INK.type, extra)); return w; };
      const labsV = VIEWS[i](inner, reg);
      for (const lb of labsV) {
        const [lx, ly, anchor] = lb.fixed || slotAt(lb.slot, lb);
        const [tx, ty] = map(lx, ly);
        if (lb.caps) { F.caps(lg, tx, ty, lb.name, { anchor, fill: lb.fill }); continue; }
        const lab = F.label(lg, { x: tx, y: ty, anchor, name: lb.name, gloss: lb.gloss || [], fill: lb.fill, to: lb.at ? map(lb.at[0], lb.at[1]) : null });
        if (lb.note) F.note(lg, tx, lab.box.y1 + 14, lb.note, { anchor });
      }
      V(vg, on(i), 0.55);
      e.views.push(vg);
    }

    // ---- overview labels, per step
    const B = F.labelBatch();   // measured in one pass
    OL.forEach((list, i) => {
      const lg = g(labs);
      for (const o of list) {
        if (o.caps) { F.caps(lg, o.at[0], o.at[1], o.caps, { anchor: o.anchor, fill: o.fill }); continue; }
        B.add(lg, { x: o.at[0], y: o.at[1], anchor: o.anchor || 'start', name: o.name, gloss: o.gloss, fill: o.fill, to: o.to });
      }
      V(lg, on(i), 0.9);
    });
    B.end();

    // ---- the clock
    e.clock = F.clock(hud, { x: G.clock[0], y: G.clock[1], value: CLOCK[stepIdx()] });
    for (const r of names.records) r.node.setAttribute('data-inf', r.kind);   // a hook for the states file
    E = e;
  }

  function i0(b) { return b.from === 0 ? 0.8 : 0.3; }

  function reset() {
    if (!E) return;
    names.hide();
    for (const v of E.T.vis) F.setAutoAlpha(v.node, v.f(-1));   // gsap.set's write, without its read
    for (const t of E.T.tr) gsap.set(t.node, { attr: { transform: t.f(-1) } });
    for (const a of E.T.at) gsap.set(a.node, { attr: a.f(-1) });
  }

  function enterStep(tl, i) {
    for (const v of E.T.vis) {
      const a = v.f(i - 1), b = v.f(i);
      if (a === b) continue;
      if (b < a) F.fade(tl, v.node, b, 0, v.outDur);
      else F.fade(tl, v.node, b, v.at, 0.5);
    }
    for (const t of E.T.tr) {
      const a = t.f(i - 1), b = t.f(i);
      if (a !== b) tl.to(t.node, { attr: { transform: b }, duration: i === 0 ? 1.2 : 0.9, ease: MOVE }, t.at);
    }
    for (const t of E.T.at) {
      const a = t.f(i - 1), b = t.f(i);
      if (JSON.stringify(a) !== JSON.stringify(b)) tl.to(t.node, { attr: b, duration: 0.9, ease: MOVE }, t.at);
    }
    tl.to({}, { duration: 0.1 }, 1.4);
  }

  // ---------------------------------------------------------------- stage, stepper
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Anatomy of an inflammation' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: N }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    phases: PHASES,
    onChange(i) {
      names.hide();
      setSigns(i);
      E?.clock.set(CLOCK[i]);
      names.syncAfter(stepper);
    },
  });

  return {
    destroy() { names.hide(); signsEl.remove(); },
  };
}

// ================================================================== helpers outside mount
/** where the pool's red cells sit at one step: → [[x, y, rot] | null per cell] */
function bloodLayout(G, { kind, h, keep, bar, n, seed }) {
  const V = G.ven, r = G.rR, q = F.rng(seed), out = [];
  const free = (x, y) => !keep.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr + r + 2) && !(x > bar[0] - r && x < bar[1] + r && Math.abs(y - bar[2]) < r + 4);
  const x0 = V.x0 + r + 6, x1 = Math.min(G.X1 ?? G.W, G.W + 30) - r;   // L.x1 is the widest bleed, not what shows
  const Lv = x1 - x0;
  if (kind === 'crowded') {
    // stacks of discs face to face (rouleaux): the blood thickens as plasma leaves
    const sp = Math.max(r * 3.2, Lv / (n / 3.6));
    for (let x = x0 + 8; x < x1 && out.length < n; x += sp * (0.85 + q() * 0.3)) {
      let yy = V.y + (q() - 0.5) * h * 1.0;
      const m = 3 + Math.floor(q() * 3), tilt = (q() - 0.5) * 30;
      // a stack beside the flow arrow moves off its strip
      if (x > bar[0] - r * 2 && x < bar[1] + r * 2 && Math.abs(yy - bar[2]) < r * 1.6) yy = bar[2] + (yy < bar[2] ? -1 : 1) * r * 1.7;
      for (let i = 0; i < m && out.length < n; i++) {
        const [cx, cy] = polar(x, yy, (i - (m - 1) / 2) * r * 0.62, tilt);
        if (free(cx, cy) && cy > V.y - h + r * 0.5 && cy < V.y + h - r * 0.5) out.push([cx, cy, tilt]);
      }
    }
  } else {
    const step = kind === 'many' ? Math.max(r * 2.6, Lv / (n / 2)) : r * 5.6, lanes = kind === 'many' ? 2 : 1;
    for (let x = x0; x < x1 && out.length < n; x += step * (0.8 + q() * 0.4)) {
      for (let l = 0; l < lanes && out.length < n; l++) {
        const yy = V.y + (lanes === 1 ? (q() - 0.5) * h * 0.9 : (l ? 0.42 : -0.42) * h + (q() - 0.5) * h * 0.3);
        const xx = x + l * r * 1.2;
        if (free(xx, yy)) out.push([xx, yy, (q() - 0.5) * 50]);
      }
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  const res = Array.from({ length: n }, (_, j) => out[j] || null);
  return res;
}

/** where the splinter's axis crosses the flat epidermis: u at its surface, j at the junction below */
function splinterTrack(G) {
  const sp = G.spl, ca = Math.cos(sp.ang * D2R), sa = Math.sin(sp.ang * D2R);
  const { yT, yJ } = epidermisD(G.skin, 0, 0, 8);
  const cross = (f) => { let s = 0; while (s < sp.len && sp.tip[1] - s * sa > f(sp.tip[0] - s * ca)) s += 0.5; return [sp.tip[0] - s * ca, sp.tip[1] - s * sa]; };
  return { u: cross(yT), j: cross(yJ) };
}

/** the bacteria: where each sits, from which step to which, which divide and which die in the pus */
function bacteriaPlan(G) {
  const B = G.bact, q = F.rng(23), out = [];
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, d = Math.sqrt((i + 0.6) / n);
    const x = B.cx + Math.cos(a) * B.rx * d, y = B.cy + Math.sin(a) * B.ry * d;
    // counts: 10 at the start, 12 in the first minutes, 16 by the first hour, 20 by hours; 8 left alive
    // on the first day (the rest eaten, a few dead in the pus); none at the end
    const from = i < 10 ? 0 : i < 12 ? 1 : i < 16 ? 3 : 5;
    const to = i % 5 === 0 || i % 5 === 3 ? 7 : 6;
    out.push({ x, y, ang: q() * 180, seed: i + 1, from, to, div: i === 4 || i === 13, dead: to === 6 && i % 3 === 0 });
  }
  return out;
}

/** a neutrophil (or the monocyte) whose looks cross-fade and whose wrapper moves between its poses */
function drawActor(p, a, G, { V, TR, names, nameOf }) {
  const first = a.poses.find(Boolean);
  if (!first) return;
  const w = g(p, { transform: `translate(${fx(first.x)} ${fx(first.y)})` });
  const looks = {};
  const r = G.rN;
  const need = new Set(a.poses.filter(Boolean).map((q) => `${q.look}|${q.pol ?? ''}|${q.at ?? ''}`));
  for (const key of need) {
    const [look, pol, at] = key.split('|');
    const lg = g(w);
    let kind = 'neutrophil';
    if (look === 'round') F.neutrophil(lg, { x: 0, y: 0, r, seed: a.id.charCodeAt(0), emph: 'subject' });
    else if (look === 'roundC') F.neutrophil(lg, { x: 0, y: 0, r, seed: a.id.charCodeAt(0), emph: 'context' });
    else if (look === 'flat') F.neutrophil(lg, { x: 0, y: 0, r, state: 'crawling', polarity: 0, seed: 7, emph: 'subject' });
    else if (look === 'crawl') F.neutrophil(lg, { x: 0, y: 0, r, state: 'crawling', polarity: +pol, seed: 8, emph: 'subject' });
    else if (look === 'squeeze') squeezing(lg, { x: 0, y: 0, r: r * 1.02, gap: G.gapW * 0.7, emph: 'subject' });
    else if (look === 'eat') eatingNeutrophil(lg, { x: 0, y: 0, r, at: +at, emph: 'subject' });
    else if (look === 'dead') { F.apoptoticBody(lg, { x: 0, y: 0, r: r * 0.62, entity: 'neutrophil', seed: a.id.charCodeAt(0), chromatin: 2, emph: 'subject' }); kind = 'deadNeutrophil'; }
    else if (look === 'deadS') { F.apoptoticBody(lg, { x: 0, y: 0, r: r * 0.4, entity: 'neutrophil', seed: a.id.charCodeAt(0), chromatin: 1, emph: 'context' }); kind = 'deadNeutrophil'; }
    else if (look === 'mono') { monocyte(lg, { x: 0, y: 0, r: r * 1.2, emph: 'subject' }); kind = 'monocyte'; }
    names.add(lg, nameOf(kind, kind === 'monocyte' ? tone('macrophage').text : INKS.neut.text));
    looks[key] = lg;
  }
  const keyAt = (i) => { const q = a.poses[i + 1]; return q ? `${q.look}|${q.pol ?? ''}|${q.at ?? ''}` : null; };
  for (const [key, lg] of Object.entries(looks)) V(lg, (i) => (keyAt(i) === key ? 1 : 0), 0.25);
  TR(w, (i) => {
    // hold the last (or next) pose while hidden, so a cell appears where it is, and moves only when shown
    let q = a.poses[i + 1];
    if (!q) { for (let j = i; j >= -1 && !q; j--) q = a.poses[j + 1]; }
    if (!q) q = first;
    return `translate(${fx(q.x)} ${fx(q.y)})`;
  }, 0.1);
}
