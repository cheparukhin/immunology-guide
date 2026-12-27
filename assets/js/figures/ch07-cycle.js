// ch07-cycle · Figure 7.3 "The cycle and where it breaks", on the Focus kit (assets/js/focus/).
//
// The seven-step cancer-immunity cycle (Chen & Mellman 2013) as seven round plates on a road coloured by
// place: Tumor (plum), Lymph node (lymph blue), Blood (rose). Each plate is a small scene of its step in the
// tissue where it happens. Arrows run clockwise, k → k+1 and 7 → 1. Two compositions, chosen by the panel
// look() returns:
//   Wheel-led (the overview and "Your turn", nothing broken or previewed): the wheel alone, an oval that
//             fills the stage, its arrows leading; in the hub "Cycle running" and one turn of the cycle (under
//             the wheel on a phone). The Lymph node and Blood place names carry those places' name cards.
//   Scene-led (a step, a break, a preview): the step's own plate, enlarged and labelled, so the "why" is
//             drawn where it happens, and the wheel is ch12-resistance's small locator beside it (above
//             it on tablets and phones): a lit step is a medallion with its scene, the rest number
//             badges; the places in its hub, the names round it; the status ("Cycle running", "Stalled at
//             step N: <name>") under it (a column beside it on tablets). The large wheel fades out as it
//             shrinks onto the locator, and grows back from it.
//   Tour      9 steps: Overview · 1 Release … 7 Killing · Your turn. Steps 2–8 select steps 1–7 (the
//             selected medallion is lit and ringed, the others are badges); the panel draws that step. A
//             tap or Enter on a medallion or badge jumps the tour there (one set of seven step buttons
//             answers at a time, on the wheel that shows). Reaching "Your turn" opens the tray.
//   Break     "Break this step" / "Restore" (one at a time): the step's scene shows how tumors break
//             it, a carmine ⊣ bars the road after it, "broken" tags it, the rest of the loop greys out
//             (badges, names, chevrons, and a veil over its road) and the status says where it stalled.
//             Drawn, never animated (rule F).
//   Previews  "Where Part III treatments act": seven chips in four families, display only, one at a
//             time. A site is marked the way a break is: the step's number badge turns drug brown and
//             the step is tagged "acts here" (main site) or "also acts here" (secondary site), under
//             its name, where "broken" goes. Ready-made killers (CAR-T cells, T-cell engagers) join at
//             step 4; steps 1–3 are "not needed" (greyed and veiled, as a stall greys) and step 6 "no MHC
//             needed" (drawn as the killer does it, a CAR or an engager on a surface protein); 4, 5 and 7 stay. The
//             panel shows each treatment on its target: molecular lenses for anti-PD-1, anti-CTLA-4,
//             CAR-T cells and engagers, a step's plate for radiation, vaccines and TGF-β blockers.
//   Names     each step's name sits beside its medallion, its tags on the lines under the name (on a
//             phone the tagged steps are listed under the status instead). On tablets and phones the large
//             wheel is turned a little, so no two medallions share a height and each name keeps to its
//             own node.
//   Identify  hover, tap or keyboard names any cell or molecule in the panel, the joining killer, and
//             the lymph node and the blood vessel on the large wheel's place names (F.namer).
//             Medallions are step buttons, not named entities.
// Accuracy (CONTENT.md doubts, ACCURACY.md): anti-PD-1 acts mainly at step 7 and also at step 3;
// crossing the vessel wall is drawn only at step 5; the engager gloss says most engagers need no MHC
// (tebentafusp does); captions 7–9 are amended in the draft. Captions are the draft's steps
// (content/drafts/07-escape.md), through the site stepper. Step text, therapy sites and lines, family
// names and status strings come verbatim from shared/cycle-data.js, which carries the review's
// corrections (anti-PD-1's sites, the step 4 and step 7 cards, the engager family's name).
// Motion: every state is a set of opacities (and the selected medallion's scale, and the large wheel's
// place). The stepper's steps fade from one state to the next; a break or a preview rebuilds the
// timeline and fades from what was on screen to the rebuilt state. Reduced motion lands on end states.
//
// Drawn with the kit's parts throughout; local are only the arrangement of the scenes, a loose peptide lying at
// an angle (piece) and the radiation beam. The locator is drawn as ch12-resistance draws its wheel (a kit
// request: one cycle locator for both figures).
import * as F from '../focus/index.js';
import { STEPS, FAMILIES, therapy, therapyPreview, statusOf, chapterLink, richText, plainText } from './shared/cycle-data.js';

const ID = 'ch07-cycle';
const { INK, ROLE } = F;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;
const D2R = Math.PI / 180;
const fx = F.fx;

// compact h leaves room under the named locator, its status lines and the scene for the anti-PD-1 key's
// three-line first item (the anti-PD-L1 note folds into it)
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 836 }, compact: { w: 328, h: 700 } };

const BYO = new Set(['car-t', 'bispecific']);

// ------------------------------------------------------------------ names (hover, tap, keyboard)
const NAMES = {
  dying: ['Dying cancer cell', 'It breaks apart and spills its proteins.'],
  quiet: ['Quietly dying cancer cell', 'It dies without danger signals, so nothing is alerted.'],
  neo: ['Neoantigens', 'Pieces of mutated proteins, which T cells can see as foreign.'],
  self: ['Self proteins', 'Pieces of normal proteins: nothing new to see.'],
  danger: ['Danger signals', 'Released by stressed or dying cells; they make dendritic cells mature.'],
  dc: ['Dendritic cell', 'Mature: it shows tumor peptides on MHC class I and II, and B7, its co-stimulator.'],
  dcImm: ['Immature dendritic cell', 'Not alerted, so it shows little B7. In the lymph node it makes T cells tolerant instead of activating them.'],
  node: ['Lymph node', 'Where dendritic cells meet the rare T cells that fit their antigen.'],
  tcell: ['Killer T cell', 'A CD8 T cell. Its receptor fits one peptide on MHC class I.'],
  naive: ['Naive CD8 T cell', 'Its receptor fits the antigen, but it is not yet activated.'],
  clone: ['Killer T-cell clone', 'Copies of the one T cell that matched.'],
  treg: ['Regulatory T cell', 'A suppressor cell. Here it damps priming.'],
  rbc: ['Red blood cell', 'It marks the blood.'],
  vessel: ['Blood vessel', 'It carries activated T cells from the lymph nodes to the tumor.'],
  wall: ['Vessel wall', 'Endothelial cells lining the tumor’s blood vessel.'],
  adhesion: ['Adhesion molecules', 'Proteins on the vessel wall that make passing T cells stop.'],
  chemokine: ['Chemokines', 'Small signaling proteins that make T cells stop, then guide them.'],
  collagen: ['Collagen', 'Dense fibers laid down by fibroblasts: a barrier.'],
  fibroblast: ['Cancer-associated fibroblast', 'It lays down the collagen barrier.'],
  cancer: ['Cancer cell', 'It shows its peptides, some mutated, on MHC class I.'],
  hider: ['Hiding cancer cell', 'It shows no MHC class I, so killer T cells cannot see it.'],
  killed: ['Killed cancer cell', 'It dies by apoptosis; its antigen can feed another round.'],
  granule: ['Lytic granules', 'Perforin and granzymes, released into the contact.'],
  mhc: ['MHC class I', 'It displays peptides from inside the cell.'],
  tcr: ['T-cell receptor', 'It reads a peptide held by MHC class I.'],
  pd1: ['PD-1', 'An inhibitory receptor on T cells: a brake.'],
  pdl1: ['PD-L1', 'On the cancer cell. Bound to PD-1, it brakes the T cell.'],
  drugPd1: ['Anti-PD-1 antibody', 'A drug that covers PD-1, so PD-L1 cannot bind it.'],
  ctla4: ['CTLA-4', 'A brake on activated T cells. It takes B7 away from CD28.'],
  drugCtla4: ['Anti-CTLA-4 antibody', 'It covers CTLA-4, mainly in lymph nodes. In mice it also clears regulatory T cells from tumors.'],
  b7: ['B7', 'On the dendritic cell. Bound by CD28, it gives the second signal.'],
  cd28: ['CD28', 'The T cell’s co-stimulatory receptor: the second signal, +.'],
  car: ['Chimeric antigen receptor', 'An antibody’s binding end on a T-cell signaling tail.'],
  antigen: ['Surface protein', 'A target on the cancer cell, bound directly, with no MHC.'],
  carT: ['CAR-T cell', 'A killer T cell engineered outside the body and infused.'],
  // three lines at the card's 42 characters (the review's wording, compressed)
  engager: ['T-cell engager', ['One end binds CD3 on any T cell, the other', 'a tumor surface protein: no MHC needed.', 'Tebentafusp’s T-cell receptor needs MHC.']],
  cd3: ['CD3', 'The T-cell receptor’s signaling partner.'],
  radiation: ['Radiation beam', 'It kills cancer cells, which can release antigen with danger signals.'],
  vaccine: ['Vaccine antigens', 'Chosen tumor peptides, given with an immune stimulant.'],
  tgfb: ['TGF-β', 'A cytokine that drives scarring and helps hold T cells out.'],
  tgfbDrug: ['TGF-β blocker', 'A drug that captures TGF-β or blocks its receptor. Mostly still in trials.'],
  joinCar: ['CAR-T cells', 'Ready-made killers infused into the blood. They join at step 4.'],
  joinEng: ['T-cell engager', 'Infused into the blood, it arms the T cells that reach the tumor.'],
};

// ------------------------------------------------------------------ geometry
// Two compositions per layout. W: the large wheel, alone and centred, when it leads (the overview and "Your
// turn"): an oval of round plates as large as the stage lets seven stand apart, with the one-turn sentence in its
// hub (hub.y "Cycle running", hub.turn the two lines). loc: the small wheel, a locator beside the scene, when the
// scene leads (a step, a break, a preview): centre, radius, road, medallion and badge radii; the names round it,
// with their tags under them (wide layouts) or in the status lines (the phone: tags false, small); the places in
// its hub (zones: a place's first baseline from the centre, where the default spot would meet a lit medallion);
// the joining killer's offset from step 4 and its words' offset from the killer. status: the status line under the
// locator (block: the phone's centred lines, the status, then one per tagged step); side: the status column beside
// it (the tablet). onRoad: the places' names stand on the road itself (their size, their tracking, the blood's place
// along the loop); W.turn: where the road turns from the lymph node's colour to the blood's. panel: the scene's round plate (cx, cy, R; tight: a smaller one over three notes), its labels' corners (top and low: the first
// baselines above and below), and the treatments' lens (lens: its centre and radius; pair: the two cells it looks
// into, x, the contact's height, and the T cell's and its target's radii; row: the labels' baseline).
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      W: { cx: 576, cy: 325, rx: 396, ry: 204, mr: 94, road: 96 },
      // each step's name: [x, y] from its medallion's centre, and the anchor
      names: { 1: [0, 118, 'middle'], 2: [106, -22, 'start'], 3: [-106, 5, 'end'], 4: [98, 62, 'start'], 5: [-98, 62, 'end'], 6: [106, 5, 'start'], 7: [-106, -22, 'end'] },
      place: { tumor: [134, 262, 'end'], node: [1022, 262, 'start'], blood: [713, 408, 'middle'] },
      hub: { y: 312, turn: 338 },
      loc: { cx: 280, cy: 290, R: 124, road: 38, mr: 40, br: 13, names: true, zones: { node: [36, -3] }, join: [106, 4], joinTxt: [24, 5] },
      status: { x: 280, y: 512 },
      panel: { mode: 'side', head: [548, 52], x0: 548, x1: 1130, cx: 838, cy: 304, R: 228, top: 104, low: 548,
        lens: { cx: 916, cy: 288, r: 202 }, pair: { x: 618, y: 262, rt: 36, rc: 54 }, row: 534 },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: false,
      W: { cx: 300, cy: 408, rx: 196, ry: 300, mr: 77, road: 84, rot: 13, turn: 2.42 },
      names: { 1: [90, -36, 'start'], 2: [-92, 10, 'end'], 3: [-92, 5, 'end'], 4: [0, 101, 'middle'], 5: [0, 101, 'middle'], 6: [92, 5, 'start'], 7: [92, 24, 'start'] },
      onRoad: { size: 12, track: 0.06, blood: 2.55 },
      hub: { y: 352, turn: 375 },
      loc: { cx: 206, cy: 146, R: 72, road: 26, mr: 23, br: 10, names: true, zones: { tumor: [-3, -19], node: [20, -5], blood: [0, 33] }, join: [74, -3], joinTxt: [23, 5] },
      side: { x: 404, y: 76, chars: 28 },
      panel: { mode: 'side', head: [24, 300], x0: 24, x1: 576, cx: 300, cy: 524, R: 208, top: 336, low: 756,
        lens: { cx: 386, cy: 504, r: 178 }, pair: { x: 104, y: 484, rt: 33, rc: 50 }, row: 716 },
    };
  }
  return {
    name, narrow: true,
    // turned a little clockwise (rot, deg), so no two medallions share a height: on a wheel this narrow, two
    // names side by side across it would run together
    W: { cx: 164, cy: 342, rx: 105, ry: 262, mr: 47, road: 60, rot: 13, turn: 2.42 },
    names: { 1: [55, -8, 'start'], 2: [-54, 12, 'end'], 3: [-54, 8, 'end'], 4: [24, 65, 'middle'], 5: [-36, 66, 'middle'], 6: [54, 8, 'start'], 7: [54, 6, 'start'] },
    onRoad: { size: 11, track: 0.08, blood: 2.58 },
    hub: { y: 312, turn: 668 },   // the one turn under the wheel
    // centred, so a name fits on each side (a lit Recognition reaches x 13, a lit Presentation x 314); the
    // places packed in the hub inside the medallions' reach
    loc: { cx: 168, cy: 118, R: 60, road: 22, mr: 20, br: 9.5, names: true, tags: false, small: true, zones: { tumor: [0, -16], node: [10, -1.5], blood: [0, 27.5] }, join: [50, -8], joinTxt: [20, -3], joinStack: true },
    status: { x: 168, y: 236, block: true },
    // the head under the most status lines its panel's states show: one (a step, a break), two (a treatment
    // acting at one or two steps), three (anti-PD-1; a ready-made killer, with a break at 4, 5 or 7), four
    // (a ready-made killer with a break at 1–3: "… join after it")
    panel: { mode: 'key', head: [16, 268], cx: 164, cy: 420, R: 140, key: [16, 584], chars: 43,
      // (three notes under it: a smaller plate)
      tight: { cy: 400, R: 120, key: 540 },
      lens: { cx: 221, cy: 386, r: 100 }, pair: { x: 61, y: 376, rt: 23, rc: 37 }, lensKey: 506,
      dy: { rad: 10, vac: 10, tgf: 10, ctla4: 10, pd1: 24, s4b: 24, s5b: 24, s7b: 24, s4bc: 24, s5bc: 24, s7bc: 24, car: 44, eng: 44 } },
  };
}

// loop positions: step k sits at k − 1 (cycle-data BANDS use the same positions), clockwise from the top, turned
// by W.rot degrees; positions are equal lengths of the oval's edge, so the plates stand evenly along it
function loop(W) {
  const N = 1080, a0 = (-90 + (W.rot || 0)) * D2R, len = [0], q = (i) => { const a = a0 + (i / N) * 2 * Math.PI; return [W.cx + W.rx * Math.cos(a), W.cy + W.ry * Math.sin(a)]; };
  for (let i = 1, b = q(0); i <= N; i++) { const c = q(i); len.push(len[i - 1] + Math.hypot(c[0] - b[0], c[1] - b[1])); b = c; }
  const at = (pos) => {
    const s = ((((pos / 7) % 1) + 1) % 1) * len[N];
    let lo = 0, hi = N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
    return q(lo + (s - len[lo]) / (len[hi] - len[lo]));
  };
  const pts = (p0, p1, n = 24) => Array.from({ length: n + 1 }, (_, i) => at(p0 + ((p1 - p0) * i) / n));
  return { at, pts, step: len[N] / 7 };
}

// ------------------------------------------------------------------ local parts
const add = (nm, node, key, extra) => nm.add(node, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra?.fill || INK.type, ...extra });
/** names a drawn part (nm: the namer, or null in a medallion, which is a button) */
const call = (nm, node, key, fill, extra) => { if (nm) add(nm, node, key, { fill, ...extra }); return node; };
const wrapG = (p, nm, key, extra) => { const w = F.g(p); if (nm) add(nm, w, key, extra); return w; };

/** a short piece of a protein lying at ang: grey, with one vermilion residue where it comes from a mutated one */
function piece(p, { x, y, ang = 0, r, n = 4, own = false }) {
  const h = (n - 1) * r * 0.86, w = F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` });
  F.peptide(w, { x0: -h, x1: h, y: 0, r, n, kind: own ? 'self' : 'neo' });
  return w;
}
/** a neoantigen in a small picture of a step: a piece of three residues; in the locator's smallest, a dot */
const bit = (p, U, x, y, ang) => (U(1) > 0.42 ? piece(p, { x: U(x), y: U(y), ang, r: Math.max(1.8, U(4)), n: 3 }) : F.dot(p, U(x), U(y), Math.max(1.9, U(6)), 'hot'));
/** the tumour's tint under a nest, to a margin of m px round the outlines of its cells */
function tintUnder(nest, m) {
  const fill = F.groundAt(F.GROUND.tumour, PALE), own = nest.cells.filter((c) => c.handle);
  nest.grp.insertBefore(F.el('path', { d: own.map((c) => c.handle.outline()).join(''), fill, stroke: fill, 'stroke-width': fx(2 * m), 'stroke-linejoin': 'round', class: 'fk-ground', 'data-fk-ground': '' }), nest.grp.firstChild);
}
/** receptors round a T cell, at screen degrees */
function receptors(p, t, degs, cup) {
  for (const d of degs) { const [x, y, n] = t.edge(d, 0); F.tcrPin(p, { x, y, ang: n, len: cup * 1.55, cup }); }
}
/** a receptor of the T cell (a: [x, y] on its membrane; lock: which, own: its size) closed on a pin of the target (b): both
 *  along the line between them, the receptor's stalk as long as that takes. → { at, d } (where they meet, how far apart the
 *  membranes are) */
const LOCKS = { tcr: [F.tcrPin, F.REACH.tcr, 'cup'], cd28: [F.cd28Pin, F.REACH.cd28, 'r'], ctla4: [F.ctla4Pin, F.REACH.ctla4, 'r'] };
function bond(p, a, b, lock, own, { draw, reach, ...pin }) {
  const [make, its, unit] = LOCKS[lock], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
  // the second signal's pair is drawn no larger than the gap lets it close, both stalks in sight
  if (unit === 'r') { const k = Math.min(1, d / (reach(pin).dock + its({ ...own, len: 0 }).dock + own.r * 1.5)); own = { r: own.r * k }; pin.len *= k; pin.r *= k; }
  make(p, { x: a[0], y: a[1], ang, ...own, len: Math.max(own[unit] * (unit === 'r' ? 1.45 : 1.1), d - reach(pin).dock - its({ ...own, len: 0 }).dock + 0.3) });
  const q = draw(p, { x: b[0], y: b[1], ang: ang + 180, ...pin });
  return { at: q.head, d };
}
/** what a mature dendritic cell shows, one in each notch but those at degs, where T cells dock: class II and B7 in turn
 *  (b7: false, class II alone) */
function shows(dc, degs, pr, b7 = true) {
  const w = F.g(dc.grp);
  dc.at.notches.filter((a) => [].concat(degs).every((deg) => Math.cos((a - deg) * D2R) < 0.8)).forEach((a, i) => {
    const [x, y, ang] = dc.edge(a, 0);
    if (b7 && i % 2) F.b7Pin(w, { x, y, ang, len: pr * 1.6, r: pr }); else F.mutPin(w, { x, y, ang, len: pr * 1.6, r: pr, cls: 2 });
  });
}
/** a T cell on a dendritic cell, in the notch of its surface at deg: its receptor on a peptide, CD28 beside it on B7.
 *  t: the T cell's draw and options; pr: the size of the peptide's knob; side: where CD28 stands, deg from there;
 *  b7: false leaves CD28 with nothing to bind */
function onDendritic(p, dc, deg, { draw, r, ...t }, pr, side = 38, b7 = true) {
  const [px, py, nd] = dc.edge(deg, 0), held = { len: pr * 0.9, r: pr }, gap = F.REACH.mut(held).dock + pr * 2.6, d = r * 0.93;
  const [cx, cy] = F.polar(px, py, gap + d, nd), cell = draw(p, { x: cx, y: cy, r, flat: [{ ang: nd + 180, d }], hof: nd + 180, polarity: nd + 180, ...t });
  const m = bond(cell.grp, F.polar(cx, cy, d, nd + 180), [px, py], 'tcr', { cup: pr * 1.3 }, { draw: F.mutPin, reach: F.REACH.mut, ...held });
  const b = dc.edge(deg + side, 0), back = Math.atan2(b[1] - cy, b[0] - cx) / D2R;
  if (b7) bond(cell.grp, cell.edge(back, 0), b, 'cd28', { r: pr * 1.1 }, { draw: F.b7Pin, reach: F.REACH.b7, len: pr, r: pr * 0.9 });
  else { const [x, y, ang] = cell.edge(back - 34, 0); F.cd28Pin(cell.grp, { x, y, ang, r: pr * 1.1, len: pr * 1.7 }); }
  return { cell, at: m.at, nd };
}
/** radiation: a straight beam in the paper's light, ruled by its rays, from (x0, y0) to (x1, y1), w wide */
function beam(p, { x0, y0, x1, y1, w }) {
  const grp = F.g(p), a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), at = (t, o) => [x0 + (x1 - x0) * t + nx * o * w, y0 + (y1 - y0) * t + ny * o * w];
  F.el('path', { d: F.polyD([at(0, -0.5), at(1, -0.5), at(1, 0.5), at(0, 0.5)], true), fill: F.mix(ROLE.alarm.lit, INK.paper, 0.62), class: 'fk-ground' }, grp);
  for (const o of [-0.5, 0.5]) F.el('path', { d: F.polyD([at(0, o), at(1, o)]), fill: 'none', stroke: ROLE.alarm.line, 'stroke-width': 1 }, grp);
  for (const [o, t] of [[-0.25, 0.66], [0, 0.6], [0.25, 0.64]]) F.arrow(grp, [at(0, o), at(t, o)], { color: INK.type2, w: 1.5, head: 7 });
  return { grp, at };
}

const tx = (e) => F.tone(e).text;
const chipR = (s) => Math.max(7, 1.3 * s);

// ------------------------------------------------------------------ the seven round scenes
// Each step is one scene, drawn by one function at every size it has: a medallion of the large wheel, a lit
// medallion of the locator, and the plate that fills the panel, so that a medallion and its plate are the same
// picture. A scene draws into a lens's inner group, (0, 0) its centre, in shares of the radius (U(100): the rim).
// full: a plate of 60 px and more; under that, the scene's two or three largest parts, drawn larger. Its context is
// pale, its subject deep. v: 'ok' | 'broken' | a treatment; car: the T cells carry a CAR; nm: the namer, in the panel.
// → the points its labels lead to
/** a smooth route through a few points of the scene */
const curve = (U, pts) => F.spline(pts.map(([x, y]) => [U(x), U(y)]), 24).pts.map(([x, y]) => [x, y]);
const FULL = 60;
const PALE = 0.24;

function release(p, { U, full, v, nm }) {
  const pts = {}, broken = v === 'broken', rad = v === 'radiation';
  F.tissueGround(p, { kind: 'stroma', texture: full, cx: 0, cy: 0, r: U(108), wobble: 0, cell: U(30), seed: 4 });
  const c = full ? [rad ? 0 : -12, rad ? 10 : 6, 40] : [-8, 8, 54];
  const hold = [{ x: U(c[0]), y: U(c[1]), r: U(c[2] * 0.92) }];
  if (full) tintUnder(F.tumourNest(p, { cx: U(-66), cy: U(56), r: U(94), wobble: 0.05, cell: U(20), seed: 6, emph: PALE, dividing: 0, ground: false, special: hold }), U(4.5));
  else F.tumourNest(p, { cells: [[-92, 4, 24], [-82, 48, 25], [-50, 84, 25], [-6, 92, 24]].map(([x, y, r]) => ({ x: U(x), y: U(y), r: U(r) })), cell: U(24), seed: 5, emph: PALE, dividing: 0, ground: false, special: hold });
  if (rad) {
    const b = beam(wrapG(p, nm, 'radiation', { fill: INK.type, pad: 4 }), { x0: U(-96), y0: U(-92), x1: U(-8), y1: U(-4), w: U(34) });
    pts.beam = b.at(0.36, -0.5);
  }
  // a quiet death keeps its bodies closed; a messy one tears open and spills
  const body = broken ? F.dyingCell(p, { x: U(c[0]), y: U(c[1]), r: U(c[2]), entity: 'cancer', seed: 7, rot: 60, fragments: [[0.02, -0.2, 0.3], [-0.3, 0.2, 0.14]], bodies: 1 })
    : F.burstCell(p, { x: U(c[0]), y: U(c[1]), r: U(c[2]), entity: 'cancer', seed: 6, tear: -46, width: 74, debris: full ? 5 : 3 });
  if (!broken) body.body.grp.querySelector('.fk-b-wash')?.setAttribute('fill', F.mix(F.CELL.cancer.cyt.base, F.CELL.cancer.cyt.deep, 0.3));   // the subject: as deep as a living cell
  call(nm, body.grp, broken ? 'quiet' : 'dying', tx('cancer'));
  pts.cell = body.edge(120, -U(2));
  if (broken && full) {
    const w = wrapG(p, nm, 'quiet', { fill: tx('cancer') });
    for (const [x, y, r, s] of [[42, -22, 9, 2], [54, 16, 7, 5], [28, 48, 8, 8]]) F.apoptoticBody(w, { x: U(x), y: U(y), r: U(r), entity: 'cancer', seed: s });
  }
  if (!broken) {
    const w = wrapG(p, nm, 'danger', { fill: ROLE.alarm.text, pad: 4 });
    const at = full ? [[40, -68, 9, 0], [82, 4, 8, 60], [68, -34, 7, 200]] : [[44, -58, 15, 0], [70, 30, 13, 80]];
    for (const [x, y, r, rot] of at) F.danger(w, { x: U(x), y: U(y), r: U(r), rot });
    pts.danger = [U(at[0][0]), U(at[0][1])];
  }
  const hot = wrapG(p, nm, 'neo', { fill: ROLE.hot.text, pad: 5 }), own = wrapG(p, nm, 'self', { fill: ROLE.self.text, pad: 5 });
  const list = !full ? (broken ? [[58, -10, 30]] : [[56, -18, 30], [40, 60, -20], [82, -4, 80]])
    : broken ? [[72, -34, 30, 1], [80, 34, 70], [56, 58, -20, 1], [30, 74, 20, 1], [58, -66, -30, 1]]
      : [[24, -42, 24], [46, -26, -34], [52, 4, 70], [88, -20, 100], [54, 44, 14], [38, -52, -10, 1], [66, -10, -20, 1], [76, 30, -40, 1]];
  for (const [x, y, ang, self] of list) if (full) piece(self ? own : hot, { x: U(x), y: U(y), ang, r: U(2.7), own: !!self }); else bit(hot, U, x, y, ang);
  const h = list.filter((q) => !q[3]).at(full && !broken ? 4 : 0);
  pts.neo = [U(h[0]), U(h[1])];
  return pts;
}

function presentation(p, { U, full, v, nm }) {
  const pts = {}, imm = v === 'broken', vac = v === 'vaccine';
  if (vac) F.lymphNodeInterior(p, { x: U(-102), y: U(-102), w: U(204), h: U(204), seed: 4 });
  else F.tissueGround(p, { kind: 'stroma', texture: full, cx: 0, cy: 0, r: U(108), wobble: 0, cell: U(32), seed: 9 });
  if (!full) {
    const dc = F.dendritic(p, { x: U(2), y: U(4), r: U(imm ? 50 : 40), arms: 5, seed: 7, state: imm ? 'immature' : 'mature', emph: 'subject' });
    if (!imm && U(1) > 0.3) shows(dc, [], Math.max(1.8, U(4.8)));
    call(nm, dc.grp, 'dc', tx('dc'));
    for (const [x, y, a] of [[-62, 40, 40], [-28, -70, -20], [50, 60, 15]].slice(0, imm ? 1 : 3)) bit(p, U, x, y, a);
    return pts;
  }
  if (!vac) {
    // the way to the node: a lymph capillary that begins in the tissue, and the node it drains to
    const way = F.spline([[10, -58], [34, -56], [56, -40], [64, -14], [58, 14], [50, 34]].map(([x, y]) => [U(x), U(y)]));
    F.lymphCapillary(p, { c: way, w: U(17), flaps: [{ t: 0.2, side: 1 }], emph: imm ? 'context' : 'subject', seed: 2 });
    F.arrow(p, curve(U, [[-6, -28], [-2, -42], [8, -51], [21, -54]]), { color: INK.type2, w: 1.6, head: 7 });
    // one on its way, small in the lymph
    if (!imm) F.dendritic(p, { x: U(57), y: U(-34), r: U(4.4), arms: 5, seed: 7, state: 'mature', emph: 'subject' });
    F.arrow(p, curve(U, [[63, -18], [62, -4], [58, 12]]), { color: INK.type2, w: 1.6, head: 7 });
    const ic = F.lymphNodeIcon(wrapG(p, nm, 'node', { fill: tx('lymph') }), { x: U(46), y: U(52), rx: U(31), ry: U(23), on: !imm, hilum: 10, dc: true, cells: imm ? 0 : 5, ports: [{ c: way, w: U(17), ...(imm ? { emph: 'context' } : {}) }] });
    pts.node = ic.rim(95);
  }
  const at = vac ? [-42, 20, 31] : imm ? [-30, 0, 33] : [-30, 4, 31];
  const dc = F.dendritic(p, { x: U(at[0]), y: U(at[1]), r: U(at[2]), arms: 5, seed: vac ? NOTCH.seed : 7, state: imm ? 'immature' : 'mature', emph: 'subject' });
  if (!imm && !vac) shows(dc, [], U(3.7));
  call(nm, dc.grp, imm ? 'dcImm' : 'dc', tx('dc'));
  pts.dc = dc.edge(125, -U(2));
  if (vac) {
    const w = wrapG(p, nm, 'vaccine', { fill: ROLE.hot.text, pad: 6 });
    for (const [x, y, a] of [[-68, -46, 24], [-36, -66, -14], [-14, -46, 40], [-44, -36, -30]]) piece(w, { x: U(x), y: U(y), ang: a, r: U(3.2), n: 5 });
    for (const [x, y, rot] of [[-56, -62, 0], [-10, -72, 90]]) F.danger(w, { x: U(x), y: U(y), r: U(7), rot });
    pts.vac = [U(-68), U(-46)];
    primed(p, { U, nm, dc });
    pts.tcell = [U(54 + 5), U(46 + 13)];
    return pts;
  }
  const hot = wrapG(p, nm, 'neo', { fill: ROLE.hot.text, pad: 5 });
  for (const [x, y, a] of imm ? [[-84, 20, 60], [-52, 62, -20], [-70, -46, 20]] : [[-88, 16, 60], [-74, 34, -20], [-46, 60, 16], [-76, -44, 30]]) piece(hot, { x: U(x), y: U(y), ang: a, r: U(2.8) });
  if (!imm) F.danger(wrapG(p, nm, 'danger', { fill: ROLE.alarm.text, pad: 4 }), { x: U(-54), y: U(-64), r: U(8) });
  return pts;
}

// a dendritic cell with a wide notch at its upper right, where a T cell docks
const NOTCH = { seed: 277, deg: -39 };
function priming(p, { U, full, v, nm }) {
  const pts = {}, broken = v === 'broken';
  F.lymphNodeInterior(p, { x: U(-102), y: U(-102), w: U(204), h: U(204), seed: 4 });
  if (!full) {
    F.dendritic(p, { x: U(-34), y: U(26), r: U(32), arms: 5, seed: 7, state: 'mature', emph: 'context' });
    if (broken) { F.tCell(p, { x: U(38), y: U(-30), r: U(27), state: 'naive' }); F.regT(p, { x: U(14), y: U(50), r: U(27), emph: 'subject' }); }
    else F.tCell(p, { x: U(28), y: U(-20), r: U(37), state: 'dividing', ang: -35 });
    return pts;
  }
  const dc = F.dendritic(p, { x: U(-42), y: U(20), r: U(31), arms: 5, seed: NOTCH.seed, state: 'mature', emph: 'subject' });
  call(nm, dc.grp, 'dc', tx('dc'));
  const D = primed(p, { U, nm, dc, broken });
  pts.contact = F.polar(D.at[0], D.at[1], D.ring, 228);
  pts.tcell = D.cell.edge(40, -U(2));
  pts.clone = [U(54 + 5), U(46 + 13)];
  if (broken) {
    // a regulatory T cell in the next notch: its CTLA-4 has closed on the B7 that CD28 would need
    const feet = [40, 68].map((deg) => dc.edge(deg, 0)), [x, y, r] = [U(-10), U(70), U(20)], hof = Math.atan2(U(37) - y, U(-29) - x) / D2R;
    const t = F.regT(p, { x, y, r, seed: 3, emph: 'subject', hof, polarity: hof }), w = wrapG(t.grp, nm, 'ctla4', { fill: tx('treg'), pad: 3 });
    for (const b of feet) bond(w, t.edge(Math.atan2(b[1] - y, b[0] - x) / D2R, 0), b, 'ctla4', { r: U(3.2) }, { draw: F.b7Pin, reach: F.REACH.b7, len: U(2.6), r: U(2.8) });
    call(nm, t.grp, 'treg', tx('treg'));
    pts.treg = t.edge(140, -U(1));
  }
  return pts;
}
/** a T cell on dendritic cell dc, its receptor on a peptide and CD28 beside it on B7, and the clone it makes; broken: its
 *  CD28 finds no B7, no signal follows, and it stays one naive cell */
function primed(p, { U, nm, dc, broken = false }) {
  const pr = U(3.7), ring = pr * 2.35, w0 = wrapG(p, nm, broken ? 'naive' : 'tcell', { fill: tx('cd8') }), [ux, uy] = F.polar(0, 0, 1, NOTCH.deg);
  shows(dc, broken ? [NOTCH.deg, 54] : NOTCH.deg, U(3), !broken);
  const D = onDendritic(w0, dc, NOTCH.deg, { draw: F.tCell, kind: 'cd8', r: U(23), state: broken ? 'naive' : 'resting', seed: 3, granules: false, nucleus: { at: [ux * 0.24, uy * 0.24], k: 0.82 } }, pr, 51, !broken);
  F.recognition(p, { x: D.at[0], y: D.at[1], r: ring, line: 'cd8', chip: false });
  const [cx, cy] = F.polar(D.at[0], D.at[1], ring + U(8.6), D.nd - 4);
  F.chip(p, { x: cx, y: cy, r: U(4.6), sign: 1, state: broken ? 'off' : 'on' });
  if (!broken) {
    const w = wrapG(p, nm, 'clone', { fill: tx('cd8') });
    F.tCell(w, { x: U(46), y: U(-54), r: U(17), state: 'dividing', ang: 24 });
    for (const [x, y, r, s, a] of [[66, -12, 14.5, 2, 70], [78, 22, 13.5, 4, 80], [54, 46, 15, 9, 110], [22, 64, 14, 6, 150]]) F.tCell(w, { x: U(x), y: U(y), r: U(r), seed: s, state: 'activated', polarity: a });
    F.arrow(p, [D.cell.edge(-72, U(3)), [U(26), U(-52)]].map(([x, y]) => [x, y]), { color: INK.type2, w: 1.6, head: 7 });
  }
  return { ...D, ring };
}

/** red blood cells in the stream, [x, y, r, view, ang] */
const stream = (p, U, nm, list) => { const w = wrapG(p, nm, 'rbc', { fill: tx('rbc') }); for (const [x, y, r, view, ang] of list) F.redBloodCell(w, { x: U(x), y: U(y), r: U(r), view, ang, emph: 'context' }); };
const wallAt = (p, U, nm, o) => { const w = wrapG(p, nm, 'wall', { fill: tx('endothelium') }); return F.vesselWall(w, { x0: U(-108), x1: U(108), th: U(9), cell: U(50), ...o, y: U(o.y) }); };
const lumen = (p, U, y0, y1) => F.el('rect', { x: U(-102), y: U(y0), width: U(204), height: U(y1 - y0), fill: F.GROUND.blood, class: 'fk-ground', 'data-fk-ground': '' }, p);
/** the CARs of a cell that rests on something in the direction deg: round the rest of it, clear of the contact */
const carsOff = (deg) => [72, 116, 160, 204, 246, 288].map((d) => deg + d);
const killer = (car) => (w, { contact = null, ...o }) => (car ? F.carT(w, { emph: 'subject', ...(contact == null ? {} : { car: carsOff(contact) }), ...o }) : F.tCell(w, { kind: 'cd8', emph: 'subject', ...o }));

function trafficking(p, { U, full, v, car, nm }) {
  const pts = {}, broken = v === 'broken', T = killer(car), who = car ? 'carT' : 'tcell';
  F.tissueGround(p, { kind: 'stroma', texture: full, cx: 0, cy: 0, r: U(108), wobble: 0, cell: U(30), seed: 5 });
  if (!full) {
    lumen(p, U, -64, 50);
    wallAt(p, U, nm, { y: -66, side: 1, th: U(16), cell: U(88), seed: 2 });
    wallAt(p, U, nm, { y: 56, side: -1, th: U(16), cell: U(88), seed: 3 });
    stream(p, U, nm, [[-62, 14, 19, 'tilt', 30], [34, -40, 19, 'side', 14], [78, -4, 17, 'face', 0]]);
    T(p, broken ? { x: U(6), y: U(-6), r: U(30), state: 'resting' } : { x: U(4), y: U(16), r: U(31), state: 'resting', contact: 90, flat: [{ ang: 90, d: U(28) }] });
    return pts;
  }
  const yt = -54, yb = 44;
  lumen(p, U, yt, yb);
  // the tumor under the vessel
  for (const [x, y, r, s] of [[-66, 80, 25, 3], [-18, 90, 24, 5], [28, 88, 21, 7]]) call(nm, F.cancerCell(p, { x: U(x), y: U(y), r: U(r), seed: s, emph: PALE }).grp, 'cancer', tx('cancer'));
  wallAt(p, U, nm, { y: yt, side: 1, seed: 2 });
  wallAt(p, U, nm, { y: yb, side: -1, seed: 6 });
  const face = yb - 4.5;
  stream(p, U, nm, broken ? [[-86, -38, 9.5, 'face', 0], [-30, 22, 10, 'tilt', 30], [27, -40, 9, 'side', 14], [87, 24, 10, 'face', 0], [-76, 28, 9, 'side', -10]]
    : [[-84, 22, 10, 'face', 0], [-34, 22, 10, 'tilt', 30], [-8, -32, 10, 'side', 14], [32, -34, 10, 'face', 0], [82, -26, 10, 'tilt', -20], [-88, -32, 9, 'side', 24]]);
  const moving = broken ? [[-56, -10, 18, 2], [6, 0, 18, 5], [62, -14, 18, 3]] : [[-50, -14, 18, 2]];
  const cells = moving.map(([x, y, r, s]) => { const t = T(p, { x: U(x), y: U(y), r: U(r), seed: s, state: 'resting' }); if (!car) receptors(t.grp, t, [-128, -20, 70, 160], U(2)); return call(nm, t.grp, who, tx('cd8')) && t; });
  pts.flow = cells[0].edge(-120, -U(2));
  for (const [x, y] of broken ? [[-34, -12], [28, -2]] : [[-28, -14]]) F.arrow(p, [[U(x), U(y)], [U(x + (broken ? 12 : 26)), U(y + (broken ? 1 : 3))]], { color: INK.type2, w: 1.6, head: 7 });
  if (broken) { F.arrow(p, [[U(83), U(-14)], [U(95), U(-14)]], { color: INK.type2, w: 1.6, head: 7 }); pts.wall = [U(72), U(yb + 3)]; return pts; }
  // stopped at the tumor's wall: its integrins hold the adhesion molecules there, and chemokines sit on the wall
  const gap = 8.5, r = 23, x0 = 36, press = 0.76;
  const aw = wrapG(p, nm, 'adhesion', { fill: INK.type2, pad: 5 }), s = U(gap) / 40;
  for (const dx of [-13.5, -7, 0, 6, 13]) F.adhesionPair(aw, { x: U(x0 + dx), yA: U(face - gap), yB: U(face), s, tm: false });
  for (const dx of [-37, -28, 29, 41]) F.icam1(aw, { x: U(x0 + dx), y: U(face), s: s * 1.9, dir: -1, tm: false });
  const kw = wrapG(p, nm, 'chemokine', { fill: tx('cancer'), pad: 5 });
  for (const [x, y] of [[3.5, 34.5], [-9, 28], [71, 34.5], [82, 27], [-19, 35.5], [86.5, 35]]) F.cytokine(kw, { x: U(x), y: U(y), r: U(2.6), from: 'cancer' });
  const t = T(p, { x: U(x0), y: U(face - gap - press * r), r: U(r), seed: 4, state: 'resting', contact: 90, flat: [{ ang: 90, d: U(press * r) }] });
  if (!car) receptors(t.grp, t, [-124, -52], U(2.2));
  call(nm, t.grp, who, tx('cd8'));
  pts.stop = [U(x0 + 13), U(face - gap / 2)];
  return pts;
}

function infiltration(p, { U, full, v, car, nm }) {
  const pts = {}, held = v !== 'ok', T = killer(car), who = car ? 'carT' : 'tcell', st = car ? 'resting' : 'activated';
  F.tissueGround(p, { kind: 'stroma', texture: full, cx: 0, cy: 0, r: U(108), wobble: 0, cell: U(30), seed: 8 });
  if (!full) {
    const y = held ? -46 : -22;
    lumen(p, U, -102, y);
    const wall = wallAt(p, U, nm, { y, side: -1, th: U(16), cell: U(92), j0: 0, seed: 2 });
    if (!held) wall.open(wall.junction(0), U(22));
    if (held) {
      F.cancerCell(p, { x: U(-30), y: U(86), r: U(36), seed: 3, emph: PALE }); F.cancerCell(p, { x: U(42), y: U(88), r: U(34), seed: 5, emph: PALE });
      F.collagenBand(p, { x0: U(-104), y0: U(40), x1: U(104), y1: U(40), width: U(30), dense: true, seed: 3 });
      T(p, { x: U(2), y: U(-6), r: U(30), state: st, polarity: 90, contact: 90, flat: [{ ang: 90, d: U(28) }] });
    } else {
      F.cancerCell(p, { x: U(-46), y: U(78), r: U(36), seed: 3, emph: PALE }); F.cancerCell(p, { x: U(36), y: U(88), r: U(36), seed: 5, emph: PALE });
      if (car) T(p, { x: 0, y: U(y + 8), r: U(27), state: 'resting' });
      else F.squeezingCell(p, { x: 0, y: U(y), r: U(36), gap: U(22), wall: U(16), k: 0.56, seed: 2 });
    }
    return pts;
  }
  if (!held) {
    const y = -44, x0 = 30;
    lumen(p, U, -102, y);
    stream(p, U, nm, [[-62, -66, 10, 'face', 0], [-30, -82, 10, 'tilt', 24], [-70, -86, 9, 'side', 12], [-10, -62, 9, 'side', -14]]);
    F.tumourNest(p, { cx: U(-42), cy: U(98), r: U(74), wobble: 0.05, cell: U(19), seed: 4, emph: PALE, dividing: 0 });
    // a trail that thickens toward the cancer cells that release it
    const kw = wrapG(p, nm, 'chemokine', { fill: tx('cancer'), pad: 5 });
    for (const [x, y1, r] of [[34, -8, 1.8], [20, 2, 1.8], [40, 12, 2], [24, 20, 2.1], [10, 26, 2.2], [32, 34, 2.2], [20, 40, 2.4], [38, 50, 2.3], [27, 54, 2.6], [35, 68, 2.6], [30, 82, 2.6], [46, 74, 2.3], [-58, 14, 2.5], [-70, 20, 2.6], [-50, 6, 2.2]]) F.cytokine(kw, { x: U(x), y: U(y1), r: U(r), from: 'cancer' });
    pts.trail = [U(46), U(74)];
    const wall = wallAt(p, U, nm, { y, side: -1, j0: U(x0), seed: 2 });
    wall.open(wall.junction(U(x0)), U(14));
    const tw = wrapG(p, nm, 'tcell', { fill: tx('cd8') });
    F.squeezingCell(tw, { x: U(x0), y: U(y), r: U(24), gap: U(14), wall: U(9), k: 0.55, seed: 2 });
    pts.gap = [U(x0 + 5.5), U(y)]; pts.gapVia = [U(x0 + 27), U(y - 8)];   // its waist, in the gap
    const t = T(tw, { x: U(-20), y: U(-4), r: U(21), state: 'activated', polarity: 118, seed: 6 });
    receptors(t.grp, t, [-80, 10, 200], U(2.1));
    return pts;
  }
  // held out: T cells heaped at a woven barrier, the tumor behind it
  const y = -62;
  lumen(p, U, -102, y);
  stream(p, U, nm, [[-34, -84, 9, 'face', 0], [28, -82, 9, 'tilt', 24]]);
  wallAt(p, U, nm, { y, side: -1, seed: 5 });
  const nest = wrapG(p, nm, 'cancer', { fill: tx('cancer') });
  F.tumourNest(nest, { pts: [[-108, 42], [108, 42], [108, 110], [-108, 110]].map(([a, b]) => [U(a), U(b)]), cell: U(19), seed: 3, emph: PALE, dividing: 0 });
  pts.cancer = [U(44), U(78)];
  const cw = wrapG(p, nm, 'collagen', { fill: tx('fibroblast'), pad: 2 });
  F.collagenBand(cw, { x0: U(-108), y0: U(26), x1: U(108), y1: U(26), width: U(30), dense: true, seed: 4 });
  for (const [x, dy, a, s] of [[-52, 4, 4, 2], [18, -3, -5, 5], [66, 6, 6, 7]]) call(nm, F.fibroblast(p, { x: U(x), y: U(26 + dy), len: U(44), w: U(9), ang: a, seed: s, emph: 'subject' }).grp, 'fibroblast', tx('fibroblast'));
  pts.barrier = [U(-30), U(34)];
  const tw = wrapG(p, nm, who, { fill: tx('cd8') }), top = 10;
  const heap = [[-74, 14, 2], [-40, 18, 5], [-3, 16.5, 8], [32, 18, 3], [68, 15, 9], [-57, 14.5, 6, -31], [-21, 15.5, 4, -33]];
  // where a CAR cell of the heap has room for its receptors, clear of its neighbours
  const room = { 2: [-160], 5: [], 8: [-62], 3: [-112, -62], 9: [-92, -32], 6: [-150, -88], 4: [-92, -34] };
  for (const [x, r, s, up] of heap) {
    const t = T(tw, { x: U(x), y: U(up != null ? up : top - r * 0.88), r: U(r), seed: s, state: 'resting', ...(car ? { car: room[s] } : {}), ...(up != null ? {} : { flat: [{ ang: 90, d: U(r * 0.86) }] }) });
    if (!car) receptors(t.grp, t, up != null ? [-130, -48] : s === 2 ? [-165] : s === 9 ? [-20] : [], U(1.9));
  }
  if (v === 'tgfb') {
    // TGF-β in the barrier; the drug holds some of it, both its arms on one messenger
    const gw = wrapG(p, nm, 'tgfb', { fill: INK.type, pad: 6 }), yw = wrapG(p, nm, 'tgfbDrug', { fill: ROLE.drug.text, pad: 6 }), a = U(3.1);
    const loose = [[-84, 22, -14], [-19, 34, 16], [50, 19, -22], [83, 19, 12], [85, -25, 28], [-82, -38, -20]].map(([x, y1, ang]) => F.tgfb(gw, { x: U(x), y: U(y1), a, ang }));
    // each Fab's end on one lobe
    const caught = [[59, -30, 12], [19, -32, -8]].map(([x, y1, ang]) => {
      F.tgfb(yw, { x: U(x), y: U(y1), a, ang });
      const [hx, hy] = F.polar(U(x), U(y1), U(9), ang - 90);
      return F.yPin(yw, { x: hx, y: hy, ang: ang - 90, size: U(8.4), lobed: true });
    });
    pts.tgfb = loose[0].rim(1.6, 0.8);
    pts.drug = caught[0].at.sign;
  }
  return pts;
}

function recognition(p, { U, full, v, car, eng, nm }) {
  const pts = {}, hidden = v === 'broken';
  F.tissueGround(p, { kind: 'tumour', cx: 0, cy: 0, r: U(108), wobble: 0 });
  const q = full ? { c: [37, 12, 45], t: 32, ang: 200, pr: 4.9 } : car ? { c: [46, 10, 41], t: 30, ang: 190, pr: 6 } : { c: [40, 10, 44], t: 33, ang: 190, pr: 6 };
  if (full) for (const [x, y, r, s] of [[-94, 58, 24, 3], [4, 100, 27, 5], [34, -90, 28, 7], [92, -58, 25, 9]]) call(nm, F.cancerCell(p, { x: U(x), y: U(y), r: U(r), seed: s, emph: 0.22 }).grp, 'cancer', tx('cancer'));
  const [cx, cy, cr] = q.c, pr = U(q.pr), T = car ? F.carT : F.killerT;
  if (hidden) {
    const c = F.cancerCell(p, { x: U(cx + 2), y: U(cy), r: U(cr), seed: 3 });
    call(nm, c.grp, 'hider', tx('cancer'));
    const t = T(p, { x: U(full ? -50 : -50), y: U(full ? -22 : -26), r: U(q.t * 0.96), seed: 3 });
    if (!car) receptors(t.grp, t, full ? [-122, -58, 22, 70, 138] : [20, 70], U(q.pr * 0.95));
    call(nm, t.grp, car ? 'carT' : 'tcell', tx('cd8'));
    if (full) { const [hx, hy] = t.edge(48, U(10)); F.chip(p, { x: hx + U(2), y: hy + U(6), r: U(6), sign: 1, state: 'off' }); pts.chip = [hx + U(2), hy + U(12)]; }
    pts.cell = c.edge(118, 0);
    return pts;
  }
  // a ready-made killer reads a surface protein, so that is what the cancer cell shows it
  const pins = full ? [[-122, 0], [-82, 1], [-40, 0], [40, 0], [80, 1], [122, 0]] : [[-100, 1], [-30, 0], [40, 1], [104, 0]];
  const target = { draw: F.cancerCell, x: U(cx), y: U(cy), r: U(cr), seed: 3, pins: pins.map(([deg, hot]) => ({ deg, pin: car || eng ? 'antigen' : hot ? 'mut' : 'mhc', len: pr * (car || eng ? 0.8 : 1.2), r: pr * 0.82 })) };
  if (eng) {
    // the engager spans the two cells, one arm on each
    const D = F.dock(p, { a: { draw: T, r: U(29), seed: 3, granules: false }, b: { ...target, x: U(cx + 13), r: U(38) }, ang: q.ang, press: 0.12, gap: U(38), pairs: [] }), { a, b } = D.contact.at(0);
    const ag = F.antigenPin(D.b.grp, { x: b[0], y: b[1], ang: q.ang, len: U(3), r: U(6) });
    receptors(D.a.grp, D.a, [-110, 130], pr * 0.95);
    F.engagerBridge(p, { x1: a[0], y1: a[1], x2: ag.tip[0], y2: ag.tip[1], h: U(14) });
    const [ix, iy] = F.polar((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, U(27), q.ang + 88);
    F.chip(p, { x: ix, y: iy, r: U(11), sign: 1, state: 'on' });
    return pts;
  }
  const D = F.dock(p, { a: { draw: T, r: U(q.t), seed: 3, ...(car ? { car: carsOff(q.ang + 180) } : { granules: 'rear' }) }, ang: q.ang, press: 0.12, b: target,
    pairs: [car ? { a: { pin: 'car', size: pr * 2.6 }, b: { pin: 'antigen', r: pr, len: pr * 0.7 } } : { a: { pin: 'tcr', cup: pr * 1.3, len: pr * 1.6 }, b: { pin: 'mut', r: pr, len: pr * 0.6 } }] });
  { const [q] = D.pairs; call(nm, q.a.grp, car ? 'car' : 'tcr', tx('cd8'), { pad: 3 }); call(nm, q.b.grp, car ? 'antigen' : 'mhc', ROLE.self.text, { pad: 3 }); }
  if (!car) receptors(D.a.grp, D.a, full ? [-140, -84, 88, 136] : [-110, 130], pr * 0.95);
  call(nm, D.a.grp, car ? 'carT' : 'tcell', tx('cd8'));
  call(nm, D.b.grp, 'cancer', tx('cancer'));
  const [mx, my] = D.pairs[0].at;
  F.recognition(p, { x: mx, y: my, r: pr * 2.6, line: 'cd8', chip: false });
  { const cr2 = U(full ? 5.6 : 11), [ix, iy] = F.polar(mx, my, pr * 2.6 + cr2 * 1.3, q.ang + 88); F.chip(p, { x: ix, y: iy, r: cr2, sign: 1, state: 'on' }); }
  pts.ring = F.polar(mx, my, pr * 2.6, 110);
  { const [x, y, n] = D.b.edge(80, pr), [ex, ey] = F.polar(x, y, pr * 1.1, n - 90); pts.mhc = [ex, ey]; }   // the platform's side
  return pts;
}

function killing(p, { U, full, v, car, nm }) {
  const pts = {}, braked = v === 'broken';
  F.tissueGround(p, { kind: 'tumour', cx: 0, cy: 0, r: U(108), wobble: 0 });
  if (full) for (const [x, y, r, s] of [[-90, -46, 26, 3], [66, 104, 24, 7], [-70, 92, 24, 9]]) call(nm, F.cancerCell(p, { x: U(x), y: U(y), r: U(r), seed: s, emph: 0.22 }).grp, 'cancer', tx('cancer'));
  const ang = -74, own = car ? { draw: F.carT, car: carsOff(ang + 180) } : { draw: F.killerT }, pr = U(full ? 4.6 : 7), rt = full ? (car ? 32 : 36) : car ? 33 : 38, b = full ? { x: U(-8), y: U(38), r: U(47) } : { x: U(-6), y: U(42), r: U(49) };
  const grip = car ? { a: { pin: 'car', size: pr * 2.5 }, b: { pin: 'antigen', r: pr, len: pr * 0.6 } } : { a: { pin: 'tcr', cup: pr * 1.25, len: pr * 1.45 }, b: { pin: 'mut', r: pr, len: pr * 0.5 } };
  if (braked) {
    const brake = { a: { pin: 'pd1', r: pr, len: pr * 1.1 }, b: { pin: 'pdl1', r: pr * 0.95, len: pr } };
    const rims = full ? [4, 44, 92, 142, 186, 222] : [30, 150];
    // its granules stay back from the contact
    const D = F.dock(p, { a: { ...own, r: U(rt), seed: 5, granules: false, nucleus: { at: [0.12, -0.24], k: 0.92 } }, ang, press: 0.2,
      b: { draw: F.cancerCell, ...b, seed: 6, pins: rims.map((deg) => ({ deg, pin: 'pdl1', len: pr, r: pr * 0.8 })) },
      pairs: full ? [{ ...grip, off: -U(18) }, { ...brake, off: 0 }, { ...brake, off: U(18) }] : [{ ...brake, off: -U(14) }, { ...brake, off: U(14) }] });
    call(nm, D.a.grp, car ? 'carT' : 'tcell', tx('cd8'));
    call(nm, D.b.grp, 'cancer', tx('cancer'));
    if (full) {
      D.pairs.forEach((q, i) => { const key = i === 0 ? [car ? 'car' : 'tcr', car ? 'antigen' : 'mhc'] : ['pd1', 'pdl1']; if (q.a) call(nm, q.a.grp, key[0], tx('cd8'), { pad: 3 }); if (q.b) call(nm, q.b.grp, key[1], key[1] === 'pdl1' ? ROLE.pdl1.text : ROLE.self.text, { pad: 3 }); });
      for (const [a, d, r] of [[188, 0.78, 2.3], [204, 0.82, 1.8], [196, 0.64, 1.7], [218, 0.8, 2]]) { const [x, y] = F.polar(D.a.x, D.a.y, U(rt * d), a); F.granule(D.a.grp, { x, y, r: U(r) }); }
      const inside = (i) => { const { a } = D.contact.at(D.pairs[i].off); return F.polar(a[0], a[1], U(8.5), ang); };
      for (const i of [0, 1, 2]) { const [x, y] = inside(i); F.chip(p, { x, y, r: U(5.6), sign: i === 0 ? 1 : -1, state: 'on' }); }
      const [gx, gy] = D.pairs[0].at, r = pr * 2.5, [bx, by] = D.pairs[2].at;
      F.recognition(p, { x: gx, y: gy, r, line: 'cd8', chip: false });
      pts.plus = F.polar(gx, gy, r, 215); pts.chip = [bx + pr * 0.8, by - pr * 0.3];
    }
    pts.cell = D.b.edge(58, -U(2));
    return pts;
  }
  const c = F.dyingCell(p, { ...b, r: b.r * 1.02, entity: 'cancer', seed: 5, shrink: 0.88, rot: 60, fragments: [[-0.26, -0.12, 0.3], [0.14, 0.14, 0.17], [0.34, 0.3, 0.1]], bodies: full ? [[12, 1.34, 0.18, true], [168, 1.32, 0.16, true]] : [[24, 1.36, 0.2, true]] });
  call(nm, c.grp, 'killed', tx('cancer'));
  const D = F.dock(p, { a: { ...own, r: U(rt), seed: 5, granules: true }, b: c, ang, press: 0.18, pairs: full ? [{ ...grip, off: -U(14) }, { ...grip, off: U(15) }] : [{ ...grip, off: 0 }] });
  call(nm, D.a.grp, car ? 'carT' : 'tcell', tx('cd8'));
  if (full) {
    // two granules emptying at the contact, what they held on its way across
    const gw = wrapG(D.a.grp, nm, 'granule', { fill: ROLE.pay.text, pad: 4 });
    for (const o of [-4, 5]) {
      const { a } = D.contact.at(U(o)), w = F.g(gw, { transform: `translate(${fx(a[0])} ${fx(a[1])}) rotate(${fx(ang + 90)})` });
      F.granule(w, { x: 0, y: 0, r: U(o < 0 ? 4.6 : 4), docked: true, dir: 1 });
      for (const [u, z] of [[-1.4, 3.6], [1.6, 7.4]]) F.granzyme(w, { x: U(u), y: U(z), s: U(0.36) });
    }
  }
  pts.granule = D.a.edge(-20, -U(2));
  const hot = wrapG(p, nm, 'neo', { fill: ROLE.hot.text, pad: 5 });
  const out = full ? [[58, 20, 40], [70, 0, 100], [74, 46, -20], [52, 72, 14]] : [[70, 30, -30], [54, 68, 25]];
  for (const [x, y, a] of out) if (full) piece(hot, { x: U(x), y: U(y), ang: a, r: U(2.7) }); else bit(hot, U, x, y, a);
  pts.debris = [U(74), U(46)];
  return pts;
}

/** each lens's circle on the stage, [x, y, r], by its group: a name's ring is cut at its rim */
const RIMS = new WeakMap();
const SCENES = { 1: release, 2: presentation, 3: priming, 4: trafficking, 5: infiltration, 6: recognition, 7: killing };
/** a step's round plate of radius r about (x, y) → { pts (on the stage), lens } */
function plate(p, k, { x, y, r, v = 'ok', car = false, eng = false, nm = null }) {
  const lens = F.loupe(p, { cx: x, cy: y, r, fill: INK.paper }), u = r / 100;
  const pts = SCENES[k](lens.inner, { U: (a) => a * u, full: r >= FULL, v, car, eng, nm }) || {};
  RIMS.set(lens.grp, [x, y, r]);
  return { lens, pts: Object.fromEntries(Object.entries(pts).map(([key, q]) => [key, [x + q[0], y + q[1]]])) };
}
/** a medallion's picture: variant ok | broken | car | carBroken | eng (step 6 under an engager) */
const emblem = (p, k, x, y, r, variant) => plate(p, k, { x, y, r, v: /roken$/.test(variant) ? 'broken' : 'ok', car: /^car/.test(variant), eng: variant === 'eng' });

// ------------------------------------------------------------------ the panels
// Each panel is a step's plate (plate: [step, v, car]) or a treatment's lens (lens), and its labels. On wide
// layouts a plate's labels stand in the corners it leaves free (c: 'UL' | 'UR' | 'LL' | 'LR'), a lens's in a row
// under it (at: its place in the row, for a note without a target); on a phone (key mode) the targets carry
// numbered badges (b: the badge's offset) and the labels are a key.
const PANELS = {
  // ---- step 1
  s1: { head: 'Step 1 · Release', plate: [1, 'ok'],
    labels: [
      { to: 'neo', name: 'Neoantigens', gloss: ['mutated proteins spill out'], fill: ROLE.hot.text, c: 'LR', b: [5, 14] },
      { to: 'danger', name: 'Danger signals', gloss: ['they alert dendritic cells'], fill: ROLE.alarm.text, c: 'UR', b: [-17, -4] },
    ] },
  s1b: { head: 'Step 1 · Release, broken', plate: [1, 'broken'],
    labels: [
      { to: 'cell', name: 'No danger signals', gloss: ['the cell dies quietly'], fill: tx('cancer'), c: 'LL', b: [-10, 14] },
      { to: 'neo', name: 'Little to spill', gloss: ['few mutations,', 'few neoantigens'], fill: ROLE.hot.text, c: 'LR', b: [0, 20] },
    ] },
  rad: { head: 'Radiation · step 1', plate: [1, 'radiation'],
    labels: [
      { to: 'beam', name: 'Radiation beam', gloss: ['kills cancer cells'], fill: INK.type, c: 'UL', b: [6, -14] },
      { to: 'danger', name: 'Antigen and danger', gloss: ['released together'], fill: ROLE.alarm.text, c: 'UR', b: [-17, -4] },
    ] },
  // ---- step 2
  s2: { head: 'Step 2 · Presentation', plate: [2, 'ok'],
    labels: [
      { to: 'dc', name: 'Dendritic cell', gloss: ['matures, shows tumor', 'peptides'], fill: tx('dc'), c: 'LL', b: [-4, 16] },
      { to: 'node', name: 'To a lymph node', gloss: ['it carries the antigen'], fill: tx('lymph'), c: 'LR', b: [-14, 13] },
    ] },
  s2b: { head: 'Step 2 · Presentation, broken', plate: [2, 'broken'],
    labels: [
      { to: 'dc', name: 'Immature dendritic cell', gloss: ['no danger signals,', 'so little B7'], fill: tx('dc'), c: 'LL', b: [-6, 14] },
      { to: 'node', name: 'No priming', gloss: ['T cells ignored or', 'tolerized'], fill: tx('lymph'), c: 'LR', b: [-14, 13] },
    ] },
  vac: { head: 'Cancer vaccines · steps 2 and 3', plate: [2, 'vaccine'],
    labels: [
      { to: 'vac', name: 'Vaccine antigens', gloss: ['chosen tumor peptides,', 'with a stimulant'], fill: ROLE.hot.text, c: 'UL', b: [-6, -20] },
      { to: 'tcell', name: 'Primed T cells', gloss: ['the dendritic cell', 'activates them'], fill: tx('cd8'), c: 'LR', b: [8, 14] },
    ] },
  // ---- step 3
  s3: { head: 'Step 3 · Priming, in a lymph node', plate: [3, 'ok'],
    labels: [
      { to: 'contact', name: 'Signals 1 and 2', gloss: ['the receptor fits;', 'B7 co-stimulates'], fill: tx('cd8'), c: 'UL', b: [-3, -11] },
      { to: 'clone', name: 'A clone of killers', gloss: ['the matching T cell', 'multiplies'], fill: tx('cd8'), c: 'LR', b: [9, 12] },
    ] },
  s3b: { head: 'Step 3 · Priming, broken', plate: [3, 'broken'],
    labels: [
      { to: 'treg', name: 'Regulatory T cell', gloss: ['damps priming'], fill: tx('treg'), c: 'LL', b: [52, -14] },
      { to: 'tcell', name: 'No clone', gloss: ['the T cell does not', 'multiply'], fill: tx('cd8'), c: 'LR', b: [16, 4] },
    ] },
  // ---- step 4
  s4: { head: 'Step 4 · Trafficking', plate: [4, 'ok'],
    labels: [
      { to: 'flow', name: 'In the blood', gloss: ['killer T cells travel', 'all through the body'], fill: tx('cd8'), c: 'UL', b: [-12, -12] },
      { to: 'stop', name: 'Stops at the tumor', gloss: ['adhesion molecules and', 'chemokines hold it'], fill: tx('cd8'), c: 'LR', b: [0, 22] },
    ] },
  s4b: { head: 'Step 4 · Trafficking, broken', plate: [4, 'broken'],
    labels: [
      { to: 'flow', name: 'Nothing to stop them', gloss: ['no adhesion molecules', 'or chemokines'], fill: tx('cd8'), c: 'UL', b: [-12, -12] },
      { to: 'wall', name: 'The tumor’s vessel', gloss: ['its wall is bare'], fill: tx('endothelium'), c: 'LR', b: [0, 16] },
    ] },
  s4bc: { head: 'CAR-T cells · step 4 broken', plate: [4, 'broken', true],
    labels: [
      { to: 'flow', name: 'CAR-T cells pass by', gloss: ['they need the same', 'signals to stop'], fill: tx('cd8'), c: 'UL', b: [-14, -14] },
      { to: 'wall', name: 'The tumor’s vessel', gloss: ['its wall is bare'], fill: tx('endothelium'), c: 'LR', b: [0, 16] },
    ] },
  // ---- step 5
  s5: { head: 'Step 5 · Infiltration', plate: [5, 'ok'],
    labels: [
      { to: 'gap', name: 'Out of the vessel', gloss: ['through its wall', '(extravasation)'], fill: tx('cd8'), c: 'UR', b: [30, 0] },
      { to: 'trail', name: 'Chemokine trail', gloss: ['leads to the cancer', 'cells'], fill: tx('cancer'), c: 'LR', b: [14, 6] },
    ] },
  s5b: { head: 'Step 5 · Infiltration, broken', plate: [5, 'broken'],
    labels: [
      { to: 'barrier', name: 'Held at the barrier', gloss: ['collagen and fibroblasts', 'at the tumor’s edge'], fill: tx('fibroblast'), c: 'LL', b: [0, 0] },
      { to: 'cancer', name: 'Cancer cells', gloss: ['out of reach'], fill: tx('cancer'), c: 'LR', b: [0, 8] },
    ] },
  s5bc: { head: 'CAR-T cells · step 5 broken', plate: [5, 'broken', true],
    labels: [
      { to: 'barrier', name: 'Held at the barrier', gloss: ['CAR-T cells must get', 'in too'], fill: tx('fibroblast'), c: 'LL', b: [0, 0] },
      { to: 'cancer', name: 'Cancer cells', gloss: ['out of reach'], fill: tx('cancer'), c: 'LR', b: [0, 8] },
    ] },
  tgf: { head: 'TGF-β blockers · step 5', plate: [5, 'tgfb'],
    labels: [
      { to: 'tgfb', name: 'TGF-β', gloss: ['helps hold T cells out'], fill: INK.type, c: 'LL', b: [2, 15] },
      { to: 'drug', name: 'TGF-β blocker', gloss: ['aims to lower the', 'barrier'], fill: ROLE.drug.text, c: 'UR', b: [15, -4] },
    ] },
  // ---- step 6
  s6: { head: 'Step 6 · Recognition', plate: [6, 'ok'],
    labels: [
      { to: 'ring', name: 'Recognition', gloss: ['the receptor fits a', 'neoantigen on MHC I'], fill: tx('cd8'), c: 'LL', b: [-6, 14] },
      { to: 'mhc', name: 'MHC class I', gloss: ['a window on the', 'cell’s proteins'], fill: ROLE.self.text, c: 'LR', b: [14, 8] },
    ] },
  s6b: { head: 'Step 6 · Recognition, broken', plate: [6, 'broken'],
    labels: [
      { to: 'chip', name: 'No signal', gloss: ['its receptors find', 'nothing to read'], fill: tx('cd8'), c: 'LL', b: [-8, 13] },
      { to: 'cell', name: 'No MHC I', gloss: ['the cell hides its', 'peptides'], fill: tx('cancer'), c: 'LR', b: [2, 15] },
    ] },
  // ---- step 7
  s7: { head: 'Step 7 · Killing', plate: [7, 'ok'],
    labels: [
      { to: 'granule', name: 'Killer T cell', gloss: ['its granules release', 'perforin and granzymes'], fill: tx('cd8'), c: 'UR', b: [13, -8] },
      { to: 'debris', name: 'Antigen released', gloss: ['it can feed another', 'round'], fill: ROLE.hot.text, c: 'LR', b: [13, 10] },
    ] },
  s7b: { head: 'Step 7 · Killing, broken', plate: [7, 'broken'], labels: braked(['it recognizes, but', 'the brake wins'], ['a brake signal: −']) },
  s7bc: { head: 'CAR-T cells · step 7 broken', plate: [7, 'broken', true], labels: braked(['the CAR binds, but', 'the brake wins'], ['CAR-T cells have', 'the brake too: −']) },
  // ---- treatments on their targets (molecular lenses)
  pd1: { head: 'Anti-PD-1 / PD-L1 · step 7', lens: lensPd1,
    labels: [
      { to: 'drug', name: 'Anti-PD-1', gloss: ['covers PD-1,', 'the brake'], fill: ROLE.drug.text, b: [-15, 21.5] },
      { to: 'pdl1', name: 'PD-L1', gloss: ['nothing to bind:', 'no brake signal'], fill: ROLE.pdl1.text, b: [4, -39] },
      { to: 'tcr', name: 'Recognition', gloss: ['its + gets through:', 'the kill goes on'], fill: tx('cd8'), b: [-28, 0] },
      // the chip names both drugs: a foot note under the row (side mode); in a key it joins item `fold`'s
      // gloss, so the phone layout keeps its height
      { note: true, foot: true, fold: 'drug', name: 'Anti-PD-L1 drugs', gloss: ['cover PD-L1 instead: the same brake,', 'released from the other side'], fill: ROLE.drug.text },
    ] },
  ctla4: { head: 'Anti-CTLA-4 · step 3', lens: lensCtla4,
    labels: [
      { to: 'drug', name: 'Anti-CTLA-4 drug', gloss: ['covers CTLA-4,', 'the brake'], fill: ROLE.drug.text, b: [-15, 17.5] },
      { to: 'cd28', name: 'CD28 on B7', gloss: ['the second signal', 'gets through: +'], fill: ROLE.cd28.text, b: [12, 31] },
      { note: true, name: 'Mainly in lymph nodes', gloss: ['in mice it also clears', 'regulatory T cells', 'from tumors'], fill: tx('lymph') },
    ] },
  car: { head: 'CAR-T cells · join at step 4', lens: lensCar,
    labels: [
      { to: 'car', name: 'CAR', gloss: ['a synthetic receptor'], fill: ROLE.drug.text, b: [-26, -2] },
      { to: 'antigen', name: 'Surface protein', gloss: ['read directly:', 'no MHC needed'], fill: ROLE.antigen.text, b: [-16, 5.5] },
      { note: true, name: 'Still to do', gloss: ['travel, get in', 'and kill'], fill: tx('cd8') },
    ] },
  eng: { head: 'T-cell engagers · join at step 4', lens: lensEngager,
    labels: [
      { to: 'engager', name: 'T-cell engager', gloss: ['grips CD3 and', 'a tumor protein'], fill: ROLE.drug.text, b: [15, -8] },
      { to: 'antigen', name: 'Surface protein', gloss: ['bound directly: no MHC', 'needed (most engagers)'], fill: ROLE.antigen.text, b: [14, 6] },
      { note: true, name: 'Still to do', gloss: ['travel, get in', 'and kill'], fill: tx('cd8') },
    ] },
};
/** the braked killer's three labels */
function braked(grips, brakes) {
  return [
    { to: 'plus', name: 'Recognition: +', gloss: grips, fill: tx('cd8'), c: 'UL', b: [-2, -17] },
    { to: 'chip', name: 'PD-L1 on PD-1', gloss: brakes, fill: ROLE.brake.text, c: 'UR', b: [15, -10] },
    { to: 'cell', name: 'No kill', gloss: ['the cancer cell lives'], fill: tx('cancer'), c: 'LR', b: [12, 10] },
  ];
}
// the panel a therapy preview shows
const PANEL_OF = { radiation: 'rad', vaccine: 'vac', 'anti-ctla4': 'ctla4', 'anti-pd1': 'pd1', 'tgfb-block': 'tgf', 'car-t': 'car', bispecific: 'eng' };

// ------------------------------------------------------------------ the treatments' lenses
// At the left two cells in contact, at the right that contact at molecular scale: the same molecules in both.
/** the lens over a contact and its ground: two cells' membranes, gap nm apart, s px per nm */
function lensOn(p, { cx, cy, r }, src, { per = 0.0425, dy = 0, bottom = 'cancer', gap, layout }) {
  // the source's ring stands on the contact, and its two lines leave between the cells, over open ground
  F.sourceRing(p, src);
  const a0 = Math.asin((src.y - cy) / r) / D2R;
  for (const sg of [-1, 1]) {
    const [x1, y1] = F.polar(src.x, src.y, src.r, sg * 24), [x2, y2] = F.polar(cx, cy, r, 180 - a0 - sg * 9.5);
    F.el('line', { x1, y1, x2, y2, stroke: F.INK2, 'stroke-width': 0.75 }, p);
  }
  const lp = F.loupe(p, { cx, cy, r, layout }), s = r * per, I = lp.inner;
  RIMS.set(lp.grp, [cx, cy, r]);
  const G = F.contactGround(I, { box: [-r, -r, r, r], s, top: 'cd8', bottom, round: r, y: dy * s, wave: r > 130, ...(gap ? { gap } : {}) });
  const mol = F.g(I), sig = F.g(I), off = { pad: 4, keepOut: [mol] };
  return { I, s, G, mol, sig, off, r, m: (q) => lp.map(q[0], q[1]), chip: (x, sign, state) => { const [a, b] = G.top.chip(x, 3); F.chip(sig, { x: a, y: b, r: chipR(s), sign, state }); } };
}
/** the receptor on a neoantigen in MHC I, ringed, its + in the T cell */
function matched(L, nm, x) {
  const { G, s, mol, sig, off } = L;
  F.tcr(wrapG(mol, nm, 'tcr', { fill: tx('cd8'), ...off }), { ...G.foot('top', x), s, labels: false });
  F.mhc1(wrapG(mol, nm, 'mhc', { fill: ROLE.self.text, ...off }), { ...G.foot('bottom', x), s, peptide: 'neo', labels: false });
  const y = G.at(x).yMid + 0.6 * s, r = 4.2 * s;
  F.recognition(sig, { x, y, r, line: 'cd8', chip: false });
  L.chip(x, 1, 'on');
  return { x, y, r };
}
/** the two cells: a T cell (a: its draw and options) docked on its target (b), their pairs closed; ring: the lens's source */
function contactPair(p, Q, nm, { a, b, pairs, ang = -90, gap = null, top, bottom }) {
  const D = F.dock(p, { a: { r: Q.rt, ...a }, b: typeof b.edge === 'function' ? b : { x: Q.x, y: Q.y + Q.rc, r: Q.rc, ...b }, ang, pairs, gap });
  if (top) call(nm, D.a.grp, top, tx('cd8'));
  if (bottom) call(nm, D.b.grp, bottom, tx(bottom === 'dc' ? 'dc' : 'cancer'));
  return D;
}
const capsOf = (D, Q, names, low, up = 14) => [[[Q.x, D.a.y - D.a.r - up], names[0], tx('cd8')], [[Q.x, low], names[1], names[2]]];

function lensPd1(p, Pn, nm, layout) {
  const Q = Pn.pair, pr = Math.max(3, Q.rt * 0.13);
  const D = contactPair(p, Q, nm, { top: 'tcell', bottom: 'cancer', gap: Q.rt * 0.74, a: { draw: F.killerT, seed: 4, granules: true }, b: { draw: F.cancerCell, seed: 6, pins: [-32, 18, 78, 134, 196].map((deg) => ({ deg, pin: 'pdl1', len: pr, r: pr * 0.86 })) },
    pairs: [{ a: { pin: 'tcr', cup: pr * 1.3, len: pr * 2 }, b: { pin: 'mut', r: pr, len: pr * 0.5 }, off: -Q.rt * 0.38 }] });
  // the contact holds what the lens shows, in its order: recognition, PD-L1 with nothing to bind, PD-1 under the drug
  { const [x, y] = D.contact.at(Q.rt * 0.04).b; F.pdl1Pin(D.b.grp, { x, y, ang: -90, len: pr * 0.7, r: pr * 0.86 }); }
  { const [x, y] = D.contact.at(Q.rt * 0.38).a, pd = F.pd1Pin(D.a.grp, { x, y, ang: 90, len: pr, r: pr * 0.9 }); F.yPin(D.a.grp, { x, y, ang: 7, tip: [pd.head[0] + pr * 0.7, pd.head[1]], size: Q.rt * 0.27, lobed: true }); }
  for (const d of [-152, -92, -34]) { const [x, y, n] = D.a.edge(d, 0), pd = F.pd1Pin(D.a.grp, { x, y, ang: n, len: pr, r: pr * 0.9 }); F.yPin(D.a.grp, { x, y, ang: n, tip: pd.tip, size: Q.rt * 0.36, lobed: true }); }
  const L = lensOn(p, Pn.lens, { x: D.contact.x + Q.rt * 0.18, y: D.contact.y, r: Q.rt * 0.87 }, { layout }), { s, G, mol, off } = L, N = (q) => q * s;
  const ok = matched(L, nm, N(-10));
  // PD-L1 with nothing to bind; PD-1 under the drug, which lies on the face PD-L1 would take
  const lone = F.pdl1(wrapG(mol, nm, 'pdl1', { fill: ROLE.pdl1.text, ...off }), { ...G.foot('bottom', N(1.5)), s, flip: true, labels: false });
  const pd = F.pd1(wrapG(mol, nm, 'pd1', { fill: tx('cd8'), ...off }), { ...G.foot('top', N(9.5)), s, flip: true, labels: false });
  const ab = F.igg(wrapG(mol, nm, 'drugPd1', { fill: ROLE.drug.text, ...off }), { on: pd, s, labels: false });
  L.chip(N(9.5), -1, 'off');
  return { pts: { drug: L.m(ab.at.hinge), pdl1: L.m(lone.at.igc || lone.at.side), tcr: L.m(F.polar(ok.x, ok.y, ok.r, 70)) }, caps: capsOf(D, Q, ['Killer T cell', 'Cancer cell', tx('cancer')], Q.y + Q.rc * 2 + 28, Q.rt * 0.86 + 8) };
}

function lensCtla4(p, Pn, nm, layout) {
  const Q = Pn.pair, pr = Math.max(3, Q.rt * 0.13);
  const dc = F.dendritic(p, { x: Q.x, y: Q.y + Q.rc * 0.72, r: Q.rc * 0.7, arms: 5, seed: 87, state: 'mature', emph: 'subject' });
  shows(dc, -89, pr * 0.8);
  call(nm, dc.grp, 'dc', tx('dc'));
  const D = onDendritic(wrapG(p, nm, 'tcell', { fill: tx('cd8') }), dc, -89, { draw: F.tCell, kind: 'cd8', r: Q.rt, seed: 4, state: 'resting', granules: false }, pr);
  const covered = (deg, turn, k) => { const [x, y, n] = D.cell.edge(deg, 0), [fx1, fy1, fa] = F.ctla4Pin(D.cell.grp, { x, y, ang: n, r: pr * 1.05, len: pr * 1.6 }).faces[1]; F.yPin(D.cell.grp, { x, y, ang: fa + turn, tip: [fx1, fy1], size: Q.rt * k, lobed: true }); };
  for (const d of [-150, -76]) covered(d, 0, 0.36);
  covered(33, -6, 0.27);   // beside the contact, where the lens looks
  const L = lensOn(p, Pn.lens, { x: D.at[0] + Q.rt * 0.64, y: D.at[1] - Q.rt * 0.22, r: Q.rt * 0.95 }, { layout, bottom: 'dc' }), { s, G, mol, off } = L, N = (q) => q * s;
  matched(L, nm, N(-13));
  // the second signal: CD28 on B7. CTLA-4 under the drug, so B7 stays with CD28
  const c28 = F.cd28(wrapG(mol, nm, 'cd28', { fill: ROLE.cd28.text, ...off }), { ...G.foot('top', N(-2)), s, labels: false });
  F.b7(wrapG(mol, nm, 'b7', { fill: tx('dc'), ...off }), { ...G.foot('bottom', N(-2)), s, labels: false });
  L.chip(N(-2), 1, 'on');
  const ct = F.ctla4(wrapG(mol, nm, 'ctla4', { fill: tx('cd8'), ...off }), { ...G.foot('top', N(9)), s, flip: true, labels: false });
  const ab = F.igg(wrapG(mol, nm, 'drugCtla4', { fill: ROLE.drug.text, ...off }), { on: ct, s, labels: false });
  const cap = capsOf({ a: D.cell }, Q, ['Killer T cell', 'Dendritic cell', tx('dc')], Q.y + Q.rc * 2.2 + 18, Q.rt * 0.9 + 8);
  return { pts: { drug: L.m(ab.at.hinge), cd28: L.m(c28.at.igv2) }, caps: cap };
}

function lensCar(p, Pn, nm, layout) {
  const Q = Pn.pair, pr = Math.max(3, Q.rt * 0.13);
  const D = contactPair(p, Q, nm, { top: 'carT', bottom: 'hider', a: { draw: F.carT, seed: 4, car: carsOff(90) }, b: { draw: F.cancerCell, seed: 3, pins: [-40, 6, 52, 98, 144, 190].map((deg) => ({ deg, pin: 'antigen', len: pr, r: pr * 0.9 })) },
    pairs: [{ a: { pin: 'car', size: pr * 2.7 }, b: { pin: 'antigen', r: pr, len: pr } }] });
  const L = lensOn(p, Pn.lens, { x: D.contact.x, y: D.contact.y, r: Q.rt * 0.42 }, { layout, per: 0.041, dy: 3 }), { s, G, mol, sig, off } = L, N = (q) => q * s;
  const cw = wrapG(mol, nm, 'car', { fill: ROLE.drug.text, ...off }), aw = wrapG(mol, nm, 'antigen', { fill: ROLE.antigen.text, ...off });
  const made = [-8, 6].map((q) => {
    const x = N(q), cr = F.car(cw, { ...G.foot('top', x), s, labels: false }), ag = F.antigen(aw, { ...G.foot('bottom', x), s, labels: false }), y = (cr.at.tip[1] + ag.at.face[1]) / 2;
    F.recognition(sig, { x, y, r: 3.6 * s, line: 'cd8', chip: false });
    const [, top] = G.top.chip(x, 3);
    F.chip(sig, { x: x + N(4.4), y: top, r: chipR(s), sign: 1, state: 'on' });
    return { cr, ag };
  });
  F.antigen(aw, { ...G.foot('bottom', N(15)), s, labels: false });
  return { pts: { car: L.m(made[0].cr.at.scfv), antigen: L.m(made[1].ag.at.head) }, caps: capsOf(D, Q, ['CAR-T cell', 'Cancer cell', tx('cancer')], Q.y + Q.rc * 2 + 28, Q.rt * 0.5 + 8) };
}

function lensEngager(p, Pn, nm, layout) {
  const Q = Pn.pair, pr = Math.max(3, Q.rt * 0.13), gap = Q.rt * 1.05;
  const D = contactPair(p, Q, nm, { top: 'tcell', bottom: 'hider', a: { draw: F.killerT, seed: 4 }, gap, b: { draw: F.cancerCell, seed: 3, pins: [-40, 6, 52, 98, 144, 190].map((deg) => ({ deg, pin: 'antigen', len: pr, r: pr * 0.9 })) }, pairs: [] });
  // the engager at cell scale: its upper arm on CD3 beside the receptor, its lower one on a surface protein
  const top = D.contact.at(0).a, bot = D.contact.at(0).b, ag = F.antigenPin(D.b.grp, { x: bot[0], y: bot[1], ang: -90, len: pr * 0.7, r: pr * 0.86 });
  receptors(D.a.grp, D.a, [150, 214, 270, 326], pr);
  F.tcrPin(D.a.grp, { x: top[0] - pr * 2.2, y: top[1], ang: 90, len: pr * 1.5, cup: pr });
  const cd3 = F.cd3Pin(D.a.grp, { x: top[0], y: top[1], ang: 90, len: pr * 1.05, r: pr * 0.85 }).tip;
  F.engagerBridge(wrapG(p, nm, 'engager', { fill: ROLE.drug.text, pad: 6, keepOut: [D.a.grp, D.b.grp] }), { x1: cd3[0], y1: cd3[1] - 0.6, x2: ag.tip[0], y2: ag.tip[1], h: pr * 1.5 });
  // drawn with a wider cleft than the pairs above, so the engager stands clear between its two targets
  const L = lensOn(p, Pn.lens, { x: D.contact.x, y: D.contact.y, r: Q.rt * 0.5 }, { layout, gap: 25, per: 0.0375 }), { s, G, mol, off } = L, N = (q) => q * s;
  const x = N(-7), tc = F.tcr(wrapG(mol, nm, 'cd3', { fill: tx('cd8'), ...off }), { ...G.foot('top', x), s, labels: false });
  const aw = wrapG(mol, nm, 'antigen', { fill: ROLE.antigen.text, ...off }), xc = tc.at.cd3R[0] + 1.3 * s, xa = xc + 4.4 * s;
  const ag2 = F.antigen(aw, { ...G.foot('bottom', xa), s, labels: false });
  F.antigen(aw, { ...G.foot('bottom', N(15)), s, labels: false });
  const en = F.engager(wrapG(mol, nm, 'engager', { fill: ROLE.drug.text, ...off }), { top: [xc, tc.at.cd3R[1] + 1.5 * s], bot: ag2.at.face, s });
  L.chip(x, 1, 'on');
  const free = G.foot('bottom', N(15));
  return { pts: { engager: L.m(en.at.mid), antigen: L.m([free.x + 0.8 * s, free.y - 4.6 * s]) }, caps: capsOf(D, Q, ['T cell', 'Cancer cell', tx('cancer')], Q.y + Q.rc * 2 + 28, 26) };
}

// ------------------------------------------------------------------ module CSS (the HTML card and tray)
const CSS = `
[data-figure="${ID}"] .cw-node { cursor: pointer; outline: none; }
[data-figure="${ID}"] .c7-node { outline: none; }
[data-figure="${ID}"] .fk-label.is-back { opacity: 0; }
/* a drug label's leader ends on the molecule's hinge, its middle: let a tap there reach the molecule */
[data-figure="${ID}"] .c7-labels .fk-label { pointer-events: none; }
[data-figure="${ID}"] .cw-node:focus-visible .c7-focus { opacity: 1; }
[data-figure="${ID}"] .c7-focus { opacity: 0; }
[data-figure="${ID}"] .c7-card { flex: 1 1 100%; display: grid; gap: var(--s-3) var(--s-5); padding: var(--s-4) 0 var(--s-2); border-top: 1px solid var(--rule); font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2); }
[data-figure="${ID}"] .c7-card__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.3rem 0.9rem; }
[data-figure="${ID}"] .c7-card__kicker { margin: 0; font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent); }
[data-figure="${ID}"] .c7-card__title { margin: 0; font-family: var(--font-display); font-variation-settings: var(--fraunces-soft); font-size: 1.2rem; font-weight: 540; line-height: 1.25; color: var(--ink); }
[data-figure="${ID}"] .c7-card__cols { display: grid; gap: var(--s-3) var(--s-5); }
@container fig (min-width: 760px) { [data-figure="${ID}"] .c7-card__cols { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
[data-figure="${ID}"] .c7-h { margin: 0 0 0.2rem; font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3); }
[data-figure="${ID}"] .c7-sec p, [data-figure="${ID}"] .c7-card p { margin: 0; }
[data-figure="${ID}"] .c7-term { cursor: help; color: inherit; text-decoration: underline dotted; text-decoration-thickness: 1.5px; text-underline-offset: 0.18em; text-decoration-color: var(--ink-3); border-radius: 3px; }
[data-figure="${ID}"] .c7-term:hover { text-decoration-color: var(--accent); color: var(--ink); }
[data-figure="${ID}"] .c7-term:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .c7-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); }
[data-figure="${ID}"] .c7-break .ico { color: var(--c-inhibit); }
[data-figure="${ID}"] .c7-restore .ico { color: var(--ink-3); }
[data-figure="${ID}"] .c7-broken-note { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3rem 0.6rem; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .c7-broken-note b { color: var(--c-inhibit); font-weight: 700; }
/* the overview's list: four aligned columns; in each unit the number, then the name over its place */
[data-figure="${ID}"] .c7-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.15rem 0.6rem; }
[data-figure="${ID}"] .c7-list button { all: unset; box-sizing: border-box; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; gap: 0.05rem 0.55rem; width: 100%; min-height: 2.25rem; padding: 0.3rem 0.5rem; border-radius: var(--r-sm); cursor: pointer; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .c7-list button:hover { background: var(--paper-2); color: var(--ink); }
[data-figure="${ID}"] .c7-list button:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
[data-figure="${ID}"] .c7-list .n { min-width: 1.1em; font-weight: 700; color: var(--ink-3); font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] .c7-list .t { font-weight: 600; color: var(--ink); }
[data-figure="${ID}"] .c7-list .w { grid-column: 2; color: var(--ink-3); font-size: var(--text-2xs); }
[data-figure="${ID}"] .c7-list .is-broken .t::after { content: " ⊣"; color: var(--c-inhibit); font-weight: 700; }
@media (pointer: coarse) { [data-figure="${ID}"] .c7-list button { min-height: 2.75rem; } }
@container fig (max-width: 599.98px) { [data-figure="${ID}"] .c7-list { display: none; } }
[data-figure="${ID}"] .c7-result { padding-top: var(--s-3); border-top: 1px solid var(--rule); }
[data-figure="${ID}"] .c7-result__head { display: flex; align-items: center; flex-wrap: wrap; gap: 0.4rem 0.55rem; margin: 0 0 0.35rem !important; font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 650; color: var(--ink); }
[data-figure="${ID}"] .c7-result p + p { margin-top: 0.45em; }
[data-figure="${ID}"] .c7-detail { color: var(--ink-3); }
[data-figure="${ID}"] .c7-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 0.75rem; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .c7-status { display: inline-flex; gap: 0.35rem; align-items: baseline; }
[data-figure="${ID}"] .c7-status b { font-weight: 650; color: var(--ink-2); }
[data-figure="${ID}"] .cw-chapter-link { font-weight: 600; white-space: nowrap; }
[data-figure="${ID}"] .c7-tray { flex: 1 1 100%; display: grid; gap: var(--s-3); padding-top: var(--s-3); border-top: 1px solid var(--rule); }
[data-figure="${ID}"] .c7-tray__toggle { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 0.6rem; min-height: 2.75rem; padding: 0.2rem 0.4rem; margin: -0.2rem -0.4rem; border-radius: var(--r-sm); cursor: pointer; font-family: var(--font-ui); font-size: var(--text-ui); font-weight: 620; color: var(--ink); }
[data-figure="${ID}"] .c7-tray__toggle:hover { background: var(--paper-2); }
[data-figure="${ID}"] .c7-tray__toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .c7-tray__toggle .ico { width: 1.1rem; height: 1.1rem; color: var(--ink-3); transition: transform var(--dur-2); }
[data-figure="${ID}"] .c7-tray__toggle[aria-expanded="true"] .ico { transform: rotate(180deg); }
[data-figure="${ID}"] .c7-part { padding: 0.15rem 0.45rem; border-radius: var(--r-pill); background: color-mix(in srgb, var(--c-drug) 16%, transparent); color: color-mix(in srgb, var(--c-drug-deep) 82%, #000); font-size: var(--text-2xs); font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) [data-figure="${ID}"] .c7-part { color: var(--c-drug); } }
:root[data-theme="dark"] [data-figure="${ID}"] .c7-part { color: var(--c-drug); }
[data-figure="${ID}"] .c7-tray__body[hidden] { display: none; }
[data-figure="${ID}"] .c7-tray__body { display: grid; gap: var(--s-3); }
[data-figure="${ID}"] .c7-tray__body.is-new { animation: fade-up var(--dur-3) var(--ease-out); }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .c7-tray__body.is-new { animation: none; } }
[data-figure="${ID}"] .c7-tray__hint { margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .c7-tray__families { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-3) var(--s-4); }
[data-figure="${ID}"] .c7-tray .chips__label { font-size: var(--text-2xs); font-weight: 650; letter-spacing: 0.04em; color: var(--ink-3); }
@container fig (max-width: 899.98px) { [data-figure="${ID}"] .c7-tray__families { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container fig (max-width: 419.98px) { [data-figure="${ID}"] .c7-tray__families { grid-template-columns: minmax(0, 1fr); } }
[data-figure="${ID}"] .stepper .step-count { display: none; }
[data-figure="${ID}"] .c7-stepname { display: none; margin-inline: 0.5rem 0.75rem; font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-2); white-space: nowrap; }
@container fig (max-width: 599.98px) { [data-figure="${ID}"] .c7-stepname { display: inline-block; } }
`;

/** a label whose leader runs under the open name card steps back with it, whole (the kit does so for one whose words the card covers) */
function stepBack(root, open) {
  const p = open ? root.querySelector('.fk-card-plate')?.getBoundingClientRect() : null;
  for (const l of root.querySelectorAll('.fk-label')) {
    const cut = p && [...l.querySelectorAll('path.fk-lead')].some((q) => { const M = q.getScreenCTM(), n = q.getTotalLength(); return M && Array.from({ length: 21 }, (_, i) => q.getPointAtLength((n * i) / 20).matrixTransform(M)).some((c) => c.x > p.left - 2 && c.x < p.right + 2 && c.y > p.top - 2 && c.y < p.bottom + 2); });
    l.classList.toggle('is-back', !!cut);
  }
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap, h } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(h('style', { id: `${ID}-style`, html: CSS }));
  ctx.tag('Not to scale');

  // ---------------------------------------------------------------- state (survives redraws)
  const S = { broken: null, pv: null };   // the broken step (1–7 | null), the previewed therapy (id | null)
  let stepper = null;
  let E = null;            // what draw() drew
  let trans = null;        // a break or preview change fading in, outside the stepper's timeline
  // The first view shows the large wheel alone. Every other picture (a panel, a locator medallion) gets its group at
  // once, which the tour's timeline fades, and is drawn into it in the browser's idle time, or at the first gesture.
  let todo = [], idler = null;
  const draws = (work) => { todo.push(work); if (!idler) idler = F.later(() => { todo.shift()?.(); if (todo.length) return false; idler = null; names.sync(); return true; }); };
  const drawAll = () => { const h = idler; idler = null; h?.cancel(); while (todo.length) todo.shift()(); };
  const names = F.namer(ctx, { chars: 42, onChange: (rec) => { if (rec && E) cutRing(rec); if (E) stepBack(E.root, rec); } });
  /** the ring round a named part of a lens stops at the lens's rim */
  function cutRing(rec) {
    let n = rec.node;
    while (n && !RIMS.has(n)) n = n.parentNode;
    const layer = E.root.querySelector('.fk-card'), ring = layer?.firstElementChild;
    if (!n || !ring) return;
    const [cx, cy, r] = RIMS.get(n), id = F.uid(E.root, 'c7cut');
    F.el('circle', { cx, cy, r }, F.el('clipPath', { id }, layer));
    ring.setAttribute('clip-path', `url(#${id})`);
  }

  // ---------------------------------------------------------------- what each state shows
  // tour index i (0 overview, 1–7 a step, 8 your turn) → the look of every part
  function look(i) {
    const sel = i >= 1 && i <= 7 ? i : null;
    const b = S.broken, pv = S.pv ? therapyPreview(S.pv) : null;
    const byo = !!(pv && BYO.has(S.pv));
    const acts = new Set(pv && !byo ? pv.rings.acts : []), also = new Set(pv && !byo ? pv.rings.also : []);
    const skip = new Set(byo ? pv.therapy.skips : []), repl = new Set(byo ? pv.therapy.replaces : []);
    const e = {};
    for (let k = 1; k <= 7; k++) {
      let v;
      if (b) v = k === b ? 1 : k === sel ? 0.6 : 0.32;
      else if (pv) {
        if (byo) v = skip.has(k) ? 0.32 : 1;
        else v = acts.has(k) ? 1 : also.has(k) ? 0.6 : 0.32;
        if (sel) v = k === sel ? 1 : Math.min(v, 0.6);
      } else v = sel ? (k === sel ? 1 : 0.4) : 1;
      e[k] = v;
    }
    const variant = {};
    for (let k = 1; k <= 7; k++) {
      // a ready-made killer is drawn as itself wherever it works (a broken step 6 is the lost MHC, which it does without)
      const carK = S.pv === 'car-t' && [4, 5, 7].includes(k);
      variant[k] = k === b ? (carK ? 'carBroken' : 'broken') : carK || (S.pv === 'car-t' && k === 6) ? 'car' : S.pv === 'bispecific' && k === 6 ? 'eng' : 'ok';
    }
    // the lines under each name: the step's state, then where a treatment acts (on the next line when
    // the step is also broken)
    const tags = {};
    for (let k = 1; k <= 7; k++) {
      const t = k === b ? ['broken'] : skip.has(k) ? ['skip'] : repl.has(k) ? ['noMHC'] : [];
      const site = acts.has(k) ? 'acts' : also.has(k) ? 'also' : null;
      if (site) t.push(t.length ? `${site}2` : site);
      tags[k] = t;
    }
    // the panel: a treatment's own (unless a ready-made killer meets a broken 4, 5 or 7), else the step's
    let panel = 'over';
    if (byo && [4, 5, 7].includes(b)) panel = S.pv === 'car-t' ? `s${b}bc` : `s${b}b`;
    else if (pv) panel = PANEL_OF[S.pv];
    else if (sel) panel = sel === b ? `s${sel}b` : `s${sel}`;
    else if (b) panel = `s${b}b`;
    const join = byo ? (S.pv === 'car-t' ? 'car' : 'eng') : null;
    return {
      sel, e, variant, tags, panel, acts, also,
      arrow: (k) => (b ? (k === b ? 0.28 : 0.45) : (e[k] < 0.5 && e[(k % 7) + 1] < 0.5 ? 0.5 : 1)),
      block: b, centre: b ? (join && b <= 3 ? `stalled${b}${join}` : `stalled${b}`) : 'running',
      join,
    };
  }
  // the composition a state takes: the wheel leads only in the overview panel (the overview and "Your
  // turn" with nothing broken or previewed); every other state is a scene beside the locator
  const sceneLed = (Lk) => Lk.panel !== 'over';
  // a locator step is lit (a medallion with its emblem) where the built wheel drew it at 1 or 0.6, else a
  // number badge
  const litOf = (Lk, k) => Lk.e[k] >= 0.5;
  // a step the stall leaves idle (every unlit step while one is broken) or a ready-made killer skips: its
  // badge and name grey out and its stretch of road is veiled, so the stall (or the skip) is drawn
  const idle = (Lk, k) => !litOf(Lk, k) && ((Lk.block && k !== Lk.block) || Lk.tags[k].includes('skip'));
  /** a locator step's name and tags as a state shows them, and the key of the block drawn so. A step that
   *  works without MHC under a ready-made killer keeps its name at full strength: it is not skipped. */
  function labSpec(Lk, k) {
    const lit = litOf(Lk, k), isB = Lk.block === k, dim = idle(Lk, k);
    const alpha = lit && !Lk.tags[k].includes('noMHC') ? Math.max(0.55, Lk.e[k]) : 1;
    const tags = E.G.loc.tags === false ? [] : Lk.tags[k];
    return { k, lit, isB, dim, alpha, tags, key: `${lit ? 'm' : 's'}${isB ? 'b' : ''}${dim ? 'd' : ''}${alpha}|${tags.join(',')}` };
  }
  /** the idle steps' stretches of road, as runs round the loop: [first pos, last pos] (a step's stretch runs
   *  from half a step before it to half a step after) */
  function idleRuns(Lk) {
    const on = [1, 2, 3, 4, 5, 6, 7].map((k) => idle(Lk, k));
    if (!on.some(Boolean)) return [];
    const start = on.findIndex((v, i) => !v && on[(i + 1) % 7]);   // a busy step followed by an idle one
    const runs = [];
    for (let j = 1; j <= 7; j++) {
      const i = (start + j) % 7;
      if (!on[i]) continue;
      const last = runs.at(-1);
      if (last && last[1] === start + j - 1) last[1] = start + j; else runs.push([start + j, start + j]);
    }
    return runs.map(([a, b]) => [a - 0.5, b + 0.5]);
  }
  const veilKey = (Lk) => idleRuns(Lk).map(([a, b]) => `${a}:${b}`).join(',');
  /** the phone's status lines for the tagged steps: one per tag, its steps named or numbered ("broken" is
   *  the status line's) */
  function tagLines(Lk) {
    const by = new Map();
    for (let k = 1; k <= 7; k++) {
      for (const t of Lk.tags[k]) {
        const b = t.replace(/2$/, '');
        if (b === 'broken') continue;
        if (!by.has(b)) by.set(b, []);
        by.get(b).push(k);
      }
    }
    return ['acts', 'also', 'skip', 'noMHC'].filter((t) => by.has(t)).map((t) => {
      const ks = by.get(t);
      const run = ks.length > 2 && ks.every((k, i) => !i || k === ks[i - 1] + 1);
      const who = ks.length === 1 ? `${ks[0]} ${STEPS[ks[0] - 1].short}` : run ? `${ks[0]}–${ks.at(-1)}` : `${ks.slice(0, -1).join(', ')} and ${ks.at(-1)}`;
      return { tag: t, who, key: `${t}${ks.join('')}` };
    });
  }
  const statusKey = (Lk) => (E.G.status?.block ? `${Lk.centre}|${tagLines(Lk).map((l) => l.key).join(',')}` : Lk.centre);
  /** the large wheel's transform, as an attribute (one structure, so a tween interpolates each number and
   *  its centre travels in a straight line): at home when it leads, else shrunk onto the locator (it has
   *  faded out by then) */
  function bigXform(scene) {
    const W = E.G.W, C = E.G.loc;
    if (!scene) return { attr: { transform: 'translate(0 0) scale(1)' } };
    const s = C.R / (W.kind === 'circle' ? W.R : Math.sqrt(W.rx * W.ry));
    return { attr: { transform: `translate(${fx(C.cx - s * W.cx)} ${fx(C.cy - s * W.cy)}) scale(${fx(s)})` } };
  }

  /** [element, opacity] for every part a state sets, and [element, scale] for the medallions */
  function targets(Lk) {
    const out = [], sc = [];
    const scene = sceneLed(Lk);
    out.push([E.big, scene ? 0 : 1], [E.loc, scene ? 1 : 0]);
    for (let k = 1; k <= 7; k++) {
      const M = E.med[k], lit = litOf(Lk, k);
      const isB = Lk.block === k, site = !isB && (Lk.acts.has(k) || Lk.also.has(k));
      out.push([M.medG, lit ? 1 : 0], [M.smallG, lit ? 0 : 1]);
      // the emblem at the step's strength while its medallion shows; it holds still while the medallion is
      // hidden (a fade under a medallion being hidden in the same step would read its start as 0)
      for (const [vk, node] of Object.entries(M.emb)) out.push([node, vk === Lk.variant[k] ? (lit ? Lk.e[k] : 1) : 0]);
      out.push([M.selRing, Lk.sel === k ? 1 : 0]);
      out.push([M.badgeN, isB || site ? 0 : 1], [M.badgeB, isB ? 1 : 0], [M.badgeD, site ? 1 : 0]);
      const grey = idle(Lk, k) ? 0.4 : 1;
      out.push([M.small3, site ? 0 : grey], [M.smallD, site ? grey : 0]);
      if (M.labs.size) { const lk = labSpec(Lk, k).key; for (const [key, node] of M.labs) out.push([node, key === lk ? 1 : 0]); }
      out.push([M.chev, isB ? 0 : Lk.arrow(k)], [M.block, isB ? 1 : 0]);
      sc.push([M.scaleG, Lk.sel === k ? 1.08 : 1, M.origin]);
    }
    const vk = veilKey(Lk);
    for (const [key, node] of E.veils) out.push([node, key === vk ? 1 : 0]);
    const sk = statusKey(Lk);
    for (const [key, node] of E.status) out.push([node, key === sk ? 1 : 0]);
    for (const [key, node] of Object.entries(E.join)) out.push([node, key === Lk.join ? 1 : 0]);
    for (const [key, node] of E.panels) out.push([node, key === Lk.panel ? 1 : 0]);
    if (E.zones) out.push([E.zones, Lk.sel || Lk.block ? 0.7 : 1]);
    const off = litOf(Lk, 7) === litOf(Lk, 2) ? 'mid' : litOf(Lk, 7) ? 'right' : 'left', word = E.tumorName.has(off) ? off : 'mid';
    for (const [key, node] of E.tumorName) out.push([node, key === word ? 1 : 0]);
    return { out, sc, scene };
  }
  // GSAP's autoAlpha reads a part whose ancestor is visibility-hidden, at opacity 1, as starting from 0,
  // so a seek back to a step would land it at 0. So nothing that fades sits under an ancestor that
  // autoAlpha hides: the two wheels are hidden with display (and fade by opacity), and the parts inside a
  // locator medallion or badge (E.inner: emblems, rings, badges) fade by opacity alone, their medallion or
  // badge doing the hiding.
  const isWheel = (el) => el === E.big || el === E.loc;
  const opOf = (el) => (el.style.opacity === '' ? 1 : parseFloat(el.style.opacity));
  const alphaOf = (el) => (isWheel(el) ? (el.style.display === 'none' ? 0 : opOf(el)) : E.inner.has(el) ? opOf(el) : el.style.visibility === 'hidden' ? 0 : opOf(el));
  function setShown(el, v) {
    if (isWheel(el)) { el.style.opacity = String(v); el.style.display = v < 0.01 ? 'none' : 'inline'; }
    else if (E.inner.has(el)) el.style.opacity = String(Math.round(v * 1000) / 1000);
    else F.setAutoAlpha(el, v);   // as GSAP writes it (visibility inherit), so a step's fade reads its start from the element
  }
  /** fade a part to v: a wheel by opacity, shown before it fades in and removed once faded out */
  function fadePart(tl, el, v0, v, [at, dur]) {
    if (isWheel(el)) {
      if (v > v0) tl.set(el, { display: 'inline' }, at);
      tl.to(el, { opacity: v, duration: dur, ease: FADE }, at);
      if (v < 0.01) tl.set(el, { display: 'none' }, at + dur);
    } else if (E.inner.has(el)) tl.to(el, { opacity: v, duration: dur, ease: FADE }, at);
    else F.fade(tl, el, v, at, { dur, ease: FADE });
  }
  function setLook(Lk) {
    const { out, sc, scene } = targets(Lk);
    for (const [el, v] of out) setShown(el, v);
    F.readTransforms(gsap, sc.map(([el]) => el));   // every scaled medallion read from one layout, not one each
    for (const [el, s, o] of sc) gsap.set(el, { scale: s, svgOrigin: o });
    gsap.set(E.big, bigXform(scene));
  }
  function reset() { if (!E) return; ensure(); setLook(look(0)); }
  /** when a part fades: [delay, duration]. The large wheel fades out while it shrinks onto the locator (and
   *  in while it grows back); the locator comes in as it lands; panels after the wheel's parts. */
  function timing(el, out) {
    if (el === E.big) return out ? [0, 0.6] : [0.1, 0.7];
    if (el === E.loc) return out ? [0, 0.35] : [0.3, 0.5];
    return out ? [0, 0.35] : [E.panelSet.has(el) ? 0.25 : 0.1, 0.55];
  }
  function enterStep(tl, i) {
    if (i === 0) return;
    const A = targets(look(i - 1)), B = targets(look(i));
    B.out.forEach(([el, v], j) => {
      const v0 = A.out[j][1];
      if (Math.abs(v - v0) < 1e-3) return;
      fadePart(tl, el, v0, v, timing(el, v < v0));
    });
    B.sc.forEach(([el, s, o], j) => { if (s !== A.sc[j][1]) tl.to(el, { scale: s, svgOrigin: o, duration: 0.7, ease: MOVE }, 0); });
    if (A.scene !== B.scene) tl.to(E.big, { ...bigXform(B.scene), duration: 0.8, ease: MOVE }, 0);
  }
  // the panels, emblem variants, names and status every tour step needs in the current break and preview
  function ensure() {
    if (!E) return;
    for (let i = 0; i < 9; i++) {
      const Lk = look(i);
      if (!E.panels.has(Lk.panel)) drawPanel(E, Lk.panel);
      for (let k = 1; k <= 7; k++) {
        const M = E.med[k];
        if (!M.emb[Lk.variant[k]]) drawEmblem(E, k, Lk.variant[k]);
        if (E.G.loc.names) { const s = labSpec(Lk, k); if (!M.labs.has(s.key)) drawLab(E, s); }
      }
      const sk = statusKey(Lk);
      if (!E.status.has(sk)) drawStatus(E, Lk, sk);
      const vk = veilKey(Lk);
      if (vk && !E.veils.has(vk)) drawVeil(E, Lk, vk);
    }
  }
  /** one set of seven step buttons answers at a time, the set on the wheel that shows; keyboard focus on a
   *  step of the other moves to the same step once its wheel is drawn */
  function syncNodes(i = stepper?.index) {
    if (!E || i == null) return;
    const scene = sceneLed(look(i));
    const on = scene ? E.locNodes : E.bigNodes, off = scene ? E.bigNodes : E.locNodes;
    const had = Object.values(off).find((n) => n.contains(document.activeElement));
    for (const n of Object.values(off)) { n.setAttribute('class', 'c7-node'); n.setAttribute('tabindex', '-1'); n.setAttribute('aria-hidden', 'true'); }
    for (const n of Object.values(on)) { n.setAttribute('class', 'cw-node'); n.setAttribute('tabindex', '0'); n.removeAttribute('aria-hidden'); }
    if (!had) return;
    const to = on[had.dataset.step], wheel = scene ? E.loc : E.big;
    let n = 0;
    const tryFocus = () => {
      if (!to.isConnected || document.activeElement === to) return;
      if (wheel.style.display !== 'none') to.focus({ preventScroll: true });
      else if (++n < 90) requestAnimationFrame(tryFocus);
    };
    tryFocus();
  }

  // ---------------------------------------------------------------- drawing
  function* draw(root, L) {
    todo = [];
    const G = geom(L.name);
    const e = { root, L, G, med: {}, join: {}, status: new Map(), veils: new Map(), panels: new Map(), panelSet: new Set(), ids: root.dataset.fkIds, bigNodes: {}, locNodes: {}, inner: new Set() };
    E = e;
    e.big = F.g(root, { class: 'c7-wheel', transform: 'translate(0 0) scale(1)' });
    yield* drawBig(e);
    yield;
    e.loc = F.g(root, { class: 'c7-locator' });
    drawLocator(e);
    e.panelLayer = F.g(root, { class: 'c7-panels' });
    e.lazy = F.g(root, { class: 'c7-later' });
    // ---- the panels every tour step shows with nothing broken or previewed
    drawPanel(e, 'over', e.panelLayer);
    for (let k = 1; k <= 7; k++) drawPanel(e, `s${k}`, e.panelLayer);
    ensure();
    return e;
  }

  /** a step's button: a tap or Enter jumps the tour to the step */
  function stepButton(p, s) {
    const btn = F.g(p, { class: 'cw-node', 'data-step': s.n, role: 'button', tabindex: '0', 'aria-label': `Step ${s.n}, ${s.short}: ${plainText(s.what)}` });
    ctx.on(btn, 'click', () => stepper?.go(s.n));
    ctx.on(btn, 'keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); stepper?.go(s.n); } });
    return btn;
  }

  /** the large wheel, as the overview shows it: every step lit, the road and its places, arrows that lead,
   *  and in the hub the status and one turn of the cycle. (Its plates are the bulk of the mount: after every second one, at
   *  a yield, the page has a turn) */
  function* drawBig(e) {
    const G = e.G, W = G.W, Lp = loop(W);
    const road = F.g(e.big), arrows = F.g(e.big), meds = F.g(e.big), front = F.g(e.big);
    const words = F.g(e.big, { class: 'c7-labels' });
    // ---- the road, coloured by place (ground), a fine line of the place's own hue along each edge
    const roadTone = { tumor: F.tone('cancer', 'faint').wash, node: F.tone('lymph', 'faint').wash, blood: F.mix(F.tone('rbc', 'faint').wash, INK.plate, 0.25) };
    for (const [key, a, b, ent] of [['tumor', 3.5, 8, 'cancer'], ['node', 1, W.turn ?? 2.5, 'lymph'], ['blood', W.turn ?? 2.5, 3.5, 'rbc']]) {
      const d = F.polyD(Lp.pts(a, b, 180)), own = { d, fill: 'none', class: 'fk-ground', 'data-fk-ground': '' };
      F.el('path', { ...own, stroke: F.mix(roadTone[key], F.tone(ent).line, 0.34), 'stroke-width': W.road + 1.6 }, road);
      F.el('path', { ...own, stroke: roadTone[key], 'stroke-width': W.road }, road);
    }
    // ---- the places' names: beside their road where the stage is wide, else on it, along its outer edge between two
    // plates, all read upward; the lymph node's and the blood's name their places on a tap
    const place = (which) => {
      const [str, fill, key, pos, up] = { tumor: ['Tumor', F.tone('cancer').text, null, 5.5, 1], node: ['Lymph node', F.tone('lymph').text, 'node', 1.5, -1], blood: ['Blood', F.tone('rbc').text, 'vessel', G.onRoad?.blood ?? 2.6, -1] }[which], grp = F.g(front), q = G.place?.[which];
      if (q) F.caps(grp, q[0], q[1], str, { anchor: q[2], fill });
      else {
        const { size, track } = G.onRoad, off = W.road * 0.335 - up * size * 0.35, id = F.uid(e.root, 'c7road'), half = 0.32;
        const way = Lp.pts(pos - half, pos + half, 40), out = way.map(([x, y], i) => { const [p0, p1] = [way[Math.max(0, i - 1)], way[Math.min(40, i + 1)]], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); return [x + ((p1[1] - p0[1]) / l) * off, y - ((p1[0] - p0[0]) / l) * off]; });
        F.el('path', { id, d: F.polyD(up > 0 ? out : out.reverse()) }, F.el('defs', {}, grp));
        F.el('textPath', { href: `#${id}`, startOffset: '50%' }, F.el('text', { class: 'fk-caps', 'text-anchor': 'middle', style: `fill:${fill};font-size:${size}px;letter-spacing:${track}em` }, grp)).textContent = str;
      }
      // a narrow card, which keeps off the plates where the stage has the room
      if (key) add(names, grp, key, { fill, pad: q ? 6 : 14, gloss: F.wrap(NAMES[key][1], G.narrow ? 24 : 27), keepOut: G.narrow ? null : STEPS.map((_, i) => Lp.at(i)).map(([x, y]) => [x - W.mr, y - W.mr, 2 * W.mr, 2 * W.mr]) });
    };
    for (const which of ['tumor', 'node', 'blood']) place(which);
    // ---- arrows k → k+1, 7 → 1: the cycle, so they lead
    const half = (W.mr + (G.narrow ? 7 : 10)) / Lp.step;
    for (let k = 1; k <= 7; k++) F.arrow(arrows, Lp.pts(k - 1 + half, k - half, 16), { color: INK.type2, w: G.narrow ? 2.2 : 2.6, head: G.narrow ? 9 : 11 });
    // ---- the seven steps: round plates, each a button named beside it
    for (const s of STEPS) {
      const k = s.n, [x, y] = Lp.at(k - 1);
      const btn = (e.bigNodes[k] = stepButton(meds, s));
      emblem(F.g(btn, { 'data-fk-ids': `${e.ids}-w${k}` }), k, x, y, W.mr, 'ok');
      const [bx, by] = F.polar(x, y, W.mr, -135);
      F.badge(btn, bx, by, k, { fill: INK.type2, r: G.narrow ? 10 : 12 });
      F.el('circle', { class: 'c7-focus', cx: x, cy: y, r: W.mr + 5, fill: 'none', stroke: INK.type, 'stroke-width': 2 }, btn);
      const [dx, dy, anchor] = G.names[k];
      F.text(words, x + dx, y + dy, s.short, 'fk-name', { anchor, fill: INK.type });
      if (k % 2 === 0) yield;
    }
    // ---- the hub: the status, then one turn (a phone's lines go under the wheel)
    F.text(words, W.cx, G.hub.y, 'Cycle running', 'fk-head', { anchor: 'middle', fill: INK.type });
    F.lines(words, W.cx, G.hub.turn, ['One turn: antigen in, killers out;', 'kills can feed another round'], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  }

  // where a locator medallion's number badge sits (deg): off the medallion's side away from both of its
  // chevrons (4 and 5 below, facing the stretch between them), so a chevron or a ⊣ never runs under it
  const BADGE = { 1: -135, 2: -45, 3: -45, 4: 110, 5: 70, 6: 135, 7: -135 };
  /** the locator (ch12-resistance's wheel): the road, a chevron or a ⊣ between steps, a medallion for a lit
   *  step and a number badge for the rest; the places in its hub, the names and tags, the status and the
   *  joining killers. Names, tags, status and the veil over idle steps are drawn per state as they are
   *  needed (drawLab, drawStatus, drawVeil). */
  function drawLocator(e) {
    const G = e.G, C = G.loc, P = e.loc, small = !!C.small;
    const ang = (pos) => -90 + (pos * 360) / 7;
    const at = (pos, dr = 0) => F.polar(C.cx, C.cy, C.R + dr, ang(pos));
    const pts = (a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n));
    e.locPts = pts;
    const road = F.g(P);
    e.veilLayer = F.g(P);
    const arrows = F.g(P), nodes = F.g(P);
    e.locTxt = F.g(P);
    e.statusLayer = F.g(P);
    // ---- the road: its places' pale tones, firm enough to read as a band at this size
    const roadTone = { tumor: F.mix(F.ramp('cancer').wash, F.tone('cancer', 'context').lit, 0.8), node: F.mix(F.ramp('lymph').wash, F.ramp('lymph').body, 0.75), blood: F.mix(F.ramp('rbc').wash, F.tone('rbc', 'context').lit, 0.7) };
    for (const [key, a, b] of [['tumor', 3.5, 8], ['node', 1, 2.5], ['blood', 2.5, 3.5]]) {
      F.el('path', { d: F.polyD(pts(a, b, 60)), fill: 'none', stroke: roadTone[key], 'stroke-width': C.road, class: 'fk-ground', 'data-fk-ground': '' }, road);
    }
    // ---- the places, inside the ring toward their arcs (or where C.zones sets them from its centre, clear
    // of a lit medallion)
    e.zones = F.g(P);
    const zr = C.R * 0.42;
    const zone = (key, pos, lines, entity, p = e.zones) => {
      const at0 = C.zones?.[key] ? [C.cx + C.zones[key][0], C.cy + C.zones[key][1] - 4 + (lines.length - 1) * 7] : F.polar(C.cx, C.cy, zr, ang(pos));
      return F.lines(p, at0[0], at0[1] + 4 - (lines.length - 1) * 7, lines, 'fk-caps', { anchor: 'middle', fill: F.tone(entity).text, lh: 14 });
    };
    // on the phone the tumor's name stands off a lit step 7 or a lit step 2, whichever side it is on
    e.tumorName = new Map((small ? [['mid', 0], ['right', 7], ['left', -7]] : [['mid', 0]]).map(([key, dx]) => { const grp = F.g(e.zones, { transform: `translate(${dx} 0)` }); zone('tumor', 5.75, ['Tumor'], 'cancer', grp); return [key, grp]; }));
    zone('node', 1.75, ['Lymph', 'node'], 'lymph');
    zone('blood', 3.05, ['Blood'], 'rbc');
    for (const s of STEPS) {
      const k = s.n, pos = k - 1, [x, y] = at(pos);
      const M = (e.med[k] = { x, y, emb: {}, labs: new Map(), origin: `${fx(x)} ${fx(y)}` });
      // ---- the chevron to the next step, and the ⊣ that stands in its place after a broken step: a bar
      // across the whole road, its stem along it
      const [mx, my] = at(pos + 0.5), dir = ang(pos + 0.5) + 90;
      const hh = small ? 4 : 5, tip = F.polar(mx, my, hh * 0.6, dir);
      M.chev = F.el('path', { d: F.polyD([F.polar(tip[0], tip[1], hh * 1.5, dir + 150), tip, F.polar(tip[0], tip[1], hh * 1.5, dir - 150)]), fill: 'none', stroke: INK.lead, 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, arrows);
      M.block = F.blockMark(arrows, { x: mx, y: my, ang: dir, bar: C.road + 8, stem: small ? 8 : 11, w: small ? 3 : 3.4 });
      // ---- the button: a hit pad at least 44 px across, the medallion and the badge
      const btn = (e.locNodes[k] = stepButton(nodes, s));
      F.el('circle', { cx: x, cy: y, r: Math.max(C.mr + 2, 22), fill: 'transparent' }, btn);
      M.medG = F.g(btn);
      M.scaleG = F.g(M.medG);
      F.el('circle', { cx: x, cy: y, r: C.mr, fill: INK.paper }, M.scaleG);
      M.embG = F.g(M.scaleG);
      M.selRing = F.el('circle', { cx: x, cy: y, r: C.mr + (small ? 2 : 3.4), fill: 'none', stroke: INK.type2, 'stroke-width': small ? 1.4 : 1.8 }, M.scaleG);
      drawEmblem(e, k, 'ok');
      // the number badge: grey; carmine where the step is broken; drug brown where a treatment acts
      const [bx, by] = F.polar(x, y, C.mr, BADGE[k]);
      M.badgeN = F.badge(M.scaleG, bx, by, k, { fill: INK.type2, r: C.br - 1 });
      M.badgeB = F.badge(M.scaleG, bx, by, k, { fill: ROLE.brake.lit, r: C.br - 1 });
      M.badgeD = F.badge(M.scaleG, bx, by, k, { fill: ROLE.drug.text, r: C.br - 1 });
      for (const n of [M.selRing, M.badgeN, M.badgeB, M.badgeD]) e.inner.add(n);
      F.el('circle', { class: 'c7-focus', cx: x, cy: y, r: C.mr * 1.08 + 4, fill: 'none', stroke: INK.type, 'stroke-width': 2 }, M.medG);
      M.smallG = F.g(btn);
      M.small3 = F.badge(M.smallG, x, y, k, { fill: INK.type3, r: C.br });
      M.smallD = F.badge(M.smallG, x, y, k, { fill: ROLE.drug.text, r: C.br });
      e.inner.add(M.small3).add(M.smallD);
      F.el('circle', { class: 'c7-focus', cx: x, cy: y, r: C.br + 4, fill: 'none', stroke: INK.type, 'stroke-width': 2 }, M.smallG);
    }
    // ---- ready-made killers join at step 4
    {
      const M4 = e.med[4], r = small ? 10 : 13;
      const [jx, jy] = [M4.x + C.join[0], M4.y + C.join[1]];
      const a = Math.atan2(M4.y - jy, M4.x - jx) / D2R;
      // the arrow from the killer to the medallion (closer on a phone, where the killer stands nearer)
      const into = (r0) => [F.polar(jx, jy, small ? r0 - 4 : r0, a), F.polar(M4.x, M4.y, C.mr + (small ? 3 : 6), a + 180)];
      // its words beside it (on a phone, on two lines: the gap between steps 3 and 4 is narrow)
      const words = (grp) => F.lines(grp, jx + C.joinTxt[0], jy + C.joinTxt[1], C.joinStack ? ['joins', 'here'] : ['joins here'], 'fk-gloss', { fill: INK.type2, lh: 15 });
      const cg = F.g(P), eg = F.g(P);
      const cw = wrapG(cg, names, 'joinCar', { fill: tx('cd8') });
      F.carT(cw, { x: jx, y: jy, r });
      F.arrow(cg, into(r + 8), { color: INK.lead, w: 1.4, head: 6 });
      words(cg);
      const ew = wrapG(eg, names, 'joinEng', { fill: ROLE.drug.text, pad: 6 });
      F.engagerBridge(ew, { x1: jx - r, y1: jy + r * 0.5, x2: jx + r, y2: jy - r * 0.5, h: small ? 6 : 7 });
      F.arrow(eg, into(r + 4), { color: INK.lead, w: 1.4, head: 6 });
      words(eg);
      e.join = { car: cg, eng: eg };
    }
  }

  /** the veil over the idle steps' stretches of road (the plate's colour, half strength), one per state */
  function drawVeil(e, Lk, key) {
    const C = e.G.loc, grp = F.g(e.veilLayer);
    e.veils.set(key, grp);
    for (const [a, b] of idleRuns(Lk)) F.el('path', { d: F.polyD(e.locPts(a, b, Math.ceil((b - a) * 12))), fill: 'none', stroke: INK.plate, 'stroke-width': C.road + 1, opacity: 0.6, class: 'fk-ground', 'data-fk-ground': '' }, grp);
    if (stepper) F.setAlpha(grp, 0);
  }

  // the tags under a step's name
  const TAGS = { broken: ['broken', ROLE.brake.text], skip: ['not needed', INK.type2], noMHC: ['no MHC needed', INK.type2], acts: ['acts here', ROLE.drug.text], also: ['also acts here', ROLE.drug.text] };
  const tagText = (t) => TAGS[t.replace(/2$/, '')];
  // where a locator step's name goes: above (t), left (l), right (r), below and right (br) or left (bl)
  const SIDE = { 1: 't', 2: 'r', 3: 'r', 4: 'br', 5: 'bl', 6: 'l', 7: 'l' };
  /** a locator step's name with its tags under it, as one state shows them: a lit step in name type
   *  (carmine where broken; gloss type on a phone, so each name fits beside its step), the rest in gloss
   *  type, greyed where the step is idle; kept clear of the selected (scaled) medallion */
  function drawLab(e, s) {
    const M = e.med[s.k], C = e.G.loc;
    const grp = F.g(e.locTxt);
    M.labs.set(s.key, grp);
    const r = s.lit ? C.mr * 1.08 : C.br, off = r + (C.small ? 6 : 8), n = s.tags.length, side = SIDE[s.k];
    let lx = M.x, ly = M.y + 5, anchor = 'middle';
    if (side === 'l') { lx = M.x - off; anchor = 'end'; ly -= 8 * n; }
    else if (side === 'r') { lx = M.x + off; anchor = 'start'; ly -= 8 * n; }
    else if (side === 't') ly = M.y - off - 6 - 16 * n;
    else if (side === 'br') { lx = M.x + r * 0.35; ly = M.y + off + 12; anchor = 'start'; }
    else { lx = M.x - r * 0.35; ly = M.y + off + 12; anchor = 'end'; }
    const fill = s.isB ? ROLE.brake.text : s.lit ? INK.type : s.dim ? INK.type3 : INK.type2;
    const nm = F.text(grp, lx, ly, STEPS[s.k - 1].short, s.lit && !C.small ? 'fk-name' : 'fk-gloss', { anchor, fill });
    if (s.alpha < 1) nm.setAttribute('opacity', s.alpha);
    else if (s.dim) nm.setAttribute('opacity', 0.7);
    s.tags.forEach((t, i) => { const [str, tf] = tagText(t); F.text(grp, lx, ly + 16 * (i + 1), str, 'fk-gloss', { anchor, fill: tf }); });
    if (stepper) F.setAlpha(grp, 0);
  }

  /** the status for a state: a line under the locator (desktop), a column beside it (tablet), or centred
   *  lines under it (phone), where the tagged steps follow, a line per tag */
  function drawStatus(e, Lk, key) {
    const G = e.G, grp = F.g(e.statusLayer);
    e.status.set(key, grp);
    const m = /^stalled(\d)(car|eng)?$/.exec(Lk.centre);
    const n = m ? Number(m[1]) : null;
    const joins = m?.[2] ? `${m[2] === 'car' ? 'CAR-T cells' : 'T-cell engagers'} join after it` : null;
    if (G.status?.block) {
      const { x } = G.status;
      let y = G.status.y;
      if (!n) F.text(grp, x, y, 'Cycle running', 'fk-name', { anchor: 'middle', fill: INK.type });
      else F.text(grp, x, y, `Stalled at step ${n}: ${STEPS[n - 1].short}`, 'fk-name', { anchor: 'middle', fill: ROLE.brake.text });
      if (joins) F.text(grp, x, (y += 17), joins, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      // a line per tag: "7 Killing: acts here"
      for (const ln of tagLines(Lk)) {
        const [str, fill] = TAGS[ln.tag];
        F.text(grp, x, (y += 17), [[`${ln.who}: `, null, INK.type2], [str, null, fill]], 'fk-gloss', { anchor: 'middle' });
      }
    } else if (G.status) {
      const { x, y } = G.status;
      if (!n) F.text(grp, x, y, 'Cycle running', 'fk-head', { anchor: 'middle', fill: INK.type });
      else {
        F.text(grp, x, y, `Stalled at step ${n}: ${STEPS[n - 1].short}`, 'fk-head', { anchor: 'middle', fill: ROLE.brake.text });
        if (joins) F.text(grp, x, y + 22, joins, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      }
    } else {
      const C = G.side, x = C.x;
      let y = C.y;
      if (!n) F.text(grp, x, y + 8, 'Cycle running', 'fk-name', { fill: INK.type });
      else {
        F.text(grp, x, y, `Stalled at step ${n}:`, 'fk-gloss', { fill: INK.type2 });
        F.text(grp, x, (y += 19), STEPS[n - 1].short, 'fk-name', { fill: ROLE.brake.text });
        if (joins) { const ls = F.wrap(joins, C.chars); F.lines(grp, x, (y += 19), ls, 'fk-gloss', { fill: INK.type2 }); }
      }
    }
    if (stepper) F.setAlpha(grp, 0);
  }

  function drawEmblem(e, k, variant) {
    const M = e.med[k], C = e.G.loc;
    const grp = F.g(M.embG, { 'data-fk-ids': `${e.ids}-e${k}${variant}` });
    draws(() => emblem(grp, k, M.x, M.y, C.mr, variant));
    M.emb[variant] = grp;
    e.inner.add(grp);
    if (stepper) grp.style.opacity = '0';
  }

  function drawPanel(e, key, parent = e.lazy) {
    const G = e.G, Pn = G.panel;
    const grp = F.g(parent, { class: `c7-panel c7-panel-${key}`, 'data-fk-ids': `${e.ids}-p${key}` });
    e.panels.set(key, grp);
    e.panelSet.add(grp);
    // the overview has no panel: the wheel alone leads
    if (key !== 'over') draws(() => fillPanel(e, key, grp));
    if (stepper) F.setAlpha(grp, 0);
    return grp;
  }

  function fillPanel(e, key, grp) {
    const G = e.G, spec = PANELS[key], dy = G.panel.dy?.[key] || 0;   // a phone panel under more status lines sits lower
    const own = spec.labels.length > 2 && !spec.lens && G.panel.tight, base = own ? { ...G.panel, cy: own.cy, R: own.R, key: [G.panel.key[0], own.key] } : G.panel;
    const Pn = { ...base, cy: base.cy + dy, lens: { ...G.panel.lens, cy: G.panel.lens.cy + dy }, pair: { ...G.panel.pair, y: G.panel.pair.y + dy } };
    const sceneG = F.g(grp), labG = F.g(grp, { class: 'c7-labels' });
    F.caps(labG, Pn.head[0], Pn.head[1] + dy, spec.head, { fill: INK.type2 });
    const res = spec.lens ? spec.lens(sceneG, Pn, names, G.name) : plate(sceneG, spec.plate[0], { x: Pn.cx, y: Pn.cy, r: Pn.R, v: spec.plate[1], car: !!spec.plate[2], nm: names });
    for (const [[x, y], str, fill, anchor] of res.caps || []) F.caps(labG, x, y, str, { anchor: anchor || 'middle', fill });
    const block = (lb) => ({ name: lb.name, gloss: lb.gloss, fill: lb.fill });
    const size = (lb) => { const q = F.measureLabel(labG, { x: 0, y: 0, ...block(lb) }); return { w: q.x1 - q.x0, h: q.y1 }; };
    if (Pn.mode === 'side' && !spec.lens) {
      // a plate leaves the panel's corners free: each label stands in the one nearest its target
      for (const lb of spec.labels) {
        const right = lb.c[1] === 'R';
        F.label(labG, { x: right ? Pn.x1 - size(lb).w : Pn.x0, y: lb.c[0] === 'U' ? Pn.top : Pn.low, ...block(lb), to: res.pts[lb.to], via: res.pts[`${lb.to}Via`] ? [res.pts[`${lb.to}Via`]] : null });
      }
    } else if (Pn.mode === 'side') {
      // under a lens a row: each label under its target, in the targets' order, kept apart and on the plate
      const row = spec.labels.filter((lb) => !lb.foot).map((lb) => { const to = lb.note ? null : res.pts[lb.to]; return { lb, to, ...size(lb), cx: to ? to[0] : Pn.x0 }; }).sort((a, b) => a.cx - b.cx);
      const lo = Pn.x0, hi = Pn.x1, gap = 20;
      let x = lo;
      for (const r of row) { r.x = Math.max(x, Math.min(r.cx - r.w / 2, hi - r.w)); x = r.x + r.w + gap; }
      for (let i = row.length - 1, lim = hi; i >= 0; i--) { const r = row[i]; r.x = Math.min(r.x, lim - r.w); lim = r.x - gap; }
      for (const r of row) F.label(labG, { x: r.x, y: Pn.row, ...block(r.lb), to: r.to });
      // a foot note under the row, from its left edge
      const fy = Pn.row + Math.max(...row.map((r) => r.h)) + 32;
      for (const lb of spec.labels.filter((l) => l.foot)) F.label(labG, { x: lo, y: fy, name: lb.name, gloss: [lb.gloss.join(' ')], fill: lb.fill });
    } else {
      const folds = (to) => spec.labels.filter((l) => l.foot && l.fold === to).map((l) => ` ${l.name} ${l.gloss.join(' ')}.`).join('');
      const items = spec.labels.filter((lb) => !lb.note).map((lb, i) => {
        const to = res.pts[lb.to];
        if (to) F.badge(labG, to[0] + (lb.b?.[0] || 0), to[1] + (lb.b?.[1] || 0), i + 1, { fill: INK.type2 });
        const f = folds(lb.to);
        return { name: lb.name, gloss: lb.gloss.join(' ') + (f ? `.${f}` : ''), nameFill: lb.fill };
      });
      // (each note a label of its own, so that a name card laid on it hides its number with its words)
      let ky = (spec.lens ? Pn.lensKey : Pn.key[1]) + dy;
      items.forEach((it, i) => { ky = F.key(F.g(labG, { class: 'fk-label' }), Pn.key[0], ky, [{ ...it, n: i + 1 }], { chars: Pn.chars, gap: 8 }); });
      for (const lb of spec.labels.filter((l) => l.note && !l.foot)) {
        F.text(labG, Pn.key[0], ky, lb.name, 'fk-name', { fill: lb.fill });
        const ls = F.wrap(lb.gloss.join(' '), Pn.chars + 4);
        F.lines(labG, Pn.key[0], ky + F.TYPE.nameToGloss, ls, 'fk-gloss', { fill: INK.type2 });
        ky += 22 + ls.length * F.TYPE.glossStep + 8;
      }
    }
  }

  // ---------------------------------------------------------------- break and preview changes
  // progress(1) runs the timeline's onComplete, which clears `trans`: hold it apart before ending it
  function finishTrans() { const t = trans; trans = null; if (t) { t.progress(1); t.kill(); } }
  /** apply a change to the break or the preview: rebuild the tour for it and fade from what was shown */
  function change(mut) {
    names.hide();
    drawAll();
    finishTrans();
    // what is on screen now (parts drawn for the new state start hidden), and where the large wheel stands
    const before = new Map(E ? targets(look(stepper.index)).out.map(([el]) => [el, alphaOf(el)]) : []);
    const x0 = E ? sceneLed(look(stepper.index)) : null;
    mut();
    ensure();
    drawAll();
    stepper.rebuild();
    syncNodes();
    renderCard();
    if (ctx.reducedMotion || !E) { names.sync(); return; }
    trans = gsap.timeline({ onComplete: () => { trans = null; names.sync(); } });
    const now = targets(look(stepper.index));
    for (const [el] of now.out) {
      const a0 = before.has(el) ? before.get(el) : 0, a1 = alphaOf(el);
      if (Math.abs(a1 - a0) < 1e-3) continue;
      setShown(el, a0);
      fadePart(trans, el, a0, a1, timing(el, a1 < a0));
    }
    // the wheels trade places: the large one shrinks onto the locator, or grows back from it
    if (x0 !== null && x0 !== now.scene) {
      gsap.set(E.big, bigXform(x0));
      trans.to(E.big, { ...bigXform(now.scene), duration: 0.8, ease: MOVE }, 0);
    }
    if (!trans.duration()) { trans.kill(); trans = null; names.sync(); }
  }

  function setBreak(k) {
    const keep = card.contains(document.activeElement);
    change(() => { S.broken = k; });
    // the card was redrawn: keep the keyboard on its Break / Restore button
    if (keep) card.querySelector('.c7-restore, .c7-break')?.focus();
    const joins = k && k <= 3 && BYO.has(S.pv) ? ` ${therapy(S.pv).label} join after it, at step 4.` : '';
    ctx.announce(k ? `Step ${k}, ${STEPS[k - 1].short}, is broken. The whole cycle stalls, because the steps after it have nothing to work with.${joins}` : 'Restored. Cycle running.');
  }
  function setPreview(id) {
    change(() => { S.pv = id; });
    if (id) { const pv = therapyPreview(id); ctx.announce(`${pv.therapy.label}. ${pv.detail}`); }
  }

  // ---------------------------------------------------------------- the step card (HTML, under the caption)
  const card = h('div', { class: 'c7-card', 'aria-live': 'polite' });
  function richNode(str) {
    const p = h('p');
    for (const part of richText(str)) {
      if (part.text) { p.append(part.text); continue; }
      const b = h('span', { class: 'c7-term', role: 'button', tabindex: '0', 'aria-label': `${part.term}: ${part.note}` }, part.term);
      const show = () => ctx.tooltip.show(part.note, b);
      ctx.on(b, 'keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(); } else if (ev.key === 'Escape') ctx.tooltip.hide(); });
      ctx.on(b, 'mouseenter', show);
      ctx.on(b, 'focus', show);
      ctx.on(b, 'click', show);
      ctx.on(b, 'mouseleave', () => ctx.tooltip.hide());
      ctx.on(b, 'blur', () => ctx.tooltip.hide());
      p.append(b);
    }
    return p;
  }
  function breakButton(k) {
    const isBroken = S.broken === k;
    const b = ctx.ui.button({ label: isBroken ? 'Restore' : 'Break this step', icon: isBroken ? 'reset' : 'block', small: true, parent: null, onClick: () => setBreak(isBroken ? null : k) });
    b.el.classList.add(isBroken ? 'c7-restore' : 'c7-break');
    return b.el;
  }
  function brokenNote() {
    if (!S.broken) return null;
    const restore = ctx.ui.button({ label: 'Restore', icon: 'reset', variant: 'ghost', small: true, parent: null, onClick: () => setBreak(null) });
    restore.el.classList.add('c7-restore');
    return h('p', { class: 'c7-broken-note' }, h('span', { html: `<b>⊣</b> Step ${S.broken}, ${STEPS[S.broken - 1].short}, is broken.` }), restore.el);
  }
  function previewNode(withHead) {
    if (!S.pv) return null;
    const pv = therapyPreview(S.pv), t = pv.therapy;
    const box = h('div', { class: 'c7-result' });
    if (withHead) box.append(h('p', { class: 'c7-result__head', html: `<span class="c7-part">Part III</span><span>${t.label}</span>` }));
    box.append(h('p', null, pv.line));
    if (pv.detail) box.append(h('p', { class: 'c7-detail' }, pv.detail));
    const links = t.chapters.map((n) => chapterLink(n)).join(' ');
    box.append(h('p', { class: 'c7-meta', html: `<span class="c7-status"><b>Status</b> ${statusOf(t).text}</span>${links}` }));
    return box;
  }
  function headNode(kicker, title) {
    return h('div', { class: 'c7-card__head' }, h('p', { class: 'c7-card__kicker' }, kicker), h('p', { class: 'c7-card__title' }, title));
  }
  function renderCard() {
    const i = stepper ? stepper.index : 0;
    const sel = i >= 1 && i <= 7 ? i : null;
    card.replaceChildren();
    if (sel) {
      const s = STEPS[sel - 1];
      card.append(headNode(s.where, `Step ${s.n} — ${s.name}`));
      card.append(h('div', { class: 'c7-card__cols' },
        h('div', { class: 'c7-sec' }, h('p', { class: 'c7-h' }, 'What happens'), richNode(s.what)),
        h('div', { class: 'c7-sec' }, h('p', { class: 'c7-h' }, 'How tumors break it'), richNode(s.breaks))));
      const act = h('div', { class: 'c7-actions' }, breakButton(sel));
      if (S.broken && S.broken !== sel) act.append(brokenNote());
      card.append(act);
      const r = previewNode(true);
      if (r) card.append(r);
      return;
    }
    const final = i === 8;
    if (S.pv) {
      const t = therapyPreview(S.pv).therapy;
      card.append(headNode('Where Part III treatments act', t.label));
      const note = brokenNote();
      if (note) card.append(note);
      card.append(previewNode(false));
      return;
    }
    card.append(headNode(final ? 'Your turn' : 'The cancer-immunity cycle', final ? 'Break a step' : 'Every link must hold'));
    card.append(h('p', null, final
      ? `Choose a step on the wheel${ctx.compact ? '' : ' or in this list'}, then break it and watch the whole cycle stall.`
      : 'Seven steps, one loop. Tap a step to see what happens there and how tumors break it.'));
    const list = h('ul', { class: 'c7-list' });
    for (const s of STEPS) {
      const b = h('button', { type: 'button', class: S.broken === s.n ? 'is-broken' : '', 'aria-label': `Step ${s.n}, ${s.short}${S.broken === s.n ? ', broken' : ''}` },
        h('span', { class: 'n' }, String(s.n)), h('span', { class: 't' }, s.short), h('span', { class: 'w' }, s.where));
      ctx.on(b, 'click', () => stepper?.go(s.n));
      list.append(h('li', null, b));
    }
    card.append(list);
    const note = brokenNote();
    if (note) card.append(note);
  }

  // ---------------------------------------------------------------- "Where Part III treatments act"
  const tray = h('section', { class: 'c7-tray', 'aria-label': 'Where Part III treatments act' });
  const bodyId = ctx.uid('previews');
  const toggle = h('button', { type: 'button', class: 'c7-tray__toggle', 'aria-expanded': 'false', 'aria-controls': bodyId },
    h('span', null, 'Where Part III treatments act'), h('span', { class: 'c7-part' }, 'Part III'),
    h('span', { html: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' }));
  const trayBody = h('div', { class: 'c7-tray__body', id: bodyId, hidden: '' });
  const families = h('div', { class: 'c7-tray__families' });
  trayBody.append(h('p', { class: 'c7-tray__hint' }, 'Tap a treatment to see where on the wheel it works. These are previews; Part III covers each treatment in detail.'), families);
  tray.append(toggle, trayBody);
  const trayChips = [];
  for (const f of FAMILIES) {
    const chips = ctx.ui.chips({
      label: f.label,
      options: f.therapies.map((id) => ({ value: id, label: therapy(id).label })),
      parent: families,
      onChange: (v) => { for (const c of trayChips) if (c !== chips) c.set(null); setPreview(v); },
    });
    trayChips.push(chips);
  }
  function openTray(open = true) {
    const was = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(open));
    trayBody.hidden = !open;
    if (open && !was && !ctx.reducedMotion) { trayBody.classList.add('is-new'); setTimeout(() => trayBody.classList.remove('is-new'), 600); }
    if (!open && S.pv) { trayChips.forEach((c) => c.set(null)); setPreview(null); }
  }
  ctx.on(toggle, 'click', () => openTray(toggle.getAttribute('aria-expanded') !== 'true'));

  // ---------------------------------------------------------------- stage and tour
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 7.3: the cancer-immunity cycle, where tumors break it and where treatments act' },
    draw,
    onLayout: () => { names.hide(); if (stepper && look(stepper.index).panel !== 'over') drawAll(); finishTrans(); stepper?.rebuild(); syncNodes(); names.sync(); },
  });

  const LABELS = ['Overview', ...STEPS.map((s) => `${s.n} · ${s.short}`), 'Your turn'];
  const nameNow = h('span', { class: 'c7-stepname', 'aria-hidden': 'true' });
  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 9 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    onChange(i, info = {}) {
      names.hide();
      if (!info.initial) drawAll();
      finishTrans();
      renderCard();
      syncNodes(i);
      nameNow.textContent = LABELS[i] || '';
      // the stepper announced "Step i+1 of 9"; say the step's own words instead (last write wins)
      if (!info.initial && ctx.steps[i]) ctx.announce(i === 0 ? `Overview. ${ctx.steps[i].text}` : ctx.steps[i].text);
      names.syncAfter(stepper);
    },
    onComplete() { openTray(true); },
  });
  // steps by name: Overview · 1 Release … 7 Killing · Your turn, on the caption label, the dots and the phone counter
  ctx.caption.querySelectorAll('.fig__step .fig__step-num').forEach((el, i) => { if (LABELS[i]) el.textContent = LABELS[i]; });
  stepper.el.querySelectorAll('.step-dot').forEach((d, i) => { if (LABELS[i]) { d.setAttribute('aria-label', LABELS[i]); d.dataset.tip = LABELS[i]; } });
  stepper.el.querySelector('.stepper__count')?.prepend(nameNow);
  nameNow.textContent = LABELS[stepper.index] || '';
  ctx.controls.append(card, tray);
  renderCard();
  syncNodes();
  let wasCompact = ctx.compact;
  ctx.onResize(({ compact }) => { if (compact !== wasCompact) { wasCompact = compact; renderCard(); } });

  return {
    destroy() { idler?.cancel(); finishTrans(); names.hide(); card.remove(); tray.remove(); },
  };
}
