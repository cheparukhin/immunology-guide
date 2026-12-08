// ch07-cycle · Figure 7.3 "The cycle and where it breaks", on the Focus kit (assets/js/focus/).
//
// The seven-step cancer-immunity cycle (Chen & Mellman 2013) as a ring of seven medallions, each a
// small emblem built from kit cells, on a road coloured by place: Tumor (plum), Lymph node (lymph
// blue), Blood (rose). Arrows run clockwise, k → k+1 and 7 → 1. Two compositions, chosen by the panel
// look() returns:
//   Wheel-led (the overview and "Your turn", nothing broken or previewed): the wheel alone, centred, its
//             arrows leading; in the hub "Cycle running" and one turn of the cycle (under the wheel on a
//             phone). The Lymph node and Blood place names carry those places' name cards.
//   Scene-led (a step, a break, a preview): the panel draws the state's subject large, so the "why" is
//             drawn where it happens, and the wheel is ch12-resistance's small locator beside it (above
//             it on tablets and phones): a lit step is a medallion with its emblem, the rest number
//             badges; the places in its hub, the names round it; the status ("Cycle running", "Stalled at
//             step N: <name>") under it (a column beside it on tablets). The large wheel fades out as it
//             shrinks onto the locator, and grows back from it.
//   Tour      9 steps: Overview · 1 Release … 7 Killing · Your turn. Steps 2–8 select steps 1–7 (the
//             selected medallion is lit and ringed, the others are badges); the panel draws that step. A
//             tap or Enter on a medallion or badge jumps the tour there (one set of seven step buttons
//             answers at a time, on the wheel that shows). Reaching "Your turn" opens the tray.
//   Break     "Break this step" / "Restore" (one at a time): the step's emblem shows how tumors break
//             it, a carmine ⊣ bars the road after it, "broken" tags it, the rest of the loop greys out
//             (badges, names, chevrons, and a veil over its road) and the status says where it stalled.
//             Drawn, never animated (rule F).
//   Previews  "Where Part III treatments act": seven chips in four families, display only, one at a
//             time. A site is marked the way a break is: the step's number badge turns drug brown and
//             the step is tagged "acts here" (main site) or "also acts here" (secondary site), under
//             its name, where "broken" goes. Ready-made killers (CAR-T cells, T-cell engagers) join at
//             step 4; steps 1–3 are "not needed" (greyed and veiled, as a stall greys) and step 6 "no MHC
//             needed" (named at full strength: it still happens); 4, 5 and 7 stay. The
//             panel shows each treatment on its target: molecular loupes for anti-PD-1, anti-CTLA-4,
//             CAR-T cells and engagers, cell scenes for radiation, vaccines and TGF-β blockers.
//   Names     each step's name sits beside its medallion, its tags on the lines under the name (on a
//             phone the tagged steps are listed under the status instead). On a phone the large wheel
//             is turned a quarter step, so no two medallions share a height and each name keeps to its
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
// From the kit: the dividing T cell (tCell state 'dividing'), the T-cell engager (engagerBridge at cell
// scale, engager at molecular scale), arcMembrane and synapseBands. Parts the kit lacks, drawn below in
// its grammar: blockMark (⊣ across a step's arrow), wallBand (a strip of vessel wall at cell scale),
// adhesionPin (an adhesion molecule on the vessel wall), beam (radiation). The locator is drawn as
// ch12-resistance draws its wheel (a kit request: one cycle locator for both figures).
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
  carT: ['CAR T cell', 'A killer T cell engineered outside the body and infused.'],
  // three lines at the card's 42 characters (the review's wording, compressed)
  engager: ['T-cell engager', ['One end binds CD3 on any T cell, the other', 'a tumor surface protein: no MHC needed.', 'Tebentafusp’s T-cell receptor needs MHC.']],
  cd3: ['CD3', 'The T-cell receptor’s signaling partner.'],
  radiation: ['Radiation beam', 'It kills cancer cells, which can release antigen with danger signals.'],
  vaccine: ['Vaccine antigens', 'Chosen tumor peptides, given with an immune stimulant.'],
  tgfb: ['TGF-β', 'A cytokine that drives scarring and helps hold T cells out.'],
  tgfbDrug: ['TGF-β blocker', 'A drug that captures TGF-β or blocks its receptor. In trials.'],
  joinCar: ['CAR T cells', 'Ready-made killers infused into the blood. They join at step 4.'],
  joinEng: ['T-cell engager', 'Infused into the blood, it arms the T cells that reach the tumor.'],
};

// ------------------------------------------------------------------ geometry
// Two compositions per layout. W: the built wheel, alone and centred, when it leads (the overview and
// "Your turn"), with the one-turn sentence in its hub (hub.y "Cycle running", hub.turn the two lines).
// loc: ch12-resistance's small wheel, a locator beside the scene, when the scene leads (a step, a break,
// a preview): centre, radius, road, medallion and badge radii; the names round it, with their tags under
// them (wide layouts) or in the status lines (the phone: tags false, small); the places in its hub
// (zones: a place's first baseline from the centre, where the default spot would meet a lit medallion);
// the joining killer's offset from step 4 and its words' offset from the killer. status: the status line
// under the locator (block: the phone's centred lines, the status, then one per tagged step); side: the
// status column beside it (the tablet).
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      W: { kind: 'circle', cx: 576, cy: 330, R: 212, mr: 48, road: 112, half: 0.3 },
      // names: 2 and 7 outside the wheel, so they don't pair up as one row across its top
      names: { 1: ['b'], 2: ['r'], 3: ['l'], 4: ['b'], 5: ['b'], 6: ['r'], 7: ['l'] },
      // Blood inside the ring beside step 4, the step it names
      place: { tumor: [5.5, 44, 'middle'], node: [1.5, -40, 'end'], blood: [3, -66, 'middle'] },
      hub: { y: 318, turn: 342 },
      // the locator fills the left column (its names reach x 24 and the scene's edge), centred on the column
      // with its status under it; the lymph node's name 8 px left of its default spot, clear of a ringed 3
      loc: { cx: 280, cy: 290, R: 120, road: 36, mr: 35, br: 13, names: true, zones: { node: [42, -3] }, join: [100, 4], joinTxt: [24, 5] },
      status: { x: 280, y: 502 },
      panel: { mode: 'side', head: [548, 52], ox: 560, oy: 80, k: 1.36, x0: 548, x1: 1128 },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: false,
      W: { kind: 'circle', cx: 300, cy: 418, R: 172, mr: 40, road: 94, half: 0.31 },
      names: { 1: ['b'], 2: ['r'], 3: ['l'], 4: ['b'], 5: ['b'], 6: ['r'], 7: ['l'] },
      // the lymph node's name on two lines (split), clear of the hub's lines and of the arrow from 2 to 3
      place: { tumor: [5.5, 36, 'middle'], node: [1.5, -34, 'end', true], blood: [3, -60, 'middle'] },
      hub: { y: 398, turn: 420 },
      // cy 146 (direction: 134) leaves room above step 1 for its name and a tag line
      loc: { cx: 200, cy: 146, R: 72, road: 26, mr: 22, br: 10, names: true, zones: { tumor: [-16, -19], node: [22, -5], blood: [5, 38] }, join: [72, 2], joinTxt: [23, 5] },
      side: { x: 404, y: 76, chars: 28 },
      panel: { mode: 'side', head: [24, 300], ox: 50, oy: 316, k: 1.25, x0: 24, x1: 576 },
    };
  }
  return {
    name, narrow: true,
    // turned a quarter step clockwise (rot, deg), so no two medallions share a height: on a wheel this
    // narrow, two names side by side across it would run together
    W: { kind: 'ellipse', cx: 164, cy: 320, rx: 108, ry: 240, mr: 30, road: 70, half: 0.2, rot: 360 / 28 },
    // 1 sits high and 5 leans left, clear of the arrows round them
    names: { 1: ['r', 0, -14], 2: ['l'], 3: ['l'], 4: ['b'], 5: ['b', -10], 6: ['r', 0, 6], 7: ['r', 0, 8] },
    place: { tumor: [4.6, -14, 'start'], node: [1.75, -12, 'end'], blood: [3, -50, 'middle'] },
    hub: { y: 288, turn: 640 },   // "Cycle running" between step 2's name and step 6's; the one turn under the wheel
    // centred, so a name fits on each side (a lit Recognition reaches x 13, a lit Presentation x 314); the
    // places packed in the hub inside the medallions' reach
    loc: { cx: 168, cy: 118, R: 60, road: 22, mr: 20, br: 9.5, names: true, tags: false, small: true, zones: { tumor: [0, -16], node: [10, -1], blood: [0, 27] }, join: [50, -8], joinTxt: [20, -3], joinStack: true },
    status: { x: 168, y: 236, block: true },
    // the head under the most status lines its panel's states show: one (a step, a break), two (a treatment
    // acting at one or two steps), three (anti-PD-1; a ready-made killer, with a break at 4, 5 or 7), four
    // (a ready-made killer with a break at 1–3: "… join after it")
    panel: { mode: 'key', head: [16, 268], ox: 24, oy: 282, k: 0.7, key: [16, 504], chars: 40,
      dy: { rad: 10, vac: 10, tgf: 10, ctla4: 10, pd1: 24, s4b: 24, s5b: 24, s7b: 24, s4bc: 24, s5bc: 24, s7bc: 24, car: 44, eng: 44 } },
  };
}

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

// ------------------------------------------------------------------ local parts (kit requests)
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

/** a stretch of vessel wall at cell scale: flattened endothelial cells in a band, with an optional gap */
function wallBand(p, { x0, x1, y, th = 10, gap = null, emph = 'context' }) {
  const grp = F.g(p, { class: 'c7-wall' });
  const t = F.tone('endothelium', emph);
  const segs = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  for (const [a, b] of segs) {
    if (b - a < 4) continue;
    const n = Math.max(1, Math.round((b - a) / 46));
    const w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const cx = a + w * (i + 0.5);
      F.solid(grp, F.rrect(cx, y, w - 1.5, th, th * 0.48), t, { size: th * 1.6, line: true, lw: 1 });
      F.el('ellipse', { cx, cy: y, rx: Math.min(w * 0.26, 11), ry: th * 0.2, fill: t.nuc }, grp);
    }
  }
  return grp;
}

/** an adhesion molecule on the vessel wall's luminal face: a short grey stalk with a rounded head */
function adhesionPin(p, { x, y, ang = -90, len = 6, r = 2.6 }) {
  const grp = F.g(p);
  const [hx, hy] = F.polar(x, y, len, ang);
  F.el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: ROLE.rcpt.line, 'stroke-width': 1.3 }, grp);
  F.solid(grp, F.rrect(hx, hy, r * 2.2, r * 1.6, r * 0.7), 'rcpt', { size: r * 2, line: true, lw: 1, rot: 0 });
  return grp;
}

/** radiation: a bundle of straight beams with open heads, in ink, from (x0, y0) toward (x1, y1) */
function beam(p, { x0, y0, x1, y1, n = 3, gap = 9 }) {
  const grp = F.g(p, { class: 'c7-beam' });
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * gap;
    F.arrow(grp, [[x0 + nx * o, y0 + ny * o], [x1 + nx * o, y1 + ny * o]], { color: INK.type2, w: 1.6, head: 7 });
  }
  return grp;
}

const YANG = 38;   // half-angle of a bivalent drug Y's arms
const IGW = 2 * 6.22 * Math.sin(YANG * D2R);   // nm between its two tips (hinge to Fab tip 6.22 nm at k 0.6)
const chipR = (s) => Math.max(7, 1.45 * s);

// ------------------------------------------------------------------ the medallion emblems
// u: the medallion's scale (radius / 50). variant: ok | broken | car | carBroken
function emblem(p, k, x, y, u, variant) {
  const broken = variant === 'broken' || variant === 'carBroken';
  const car = variant === 'car' || variant === 'carBroken';
  const T = (o) => (car ? F.carT(p, { emph: 'subject', ...o }) : F.tCell(p, { kind: 'cd8', emph: 'subject', ...o }));
  if (k === 1) {
    F.cancerCell(p, { x: x - 5 * u, y: y + 6 * u, r: 22 * u, seed: 4, state: 'apoptotic' });
    if (!broken) {
      for (const [dx, dy, r] of [[20, -20, 7], [-22, -22, 5.5], [27, 10, 5]]) F.danger(p, { x: x + dx * u, y: y + dy * u, r: r * u });
      for (const [dx, dy] of [[14, -2], [-26, 10], [6, 26]]) F.dot(p, x + dx * u, y + dy * u, 2.6 * u, 'hot');
    } else {
      for (const [dx, dy] of [[16, -4], [-26, 10]]) F.dot(p, x + dx * u, y + dy * u, 2.6 * u, 'pep');
    }
  } else if (k === 2) {
    F.dendritic(p, { x, y, r: 17 * u, arms: 5, seed: 2, state: broken ? 'immature' : 'mature', pins: !broken, emph: 'subject' });
  } else if (k === 3) {
    F.lymphNodeIcon(p, { x, y: y + 2 * u, rx: 40 * u, ry: 29 * u, dc: false });
    F.dendritic(p, { x: x - 18 * u, y: y + 10 * u, r: 9 * u, arms: 5, seed: 5, state: 'mature', emph: 'context' });
    if (broken) {
      F.tCell(p, { x: x + 10 * u, y: y - 10 * u, r: 10 * u, state: 'naive' });
      F.regT(p, { x: x + 14 * u, y: y + 15 * u, r: 9 * u, emph: 'subject' });
    } else F.tCell(p, { x: x + 10 * u, y: y - 4 * u, r: 14 * u, kind: 'cd8', state: 'dividing', ang: -35 });
  } else if (k === 4) {
    F.vessel(p, { x, y, rx: 36 * u, ry: 36 * u, wall: 8 * u, rbc: 2, seed: 3, emph: 'context' });
    if (broken) T({ x: x + 2 * u, y: y + 2 * u, r: 10 * u, state: 'resting' });
    else T({ x: x + 8 * u, y: y + 14 * u, r: 10 * u, state: car ? 'resting' : 'activated', polarity: 70 });
  } else if (k === 5) {
    const wy = y - 8 * u;
    F.redBloodCell(p, { x: x - 18 * u, y: y - 30 * u, r: 8 * u, emph: 'faint' });
    wallBand(p, { x0: x - 44 * u, x1: x + 44 * u, y: wy, th: 9 * u, gap: [x - 6 * u, x + 8 * u] });
    if (broken) {
      F.collagen(p, { x0: x - 36 * u, y0: y + 16 * u, x1: x + 36 * u, y1: y + 16 * u, n: 3, gap: 6 * u, amp: 2.4 * u, wave: 10 * u, dense: true });
      T({ x: x + 1 * u, y: wy + 4 * u, r: 10 * u, state: car ? 'resting' : 'activated', polarity: 90 });
    } else {
      T({ x: x + 1 * u, y: wy + 7 * u, r: 11 * u, state: car ? 'resting' : 'activated', polarity: 90 });
    }
  } else if (k === 6) {
    const c = F.cancerCell(p, { x: x + 12 * u, y: y + 8 * u, r: 25 * u, seed: 3, mhc: broken ? 0 : 7 });
    const tx = x - 24 * u, ty = y - 18 * u;
    T({ x: broken ? tx - 4 * u : tx, y: broken ? ty - 3 * u : ty, r: 11 * u, state: car ? 'resting' : 'activated', polarity: Math.atan2(c.y - ty, c.x - tx) / D2R });
    if (!broken) {
      const [cx, cy] = c.edge(Math.atan2(ty - c.y, tx - c.x) / D2R, 1);
      F.recognition(p, { x: cx, y: cy, r: 5 * u, chipR: 5 * u, ang: -120 });
    }
  } else if (k === 7) {
    const c = F.cancerCell(p, { x: x + 13 * u, y: y + 9 * u, r: 24 * u, seed: 6 });
    const a = 215, [ex, ey] = c.edge(a, 0);
    const [tx, ty] = F.polar(ex, ey, 13 * u, a);
    if (broken) {
      for (const d of [-22, 22]) { const [px, py, n] = c.edge(a + d, 0.3); F.pdl1Pin(p, { x: px, y: py, ang: n, len: 4 * u, r: 2.4 * u }); }
      T({ x: tx, y: ty, r: 12 * u, state: car ? 'resting' : 'activated', polarity: a - 180 });
      F.chip(p, { x: tx - 6 * u, y: ty - 19 * u, r: 6 * u, sign: -1, state: 'on' });
    } else T({ x: tx, y: ty, r: 12 * u, state: 'activated', polarity: a - 180, granules: true });
  }
}

// ------------------------------------------------------------------ the panels
// Each panel is a scene in local units (400 × 300) plus its labels. side mode (desktop): labels set at
// local points with leaders; key mode (tablet, phone): numbered badges on the targets and a key.
// A scene returns { pts: { name: [x, y] (stage) } }; labels: [{ to, name, gloss, fill, at: [lx, ly,
// anchor], b: [dx, dy] (badge offset) }].
const tx = (e) => F.tone(e).text;
const PANELS = {
  // ---- step 1
  s1: { head: 'Step 1 · Release', scene: (p, T, nm) => release(p, T, nm, 'ok'),
    labels: [
      { to: 'neo', name: 'Neoantigens', gloss: ['mutated proteins spill out'], fill: ROLE.hot.text, at: [250, 334], b: [12, -12] },
      { to: 'danger', name: 'Danger signals', gloss: ['they alert dendritic cells'], fill: ROLE.alarm.text, at: [0, 334], b: [12, -12] },
    ] },
  s1b: { head: 'Step 1 · Release, broken', scene: (p, T, nm) => release(p, T, nm, 'broken'),
    labels: [
      { to: 'cell', name: 'No danger signals', gloss: ['the cell dies quietly'], fill: tx('cancer'), at: [0, 334], b: [-16, -20] },
      { to: 'neo', name: 'Little to spill', gloss: ['few mutations,', 'few neoantigens'], fill: ROLE.hot.text, at: [250, 334], b: [12, -12] },
    ] },
  rad: { head: 'Radiation · step 1', scene: (p, T, nm) => release(p, T, nm, 'radiation'),
    labels: [
      { to: 'beam', name: 'Radiation beam', gloss: ['kills cancer cells'], fill: INK.type, at: [0, 334], b: [10, -14] },
      { to: 'danger', name: 'Antigen and danger', gloss: ['released together'], fill: ROLE.alarm.text, at: [250, 334], b: [12, -12] },
    ] },
  // ---- step 2
  s2: { head: 'Step 2 · Presentation', scene: (p, T, nm) => presentation(p, T, nm, 'ok'),
    labels: [
      { to: 'dc', name: 'Dendritic cell', gloss: ['matures, shows tumor', 'peptides'], fill: tx('dc'), at: [0, 334], b: [-14, -26] },
      { to: 'node', name: 'To a lymph node', gloss: ['it carries the antigen'], fill: tx('lymph'), at: [250, 334], b: [14, -16] },
    ] },
  s2b: { head: 'Step 2 · Presentation, broken', scene: (p, T, nm) => presentation(p, T, nm, 'broken'),
    labels: [
      { to: 'dc', name: 'Immature dendritic cell', gloss: ['no danger signals,', 'so little B7'], fill: tx('dc'), at: [0, 334], b: [-14, -26] },
      { to: 'node', name: 'No priming', gloss: ['T cells ignored or', 'tolerized'], fill: tx('lymph'), at: [250, 334], b: [14, -16] },
    ] },
  vac: { head: 'Cancer vaccines · steps 2 and 3', scene: (p, T, nm) => presentation(p, T, nm, 'vaccine'),
    labels: [
      { to: 'vac', name: 'Vaccine antigens', gloss: ['chosen tumor peptides,', 'with a stimulant'], fill: ROLE.hot.text, at: [0, 334], b: [-14, -14] },
      { to: 'tcell', name: 'Primed T cells', gloss: ['the dendritic cell', 'activates them'], fill: tx('cd8'), at: [250, 334], b: [14, -16] },
    ] },
  // ---- step 3
  s3: { head: 'Step 3 · Priming, in a lymph node', scene: (p, T, nm) => priming(p, T, nm, 'ok'),
    labels: [
      { to: 'contact', name: 'Signals 1 and 2', gloss: ['the receptor fits;', 'B7 co-stimulates'], fill: tx('cd8'), at: [0, 334], b: [-4, 22] },
      { to: 'clone', name: 'A clone of killers', gloss: ['the matching T cell', 'multiplies'], fill: tx('cd8'), at: [250, 334], b: [16, -14] },
    ] },
  s3b: { head: 'Step 3 · Priming, broken', scene: (p, T, nm) => priming(p, T, nm, 'broken'),
    labels: [
      { to: 'treg', name: 'Regulatory T cell', gloss: ['damps priming'], fill: tx('treg'), at: [0, 334], b: [-16, 14] },
      { to: 'tcell', name: 'No clone', gloss: ['the T cell does not', 'multiply'], fill: tx('cd8'), at: [250, 334], b: [16, -14] },
    ] },
  // ---- step 4
  s4: { head: 'Step 4 · Trafficking', scene: (p, T, nm) => trafficking(p, T, nm, 'ok', false),
    labels: [
      { to: 'flow', name: 'In the blood', gloss: ['killer T cells travel', 'all through the body'], fill: tx('cd8'), at: [0, 334], b: [0, -22] },
      { to: 'stop', name: 'Stops at the tumor', gloss: ['adhesion molecules and', 'chemokines hold it'], fill: tx('cd8'), at: [250, 334], b: [18, 14] },
    ] },
  s4b: { head: 'Step 4 · Trafficking, broken', scene: (p, T, nm) => trafficking(p, T, nm, 'broken', false),
    labels: [
      { to: 'flow', name: 'Nothing to stop them', gloss: ['no adhesion molecules', 'or chemokines'], fill: tx('cd8'), at: [0, 334], b: [0, -22] },
      { to: 'wall', name: 'The tumor’s vessel', gloss: ['its wall is bare'], fill: tx('endothelium'), at: [250, 334], b: [14, 14] },
    ] },
  s4bc: { head: 'CAR-T cells · step 4 broken', scene: (p, T, nm) => trafficking(p, T, nm, 'broken', true),
    labels: [
      { to: 'flow', name: 'CAR T cells pass by', gloss: ['they need the same', 'signals to stop'], fill: tx('cd8'), at: [0, 334], b: [0, -22] },
      { to: 'wall', name: 'The tumor’s vessel', gloss: ['its wall is bare'], fill: tx('endothelium'), at: [250, 334], b: [14, 14] },
    ] },
  // ---- step 5
  s5: { head: 'Step 5 · Infiltration', scene: (p, T, nm) => infiltration(p, T, nm, 'ok', false),
    labels: [
      { to: 'gap', name: 'Out of the vessel', gloss: ['through its wall', '(extravasation)'], fill: tx('cd8'), at: [0, 334], b: [22, -4] },
      { to: 'trail', name: 'Chemokine trail', gloss: ['leads to the cancer', 'cells'], fill: tx('cancer'), at: [250, 334], b: [14, -10] },
    ] },
  s5b: { head: 'Step 5 · Infiltration, broken', scene: (p, T, nm) => infiltration(p, T, nm, 'broken', false),
    labels: [
      { to: 'barrier', name: 'Held at the barrier', gloss: ['collagen and fibroblasts', 'at the tumor’s edge'], fill: tx('fibroblast'), at: [0, 334], b: [0, 18] },
      { to: 'cancer', name: 'Cancer cells', gloss: ['out of reach'], fill: tx('cancer'), at: [250, 334], b: [16, -14] },
    ] },
  s5bc: { head: 'CAR-T cells · step 5 broken', scene: (p, T, nm) => infiltration(p, T, nm, 'broken', true),
    labels: [
      { to: 'barrier', name: 'Held at the barrier', gloss: ['CAR T cells must get', 'in too'], fill: tx('fibroblast'), at: [0, 334], b: [0, 18] },
      { to: 'cancer', name: 'Cancer cells', gloss: ['out of reach'], fill: tx('cancer'), at: [250, 334], b: [16, -14] },
    ] },
  tgf: { head: 'TGF-β blockers · step 5', scene: (p, T, nm) => infiltration(p, T, nm, 'tgfb', false),
    labels: [
      { to: 'tgfb', name: 'TGF-β', gloss: ['helps hold T cells out'], fill: INK.type, at: [0, 334], b: [14, -12] },
      { to: 'drug', name: 'TGF-β blocker', gloss: ['aims to lower the', 'barrier'], fill: ROLE.drug.text, at: [250, 334], b: [14, -12] },
    ] },
  // ---- step 6
  s6: { head: 'Step 6 · Recognition', scene: (p, T, nm) => recognitionScene(p, T, nm, false),
    labels: [
      { to: 'ring', name: 'Recognition', gloss: ['the receptor fits a', 'neoantigen on MHC I'], fill: tx('cd8'), at: [0, 334], b: [-12, -18] },
      { to: 'mhc', name: 'MHC class I', gloss: ['a window on the', 'cell’s proteins'], fill: ROLE.self.text, at: [250, 334], b: [14, 10] },
    ] },
  s6b: { head: 'Step 6 · Recognition, broken', scene: (p, T, nm) => recognitionScene(p, T, nm, true),
    labels: [
      { to: 'chip', name: 'No signal', gloss: ['its receptors find', 'nothing to read'], fill: tx('cd8'), at: [0, 334], b: [-14, 12] },
      { to: 'cell', name: 'No MHC I', gloss: ['the cell hides its', 'peptides'], fill: tx('cancer'), at: [250, 334], b: [14, 10] },
    ] },
  // ---- step 7
  s7: { head: 'Step 7 · Killing', scene: (p, T, nm) => killing(p, T, nm, 'ok', false),
    labels: [
      { to: 'granule', name: 'Killer T cell', gloss: ['its granules release', 'perforin and granzymes'], fill: tx('cd8'), at: [0, 334], b: [-14, -16] },
      { to: 'debris', name: 'Antigen released', gloss: ['it can feed another', 'round'], fill: ROLE.hot.text, at: [250, 334], b: [14, -10] },
    ] },
  s7b: { head: 'Step 7 · Killing, broken', scene: (p, T, nm) => killing(p, T, nm, 'broken', false),
    labels: [
      { to: 'plus', name: 'Recognition: +', gloss: ['it recognizes, but', 'the brake wins'], fill: tx('cd8'), at: [0, 334], b: [-14, -10] },
      { to: 'chip', name: 'PD-L1 on PD-1', gloss: ['a brake signal: −'], fill: ROLE.brake.text, at: [150, 334], b: [14, -10] },
      { to: 'cell', name: 'No kill', gloss: ['the cancer cell lives'], fill: tx('cancer'), at: [290, 334], b: [14, 10] },
    ] },
  s7bc: { head: 'CAR-T cells · step 7 broken', scene: (p, T, nm) => killing(p, T, nm, 'broken', true),
    labels: [
      { to: 'plus', name: 'Recognition: +', gloss: ['the CAR binds, but', 'the brake wins'], fill: tx('cd8'), at: [0, 334], b: [-14, -10] },
      { to: 'chip', name: 'PD-L1 on PD-1', gloss: ['CAR T cells have', 'the brake too: −'], fill: ROLE.brake.text, at: [150, 334], b: [14, -10] },
      { to: 'cell', name: 'No kill', gloss: ['the cancer cell lives'], fill: tx('cancer'), at: [290, 334], b: [14, 10] },
    ] },
  // ---- treatments on their targets (molecular loupes)
  pd1: { head: 'Anti-PD-1 / PD-L1 · step 7', scene: (p, T, nm, L) => loupePd1(p, T, nm, L),
    labels: [
      { to: 'drug', name: 'Anti-PD-1', gloss: ['covers PD-1,', 'the brake'], fill: ROLE.drug.text, at: [0, 334], b: [22, 9] },
      { to: 'pdl1', name: 'PD-L1', gloss: ['nothing to bind:', 'no brake signal'], fill: ROLE.pdl1.text, at: [150, 334], b: [-14, 14] },
      { to: 'tcr', name: 'Recognition', gloss: ['its + gets through:', 'the kill goes on'], fill: tx('cd8'), at: [290, 334], b: [-16, -10] },
      // the chip names both drugs: a foot note under the row (side mode); in a key it joins item `fold`'s
      // gloss, so the phone layout keeps its height
      { note: true, foot: true, fold: 'drug', name: 'Anti-PD-L1 drugs', gloss: ['cover PD-L1 instead: the same brake,', 'released from the other side'], fill: ROLE.drug.text, at: [0, 334] },
    ] },
  ctla4: { head: 'Anti-CTLA-4 · step 3', scene: (p, T, nm, L) => loupeCtla4(p, T, nm, L),
    labels: [
      { to: 'drug', name: 'Anti-CTLA-4 drug', gloss: ['covers CTLA-4,', 'the brake'], fill: ROLE.drug.text, at: [0, 334], b: [-22, 9] },
      { to: 'cd28', name: 'CD28 on B7', gloss: ['the second signal', 'gets through: +'], fill: ROLE.cd28.text, at: [150, 334], b: [16, 6] },
      { note: true, name: 'Mainly in lymph nodes', gloss: ['in mice it also clears', 'regulatory T cells', 'from tumors'], fill: tx('lymph'), at: [-10, 334] },
    ] },
  car: { head: 'CAR-T cells · join at step 4', scene: (p, T, nm, L) => loupeCar(p, T, nm, L),
    labels: [
      { to: 'car', name: 'CAR', gloss: ['a synthetic receptor'], fill: ROLE.drug.text, at: [0, 334], b: [16, -6] },
      { to: 'antigen', name: 'Surface protein', gloss: ['read directly:', 'no MHC needed'], fill: ROLE.antigen.text, at: [150, 334], b: [16, 8] },
      { note: true, name: 'Still to do', gloss: ['travel, get in', 'and kill'], fill: tx('cd8'), at: [-10, 334] },
    ] },
  eng: { head: 'T-cell engagers · join at step 4', scene: (p, T, nm, L) => loupeEngager(p, T, nm, L),
    labels: [
      { to: 'engager', name: 'T-cell engager', gloss: ['grips CD3 and', 'a tumor protein'], fill: ROLE.drug.text, at: [0, 334], b: [24, -12] },
      { to: 'antigen', name: 'Surface protein', gloss: ['bound directly: no MHC', 'needed (most engagers)'], fill: ROLE.antigen.text, at: [150, 334], b: [16, 8] },
      { note: true, name: 'Still to do', gloss: ['travel, get in', 'and kill'], fill: tx('cd8'), at: [-10, 334] },
    ] },
};
// the panel a therapy preview shows
const PANEL_OF = { radiation: 'rad', vaccine: 'vac', 'anti-ctla4': 'ctla4', 'anti-pd1': 'pd1', 'tgfb-block': 'tgf', 'car-t': 'car', bispecific: 'eng' };

// ---- scenes (local units 400 × 300; T maps them to the stage)
const add = (nm, node, key, extra) => nm.add(node, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra?.fill || INK.type, ...extra });
const wrapG = (p, nm, key, extra) => { const w = F.g(p); add(nm, w, key, extra); return w; };

function release(p, T, nm, v) {
  const { X, Y, S } = T, pts = {};
  const cw = wrapG(p, nm, v === 'broken' ? 'quiet' : 'dying', { fill: tx('cancer') });
  const c = F.cancerCell(cw, { x: X(150), y: Y(150), r: S(84), seed: 4, state: 'apoptotic' });
  pts.cell = c.edge(-150, 4);
  const fw = wrapG(p, nm, v === 'broken' ? 'quiet' : 'dying', { fill: tx('cancer') });
  for (const [x, y, r, sd] of [[236, 214, 15, 2], [214, 70, 12, 5], [74, 250, 11, 8]]) F.apoptoticBody(fw, { x: X(x), y: Y(y), r: S(r), entity: 'cancer', seed: sd, emph: 'context' });
  if (v === 'radiation') {
    const bw = wrapG(p, nm, 'radiation', { fill: INK.type, pad: 6 });
    beam(bw, { x0: X(-6), y0: Y(14), x1: X(84), y1: Y(84), n: 3, gap: S(12) });
    pts.beam = [X(30), Y(40)];
    const c2w = wrapG(p, nm, 'dying', { fill: tx('cancer') });
    F.cancerCell(c2w, { x: X(330), y: Y(230), r: S(46), seed: 9, state: 'apoptotic' });
  }
  if (v !== 'broken') {
    const dw = wrapG(p, nm, 'danger', { fill: ROLE.alarm.text, pad: 4 });
    const stars = v === 'radiation' ? [[262, 96, 13], [118, 262, 11], [376, 168, 10], [212, 40, 9]] : [[262, 70, 13], [56, 62, 10], [262, 238, 11], [120, 268, 9]];
    for (const [x, y, r] of stars) F.danger(dw, { x: X(x), y: Y(y), r: S(r) });
    pts.danger = [X(stars[0][0]), Y(stars[0][1])];
  }
  const nw = wrapG(p, nm, v === 'broken' ? 'self' : 'neo', { fill: ROLE.hot.text, pad: 6 });
  const bits = v === 'broken' ? [[250, 128, 'pep'], [276, 168, 'pep'], [300, 120, 'hot'], [318, 190, 'pep'], [262, 210, 'pep']]
    : [[248, 120, 'hot'], [282, 150, 'hot'], [306, 112, 'pep'], [322, 184, 'hot'], [262, 196, 'hot'], [300, 226, 'pep'], [340, 140, 'hot']];
  for (const [x, y, role] of bits) F.dot(nw, X(x), Y(y), S(5), role);
  const hot = bits.find((b) => b[2] === 'hot');
  pts.neo = [X(hot[0]), Y(hot[1])];
  return { pts };
}

function presentation(p, T, nm, v) {
  const { X, Y, S } = T, pts = {};
  const imm = v === 'broken';
  // debris, or the vaccine's peptides with a stimulant
  if (v === 'vaccine') {
    const vw = wrapG(p, nm, 'vaccine', { fill: ROLE.hot.text, pad: 6 });
    for (const [x, y] of [[28, 92], [54, 150], [30, 206]]) F.peptide(vw, { x0: X(x - 14), x1: X(x + 14), y: Y(y), r: S(3.4), n: 5, kind: 'foreign' });
    for (const [x, y, r] of [[70, 108, 8], [66, 194, 7]]) F.danger(vw, { x: X(x), y: Y(y), r: S(r) });
    pts.vac = [X(54), Y(150)];
  } else {
    const nw = wrapG(p, nm, 'neo', { fill: ROLE.hot.text, pad: 6 });
    for (const [x, y] of [[30, 120], [52, 168], [26, 196], [64, 132]]) F.dot(nw, X(x), Y(y), S(4.6), 'hot');
    if (!imm) { const dw = wrapG(p, nm, 'danger', { fill: ROLE.alarm.text, pad: 4 }); F.danger(dw, { x: X(44), y: Y(86), r: S(9) }); }
  }
  const dcW = wrapG(p, nm, imm ? 'dcImm' : 'dc', { fill: tx('dc') });
  const dc = F.dendritic(dcW, { x: X(160), y: Y(152), r: S(imm ? 40 : 34), arms: 5, seed: 2, state: imm ? 'immature' : 'mature', pins: !imm, emph: 'subject' });
  pts.dc = dc.edge(-110, 2);
  if (v === 'vaccine') {
    // the dendritic cell primes T cells beside it (step 3)
    const tw = wrapG(p, nm, 'clone', { fill: tx('cd8') });
    F.tCell(tw, { x: X(300), y: Y(110), r: S(24), kind: 'cd8', state: 'dividing', ang: -30 });
    for (const [x, y] of [[352, 176], [292, 214]]) F.tCell(tw, { x: X(x), y: Y(y), r: S(19), state: 'activated', polarity: 20 });
    F.arrow(p, [[X(214), Y(152)], [X(262), Y(140)]], { color: INK.lead, w: 1.4, head: 6 });
    pts.tcell = [X(352), Y(176 - 22)];
    return { pts };
  }
  // an immature cell still travels to the node (and tolerizes there): the arrow and the resident cell stay,
  // and only the primed T cells are missing
  const nodeW = wrapG(p, nm, 'node', { fill: tx('lymph') });
  const ic = F.lymphNodeIcon(nodeW, { x: X(330), y: Y(150), rx: S(54), ry: S(38), on: !imm, hilum: 0, dc: true, cells: imm ? 0 : 3 });
  pts.node = ic.rim(-100);
  F.arrow(p, [[X(imm ? 218 : 212), Y(150)], [X(268), Y(150)]], { color: INK.lead, w: 1.6, head: 7 });
  return { pts };
}

function priming(p, T, nm, v) {
  const { X, Y, S } = T, pts = {};
  F.lymphNodeInterior(p, { x: X(0), y: Y(0), w: S(400), h: S(300), rx: S(10), seed: 4 });
  const dcW = wrapG(p, nm, 'dc', { fill: tx('dc') });
  const dc = F.dendritic(dcW, { x: X(116), y: Y(150), r: S(40), arms: 5, seed: 7, state: 'mature', pins: true, emph: 'subject' });
  const a = -8, [ex, ey] = dc.edge(a, 0);
  const tr = S(24), [tcx, tcy] = F.polar(ex, ey, tr * 0.98, a);
  const tw = wrapG(p, nm, v === 'broken' ? 'naive' : 'tcell', { fill: tx('cd8') });
  F.tCell(tw, { x: tcx, y: tcy, r: tr, state: v === 'broken' ? 'naive' : 'activated', polarity: 180 });
  const [rx, ry] = F.polar(ex, ey, S(2), a);
  F.recognition(p, { x: rx, y: ry, r: S(8), chipR: S(7), ang: -60 });
  pts.contact = [rx, ry + S(8)];
  pts.tcell = [tcx + tr * 0.6, tcy - tr * 0.7];
  if (v === 'broken') {
    const rw = wrapG(p, nm, 'treg', { fill: tx('treg') });
    F.regT(rw, { x: X(112), y: Y(246), r: S(22), emph: 'subject' });
    pts.treg = [X(112 - 18), Y(246 + 12)];
  } else {
    const cw = wrapG(p, nm, 'clone', { fill: tx('cd8') });
    F.tCell(cw, { x: X(286), y: Y(96), r: S(26), kind: 'cd8', state: 'dividing', ang: -30 });
    for (const [x, y] of [[352, 168], [300, 212], [360, 252], [236, 238]]) F.tCell(cw, { x: X(x), y: Y(y), r: S(20), state: 'activated', polarity: 20 });
    F.arrow(p, [[X(200), Y(118)], [X(246), Y(102)]], { color: INK.lead, w: 1.4, head: 6 });
    pts.clone = [X(352 + 14), Y(168 - 14)];
  }
  return { pts };
}

function trafficking(p, T, nm, v, car) {
  const { X, Y, S } = T, pts = {};
  // a stretch of vessel: the lumen between two walls; the lower wall is the tumor's, tissue below it
  F.el('rect', { x: X(0), y: Y(40), width: S(400), height: S(150), fill: F.mix(F.tone('rbc', 'faint').wash, INK.plate, 0.25), class: 'fk-ground' }, p);
  const ww = wrapG(p, nm, 'wall', { fill: tx('endothelium') });
  wallBand(ww, { x0: X(0), x1: X(400), y: Y(34), th: S(12) });
  wallBand(ww, { x0: X(0), x1: X(400), y: Y(196), th: S(12) });
  for (const [x, y, s] of [[300, 240, 3], [80, 262, 5], [200, 276, 7]]) {
    const cw = wrapG(p, nm, 'cancer', { fill: tx('cancer') });
    F.cancerCell(cw, { x: X(x), y: Y(y), r: S(26), seed: s, emph: 'faint' });
  }
  const rw = wrapG(p, nm, 'rbc', { fill: tx('rbc') });
  for (const [x, y] of [[40, 86], [150, 150], [262, 76], [360, 128]]) F.redBloodCell(rw, { x: X(x), y: Y(y), r: S(13), emph: 'context' });
  const Tc = (w, o) => (car ? F.carT(w, { emph: 'subject', ...o }) : F.tCell(w, { kind: 'cd8', emph: 'subject', ...o }));
  F.arrow(p, [[X(118), Y(116)], [X(214), Y(116)]], { color: INK.type2, w: 1.4, head: 7 });
  const fw = wrapG(p, nm, car ? 'carT' : 'tcell', { fill: tx('cd8') });
  Tc(fw, { x: X(74), y: Y(118), r: S(18), state: 'resting' });
  pts.flow = [X(74), Y(118 - 20)];
  if (v === 'broken') {
    Tc(fw, { x: X(250), y: Y(124), r: S(18), state: 'resting' });
    Tc(fw, { x: X(334), y: Y(98), r: S(18), state: 'resting' });
    F.arrow(p, [[X(272), Y(150)], [X(372), Y(150)]], { color: INK.type2, w: 1.4, head: 7 });
    pts.wall = [X(330), Y(196 + 6)];
  } else {
    // the T cell stops on the tumor's vessel wall: adhesion molecules under it, chemokines on the wall
    const aw = wrapG(p, nm, 'adhesion', { fill: INK.type2, pad: 6 });
    for (const x of [266, 284, 302, 320]) adhesionPin(aw, { x: X(x), y: Y(196 - 6), ang: -90, len: S(5), r: S(2.4) });
    const kw = wrapG(p, nm, 'chemokine', { fill: tx('endothelium'), pad: 6 });
    for (const x of [226, 344, 370]) F.cytokine(kw, { x: X(x), y: Y(184), r: S(3.4), from: 'endothelium' });
    const sw = wrapG(p, nm, car ? 'carT' : 'tcell', { fill: tx('cd8') });
    Tc(sw, { x: X(292), y: Y(168), r: S(20), state: car ? 'resting' : 'activated', polarity: 90 });
    pts.stop = [X(292 + 18), Y(168 - 18)];
    pts.wall = [X(330), Y(196 + 6)];
  }
  return { pts };
}

function infiltration(p, T, nm, v, car) {
  const { X, Y, S } = T, pts = {};
  const Tc = (w, o) => (car ? F.carT(w, { emph: 'subject', ...o }) : F.tCell(w, { kind: 'cd8', emph: 'subject', ...o }));
  // the vessel's lumen above its wall, the tumor's tissue below
  F.el('rect', { x: X(0), y: Y(0), width: S(400), height: S(48), fill: F.mix(F.tone('rbc', 'faint').wash, INK.plate, 0.25), class: 'fk-ground' }, p);
  const rw = wrapG(p, nm, 'rbc', { fill: tx('rbc') });
  for (const [x, y] of [[36, 22], [118, 26]]) F.redBloodCell(rw, { x: X(x), y: Y(y), r: S(11), emph: 'context' });
  const ww = wrapG(p, nm, 'wall', { fill: tx('endothelium') });
  const gx = v === 'ok' ? 176 : 200;
  wallBand(ww, { x0: X(0), x1: X(400), y: Y(56), th: S(13), gap: [X(gx - 16), X(gx + 16)] });
  if (v === 'ok') {
    const tw = wrapG(p, nm, 'tcell', { fill: tx('cd8') });
    Tc(tw, { x: X(gx), y: Y(62), r: S(19), state: 'activated', polarity: 95 });
    pts.gap = [X(gx + 18), Y(62)];
    Tc(tw, { x: X(250), y: Y(160), r: S(19), state: 'activated', polarity: 55 });
    const kw = wrapG(p, nm, 'chemokine', { fill: tx('cancer'), pad: 6 });
    const trail = [[206, 112, 2.6], [232, 124, 2.8], [282, 182, 3.2], [300, 198, 3.4], [312, 216, 3.6], [276, 206, 3.4], [330, 206, 3.6]];
    for (const [x, y, r] of trail) F.cytokine(kw, { x: X(x), y: Y(y), r: S(r), from: 'cancer' });
    pts.trail = [X(300), Y(198)];
    for (const [x, y, s] of [[330, 266, 3], [250, 274, 5], [380, 236, 7], [60, 240, 2]]) {
      const cw = wrapG(p, nm, 'cancer', { fill: tx('cancer') });
      F.cancerCell(cw, { x: X(x), y: Y(y), r: S(26), seed: s, emph: 'context' });
    }
    return { pts };
  }
  // the barrier: collagen and fibroblasts; the T cells pile up at its upper edge
  const colW = wrapG(p, nm, 'collagen', { fill: tx('fibroblast'), pad: 4 });
  F.collagen(colW, { x0: X(0), y0: Y(162), x1: X(400), y1: Y(162), n: 7, gap: S(8), amp: S(3), wave: S(15), dense: true });
  const fbW = wrapG(p, nm, 'fibroblast', { fill: tx('fibroblast') });
  for (const [x, y, ang] of [[70, 174, 4], [240, 160, -6], [360, 182, 8]]) F.fibroblast(fbW, { x: X(x), y: Y(y), len: S(74), w: S(12), ang, emph: 'subject' });
  pts.barrier = [X(150), Y(186)];
  const tw = wrapG(p, nm, car ? 'carT' : 'tcell', { fill: tx('cd8') });
  for (const x of [120, 200, 290]) Tc(tw, { x: X(x), y: Y(110), r: S(17), state: car ? 'resting' : 'activated', polarity: 90 });
  Tc(tw, { x: X(200), y: Y(60), r: S(17), state: car ? 'resting' : 'activated', polarity: 95 });
  if (v === 'tgfb') {
    // TGF-β in the barrier; the blocker (a drug Y) captures some of it
    const gw = wrapG(p, nm, 'tgfb', { fill: INK.type, pad: 6 });
    const spots = [[40, 140], [160, 146], [326, 144], [280, 196], [110, 200]];
    spots.forEach(([x, y]) => F.tgfb(gw, { x: X(x), y: Y(y), a: S(4) }));
    pts.tgfb = [X(40), Y(140)];
    const yw = wrapG(p, nm, 'tgfbDrug', { fill: ROLE.drug.text, pad: 6 });
    const ys = [spots[1], spots[2]].map(([x, y]) => F.yPin(yw, { x: X(x), y: Y(y - 5), ang: -90, size: S(10) }));
    // a drug label's leader ends on the dark stem, the drug sign, coming in from the side (pts.<to>Via:
    // the point a side-mode leader passes on its way, clear of the molecule)
    pts.drug = ys[1].at.stem; pts.drugVia = [ys[1].at.stem[0] + S(12), ys[1].at.stem[1]];
  } else {
    blockMark(p, { x: X(200), y: Y(214), dir: 90, len: S(24), stem: S(14) });
  }
  for (const [x, s] of [[70, 2], [170, 3], [270, 5], [360, 7]]) {
    const cw = wrapG(p, nm, 'cancer', { fill: tx('cancer') });
    F.cancerCell(cw, { x: X(x), y: Y(262), r: S(28), seed: s, emph: 'context' });
  }
  pts.cancer = [X(360 + 16), Y(262 - 22)];
  return { pts };
}

function recognitionScene(p, T, nm, hidden) {
  const { X, Y, S } = T, pts = {};
  const cw = wrapG(p, nm, hidden ? 'hider' : 'cancer', { fill: tx('cancer') });
  const c = F.cancerCell(cw, { x: X(276), y: Y(156), r: S(84), seed: 3, mhc: hidden ? 0 : 9 });
  const tr = S(40);
  const a = 192, [ex, ey] = c.edge(a, 0);
  const tw = wrapG(p, nm, 'tcell', { fill: tx('cd8') });
  if (hidden) {
    const t = F.killerT(tw, { x: X(70), y: Y(96), r: tr, state: 'activated', polarity: 20 });
    for (const d of [-14, 16, 46]) { const [px, py, n] = t.edge(d, 0.5); F.tcrPin(tw, { x: px, y: py, ang: n, len: S(9), cup: S(4) }); }
    F.chip(p, { x: X(146), y: Y(140), r: S(11), sign: 1, state: 'off' });
    pts.chip = [X(146 - 10), Y(140 + 8)];
    pts.cell = c.edge(150, 4);
  } else {
    const [tx0, ty0] = F.polar(ex, ey, tr + S(10), a);
    const t = F.killerT(tw, { x: tx0, y: ty0, r: tr, state: 'activated', polarity: a - 180 });
    for (const d of [-26, 26]) { const [px, py, n] = t.edge(d, 0.5); F.tcrPin(tw, { x: px, y: py, ang: n, len: S(9), cup: S(4) }); }
    // the receptor head to head on a neoantigen in MHC I at the contact
    const mw = wrapG(p, nm, 'mhc', { fill: ROLE.self.text, pad: 4 });
    const [mx, my, mn] = c.edge(a, 0.4);
    F.mhcPin(mw, { x: mx, y: my, ang: mn, len: S(7), r: S(3.6), role: 'hot' });
    const [px, py, pn] = t.edge(0, 0.5);
    F.tcrPin(tw, { x: px, y: py, ang: pn, len: S(6), cup: S(4) });
    const rc = F.polar(ex, ey, S(7), a);
    F.recognition(p, { x: rc[0], y: rc[1], r: S(12), chipR: S(9), ang: -120 });
    pts.ring = [rc[0] - S(4), rc[1] - S(11)];
    pts.mhc = c.at.pins[3] || c.edge(90, 6);
  }
  return { pts };
}

function killing(p, T, nm, v, car) {
  const { X, Y, S } = T, pts = {};
  const broken = v === 'broken';
  const cw = wrapG(p, nm, broken ? 'cancer' : 'killed', { fill: tx('cancer') });
  const c = F.cancerCell(cw, { x: X(250), y: Y(150), r: S(92), seed: 6, state: broken ? 'alive' : 'apoptotic' });
  const a = 192, [ex, ey] = c.edge(a, 0);
  const tr = S(40);
  const [tcx, tcy] = F.polar(ex, ey, tr * 1.08, a);
  const tw = wrapG(p, nm, car ? 'carT' : 'tcell', { fill: tx('cd8') });
  const Tc = (o) => (car ? F.carT(tw, { emph: 'subject', ...o }) : F.tCell(tw, { kind: 'cd8', emph: 'subject', ...o }));
  if (broken) {
    const t = Tc({ x: tcx, y: tcy, r: tr, state: car ? 'resting' : 'activated', polarity: a - 180, granules: true });
    const pw = wrapG(p, nm, 'pdl1', { fill: ROLE.pdl1.text, pad: 4 });
    const dw = wrapG(p, nm, 'pd1', { fill: tx('cd8'), pad: 4 });
    const ta = a - 180;   // the T cell's side facing the cancer cell
    for (const d of [-16, 16]) {
      const [qx, qy, qn] = c.edge(a + d, 0.4);
      F.pdl1Pin(pw, { x: qx, y: qy, ang: qn, len: S(9), r: S(4.6) });
      const [sx, sy, sn] = t.edge(ta - d * 1.9, 0.4);
      F.pd1Pin(dw, { x: sx, y: sy, ang: sn, len: S(7), r: S(4.2) });
    }
    // it has found its target (the chapter: a braked tumor "has already been found"): the receptor on a
    // neoantigen in MHC I (a CAR on its surface protein), the recognition ring round them, and its + beside
    // the brake's − above the T cell. The T cell is drawn over the cancer cell, so the contact is the T
    // cell's edge facing it (q): the target stands just beyond q, the receptor reaches it from just inside.
    const [qx0, qy0] = t.edge(ta, 0);
    const at = (d) => F.polar(qx0, qy0, S(d), ta);   // d > 0 into the cancer cell, d < 0 into the T cell
    let ring = [qx0, qy0];
    if (car) {
      // a resting CAR T cell is round and only meets the cancer cell at q: the surface protein stands on the
      // cancer cell, the CAR reaches it across the seam, and the ring sits on the seam
      const qw = wrapG(p, nm, 'antigen', { fill: ROLE.antigen.text, pad: 4 });
      const [ax, ay] = at(10);
      F.antigenPin(qw, { x: ax, y: ay, ang: a, len: S(3), r: S(4) });
      const kw = wrapG(p, nm, 'car', { fill: ROLE.drug.text, pad: 4 });
      const [kx, ky] = at(-8);
      F.carPin(kw, { x: kx, y: ky, ang: ta, size: S(10) });
      ring = at(2);
    } else {
      const mw = wrapG(p, nm, 'mhc', { fill: ROLE.self.text, pad: 4 });
      const [mx, my] = at(7);
      F.mhcPin(mw, { x: mx, y: my, ang: a, len: S(2.4), r: S(3.6), role: 'hot' });
      const rw = wrapG(p, nm, 'tcr', { fill: tx('cd8'), pad: 4 });
      const [rx, ry] = at(-8);
      F.tcrPin(rw, { x: rx, y: ry, ang: ta, len: S(3), cup: S(4) });
    }
    F.recognition(p, { x: ring[0], y: ring[1], r: S(13), chip: false });
    const cy = tcy - tr - S(18);
    F.chip(p, { x: tcx - S(18), y: cy, r: S(11), sign: 1, state: 'on' });
    F.chip(p, { x: tcx + S(10), y: cy, r: S(11), sign: -1, state: 'on' });
    pts.plus = [tcx - S(18) - S(10), cy];
    pts.chip = [tcx + S(10) + S(10), cy];
    pts.cell = c.edge(40, 4);
  } else {
    const t = Tc({ x: tcx, y: tcy, r: tr, state: 'activated', polarity: a - 180, granules: true });
    const gw = wrapG(p, nm, 'granule', { fill: ROLE.pay.text, pad: 4 });
    for (const d of [-14, 14]) { const [gx, gy] = F.polar(ex, ey, S(5), a + d); F.granule(gw, { x: gx, y: gy, r: S(6), docked: true, dir: 1 }); }
    void t;
    pts.granule = [tcx - S(8), tcy - tr * 0.9];
    const nw = wrapG(p, nm, 'neo', { fill: ROLE.hot.text, pad: 6 });
    for (const [x, y] of [[346, 76], [366, 120], [352, 220], [326, 250], [380, 180]]) F.dot(nw, X(x), Y(y), S(5), 'hot');
    pts.debris = [X(366), Y(120)];
  }
  return { pts };
}

// ---- molecular loupes: cell scale at the left, the contact magnified at the right
function loupeFrame(p, T, L, { from }) {
  const { X, Y, S } = T;
  const r = S(142);
  const lp = F.loupe(p, { cx: X(274), cy: Y(156), r, from, k: 1, layout: L });
  const u = r / 200, s = 8.4 * u;
  return { lp, u, s, B: F.synapseBands(s), R: lp.R, m: (q) => lp.map(q[0], q[1]) };
}
function cellWash(I, R, y0, y1, entity) {
  F.el('rect', { x: -R, y: y0, width: 2 * R, height: y1 - y0, fill: F.tone(entity).wash, class: 'fk-ground' }, I);
}
/** the cell-scale pair at the left: a T cell docked on top of a cell; the loupe's source is their contact */
function cellPair(p, T, nm, { top = 'tcell', bottom = 'cancer', car = false, dc = false, hidden = false, antigens = false, engager = false }) {
  const { X, Y, S } = T;
  const bw = wrapG(p, nm, bottom, { fill: tx(dc ? 'dc' : 'cancer') });
  const c = dc ? F.dendritic(bw, { x: X(58), y: Y(198), r: S(30), arms: 5, seed: 7, state: 'mature', pins: true, emph: 'subject' })
    : F.cancerCell(bw, { x: X(58), y: Y(204), r: S(46), seed: hidden ? 3 : 6, mhc: 0 });
  if (antigens) {
    const aw = wrapG(p, nm, 'antigen', { fill: ROLE.antigen.text, pad: 4 });
    for (const d of [-150, -120, -60, -30, 10, 170]) { const [qx, qy, qn] = c.edge(d, 0.3); F.antigenPin(aw, { x: qx, y: qy, ang: qn, len: S(5), r: S(3) }); }
  }
  const [ex, ey] = c.edge(-90, 0);
  const tw = wrapG(p, nm, top, { fill: tx('cd8') });
  const tr = S(22);
  const gapY = engager ? S(16) : 0;
  const t = (car ? F.carT : F.tCell)(tw, { x: ex, y: ey - tr * 0.92 - gapY, r: tr, state: engager ? 'resting' : 'activated', polarity: 90 });
  let src = [ex, ey - S(2)];
  if (engager) {
    const [bx, by] = t.edge(90, 0);
    const ew = wrapG(p, nm, 'engager', { fill: ROLE.drug.text, pad: 6 });
    F.engagerBridge(ew, { x1: bx, y1: by + 1, x2: ex, y2: ey - 1, h: S(6) });
    src = [(bx + ex) / 2, (by + ey) / 2];
  }
  return { c, t, src, top: [ex, ey - 2 * tr - gapY - S(16)], bottomCaps: [X(58), Y(270)] };
}

function loupePd1(p, T, nm, L) {
  const pts = {};
  const pair = cellPair(p, T, nm, {});
  const { lp, u, s, B, R, m } = loupeFrame(p, T, L, { from: { x: pair.src[0], y: pair.src[1], r: T.S(14) } });
  const I = lp.inner;
  cellWash(I, R, -R, B.yT, 'cd8');
  F.membrane(I, -R, R, B.yT, B.th, F.membraneTone('cd8', 'subject'));
  // the cancer cell: flat, then curving away at its edge, so the drug's Fc has room beyond it
  const xk = -14 * u, ra = 84 * u, acy = B.yB + ra;
  F.el('path', { d: `M${fx(-R)},${fx(B.yB)}L${fx(xk)},${fx(B.yB)}A${fx(ra)},${fx(ra)} 0 0 1 ${fx(xk + ra)},${fx(acy)}L${fx(xk + ra)},${fx(R + 4)}L${fx(-R)},${fx(R + 4)}Z`, fill: F.tone('cancer').wash, class: 'fk-ground' }, I);
  F.membrane(I, -R, xk, B.yB, B.th, F.membraneTone('cancer', 'subject'));
  F.arcMembrane(I, xk, acy, ra, -90, 0, B.th, F.membraneTone('cancer', 'subject'));
  const mol = F.g(I), sig = F.g(I);
  const xt = -96 * u, xs = [-158 * u, -34 * u], xp = [82 * u, 82 * u + IGW * s];
  const tcrG = wrapG(mol, nm, 'tcr', { fill: tx('cd8'), pad: 4 });
  const tc = F.tcr(tcrG, { x: xt, y: B.yTf, s, dir: 1, labels: false });
  const mhcG = wrapG(mol, nm, 'mhc', { fill: ROLE.self.text, pad: 4 });
  F.mhc1(mhcG, { x: xt, y: B.yBf, s, dir: -1, peptide: 'neo', labels: false });
  F.recognition(sig, { x: xt, y: (B.yTf + B.yBf) / 2 + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  F.chip(sig, { x: xt, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  const pdlG = wrapG(mol, nm, 'pdl1', { fill: ROLE.pdl1.text, pad: 4 });
  xs.forEach((x) => F.pdl1(pdlG, { x, y: B.yBf, s, dir: -1, labels: false }));
  xs.forEach((x) => F.chip(sig, { x, y: B.yChip, r: chipR(s), sign: -1, state: 'off' }));
  // PD-1 capped beyond the cancer cell's edge: one drug Y bridges two PD-1, its Fc away from the T cell
  const pdG = wrapG(mol, nm, 'pd1', { fill: tx('cd8'), pad: 4 });
  F.pd1(pdG, { x: xp[0], y: B.yTf, s, dir: 1, labels: false });
  const p1 = F.pd1(pdG, { x: xp[1], y: B.yTf, s, dir: 1, labels: false });
  const drugG = wrapG(mol, nm, 'drugPd1', { fill: ROLE.drug.text, pad: 4 });
  const ab = F.igg(drugG, { tip: p1.at.face, s, k: 0.6, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
  pts.drug = m(ab.at.hinge); pts.drugVia = m([ab.at.hinge[0] + 3.2 * s, ab.at.hinge[1] + 0.5 * s]);
  pts.pdl1 = m([xs[1] + 1.25 * s, B.yBf - 4 * s]);
  pts.tcr = m([tc.at.beta[0] + 0.8 * s, B.yBf - 2 * s]);
  return { pts, caps: [[pair.top, 'Killer T cell', tx('cd8')], [pair.bottomCaps, 'Cancer cell', tx('cancer')]] };
}

function loupeCtla4(p, T, nm, L) {
  const pts = {};
  const pair = cellPair(p, T, nm, { bottom: 'dc', dc: true });
  pts.node = [pair.c.x - T.S(20), pair.c.y + T.S(18)];
  const { lp, u, s, B, R, m } = loupeFrame(p, T, L, { from: { x: pair.src[0], y: pair.src[1], r: T.S(14) } });
  const I = lp.inner;
  cellWash(I, R, -R, B.yT, 'cd8');
  F.membrane(I, -R, R, B.yT, B.th, F.membraneTone('cd8', 'subject'));
  // the dendritic cell: flat, then curving away at its edge; CTLA-4 and the drug beyond it
  const xk = 4 * u, ra = 80 * u, acy = B.yB + ra;
  F.el('path', { d: `M${fx(-R)},${fx(B.yB)}L${fx(xk)},${fx(B.yB)}A${fx(ra)},${fx(ra)} 0 0 1 ${fx(xk + ra)},${fx(acy)}L${fx(xk + ra)},${fx(R + 4)}L${fx(-R)},${fx(R + 4)}Z`, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
  F.membrane(I, -R, xk, B.yB, B.th, F.membraneTone('dc', 'subject'));
  F.arcMembrane(I, xk, acy, ra, -90, 0, B.th, F.membraneTone('dc', 'subject'));
  const mol = F.g(I), sig = F.g(I);
  // the receptor on MHC (signal 1), CD28 on B7 (signal 2, +), CTLA-4 capped by the drug, so B7 stays with CD28
  const xt = -112 * u, xc = -36 * u, xa = 98 * u, xb = xa + IGW * s;
  const tcrG = wrapG(mol, nm, 'tcr', { fill: tx('cd8'), pad: 4 });
  const tc = F.tcr(tcrG, { x: xt, y: B.yTf, s, dir: 1, labels: false });
  const mhcG = wrapG(mol, nm, 'mhc', { fill: ROLE.self.text, pad: 4 });
  F.mhc1(mhcG, { x: xt, y: B.yBf, s, dir: -1, peptide: 'neo', labels: false });
  F.recognition(sig, { x: xt, y: (B.yTf + B.yBf) / 2 + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  F.chip(sig, { x: xt, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  const cdG = wrapG(mol, nm, 'cd28', { fill: ROLE.cd28.text, pad: 4 });
  const c28 = F.cd28(cdG, { x: xc, y: B.yTf, s, dir: 1, labels: false });
  const b7G = wrapG(mol, nm, 'b7', { fill: tx('dc'), pad: 4 });
  F.b7(b7G, { x: xc, y: B.yBf, s, dir: -1, labels: false });
  F.chip(sig, { x: xc, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  const ctG = wrapG(mol, nm, 'ctla4', { fill: tx('cd8'), pad: 4 });
  F.ctla4(ctG, { x: xa, y: B.yTf, s, dir: 1, labels: false });
  const cb = F.ctla4(ctG, { x: xb, y: B.yTf, s, dir: 1, labels: false });
  const drugG = wrapG(mol, nm, 'drugCtla4', { fill: ROLE.drug.text, pad: 4 });
  const ab = F.igg(drugG, { tip: cb.at.face, s, k: 0.6, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
  pts.drug = m(ab.at.hinge); pts.drugVia = m([ab.at.hinge[0] + 3.2 * s, ab.at.hinge[1] + 0.5 * s]);
  pts.cd28 = m([c28.at.igv2[0] + 1.4 * s, B.yBf - 3 * s]);
  void tc;
  return { pts, caps: [[pair.top, 'Killer T cell', tx('cd8')], [[pair.bottomCaps[0], pair.bottomCaps[1] + T.S(16)], 'Dendritic cell', tx('dc')]] };
}

function loupeCar(p, T, nm, L) {
  const pts = {};
  const pair = cellPair(p, T, nm, { top: 'carT', bottom: 'hider', car: true, hidden: true, antigens: true });
  pts.still = [pair.t.x + pair.t.r * 0.7, pair.t.y - pair.t.r * 0.7];
  const { lp, u, s, B, R, m } = loupeFrame(p, T, L, { from: { x: pair.src[0], y: pair.src[1], r: T.S(14) } });
  const I = lp.inner;
  cellWash(I, R, -R, B.yT, 'cd8');
  F.membrane(I, -R, R, B.yT, B.th, F.membraneTone('cd8', 'subject'));
  cellWash(I, R, B.yB, R + 4, 'cancer');
  F.membrane(I, -R, R, B.yB, B.th, F.membraneTone('cancer', 'subject'));
  const mol = F.g(I), sig = F.g(I);
  const carG = wrapG(mol, nm, 'car', { fill: ROLE.drug.text, pad: 4 });
  const agG = wrapG(mol, nm, 'antigen', { fill: ROLE.antigen.text, pad: 4 });
  const xs = [-86 * u, 70 * u];
  let first = null;
  for (const x of xs) {
    const cr = F.car(carG, { x, y: B.yTf, s, dir: 1, labels: false, tm: false });
    const ag = F.antigen(agG, { x, y: B.yBf, s, dir: -1, labels: false });
    const cy = (cr.at.tip[1] + ag.at.face[1]) / 2;
    F.recognition(sig, { x, y: cy, r: 3.8 * s, line: 'cd8', chip: false });
    F.chip(sig, { x, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
    first = first || { cr, ag };
  }
  pts.car = m([xs[0] + 2.6 * s, first.cr.at.scfv[1]]);
  pts.antigen = m([xs[1] + 1.9 * s, B.yBf - 5.9 * s]);
  return { pts, caps: [[pair.top, 'CAR T cell', tx('cd8')], [pair.bottomCaps, 'Cancer cell', tx('cancer')]] };
}

function loupeEngager(p, T, nm, L) {
  const pts = {};
  const pair = cellPair(p, T, nm, { bottom: 'hider', hidden: true, antigens: true, engager: true });
  pts.still = [pair.t.x + pair.t.r * 0.7, pair.t.y - pair.t.r * 0.7];
  const { lp, u, s, B, R, m } = loupeFrame(p, T, L, { from: { x: pair.src[0], y: pair.src[1], r: T.S(14) } });
  const I = lp.inner;
  cellWash(I, R, -R, B.yT, 'cd8');
  F.membrane(I, -R, R, B.yT, B.th, F.membraneTone('cd8', 'subject'));
  cellWash(I, R, B.yB, R + 4, 'cancer');
  F.membrane(I, -R, R, B.yB, B.th, F.membraneTone('cancer', 'subject'));
  const mol = F.g(I), sig = F.g(I);
  // the TCR with its CD3; the engager's upper scFv on CD3ε, its lower one on the surface protein
  const xt = -70 * u;
  const tcrG = wrapG(mol, nm, 'cd3', { fill: tx('cd8'), pad: 4 });
  const tc = F.tcr(tcrG, { x: xt, y: B.yTf, s, dir: 1, labels: false });
  const xa = tc.at.cd3R[0] + 3.6 * s;
  const agG = wrapG(mol, nm, 'antigen', { fill: ROLE.antigen.text, pad: 4 });
  const ag = F.antigen(agG, { x: xa, y: B.yBf, s, dir: -1, labels: false });
  F.antigen(agG, { x: 122 * u, y: B.yBf, s, dir: -1, labels: false });
  const engG = wrapG(mol, nm, 'engager', { fill: ROLE.drug.text, pad: 4 });
  const top = [tc.at.cd3R[0] + 0.7 * s, tc.at.cd3R[1] + 1.0 * s];
  const en2 = F.engager(engG, { top, bot: ag.at.face, s });
  F.chip(sig, { x: xt, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  pts.engager = m(en2.at.mid); pts.engagerVia = m([en2.at.mid[0] - 2 * s, en2.at.mid[1]]);
  pts.antigen = m([122 * u + 1.9 * s, B.yBf - 5.9 * s]);
  return { pts, caps: [[pair.top, 'T cell', tx('cd8')], [pair.bottomCaps, 'Cancer cell', tx('cancer')]] };
}

// ------------------------------------------------------------------ module CSS (the HTML card and tray)
const CSS = `
[data-figure="${ID}"] .cw-node { cursor: pointer; outline: none; }
[data-figure="${ID}"] .c7-node { outline: none; }
[data-figure="${ID}"] .c7-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .c7-labels.is-off { opacity: 0; }
/* a drug label's leader ends on the molecule's hinge, its middle: let a tap there reach the molecule */
[data-figure="${ID}"] .c7-labels .fk-label { pointer-events: none; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .c7-labels { transition: none; } }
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
  // while a name card is open, the panel's labels step back (their leaders would cross the card)
  const names = F.namer(ctx, { chars: 42, onChange: (rec) => E?.root.querySelectorAll('.c7-labels').forEach((n) => n.classList.toggle('is-off', !!rec)) });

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
        if (byo) v = skip.has(k) ? 0.32 : repl.has(k) ? 0.6 : 1;
        else v = acts.has(k) ? 1 : also.has(k) ? 0.6 : 0.32;
        if (sel) v = k === sel ? 1 : Math.min(v, 0.6);
      } else v = sel ? (k === sel ? 1 : 0.4) : 1;
      e[k] = v;
    }
    const variant = {};
    for (let k = 1; k <= 7; k++) {
      const carK = S.pv === 'car-t' && [4, 5, 7].includes(k);
      variant[k] = k === b ? (carK ? 'carBroken' : 'broken') : carK ? 'car' : 'ok';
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
  function draw(root, L) {
    const G = geom(L.name);
    const e = { root, L, G, med: {}, join: {}, status: new Map(), veils: new Map(), panels: new Map(), panelSet: new Set(), ids: root.dataset.fkIds, bigNodes: {}, locNodes: {}, inner: new Set() };
    E = e;
    e.big = F.g(root, { class: 'c7-wheel', transform: 'translate(0 0) scale(1)' });
    drawBig(e);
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
   *  and in the hub the status and one turn of the cycle */
  function drawBig(e) {
    const G = e.G, W = G.W, Lp = loop(W);
    const road = F.g(e.big), arrows = F.g(e.big), meds = F.g(e.big), front = F.g(e.big);
    // the step names and the hub's lines step back under a place's name card, which would cut them
    const words = F.g(e.big, { class: 'c7-labels' });
    // ---- the road, coloured by place (ground)
    const roadTone = { tumor: F.tone('cancer', 'faint').wash, node: F.tone('lymph', 'faint').wash, blood: F.mix(F.tone('rbc', 'faint').wash, INK.plate, 0.25) };
    for (const [key, a, b] of [['tumor', 3.5, 8], ['node', 1, 2.5], ['blood', 2.5, 3.5]]) {
      F.el('path', { d: F.polyD(Lp.pts(a, b, 0, 60)), fill: 'none', stroke: roadTone[key], 'stroke-width': W.road, class: 'fk-ground', 'data-fk-ground': '' }, road);
    }
    // ---- place names on the road; the lymph node's and the blood's name their places on a tap
    const plc = (q, str, fill, key) => {
      const [x, y] = Lp.at(q[0], q[1]);
      const grp = F.g(front);
      if (q[3]) F.lines(grp, x, y - 3, str.split(' '), 'fk-caps', { anchor: q[2], fill, lh: 14 });
      else F.caps(grp, x, y + 4, str, { anchor: q[2], fill });
      if (key) add(names, grp, key, { fill, pad: 6 });
    };
    plc(G.place.tumor, 'Tumor', F.tone('cancer').text);
    plc(G.place.node, 'Lymph node', F.tone('lymph').text, 'node');
    plc(G.place.blood, 'Blood', F.tone('rbc').text, 'vessel');
    // ---- arrows k → k+1, 7 → 1: the cycle, so they lead
    for (let k = 1; k <= 7; k++) F.arrow(arrows, Lp.pts(k - 1 + W.half, k - W.half, 0, 16), { color: INK.type2, w: 2.2, head: 9 });
    // ---- the seven steps: medallion buttons, each named beside it
    for (const s of STEPS) {
      const k = s.n, [x, y] = Lp.at(k - 1);
      const btn = (e.bigNodes[k] = stepButton(meds, s));
      F.el('circle', { cx: x, cy: y, r: W.mr, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1.8 }, btn);
      emblem(F.g(btn), k, x, y, W.mr / 50, 'ok');
      const [bx, by] = F.polar(x, y, W.mr, -135);
      F.badge(btn, bx, by, k, { fill: INK.type2, r: G.narrow ? 9 : 10 });
      F.el('circle', { class: 'c7-focus', cx: x, cy: y, r: W.mr + 5, fill: 'none', stroke: INK.type, 'stroke-width': 2 }, btn);
      const nm = namePos(G, k, x, y);
      F.text(words, nm.x, nm.y, s.short, 'fk-name', { anchor: nm.anchor, fill: INK.type });
    }
    // ---- the hub: the status, then one turn (a phone's lines go under the wheel)
    F.text(words, W.cx, G.hub.y, 'Cycle running', 'fk-head', { anchor: 'middle', fill: INK.type });
    F.lines(words, W.cx, G.hub.turn, ['One turn: antigen in, killers out;', 'kills can feed another round'], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  }

  /** a step's name beside its large-wheel medallion: on its left (l) or right (r) at its height, or under
   *  it (b); [side, dx, dy] per step in G.names */
  function namePos(G, k, x, y) {
    const [side, dx = 0, dy = 0] = G.names[k];
    const off = G.W.mr * 1.08 + (G.narrow ? 7 : 9);
    if (side === 'l') return { x: x - off + dx, y: y + 5 + dy, anchor: 'end' };
    if (side === 'r') return { x: x + off + dx, y: y + 5 + dy, anchor: 'start' };
    return { x: x + dx, y: y + off + 11 + dy, anchor: 'middle' };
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
    const zone = (key, pos, lines, entity) => {
      const at0 = C.zones?.[key] ? [C.cx + C.zones[key][0], C.cy + C.zones[key][1] - 4 + (lines.length - 1) * 7] : F.polar(C.cx, C.cy, zr, ang(pos));
      F.lines(e.zones, at0[0], at0[1] + 4 - (lines.length - 1) * 7, lines, 'fk-caps', { anchor: 'middle', fill: F.tone(entity).text, lh: 14 });
    };
    zone('tumor', 5.75, ['Tumor'], 'cancer');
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
      M.block = blockMark(arrows, { x: mx, y: my, dir, len: C.road + 8, stem: small ? 8 : 11, w: small ? 3 : 3.4 });
      // ---- the button: a hit pad at least 44 px across, the medallion and the badge
      const btn = (e.locNodes[k] = stepButton(nodes, s));
      F.el('circle', { cx: x, cy: y, r: Math.max(C.mr + 2, 22), fill: 'transparent' }, btn);
      M.medG = F.g(btn);
      M.scaleG = F.g(M.medG);
      F.el('circle', { cx: x, cy: y, r: C.mr, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1.5 }, M.scaleG);
      M.selRing = F.el('circle', { cx: x, cy: y, r: C.mr, fill: 'none', stroke: INK.lead, 'stroke-width': 2.2 }, M.scaleG);
      M.embG = F.g(M.scaleG);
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
    const grp = F.g(M.embG, variant === 'ok' ? {} : { 'data-fk-ids': `${e.ids}-e${k}${variant}` });
    emblem(grp, k, M.x, M.y, (C.mr / 50) * 0.94, variant);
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
    if (key !== 'over') {
      const spec = PANELS[key];
      const dy = Pn.dy?.[key] || 0;   // a phone panel under more status lines sits lower
      const T = { k: Pn.k, X: (u) => Pn.ox + u * Pn.k, Y: (v) => Pn.oy + dy + v * Pn.k, S: (r) => r * Pn.k };
      const sceneG = F.g(grp), labG = F.g(grp, { class: 'c7-labels' });
      F.caps(labG, Pn.head[0], Pn.head[1] + dy, spec.head, { fill: INK.type2 });   // steps back with the labels under a name card
      const res = spec.scene(sceneG, T, names, G.name) || { pts: {} };
      for (const [[x, y], str, fill, anchor] of res.caps || []) F.caps(labG, x, y, str, { anchor: anchor || 'middle', fill });
      if (Pn.mode === 'side') {
        // the bottom row: each label under its target, in the targets' order, kept apart and on the plate
        const y = T.Y(spec.labels[0].at[1]);
        const row = spec.labels.filter((lb) => !lb.foot).map((lb) => {
          const to = lb.note ? null : res.pts[lb.to];
          const box = F.measureLabel(labG, { x: 0, y, name: lb.name, gloss: lb.gloss });
          return { lb, to, via: lb.note ? null : res.pts[`${lb.to}Via`], w: box.x1 - box.x0, cx: to ? to[0] : T.X(lb.at[0]) };
        }).sort((a, b) => a.cx - b.cx);
        const lo = Pn.x0, hi = Pn.x1, gap = 18;
        let x = lo;
        for (const r of row) { r.x = Math.max(x, Math.min(r.cx - r.w / 2, hi - r.w)); x = r.x + r.w + gap; }
        for (let i = row.length - 1, lim = hi; i >= 0; i--) { const r = row[i]; r.x = Math.min(r.x, lim - r.w); lim = r.x - gap; }
        for (const r of row) F.label(labG, { x: r.x, y, name: r.lb.name, gloss: r.lb.gloss, fill: r.lb.fill, to: r.to ? [r.to[0], r.to[1]] : null, via: r.via ? [r.via] : null });
        // a foot note under the row, from its left edge
        const fy = Math.max(...row.map((r) => F.measureLabel(labG, { x: 0, y, name: r.lb.name, gloss: r.lb.gloss }).y1)) + 34;
        for (const lb of spec.labels.filter((l) => l.foot)) F.label(labG, { x: lo, y: fy, name: lb.name, gloss: [lb.gloss.join(' ')], fill: lb.fill });
      } else {
        const folds = (to) => spec.labels.filter((l) => l.foot && l.fold === to).map((l) => ` ${l.name} ${l.gloss.join(' ')}.`).join('');
        const items = spec.labels.filter((lb) => !lb.note).map((lb, i) => {
          const to = res.pts[lb.to];
          if (to) F.badge(labG, to[0] + (lb.b?.[0] || 0), to[1] + (lb.b?.[1] || 0), i + 1, { fill: INK.type2 });
          const f = folds(lb.to);
          return { name: lb.name, gloss: lb.gloss.join(' ') + (f ? `.${f}` : ''), nameFill: lb.fill };
        });
        let ky = F.key(labG, Pn.key[0], Pn.key[1] + dy, items, { chars: Pn.chars, gap: 8 });
        for (const lb of spec.labels.filter((l) => l.note && !l.foot)) {
          F.text(labG, Pn.key[0], ky, lb.name, 'fk-name', { fill: lb.fill });
          const ls = F.wrap(lb.gloss.join(' '), Pn.chars + 4);
          F.lines(labG, Pn.key[0], ky + F.TYPE.nameToGloss, ls, 'fk-gloss', { fill: INK.type2 });
          ky += 22 + ls.length * F.TYPE.glossStep + 8;
        }
      }
    }
    if (stepper) F.setAlpha(grp, 0);
    return grp;
  }

  // ---------------------------------------------------------------- break and preview changes
  // progress(1) runs the timeline's onComplete, which clears `trans`: hold it apart before ending it
  function finishTrans() { const t = trans; trans = null; if (t) { t.progress(1); t.kill(); } }
  /** apply a change to the break or the preview: rebuild the tour for it and fade from what was shown */
  function change(mut) {
    names.hide();
    finishTrans();
    // what is on screen now (parts drawn for the new state start hidden), and where the large wheel stands
    const before = new Map(E ? targets(look(stepper.index)).out.map(([el]) => [el, alphaOf(el)]) : []);
    const x0 = E ? sceneLed(look(stepper.index)) : null;
    mut();
    ensure();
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
    draw: (root, L) => { draw(root, L); },
    onLayout: () => { names.hide(); finishTrans(); stepper?.rebuild(); syncNodes(); names.sync(); },
  });

  const LABELS = ['Overview', ...STEPS.map((s) => `${s.n} · ${s.short}`), 'Your turn'];
  const nameNow = h('span', { class: 'c7-stepname', 'aria-hidden': 'true' });
  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 9 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    onChange(i, info = {}) {
      names.hide();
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
    destroy() { finishTrans(); names.hide(); card.remove(); tray.remove(); },
  };
}
