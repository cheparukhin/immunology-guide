// ch05-thymus · Figure 5.1 "Selection in the thymus", on the Focus kit (assets/js/focus/).
//
// Each test is read where the thymocyte decides: the contact between its T-cell receptor and a self
// peptide on MHC, magnified in a loupe. Fit is drawn as distance and contacts (none: a gap; loose:
// two open contact circles; tight: every loop seated). A "Binding to self" dial reads the contact
// out; its zones are sized by the share of candidates that land in them (79 · 3 · 18 %), so the
// sweet spot is the sliver it is. One verdict line (the kit's ✓ or ✕ and the outcome) marks the fate.
// A small locator of the lobule (cortex, medulla, the route from bone marrow to blood) says where the
// test happens: precursors enter at the cortex–medulla junction and move out into the cortex. The loupe
// leads steps 1–4 and the medullary cell (AIRE) step 5; in the run the tally leads.
//   Steps 1–5  stepper timeline: one candidate per step (cortex 1–4, medulla 5). Test 1 is read on
//              a cortical epithelial cell (steps 1–3); the cortex's round of Test 2 on a dendritic
//              cell (step 4), since cortical epithelial cells delete poorly.
//   Step 6     the run: 1,000 candidates sorted into fate bands, reader-triggered (Run, Pause,
//              Replay), and the AIRE switch, which re-sorts the same candidates with AIRE off.
//              Binding does not change with AIRE, so the run's dial holds 79 · 3 · 18; what changes
//              is how many strong binders escape untested (ringed).
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper.
// Hover, focus or tap names any part (F.namer: a ring and a card inside the plate); the stage shows
// only what each step needs.
// Nothing moves on its own: step changes are spring-eased tweens on the stepper's timeline, the run
// plays only when the reader starts it, and reduced motion lands on end states.
import * as F from '../focus/index.js';

const ID = 'ch05-thymus';
const { INK, ROLE } = F;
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
  weak: ['Weak → sweet spot', 'About 3 in 100: the cell survives and matures as a CD4 helper (it fits MHC class II) or a CD8 killer (it fits class I).'],
  strong: ['Strong → deletion', 'About 18 in 100: too self-reactive, deleted, unless its self peptide is never shown.'],
};
// needle positions (0..1 along the dial) inside each zone of the 79 · 3 · 18 scale
const NEEDLE = { none: 0.36, weak: 0.805, strong: 0.915 };
const OUTCOMES = [
  { text: 'No signal → death by neglect', role: 'none' },
  { text: 'Fits MHC class I → CD8 killer', role: 'ink' },
  { text: 'Too self-reactive → deleted', role: 'hot' },
];
// the TCR side of the cortex loupe: how far the thymocyte sits (nm, up) and the receptor's lift
const UP = { far: -1.4, none: -1.4, loose: 0, tight: 0, away: -2.4 };
const LIFT = { far: 0.9, none: 0.9, loose: 0.9, tight: 0 };
// The run: the live figure's deck (illustrative, from mouse studies). Organ-reactive cells are
// deleted in the medulla only while AIRE shows their organ's protein: 18 of 20 with AIRE on, 6 off.
// The rest bind self strongly yet escape (ringed): 2 with AIRE on, 14 off. So binding is the same in
// both states (790 none · 28 weak · 182 strong); only the strong binders' fate changes.
const RUN ={ N: 1000, neglect: 790, delCortex: 135, delMed: 27, organ: 20, organDelOn: 18, organDelOff: 6, grad: 28, secs: 5.2 };
// name cards (hover, tap, keyboard): a name and two or three short lines
const TIP = {
  thymocyte: ['Thymocyte', 'A developing T cell with one random receptor. It carries CD4 and CD8 until a test decides which it keeps.'],
  others: ['Other thymocytes', 'The cortex is packed with them, each with its own random receptor.'],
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
  tcr: ['T-cell receptor', 'Chains α and β. The gold loops at its tip touch the peptide and MHC; their sequence is random.'],
  mhc1: ['MHC class I', 'Holds a self peptide in a groove between two helices. CD8 binds its α3 domain.'],
  mhc2: ['MHC class II', 'Its open groove holds a longer insulin peptide. CD4 binds its β2 domain, near the membrane.'],
  cd8: ['CD8', 'A co-receptor of two chains, CD8α and CD8β, that binds MHC class I at α3.'],
  cd4idle: ['CD4', 'A co-receptor that binds MHC class II. Class I has no site for it.'],
  cd4: ['CD4', 'Four domains; D1 binds class II’s β2 domain. It does not touch the peptide.'],
  contacts: ['Contacts', 'Where the receptor’s loops touch the peptide or MHC. More contacts, stronger binding.'],
  cortex: ['Cortex', 'The outer layer, packed with thymocytes: Test 1, and a first round of Test 2.'],
  medulla: ['Medulla', 'The inner part: Test 2 continues, with organ proteins shown through AIRE.'],
  escaped: ['Escaped', 'Strong binders whose organ protein was never shown to them, ringed here and in the tally.'],
};

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 744 }, tablet: { w: 600, h: 664 }, compact: { w: 328, h: 848 } };
// map: the locator (lobule, medulla, route); cLab/mLab: its zone names; inLab/outLab: the route's
// names, inFrom/outTo: where their arrows start or end, from the name; cmj/exit: angles (rad) on the
// medulla where the route enters and leaves; cStop: the angle (rad) of the candidate's stop in the
// cortex, on the entry's side; names: the route's names at name size. thyLab: the candidate's name
// (at: fixed, or dx/dy from its dock). loupe and loupeM are one circle, so the lens holds still from
// the cortex to the medulla.
const GEO = {
  desktop: {
    head: { x: 24, y: 32 },
    map: { cx: 112, cy: 152, rx: 90, ry: 51, mrx: 44, mry: 24, mdx: 8, mdy: 5, cLab: [42, 136], mLab: [-8, 4], inLab: [218, 124], outLab: [222, 212], inFrom: [-6, 10], outTo: [-8, -6], cmj: -0.75, dot: 6, hi: 2.4, names: true },
    cortex: { epi: { x: 120, y: 490, r: 42, reach: 60, ang: -32 }, thyR: 34, mac: [334, 664, 26], stage: [44, -66],
      dc: { x: 306, y: 590, r: 19, seed: 2, dock: -90 }, leave4: [-44, -100], onArms: [1, 3], armR: 13, othersLab: true,
      epiLab: [24, 642], epiTo: 146, macLab: [334, 716], thyLab: { dx: -22, dy: -76, anchor: 'end' }, thyLab1: { dx: -22, dy: -92, anchor: 'end' }, thyLab4: { at: [306, 424], anchor: 'end' } },
    medulla: { epi: { x: 190, y: 524, rx: 134, ry: 88 }, thyR: 34, dc: [396, 650, 15], dock: -34, aireR: 7, pin: { len: 16, r: 7 }, pinS: { len: 5, r: 2.6 },
      generic: [-46, 14, 44, 74, 104, 134, 164, 194], hit: [8, 10],
      organs: [{ deg: -172, at: [24, 462], anchor: 'start' }, { deg: -146, at: [24, 418], anchor: 'start' }, { deg: -120, at: [76, 380], anchor: 'start' }, { deg: -94, at: [158, 356], anchor: 'start' }],
      mtecLab: [24, 672], cd4Lab: { at: [304, 390], anchor: 'end' } },
    loupe: { cx: 636, cy: 384, r: 234, s: 15.2, src: 20 },
    loupeM: { cx: 636, cy: 384, r: 234, s: 15.2, src: 20 },
    col: 878, colM: 878, cd8Lab: [470, 612], pepLab: [472, 166],
    dial: { cx: 976, cy: 494, r: 92, w: 26 },
    verdict: [868, 606],
    run: { dial: { cx: 200, cy: 372, r: 108, w: 26 }, res: [24, 492], tally: { x: 448, y: 150, pitch: 17, r: 6.2 }, inset: { x: 604, y: 672, rx: 60, ry: 40 } },
  },
  // phone (stage 328 px at a 360 px phone), in rows: the title; the locator left and the scene right,
  // under the candidate's name; the loupe; its key; the fit beside the dial; the verdict
  compact: {
    head: { x: 16, y: 22, wrap: 30 },
    map: { cx: 68, cy: 128, rx: 54, ry: 31, mrx: 30, mry: 16, mdx: 15, mdy: 7, cLab: [24, 123], mLab: [0, 6], mDot: [0, -9], inLab: [16, 200], inFrom: [12, -13], outLab: [122, 180], outAnchor: 'end', outTo: [-16, -13], cmj: 2.4, exit: 1.15, cStop: 2.75, dot: 4, hi: 2 },
    cortex: { epi: { x: 190, y: 172, r: 21, reach: 31, ang: -30 }, thyR: 18, mac: [146, 226, 11], stage: [34, -12],
      dc: { x: 294, y: 212, r: 10, seed: 2, dock: -90, labTo: 90 }, leave4: [-24, -30], onArms: [1, 3], armR: 8,
      epiLab: [312, 254], epiAnchor: 'end', epiTo: 96, dcLab: { at: [312, 254], anchor: 'end' }, thyLab: { at: [312, 100], anchor: 'end' }, thyLab4: { at: [312, 122], anchor: 'end', lead: true } },
    medulla: { epi: { x: 200, y: 180, rx: 68, ry: 40 }, thyR: 17, dc: [112, 238, 9], dock: -18, pin: { len: 8, r: 3.8 }, pinS: { len: 3.5, r: 2 },
      generic: [20, 60, 100, 140, 180], hit: [6, 7], aireLab: [200, 256, 'middle'],
      organs: [{ deg: -156 }, { deg: -124 }, { deg: -92 }, { deg: -60 }], cd4Lab: { at: [312, 104], anchor: 'end' } },
    loupe: { cx: 164, cy: 420, r: 140, s: 9.5, src: 12, caps: 'corner' },
    loupeM: { cx: 164, cy: 420, r: 140, s: 9.4, src: 12, caps: 'corner', capsName: 'CD4 cell' },
    key: { x: 16, y: 590, fit: [16, 680], fitChars: 20, chars: 44 },
    dial: { cx: 200, cy: 752, r: 44, w: 15 },
    verdict: [16, 834],
    run: { dial: { cx: 128, cy: 196, r: 62, w: 19 }, res: [16, 734], tally: { x: 16, y: 284, pitch: 7.4, r: 2.96 }, inset: { x: 58, y: 656, rx: 42, ry: 27 }, note: [16, 796] },
  },
  // tablet (600-1151 px): the locator, the scene, the dial and the verdict on the left; the loupe on
  // the right with its key and fit under it. The run: the dial and the result on top, the tally under
  // them, its readouts under it, AIRE's cell lower left
  tablet: {
    head: { x: 16, y: 22 },
    map: { cx: 68, cy: 118, rx: 54, ry: 31, mrx: 30, mry: 16, mdx: 12, mdy: 6, cLab: [24, 109], mLab: [0, 6], mDot: [0, -9], inLab: [136, 102], inFrom: [-6, 4], outLab: [136, 152], cmj: -1.0, dot: 4, hi: 2.2, names: true },
    cortex: { epi: { x: 80, y: 280, r: 30, reach: 42, ang: -30 }, thyR: 25, mac: [46, 362, 15], stage: [36, -40],
      dc: { x: 186, y: 340, r: 13, seed: 2, dock: -90, labTo: 240 }, leave4: [-30, -36], onArms: [1, 3], armR: 10,
      epiLab: [16, 396], epiTo: 150, thyLab: { at: [230, 176], anchor: 'end' }, thyLab4: { at: [230, 176], anchor: 'end', lead: true } },
    medulla: { epi: { x: 110, y: 280, rx: 86, ry: 54 }, thyR: 22, dc: [214, 366, 11], dock: -32, aireR: 5.5, pin: { len: 11, r: 5 }, pinS: { len: 4.5, r: 2.4 },
      generic: [20, 50, 80, 110, 140, 170], hit: [7, 9], aireLab: [16, 384],
      organs: [{ deg: -156 }, { deg: -124 }, { deg: -94 }, { deg: -64 }], cd4Lab: { dx: 0, dy: -36, anchor: 'middle' } },
    loupe: { cx: 418, cy: 272, r: 166, s: 12.4, src: 14, caps: 'above', capsGap: 14 },
    loupeM: { cx: 418, cy: 272, r: 166, s: 11, src: 14, caps: 'above', capsGap: 14, labels: true },
    dial: { cx: 116, cy: 532, r: 60, w: 18 },
    key: { x: 248, y: 474, fit: [248, 548], chars: 52 },
    verdict: [16, 618],
    run: { dial: { cx: 124, cy: 172, r: 64, w: 20 }, res: [300, 112], tally: { x: 145, y: 262, pitch: 11, r: 4.1 }, inset: { x: 68, y: 596, rx: 50, ry: 30 }, note: [16, 652] },
  },
};

const STYLE = `
[data-figure="${ID}"] .fk-svg.th-naming :is(.fk-label, .fk-dial-label):has(.fk-lead) { opacity: 0 !important; }
[data-figure="${ID}"] .th-run { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-3, 0.75rem); }
[data-figure="${ID}"] .th-run[hidden] { display: none !important; }
[data-figure="${ID}"] .fk-dom.th-quiet { opacity: 0.6; }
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
  // while a name card is open, the labels with leaders step back
  const names = F.namer(ctx, { onChange: (rec) => ctx.stage.querySelector('svg.fk-svg')?.classList.toggle('th-naming', !!rec) });
  const tipOn = (node, [name, gloss], kind = name) => { names.add(node, { kind, name, gloss }); return node; };

  // ================================================================ drawing
  function draw(root, L) {
    const G = GEO[L.name];
    const phone = L.name !== 'desktop';   // tablet and phone: short names, a numbered key under the loupe
    const narrow = L.name === 'compact';
    const e = { phone, narrow, G, L };
    e.steps = F.g(root, { class: 'th-steps' });
    e.run = F.g(root, { class: 'th-runview' });
    drawHeaders(e);
    drawMap(e);
    drawCortex(e);
    drawMedulla(e);
    drawLoupes(e);
    drawLoupeLabels(e);
    drawDial(e);
    drawOutcomes(e);
    drawRunView(e);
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
    const organs = phone ? [['shown: eye, salivary gland, stomach, ', '', INK.type3], ['insulin', '', ROLE.hot.text]] : null;
    e.headM = header(e.steps, G, phone, 'Medulla', 'Test 2, negative selection: organ proteins via AIRE', organs);
  }

  // ---------------------------------------------------------------- the lobule map
  function drawMap(e) {
    const { G, phone } = e;
    const M = G.map;
    const p = F.g(e.steps, { class: 'th-map' });
    const lobR = (t) => 1 / Math.sqrt((Math.cos(t) / M.rx) ** 2 + (Math.sin(t) / M.ry) ** 2) * (1 + 0.03 * Math.cos(5 * t + 0.4));
    const medR = (t) => 1 / Math.sqrt((Math.cos(t) / M.mrx) ** 2 + (Math.sin(t) / M.mry) ** 2) * (1 + 0.07 * Math.cos(3 * t + 1));
    const mx = M.cx + M.mdx, my = M.cy + M.mdy;
    const lob = F.blobD(M.cx, M.cy, lobR, { n: 96 }), med = F.blobD(mx, my, medR, { n: 72 });
    const cortexG = tipOn(F.g(p), TIP.cortex);
    F.el('path', { d: lob, fill: F.mix(INK.plate, ROLE.self.lit, 0.35), stroke: ROLE.self.line, 'stroke-width': 1.2, class: 'fk-ground' }, cortexG);
    const medG = tipOn(F.g(p), TIP.medulla);
    F.el('path', { d: med, fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1, 'stroke-dasharray': '3 2.5', class: 'fk-ground' }, medG);
    // a locator: the active zone outlined in ink, with the "you are here" dot
    e.mapHiC = F.el('path', { d: lob, fill: 'none', stroke: ROLE.ink.line, 'stroke-width': M.hi, 'pointer-events': 'none' }, p);
    e.mapHiM = F.el('path', { d: med, fill: 'none', stroke: ROLE.ink.line, 'stroke-width': M.hi, 'pointer-events': 'none' }, p);
    // zone names inside
    F.text(p, M.cLab[0], M.cLab[1], 'cortex', 'fk-gloss', { fill: INK.type2, attrs: { 'pointer-events': 'none' } });
    const [mlx, mly] = M.mLab || [0, 4];
    F.text(p, mx + mlx, my + mly, 'medulla', 'fk-gloss', { anchor: 'middle', fill: INK.type2, attrs: { 'pointer-events': 'none' } });
    // the route: precursors come in from the bone marrow through blood vessels at the cortex–medulla
    // junction, then move out into the cortex; mature cells leave to the blood from the medulla
    const [ix, iy] = M.inLab, [ox, oy] = M.outLab;
    const entry = F.polar(mx, my, medR(M.cmj) + 1.5, M.cmj / F.D2R);
    // the route's names: at name size where there is room, glosses on the phone
    const rc = M.names ? 'fk-name' : 'fk-gloss', rf = M.names ? INK.type : INK.type2;
    F.text(p, ix, iy, 'From bone marrow', rc, { fill: rf });
    e.mapNote = F.text(p, ix, iy + (M.names ? 17 : 16), 'no receptor yet', 'fk-gloss', { fill: M.names ? INK.type2 : INK.type3 });
    const inFrom = [ix + M.inFrom[0], iy + M.inFrom[1]];
    const ang = Math.atan2(entry[1] - inFrom[1], entry[0] - inFrom[0]);
    F.arrow(p, [inFrom, [entry[0] - Math.cos(ang) * 2, entry[1] - Math.sin(ang) * 2]], { head: 6, w: 1.2 });
    const exitFrom = M.exit != null ? F.polar(mx, my, medR(M.exit) - 1, M.exit / F.D2R) : [mx + M.mrx * 0.9, my + M.mry * 0.45];
    const [otx, oty] = M.outTo || [-8, -5];
    F.arrow(p, [exitFrom, [ox + otx, oy + oty]], { head: 6, w: 1.2 });
    F.text(p, ox, oy, 'To blood', rc, { fill: rf, anchor: M.outAnchor || 'start' });
    // "you are here"
    e.mapDot = F.g(p);
    F.dot(e.mapDot, 0, 0, M.dot, 'ink');
    const cs = M.cStop ?? -0.75;
    const inner = F.polar(M.cx, M.cy, lobR(cs) * 0.8, cs / F.D2R);
    // the dot starts at the junction (just inside the cortex) and moves out in step 1
    const at0 = F.polar(mx, my, medR(M.cmj) + (phone ? 6 : 8), M.cmj / F.D2R);
    const [mdx, mdy] = M.mDot || [M.mrx * 0.66, -M.mry * 0.2];
    e.mapAt = { entry: at0, cortex: inner, medulla: [mx + mdx, my + mdy] };
  }

  // ---------------------------------------------------------------- cortex scene (steps 1–4)
  function thymo(p, { x, y, r, lineage = 'dp', twin = null, pinsAt = null, emph = 'subject' }) {
    // a positioned thymocyte with a twin (dying or recommitted) at the same place, and its receptor pins
    const wrap = F.g(p);
    gsap.set(wrap, { x, y });
    const a = F.g(wrap), b = F.g(wrap), pins = F.g(wrap);
    F.thymocyte(a, { x: 0, y: 0, r, lineage, emph });
    if (twin === 'dying') F.thymocyte(b, { x: 0, y: 0, r, lineage, state: 'dying', emph });
    else if (twin) F.thymocyte(b, { x: 0, y: 0, r, lineage: twin, emph });
    const angs = pinsAt || [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    for (const ang of angs) { const [px, py] = F.polar(0, 0, r, ang); F.tcrPin(pins, { x: px, y: py, ang, len: r * 0.3, cup: r > 25 ? 4.2 : 3.4 }); }
    return { wrap, a, b, pins, x, y };
  }
  function drawCortex(e) {
    const { G, phone } = e;
    const C = G.cortex;
    const p = F.g(e.steps, { class: 'th-cortex' });
    e.sceneC = p;
    // the epithelial cell is the subject of Test 1 (steps 1–3) and context in step 4
    e.epiS = F.g(p);
    const epi = F.corticalEpi(e.epiS, { ...C.epi, arms: 4 });
    tipOn(epi.grp, TIP.ctec);
    e.epiX = F.g(p);
    tipOn(F.corticalEpi(e.epiX, { ...C.epi, arms: 4, emph: 'context' }).grp, TIP.ctec);
    // a dendritic cell: context in steps 1–3, the presenting cell of step 4
    const D = C.dc;
    e.dcX = F.g(p);
    tipOn(F.dendritic(e.dcX, { x: D.x, y: D.y, r: D.r, seed: D.seed }).grp, TIP.dcC);
    e.dcS = F.g(p);
    const dcCell = F.dendritic(e.dcS, { x: D.x, y: D.y, r: D.r, seed: D.seed, emph: 'subject' });
    tipOn(dcCell.grp, TIP.dcC);
    // other thymocytes, as context, held on the epithelial cell's free arms; named beside the upper one
    const others = C.onArms.map((i) => {
      const [ax, ay, an] = epi.at.tips[i];
      const [ox, oy] = F.polar(ax, ay, C.armR + 2, an);
      tipOn(F.thymocyte(F.g(p), { x: ox, y: oy, r: C.armR, emph: 'context' }).grp, TIP.others);
      return [ox, oy];
    });
    if (C.othersLab) {
      const [ux, uy] = others.reduce((a, b) => (b[1] < a[1] ? b : a));
      e.othersLab = F.text(p, ux + C.armR + 8, uy + 4, 'other thymocytes', 'fk-gloss', { fill: INK.type2, attrs: { 'pointer-events': 'none' } });
    }
    const [mx, my, mr] = C.mac;
    e.mac = F.g(p);
    tipOn(F.macrophage(e.mac, { x: mx, y: my, r: mr, seed: 4 }).grp, TIP.mac);
    e.macEat = F.g(p);
    tipOn(F.macrophage(e.macEat, { x: mx, y: my, r: mr, seed: 4, engulfed: { entity: 'thymocyte' } }).grp, TIP.mac);
    // the dock: the thymocyte held on the tip of the upper-right process
    const [tx, ty, n] = epi.edge(C.epi.ang, 0);
    const R = C.thyR;
    const [dx, dy] = F.polar(tx, ty, R + R * 0.3 + 3, n);
    e.dock = [dx, dy];
    e.src = [tx + (dx - tx) * 0.2, ty + (dy - ty) * 0.2];
    const facing = n + 180;
    const pinsAt = [facing - 50, facing - 25, facing, facing + 25, facing + 50, facing + 90, facing - 90, facing + 135, facing - 135, facing + 180];
    e.T1 = thymo(p, { x: dx, y: dy, r: R, twin: 'dying', pinsAt });
    e.T2 = thymo(p, { x: dx + C.stage[0], y: dy + C.stage[1], r: R, twin: 'cd8', pinsAt });
    // step 4's candidate docks on the dendritic cell's arm nearest D.dock
    const tips = dcCell.at.tips.map(([x, y]) => Math.atan2(y - D.y, x - D.x) / F.D2R);
    const near = (a) => Math.abs(((a - D.dock + 540) % 360) - 180);
    const arm = tips.reduce((b, a) => (near(a) < near(b) ? a : b));
    const [ux, uy, un] = dcCell.edge(arm, 0);
    const [d4x, d4y] = F.polar(ux, uy, R + R * 0.3 + 3, un);
    e.dock4 = [d4x, d4y];
    e.srcD = [ux + (d4x - ux) * 0.2, uy + (d4y - uy) * 0.2];
    const f4 = un + 180;
    e.T3 = thymo(p, { x: dx + C.stage[0], y: dy + C.stage[1], r: R, twin: 'dying', pinsAt: [f4 - 50, f4 - 25, f4, f4 + 25, f4 + 50, f4 + 90, f4 - 90, f4 + 135, f4 - 135, f4 + 180] });
    for (const t of [e.T1, e.T2, e.T3]) tipOn(t.wrap, TIP.thymocyte);
    // labels at cell scale
    const L = F.g(p);
    const [ex, ey] = C.epiLab;
    if (!phone) {
      e.epiLab = F.label(L, { x: ex, y: ey, name: 'Cortical epithelial cell', gloss: 'shows self peptides on MHC', to: epi.edge(C.epiTo, -5).slice(0, 2), fill: ROLE.self.text }).grp;
      e.dcLab = F.label(L, { x: ex, y: ey, name: 'Dendritic cell', gloss: ['from the bone marrow; in the cortex,', 'cells like it do most of the deleting'], to: dcCell.edge(D.labTo ?? 180, -3).slice(0, 2), fill: F.tone('dc').text }).grp;
      F.label(L, { x: C.macLab[0], y: C.macLab[1], name: 'Macrophage', gloss: 'clears dead cells', fill: INK.type2, anchor: 'middle' });
    } else {
      e.epiLab = F.label(L, { x: ex, y: ey, anchor: C.epiAnchor, name: 'Epithelial cell', to: epi.edge(C.epiTo, -3).slice(0, 2), fill: ROLE.self.text }).grp;
      const dl = C.dcLab ? { x: C.dcLab.at[0], y: C.dcLab.at[1], anchor: C.dcLab.anchor } : { x: ex, y: ey };
      e.dcLab = F.label(L, { ...dl, name: 'Dendritic cell', to: dcCell.edge(D.labTo, -2).slice(0, 2), fill: F.tone('dc').text }).grp;
    }
    // the thymocyte's name, per step (step 4's by its own dock); its fate is the name's second word,
    // and on the desktop the signal that decides it is its gloss
    const thyText = phone
      ? [['Thymocyte'], ['Thymocyte, dying'], ['Thymocyte, now CD8'], ['Thymocyte, deleted']]
      : [['Thymocyte', 'a developing T cell,', 'carries CD4 and CD8'], ['Thymocyte, dying', 'no survival signal'], ['Thymocyte, now CD8', 'a weak signal: it lives'], ['Thymocyte, deleted', 'a strong signal']];
    const place = (q, [x, y]) => (q.at ? { x: q.at[0], y: q.at[1], anchor: q.anchor } : { x: x + q.dx, y: y + q.dy, anchor: q.anchor });
    const ats = [place(C.thyLab1 || C.thyLab, [dx, dy]), place(C.thyLab, [dx, dy]), place(C.thyLab, [dx, dy]), place(C.thyLab4, [d4x, d4y])];
    const R4 = R + 6;
    e.thyLab = thyText.map(([name, ...gloss], i) => F.label(L, { ...ats[i], name, gloss, fill: ROLE.ink.text, to: i === 3 && C.thyLab4.lead ? [d4x, d4y - R4] : null }).grp);
  }

  // ---------------------------------------------------------------- medulla scene (step 5)
  function drawMedulla(e) {
    const { G, phone } = e;
    const C = G.medulla;
    const p = F.g(e.steps, { class: 'th-medulla' });
    e.sceneM = p;
    const [dcx, dcy, dcr] = C.dc;
    tipOn(F.dendritic(F.g(p), { x: dcx, y: dcy, r: dcr, seed: 4 }).grp, TIP.dc);
    const ORG = [{ key: 'eye', name: 'eye' }, { key: 'saliva', name: 'salivary gland' }, { key: 'stomach', name: 'stomach' }, { key: 'insulin', name: 'insulin (pancreas)', role: 'hot' }]
      .map((o, i) => ({ ...o, ...C.organs[i] }));
    const big = C.pin, small = C.pinS;
    const generic = C.generic.map((deg) => ({ deg, ...small }));
    const pins = [...ORG.map((o) => ({ deg: o.deg, role: o.role || 'pep', ...big })), { deg: C.dock, role: 'hot', ...big }, ...generic];
    const mcell = F.g(p);
    const epi = F.medullaryEpi(F.g(mcell), { ...C.epi, aire: true, ...(C.aireR ? { aireR: C.aireR } : {}), pins });
    tipOn(epi.grp, TIP.mtec);
    // AIRE's reach: dashed routes from the nucleus to the organ proteins it switches on
    const [nx, ny] = epi.at.nucleus;
    for (const deg of [...ORG.map((o) => o.deg), C.dock]) {
      const [ex, ey] = epi.edge(deg, -3);
      F.el('path', { d: `M${F.fx(nx + (ex - nx) * 0.3)},${F.fx(ny + (ey - ny) * 0.3)}L${F.fx(ex)},${F.fx(ey)}`, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.6, 'pointer-events': 'none' }, mcell);
    }
    // hit targets: AIRE marks, organ pins
    const aire = F.g(p);
    const [hitA, hitP] = C.hit;
    for (const [ax, ay] of epi.at.aire) F.el('circle', { cx: ax, cy: ay, r: hitA, fill: 'transparent' }, aire);
    tipOn(aire, TIP.aire);
    ORG.forEach((o, i) => {
      const [hx, hy] = epi.at.pins[i];
      tipOn(F.el('circle', { cx: hx, cy: hy, r: hitP, fill: 'transparent' }, p), TIP[o.key]);
    });
    tipOn(F.el('circle', { cx: epi.at.pins[4][0], cy: epi.at.pins[4][1], r: hitP, fill: 'transparent' }, p), TIP.insulin);
    // the CD4 cell, docked on an insulin pin
    const R = C.thyR;
    const [tx, ty, n] = epi.edge(C.dock, 0);
    const reach = big.len + 2 * big.r + 1;
    const [dx, dy] = F.polar(tx, ty, reach + R * 1.3 + 2, n);
    e.srcM = F.polar(tx, ty, reach - 1, n);
    const facing = n + 180;
    e.dockM = [dx, dy];
    e.T4 = thymo(p, { x: dx + 26, y: dy - 46, r: R, lineage: 'cd4', twin: 'dying', pinsAt: [facing - 50, facing - 25, facing, facing + 25, facing + 50, facing + 90, facing - 90, facing + 135, facing - 135, facing + 180] });
    tipOn(e.T4.wrap, TIP.cd4cell);
    // labels
    const L = F.g(p);
    if (!phone) {
      ORG.forEach((o, i) => {
        F.label(L, { x: o.at[0], y: o.at[1], gloss: o.name, anchor: o.anchor, to: epi.at.pins[i], glossFill: o.role === 'hot' ? ROLE.hot.text : INK.type2 });
      });
      F.label(L, { x: C.mtecLab[0], y: C.mtecLab[1], name: 'Medullary epithelial cell', gloss: [[['AIRE', 'fk-name', INK.type], [' in its nucleus switches on', '']], 'genes of other organs'], to: [nx + 4, ny + 6], fill: ROLE.self.text });
      F.text(L, dcx, dcy + dcr + 30, 'Dendritic cell', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    } else {
      const [ax, ay, aa] = C.aireLab;
      F.label(L, { x: ax, y: ay, anchor: aa, name: 'AIRE', fill: INK.type, to: aa === 'middle' ? [nx, ny + 7] : [nx - 6, ny + 6] });
    }
    // its fate at the cell, as for the cortex's candidates: in its name on the phone, after its
    // history on the desktop
    const cl = C.cd4Lab;
    const cat = cl.at ? { x: cl.at[0], y: cl.at[1] } : { x: dx + cl.dx, y: dy + cl.dy };
    const cd4Text = e.narrow ? ['CD4 cell, deleted'] : phone ? ['CD4 cell'] : ['CD4 cell', 'passed Test 1 on', 'MHC class II, then', 'deleted'];
    e.cd4Lab = F.label(L, { ...cat, anchor: cl.anchor, name: cd4Text[0], gloss: cd4Text.slice(1), fill: ROLE.ink.text }).grp;
  }

  // ---------------------------------------------------------------- the loupes
  function contactView(inner, R, s, kind, topName, lowerTone = 'healthy', x0 = 0, labels = 'auto') {
    const half = (F.SYN.gap * s) / 2, th = F.SYN.th * s;
    const o = { half, th };
    // the presenting cell below (fixed): an epithelial cell, or a dendritic cell
    o.lower = F.g(inner);
    F.el('rect', { x: -R - 10, y: half + th, width: 2 * R + 20, height: R, fill: F.tone(lowerTone).wash }, o.lower);
    F.membrane(o.lower, -R - 10, R + 10, half + th / 2, th, F.membraneTone(lowerTone));
    o.mhcG = F.g(o.lower);
    o.mhc = kind === 'class1'
      ? F.mhc1(o.mhcG, { x: x0, y: half, s, dir: -1, peptide: 'self', labels })
      : F.mhc2(o.mhcG, { x: x0, y: half, s, dir: -1, peptide: 'foreign', labels });
    tipOn(o.mhcG, kind === 'class1' ? TIP.mhc1 : TIP.mhc2);
    // the thymocyte above: membrane, co-receptors, receptor (moves as one)
    o.upper = F.g(inner);
    F.el('rect', { x: -R - 10, y: -R - 140, width: 2 * R + 20, height: R + 140 - half - th, fill: F.tone('thymocyte').wash }, o.upper);
    F.membrane(o.upper, -R - 10, R + 10, -half - th / 2, th, F.membraneTone('thymocyte'));
    // the cell's name moves with it, set clear of the stalks that cross into its interior
    if (topName) F.caps(o.upper, 0, -half - th - 26, topName, { fill: ROLE.ink.text, anchor: 'middle' });
    if (kind === 'class1') {
      // CD8's two chains are named as CD8's (CD8α, CD8β), so the row of heads beside α3 and β2m does
      // not read as one molecule's four domains
      o.cd8G = F.g(o.upper);
      o.cd8 = F.cd8(o.cd8G, { beside: o.mhc, y: -half, s, dir: 1, labels: false });
      const chains = F.IG.w * s >= 32;   // room for "CD8α" inside a head; else one "CD8" beside the pair
      if (chains) for (const [xn, nm] of [[-1.35, 'CD8α'], [1.35, 'CD8β']]) F.domainLabel(o.cd8G, o.cd8.at.head[0] + xn * s, o.cd8.at.head[1], nm, INK.type);
      tipOn(o.cd8G, TIP.cd8);
      // CD4 has no site on class I: it stands apart, clear of the MHC and of the peptide
      o.cd4G = F.g(o.upper);
      const d1 = [o.mhc.at.b2m[0] + 5.8 * s, o.mhc.at.b2m[1] - 0.6 * s];
      o.cd4 = F.cd4(o.cd4G, { to: d1, x: d1[0] + 2.5 * s, y: -half, s, dir: 1, role: 'rcpt', labels: false, emph: 'context' });
      tipOn(o.cd4G, TIP.cd4idle);
      // the idle co-receptors' names, quiet, beside them in the lens (where no label names them)
      const [qx, qy] = o.cd4.at.d[2];
      o.cd4Tag = F.text(o.upper, qx + 1.9 * s, qy + 4, 'CD4', 'fk-gloss', { fill: INK.type2, attrs: { 'pointer-events': 'none' } });
      if (!chains) {
        const [hx, hy] = o.cd8.at.head;
        o.cd8Tag = F.text(o.upper, hx - 2.6 * s - 5, hy + 4, 'CD8', 'fk-gloss', { anchor: 'end', fill: INK.type2, attrs: { 'pointer-events': 'none' } });
      }
    } else {
      // CD4 leans away from the receptor: D1's lower corner rests on β2's outer side near the
      // membrane, and the rod rises clear of the peptide's overhanging end
      const tilt = 8, h2 = (F.IG.h * s) / 2, w2 = (F.IG.w * s) / 2, rho = 0.4 * F.IG.w * s;
      const [bx, by] = o.mhc.at.b2Side;
      const rise = by - (-half + 0.4 * s), ang = Math.atan2(tilt * s, rise), sn = Math.sin(ang), cs = Math.cos(ang);
      const E = [bx + 0.08 * s + (h2 - rho) * sn + (w2 - rho) * cs + rho, by];
      o.cd4Touch = [bx + 0.04 * s, by + (h2 - rho) * cs - (w2 - rho) * sn];
      // a point just off D1's lower outer corner: a leader from the right hooks under D1 to the contact
      o.cd4Via = [E[0] - h2 * sn + w2 * cs + 1.6 * s, by + h2 * cs + w2 * sn - 0.5 * s];
      o.cd4G = F.g(o.upper);
      o.cd4 = F.cd4(o.cd4G, { to: E, x: E[0] + tilt * s, y: -half, s, dir: 1, labels });
      tipOn(o.cd4G, TIP.cd4);
    }
    o.tcrG = F.g(o.upper);
    o.tcr = F.tcr(o.tcrG, { x: x0, y: -half, s, dir: 1, cd3: false, labels });
    tipOn(o.tcrG, TIP.tcr);
    // domain names that no label or card cites step back; α3 (CD8's site), β2 and D1 (CD4's) stay
    const cited = new Set(['α3', 'β2', 'D1']);
    for (const t of inner.querySelectorAll('.fk-dom')) if (!cited.has(t.textContent) && !/^CD8/.test(t.textContent)) t.classList.add('th-quiet');
    // contacts (the end state of each fit)
    const pepTop = half - (7.35 + 0.45) * s;
    o.pepTop = pepTop;
    const cr = Math.max(3.2, 0.28 * s);
    o.loose = tipOn(F.g(inner), TIP.contacts);
    for (const i of [2, 4]) {
      const [x, y] = o.tcr.at.loops[i];
      const yl = y - LIFT.loose * s;
      F.el('line', { x1: x, y1: yl, x2: x, y2: pepTop + 1, stroke: ROLE.ink.lit, 'stroke-width': Math.max(1.4, 0.13 * s) }, o.loose);
      F.contact(o.loose, x, (yl + pepTop) / 2, cr);
    }
    o.tight = tipOn(F.g(inner), TIP.contacts);
    for (const [x, y] of o.tcr.at.loops) F.contact(o.tight, x, y + 1.5, cr);
    if (kind === 'class2') F.contact(o.tight, o.cd4Touch[0], o.cd4Touch[1], cr * 0.85);
    return o;
  }
  function drawLoupes(e) {
    const { G } = e;
    const Lp = G.loupe, Lm = G.loupeM || Lp;
    // the presenting cell's name along the loupe's foot; the T-cell side's name inside the loupe,
    // moving with its cell (caps 'in'), or above the rim ('above'), or outside it at its top left ('corner')
    const out = !!Lp.caps;
    const capsAt = (parent, Q, bot) => F.caps(parent, Q.cx, Q.cy + Q.r - (out ? 12 : 22), bot, { fill: ROLE.self.text, anchor: 'middle' });
    const topCaps = (parent, Q, name) => (Q.caps === 'corner'
      ? F.caps(parent, G.head.x, Q.cy - Q.r + 12, name, { fill: ROLE.ink.text })
      : F.caps(parent, Q.cx, Q.cy - Q.r - (Q.capsGap ?? 8), name, { fill: ROLE.ink.text, anchor: 'middle' }));
    const narrow = out;   // short names where the caps stand outside the loupe
    const mk = (Q, src) => F.loupe(F.g(e.steps), { cx: Q.cx, cy: Q.cy, r: Q.r, from: { x: src[0], y: src[1], r: Q.src }, connector: !e.narrow, layout: e.L.name });
    // cortex
    const lc = mk(Lp, e.src);
    e.loupeC = lc.grp.parentNode;
    e.cvC = contactView(lc.inner, Lp.r, Lp.s, 'class1', narrow ? null : 'Thymocyte', 'healthy');
    e.capsC = F.g(e.steps);
    capsAt(e.capsC, Lp, narrow ? 'Epithelial cell' : 'Cortical epithelial cell');
    if (narrow) topCaps(e.capsC, Lp, 'Thymocyte');
    // cortex, step 4: the same contact on a dendritic cell
    const ld = mk(Lp, e.srcD);
    e.loupeD = ld.grp.parentNode;
    e.cvD = contactView(ld.inner, Lp.r, Lp.s, 'class1', narrow ? null : 'Thymocyte', 'dc');
    e.capsD = F.g(e.steps);
    capsAt(e.capsD, Lp, 'Dendritic cell');
    if (narrow) topCaps(e.capsD, Lp, 'Thymocyte');
    // medulla: the pair sits left of centre, so CD4, leaning away to the right, reaches its membrane
    // inside the loupe
    const lm = mk(Lm, e.srcM);
    e.loupeM = lm.grp.parentNode;
    e.cvM = contactView(lm.inner, Lm.r, Lm.s, 'class2', narrow ? null : 'CD4 thymocyte', 'healthy', -1.6 * Lm.s, Lm.labels ? true : 'auto');
    e.capsM = F.g(e.steps);
    capsAt(e.capsM, Lm, narrow ? 'Medullary cell' : 'Medullary epithelial cell');
    if (narrow) topCaps(e.capsM, Lm, Lm.capsName || 'CD4 thymocyte');
    e.lp = [lc, lc, lc, ld, lm];   // the loupe each step's labels sit on
    e.lmap = lc.map;
    e.lmapM = lm.map;
  }

  // ---------------------------------------------------------------- loupe labels, per state
  function drawLoupeLabels(e) {
    const { G, phone } = e;
    const Lp = G.loupe, s = Lp.s, Lm = G.loupeM || Lp, sm = Lm.s;
    const C = e.cvC, Dv = e.cvD, Mv = e.cvM;
    const M = (q, up = 0) => e.lmap(q[0], q[1] + up);
    const MM = (q, up = 0) => e.lmapM(q[0], q[1] + up);
    const upPx = (fit) => UP[fit] * s;
    const liftPx = (fit) => -LIFT[fit] * s;
    // targets in screen units, at each state's end
    const tcrAt = (cv, fit) => M([cv.tcr.at.cb[0] + 1.25 * s, cv.tcr.at.cb[1]], upPx(fit) + liftPx(fit));
    const pepEnd = (cv) => { const b = cv.mhc.at.peptide; return M(b[b.length - 1]); };   // class I: its right end
    const pepOver = (cv) => MM(cv.mhc.at.peptide[0]);   // class II: the overhang on the left, far from CD4
    const cd8At = (fit) => M([C.cd8.at.head[0] - 2.6 * s, C.cd8.at.head[1]], upPx(fit));
    const cd4idleAt = (fit) => M(C.cd4.at.d[1], upPx(fit));
    const d2 = Mv.cd4.at.d[1];
    const ink = ROLE.ink.text, hot = ROLE.hot.text, self = ROLE.self.text;
    // left: a label left of the loupe at [x, y] (right-aligned); poff: the phone badge's offset
    const SETS = [
      [{ name: 'T-cell receptor', gloss: 'random, built just now', fill: ink, to: tcrAt(C, 'far'), short: 'random, built just now' },
        { name: 'Self peptide on MHC', gloss: 'what the tests show it', fill: self, to: pepEnd(C), poff: [20, 0] }],
      [{ name: 'T-cell receptor', gloss: 'it fits no self MHC', fill: ink, to: tcrAt(C, 'none'), short: 'fits no self MHC' },
        { name: 'Self peptide on MHC class I', gloss: 'a piece of an everyday protein', fill: self, to: pepEnd(C), poff: [20, 0] }],
      [{ name: 'T-cell receptor', gloss: 'a new candidate', fill: ink, to: tcrAt(C, 'loose') },
        { name: 'CD4', gloss: 'finds no site on class I', fill: ink, to: cd4idleAt('loose'), wide: true },
        { name: 'Self peptide on MHC class I', gloss: phone ? 'a piece of an everyday protein' : null, fill: self, to: pepEnd(C), poff: [20, 0] },
        { name: 'CD8', gloss: 'binds class I', fill: ink, to: cd8At('loose'), left: G.cd8Lab, poff: [-13, -13], short: 'binds class I' }],
      [{ name: 'T-cell receptor', gloss: 'a new candidate', fill: ink, to: tcrAt(Dv, 'tight') },
        { name: 'A common self peptide', gloss: 'on MHC class I', fill: self, to: pepEnd(Dv), poff: [20, 0] }],
      [{ name: 'T-cell receptor', gloss: phone ? 'it passed Test 1' : null, fill: ink, to: MM([Mv.tcr.at.cb[0] + 1.25 * sm, Mv.tcr.at.cb[1]]), short: 'it passed Test 1' },
        { name: 'CD4', gloss: 'its D1 binds class II’s β2 domain', fill: ink, to: MM(Mv.cd4Touch), via: [MM(Mv.cd4Via)], pto: MM([d2[0] + 1.3 * sm, d2[1]]), short: 'its D1 binds class II’s β2' },
        { name: 'Insulin peptide', gloss: ['on MHC class II, shown', 'here because of AIRE'], fill: hot, to: pepOver(Mv), left: G.pepLab, poff: [-14, -12] }],
    ];
    const FITS = [
      ['Not tested yet', 'the receptor has not met self MHC'],
      ['No fit', 'no binding, no survival signal'],   // "No contact" stands in the gap itself
      ['A loose fit', 'two contacts (open circles): weak binding, a survival signal'],
      ['A tight fit', 'every loop in contact: strong binding, a death signal'],
      ['A tight fit', 'every loop in contact: strong binding, a death signal'],
    ];
    e.lab = []; e.fit = [];
    // step 2: the absence, named where it is, in the gap between the loops and the peptide
    const tipY = Math.max(...C.tcr.at.loops.map((q) => q[1])) + (UP.none - LIFT.none) * s;
    const [gx, gy] = e.lmap(C.tcr.at.tip?.[0] ?? 0, (tipY + C.pepTop) / 2);
    e.gapName = F.text(e.steps, gx, gy + 4.5, 'No contact', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    if (!phone) {
      SETS.forEach((set, si) => {
        const grp = F.g(e.steps);
        const right = set.filter((q) => !q.left).sort((a, b) => a.to[1] - b.to[1]);
        let y = 150;
        for (const q of right) {
          const gl = q.gloss == null ? [] : Array.isArray(q.gloss) ? q.gloss : [q.gloss];
          F.label(grp, { x: si === 4 ? G.colM || G.col : G.col, y, name: q.name, gloss: gl, fill: q.fill, to: q.to, via: q.via || null });
          y += 17 + gl.length * 16 + 26;
        }
        for (const q of set.filter((t) => t.left)) {
          const gl = Array.isArray(q.gloss) ? q.gloss : [q.gloss];
          F.label(grp, { x: q.left[0], y: q.left[1], name: q.name, gloss: gl, fill: q.fill, to: q.to, anchor: 'end' });
        }
        e.lab.push(grp);
      });
      FITS.forEach(([name, gloss], fi) => {
        const grp = F.g(e.steps);
        const Q = fi === 4 ? Lm : Lp;
        F.text(grp, Q.cx, Q.cy + Q.r + 38, name, 'fk-head', { anchor: 'middle', fill: INK.type });
        F.text(grp, Q.cx, Q.cy + Q.r + 58, gloss, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
        e.fit.push(grp);
      });
    } else {
      // tablet and phone: numbered discs by the parts (on each step's loupe), and a key under the loupe
      SETS.forEach((set, si) => {
        const grp = F.g(e.steps);
        const items = set.filter((q) => !q.wide);
        const lp = e.lp[si], Q = si === 4 ? Lm : Lp, k = Q.s / 9.5;
        items.forEach((q, i) => {
          const [ox, oy] = q.poff || [14, -12], to = q.pto || q.to;
          lp.badge([to[0] - Q.cx, to[1] - Q.cy], i + 1, { off: [ox * k, oy * k], fill: q.fill, r: 8.5, parent: grp });
        });
        F.key(grp, G.key.x, G.key.y, items.map((q) => ({ fill: q.fill, name: q.short ? [[q.name, null, INK.type], [` · ${q.short}`, 'fk-gloss', INK.type2]] : q.name })), { chars: G.key.chars, gap: 0 });
        e.lab.push(grp);
      });
      FITS.forEach(([name, gloss]) => {
        const grp = F.g(e.steps);
        const ls = F.wrap(`${name}: ${gloss.replace(':', ',')}`, G.key.fitChars || G.key.chars);
        const [x, y] = G.key.fit;
        const first = ls[0].slice(name.length + 1);
        F.text(grp, x, y, [[`${name}:`, 'fk-name', INK.type], [first, '', INK.type2]], 'fk-gloss');
        if (ls[1]) F.lines(grp, x, y + 17, ls.slice(1), 'fk-gloss', { fill: INK.type2 });
        e.fit.push(grp);
      });
    }
  }

  // ---------------------------------------------------------------- the dial (steps)
  /** the note that goes with every dial, under its title */
  function dialNote(p, D) {
    return F.text(p, D.cx, D.cy + 47, 'zone widths: share of candidates', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  }
  function drawDial(e) {
    const { G } = e;
    const D = G.dial;
    const p = F.g(e.steps, { class: 'th-dial' });
    // the kit's dial: arcs sized by share, and its needle (turned about the hub by the step tweens)
    const d = F.dial(p, { cx: D.cx, cy: D.cy, r: D.r, w: D.w, zones: ZONES(79, 3, 18), title: 'Binding to self', labels: 'arc', needle: 0 });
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
    const d0 = F.dial(e.runDial0, { cx: D.cx, cy: D.cy, r: D.r, w: D.w, zones: ZONES(79, 3, 18), title: 'Binding to self', labels: 'arc' });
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
    // AIRE, shown on a medullary epithelial cell: organ proteins on show, or gone
    const I = RG.inset;
    const pinsOn = [-160, -125, -90, -55, -20].map((deg, i) => ({ deg, role: i === 3 ? 'hot' : 'pep', len: narrow ? 7 : 9, r: narrow ? 3.4 : 4.4 }));
    const generic = [20, 60, 100, 140, 180].map((deg) => ({ deg, len: 4, r: 2.2 }));
    e.aireOnCell = F.g(p);
    tipOn(F.medullaryEpi(e.aireOnCell, { x: I.x, y: I.y, rx: I.rx, ry: I.ry, aire: true, pins: [...pinsOn, ...generic] }).grp, TIP.mtec);
    e.aireOffCell = F.g(p);
    tipOn(F.medullaryEpi(e.aireOffCell, { x: I.x, y: I.y, rx: I.rx, ry: I.ry, aire: false, pins: [...pinsOn.filter((_, i) => i === 1).map((q) => ({ ...q, role: 'pep' })), ...generic] }).grp, TIP.mtec);
    const tx = I.x + I.rx + (narrow ? 14 : 22), ty = I.y - (narrow ? 10 : 14);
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

  function reset() {
    if (!E) return;
    const s = E.G.loupe.s, sM = (E.G.loupeM || E.G.loupe).s;
    // the moved parts' transforms read first, from one layout (F.readTransforms); show() writes as
    // gsap.set does, without its read of the current value
    F.readTransforms(gsap, [E.mapDot, E.T1.wrap, E.T2.wrap, E.T3.wrap, E.T4.wrap, E.cvC.upper, E.cvC.tcrG, E.cvM.upper, E.cvD.upper, E.needle]);
    show([E.run], 0);
    show([E.steps, E.headC.grp, E.sceneC, E.loupeC, E.capsC, E.mapHiC, E.mapNote], 1);
    show([E.headM.grp, E.sceneM, E.loupeM, E.capsM, E.mapHiM, E.headC4.grp, E.gapName], 0);
    gsap.set(E.mapDot, { x: E.mapAt.entry[0], y: E.mapAt.entry[1] });
    // cortex scene: the epithelial cell presents (the dendritic cell is context until step 4)
    show([E.epiS, E.dcX, E.epiLab], 1);
    show([E.epiX, E.dcS, E.dcLab], 0);
    show([E.mac, E.T1.wrap, E.T1.a], 1);
    show([E.macEat, E.T1.b, E.T1.pins, E.T2.wrap, E.T2.b, E.T3.wrap, E.T3.b], 0);
    show([E.T2.a, E.T2.pins, E.T3.a, E.T3.pins], 1);
    gsap.set(E.T1.wrap, { x: E.dock[0], y: E.dock[1] });
    const C = E.G.cortex;
    for (const T of [E.T2, E.T3]) gsap.set(T.wrap, { x: E.dock[0] + C.stage[0], y: E.dock[1] + C.stage[1] });
    show(E.thyLab, 0);
    // medulla scene
    gsap.set(E.T4.wrap, { x: E.dockM[0] + 26, y: E.dockM[1] - 46 });
    show([E.T4.wrap], 0);
    show([E.T4.a, E.T4.pins], 1);
    show([E.T4.b, E.cd4Lab], 0);
    // loupes
    gsap.set(E.cvC.upper, { y: (UP.far - 1.6) * s });
    gsap.set(E.cvC.tcrG, { y: -LIFT.far * s }); F.setAutoAlpha(E.cvC.tcrG, 0);
    gsap.set(E.cvC.lower, { opacity: F.EMPH.context });
    gsap.set([E.cvC.cd8G, E.cvC.cd4G], { opacity: F.EMPH.context });
    gsap.set([E.cvD.cd8G, E.cvD.cd4G], { opacity: F.EMPH.context });
    gsap.set(E.cvM.upper, { y: UP.away * sM });
    gsap.set(E.cvD.upper, { y: UP.away * s });
    show([E.loupeD, E.capsD], 0);
    show([E.cvC.loose, E.cvC.tight, E.cvD.loose, E.cvD.tight, E.cvM.loose, E.cvM.tight], 0);
    show([E.cvC.cd4Tag, E.cvC.cd8Tag, E.cvD.cd4Tag, E.cvD.cd8Tag], 1);
    show([...E.lab, ...E.fit], 0);
    // dial
    gsap.set(E.needle, { rotation: 0, svgOrigin: E.needleOrigin }); F.setAutoAlpha(E.needle, 0);
    show([...E.zoneG], 1);
    show([...E.zoneL], 1);
    // the verdict
    show(E.outOn, 0);
  }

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
    if (cv.tcrG) move(tl, cv.tcrG, { y: -LIFT[fit] * s }, at + 0.5, 1.0);
  }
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
        tl.to(E.cvC.lower, { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 0);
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
        tl.to(E.cvC.cd8G, { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 1.2);
        outcome(tl, 0, false, 0);
        unread(tl, 0);
        // the dead cell is cleared by the macrophage
        const [mx, my] = C.mac;
        move(tl, E.T1.wrap, { x: mx + (dx - mx) * 0.35, y: my + (dy - my) * 0.35 }, 0.1, 1.2);
        F.fade(tl, E.T1.wrap, 0, 0.6, 0.6);
        F.fade(tl, E.macEat, 1, 0.9, 0.6);
        F.fade(tl, E.mac, 0, 0.9, 0.6);
        // the next candidate docks
        F.fade(tl, E.T2.wrap, 1, 0.2, 0.4);
        move(tl, E.T2.wrap, { x: dx, y: dy }, 0.2, 1.1);
        redock(tl, E.cvC, 'loose', 0);
        F.fade(tl, E.cvC.loose, 1, 1.4, 0.4);
        // CD8 now has its numbered or full label; on the desktop so has CD4
        const named = [E.cvC.cd8Tag, E.phone ? null : E.cvC.cd4Tag].filter(Boolean);
        if (named.length) F.fade(tl, named, 0, 1.2, 0.4);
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
        // the presenting cell changes: the epithelial cell recedes, the dendritic cell comes forward,
        // and the loupe follows the new contact
        F.fade(tl, [E.epiS, E.dcX, E.epiLab], 0, 0.2, 0.5);
        F.fade(tl, [E.epiX, E.dcS], 1, 0.2, 0.5);
        F.fade(tl, E.dcLab, 1, 0.7, 0.5);
        F.fade(tl, [E.loupeC, E.capsC], 0, 0.2, 0.5);
        F.fade(tl, [E.loupeD, E.capsD], 1, 0.4, 0.5);
        F.fade(tl, E.T3.wrap, 1, 0.3, 0.4);
        move(tl, E.T3.wrap, { x: E.dock4[0], y: E.dock4[1] }, 0.3, 1.1);
        move(tl, E.cvD.upper, { y: UP.tight * s }, 0.6, 1.0);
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
        move(tl, E.cvM.upper, { y: 0 }, 1.0, 1.0);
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
    F.setAutoAlpha(E.escG, c.esc > 0 ? 1 : 0);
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
      const d = F.dial(E.runDial1, { cx: D.cx, cy: D.cy, r: D.r, w: D.w, zones, title: 'Binding to self', labels: 'arc' });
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
    if (!E) return;
    paintTally();
    paintResult();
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
    if (E) paintAire(true);
    runBtn.label = 'Run the thymus';
    pauseBtn.set(false);
    pauseBtn.el.hidden = true;
  }

  // ---------------------------------------------------------------- stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Selection in the thymus' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); leaveRun(); stepper?.rebuild(); names.sync(); },
  });
  leaveRun();

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 6 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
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

  return {
    destroy() { loop.pause(); names.hide(); },
  };
}

