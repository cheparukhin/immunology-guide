// ch12-combinations · Figure 12.2 "Fix the cycle", on the Focus kit (assets/js/focus/).
//
// FIGURE-AUDIT §2B: the book's only prescribing figure (ch07-cycle teaches, ch12-resistance diagnoses).
// The reader picks a tumor profile and adds up to three treatments from a tray of seven.
//
//   The tumor   leads: three cancer cells pressed on one another, on their tissue (a patch whose edge follows its
//               cells), and what the model's steps leave at them. Supply (steps 1–5) sets how many T cells reach
//               them (none, a few, all), recognition (6) whether they read anything, killing (7) whether the brake
//               holds: none, one or all three cancer cells die for ✕ ≈ ✓. A T cell that reaches a cell is pressed on
//               it, its receptor and its PD-1 closed on what they bind and a signal beside each. B's nest is walled in
//               by collagen and its T cells are caught at the wall's outer face; the gate openers fray the wall open at
//               one place. C has few T cells (one, far out in the tissue, until more are primed) and an idle dendritic
//               cell; D's cells carry no MHC pins. Anti-PD-1 caps PD-1 on every T cell, one drug Y across two, the PD-1 in
//               the contact among them.
//   The ring    ch07-cycle's ribbon round it, in the colours of its places and faintly woven of their cells, each number
//               standing on its step. Past the number the ribbon is whole (the step works), narrowed to under half (weak), or
//               cut, with a carmine ⊣ in the gap and the number in carmine (broken). A treatment stands on the step it acts
//               on, ahead of the number, as a round picture of what acts there; where it repairs the step, a band of the
//               drug's gold runs along both edges of the ribbon: the whole step, or, where it helps part-way, only as far
//               as the narrow place that is left, which stays bare. The step's name stands outside, with its
//               state, and what each treatment did there. Engineered killers fade steps 1–3 and join at number 4.
//               Anti-PD-1's lesser site is a small drug Y beside number 3.
//   Readouts    the status line (✓ ≈ ✕) and a three-zone tumor-control bar; the side effects, a column of twelve
//               blocks over three zones, filled from the foot by each treatment's own blocks, its name beside them.
//               Words and tiers, stamped "Illustrative" and "Not measured", never numbers.
//   Phones      the tumor first, then the ring with the status in it, then the readouts, where each treatment's
//               name also carries what it did, step by step (no round pictures on that small ring).
//   Key         at the lower left (phones: under the scene and under the ring): the scene's signals, and what the gold on the
//               ring means.
//   HTML        profile chips (a select on phones) and the profile's description; the prompt; the tray
//               (seven tiles, at most three) with its count and Reset; a phone result strip; the outcome
//               message, the footnote (always shown) and the trial cards, newest first.
//   Names       hover, tap or keyboard: each step's number (its state), each treatment on the ring, every cell, pin
//               and signal (F.namer), its card seated off the scene (seatCard).
//
// Model: shared/cycle-data.js (TRAY, evaluateCombination, STATUS, STEPS), so Chapters 7 and 12 agree. The
// profile labels and descriptions, outcome messages and card texts follow the direction's rulings
// (explorations/redraw/ch12-combinations/EARLY-ACCURACY.md) and are held here until cycle-data takes them
// (a request to its owner); the draft's figure block states them verbatim.
//
// Motion: every state is its own view, drawn when needed. A treatment added draws its gold along its step
// from the number on; then the tumor answers (Ys land, cells die) and the bar springs. One taken away draws it back.
// A profile switch cross-fades. Reduced motion, a hidden page or an off-screen figure land on the end state.
// Nothing moves on its own.
//
// Local parts: ribbon (the ring, whole, pinched or cut) and weave (its tissue), mend (a treatment on its step), emblem (a treatment in its round
// picture), loadColumn (the side effects), signChip (a signal, or the ring it leaves), nestWall (the collagen wall, whole or
// frayed open), tissueOf (packed cells as a quiet ground), pd1Site's pair of pins under one Y (ch08-two-brakes has the same).
import * as F from '../focus/index.js';
import { STEPS, TRAY, STATUS, CHAPTERS, MECHANISMS, evaluateCombination } from './shared/cycle-data.js';

const ID = 'ch12-combinations';
const { INK, ROLE } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;

const LAYOUTS = { desktop: { w: 1152, h: 672 }, tablet: { w: 600, h: 800 }, compact: { w: 328, h: 1006 } };

// ------------------------------------------------------------------ words held here (rulings)
const PROFILE_IDS = ['A', 'B', 'C', 'D'];
// short, fault: the stage's tumor heading (its type and what is wrong with it)
const PROFILE = {
  A: { label: 'Inflamed but braked', mech: 'brake-on', short: 'Inflamed but braked', fault: 'PD-L1 brakes its T cells',
    desc: 'T cells are inside and recognize the tumor, but PD-L1 brakes them.' },
  B: { label: 'Excluded', mech: 'excluded', short: 'Excluded', fault: 'stroma holds T cells at its edge',
    desc: 'T cells are primed and reach the edge, but stroma keeps them there, and those that get in are braked.' },
  C: { label: 'Desert', mech: 'no-scouts', short: 'Desert', fault: 'few T cells are primed against it',
    desc: 'Little antigen is released, dendritic cells stay idle, few T cells are primed, and PD-L1 brakes those that arrive.' },
  D: { label: 'Inflamed but hidden (MHC loss)', mech: 'shop-window', short: 'Inflamed but hidden', fault: 'its cells lack MHC class I',
    desc: 'T cells arrive, but the cancer cells have lost MHC class I, and PD-L1 partly brakes the T cells that reach them.' },
};
const PROMPT = 'Pick a tumor and add up to three treatments. Which breaks can you repair, and what does it cost in side effects?';
const FOOTNOTE = 'A teaching model with made-up numbers, in which the weakest step sets the pace. Real tumors are messier: steps are rarely all-or-nothing, a strong step can partly make up for a weak one, and different parts of one tumor can fail differently. Not a prediction for any patient.';
const TIER = {
  growing: { kind: 'no', label: 'Tumor keeps growing' },
  partial: { kind: 'partial', label: 'Partial control' },
  strong: { kind: 'yes', label: 'Strong response' },
};
const SIDE = {
  manageable: { kind: 'yes', label: 'Manageable' },
  substantial: { kind: 'partial', label: 'Substantial' },
  'too-much': { kind: 'no', label: 'Often too much to continue' },
};
const CAR_NOTE = 'In this model only: CAR-T cells have so far worked mainly in blood cancers.';
const GATE_NOTE = 'In this model only: in patients, gate openers have helped in some cancers, not in others.';
const PACE_NOTE = 'The weakest step sets the pace.';
const TOO_MUCH = 'In practice, a regimen like this would often be stopped because of side effects.';
const EXCLUDED_NOTE = 'No treatment on this tray fully opens the wall around an excluded tumor. That is where much of the real research is.';
const CARDS = [
  { id: 'pd1-ctla4', title: 'Anti-PD-1 + Anti-CTLA-4', when: (s) => s.has('anti-pd1') && s.has('anti-ctla4'),
    text: 'Approved together for several cancers, including melanoma and kidney cancer. More effective in some settings — with markedly more side effects (Chapter 8). In this model it helps only where priming is also weak.' },
  { id: 'pd1-kill', title: 'Anti-PD-1 + Kill and alert', when: (s) => s.has('anti-pd1') && s.has('kill-alert'),
    text: 'Chemotherapy plus a PD-1 or PD-L1 blocker is a standard first treatment for many lung cancers, and a PD-L1 blocker after chemoradiation is standard for some stage III lung cancers. But adding an oncolytic virus to pembrolizumab did not extend survival in a large melanoma trial (Chapter 11).' },
  { id: 'pd1-gates', title: 'Anti-PD-1 + Gate openers', when: (s) => s.has('anti-pd1') && s.has('gate-openers'),
    text: 'PD-1/PD-L1 blockers combined with VEGF-blocking drugs are approved for some kidney, liver and endometrial cancers. A drug that blocks both PD-L1 and TGF-β, added to chemotherapy, lengthened survival in stomach cancer and is approved in China. It was not compared with a PD-1 blocker plus chemotherapy, so what blocking TGF-β adds is unknown. An earlier drug of this type failed in lung cancer (Chapter 7).' },
  { id: 'pd1-vaccine', title: 'Anti-PD-1 + Cancer vaccine', when: (s) => s.has('anti-pd1') && s.has('vaccine'),
    text: `${STATUS['mrna-vaccine'].text} (Chapter 11).` },
  { id: 'eng-pd1', title: 'Engineered killers + Anti-PD-1', when: (s) => s.has('engineered') && s.has('anti-pd1'),
    text: 'No CAR-T cell or T-cell engager is approved together with a PD-1 blocker. But in small-cell lung cancer, adding the engager tarlatamab to a checkpoint inhibitor given as maintenance, once first-line chemotherapy was over, lengthened median survival from 12.7 to 21.1 months in the interim analysis of a phase 3 trial published in October 2026 (Chapter 9).' },
  { id: 'engineered', title: 'Engineered killers', when: (s) => s.has('engineered'),
    text: `They need a surface target that the cancer cells carry and vital healthy tissues lack. Several are approved for blood cancers, and a T-cell engager for small-cell lung cancer, a ‘cold’ tumor (Chapters 9 and 10). Getting them into other solid tumors is the hard part. One CAR-T, satri-cel, was ${STATUS['satri-cel'].text}. CAR-T cells and most engagers need no MHC; tebentafusp, an engager for uveal melanoma, does (Chapter 9).` },
  { id: 'ido', title: 'IDO inhibitor', when: (s) => s.has('ido-inhib'),
    text: 'It aimed at step 7 and looked impressive in an early trial without a comparison group. In a large randomized trial it added nothing (Chapter 8). A sensible mechanism is not proof.' },
];

// names (hover, tap, keyboard): [name, gloss]
const NAMES = {
  cancer: ['Cancer cell', 'It shows its peptides, some mutated, on MHC class I.'],
  hider: ['Cancer cell without MHC class I', 'Killer T cells have nothing to read on it.'],
  dying: ['Dying cancer cell', 'Killed: it dies by apoptosis.'],
  tcell: ['Killer T cell', 'A CD8 T cell. Its receptor reads one peptide held by MHC class I.'],
  held: ['Killer T cell', 'It reached the tumor but is held in the stroma.'],
  blind: ['Killer T cell', 'It finds no MHC class I to read on these cells.'],
  car: ['CAR-T cell', ['A killer T cell given an engineered receptor', 'that binds a surface protein, with no MHC.']],
  mhc: ['MHC class I with a neoantigen', 'A mutated peptide on display: the target.'],
  mhcSelf: ['MHC class I with a self peptide', 'A normal peptide: nothing to react to.'],
  tcr: ['T-cell receptor', 'It reads a peptide held by MHC class I.'],
  pd1: ['PD-1', 'A brake receptor on the T cell.'],
  pdl1: ['PD-L1', 'On the cancer cell. Bound to PD-1, it brakes the T cell.'],
  drug: ['Anti-PD-1 antibody (the drug)', 'It covers PD-1, so PD-L1 cannot bind it.'],
  loose: ['Anti-PD-1 antibody (the drug)', ['It binds PD-1 on T cells all over the body,', 'but few T cells here were primed.']],
  antigen: ['Surface protein', ['The cancer cell carries it whatever the', 'treatment. Engineered killers bind it', 'directly, with no MHC.']],
  carRec: ['Chimeric antigen receptor', 'An antibody’s binding end on a T-cell signaling tail.'],
  plus: ['Activating signal', 'The receptor has bound its target.'],
  plusOff: ['No activating signal', 'Nothing to read: the ring is empty.'],
  minus: ['Brake signal', 'PD-L1 bound to PD-1: the T cell holds back.'],
  minusOff: ['Brake released', 'PD-1 is covered by the drug: no brake.'],
  dc: ['Idle dendritic cell', ['Not alerted: it shows tumor antigen', 'without the second, co-stimulatory', 'signal, so few T cells are primed.']],
  dcWeak: ['Dendritic cell, weakly alerted', ['Partly alerted: it shows tumor antigen', 'with some co-stimulation (B7).']],
  dcOn: ['Alerted dendritic cell', ['It shows tumor antigen with co-stimulation', '(B7), so T cells against the tumor are primed.']],
  b7: ['B7', ['The second, co-stimulatory signal:', 'a T cell needs it to be primed.']],
  stroma: ['Stroma', ['Fibroblasts and the collagen they lay down.', 'It holds T cells at the tumor’s edge.']],
  fibroblast: ['Cancer-associated fibroblast', 'It lays down collagen.'],
  spur: ['Engineered killers join here', ['Made outside the body (CAR-T cells), or', 'redirected by an engager: no priming needed.']],
};
// a piece's name card: how the treatment acts (EARLY-ACCURACY SHOULD-FIX 4: two barriers, two drugs)
const HOW = {
  'gate-openers': 'Anti-VEGF drugs normalize the vessels and let more T cells in; TGF-β blockers loosen the stroma',
  engineered: 'CAR-T cells and most T-cell engagers bind a surface protein, with no MHC',
};
/** a card's text in as few lines of about n characters as hold it, evenly filled */
function even(str, n) {
  let best = F.wrap(str, n + 2);
  for (let m = n + 1; m > n - 14; m--) { const ls = F.wrap(str, m); if (ls.length > best.length) break; best = ls; }
  return best;
}
const tx = (e) => F.tone(e).text;
const tile = (id) => TRAY.find((t) => t.id === id);
const ORDER = { broken: 0, weak: 1, ok: 2, skipped: 2, replaced: 2 };
/** a line's step from the one above it: 15 px type (name, body) and 13 px gloss */
const lineStep = (cls, prev) => (/fk-body/.test(cls) ? 18 : /fk-name|fk-body/.test(prev) ? 17 : 16);

/** the hub's signal chips in a state: 'plus' | 'plusOff' | 'minus' | 'minusOff' (what drawHub draws) */
function hubMarks(H) {
  const s = new Set();
  for (const sl of H.slots) {
    if (!sl.who || !sl.docked) continue;
    s.add(sl.plus === 'on' ? 'plus' : 'plusOff');
    if (sl.minus) s.add(sl.minus === 'on' ? 'minus' : 'minusOff');
  }
  if (H.bystander) s.add('plusOff');
  if (H.spares && !H.pd1 && H.pid === 'A') s.add('minus');
  return s;
}
/** the key of the scene's signals: those the state draws, with what each means */
function keyItems(M) {
  const mk = hubMarks(M.hub);
  return [['plus', 'reads its target'], ['minus', 'braked by PD-L1'], ['minusOff', 'brake lifted'], ['plusOff', 'nothing to read']].filter(([k]) => mk.has(k));
}
/** the lines under the hub's label. Phones: a CAR-T cell's second goes when the picture shows it (Ys on every cell, three deaths) */
const hubGloss = (H, narrow) => (narrow && H.car && H.kill === 2 ? H.label.gloss.slice(0, 1) : H.label.gloss);

/** a signal's chip. key: 'plus' | 'minus' (sent), 'plusOff' (nothing to read: an empty dashed ring), 'minusOff' (the brake
 *  lifted: the same ring with a grey minus left in it) */
function signChip(p, { x, y, r, key, emph }) {
  const off = /Off$/.test(key), grp = F.chip(p, { x, y, r, sign: /^minus/.test(key) ? -1 : 1, state: off ? 'off' : 'on', emph }), a = r * 0.42;
  if (key === 'minusOff') F.el('path', { d: `M${F.fx(x - a)} ${F.fx(y)}H${F.fx(x + a)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1.8 }, grp);
  return grp;
}

// ------------------------------------------------------------------ geometry per layout
// the scene's reach from its centre at k = 1: up to its label's last line, and down past its lowest T cell
const TOP = 130, FOOT = 186;   // (hub.top: a layout's own TOP)
// W: the ring's middle line; road, neck: the ribbon's width, whole and pinched; br: a number's radius; med: a treatment's
// picture (0: none); cut: along the ribbon past the number, where a weak step is pinched and a broken one cut:
// { at, half: the gap's half-length, neck: the pinch's, ease: its shoulders }; gold: the width of a repair's bands; lab: the names' distance from the
// ribbon; ang: a name's angle where the step's own is crowded; place: [angle, extra distance, anchor] of a place's name;
// hub: the tumor scene, r its ground's radius; join: the ready-made killer beside step 4,
// its words from (tx, ty), end: where step 4's own words stop short of it; title, key (gold: where its gold has a column of its own), marks (phones: the
// gold's key under the ring), ctl, side: the words round the picture
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      W: { cx: 424, cy: 338, R: 240 }, road: 34, neck: 15, br: 12.5, med: 20.5, cut: { at: 58, half: 19, neck: 14, ease: 16 }, chev: 5, gold: 6.4,
      lab: 13, ang: { 4: 71, 5: 109 },
      place: { node: [-13, 12, 'start'], blood: [37, 12, 'start'], tumor: [193, 12, 'end'] },
      hub: { cx: 424, cy: 337, k: 1.14, r: 213 },
      join: { x: 650, y: 568, r: 19, tx: 685, ty: 559, end: 672 },
      title: { x: 24, y: 45 },
      key: { x: 24, foot: 646 },
      ctl: { x: 836, y: 148, w: 292 },
      side: { x: 836, y: 344, w: 292, slot: 16, col: 30, zoneW: 84 },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: false,
      W: { cx: 292, cy: 316, R: 181 }, road: 26, neck: 12, br: 11.5, med: 15.5, cut: { at: 46, half: 15, neck: 11, ease: 13 }, chev: 4.5, gold: 5.2,
      lab: 6, ang: { 2: -40, 3: 17, 4: 72, 5: 108 }, terse: 3, rise: 3,
      place: { node: [-13, 10, 'start', true], blood: [37, 10, 'start'], tumor: [193, 10, 'end'] },
      hub: { cx: 292, cy: 315, k: 0.82, r: 158, top: 124 },
      join: { x: 502, y: 484, r: 16, tx: 464, ty: 526, end: 452 },
      title: { x: 16, y: 30 },
      key: { x: 16, y: 744, gold: 166 },
      ctl: { x: 16, y: 586, w: 260 },
      side: { x: 316, y: 586, w: 268, slot: 14, col: 26, zoneW: 84 },
    };
  }
  return {
    name, narrow: true,
    W: { cx: 164, cy: 553, R: 69 }, road: 17, neck: 6, br: 10, med: 0, cut: { at: 20.5, half: 7, neck: 4.5, ease: 5 }, chev: 3.6, gold: 3.8,
    lab: 7, ang: { 2: -36, 4: 62, 5: 118 },
    place: null,
    hub: { cx: 164, cy: 234, k: 0.92, r: 154 },
    join: { x: 273, y: 601, r: 12 },
    title: { x: 16, y: 20 },
    key: { x: 16, y: 431 },
    marks: { x: 164, y: 672 },
    ctl: { x: 16, y: 700, w: 296 },
    side: { x: 16, y: 811, w: 296, slot: 12.5, col: 24, zoneW: 82, did: true },
  };
}

// ------------------------------------------------------------------ the ring
// positions: step k stands at k − 1 (cycle-data BANDS use the same positions), clockwise from the top; its stretch of the
// ribbon runs half a step either way
const angOf = (pos) => -90 + (pos * 360) / 7;
const stepLen = (W) => (2 * Math.PI * W.R) / 7;
const onRing = (W, pos, dr = 0) => F.polar(W.cx, W.cy, W.R + dr, angOf(pos));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const GROUND = { class: 'fk-ground', 'data-fk-ground': '' };
// the ribbon's places and their tones, those of ch07-cycle's small wheel (and ch12-resistance's)
const PLACES = [['tumor', 'cancer', 3.5, 8], ['node', 'lymph', 1, 2.5], ['blood', 'rbc', 2.5, 3.5]];
const placeAt = (pos) => { const u = ((pos % 7) + 7) % 7; return PLACES.find(([, , a, b]) => (u >= a && u < b) || (u + 7 >= a && u + 7 < b)); };
/** a place's fill and edge; off: the step is not needed */
function placeTone([key, ent], off) {
  const R = F.ramp(ent), C = F.tone(ent, 'context').lit;
  const fill = { tumor: F.mix(R.wash, C, 0.8), node: F.mix(R.wash, R.body, 0.75), blood: F.mix(R.wash, C, 0.7) }[key], q = (c) => F.mix(c, INK.plate, off ? 0.6 : 0);
  return { fill: q(fill), edge: q(F.mix(fill, F.tone(ent).line, 0.42)) };
}
/** an ellipse turned by rot degrees, as a path */
const tiltD = (x, y, rx, ry, rot) => { const [a, b] = F.polar(0, 0, rx, rot), arc = `A${F.fx(rx)} ${F.fx(ry)} ${F.fx(rot)} 1 0 `; return `M${F.fx(x - a)} ${F.fx(y - b)}${arc}${F.fx(x + a)} ${F.fx(y + b)}${arc}${F.fx(x - a)} ${F.fx(y - b)}Z`; };
/** the tissue in the ribbon from u0 to u1 px past step k's number, barely darker than its place's tint, as one or two paths:
 *  a tumor's packed cells, a node's small round lymphocytes, the blood's dimpled red cells. None where the ribbon is pinched
 *  or a chevron stands */
function weave(p, G, k, state, [u0, u1], [key], T) {
  const f = G.road / 34, L = stepLen(G.W), q = F.rng(k * 17 + Math.round(u0) + 60), clear = L / 2 - G.chev * 2.2, tone = (t) => F.mix(T.fill, T.edge, t);
  const [gap, rows, size] = { tumor: [15.5, [-0.25, 0.25], 7.2], node: [9.5, [-0.31, 0, 0.31], 3.5], blood: [17, [-0.24, 0.24], 5.4] }[key];
  const n = Math.max(1, Math.round((u1 - u0) / (gap * f))), step = (u1 - u0) / n, jit = key === 'tumor' ? 0.12 : 0.42;
  let a = '', b = '';
  rows.forEach((row, j) => {
    for (let i = 0; i < n; i++) {
      const u = u0 + (i + (j % 2 ? 0.86 : 0.36) + (q() - 0.5) * jit) * step, r = size * f * (0.92 + q() * 0.16), lie = angOf(k - 1 + u / L) + 90;
      if (u - r < u0 || u + r > u1 || Math.abs(u) > clear || halfAt(G, state, u) < G.road * 0.46) continue;
      const [x, y] = onRing(G.W, k - 1 + u / L, (row + (q() - 0.5) * (key === 'tumor' ? 0.02 : 0.07)) * G.road);
      if (key === 'tumor') { a += tiltD(x, y, r, 7.4 * f, lie); b += tiltD(x + (q() - 0.5) * 2 * f, y + (q() - 0.5) * 2 * f, r * 0.42, r * 0.34, lie + q() * 90); } else if (key === 'node') a += F.circleD(x, y, r);
      else { const flat = 0.5 + q() * 0.42, turn = q() * 180; a += tiltD(x, y, r, r * flat, turn); b += tiltD(x, y, r * 0.46, r * 0.4 * flat, turn); }
    }
  });
  if (a) F.el('path', { d: a, ...(key === 'tumor' ? { fill: tone(0.04), stroke: tone(0.26), 'stroke-width': 0.8 } : { fill: tone(key === 'node' ? 0.28 : 0.36) }), ...GROUND }, p);
  if (b) F.el('path', { d: b, fill: tone(key === 'tumor' ? 0.31 : 0.08), ...GROUND }, p);
}
/** half the ribbon's width u px past a step's number. state: 'ok' | 'weak' | 'broken' (whole up to its cut ends) */
function halfAt(G, state, u) {
  const { at, neck, ease } = G.cut, w = G.road / 2;
  if (state !== 'weak') return w;
  const t = clamp01((Math.abs(u - at) - neck) / ease);
  return G.neck / 2 + (w - G.neck / 2) * t * t * (3 - 2 * t);
}
/** the ribbon's two edges on step k from u0 to u1 (px past its number), as points: [outer, inner]; inset: that far inside them */
function edgesOf(G, k, state, u0, u1, inset = 0) {
  const n = Math.max(2, Math.ceil((u1 - u0) / (G.narrow ? 1.5 : 2))), px = stepLen(G.W), at = (sg) => Array.from({ length: n + 1 }, (_, i) => { const u = u0 + ((u1 - u0) * i) / n; return onRing(G.W, k - 1 + u / px, sg * (halfAt(G, state, u) - inset)); });
  return [at(1), at(-1)];
}
/** step k's stretch of the ribbon in its state, in its places' colours */
function ribbon(p, G, k, state, off) {
  const L = stepLen(G.W), h = L / 2, { at, half } = G.cut, runs = state === 'broken' ? [[-h, at - half], [at + half, h]] : [[-h, h]];
  for (const [a, b] of runs) {
    // a stretch is split where its place changes: at the number of step 2, else at its ends
    const cuts = [a, ...(k === 2 && a < 0 && b > 0 ? [0] : []), b];
    for (let i = 0; i < cuts.length - 1; i++) {
      const [u0, u1] = [cuts[i], cuts[i + 1]], T = placeTone(placeAt(k - 1 + (u0 + u1) / 2 / L), off), [o, n] = edgesOf(G, k, state, u0, u1);
      F.el('path', { d: F.polyD([...o, ...n.slice().reverse()], true), fill: T.fill, stroke: T.fill, 'stroke-width': 0.6, ...GROUND }, p);
      weave(p, G, k, state, [u0, u1], placeAt(k - 1 + (u0 + u1) / 2 / L), T);
      const line = { fill: 'none', stroke: T.edge, 'stroke-width': G.narrow ? 0.8 : 1, ...GROUND };
      F.el('path', { d: F.polyD(o) + F.polyD(n), ...line }, p);
      if (state === 'broken') for (const [u, j] of [[at - half, o.length - 1], [at + half, 0]]) if (u === u0 || u === u1) F.el('path', { d: F.polyD([o[j], n[j]]), ...line }, p);
    }
  }
}

/** a drug antibody at cell scale, its arms lobed at every size */
const drugY = (p, o) => F.yPin(p, { ...o, variant: 'drug', lobed: true });
const ARMS = 5.5 / 7, HINGE = 6 / 7;   // a yPin's half-width across its arms' ends and its hinge's height over them, per px of size
/** where two pins 2 w apart stand on a cell's free side: the middle of the chord between their feet, its outward normal, and
 *  how far the cell bulges over it */
function pairSeat(cell, deg, w) {
  const d = Math.asin(Math.min(0.9, w / cell.r)) / D2R, [ax, ay] = cell.edge(deg - d), [bx, by] = cell.edge(deg + d), [ex, ey] = cell.edge(deg);
  const x = (ax + bx) / 2, y = (ay + by) / 2, n = Math.atan2(by - ay, bx - ax) / D2R - 90;
  return { n, over: Math.max(0, (ex - x) * Math.cos(n * D2R) + (ey - y) * Math.sin(n * D2R)), at: (u, v) => F.polar(...F.polar(x, y, v, n), u, n + 90) };
}

/** a short straight piece of the ribbon for the key, w long about y: banded in gold all along, or (part) only up to where it
 *  is still narrow */
function ribbonKey(p, x, y, w, part) {
  const T = placeTone(PLACES[0]), h = 6, b = 2.8, mid = w * 0.72, half = (u) => { const t = part ? clamp01((Math.abs(u - mid) - 2.6) / 4.4) : 1; return 2.2 + (h - 2.2) * t * t * (3 - 2 * t); }, us = Array.from({ length: 41 }, (_, i) => (i * w) / 40);
  const e = [-1, 1].map((sg) => us.map((u) => [x + u, y + sg * half(u)]));
  F.el('path', { d: F.polyD([...e[0], ...e[1].slice().reverse()], true), fill: T.fill, stroke: T.edge, 'stroke-width': 0.8 }, p);
  const d = [-1, 1].map((sg) => `M${F.fx(x + b / 2)} ${F.fx(y + sg * (h - b / 2 + 0.4))}H${F.fx(x + (part ? mid - 8.4 : w - b / 2))}`).join('');
  for (const [stroke, sw] of [[ROLE.drug.line, b + 1.4], [ROLE.drug.lit, b]]) F.el('path', { d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, p);
}
/** the key of the ring's gold: what the state's treatments do on it, [kind, words] */
const goldItems = (M) => [['bridge', 'repaired'], ['neck', 'part-way']].filter(([q]) => M.links.some((lk) => lk.kind === q));
const SWATCH = 28;   // a swatch's length

/** the boxes a name card keeps off, by what it names, as [x, y, w, h, px of distance each px² hidden is worth]: the scene's cells
 *  and contacts always, and the ring's numbers, pictures and breaks; the card of something on the ring, the whole of its
 *  inside too (on phones, where the ring is small and lies under the scene: all of the ring; a cell's card may lie on it).
 *  The words and the readouts it hides only to save a long way */
function cardsOff(v, kind) {
  const ring = /^(step|piece|also|spur)/.test(kind), as = (list, w) => list.map((b) => [...b, w]);
  return [...as(v.keep, 1), ...as(v.marks, v.narrow ? 0.01 : 1), ...(ring ? as(v.narrow ? [v.ring] : v.inside, 1) : []), ...as(v.quiet, 0.008)];
}
/** put the open card (the namer's layer, in a stage w by h) at the place nearest its ring that hides least of `off` (cardsOff) */
function seatCard(layer, w, h, off) {
  const [ring, plate, body] = ['circle, rect', '.fk-card-plate', 'g'].map((q) => layer?.querySelector(`:scope > ${q.replace(', ', ', :scope > ')}`));
  if (!ring || !plate || !body || ring === plate) return;
  const n = (e, k) => parseFloat(e.getAttribute(k)) || 0, r = n(ring, 'r');
  const [x0, y0, x1, y1] = r ? [n(ring, 'cx') - r, n(ring, 'cy') - r, n(ring, 'cx') + r, n(ring, 'cy') + r] : [n(ring, 'x'), n(ring, 'y'), n(ring, 'x') + n(ring, 'width'), n(ring, 'y') + n(ring, 'height')];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cw = n(plate, 'width'), ch = n(plate, 'height'), gap = 9, M = 6, boxes = [[x0 - gap + 1, y0 - gap + 1, x1 - x0 + 2 * gap - 2, y1 - y0 + 2 * gap - 2, 1], ...off];
  const range = (hi, at) => { const out = at.filter((q) => q >= M && q <= hi); for (let q = M; q <= hi; q += 7) out.push(q); return out; };
  const xs = range(w - M - cw, [mx - cw / 2, x1 + gap, x0 - gap - cw]), ys = range(h - M - ch, [my - ch / 2, y0 - gap - ch, y1 + gap]);
  let best = null, least = Infinity, bare = false;   // bare: no line, it would run through a word
  for (const x of xs) for (const y of ys) {
    let c = Math.hypot(Math.max(0, x0 - x - cw, x - x1), Math.max(0, y0 - y - ch, y - y1)) + 0.1 * (Math.abs(x + cw / 2 - mx) + Math.abs(y + ch / 2 - my));
    for (let i = 0; i < boxes.length && c < least; i++) {
      const b = boxes[i], ox = Math.min(x + cw, b[0] + b[2]) - Math.max(x, b[0]), oy = Math.min(y + ch, b[1] + b[3]) - Math.max(y, b[1]);
      if (ox > 0 && oy > 0) c += ox * oy * b[4];
    }
    if (c >= least) continue;
    // its line to the ring crosses no word and no cell, if there is another way
    const px = F.clamp(mx, x, x + cw), py = F.clamp(my, y, y + ch), d = Math.hypot(px - mx, py - my) || 1, e = Math.min(0.95, (r || Math.min(x1 - x0, y1 - y0) / 2) / d + 0.05);
    let word = false;
    for (const b of off) {
      if (b[0] < x + cw && b[0] + b[2] > x && b[1] < y + ch && b[1] + b[3] > y && b[4] < 1) continue;   // (words under the card are gone)
      for (let t = e; t < 0.97; t += 0.08) { const u = mx + (px - mx) * t, v = my + (py - my) * t; if (u > b[0] && u < b[0] + b[2] && v > b[1] && v < b[1] + b[3]) { c += 40; word ||= b[4] < 1; break; } }
    }
    if (c < least) { least = c; best = [x, y]; bare = word; }
  }
  if (!best) return;
  const [x, y] = best;
  body.setAttribute('transform', `translate(${F.fx(x - n(plate, 'x'))},${F.fx(y - n(plate, 'y'))}) ${body.getAttribute('transform') || ''}`);
  plate.setAttribute('x', F.fx(x)); plate.setAttribute('y', F.fx(y));
  layer.querySelector('.fk-lead')?.remove();
  const px = F.clamp(mx, x, x + cw), py = F.clamp(my, y, y + ch), d = Math.hypot(px - mx, py - my) || 1, q = r ? [mx + ((px - mx) / d) * r, my + ((py - my) / d) * r] : [F.clamp(px, x0, x1), F.clamp(py, y0, y1)];
  if (!bare && Math.hypot(px - q[0], py - q[1]) > 4) F.el('path', { d: F.polyD([[px, py], q]), class: 'fk-lead' }, layer);
}

/** the treatment itself, small, on a round paper window of radius r with the rim given: what acts at that step */
function emblem(p, id, k, x, y, r, emph = 'subject', { rim = INK.lead, rw = 1 } = {}) {
  const m = r / 18, grp = F.g(p, { class: 'c12-emblem' });
  F.el('circle', { cx: x, cy: y, r, fill: INK.paper, stroke: rim, 'stroke-width': rw }, grp);
  // what acts on a cell stands on a cap of its surface, at the window's foot
  const cap = (who = 'cd8') => {
    const h = 11.5 * m, rr = r - 0.9, c = Math.sqrt(rr * rr - h * h), T = F.tone(who, emph);
    F.el('path', { d: `M${F.fx(x - c)} ${F.fx(y + h)}A${F.fx(rr)} ${F.fx(rr)} 0 0 0 ${F.fx(x + c)} ${F.fx(y + h)}Q${F.fx(x)} ${F.fx(y + h - 4.5 * m)} ${F.fx(x - c)} ${F.fx(y + h)}Z`, fill: T.lit, stroke: T.ink, 'stroke-width': F.fx(1.1 * m), 'stroke-linejoin': 'round' }, grp);
    return y + h - 2.6 * m;
  };
  if (id === 'anti-pd1') {
    const s = 9.6 * m, y0 = cap(), top = y0 - 5.6 * m;
    for (const sg of [-1, 1]) F.pd1Pin(grp, { x: x + sg * ARMS * s, y: y0 + 1.2 * m, ang: -90, len: 6 * m, r: 3 * m, emph });
    drugY(grp, { x, y: top - HINGE * s, ang: -90, size: s, emph });
  } else if (id === 'anti-ctla4') {
    const y0 = cap(), C = F.ctla4(grp, { x: x + 2.5 * m, y: y0 + 1 * m, s: 1.62 * m, dir: -1, labels: false, th: 3, emph });
    drugY(grp, { x: 0, y: 0, tip: C.at.contacts[0], ang: -118, arm: 1, size: 9 * m, emph });
  } else if (id === 'kill-alert') {
    F.dyingCell(grp, { entity: 'cancer', x: x - 2.5 * m, y: y + 3 * m, r: 12.5 * m, seed: 4, blebs: [[-150, 0.2], [-85, 0.16], [160, 0.18], [95, 0.17]], bodies: 0, fragments: 3, emph });
    F.danger(grp, { x: x + 8.5 * m, y: y - 7 * m, r: 5.6 * m, rot: 10, emph });
  } else if (id === 'vaccine') {
    // the tumor antigen it brings, shown by a dendritic cell
    const dc = F.dendritic(grp, { x: x - 3 * m, y: y + 4.4 * m, r: 8.6 * m, arms: 5, seed: 2, state: 'mature', emph });
    const d = dc.at.notches.reduce((p0, q) => (Math.cos((q + 52) * D2R) > Math.cos((p0 + 52) * D2R) ? q : p0)), [px, py] = dc.edge(d, 0);
    F.mutPin(grp, { x: px, y: py, ang: -52, len: 4.8 * m, r: 4.6 * m, cls: 2, emph });
  } else if (id === 'gate-openers') {
    // step 4: an antibody holding VEGF, a growth factor; step 5: one holding TGF-β
    const s = 10 * m, hy = y + 3 * m;
    drugY(grp, { x, y: hy, ang: 90, size: s, emph });
    if (k === 4) for (const sg of [-1, 1]) F.cytokine(grp, { x: x + sg * 4.4 * m, y: hy - 11.4 * m, r: 4 * m, from: 'cancer', emph });
    else F.tgfb(grp, { x, y: hy - 11 * m, a: 3.3 * m });
  } else if (id === 'engineered') {
    // its receptor on the surface protein of a cancer cell, whose edge closes the window's head
    const y0 = cap(), rr = r - 0.9, h2 = 11.5 * m, c2 = Math.sqrt(rr * rr - h2 * h2), T = F.tone('cancer', emph), size = 14.5 * m, y1 = y - h2 + 2.6 * m;
    F.el('path', { d: `M${F.fx(x - c2)} ${F.fx(y - h2)}A${F.fx(rr)} ${F.fx(rr)} 0 0 1 ${F.fx(x + c2)} ${F.fx(y - h2)}Q${F.fx(x)} ${F.fx(y - h2 + 4.5 * m)} ${F.fx(x - c2)} ${F.fx(y - h2)}Z`, fill: T.lit, stroke: T.ink, 'stroke-width': F.fx(1.1 * m), 'stroke-linejoin': 'round' }, grp);
    F.antigenPin(grp, { x, y: y1 - 1.2 * m, ang: 90, r: 3.9 * m, len: Math.max(1, y0 + 1.4 * m - y1 + 1.2 * m - F.REACH.car({ size }).dock - 7.8 * m), emph });
    F.carPin(grp, { x, y: y0 + 1.4 * m, ang: -90, size, emph });
  } else {
    // a small molecule in the cleft of its enzyme
    const E1 = F.protease(grp, { x: x - 2.6 * m, y: y + 1.4 * m, r: 12.4 * m, ang: -24, role: 'pep', emph: 'context' }), [ax, ay] = E1.at.cleft, [bx, by] = E1.at.mouth;
    F.warhead(grp, { x: ax + (bx - ax) * 0.9, y: ay + (by - ay) * 0.9, r: 4.6 * m, emph });
  }
  return grp;
}
/** a treatment on step k: the picture of what acts there, one per treatment, on the ribbon ahead of the number; and, where
 *  it mends the step, the step's stretch as it is now, banded in the drug's gold along both edges: all of it, or, where it is
 *  still narrow (part-way), up to that place. state: the step's with the treatments;
 *  kind: 'bridge' (it works), 'neck' (part-way) or 'frame' (nothing to repair, or adds nothing: the picture alone); idle: the
 *  treatments that did nothing there, rimmed in grey. set(t): the stretch drawn to t of its length, the pictures in with it, still: at rest,
 *  with nothing laid over the ribbon under it;
 *  at: the middle and reach of the pictures (without any, of the number), for the name's ring; pics: each picture's middle */
function mend(p, G, { k, kind, state, ids, idle, off }) {
  const grp = F.g(p, { class: 'c12-piece' }), h = stepLen(G.W) / 2 - (G.narrow ? 4 : 9), parts = [], mends = kind !== 'frame';
  if (mends) {
    const cover = F.g(grp);
    // the mended ribbon itself, over the gap or the pinch still drawn beneath while the state changes
    const half = G.cut.half + G.cut.ease + 2, a = G.cut.at - half, b = Math.min(h, G.cut.at + half);
    const T = placeTone(placeAt(k - 1 + 0.2), off), line = (stroke, w) => F.el('path', { fill: 'none', stroke, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, cover);
    const under = F.el('path', { fill: T.fill, ...GROUND }, cover), casing = line(F.mix(ROLE.drug.line, INK.plate, off ? 0.5 : 0), G.gold + (G.narrow ? 1.2 : 1.6)), gold = line(F.mix(ROLE.drug.lit, INK.plate, off ? 0.4 : 0), G.gold);
    const end = kind === 'neck' ? Math.min(h, G.cut.at - G.cut.neck - G.cut.ease) : h;   // how far the gold goes
    parts.push((t, still) => {
      const u = -h + 2 * h * Math.max(0.03, clamp01(t)), d = edgesOf(G, k, state, -h, Math.min(u, end), G.gold / 2 - 0.4).map((e) => F.polyD(e)).join('');
      casing.setAttribute('d', d); gold.setAttribute('d', d);
      const e = !still && u > a + 1 ? edgesOf(G, k, state, a, Math.min(u, b)) : null;
      under.setAttribute('d', e ? F.polyD([...e[0], ...e[1].reverse()], true) : 'M0 0');
    });
  }
  // the pictures stand on the ribbon, a little outward where they are wider than it: clear of the scene inside
  const place = (i) => onRing(G.W, k - 1 - (G.br + G.med + 3.5 + i * (2 * G.med + 2.5)) / stepLen(G.W), Math.max(0, G.med - G.road / 2));
  const pics = G.med ? ids.map((id, i) => {
    const [x, y] = place(i), e = F.g(grp);
    const good = mends && !idle.includes(id);
    if (good) F.el('circle', { cx: x, cy: y, r: G.med, fill: ROLE.drug.lit, stroke: ROLE.drug.line, 'stroke-width': 1 }, e);
    emblem(e, id, k, x, y, G.med - (good ? 3 : 1), off ? 'context' : 'subject', { rim: good ? ROLE.drug.line : INK.lead, rw: good ? 0.8 : 1.1 });
    return e;
  }) : [];
  const set = (t, still = false) => { for (const f of parts) f(t, still); for (const e of pics) F.setAlpha(e, t >= 1 ? 1 : clamp01(t * 2.4)); };
  set(1, true);
  const n = pics.length, at = n ? [...place((n - 1) / 2), n * G.med + 5] : [...onRing(G.W, k - 1), G.br + 4];
  return { grp, set, at, pics: pics.map((_, i) => place(i)) };
}
// where the nucleus of each dying cancer cell lies in pieces, [across, down, size] in the cell's radius: scattered, no two alike
const PIECES = [[[-0.2, -0.2, 0.25], [0.13, -0.02, 0.11], [0.16, 0.27, 0.17], [-0.16, 0.2, 0.08]], [[0.22, 0.2, 0.23], [-0.18, 0.08, 0.16], [0.3, -0.28, 0.12], [-0.1, -0.34, 0.09]], [[-0.24, 0.16, 0.23], [0.14, 0.32, 0.14], [0.12, -0.2, 0.17], [-0.3, -0.28, 0.09]]];
/** a cancer cell dying: the kit's, its body a step paler than the living, so that it recedes behind them */
function palled(p, o) {
  const cell = F.dyingCell(p, { ...o, entity: 'cancer' }), C = F.CELL.cancer.cyt, k = 0.42;
  cell.body.recolor({ lit: F.mix(C.base, INK.paper, k), sh: F.mix(C.deep, INK.paper, k), ink: F.mix(INK.pen, INK.paper, 0.16) });
  return cell;
}
const TISSUE = new Map();
/** the tumor's own tissue as a quiet ground: a patch of packed cells reaching about R from (0, 0), as two paths. Its edge is its
 *  cells' own; cell: the size of their nuclei's cells */
function tissueOf(R, cell) {
  const key = `${F.fx(R)}/${F.fx(cell)}`;
  if (TISSUE.has(key)) return TISSUE.get(key);
  const q = F.rng(31), N = 18, p = R / 2.76, given = [{ x: 0, y: 0, r: cell }];
  // two rounds of cells about one in the middle, none quite in its place
  for (const [n, rr, a0] of [[6, 1, 12], [12, 2, 3]]) for (let i = 0; i < n; i++) { const [x, y] = F.polar(0, 0, p * rr * (0.96 + q() * 0.08), a0 + ((i + (q() - 0.5) * 0.3) * 360) / n); given.push({ x, y, r: p * (0.46 + q() * 0.07) }); }
  const nest = F.tumourNest(F.g(null), { cx: 0, cy: 0, r: R, cells: given, cell: p / 2, draw: false, ground: false, seed: 9 });
  let walls = '', nuclei = '';
  for (const c of nest.cells) {
    const at = Array.from({ length: N }, (_, i) => {
      const t = (i / N) * Math.PI * 2;
      let r = c.r;
      for (const f of c.flat || []) { const s = Math.cos(t - f.ang * D2R); if (s > 0.05) r = Math.min(r, f.d / s); }
      return [c.x + Math.cos(t) * r, c.y + Math.sin(t) * r];
    });
    walls += F.I.toD(F.I.spline(at, true, 0.4), 1);
    nuclei += F.ellipseD(c.x + (q() - 0.5) * cell * 0.3, c.y + (q() - 0.5) * cell * 0.3, cell * (0.38 + q() * 0.12), cell * (0.33 + q() * 0.11));
  }
  const out = { walls, nuclei };
  TISSUE.set(key, out);
  return out;
}

/** one fibre of collagen along pts, w thick at its root and drawn out to a point at its far end */
function strand(p, pts, w, [fill, edge]) {
  const n = pts.length - 1, L = [], Rr = [];
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n;
    const h = 0.5 * w * Math.min(0.35 + u * 5, 1) * (0.12 + 0.88 * Math.sqrt(Math.max(0, Math.min(1, (1 - u) / 0.42)))), nx = ((b[1] - a[1]) / l) * h, ny = (-(b[0] - a[0]) / l) * h;
    L.push([x + nx, y + ny]); Rr.unshift([x - nx, y - ny]);
  });
  F.el('path', { d: F.I.toD(F.I.spline([...L, ...Rr], true, 0.45), 1), fill, stroke: edge, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, p);
}
/** the collagen wall round B's nest, whole or opened. open: [deg0, deg1] or null. At an opening its fibres come apart: each ends
 *  at a place of its own, drawn out thin, two have sprung loose into the gap, and the tint under them runs out before they do */
function nestWall(p, { cx, cy, r, width, open, k }) {
  const under = F.g(p), wall = F.collagenWall(p, { cx, cy, r, wobble: 0.018, gap: 0, width, open: open ? [open] : [], fibroblasts: 0, seed: 7, ground: false });
  const c = F.COLLAGEN, bed = { fill: F.mix(c.base, c.paper, 0.3), ...GROUND }, at = (a, off) => { const [x, y, t] = wall.mid(a), n = Math.cos((t - 90 - a) * D2R) > 0 ? t - 90 : t + 90; return F.polar(x, y, off, n); };
  const a0 = open ? open[1] : 0, a1 = open ? open[0] + 360 : 360, N = 72, h = width / 2 + 2 * k;
  const half = (a) => (open ? h * Math.min(1, Math.max(0, Math.min(a - a0, a1 - a) / 24)) ** 0.6 : h);
  const side = (sg) => Array.from({ length: N + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / N; return at(a, sg * half(a)); });
  F.el('path', open ? { d: F.polyD([...side(1), ...side(-1).reverse()], true), ...bed } : { d: F.polyD(side(1), true) + F.polyD(side(-1), true), 'fill-rule': 'evenodd', ...bed }, under);
  if (!open) return wall;
  const tones = [[c.deep, F.mix(c.core, INK.pen, 0.25)], [F.mix(c.base, c.deep, 0.5), c.core], [F.mix(c.deep, c.core, 0.3), F.mix(c.core, INK.pen, 0.3)]];
  const rad = r + width / 2, reach = (width - 5.4 * k) / 2;
  // [place across the wall (−1 its inner face, 1 its outer), how far past the cut it runs, how far it springs aside, its tone]
  const ends = [[[0.62, 7, 0, 0], [-0.3, 11, 0, 1], [0.95, 3, 0, 2], [-0.98, 5, -3, 0], [0.2, 4, 0, 2], [-0.62, 16, -10, 1], [0.34, 15, 2, 0], [0.86, 16, 12, 1]],
    [[-0.66, 6, 0, 2], [0.24, 12, 0, 0], [-0.98, 9, -2, 1], [0.94, 5, 3, 0], [-0.2, 3, 0, 1], [0.6, 25, 14, 2], [-0.4, 15, -2, 0]]];
  open.forEach((edge, j) => {
    const sg = j ? 1 : -1;   // the wall lies on this side of the edge
    for (const [o, past, spring, tone] of ends[j]) {
      const from = edge + sg * (17 + 9 * Math.abs(o * 7 % 1)), to = edge - (sg * past * k) / rad / D2R, n = 16;
      const pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = from + (to - from) * u, w = Math.max(0, (u - 0.5) / 0.5); return at(a, o * reach + spring * k * w * w + 1.1 * k * Math.sin(u * 5 + o * 4)); });
      strand(p, pts, 5.2 * k, tones[tone]);
    }
  });
  return wall;
}

// ------------------------------------------------------------------ the model of one state
/** whether these treatments' names take a plural verb (two of them, or 'Gate openers'), and a result's words with one */
const many = (names) => names.length > 1 || /s$/.test(names[0]);
const plural = (s) => s.replace('repairs', 'repair').replace('adds', 'add').replace('does not', 'do not');
function model(pid, picked) {
  const ev = evaluateCombination(pid, picked), base = evaluateCombination(pid, []);
  const noEng = evaluateCombination(pid, picked.filter((id) => id !== 'engineered'));
  const tiles = picked.map(tile);
  const has = (id) => picked.includes(id);
  const links = [];
  for (let k = 1; k <= 7; k++) {
    const b = base.states[k - 1].state, n = ev.states[k - 1].state;
    const skipped = n === 'skipped', replaced = n === 'replaced';
    const eff = skipped ? noEng.states[k - 1].state : n;   // what the pieces alone do to a step made unnecessary
    const acting = tiles.filter((t) => t.acts.includes(k) || t.replaces.includes(k));
    let kind = null;
    const groups = [];
    if (acting.length) {
      if (replaced) kind = b === 'ok' ? 'frame' : 'bridge';
      else if (b === 'ok') kind = 'frame';
      else kind = eff === 'ok' ? 'bridge' : eff === b ? 'frame' : 'neck';
      // what each treatment did here, grouped by result
      const res = (t) => {
        if (t.replaces.includes(k)) return 'no MHC needed';
        if (b === 'ok') return 'nothing to repair';
        if (!t.add[k]) return b === 'broken' && kind === 'frame' ? 'does not close it' : 'adds nothing';
        return kind === 'bridge' ? 'repairs it' : kind === 'neck' ? 'part-way' : b === 'broken' ? 'does not close it' : 'adds nothing';
      };
      for (const t of acting) {
        const r = res(t), nm = t.replaces.includes(k) ? 'Engineered receptor' : t.label;
        const gp = groups.find((q) => q.res === r);
        if (gp) gp.names.push(nm); else groups.push({ res: r, names: [nm], ids: [t.id] });
        if (gp) gp.ids.push(t.id);
      }
      for (const gp of groups) if (many(gp.names)) gp.res = plural(gp.res);
    }
    links.push({ k, b, n, state: replaced ? 'ok' : eff, skipped, replaced, kind, acting: acting.map((t) => t.id), groups });
  }
  const also = has('anti-pd1') && ev.states[2].state !== 'skipped';
  const st = ev.tier === 'strong' ? { kind: 'yes', text: 'Cycle running' }
    : { kind: ev.tier === 'partial' ? 'partial' : 'no', text: `${ev.tier === 'partial' ? 'Slowed' : 'Stalled'} at step ${ev.limiting}: ${STEPS[ev.limiting - 1].short}` };
  let col = 0;
  const rows = tiles.map((t) => { const r = { id: t.id, label: t.label, n0: col, n: Math.round(t.side * 2) }; col += r.n; return r; });
  return { pid, picked: picked.slice(), ev, links, also, eng: has('engineered'), status: st, rows, hub: hubPlan(pid, ev, picked) };
}

/** what the hub shows: who reaches the three cancer cells, whether they read them, and whether the brake holds */
function hubPlan(pid, ev, picked) {
  const has = (id) => picked.includes(id);
  const lv = (k) => ORDER[ev.states[k - 1].state];
  const supply = Math.min(lv(1), lv(2), lv(3), lv(4), lv(5));
  const n = supply === 0 ? 0 : supply === 1 ? 1 : 3;            // none, a few (drawn as one), all reach the cells
  const recog = lv(6) === 2;
  const kill = lv(7);                                            // 0 all braked, 1 one free, 2 all free
  const pd1 = has('anti-pd1'), eng = has('engineered'), gates = has('gate-openers');
  const car = eng && (pid === 'C' || pid === 'D');
  // the dendritic cell answers to what alerts it, not to engineered killers making step 2 unnecessary:
  // idle (broken), weakly alerted (weak), alerted (working)
  const s2 = ORDER[evaluateCombination(pid, picked.filter((id) => id !== 'engineered')).states[1].state];
  const slots = [0, 1, 2].map((i) => {
    const docked = n === 3 || (n === 1 && i === 2);
    const free = kill === 2 || (kill === 1 && i === 2);
    const who = car ? 'c' : pid === 'C' && !docked ? null : 'k';
    const reads = docked && recog;
    return { i, who, docked, held: pid === 'B' && !docked, free, reads, dies: reads && free,
      plus: docked ? (reads ? 'on' : 'off') : null,
      minus: reads ? (pd1 ? 'off' : free ? null : 'on') : null };
  });
  const H = {
    pid, n, recog, kill, pd1, eng, car, slots,
    wall: pid === 'B' ? (gates ? 'open' : 'closed') : null,
    mhc: pid !== 'D',
    dc: pid === 'C' ? ['immature', 'weak', 'mature'][s2] : null,
    loose: pid === 'C' && pd1 && slots.every((s) => !s.who),
    bystander: pid === 'D' && eng,
    few: pid === 'C' && slots.every((s) => !s.who),
    spares: eng && (pid === 'A' || pid === 'B'),
  };
  const dies = slots.some((s) => s.dies);
  const T = tx('cd8');
  const carFirst = pid === 'D' ? 'bind a surface protein, not MHC' : 'ready-made: no priming needed';
  if (n === 0 && pid === 'B') H.label = { name: eng ? 'T cells' : 'Killer T cells', gloss: [pd1 ? 'PD-1 blocked, still held' : 'held in the stroma'], fill: T };
  else if (n === 0) H.label = { name: 'Few killer T cells', gloss: pd1 ? ['too few primed against the tumor;', 'the drug has little to release'] : ['too few primed against the tumor'], fill: T };
  else if (!recog) H.label = { name: 'No MHC class I', gloss: pd1 ? ['PD-1 blocked, but the T cells', 'have nothing to read'] : ['the killer T cells have nothing to read'], fill: tx('cancer') };
  else if (n === 1) H.label = pid === 'B' ? { name: 'Killer T cells', gloss: [dies ? 'a few get through and kill' : 'a few get through, braked'], fill: T }
    : { name: 'Few killer T cells', gloss: ['more are primed now, but still few'], fill: T };
  else {
    const g = car ? [carFirst] : [];
    g.push(kill === 2 ? (pd1 ? 'PD-1 blocked: all three kill' : 'all three kill') : kill === 1 ? 'PD-L1 still brakes some' : 'PD-L1 brakes all three');
    H.label = { name: car ? 'CAR-T cells' : 'Killer T cells', gloss: g, fill: T };
  }
  // a second label by a cell in a free corner (B's spare CAR-T cells share the first: there is no room)
  H.second = null;
  if (H.dc) {
    const [name, gloss] = { immature: ['Idle dendritic cell', []], weak: ['Dendritic cell', ['weakly alerted']], mature: ['Alerted dendritic cell', []] }[H.dc];
    H.second = { name, gloss, fill: tx('dc'), at: 160 };
  }
  if (H.bystander) H.second = { name: 'Killer T cell', gloss: ['no MHC to read'], fill: INK.type2, at: 20 };
  if (H.spares && pid === 'A') H.second = { name: 'CAR-T cells', gloss: [dies && kill === 2 && n === 3 ? 'nothing left to add' : 'braked as well'], fill: T, at: 160 };
  return H;
}

// ------------------------------------------------------------------ module CSS (the HTML around the stage)
const CSS = `
[data-figure="${ID}"] .fk-svg :is(text, tspan).c12-strong { font-weight: 600; }
[data-figure="${ID}"] .c12-head { flex: 1 1 100%; display: grid; gap: 8px; min-width: 0; }
[data-figure="${ID}"] .c12-head .chips__tray { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
[data-figure="${ID}"] .c12-head .chip--card { min-width: 0; min-height: 3.4rem; }
[data-figure="${ID}"] .c12-head .chip__icon svg { width: 1.05rem; height: 1.05rem; }
[data-figure="${ID}"] .chip[role="radio"][aria-checked="true"] { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); box-shadow: inset 0 0 0 1px var(--accent); }
[data-figure="${ID}"] .chip[role="radio"][aria-checked="true"] .chip__icon { color: var(--accent); }
[data-figure="${ID}"] .chip--card[role="radio"][aria-checked="true"] .chip__desc { color: var(--ink-2); }
[data-figure="${ID}"] .c12-select-wrap { display: none; align-items: center; gap: 10px; }
[data-figure="${ID}"] .c12-select-wrap label { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-2); }
[data-figure="${ID}"] .c12-select { flex: 1 1 0; width: 0; min-width: 0; min-height: 2.75rem; padding: 0 0.7rem; border-radius: 10px; border: 1px solid var(--rule-strong);
  background: var(--surface); color: var(--ink); font-family: var(--font-ui); font-size: var(--text-sm); font-weight: 600; }
[data-figure="${ID}"] .c12-select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .c12-desc { margin: 0; font-family: var(--font-ui); font-size: var(--text-sm); line-height: 1.5; color: var(--ink-2); }
[data-figure="${ID}"] .c12-desc b { color: var(--ink); font-weight: 650; margin-right: 0.35em; }
[data-figure="${ID}"] .c12-prompt { flex: 1 1 100%; margin: 6px 0 0; font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.5; color: var(--ink-2); }
[data-figure="${ID}"] .c12-tray { flex: 1 1 100%; }
[data-figure="${ID}"] .c12-tray .chips__tray { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
[data-figure="${ID}"] .c12-tray .chip--card { min-width: 0; min-height: 3.6rem; }
[data-figure="${ID}"] .c12-tray .chip[aria-pressed="true"] { background: color-mix(in srgb, var(--c-drug) 16%, var(--surface)); border-color: var(--c-drug-deep); box-shadow: inset 0 0 0 1.5px var(--c-drug-deep); }
[data-figure="${ID}"] .c12-tray .chip[aria-pressed="true"] .chip__icon { color: var(--c-drug-deep); }
[data-figure="${ID}"] .c12-tray.is-full .chip[aria-pressed="false"] { opacity: 0.55; }
[data-figure="${ID}"] .c12-row { flex: 1 1 100%; display: flex; align-items: center; gap: 12px; }
[data-figure="${ID}"] .c12-count { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-2); font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] .c12-strip { display: none; flex: 1 1 100%; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 10px; border-radius: 12px;
  background: var(--surface); box-shadow: 0 0 0 1px var(--rule); font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2);
  position: sticky; top: calc(var(--header-h, 3.5rem) + 6px); z-index: 2; }
[data-figure="${ID}"] .c12-strip__k { font-weight: 650; color: var(--ink-3); font-size: var(--text-2xs); text-transform: uppercase; letter-spacing: var(--tracking-caps); }
[data-figure="${ID}"] .c12-strip__s { flex: 1 1 100%; font-weight: 600; color: var(--ink); }
[data-figure="${ID}"] .c12-result { flex: 1 1 100%; display: grid; gap: 10px; padding-top: 12px; border-top: 1px solid var(--rule); }
[data-figure="${ID}"] .c12-msg { margin: 0; font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink); }
[data-figure="${ID}"] .c12-msg .c12-warn { display: block; margin-top: 0.3em; color: var(--c-inhibit); }
[data-figure="${ID}"] .c12-foot { margin: 0; max-width: var(--measure); font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.5; color: var(--ink-3); }
[data-figure="${ID}"] .c12-cards { display: grid; gap: 10px; }
[data-figure="${ID}"] .c12-cards-h { margin: 4px 0 0; font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3); }
[data-figure="${ID}"] .c12-card { margin: 0; padding: 10px 12px; border-radius: 12px; background: var(--paper-2); box-shadow: inset 0 0 0 1px var(--rule);
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.5; color: var(--ink-2); }
[data-figure="${ID}"] .c12-card.is-new { animation: fade-up var(--dur-3) var(--ease-out); }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .c12-card.is-new { animation: none; } }
[data-figure="${ID}"] .c12-card b { display: block; margin-bottom: 2px; font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 650; color: var(--ink); }
[data-figure="${ID}"] .c12-empty { margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); font-style: italic; }
@container fig (max-width: 899.98px) { [data-figure="${ID}"] .c12-head .chips__tray, [data-figure="${ID}"] .c12-tray .chips__tray { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .c12-head .chips { display: none; }
  [data-figure="${ID}"] .c12-select-wrap { display: flex; }
  [data-figure="${ID}"] .c12-strip { display: flex; }
  [data-figure="${ID}"] .c12-tray .chip--card { min-height: 3.2rem; }
  [data-figure="${ID}"] .c12-tray .chip--card .chip__desc { display: none; }
  [data-figure="${ID}"] .c12-tray .chip--card[aria-pressed="true"] .chip__desc { display: block; }
}
`;

/** "(Chapter 8)" → linked chapter references; the wording itself is unchanged */
function linkChapters(text) {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return esc.replace(/Chapters? (\d+)(?: and (\d+))?/g, (m, a, b) => {
    const link = (n) => (CHAPTERS[n] ? `<a href="${CHAPTERS[n].href}">${n}</a>` : n);
    return b ? `Chapters ${link(a)} and ${link(b)}` : `Chapter ${link(a)}`;
  });
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap, h } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(h('style', { id: `${ID}-style`, html: CSS }));

  // ---------------------------------------------------------------- state
  const S = { pid: 'A', picked: [] };
  let E = null;          // what draw() drew for the current layout: { root, L, G, layer }
  let cur = null;        // the view on screen
  let tl = null;         // the running transition
  let away = false;
  let cardOrder = [];
  const names = F.namer(ctx, { chars: 44, onChange: (rec) => { if (rec && cur) seatCard(E.root.querySelector('.fk-card'), E.L.w, E.L.h, cardsOff(cur, rec.kind)); } });
  ctx.tag('Illustrative');
  ctx.tag('Not measured');

  ctx.track({
    pause() { away = true; tl?.pause(); },
    resume() { away = false; if (tl && tl.progress() < 1 && !ctx.reducedMotion) tl.play(); },
    stop() { tl?.kill(); tl = null; },
  });

  // ---------------------------------------------------------------- controls (HTML)
  const head = h('div', { class: 'c12-head' });
  const profileChips = ctx.ui.chips({
    label: 'Tumor profile', hideLabel: true, variant: 'card', required: true, value: S.pid, parent: head,
    options: PROFILE_IDS.map((id) => {
      const m = MECHANISMS.find((x) => x.id === PROFILE[id].mech);
      return { value: id, label: PROFILE[id].label, desc: `Resistance: ${m.title}`, icon: m.icon };
    }),
    onChange: (v) => { if (v) setProfile(v); },
  });
  const ptray = profileChips.el.querySelector('.chips__tray');
  ptray.setAttribute('role', 'radiogroup');
  ptray.setAttribute('aria-label', 'Tumor profile');
  const syncRadios = () => PROFILE_IDS.forEach((id) => {
    const b = profileChips.buttons.get(id);
    b.setAttribute('role', 'radio');
    b.removeAttribute('aria-pressed');            // chips paint aria-pressed; it is invalid on role=radio
    b.setAttribute('aria-checked', String(id === S.pid));
    b.tabIndex = id === S.pid ? 0 : -1;
  });
  ctx.on(ptray, 'keydown', (e) => {
    const i = PROFILE_IDS.indexOf(S.pid);
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % 4;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i + 3) % 4;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = 3;
    if (j == null) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    setProfile(PROFILE_IDS[j]);
    profileChips.buttons.get(PROFILE_IDS[j]).focus();
  }, { capture: true });
  const selId = ctx.uid('profile');
  const select = h('select', { class: 'c12-select', id: selId });
  PROFILE_IDS.forEach((id) => select.append(h('option', { value: id }, `${id} · ${PROFILE[id].label}`)));
  ctx.on(select, 'change', () => setProfile(select.value));
  head.append(h('div', { class: 'c12-select-wrap' }, h('label', { for: selId }, 'Tumor'), select));
  const desc = h('p', { class: 'c12-desc' });
  head.append(desc);
  ctx.controls.append(head);
  ctx.controls.append(h('p', { class: 'c12-prompt' }, PROMPT));
  // phones: the stage scrolls away above the tiles, so the result is repeated in a strip above them
  const strip = h('div', { class: 'c12-strip', 'aria-hidden': 'true' });
  ctx.controls.append(strip);
  const tray = ctx.ui.chips({
    label: 'Treatments', hideLabel: true, variant: 'card', multi: true, max: 3,
    options: TRAY.map((t) => ({ value: t.id, label: t.label, desc: t.subtitle, icon: 'plus' })),
    onChange: (v) => setPicked(v),
  });
  tray.el.classList.add('c12-tray');
  const row = h('div', { class: 'c12-row' });
  const count = h('span', { class: 'c12-count', 'aria-live': 'polite' });
  row.append(count);
  const resetBtn = ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', small: true, parent: row, onClick: () => { tray.set([]); setPicked([]); } });
  ctx.controls.append(row);
  const result = h('div', { class: 'c12-result' });
  const msg = h('p', { class: 'c12-msg' });
  const foot = h('p', { class: 'c12-foot' }, FOOTNOTE);
  const cardsBox = h('div', { class: 'c12-cards' });
  result.append(msg, foot, cardsBox);
  ctx.controls.append(result);
  // controls wait until the stage has drawn
  const setEnabled = (on) => {
    for (const b of [...profileChips.buttons.values(), ...tray.buttons.values(), resetBtn.el]) b.disabled = !on;
    select.disabled = !on;
  };
  setEnabled(false);

  // ---------------------------------------------------------------- state changes
  function setProfile(id) {
    if (!PROFILE_IDS.includes(id) || id === S.pid) { syncRadios(); return; }
    S.pid = id;
    show({ animate: true, kind: 'profile' });
  }
  function setPicked(list) {
    const before = S.picked;
    S.picked = (list || []).filter((id) => TRAY.some((t) => t.id === id));
    const added = S.picked.filter((id) => !before.includes(id));
    show({ animate: true, kind: added.length ? 'add' : 'remove' });
  }

  function paintHTML(M) {
    const p = PROFILE[M.pid], ev = M.ev;
    desc.replaceChildren(h('b', null, `${p.label}.`), h('span', null, p.desc));
    select.value = M.pid;
    profileChips.set(M.pid);
    syncRadios();
    tray.set(M.picked);
    count.textContent = `${M.picked.length} of 3 chosen`;
    tray.el.classList.toggle('is-full', M.picked.length >= 3);
    msg.replaceChildren(document.createTextNode(outcomeText(M)));
    if (ev.sideEffects > 4) msg.append(h('span', { class: 'c12-warn' }, TOO_MUCH));
    strip.innerHTML = `<span class="c12-strip__k">Tumor</span>${ctx.ui.badgeHTML(TIER[ev.tier].kind, TIER[ev.tier].label, 'sm')}`
      + `<span class="c12-strip__k">Side effects</span>${ctx.ui.badgeHTML(SIDE[ev.sideTier].kind, SIDE[ev.sideTier].label, 'sm')}`
      + `<span class="c12-strip__s">${M.status.text}</span>`;
    paintCards(M);
  }
  function outcomeText(M) {
    const { ev } = M, k = ev.limiting, nm = STEPS[k - 1].short;
    if (ev.tier === 'growing') return `The cycle still stalls at step ${k}: ${nm}. Nothing chosen repairs it or makes it unnecessary.`;
    if (ev.tier === 'partial') return M.pid === 'B' && M.picked.includes('gate-openers') ? EXCLUDED_NOTE : `Better, but step ${k} is still weak.`;
    return 'Every step works well enough in this model.';
  }
  function paintCards(M) {
    const set = new Set(M.picked);
    const active = CARDS.filter((c) => c.when(set)).map((c) => c.id);
    const fresh = active.filter((id) => !cardOrder.includes(id));
    cardOrder = [...fresh.reverse(), ...cardOrder.filter((id) => active.includes(id))];
    const prev = new Set([...cardsBox.querySelectorAll('.c12-card')].map((n) => n.dataset.id));
    cardsBox.replaceChildren(h('p', { class: 'c12-cards-h' }, 'What real trials found'));
    if (!cardOrder.length) { cardsBox.append(h('p', { class: 'c12-empty' }, 'Choose a tested pairing to see what real trials found.')); return; }
    for (const id of cardOrder) {
      const c = CARDS.find((x) => x.id === id);
      const el = h('p', { class: `c12-card${prev.has(id) || ctx.reducedMotion ? '' : ' is-new'}`, dataset: { id } });
      el.innerHTML = `<b>${c.title}</b>${linkChapters(c.text)}`;
      cardsBox.append(el);
    }
  }
  function announce(M, kind) {
    const ev = M.ev;
    const lead = kind === 'profile' ? `${PROFILE[M.pid].label}. ` : '';
    ctx.announce(`${lead}Tumor control: ${TIER[ev.tier].label}. ${M.status.text}. Side effects: ${SIDE[ev.sideTier].label}. ${outcomeText(M)}`);
  }

  // ---------------------------------------------------------------- views and transitions
  function finish() { if (tl) { const t = tl; tl = null; t.progress(1); t.kill(); } }
  /** a text's width in the stage's type (parts: a string or tspans) */
  function measure(parts, cls) {
    const t = F.text(E.root, 0, -50, parts, cls);
    let w = 0;
    try { w = t.getComputedTextLength(); } catch { w = (typeof parts === 'string' ? parts : parts.map((q) => q[0]).join('')).length * 7; }
    t.remove();
    return w;
  }

  function show({ animate = false, kind = 'profile', initial = false } = {}) {
    const M = model(S.pid, S.picked);
    paintHTML(M);
    if (!initial) announce(M, kind);
    if (!E || (initial && cur)) return;
    finish();
    names.hide();
    const prev = cur;
    // the new view's names replace the old one's (the old view is removed when the change lands)
    names.reset();
    E.root.querySelectorAll('.fk-card').forEach((n) => n.remove());
    const v = buildView(M);
    cur = v;
    if (!prev || !animate || ctx.reducedMotion || !ctx.visible || document.hidden) { land(prev, v); return; }
    const T = gsap.timeline({ paused: true });
    const P = prev.M, added = M.picked.filter((id) => !P.picked.includes(id)), removed = P.picked.filter((id) => !M.picked.includes(id));
    const profile = P.pid !== M.pid;
    // treatments: those on steps that had none grow along the step; those whose steps lose every
    // treatment draw back; the rest cross-fade
    const grows = v.pieces.filter((q) => !profile && !(prev.pieceAt.get(q.k)?.length) && q.ids.some((id) => added.includes(id)));
    const shrinks = prev.pieces.filter((q) => !profile && !(v.pieceAt.get(q.k)?.length) && q.ids.some((id) => removed.includes(id)));
    const growSpur = !profile && v.spur && !prev.spur, shrinkSpur = !profile && prev.spur && !v.spur;
    const t0 = grows.length || growSpur ? 0.75 : shrinks.length || shrinkSpur ? 0.45 : 0;   // when the rest follows
    for (const n of [v.base, v.pieceL, v.hub, v.read]) F.setAlpha(n, 0);
    // growth and shrinkage
    const draw = (part, from, to, at, dur) => {
      const o = { t: from };
      part.set(from);
      T.to(o, { t: to, duration: dur, ease: MOVE, onUpdate: () => part.set(o.t) }, at);
    };
    if (grows.length || growSpur) {
      // the growing pieces show at once, over the old view; the other new pieces wait for the rest
      F.setAlpha(v.pieceL, 1);
      for (const q of v.pieces) if (!grows.includes(q)) F.setAlpha(q.grp, 0);
      for (const q of grows) draw(q, 0, 1, 0.05, 0.7);
      if (growSpur) { draw(v.spur, 0, 1, 0.1, 0.55); F.setAlpha(v.spur.cell, 0); F.fade(T, v.spur.cell, 1, 0.45, 0.35); }
      for (const q of v.pieces) if (!grows.includes(q)) F.fade(T, q.grp, 1, t0, 0.35);
    } else {
      F.fade(T, v.pieceL, 1, t0, 0.4);
    }
    for (const q of shrinks) draw(q, 1, 0, 0, 0.45);
    if (shrinkSpur) { draw(prev.spur, 1, 0, 0, 0.4); F.fade(T, prev.spur.cell, 0, 0, 0.25); }
    // the ring: the new state fades in over the old, then the old goes
    F.fade(T, v.base, 1, t0, 0.4);
    F.fade(T, prev.base, 0, t0 + 0.25, 0.35);
    F.fade(T, prev.pieceL, 0, t0 + 0.25, 0.35);
    // the words: what only the old state said goes, then what only the new one says comes in; the rest stands
    const key = (n) => [n.innerHTML, n.getAttribute('x'), n.getAttribute('y'), n.getAttribute('class'), n.style.fill].join('|');
    const olds = units(prev.words).map((n) => [n, key(n)]), news = units(v.words).map((n) => [n, key(n)]);
    const had = new Set(olds.map((q) => q[1])), has = new Set(news.map((q) => q[1]));
    const goes = [], comes = news.filter((q) => !had.has(q[1])).map((q) => q[0]);
    for (const [n, k] of olds) if (has.has(k)) F.setAlpha(n, 0); else goes.push(n);
    for (const n of comes) F.setAlpha(n, 0);
    if (goes.length) F.fade(T, goes, 0, t0, 0.2);
    if (comes.length) F.fade(T, comes, 1, t0 + 0.25, 0.35);
    // the hub answers: it fades in place, the drug's Ys land on PD-1
    const th = t0 + (profile ? 0.1 : 0.2);
    F.fade(T, v.hub, 1, th, 0.45);
    F.fade(T, prev.hub, 0, th + 0.3, 0.35);
    if (M.hub.pd1 && !P.hub.pd1 && !profile) {
      for (const y of v.ys) { const [dx, dy] = F.polar(0, 0, 22, y.a); T.fromTo(y.grp, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.8, ease: MOVE }, th); }
    }
    // the readouts: the bar springs from the old level; the side effects cross-fade
    const tr = th + 0.2;
    F.fade(T, v.read, 1, tr, 0.35);
    F.fade(T, prev.read, 0, tr + 0.25, 0.3);
    v.bar.set(prev.M.ev.control);
    v.bar.tween(T, M.ev.control, tr + 0.1, { duration: 0.9 });
    T.call(() => land(prev, v), null, T.duration() + 0.01);
    tl = T;
    T.eventCallback('onComplete', () => { if (tl === T) tl = null; });
    if (away) T.pause(); else T.play(0);
  }

  /** the texts and signs in a group, one by one */
  function units(g) { return [...g.children].flatMap((n) => (n.tagName === 'text' || !n.querySelector('text') ? [n] : units(n))); }

  /** the end state of a change: the new view whole, the old one gone, the names refitted (focusStage
   *  refits them after a layout's draw) */
  function land(prev, v, { sync = true } = {}) {
    for (const n of [v.base, v.pieceL, v.hub, v.read, ...units(v.words)]) F.setAlpha(n, 1);
    for (const q of v.pieces) { F.setAlpha(q.grp, 1); q.set(1, true); }
    if (v.spur) { F.setAlpha(v.spur.cell, 1); v.spur.set(1); }
    for (const y of v.ys) gsap.set(y.grp, { x: 0, y: 0 });
    v.bar.set(v.M.ev.control);
    if (prev && prev !== v) prev.root.remove();
    if (sync) names.sync();
  }

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    finish();
    E = { root, L, G: geom(L.name) };
    E.layer = F.g(root, { class: 'c12-views' });
    cur = buildView(model(S.pid, S.picked));
    land(null, cur, { sync: false });
  }
  /** one state's whole picture: { root, base, pieceL, hub, read, words, pieces, pieceAt, spur, ys, bar, keep, marks, inside, ring, quiet, narrow, M }
   *  (keep, marks, inside, ring, quiet: the boxes its name cards keep off, see cardsOff) */
  function buildView(M) {
    const G = E.G, root = F.g(E.layer, { class: 'c12-view', 'data-view': `${M.pid}-${M.picked.join('-') || 'none'}` });
    const base = F.g(root), pieceL = F.g(root), hub = F.g(root), read = F.g(root), words = F.g(root);
    const v = { root, base, pieceL, hub, read, words, pieces: [], pieceAt: new Map(), spur: null, ys: [], bar: null, keep: [], marks: [], inside: [], ring: null, quiet: [], narrow: G.narrow, M };
    // the ring's layers, back to front: ribbon and its signs (treatments on their own layer over them), then numbers; what a state says, on a layer of its own
    drawRing(v, M, G, { road: F.g(base), marks: F.g(base), words });
    drawHub(v, M, G);
    drawReadouts(v, M, G);
    drawTitle(v, M, G);
    return v;
  }

  // ---------------------------------------------------------------- the ring
  function drawRing(v, M, G, { road, marks, words }) {
    const W = G.W, px = stepLen(W), badges = F.g(v.pieceL), off = (x, y, r) => v.marks.push([x - r, y - r, 2 * r, 2 * r]);
    const beside = (k) => !G.narrow && Math.abs(Math.cos(angOf(k - 1) * D2R)) > 0.6;   // there a card has room for short lines only
    v.ring = [W.cx - W.R - G.road / 2, W.cy - W.R - G.road / 2, 2 * W.R + G.road, 2 * W.R + G.road];
    // its inside, as bands
    const Ri = W.R - G.road / 2, nb = 12;
    for (let i = 0; i < nb; i++) { const y0 = -Ri + (2 * Ri * i) / nb, y1 = y0 + (2 * Ri) / nb, y = y0 * y1 < 0 ? 0 : Math.min(Math.abs(y0), Math.abs(y1)), h = Math.sqrt(Ri * Ri - y * y) * 0.97; v.inside.push([W.cx - h, W.cy + y0, 2 * h, y1 - y0]); }
    for (const lk of M.links) {
      const { k, state, skipped, kind } = lk;
      ribbon(road, G, k, state, skipped);
      if (kind) {
        const q = mend(v.pieceL, G, { k, kind, state, ids: lk.acting, idle: lk.groups.filter((gp) => /nothing|not close/.test(gp.res)).flatMap((gp) => gp.ids), off: skipped });
        v.pieces.push({ k, grp: q.grp, set: q.set, ids: lk.acting, kind });
        v.pieceAt.set(k, lk.acting);
        if (G.med) for (const [x, y] of q.pics) off(x, y, G.med);
        const nm = lk.groups.map((gp) => gp.names.join(' and ')).join('; ');
        const here = lk.groups.map((gp) => (gp.names.length > 1 || lk.groups.length > 1 ? `${gp.names.join(' and ')}: ${gp.res}` : gp.res)).join('; ');
        const gl = `${lk.acting.length > 1 ? '' : `${HOW[lk.acting[0]] || tile(lk.acting[0]).subtitle}. `}On step ${k}, ${STEPS[k - 1].short}: ${here}.`;
        names.add(q.grp, { kind: `piece${k}`, name: nm, gloss: even(gl, beside(k) ? 23 : 42), fill: ROLE.drug.text, label: `${nm} on step ${k}`, at: () => q.at });
      }
      // the way on: a chevron between this step and the next, or the ⊣ in a broken step's gap
      if (state === 'broken') {
        const pos = k - 1 + G.cut.at / px, [x, y] = onRing(W, pos);
        off(x, y, G.cut.half);
        F.blockMark(marks, { x, y, ang: angOf(pos) + 90, bar: G.road - (G.narrow ? 2 : 5), stem: G.cut.half * (G.narrow ? 0.8 : 0.96), w: G.narrow ? 2.6 : 3.4, ...(skipped ? { color: F.mix(ROLE.brake.lit, INK.plate, 0.6) } : {}) });
      } else {
        const [x, y] = onRing(W, k - 0.5), dir = angOf(k - 0.5) + 90, tip = F.polar(x, y, G.chev * 0.6, dir), s = G.chev * 1.5;
        F.el('path', { d: F.polyD([F.polar(...tip, s, dir + 150), tip, F.polar(...tip, s, dir - 150)]), fill: 'none', stroke: skipped ? F.mix(INK.lead, INK.plate, 0.45) : INK.lead, 'stroke-width': G.narrow ? 1.2 : 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, marks);
      }
    }
    v.pieceL.append(badges);
    // ready-made killers join at step 4: a CAR-T cell beside it, an arrow on to the ribbon at the number, past the foot of any
    // treatment's picture
    if (M.eng) {
      const J = G.join, cell = F.g(v.pieceL), way = F.g(v.pieceL), [x1, y1] = onRing(W, G.narrow ? 2.8 : 3, G.road / 2 + 3), a = Math.atan2(y1 - J.y, x1 - J.x) / D2R, from = F.polar(J.x, J.y, J.r * 1.42 + 3, a);
      F.carT(cell, { x: J.x, y: J.y, r: J.r, seed: 6, hof: 200, car: [18, 74, 128, 232, 290, 344] });
      F.arrow(way, [from, [x1, y1]], { color: ROLE.drug.line, w: G.narrow ? 1.4 : 1.8, head: G.narrow ? 5 : 7 });
      off(J.x, J.y, J.r * 1.45);
      names.add(cell, { kind: 'spur', name: NAMES.spur[0], gloss: NAMES.spur[1], fill: ROLE.drug.text });
      v.spur = { set: (t) => F.setAlpha(way, clamp01(t)), cell };
      if (!G.narrow) {
        F.text(words, J.tx, J.ty, 'Engineered killers', G.name === 'desktop' ? 'fk-name' : 'fk-gloss c12-strong', { fill: ROLE.drug.text });
        F.lines(words, J.tx, J.ty + 17, ['join here;', 'steps 1–3 not needed'], 'fk-gloss', { fill: INK.type2, lh: 16 });
      }
    }
    // anti-PD-1's lesser site: the same antibody, small, by number 3 (phones: just ahead of it, or, where gold bands leave it no
    // room on the ribbon, outside, over the step's name)
    if (M.also) {
      const { acting, kind } = M.links[2], n = acting.length, out = G.narrow && (kind === 'bridge' || kind === 'neck');
      const u = G.narrow ? -(G.br + (out ? 12 : 8)) : n > 1 ? G.br + 11 : -(G.br + 11 + (n ? 2 * G.med + 5 : 0)), [x, y] = onRing(W, 2 + u / px, out ? G.road / 2 + 10 : 0), w = F.g(v.pieceL);
      drugY(w, { x, y: y - 1.5, ang: -90, size: G.narrow ? 7.6 : 9 });
      names.add(w, { kind: 'also', name: 'Anti-PD-1', gloss: 'On step 3, Priming: helps a little.', fill: ROLE.drug.text, label: 'Anti-PD-1 on step 3' });
    }
    // the numbers, each on its step: tap one for the step's state
    for (const lk of M.links) {
      const k = lk.k, [x, y] = onRing(W, k - 1), grp = F.g(badges, { class: 'cw-node', 'data-step': k });
      F.badge(grp, x, y, k, { fill: lk.n === 'broken' ? ROLE.brake.lit : lk.skipped ? F.mix(INK.type3, INK.plate, 0.38) : INK.type2, r: G.br });
      off(x, y, G.br);
      names.add(grp, { kind: `step${k}`, name: `Step ${k} · ${STEPS[k - 1].short}`, gloss: even(stepGloss(M, lk), beside(k) ? 23 : 42), fill: INK.type, label: `Step ${k}, ${STEPS[k - 1].short}`, pad: G.narrow ? 9 : 7 });
    }
    // each step's name outside its number, in stronger type where there is something to say of it: its state ("Infiltration ·
    // weak"), and what each treatment did there
    const blocks = [];
    for (const lk of M.links) {
      const k = lk.k, a = G.ang[k] ?? angOf(k - 1), nm = STEPS[k - 1].short, state = lk.n === 'broken' || lk.n === 'weak' ? lk.n : null;
      const said = state || (G.narrow && lk.kind === 'frame' ? null : lk.kind), cls = said ? (G.narrow ? 'fk-gloss c12-strong' : 'fk-name') : 'fk-gloss', fill = state === 'broken' ? ROLE.brake.text : lk.skipped ? INK.type3 : said ? INK.type : INK.type2;
      const rows = [];   // [[str, cls, fill], ...] each: the parts of a line that may break between them
      if (G.narrow) { rows.push([[nm, cls, fill]]); if (state) rows.push([[state, 'fk-gloss', ROLE.brake.text]]); } else {
        rows.push([[nm, cls, fill], ...(state ? [[`\u00a0· ${state}`, 'fk-gloss', ROLE.brake.text]] : [])]);
        const terse = G.terse === k && M.also && lk.groups.length > 0;   // a crowded place: the treatments' short names
        for (const gp of lk.groups) rows.push([...gp.names.map((s) => (terse ? s.replace('Cancer vaccine', 'Vaccine') : s)).map((s, i) => [`${s}${i < gp.names.length - 1 ? ' + ' : ' '}`, 'fk-gloss c12-strong', ROLE.drug.text]), [gp.res, 'fk-gloss', INK.type2]]);
        if (k === 3 && M.also) rows.push([['Anti-PD-1 ', 'fk-gloss c12-strong', ROLE.drug.text], [terse ? 'a little' : 'helps a little', 'fk-gloss', INK.type2]]);
      }
      blocks.push(block(F.g(words, { class: 'fk-label' }), G, a, rows, k === 4 && M.eng && G.join.end, G.terse === k ? 10 : 16));
    }
    // phones: what the gold on the ring means, under it (elsewhere in the key at the lower left)
    const mended = G.marks ? goldItems(M) : [];
    if (mended.length) {
      const ws = mended.map(([, str]) => SWATCH + 7 + measure(str, 'fk-gloss')), gap = 20, lay = F.g(words);
      let x = G.marks.x - (ws.reduce((q, r) => q + r, 0) + gap * (ws.length - 1)) / 2;
      mended.forEach(([q, str], i) => { goldKey(lay, x, G.marks.y, q, str); x += ws[i] + gap; });
    }
    // the places' names, outside the ribbon between the steps', nudged along it clear of theirs
    const boxes = blocks.map((b) => b.getBBox()).filter((b) => b.width);
    v.quiet.push(...boxes.map((b) => [b.x, b.y, b.width, b.height]), [G.ctl.x, G.ctl.y - 12, G.ctl.w, G.narrow ? 58 : 100], [G.side.x, G.side.y - 12, G.side.w, 12 * G.side.slot + 40]);
    // (and the stamps at the top right)
    v.marks.push([E.L.w - (G.narrow ? 100 : 118), 0, 118, 54]);
    if (G.place) {
      const hits = (b) => boxes.some((q) => b.x < q.x + q.width + 6 && b.x + b.width + 6 > q.x && b.y < q.y + q.height + 4 && b.y + b.height + 4 > q.y);
      for (const [key, str] of [['node', 'Lymph node'], ['blood', 'Blood'], ['tumor', 'Tumor']]) {
        const [a0, off, anchor, split] = G.place[key], fill = tx(key === 'node' ? 'lymph' : key === 'blood' ? 'rbc' : 'cancer');
        for (const da of [0, 4, -4, 8, -8, 12]) {
          const [x, y] = F.polar(W.cx, W.cy, W.R + G.road / 2 + off, a0 + da);
          const t = split ? F.lines(words, x, y - 4, str.toUpperCase().split(' '), 'fk-caps', { anchor, fill, lh: 15 }) : F.caps(words, x, y + 4, str, { anchor, fill });
          if (!hits(t.getBBox())) break;
          t.remove();
        }
      }
    }
  }

  /** a step's words outside the ribbon at angle a (deg): rows of parts, a row too wide for the room there broken between its
   *  parts, set as one column that keeps clear of the ribbon at every line. Returns its group */
  function block(p, G, a, rows, most = null, edgeR = 16) {
    const W = G.W, rOut = W.R + G.road / 2 + G.lab, [x, y] = F.polar(W.cx, W.cy, rOut, a), c = Math.cos(a * D2R), s = Math.sin(a * D2R);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle', edge = G.name === 'desktop' ? 24 : 14, right = most || (G.name === 'desktop' ? G.ctl.x - (s < 0 ? 36 : 20) : E.L.w - edgeR);
    const wide = (q) => measure(q[0].trim(), q[1]);
    const clearX = (q) => {
      const dy = Math.min(Math.abs(q - 11 - W.cy), Math.abs(q + 3 - W.cy)), half = dy < rOut ? Math.sqrt(rOut * rOut - dy * dy) : 0;
      return anchor === 'start' ? Math.max(x, W.cx + half) : Math.min(x, W.cx - half);
    };
    const set = (room) => {
      const ls = [];
      for (const row of rows) {
        // a part wider than the room breaks at its spaces, and what follows it starts a line; the others stay whole
        const bits = row.flatMap((q, j) => (wide(q) <= room ? [[...q, j && wide(row[j - 1]) > room]] : q[0].trim().split(' ').map((s1, i, l) => [`${s1}${i < l.length - 1 || / $/.test(q[0]) ? ' ' : ''}`, q[1], q[2], j > 0 && i === 0])));
        let cur = [], w = 0;
        for (const q of bits) {
          if (cur.length && (q[3] || w + wide(q) > room)) { ls.push(cur); cur = []; w = 0; }
          const str = cur.length ? q[0] : q[0].replace(/^[\u00a0·\s]+/, '');
          cur.push([str, q[1], q[2]]); w += measure(str.replace(/ $/, '\u00a0'), q[1]);
        }
        ls.push(cur);
      }
      const steps = ls.map((l, i) => (i ? lineStep(l[0][1], ls[i - 1][0][1]) : 0)), span = steps.reduce((q, d) => q + d, 0);
      let yy = anchor === 'middle' ? (s < 0 ? y - span - (G.rise || 0) : y + 12) : s < -0.75 ? y - span + 4 : s > 0.75 ? y + 9 : y - span / 2 + 4;
      const ys = steps.map((d) => (yy += d)), xs = ys.map(clearX);
      return { ls, ys, xu: anchor === 'start' ? Math.max(...xs) : anchor === 'end' ? Math.min(...xs) : x };
    };
    // the column stands where its lines clear the ribbon, which can be well past x: the lines are broken again for the room left
    // there (a px or two over does no harm)
    const roomAt = (q) => (anchor === 'start' ? right - q : anchor === 'end' ? q - edge : 2 * Math.min(q - edge, right - q));
    let col = set(roomAt(x));
    for (let i = 0, from = x; i < 3 && col.xu !== from; i++) { from = col.xu; col = set(roomAt(from) + 2); }
    const { ls, ys, xu } = col;
    ls.forEach((l, i) => { l[l.length - 1][0] = l[l.length - 1][0].trimEnd(); F.text(p, xu, ys[i], l.map(([str, cls, fill]) => [str, cls, fill]), l[0][1], { anchor }); });
    return p;
  }

  function stepGloss(M, lk) {
    const word = { ok: 'Working', weak: 'Weak', broken: 'Broken' };
    const out = [`${STEPS[lk.k - 1].where}.`];
    if (lk.skipped) out.push('Not needed: engineered killers join at step 4.');
    else if (lk.replaced) out.push('Done by the engineered receptor, with no MHC.');
    else {
      const fixers = lk.groups.filter((g) => /^repair|part-way/.test(g.res)).flatMap((g) => g.names);
      if (!fixers.length) out.push(`${word[lk.b]} in this tumor${lk.kind ? '; the treatment here adds nothing' : ''}.`);
      else out.push(`${word[lk.b]} in this tumor; ${lk.n === 'ok' ? 'repaired' : 'repaired part-way'} by ${fixers.join(' and ')}.`);
    }
    if (lk.k === 3 && M.also) out.push('Anti-PD-1 also helps a little here.');
    return out.join(' ');
  }

  /** one line of the gold's key, from x at the baseline y */
  function goldKey(p, x, y, kind, str) {
    const it = F.g(p, { class: 'fk-label' });
    ribbonKey(it, x, y - 4.5, SWATCH, kind === 'neck');
    F.text(it, x + SWATCH + 7, y, str, 'fk-gloss', { fill: INK.type2 });
  }
  /** the picture's title, the tumor's type over what is wrong with it; and the key of the scene's signals and, but on phones,
   *  of the ring's gold */
  function drawTitle(v, M, G) {
    const P = PROFILE[M.pid], T = G.title, K = G.key, items = keyItems(M), gold = G.marks ? [] : goldItems(M), lay = F.g(v.words);
    F.caps(v.read, T.x, T.y, 'Tumor', { fill: INK.type2 });
    F.text(lay, T.x, T.y + 22, P.short, 'fk-head', { fill: tx('cancer') });
    F.text(lay, T.x, T.y + 40, P.fault, 'fk-gloss', { fill: INK.type2 });
    // in one column the signs stand in the middle of the swatches' width, so that all the words start level
    const one = !G.marks && !K.gold, dx = one ? SWATCH / 2 : 8, tx0 = one ? SWATCH + 7 : 22;
    let x = K.x, y = K.foot ? K.foot - 21 * (items.length + gold.length - 1) : K.y;
    for (const [key, str] of items) {
      const w = 24 + measure(str, 'fk-gloss');
      if (G.narrow && x > K.x && x + w > E.L.w - K.x) { x = K.x; y += 20; }
      const it = F.g(lay, { class: 'fk-label' });
      signChip(it, { x: x + dx, y: y - 4.5, r: 6.8, key });
      F.text(it, x + tx0, y, str, 'fk-gloss', { fill: INK.type2 });
      if (G.narrow) x += w + 13; else y += 21;
    }
    if (K.gold) y = K.y;
    const gx = items.length && K.gold ? K.gold : K.x;   // (with no sign to stand beside, at the edge)
    for (const [q, str] of gold) { goldKey(lay, gx, y, q, str); y += 21; }
  }
  // ---------------------------------------------------------------- the hub: the tumor
  function drawHub(v, M, G) {
    const H = M.hub, { cx, cy, k } = G.hub, B = H.pid === 'B';
    const rc = (B ? 41 : 49) * k, dcen = (B ? 38 : 47) * k, tr = (B ? 22.5 : 32) * k;   // the cancer cells, how far they stand from the middle, the T cells
    const A = [94, 211, 333], q = k * (B ? 0.96 : 1.16), pk = Math.max(0.85, k);       // q: the size of what meets in a contact
    // the ground: up to near the ribbon, or on phones from the scene's label down past the lowest T cell
    const gloss = hubGloss(H, G.narrow), up = (G.hub.top || TOP) * k + 15 + 16 * gloss.length, R0 = G.hub.r;
    const Ry = G.narrow ? (up + FOOT * k) / 2 : R0, gy = G.narrow ? cy + FOOT * k - Ry : cy;
    const ground = F.g(v.hub), cellsL = F.g(v.hub), pins = F.g(v.hub), chipsL = F.g(v.hub), labs = F.g(v.words);
    const name = (node, key, extra = {}) => {
      names.add(node, { kind: extra.kind || key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra.fill || INK.type, ...(extra.pad != null ? { pad: extra.pad } : {}) });
      return node;
    };
    const nm = (p, key, extra) => name(F.g(p), key, extra);
    const keep = (c, r = c.r) => v.keep.push([c.x - r, c.y - r, 2 * r, 2 * r]);
    const blue = tx('cd8'), plum = tx('cancer');

    // ---- the ground: the tumor's own tissue; in B connective tissue, with the nest walled in
    let wall = null;
    const nestR = 89 * k, wallW = 30 * k;
    if (B) {
      const sw = nm(ground, 'stroma', { fill: INK.type2 });
      F.tissueGround(sw, { kind: 'stroma', cx, cy: gy, r: R0, ry: Ry, wobble: 0.03, cell: 34 * k, seed: 4 });
      F.el('circle', { cx, cy, r: F.fx(nestR + wallW * 0.35), fill: F.GROUND.tumour, ...GROUND }, sw);
      wall = nestWall(sw, { cx, cy, r: nestR, width: wallW, open: H.wall === 'open' ? [A[2] - 33, A[2] + 39] : null, k });
      for (const [a, len] of [[272, 40], [183, 38], [62, 40]]) {
        const [x, y, n] = wall.mid(a), fw = nm(ground, 'fibroblast', { fill: tx('fibroblast') });
        F.fibroblast(fw, { x, y, len: len * k, w: 8.4 * k, ang: n, seed: Math.round(a), emph: 'subject', lw: 1 });
      }
    } else {
      // its cells are as large as the three in front
      const T = F.GROUND.tumour, R = F.ramp('cancer'), P = tissueOf(R0, 35 * Math.max(0.8, k));
      const tf = { transform: `translate(${F.fx(cx)} ${F.fx(gy)}) scale(1 ${(Ry / R0).toFixed(4)})`, ...GROUND };
      F.el('path', { d: P.walls + F.circleD(0, 0, R0 * 0.6), fill: T, stroke: T, 'stroke-width': 5, 'stroke-linejoin': 'round', ...tf }, ground);
      F.el('path', { d: P.walls, fill: F.mix(T, INK.plate, 0.2), stroke: F.mix(T, R.body, 0.36), 'stroke-width': 1, 'stroke-linejoin': 'round', ...tf }, ground);
      F.el('path', { d: P.nuclei, fill: F.mix(T, R.body, 0.24), ...tf }, ground);
    }

    // ---- the pieces of a scene
    const SITES = [[-74, 50], [-66, 80], [-70, 58]];   // where each T cell's free PD-1 stand, from the way it faces: never level
    const RIM = B ? 131 : 137;   // and the pair at its contact's rim, on the brake's side: one PD-1 inside the contact, its neighbor outside
    /** two PD-1 on a T cell's free side; with the drug, one antibody across both. under: the layer below the cell. For the pair at
     *  a contact's rim, inner: which of the two (1 or -1) stands in the contact, as large as when PD-L1 holds it; lone: it is
     *  drawn there by the contact, and only its neighbor here */
    const pd1Site = (under, t, deg, { emph = 'subject', inner = 0, lone = false } = {}) => {
      const size = Math.max(8.4, (B ? 8.6 : 9.6) * k), len = 4.6 * pk, r = 2.9 * pk, S = pairSeat(t, deg, ARMS * size), root = S.over + 1.8;
      for (const sg of [-1, 1]) {
        if (lone && sg === inner) continue;
        const [x, y] = S.at(sg * ARMS * size, -1.8), ri = sg === inner ? 3.7 * pk : r;
        F.pd1Pin(nm(under, 'pd1', { fill: blue, pad: 3 }), { x, y, ang: S.n, len: len + root + 0.7 * (r - ri), r: ri, emph });
      }
      if (!H.pd1) return;
      const [hx, hy] = S.at(0, S.over + len + 0.7 * r + HINGE * size), yw = nm(under, 'drug', { fill: ROLE.drug.text, pad: 4 });
      drugY(yw, { x: hx, y: hy, ang: S.n, size, emph });
      v.ys.push({ grp: yw, a: S.n });
    };
    /** where a CAR-T cell's receptors stand (deg): between and beside its PD-1, clear of both. rim: it has the pair at its contact's rim too */
    const carAt = (a, [s0, s1], rim = 0) => rim ? [s0 - rim * 36, s0 + rim * 38, 8 * rim, 52 * rim, 95 * rim].map((d) => a + d) : (s1 == null ? [40, 80, 122, 164].map((d) => a + s0 - Math.sign(s0) * d) : [s0 - 34, (s0 + s1) / 2 - 17, (s0 + s1) / 2 + 17, s1 + 34].map((d) => a + d));
    const signal = (key, x, y, emph) => keep({ x, y }, chipR) && signChip(nm(chipsL, key, { fill: /^plus/.test(key) ? ROLE.go.text : ROLE.brake.text, pad: 2 }), { x, y, r: chipR, key, emph });
    const chipR = Math.max(6.2, 6.8 * k);
    /** a T cell pressed on cell c along a, its receptor on what it reads and its PD-1 on PD-L1, a signal beside each. With the
     *  drug that PD-1 stands at the contact's rim under one arm of an antibody, and PD-L1 ends short of it.
     *  s: { who: 'k' | 'c', reads, minus: 'on' | 'off' | null, dies }; flip: the brake on the other side of the receptor;
     *  plus: false leaves out the sign beside the receptor */
    const attack = (c, a, s, { r = tr, seed = 1, key, sites = SITES[0], flip = 1, plus = true } = {}) => {
      const tw = nm(cellsL, key, { fill: blue }), under = F.g(tw);
      const meets = s.who === 'c' ? { a: { pin: 'car', size: 9.8 * q }, b: { pin: 'antigen', r: 3.8 * q, len: 3 * q } }
        : { a: { pin: 'tcr', cup: 4.7 * q, len: 3.4 * q }, b: s.reads ? { pin: 'mut', r: 3.6 * q, len: 1.4 * q } : null };
      const pairs = [{ ...meets, off: -8.8 * q * flip }], held = s.minus === 'on', rim = s.minus ? flip : 0, free = s.minus ? sites.slice(0, 1) : sites;
      if (s.minus) pairs.push(held ? { a: { pin: 'pd1', r: 4.2 * q, len: 4 * q }, b: { pin: 'pdl1', r: 4 * q, len: 3 * q }, off: 8.8 * q * flip } : { a: null, b: { pin: 'pdl1', r: 3.7 * q, len: 1.3 * q }, off: 7.2 * q * flip });
      // granules lie at the contact of a T cell that kills; a braked or blind one holds them back
      const D = F.dock(tw, { a: { draw: s.who === 'c' ? F.carT : F.killerT, r, seed, hof: s.dies ? a + 180 : a + 30, ...(s.who === 'c' ? { car: carAt(a, sites, rim) } : {}) }, b: c, ang: a, pairs, gap: (s.minus === 'off' ? 22 : 20) * q });
      for (const [i, pr] of D.pairs.entries()) {
        if (pr.a) name(pr.a.grp, i ? 'pd1' : s.who === 'c' ? 'carRec' : 'tcr', { fill: i ? blue : s.who === 'c' ? ROLE.drug.text : blue, pad: 2 });
        if (pr.b) { D.grp.append(pr.b.grp); name(pr.b.grp, i ? 'pdl1' : s.who === 'c' ? 'antigen' : 'mhc', { fill: i ? ROLE.pdl1.text : INK.type2, pad: 2 }); }
      }
      keep(D.a); keep(D.contact, 13 * q);
      if (s.reads) F.recognition(pins, { x: D.pairs[0].at[0], y: D.pairs[0].at[1], r: 8.6 * q, chip: false, lw: 1.2 });
      for (const da of free) pd1Site(under, D.a, a + da);
      if (rim) pd1Site(under, D.a, a + rim * RIM, { inner: rim, lone: held });
      const side = (sg) => F.polar(...F.polar(D.contact.x, D.contact.y, sg * flip * (Math.max(D.contact.width / 2, 17.6 * q) + chipR + 2.5 * k), a + 90), 2 * k, a);
      if (plus) signal(s.reads ? 'plus' : 'plusOff', ...side(-1));
      if (held) signal('minus', ...side(1));
      else if (rim) { D.signAt = F.polar(D.a.x, D.a.y, r + 9.6 * pk + chipR + 4 * k, a + rim * (RIM - (B ? 28 : 23))); signal('minusOff', ...D.signAt); }
      return D;
    };
    /** what a living cancer cell shows on its free side, [deg from a, pin]: MHC class I (none on a hidden cell), the surface
     *  protein engineered killers bind (always there) and PD-L1 */
    const surface = (c, a, list) => list.forEach(([d, pin]) => {
      if (!H.mhc && /mhc/.test(pin)) return;
      const [x, y, n] = c.edge(a + d, 0), o = { x, y, ang: n, len: 5.2 * pk };
      const w = nm(pins, pin, { fill: pin === 'pdl1' ? ROLE.pdl1.text : INK.type2, pad: 3 });
      if (pin === 'pdl1') F.pdl1Pin(w, { ...o, r: 3 * pk });
      else if (pin === 'antigen') F.antigenPin(w, { ...o, r: 3.2 * pk });
      else (pin === 'mhc' ? F.mutPin : F.mhcPin)(w, { ...o, r: 3.1 * pk });
    });

    // ---- three cancer cells pressed on one another, and who has reached each
    const spot = (r, a) => { const [x, y] = F.polar(cx, cy, r, a); return { x, y }; };
    const C = A.map((a, i) => ({ a, i, r: rc * [1, 0.96, 1.03][i], ...spot(dcen * [1.02, 1, 0.98][i], a) }));
    const spares = H.spares && !B && !(H.kill === 2 && H.n === 3);   // A: spare CAR-T cells find a side of their own to attack
    const cells = C.map((c, i) => {
      const s = H.slots[i];
      if (s.dies) {
        // dying: it shrinks from its neighbours toward the T cell that holds it
        const [x, y] = F.polar(c.x, c.y, 0.1 * c.r, c.a);
        const alone = H.slots.some((o) => !o.dies), bodies = alone ? [[c.a - 96, 1.22, 0.12, true], [c.a - 83, 1.36, 0.07, false]] : [[c.a + 150 + i * 14, 1.24, 0.12, true], [c.a + 208, 1.3, 0.075, false]];
        return palled(nm(cellsL, 'dying', { fill: plum }), { x, y, r: c.r, seed: [4, 11, 10][i], blebs: [[c.a + 62, 0.18], [c.a + 122, 0.14], [c.a + 180, 0.13], [c.a + 236, 0.14], [c.a + 296, 0.18]], bodies, fragments: PIECES[i] });
      }
      const flat = C.filter((o) => o !== c).map((o) => {
        const d = Math.hypot(o.x - c.x, o.y - c.y);
        return { ang: Math.atan2(o.y - c.y, o.x - c.x) / D2R, d: (d * c.r) / (c.r + o.r) - 1 * k };
      });
      if (s.docked) flat.push({ ang: c.a, d: c.r * 0.9 });
      return F.cancerCell(nm(cellsL, H.mhc ? 'cancer' : 'hider', { fill: plum }), { x: c.x, y: c.y, r: c.r, seed: [24, 27, 40][i], flat });
    });
    cells.forEach((c) => keep(c));
    let low = null;   // the T cell under the nest
    cells.forEach((c, i) => {
      const s = H.slots[i], a = A[i];
      if (!s.dies) surface(c, a, s.docked ? (s.minus ? [[-66, 'antigen'], [-47, 'mhcSelf'], [48, 'mhc'], [67, 'antigen']] : [[-68, 'antigen'], [-49, 'pdl1'], [50, 'antigen'], [69, 'pdl1']]).filter(([d]) => !spares || !(i === 2 && d > 0) && !(i === 1 && d < 0))
        : [[-72, 'mhcSelf'], [-49, 'pdl1'], [-26, 'mhc'], [-3, 'antigen'], [21, 'mhcSelf'], [45, 'mhc'], [68, 'antigen']]);
      if (!s.who) return;
      const key = s.who === 'c' ? 'car' : s.held ? 'held' : s.reads || !s.docked ? 'tcell' : 'blind', seed = [5, 12, 9][i], r = tr * [1, 1.04, 0.99][i];
      if (s.docked) { const D = attack(c, a, s, { r, seed, key, sites: SITES[i] }); if (!i) low = D; return; }
      if (B) held(a, { who: s.who, key, seed, r, sites: SITES[i] });
    });

    // ---- B: T cells at the wall's outer face, a strand of it across each
    function held(a, { who, key, seed, r, sites = SITES[0] }) {
      const [wx, wy] = wall.outer(a), d0 = Math.hypot(wx - cx, wy - cy), [x, y] = F.polar(cx, cy, d0 + r * 0.86, a);
      const tw = nm(cellsL, key, { fill: blue }), under = F.g(tw);
      const t = (who === 'c' ? F.carT : F.killerT)(tw, { x, y, r, seed, hof: a + 40, flat: { ang: a + 180, d: r * 0.88 }, ...(who === 'c' ? { car: carAt(a, sites) } : {}) });
      keep(t);
      for (const da of sites) pd1Site(under, t, a + da);
      const pts = Array.from({ length: 16 }, (_, i) => { const u = i / 15; return F.polar(cx, cy, d0 + (seed % 2 ? 1 - 2 * u : 2 * u - 1) * 3 * k + 3.4 * k * Math.sin(u * Math.PI), a - 21 + 42 * u); });
      F.collagenBand(tw, { pts, width: 9 * k, n: 1, dense: true, ground: false, seed: seed + 3 });
      return t;
    }

    // ---- the free corners: a dendritic cell (C), loose drug (C), a blind T cell (D), spare CAR-T cells (A, B)
    const corner = (left) => (B ? F.polar(cx, cy, 137 * k, left ? 152 : 33) : F.polar(cx, cy, 120 * k, left ? 163 : 24));
    if (H.dc) {
      const [x, y0] = corner(true), r = 25 * k, y = y0 + (H.dc === 'mature' ? 7 * k : 0), w = nm(cellsL, { immature: 'dc', weak: 'dcWeak', mature: 'dcOn' }[H.dc], { fill: tx('dc') }), sub = H.n === 0 || H.dc !== 'immature' ? 'subject' : 'context';
      const dc = F.dendritic(w, { x, y, r: H.dc === 'mature' ? r * 0.9 : r, arms: 5, seed: 2, state: H.dc === 'mature' ? 'mature' : 'immature', emph: sub });
      keep(dc);
      // its alert is B7, the co-stimulation it shows: none when idle, two pins when weakly alerted, one between every pair of
      // processes when alerted (MHC class II is left out: it would read as the cancer cells' MHC class I)
      const at = H.dc === 'mature' ? dc.at.notches : H.dc === 'weak' ? [dc.at.notches[1], dc.at.notches[3]] : [];
      for (const d of at) { const [px, py, n] = dc.edge(d, 0); F.b7Pin(nm(pins, 'b7', { fill: tx('dc'), pad: 3 }), { x: px, y: py, ang: n, len: 6.4 * pk, r: 4 * pk, emph: sub }); }
    }
    if (H.loose) {
      [[90, 146, 205], [212, 143, -52], [331, 140, 62], [268, 98, 160]].forEach(([a, r, rot]) => {
        const [x, y] = F.polar(cx, cy, r * k, a);
        drugY(nm(pins, 'loose', { fill: ROLE.drug.text, pad: 4 }), { x, y, ang: rot, size: 12 * pk });
      });
    }
    if (H.few) {
      // one of the few killer T cells, far out in the tissue, at nothing
      const [x, y] = F.polar(cx, cy, 135 * k, 33), w = nm(cellsL, 'tcell', { fill: blue }), under = F.g(w), t = F.killerT(w, { x, y, r: tr * 0.84, seed: 9, hof: 128 });
      for (const da of [-62, 58]) pd1Site(under, t, da);
      keep(t);
    }
    if (H.bystander) {
      const [x, y] = corner(false), w = nm(cellsL, 'blind', { fill: blue }), under = F.g(w), t = F.killerT(w, { x, y, r: tr * 0.92, seed: 17, hof: 60, emph: 'context' });
      keep(t);
      for (const da of [-34, 22]) pd1Site(under, t, da, { emph: 'context' });
      signal('plusOff', x - tr * 0.92 - chipR - 5 * k, y + 5 * k);
    }
    if (H.spares) for (const left of [false, true]) {
      if (B) { held(left ? 152 : 33, { who: 'c', key: 'car', seed: left ? 21 : 16, r: tr * 0.98 }); continue; }
      if (spares) {
        attack(cells[left ? 1 : 2], left ? A[1] - 69 : A[2] + 69, { who: 'c', reads: true, minus: H.pd1 ? null : 'on' }, { r: tr * 0.9, seed: left ? 21 : 16, key: 'car', sites: left ? [-60] : [60], flip: left ? -1 : 1, plus: false });
        continue;
      }
      const [x, y] = corner(left), w = nm(cellsL, 'car', { fill: blue }), under = F.g(w);
      const t = F.carT(w, { x, y, r: tr * 0.9, seed: left ? 21 : 16, hof: left ? 200 : -20, emph: 'context', car: left ? [-105, -55, -8, 38, 146] : [50, 95, 145, 195, 245] });
      keep(t);
      pd1Site(under, t, left ? 205 : -20, { emph: 'context' });
    }

    // ---- words: one label over the scene, and a second by a bystander in a free corner
    const L = H.label;
    const sub = 'fk-gloss', sfill = F.mix(tx('ecm'), INK.type, 0.25);
    const lines = [[L.name, 'fk-name', L.fill], ...gloss.map((g) => [g, sub, INK.type2])];
    const steps = lines.map(([, cls], i) => (i ? lineStep(cls, lines[i - 1][1]) : 0));
    let yy = cy - (G.hub.top || TOP) * k - steps.reduce((s, d) => s + d, 0);
    lines.forEach(([s, cls, fill], i) => { yy += steps[i]; F.text(labs, cx, yy, s, cls, { anchor: 'middle', fill }); });
    if (B) { const [x, y] = F.polar(cx, cy, 158 * k, 122); F.text(labs, x, y + 5, 'Stroma', G.narrow ? 'fk-gloss c12-strong' : 'fk-name', { anchor: 'middle', fill: sfill }); }
    if (H.second) {
      // under its cell, between the plate's (or the ring's) edge and the bottom cancer cell; a line too
      // wide for that span breaks at a space
      const S2 = H.second, left = S2.at > 90, [x, y] = corner(left);
      const y0 = y + (H.dc === 'mature' ? 43 : 31) * k + 17;   // an alerted dendritic cell stands lower and reaches out
      const W = G.W, rIn = W.R - G.road / 2 - 6;
      const edgeX = (yy) => (G.narrow ? (left ? 12 : E.L.w - 12) : W.cx + (left ? -1 : 1) * Math.sqrt(Math.max(0, rIn * rIn - (yy - W.cy) ** 2)));
      // what stands on the other side at a line's height: the lowest cancer cell with its pins, the T cell on it
      const sg = left ? -1 : 1, stand = [[cells[0].x, cells[0].y, C[0].r + 13 * k], ...(low ? [[low.a.x, low.a.y, low.a.r + 15 * k]] : []), ...(low && low.signAt ? [[...low.signAt, chipR + 4]] : [])];
      const cellX = (yy) => stand.reduce((e, [x0, y0, r]) => { const dy = Math.min(Math.abs(yy - 11 - y0), Math.abs(yy + 3 - y0)); return dy < r ? sg * Math.max(sg * e, sg * (x0 + sg * Math.sqrt(r * r - dy * dy))) : e; }, cx + sg * 14);
      const width = measure;
      const ls0 = [[S2.name, 'fk-name', S2.fill], ...S2.gloss.map((g) => [g, sub, INK.type2])];
      let y2 = y0;
      ls0.forEach(([s, cls, fill]) => {
        const span = () => { const a = edgeX(y2), b = cellX(y2); return [Math.min(a, b), Math.max(a, b)]; };
        const put = (str) => {
          const [lo, hi] = span(), w = width(str, cls);
          F.text(labs, Math.max(lo + w / 2, Math.min(hi - w / 2, x)), y2, str, cls, { anchor: 'middle', fill });
          y2 += lineStep(sub, cls);
        };
        const [lo, hi] = span();
        if (width(s, cls) <= hi - lo || !s.includes(' ')) { put(s); return; }
        // the most even break that fits
        const wd = s.split(' ');
        let best = 1, bw = Infinity;
        for (let j = 1; j < wd.length; j++) {
          const a = width(wd.slice(0, j).join(' '), cls), b = width(wd.slice(j).join(' '), cls);
          if (a <= hi - lo && Math.max(a, b) < bw) { best = j; bw = Math.max(a, b); }
        }
        put(wd.slice(0, best).join(' '));
        put(wd.slice(best).join(' '));
      });
    }
    v.quiet.push(...[...labs.querySelectorAll('text')].map((t) => { const b = t.getBBox(); return [b.x, b.y, b.width, b.height]; }));
  }

  // ---------------------------------------------------------------- the readouts
  function drawReadouts(v, M, G) {
    const p = v.read, ev = M.ev, C = G.ctl, S1 = G.side;
    // tumor control: the status line (on phones it is in the ring), then the bar
    F.caps(p, C.x, C.y, 'Tumor control · model', { fill: INK.type2 });
    let by = C.y + 12;
    const fill = M.status.kind === 'no' ? ROLE.brake.text : INK.type;
    if (G.narrow) {
      const W = G.W, [a, b] = M.status.text.split(': '), q = F.g(v.words);
      F.verdictDisc(q, { x: W.cx, y: W.cy - 20, kind: M.status.kind, r: 10 });
      if (b) { F.text(q, W.cx, W.cy + 8, `${a}:`, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }); F.text(q, W.cx, W.cy + 25, b, 'fk-name', { anchor: 'middle', fill }); }
      else F.lines(q, W.cx, W.cy + 10, a.split(' '), 'fk-name', { anchor: 'middle', fill, lh: 17 });
    } else {
      F.verdictDisc(v.words, { x: C.x + 12, y: C.y + 27, kind: M.status.kind, r: 12 });
      F.text(v.words, C.x + 32, C.y + 33, M.status.text, 'fk-head', { fill });
      by = C.y + 53;
    }
    v.bar = F.bar(p, { x: C.x, y: by, w: C.w, h: 11, zones: [{ to: 0.4, name: 'growing' }, { to: 0.7, name: 'partial' }, { to: 1, name: 'strong' }], level: ev.control, role: 'ink' });
    v.bar.set(ev.control);
    // what the model cannot claim: engineered killers that seem to work here, or work with a brake drug; gate openers where they repair a step
    const note = M.eng && (ev.tier !== 'growing' || M.picked.some((id) => id === 'anti-pd1' || id === 'anti-ctla4')) ? CAR_NOTE : M.links.some((lk) => lk.acting.includes('gate-openers') && lk.kind !== 'frame') ? GATE_NOTE : null;
    if (note) F.lines(v.words, C.x, by + 11 + 48, spread(note, C.w), 'fk-gloss', { fill: INK.type2, lh: 16 });
    else if (G.narrow) F.text(v.words, C.x, by + 11 + 48, PACE_NOTE, 'fk-gloss', { fill: INK.type2 });   // on phones the bar follows the ring: what ties them
    loadColumn(p, v.words, M, S1);
  }
  /** a string in lines no wider than w */
  function spread(str, w, cls = 'fk-gloss') {
    const out = [''];
    for (const q of str.split(' ')) { const t = out[out.length - 1], u = t ? `${t} ${q}` : q; if (!t || measure(u, cls) <= w) out[out.length - 1] = u; else out.push(q); }
    return out;
  }

  /** the side effects: a column of twelve blocks over three zones, filled from its foot, each treatment's blocks together
   *  and its name beside them (did: with what it did on the ring, step by step) */
  function loadColumn(p, words, M, { x, y, w, slot, col, zoneW, did = false }) {
    const ev = M.ev, top = y + 13, foot = top + 12 * slot, cx0 = x + zoneW, cx1 = cx0 + col, tx0 = cx1 + 15;
    const hd = F.g(p, { class: 'fk-label' });
    F.caps(hd, x, y, 'Side effects', { fill: INK.type2 });
    F.verdictDisc(hd, { x: x + measure('SIDE EFFECTS', 'fk-caps') + 17, y: y - 4.5, kind: SIDE[ev.sideTier].kind, r: 8 });
    ['manageable', 'substantial', 'too much'].forEach((zn, i) => {
      const y1 = foot - i * 4 * slot, y0 = y1 - 4 * slot, on = ['manageable', 'substantial', 'too-much'][i] === ev.sideTier;
      F.el('rect', { x: cx0, y: F.fx(y0 + (i < 2 ? 1 : 0)), width: col, height: F.fx(4 * slot - (i < 2 ? 1 : 0)), fill: F.mix(INK.plate, INK.type2, [0.09, 0.16, 0.24][i]), ...GROUND }, p);
      const t = F.text(p, cx0 - 9, (y0 + y1) / 2 + 4.5, zn, 'fk-zone', { anchor: 'end', fill: on ? INK.type : INK.type3 });
      if (on) t.classList.add('is-on');
    });
    const paint = { lit: F.mix(ROLE.drug.lit, INK.plate, 0.34), sh: F.mix(ROLE.drug.sh, INK.plate, 0.3), line: F.mix(ROLE.drug.line, INK.plate, 0.12) };
    const said = M.rows.map((r) => ({ r, mid: foot - (r.n0 + r.n / 2) * slot, ls: did ? spread(whatItDid(M, r.id), x + w - tx0) : [] }));
    // the names stand by their blocks, or as near as the one below allows
    let floor = foot + 5;
    for (const q of said) { q.h = 16 * (1 + q.ls.length); q.y0 = Math.min(q.mid - q.h / 2, floor - q.h); floor = q.y0 - 2; }
    let roof = top - 3;
    for (const q of said.slice().reverse()) { q.y0 = Math.max(q.y0, roof); roof = q.y0 + q.h + 2; }
    for (const { r, mid, h: hh, y0, ls } of said) {
      for (let j = 0; j < r.n; j++) F.tile(p, (cx0 + cx1) / 2, foot - (r.n0 + j + 0.5) * slot, col - 5, slot - 3.4, 2, paint, { lw: 0.8 });
      const b0 = foot - (r.n0 + r.n) * slot + 3, b1 = foot - r.n0 * slot - 3, yl = y0 + (did ? 8 : hh / 2);
      F.el('path', { d: `M${F.fx(cx1 + 4)} ${F.fx(b0)}V${F.fx(b1)}M${F.fx(cx1 + 4)} ${F.fx(Math.max(b0, Math.min(b1, yl)))}L${F.fx(tx0 - 4)} ${F.fx(yl)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1, 'stroke-linecap': 'round', ...GROUND }, p);
      F.text(words, tx0, y0 + 12, r.label, 'fk-gloss c12-strong', { fill: ROLE.drug.text });
      if (ls.length) F.lines(words, tx0, y0 + 28, ls, 'fk-gloss', { fill: INK.type2, lh: 16 });
    }
    if (!said.length) F.text(words, tx0, foot - 2 * slot + 4.5, did ? 'No treatment chosen' : 'None chosen', 'fk-gloss', { fill: INK.type3 });
    F.text(p, x, foot + 19, 'each block = one unit of side-effect load', 'fk-gloss', { fill: INK.type3 });
  }
  /** what a treatment did, step by step, the steps with the same result named together ("nothing to repair at 4 and 5") */
  function whatItDid(M, id) {
    if (id === 'engineered') return 'join at 4: no priming, no MHC';
    const by = new Map();
    for (const lk of M.links.filter((q) => q.acting.includes(id))) {
      const gp = lk.groups.find((q) => q.ids.includes(id)), r = gp ? gp.res : '';
      const key = /^repair/.test(r) ? 'fix' : r === 'part-way' ? 'part' : r === 'nothing to repair' ? 'none' : 'nil';
      by.set(key, [...(by.get(key) || []), lk.k]);
    }
    const ks = (a) => a.join(' and ');
    const parts = [...by].map(([key, a]) => (key === 'fix' ? `repairs ${ks(a)}` : key === 'part' ? `${ks(a)} part-way` : key === 'none' ? `nothing to repair at ${ks(a)}` : `adds nothing at ${ks(a)}`));
    if (id === 'anti-pd1' && M.also) parts.push('helps 3 a little');
    const did = parts.join('; ');
    return many([tile(id).label]) ? plural(did) : did;
  }

  // ---------------------------------------------------------------- stage
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 12.2: fix the cycle. A tumor profile, the treatments chosen, the steps they repair and the result' },
    draw: (root, L) => { draw(root, L); },
    onLayout: () => { names.hide(); names.sync(); },
  });
  show({ initial: true });
  setEnabled(true);
  syncRadios();
  // the hit pads fit the drawn stage: refit once it is laid out and whenever it comes back into view
  requestAnimationFrame(() => names.sync());
  ctx.onVisible((on) => { if (on && !tl) names.sync(); });

  // "Try fixing this tumor ↓" in Figure 12.1 asks for a profile (now, or before this figure mounted)
  const takeRequest = (id) => {
    if (!id || !PROFILE_IDS.includes(id)) return;
    delete document.documentElement.dataset.c12Profile;
    if (id !== S.pid) { tray.set([]); S.picked = []; S.pid = id; show({ animate: false, kind: 'profile' }); }
  };
  ctx.on(document, 'sao:c12-profile', (e) => takeRequest(e.detail && e.detail.profile));
  takeRequest(document.documentElement.dataset.c12Profile);

  return {
    destroy() { finish(); names.hide(); },
  };
}
