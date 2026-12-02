// ch12-resistance · Figure 12.1 "Where the cycle breaks", on the Focus kit (assets/js/focus/).
//
// FIGURE-AUDIT §2B: this figure DIAGNOSES. One large scene shows one break; a small wheel beside it (the
// cancer-immunity cycle, a locator) says where on the cycle it sits. The reader picks one of seven
// resistance mechanisms (chips; a select on phones) and can add anti-PD-1 (a switch, off on every chip
// change). Vignettes 1 and 3 are the same killer T cell on the same cancer cell, same place and size,
// with one thing changed at the contact; the others are earlier pictures with one part broken:
//   1 Brake on       PD-1 meets PD-L1 ("−" beside the recognition "+"); granules held back. Drug: a Y on
//                    every PD-1, the "−" goes out, granules dock at the contact, the cell dies.
//   2 Nothing new    five killed cells kept their neoantigen beads; three hatched ones with self beads
//                    only divide. A short non-looping sequence (Replay): the counter runs 5 → 0.
//   3 Shop window    no MHC class I pins (they sink into a sac inside); the cups reach into an empty gap.
//                    "Who else could detect it?": an NK cell docks, its fork on a stress ligand ("+"),
//                    its pad on bare membrane (no brake), and the cell dies.
//   4 Interferon     IFN-γ dimers bind both cells; JAK1 and JAK2 relay STAT1 into one nucleus; the other
//                    cell has one JAK seat empty, so nothing is passed on, and it keeps dividing.
//   5 Excluded       ch07-tme's nest: seven T cells held in the collagen wall; with the drug each is capped
//                    and none has moved ("0 of 7").
//   6 Idle DCs       an immature dendritic cell, ⊣, a node with one naive T cell; one T cell ringed by
//                    suppressors; T-cell activity at one sixth, half with the drug (Illustrative).
//   7 Host factors   a static trio (HLA, gut bacteria, medicines) with hairlines to the node and the tumor.
// The wheel: seven steps on a road coloured by place, numbered and named; a marked step is a medallion
// with ch07-cycle's emblem and its state ("broken", "weak", "repaired"), a ⊣ after a broken one; the
// status under it; with the drug, the verdict (✓ ≈ ✕ ~) and the Y where the drug acts.
//
// Strings: chip titles, subtitles and icons come from shared/cycle-data.js MECHANISMS. The step marks and
// verdicts follow the direction's rulings (EARLY-ACCURACY): nothing-new step 1 "weak"; interferon steps
// 6 and 7 "weak"; shop-window "Often not fixed"; the interferon verdict says why. They are held here
// (MARKS, VERDICT) until cycle-data.js takes them (a request to its owner).
//
// Views: every (mechanism, drug, NK) state is its own group, drawn when first needed and kept per layout.
// A change fades from the view on screen to the next; where the direction asks for continuity the next
// view first poses its moving parts as the last one had them and moves them (Ys travel to PD-1, granules
// slide to the contact, the cell shrinks; MHC pins sink into the sac; an NK cell docks and kills; IFN-γ
// travels and STAT1 enters the nucleus; the kills of vignette 2). Reduced motion lands on end states.
// Hover, tap or keyboard names any cell or molecule (F.namer).
//
// Local parts (kit requests): ifngrPin, jakSeats, statMark, nkPin, stuckMhc, hatch, wallRing, capsule,
// tildeMark. Copied unchanged from built figures (also kit requests): blockMark, wallBand and emblem
// (ch07-cycle.js), polarD (ch07-tme.js).
import * as F from '../focus/index.js';
import { STEPS, MECHANISMS } from './shared/cycle-data.js';

const ID = 'ch12-resistance';
const { INK, ROLE } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;

const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 760 }, compact: { w: 328, h: 838 } };

// ------------------------------------------------------------------ the mechanisms (rulings held here)
// marks: the wheel's marked steps; emb: the emblem variant at a marked step (default 'ok')
const MARKS = {
  'brake-on': { marks: { 7: 'broken' }, drug: { 7: 'repaired' }, emb: { 7: 'broken' } },
  'nothing-new': { marks: { 1: 'weak', 6: 'broken' }, emb: { 1: 'broken', 6: 'self' }, tags: { 1: 'weak: few mutations' } },
  'shop-window': { marks: { 6: 'broken' }, emb: { 6: 'broken' } },
  deaf: { marks: { 6: 'weak', 7: 'weak' }, emb: {} },
  excluded: { marks: { 5: 'broken', 4: 'weak' }, emb: { 5: 'broken' } },
  'no-scouts': { marks: { 2: 'broken', 3: 'broken', 7: 'weak' }, emb: { 2: 'broken', 3: 'broken' } },
  host: { marks: { 2: 'varies', 3: 'varies', 6: 'varies' }, emb: {} },
};
// with anti-PD-1: [kind, head, rest]
const VERDICT = {
  'brake-on': ['yes', 'Fixed', 'the T cell kills'],
  'nothing-new': ['no', 'Not fixed', 'little to recognize'],
  'shop-window': ['no', 'Often not fixed', 'killer T cells can’t detect the cell (other immune cells sometimes can)'],
  deaf: ['no', 'Usually not fixed', 'the tumor raises neither MHC class I nor PD-L1, so there is little for the drug to release'],
  excluded: ['no', 'Not fixed', 'T cells still can’t get in'],
  'no-scouts': ['partial', 'A little help at most', 'too few T cells primed, and other suppressors remain'],
  host: ['varies', 'Varies from person to person', ''],
};
const ILLUSTRATIVE = new Set(['nothing-new', 'excluded', 'no-scouts']);
const REPLAY = new Set(['nothing-new', 'shop-window', 'deaf']);
const MECHS = MECHANISMS;
const verdictText = (m) => { const [, h, r] = VERDICT[m]; return r ? `${h}: ${r}` : h; };

// T-cell activity (vignette 6), 0..1: the zones of ch08-blockade's bar, with "held back" from 0.1
const ACT = { zones: [{ to: 0.1, name: 'resting' }, { to: 0.7, name: 'held back' }, { to: 1, name: 'attacking' }], kill: 0.7, off: 1 / 6, on: 0.5 };

// ------------------------------------------------------------------ names (hover, tap, keyboard)
const NAMES = {
  tcell: ['Killer T cell', 'A CD8 T cell. Its receptor reads one peptide held by MHC class I.'],
  tcellCtx: ['Killer T cell', 'It finds no MHC class I to read on this cell.'],
  cancer: ['Cancer cell', 'It shows its peptides, some mutated, on MHC class I.'],
  hider: ['Cancer cell without B2M', 'No MHC class I reaches its surface.'],
  dying: ['Dying cancer cell', 'It dies by apoptosis: it shrinks and breaks up.'],
  tcr: ['T-cell receptor', 'It reads a peptide held by MHC class I.'],
  mhcNeo: ['MHC class I with a neoantigen', 'A mutated peptide on display: the T cell’s target.'],
  mhcSelf: ['MHC class I with a self peptide', 'A normal peptide: nothing to react to.'],
  pd1: ['PD-1', 'A brake receptor on the T cell.'],
  pdl1: ['PD-L1', 'On the cancer cell. Bound to PD-1, it brakes the T cell.'],
  drug: ['Anti-PD-1 antibody (the drug)', 'It covers PD-1, so PD-L1 cannot bind it.'],
  stress: ['Stress ligand', 'Raised by stressed cells, many cancer cells among them. NK cells read it as “+”.'],
  granule: ['Lytic granules', 'Perforin and granzymes. Released at the contact, they make the target die.'],
  sac: ['MHC class I held inside', 'Without B2M its chains stay in the cell and are broken down.'],
  nk: ['NK cell', 'A natural killer cell. A stress ligand gives it “+”; MHC class I would brake it.'],
  nkAct: ['Activating receptor', 'NKG2D: it binds the stress ligand and sends “+”.'],
  nkInh: ['Inhibitory receptor', 'It reads MHC class I. With none to read, it sends no brake.'],
  ifng: ['Interferon-gamma (IFN-γ)', 'Released by T cells. It tells a cell to show more MHC class I and to stop dividing.'],
  ifngr: ['Interferon-gamma receptor', 'Two chains; their tails hold JAK1 and JAK2 inside the cell.'],
  jak: ['JAK1 and JAK2', 'On the receptor’s tails. Together they pass the signal on to STAT1.'],
  jakLost: ['JAK1 or JAK2 lost', 'One seat is empty, so the pair cannot pass the signal on.'],
  stat: ['STAT1', 'It carries the signal into the nucleus.'],
  responder: ['Cancer cell with JAK1 and JAK2', 'Alive: it shows more MHC class I and PD-L1 and stops dividing.'],
  deaf: ['Cancer cell without JAK1 or JAK2', 'Interferon binds, but nothing changes: it keeps dividing.'],
  fibroblast: ['Cancer-associated fibroblast', 'It lays down the collagen wall.'],
  collagen: ['Collagen', 'Dense fibres laid down by fibroblasts: a wall round the tumor.'],
  tgfb: ['TGF-β', 'A cytokine that drives scarring and helps hold T cells in the wall.'],
  nest: ['Cancer cells', 'The tumor’s core, out of the T cells’ reach.'],
  wallT: ['Killer T cell', 'It reached the tumor but is held in the wall.'],
  killed: ['Killed cancer cell', 'It showed a neoantigen; T cells killed it.'],
  survivor: ['Cancer cell with no neoantigen', 'Only self peptides: nothing to recognize. It divides.'],
  dc: ['Immature dendritic cell', 'Not alerted, so it shows little B7. In the lymph node it makes T cells tolerant instead of activating them.'],
  node: ['Lymph node', 'Where dendritic cells prime T cells. Here few are primed.'],
  naive: ['Naive killer T cell', 'It could fit the tumor but was never primed.'],
  treg: ['Regulatory T cell', 'A suppressor cell. It releases TGF-β.'],
  mdsc: ['MDSC', 'A myeloid-derived suppressor cell: it releases adenosine and starves T cells.'],
  tam: ['Tumor-associated macrophage', 'It releases suppressive signals and carries PD-L1 too.'],
  suppSig: ['Suppressive signals', 'TGF-β, adenosine and others: most do not go through PD-1.'],
  hla: ['HLA alleles', 'The MHC genes a person inherits: they set which peptides can be shown.'],
  microbe: ['Gut bacteria', 'They appear to affect how well T cells are primed.'],
  medicine: ['Medicines', 'Antibiotics, for one, have been linked to worse outcomes.'],
  wheel: ['Cancer-immunity cycle', 'Seven steps from a dying cancer cell to a killing T cell.'],
};
const tx = (e) => F.tone(e).text;

// ------------------------------------------------------------------ geometry per layout
// wheel: centre, radius, road width, medallion and badge radii; side: the status/verdict column
function geom(name) {
  if (name === 'desktop') {
    return {
      name, form: 'wide',
      W: { cx: 236, cy: 206, R: 92, road: 32, mr: 27, br: 11, names: true, zones: true },
      status: { x: 236, y: 394, anchor: 'middle' },
      verdict: { x: 52, y: 448, chars: 40, key: true },
      // the scene's frame: desktop units as drawn
      T: { X: (x) => x, Y: (y) => y, S: (r) => r },
    };
  }
  if (name === 'tablet') {
    return {
      name, form: 'wide',
      W: { cx: 200, cy: 134, R: 72, road: 26, mr: 22, br: 10, names: true, zones: true },
      side: { x: 404, y: 76, chars: 24 },
      T: { X: (x) => 12 + (x - 430) * 0.8, Y: (y) => 262 + (y - 12) * 0.8, S: (r) => r * 0.8 },
    };
  }
  return {
    name, form: 'tall',
    W: { cx: 88, cy: 140, R: 60, road: 22, mr: 20, br: 9, names: false, zones: false },
    side: { x: 172, y: 96, chars: 19 },
    T: { X: (x) => x, Y: (y) => y, S: (r) => r },
  };
}

// ------------------------------------------------------------------ local parts (kit requests)
// From ch07-cycle.js, unchanged: blockMark, wallBand, emblem.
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
/** step 6 with self peptides only (vignette 2): emblem 6's pair, every pin grey, no ring (local, not in
 *  ch07-cycle) */
function emblemSelf(p, x, y, u) {
  const c = F.cancerCell(p, { x: x + 12 * u, y: y + 8 * u, r: 25 * u, seed: 3, mhc: 7, neo: false });
  const tx = x - 24 * u, ty = y - 18 * u;
  F.tCell(p, { kind: 'cd8', emph: 'subject', x: tx - 3 * u, y: ty - 2 * u, r: 11 * u, state: 'activated', polarity: Math.atan2(c.y - ty, c.x - tx) / D2R });
}

// From ch07-tme.js, unchanged: polarD.
function polarD(P, R, n) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = R(a); pts.push(P(r * Math.cos(a), r * Math.sin(a))); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${F.fx(mid(pts[n - 1], pts[0])[0])},${F.fx(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); d += `Q${F.fx(pts[i][0])},${F.fx(pts[i][1])} ${F.fx(q[0])},${F.fx(q[1])}`; }
  return `${d}Z`;
}

// New here (kit requests).
/** interferon-gamma receptor at cell scale: two chains side by side, each a stalk and a rounded block,
 *  in the cancer cell's "other molecule" plum. (x, y) on the membrane, ang outward. → { grp, tip } */
function ifngrPin(p, { x, y, ang, len = 9, r = 4.6 }) {
  const grp = F.g(p, { class: 'c12-ifngr' });
  for (const s of [-1, 1]) {
    const [fx0, fy0] = F.polar(x, y, s * r * 1.05, ang + 90);
    const [hx, hy] = F.polar(fx0, fy0, len, ang);
    F.el('line', { x1: fx0, y1: fy0, x2: hx, y2: hy, stroke: ROLE.plum.line, 'stroke-width': 1.8 }, grp);
    const [cx, cy] = F.polar(fx0, fy0, len + r * 0.7, ang);
    F.el('path', { d: F.rrect(cx, cy, r * 1.7, r * 1.9, r * 0.6), fill: ROLE.plum.lit, stroke: ROLE.plum.line, 'stroke-width': 1, transform: `rotate(${F.fx(ang)} ${F.fx(cx)} ${F.fx(cy)})` }, grp);
  }
  return { grp, tip: F.polar(x, y, len + r * 1.7, ang) };
}
/** the receptor's two tails inside the cell, each ending in its JAK: 'on' a viridian bead (relaying),
 *  'idle' a grey bead (present, nothing to relay), 'lost' an empty seat: an open, dashed socket (the
 *  figure's mark for something absent), in paper so it reads on the deep cell, the tail stopping at its rim.
 *  (x, y) on the membrane, ang outward (the tails run inward). → { grp, seats, beads, end } */
function jakSeats(p, { x, y, ang, len = 12, r = 5.5, sep = 4.8, seats = ['on', 'on'] }) {
  const grp = F.g(p, { class: 'c12-jak' });
  const out = [], beads = [];
  [-1, 1].forEach((s, i) => {
    const kind = seats[i];
    const [fx0, fy0] = F.polar(x, y, s * sep, ang + 90);
    const [tx0, ty0] = F.polar(fx0, fy0, kind === 'lost' ? -(len - r * 0.2 - 1.5) : -len, ang);
    F.el('line', { x1: fx0, y1: fy0, x2: tx0, y2: ty0, stroke: ROLE.plum.line, 'stroke-width': 1.8 }, grp);
    const [cx, cy] = F.polar(fx0, fy0, -(len + r * 0.8), ang);
    let b;
    if (kind === 'lost') b = F.el('circle', { cx, cy, r: r - 0.8, fill: 'none', stroke: INK.paper, 'stroke-width': 1.6, 'stroke-dasharray': `${F.fx(r * 0.55)} ${F.fx(r * 0.42)}` }, grp);
    else b = F.solid(grp, F.circleD(cx, cy, r), kind === 'on' ? 'go' : { lit: F.mix(INK.lead, INK.white, 0.45), sh: INK.lead, line: INK.type3 }, { size: 2 * r, line: true, lw: 1 }).grp;
    out.push([cx, cy]);
    beads.push(b);
  });
  return { grp, seats: out, beads, end: F.polar(x, y, -(len + r * 2), ang) };
}
/** STAT1: a small viridian diamond (the signal carried from the JAKs to the nucleus) */
function statMark(p, { x, y, r = 4.5 }) {
  return F.solid(p, F.polyD([[x, y - r], [x + r * 0.8, y], [x, y + r], [x - r * 0.8, y]], true), 'go', { size: 2 * r, line: true, lw: 0.9 }).grp;
}
/** an NK cell's receptor at cell scale, in the NK cell's line: 'act' (two short prongs: an activating
 *  receptor) or 'inh' (one stalk with a flat pad: an inhibitory receptor that reads MHC class I; padAng
 *  turns the pad to lie on a membrane the stalk meets at a slant) */
function nkPin(p, { x, y, ang, len = 10, r = 4, kind = 'act', padAng = ang }) {
  const grp = F.g(p, { class: 'c12-nkpin' });
  const t = F.tone('nk');
  if (kind === 'act') {
    for (const s of [-1, 1]) {
      const [a, b] = F.polar(x, y, s * r * 0.7, ang + 90), [c, d] = F.polar(a, b, len, ang);
      F.el('line', { x1: a, y1: b, x2: c, y2: d, stroke: t.line, 'stroke-width': 1.8 }, grp);
      F.el('circle', { cx: c, cy: d, r: r * 0.62, fill: t.lit, stroke: t.line, 'stroke-width': 1.2 }, grp);
    }
  } else {
    const [c, d] = F.polar(x, y, len, ang);
    F.el('line', { x1: x, y1: y, x2: c, y2: d, stroke: t.line, 'stroke-width': 1.8 }, grp);
    F.el('path', { d: F.rrect(c, d, r * 0.9, r * 2.6, r * 0.3), fill: t.lit, stroke: t.line, 'stroke-width': 1.2, transform: `rotate(${F.fx(padAng)} ${F.fx(c)} ${F.fx(d)})` }, grp);
  }
  return { grp, tip: F.polar(x, y, len + r * 0.6, ang) };
}
/** MHC class I held inside the cell: a pale sac (a stretch of ER) with n unfinished MHC marks, each a
 *  stalk and an open bead with no peptide and no B2M. → { grp, stalks: [[x, y]] } */
function stuckMhc(p, { x, y, w = 62, h = 30, ang = 0, n = 3 }) {
  const grp = F.g(p, { class: 'c12-stuck' });
  const inner = F.g(grp, { transform: `rotate(${F.fx(ang)} ${F.fx(x)} ${F.fx(y)})` });
  const t = F.tone('cancer', 'faint');
  F.el('path', { d: F.rrect(x, y, w, h, h / 2), fill: t.lit, stroke: t.line, 'stroke-width': 1.2 }, inner);
  const stalks = [];
  for (let i = 0; i < n; i++) {
    const px = x - w / 2 + (w / (n + 1)) * (i + 1);
    const sg = F.g(inner);
    F.el('line', { x1: px, y1: y + h * 0.3, x2: px, y2: y - h * 0.05, stroke: ROLE.self.line, 'stroke-width': 2 }, sg);
    F.el('circle', { cx: px, cy: y - h * 0.16, r: Math.min(4.6, h * 0.17), fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1.5 }, sg);
    stalks.push(sg);
  }
  return { grp, stalks };
}
/** a hatch clipped to a closed shape: the mark of a subclone (FIGURE-AUDIT §4 rule 15) */
function hatch(p, d, { color, gap = 7, w = 1.1, opacity = 0.55, box }) {
  const id = F.uid(p, 'h');
  const defs = F.el('defs', {}, p), cp = F.el('clipPath', { id }, defs);
  F.el('path', { d }, cp);
  const grp = F.g(p, { 'clip-path': `url(#${id})`, opacity });
  const [x0, y0, x1, y1] = box;
  for (let k = x0 - (y1 - y0); k < x1; k += gap) F.el('line', { x1: k, y1, x2: k + (y1 - y0), y2: y0, stroke: color, 'stroke-width': w }, grp);
  return grp;
}
/** a closed collagen fibre round a nest: radius R(a) with a fine wave */
function wallRing(p, { cx, cy, R, amp = 2.4, waves = 26, ph = 0, color = '#6f6055', w = 2.6 }) {
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2, r = R(a) + amp * Math.sin(waves * a + ph);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return F.el('path', { d: F.polyD(pts, true), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round' }, p);
}
/** a medicine: a two-part capsule in neutral greys (not the drug's ochre: it is not an antibody) */
function capsule(p, { x, y, len = 40, w = 17, ang = -30 }) {
  const grp = F.g(p, { class: 'c12-capsule', transform: `rotate(${F.fx(ang)} ${F.fx(x)} ${F.fx(y)})` });
  const L = { lit: F.mix(ROLE.linker.lit, INK.white, 0.15), sh: ROLE.linker.sh, line: INK.type2 };
  const R = { lit: INK.paper, sh: '#e2dbcf', line: INK.type2 };
  F.solid(grp, F.rrect(x - len / 4, y, len / 2 + w / 2, w, w / 2), L, { size: w, line: true, lw: 1.2 });
  F.solid(grp, F.rrect(x + len / 4, y, len / 2 + w / 2, w, w / 2), R, { size: w, line: true, lw: 1.2 });
  return grp;
}
/** ~ (varies) as a path, the companion of the kit's verdictMark */
function tildeMark(p, { x, y, s = 10, color = INK.type, w = 1.8 }) {
  return F.el('path', { d: `M${F.fx(x - s * 0.48)},${F.fx(y + s * 0.08)}C${F.fx(x - s * 0.24)},${F.fx(y - s * 0.32)} ${F.fx(x - s * 0.02)},${F.fx(y - s * 0.04)} ${F.fx(x)},${F.fx(y)}S${F.fx(x + s * 0.26)},${F.fx(y + s * 0.3)} ${F.fx(x + s * 0.48)},${F.fx(y - s * 0.1)}`, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, p);
}

// ------------------------------------------------------------------ small geometry helpers
const dotp = (a, b, u) => (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1];
/** the point on a cell's outline whose offset from the axis through o along unit u is d (toward +n) */
function edgeAt(cell, o, u, d, base) {
  let a = base;
  for (let i = 0; i < 14; i++) {
    const [x, y] = cell.edge(a, 0);
    const off = (x - o[0]) * -u[1] + (y - o[1]) * u[0];
    const rr = Math.hypot(x - cell.x, y - cell.y) || 1;
    let t = -Math.sin(a * D2R) * -u[1] + Math.cos(a * D2R) * u[0];
    if (Math.abs(t) < 0.25) t = t < 0 ? -0.25 : 0.25;
    a += ((d - off) / (rr * t)) / D2R;
  }
  return cell.edge(a, 0);
}
/** a docked granule turned to open toward deg */
function docked(p, x, y, r, deg) {
  const w = F.g(p, { transform: `rotate(${F.fx(deg - 90)} ${F.fx(x)} ${F.fx(y)})` });
  F.granule(w, { x, y, r, docked: true, dir: 1 });
  return w;
}
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap, h } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(h('style', { id: `${ID}-style`, html: CSS }));
  ctx.tag('Not to scale');
  const illus = ctx.tag('Illustrative');

  // ---------------------------------------------------------------- state
  const S = { i: 0, drug: false, nk: false };
  const mOf = (s = S) => MECHS[s.i].id;
  let E = null;          // what draw() drew for the current layout
  let cur = null;        // the view on screen
  let tl = null;         // the running transition
  let away = false;
  const names = F.namer(ctx, { chars: 44, onChange: (rec) => E?.root.querySelectorAll('.r12-labels').forEach((n) => n.classList.toggle('is-off', !!rec)) });

  ctx.track({
    pause() { away = true; tl?.pause(); },
    resume() { away = false; if (tl && tl.progress() < 1 && !ctx.reducedMotion) tl.play(); },
    stop() { tl?.kill(); tl = null; },
  });

  // ---------------------------------------------------------------- controls
  const row = h('div', { class: 'r12-row' });
  ctx.controls.append(row);
  const sw = ctx.ui.toggle({ label: 'Add anti-PD-1', parent: row, onChange: (on) => setDrug(on) });
  sw.el.querySelector('.switch__label')?.prepend(drugIcon());
  const hint = h('span', { class: 'r12-hint' }, 'Does releasing the brake help?');
  row.append(hint);
  const replayBtn = ctx.ui.button({ label: 'Replay', icon: 'replay', variant: 'ghost', parent: row, onClick: () => replay() });
  const nkBtn = ctx.ui.button({ label: 'Who else could detect it?', icon: 'spark', parent: row, onClick: () => callNK() });
  const nkNote = h('p', { class: 'r12-note' }, 'NK cells and γδ T cells can sometimes attack cells that lack MHC class I.');
  ctx.controls.append(nkNote);
  // phones: the seven tiles become one select
  const selId = ctx.uid ? ctx.uid('mech') : `${ID}-mech`;
  const mselect = h('select', { class: 'r12-select', id: selId });
  MECHS.forEach((m) => mselect.append(h('option', { value: m.id }, `${m.n} · ${m.title}`)));
  ctx.on(mselect, 'change', () => { const j = MECHS.findIndex((m) => m.id === mselect.value); if (j >= 0) { chips.set(MECHS[j].id); select(j); } });
  const cap = h('p', { class: 'r12-cap', 'aria-live': 'polite' });
  ctx.controls.append(h('div', { class: 'r12-select-wrap' }, h('label', { for: selId }, 'Mechanism'), mselect), cap);
  const chips = ctx.ui.chips({
    label: 'Resistance mechanism', hideLabel: true, variant: 'card', required: true, value: MECHS[0].id,
    options: MECHS.map((m) => ({ value: m.id, label: m.title, desc: m.subtitle, icon: m.icon })),
    onChange: (v) => { if (v) select(MECHS.findIndex((m) => m.id === v)); },
  });
  chips.el.classList.add('r12-chips');
  const tray = chips.el.querySelector('.chips__tray');
  tray.setAttribute('role', 'radiogroup');
  tray.setAttribute('aria-label', 'Resistance mechanism');
  MECHS.forEach((m) => {
    const b = chips.buttons.get(m.id);
    b.setAttribute('role', 'radio');
    b.querySelector('.chip__label')?.prepend(h('span', { class: 'chip__num', 'aria-hidden': 'true' }, `${m.n}`));
  });
  const syncRadios = () => MECHS.forEach((m, i) => {
    const b = chips.buttons.get(m.id);
    b.removeAttribute('aria-pressed');            // chips paint aria-pressed; it is invalid on role=radio
    b.setAttribute('aria-checked', String(i === S.i));
    b.tabIndex = i === S.i ? 0 : -1;
  });
  // arrows move the radio selection (roving tabindex)
  ctx.on(tray, 'keydown', (e) => {
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (S.i + 1) % MECHS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (S.i - 1 + MECHS.length) % MECHS.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = MECHS.length - 1;
    if (j == null) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    chips.set(MECHS[j].id);
    select(j);
    chips.buttons.get(MECHS[j].id).focus();
  }, { capture: true });

  function paintControls() {
    const m = mOf();
    hint.hidden = S.drug;
    replayBtn.el.hidden = !REPLAY.has(m);
    nkBtn.el.hidden = m !== 'shop-window';
    nkNote.hidden = m !== 'shop-window';
    illus.el.hidden = !ILLUSTRATIVE.has(m);
    mselect.value = m;
    syncRadios();
  }
  function paintCaption() {
    const m = MECHS[S.i], st = ctx.steps?.[S.i];
    cap.replaceChildren(h('b', null, `${m.n}. ${m.title}.`), ' ', h('span', { html: st ? st.html : '' }));
    if (m.profile) {
      const a = h('a', { class: 'r12-fix', href: '#fig-12-2' }, 'Try fixing this tumor ↓');
      // ch12-combinations picks this up now (if mounted) or when it mounts
      ctx.on(a, 'click', () => {
        document.documentElement.dataset.c12Profile = m.profile;
        document.dispatchEvent(new CustomEvent('sao:c12-profile', { detail: { profile: m.profile } }));
      });
      cap.append(' ', a);
    }
  }

  // ---------------------------------------------------------------- state changes
  function select(i) {
    if (i < 0 || i >= MECHS.length) return;
    const same = i === S.i && !S.drug && !S.nk;
    S.i = i; S.drug = false; S.nk = false;
    sw.set(false);
    paintControls();
    paintCaption();
    if (!same) show({ animate: true });
    const m = MECHS[i];
    ctx.announce(`${m.n}. ${m.title}. ${statusText(m.id, false)}.`);
  }
  function setDrug(on) {
    S.drug = !!on; S.nk = false;
    paintControls();
    show({ animate: true });
    const m = mOf();
    ctx.announce(S.drug ? `Anti-PD-1 added. ${verdictText(m)}.` : 'Anti-PD-1 removed.');
  }
  function callNK() {
    if (S.nk) return;
    S.nk = true;
    show({ animate: true });
    ctx.announce('An NK cell arrives. A stress ligand activates it, no MHC class I brakes it, and it kills the cancer cell.');
  }
  function replay() {
    S.nk = false;
    show({ animate: true, replay: true });
  }

  // ---------------------------------------------------------------- views
  const keyOf = (s) => `${mOf(s)}|${s.drug ? 1 : 0}|${s.nk ? 1 : 0}`;
  function getView(s) {
    const k = keyOf(s);
    let v = E.views.get(k);
    if (!v) { v = buildView({ m: mOf(s), drug: s.drug, nk: s.nk }); E.views.set(k, v); }
    return v;
  }
  function finish() { if (tl) { const t = tl; tl = null; t.progress(1); t.kill(); } }

  function show({ animate = false, replay: again = false } = {}) {
    if (!E) return;
    finish();
    names.hide();
    const prev = cur, v = getView(S);
    if (prev === v && !again) return;
    cur = v;
    const T = gsap.timeline({ paused: true });
    const fromInfo = prev ? prev.s : null;
    let play = null;
    if (animate && v.play) play = v.play({ from: fromInfo, replay: again });
    // the scene: posed as the last view had it and moved (play), kept (a replay), or faded in
    const sameWheel = prev && prev.wkey === v.wkey;
    T.set(v.root, { autoAlpha: 1 }, 0);
    T.set(v.labs, { autoAlpha: 0 }, 0);
    let tLabs = 0.2, tWheel = 0;
    if (play) {
      T.set(v.scene, { autoAlpha: 1 }, 0);
      // run() → the end time, or { end, land }: land, when the scene's outcome lands (a kill: the dead cell)
      const r = play.run(T) || 0, end = typeof r === 'number' ? r : r.end;
      tLabs = Math.max(0.2, end - 0.2);
      tWheel = typeof r === 'number' ? Math.max(0, end - 0.9) : r.land;   // the wheel changes when the outcome lands
    } else if (prev && prev.skey === v.skey) {
      T.set(v.scene, { autoAlpha: 1 }, 0);
    } else {
      T.set(v.scene, { autoAlpha: 0 }, 0);
      F.fade(T, v.scene, 1, 0, 0.45);
    }
    // the wheel: identical in both views, or fading from one to the other
    if (sameWheel || !prev) T.set(v.wheel, { autoAlpha: 1 }, 0);
    else { T.set(v.wheel, { autoAlpha: 0 }, 0); F.fade(T, v.wheel, 1, tWheel, 0.5); }
    F.fade(T, v.labs, 1, tLabs, 0.4);
    if (prev && prev !== v) {
      F.fade(T, prev.labs, 0, 0, 0.2);
      F.fade(T, prev.scene, 0, 0.25, 0.3);
      if (sameWheel) T.set(prev.wheel, { autoAlpha: 0 }, 0.05);
      else F.fade(T, prev.wheel, 0, tWheel + 0.25, 0.35);
    }
    T.call(() => { for (const w of E.views.values()) if (w !== cur) F.setAlpha(w.root, 0); v.end?.(); names.sync(); }, null, T.duration() + 0.01);
    tl = T;
    if (!animate || ctx.reducedMotion || !ctx.visible || document.hidden) { finish(); return; }
    T.eventCallback('onComplete', () => { if (tl === T) tl = null; });
    if (away) T.pause(); else T.play(0);
  }

  /** a view: { root, wheel, scene, labs, wkey, skey, s, play?, end? } */
  function buildView(s) {
    const G = E.G;
    const root = F.g(E.viewLayer, { class: 'r12-view', 'data-view': `${s.m}${s.drug ? '-drug' : ''}${s.nk ? '-nk' : ''}` });
    const wheel = F.g(root), scene = F.g(root), labs = F.g(root, { class: 'r12-labels', style: 'pointer-events:none' });
    const v = { root, wheel, scene, labs, s, wkey: `${s.m}|${s.drug}`, skey: `${s.m}|${s.drug}|${s.nk}` };
    drawWheel(wheel, labs, G, s);
    const V = { p: scene, labs, T: { ...G.T, form: G.form }, G, s };
    const out = SCENES[s.m](V) || {};
    Object.assign(v, out);
    for (const n of [root, wheel, scene, labs]) F.setAlpha(n, n === root ? 0 : 1);
    return v;
  }

  // ---------------------------------------------------------------- the wheel
  function statusText(m, drug) {
    if (m === 'host') return 'No single broken step';
    const marks = drug && MARKS[m].drug ? MARKS[m].drug : MARKS[m].marks;
    const broken = Object.keys(marks).map(Number).filter((k) => marks[k] === 'broken').sort((a, b) => a - b);
    const weak = Object.keys(marks).map(Number).filter((k) => marks[k] === 'weak').sort((a, b) => a - b);
    if (broken.length) return `Stalled at step ${broken[0]}`;
    if (weak.length) return `Weak at step${weak.length > 1 ? 's' : ''} ${weak.join(' and ')}`;
    return 'Cycle running';
  }
  function drawWheel(p, labs, G, s) {
    const W = G.W, M = MARKS[s.m];
    const marks = s.drug && M.drug ? M.drug : M.marks;
    const ang = (pos) => -90 + (pos * 360) / 7;
    const at = (pos, dr = 0) => F.polar(W.cx, W.cy, W.R + dr, ang(pos));
    const pts = (a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n));
    const nameW = F.g(p);
    names.add(nameW, { kind: 'wheel', name: NAMES.wheel[0], gloss: NAMES.wheel[1], fill: INK.type });
    const arrows = F.g(p), nodes = F.g(p), txt = F.g(p);
    const roadTone = { tumor: F.tone('cancer', 'faint').wash, node: F.tone('lymph', 'faint').wash, blood: F.mix(F.tone('rbc', 'faint').wash, INK.plate, 0.25) };
    for (const [key, a, b] of [['tumor', 3.5, 8], ['node', 1, 2.5], ['blood', 2.5, 3.5]]) {
      F.el('path', { d: F.polyD(pts(a, b, 60)), fill: 'none', stroke: roadTone[key], 'stroke-width': W.road, class: 'fk-ground', 'data-fk-ground': '' }, nameW);
    }
    if (W.zones) {
      // the places, inside the ring toward their arcs
      const zr = W.R * 0.42;
      const zone = (pos, lines, entity) => { const [x, y] = F.polar(W.cx, W.cy, zr, ang(pos)); F.lines(txt, x, y + 4 - (lines.length - 1) * 7, lines, 'fk-caps', { anchor: 'middle', fill: F.tone(entity).text, lh: 14 }); };
      zone(5.75, ['Tumor'], 'cancer');
      zone(1.75, ['Lymph', 'node'], 'lymph');
      zone(3.05, ['Blood'], 'rbc');
    }
    const firstBroken = [1, 2, 3, 4, 5, 6, 7].find((k) => marks[k] === 'broken');
    for (let k = 1; k <= 7; k++) {
      const pos = k - 1, [x, y] = at(pos), a = ang(pos), mk = marks[k];
      // the chevron to the next step, or the ⊣ after a broken one
      const [mx, my] = at(pos + 0.5), dir = ang(pos + 0.5) + 90;
      if (mk === 'broken') blockMark(arrows, { x: mx, y: my, dir, len: G.form === 'tall' ? 14 : 18, stem: G.form === 'tall' ? 8 : 11, w: 3 });
      else {
        const hh = G.form === 'tall' ? 4 : 5, tip = F.polar(mx, my, hh * 0.6, dir);
        F.el('path', { d: F.polyD([F.polar(tip[0], tip[1], hh * 1.5, dir + 150), tip, F.polar(tip[0], tip[1], hh * 1.5, dir - 150)]), fill: 'none', stroke: INK.lead, 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, arrows);
      }
      let r = W.br;
      if (mk) {
        r = mk === 'broken' ? W.mr : W.mr * 0.86;
        const ring = mk === 'broken' ? ROLE.brake.lit : mk === 'repaired' ? ROLE.go.lit : INK.lead;
        F.el('circle', { cx: x, cy: y, r, fill: INK.paper, stroke: ring, 'stroke-width': mk === 'broken' || mk === 'repaired' ? 2.2 : 1.3 }, nodes);
        const variant = (M.emb && M.emb[k] && !(s.drug && M.drug && M.drug[k])) ? M.emb[k] : 'ok';
        const eg = F.g(nodes);
        if (variant === 'self') emblemSelf(eg, x, y, (r / 50) * 0.94);
        else emblem(eg, k, x, y, (r / 50) * 0.94, variant);
        const [bx, by] = F.polar(x, y, r, k >= 2 && k <= 4 ? -45 : -135);
        F.badge(nodes, bx, by, k, { fill: mk === 'broken' ? ROLE.brake.lit : INK.type2, r: W.br - 1 });
      } else {
        F.badge(nodes, x, y, k, { fill: INK.type3, r: W.br });
      }
      // where the drug acts: a Y at step 7 (and a smaller one at 3, wide layouts)
      if (s.drug && (k === 7 || (k === 3 && G.form === 'wide'))) {
        const sz = k === 7 ? (G.form === 'tall' ? 9 : 11) : 8;
        const ya = -90;
        const [yx, yy] = F.polar(x, y, r + sz + 3, ya);
        F.yPin(nodes, { x: yx, y: yy, ang: ya, size: sz });
      }
      // names: every step on wide layouts (a marked one in name type, with its state under it)
      if (W.names) {
        const side = { 1: 't', 2: 'r', 3: 'r', 4: 'br', 5: 'bl', 6: 'l', 7: 'l' }[k];
        const off = r + 8;
        let lx = x, ly = y + 5, anchor = 'middle';
        if (side === 'l') { lx = x - off; anchor = 'end'; } else if (side === 'r') { lx = x + off; anchor = 'start'; } else if (side === 't') { ly = y - off - 6 - (mk ? 16 : 0); } else if (side === 'br') { lx = x + r * 0.35; ly = y + off + 12; anchor = 'start'; } else { lx = x - r * 0.35; ly = y + off + 12; anchor = 'end'; }
        if (mk && (side === 'l' || side === 'r')) ly -= 6;
        const nm = STEPS[k - 1].short;
        if (mk) {
          F.text(txt, lx, ly, nm, 'fk-name', { anchor, fill: mk === 'broken' ? ROLE.brake.text : INK.type });
          const tag = (M.tags && M.tags[k]) || mk;
          F.text(txt, lx, ly + 16, tag, 'fk-gloss', { anchor, fill: mk === 'broken' ? ROLE.brake.text : mk === 'repaired' ? ROLE.go.text : INK.type2 });
        } else {
          F.text(txt, lx, ly, nm, 'fk-gloss', { anchor, fill: INK.type3 });
        }
      }
    }
    // the status, and with the drug the verdict
    const st = statusText(s.m, s.drug);
    const stFill = /^Stalled/.test(st) ? ROLE.brake.text : INK.type;
    const [vk, vh, vr] = VERDICT[s.m];
    const drugKey = 'where the drug acts: mainly 7, also 3';
    if (G.status) {
      F.text(txt, G.status.x, G.status.y, st, 'fk-head', { anchor: G.status.anchor, fill: stFill });
      if (s.drug) {
        const V = G.verdict, x = V.x;
        let y = V.y;
        F.caps(labs, x, y, 'With anti-PD-1', { fill: ROLE.drug.text });
        verdictDisc(labs, x + 12, y + 26, 12, vk);
        F.text(labs, x + 33, y + 32, vh, 'fk-head', { fill: INK.type });
        y += 32;
        if (vr) { const ls = F.wrap(vr, V.chars); F.lines(labs, x + 33, y + 20, ls, 'fk-gloss', { fill: INK.type2 }); y += 20 + (ls.length - 1) * 16; }
        F.yPin(labs, { x: x + 12, y: y + 26, ang: -90, size: 8 });
        F.text(labs, x + 33, y + 31, drugKey, 'fk-gloss', { fill: INK.type3 });
      }
    } else {
      // the column beside the wheel (tablet, phone)
      const C = G.side, x = C.x;
      let y = C.y;
      const broken = [1, 2, 3, 4, 5, 6, 7].filter((k) => marks[k] === 'broken');
      const weak = [1, 2, 3, 4, 5, 6, 7].filter((k) => marks[k] === 'weak');
      if (broken.length) {
        F.text(txt, x, y, `Stalled at step ${broken[0]}:`, 'fk-gloss', { fill: INK.type2 });
        F.text(txt, x, (y += 19), STEPS[broken[0] - 1].short, 'fk-name', { fill: ROLE.brake.text });
        for (const k of broken.slice(1)) F.text(txt, x, (y += 17), `and at ${k}: ${STEPS[k - 1].short}`, 'fk-gloss', { fill: INK.type2 });
        for (const k of weak) {
          F.text(txt, x, (y += 17), `weak at ${k}: ${STEPS[k - 1].short}`, 'fk-gloss', { fill: INK.type3 });
          if (M.tags && M.tags[k]) F.text(txt, x, (y += 16), `(${M.tags[k].replace(/^weak: /, '')})`, 'fk-gloss', { fill: INK.type3 });
        }
      } else if (weak.length) {
        F.text(txt, x, y, `Weak at step${weak.length > 1 ? 's' : ''}:`, 'fk-gloss', { fill: INK.type2 });
        F.lines(txt, x, (y += 19), weak.map((k) => `${k}: ${STEPS[k - 1].short}`), 'fk-name', { fill: INK.type, lh: 18 });
        y += (weak.length - 1) * 18;
      } else {
        F.lines(txt, x, y + 8, s.m === 'host' ? ['No single', 'broken step'] : ['Cycle', 'running'], 'fk-name', { fill: INK.type, lh: 18 });
        y += 26;
      }
      if (s.drug) {
        y += 34;
        F.caps(labs, x, y, 'With anti-PD-1', { fill: ROLE.drug.text });
        const hs = F.wrap(vh, Math.max(10, C.chars - 6));
        verdictDisc(labs, x + 11, y + 22, 11, vk);
        F.lines(labs, x + 28, y + 28, hs, 'fk-head', { lh: 19, fill: INK.type });
        y += 28 + (hs.length - 1) * 19;
        if (vr) { const ls = F.wrap(vr, C.chars); F.lines(labs, x, y + 22, ls, 'fk-gloss', { fill: INK.type2 }); y += 22 + (ls.length - 1) * 16; }
      }
    }
  }
  function verdictDisc(p, x, y, r, kind) {
    F.el('circle', { cx: x, cy: y, r, fill: INK.type }, p);
    if (kind === 'varies') tildeMark(p, { x, y, s: r, color: INK.white, w: 2 });
    else F.verdictMark(p, { x, y, kind, s: r, color: INK.white, w: 2 });
  }

  // ---------------------------------------------------------------- naming helper
  const nm = (p, key, fill, extra = {}) => { const w = F.g(p, { 'data-kind': key }); names.add(w, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: fill || INK.type, ...extra }); return w; };
  const lbl = (p, o) => F.label(p, o);
  /** with the drug: PD-1 pins capped by Ys on a T cell, at these outline angles → [{ w, a }] for the Ys' travel */
  const capT = (p, cell, angles, sc) => angles.map((a0) => {
    const [x, y, a] = cell.edge(a0, 0);
    F.pd1Pin(nm(p, 'pd1', ROLE.ink.text, { pad: 5 }), { x, y, ang: a, len: 6 * sc, r: 4.4 * sc });
    const w = nm(p, 'drug', ROLE.drug.text, { pad: 4 });
    const [hx, hy] = F.polar(x, y, 6 * sc + 10 * sc, a);
    F.yPin(w, { x: hx, y: hy, ang: a, size: 10 * sc });
    return { w, a };
  });
  /** the Ys travel to PD-1 (a drug switched on) */
  const ysIn = (T0, ys, d) => ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, d, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + i * 0.08); });

  // ================================================================ the scenes
  // Each takes V = { p (scene group), labs (labels group), T (X, Y, S, form), G, s } and returns
  // { play?({ from, replay }) → { run(tl) → end time } | null, end?() }.
  const SCENES = {
    'brake-on': (V) => encounter(V, V.s.drug ? 'drug' : 'brake'),
    'shop-window': (V) => encounter(V, V.s.nk ? 'nk' : 'bare'),
    'nothing-new': nothingNew,
    deaf,
    excluded,
    'no-scouts': noScouts,
    host,
  };

  // ---------------------------------------------------------------- vignettes 1 and 3: one T cell, one cancer cell
  const ENC = {
    wide: { cx: 872, cy: 372, rc: 166, rt: 76, gap: 54, tAng: 200, nkAng: -56, rn: 76, k: 1.75, tcr: [-74, 132], pd1: [92, 205, 268],
      pins: [[236, 'hot'], [266, 'pdl1'], [304, 'stress'], [334, 'pep'], [2, 'pdl1'], [34, 'hot'], [70, 'pep'], [100, 'stress'], [138, 'pdl1']] },
    // phone: no pins on the T cell's left flank, where a leader runs down the margin
    tall: { cx: 174, cy: 640, rc: 124, rt: 47, gap: 32, tAng: 245, nkAng: -63, rn: 47, k: 1.16, tcr: [-50], pd1: [190, 260],
      pins: [[297, 'stress'], [327, 'pep'], [350, 'pdl1'], [18, 'hot'], [66, 'stress'], [104, 'pep'], [142, 'pdl1'], [166, 'hot'], [205, 'pdl1']] },
  };
  const NKA = -15, NKI = 16, NKG = [-4.5, 5.5];   // NK contact, offsets from its axis (× k): the activating and inhibitory receptors, the docked granules
  function encounter(V, mode) {
    const { p, labs, T, s } = V;
    const wide = T.form === 'wide', D = wide ? ENC.wide : ENC.tall;
    const cx = T.X(D.cx), cy = T.Y(D.cy), rc = T.S(D.rc), rt = T.S(D.rt), gap = T.S(D.gap), k = T.S(D.k);
    const tAng = D.tAng, polDeg = tAng + 180, u = F.polar(0, 0, 1, polDeg), n = [-u[1], u[0]];
    const drug = s.drug, dying = mode === 'drug' || mode === 'nk';
    // where the T cell sits: from the living cancer cell's outline, the same in every state
    const probe = F.el('g');
    const live0 = F.cancerCell(probe, { x: cx, y: cy, r: rc, seed: 3 });
    const [qx, qy] = live0.edge(tAng, 0);
    const tp = F.tCell(probe, { x: 0, y: 0, r: rt, state: 'activated', polarity: polDeg, granules: false });
    const rho = Math.hypot(...tp.edge(polDeg, 0).slice(0, 2));
    const [tcx, tcy] = F.polar(qx, qy, gap + rho, tAng);
    const o = [tcx, tcy];
    const cellsL = F.g(p), pinsL = F.g(p), front = F.g(p);
    const bm = 6.2 * k, cup = 7.4 * k, rl = 4.8 * k, rp = 5.2 * k, Ll = 11 * k, ysz = 10.5 * k;
    const pts = {};
    const anim = {};

    // --- the cancer cell: alive (and, when it dies, the apoptotic cell it becomes)
    const aliveW = nm(cellsL, mode === 'bare' || mode === 'nk' ? 'hider' : 'cancer', tx('cancer'));
    const live = F.cancerCell(aliveW, { x: cx, y: cy, r: rc, seed: 3 });
    const pC = (d) => edgeAt(live, o, u, d, tAng), pT0 = (d) => edgeAt(TT, o, u, d, polDeg);
    const surf = F.g(aliveW);   // its surface pins (go with the living cell)
    const mhcSurf = [];
    for (const [a, kind] of D.pins) {
      const [x, y, na] = live.edge(a, 0.4);
      if (kind === 'stress' && mode === 'nk' && a === (wide ? 304 : 297)) continue;   // the NK's contact ligand stands in for it
      if (kind === 'stress') { const w = nm(surf, 'stress', ROLE.alarm.text || INK.type2, { pad: 6 }); const sp = F.stressPin(w, { x, y, ang: na, len: 10 * k, r: 5.6 * k }); if (!pts.stress || a === (wide ? 100 : 66)) pts.stress = sp.head; if (a === (wide ? 304 : 297)) pts.nkStress = { x, y, na }; }
      else if (kind === 'pdl1') { const w = nm(surf, 'pdl1', ROLE.pdl1.text, { pad: 6 }); F.pdl1Pin(w, { x, y, ang: na, len: Ll, r: rl }); }
      else if (mode === 'brake' || mode === 'drug') { const w = nm(surf, kind === 'hot' ? 'mhcNeo' : 'mhcSelf', kind === 'hot' ? ROLE.hot.text : ROLE.pep.text, { pad: 6 }); F.mhcPin(w, { x, y, ang: na, len: 11 * k, r: bm, role: kind }); }
      else mhcSurf.push({ x, y, na, kind });
    }
    let deadW = null, DEAD = null, sh = [0, 0];
    if (dying) {
      if (mode === 'drug') sh = F.polar(0, 0, rc * 0.2, tAng);
      else {
        // NK: the dying cell's outline meets the living one's on the NK's axis, so what touches it stays touching
        const d0 = F.cancerCell(probe, { x: cx, y: cy, r: rc, seed: 3, state: 'apoptotic' });
        const [lx, ly] = live.edge(D.nkAng, 0), [dx0, dy0] = d0.edge(D.nkAng, 0);
        sh = [lx - dx0, ly - dy0];
      }
      deadW = nm(cellsL, 'dying', tx('cancer'));
      DEAD = F.cancerCell(deadW, { x: cx + sh[0], y: cy + sh[1], r: rc, seed: 3, state: 'apoptotic' });
    }

    // --- the killer T cell (context once the NK cell is the subject)
    const tW = nm(cellsL, mode === 'nk' ? 'tcellCtx' : 'tcell', tx('cd8'));
    const TT = F.tCell(tW, { x: tcx, y: tcy, r: rt, kind: 'cd8', state: 'activated', polarity: polDeg, granules: false, emph: mode === 'nk' ? 'context' : 'subject' });
    const pT = pT0;
    const tPins = F.g(pinsL, mode === 'nk' ? { opacity: 0.55 } : {});
    for (const da of D.tcr) { const [x, y, a] = TT.edge(polDeg + da, 0); const w = nm(tPins, 'tcr', ROLE.ink.text, { pad: 6 }); F.tcrPin(w, { x, y, ang: a, len: 12 * k, cup }); }
    const ys = [];
    for (const da of D.pd1) {
      const [x, y, a] = TT.edge(polDeg + da, 0);
      const w = nm(tPins, 'pd1', ROLE.ink.text, { pad: 6 });
      F.pd1Pin(w, { x, y, ang: a, len: 8 * k, r: rp });
      if (drug) { const yw = nm(tPins, 'drug', ROLE.drug.text, { pad: 6 }); const [hx, hy] = F.polar(x, y, 8 * k + ysz, a); F.yPin(yw, { x: hx, y: hy, ang: a, size: ysz }); ys.push({ w: yw, a }); }
    }

    // --- the contact
    const ring = F.g(front);
    if (mode === 'brake' || mode === 'drug') {
      const a = pT(-16 * k), b = pC(-16 * k), Gp = dotp(a, b, u);
      const Lm = Math.max(4, (Gp - 2 * bm) * 0.46), Lt = Gp - Lm - 2 * bm + 0.6;
      const mw = nm(pinsL, 'mhcNeo', ROLE.hot.text, { pad: 6 });
      const m = F.mhcPin(mw, { x: b[0], y: b[1], ang: tAng, len: Lm, r: bm, role: 'hot' });
      F.tcrPin(nm(pinsL, 'tcr', ROLE.ink.text, { pad: 6 }), { x: a[0], y: a[1], ang: polDeg, len: Lt, cup });
      F.recognition(ring, { x: m.head[0], y: m.head[1], r: bm + 5.5, chipR: 8 * k, ang: polDeg - 90, gap: 5 });
      pts.plus = F.polar(m.head[0], m.head[1], bm + 5.5 + 5 + 8 * k, polDeg - 90);
      pts.plusTop = [pts.plus[0], pts.plus[1] - 8 * k - 3];
      const a2 = pT(16 * k), b2 = pC(16 * k), G2 = dotp(a2, b2, u);
      const tipL = 0.36 * Ll + 0.4 + 2.78 * rl;
      const brakeW = F.g(pinsL), drugW = F.g(pinsL);
      // the brake engaged: PD-L1 on PD-1
      F.pdl1Pin(nm(brakeW, 'pdl1', ROLE.pdl1.text, { pad: 6 }), { x: b2[0], y: b2[1], ang: tAng, len: Ll, r: rl });
      const Lp = Math.max(3, G2 - tipL - rp);
      F.pd1Pin(nm(brakeW, 'pd1', ROLE.ink.text, { pad: 6 }), { x: a2[0], y: a2[1], ang: polDeg, len: Lp, r: rp });
      // the drug on PD-1; PD-L1 aside, unmet
      if (mode === 'drug') {
        const b3 = edgeAt(DEAD, o, u, 40 * k, tAng);
        F.pdl1Pin(nm(drugW, 'pdl1', ROLE.pdl1.text, { pad: 6 }), { x: b3[0], y: b3[1], ang: tAng, len: Ll, r: rl });
        F.pd1Pin(nm(drugW, 'pd1', ROLE.ink.text, { pad: 6 }), { x: a2[0], y: a2[1], ang: polDeg, len: 5 * k, r: rp });
        const yw = nm(drugW, 'drug', ROLE.drug.text, { pad: 6 });
        const [hx, hy] = F.polar(a2[0], a2[1], 5 * k + ysz, polDeg);
        F.yPin(yw, { x: hx, y: hy, ang: polDeg, size: ysz });
        ys.push({ w: yw, a: polDeg + 180 });
        pts.pair = [hx, hy];
      } else pts.pair = F.polar(a2[0], a2[1], Lp + rp, polDeg);
      const cm = [a2[0] + n[0] * 24 * k + u[0] * 4, a2[1] + n[1] * 24 * k + u[1] * 4];
      const chOn = F.chip(front, { x: cm[0], y: cm[1], r: 8 * k, sign: -1, state: 'on' });
      const chOff = mode === 'drug' ? F.chip(front, { x: cm[0], y: cm[1], r: 8 * k, sign: -1, state: 'off' }) : null;
      pts.minus = [cm[0] + n[0] * (8 * k + 3), cm[1] + n[1] * (8 * k + 3)];
      if (mode === 'drug') { F.setAlpha(chOn, 0); F.setAlpha(brakeW, 0); anim.chOn = chOn; anim.chOff = chOff; anim.brakeW = brakeW; anim.drugW = drugW; }
    } else {
      // no MHC class I: the receptors reach for a surface with nothing on it
      for (const d of [-16 * k, 4 * k]) { const a = pT(d); F.tcrPin(nm(tPins, 'tcr', ROLE.ink.text, { pad: 6 }), { x: a[0], y: a[1], ang: polDeg, len: 13 * k, cup }); }
      const a2 = pT(24 * k);
      F.pd1Pin(nm(tPins, 'pd1', ROLE.ink.text, { pad: 6 }), { x: a2[0], y: a2[1], ang: polDeg, len: 8 * k, r: rp });
      if (drug) { const yw = nm(tPins, 'drug', ROLE.drug.text, { pad: 6 }); const [hx, hy] = F.polar(a2[0], a2[1], 8 * k + ysz, polDeg); F.yPin(yw, { x: hx, y: hy, ang: polDeg, size: ysz }); ys.push({ w: yw, a: polDeg + 180 }); }
      const a0 = pT(-16 * k);
      const cp = [a0[0] - n[0] * 22 * k + u[0] * 14 * k, a0[1] - n[1] * 22 * k + u[1] * 14 * k];
      if (mode === 'bare') F.chip(front, { x: cp[0], y: cp[1], r: 8 * k, sign: 1, state: 'off' });
      pts.plus = cp;
      pts.plusTop = [cp[0], cp[1] - 8 * k - 3];
      pts.bare = pC(-6 * k);
    }

    // --- granules: scattered while the cell is held back, docked at the contact when it kills
    const gr = Math.max(4, rt * 0.115);
    const loc = (ax, la) => [tcx + u[0] * ax * rt + n[0] * la * rt, tcy + u[1] * ax * rt + n[1] * la * rt];
    const restAt = [[-0.62, 0.82], [-0.2, 0.92], [0.24, 0.84], [-0.62, -0.82], [-0.2, -0.92], [0.24, -0.84]].map(([a, b]) => loc(a, b));
    const gW = nm(cellsL, 'granule', ROLE.pay.text, { pad: 4 });
    if (mode === 'nk') F.setAlpha(gW, 0.55);
    if (mode === 'drug') {
      const dockAt = [pT(-7 * k), pT(7 * k)];
      const frontAt = [[0.86, -0.02], [0.72, 0.3], [0.7, -0.32], [0.5, 0.05]].map(([a, b]) => loc(a, b));
      const ends = [...dockAt.map((q) => F.polar(q[0], q[1], -gr * 1.1, polDeg)), ...frontAt];
      // granules that travel: each a wrapper at (0, 0), so it moves by transform
      anim.grans = restAt.map((q, i) => { const w = F.g(gW); F.granule(w, { x: ends[i][0], y: ends[i][1], r: gr }); return { w, dx: q[0] - ends[i][0], dy: q[1] - ends[i][1], dock: i < 2 }; });
      anim.domes = dockAt.map((q) => docked(gW, q[0], q[1], gr * 1.25, polDeg));
      anim.grans.forEach((g0) => { if (g0.dock) F.setAlpha(g0.w, 0); });
      pts.gran = dockAt[1];
    } else {
      for (const q of restAt) F.granule(gW, { x: q[0], y: q[1], r: gr });
      pts.gran = restAt[0];
    }

    // --- vignette 3: MHC class I held inside
    let sac = null, sinkers = [];
    if (mode === 'bare' || mode === 'nk') {
      const sa = wide ? tAng - 38 : 128;
      const [sx, sy] = F.polar(cx, cy, rc * 0.62, sa);
      const sw0 = nm(aliveW, 'sac', tx('cancer'));
      sac = stuckMhc(sw0, { x: sx, y: sy, w: 50 * k, h: 22 * k, ang: sa + 90, n: 3 });
      pts.stuck = [sx, sy];
      if (mode === 'bare') {
        // the surface MHC pins, posed for the sink (hidden at rest)
        const sinkG = F.g(aliveW);
        sinkers = mhcSurf.map((q) => { const w = F.g(sinkG); F.mhcPin(w, { x: q.x, y: q.y, ang: q.na, len: 11 * k, r: bm, role: q.kind }); F.setAlpha(w, 0); return { w, x: q.x, y: q.y, dx: sx - q.x, dy: sy - q.y }; });
      }
    }

    // --- the NK cell ("Who else could detect it?")
    if (mode === 'nk') {
      const rn = T.S(D.rn), nkA = D.nkAng, un = F.polar(0, 0, 1, nkA + 180), nn = [-un[1], un[0]];
      const [ax, ay] = live.edge(nkA, 0);
      const [nx, ny] = F.polar(ax, ay, 30 * k + rn, nkA);
      const nkW = F.g(cellsL);
      const NKw = nm(nkW, 'nk', tx('nk'));
      const NK = F.nkCell(NKw, { x: nx, y: ny, r: rn });
      const on = [nx, ny];
      // the dying cell's membrane (the end state) met by a line parallel to the axis at offset d: its body, or
      // one of its blebs where a bleb stands nearer (blebs as the kit's cancerCell places them)
      const rot = F.rng(3 * 7919 + 13)() * Math.PI;
      const blebs = [0, 1, 2, 3, 4].map((i) => { const ar = rot * 0.3 + i * 1.3, [ex, ey] = DEAD.edge(ar / D2R, 0), r0 = Math.hypot(ex - DEAD.x, ey - DEAD.y) * 1.02; return { c: [DEAD.x + Math.cos(ar) * r0, DEAD.y + Math.sin(ar) * r0], r: Math.max(2.5, rc * 0.12) }; });
      const meet = (d) => {
        const P0 = [on[0] + nn[0] * d, on[1] + nn[1] * d], body = edgeAt(DEAD, on, un, d, nkA);
        let best = { p: [body[0], body[1]], n: body[2], t: dotp(P0, body, un) };
        for (const bl of blebs) {
          const side = dotp(P0, bl.c, nn);
          if (Math.abs(side) >= bl.r) continue;
          const t = dotp(P0, bl.c, un) - Math.sqrt(bl.r * bl.r - side * side);
          if (t < best.t) { const q = [P0[0] + un[0] * t, P0[1] + un[1] * t]; best = { p: q, n: Math.atan2(q[1] - bl.c[1], q[0] - bl.c[0]) / D2R, t }; }
        }
        return best;
      };
      // the activating receptor on a stress ligand ("+"); the ligand is the cancer cell's, so it does not travel
      const ligW = F.g(cellsL);
      cellsL.insertBefore(ligW, nkW);
      const a = edgeAt(NK, on, un, NKA * k, nkA + 180), b = meet(NKA * k).p, Gq = dotp(a, b, un);
      F.stressPin(nm(ligW, 'stress', INK.type2, { pad: 6 }), { x: b[0], y: b[1], ang: nkA, len: Gq * 0.42, r: 7 * k });
      nkPin(nm(nkW, 'nkAct', tx('nk'), { pad: 6 }), { x: a[0], y: a[1], ang: nkA + 180, len: Gq * 0.5, r: 6 * k, kind: 'act' });
      // the inhibitory receptor's pad lies on bare membrane, turned to it: no MHC class I to read, so no brake
      // (a dashed "−" beside its stalk, level with the "+" beside the activating one)
      const ri = 6 * k, a2 = edgeAt(NK, on, un, NKI * k, nkA + 180), m2 = meet(NKI * k);
      const tilt = Math.min(0.6, Math.abs(Math.acos(Math.max(-1, Math.min(1, Math.cos((m2.n - nkA) * D2R))))));
      const len2 = m2.t - dotp([on[0] + nn[0] * NKI * k, on[1] + nn[1] * NKI * k], a2, un) - (0.45 * ri) / Math.cos(tilt) - 0.6;
      nkPin(nm(nkW, 'nkInh', tx('nk'), { pad: 6 }), { x: a2[0], y: a2[1], ang: nkA + 180, len: len2, r: ri, kind: 'inh', padAng: m2.n + 180 });
      const cr = 7 * k, sm = F.polar(a2[0], a2[1], len2 * 0.55, nkA + 180);
      const c1 = [a[0] - nn[0] * 20 * k + un[0] * 8, a[1] - nn[1] * 20 * k + un[1] * 8], c2 = [sm[0] + nn[0] * (cr + 5), sm[1] + nn[1] * (cr + 5)];
      F.chip(nkW, { x: c1[0], y: c1[1], r: cr, sign: 1, state: 'on' });
      F.chip(nkW, { x: c2[0], y: c2[1], r: cr, sign: -1, state: 'off' });
      // the granules dock at the synapse, between the two receptors, facing the cancer cell
      for (const d of NKG) { const g0 = edgeAt(NK, on, un, d * k, nkA + 180); docked(nkW, g0[0], g0[1], Math.max(4, rn * 0.1), nkA + 180); }
      Object.assign(pts, { NK: on, rn, nkPlus: c1, nkMinus: c2 });
      anim.nkW = nkW; anim.nkDir = F.polar(0, 0, 70, nkA);
    }

    // --- words
    if (wide) {
      const nameY = tcy - rt * 1.45 - 34;
      const tName = (gloss) => lbl(labs, { x: tcx - rt * 0.1, y: gloss ? nameY - 16 : nameY, name: 'Killer T cell', gloss: gloss ? [gloss] : [], anchor: 'middle', fill: tx('cd8') });
      const plusL = (name, gloss, fill) => lbl(labs, { x: pts.plus[0] - 10, y: T.Y(72), name, gloss, fill, to: pts.plusTop });
      const cName = (name, gloss) => lbl(labs, { x: T.X(1074), y: T.Y(gloss ? 206 : 222), name, gloss: gloss ? [gloss] : [], anchor: 'middle', fill: tx('cancer') });
      const stressL = () => lbl(labs, { x: T.X(946), y: T.Y(612), gloss: ['stress ligand'], to: [pts.stress[0], pts.stress[1] + 6 * k] });
      if (mode === 'brake') {
        tName();
        plusL('Recognized: +', ['its receptor fits the', 'mutated peptide'], ROLE.go.text);
        lbl(labs, { x: T.X(612), y: T.Y(574), name: 'PD-1 meets PD-L1: −', gloss: ['the brake damps the +'], fill: ROLE.brake.text, to: pts.minus });
        lbl(labs, { x: T.X(444), y: T.Y(452), name: 'Granules held back', gloss: ['no kill'], fill: ROLE.pay.text, to: pts.gran });
        cName('Cancer cell');
        stressL();
      } else if (mode === 'drug') {
        tName();
        plusL('Recognized: +', ['as before'], ROLE.go.text);
        lbl(labs, { x: T.X(612), y: T.Y(574), name: 'Anti-PD-1 covers PD-1', gloss: ['PD-L1 cannot bind: no −'], fill: ROLE.drug.text, to: [pts.pair[0] - 2, pts.pair[1] + 4] });
        lbl(labs, { x: T.X(444), y: T.Y(452), name: 'Granules at the contact', gloss: ['the T cell kills'], fill: ROLE.pay.text, to: pts.gran, via: [[pts.gran[0] - 14 * k, pts.gran[1] + 46 * k]] });
        cName('The cancer cell dies', 'by apoptosis');
      } else if (mode === 'bare') {
        tName('finds nothing; moves on');
        plusL('No MHC class I', ['nothing for its receptor', 'to read: no +'], INK.type);
        lbl(labs, { x: T.X(612), y: T.Y(566), name: 'MHC class I stays inside', gloss: ['and is broken down: without', 'B2M it cannot reach the surface'], fill: tx('cancer'), to: pts.stuck });
        cName('Cancer cell');
        stressL();
      } else {
        tName('still finds nothing');
        lbl(labs, { x: pts.NK[0] - pts.rn - 14, y: T.Y(54), name: 'NK cell', gloss: ['stress ligand: +', 'no MHC class I: no brake'], anchor: 'end', fill: tx('nk') });
        lbl(labs, { x: T.X(1004), y: T.Y(566), name: 'The cancer cell dies', gloss: ['by apoptosis'], anchor: 'middle', fill: tx('cancer') });
      }
    } else {
      const leftV = (to) => [[11, to[1]]];
      if (mode === 'brake') {
        lbl(labs, { x: 16, y: 280, name: 'Killer T cell', gloss: ['granules held back'], fill: tx('cd8') });
        lbl(labs, { x: 16, y: 328, name: 'PD-1 meets PD-L1: −', gloss: ['the brake damps the +'], fill: ROLE.brake.text, to: [pts.minus[0] - 8 * k - 2, pts.minus[1] - 8 * k + 2], via: leftV(pts.minus) });
        lbl(labs, { x: 312, y: 300, name: 'Recognized: +', gloss: ['its receptor fits', 'the mutated peptide'], anchor: 'end', fill: ROLE.go.text, to: pts.plusTop });
        lbl(labs, { x: cx, y: 810, name: 'Cancer cell', anchor: 'middle', fill: tx('cancer') });
      } else if (mode === 'drug') {
        lbl(labs, { x: 16, y: 274, name: 'Killer T cell', gloss: ['granules at the contact'], fill: tx('cd8') });
        lbl(labs, { x: 16, y: 318, name: 'Anti-PD-1 covers PD-1', gloss: ['PD-L1 cannot bind: no −'], fill: ROLE.drug.text, to: [pts.minus[0] - 8 * k - 2, pts.minus[1] - 8 * k + 2], via: leftV(pts.minus) });
        lbl(labs, { x: 312, y: 300, name: 'Recognized: +', gloss: ['as before'], anchor: 'end', fill: ROLE.go.text, to: pts.plusTop });
        lbl(labs, { x: cx, y: 800, name: 'The cancer cell dies', gloss: ['by apoptosis'], anchor: 'middle', fill: tx('cancer') });
      } else if (mode === 'bare') {
        lbl(labs, { x: 16, y: 300, name: 'Killer T cell', gloss: ['finds nothing; moves on'], fill: tx('cd8') });
        lbl(labs, { x: 312, y: 340, name: 'No MHC class I', gloss: ['nothing to read: no +'], anchor: 'end', fill: INK.type, to: pts.plusTop });
        lbl(labs, { x: 16, y: 800, name: 'MHC class I stays inside', gloss: ['and is broken down (no B2M)'], fill: tx('cancer'), to: pts.stuck });
      } else {
        lbl(labs, { x: 16, y: 300, name: 'Killer T cell', gloss: ['still finds nothing'], fill: tx('cd8') });
        lbl(labs, { x: 312, y: 300, name: 'NK cell', gloss: ['stress ligand: +', 'no MHC class I: no brake'], anchor: 'end', fill: tx('nk') });
        lbl(labs, { x: cx, y: 800, name: 'The cancer cell dies', gloss: ['by apoptosis'], anchor: 'middle', fill: tx('cancer') });
      }
    }

    // --- motion
    if (mode === 'drug') F.setAlpha(aliveW, 0);
    if (mode === 'nk') F.setAlpha(aliveW, 0);
    const pivot = (q) => `${F.fx(q[0])} ${F.fx(q[1])}`;
    const contact = F.polar(qx, qy, 2, tAng);
    const play = ({ from, replay: again }) => {
      const sameMech = from && from.m === s.m;
      if (mode === 'drug' && sameMech && !from.drug) {
        return { run(T0) {
          // the Ys travel to PD-1
          ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, 46 * k, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + i * 0.08); });
          // PD-L1 lets go; the "−" goes out
          T0.set(anim.brakeW, { autoAlpha: 1 }, 0); F.fade(T0, anim.brakeW, 0, 0.6, 0.35);
          T0.set(anim.drugW, { autoAlpha: 0 }, 0); F.fade(T0, anim.drugW, 1, 0.55, 0.4);
          T0.set(anim.chOn, { autoAlpha: 1 }, 0); F.fade(T0, anim.chOn, 0, 0.75, 0.3);
          T0.set(anim.chOff, { autoAlpha: 0 }, 0); F.fade(T0, anim.chOff, 1, 0.85, 0.3);
          // the granules slide to the contact and dock
          anim.grans.forEach((g0, i) => { T0.set(g0.w, { autoAlpha: 1 }, 0); T0.fromTo(g0.w, { x: g0.dx, y: g0.dy }, { x: 0, y: 0, duration: 0.85, ease: MOVE }, 1.0 + i * 0.05); if (g0.dock) T0.set(g0.w, { autoAlpha: 0 }, 1.95); });
          anim.domes.forEach((d) => { T0.set(d, { autoAlpha: 0 }, 0); F.fade(T0, d, 1, 1.75, 0.3); });
          // the cell shrinks: alive → apoptotic, about the contact
          T0.set(aliveW, { autoAlpha: 1, scale: 1, svgOrigin: pivot(contact) }, 0);
          T0.to(aliveW, { scale: 0.86, svgOrigin: pivot(contact), duration: 0.8, ease: MOVE }, 2.0);
          F.fade(T0, aliveW, 0, 2.15, 0.6);
          T0.set(deadW, { autoAlpha: 0, scale: 1.12, svgOrigin: pivot(contact) }, 0);
          T0.to(deadW, { scale: 1, svgOrigin: pivot(contact), duration: 0.8, ease: MOVE }, 2.0);
          F.fade(T0, deadW, 1, 2.0, 0.55);
          return { end: 2.9, land: 2.6 };   // the dead cell is whole at 2.55: only then does the wheel say "repaired"
        } };
      }
      if (mode === 'bare' && (again || !sameMech)) {
        return { run(T0) {
          sinkers.forEach((q, i) => {
            T0.set(q.w, { autoAlpha: 1, x: 0, y: 0, scale: 1, svgOrigin: `${F.fx(q.x)} ${F.fx(q.y)}` }, 0);
            T0.to(q.w, { x: q.dx * 0.92, y: q.dy * 0.92, scale: 0.45, svgOrigin: `${F.fx(q.x)} ${F.fx(q.y)}`, duration: 1.1, ease: MOVE }, 0.35 + i * 0.07);
            T0.to(q.w, { autoAlpha: 0, duration: 0.35, ease: FADE }, 1.05 + i * 0.07);
          });
          sac.stalks.forEach((q, i) => T0.fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: FADE }, 1.0 + i * 0.1));
          T0.fromTo(sac.grp, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.5, ease: FADE }, 0.6);
          return 1.7;
        } };
      }
      if (mode === 'nk' && from && from.m === s.m && !from.nk) {
        return { run(T0) {
          const [dx, dy] = anim.nkDir;
          T0.fromTo(anim.nkW, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.1, ease: MOVE }, 0.1);
          // the T cell steps back; the cancer cell dies
          T0.fromTo(tW, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.5, ease: FADE }, 0.6);
          T0.set(aliveW, { autoAlpha: 1, scale: 1 }, 0);
          const piv = pivot(live.edge(D.nkAng, 0));
          T0.to(aliveW, { scale: 0.86, svgOrigin: piv, duration: 0.8, ease: MOVE }, 1.5);
          F.fade(T0, aliveW, 0, 1.65, 0.6);
          T0.set(deadW, { autoAlpha: 0, scale: 1.12, svgOrigin: piv }, 0);
          T0.to(deadW, { scale: 1, svgOrigin: piv, duration: 0.8, ease: MOVE }, 1.5);
          F.fade(T0, deadW, 1, 1.5, 0.55);
          return 2.4;
        } };
      }
      if (drug && sameMech && !from.drug && ys.length) {
        return { run(T0) { ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, 46 * k, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + i * 0.08); }); return 1.0; } };
      }
      return null;
    };
    return { play };
  }

  // ---------------------------------------------------------------- vignette 2: nothing new to see
  function nothingNew(V) {
    const { p, labs, T, s } = V;
    const wide = T.form === 'wide';
    const C = wide ? { cx: 806, cy: 352, k: 1.16, ky: 1.12, rd: 52, rs: 62, t: { r: 36, ang: -40, gap: 24 } } : { cx: 164, cy: 540, k: 0.6, ky: 0.66, rd: 33, rs: 40, t: { r: 24, ang: -84, gap: 14 } };
    const cx = T.X(C.cx), cy = T.Y(C.cy), K = T.S(C.k), rd = T.S(C.rd), rs = T.S(C.rs);
    const slots = { a1: [-140, -112], a2: [2, -112], a3: [128, -96], b1: [-84, 16], b2: [68, 10], c1: [-138, 128], c2: [18, 134], c3: [152, 104] };
    const KY = T.S(C.ky);
    const at = (key) => [cx + slots[key][0] * K, cy + slots[key][1] * KY];
    const cells = F.g(p), pins = F.g(p), front = F.g(p);
    const kills = [];
    // the five that showed the neoantigen: killed (alive first, for the sequence)
    ['a1', 'a2', 'b2', 'c1', 'c3'].forEach((key, i) => {
      const [x, y] = at(key);
      const aliveW = nm(cells, 'cancer', tx('cancer')), deadW = nm(cells, 'killed', tx('cancer'));
      const a = F.cancerCell(aliveW, { x, y, r: rd, seed: 11 + i });
      const d = F.cancerCell(deadW, { x, y, r: rd, seed: 11 + i, state: 'apoptotic' });
      for (const da of [-70, 60, 190]) {
        const ang0 = da + i * 37;
        const [ax, ay, an] = a.edge(ang0, 0.4);
        F.mhcPin(aliveW, { x: ax, y: ay, ang: an, len: 8 * K, r: 5 * K, role: 'hot' });
        const [px, py, pa] = d.edge(ang0, 0.4);
        F.mhcPin(deadW, { x: px, y: py, ang: pa, len: 8 * K, r: 5 * K, role: 'hot' });
      }
      F.setAlpha(aliveW, 0);
      kills.push({ aliveW, deadW, x, y, d });
    });
    // the three with no neoantigen on show (lost, or never had one): alive, dividing; hatched as a subclone
    const survivors = [['a3', 23], ['b1', 5], ['c2', 8]].map(([key, seed], si) => {
      const [x, y] = at(key);
      const oneW = nm(cells, 'survivor', tx('cancer')), twoW = nm(cells, 'survivor', tx('cancer'));
      const one = F.cancerCell(oneW, { x, y, r: rs * 0.82, seed });
      const two = F.cancerCell(twoW, { x, y, r: rs, seed, state: 'dividing' });
      const rot = F.rng(seed * 7919 + 13)() * Math.PI;
      const R = (a) => rs * (0.8 + 0.3 * Math.cos(2 * (a - rot))) * (1 + 0.04 * Math.sin(3 * a + rot));
      hatch(twoW, F.blobD(x, y, R, { n: 72 }), { color: F.tone('cancer').line, box: [x - rs * 1.2, y - rs * 1.2, x + rs * 1.2, y + rs * 1.2], gap: 8, w: 1, opacity: 0.4 });
      const R1 = (a) => rs * 0.82 * (1 + 0.06 * Math.sin(2 * (a - rot)) + 0.04 * Math.sin(3 * a + rot));
      hatch(oneW, F.blobD(x, y, R1, { n: 64 }), { color: F.tone('cancer').line, box: [x - rs, y - rs, x + rs, y + rs], gap: 8, w: 1, opacity: 0.4 });
      for (const da of [20, 95, 160, 215, 275, 335]) {
        if (si === 0 && Math.abs(((da - C.t.ang + 540) % 360) - 180) < 34) continue;   // the T cell's contact pin stands here
        const [px, py, a] = two.edge(da, 0.4); F.mhcPin(twoW, { x: px, y: py, ang: a, len: 8 * K, r: 5 * K, role: 'pep' });
        const [qx, qy, qa] = one.edge(da, 0.4); F.mhcPin(oneW, { x: qx, y: qy, ang: qa, len: 8 * K, r: 5 * K, role: 'pep' });
      }
      F.setAlpha(oneW, 0);
      return { oneW, twoW, two, x, y };
    });
    // one killer T cell tries a survivor: its receptor short of a self peptide, no ring, no +
    const s0 = survivors[0], ta = C.t.ang, [ex, ey] = s0.two.edge(ta, 0);
    const rT = T.S(C.t.r);
    const [tx0, ty0] = F.polar(ex, ey, T.S(C.t.gap) + rT * 1.3 + 10 * K, ta);
    const tW = nm(cells, 'tcell', tx('cd8'));
    const TT = F.tCell(tW, { x: tx0, y: ty0, r: rT, kind: 'cd8', state: 'activated', polarity: ta + 180 });
    const nys = s.drug ? capT(pins, TT, [ta + 180 + 60, ta + 180 - 150], K * 1.05) : [];
    const [px, py] = TT.edge(ta + 180, 0);
    const mh = F.mhcPin(nm(pins, 'mhcSelf', ROLE.pep.text, { pad: 6 }), { x: ex, y: ey, ang: ta, len: 8 * K, r: 5.4 * K, role: 'pep' });
    const reach = Math.max(4, Math.hypot(px - mh.tip[0], py - mh.tip[1]) - 15 * K);   // a gap: the cup does not reach the bead
    F.tcrPin(nm(pins, 'tcr', ROLE.ink.text, { pad: 6 }), { x: px, y: py, ang: ta + 180, len: reach - 6.6 * K, cup: 6.6 * K });
    const cp = F.polar(mh.head[0], mh.head[1], 30 * K, ta + 90);
    const plusOff = F.chip(front, { x: cp[0], y: cp[1], r: 10 * K, sign: 1, state: 'off' });
    // the readout
    const rx = wide ? T.X(448) : 16, ry = wide ? T.Y(70) : 286;
    F.caps(front, rx, ry, 'Cells showing a typo', { fill: INK.type2 });
    const num = F.text(front, rx, ry + (wide ? 46 : 44), '0', 'fk-read', { fill: ROLE.hot.text });
    F.text(front, rx + (wide ? 32 : 30), ry + (wide ? 46 : 44), 'of 5 left', 'fk-name', { fill: INK.type2 });
    // words
    // the killed cell's bead nearest its label
    const k0 = kills[3], lp = wide ? [T.X(448), T.Y(530)] : [16, 716];
    const dHot = [-70, 60, 190].map((da) => k0.d.edge(da + 3 * 37, 8 * K + 5 * K)).sort((a, b) => Math.hypot(a[0] - lp[0], a[1] - lp[1]) - Math.hypot(b[0] - lp[0], b[1] - lp[1]))[0];
    const sv = survivors[2];
    const s0x = () => tx0 - rT * 1.3 - 10;
    if (wide) {
      lbl(labs, { x: T.X(448), y: T.Y(540), name: 'Showed a typo', gloss: ['killed by T cells'], fill: ROLE.hot.text, to: [dHot[0], dHot[1]] });
      lbl(labs, { x: T.X(1128), y: T.Y(560), name: 'No typo on show', gloss: ['lost, or never had one;', 'these cells divide'], anchor: 'end', fill: tx('cancer'), to: [sv.x + rs * 0.5, sv.y + rs * 0.5] });
      lbl(labs, { x: s0x(), y: T.Y(112), name: 'Killer T cell', gloss: ['finds only normal peptides: no +'], anchor: 'end', fill: tx('cd8') });
    } else {
      lbl(labs, { x: 16, y: 726, name: 'Showed a typo', gloss: ['killed by T cells'], fill: ROLE.hot.text, to: [dHot[0], dHot[1]] });
      lbl(labs, { x: 312, y: 770, name: 'No typo on show', gloss: ['lost, or never had one;', 'these cells divide'], anchor: 'end', fill: tx('cancer'), to: [sv.x + 8, sv.y + rs * 0.7] });
      lbl(labs, { x: 312, y: 286, name: 'Killer T cell', gloss: ['finds only normal', 'peptides: no +'], anchor: 'end', fill: tx('cd8') });
    }
    // the sequence: the five die one by one (the counter runs down), then the three divide
    const play = ({ from, replay: again }) => {
      if (!again && from && from.m === s.m) return s.drug && !from.drug ? { run(T0) { ysIn(T0, nys, 36); return 1.0; } } : null;
      return { run(T0) {
        T0.call(() => { num.textContent = '5'; }, null, 0);
        kills.forEach((q, i) => {
          T0.set(q.aliveW, { autoAlpha: 1 }, 0); T0.set(q.deadW, { autoAlpha: 0 }, 0);
          const t0 = 0.5 + i * 0.42;
          F.fade(T0, q.aliveW, 0, t0, 0.45); F.fade(T0, q.deadW, 1, t0, 0.45);
          T0.call(() => { num.textContent = String(4 - i); }, null, t0 + 0.25);
        });
        survivors.forEach((q, i) => {
          T0.set(q.oneW, { autoAlpha: 1 }, 0); T0.set(q.twoW, { autoAlpha: 0 }, 0);
          const t0 = 2.8 + i * 0.12;
          F.fade(T0, q.oneW, 0, t0 + 0.1, 0.4); F.fade(T0, q.twoW, 1, t0, 0.5);
        });
        T0.fromTo(plusOff, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: FADE }, 3.4);
        return 3.8;
      } };
    };
    return { play, end() { num.textContent = '0'; } };
  }

  // ---------------------------------------------------------------- vignette 4: ignores interferon
  function deaf(V) {
    const { p, labs, T, s, G } = V;
    const wide = T.form === 'wide';
    const C = wide
      ? { t: [800, 92, 40], a: [622, 404, 116], b: [1000, 392, 118], k: 1.25 }
      : { t: [240, 350, 27], a: [86, 580, 70], b: [242, 606, 74], k: 0.88 };
    const k = T.S(C.k);
    const P = (q) => [T.X(q[0]), T.Y(q[1]), T.S(q[2])];
    const [tX, tY, tR] = P(C.t), [aX, aY, aR] = P(C.a), [bX, bY, bR] = P(C.b);
    const cells = F.g(p), pins = F.g(p), front = F.g(p);
    const tW = nm(cells, 'tcell', tx('cd8'));
    const TC = F.tCell(tW, { x: tX, y: tY, r: tR, kind: 'cd8', state: 'activated', polarity: 90, emph: 'context' });
    const dys = s.drug ? capT(pins, TC, wide ? [200, 330] : [110, 20], k * 0.9) : [];
    // left: the relay works (alive, it stops dividing)
    const aW = nm(cells, 'responder', tx('cancer'));
    const A = F.cancerCell(aW, { x: aX, y: aY, r: aR, seed: 9, emph: 'context' });
    const aA = Math.atan2(tY - A.y, tX - A.x) / D2R;
    const [ax, ay] = A.edge(aA, 0);
    const rA = ifngrPin(nm(pins, 'ifngr', ROLE.plum.text, { pad: 6 }), { x: ax, y: ay, ang: aA, len: 10 * k, r: 5.6 * k });
    const jA = jakSeats(nm(front, 'jak', ROLE.go.text, { pad: 4 }), { x: ax, y: ay, ang: aA, len: 10 * k, r: 6.4 * k, sep: 5.9 * k });
    const nA = A.at.nucleus, d0 = jA.end;
    const stats = [0, 1, 2].map((i) => { const t = (i + 0.6) / 3.9; const w = nm(front, 'stat', ROLE.go.text, { pad: 6 }); statMark(w, { x: d0[0] + (nA[0] - d0[0]) * t, y: d0[1] + (nA[1] - d0[1]) * t, r: 5.2 * k }); return { w, dx: jA.seats[0][0] - (d0[0] + (nA[0] - d0[0]) * t), dy: jA.seats[0][1] - (d0[1] + (nA[1] - d0[1]) * t) }; });
    const arr = F.arrow(front, [mid(d0, nA, 0.8), mid(d0, nA, 0.96)], { color: ROLE.go.line, w: 1.6, head: 6 });
    // its surface: the MHC class I and PD-L1 the signal raised
    const extra = F.g(pins);
    const n0 = wide ? 14 : 10;
    for (let i = 0; i < n0; i++) {
      const da = aA + 26 + i * (308 / n0);
      const [x, y, a] = A.edge(da, 0.4);
      const isP = i % 4 === 3;
      const w = nm(i % 2 ? extra : pins, isP ? 'pdl1' : i % 3 === 0 ? 'mhcNeo' : 'mhcSelf', isP ? ROLE.pdl1.text : ROLE.pep.text, { pad: 5 });
      if (isP) F.pdl1Pin(w, { x, y, ang: a, len: 7.5 * k, r: 3.5 * k }); else F.mhcPin(w, { x, y, ang: a, len: 7.5 * k, r: 4.2 * k, role: i % 3 === 0 ? 'hot' : 'pep' });
    }
    // right: JAK1 or JAK2 lost. The deep, dividing cell: the subject.
    const bW = nm(cells, 'deaf', tx('cancer'));
    const B = F.cancerCell(bW, { x: bX, y: bY, r: bR, seed: 2, state: 'dividing' });
    const aB = Math.atan2(tY - B.y, tX - B.x) / D2R + (wide ? 14 : 8);
    const [bx, by] = B.edge(aB, 0);
    const rB = ifngrPin(nm(pins, 'ifngr', ROLE.plum.text, { pad: 6 }), { x: bx, y: by, ang: aB, len: 10 * k, r: 5.6 * k });
    const jB = jakSeats(nm(front, 'jakLost', ROLE.brake.text, { pad: 4 }), { x: bx, y: by, ang: aB, len: 10 * k, r: 6.4 * k, sep: 5.9 * k, seats: ['idle', 'lost'] });
    const seatOff = (deg) => F.polar(jB.seats[1][0], jB.seats[1][1], 6.4 * k + 3.5, deg);   // the leader's dot stays off the empty seat
    for (const da of [70, 150, 235]) { const [x, y, a] = B.edge(aB + da, 0.4); F.mhcPin(nm(pins, da === 150 ? 'mhcNeo' : 'mhcSelf', ROLE.pep.text, { pad: 5 }), { x, y, ang: a, len: 7.5 * k, r: 4.2 * k, role: da === 150 ? 'hot' : 'pep' }); }
    // interferon-gamma: bound on both receptors, two more on the way to each
    const ifW = nm(front, 'ifng', ROLE.tint.text, { pad: 4 });
    const rif = 5.4 * k;
    const bound = [rA.tip, rB.tip].map((tip, j) => { const w = F.g(ifW); F.ifng(w, { x: tip[0] + (j ? -1 : 1) * 2, y: tip[1] - rif * 0.8, r: rif }); return { w, tip }; });
    const src = [tX, tY + tR * 0.9];
    const flying = [];
    for (const [tip, f] of [[rA.tip, 0.34], [rA.tip, 0.68], [rB.tip, 0.34], [rB.tip, 0.68]]) { const w = F.g(ifW); const q = mid(src, tip, f); F.ifng(w, { x: q[0], y: q[1], r: rif }); flying.push({ w, dx: src[0] - q[0], dy: src[1] - q[1] }); }
    // words
    if (wide) {
      lbl(labs, { x: tX + tR * 1.6, y: tY - 4, name: 'Killer T cell', gloss: ['releases interferon-gamma'], fill: tx('cd8') });
      lbl(labs, { x: T.X(446), y: T.Y(210), name: 'JAK1, JAK2', gloss: ['relay the signal: STAT1', 'enters the nucleus'], fill: ROLE.go.text, to: jA.seats[0] });
      lbl(labs, { x: aX, y: T.Y(590), name: 'More MHC class I and PD-L1', gloss: ['alive; it stops dividing'], anchor: 'middle', fill: INK.type });
      if (G.name === 'tablet') {
        lbl(labs, { x: T.X(1128), y: T.Y(554), name: 'One seat empty: JAK1 or JAK2 lost', gloss: ['interferon binds; the pair cannot', 'pass the signal on. No new MHC', 'class I: it keeps dividing'], anchor: 'end', fill: ROLE.brake.text, to: seatOff(70) });
      } else {
        lbl(labs, { x: T.X(1128), y: T.Y(162), name: 'One seat empty: JAK1 or JAK2 lost', gloss: ['interferon binds; the pair cannot', 'pass the signal on'], anchor: 'end', fill: ROLE.brake.text, to: seatOff(-15) });
        lbl(labs, { x: bX, y: T.Y(604), name: 'No new MHC class I', gloss: ['it keeps dividing'], anchor: 'middle', fill: tx('cancer') });
      }
    } else {
      lbl(labs, { x: tX - tR * 1.6, y: tY - 8, name: 'Killer T cell', gloss: ['releases', 'interferon-gamma'], anchor: 'end', fill: tx('cd8') });
      lbl(labs, { x: 16, y: 690, name: 'With JAK1, JAK2', gloss: ['more MHC class I', 'and PD-L1;', 'it stops dividing'], fill: INK.type });
      lbl(labs, { x: 312, y: 738, name: 'One JAK seat empty', gloss: ['JAK1 or JAK2 lost:', 'nothing passed on;', 'it keeps dividing'], anchor: 'end', fill: ROLE.brake.text, to: seatOff(75) });
    }
    // the signal: IFN-γ travels and binds; STAT1 moves in; more MHC class I and PD-L1 appear
    const play = ({ from, replay: again }) => {
      if (!again && from && from.m === s.m) return s.drug && !from.drug ? { run(T0) { ysIn(T0, dys, 30); return 1.0; } } : null;
      return { run(T0) {
        const all = [...bound.map((q) => ({ w: q.w, dx: src[0] - q.tip[0], dy: src[1] - q.tip[1] })), ...flying];
        all.forEach((q, i) => T0.fromTo(q.w, { x: q.dx, y: q.dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.0, ease: MOVE }, 0.1 + (i % 3) * 0.12));
        jA.beads.forEach((b) => T0.fromTo(b, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.35, ease: FADE }, 1.1));
        stats.forEach((q, i) => T0.fromTo(q.w, { x: q.dx, y: q.dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 1.3 + i * 0.12));
        T0.fromTo(arr, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: FADE }, 1.9);
        T0.fromTo(extra, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: FADE }, 2.1);
        return 2.6;
      } };
    };
    return { play };
  }

  // ---------------------------------------------------------------- vignette 5: excluded
  function excluded(V) {
    const { p, labs, T, s, G } = V;
    const wide = T.form === 'wide';
    const C = wide ? { cx: 812, cy: 330, k: 1.28 } : { cx: 166, cy: 524, k: 0.8 };
    const cx = T.X(C.cx), cy = T.Y(C.cy), k = T.S(C.k);
    const ground = F.g(p), cells = F.g(p), pinsL = F.g(p);
    const R = (a) => 1 + 0.045 * Math.sin(3 * a + 1.1) + 0.03 * Math.sin(5 * a + 2.3);
    const ecm = F.ramp('ecm');
    const P0 = (x, y) => [cx + x, cy + y];
    const colW = nm(ground, 'collagen', INK.type2);
    F.el('path', { d: polarD(P0, (a) => 196 * k * R(a), 120), fill: F.mix(ecm.wash, INK.plate, 0.35), class: 'fk-ground', 'data-fk-ground': '' }, colW);
    for (let i = 0; i < 6; i++) wallRing(colW, { cx, cy, R: (a) => (128 + i * 12.4) * k * R(a), ph: i * 1.7, amp: (2.2 + (i % 3) * 0.5) * Math.min(1.2, k), waves: 22 + i * 2, w: Math.max(1.8, 2.6 * Math.min(1, k)) });
    // the nest: pale, untouched
    const nest = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => F.polar(0, 0, 72 * k, i * 60 + 12))];
    const nestW = nm(cells, 'nest', tx('cancer'));
    nest.forEach(([dx, dy], i) => F.cancerCell(nestW, { x: cx + dx, y: cy + dy, r: 33 * k, seed: 30 + i, emph: 'context' }));
    // fibroblasts in the wall, TGF-β
    const fibs = [];
    for (const a of [-70, -15, 40, 100, -132, 172]) { const [x, y] = F.polar(cx, cy, 160 * k * R(a * D2R), a); const w = nm(cells, 'fibroblast', tx('fibroblast')); F.fibroblast(w, { x, y, len: 50 * k, w: 11 * k, ang: a + 90, emph: 'subject' }); fibs.push([x, y]); }
    const tgfs = [];
    for (const a of [-42, 10, 70, 140, -100]) { const [x, y] = F.polar(cx, cy, 150 * k * R(a * D2R), a); const w = nm(cells, 'tgfb', tx('mdsc'), { pad: 6 }); F.tgfb(w, { x, y, a: 3.4 * Math.min(1.25, k) }); tgfs.push([x, y]); }
    // seven killer T cells, all still in the wall; with the drug every PD-1 is capped
    const ys = [];
    const ts = [118, 140, 162, 184, 206, 228, 250].map((a, i) => {
      const rr = (i % 2 ? 150 : 168) * k * R(a * D2R), [x, y] = F.polar(cx, cy, rr, a);
      const w = nm(cells, 'wallT', tx('cd8'));
      const t = F.tCell(w, { x, y, r: 20 * k, kind: 'cd8', state: 'resting' });
      if (s.drug) for (const da of [a - 50, a + 55]) { const [px, py, nA] = t.edge(da, 0); const yw = nm(pinsL, 'drug', ROLE.drug.text, { pad: 4 }); const [hx, hy] = F.polar(px, py, 9 * k, nA); F.yPin(yw, { x: hx, y: hy, ang: nA, size: 8.5 * k }); ys.push({ w: yw, a: nA }); }
      return [x, y];
    });
    // words
    const cap = s.drug ? ['PD-1 capped by the drug,', 'still held in the wall'] : ['they reached the tumor', 'but are held in the wall'];
    if (wide) {
      lbl(labs, { x: T.X(446), y: T.Y(92), name: 'Killer T cells', gloss: cap, fill: tx('cd8'), to: [ts[6][0] - 16 * k, ts[6][1] - 14 * k] });
      lbl(labs, { x: T.X(1128), y: T.Y(110), name: 'Collagen wall', gloss: ['laid down by fibroblasts'], anchor: 'end', fill: INK.type2, to: [fibs[1][0] + 4, fibs[1][1] - 6] });
      lbl(labs, { x: T.X(1128), y: T.Y(G.name === 'tablet' ? 452 : 494), name: 'TGF-β', gloss: ['helps hold T cells'], anchor: 'end', fill: tx('mdsc'), to: [tgfs[2][0] + 6, tgfs[2][1] + 4] });
      if (G.name === 'tablet') {
        F.caps(labs, T.X(1128), T.Y(530), 'T cells among', { anchor: 'end' });
        F.caps(labs, T.X(1128), T.Y(550), 'the cancer cells', { anchor: 'end' });
        F.text(labs, T.X(1128), T.Y(612), '0 of 7', 'fk-read', { anchor: 'end', fill: tx('cd8') });
      } else {
        F.caps(labs, T.X(1128), T.Y(574), 'T cells among the cancer cells', { anchor: 'end' });
        F.text(labs, T.X(1128), T.Y(620), '0 of 7', 'fk-read', { anchor: 'end', fill: tx('cd8') });
      }
    } else {
      lbl(labs, { x: 16, y: 284, name: 'Killer T cells', gloss: s.drug ? ['PD-1 capped,', 'still in the wall'] : ['held in the wall'], fill: tx('cd8'), to: [ts[6][0] - 4, ts[6][1] - 14 * k] });
      lbl(labs, { x: 312, y: 284, name: 'Collagen wall', gloss: ['laid down', 'by fibroblasts'], anchor: 'end', fill: INK.type2, to: [fibs[1][0] + 4, fibs[1][1] - 6] });
      lbl(labs, { x: 312, y: 730, name: 'TGF-β', gloss: ['helps hold T cells'], anchor: 'end', fill: tx('mdsc'), to: [tgfs[2][0] + 4, tgfs[2][1] + 4] });
      F.caps(labs, 16, 744, 'T cells among', { fill: INK.type2 });
      F.caps(labs, 16, 760, 'the cancer cells', { fill: INK.type2 });
      F.text(labs, 16, 806, '0 of 7', 'fk-read', { fill: tx('cd8') });
    }
    const play = ({ from }) => {
      if (!(s.drug && from && from.m === s.m && !from.drug)) return null;
      return { run(T0) { ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, 34 * k, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + (i >> 1) * 0.07); }); return 1.4; } };
    };
    return { play };
  }

  // ---------------------------------------------------------------- vignette 6: idle dendritic cells
  function noScouts(V) {
    const { p, labs, T, s, G } = V;
    const wide = T.form === 'wide';
    const ground = F.g(p), cells = F.g(p), pinsL = F.g(p), front = F.g(p);
    const X = T.X, Y = T.Y, S2 = T.S;
    // --- too little priming
    const Lp = wide
      ? { caps: [446, 58], cc: [[476, 168, 28], [478, 236, 22]], dc: [566, 204, 30], ln: [716, 204, 68, 52], blk: [632, 204], tc: [728, 204, 13],
        dcL: { x: 446, y: 314, a: 'start' }, lnL: { x: 716, y: 314, a: 'middle' } }
      : { caps: [16, 296], cc: [[34, 342, 22], [36, 392, 18]], dc: [104, 362, 24], ln: [244, 360, 58, 44], blk: [164, 360], tc: [254, 360, 11],
        dcL: { x: 16, y: 434, a: 'start' }, lnL: { x: 312, y: 434, a: 'end' } };
    F.caps(labs, X(Lp.caps[0]), Y(Lp.caps[1]), 'Too little priming');
    for (const [x, y, r] of Lp.cc) F.cancerCell(nm(cells, 'dying', tx('cancer')), { x: X(x), y: Y(y), r: S2(r), seed: 4 + r, state: 'apoptotic', emph: 'context' });
    F.dendritic(nm(cells, 'dc', tx('dc')), { x: X(Lp.dc[0]), y: Y(Lp.dc[1]), r: S2(Lp.dc[2]), arms: 5, seed: 2, state: 'immature', emph: 'subject' });
    // the immature cell still travels to the node (a plain arrow); there it primes few T cells (⊣ at the naive one)
    const dcR = X(Lp.dc[0]) + S2(Lp.dc[2]) + 4, rimL = X(Lp.ln[0]) - S2(Lp.ln[2]);
    F.arrow(front, [[dcR, Y(Lp.blk[1])], [rimL - 4, Y(Lp.blk[1])]], { color: INK.lead, w: 1.3, head: 6 });
    const lnW = nm(ground, 'node', tx('lymph'));
    F.lymphNode(lnW, { cx: X(Lp.ln[0]), cy: Y(Lp.ln[1]), rx: S2(Lp.ln[2]), ry: S2(Lp.ln[3]), hilum: 0, emph: 'context' });
    const nT = F.tCell(nm(cells, 'naive', tx('cd8')), { x: X(Lp.tc[0]), y: Y(Lp.tc[1]), r: S2(Lp.tc[2]), kind: 'cd8', state: 'naive' });
    const barX = nT.edge(180, 0)[0] - 5;
    blockMark(front, { x: barX, y: Y(Lp.tc[1]), dir: 0, len: 16, stem: wide ? 14 : 11 });
    lbl(labs, { x: X(Lp.dcL.x), y: Y(Lp.dcL.y), name: 'Idle dendritic cell', gloss: ['not alerted: little B7,', 'so few T cells are primed'], anchor: Lp.dcL.a, fill: tx('dc') });
    F.caps(labs, X(Lp.lnL.x), Y(Lp.lnL.y) - 2, 'Lymph node', { anchor: Lp.lnL.a, fill: tx('lymph') });
    // --- suppressor cells round the one T cell that arrives
    const Sp = wide
      ? { caps: [800, 58], c: [1052, 282, 62], rt: 34, tAng: 184, treg: [846, 172, 22], mdsc: [828, 336, 20], tam: [930, 432, 32],
        tregL: [812, 132, 'start'], mdscL: [828, 376, 'middle'], tamL: [974, 438, 'start'], sigL: { x: 1128, y: 502 }, tL: [1004, 206, 'middle'] }
      : { caps: [16, 494], c: [250, 612, 54], rt: 26, tAng: 184, treg: [40, 568, 16], mdsc: [34, 656, 15], tam: [108, 726, 24],
        tregL: [16, 524, 'start'], mdscL: [16, 692, 'start'], tamL: [140, 732, 'start'], sigL: { x: 312, y: 692 }, tL: [150, 550, 'middle'] };
    F.caps(labs, X(Sp.caps[0]), Y(Sp.caps[1]), 'Suppressor cells');
    const [ccx, ccy, ccr] = [X(Sp.c[0]), Y(Sp.c[1]), S2(Sp.c[2])];
    const cancer = F.cancerCell(nm(cells, 'cancer', tx('cancer')), { x: ccx, y: ccy, r: ccr, seed: 3, emph: 'context' });
    const tA = Sp.tAng, polDeg = tA + 180;
    const [qx, qy] = cancer.edge(tA, 0);
    const rt = S2(Sp.rt);
    const tW = nm(cells, 'tcell', tx('cd8'));
    const TT = F.tCell(tW, { x: qx - S2(14) - rt * 1.32, y: qy - 2, r: rt, kind: 'cd8', state: 'activated', polarity: polDeg, granules: true });
    const [ex, ey] = TT.edge(polDeg, 0);
    const m = F.mhcPin(nm(pinsL, 'mhcNeo', ROLE.hot.text, { pad: 5 }), { x: qx, y: qy, ang: tA, len: S2(4), r: S2(4.4), role: 'hot' });
    F.tcrPin(nm(pinsL, 'tcr', ROLE.ink.text, { pad: 5 }), { x: ex, y: ey, ang: polDeg, len: Math.max(3, Math.hypot(ex - m.tip[0], ey - m.tip[1]) + 1), cup: S2(5.2) });
    const ys = [];
    for (const da of [118, 242]) {
      const [x, y, a] = TT.edge(polDeg + da, 0);
      F.pd1Pin(nm(pinsL, 'pd1', ROLE.ink.text, { pad: 5 }), { x, y, ang: a, len: S2(5), r: S2(3.8) });
      if (s.drug) { const yw = nm(pinsL, 'drug', ROLE.drug.text, { pad: 4 }); const [hx, hy] = F.polar(x, y, S2(5) + S2(9), a); F.yPin(yw, { x: hx, y: hy, ang: a, size: S2(9) }); ys.push({ w: yw, a }); }
    }
    const tregC = [X(Sp.treg[0]), Y(Sp.treg[1])], mdC = [X(Sp.mdsc[0]), Y(Sp.mdsc[1])], tamC = [X(Sp.tam[0]), Y(Sp.tam[1])];
    F.regT(nm(cells, 'treg', tx('treg')), { x: tregC[0], y: tregC[1], r: S2(Sp.treg[2]), emph: 'subject' });
    F.mdsc(nm(cells, 'mdsc', tx('mdsc')), { x: mdC[0], y: mdC[1], r: S2(Sp.mdsc[2]), emph: 'subject' });
    F.tam(nm(cells, 'tam', tx('tam')), { x: tamC[0], y: tamC[1], r: S2(Sp.tam[2]), emph: 'subject' });
    // their signals reach the T cell
    const sig = nm(front, 'suppSig', INK.type, { pad: 4 });
    const toT = [TT.x, TT.y];
    for (const t of [0.42, 0.64]) { const [x, y] = mid(tregC, toT, t); F.tgfb(sig, { x, y, a: S2(3.2) }); }
    for (const t of [0.4, 0.62]) { const [x, y] = mid(mdC, toT, t); F.adenosine(sig, { x, y, a: S2(4.4) }); }
    for (const t of [0.42, 0.62]) { const [x, y] = mid(tamC, toT, t); F.cytokine(sig, { x, y, r: S2(3.4), from: 'tam' }); }
    F.text(labs, X(Sp.tregL[0]), Y(Sp.tregL[1]), 'Regulatory T cell', 'fk-gloss', { anchor: Sp.tregL[2], fill: tx('treg') });
    F.text(labs, X(Sp.mdscL[0]), Y(Sp.mdscL[1]), 'MDSC', 'fk-gloss', { anchor: Sp.mdscL[2], fill: tx('mdsc') });
    F.text(labs, X(Sp.tamL[0]), Y(Sp.tamL[1]), 'Macrophage', 'fk-gloss', { anchor: Sp.tamL[2], fill: tx('tam') });
    lbl(labs, { x: X(Sp.sigL.x), y: Y(Sp.sigL.y), name: 'Their signals remain', gloss: ['most do not go through PD-1'], anchor: 'end', fill: INK.type });
    lbl(labs, { x: X(Sp.tL[0]), y: Y(Sp.tL[1]), name: 'Killer T cell', anchor: Sp.tL[2], fill: tx('cd8') });
    // --- the meter
    const B = wide ? { x: X(446), y: Y(G.name === 'tablet' ? 566 : 584), w: T.S(682) } : { x: 16, y: 786, w: 296 };
    const bar = F.bar(front, { x: B.x, y: B.y, w: B.w, h: 14, zones: ACT.zones, level: s.drug ? ACT.on : ACT.off, threshold: { at: ACT.kill, label: 'needed to kill' }, role: 'ink', title: 'T-cell activity' });
    const play = ({ from }) => {
      if (!(s.drug && from && from.m === s.m && !from.drug)) return null;
      return { run(T0) {
        ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, 30, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + i * 0.08); });
        bar.set(ACT.off);
        bar.tween(T0, ACT.on, 0.6);
        return 1.6;
      } };
    };
    return { play, end() { bar.set(s.drug ? ACT.on : ACT.off); } };
  }

  // ---------------------------------------------------------------- vignette 7: host factors (static)
  function host(V) {
    const { p, labs, T, G } = V;
    const wide = T.form === 'wide';
    const cells = F.g(p), lines = F.g(p);
    const X = T.X, Y = T.Y, S2 = T.S;
    const L = wide
      ? { hla: [640, 150], mic: [640, 326], med: [640, 496], ln: [948, 404, 96, 70], cc: [948, 150, 56], lab: { x: 446, dy: -6, a: 'start' } }
      : { hla: [62, 362], mic: [62, 552], med: [62, 740], ln: [242, 610, 64, 48], cc: [244, 368, 44], lab: { x: 16, dy: -42, a: 'start' } };
    // HLA: a stretch of membrane with two MHC class I pins
    const hw = nm(cells, 'hla', ROLE.self.text);
    const hx = X(L.hla[0]), hy = Y(L.hla[1]), sk = S2(1);
    F.solid(hw, F.rrect(hx, hy + 14 * sk, 84 * sk, 16 * sk, 8 * sk), F.tone('healthy', 'context'), { size: 18, line: true, lw: 1.3 });
    for (const dx of [-20, 20]) F.mhcPin(hw, { x: hx + dx * sk, y: hy + 6 * sk, ang: -90, len: 16 * sk, r: 8 * sk, role: 'pep' });
    const mw = nm(cells, 'microbe', tx('bacteria'));
    [[-22, -12, -20], [20, 2, 30], [-6, 24, 4]].forEach(([dx, dy, a], i) => F.bacterium(mw, { x: X(L.mic[0]) + dx * sk, y: Y(L.mic[1]) + dy * sk, len: 40 * sk, w: 16 * sk, ang: a, seed: i + 2, flagella: i === 1 ? 1 : 0 }));
    const cw = nm(cells, 'medicine', INK.type2);
    capsule(cw, { x: X(L.med[0]), y: Y(L.med[1]), len: 54 * sk, w: 22 * sk, ang: -28 });
    const lnW = nm(cells, 'node', tx('lymph'));
    const LN = F.lymphNode(lnW, { cx: X(L.ln[0]), cy: Y(L.ln[1]), rx: S2(L.ln[2]), ry: S2(L.ln[3]), hilum: 0, emph: 'context' });
    F.tCell(lnW, { x: X(L.ln[0]) - 10 * sk, y: Y(L.ln[1]) - 4 * sk, r: 12 * sk, state: 'naive' });
    F.dendritic(lnW, { x: X(L.ln[0]) + 22 * sk, y: Y(L.ln[1]) + 10 * sk, r: 11 * sk, arms: 5, seed: 6, state: 'mature', emph: 'context' });
    const ccW = nm(cells, 'cancer', tx('cancer'));
    const CC = F.cancerCell(ccW, { x: X(L.cc[0]), y: Y(L.cc[1]), r: S2(L.cc[2]), seed: 5, mhc: 7, emph: 'context' });
    // hairlines: each factor to the node; HLA also to the tumor (what it can present)
    const rim = (q) => LN.rim(Math.atan2(q[1] - Y(L.ln[1]), q[0] - X(L.ln[0])) / D2R);
    const from = (q) => [q[0] + 50 * sk, q[1]];
    for (const src of [[hx, hy], [X(L.mic[0]), Y(L.mic[1])], [X(L.med[0]), Y(L.med[1])]]) {
      const a = from(src), b = rim(a);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      F.arrow(lines, [a, mid(a, b, (d - 8) / d)], { color: INK.lead, w: 1.2, head: 6 });
    }
    {
      const a = from([hx, hy + 10 * sk]);
      const ang = Math.atan2(a[1] - CC.y, a[0] - CC.x) / D2R;
      const b = CC.edge(ang, 14 * sk);
      F.arrow(lines, [a, [b[0], b[1]]], { color: INK.lead, w: 1.2, head: 6 });
    }
    // words
    const lx = wide ? X(L.lab.x) : 16;
    const side = G.name === 'desktop';   // beside the icons on desktop, above them on narrower stages
    const lab = (q, dy, name, gloss, fill) => lbl(labs, { x: lx, y: Y(q[1]) + (side ? L.lab.dy : dy), name, gloss, fill });
    lab(L.hla, -76, 'HLA alleles', ['inherited; they set which', 'peptides can be shown'], ROLE.self.text);
    lab(L.mic, -46, 'Gut bacteria', [], tx('bacteria'));
    lab(L.med, -60, 'Medicines', ['such as antibiotics'], INK.type2);
    const lnx = X(L.ln[0]), lny = Y(L.ln[1]) + S2(L.ln[3]) + (wide ? 30 : 24);
    F.caps(labs, lnx, lny, 'Lymph node', { anchor: 'middle', fill: tx('lymph') });
    F.lines(labs, lnx, lny + 17, wide ? ['how well T cells are primed'] : ['how well T cells', 'are primed'], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    lbl(labs, { x: X(L.cc[0]), y: Y(L.cc[1]) + S2(L.cc[2]) + (wide ? 32 : 28), name: 'Cancer cell', gloss: ['what it can present'], anchor: 'middle', fill: tx('cancer') });
    return {};
  }

  // ---------------------------------------------------------------- the stage
  function draw(root, L) {
    tl?.kill(); tl = null;
    const G = geom(L.name);
    E = { root, L, G, views: new Map(), viewLayer: F.g(root, { class: 'r12-views' }) };
    cur = null;
    show({ animate: false });
  }
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 12.1: the cancer-immunity cycle as a small wheel, beside a scene of one resistance mechanism' },
    draw(root, L) { draw(root, L); },
  });

  paintControls();
  paintCaption();
  return { destroy() { tl?.kill(); tl = null; names.hide(); } };
}

function drugIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '-9 -9 18 18'); s.setAttribute('class', 'r12-ab'); s.setAttribute('aria-hidden', 'true');
  const d = 'M0,7V0M0,0L-5.5,-6M0,0L5.5,-6';
  s.innerHTML = `<path d="${d}" fill="none" stroke="${INK.type}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ROLE.drug.lit}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle r="3.1" fill="${ROLE.knot.lit}"/>`;
  return s;
}

const CSS = `
[data-figure="${ID}"] .r12-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .r12-labels.is-off { opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .r12-labels { transition: none; } }
[data-figure="${ID}"] .r12-row { flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; min-width: 0; }
[data-figure="${ID}"] .r12-row .switch { min-height: 2.75rem; font-weight: 600; }
[data-figure="${ID}"] .r12-row .switch__label { display: inline-flex; align-items: center; gap: 0.45rem; white-space: nowrap; }
[data-figure="${ID}"] .r12-ab { width: 1.15rem; height: 1.15rem; flex-shrink: 0; }
[data-figure="${ID}"] .r12-hint { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); font-style: italic; }
[data-figure="${ID}"] .r12-row .btn { --btn-h: 2.5rem; font-size: var(--text-xs); }
[data-figure="${ID}"] [hidden] { display: none !important; }
[data-figure="${ID}"] .r12-note { flex: 1 1 100%; margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.4; color: var(--ink-2); }
[data-figure="${ID}"] .r12-select-wrap { display: none; flex: 1 1 100%; align-items: center; gap: 10px; }
[data-figure="${ID}"] .r12-select-wrap label { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-2); }
[data-figure="${ID}"] .r12-select { flex: 1 1 0; min-width: 0; width: 0; min-height: 2.75rem; padding: 0 0.7rem; border-radius: 10px; border: 1px solid var(--rule-strong);
  background: var(--surface); color: var(--ink); font-family: var(--font-ui); font-size: var(--text-sm); font-weight: 600; }
[data-figure="${ID}"] .r12-select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .r12-fix { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; white-space: nowrap; }
[data-figure="${ID}"] .r12-cap { flex: 1 1 100%; margin: 0; max-width: var(--measure); font-family: var(--font-body); font-size: var(--text-sm);
  line-height: 1.55; color: var(--ink-2); min-height: 4.7em; }
[data-figure="${ID}"] .r12-cap b { font-family: var(--font-ui); font-weight: 650; color: var(--ink); }
/* radios (role=radio, aria-checked): the chips' pressed look, without the invalid aria-pressed */
[data-figure="${ID}"] .chip[role="radio"][aria-checked="true"] { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); box-shadow: inset 0 0 0 1px var(--accent); }
[data-figure="${ID}"] .chip[role="radio"][aria-checked="true"] .chip__icon { color: var(--accent); }
[data-figure="${ID}"] .chip--card[role="radio"][aria-checked="true"] .chip__desc { color: var(--ink-2); }
[data-figure="${ID}"] .r12-chips { flex: 1 1 100%; }
[data-figure="${ID}"] .r12-chips .chips__tray { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
[data-figure="${ID}"] .r12-chips .chip--card { min-width: 0; min-height: 3.6rem; }
[data-figure="${ID}"] .r12-chips .chip__icon svg { width: 1.1rem; height: 1.1rem; }
[data-figure="${ID}"] .r12-chips .chip__num { font-variant-numeric: tabular-nums; color: var(--ink-3); font-weight: 650; margin-right: 0.3em; }
@media (pointer: coarse) { [data-figure="${ID}"] .r12-row .btn { --btn-h: 2.75rem; } }
@container fig (max-width: 899.98px) { [data-figure="${ID}"] .r12-chips .chips__tray { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .r12-chips { display: none; }
  [data-figure="${ID}"] .r12-select-wrap { display: flex; }
  [data-figure="${ID}"] .r12-hint { flex: 1 1 100%; }
}
`;
