// ch12-combinations · Figure 12.2 "Fix the cycle", on the Focus kit (assets/js/focus/).
//
// FIGURE-AUDIT §2B: the book's only prescribing figure (ch07-cycle teaches, ch12-resistance diagnoses).
// The reader picks a tumor profile and adds up to three treatments from a tray of seven.
//
//   The ring    ch07-cycle's wheel (same step order and places): seven numbered badges on a road coloured by
//               place. The stretch from badge k to badge k+1 is step k: whole (working), a thin neck (weak),
//               or missing with a carmine ⊣ (broken). Each step's name sits outside its own stretch, its
//               state under it. A treatment is an ochre piece cased in ink, laid on the step it acts on:
//               a bridge (repairs it), a narrow bridge (part-way) or a hollow frame (nothing to repair, or
//               adds nothing); its name and result sit under the step's name. Engineered killers fade
//               steps 1–3 and join at badge 4 by an ochre spur; their receptor is the piece on step 6.
//               Anti-PD-1's lesser site is a thin ochre ring round badge 3.
//   The hub     the tumor: three cancer cells, and what the model's steps leave at them. Supply (steps 1–5)
//               sets how many T cells reach them (none, a few, all), recognition (6) whether they read
//               anything, killing (7) whether the brake holds: none, one or all three cancer cells die for
//               ✕ ≈ ✓. B's T cells are held in the stroma band; C has few T cells and an idle dendritic
//               cell; D's cells carry no MHC pins. Anti-PD-1 caps PD-1 on every T cell with a drug Y.
//   Readouts    the status line (✓ ≈ ✕), a three-zone tumor-control bar and the side effects, one row of
//               tiles per treatment, end to end over three zones, each row's name inside one zone: words and
//               tiers, "Illustrative, not measured" (rule 19), never numbers. With them, the tumor heading
//               (its type and fault) and a key of every mark the state draws.
//   Phones      the treatments, the key of the scene's marks and the heading run on under the ring; the scene
//               follows them and takes the height left (its scale fits the stage), so no blank band opens.
//   HTML        profile chips (a select on phones) and the profile's description; the prompt; the tray
//               (seven tiles, at most three) with its count and Reset; a phone result strip; the outcome
//               message, the footnote (always shown) and the trial cards, newest first.
//   Names       hover, tap or keyboard: each step's badge (its state), each piece, every cell, pin and
//               signal (F.namer).
//
// Model: shared/cycle-data.js (TRAY, evaluateCombination, STATUS, STEPS), so Chapters 7 and 12 agree. The
// profile labels and descriptions, outcome messages and card texts follow the direction's rulings
// (explorations/redraw/ch12-combinations/EARLY-ACCURACY.md) and are held here until cycle-data takes them
// (a request to its owner); the draft's figure block states them verbatim.
//
// Motion: every state is its own view, drawn when needed. A tile added grows its piece along its step
// from the badge; then the hub answers (Ys land, cells die) and the bars spring. A tile removed shrinks
// its piece. A profile switch cross-fades. Reduced motion, a hidden page or an off-screen figure land on
// the end state. Nothing moves on its own.
//
// Local parts (kit requests): link (a stretch of road), piece (bridge, narrow bridge, frame), spur, wallArc
// (collagen with an opening), the docked T cell–cancer cell pair. Copied unchanged from built figures
// (also kit requests): loop, blockMark (ch07-cycle.js), wallRing (ch12-resistance.js).
import * as F from '../focus/index.js';
import { STEPS, TRAY, STATUS, CHAPTERS, MECHANISMS, evaluateCombination } from './shared/cycle-data.js';

const ID = 'ch12-combinations';
const { INK, ROLE } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;

const LAYOUTS = { desktop: { w: 1152, h: 672 }, tablet: { w: 600, h: 836 }, compact: { w: 328, h: 992 } };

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
const TOO_MUCH = 'In practice, a regimen like this would often be stopped because of side effects.';
const EXCLUDED_NOTE = 'No treatment on this tray fully opens the wall around an excluded tumor. That is where much of the real research is.';
const CARDS = [
  { id: 'pd1-ctla4', title: 'Anti-PD-1 + Anti-CTLA-4', when: (s) => s.has('anti-pd1') && s.has('anti-ctla4'),
    text: 'Approved together for several cancers, including melanoma and kidney cancer. More effective in some settings — with markedly more side effects (Chapter 8). In this model it helps only where priming is also weak.' },
  { id: 'pd1-kill', title: 'Anti-PD-1 + Kill and alert', when: (s) => s.has('anti-pd1') && s.has('kill-alert'),
    text: 'Chemotherapy plus a PD-1 or PD-L1 blocker is a standard first treatment for many lung cancers, and a PD-L1 blocker after chemoradiation is standard for some stage III lung cancers. But adding an oncolytic virus to pembrolizumab did not extend survival in a large melanoma trial (Chapter 11).' },
  { id: 'pd1-gates', title: 'Anti-PD-1 + Gate openers', when: (s) => s.has('anti-pd1') && s.has('gate-openers'),
    text: 'PD-1/PD-L1 blockers combined with VEGF-blocking drugs are approved for some kidney, liver and endometrial cancers. Drugs that block TGF-β have not yet succeeded in patients.' },
  { id: 'pd1-vaccine', title: 'Anti-PD-1 + Cancer vaccine', when: (s) => s.has('anti-pd1') && s.has('vaccine'),
    text: `${STATUS['mrna-vaccine'].text}. The trial treated patients whose melanoma had been removed by surgery (Chapter 11).` },
  { id: 'eng-pd1', title: 'Engineered killers + Anti-PD-1', when: (s) => s.has('engineered') && s.has('anti-pd1'),
    text: 'No CAR-T cell or T-cell engager is approved together with a PD-1 blocker. In September 2026 the maker of tarlatamab, an engager, announced that adding it to a checkpoint inhibitor given as maintenance, once first-line chemotherapy is over, lengthened survival in small-cell lung cancer (company-reported, not yet published; Chapter 9).' },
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
  car: ['CAR T cell', ['A killer T cell given an engineered receptor', 'that binds a surface protein, with no MHC.']],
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
  spur: ['Engineered killers join here', ['Made outside the body (CAR T cells), or', 'redirected by an engager: no priming needed.']],
};
// a piece's name card: how the treatment acts (EARLY-ACCURACY SHOULD-FIX 4: two barriers, two drugs)
const HOW = {
  'gate-openers': 'Anti-VEGF drugs normalize the vessels and let more T cells in; TGF-β blockers loosen the stroma',
  engineered: 'CAR T cells and most T-cell engagers bind a surface protein, with no MHC',
};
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

/** the key: each mark the state draws, with what it means. pieces: the ring's pieces too (phones name
 *  them in the treatment rows, whose swatches are the pieces) */
function keyItems(M, pieces) {
  const ring = [], hub = [];
  if (pieces) {
    const on = M.links.filter((l) => l.kind);
    if (on.some((l) => l.kind === 'bridge')) ring.push(['bridge', 'repairs']);
    if (on.some((l) => l.kind === 'neck')) ring.push(['neck', 'repairs part-way']);
    const fr = on.filter((l) => l.kind === 'frame');
    if (fr.length) ring.push(['frame', fr.every((l) => l.b === 'ok') ? 'nothing to repair' : fr.every((l) => l.b !== 'ok') ? 'adds nothing' : 'changes nothing']);
    if (M.also) ring.push(['ring3', 'helps a little']);
  }
  const mk = hubMarks(M.hub);
  if (mk.has('plus')) hub.push(['plus', 'reads its target']);
  if (mk.has('minus')) hub.push(['minus', 'braked by PD-L1']);
  const lifted = mk.has('minusOff'), blind = mk.has('plusOff');
  if (lifted || blind) hub.push(['off', lifted && blind ? 'no signal' : lifted ? 'brake lifted' : 'nothing to read']);
  return { ring, hub };
}

/** a key's mark, its left edge at x and its middle at y: a piece (bridge, neck, frame), the ring round
 *  badge 3, or a signal chip (s: its scale) */
function keyGlyph(p, kind, x, y, s = 1) {
  const w = 22 * s, h = 11 * s;
  if (kind === 'bridge' || kind === 'neck') {
    const hh = kind === 'neck' ? Math.max(4.5, h * 0.45) : h;
    F.el('rect', { x: x + 1, y: y - hh / 2, width: w - 2, height: hh, rx: 1.2, fill: ROLE.drug.lit, stroke: ROLE.drug.line, 'stroke-width': 1.6 }, p);
  } else if (kind === 'frame') {
    F.el('rect', { x: x + 0.8, y: y - h / 2 - 0.6, width: w - 1.6, height: h + 1.2, rx: 1.5, fill: INK.plate, stroke: ROLE.drug.line, 'stroke-width': 1.6 }, p);
    F.el('rect', { x: x + 2.6, y: y - h / 2 + 1.2, width: w - 5.2, height: h - 2.4, rx: 1, fill: 'none', stroke: ROLE.drug.lit, 'stroke-width': 2 }, p);
  } else if (kind === 'ring3') {
    const r = 7.5 * s;
    F.el('circle', { cx: x + w / 2, cy: y, r: r + 3.6, fill: 'none', stroke: ROLE.drug.line, 'stroke-width': 3.8 }, p);
    F.el('circle', { cx: x + w / 2, cy: y, r: r + 3.6, fill: 'none', stroke: ROLE.drug.lit, 'stroke-width': 1.9 }, p);
    F.badge(p, x + w / 2, y, 3, { fill: INK.type2, r });
  } else {
    const sign = kind === 'minus' ? -1 : 1;
    F.chip(p, { x: x + w / 2, y, r: 6.8 * s, sign, state: kind === 'off' ? 'off' : 'on' });
  }
}

// ------------------------------------------------------------------ geometry per layout
// W: the ring (loop()); road, neck: link widths; br: badge radius; lab: label radius; ang: a step's label
// angle where the stretch's middle is crowded; place: [angle, radius, anchor] of each place name; hub:
// the tumor scene; read: the readouts
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      W: { kind: 'circle', cx: 430, cy: 328, R: 224 }, road: 40, neck: 12, br: 14, lab: 258, ang: { 3: 30 },
      place: { node: [8, 262, 'start'], blood: [52, 262, 'start'], tumor: [167.1, 262, 'end'] },
      zones: ['keeps growing', 'partial control', 'strong response'],
      spur: { len: 50, r: 16, txt: ['join here;', 'steps 1–3 not needed'] },
      hub: { cx: 430, cy: 328, k: 1 },
      note: [1128, 34, 'end'],
      sub: 'fk-body',
      head: { mode: 'panel', x: 814, y: 70 },
      read: { mode: 'side', x: 814, w: 314, y: 150 },
      key: { x: 814, w: 314, caps: true },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: false,
      W: { kind: 'circle', cx: 300, cy: 300, R: 184 }, road: 34, neck: 10, br: 13, lab: 214, ang: { 2: -27, 3: 30, 6: 207 },
      place: { node: [12, 214, 'start', true], blood: [53, 216, 'start'], tumor: [165, 216, 'end'] },
      zones: ['growing', 'partial', 'strong'],
      spur: { len: 40, r: 14, txt: ['join here;', 'steps 1–3 not needed'] },
      hub: { cx: 300, cy: 300, k: 0.78 },
      note: [584, 24, 'end'],
      sub: 'fk-gloss',
      head: { mode: 'line', x: 16, y: 26, w: 404 },
      read: { mode: 'below', y: 616, cols: [[16, 268], [316, 268]] },
      key: { x: 16, w: 268, caps: false },
    };
  }
  return {
    name, narrow: true,
    W: { kind: 'circle', cx: 164, cy: 148, R: 70 }, road: 16, neck: 5, br: 10, lab: 88, ang: { 2: -36, 6: 216 },
    place: null,
    zones: ['growing', 'partial', 'strong'],
    spur: { len: 22, r: 9, txt: null },
    hub: { cx: 164, cy: 584, k: 0.75 },   // cy: set per state, under the key (phoneBand)
    note: [312, 20, 'end'],
    sub: 'fk-gloss',
    key: { x: 16, y: 300 },
    read: { mode: 'stack', x: 16, w: 296, y: 752 },   // y: set per state, under the scene
  };
}

// ------------------------------------------------------------------ copied unchanged from ch07-cycle.js
// loop positions: step k sits at k − 1 (cycle-data BANDS use the same positions), clockwise from the top,
// turned by W.rot degrees (the phone wheel)
function loop(W) {
  const ang = (pos) => -90 + (W.rot || 0) + (pos * 360) / 7;
  const at = (pos, dr = 0) => {
    const a = ang(pos) * D2R;
    if (W.kind === 'circle') return [W.cx + (W.R + dr) * Math.cos(a), W.cy + (W.R + dr) * Math.sin(a)];
    return [W.cx + (W.rx + dr) * Math.cos(a), W.cy + (W.ry + dr) * Math.sin(a)];
  };
  const pts = (p0, p1, dr = 0, n = 24) => Array.from({ length: n + 1 }, (_, i) => at(p0 + ((p1 - p0) * i) / n, dr));
  const tan = (pos) => { const [x0, y0] = at(pos - 0.01), [x1, y1] = at(pos + 0.01); return Math.atan2(y1 - y0, x1 - x0) / D2R; };
  return { ang, at, pts, tan };
}

/** ⊣ in carmine across the loop just after a broken step: a stem along the loop ending in a bar.
 *  (x, y) the bar's centre; dir the loop's heading there (deg). Kit request: a blocked-step mark. */
function blockMark(p, { x, y, dir, len = 20, stem = 14, w = 3.2 }) {
  const grp = F.g(p, { class: 'c7-block' });
  const col = ROLE.brake.lit;
  const [sx, sy] = F.polar(x, y, -stem, dir);
  F.el('line', { x1: sx, y1: sy, x2: x, y2: y, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  const [ax, ay] = F.polar(x, y, len / 2, dir + 90), [bx, by] = F.polar(x, y, len / 2, dir - 90);
  F.el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: col, 'stroke-width': w + 1, 'stroke-linecap': 'round' }, grp);
  return grp;
}

// ------------------------------------------------------------------ copied unchanged from ch12-resistance.js
/** a closed collagen fibre round a nest: radius R(a) with a fine wave */
function wallRing(p, { cx, cy, R, amp = 2.4, waves = 26, ph = 0, color = '#6f6055', w = 2.6 }) {
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2, r = R(a) + amp * Math.sin(waves * a + ph);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return F.el('path', { d: F.polyD(pts, true), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round' }, p);
}

// ------------------------------------------------------------------ local parts (kit requests)
const strokeD = (p, pts, color, w, extra = {}) => F.el('path', { d: F.polyD(pts), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'butt', ...extra }, p);

/** collagen round a nest with an opening: a wavy fibre on a circle from a0 to a1 degrees (wallRing's wave) */
function wallArc(p, { cx, cy, r, a0, a1, amp = 2.4, waves = 26, ph = 0, color = '#6f6055', w = 2.6 }) {
  const pts = [], n = Math.max(24, Math.round(Math.abs(a1 - a0) / 1.5));
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, rr = r + amp * Math.sin(waves * a + ph);
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return F.el('path', { d: F.polyD(pts), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
}

/** a treatment's piece on a step, in the drug's ochre cased in ink, along arc(m) (m: px added at each end).
 *  kind: 'bridge' (the step works: as wide as the road) | 'neck' (part-way: as wide as a weak step) |
 *  'frame' (a hollow rim round the step: nothing to repair, or adds nothing; the step shows through) */
function piece(p, arc, { kind, w, neck }) {
  const grp = F.g(p, { class: 'c12-piece' });
  const ochre = ROLE.drug.lit, ink = ROLE.drug.line;
  const paths = [];
  if (kind === 'bridge' || kind === 'neck') {
    const ww = kind === 'bridge' ? w : neck;
    paths.push(strokeD(grp, arc(2), ink, ww + 4), strokeD(grp, arc(0), ochre, ww));
  } else {
    paths.push(strokeD(grp, arc(4), ink, w + 13), strokeD(grp, arc(2.5), ochre, w + 9), strokeD(grp, arc(1), ink, w + 2.5), strokeD(grp, arc(0), INK.plate, w));
  }
  return { grp, paths, top: paths[1] };
}

/** the road by which ready-made killers join: an ochre stretch cased in ink from (x0, y0) to (x1, y1) */
function spur(p, { x0, y0, x1, y1, w }) {
  const grp = F.g(p, { class: 'c12-spur' });
  const a = Math.atan2(y1 - y0, x1 - x0);
  const paths = [
    strokeD(grp, [[x0, y0], [x1, y1]], ROLE.drug.line, w + 4),
    strokeD(grp, [[x0 + 2 * Math.cos(a), y0 + 2 * Math.sin(a)], [x1, y1]], ROLE.drug.lit, w),
  ];
  return { grp, paths };
}

/** a verdict disc: ✓ ≈ ✕ in white on green, slate or carmine (rule 10: shape and colour) */
function verdictDisc(p, x, y, kind, r = 11) {
  const grp = F.g(p, { class: 'c12-verdict' });
  F.el('circle', { cx: x, cy: y, r, fill: kind === 'yes' ? ROLE.go.lit : kind === 'no' ? ROLE.brake.lit : INK.type2 }, grp);
  F.verdictMark(grp, { x, y, kind, s: r, color: INK.white, w: 2 });
  return grp;
}

// ------------------------------------------------------------------ the model of one state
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
      for (const gp of groups) if (gp.res === 'repairs it' && gp.names.length > 1) gp.res = 'repair it';
    }
    links.push({ k, b, n, skipped, replaced, kind, acting: acting.map((t) => t.id), groups });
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
    H.label = { name: car ? 'CAR T cells' : 'Killer T cells', gloss: g, fill: T };
  }
  // a second label by a cell in a free corner (B's spare CAR T cells share the first: there is no room)
  H.second = null;
  if (H.dc && n === 0) {
    const [name, gloss] = { immature: ['Idle dendritic cell', []], weak: ['Dendritic cell', ['weakly alerted']], mature: ['Alerted dendritic cell', []] }[H.dc];
    H.second = { name, gloss, fill: tx('dc'), at: 160 };
  }
  if (H.bystander) H.second = { name: 'Killer T cell', gloss: ['no MHC to read'], fill: INK.type2, at: 20 };
  if (H.spares && pid === 'A') H.second = { name: 'CAR T cells', gloss: [dies && kill === 2 && n === 3 ? 'nothing left to add' : 'braked as well'], fill: T, at: 160 };
  return H;
}

// ------------------------------------------------------------------ module CSS (the HTML around the stage)
const CSS = `
[data-figure="${ID}"] .fk-svg :is(text, tspan).c12-strong { font-weight: 600; }
[data-figure="${ID}"] .c12-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .c12-labels.is-off { opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .c12-labels { transition: none; } }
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
  const names = F.namer(ctx, { chars: 44, onChange: (rec) => E?.root.querySelectorAll('.c12-labels').forEach((n) => n.classList.toggle('is-off', !!rec)) });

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
    // pieces: those on steps that had none grow from their badge; those whose steps lose every
    // treatment shrink back; the rest cross-fade
    const grows = v.pieces.filter((q) => !profile && !(prev.pieceAt.get(q.k)?.length) && q.ids.some((id) => added.includes(id)));
    const shrinks = prev.pieces.filter((q) => !profile && !(v.pieceAt.get(q.k)?.length) && q.ids.some((id) => removed.includes(id)));
    const growSpur = !profile && v.spur && !prev.spur, shrinkSpur = !profile && prev.spur && !v.spur;
    const t0 = grows.length || growSpur ? 0.75 : shrinks.length || shrinkSpur ? 0.45 : 0;   // when the rest follows
    for (const n of [v.base, v.pieceL, v.hub, v.read]) F.setAlpha(n, 0);
    // growth and shrinkage
    const draw = (paths, from, to, at, dur) => {
      for (const p of paths) {
        const len = p.getTotalLength();
        gsap.set(p, { attr: { 'stroke-dasharray': `${F.fx(len)} ${F.fx(len + 2)}`, 'stroke-dashoffset': F.fx(from * len) } });
        T.to(p, { attr: { 'stroke-dashoffset': F.fx(to * len) }, duration: dur, ease: MOVE }, at);
      }
    };
    if (grows.length || growSpur) {
      // the growing pieces show at once, over the old view; the other new pieces wait for the rest
      F.setAlpha(v.pieceL, 1);
      for (const q of v.pieces) if (!grows.includes(q)) F.setAlpha(q.grp, 0);
      for (const q of grows) draw(q.paths, 1, 0, 0.05, 0.7);
      if (growSpur) { draw(v.spur.paths, 1, 0, 0.1, 0.55); F.setAlpha(v.spur.cell, 0); F.fade(T, v.spur.cell, 1, 0.45, 0.35); }
      for (const q of v.pieces) if (!grows.includes(q)) F.fade(T, q.grp, 1, t0, 0.35);
    } else {
      F.fade(T, v.pieceL, 1, t0, 0.4);
    }
    for (const q of shrinks) draw(q.paths, 0, 1, 0, 0.45);
    if (shrinkSpur) { draw(prev.spur.paths, 0, 1, 0, 0.4); F.fade(T, prev.spur.cell, 0, 0, 0.25); }
    // the ring: the new state fades in over the old, then the old goes
    F.fade(T, v.base, 1, t0, 0.4);
    F.fade(T, prev.base, 0, t0 + 0.25, 0.35);
    F.fade(T, prev.pieceL, 0, t0 + 0.25, 0.35);
    // phones: the scene follows the key under the ring and takes the height left, so old and new glide
    // (and scale) together to the new place first
    const moved = v.cy != null && prev.cy != null && (Math.abs(v.cy - prev.cy) > 0.5 || Math.abs(v.k - prev.k) > 0.002);
    if (moved) {
      const cx = E.G.hub.cx, at = (cyA, s, cyB) => `translate(${F.fx(cx)} ${F.fx(cyA)}) scale(${s.toFixed(4)}) translate(${F.fx(-cx)} ${F.fx(-cyB)})`;
      const rd = (q) => q.readY;
      T.fromTo(v.hub, { attr: { transform: at(prev.cy, prev.k / v.k, v.cy) } }, { attr: { transform: at(v.cy, 1, v.cy) }, duration: 0.45, ease: MOVE }, t0);
      T.fromTo(prev.hub, { attr: { transform: at(prev.cy, 1, prev.cy) } }, { attr: { transform: at(v.cy, v.k / prev.k, prev.cy) }, duration: 0.45, ease: MOVE }, t0);
      T.fromTo(v.read, { attr: { transform: `translate(0 ${F.fx(rd(prev) - rd(v))})` } }, { attr: { transform: 'translate(0 0)' }, duration: 0.45, ease: MOVE }, t0);
      T.fromTo(prev.read, { attr: { transform: 'translate(0 0)' } }, { attr: { transform: `translate(0 ${F.fx(rd(v) - rd(prev))})` }, duration: 0.45, ease: MOVE }, t0);
    }
    // the hub answers: it fades in place, the drug's Ys land on PD-1
    const th = t0 + (profile ? 0.1 : 0.2) + (moved ? 0.25 : 0);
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

  /** the end state of a change: the new view whole, the old one gone, the names refitted (focusStage
   *  refits them after a layout's draw) */
  function land(prev, v, { sync = true } = {}) {
    for (const n of [v.base, v.pieceL, v.hub, v.read]) F.setAlpha(n, 1);
    for (const q of v.pieces) { F.setAlpha(q.grp, 1); for (const p of q.paths) { p.removeAttribute('stroke-dasharray'); p.removeAttribute('stroke-dashoffset'); } }
    if (v.spur) { F.setAlpha(v.spur.cell, 1); for (const p of v.spur.paths) { p.removeAttribute('stroke-dasharray'); p.removeAttribute('stroke-dashoffset'); } }
    for (const y of v.ys) gsap.set(y.grp, { x: 0, y: 0 });
    if (v.cy != null) { v.hub.removeAttribute('transform'); v.read.removeAttribute('transform'); }
    v.bar.set(v.M.ev.control);
    if (prev && prev !== v) prev.root.remove();
    if (sync) names.sync();
  }

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    finish();
    E = { root, L, G: geom(L.name) };
    E.layer = F.g(root, { class: 'c12-views' });
    const G = E.G;
    F.note(root, G.note[0], G.note[1], 'Illustrative, not measured', { anchor: G.note[2] });
    cur = buildView(model(S.pid, S.picked));
    land(null, cur, { sync: false });
  }

  /** one state's whole picture: { root, base, pieceL, hub, read, pieces, pieceAt, spur, ys, bar, M } */
  function buildView(M) {
    let G = E.G;
    const root = F.g(E.layer, { class: 'c12-view', 'data-view': `${M.pid}-${M.picked.join('-') || 'none'}` });
    const base = F.g(root), pieceL = F.g(root), hub = F.g(root), read = F.g(root);
    const v = { root, base, pieceL, hub, read, pieces: [], pieceAt: new Map(), spur: null, ys: [], bar: null, M, cy: null };
    // the ring's layers, back to front: road, pieces (own layer), marks, badges, words
    const road = F.g(base), marks = F.g(base), badges = F.g(base), words = F.g(base, { class: 'c12-labels' });
    drawRing(v, M, G, { road, marks, badges, words });
    if (G.narrow) {
      // phones: the treatments, the key of the scene's marks and the tumor's heading run on from the ring;
      // the scene follows them and takes the height left above the readouts (its scale k: the label's last
      // line sits 172k above its centre, its lowest chip 190k below, the readouts 14 under that)
      const last = phoneBand(v, M, G, words);
      const Rd = 78 + 12 + trayPlan(M, G, { x: G.read.x, w: G.read.w }).hh + 26;
      const room = E.L.h - 8 - last - 14 - Rd;
      const k = Math.max(0.6, Math.min(0.9, room / 362));
      const cy = last + 172 * k, gap = 14 + Math.max(0, Math.min(18, room - 362 * k));
      G = { ...G, hub: { ...G.hub, cy, k }, read: { ...G.read, y: cy + 190 * k + gap } };
      v.cy = cy; v.k = k; v.readY = G.read.y;
    }
    drawHub(v, M, G);
    drawReadouts(v, M, G);
    if (!G.narrow) drawLegend(v, M, G);
    return v;
  }

  // ---------------------------------------------------------------- the ring
  function drawRing(v, M, G, { road, marks, badges, words }) {
    const W = G.W, Lp = loop(W);
    const stepLen = (2 * Math.PI * W.R) / 7;
    const pad = (G.br + (G.narrow ? 4 : 7)) / stepLen;
    const arcOf = (k) => (m = 0) => Lp.pts(k - 1 + pad - m / stepLen, k - pad + m / stepLen, 0, 32);
    const tones = {
      tumor: F.mix(F.ramp('cancer').wash, F.ramp('cancer').body, 0.46),
      node: F.mix(F.ramp('lymph').wash, F.ramp('lymph').body, 0.64),
      blood: F.mix(F.ramp('rbc').wash, F.ramp('rbc').body, 0.4),
    };
    const placeAt = (pos) => { const u = ((pos % 7) + 7) % 7; return u >= 1 && u < 2.5 ? 'node' : u >= 2.5 && u < 3.5 ? 'blood' : 'tumor'; };
    // a link in its place colours, split where the place changes (ground: the step's name is beside it)
    const drawLink = (p, k, w, opacity = 1) => {
      const p0 = k - 1 + pad, p1 = k - pad, cuts = [p0, ...[1, 2.5, 3.5].filter((b) => b > p0 && b < p1), p1];
      for (let i = 0; i < cuts.length - 1; i++) {
        F.el('path', { d: F.polyD(Lp.pts(cuts[i], cuts[i + 1], 0, 16)), fill: 'none', stroke: tones[placeAt((cuts[i] + cuts[i + 1]) / 2)], 'stroke-width': w, opacity, class: 'fk-ground', 'data-fk-ground': '' }, p);
      }
    };
    const chevron = (p, k, color) => {
      const hh = G.narrow ? 4.2 : G.name === 'tablet' ? 6.4 : 7.2, [mx, my] = Lp.at(k - 0.5), dir = Lp.ang(k - 0.5) + 90, tip = F.polar(mx, my, hh * 0.7, dir);
      F.el('path', { d: F.polyD([F.polar(tip[0], tip[1], hh * 1.6, dir + 142), tip, F.polar(tip[0], tip[1], hh * 1.6, dir - 142)]), fill: 'none', stroke: color, 'stroke-width': G.narrow ? 1.8 : 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
    };
    for (const lk of M.links) {
      const { k, b, skipped, kind } = lk;
      const op = skipped ? 0.32 : 1;
      if (b === 'ok') drawLink(road, k, G.road, op); else if (b === 'weak') drawLink(road, k, G.neck, op);
      if (kind) {
        const q = piece(v.pieceL, arcOf(k), { kind, w: G.road, neck: G.neck });
        if (kind === 'frame') { if (b === 'ok') drawLink(q.grp, k, G.road, op); else if (b === 'weak') drawLink(q.grp, k, G.neck, op); }
        const rec = { k, grp: q.grp, paths: q.paths, ids: lk.acting, kind };
        v.pieces.push(rec);
        v.pieceAt.set(k, lk.acting);
        const nm = lk.groups.map((gp) => gp.names.join(' and ')).join('; ');
        const here = lk.groups.map((gp) => (gp.names.length > 1 || lk.groups.length > 1 ? `${gp.names.join(' and ')}: ${gp.res}` : gp.res)).join('; ');
        const gl = `${lk.acting.length > 1 ? '' : `${HOW[lk.acting[0]] || tile(lk.acting[0]).subtitle}. `}On step ${k}, ${STEPS[k - 1].short}: ${here}.`;
        names.add(q.top, { kind: `piece${k}`, name: nm, gloss: gl, fill: ROLE.drug.text, label: `${nm} on step ${k}` });
      }
      const whole = b !== 'broken' || kind === 'bridge' || kind === 'neck';
      if (whole && !skipped) chevron(marks, k, kind === 'bridge' || kind === 'neck' ? ROLE.drug.line : INK.type2);
      if (lk.n === 'broken') {
        const pos = k - 1 + pad + (G.narrow ? 9 : 15) / stepLen, [x, y] = Lp.at(pos);
        blockMark(marks, { x, y, dir: Lp.tan(pos), len: G.road - (G.narrow ? 2 : 6), stem: G.narrow ? 7 : 11, w: G.narrow ? 2.6 : 3.2 });
      }
    }
    // ready-made killers join at step 4: an ochre spur into badge 4, and a CAR T cell on it
    if (M.eng) {
      const a = Lp.ang(3), [bx, by] = Lp.at(3);
      const [x0, y0] = F.polar(bx, by, G.br + 3, a), [x1, y1] = F.polar(bx, by, G.br + 3 + G.spur.len, a);
      const sp = spur(v.pieceL, { x0: x1, y0: y1, x1: x0, y1: y0, w: G.narrow ? 8 : 12 });
      const [cx, cy] = F.polar(bx, by, G.br + 3 + G.spur.len + G.spur.r + 3, a);
      const cell = F.g(v.pieceL);
      F.carT(cell, { x: cx, y: cy, r: G.spur.r });
      names.add(cell, { kind: 'spur', name: NAMES.spur[0], gloss: NAMES.spur[1], fill: ROLE.drug.text });
      v.spur = { paths: sp.paths, cell, at: [cx, cy] };
      if (G.spur.txt) {
        const tx0 = cx + G.spur.r + 10, sub = G.sub;
        F.text(words, tx0, cy - 2, 'Engineered killers', 'fk-name', { fill: ROLE.drug.text });
        F.lines(words, tx0, cy - 2 + lineStep(sub, 'fk-name'), G.spur.txt, sub, { fill: INK.type2, lh: lineStep(sub, sub) });
      }
    }
    // anti-PD-1's lesser site: a thin ochre ring round badge 3
    const B3 = Lp.at(2);
    if (M.also) {
      F.el('circle', { cx: B3[0], cy: B3[1], r: G.br + 4.5, fill: 'none', stroke: ROLE.drug.line, 'stroke-width': 4.6 }, marks);
      F.el('circle', { cx: B3[0], cy: B3[1], r: G.br + 4.5, fill: 'none', stroke: ROLE.drug.lit, 'stroke-width': 2.4 }, marks);
    }
    // badges: tap one for the step's state
    for (const lk of M.links) {
      const k = lk.k, [x, y] = Lp.at(k - 1);
      const grp = F.g(badges, { class: 'cw-node', 'data-step': k });
      F.badge(grp, x, y, k, { fill: lk.n === 'broken' ? INK.type : lk.skipped ? INK.type3 : INK.type2, r: G.br });
      names.add(grp, { kind: `step${k}`, name: `Step ${k} · ${STEPS[k - 1].short}`, gloss: stepGloss(M, lk), fill: INK.type, label: `Step ${k}, ${STEPS[k - 1].short}` });
    }
    // words: each step's name outside its own stretch, its state ("Infiltration · weak") and its treatments
    // under it, each with what it did there
    const blocks = [], sub = G.sub;
    for (const lk of M.links) {
      const k = lk.k;
      const a = G.ang[k] ?? Lp.ang(k - 0.5);
      const ls = [];
      const nm = STEPS[k - 1].short, nmFill = lk.skipped ? INK.type3 : lk.n === 'ok' || lk.n === 'replaced' ? INK.type2 : INK.type;
      const state = lk.n === 'broken' || lk.n === 'weak' ? lk.n : null;
      if (G.narrow) {
        ls.push([nm, 'fk-gloss c12-strong', nmFill]);
        if (state) ls.push([state, 'fk-gloss', ROLE.brake.text]);
      } else {
        // the state on the name's line; on two lines where that line is too wide
        if (state) ls.push({ parts: [[nm, 'fk-name', nmFill], [' · ', sub, INK.type3], [state, sub, ROLE.brake.text]], cls: 'fk-name', alt: [[nm, 'fk-name', nmFill], [state, sub, ROLE.brake.text]] });
        else ls.push([nm, 'fk-name', nmFill]);
        for (const gp of lk.groups) {
          const joined = gp.names.join(' + ');
          if (gp.names.length > 1 && joined.length <= 24) ls.push([joined, 'fk-name', ROLE.drug.text]);
          else for (const q of gp.names) ls.push([q, 'fk-name', ROLE.drug.text]);
          ls.push([gp.res, sub, INK.type2]);
        }
        if (k === 3 && M.also) ls.push(['anti-PD-1 helps a little', sub, ROLE.drug.text]);
      }
      const bg = F.g(words);
      block(bg, F.polar(W.cx, W.cy, G.lab, a), a, ls);
      blocks.push(bg);
    }
    // the places, outside the road by their badges, nudged along the ring clear of the steps' words
    if (G.place) {
      const boxes = blocks.map((b) => b.getBBox()).filter((b) => b.width);
      const hits = (b) => boxes.some((q) => b.x < q.x + q.width + 4 && b.x + b.width + 4 > q.x && b.y < q.y + q.height + 3 && b.y + b.height + 3 > q.y);
      for (const [key, str] of [['node', 'Lymph node'], ['blood', 'Blood'], ['tumor', 'Tumor']]) {
        const [a0, r, anchor, split] = G.place[key];
        const fill = tx(key === 'node' ? 'lymph' : key === 'blood' ? 'rbc' : 'cancer');
        for (const da of [0, -5, 5, -10, 10, -15]) {
          const [x, y] = F.polar(W.cx, W.cy, r, a0 + da);
          const t = split ? F.lines(words, x, y - 4, str.toUpperCase().split(' '), 'fk-caps', { anchor, fill, lh: 15 }) : F.caps(words, x, y + 4, str, { anchor, fill });
          if (!hits(t.getBBox())) break;
          t.remove();
        }
      }
    }
  }

  /** a block of lines beside the ring at point (x, y), angle a (deg), set outward in one aligned column.
   *  A line is [str, cls, fill] (too wide for the plate, it breaks at a space) or { parts, cls, alt }
   *  (tspans; too wide, it is set as the lines in alt) */
  function block(p, [x, y], a, ls0) {
    const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    const Wd = E.L.w, room = anchor === 'start' ? Wd - 24 - x : anchor === 'end' ? x - 24 : 2 * Math.min(x - 10, Wd - 10 - x);
    const ls = [];
    for (const L of ls0) {
      if (!Array.isArray(L)) {
        if (measure(L.parts, L.cls) <= room || !L.alt) ls.push({ parts: L.parts, cls: L.cls });
        else for (const [s0, c0, f0] of L.alt) ls.push({ parts: s0, cls: c0, fill: f0 });
        continue;
      }
      const [str, cls, fill] = L;
      if (!str.includes(' ') || measure(str, cls) <= room) { ls.push({ parts: str, cls, fill }); continue; }
      const wd = str.split(' ');
      let i = wd.length - 1;
      while (i > 1 && measure(wd.slice(0, i).join(' '), cls) > room) i--;
      ls.push({ parts: wd.slice(0, i).join(' '), cls, fill }, { parts: wd.slice(i).join(' '), cls, fill });
    }
    const steps = ls.map((l, i) => (i === 0 ? 0 : lineStep(l.cls, ls[i - 1].cls)));
    const span = steps.reduce((q, d) => q + d, 0);
    let y0;
    if (anchor === 'middle') y0 = s < 0 ? y - span - 2 : y + 11;
    else if (s < -0.75) y0 = y - span + 4;
    else if (s > 0.75) y0 = y + 8;
    else y0 = y - span / 2 + 5;
    // each line keeps clear of the ring (its road and any frame on it) where the ring bulges past the point
    const W = E.G.W, rOut = W.R + E.G.road / 2 + (E.G.narrow ? 5 : 11);
    const clearX = (yy) => {
      if (anchor === 'middle') return x;
      const dy = Math.min(Math.abs(yy - 11 - W.cy), Math.abs(yy + 3 - W.cy));
      const half = dy < rOut ? Math.sqrt(rOut * rOut - dy * dy) : 0;
      return anchor === 'start' ? Math.max(x, W.cx + half) : Math.min(x, W.cx - half);
    };
    // one column: every line at the x that clears the ring for all of them
    let yy = y0;
    const ys = steps.map((d) => (yy += d));
    const xs = ys.map(clearX);
    const xu = anchor === 'start' ? Math.max(...xs) : anchor === 'end' ? Math.min(...xs) : x;
    ls.forEach((l, i) => F.text(p, xu, ys[i], l.parts, l.cls, { anchor, fill: l.fill }));
  }

  function stepGloss(M, lk) {
    const word = { ok: 'Working', weak: 'Weak', broken: 'Broken' };
    const out = [`${STEPS[lk.k - 1].where}.`];
    if (lk.skipped) out.push('Not needed: engineered killers join at step 4.');
    else if (lk.replaced) out.push('Done by the engineered receptor, with no MHC.');
    else {
      const fixers = lk.groups.filter((g) => /repair|part-way/.test(g.res)).flatMap((g) => g.names);
      if (!fixers.length) out.push(`${word[lk.b]} in this tumor${lk.kind ? '; the treatment here adds nothing' : ''}.`);
      else out.push(`${word[lk.b]} in this tumor; ${lk.n === 'ok' ? 'repaired' : 'repaired part-way'} by ${fixers.join(' and ')}.`);
    }
    if (lk.k === 3 && M.also) out.push('Anti-PD-1 also helps a little here.');
    return out.join(' ');
  }

  /** phones, under the ring: one row per treatment (its piece, its name and what it did, on one line where it
   *  fits), then the key of the scene's marks and the tumor's heading. Returns the baseline of the scene
   *  label's last line: the scene follows them, so no blank band opens between the key and the scene. */
  function phoneBand(v, M, G, words) {
    const x = G.key.x, wd = E.L.w - 2 * x, tx0 = x + 28;
    let y = G.key.y;
    const rows = [];
    for (const id of M.picked) {
      const t = tile(id);
      if (id === 'engineered') { rows.push({ kind: 'bridge', name: t.label, res: 'join at 4: no priming, no MHC' }); continue; }
      const on = M.links.filter((lk) => lk.acting.includes(id));
      // what it did, step by step, the steps with the same result named together ("nothing to repair at 4 and 5")
      const by = new Map();
      for (const lk of on) {
        const gp = lk.groups.find((q) => q.ids.includes(id)), r = gp ? gp.res : '';
        const key = r === 'repairs it' || r === 'repair it' ? 'fix' : r === 'part-way' ? 'part' : r === 'nothing to repair' ? 'none' : 'nil';
        by.set(key, [...(by.get(key) || []), lk.k]);
      }
      const ks = (a) => a.join(' and ');
      const parts = [...by].map(([key, a]) => (key === 'fix' ? `repairs ${ks(a)}` : key === 'part' ? `${ks(a)} part-way` : key === 'none' ? `nothing to repair at ${ks(a)}` : `adds nothing at ${ks(a)}`));
      if (id === 'anti-pd1' && M.also) parts.push('helps 3 a little');
      const kind = on.some((lk) => lk.kind === 'bridge') ? 'bridge' : on.some((lk) => lk.kind === 'neck') ? 'neck' : 'frame';
      rows.push({ kind, name: t.label, res: parts.join('; ') });
    }
    if (!rows.length) { F.text(words, x, y, 'No treatment chosen', 'fk-gloss', { fill: INK.type3 }); y += 20; }
    for (const r of rows) {
      keyGlyph(F.g(words), r.kind, x - 2, y - 4.5, 0.9);
      const one = [[r.name, 'fk-gloss c12-strong', ROLE.drug.text], [`: ${r.res}`, 'fk-gloss', INK.type2]];
      if (measure(one, 'fk-gloss') <= wd - 28) { F.text(words, tx0, y, one, 'fk-gloss'); y += 21; continue; }
      F.text(words, tx0, y, r.name, 'fk-gloss c12-strong', { fill: ROLE.drug.text });
      F.text(words, tx0, y + 16, r.res, 'fk-gloss', { fill: INK.type2 });
      y += 37;
    }
    // the scene's heading and the key of its marks go with the scene (they glide with it)
    const lay = F.g(v.hub, { class: 'c12-labels' });
    const { hub: items } = keyItems(M, false);
    if (items.length) {
      y += 4;
      let xx = x;
      for (const [kind, str] of items) {
        const w = 26 + measure(str, 'fk-gloss');
        if (xx > x && xx + w > x + wd) { xx = x; y += 21; }
        keyGlyph(lay, kind, xx - 2, y - 4.5, 0.9);
        F.text(lay, xx + 24, y, str, 'fk-gloss', { fill: INK.type2 });
        xx += w + 14;
      }
      y += 21;
    }
    y += 6;
    y = tumorHead(lay, M, x, y, wd, 'fk-gloss');
    // the hub's own label, over the scene (drawHub sets it from the scene's centre)
    const H = M.hub, L = H.label;
    const g = H.car && H.kill === 2 && L.gloss.length > 1 ? 1 : L.gloss.length;
    return y + 24 + (g ? 16 * g + 1 : 0);
  }

  /** the tumor's heading: "TUMOR  Excluded · stroma keeps the T cells at its edge", on one line where it fits
   *  in width wd, else the fault on the line below. (x, y): the first baseline; returns the last */
  function tumorHead(p, M, x, y, wd, sub) {
    const P = PROFILE[M.pid];
    const head = [['TUMOR', 'fk-caps', INK.type2], [' ', sub], [P.short, 'fk-name', tx('cancer')]];
    const one = [...head, [' · ', sub, INK.type3], [P.fault, sub, INK.type2]];
    if (measure(one, sub) <= wd) { F.text(p, x, y, one, sub); return y; }
    F.text(p, x, y, head, sub);
    F.text(p, x, y + lineStep(sub, 'fk-name'), P.fault, sub, { fill: INK.type2 });
    return y + lineStep(sub, 'fk-name');
  }

  /** desktop and tablet: the tumor's heading, and the key of every mark the state draws */
  function drawLegend(v, M, G) {
    const lay = F.g(v.read, { class: 'c12-labels' }), sub = G.sub;
    const P = PROFILE[M.pid];
    const Hd = G.head;
    if (Hd.mode === 'panel') {
      F.caps(lay, Hd.x, Hd.y, 'Tumor', { fill: INK.type2 });
      F.text(lay, Hd.x, Hd.y + 22, P.short, 'fk-name', { fill: tx('cancer') });
      F.text(lay, Hd.x, Hd.y + 22 + lineStep(sub, 'fk-name'), P.fault, sub, { fill: INK.type2 });
    } else tumorHead(lay, M, Hd.x, Hd.y, Hd.w, sub);
    // the key: the ring's pieces in one column, the scene's signals in the other
    const K = G.key, { ring, hub } = keyItems(M, true);
    const cols = [ring, hub].filter((c) => c.length);
    if (!cols.length) return;
    let y = v.keyY;
    if (K.caps) { F.caps(lay, K.x, y, 'Key', { fill: INK.type2 }); y += 26; }
    const pitch = sub === 'fk-body' ? 25 : 22, off = 28, gap = 14;
    const colW = cols.map((c) => Math.max(...c.map(([, str]) => off + measure(str, sub))));
    const two = cols.length === 2 && colW[0] + gap + colW[1] <= K.w;
    const grid = two || cols.length === 1 ? cols : [cols.flat()];
    const xs = [K.x, K.x + Math.max(colW[0] + gap, two ? K.w / 2 : 0)];
    if (two && xs[1] + colW[1] > K.x + K.w) xs[1] = K.x + colW[0] + gap;
    grid.forEach((c, j) => c.forEach(([kind, str], i) => {
      const xx = xs[j], yy = y + i * pitch;
      keyGlyph(lay, kind, xx, yy - (sub === 'fk-body' ? 5 : 4.5), 1);
      F.text(lay, xx + off, yy, str, sub, { fill: INK.type2 });
    }));
  }

  // ---------------------------------------------------------------- the hub: the tumor
  function drawHub(v, M, G) {
    const H = M.hub, { cx, cy, k } = G.hub;
    const B = H.pid === 'B';
    const rc = (B ? 36 : 44) * k, dcen = (B ? 48 : 60) * k, tr = (B ? 21 : 24) * k, gap = (B ? 18 : 20) * k;
    const A = [90, 210, 330], Z = B ? [30, 150] : [15, 165];
    const pk = Math.max(0.85, k);
    const ground = F.g(v.hub), cellsL = F.g(v.hub), pins = F.g(v.hub), chipsL = F.g(v.hub), labs = F.g(v.hub, { class: 'c12-labels' });
    const nm = (p, key, extra = {}) => {
      const w = F.g(p);
      names.add(w, { kind: extra.kind || key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra.fill || INK.type, ...(extra.pad != null ? { pad: extra.pad } : {}) });
      return w;
    };
    // the tumor's ground
    F.el('circle', { cx, cy, r: (B ? 174 : 180) * k, fill: F.mix(F.ramp('cancer').wash, INK.plate, 0.72), class: 'fk-ground', 'data-fk-ground': '' }, ground);
    // B: the stroma, a band of fibroblasts and collagen round the nest (opened at 330° by the gate openers)
    const band = { r0: 98 * k, r1: 158 * k, held: 134 * k };
    if (B) {
      const sw = nm(ground, 'stroma', { fill: INK.type2 });
      const ecm = F.ramp('ecm');
      const ringD = (r0, r1) => `${F.circleD(cx, cy, r1)}${F.circleD(cx, cy, r0)}`;
      F.el('path', { d: ringD(band.r0, band.r1), 'fill-rule': 'evenodd', fill: F.mix(ecm.wash, INK.plate, 0.1), class: 'fk-ground', 'data-fk-ground': '' }, sw);
      const col = F.mix(ecm.rim, INK.type, 0.08);
      const open = H.wall === 'open';
      for (let i = 0; i < 4; i++) {
        const r = band.r0 + 8 * k + (i * (band.r1 - band.r0 - 16 * k)) / 3;
        const o = { cx, cy, amp: 1.5 * Math.min(1.2, k), waves: 17 + i * 2, ph: i * 1.7, color: col, w: Math.max(1.3, 1.6 * k) };
        if (open) wallArc(sw, { ...o, r, a0: 330 + 24, a1: 330 + 360 - 24 }); else wallRing(sw, { ...o, R: () => r });
      }
      for (const a of [270, 30, 150]) {
        const [x, y] = F.polar(cx, cy, band.held, a);
        const fw = nm(cellsL, 'fibroblast', { fill: tx('fibroblast') });
        F.fibroblast(fw, { x, y, len: 46 * k, w: 10 * k, ang: a + 90, emph: 'context' });
      }
      // its name, at its outer edge low on the left: in the gap before the road, or on phones beside the
      // scene with a leader
      const sfill = F.mix(tx('ecm'), INK.type, 0.25);
      if (G.narrow) {
        const [ex, ey] = F.polar(cx, cy, band.r1 + 1, 140), lx = 16, ly = cy + 155 * k;
        F.text(labs, lx, ly, 'Stroma', 'fk-gloss c12-strong', { fill: sfill });
        F.leader(labs, [[lx + measure('Stroma', 'fk-gloss c12-strong') + 4, ly - 4], [ex, ey]]);
      } else {
        const rIn = G.W.R - G.road / 2 - 6, [lx, ly] = F.polar(cx, cy, (band.r1 + rIn) / 2, 124);
        F.text(labs, lx, ly + 5, 'Stroma', 'fk-name', { anchor: 'middle', fill: sfill });
      }
    }
    const tCellOf = (p, who, o) => (who === 'c' ? F.carT(p, { ...o, car: o.carAng }) : F.killerT(p, o));
    const capPd1 = (t, a, emph = 1, at = null) => {
      for (const da of at || [a - 64, a + 64]) {
        const [px, py, nn] = t.edge(da, 0);
        const pw = nm(pins, 'pd1', { fill: tx('cd8'), pad: 3 });
        F.pd1Pin(pw, { x: px, y: py, ang: nn, len: 4 * pk, r: 2.6 * pk });
        if (H.pd1) {
          const [hx, hy] = F.polar(px, py, 4 * pk + 2.6 * pk + 5.5 * pk, nn);
          const yw = nm(pins, 'drug', { fill: ROLE.drug.text, pad: 4 });
          F.yPin(yw, { x: hx, y: hy, ang: nn, size: 8 * pk });
          if (emph < 1) yw.setAttribute('opacity', emph);
          v.ys.push({ grp: yw, a: nn });
        }
      }
    };
    const T = [];
    A.forEach((a, i) => {
      const s = H.slots[i];
      const [x, y] = F.polar(cx, cy, dcen, a);
      const cw = nm(cellsL, s.dies ? 'dying' : H.mhc ? 'cancer' : 'hider', { fill: tx('cancer') });
      const cc = F.cancerCell(cw, { x, y, r: rc, seed: 21 + i * 3, state: s.dies ? 'apoptotic' : 'alive', mhc: 0 });
      if (!s.dies) {
        // its surface on the side away from its neighbours: MHC class I (none on a hidden cell), the surface
        // protein engineered killers bind (always there: faint until they are given), and PD-L1, free in the
        // gap towards its neighbour wherever no T cell is reading it (a reading T cell meets it in the contact)
        const mh = H.mhc ? [-100, -50, 50, 100] : [];
        mh.forEach((d, j) => { const [px, py, n] = cc.edge(a + d, 0); const w = nm(pins, j % 2 ? 'mhcSelf' : 'mhc', { fill: INK.type2, pad: 3 }); F.mhcPin(w, { x: px, y: py, ang: n, len: 5.5 * pk, r: 3 * pk, role: j % 2 ? 'pep' : 'hot' }); });
        [-75, 75].forEach((d) => {
          const [px, py, n] = cc.edge(a + d, 0);
          const w = nm(pins, 'antigen', { fill: INK.type2, pad: 3 });
          F.antigenPin(w, { x: px, y: py, ang: n, len: 5.5 * pk, r: 3.3 * pk });
          if (!H.eng) w.setAttribute('opacity', F.EMPH.context);
        });
        if (!(s.docked && s.minus)) {
          const [px, py, n] = cc.edge(a + 125, 0);
          const w = nm(pins, 'pdl1', { fill: ROLE.pdl1.text, pad: 3 });
          F.pdl1Pin(w, { x: px, y: py, ang: n, len: 6 * pk, r: 2.8 * pk });
        }
      }
      if (!s.who) return;
      const docked = s.docked;
      const rr = docked ? dcen + rc + gap + tr : B ? band.held : null;
      if (rr == null) return;
      const [tx0, ty0] = F.polar(cx, cy, rr, a);
      const key = s.who === 'c' ? 'car' : s.held ? 'held' : s.reads || !docked ? 'tcell' : 'blind';
      const tw = nm(cellsL, key, { fill: tx('cd8') });
      const t = tCellOf(tw, s.who, { x: tx0, y: ty0, r: tr, carAng: [a + 95, a - 95, a + 125, a - 125] });
      T.push(t);
      const u = [Math.cos(a * D2R), Math.sin(a * D2R)];
      if (docked && !s.dies) {
        // the recognition contact and the brake: each pair meets in the gap
        const pair = (d) => {
          const c0 = cc.edge(a + Math.asin(d / rc) / D2R, 0), t0 = t.edge(a + 180 - Math.asin(d / tr) / D2R, 0);
          return { c0, t0, g: (t0[0] - c0[0]) * u[0] + (t0[1] - c0[1]) * u[1] };
        };
        const R = pair(-8.5 * k), Bk = pair(8.5 * k);
        if (s.who === 'c') {
          const size = 7.6 * k, r = 3.5 * k, len = Math.max(2, R.g - 1.05 * size - 2 * r);
          const aw = nm(pins, 'antigen', { fill: INK.type2, pad: 2 });
          const ap = F.antigenPin(aw, { x: R.c0[0], y: R.c0[1], ang: a, len, r });
          const crw = nm(pins, 'carRec', { fill: ROLE.drug.text, pad: 2 });
          F.carPin(crw, { x: R.t0[0], y: R.t0[1], ang: a + 180, size });
          F.recognition(pins, { x: ap.tip[0], y: ap.tip[1], r: 8.5 * k, chip: false, lw: 1.3 });
        } else {
          const cup = 4 * k, r = 3.1 * k, tl0 = 5 * k, len = Math.max(2, R.g - tl0 - cup - 2 * r + 1.5);
          if (s.reads) {
            const mw = nm(pins, 'mhc', { fill: INK.type2, pad: 2 });
            const mp = F.mhcPin(mw, { x: R.c0[0], y: R.c0[1], ang: a, len, r, role: 'hot' });
            F.recognition(pins, { x: mp.head[0], y: mp.head[1], r: 8.5 * k, chip: false, lw: 1.3 });
          }
          const trw = nm(pins, 'tcr', { fill: tx('cd8'), pad: 2 });
          F.tcrPin(trw, { x: R.t0[0], y: R.t0[1], ang: a + 180, len: tl0, cup });
        }
        if (s.minus) {
          const r = 3 * k, pl = 6 * k, lp = Math.max(3, (Bk.g - pl - r - 2.78 * r) / 0.36);
          const lw = nm(pins, 'pdl1', { fill: ROLE.pdl1.text, pad: 2 });
          F.pdl1Pin(lw, { x: Bk.c0[0], y: Bk.c0[1], ang: a, len: Math.min(lp, 9 * k), r });
          if (s.minus === 'on') { const pw = nm(pins, 'pd1', { fill: tx('cd8'), pad: 2 }); F.pd1Pin(pw, { x: Bk.t0[0], y: Bk.t0[1], ang: a + 180, len: pl, r }); }
        }
      }
      capPd1(t, a);
      // its signals, on its far side: + recognition, − the brake
      if (docked) {
        const cr = Math.max(6.2, 6.6 * k), far = tr + cr + 3;
        const [px, py] = F.polar(tx0, ty0, far, a - 24), [mx, my] = F.polar(tx0, ty0, far, a + 24);
        const pw = nm(chipsL, s.plus === 'on' ? 'plus' : 'plusOff', { fill: ROLE.go.text, pad: 2 });
        F.chip(pw, { x: px, y: py, r: cr, sign: 1, state: s.plus });
        if (s.minus) { const mw = nm(chipsL, s.minus === 'on' ? 'minus' : 'minusOff', { fill: ROLE.brake.text, pad: 2 }); F.chip(mw, { x: mx, y: my, r: cr, sign: -1, state: s.minus }); }
      }
    });
    // the free corners: an idle dendritic cell (C), loose drug (C), a blind T cell (D), spare CAR T cells (A, B)
    const cornerR = B ? band.held : 115 * k;
    const cornerYs = (z) => (z > 90 ? [250, 190] : [290, 350]);   // a corner cell's PD-1 points up, clear of its label
    if (H.dc) {
      const [x, y] = F.polar(cx, cy, cornerR, Z[1]);
      const w = nm(cellsL, { immature: 'dc', weak: 'dcWeak', mature: 'dcOn' }[H.dc], { fill: tx('dc') });
      const r = 22 * k;
      const dc = F.dendritic(w, { x, y, r, arms: 5, seed: 2, state: H.dc === 'mature' ? 'mature' : 'immature', emph: H.n === 0 ? 'subject' : 'context' });
      // its alert is B7, the co-stimulation it shows: none when idle, two pins when weakly alerted, one
      // between every pair of processes when alerted (the kit's pins: true adds MHC II, which here would
      // read as the cancer cells' MHC class I)
      const tips = dc.at.tips.map(([tx1, ty1]) => Math.atan2(ty1 - y, tx1 - x) / D2R);
      const gaps = H.dc === 'mature' ? tips : H.dc === 'weak' ? [tips[1], tips[3]] : [];
      for (const t0 of gaps) {
        const [px, py, n] = dc.edge(t0 + 180 / tips.length, 0.4);
        const bw = nm(pins, 'b7', { fill: tx('dc'), pad: 3 });
        F.b7Pin(bw, { x: px, y: py, ang: n, len: Math.max(4, r * 0.24), r: Math.max(2.2, r * 0.13) });
      }
    }
    if (H.loose) {
      [[90, 150, 200], [210, 146, -40], [330, 146, 70]].forEach(([a, r, rot]) => {
        const [x, y] = F.polar(cx, cy, r * k, a);
        const yw = nm(pins, 'loose', { fill: ROLE.drug.text, pad: 4 });
        F.yPin(yw, { x, y, ang: rot, size: 10 * pk });
      });
    }
    if (H.bystander) {
      const [x, y] = F.polar(cx, cy, cornerR, Z[0]);
      const w = nm(cellsL, 'blind', { fill: tx('cd8') });
      const t = F.killerT(w, { x, y, r: tr * 0.92, emph: 'context' });
      capPd1(t, Z[0], 0.6, cornerYs(Z[0]));
      const cw = nm(chipsL, 'plusOff', { fill: ROLE.go.text, pad: 2 });
      F.chip(cw, { x: x - tr - 8 * k, y: y - 2, r: Math.max(6.2, 6.4 * k), sign: 1, state: 'off' });
    }
    if (H.spares) {
      for (const z of Z) {
        const [x, y] = F.polar(cx, cy, cornerR, z);
        const w = nm(cellsL, 'car', { fill: tx('cd8') });
        const t = F.carT(w, { x, y, r: tr * 0.92, emph: H.kill === 2 && H.n === 3 ? 'context' : 'subject' });
        capPd1(t, z, 1, B ? null : cornerYs(z));
        if (!H.pd1 && H.pid === 'A') { const mw = nm(chipsL, 'minus', { fill: ROLE.brake.text, pad: 2 }); F.chip(mw, { x: x + (z === 30 ? 1 : -1) * (tr + 8 * k), y: y + 6, r: Math.max(6.2, 6.4 * k), sign: -1, state: 'on' }); }
      }
    }
    // words: one label over the hub, and a second by a bystander in a free corner
    const L = H.label;
    // phones: a CAR T cell's second line goes when the picture shows it (Ys on every cell, three deaths)
    const gloss = G.narrow && H.car && H.kill === 2 && L.gloss.length > 1 ? L.gloss.slice(0, 1) : L.gloss;
    const sub = G.sub;
    const lines = [[L.name, 'fk-name', L.fill], ...gloss.map((g) => [g, sub, INK.type2])];
    const steps = lines.map(([, cls], i) => (i ? lineStep(cls, lines[i - 1][1]) : 0));
    const span = steps.reduce((q, d) => q + d, 0);
    const last = G.narrow ? cy - 172 * k : cy - (B ? 166 : 128) * k;
    let yy = last - span;
    lines.forEach(([s, cls, fill], i) => { yy += steps[i]; F.text(labs, cx, yy, s, cls, { anchor: 'middle', fill }); });
    if (H.second) {
      // under its cell, between the plate's (or the ring's) edge and the bottom cancer cell; a line too
      // wide for that span breaks at a space
      const S2 = H.second, [x, y] = F.polar(cx, cy, cornerR, S2.at), left = S2.at > 90;
      const y0 = y + 30 * k + 16;
      const W = G.W, rIn = W.R - G.road / 2 - 6;
      const edgeX = (yy) => (G.narrow ? (left ? 12 : E.L.w - 12) : W.cx + (left ? -1 : 1) * Math.sqrt(Math.max(0, rIn * rIn - (yy - W.cy) ** 2)));
      const cellX = cx + (left ? -1 : 1) * (rc + 6);
      const width = measure;
      const ls0 = [[S2.name, 'fk-name', S2.fill], ...S2.gloss.map((g) => [g, sub, INK.type2])];
      let y2 = y0;
      ls0.forEach(([s, cls, fill]) => {
        const span = () => { const a = edgeX(y2), b = cellX; return [Math.min(a, b), Math.max(a, b)]; };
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
  }

  // ---------------------------------------------------------------- the readouts
  /** the side-effect tray's rows: each row's name over its tiles and inside one zone, from the row's first
   *  tile rightwards to each later zone it reaches, on two lines where one is too wide; hh: the tray's height
   *  (phones keep room for three rows, so the tray keeps its size) */
  function trayPlan(M, G, se) {
    const cols = 12, step = se.w / cols, cell = Math.min(15, step - 5);
    const rowH = G.narrow ? 30 : 36, tileDy = G.narrow ? 23 : 27;
    const zoneX = (z) => se.x + z * 4 * step;
    const fitIn = (ls, r, x0) => {
      const w = Math.max(...ls.map((s) => measure(s, 'fk-gloss')));
      for (let z = Math.floor(r.n0 / 4); z <= Math.floor((r.n0 + r.n - 1) / 4); z++) {
        const x = Math.max(x0, zoneX(z) + 4);
        if (x + w <= zoneX(z + 1) - 3) return x;
      }
      return null;
    };
    const plan = M.rows.map((r) => {
      const x0 = se.x + r.n0 * step + (step - cell) / 2;
      let ls = [r.label], x = fitIn(ls, r, x0);
      if (x == null && r.label.includes(' ')) {
        const wd = r.label.split(' '), i = Math.ceil(wd.length / 2);
        ls = [wd.slice(0, i).join(' '), wd.slice(i).join(' ')];
        x = fitIn(ls, r, x0);
      }
      return { r, ls, x: x ?? x0 };
    });
    const extra = plan.map((q) => 16 * (q.ls.length - 1));
    let hh = Math.max(1, M.rows.length) * rowH + extra.reduce((q, d) => q + d, 0) + 6;
    if (G.narrow) hh = Math.max(hh, 3 * rowH + 6);
    return { plan, extra, hh, step, cell, rowH, tileDy };
  }

  function drawReadouts(v, M, G) {
    const R = G.read, p = v.read, ev = M.ev;
    let ctl, se;
    if (R.mode === 'side') { ctl = { x: R.x, y: R.y, w: R.w }; se = { x: R.x, y: R.y + 178, w: R.w }; }
    else if (R.mode === 'below') { ctl = { x: R.cols[0][0], y: R.y, w: R.cols[0][1] }; se = { x: R.cols[1][0], y: R.y, w: R.cols[1][1] }; }
    else { ctl = { x: R.x, y: R.y, w: R.w }; se = { x: R.x, y: R.y + 78, w: R.w }; }
    // tumor control: the status line (not on phones: it is in the ring), then the bar
    F.caps(p, ctl.x, ctl.y, 'Tumor control · model', { fill: INK.type2 });
    let by = ctl.y + 20;
    if (R.mode !== 'stack') {
      verdictDisc(p, ctl.x + 12, ctl.y + 30, M.status.kind, 12);
      const narrowCol = R.mode === 'below';
      const [a, b] = M.status.text.split(': ');
      const fill = M.status.kind === 'no' ? ROLE.brake.text : INK.type;
      if (narrowCol && b) { F.text(p, ctl.x + 32, ctl.y + 36, `${a}:`, 'fk-head', { fill }); F.text(p, ctl.x + 32, ctl.y + 56, b, 'fk-head', { fill }); by = ctl.y + 74; }
      else { F.text(p, ctl.x + 32, ctl.y + 36, M.status.text, 'fk-head', { fill }); by = ctl.y + 58; }
    }
    const names3 = G.zones;
    v.bar = F.bar(p, { x: ctl.x, y: by, w: ctl.w, h: 14, zones: [{ to: 0.4, name: names3[0] }, { to: 0.7, name: names3[1] }, { to: 1, name: names3[2] }], level: ev.control, role: 'ink' });
    v.bar.set(ev.control);
    // side effects: one row of tiles per treatment, end to end over three zones, each row's name over its
    // tiles and inside one zone, on two lines where one is too wide (the zones are ground)
    F.caps(p, se.x, se.y, 'Side effects', { fill: INK.type2 });
    verdictDisc(p, se.x + se.w - 10, se.y - 4, SIDE[ev.sideTier].kind, 9);
    const { plan, extra, hh, step, cell, rowH, tileDy } = trayPlan(M, G, se);
    const y0 = se.y + 12;
    const tints = ['#e3e9ef', '#d6e0ea', '#c8d5e3'];
    const zones = [['manageable', 0, 4], ['substantial', 4, 8], ['too much', 8, 12]];
    zones.forEach(([zn, a, b], i) => {
      F.el('rect', { x: se.x + a * step + (i ? 1 : 0), y: y0, width: (b - a) * step - (i ? 1 : 0), height: hh, fill: tints[i], class: 'fk-ground', 'data-fk-ground': '' }, p);
      const on = ['manageable', 'substantial', 'too-much'][i] === ev.sideTier;
      const t = F.text(p, se.x + ((a + b) / 2) * step, y0 + hh + 20, zn, 'fk-zone', { anchor: 'middle', fill: on ? INK.type : INK.type3 });
      if (on) t.classList.add('is-on');
    });
    const grey = { lit: INK.type2, sh: INK.type, line: INK.type };
    let cyy = y0;
    plan.forEach(({ r, ls, x }, i) => {
      cyy += (i ? rowH : tileDy) + extra[i];
      ls.forEach((s, j) => F.text(p, x, cyy - 13 - 16 * (ls.length - 1 - j), s, 'fk-gloss', { fill: INK.type }));
      for (let j = 0; j < r.n; j++) F.tile(p, se.x + (r.n0 + j) * step + step / 2, cyy, cell, G.narrow ? 11 : 13, 2, grey, { lw: 0 });
    });
    if (!M.rows.length) F.text(p, se.x + 8, y0 + 24, 'None chosen', 'fk-gloss', { fill: INK.type3 });
    // where the key starts: under the tray (desktop), or under the bar in the left column (tablet)
    v.keyY = R.mode === 'side' ? y0 + hh + 20 + 34 : by + 39 + 27;
    // phones: the status sits in the ring's hub (with the ring: it stays when the scene glides)
    if (R.mode === 'stack') {
      const W = G.W, [a, b] = M.status.text.split(': '), q = F.g(v.base);
      verdictDisc(q, W.cx, W.cy - 18, M.status.kind, 10);
      const fill = M.status.kind === 'no' ? ROLE.brake.text : INK.type;
      if (b) { F.text(q, W.cx, W.cy + 10, `${a}:`, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }); F.text(q, W.cx, W.cy + 28, b, 'fk-name', { anchor: 'middle', fill }); }
      else F.text(q, W.cx, W.cy + 16, a, 'fk-name', { anchor: 'middle', fill });
    }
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
