// ch05-thymus · Figure 5.1 "Selection in the thymus", on the Focus kit (assets/js/focus/).
//
// Each test is read where the thymocyte decides: the contact between its T-cell receptor and a self
// peptide on MHC, magnified in a loupe that keeps the scene's order, thymocyte above and presenting cell
// below. It is the figure's subject, and the scene it is taken from comes second. Fit is drawn as distance and
// contacts (none: a gap; loose: only the two longest loops touch, each under an open circle; tight: every loop
// seated). Two numbered discs name the receptor and the peptide in a key; CD4 and CD8 are named in the loupe; the
// letters of the molecules' domains show while a molecule's card is open.
// A "Binding to self" dial reads the contact out; its zones are sized by the share of candidates that land in them
// (79 · 3 · 18 %), so the sweet spot is the sliver it is. One verdict line (the kit's ✓ or ✕ and the outcome) marks
// the fate. A small map of the lobule (cortex, medulla, the route from bone marrow to blood) says where the
// test happens: precursors enter at the cortex–medulla junction and move out into the cortex. In the run the tally
// leads.
//   Steps 1–5  stepper timeline: one candidate per step (cortex 1–4, medulla 5). Test 1 is read on
//              a cortical epithelial cell (steps 1–3); the cortex's round of Test 2 on a dendritic
//              cell (step 4), since cortical epithelial cells delete poorly.
//   Step 6     the run: 1,000 candidates sorted into fate bands, reader-triggered (Run, Pause,
//              Replay), and the AIRE switch, which re-sorts the same candidates with AIRE off.
//              Binding does not change with AIRE, so the run's dial holds 79 · 3 · 18; what changes
//              is how many strong binders escape untested (ringed).
// Every peptide here is the body's own, insulin's too, so all are grey; red is for deletion alone.
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper.
// Hover, focus or tap names any part (F.namer: a ring and a card inside the plate); the stage shows
// only what each step needs.
// Nothing moves on its own: step changes are spring-eased tweens on the stepper's timeline, the run
// plays only when the reader starts it, and reduced motion lands on end states.
// The mount draws what step 1 shows; what each later step brings is drawn in idle time, or at once when it is asked for
// (shared/late.js): late.at(i, …) draws a part that no step before i (from 0) needs, late.veil(i, …) keeps its place.
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const ID = 'ch05-thymus';
const { INK, ROLE, SYN, MOL, mix } = F;
const SPRING = F.EASE.move;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ------------------------------------------------------------------ content
const ZONES = (none, weak, strong) => [
  { key: 'none', value: none, role: 'none', name: 'None', gloss: 'neglect' },
  { key: 'weak', value: weak, role: 'ink', name: 'Weak', gloss: 'sweet spot' },
  { key: 'strong', value: strong, role: 'hot', name: 'Strong', gloss: 'deletion' },
];
const ZONE_TIP = {
  none: ['None → neglect', 'About 79 in 100 candidates: no binding to self MHC, no survival signal.'],
  weak: ['Weak → sweet spot', 'About 3 in 100: the cell survives and matures as a CD4 helper (it fits MHC class\u00a0II) or a CD8 killer (it fits class\u00a0I).'],
  strong: ['Strong → deletion', 'About 18 in 100: too self-reactive, deleted, unless its self peptide is never shown.'],
};
// needle positions (0..1 along the dial) inside each zone of the 79 · 3 · 18 scale
const NEEDLE = { none: 0.36, weak: 0.805, strong: 0.915 };
const OUTCOMES = [
  { text: 'No signal → death by neglect', role: 'none' },
  { text: 'Fits MHC class I → CD8 killer', role: 'ink' },
  { text: 'Too self-reactive → deleted', role: 'hot' },
];
// how far the thymocyte's side stands off (nm, up), and what its receptor's reach is short of a full fit
// (nm): at LIFT only the two longest loops come down to the peptide. In a tight fit the receptor settles
// SEAT nm further, until the outer loops rest on MHC too. On class I its foot stands ASIDE nm to the right of
// MHC's, over the middle of the platform
const UP = { far: -1.8, none: -1.8, loose: 0, away: -2.4 };
const SEAT = { class1: 0.95, class2: 0.9 };
const ASIDE = { class1: 0.5, class2: 0 };
const LIFT = 0.4;
const CD8_OFF = 1.1;   // nm CD8 stands off MHC before a receptor binds
// where a thymocyte's receptors stand, in degrees from the one that faces the presenting cell (none on the
// near side of the loupe, where its cone leaves); a dying one's nucleus in four pieces, and where a body has
// come away from it, clear of the receptors
const PINS = [0, 46, -83, 92, -127, 139, -172];
const DYING = { state: 'dying', fragments: 4, bodies: [[-150, 1.2, 0.12, true]] };
// AIRE in the nucleus: a violet that nothing else on the plate has
const AIRE = (() => { const base = mix(MOL.dnaA.core, MOL.granM.base, 0.3); return { base, ink: mix(base, INK.pen, 0.72), lit: mix(base, MOL.dnaA.paper, 0.55), text: mix(base, INK.pen, 0.2) }; })();
// its bodies: places in the nucleus, as shares of its half width and half height
const AIRE_AT = [[-0.56, -0.1], [-0.24, -0.5], [0.16, -0.16], [0.52, -0.4], [0.55, 0.26], [0.02, 0.44], [-0.36, 0.34]];
// The run: the live figure's deck (illustrative, from mouse studies). Organ-reactive cells are
// deleted in the medulla only while AIRE shows their organ's protein: 18 of 20 with AIRE on, 6 off.
// The rest bind self strongly yet escape (ringed): 2 with AIRE on, 14 off. So binding is the same in
// both states (790 none · 28 weak · 182 strong); only the strong binders' fate changes.
const RUN = { N: 1000, neglect: 790, delCortex: 135, delMed: 27, organ: 20, organDelOn: 18, organDelOff: 6, grad: 28, secs: 5.2 };
// name cards (hover, tap, keyboard): a name and two or three short lines
const TIP = {
  thymocyte: ['Thymocyte', 'A developing T cell with one random receptor. It carries CD4 and CD8 until a test decides which it keeps.'],
  others: ['Other thymocytes', 'The cortex is packed with them, each with its own random receptor, tested in the same way.'],
  ctec: ['Cortical epithelial cell', 'Shows self peptides on MHC: the material of Test 1.'],
  mac: ['Macrophage', 'Eats the thymocytes that die in the tests.'],
  mtec: ['Medullary epithelial cell', 'AIRE in its nucleus switches on genes of other organs, so it shows their proteins on MHC.'],
  aire: ['AIRE', 'Autoimmune regulator: switches on genes normally used only in other organs.'],
  dc: ['Dendritic cell', 'Also shows self peptides on MHC in the medulla.'],
  dcC: ['Dendritic cell', 'From the bone marrow. In the cortex, cells like it do most of the deleting.'],
  cd4cell: ['CD4 cell', 'Passed Test 1 on MHC class II and kept CD4. Its receptor binds insulin strongly.'],
  eye: ['Eye protein', 'Normally made in the eye; shown here because of AIRE.'],
  saliva: ['Salivary-gland protein', 'Normally made in the salivary gland; shown here because of AIRE.'],
  stomach: ['Stomach protein', 'Normally made in the stomach; shown here because of AIRE.'],
  insulin: ['Insulin (pancreas)', 'Made in the pancreas; shown here because of AIRE.'],
  tcr: ['T-cell receptor', 'Chains α and β, each a constant domain (C) and a variable one (V). The orange loops touch the peptide and MHC; their sequence is random. Gray CD3 carries the signal.'],
  mhc1: ['MHC class I', 'Holds a self peptide in a groove between two helices. CD8 binds its α3 domain; β2m is its small second chain.'],
  mhc2: ['MHC class II', 'Its open groove holds a longer insulin peptide. CD4 binds its β2 domain, near the membrane; α2 stands beside it.'],
  cd8: ['CD8', 'A co-receptor of two chains, CD8α and CD8β, that binds MHC class I at α3.'],
  cd4idle: ['CD4', 'A co-receptor that binds MHC class II. Class I has no site for it.'],
  cd4: ['CD4', 'Four domains; D1, at the tip, binds class II’s β2 domain. It does not touch the peptide.'],
  contacts: ['Contacts', 'Where the receptor’s loops touch the peptide or MHC. More contacts, stronger binding.'],
  cortex: ['Cortex', 'The outer layer, packed with thymocytes: Test 1, and a first round of Test 2.'],
  medulla: ['Medulla', 'The inner part: Test 2 continues, with organ proteins shown through AIRE.'],
  escaped: ['Escaped', 'Strong binders whose organ protein was never shown to them, ringed here and in the tally.'],
};

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 744 }, tablet: { w: 600, h: 664 }, compact: { w: 328, h: 848 } };
// map: the lobule (medulla, route); cLab/mLab: its zone names; inLab/outLab: the route's
// names, inFrom/outTo: where their arrows start or end, from the name; cmj/exit: angles (rad) on the
// medulla where the route enters and leaves; cStop: the angle (rad) of the candidate's stop in the
// cortex, on the entry's side; names: the route's names at name size. In the scenes the presenting cell
// holds a peptide up on one process (cortex.epi.ang, dc.dock) or on its upper side (medulla.dock) and the
// thymocyte stands over it, so that the loupe's cone (cone: its two ends' heights on the rim; coneAt: where on the
// source's ring it starts, in degrees) leaves between the two cells, and on the phone, whose lens is under the
// scene, passes the presenting cell on its left. The dendritic cell of step 4 takes the epithelial cell's place.
// others: thymocytes on the epithelial cell's other arms [arm, radius, seed, fit]; clear: where the dead cell goes
// from view, on its way to the macrophage (mac). thyLab: the candidate's name, from its own centre (dx/dy). loupe and loupeM are
// one circle, so the lens holds still from the cortex to the medulla; dy: the contact's height in it. col: the key's
// left edge, keyY its first line.
const GEO = {
  desktop: {
    head: { x: 24, y: 32 },
    map: { cx: 118, cy: 150, rx: 94, ry: 56, mrx: 47, mry: 27, mdx: 8, mdy: 6, cLab: [41, 130], mLab: [-8, 4], inLab: [232, 126], outLab: [232, 214], inFrom: [-6, 6], outTo: [-6, -6], cmj: -0.62, dot: 6, names: true },
    cortex: { epi: { x: 202, y: 560, r: 50, reach: 66, ang: -100 }, thyR: 42, pin: { len: 9, r: 5 }, mac: [310, 292, 31], clear: [250, 286], stage: [-34, -52], cone: [398, 474],
      dc: { x: 176, y: 540, r: 48, seed: 38, dock: -84 }, leave4: [-30, -96], others: [[1, 26, 4, 'none'], [3, 24, 7, 'loose']], pinO: { len: 6, r: 3.4 }, othersLab: [24, 652],
      epiLab: [240, 692], epiTo: 32, macLab: [310, 346], thyLab: { dy: -94, anchor: 'middle' }, thyLab1: { dy: -110, anchor: 'middle' }, dcLab: [176, 668, 'middle'] },
    medulla: { epi: { x: 186, y: 568, rx: 126, ry: 86 }, thyR: 40, dc: [380, 656, 24], dock: -50, pin: { len: 15, r: 6.6 }, pinS: { len: 6, r: 3 }, cone: [472, 534],
      generic: [-14, 10, 38, 72, 110, 136, 163], hit: [8, 10],
      organs: [{ deg: -173, at: [24, 494], anchor: 'start' }, { deg: -150, at: [24, 446], anchor: 'start' }, { deg: -121, at: [76, 404], anchor: 'start' }, { deg: -98, at: [112, 366], anchor: 'start' }],
      mtecLab: [24, 694], dcLab: [380, 716, 'middle'], cd4Lab: { dy: -120, anchor: 'middle' } },
    loupe: { cx: 636, cy: 384, r: 262, s: 15.2, dy: 6 },
    loupeM: { cx: 636, cy: 384, r: 262, s: 15.2, dy: 6 },
    src: 19, col: 914, keyY: 132,
    dial: { cx: 970, cy: 502, r: 84, w: 24 },
    verdict: [884, 610],
    run: { dial: { cx: 200, cy: 372, r: 108, w: 26 }, res: [24, 492], tally: { x: 448, y: 150, pitch: 17, r: 6.2 }, inset: { x: 134, y: 634, rx: 92, ry: 62 } },
  },
  // phone (stage 328 px at a 360 px phone), in rows: the title; the locator left and the scene right,
  // under the candidate's name; the loupe; its key; the fit beside the dial; the verdict
  compact: {
    head: { x: 16, y: 22, wrap: 30 },
    map: { cx: 68, cy: 128, rx: 54, ry: 32, mrx: 30, mry: 16, mdx: 15, mdy: 7, cLab: [22, 121], mLab: [0, 6], mDot: [0, -9], inLab: [16, 200], inFrom: [12, -13], outLab: [122, 180], outAnchor: 'end', outTo: [-16, -13], cmj: 2.4, exit: 1.15, cStop: 2.75, dot: 4 },
    cortex: { epi: { x: 236, y: 223, r: 24, reach: 31, ang: -98 }, thyR: 24, pin: { len: 5, r: 3 }, mac: [56, 247, 15], clear: [190, 160], stage: [26, -10], cone: [308, 298], coneAt: 180,
      dc: { x: 234, y: 228, r: 25, seed: 38, dock: -84 }, leave4: [-20, -30], others: [], macLab: [56, 279, 'middle'],
      epiLab: [312, 290], epiAnchor: 'end', epiTo: 36, dcLab: [312, 290, 'end'], dcTo: 40, thyLab: { at: [312, 90], anchor: 'end' } },
    medulla: { epi: { x: 233, y: 228, rx: 68, ry: 41 }, thyR: 22, dc: [55, 247, 13.5], dcLab: [56, 284, 'middle'], dock: -130, pin: { len: 8, r: 3.8 }, pinS: { len: 3.5, r: 2 }, cone: [308, 298], coneAt: 156,
      generic: [-166, 160, 120, 60, 20], hit: [7, 12], aireLab: [252, 290, 'middle'],
      organs: [{ deg: -8 }, { deg: -30 }, { deg: -54 }, { deg: -78 }], cd4Lab: { at: [312, 115], anchor: 'end' } },
    loupe: { cx: 164, cy: 434, r: 140, s: 8.3, dy: -6, caps: 'corner' },
    loupeM: { cx: 164, cy: 434, r: 140, s: 8.3, dy: -6, caps: 'corner', capsName: 'CD4 cell' },
    src: 12,
    key: { x: 16, y: 602, fit: [16, 680], fitChars: 20, chars: 44 },
    dial: { cx: 200, cy: 752, r: 44, w: 15 },
    verdict: [16, 834],
    run: { dial: { cx: 128, cy: 196, r: 62, w: 19 }, res: [16, 611], tally: { x: 16, y: 284, pitch: 7.4, r: 2.96 }, inset: { x: 86, y: 705, rx: 60, ry: 43 }, note: [16, 810] },
  },
  // tablet (600-1151 px): the locator, the scene, the dial and the verdict on the left; the loupe on
  // the right with its key and fit under it. The run: the dial and the result on top, the tally under
  // them, its readouts under it, AIRE's cell lower left
  tablet: {
    head: { x: 16, y: 22 },
    map: { cx: 68, cy: 118, rx: 54, ry: 32, mrx: 30, mry: 16, mdx: 12, mdy: 6, cLab: [23, 108], mLab: [0, 6], mDot: [0, -9], inLab: [136, 102], inFrom: [-6, 4], outLab: [136, 152], cmj: -0.75, dot: 4, names: true },
    cortex: { epi: { x: 86, y: 358, r: 31, reach: 42, ang: -75 }, thyR: 29, pin: { len: 6, r: 3.6 }, mac: [198, 216, 17], clear: [160, 224], stage: [-24, -30], cone: [276, 330],
      dc: { x: 88, y: 354, r: 30, seed: 38, dock: -84 }, leave4: [-20, -40], others: [], macLab: [196, 250, 'middle'],
      epiLab: [232, 426], epiAnchor: 'end', epiTo: 52, dcLab: [232, 426, 'end'], dcTo: 58, thyLab: { dy: -48, anchor: 'middle' } },
    medulla: { epi: { x: 116, y: 358, rx: 80, ry: 54 }, thyR: 28, dc: [50, 214, 13], dcLab: [50, 254, 'middle'], dock: -50, pin: { len: 11, r: 5 }, pinS: { len: 4.5, r: 2.4 }, cone: [290, 338],
      generic: [-14, 16, 50, 90, 130, 160], hit: [8, 14], aireLab: [196, 442, 'middle'],
      organs: [{ deg: -173 }, { deg: -150 }, { deg: -127 }, { deg: -103 }], cd4Lab: { dy: -48, anchor: 'middle' } },
    loupe: { cx: 408, cy: 284, r: 176, s: 11, dy: -5, caps: 'above', capsGap: 14, labels: true },
    loupeM: { cx: 408, cy: 284, r: 176, s: 11, dy: -5, caps: 'above', capsGap: 14, labels: true },
    src: 14,
    dial: { cx: 116, cy: 554, r: 60, w: 18 },
    key: { x: 248, y: 496, fit: [248, 570], chars: 52 },
    verdict: [16, 646],
    run: { dial: { cx: 124, cy: 172, r: 64, w: 20 }, res: [300, 112], tally: { x: 145, y: 262, pitch: 11, r: 4.1 }, inset: { x: 70, y: 594, rx: 50, ry: 33 }, note: [16, 652] },
  },
};

const STYLE = `
[data-figure="${ID}"] .fk-loupe .fk-dom { visibility: hidden; }
[data-figure="${ID}"] .fk-loupe .th-named .fk-dom { visibility: visible; }
[data-figure="${ID}"] .th-run { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-3, 0.75rem); }
[data-figure="${ID}"] .th-run[hidden] { display: none !important; }
`;

export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-style`)) {
    const s = document.createElement('style');
    s.id = `${ID}-style`;
    s.textContent = STYLE;
    document.head.append(s);
  }
  ctx.tag('Illustrative');

  let E = null;          // the elements of the current drawing (refilled by draw())
  let stepper = null;

  // ---------------------------------------------------------------- identification on hover / tap
  // while a molecule's card is open, its domains carry the letters that the card speaks of
  let named = null;
  const names = F.namer(ctx, { minHit: 40, onChange: (rec) => { named?.classList.remove('th-named'); named = rec?.node || null; named?.classList.add('th-named'); if (rec?.capsule) capsuleRing(rec.capsule()); } });
  const tipOn = (node, [name, gloss], kind = name) => { names.add(node, { kind, name, gloss }); return node; };

  /** the open card's ring drawn as a capsule along a long part's own axis (through: places along it, root units; over:
   *  how far it runs on past the first and the last; hw: half its width), where a circle round the part would take in
   *  its neighbours; the card's leader goes to the capsule's near side */
  function capsuleRing({ through, over, hw }) {
    const layer = ctx.stage.querySelector('.fk-card'), ring = layer?.querySelector(':scope > circle'), plate = layer?.querySelector('.fk-card-plate');
    if (!ring || !plate) return;
    const run = F.I.flat(F.I.spline(through, false, 0.5), 6), m = run.length - 1;
    const past = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + ((a[0] - b[0]) / l) * over, a[1] + ((a[1] - b[1]) / l) * over]; };
    const pts = [past(run[0], run[1]), ...run, past(run[m], run[m - 1])];
    const n = pts.length, ang = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const side = (i, da) => { const a = ang(i) + da; return [pts[i][0] + Math.cos(a) * hw, pts[i][1] + Math.sin(a) * hw]; };
    const out = [];
    for (let i = 0; i < n; i++) out.push(side(i, -Math.PI / 2));
    for (const a of [-1, 0, 1]) out.push(side(n - 1, a * Math.PI / 4));
    for (let i = n - 1; i >= 0; i--) out.push(side(i, Math.PI / 2));
    for (const a of [3, 4, 5]) out.push(side(0, a * Math.PI / 4));
    const cap = F.el('path', { d: F.I.toD(F.I.spline(out, true, 0.5), 1), fill: 'none', stroke: INK.type, 'stroke-width': 1.5 });
    ring.replaceWith(cap);
    layer.querySelector(':scope > .fk-lead')?.remove();
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => +plate.getAttribute(k)), near = (q) => [F.clamp(q[0], x + 8, x + w - 8), F.clamp(q[1], y, y + h)];
    const [from, to, d] = out.map((q) => { const p = near(q); return [p, q, Math.hypot(p[0] - q[0], p[1] - q[1])]; }).reduce((a, b) => (b[2] < a[2] ? b : a));
    if (d > 4) F.leader(layer, [from, to], { dot: false });
  }

  // ================================================================ drawing
  function* draw(root, L) {
    late.begin(root);
    const G = GEO[L.name];
    const phone = L.name !== 'desktop';   // tablet and phone: short names, a numbered key under the loupe
    const narrow = L.name === 'compact';
    const e = { phone, narrow, G, L };
    e.steps = F.g(root, { class: 'th-steps' });
    e.run = late.veil(5, F.g(root, { class: 'th-runview' }));
    drawHeaders(e);
    drawMap(e);
    yield;
    drawCortex(e);
    e.sceneM = late.veil(4, F.g(e.steps, { class: 'th-medulla' }));
    late.at(4, () => drawMedulla(e));
    yield;
    drawLoupes(e);
    yield;
    drawLoupeLabels(e);
    drawDial(e);
    drawOutcomes(e);
    late.at(5, () => drawRunView(e));
    return e;
  }

  // ---------------------------------------------------------------- headers
  function header(p, G, phone, zone, title, sub) {
    const grp = F.g(p);
    const { x, y, wrap: wc } = G.head;
    F.caps(grp, x, y, zone, { fill: ROLE.ink.text });
    const t = wc && title.length > wc ? F.wrap(title, wc) : [title];
    const tt = F.lines(grp, x, y + 24, t, 'fk-head', { lh: 21, fill: INK.type });
    let subEl = null;
    if (sub) subEl = F.text(grp, x, y + 24 + (t.length - 1) * 21 + 19, sub, 'fk-gloss', { fill: INK.type3 });   // a string or parts
    return { grp, title: tt, sub: subEl };
  }
  function drawHeaders(e) {
    const { G, phone } = e;
    // the cortex's round of Test 2 (step 4) has its own title
    e.headC = header(e.steps, G, phone, 'Cortex', 'Test 1, positive selection: can it bind MHC?', null);
    e.headC4 = header(e.steps, G, phone, 'Cortex', 'Test 2, negative selection: a first round, in the cortex', null);
    // on phones the organs are named under the medulla's title (on wider stages, at their pins)
    const organs = phone ? [['shown: eye, salivary gland, stomach, ', '', INK.type3], ['insulin', '', INK.type]] : null;
    e.headM = header(e.steps, G, phone, 'Medulla', 'Test 2, negative selection: organ proteins via AIRE', organs);
  }

  // ---------------------------------------------------------------- the lobule map
  function drawMap(e) {
    const { G, phone } = e;
    const M = G.map;
    const p = F.g(e.steps, { class: 'th-map' });
    const mx = M.cx + M.mdx, my = M.cy + M.mdy, [mlx, mly] = M.mLab;
    const lobe = F.thymusLobule(p, { cx: M.cx, cy: M.cy, rx: M.rx, ry: M.ry, medulla: { dx: M.mdx, dy: M.mdy, rx: M.mrx, ry: M.mry }, clear: [[mx + mlx - 25, my + mly - 12, 50, 14]], lw: 1.2 });
    const medR = (t) => { const [x, y] = lobe.medullaRim(t / F.D2R); return Math.hypot(x - mx, y - my); };   // (its medulla's edge, where the route enters and leaves)
    tipOn(F.el('path', { d: lobe.d.cortex, fill: 'transparent', class: 'fk-ground' }, p), TIP.cortex);   // (its own outline, not the crowd's)
    tipOn(F.el('path', { d: lobe.d.medulla, fill: 'transparent', class: 'fk-ground' }, p), TIP.medulla);
    const casing = F.g(p);   // (the route's, under the zone's line)
    // the zone the step is in, outlined in ink, one line at a time (the cortex's just inside the capsule, which stays in sight)
    const lit = (d, w) => F.el('path', { d, fill: 'none', stroke: ROLE.ink.line, 'stroke-width': w, 'pointer-events': 'none' }, p);
    e.mapHiC = lit(lobe.zoneLine('cortex', 0.7), 1.4);
    e.mapHiM = lit(lobe.d.medulla, 2);
    // zone names inside, each haloed in its own zone's tint
    const zoneName = (x, y, name, anchor) => F.text(p, x, y, name, 'fk-gloss fk-halo', { anchor, attrs: { 'pointer-events': 'none', style: { fill: INK.type, stroke: lobe[name].getAttribute('fill') } } });
    zoneName(M.cLab[0], M.cLab[1], 'cortex', 'start');
    zoneName(mx + mlx, my + mly, 'medulla', 'middle');
    // the route: precursors come in from the bone marrow through blood vessels at the cortex–medulla
    // junction, then move out into the cortex; mature cells leave to the blood from the medulla
    const [ix, iy] = M.inLab, [ox, oy] = M.outLab;
    const entry = F.polar(mx, my, medR(M.cmj) + 1.5, M.cmj / F.D2R);
    // the route's names: at name size where there is room, glosses on the phone
    const rc = M.names ? 'fk-name' : 'fk-gloss', rf = M.names ? INK.type : INK.type2;
    const inName = F.g(p, { class: 'fk-label' });   // (one label: a card hides both its lines or neither)
    F.text(inName, ix, iy, 'From bone marrow', rc, { fill: rf });
    F.text(inName, ix, iy + (M.names ? 17 : 16), 'no receptor yet', 'fk-gloss', { fill: M.names ? INK.type2 : INK.type3 });
    // (its arrows darker than a leader, and cased in the plate's colour where they cross the crowd)
    const way = (pts) => { F.arrow(casing, pts, { color: INK.plate, head: 6, w: 3.6 }); F.arrow(p, pts, { color: INK.type2, head: 6, w: 1.3 }); };
    const inFrom = [ix + M.inFrom[0], iy + M.inFrom[1]];
    const ang = Math.atan2(entry[1] - inFrom[1], entry[0] - inFrom[0]);
    way([inFrom, [entry[0] - Math.cos(ang) * 2, entry[1] - Math.sin(ang) * 2]]);
    const exitFrom = M.exit != null ? F.polar(mx, my, medR(M.exit) - 1, M.exit / F.D2R) : [mx + M.mrx * 0.9, my + M.mry * 0.45];
    const [otx, oty] = M.outTo || [-8, -5];
    way([exitFrom, [ox + otx, oy + oty]]);
    F.text(p, ox, oy, 'To blood', rc, { fill: rf, anchor: M.outAnchor || 'start' });
    // "you are here"
    e.mapDot = F.g(p);
    F.el('circle', { cx: 0, cy: 0, r: M.dot + 1.6, fill: INK.paper }, e.mapDot);
    F.dot(e.mapDot, 0, 0, M.dot, 'ink');
    const cs = M.cStop ?? -0.75;
    const [lx, ly] = lobe.rim(cs / F.D2R), inner = [M.cx + (lx - M.cx) * 0.8, M.cy + (ly - M.cy) * 0.8];
    // the dot starts at the junction (just inside the cortex) and moves out in step 1
    const at0 = F.polar(mx, my, medR(M.cmj) + (phone ? 6 : 8), M.cmj / F.D2R);
    const [mdx, mdy] = M.mDot || [M.mrx * 0.66, -M.mry * 0.2];
    e.mapAt = { entry: at0, cortex: inner, medulla: [mx + mdx, my + mdy] };
  }

  // ---------------------------------------------------------------- cortex scene (steps 1–4)
  /** a thymocyte's receptor pins, by its radius */
  const cupOf = (r) => ({ len: r * 0.2, cup: r * 0.12 });
  /** a thymocyte about (0, 0) in `host`, its receptors standing on its own outline, one of them facing `face` degrees */
  function armed(host, { r, face, seed, emph = 'subject', ...opts }) {
    const pin = cupOf(r), pins = F.g(host), cell = F.thymocyte(host, { x: 0, y: 0, r, seed, emph, ...opts });
    for (const d of PINS) { const [px, py, n] = cell.edge(face + d, -0.5); F.tcrPin(pins, { x: px, y: py, ang: d ? n : face, len: pin.len, cup: pin.cup, emph }); }
    return { pins, edge: cell.edge(face, 0) };
  }
  /** a candidate and its twin at the same place, dying or committed to a lineage; `hold`: the twin, though it
   *  shrinks, keeps the receptor that holds it where it was; `step`: the one that shows the twin. Its centre is set by at(). */
  function thymo(p, { r, lineage = 'dp', twin, face, seed = 1, hold = false, step }) {
    const wrap = F.g(p), a = F.g(wrap), b = late.veil(step, F.g(wrap)), o = { r, face, seed };
    const A = armed(a, { ...o, lineage });
    late.at(step, () => {
      const B = armed(b, twin === 'dying' ? { ...o, lineage, ...DYING, bodies: DYING.bodies.map(([d, ...q]) => [face + d, ...q]) } : { ...o, lineage: twin });
      if (hold) b.setAttribute('transform', `translate(${F.fx(A.edge[0] - B.edge[0])},${F.fx(A.edge[1] - B.edge[1])})`);
    });
    return { wrap, a, b, pins: A.pins, edge: A.edge };
  }
  /** where a thymocyte's centre stands so that its facing receptor meets the peptide of an MHC pin `m` rooted
   *  at [x, y, n] (the presenting cell's outline and the way it faces), and the middle of that contact.
   *  fit, as in the loupe: tight (the cup down on the peptide), loose (its lobes just at it), none (clear of it) */
  function docked(T, [x, y, n], r, m, fit) {
    const pin = cupOf(r), M = F.REACH.mhc(m), top = M.tip + { tight: 0.45, loose: 1, none: 2.4 }[fit] * pin.cup;
    const [tx, ty] = F.polar(x, y, 1.5 + top + F.REACH.tcr(pin).dock, n);
    return { at: [tx - T.edge[0], ty - T.edge[1]], src: F.polar(x, y, 1.5 + M.tip, n) };
  }
  function drawCortex(e) {
    const { G, phone } = e;
    const C = G.cortex;
    const p = F.g(e.steps, { class: 'th-cortex' });
    e.sceneC = p;
    // the peptide that the test shows, on the end of the process that holds the thymocyte
    const shown = (host, [x, y, n], pin = C.pin, emph = 'subject') => { const [px, py] = F.polar(x, y, 1.5, n); F.mhcPin(host, { x: px, y: py, ang: n, ...pin, emph }); };
    // the epithelial cell of Test 1 (steps 1–3), and on its other arms thymocytes in the same test, as context
    e.epiS = F.g(p);
    const epiG = F.g(e.epiS), epi = F.corticalEpi(epiG, { ...C.epi, arms: 4 }), tip = epi.edge(C.epi.ang, 0);
    shown(epiG, tip);
    tipOn(epiG, TIP.ctec);
    for (const [arm, r, seed, fit] of C.others) {
      const [ax, ay, an] = epi.at.tips[arm], seat = [ax, ay, an], cell = F.g(e.epiS);
      shown(epiG, seat, C.pinO);
      const [cx, cy] = docked(armed(cell, { r, seed, face: an + 180, emph: 'context' }), seat, r, C.pinO, fit).at;
      cell.setAttribute('transform', `translate(${F.fx(cx)},${F.fx(cy)})`);
      tipOn(cell, TIP.others);
    }
    if (C.othersLab) F.text(e.epiS, C.othersLab[0], C.othersLab[1], 'other thymocytes', 'fk-gloss', { fill: INK.type2, attrs: { 'pointer-events': 'none' } });
    // the dendritic cell of step 4, in its place
    const D = C.dc;
    let dcCell, dcTip;
    e.dcS = late.veil(3, F.g(p));
    late.at(3, () => {
      dcCell = F.dendritic(e.dcS, { x: D.x, y: D.y, r: D.r, seed: D.seed, emph: 'subject' });
      const tips = dcCell.at.tips.map(([x, y]) => Math.atan2(y - D.y, x - D.x) / F.D2R);
      const near = (a) => Math.abs(((a - D.dock + 540) % 360) - 180);
      dcTip = dcCell.edge(tips.reduce((b, a) => (near(a) < near(b) ? a : b)), 0);
      shown(e.dcS, dcTip);
      tipOn(e.dcS, TIP.dcC);
    });
    const [mx, my, mr] = C.mac;
    e.mac = F.g(p);
    tipOn(F.macrophage(e.mac, { x: mx, y: my, r: mr, seed: 4 }).grp, TIP.mac);
    e.macEat = late.veil(2, F.g(p));
    late.at(2, () => { tipOn(F.macrophage(e.macEat, { x: mx, y: my, r: mr, seed: 4, engulfed: { entity: 'thymocyte' } }).grp, TIP.mac); });
    // the candidates: over the epithelial cell's peptide (steps 1–3; off it until one fits), over the
    // dendritic cell's (step 4)
    const R = C.thyR;
    e.T1 = thymo(p, { r: R, twin: 'dying', face: tip[2] + 180, seed: 1, step: 1 });
    e.T2 = thymo(p, { r: R, twin: 'cd8', face: tip[2] + 180, seed: 3, step: 2 });
    const third = late.veil(3, F.g(p));
    const d1 = docked(e.T1, tip, R, C.pin, 'none'), d2 = docked(e.T2, tip, R, C.pin, 'loose');
    e.off1 = d1.at; e.dock = d2.at; e.src = d1.src;
    const [dx, dy] = e.dock;
    for (const t of [e.T1, e.T2]) tipOn(t.wrap, TIP.thymocyte);
    late.at(3, () => {
      e.T3 = thymo(third, { r: R, twin: 'dying', face: dcTip[2] + 180, seed: 6, hold: true, step: 3 });
      const d3 = docked(e.T3, dcTip, R, C.pin, 'tight');
      e.dock4 = d3.at; e.srcD = d3.src;
      tipOn(e.T3.wrap, TIP.thymocyte);
      late.read([e.T3.wrap]);
    });
    // labels at cell scale
    const L = F.g(p);
    const [ex, ey] = C.epiLab, [cx, cy, ca] = C.dcLab, dcText = F.tone('dc').text;
    const dcL = late.veil(3, F.g(L));
    if (!phone) {
      e.epiLab = F.label(L, { x: ex, y: ey, name: 'Cortical epithelial cell', gloss: 'shows self peptides on MHC', to: epi.edge(C.epiTo, 0).slice(0, 2), fill: ROLE.self.text }).grp;
      late.at(3, () => { e.dcLab = F.label(dcL, { x: cx, y: cy, anchor: ca, name: 'Dendritic cell', gloss: ['from the bone marrow; in the cortex,', 'cells like it do most of the deleting'], fill: dcText }).grp; });
      F.label(L, { x: C.macLab[0], y: C.macLab[1], name: 'Macrophage', gloss: 'clears dead cells', fill: INK.type2, anchor: 'middle' });
    } else {
      e.epiLab = F.label(L, { x: ex, y: ey, anchor: C.epiAnchor, name: 'Epithelial cell', to: epi.edge(C.epiTo, 0).slice(0, 2), fill: ROLE.self.text }).grp;
      late.at(3, () => { e.dcLab = F.label(dcL, { x: cx, y: cy, anchor: ca, name: 'Dendritic cell', to: dcCell.edge(C.dcTo, 0).slice(0, 2), fill: dcText }).grp; });
      F.label(L, { x: C.macLab[0], y: C.macLab[1], anchor: C.macLab[2], gloss: 'macrophage' });
    }
    // the thymocyte's name, per step, over the cell; its fate is the name's second word,
    // and on the desktop the signal that decides it is its gloss
    const thyText = phone
      ? [['Thymocyte'], ['Thymocyte, dying'], ['Thymocyte, now CD8'], ['Thymocyte, deleted']]
      : [['Thymocyte', 'a developing T cell,', 'carries CD4 and CD8'], ['Thymocyte, dying', 'no survival signal'], ['Thymocyte, now CD8', 'a weak signal: it lives'], ['Thymocyte, deleted', 'a strong signal']];
    const place = (q, [x, y]) => (q.at ? { x: q.at[0], y: q.at[1], anchor: q.anchor } : { x: x + (q.dx || 0), y: y + q.dy, anchor: q.anchor });
    e.thyLab = [];
    thyText.forEach(([name, ...gloss], i) => {
      const p2 = late.veil(i, F.g(L));
      late.at(i, () => { e.thyLab[i] = F.label(p2, { ...place([C.thyLab1, 0, 0, C.thyLab4][i] || C.thyLab, i < 3 ? [dx, dy] : e.dock4), name, gloss, fill: ROLE.ink.text }).grp; });
    });
  }

  // ---------------------------------------------------------------- medulla scene (step 5)
  /** a medullary epithelial cell with AIRE's bodies in its nucleus, round, even and in a colour of their own, or with
   *  none: its nucleus holds nothing else dark (no nucleolus), so that the two states cannot be taken for each other.
   *  organs: the pins that AIRE's genes fill ({ deg, len, r, cls }), behind the cell's edge; insulin's is class II, on
   *  two stalks → the kit's cell, with at.aire and at.organs (the pins' tips) */
  function medullary(host, { aire = true, organs = [], ...o }) {
    const grp = F.g(host), pinG = F.g(grp), epi = F.medullaryEpi(F.g(grp), { ...o, aire: false });
    // (the nucleolus, and the Golgi's arcs beside the nucleus, which read as marks of motion)
    epi.grp.querySelectorAll('.fk-nucleolus').forEach((q) => q.remove());
    epi.grp.querySelectorAll('.fk-b-tex[fill="none"][opacity="0.8"]').forEach((q) => { if (/A/.test(q.getAttribute('d'))) q.remove(); });
    const [nx, ny] = epi.at.nucleus, a = o.rx * 0.34, b = o.ry * 0.4, r = Math.max(1.9, b * 0.125);
    epi.at.aire = AIRE_AT.map(([u, v]) => [nx + u * a, ny + v * b]);
    if (aire) for (const [x, y] of epi.at.aire) {
      F.el('circle', { cx: x, cy: y, r, fill: AIRE.base, stroke: AIRE.ink, 'stroke-width': r > 3 ? 1 : 0.7 }, epi.grp);
      if (r > 2.6) F.el('circle', { cx: x - r * 0.3, cy: y - r * 0.34, r: r * 0.3, fill: AIRE.lit }, epi.grp);
    }
    epi.at.organs = organs.map(({ deg, ...pin }) => { const [x, y, n] = epi.edge(deg, 0); return F.mhcPin(pinG, { x, y, ang: n, ...pin }).tip; });
    return { ...epi, all: grp };
  }
  function drawMedulla(e) {
    const { G, phone } = e;
    const C = G.medulla;
    const p = e.sceneM;
    const [dcx, dcy, dcr] = C.dc;
    tipOn(F.dendritic(F.g(p), { x: dcx, y: dcy, r: dcr, seed: 4, level: 'M' }).grp, TIP.dc);
    const ORG = [{ key: 'eye', name: 'eye' }, { key: 'saliva', name: 'salivary gland' }, { key: 'stomach', name: 'stomach' }, { key: 'insulin', name: 'insulin (pancreas)', cls: 2 }]
      .map((o, i) => ({ ...o, ...C.organs[i] }));
    const big = C.pin, small = C.pinS;
    // the organ proteins on show: insulin on class II, the molecule the loupe shows
    const epi = medullary(p, { ...C.epi, pins: C.generic.map((deg) => ({ deg, ...small })), organs: [...ORG, { deg: C.dock, cls: 2 }].map(({ deg, cls = 1 }) => ({ deg, cls, ...big })) });
    const mcell = epi.all, pinAt = epi.at.organs;
    tipOn(epi.grp, TIP.mtec);
    // AIRE's reach: from the nucleus to each organ protein it switches on
    const [nx, ny] = epi.at.nucleus;
    for (const deg of [...ORG.map((o) => o.deg), C.dock]) {
      const [ex, ey, en] = epi.edge(deg, -4), a = Math.atan2(ey - ny, ex - nx), t = (c) => 1 / Math.hypot(Math.cos(c) / (C.epi.rx * 0.34), Math.sin(c) / (C.epi.ry * 0.4)) + 3;
      const from = [nx + Math.cos(a) * t(a), ny + Math.sin(a) * t(a)], back = F.polar(ex, ey, -Math.hypot(ex - from[0], ey - from[1]) * 0.5, en);
      const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [v * v * from[0] + 2 * u * v * back[0] + u * u * ex, v * v * from[1] + 2 * u * v * back[1] + u * u * ey]; });
      const way = F.arrow(mcell, pts, { color: ROLE.self.line, w: phone ? 1 : 1.2, head: phone ? 3.5 : 5 });
      way.shaft.setAttribute('stroke-dasharray', '1 3.6');
      way.setAttribute('pointer-events', 'none');
    }
    // hit targets: AIRE marks, organ pins
    const aire = F.g(p);
    const [hitA, hitP] = C.hit;
    for (const [ax, ay] of epi.at.aire) F.el('circle', { cx: ax, cy: ay, r: hitA, fill: 'transparent' }, aire);
    tipOn(aire, TIP.aire);
    ORG.forEach((o, i) => {
      const [hx, hy] = pinAt[i];
      tipOn(F.el('circle', { cx: hx, cy: hy, r: hitP, fill: 'transparent' }, p), TIP[o.key]);
    });
    tipOn(F.el('circle', { cx: pinAt[4][0], cy: pinAt[4][1], r: hitP, fill: 'transparent' }, p), TIP.insulin);
    // the CD4 cell, docked on an insulin pin
    const R = C.thyR, seat = epi.edge(C.dock, 0), hold = { ...big, cls: 2 };
    e.T4 = thymo(p, { r: R, lineage: 'cd4', twin: 'dying', face: seat[2] + 180, seed: 4, hold: true, step: 4 });
    const d4 = docked(e.T4, seat, R, hold, 'tight');
    e.dockM = d4.at; e.srcM = d4.src;
    tipOn(e.T4.wrap, TIP.cd4cell);
    late.read([e.T4.wrap]);
    medullaLabels(e, ORG, pinAt, epi, d4.at);
  }
  /** the medulla's names; AIRE's own leader ends on the rim of one of its bodies */
  function medullaLabels(e, ORG, pinAt, epi, [dx, dy]) {
    const { phone } = e, C = e.G.medulla, L = F.g(e.sceneM), [aireX, aireY] = epi.at.aire[4], [nx, ny] = epi.at.nucleus;
    if (!phone) {
      ORG.forEach((o, i) => {
        F.label(L, { x: o.at[0], y: o.at[1], gloss: o.name, anchor: o.anchor, to: pinAt[i], glossFill: o.cls === 2 ? INK.type : INK.type2 });
      });
      F.label(L, { x: C.mtecLab[0], y: C.mtecLab[1], name: 'Medullary epithelial cell', gloss: [[['AIRE', 'fk-name', AIRE.text], [' in its nucleus switches on', '']], 'genes of other organs'], to: [nx, ny + C.epi.ry * 0.4], fill: ROLE.self.text });
    } else {
      const [ax, ay, aa] = C.aireLab;
      F.label(L, { x: ax, y: ay, anchor: aa, name: 'AIRE', fill: AIRE.text, to: [aireX, aireY + 2], dot: false });
    }
    F.label(L, { x: C.dcLab[0], y: C.dcLab[1], anchor: C.dcLab[2], gloss: 'dendritic cell' });
    // its fate at the cell, as for the cortex's candidates: in its name on the phone, after its
    // history on the desktop
    const cl = C.cd4Lab;
    const cat = cl.at ? { x: cl.at[0], y: cl.at[1] } : { x: dx, y: dy + cl.dy };
    const cd4Text = e.narrow ? ['CD4 cell, deleted'] : phone ? ['CD4 cell'] : ['CD4 cell', 'passed Test 1 on', 'MHC class II, then', 'deleted'];
    e.cd4Lab = F.label(L, { ...cat, anchor: cl.anchor, name: cd4Text[0], gloss: cd4Text.slice(1), fill: ROLE.ink.text }).grp;
  }

  // ---------------------------------------------------------------- the loupes
  /** the contact in a lens of radius R at s px per nm: the kit's ground (two cells' faces SYN.gap apart, bending
   *  gently alike), the presenting cell below (it holds still) and the thymocyte above (it moves as one). x0:
   *  where the pair stands; nameX: where the thymocyte's name does, clear of the receptor's tails. early: the lens of Test 1, whose MHC and CD8 are context until their step. */
  function contactView(inner, { R, s, dy = 0, kind, top = 'thymocyte', lower = 'healthy', name = null, x0 = 0, labels = 'auto', nameX = 0, early = false }) {
    const o = { s, seat: early ? 0 : SEAT[kind] * s }, th = SYN.th * s, half = (SYN.gap * s) / 2;
    const ground = (g, over, sides) => F.contactGround(g, { box: [-R, -R, R, R], round: R, s, y: dy, wave: { amp: 0.42 * s, length: 2.5 * R, phase: 0.7, still: [x0] }, level: 'bands', over, top: null, bottom: null, ...sides });
    const side = (entity) => { const t = F.tone(entity); return { entity, wash: F.mix(t.wash, t.lit, 0.5) }; };
    o.lower = F.g(inner);
    const lo = ground(o.lower, 0, { bottom: side(lower) });
    o.upper = F.g(inner);
    const up = ground(o.upper, 4 * s, { top: side(top) }), foot = up.foot('top', x0);
    // the cell's name moves with it, set clear of the helices that cross into its interior
    if (name) F.caps(o.upper, nameX, dy - half - th - 1.15 * s, name, { fill: ROLE.ink.text, anchor: 'middle' }).classList.add('th-cell');
    // MHC, and in Test 1's lens its quiet twin, which leads until the receptor meets it
    const mhc = (g, emph) => (kind === 'class1' ? F.mhc1 : F.mhc2)(g, { ...lo.foot('bottom', x0), s, peptide: 'self', labels, emph });
    o.mhcAll = F.g(o.lower);
    if (early) { o.mhcQ = F.g(o.mhcAll); mhc(o.mhcQ, 'context'); }
    o.mhcG = F.g(o.mhcAll);
    o.mhc = mhc(o.mhcG, 'subject');
    tipOn(o.mhcAll, kind === 'class1' ? TIP.mhc1 : TIP.mhc2);
    // the co-receptors' names stand beside them, a name's weight where the molecule leads
    const tag = (g, x, y, str, lead, anchor) => F.text(g, x, y, str, lead ? 'fk-name' : 'fk-gloss', { anchor, fill: lead ? ROLE.ink.text : INK.type2, attrs: { 'pointer-events': 'none' } });
    if (kind === 'class1') {
      // CD4 has no site on class I: it stands apart, beyond CD8
      const xf = x0 - 14.4 * s;
      const level = { transform: `translate(0,${F.fx(-o.seat)})` };   // (in a tight fit the co-receptors keep their height)
      o.cd4G = F.g(o.upper, level);
      o.cd4 = F.cd4(o.cd4G, { to: [x0 - 12.6 * s, foot.y + (SYN.gap - 4.6) * s], x: xf, y: up.at(xf).yTf, s, dir: 1, labels: false, emph: 'context' });
      tipOn(o.cd4G, TIP.cd4idle);
      const [qx, qy] = o.cd4.at.d[1];
      tag(o.cd4G, qx - 1.9 * s, qy + 4, 'CD4', false, 'end');
      const x8 = o.mhc.at.a3Side[0] - 2.7 * s, y8 = up.at(x8).yTf, chains = labels === true || F.IG.w * s >= 32;
      const cd8 = (g, emph) => {
        const m = F.cd8(g, { beside: o.mhc, y: y8, gap: SYN.gap - (y8 - foot.y) / s, s, dir: 1, labels: false, emph }), [hx, hy] = m.at.head;
        if (chains) for (const [dx, d, nm] of [[-0.95, -1.05, 'CD8α'], [0.85, 1.25, 'CD8β']]) F.domainLabel(g, hx + dx * s, hy + d * s, nm, INK.type);
        tag(g, m.at.stalk[0] - 1.5 * s, o.cd4.at.d[1][1] + 4, 'CD8', emph === 'subject', 'end');
        return m;
      };
      o.cd8All = F.g(o.upper, level);
      o.cd8Q = F.g(o.cd8All);
      o.cd8 = cd8(o.cd8Q, 'context');
      if (early) { o.cd8G = F.g(o.cd8All); cd8(o.cd8G, 'subject'); }
      tipOn(o.cd8All, TIP.cd8);
    } else {
      // CD4 leans away from the receptor: D1 rests on β2's outer side, and the rod rises clear of the
      // peptide's overhanging end
      const E = [o.mhc.at.b2Side[0] + 1.35 * s, o.mhc.at.b2Side[1]], xf = E[0] + 9.6 * s;
      o.cd4Touch = [o.mhc.at.b2Side[0], o.mhc.at.b2Side[1]];
      o.cd4G = F.g(o.upper, { transform: `translate(0,${F.fx(-o.seat)})` });
      o.cd4 = F.cd4(o.cd4G, { to: E, x: xf, y: up.at(xf).yTf, s, dir: 1, labels });
      tag(o.cd4G, o.cd4.at.d[1][0] + 1.6 * s + 14, o.cd4.at.d[1][1] + s, 'CD4', true, 'start');   // (clear of the ring that its card draws)
      o.cd4Named = names.add(o.cd4G, { kind: TIP.cd4[0], name: TIP.cd4[0], gloss: TIP.cd4[1] });
    }
    o.tcrG = F.g(o.upper);
    o.tcr = F.tcr(o.tcrG, { ...foot, x: x0 + ASIDE[kind] * s, s, cd3: true, labels, lift: early ? LIFT : 0 });
    tipOn(o.tcrG, TIP.tcr);
    // two letters stand clear of the domain that overlaps theirs
    const aside = { 'Cα': [-0.3, 0.05], 'β2m': [0.27, 0.06] };
    for (const t of inner.querySelectorAll('.fk-dom')) { const by = aside[t.textContent]; if (by) t.setAttribute('transform', `translate(${F.fx(by[0] * s)},${F.fx(by[1] * s)})`); }
    // contacts: an open circle where a loop touches (two in a loose fit, the longest loops'; six in a tight one)
    const cr = Math.max(2.5, 0.22 * s), at = (p, ids) => { for (const i of ids) { const [x, y] = o.tcr.at.loops[i]; F.contact(p, x, y + o.seat + 0.1 * s, cr); } };
    if (early) { o.loose = tipOn(F.g(inner), TIP.contacts); at(o.loose, [2, 3]); }
    else { o.tight = tipOn(F.g(inner), TIP.contacts); at(o.tight, [0, 1, 2, 3, 4, 5]); }
    if (kind === 'class2') F.contact(o.tight, o.cd4Touch[0], o.cd4Touch[1], cr);
    // the presenting cell's name stands under its membrane
    o.nameY = dy + half + th + Math.max(16, 1.4 * s);
    return o;
  }
  function drawLoupes(e) {
    const { G } = e;
    const Lp = G.loupe, Lm = G.loupeM;
    // the presenting cell's name along the loupe's foot; the T-cell side's name inside the loupe,
    // moving with its cell, or above the rim (caps 'above'), or outside it at its top left ('corner')
    const out = !!Lp.caps;
    const capsAt = (parent, Q, cv, bot, fill = ROLE.self.text) => F.caps(parent, Q.cx, Q.cy + cv.nameY, bot, { fill, anchor: 'middle' });
    const topCaps = (parent, Q, name) => (Q.caps === 'corner'
      ? F.caps(parent, G.head.x, Q.cy - Q.r + 12, name, { fill: ROLE.ink.text })
      : F.caps(parent, Q.cx, Q.cy - Q.r - (Q.capsGap ?? 8), name, { fill: ROLE.ink.text, anchor: 'middle' }));
    // a lens's place and its cells' names', filled when step i first needs them
    const lens = (i, fill) => { const p = late.veil(i, F.g(e.steps)), caps = late.veil(i, F.g(e.steps)); late.at(i, () => fill(p, caps)); return [p, caps]; };
    // the source's ring, and the cone that leaves its edge for the lens's near side
    const mk = (p, Q, src, { cone, coneAt = 0 }) => {
      const on = (y) => [Q.cx - Math.sqrt(Q.r ** 2 - (Q.cy - y) ** 2), y];
      F.sourceRing(p, { x: src[0], y: src[1], r: G.src });
      const [ax, ay] = F.polar(src[0], src[1], G.src, coneAt);
      F.sourceRing(p, { x: ax, y: ay, to: cone.map(on), ring: false });
      return F.loupe(p, { cx: Q.cx, cy: Q.cy, r: Q.r, layout: e.L.name });
    };
    const view = (Q, lp, opts) => contactView(lp.inner, { R: Q.r, s: Q.s, dy: Q.dy, labels: Q.labels ? true : 'auto', ...opts, name: out ? null : opts.name });
    // class I views: CD4, CD8 and the pair stand side by side, the pair right of centre
    const x1 = 5.1 * Lp.s;
    // cortex
    e.lp = [];   // the loupe each step's labels sit on
    [e.loupeC, e.capsC] = lens(0, (p, caps) => {
      const lp = mk(p, Lp, e.src, G.cortex);
      e.cvC = view(Lp, lp, { kind: 'class1', name: 'Thymocyte', nameX: -1.6 * Lp.s, x0: x1, early: true });
      capsAt(caps, Lp, e.cvC, out ? 'Epithelial cell' : 'Cortical epithelial cell');
      if (out) topCaps(caps, Lp, 'Thymocyte');
      e.lp[0] = e.lp[1] = e.lp[2] = lp;
      e.lmap = lp.map;
    });
    // cortex, step 4: the same contact on a dendritic cell
    [e.loupeD, e.capsD] = lens(3, (p, caps) => {
      const lp = e.lp[3] = mk(p, Lp, e.srcD, G.cortex);
      e.cvD = view(Lp, lp, { kind: 'class1', name: 'Thymocyte', nameX: -1.6 * Lp.s, lower: 'dc', x0: x1 });
      capsAt(caps, Lp, e.cvD, 'Dendritic cell', F.tone('dc').text);
      if (out) topCaps(caps, Lp, 'Thymocyte');
    });
    // medulla: the pair stands left of centre, so CD4, leaning away to the right, reaches its membrane
    // inside the loupe
    [e.loupeM, e.capsM] = lens(4, (p, caps) => {
      const lp = e.lp[4] = mk(p, Lm, e.srcM, G.medulla);
      e.cvM = view(Lm, lp, { kind: 'class2', name: 'CD4 thymocyte', nameX: 4 * Lm.s, top: 'cd4', x0: -3.6 * Lm.s });
      capsAt(caps, Lm, e.cvM, out ? 'Medullary cell' : 'Medullary epithelial cell');
      if (out) topCaps(caps, Lm, Lm.capsName || 'CD4 thymocyte');
      e.lmapM = lp.map;
      // CD4's ring runs along its four domains, so that it takes in neither the receptor nor MHC
      e.cvM.cd4Named.capsule = () => ({ through: e.cvM.cd4.at.d.map(([x, y]) => e.lmapM(x, y)), over: 0.9 * Lm.s, hw: 1.6 * Lm.s + 3 });
    });
  }

  // ---------------------------------------------------------------- loupe labels, per state
  function drawLoupeLabels(e) {
    const { G, phone } = e;
    const Lp = G.loupe, s = Lp.s, Lm = G.loupeM, sm = Lm.s;
    const C = e.cvC;
    const M = (q, up = 0) => e.lmap(q[0], q[1] + up);
    const MM = (q, up = 0) => e.lmapM(q[0], q[1] + up);
    const upPx = (fit) => (fit === 'tight' ? e.cvD.seat : UP[fit] * s);
    // where the two discs stand, in screen units at each state's end: beside the receptor's tip, clear of CD3, and
    // beside the peptide's near end (class II: its overhang on the left, far from CD4)
    const vb = (cv, fit) => M([cv.tcr.at.beta[0] + 1.3 * s, cv.tcr.at.beta[1]], upPx(fit)), pepEnd = (cv) => M(cv.mhc.at.pepEnd);
    const tcrM = (Mv) => MM([Mv.tcr.at.alpha[0] - 1.05 * sm, Mv.tcr.at.alpha[1] + 0.4 * sm], Mv.seat), pepM = (Mv) => MM([Mv.mhc.at.peptide[0][0] - 0.55 * sm, Mv.mhc.at.peptide[0][1] + 0.3 * sm]);
    const ink = ROLE.ink.text, self = ROLE.self.text;
    // 1 the receptor, 2 the peptide on MHC: to, where the disc points, and off, its offset (px, at the phone's size);
    // short: the gloss where the key's rows are single lines. words: the co-receptors, which the lens names itself
    const tcrQ = (cv, fit, gloss, short = null, dy = -2) => ({ name: 'T-cell receptor', gloss, short, fill: ink, to: vb(cv, fit), off: [13, dy] });
    const pepQ = (cv, name, gloss, q = {}) => ({ name, gloss, fill: self, to: pepEnd(cv), off: [19, 4], ...q });
    const SETS = [
      () => [tcrQ(C, 'far', 'random, built just now', 'random, built just now'), pepQ(C, 'Self peptide on MHC', 'what the tests show it')],
      () => [tcrQ(C, 'none', 'it fits no self MHC', 'fits no self MHC'), pepQ(C, 'Self peptide', ['on MHC class I: a piece', 'of an everyday protein'], { long: 'Self peptide on MHC class I' })],
      () => [tcrQ(C, 'loose', 'a new candidate'), pepQ(C, 'Self peptide', 'on MHC class I', { long: 'Self peptide on MHC class I' })],
      () => [tcrQ(e.cvD, 'tight', 'a new candidate', null, -5), pepQ(e.cvD, 'A common self peptide', 'on MHC class I')],
      () => [{ ...tcrQ(e.cvM, 'tight', 'it passed Test 1', 'it passed Test 1'), to: tcrM(e.cvM), off: [-13, -8] }, pepQ(e.cvM, 'Insulin peptide', ['on MHC class II, shown', 'here because of AIRE'], { to: pepM(e.cvM), off: [-13, 0], short: 'on MHC class II' })],
    ];
    const WORDS = { 2: [['CD8', 'binds class I'], ['CD4', 'finds no site on class I']], 4: [['CD4', 'binds class II']] };
    const FITS = [
      ['Not tested yet', 'the receptor has not met self MHC'],
      ['No fit', 'no binding, no survival signal'],   // "No contact" stands in the gap itself
      ['A loose fit', 'two contacts (open circles): weak binding, a survival signal'],
      ['A tight fit', 'every loop in contact: strong binding, a death signal'],
      ['A tight fit', 'every loop in contact: strong binding, a death signal'],
    ];
    // step 2: the absence, named beside it, level with the gap between the loops and the peptide
    const tipY = Math.max(...C.tcr.at.loops.map((q) => q[1])) + UP.none * s;
    const [gx, gy] = e.lmap(C.tcr.at.foot[0] + 2.8 * s, (tipY + C.mhc.at.top[1]) / 2);
    e.gapName = F.text(e.steps, gx, gy + 4.5, 'No contact', 'fk-gloss', { fill: INK.type });
    const [labs, fits] = [SETS, FITS].map((list) => list.map((_, i) => late.veil(i, F.g(e.steps))));
    e.lab = labs; e.fit = fits;
    const discs = (grp, set, si) => {
      const Q = si === 4 ? Lm : Lp, k = Q.s / 9.5;
      set.forEach((q, i) => e.lp[si].badge([q.to[0] - Q.cx, q.to[1] - Q.cy], i + 1, { off: [q.off[0] * k, q.off[1] * k], fill: q.fill, r: phone ? 8.5 : 9.5, parent: grp }));
    };
    if (!phone) {
      SETS.forEach((setOf, si) => late.at(si, () => {
        const grp = labs[si], set = setOf(), rows = [...set, ...(WORDS[si] || []).map(([name, gloss]) => ({ name, gloss, word: true }))];
        discs(grp, set, si);
        let y = G.keyY;
        rows.forEach((q, i) => {
          const gl = [q.gloss].flat();
          if (!q.word) F.badge(grp, G.col + 9, y - 5, i + 1, { fill: q.fill });
          F.label(grp, { x: G.col + 26, y, name: q.name, gloss: gl, fill: q.word ? ink : INK.type });
          y += 17 + gl.length * 16 + 20;
        });
      }));
      FITS.forEach(([name, gloss], fi) => late.at(fi, () => {
        const grp = fits[fi];
        const Q = fi === 4 ? Lm : Lp;
        F.text(grp, Q.cx, Q.cy + Q.r + 34, name, 'fk-head', { anchor: 'middle', fill: INK.type });
        F.text(grp, Q.cx, Q.cy + Q.r + 54, gloss, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      }));
    } else {
      // tablet and phone: the key in single rows under the loupe
      SETS.forEach((setOf, si) => late.at(si, () => {
        const grp = labs[si], set = setOf();
        discs(grp, set, si);
        const y = F.key(grp, G.key.x, G.key.y, set.map((q) => ({ fill: q.fill, name: q.short ? [[q.name, null, INK.type], [` · ${q.short}`, 'fk-gloss', INK.type2]] : q.long || q.name })), { chars: G.key.chars, gap: 0 });
        const words = si === 2 ? [['CD8', 'binds class I;'], ['CD4', 'finds no site on it']] : WORDS[si];
        if (words) F.text(grp, G.key.x + 26, y, words.flatMap(([n, t], i) => [[`${i ? ' ' : ''}${n}`, 'fk-name', ink], [` ${t}`, '', INK.type2]]), 'fk-gloss');
      }));
      FITS.forEach(([name, gloss], fi) => late.at(fi, () => {
        const grp = fits[fi];
        const ls = F.wrap(`${name}: ${gloss.replace(':', ',')}`, G.key.fitChars || G.key.chars);
        const [x, y] = G.key.fit;
        const first = ls[0].slice(name.length + 1);
        F.text(grp, x, y, [[`${name}:`, 'fk-name', INK.type], [first, '', INK.type2]], 'fk-gloss');
        if (ls[1]) F.lines(grp, x, y + 17, ls.slice(1), 'fk-gloss', { fill: INK.type2 });
      }));
    }
  }

  // ---------------------------------------------------------------- the dial (steps)
  /** the kit's dial, named round its arc; the leader from Weak runs to its sliver, clear of its gloss */
  function fitDial(p, D, zones, needle = null) {
    const d = F.dial(p, { cx: D.cx, cy: D.cy, r: D.r, w: D.w, zones, title: 'Binding to self', labels: 'arc', needle });
    const lead = d.zones.weak.label.querySelector('.fk-lead'), [x, y] = F.polar(D.cx, D.cy, D.r + 3, (d.zones.weak.a0 + d.zones.weak.a1) / 2);
    lead?.setAttribute('d', `${lead.getAttribute('d').split('L')[0]}L${F.fx(x)},${F.fx(y)}`);
    for (const z of Object.values(d.zones)) z.label.classList.add('fk-label');   // (a card hides a zone's name whole)
    return d;
  }
  /** the note that goes with every dial, under its title */
  function dialNote(p, D) {
    return F.text(p, D.cx, D.cy + 47, 'zone widths: share of candidates', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  }
  function drawDial(e) {
    const { G } = e;
    const D = G.dial;
    const p = F.g(e.steps, { class: 'th-dial' });
    // the kit's dial: arcs sized by share, and its needle (turned about the hub by the step tweens)
    const d = fitDial(p, D, ZONES(79, 3, 18), 0);
    const keys = ['none', 'weak', 'strong'];
    e.zoneG = keys.map((k) => d.zones[k].arc);
    e.zoneL = keys.map((k) => d.zones[k].label);
    keys.forEach((k, i) => { tipOn(e.zoneG[i], ZONE_TIP[k], 'zone'); });
    dialNote(p, D);
    e.dialNeedle = d.needle;
    e.needle = d.needle.grp;
    e.needleOrigin = d.needle.origin;
  }

  // ---------------------------------------------------------------- the verdict
  // one line per step, the kit's ✓ or ✕ and the outcome, in the outcome's colour (one per OUTCOMES row)
  function drawOutcomes(e) {
    const [x, y] = e.G.verdict;
    const p = F.g(e.steps, { class: 'th-outcomes' });
    e.outOn = OUTCOMES.map((o) => {
      const on = F.g(p);
      const col = o.role === 'hot' ? ROLE.hot.text : o.role === 'none' ? INK.type : ROLE.ink.text;
      F.verdictMark(on, { x: x + 8, y: y - 6, kind: o.role === 'ink' ? 'yes' : 'no', s: 13, color: col, w: 2.4 });
      F.text(on, x + 26, y, o.text, 'fk-head', { fill: col });
      return on;
    });
  }

  // ================================================================ the run view (step 6)
  function drawRunView(e) {
    const { G, phone } = e;
    const RG = G.run;
    const p = e.run;
    const hx = G.head.x, hy = G.head.y;
    F.caps(p, hx, hy, 'Run the thymus', { fill: ROLE.ink.text });
    const title = '1,000 candidates, each with a random receptor';
    const tl = G.head.wrap ? F.wrap(title, G.head.wrap) : [title];
    F.lines(p, hx, hy + 24, tl, 'fk-head', { lh: 21, fill: INK.type });
    const { narrow } = e;
    // dials: before (zones only) and after (readouts and the ringed escapees, drawn when a run ends).
    // Both hold 79 · 3 · 18: binding to self is the receptor's, whatever AIRE does.
    const D = RG.dial;
    e.runDial0 = F.g(p);
    const d0 = fitDial(e.runDial0, D, ZONES(79, 3, 18));
    d0.zones.strong.arc.setAttribute('opacity', F.EMPH.context);   // as its dots in the tally
    e.runDial1 = F.g(p);
    e.slice = tipOn(F.g(p), TIP.escaped);   // the escapees' slice on the dial, redrawn with it
    dialNote(p, D);
    // tally
    const T = RG.tally;
    // the kit's tally: one dot per candidate, in columns of 25, an open ring until its fate is known
    // (dot radius 0.4 of its cell; offset so dot centres sit at pitch/2 within each column)
    const cell = T.r / 0.4;
    e.tally = F.tally(p, { x: T.x + (T.pitch - cell) / 2, y: T.y + (T.pitch - cell) / 2, groups: [{ n: RUN.N, role: 'empty' }], rows: 25, order: 'col', shape: 'dot', cell, gap: T.pitch - cell });
    e.slots = Array.from({ length: RUN.N }, () => ({ kind: 'empty', ring: false }));
    const colX = (c) => T.x + c * T.pitch;
    const x1 = colX(40) - (T.pitch - 2 * T.r) / 2;
    e.tallyBox = { x0: T.x, x1, y0: T.y, y1: T.y + 25 * T.pitch, colX };
    // band labels and brackets (filled as the run proceeds): the counts in head type, the dead receding
    const by = T.y - (narrow ? 14 : 18);
    e.bandN = F.text(p, T.x + 1, by, [['0', 'fk-head fk-num', ROLE.none.text], [narrow ? ' died of neglect' : '  died of neglect', narrow ? 'fk-gloss' : 'fk-name', INK.type2]], 'fk-gloss');
    e.bandD = F.text(p, x1, by, [['0', 'fk-head fk-num', ROLE.hot.text], [narrow ? ' deleted' : '  deleted as self-reactive', narrow ? 'fk-gloss' : 'fk-name', INK.type2]], 'fk-gloss', { anchor: 'end' });
    e.brackets = F.el('path', { d: '', fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, p);
    e.bracketY = T.y - (narrow ? 7 : 9);
    // the survivors, right-aligned under the tally: those that never bound self strongly, and the strong
    // binders that escaped because their organ protein was never shown to them (ringed). The one 40-px
    // numeral is the survivors' count, or with AIRE off the escapees' (paintResult)
    const yb = e.tallyBox.y1 + (narrow ? 44 : 46), xr = x1;
    e.bandG = F.text(p, xr, yb, [['0', 'fk-read fk-num', ROLE.ink.text], [narrow ? ' left the thymus' : '  left the thymus', 'fk-name', ROLE.ink.text]], 'fk-gloss', { anchor: 'end' });
    e.survGl = F.text(p, xr, yb + (narrow ? 18 : 20), [['0', 'fk-num', INK.type2], [' never bind strongly → to blood', '', INK.type2]], 'fk-gloss', { anchor: 'end' });
    e.escG = F.g(p);
    const ey = yb + (narrow ? 50 : 56), rr = narrow ? 5 : 6;
    F.dot(e.escG, xr - rr, ey - rr, T.r, 'ink');
    F.el('circle', { cx: xr - rr, cy: ey - rr, r: T.r + (narrow ? 2.2 : 2.4), fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': narrow ? 1.3 : 1.8 }, e.escG);
    e.escN = F.text(e.escG, xr - 3.3 * rr, ey, [['0', 'fk-head fk-num', ROLE.hot.text], [narrow ? ' organ-reactive escaped' : ' organ-reactive T cells escaped', 'fk-name', ROLE.hot.text]], 'fk-gloss', { anchor: 'end' });
    if (e.L.name === 'desktop') F.lines(e.escG, xr, ey + 19, ['bind strongly, but their organ protein', 'was never shown to them'], 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    else F.text(e.escG, xr, ey + 18, 'bind strongly; organ protein never shown', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    const [nx, ny] = RG.note || [T.x, e.tallyBox.y1 + 22];
    F.note(p, nx, ny, 'Illustrative proportions based on mouse studies');
    if (!RG.note) F.text(p, T.x, e.tallyBox.y1 + 40, 'one dot per candidate', 'fk-gloss', { fill: INK.type2 });
    // the result line
    const [rx0, ry] = RG.res;
    e.resAt = [rx0, ry];
    e.result = F.g(p);
    const res = narrow ? ['About 3 in 100 survive —', 'close to the mouse estimate.'] : ['About 3 in 100 survive — close', 'to the mouse estimate.'];
    e.resOn = F.lines(e.result, rx0, ry, res, narrow ? 'fk-name' : 'fk-head', { lh: narrow ? 18 : 22, fill: INK.type });
    e.resOff = F.g(e.result);
    late.at(5, () => drawInset(e));
  }
  /** AIRE, shown on a medullary epithelial cell: organ proteins on show, or gone */
  function drawInset(e) {
    const { narrow, phone, run: p } = e, I = e.G.run.inset;
    const k = I.ry / 62, pinsOn = [-162, -128, -92, -58, -22].map((deg, i) => ({ deg, cls: i === 3 ? 2 : 1, len: 5 + 8 * k, r: 2 + 3.4 * k }));
    const generic = [17, 62, 104, 139, 181].map((deg) => ({ deg, len: 3 + 2 * k, r: 1.8 + k }));
    e.aireOnCell = F.g(p);
    tipOn(medullary(e.aireOnCell, { x: I.x, y: I.y, rx: I.rx, ry: I.ry, pins: generic, organs: pinsOn }).all, TIP.mtec);
    e.aireOffCell = F.g(p);
    tipOn(medullary(e.aireOffCell, { x: I.x, y: I.y, rx: I.rx, ry: I.ry, aire: false, pins: generic, organs: [pinsOn[1]] }).all, TIP.mtec);
    const tx = I.x + I.rx + (narrow ? 19 : 22), ty = I.y - (narrow ? 10 : 12);
    e.aireOnTxt = F.g(p);
    F.text(e.aireOnTxt, tx, ty, 'AIRE on:', 'fk-name', { fill: INK.type });
    F.lines(e.aireOnTxt, tx, ty + 17, phone ? ['organ proteins are on', 'show in the medulla.'] : ['organ proteins are on show', 'in the medulla.'], 'fk-gloss', { fill: INK.type2 });
    e.aireOffTxt = F.g(p);
    F.text(e.aireOffTxt, tx, ty, 'AIRE off:', 'fk-name', { fill: ROLE.hot.text });
    F.lines(e.aireOffTxt, tx, ty + 17, phone ? ['most organ proteins', 'vanish from the medulla.'] : ['most organ proteins vanish', 'from the medulla.'], 'fk-gloss', { fill: INK.type2 });
  }

  // ================================================================ step states
  const move = (tl, el, vars, at, d = 0.9) => tl.to(el, { ...vars, duration: d, ease: SPRING }, at);
  const show = (els, v) => { for (const n of [els].flat()) if (n) F.setAutoAlpha(n, v); };   // gsap.set's write, without its read

  // the state before step 1, of what the mount draws and of what each later step brings
  // (the moved parts' transforms read first, from one layout (F.readTransforms); show() writes as gsap.set does, without its read of the current value)
  const reset = [() => {
    const s = E.G.loupe.s, C = E.G.cortex;
    F.readTransforms(gsap, [E.mapDot, E.T1.wrap, E.T2.wrap, E.cvC.upper, E.cvC.cd8All, E.needle]);
    show([E.steps, E.headC.grp, E.sceneC, E.loupeC, E.capsC, E.mapHiC], 1);
    show([E.headM.grp, E.mapHiM, E.headC4.grp, E.gapName], 0);
    gsap.set(E.mapDot, { x: E.mapAt.entry[0], y: E.mapAt.entry[1] });
    // cortex scene: the epithelial cell presents, the dendritic cell from step 4
    show([E.epiS, E.epiLab], 1);
    show([E.mac, E.T1.wrap, E.T1.a], 1);
    show([E.T1.pins, E.T2.wrap], 0);
    show([E.T2.a, E.T2.pins], 1);
    gsap.set(E.T1.wrap, { x: E.off1[0], y: E.off1[1] });
    gsap.set(E.T2.wrap, { x: E.dock[0] + C.stage[0], y: E.dock[1] + C.stage[1] });
    // loupe
    gsap.set(E.cvC.upper, { y: (UP.far - 1.6) * s });
    F.setAutoAlpha(E.cvC.tcrG, 0);
    // MHC and CD8 are context at first, CD8 clear of MHC until a receptor binds
    show([E.cvC.mhcQ, E.cvC.cd8Q], 1);
    show([E.cvC.mhcG, E.cvC.cd8G], 0);
    gsap.set(E.cvC.cd8All, { x: -CD8_OFF * s });
    show([E.cvC.loose, E.thyLab[0], E.lab[0], E.fit[0]], 0);
    // dial
    gsap.set(E.needle, { rotation: 0, svgOrigin: E.needleOrigin }); F.setAutoAlpha(E.needle, 0);
    show([...E.zoneG], 1);
    show([...E.zoneL], 1);
    // the verdict
    show(E.outOn, 0);
  }, () => {
    show([E.T1.b, E.thyLab[1], E.lab[1], E.fit[1]], 0);
  }, () => {
    show([E.T2.b, E.macEat, E.thyLab[2], E.lab[2], E.fit[2]], 0);
  }, () => {
    const C = E.G.cortex;
    F.readTransforms(gsap, [E.T3.wrap, E.cvD.upper]);
    show([E.dcS, E.dcLab, E.T3.wrap, E.T3.b], 0);
    show([E.T3.a, E.T3.pins], 1);
    gsap.set(E.T3.wrap, { x: E.dock[0] + C.stage[0], y: E.dock[1] + C.stage[1] });
    gsap.set(E.cvD.upper, { y: UP.away * E.G.loupe.s });
    show([E.loupeD, E.capsD, E.cvD.tight, E.thyLab[3], E.lab[3], E.fit[3]], 0);
  }, () => {
    F.readTransforms(gsap, [E.T4.wrap, E.cvM.upper]);
    gsap.set(E.T4.wrap, { x: E.dockM[0] + 16, y: E.dockM[1] - 40 });
    show([E.T4.wrap], 0);
    show([E.T4.a, E.T4.pins], 1);
    show([E.T4.b, E.cd4Lab], 0);
    gsap.set(E.cvM.upper, { y: UP.away * E.G.loupeM.s });
    show([E.sceneM, E.loupeM, E.capsM, E.cvM.tight, E.lab[4], E.fit[4]], 0);
  }, () => {
    show([E.run], 0);
    if (!E.runSet) paintRun();   // (drawn after the mount)
  }];

  /** the needle sweeps to a zone and the others recede; returns the time the reading lands */
  function reading(tl, zone, at) {
    tl.to(E.needle, { rotation: E.dialNeedle.angle(NEEDLE[zone]), svgOrigin: E.needleOrigin, duration: 1.1, ease: SPRING }, at);
    const keys = ['none', 'weak', 'strong'];
    keys.forEach((k, i) => {
      if (k === zone) return;
      tl.to(E.zoneG[i], { opacity: 0.3, duration: 0.45, ease: 'power1.inOut' }, at + 0.8);
      tl.to(E.zoneL[i], { opacity: 0.6, duration: 0.45, ease: 'power1.inOut' }, at + 0.8);   // the other fates stay legible
    });
    return at + 0.9;
  }
  function unread(tl, at) {
    tl.to(E.needle, { rotation: 0, svgOrigin: E.needleOrigin, duration: 0.6, ease: 'power2.inOut' }, at);
    tl.to([...E.zoneG, ...E.zoneL], { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, at);
  }
  /** a new candidate takes the receptor's place: the thymocyte side lifts away, then settles */
  function redock(tl, cv, fit, at) {
    const s = E.G.loupe.s;
    tl.to(cv.upper, { y: UP.away * s, duration: 0.45, ease: 'power2.in' }, at);
    move(tl, cv.upper, { y: UP[fit] * s }, at + 0.5, 1.0);
  }
  /** a quiet part comes forward: its subject twin is drawn over it, and then it goes */
  const forward = (tl, quiet, lead, at) => { F.fade(tl, lead, 1, at, 0.5); F.fade(tl, quiet, 0, at + 0.5, 0.01); };
  const outcome = (tl, i, on, at) => F.fade(tl, E.outOn[i], on ? 1 : 0, at, 0.45);

  function enterStep(tl, i) {
    if (!E) return;
    const s = E.G.loupe.s;
    const C = E.G.cortex;
    const [dx, dy] = E.dock;
    switch (i) {
      case 0: { // a thymocyte arrives and builds its random receptor
        move(tl, E.mapDot, { x: E.mapAt.cortex[0], y: E.mapAt.cortex[1] }, 0, 1.1);
        F.fade(tl, E.T1.pins, 1, 0.3, 0.7);
        tl.fromTo(E.T1.pins, { scale: 0.82, svgOrigin: '0 0' }, { scale: 1, svgOrigin: '0 0', duration: 0.9, ease: SPRING }, 0.3);
        F.fade(tl, E.cvC.tcrG, 1, 0.5, 0.6);
        move(tl, E.cvC.upper, { y: UP.far * s }, 0.5, 1.1);
        F.fade(tl, E.thyLab[0], 1, 0.9);
        F.fade(tl, E.lab[0], 1, 1.1);
        F.fade(tl, E.fit[0], 1, 1.1);
        break;
      }
      case 1: { // no fit: death by neglect
        F.fade(tl, [E.lab[0], E.fit[0], E.thyLab[0]], 0, 0, 0.35);
        forward(tl, E.cvC.mhcQ, E.cvC.mhcG, 0);
        move(tl, E.cvC.upper, { y: UP.none * s }, 0.2, 1.0);
        F.fade(tl, E.needle, 1, 0.5, 0.3);
        const t = reading(tl, 'none', 0.7);
        F.fade(tl, E.T1.b, 1, t + 0.5, 0.8);
        F.fade(tl, E.T1.a, 0, t + 0.5, 0.8);
        F.fade(tl, [E.lab[1], E.fit[1], E.gapName], 1, t);
        F.fade(tl, E.thyLab[1], 1, t + 0.6);
        outcome(tl, 0, true, t + 0.6);
        break;
      }
      case 2: { // a loose fit on class I: the sweet spot, CD8
        F.fade(tl, [E.lab[1], E.fit[1], E.thyLab[1], E.gapName], 0, 0, 0.35);
        forward(tl, E.cvC.cd8Q, E.cvC.cd8G, 1.2);
        move(tl, E.cvC.cd8All, { x: 0 }, 0.8, 0.9);
        outcome(tl, 0, false, 0);
        unread(tl, 0);
        // the dead cell is cleared by the macrophage
        move(tl, E.T1.wrap, { x: C.clear[0], y: C.clear[1] }, 0, 1.0);
        F.fade(tl, E.T1.wrap, 0, 0.45, 0.5);
        F.fade(tl, E.macEat, 1, 0.8, 0.6);
        F.fade(tl, E.mac, 0, 0.8, 0.6);
        // then the next candidate docks
        F.fade(tl, E.T2.wrap, 1, 0.7, 0.4);
        move(tl, E.T2.wrap, { x: dx, y: dy }, 0.7, 1.0);
        redock(tl, E.cvC, 'loose', 0);
        F.fade(tl, E.cvC.loose, 1, 1.4, 0.4);
        const t = reading(tl, 'weak', 1.4);
        F.fade(tl, E.T2.b, 1, t + 0.5, 0.8);
        F.fade(tl, E.T2.a, 0, t + 0.5, 0.8);
        F.fade(tl, [E.lab[2], E.fit[2]], 1, t);
        F.fade(tl, E.thyLab[2], 1, t + 0.6);
        outcome(tl, 1, true, t + 0.6);
        break;
      }
      case 3: { // a tight fit on a common self peptide, shown by a dendritic cell: deleted in the cortex
        F.fade(tl, [E.lab[2], E.fit[2], E.thyLab[2], E.cvC.loose], 0, 0, 0.35);
        outcome(tl, 1, false, 0);
        unread(tl, 0);
        move(tl, E.T2.wrap, { x: dx + C.leave4[0], y: dy + C.leave4[1] }, 0.1, 1.1);
        F.fade(tl, E.T2.wrap, 0, 0.3, 0.6);
        // the presenting cell changes: the dendritic cell comes in the epithelial cell's place, and the loupe
        // follows the new contact
        F.fade(tl, [E.epiS, E.epiLab], 0, 0.2, 0.5);
        F.fade(tl, E.dcS, 1, 0.2, 0.5);
        F.fade(tl, E.dcLab, 1, 0.7, 0.5);
        F.fade(tl, [E.loupeC, E.capsC], 0, 0.2, 0.5);
        F.fade(tl, [E.loupeD, E.capsD], 1, 0.4, 0.5);
        F.fade(tl, E.T3.wrap, 1, 0.3, 0.4);
        move(tl, E.T3.wrap, { x: E.dock4[0], y: E.dock4[1] }, 0.3, 1.1);
        move(tl, E.cvD.upper, { y: E.cvD.seat }, 0.6, 1.0);
        F.fade(tl, E.headC.grp, 0, 0.3, 0.4);
        F.fade(tl, E.headC4.grp, 1, 0.5, 0.5);
        F.fade(tl, E.cvD.tight, 1, 1.4, 0.4);
        const t = reading(tl, 'strong', 1.4);
        F.fade(tl, E.T3.b, 1, t + 0.5, 0.8);
        F.fade(tl, E.T3.a, 0, t + 0.5, 0.8);
        F.fade(tl, [E.lab[3], E.fit[3]], 1, t);
        F.fade(tl, E.thyLab[3], 1, t + 0.6);
        outcome(tl, 2, true, t + 0.6);
        break;
      }
      case 4: { // the medulla: AIRE, insulin, a CD4 cell deleted
        F.fade(tl, [E.lab[3], E.fit[3], E.thyLab[3]], 0, 0, 0.35);
        outcome(tl, 2, false, 0);
        unread(tl, 0);
        F.fade(tl, [E.headC.grp, E.headC4.grp, E.sceneC, E.loupeC, E.capsC, E.loupeD, E.capsD, E.mapHiC], 0, 0.1, 0.6);
        F.fade(tl, [E.headM.grp, E.sceneM, E.loupeM, E.capsM, E.mapHiM], 1, 0.5, 0.7);
        move(tl, E.mapDot, { x: E.mapAt.medulla[0], y: E.mapAt.medulla[1] }, 0.2, 1.1);
        F.fade(tl, E.T4.wrap, 1, 0.8, 0.4);
        move(tl, E.T4.wrap, { x: E.dockM[0], y: E.dockM[1] }, 0.8, 1.1);
        move(tl, E.cvM.upper, { y: E.cvM.seat }, 1.0, 1.0);
        F.fade(tl, E.cvM.tight, 1, 2.0, 0.4);
        const t = reading(tl, 'strong', 2.0);
        F.fade(tl, E.T4.b, 1, t + 0.5, 0.8);
        F.fade(tl, E.T4.a, 0, t + 0.5, 0.8);
        F.fade(tl, [E.lab[4], E.fit[4]], 1, t);
        F.fade(tl, E.cd4Lab, 1, t + 0.6);
        outcome(tl, 2, true, t + 0.6);
        break;
      }
      case 5: { // the run
        F.fade(tl, E.steps, 0, 0, 0.5);
        F.fade(tl, E.run, 1, 0.4, 0.6);
        break;
      }
      default: break;
    }
  }

  // ================================================================ the run (outside the timeline)
  // a deck of 1,000 codes in a fixed shuffled order, so a replay or the AIRE switch re-sorts the same candidates
  const deck = (() => {
    const d = [];
    const push = (code, n) => { for (let i = 0; i < n; i++) d.push(code); };
    push('N', RUN.neglect); push('DC', RUN.delCortex); push('DM', RUN.delMed); push('O', RUN.organ); push('G', RUN.grad);
    const R = F.rng(1234);
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    let rank = 0;
    return d.map((code) => ({ code, rank: code === 'O' ? rank++ : -1 }));
  })();
  // organ-reactive ranks, shuffled, so AIRE's misses are spread through the run
  { const R = F.rng(77); const ranks = Array.from({ length: RUN.organ }, (_, i) => i); for (let i = ranks.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ranks[i], ranks[j]] = [ranks[j], ranks[i]]; } let k = 0; for (const c of deck) if (c.code === 'O') c.rank = ranks[k++]; }

  let aireOn = true;
  const run = { state: 'idle', t: 0, done: 0, fate: [], counts: { N: 0, D: 0, G: 0, esc: 0 }, offSeen: false };

  function fateOf(c, aire) {
    if (c.code === 'N') return { k: 'N' };
    if (c.code === 'DC' || c.code === 'DM') return { k: 'D' };
    if (c.code === 'G') return { k: 'G' };
    const del = c.rank < (aire ? RUN.organDelOn : RUN.organDelOff);
    return del ? { k: 'D' } : { k: 'G', esc: true };   // escaped in either state: AIRE shows most organ proteins, not all
  }
  const KIND = { N: 'none', D: 'hot', G: 'ink' };
  /** one candidate's dot: its fate's role, and the hot ring on an escapee (a spring pop as it lands) */
  function paintSlot(i, kind, ring) {
    const sl = E.slots[i];
    if (sl.kind === kind && sl.ring === ring) return;
    const pop = ring && !sl.ring;
    E.tally.set(i, sl.kind === kind ? null : kind, { ring });
    sl.kind = kind; sl.ring = ring;
    const m = E.tally.mark(i);
    // the deleted recede to context, so the survivors lead (a local stand-in for a per-role tally emphasis)
    for (const n of [m.sh, m.lit]) n?.setAttribute('opacity', kind === 'hot' ? F.EMPH.context : 1);
    if (pop && m.ring && !ctx.reducedMotion) gsap.fromTo(m.ring, { scale: 0.4, svgOrigin: `${m.cx} ${m.cy}` }, { scale: 1, svgOrigin: `${m.cx} ${m.cy}`, duration: 0.6, ease: F.springEase(0.6) });
  }
  /** lay out fates into bands: neglect from the first slot, deleted after it, survivors from the last */
  function layout(fates) {
    const out = new Array(RUN.N).fill(null);
    let n = 0, d = 0, g = 0;
    for (const f of fates) {
      if (!f) continue;
      if (f.k === 'N') out[n++] = f;
      else if (f.k === 'D') out[RUN.neglect + d++] = f;
      else out[RUN.N - 1 - g++] = f;
    }
    return { out, n, d, g };
  }
  function paintTally() {
    const { out, n, d, g } = layout(run.fate);
    for (let i = 0; i < RUN.N; i++) { const f = out[i]; paintSlot(i, f ? KIND[f.k] : 'empty', !!f?.esc); }
    run.counts = { N: n, D: d, G: g, esc: run.fate.filter((f) => f?.esc).length };
    paintCounts();
  }
  function setNum(textEl, v) { textEl.firstChild.textContent = fmt(v); }
  function paintCounts() {
    const c = run.counts;
    setNum(E.bandN, c.N); setNum(E.bandD, c.D); setNum(E.bandG, c.G); setNum(E.survGl, c.G - c.esc); setNum(E.escN, c.esc);
    // brackets over the neglect and deleted bands, as far as they have filled
    const { colX } = E.tallyBox, T = E.G.run.tally, y = E.bracketY, h = E.narrow ? 4 : 6;
    const span = (i0, i1) => [colX(Math.floor(i0 / 25)) + 1, colX(Math.floor(i1 / 25) + 1) - (T.pitch - 2 * T.r) - 1];
    let d = '';
    if (c.N) { const [a, b] = span(0, c.N - 1); d += `M${F.fx(a)},${y + h}V${y}H${F.fx(b)}V${y + h}`; }
    if (c.D) { const [a, b] = span(RUN.neglect, RUN.neglect + c.D - 1); d += `M${F.fx(a + 4)},${y + h}V${y}H${F.fx(b)}V${y + h}`; }
    E.brackets.setAttribute('d', d);
  }
  function paintResult() {
    const fin = run.state === 'done';
    const offRes = run.offSeen;
    // one 40-px numeral: the survivors', or with AIRE off the escapees'
    const off = fin && offRes;
    E.escN.firstChild.setAttribute('class', off ? 'fk-read fk-num' : 'fk-head fk-num');
    E.bandG.firstChild.setAttribute('class', off ? 'fk-head fk-num' : 'fk-read fk-num');
    gsap.to(E.resOn, { autoAlpha: fin && !offRes ? 1 : 0, duration: ctx.reducedMotion ? 0 : 0.4 });
    E.resOff.replaceChildren();
    if (fin && offRes) {
      const ls = [`With AIRE off, ${run.counts.esc} organ-reactive`, 'T cells escaped.'];
      F.lines(E.resOff, E.resAt[0], E.resAt[1], ls, E.narrow ? 'fk-name' : 'fk-head', { lh: E.narrow ? 18 : 22, fill: ROLE.hot.text });
    }
    // the dial with its readouts. Binding to self is the receptor's and does not change with AIRE:
    // 790 none, 28 weak, 182 strong in both states (whole per cents 79 · 3 · 18). The strong binders
    // that escaped are ringed inside Strong, at their share.
    E.runDial1.replaceChildren();
    E.slice.replaceChildren();
    if (fin) {
      const D = E.G.run.dial, c = run.counts;
      const bind = { none: c.N, weak: c.G - c.esc, strong: c.D + c.esc };
      // the per cents in the zone names, at name size (the kit's readout is 40 px)
      const zones = ZONES(79, 3, 18).map((z) => { const v = Math.round(bind[z.key] / 10); return { ...z, value: v, name: `${z.name} ${v}%` }; });
      const d = fitDial(E.runDial1, D, zones);
      d.zones.strong.arc.setAttribute('opacity', F.EMPH.context);   // the deleted recede, as in the tally
      if (c.esc) drawEscapees(E.slice, d, D, c.esc);
    }
    gsap.to(E.runDial0, { autoAlpha: fin ? 0 : 1, duration: ctx.reducedMotion ? 0 : 0.4 });
    if (fin) gsap.fromTo([E.runDial1, E.slice], { autoAlpha: 0 }, { autoAlpha: 1, duration: ctx.reducedMotion ? 0 : 0.5, onComplete: () => names.sync() });
  }
  /** the escaped strong binders on the run's dial: an ink slice at the far end of Strong, as wide as
   *  their share, ringed like their dots in the tally (whose readout names them) */
  function drawEscapees(p, d, D, esc) {
    const phone = E.narrow;
    const sector = (ra, rb, b0, b1) => {
      const [x1, y1] = F.polar(D.cx, D.cy, rb, b0), [x2, y2] = F.polar(D.cx, D.cy, rb, b1);
      const [x3, y3] = F.polar(D.cx, D.cy, ra, b1), [x4, y4] = F.polar(D.cx, D.cy, ra, b0);
      return `M${F.fx(x1)},${F.fx(y1)}A${F.fx(rb)},${F.fx(rb)} 0 0 1 ${F.fx(x2)},${F.fx(y2)}L${F.fx(x3)},${F.fx(y3)}A${F.fx(ra)},${F.fx(ra)} 0 0 0 ${F.fx(x4)},${F.fx(y4)}Z`;
    };
    const a1 = d.zone('strong').a1, a0 = a1 - (esc / RUN.N) * 180;
    const r1 = D.r, r0 = D.r - D.w, pad = phone ? 1.8 : 2.2, dA = pad / ((r0 + r1) / 2) / F.D2R;
    const sw = phone ? 1.3 : 1.8;
    F.solid(p, sector(r0, r1, a0, a1), 'ink', { size: D.w });
    F.el('path', { d: sector(r0 - pad, r1 + pad, a0 - dA, a1 + dA), fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': sw, 'stroke-linejoin': 'round' }, p);
    F.text(p, D.cx + r1 + pad + (phone ? 6 : 8), D.cy + (phone ? 9 : 7), `${esc} escaped`, 'fk-gloss', { fill: ROLE.hot.text });
  }
  function paintAire(instant) {
    const d = instant || ctx.reducedMotion ? 0 : 0.6;
    gsap.to([E.aireOnCell, E.aireOnTxt], { autoAlpha: aireOn ? 1 : 0, duration: d, ease: 'power1.inOut' });
    gsap.to([E.aireOffCell, E.aireOffTxt], { autoAlpha: aireOn ? 0 : 1, duration: d, ease: 'power1.inOut', onComplete: () => names.sync() });
  }

  function resolveUpTo(k) {
    while (run.done < k) {
      const c = deck[run.done];
      const f = fateOf(c, aireOn);
      if (c.code === 'O' && !aireOn) run.offSeen = true;
      run.fate[run.done] = f;
      run.done++;
    }
  }
  const loop = ctx.loop((dt) => {
    if (run.state !== 'running') return;
    run.t += dt;
    const p = Math.min(1, run.t / RUN.secs);
    const q = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);   // ease in and out of the run
    resolveUpTo(Math.round(q * RUN.N));
    paintTally();
    if (p >= 1) finishRun();
  }, { autoplay: false });

  function startRun() {
    names.hide();
    run.state = 'running'; run.t = 0; run.done = 0; run.fate = []; run.offSeen = !aireOn;
    paintTally();
    paintResult();
    runBtn.label = 'Replay';
    if (ctx.reducedMotion) { resolveUpTo(RUN.N); paintTally(); finishRun(); return; }
    pauseBtn.set(true);
    pauseBtn.el.hidden = false;
    loop.play();
    ctx.announce(`Running ${fmt(RUN.N)} candidates${aireOn ? '' : ' with AIRE off'}.`);
  }
  function finishRun() {
    run.state = 'done';
    loop.pause();
    pauseBtn.set(false);
    pauseBtn.el.hidden = true;
    paintResult();
    const c = run.counts;
    ctx.announce(`Run complete. ${fmt(c.N)} died of neglect, ${fmt(c.D)} were deleted, ${fmt(c.G)} left the thymus: ${c.G - c.esc} that never bound self strongly, and ${c.esc} organ-reactive T cells that escaped${run.offSeen ? ' with AIRE off' : ''}.${run.offSeen ? '' : ' About 3 in 100 survive — close to the mouse estimate.'}`);
  }
  function resetRun() {
    loop.pause();
    run.state = 'idle'; run.t = 0; run.done = 0; run.fate = []; run.offSeen = false;
    if (E?.aireOnCell) paintRun();
  }
  /** the run view as it stands before a run */
  function paintRun() {
    E.runSet = true;
    paintTally();
    paintResult();
    paintAire(true);
  }
  /** after a finished run, the AIRE switch re-sorts the same 1,000 candidates */
  function resortForAire() {
    run.fate = deck.map((c) => fateOf(c, aireOn));
    run.offSeen = !aireOn;
    paintTally();
    paintResult();
  }

  // ---------------------------------------------------------------- run controls (before the stepper)
  const runRow = ctx.ui.group({ className: 'th-run', parent: null });
  runRow.hidden = true;
  const runBtn = ctx.ui.button({ label: 'Run the thymus', icon: 'play', variant: 'primary', parent: runRow, onClick: () => startRun() });
  const pauseBtn = ctx.ui.playPause({
    playing: false, parent: runRow, labels: { play: 'Resume', pause: 'Pause' },
    onChange: (on) => {
      if (run.state !== 'running') return;
      if (on) { loop.play(); ctx.announce('Resumed'); } else { loop.pause(); ctx.announce('Paused'); }
    },
  });
  pauseBtn.el.hidden = true;
  const aireSw = ctx.ui.toggle({
    label: 'AIRE on', checked: true, parent: runRow,
    onChange: (on) => {
      aireOn = on;
      syncAire();
      paintAire(false);
      if (run.state === 'done') resortForAire();
      ctx.announce(on ? 'AIRE on: organ proteins are on show in the medulla.' : 'AIRE off: most organ proteins vanish from the medulla.');
    },
  });
  function syncAire() {
    aireSw.set(aireOn);
    const lab = aireSw.el.querySelector('.switch__label');
    if (lab) lab.textContent = aireOn ? 'AIRE on' : 'AIRE off';
  }
  function leaveRun() {
    aireOn = true;
    syncAire();
    resetRun();
    runBtn.label = 'Run the thymus';
    pauseBtn.set(false);
    pauseBtn.el.hidden = true;
  }

  // ---------------------------------------------------------------- stage and stepper
  const late = lateSteps(ctx, { steps: [0, 1, 2, 3, 4, 5].map((i) => (tl) => enterStep(tl, i)), reset, defaults: { duration: 0.9, ease: SPRING }, done: () => names.sync() });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Selection in the thymus' },
    *draw(root, L) {
      E = yield* draw(root, L);
      // what only later steps show is hidden before the namer first fits its pads, so that it fits the first
      // step's alone (reset() then sets every part's state)
      show([E.run, E.headM.grp, E.headC4.grp, E.sceneM, E.loupeM, E.capsM, E.loupeD, E.capsD, E.dcS, E.macEat, E.T1.b, E.T2.wrap, E.T3?.wrap, E.cvC.mhcG, E.cvC.cd8G], 0);
    },
    onLayout: () => { names.hide(); leaveRun(); stepper?.rebuild(); names.sync(); },
  });
  leaveRun();
  await F.breathe();

  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    defaults: { duration: 0.9, ease: SPRING },
    onChange(i) {
      names.hide();
      leaveRun();
      runRow.hidden = i !== 5;
      // keyboard stops follow what the step shows, once the stepper's timeline comes to rest on it
      names.syncAfter(stepper);
    },
  });
  ctx.controls.append(runRow);
  late.start(stepper);

  return {
    destroy() { loop.pause(); names.hide(); },
  };
}

