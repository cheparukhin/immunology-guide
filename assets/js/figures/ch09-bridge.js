// ch09-bridge · Figure 9.4 "Bridging T cells to a tumor", on the Focus kit (assets/js/focus/).
//
// Two linked views on the Focus plate:
//   - Tissue field: 8 cancer cells amid patrolling experienced T cells (42 desktop, 34 tablet, 22 phone; about
//     85% CD8 killers, 15% CD4 helpers; 1 matching CD8) over a count of the 8. At load and on a change of mode it
//     shows a fixed snapshot; Play runs an 18 s seeded simulation (equal unbiased walk, reversible serial CD8
//     kills; Replay reseeds).
//   - Close-up at molecular scale (a lens on desktop and tablet, a window on the phone) of one contact. The cancer
//     cell's two targets keep their places in every state (PLACE): MHC class I left (its dashed outline when lost; another
//     groove holding another peptide on another HLA type), the surface protein right, the T cell's receptor and CD3
//     between. While the signal is on, a lytic granule lies open to the cleft on the side the drug leaves free.
//   - Hands-on ("bridging drag"): the drug in the cleft is the reader's to take out and put back (drag with mouse, pen or
//     touch, riding 34 px above the finger; tap then tap; or keyboard: Enter, Left/Right, Escape). Its tray under the
//     close-up shows its empty outline while it is out. The site it fits pulls it in; one that it does not fit turns it
//     away. Until it bridges, the whole figure is as it was without a bridge: living cancer cells, no signal, 0 of 8.
//     Where nothing can bridge it lies loose beside the site it would fit, and is taken out and put back from there.
//
// Captions come from the draft's steps (ctx.steps, verbatim).
import * as F from '../focus/index.js';
import { fixedStep } from './shared/agents.js';

const ID = 'ch09-bridge';
const { el, g, fx, polar, polyD, D2R, INK, ROLE, KNOT, SYN, mix, tone, clamp } = F;

// Literal LAYOUTS read by tools/build-content.mjs to reserve stage aspect before mount
const LAYOUTS = {
  desktop: { w: 1152, h: 680 },
  tablet: { w: 600, h: 760 },
  compact: { w: 328, h: 800 },
};

const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SIM_SECONDS = 18;   // the Play run's length
const SIM_DT = 1 / 60;    // its fixed step, with motion and under reduced motion alike

// ====================================================================== scoped CSS
const CSS = `
[data-figure="${ID}"] .br-cap { color: var(--ink); min-height: 3.8em; }
[data-figure="${ID}"] .br-foot { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); margin-top: 0.35rem; }
[data-figure="${ID}"] .br-hla { min-height: 2.75rem; margin-top: 0.25rem; }
[data-figure="${ID}"] .br-hla[hidden] { display: none; }
[data-figure="${ID}"] .br-under { opacity: 0; }
[data-figure="${ID}"].is-compact .br-engager .segmented__track { flex-direction: column; border-radius: var(--r-md); width: 100%; }
[data-figure="${ID}"].is-compact .br-engager { width: 100%; }
[data-figure="${ID}"].is-compact .br-engager .segmented__opt { height: auto; min-height: 2.75rem; white-space: normal; text-align: left; line-height: 1.25; padding: 0.45rem 0.9rem; border-radius: var(--r-md); }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ====================================================================== state specs
const SNAPSHOTS = {
  'none': {
    mode: 'none', class1: true, otherHla: false, destroyed: 2, signalOn: true,
    headline: 'Only the one matching T cell binds',
    headlineCompact: ['Only the one matching', 'T cell binds'],
    aliveIdx: [0, 1, 2, 4, 5, 7],
    contactIdx: 5,
    bridges: [],
  },
  'none-class1-lost': {
    mode: 'none', class1: false, otherHla: false, destroyed: 0, signalOn: false,
    headline: 'Class I lost: even the match passes by',
    headlineCompact: ['Class I lost: even', 'the match passes by'],
    aliveIdx: [0, 1, 2, 3, 4, 5, 6, 7],
    contactIdx: 5,
    bridges: [],
  },
  'antibody': {
    mode: 'antibody', class1: true, otherHla: false, destroyed: 6, signalOn: true,
    headline: 'Engager bridges surface protein to CD3',
    headlineCompact: ['Engager bridges surface', 'protein to CD3'],
    aliveIdx: [2, 5],
    contactIdx: 5,
    bridges: [
      { idx: 2, pin: 'ag', key: 'bell', seed: 20 },
      { idx: 5, pin: 'ag', key: 'finger', seed: 21, primary: true },
      { idx: 5, pin: 'ag2', key: 'slab', seed: 22, sideBelow: -1 },
    ],
  },
  'antibody-class1-lost': {
    mode: 'antibody', class1: false, otherHla: false, destroyed: 6, signalOn: true,
    headline: 'Class I lost: engager still bridges',
    headlineCompact: ['Class I lost: engager', 'still bridges'],
    aliveIdx: [2, 5],
    contactIdx: 5,
    bridges: [
      { idx: 2, pin: 'ag', key: 'bell', seed: 20 },
      { idx: 5, pin: 'ag', key: 'finger', seed: 21, primary: true },
      { idx: 5, pin: 'ag2', key: 'slab', seed: 22, sideBelow: -1 },
    ],
  },
  'tcr': {
    mode: 'tcr', class1: true, otherHla: false, destroyed: 4, signalOn: true,
    headline: 'Tebentafusp bridges gp100 / HLA-A*02:01 to CD3',
    headlineCompact: ['Tebentafusp bridges', 'gp100 / HLA-A*02:01 to CD3'],
    aliveIdx: [1, 2, 5, 7],
    contactIdx: 5,
    bridges: [
      { idx: 2, pin: 'gp100', key: 'bell', seed: 20, side: -1 },
      { idx: 5, pin: 'gp100', key: 'finger', seed: 21, primary: true },
      { idx: 7, pin: 'gp100', key: 'slab', seed: 22, side: -1 },
    ],
  },
  'tcr-other-hla': {
    mode: 'tcr', class1: true, otherHla: true, destroyed: 0, signalOn: false,
    headline: 'Other HLA: tebentafusp cannot bind',
    headlineCompact: ['Other HLA: tebentafusp', 'cannot bind'],
    aliveIdx: [0, 1, 2, 3, 4, 5, 6, 7],
    contactIdx: 5,
    bridges: [],
  },
  'tcr-class1-lost': {
    mode: 'tcr', class1: false, otherHla: false, destroyed: 0, signalOn: false,
    headline: 'Class I lost: tebentafusp has nothing to bind',
    headlineCompact: ['Class I lost: tebentafusp', 'has nothing to bind'],
    aliveIdx: [0, 1, 2, 3, 4, 5, 6, 7],
    contactIdx: 5,
    bridges: [],
  },
};

const NO_BRIDGE = 'No bridge yet';   // the headline while the reader's drug is out of its seat

// the reader's tries, each with its result's mark before it
const SHORT_REC = {
  'antibody': 'Antibody engager, class I present',
  'antibody-class1-lost': 'Antibody engager, class I lost',
  'tcr': 'Tebentafusp, HLA-A*02:01',
  'tcr-other-hla': 'Tebentafusp, other HLA type',
  'tcr-class1-lost': 'Tebentafusp, class I lost',
};

function stateKeyOf(S) {
  if (S.mode === 'none') return S.hidden ? 'none-class1-lost' : 'none';
  if (S.mode === 'antibody') return S.hidden ? 'antibody-class1-lost' : 'antibody';
  if (S.hidden) return 'tcr-class1-lost';
  return S.hla === 'other' ? 'tcr-other-hla' : 'tcr';
}

function capIndexOf(S) {
  if (S.mode === 'none') return S.hidden ? 1 : 0;
  if (S.mode === 'antibody') return 2;
  if (S.hidden) return 4;
  return S.hla === 'other' ? 5 : 3;
}

// ====================================================================== the molecules, at molecular scale
// Where they stand, in nm: x from the middle of the close-up, y down from the T cell's face (the cancer
// cell's face is SYN.gap below it). One place for each molecule in every state; only the matching receptor
// stands over class I instead of in the middle.
const PLACE = Object.freeze({ mhc: -10, tcr: 1.2, ag: 12.8 });
/**
 * The two drugs as the reader finds them at rest, in the tray and in the hand: one drawing, about `at`, its
 * middle when both its arms hold. w, h: its extent; cd3, target: where its two arms end; seat: the site it bridges
 * (0 class I, 1 the surface protein). Poses are [x, y, turn]: hover, held off the site it fits with both arms
 * clear; loose, free in the cleft on the class I side; refused, at the site it does not fit, touching nothing.
 */
const DRUG = Object.freeze({
  antibody: Object.freeze({ at: [8.6, 8.175], w: 7.6, h: 7.7, seat: 1, hover: [12.1, 5.5, -12], refused: [-11, 5.2, -20], cd3: [5.3, 5.75], target: [11.9, 10.6], rim: [7.95, 5.75] }),
  tcr: Object.freeze({ at: [-7.275, 7.07], w: 11.3, h: 8.3, seat: 0, hover: [-11, 5.6, -5], loose: [-11.6, 5.1, -8], refused: [13.9, 4.35, -13], cd3: [-3.3, 5.7], target: [-10, 10.2], turn: 26, rim: [-12.5, 5] }),
});
const FV = ['l2', 'l1', 'l3', 'VL', 'h3', 'h1', 'h2', 'VH'];
const FV_K = 0.82, FV_TIP = 7.45;   // an engager's scFv: its scale beside the receptors, and (nm) its loops' end above its foot

/** parts of a traced molecule laid where a kit molecule has them: match(it) → [the point there, the same point here] */
function tracedOnto(p, key, o, match) {
  const h = g(p), D = F.traced(h, key, { x: 0, y: 0, links: false, ...o }), [to, from] = match(D);
  h.setAttribute('transform', `translate(${fx(to[0] - from[0], 2)},${fx(to[1] - from[1], 2)})`);
  return h;
}
/** a clip for a group already in the stage: the polygons it may show in (px) */
function clipTo(grp, polys) {
  const id = F.uid(grp, 'br');
  const cp = el('clipPath', { id }, grp);
  for (const pts of polys) el('path', { d: polyD(pts, true) }, cp);
  return `url(#${id})`;
}

/**
 * One drug, drawn about its own middle at s px per nm.
 *   antibody  the kit's engager: two scFvs on the dark linker
 *   tcr       tebentafusp: a soluble T-cell receptor (the receptor's own ectodomain and six loops, no stalks), and
 *             tied to the side of its beta chain by the dark linker an scFv that reaches back up to CD3
 * → { grp, rim }: rim a point on its outline, for a leader
 */
function drugPiece(p, kind, s, { contour = true } = {}) {
  const K = DRUG[kind], grp = g(p, { class: 'br-drug' });
  const P = ([x, y]) => [(x - K.at[0]) * s, (y - K.at[1]) * s];
  if (kind === 'antibody') {
    F.engager(grp, { top: P(K.cd3), bot: P(K.target), s });
    if (contour) contourOf(grp, s);
    return { grp, rim: P(K.rim) };
  }
  // the receptor end stands on its peptide as the T cell's own would: that receptor's loops, and its four domains
  // without their stalks
  const X = PLACE.mhc, foot = P([X, 0]), end = g(grp, { class: 'br-loops' });
  end.setAttribute('clip-path', clipTo(grp, [[[X - 5, 8.8], [X + 5, 8.8], [X + 5, 14], [X - 5, 14]].map(P)]));
  const T = F.tcr(end, { x: foot[0], y: foot[1], s, dir: 1, tm: false, cd3: false, labels: false });
  tracedOnto(grp, 'tcr', { s, only: ['Vb', 'Ca', 'Cb', 'Va'] }, (D) => [T.at.ca, D.at('Ca')]);
  const a = K.turn * D2R, up = FV_TIP * FV_K;
  const o = P([K.cd3[0] - Math.sin(a) * up, K.cd3[1] + Math.cos(a) * up]);
  F.traced(grp, 'fab', { x: o[0], y: o[1], s: s * FV_K, rot: K.turn, only: FV, links: false });
  const d = `M${P([X + 1.95, 8.35]).map((v) => fx(v)).join(',')}C${[[X + 2.9, 9.75], [X + 4.3, 10.05], [X + 5.2, 8.15]].map((q) => P(q).map((v) => fx(v)).join(',')).join(' ')}`;
  const knot = g(grp, { class: 'fk-knot' }), w = KNOT.strand(s);
  for (const [stroke, sw] of [[INK.pen, w + 1.8], [ROLE.knot.lit, w]]) el('path', { d, fill: 'none', stroke, 'stroke-width': fx(sw), 'stroke-linecap': 'round' }, knot);
  if (contour) contourOf(grp, s);
  return { grp, rim: P(K.rim) };
}
/** a heavier outer contour for a drawn piece, so that it leads among its neighbours: its own shapes once more behind it, all pen */
function contourOf(grp, s) {
  const under = grp.cloneNode(true), w = clamp(0.27 * s, 1.9, 3);
  under.querySelector('.br-loops')?.remove();   // (its loops stand on the peptide, which the heavy line would hide)
  for (const n of under.querySelectorAll('clipPath, defs')) n.remove();
  for (const n of under.querySelectorAll('path, circle, ellipse')) {
    n.removeAttribute('style');
    if (n.getAttribute('fill') === 'none') { if (!n.closest('.fk-knot')) n.remove(); continue; }
    for (const [k, v] of Object.entries({ fill: INK.pen, stroke: INK.pen, 'stroke-width': fx(w), 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', opacity: 1 })) n.setAttribute(k, v);
  }
  under.setAttribute('class', 'br-contour');
  grp.prepend(under);
}
/** the empty place of a drug: its outline, dashed, about its own middle */
function drugGhost(p, kind, s) {
  const grp = g(p, { class: 'br-ghost' });
  for (const edge of [true, false]) {   // every part once with a dashed edge, then all of them again without: the outer edge stays
    const G = drugPiece(grp, kind, s, { contour: false }).grp;
    for (const n of G.querySelectorAll('path, circle, ellipse')) {
      if (n.closest('clipPath')) continue;
      const line = n.getAttribute('fill') === 'none';
      n.removeAttribute('style');
      if (!line) n.setAttribute('fill', INK.plate);
      n.setAttribute('stroke', edge ? INK.type3 : line ? INK.plate : 'none');
      if (edge && !line) { n.setAttribute('stroke-width', '2.6'); n.setAttribute('stroke-dasharray', '3.4 3'); n.setAttribute('vector-effect', 'non-scaling-stroke'); }
    }
  }
  return grp;
}
/** a pose ([x, y, turn], nm from the middle of the close-up) in px about the middle of the cleft */
const poseAt = ([x, y, r = 0], s) => ({ x: x * s, y: (y - SYN.gap / 2) * s, r });
/** a point of the piece, in px about the middle of the cleft, when it lies in a pose */
function pointIn(pose, pt) {
  const c = Math.cos(pose.r * D2R), n = Math.sin(pose.r * D2R);
  return [pose.x + pt[0] * c - pt[1] * n, pose.y + pt[0] * n + pt[1] * c];
}

/** The receptor with its CD3. lit: the pair of CD3 that a drug holds (null | 'left' | 'right'), laid over the pale
 *  complex in full tones and a deeper grey, so that the grip shows. → { grp, outer, cd3, lit } */
function receptorComplex(p, { x, y, s, own, lit = null }) {
  const o = { x, y, s, dir: 1, labels: false };
  const grp = g(p, { class: 'br-tcr-complex' });
  const T = F.tcr(grp, { ...o, emph: own ? 0.4 : 'subject' });
  let litG = null;
  if (lit) {
    litG = g(T.grp, { class: 'br-cd3-on' });
    T.grp.insertBefore(litG, T.cd3.nextSibling);
    // the pair's stalks and helices: the receptor drawn once more, cut to this side of it, for its CD3 alone
    const cut = g(litG), spare = g(p), U = F.tcr(spare, o);
    const side = lit === 'left' ? [[-9, -7], [-1.28, -7], [-1.28, 3], [-9, 3]] : [[9, -7], [0.5, -7], [0.5, 3], [9, 3]];
    cut.setAttribute('clip-path', clipTo(litG, [side.map(([u, v]) => [x + u * s, y + v * s])]));
    cut.append(U.cd3);
    spare.remove();
    const pair = lit === 'left' ? ['cd3e2', 'cd3d'] : ['cd3g', 'cd3e1'];
    tracedOnto(litG, 'tcr_cd3', { s, only: pair, tones: () => HELD }, (D) => {
      const [a, b] = pair.map((id) => D.at(id));
      return [lit === 'left' ? T.at.cd3 : T.at.cd3R, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]];
    });
  }
  return { grp, outer: T.outer, cd3: T.cd3, lit: litG };
}
// CD3 in a drug's grip: its own grey, taken deeper, so that it stays apart from the receptor's blues
const HELD = (() => { const a = F.MOL.cd3, b = F.MOL.linker; return F.T(mix(a.base, b.base, 0.5), mix(a.deep, b.deep, 0.5), b.core, a.base); })();

// Two peptides of the body's own, each the same in the close-up and on the pins: gp100's, which marks the tumour and
// which the matching receptor and tebentafusp read, plum all through, as is its name; and what another HLA type's
// groove, brown, holds instead, the pale grey of self
const GP100 = 'plum', GP100_NAMES = /(gp100|tumor peptide)/;
const OTHER_GROOVE = F.MHC_OTHER;
const OTHER_PEPTIDE = F.T(mix(F.MOL.self.base, F.MOL.self.paper, 0.62), F.MOL.self.base, F.MOL.self.core);
/** every word under `root` that names gp100's peptide takes the peptide's plum */
function plumNames(root) {
  const walk = root ? document.createTreeWalker(root, NodeFilter.SHOW_TEXT) : null, hits = [];
  while (walk?.nextNode()) { const n = walk.currentNode; if (GP100_NAMES.test(n.data) && n.parentNode.closest('text') && !n.parentNode.closest('.br-gp100')) hits.push(n); }
  for (const n of hits) n.replaceWith(...n.data.split(GP100_NAMES).filter(Boolean).map((w) => (GP100_NAMES.test(w) ? el('tspan', { class: 'br-gp100', style: { fill: ROLE.plum.lit }, text: w }) : w)));
}
// ====================================================================== the same things at cell scale
/** sizes by layout: a clone's key and socket, the stalks, a surface protein's head, a self peptide; the radii of a
 *  killer at work and of a T cell on patrol; an engager's arms; how far each drug holds the killer off its pin */
const SIZE = {
  desktop: { key: 3.6, stalk: 5.4, ag: 3.3, mhc: 2.9, lock: 3, sub: 17, t: 11.8, h: 10, antibody: 24, tcr: 31, halo: 5.4 },
  tablet: { key: 3.2, stalk: 4.9, ag: 2.9, mhc: 2.6, lock: 2.7, sub: 14.6, t: 10.2, h: 8.8, antibody: 21, tcr: 27, halo: 4.8 },
  compact: { key: 2.8, stalk: 4.4, ag: 2.6, mhc: 2.3, lock: 2.4, sub: 12.6, t: 8.6, h: 7.8, antibody: 18, tcr: 23.5, halo: 4.2 },
};
/** a T cell's receptor pin on its outline, cut to its clone's shape. own: one that matches nothing here, in the paler
 *  of the receptor's two blues */
function clonePinOn(p, cell, { ang, shape = 'hook', r, len = 3, emph = 'subject', floor = true, own = false }) {
  const [x, y] = cell.edge(ang, -0.5), role = own ? F.MOL.tcra : F.MOL.tcrb;
  return F.clonePin(p, { x, y, ang, len, r, shape, role, emph, floor });
}
/** The gold ring round the one matching T cell (the legend's swatch; the close-up's source ring is dashed), under the
 *  cell and pad px off its outline all the way round. idle: a thin pale one, for the states that do not need the match. */
function matchHalo(cell, { pad, compact = false, idle = false }) {
  const N = 48, far = Array.from({ length: N }, (_, i) => { const [x, y] = cell.edge((i * 360) / N, 0); return Math.hypot(x - cell.x, y - cell.y); });
  const pts = far.map((_, i) => {
    let d = 0;
    for (let k = -2; k <= 2; k++) d += far[(i + k + N) % N] / 5;
    return polar(cell.x, cell.y, d + pad, (i * 360) / N);
  });
  const ring = el('path', {
    d: F.I.toD(F.I.spline(pts, true, 0.5), 2), fill: 'none', class: 'br-match-halo',
    stroke: idle ? mix(ROLE.gold.line, INK.plate, 0.45) : ROLE.gold.line, 'stroke-width': compact ? (idle ? 1.3 : 1.7) : idle ? 1.3 : 2,
  });
  cell.grp.parentNode.insertBefore(ring, cell.grp);
  return ring;
}
/** a killer T cell that has been given no signal: round, its nucleus to one side, and no granules on the move */
const AT_REST = { state: 'resting', granules: false, hof: 205, nucleus: { at: [0.06, 0.02], k: 0.92 } };
/** tebentafusp on a cell's outline: an engager whose far arm is a T-cell receptor's, a blue cup cut to gp100's knob and
 *  lined in gold. (x1, y1) the T cell's end, (x2, y2) the knob's middle; open: nothing seated in the tip. */
function tebentafuspPin(p, { x1, y1, x2, y2, h, r, open = false }) {
  const grp = g(p, { class: 'fk-engager br-teb' });
  const ang = Math.atan2(y2 - y1, x2 - x1) / D2R;
  const tip = F.cloneSocket(grp, { x: x2, y: y2, r, shape: 'hook', role: F.MOL.tcrb, lined: true, ang, floor: open });
  F.engagerBridge(grp, { x1, y1, x2: tip.back[0], y2: tip.back[1], h, tones: [F.MOL.heavy, F.MOL.tcrb] });
  grp.append(tip.grp);
  return grp;
}
/** class I of another HLA type at cell scale: the close-up's stone, holding one of the cell's own peptides */
function otherHlaPin(p, o) {
  const pin = F.mhcPin(p, { ...o, role: OTHER_PEPTIDE });
  pin.grp.firstChild.setAttribute('fill', OTHER_GROOVE.base);
  return pin;
}
/** the signal's plus beside the place where the matching receptor closes on its peptide → [x, y, r] */
function contactPlus(p, x, y, norm, Z, compact) {
  const r = compact ? 4.8 : 6.2, at = polar(x, y, Z.key * 2.1 + r + 1.5, norm - 100);
  F.chip(p, { x: at[0], y: at[1], r, sign: 1, state: 'on' });
  return [...at, r];
}
/** a drug from a T cell's edge to its target, at cell scale */
const drugPin = (p, kind, Z, a, b, open = false) => (kind === 'tcr'
  ? tebentafuspPin(p, { x1: a[0], y1: a[1], x2: b[0], y2: b[1], h: Z.h, r: Z.key, open })
  : F.engagerBridge(p, { x1: a[0], y1: a[1], x2: b[0], y2: b[1], h: Z.h }));

// ====================================================================== cluster & pin geometry
// Where each cancer cell's pins stand (screen degrees). ag[2], ag[3]: the surface proteins an engager bridges from;
// mhc[1]: the one class I molecule that shows gp100, on a side with room for a killer.
const PINS = [
  { ag: [-170, -92, -30, 48, 110], mhc: [-60, -130, 12, 150] },
  { ag: [-128, -42, 10, 80, 170], mhc: [-160, -85, 45, 120] },
  { ag: [-128, -80, -38, 100, 150], mhc: [-104, 10, 58, 176] },
  { ag: [-140, -62, -20, 60, 146], mhc: [-100, 176, 102, 20] },
  { ag: [-150, -95, -10, 40, 85], mhc: [-50, 143, 112, 176] },
  { ag: [-150, -72, -15, 66, 150], mhc: [-108, 28, 112, -43] },
  { ag: [-164, -100, -20, 60, 118], mhc: [-132, 150, 90, 20] },
  { ag: [-150, -60, 5, 60, 140], mhc: [-26, 110, 32, -105] },
];
// On the tablet and the phone the close-up lies below the field, so the contact faces down and to the right, and the
// close-up's two lines run over open ground.
const OWN_PINS = {
  tablet: {
    2: { ag: [-128, -88, -46, 100, 150], mhc: [-104, 10, 58, 176] },
    5: { ag: [-150, -84, 48, -20, 96], mhc: [-52, 12, 134, 170] },
  },
  compact: {
    2: { ag: [-128, -80, -20, 62, 150], mhc: [-50, 10, 100, 176] },
    5: { ag: [-150, -84, 52, -22, 96], mhc: [-52, 12, 134, 170] },
    7: { ag: [-164, -100, -30, 60, 172], mhc: [-64, 128, 90, 20] },
  },
};
/** Which of those pins are drawn: one whose tip would touch another cell or another pin is left out, the same ones in
 *  every state. The bridged ones come first. → per cell { ag: [bool], mhc: [bool] } */
const pinPlans = new Map();
function pinPlan(layout) {
  let plan = pinPlans.get(layout);
  if (plan) return plan;
  const Z = SIZE[layout], cells = CLUSTERS[layout], tips = [];
  const all = cells.map((_, i) => pinsOf(i, layout));
  plan = all.map((a) => ({ ag: a.ag.map(() => false), mhc: a.mhc.map(() => false) }));
  const place = (i, kind, k) => {
    const c = cells[i], r = Z[kind], [x, y] = polar(c.x, c.y, c.r + Z.stalk + r, all[i][kind][k]);
    if (cells.some((o) => o !== c && Math.hypot(o.x - x, o.y - y) < o.r + r + 2)) return;
    if (tips.some(([tx, ty, tr]) => Math.hypot(tx - x, ty - y) < tr + r + 2.5)) return;
    plan[i][kind][k] = true;
    tips.push([x, y, r]);
  };
  for (const first of [true, false]) {
    cells.forEach((_, i) => {
      all[i].mhc.forEach((__, k) => { if ((k === 1) === first) place(i, 'mhc', k); });
      all[i].ag.forEach((__, k) => { if ((k === 2 || (k === 3 && i === 5)) === first) place(i, 'ag', k); });
    });
  }
  pinPlans.set(layout, plan);
  return plan;
}
const pinsOf = (idx, layout) => (OWN_PINS[layout] && OWN_PINS[layout][idx]) || PINS[idx];

/** where on the contact cell's outline an unbound T cell stands off (screen degrees) */
const UNBOUND_AT = 8;

const CLUSTERS = {
  desktop: [
    { x: 166, y: 204, r: 30, seed: 11 }, // 0 top-left
    { x: 236, y: 190, r: 31, seed: 12 }, // 1 top-mid
    { x: 306, y: 212, r: 30, seed: 13 }, // 2 top-right
    { x: 126, y: 278, r: 30, seed: 14 }, // 3 mid-left
    { x: 203, y: 274, r: 31, seed: 15 }, // 4 center
    { x: 286, y: 294, r: 33, seed: 16 }, // 5 mid-right (contact cell)
    { x: 174, y: 356, r: 30, seed: 17 }, // 6 bot-left
    { x: 250, y: 370, r: 31, seed: 18 }, // 7 bot-right
  ],
  tablet: [
    { x: 176, y: 146, r: 24, seed: 11 },
    { x: 233, y: 136, r: 25, seed: 12 },
    { x: 290, y: 152, r: 24, seed: 13 },
    { x: 144, y: 204, r: 24, seed: 14 },
    { x: 206, y: 200, r: 25, seed: 15 },
    { x: 272, y: 214, r: 26, seed: 16 },
    { x: 184, y: 264, r: 24, seed: 17 },
    { x: 246, y: 272, r: 25, seed: 18 },
  ],
  compact: [
    { x: 110, y: 104, r: 18, seed: 11 },
    { x: 154, y: 97, r: 19, seed: 12 },
    { x: 200, y: 108, r: 18, seed: 13 },
    { x: 150, y: 186, r: 18, seed: 14 },
    { x: 137, y: 143, r: 19, seed: 15 },
    { x: 190, y: 164, r: 20, seed: 16 },
    { x: 105, y: 188, r: 18, seed: 17 },
    { x: 92, y: 149, r: 19, seed: 18 },
  ],
};

/** T cells on patrol, strewn as cells are: here two almost touch, there the ground is open. They keep clear of the
 *  cluster and of what stands on its cells (reach px out), of what is happening at it and of the labels. */
function placeBystanders({ count, helpers, box, cells, reach = 15, keepCircles, keepRects, minDist, r, seed }) {
  const rand = F.rng(seed);
  const pts = [];
  let tries = 0;
  while (pts.length < count && tries++ < 36000) {
    const x = box.x + r + rand() * (box.w - 2 * r);
    const y = box.y + r + rand() * (box.h - 2 * r);
    if (pts.some((p) => Math.hypot(p.x - x, p.y - y) < minDist)) continue;
    if (cells.some((c) => Math.hypot(c.x - x, c.y - y) < c.r + r + reach)) continue;
    if (keepCircles.some(([cx, cy, cr]) => Math.hypot(cx - x, cy - y) < cr + r + 6)) continue;
    if (keepRects.some((k) => x > k.x - r - 6 && x < k.x + k.w + r + 6 && y > k.y - r - 6 && y < k.y + k.h + r + 6)) continue;
    pts.push({
      x, y,
      kind: pts.length < helpers ? 'cd4' : 'cd8',
      ang: Math.round(rand() * 360),
    });
  }
  return pts;
}

/** The field's ground: the tumour's own tint under the cluster, and the loose collagen of the tissue round it. */
function fieldGround(p, box, cells, layout) {
  const compact = layout === 'compact';
  F.tissueGround(p, { kind: 'stroma', cx: box.x + box.w / 2, cy: box.y + box.h / 2, rx: box.w / 2 + 4, ry: box.h / 2, wobble: 0.03, cell: compact ? 20 : 30, seed: 5, emph: 'faint', fill: INK.plate });
  const x = cells.reduce((a, c) => a + c.x, 0) / cells.length, y = cells.reduce((a, c) => a + c.y, 0) / cells.length;
  const rx = Math.max(...cells.map((c) => Math.abs(c.x - x) + c.r)), ry = Math.max(...cells.map((c) => Math.abs(c.y - y) + c.r));
  const back = compact ? 2.5 : 0;   // on the phone its left edge stands back from the matching cell's words
  F.tissueGround(p, { kind: 'tumour', cx: x + back, cy: y, rx: rx + (compact ? 9 : 14) - back, ry: ry + (compact ? 7 : 12), wobble: 0.05, seed: 3, emph: 'faint' });
}

const MHC_TEXT = ROLE.self.text;   // class I's name, in its own stone

// ====================================================================== name card copy (all accuracy glosses)
function nameSpecs(S, getTotalT = () => 42) {
  const key = stateKeyOf(S);
  const class1 = !S.hidden;
  const otherHla = S.mode === 'tcr' && S.hla === 'other';
  return {
    cancer: {
      kind: 'cancer', fill: tone('cancer', 'subject').text,
      name: () => 'Cancer cell',
      gloss: () => 'Illustrative tumor cluster. Real engagers bind targets in different cancers (CD19 in B-cell leukemia, DLL3 in small-cell lung cancer, gp100 in uveal melanoma).',
    },
    apoptotic: {
      kind: 'apoptotic', fill: tone('cancer', 'subject').text,
      name: () => 'Apoptotic cancer cell',
      gloss: () => 'Destroyed by T-cell perforin and granzymes: shrinks and fragments cleanly rather than bursting.',
    },
    matchT: {
      kind: 'matchT', fill: tone('cd8', 'subject').text,
      name: () => 'Matching killer T cell (CD8)',
      gloss: () => `Antigen-experienced CD8 killer T cell whose TCR matches this tumor peptide (1 of ${getTotalT()} here; ~1 in 10,000–1,000,000 naive T cells in reality).`,
    },
    cd8: {
      kind: 'cd8', fill: tone('cd8', 'subject').text,
      name: () => 'Ordinary killer T cell (CD8)',
      gloss: () => 'Antigen-experienced CD8 killer T cell carrying a non-matching TCR and CD3. Engagers redirect these killer T cells to kill rapidly without the second signal.',
    },
    cd4: {
      kind: 'cd4', fill: tone('cd4', 'subject').text,
      name: () => 'Helper T cell (CD4)',
      gloss: () => 'Also carries a non-matching TCR and CD3, so engagers bind it too; helper T cells mainly secrete cytokines (driving inflammation and CRS) rather than killing rapidly.',
    },
    mhc: {
      kind: 'mhc', fill: MHC_TEXT,
      name: () => (S.mode !== 'tcr' ? 'MHC class I' : otherHla ? 'Other HLA class I' : 'HLA-A*02:01 + gp100'),
      gloss: () => (S.mode !== 'tcr'
        ? 'Displays short peptides from proteins inside the cell, including a tumor peptide here. Absent when the tumor loses class I.'
        : otherHla
          ? 'A different inherited HLA type whose groove displays other peptides. The cell still makes gp100 inside, but this HLA groove cannot present the peptide tebentafusp recognizes.'
          : 'Presents a peptide from gp100, a pigment-cell self protein overexpressed in melanoma (healthy skin pigment cells also express gp100, causing rash).'),
    },
    antigen: {
      kind: 'antigen', fill: ROLE.antigen.text,
      name: () => 'Tumor surface protein',
      gloss: () => 'Target protein on the cell surface (e.g., CD19 on B-cell leukemia or DLL3 on small-cell lung cancer). Remains even if MHC class I is lost.',
    },
    tcr: {
      kind: 'tcr', fill: ROLE.ink.text,
      name: () => (S.mode === 'none' ? 'Matching T-cell receptor' : 'Own T-cell receptor (unmatched)'),
      gloss: () => (S.mode === 'none'
        ? (class1 ? 'Two receptor chains whose six binding loops (CDRs) contact both the tumor peptide and the walls of the MHC class I groove.' : 'Faces a bare cancer-cell membrane with no MHC class I to bind.')
        : 'This T cell’s own receptor does not match the tumor and is bypassed when an engager binds CD3.'),
    },
    cd3: {
      kind: 'cd3', fill: ROLE.ink.text,
      name: () => 'CD3 signaling chains',
      gloss: () => 'Attached beside the TCR on every T cell. Engagers bind CD3 to trigger killing in antigen-experienced CD8 T cells (naive T cells respond poorly).',
    },
    abEngager: {
      kind: 'abEngager', fill: ROLE.drug.text,
      name: () => 'Antibody-based engager',
      gloss: () => 'Binds target and CD3 on a short linker. Shown without an Fc region (blinatumomab); tarlatamab and teclistamab add a silenced one. Binds reversibly so a T cell can kill several targets.',
    },
    tcrEngager: {
      kind: 'tcrEngager', fill: ROLE.drug.text,
      name: () => 'Tebentafusp (TCR-based engager)',
      gloss: () => (key === 'tcr'
        ? 'Engineered high-affinity TCR (six CDR loops for gp100 on HLA-A*02:01) fused to anti-CD3. Its TCR end binds peptide–HLA tightly; its weaker CD3 end lets T cells detach intact.'
        : 'Needs gp100 on HLA-A*02:01; floats loose without activating CD3.'),
    },
    signal: {
      kind: 'signal', fill: ROLE.go.text,
      name: () => 'Kill signal (+)',
      gloss: () => 'Activating signal from CD3 moves cytotoxic granules (perforin and granzymes) to the contact, where they open.',
    },
    noSignal: {
      kind: 'signal', fill: INK.type,
      name: () => 'No kill signal',
      gloss: () => 'No receptor or CD3 bridge has formed, so cytotoxic granules do not move to the contact.',
    },
    readout: {
      kind: 'readout', fill: INK.type,
      name: () => 'Cancer cells destroyed',
      gloss: () => 'Illustrative teaching tally out of 8 cancer cells in this tissue field.',
    },
  };
}

// ====================================================================== main mount
export default async function mount(fig, ctx) {
  injectCSS();
  const C = ctx.colors;
  const RM = () => ctx.reducedMotion;

  const state = { mode: 'none', hidden: false, hla: 'a02', seed: 1 };
  const record = {}; // stateKey -> 'yes' | 'no' for hands-on bench tries
  let drawn = null;
  let stageHandle = null;
  let sim = null;
  let simActive = false;
  let playBtn = null;
  let handApi = null;
  // One edge-scroll loop for the figure; the live hands-on sets the step it runs during a drag
  let edgeTick = null;
  const edgeLoop = ctx.loop((dt) => { if (!edgeTick || !edgeTick(dt)) edgeLoop.pause(); }, { autoplay: false });

  // Caption, progressive-disclosure HLA button, and cited footnote
  const capP = ctx.h('p', { class: 'br-cap', 'aria-live': 'polite' });
  const hlaBtn = ctx.h('button', { type: 'button', class: 'btn btn--ghost btn--sm br-hla', hidden: true }, 'What if the patient has a different HLA type?');
  const footN = ctx.h('span', {}, '42');   // the T cells the field holds at this width (drawScene)
  const footP = ctx.h(
    'p',
    { class: 'br-foot' },
    'One matching T cell in ',
    footN,
    ' is shown so you can find it. In reality, about one naive T cell in 10,000 to a million matches a given target, usually toward the rare end (Alanio et al., 2010; Jenkins & Moon, 2012), while most T cells patrolling a tumor are unrelated bystanders.',
  );
  ctx.caption.append(capP, hlaBtn, footP);
  if ((ctx.steps?.length || 0) < 6) {
    console.warn(`[figure ${ID}] expects 6 captions in the draft's steps, got ${ctx.steps?.length || 0}`);
  }
  const setCaption = () => {
    const step = ctx.steps?.[capIndexOf(state)];
    if (step?.html) capP.innerHTML = step.html;
    hlaBtn.hidden = state.mode !== 'tcr';
    hlaBtn.textContent = state.hla === 'a02'
      ? 'What if the patient has a different HLA type?'
      : 'Back to HLA-A*02:01';
  };
  setCaption();

  // Naming (hover, tap, keyboard) with keepOut for headline & readout
  const names = F.namer(ctx, {
    order: ['abEngager', 'tcrEngager', 'tcr', 'cd3', 'mhc', 'antigen', 'signal', 'matchT', 'cd8', 'cancer', 'apoptotic', 'cd4', 'readout'],
    keepOut: () => (drawn?.keepOut || []),
    // the namer hides the texts under a card; a label whose leader alone runs under it goes too
    onChange: (rec) => {
      plumNames(fig.querySelector('.fk-card'));
      if (rec) fitCard(rec);
      drawn?.keyG?.classList.toggle('br-under', !!rec && inKeysPlace(rec));
      const card = fig.querySelector('.fk-card-plate')?.getBoundingClientRect();
      for (const l of drawn?.lensLabels || []) {
        const under = !!card && [...l.querySelectorAll('.fk-lead')].some((n) => { const b = n.getBoundingClientRect(); return b.left < card.right && b.right > card.left && b.top < card.bottom && b.bottom > card.top; });
        l.classList.toggle('br-under', under);
      }
    },
  });

  // ==================================================================== drawing helpers
  /** The entities' names and glosses. On the phone a gloss is set as wide as its card: the full width for what the cleft
   *  holds (WIDE), whose card takes the key's place; else at least as wide as the name over it. */
  const WIDE = ['abEngager', 'tcrEngager', 'mhc', 'antigen'];
  const getNS = () => {
    const specs = nameSpecs(state, () => drawn?.field?.totalT ?? 42);
    for (const sp of Object.values(specs)) {
      const { gloss } = sp;
      sp.gloss = () => (drawn?.layout !== 'compact' ? gloss() : F.wrap(gloss(), WIDE.includes(sp.kind) ? 44 : Math.max(30, Math.floor(sp.name().length * 1.28))));
    }
    return specs;
  };
  /** on the phone, whether the card of this entity stands under the close-up, in place of the key: the close-up stays whole */
  const inKeysPlace = (rec) => !!drawn?.cardAt && WIDE.includes(rec.kind) && drawn.mg.grp.contains(rec.node);
  /** the open card, finished: its ring broken round the numbered discs it meets, and on the phone its place (inKeysPlace) */
  function fitCard(rec) {
    const layer = fig.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate'), ring = layer?.firstElementChild;
    if (!plate || !ring || ring === plate) return;
    const m = layer.getScreenCTM().inverse(), id = F.uid(layer, 'br'), { L } = drawn;
    const mask = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: L.w, height: L.h });
    el('rect', { x: 0, y: 0, width: L.w, height: L.h, fill: INK.white }, mask);
    for (const n of fig.querySelectorAll('.fk-badge circle')) {
      if (getComputedStyle(n).visibility === 'hidden') continue;
      const b = n.getBoundingClientRect(), c = new DOMPoint(b.left + b.width / 2, b.top + b.height / 2).matrixTransform(m);
      el('circle', { cx: fx(c.x), cy: fx(c.y), r: fx(+n.getAttribute('r') + 2.5), fill: INK.pen }, mask);
    }
    layer.append(mask);
    ring.setAttribute('mask', `url(#${id})`);
    if (!inKeysPlace(rec)) return;
    const { x, y, w, lanes } = drawn.cardAt, words = plate.nextElementSibling, at = (k) => +plate.getAttribute(k);
    words.setAttribute('transform', `translate(${fx(x - at('x'))},${fx(y - at('y'))}) ${words.getAttribute('transform')}`);
    for (const [k, v] of Object.entries({ x, y, width: w })) plate.setAttribute(k, fx(v));
    // its leader rises between the molecules to the ring's near side
    const b = ring.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width / 2;
    const lane = lanes.reduce((p, q) => (Math.abs(q - cx) < Math.abs(p - cx) ? q : p)), d = clamp(lane - cx, -0.82 * r, 0.82 * r);
    const to = ring.tagName === 'circle' ? [cx + d, cy + Math.sqrt(r * r - d * d)] : [clamp(lane, b.x, b.x + b.width), b.y + b.height - (Math.abs(lane - cx) < r - 6 ? 0 : 8)];
    layer.querySelector('.fk-lead')?.remove();
    el('path', { d: polyD([[lane, y], to]), class: 'fk-lead' }, layer);
  }

  /**
   * One cancer cell with its pins, on its free sides only (pinPlan). others: the cluster's other cells. busy: the
   * places [x, y, r] of the cells and drugs that bridge. caps: drugs that hold a pin here and nothing yet at their
   * other end, drawn where that end is clear of every cell and bridge and (open) in the field.
   */
  function drawClusterCell(p, spec, idx, layout, snap, { aliveOverride = null, skipPins = [], others = [], busy = [], open = () => true } = {}) {
    const alive = aliveOverride != null ? aliveOverride : snap.aliveIdx.includes(idx);
    const Z = SIZE[layout];
    const wrap = g(p, { class: 'br-cancer-wrap', 'data-hit': alive ? 'cancer' : 'apoptotic' });
    const cell = F.cancerCell(wrap, {
      x: spec.x, y: spec.y, r: spec.r, seed: spec.seed,
      state: alive ? 'alive' : 'apoptotic',
      mhc: 0, emph: alive ? 'subject' : 'context',
    });
    const NS = getNS();
    names.add(wrap, alive ? NS.cancer : NS.apoptotic);
    if (!alive) return { wrap, cell, alive: false, agPins: [], gp100Pin: null, caps: [] };

    const pinG = g(wrap, { class: 'br-cell-pins' });
    const { ag, mhc } = pinsOf(idx, layout), plan = pinPlan(layout)[idx];
    const clear = (pt, r) => others.every((c) => Math.hypot(pt[0] - c.x, pt[1] - c.y) > c.r + r)
      && busy.every(([bx, by, br]) => Math.hypot(pt[0] - bx, pt[1] - by) > br + r);
    const caps = [];
    const cap = (kind, pin, seat) => {
      const far = polar(seat[0], seat[1], Z[kind], pin.norm);
      const mid = polar(seat[0], seat[1], Z[kind] / 2, pin.norm);
      if (!clear(far, 8) || !clear(mid, 8) || !open(far)) return null;
      const grp = g(pinG);
      drugPin(grp, kind, Z, far, seat);
      caps.push([mid[0], mid[1], Z[kind] / 2]);
      return grp;
    };

    // surface proteins, there whether or not class I is
    const agPins = ag.map((deg, k) => {
      const [x, y, norm] = cell.edge(deg, 0.3);
      if (!plan.ag[k]) return null;
      const pin = { deg, norm, k, cap: null, ...F.antigenPin(pinG, { x, y, ang: norm, len: Z.stalk, r: Z.ag, shape: 'circle' }) };
      const bridged = (k === 2 && skipPins.includes('ag')) || (k === 3 && skipPins.includes('ag2'));
      if (snap.mode === 'antibody' && !bridged && k !== 1 && k !== 4) pin.cap = cap('antibody', pin, pin.tip);
      return pin;
    });

    // class I: none when the tumour has lost it; one molecule in four shows gp100 (told by its plum and by the cut
    // that the matching receptor and tebentafusp close on), the rest the cell's other peptides; on another HLA type, only
    // other peptides (a pale knob each)
    let gp100Pin = null;
    if (snap.class1) {
      mhc.forEach((deg, k) => {
        const [x, y, norm] = cell.edge(deg, 0.3);
        if (!plan.mhc[k]) return;
        if (snap.otherHla) otherHlaPin(pinG, { x, y, ang: norm, len: Z.stalk, r: Z.mhc });
        else if (k !== 1) F.mhcPin(pinG, { x, y, ang: norm, len: Z.stalk, r: Z.mhc, role: 'pep' });
        else {
          const pin = F.keyPin(pinG, { x, y, ang: norm, len: Z.stalk, r: Z.key, shape: 'hook', role: GP100 });
          gp100Pin = { deg, norm, cap: null, ...pin };
          if (snap.mode === 'tcr' && !skipPins.includes('gp100')) gp100Pin.cap = cap('tcr', gp100Pin, pin.head);
        }
      });
    }
    return { wrap, cell, alive: true, agPins, gp100Pin, caps };
  }

  /** a test for a point well inside the field and off its labels */
  const openIn = (box, rects) => ([x, y]) => x > box.x + 4 && x < box.x + box.w - 4 && y > box.y + 6 && y < box.y + box.h - 4
    && !rects.some((k) => x > k.x - 4 && x < k.x + k.w + 4 && y > k.y - 4 && y < k.y + k.h + 4);

  /** the smallest circle (near enough) round circles [x, y, r]: the ring round a close-up's source */
  function ringRound(parts) {
    let x = parts.reduce((a, q) => a + q[0], 0) / parts.length, y = parts.reduce((a, q) => a + q[1], 0) / parts.length;
    const far = () => parts.reduce((b, q) => { const d = Math.hypot(q[0] - x, q[1] - y) + q[2]; return d > b.d ? { d, q } : b; }, { d: 0, q: parts[0] });
    for (let i = 0, k = 0.5; i < 60; i++, k *= 0.92) { const { q } = far(); x += (q[0] - x) * k * 0.4; y += (q[1] - y) * k * 0.4; }
    return { x, y, r: far().d };
  }

  /** The field at rest. of: another field, to draw the same tissue as it was before the drug bridged: every cancer cell
   *  alive, each killer of the bridges at rest in its place, no drug, the patrol where `of` has it. */
  function drawFieldSnapshot(p, { cells, layout, box, keepRects, totalT, helpers, snap, of = null }) {
    if (!of) fieldGround(p, box, cells, layout);
    const grp = g(p, { class: 'br-field' });
    const NS = getNS();
    const compact = layout === 'compact';
    const Z = SIZE[layout];
    const { sub: subR, t: tR } = Z;

    // which pins are bridged on each cell
    const skipByCell = new Map();
    for (const br of snap.bridges) skipByCell.set(br.idx, [...(skipByCell.get(br.idx) || []), br.pin]);
    const open = openIn(box, keepRects);
    const busy = snap.bridges.flatMap((br) => {
      const c = cells[br.idx], pins = pinsOf(br.idx, layout), gp = br.pin === 'gp100';
      const deg = gp ? pins.mhc[1] : pins.ag[br.pin === 'ag2' ? 3 : 2], foot = c.r + Z.stalk + 2 * (gp ? Z.key : Z.ag), L = Z[snap.mode];
      return [[...polar(c.x, c.y, foot + L / 2, deg), L / 2], [...polar(c.x, c.y, foot + L + subR, deg), subR * 1.2]];
    });
    const shown = of ? { ...snap, mode: 'before', aliveIdx: cells.map((_, i) => i) } : snap;
    const drawnCells = cells.map((spec, idx) => drawClusterCell(grp, spec, idx, layout, shown, { skipPins: skipByCell.get(idx) || [], others: cells.filter((c) => c !== spec), busy, open }));

    const engagedZones = drawnCells.flatMap((c) => c.caps.map(([x, y, r]) => [x, y, r + 2]));
    let source = null, matchingPos = null, topBridgedPos = null, floaterPos = null, idleMatch = null;
    const c5 = drawnCells[snap.contactIdx];

    /** the one matching T cell on patrol, away from the contact */
    const matchOnPatrol = () => {
      const [x, y] = compact ? [26, 79] : layout === 'tablet' ? [66, 274] : [72, 424];
      const mw = g(grp, { 'data-hit': 'matchT' });
      const mt = F.killerT(mw, { x, y, r: tR, state: 'resting', granules: false, emph: 'context', seed: 3 });
      matchHalo(mt, { compact, pad: compact ? 3 : 4, idle: true });
      clonePinOn(mw, mt, { ang: -35, r: Z.lock, len: 2.4, emph: 'context' });
      names.add(mw, NS.matchT);
      engagedZones.push([x, y, tR + 12]);
      idleMatch = [x, y];
    };

    /** where a killer with no bridge stands: off the pins of every cancer cell (the ones that die are whole here) and off its fellows */
    const standOff = (x, y) => {
      const near = [...cells.map((c) => [c.x, c.y, c.r + Z.stalk + 2 * Z.ag + 9]), ...of.clear.bys.map((b) => [b.x, b.y, tR + 3])];
      for (let i = 0; i < 40; i++) {
        for (const [nx, ny, nr] of near) {
          const d = Math.hypot(x - nx, y - ny) || 1, lack = nr + subR - d;
          if (lack > 0) { x += ((x - nx) / d) * lack * 0.5; y += ((y - ny) / d) * lack * 0.5; }
        }
      }
      return [x, y];
    };

    if (snap.mode === 'none') {
      const mw = g(grp, { 'data-hit': 'matchT' });
      const pin = c5.gp100Pin, lock = { r: Z.key, len: 2.6 };
      const [ex, ey, norm] = pin ? [...pin.head, pin.norm] : c5.cell.edge(14, 0);
      // seated: the socket closes on gp100's knob; with no class I it hangs open, well off the bare membrane
      const off = lock.len - 0.5 + 2.6 * lock.r + (pin ? 0 : compact ? 11 : 20);
      const drawAt = ([x, y]) => F.killerT(mw, { x, y, r: subR, emph: 'subject', seed: 3, ...(pin ? { state: 'activated', polarity: norm + 180, granules: true } : AT_REST) });
      const probe = drawAt([ex, ey]), front = probe.edge(norm + 180, 0);   // how far its front lies from its middle
      probe.grp.remove();
      const [tx, ty] = polar(ex, ey, off + Math.hypot(front[0] - ex, front[1] - ey), norm);
      const mt = drawAt([tx, ty]);
      matchHalo(mt, { compact, pad: Z.halo });
      clonePinOn(mw, mt, { ang: norm + 180, ...lock, floor: !pin });
      const rimAt = (deg) => mt.edge(deg, Z.halo).slice(0, 2);
      const parts = [[tx, ty, subR + Z.halo + 1.5], ...(pin ? [-40, 0, 40].map((a) => [...rimAt(norm + a), 1.5]) : [])];
      if (pin) {
        const [px, py, pr] = contactPlus(mw, ex, ey, norm, Z, compact);
        parts.push([ex, ey, Z.key * 2], [px, py, pr + 1]);
      } else parts.push([ex, ey, 2]);
      names.add(mw, NS.matchT);
      engagedZones.push([tx, ty, subR + 14]);
      matchingPos = rimAt;
      source = ringRound(parts);
      source.r += 3;
    } else if (snap.bridges.length > 0) {
      snap.bridges.forEach((br) => {
        const dc = drawnCells[br.idx];
        const pin = br.pin === 'gp100' ? dc.gp100Pin : dc.agPins[br.pin === 'ag2' ? 3 : 2];
        if (!dc.alive || !pin) return;
        const seat = br.pin === 'gp100' ? pin.head : pin.tip, norm = pin.norm;
        let [tx, ty] = polar(seat[0], seat[1], Z[snap.mode] + subR * 1.06, norm);
        if (of) [tx, ty] = standOff(tx, ty);
        const kw = g(grp, { 'data-hit': 'cd8' });
        const kt = F.killerT(kw, { x: tx, y: ty, r: subR, emph: 'subject', seed: br.seed, ...(of ? AT_REST : { state: 'activated', polarity: norm + 180, granules: true }) });
        // its own receptor, cut for another peptide, hangs free beside the bridge
        const own = clonePinOn(kw, kt, { ang: norm + 180 + ((layout !== 'desktop' && br.sideBelow) || br.side || 1) * 74, r: Z.lock, len: 2.4, shape: br.key, own: true });
        names.add(kw, NS.cd8);
        const edge = kt.edge(norm + 180, 0);
        if (!of) {
          const bw = g(grp, { 'data-hit': snap.mode === 'antibody' ? 'abEngager' : 'tcrEngager' });
          drugPin(bw, snap.mode, Z, edge, seat);
          names.add(bw, snap.mode === 'antibody' ? NS.abEngager : NS.tcrEngager);
        }
        engagedZones.push([tx, ty, subR * 1.2 + 8], [(edge[0] + seat[0]) / 2, (edge[1] + seat[1]) / 2, 12]);
        engagedZones.push([...own.seat, Z.lock * 1.7 + 2]);
        if (br.idx === 2) topBridgedPos = (deg) => kt.edge(deg, 0).slice(0, 2);
        if (br.primary) {
          source = ringRound([[tx, ty, subR * 1.2], [...polar(tx, ty, subR * 1.36, norm), 1], [...polar(seat[0], seat[1], -9, norm), 2]]);
          source.r += 2;
        }
      });
      matchOnPatrol();
    } else {
      // tebentafusp with nothing to hold: loose among the cells, one of them in the gap that the close-up shows
      const [ex, ey, norm] = c5.cell.edge(UNBOUND_AT, 0);
      const gap = Z.tcr * 1.42;
      const [tx, ty] = polar(ex, ey, subR + gap, norm);
      const pw = g(grp, { 'data-hit': 'cd8' });
      const pt = F.killerT(pw, { x: tx, y: ty, r: subR, emph: 'subject', seed: 21, ...AT_REST });
      clonePinOn(pw, pt, { ang: norm + 180 + 74, r: Z.lock, len: 2.4, shape: 'finger', own: true });
      names.add(pw, NS.cd8);
      engagedZones.push([tx, ty, subR + 10]);
      const inGap = polar(ex, ey, gap * 0.64, norm);
      source = ringRound([[tx, ty, subR + 1], [ex, ey, 6]]);
      source.r += 2;
      const floaters = [
        [...inGap, norm - 82],
        ...(compact ? [[252, 112, -34], [262, 226, 64], [40, 196, -120]]
          : layout === 'tablet' ? [[352, 130, -28], [378, 296, 48], [92, 132, -112]]
            : [[362, 160, -32], [354, 400, 52], [104, 176, -112], [220, 440, 76]]),
      ];
      floaterPos = polar(floaters[1][0], floaters[1][1], Z.tcr * 0.54, floaters[1][2]);
      for (const [x, y, ang] of floaters) {
        const fw = g(grp, { 'data-hit': 'tcrEngager' });
        const L = Z.tcr * 0.92, a = polar(x, y, L * 0.58, ang), b = polar(x, y, -L * 0.42, ang);
        drugPin(fw, 'tcr', Z, a, b, true);
        names.add(fw, NS.tcrEngager);
        engagedZones.push([x, y, L * 0.6 + 2]);
      }
      matchOnPatrol();
    }

    // T cells on patrol: quiet beside the contact, fainter toward the field's edge; no two alike
    const cx = cells.reduce((a, c) => a + c.x, 0) / cells.length, cy = cells.reduce((a, c) => a + c.y, 0) / cells.length;
    const used = snap.mode === 'none' ? 1 : (snap.bridges.length || 1) + 1;
    const minDist = 2 * tR + (compact ? 3 : 4), reach = Math.max(15, Z.stalk + 2.3 * Z.key + 3.5);
    const spots = of ? of.clear.bys : placeBystanders({
      count: Math.max(0, totalT - used), helpers, box, cells,
      keepCircles: [...engagedZones, [source.x, source.y, source.r]],
      keepRects, minDist, r: tR, reach,
      seed: (compact ? 409 : layout === 'tablet' ? 613 : 904) + (state.seed - 1) * 97,
    });
    const bgG = g(grp, { class: 'br-bystanders' });
    const bys = spots.map((b, i) => {
      const emph = Math.hypot(b.x - cx, b.y - cy) < (compact ? 104 : layout === 'tablet' ? 148 : 186) ? 'context' : 'faint';
      const bw = g(bgG, { 'data-hit': b.kind });
      const o = { x: b.x, y: b.y, r: tR * [0.92, 1, 1.07][i % 3], seed: 1 + ((i * 5) % 7), state: 'resting', emph };
      if (b.kind === 'cd4') F.helperT(bw, o); else F.killerT(bw, { ...o, granules: false });
      names.add(bw, b.kind === 'cd4' ? NS.cd4 : NS.cd8);
      return { kind: b.kind, x: b.x, y: b.y, x0: b.x, y0: b.y, grp: bw };
    });
    // what clearZoomLines() needs to move a bystander off the close-up's zoom lines
    const clear = { bys, tR, box, keepRects, cells, zones: engagedZones, minDist, reach };

    return { grp, drawnCells, source, matchingPos, topBridgedPos, floaterPos, idleMatch, box, keepRects, tR, subR, totalT, helpers, clear };
  }

  /**
   * The close-up's zoom lines, the field labels' leaders (segs: [[a, b], ...]) and the source ring must not run through a bystander:
   * each one they cross moves to the nearest clear spot (off the lines and ring, clear of cells, labels,
   * the engaged contacts and the other bystanders, inside the field). No cell is removed.
   */
  function clearZoomLines(field, segs, ring) {
    const C = field?.clear;
    if (!C) return;
    const { bys, tR, box } = C;
    const need = tR + 5;
    const segDist = (x, y, [a, b]) => {
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy);
    };
    const onLine = (x, y) => segs.some((s) => segDist(x, y, s) < need)
      || (ring && Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.r) < need);
    const blocked = (x, y, self, apart) => {
      if (x < box.x + tR || x > box.x + box.w - tR || y < box.y + tR || y > box.y + box.h - tR) return true;
      if (onLine(x, y) || (ring && Math.hypot(x - ring.x, y - ring.y) < ring.r)) return true;
      if (C.cells.some((c) => Math.hypot(x - c.x, y - c.y) < c.r + tR + C.reach)) return true;
      if (C.zones.some(([zx, zy, zr]) => Math.hypot(x - zx, y - zy) < zr + tR - 3)) return true;
      if (C.keepRects.some((k) => x > k.x - tR - 2 && x < k.x + k.w + tR + 2 && y > k.y - tR - 2 && y < k.y + k.h + tR + 2)) return true;
      return bys.some((o) => o !== self && Math.hypot(x - o.x, y - o.y) < C.minDist * apart);
    };
    for (const b of bys) {
      if (!onLine(b.x, b.y)) continue;
      let to = null;
      for (const apart of [0.92, 0.8]) {   // clear of its fellows; where there is no such place, close against one
        for (let d = 3; d <= 80 && !to; d += 1.5) {
          for (let k = 0; k < 24; k++) {
            const x = b.x + Math.cos(k * 15 * D2R) * d, y = b.y + Math.sin(k * 15 * D2R) * d;
            if (!blocked(x, y, b, apart)) { to = [x, y]; break; }
          }
        }
      }
      if (!to) continue;
      b.x = to[0]; b.y = to[1];
      b.grp.setAttribute('transform', `translate(${fx(b.x - b.x0)},${fx(b.y - b.y0)})`);
    }
  }

  // ==================================================================== the close-up, at molecular scale
  /** Draws the contact into a lens or a window centred on (0, 0). R: a lens's radius; halfW, halfH: a window's; drop: how far
   *  under its middle the cleft lies, to leave the T cell room for an open granule. What the returned places are in: a
   *  frame about the middle of the cleft. */
  function drawSynapseContent(inner, { s, R = null, halfW = R, halfH = R, drop, layout, snap }) {
    const NS = getNS();
    const compact = layout === 'compact', desk = layout === 'desktop';
    inner = g(inner, { transform: `translate(0,${drop})` });
    const G = F.contactGround(inner, {
      box: [-halfW, -halfH - drop, halfW, halfH - drop], y: 0, s, over: 2, ...(R ? { round: R } : {}),
      top: { entity: 'cd8', emph: 'context' }, bottom: { entity: 'cancer', emph: 'context' },
    });
    const { yTf, yBf } = G;
    const inside = yTf - SYN.th * s;                    // the inner face of the T cell's membrane
    const bound = snap.signalOn;
    const xMhc = PLACE.mhc * s, xAg = PLACE.ag * s, xTcr = snap.mode === 'none' ? xMhc : PLACE.tcr * s;
    const sacG = g(null, { 'data-hit': 'signal' });     // the open granule, over the T cell's membrane and under its molecules
    G.top.grp.after(sacG);

    // on the cancer cell, the same places in every state; class I that is lost leaves its dashed outline
    const mhcW = g(inner, { 'data-hit': 'mhc' });
    const o = { x: xMhc, y: yBf, s, dir: -1 };
    const held = { ...o, labels: false, peptide: 'self', ...(snap.otherHla ? { allele: 'other', form: 'self3', peptideRole: OTHER_PEPTIDE } : { form: 'self1', peptideRole: GP100 }) };
    const mhcObj = snap.class1 ? F.mhc1(mhcW, { ...held, emph: snap.mode === 'antibody' ? 'context' : 'subject' }) : F.mhc1(mhcW, { ...o, absent: true });
    if (snap.class1 && snap.mode === 'antibody') {   // the molecule stands back; its peptide keeps its colour
      const spare = g(mhcW);
      mhcObj.pep.replaceWith(F.mhc1(spare, held).pep);
      spare.remove();
    }
    if (snap.class1) names.add(mhcW, NS.mhc);
    const agW = g(inner, { 'data-hit': 'antigen' });
    const agObj = F.antigen(agW, { x: xAg, y: yBf, s, dir: -1, shape: 'circle', labels: false, emph: snap.mode === 'antibody' ? 'subject' : 'context' });
    names.add(agW, NS.antigen);

    // on the T cell: its receptor, and the CD3 that a drug takes hold of
    const tcrObj = receptorComplex(inner, {
      x: xTcr, y: yTf, s, own: snap.mode !== 'none',
      lit: snap.mode === 'antibody' ? 'right' : snap.mode === 'tcr' && bound ? 'left' : null,
    });
    names.add(tcrObj.outer, NS.tcr);
    names.add(tcrObj.cd3, NS.cd3);
    if (tcrObj.lit) names.add(tcrObj.lit, NS.cd3);

    // what lies in the cleft
    const bridgeG = g(inner, { class: 'br-syn-bridge' });
    let drugRim = null, drugG = null;
    if (snap.mode !== 'none') {
      const K = DRUG[snap.mode], pose = poseAt(bound ? K.at : K.loose, s);
      drugG = g(bridgeG, { 'data-hit': snap.mode === 'antibody' ? 'abEngager' : 'tcrEngager', transform: `translate(${fx(pose.x)},${fx(pose.y)})${pose.r ? ` rotate(${fx(pose.r)})` : ''}` });
      drugRim = pointIn(pose, drugPiece(drugG, snap.mode, s).rim);
      names.add(drugG, snap.mode === 'antibody' ? NS.abEngager : NS.tcrEngager);
    }

    // inside the T cell: the signal at the ends of the receptor's zeta tails, on or off, and with it the open granule on
    // the side that the drug leaves free
    const onG = g(inner, { class: 'br-syn-signal', 'data-hit': 'signal' }), offG = g(inner, { class: 'br-syn-signal', 'data-hit': 'signal' });
    const chipR = desk ? 10.6 : 8, chipX = xTcr, yChip = inside - (desk ? 1.3 * s + chipR + 2 : chipR + 1.5);
    el('circle', { cx: fx(chipX), cy: fx(yChip), r: chipR, fill: tone('cd8').wash }, offG);
    F.chip(offG, { x: chipX, y: yChip, r: chipR, sign: 1, state: 'off' });
    names.add(offG, NS.noSignal);
    let sac = null;
    if (bound) {
      F.chip(onG, { x: chipX, y: yChip, r: chipR, sign: 1, state: 'on' });
      names.add(onG, NS.signal);
      // keep: the whole membrane lies under it, for when the drug is out and the granule is not there. It is what the
      // bridge brings about, so it is a step quieter than the bridge
      sac = F.fusedGranule(sacG, { band: G.top, keep: true, emph: 0.62, x: (snap.mode === 'antibody' ? -10.1 : 11.8) * s, rx: 2.4 * s, ry: 1.5 * s, neck: 0, held: 6, s: 0.22 * s, run: (snap.mode === 'antibody' ? 7 : 7.6) * s, spread: 1.6 * s });
      names.add(sac.inside, NS.signal);
    }

    const agRim = [xAg + 1.34 * s, yBf - 3.5 * s];
    const syn = { s, yTf, yBf, inside, yChip, xMhc, xAg, xTcr, chipX, chipR, mhcObj, agObj, tcrObj, bridgeG, drugG, drugRim, agRim, sac, whenOn: [onG, sacG], whenOff: [offG] };
    /** the signal, and all that holds only while the drug does (whenOn), or only while it does not (whenOff) */
    syn.setOn = (on) => {
      for (const n of syn.whenOn) n.setAttribute('visibility', on ? 'visible' : 'hidden');
      for (const n of syn.whenOff) n.setAttribute('visibility', on ? 'hidden' : 'visible');
      tcrObj.lit?.setAttribute('visibility', on ? 'visible' : 'hidden');
    };
    return syn;
  }

  /** The signal's name beside its chip, on the side the granule leaves free, for the signal on and off. The words stand in the
   *  T cell's cytoplasm. map: from the close-up's frame to the stage */
  function signalLabels(parent, map, syn, snap, { desk = false } = {}) {
    const left = snap.mode === 'tcr', [x, y] = map(syn.chipX + (left ? -1 : 1) * (syn.chipR + (desk ? 9 : 6) + (left ? 5 : 0)), syn.yChip);   // the receptor's tails curl out to the left
    const at = { x, y: y + 4.5, anchor: left ? 'end' : null };
    const say = (bound) => (desk
      ? F.label(parent, { ...at, y: y - (bound && snap.mode !== 'none' ? 21 : 6), name: bound ? 'Kill signal (+)' : 'No kill signal',
        gloss: bound ? [...(snap.mode === 'none' ? [] : ['via CD3; bypasses TCR']), 'a granule opens'] : [snap.mode === 'none' ? 'no binding' : 'no bridge formed'],
        fill: bound ? ROLE.go.text : INK.type2 }).grp
      : F.text(parent, at.x, at.y, bound ? 'Kill signal (+)' : 'No kill signal', 'fk-gloss', { anchor: at.anchor, fill: bound ? ROLE.go.text : INK.type2 }));
    if (snap.signalOn) syn.whenOn.push(say(true));
    if (!snap.signalOn || snap.mode !== 'none') syn.whenOff.push(say(false));
    syn.setOn(snap.signalOn);
  }

  /** perforin and granzymes, each named beside one of those that have left the granule, on the side away from the bridge */
  function looseLabels(parent, map, syn, snap) {
    const items = syn.sac?.loose?.items || [], left = snap.mode === 'antibody', xs = items.map((q) => q.x), x = (left ? Math.min(...xs) : Math.max(...xs)) + (left ? -1 : 1) * 1.5 * syn.s;
    for (const [kind, name] of [['pf', 'perforin'], ['gz', 'granzymes']]) {
      const q = items.filter((o) => o.kind === kind).pop();
      if (q) syn.whenOn.push(F.text(parent, ...map(x, q.y + 4), name, 'fk-gloss', { anchor: left ? 'end' : 'start', fill: ROLE.pay.text }));
    }
  }

  /** the headline, in one or two lines → set(lines) */
  function headline(root, x, y, ls) {
    const grp = g(root);
    const set = (to) => { grp.replaceChildren(); F.lines(grp, x, y, to, 'fk-head', { lh: 19, fill: INK.type }); plumNames(grp); };
    set(ls);
    return { grp, set };
  }

  /** The field and its labels, and (before(), drawn when it is first asked for) the same tissue before the drug bridged.
   *  sides: the labels' places, as fieldLabels() takes them → { field, labs, leads, before, after }: before and after are the groups to show and hide */
  function fieldWithLabels(root, opts, sides) {
    const host = g(root), field = drawFieldSnapshot(host, opts);
    const layer = g(root, { class: 'br-labels', style: 'pointer-events:none' }), labs = g(layer);
    const leads = fieldLabels(labs, field, opts.snap, sides);
    let old = null;
    const before = () => {
      if (old) return old;
      const f = drawFieldSnapshot(host, { ...opts, of: field }), l = g(layer);
      const more = fieldLabels(l, f, opts.snap, { ...sides, before: true });
      clearZoomLines(f, more, null);
      old = [f.grp, l];
      names.sync();
      return old;
    };
    return { field, labs, leads, before, after: [field.grp, labs] };
  }

  // ==================================================================== the count: eight cells, the destroyed ones first
  function drawReadout(root, { x, y, layout, count }) {
    const grp = g(root, { class: 'br-readout', 'data-hit': 'readout' });
    const isDesk = layout === 'desktop';
    F.caps(grp, x, y, 'Cancer cells destroyed', { fill: INK.type2 });
    const numY = y + (isDesk ? 44 : 32);
    const numT = F.text(grp, x, numY, String(count), isDesk ? 'fk-read fk-num' : 'fk-head fk-num', { fill: INK.type });
    if (!isDesk) numT.style.fontSize = '26px';
    const ofT = F.text(grp, x, numY, 'of 8', 'fk-name', { fill: INK.type2 });

    // Filled: the cells destroyed, which the heading counts, each a small dying cell; open: those still alive.
    const r = isDesk ? 11 : layout === 'tablet' ? 9 : 9.4, step = isDesk ? 28 : layout === 'tablet' ? 22 : 24;
    const tx = x + (isDesk ? 122 : layout === 'tablet' ? 98 : 104) + r, ty = numY - (isDesk ? 14 : 9);
    const marks = g(grp, { class: 'br-tally' });
    const paint = (k) => {
      marks.replaceChildren();
      for (let i = 0; i < 8; i++) {
        const cx = tx + i * step;
        if (i < k) F.dyingCell(marks, { x: cx, y: ty, r: r * 1.12, entity: 'cancer', seed: 3 + i * 4, bodies: 0, dL: -0.14, emph: 'subject' });
        else el('circle', { cx: fx(cx), cy: fx(ty), r: fx(r * 0.86), fill: 'none', stroke: mix(tone('cancer', 'context').line, INK.plate, 0.3), 'stroke-width': 1.2 }, marks);
      }
    };
    const setCount = (n) => {
      const k = clamp(Math.round(n), 0, 8);
      numT.textContent = String(k);
      ofT.setAttribute('x', fx(x + (numT.getBBox().width || 22) + 7));
      paint(k);
    };
    setCount(count);
    names.add(grp, getNS().readout);
    return { grp, numT, ofT, setCount };
  }

  // ==================================================================== the reader's own drug, under the close-up
  /** The tray: the reader's own drug, or its empty outline while it is out. (x, y): the left end and the middle of the row;
   *  right: where its text must end */
  function drawBench(root, { x, y, s, right, snap }) {
    if (snap.mode === 'none') return null;
    const grp = g(root, { class: 'br-bench' });
    const w = DRUG.tcr.w * s, home = [x + w / 2, y], lx = x + w + 14;   // both drugs' names start at one place
    const ghost = g(grp, { transform: `translate(${fx(home[0])},${fx(home[1])})` });
    drugGhost(ghost, snap.mode, s);
    F.text(grp, lx, y - 9, snap.mode === 'antibody' ? 'Your antibody engager' : 'Your tebentafusp', 'fk-name', { fill: ROLE.drug.text });
    const promptEl = g(grp);
    /** the line under the name, broken where it is long; or its lines */
    const setPrompt = (str, color = INK.type2) => {
      promptEl.replaceChildren();
      let ls = str;
      if (!Array.isArray(str)) {   // as few lines as it takes, near to equal
        let k = Math.min(34, Math.floor((right - lx) / 5.7));
        ls = F.wrap(str, k);
        while (ls.length > 1 && F.wrap(str, k - 1).length === ls.length) ls = F.wrap(str, --k);
      }
      F.lines(promptEl, lx, y + 9, ls, 'fk-gloss', { lh: 16, fill: color });
    };
    const h = DRUG[snap.mode].h * s + 8;
    const pad = el('rect', { x: fx(x - 4), y: fx(y - h / 2), width: fx(right - x + 4), height: fx(h), fill: 'transparent', style: 'cursor: pointer;' }, grp);
    return { grp, ghost, pad, home, s, lx, y, setPrompt };
  }

  /** the field's labels: its cancer cells, the T cells or the drug that the state is about (left, right: their places; the
   *  phone has room for neither), and under the one matching T cell, where an engager does without it, why it is ringed
   *  (`idle`: the words' left end; chars: how many to a line) → their leaders, each [start, end] */
  function fieldLabels(layer, field, snap, { left = null, right, idle = 0, chars = 16, anchor = null, before = false }) {
    if (field.idleMatch) {
      const why = !snap.class1 || snap.otherHla ? 'nothing to\u00A0bind' : before ? `1\u00A0of\u00A0${field.totalT} here` : 'not needed', small = !left;
      F.lines(g(layer, { class: 'br-idle' }), idle, field.idleMatch[1] + (small ? 25 : 32), F.wrap(`Matching T\u00A0cell: ${why}`, chars), 'fk-gloss', { lh: small ? 13.5 : 15, fill: INK.type2 });
    }
    if (!left) return [];
    const c0 = field.drawnCells[0];
    const alive = c0.alive;
    const out = [[layer, {
      ...left,
      name: alive ? 'Cancer cells' : 'Apoptotic cells',
      gloss: !alive ? 'shrink and fragment'
        : !snap.class1 ? 'MHC class I lost'
          : snap.otherHla ? 'other HLA type' : 'display MHC class I',
      fill: tone('cancer', 'subject').text,
      to: c0.cell.edge(-118, -1).slice(0, 2),
    }]];
    const rimOf = (rim) => rim(anchor === 'end' ? -28 : -82);
    const base = { ...right, anchor };
    if (snap.mode === 'none') out.push([layer, { ...base, name: 'Matching T cell', gloss: `1 of ${field.totalT} here`, fill: tone('cd8', 'subject').text, to: rimOf(field.matchingPos) }]);
    else if (field.topBridgedPos) out.push([layer, { ...base, name: 'Ordinary T cells', gloss: before ? 'not yet bridged' : 'bridged via CD3', fill: tone('cd8', 'subject').text, to: rimOf(field.topBridgedPos) }]);
    else if (field.floaterPos) out.push([layer, { ...base, name: 'Unbound tebentafusp', gloss: snap.otherHla ? 'cannot bind other HLA' : 'no MHC class I', fill: ROLE.drug.text, to: field.floaterPos }]);
    return F.labels(out).flatMap((l) => l.leaders.map(({ path }) => {
      const v = path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      return [v.slice(0, 2), v.slice(-2)];
    }));
  }

  // ==================================================================== DESKTOP (1152 × 680)
  function drawDesktop(root, L, snap) {
    F.caps(root, 28, 30, 'Tissue field', { fill: INK.type2 });
    F.caps(root, L.w - 24, 28, 'Not to scale', { anchor: 'end', fill: INK.type2 });
    F.caps(root, L.w - 24, 44, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    const head = headline(root, 28, 55, [snap.headline]);

    const lcx = 768, lcy = 300, lr = 236, molS = 11, drop = 34, lx = lcx - lr - 8;   // lx: where the labels left of the lens end
    const FL = fieldWithLabels(root, {
      cells: CLUSTERS.desktop,
      layout: 'desktop',
      box: { x: 28, y: 70, w: 486, h: 446 },
      keepRects: [
        { x: 16, y: 12, w: 440, h: 54 },
        { x: 24, y: 72, w: 140, h: 52 },
        { x: 354, y: 72, w: 154, h: 50 },
        ...(snap.mode === 'none' ? [{ x: 348, y: 122, w: 14, h: 182 }] : []),
        ...(snap.mode === 'antibody' ? [] : [{ x: 404, y: 280, w: 124, h: 60 }]),
        { x: 416, y: 340, w: 112, h: snap.otherHla ? 62 : 46 },
        ...(snap.mode === 'none' ? [] : [{ x: 34, y: 445, w: 88, h: 30 }]),
        { x: 16, y: 520, w: 470, h: 156 },
      ],
      totalT: 42,
      helpers: 6,
      snap,
    }, { left: { x: 34, y: 96 }, right: { x: 362, y: 96 }, idle: 34 });
    const { field } = FL;

    const lp = F.loupe(root, { cx: lcx, cy: lcy, r: lr, from: field.source, k: 1, layout: 'desktop' });
    clearZoomLines(field, [...linesOf(lp.source), ...FL.leads], field.source);
    const syn = drawSynapseContent(lp.inner, { s: molS, R: lr, drop, layout: 'desktop', snap });
    const map = (x, y) => lp.map(x, y + drop);
    const nm = ([x, y]) => map(x * molS, (y - SYN.gap / 2) * molS);   // a place in nm (PLACE's frame) on the stage

    const nameX = snap.mode === 'antibody' ? 46 : snap.mode === 'tcr' ? -34 : -26;
    F.caps(lp.labels, lcx + nameX, lcy - lr + 40, snap.mode === 'none' ? 'Matching T cell' : 'Ordinary T cell', { anchor: 'middle', fill: tone('cd8', 'subject').text });
    F.caps(lp.labels, lcx, lcy + lr - 20, 'Cancer cell', { anchor: 'middle', fill: tone('cancer', 'subject').text });

    // Labels keep their places from state to state: what holds class I (tebentafusp, the matching receptor) and class I
    // itself left of the lens, each level with what it names; CD3, the antibody engager and the surface protein right of it; the signal beside its chip;
    // the T cell's own receptor under its loops.
    const loupeLabs = g(lp.labels, { class: 'br-labels', style: 'pointer-events:none' });
    const rx = lcx + lr + 12, muted = INK.type2;
    looseLabels(loupeLabs, map, syn, snap);
    signalLabels(loupeLabs, map, syn, snap, { desk: true });
    const labs = [
      { x: rx, y: 392, name: 'Surface protein',
        gloss: snap.mode !== 'antibody' ? 'untouched' : snap.class1 ? 'engager target' : 'still present',
        fill: ROLE.antigen.text, to: map(...syn.agRim) },
    ];
    if (snap.mode === 'none') {
      const [tx, ty] = nm([PLACE.mhc - 1.9, 6.9]);
      labs.push({ x: lx, y: ty + 4, anchor: 'end', from: [lx + 5, ty], name: 'Matching TCR', gloss: snap.class1 ? 'binds tumor peptide' : 'faces bare membrane', fill: ROLE.ink.text, to: [tx, ty] });
    } else {
      F.label(loupeLabs, { x: lcx + PLACE.tcr * molS, y: nm([0, 12.9])[1], anchor: 'middle', name: 'Own TCR', gloss: 'does not match', fill: muted });
    }
    if (snap.mode === 'antibody') {
      labs.push(
        { x: rx, y: 222, name: 'CD3', gloss: 'on every T cell', fill: ROLE.ink.text, to: nm([PLACE.tcr + 3.95, 2.8]) },   // its leader passes over a drug held at the site
        { x: rx, y: 312, name: 'Antibody engager', gloss: 'two binding ends', fill: ROLE.drug.text, to: map(...syn.drugRim), whileHeld: true },
      );
    } else if (snap.mode === 'tcr') {
      const [tx, ty] = map(...syn.drugRim);
      if (snap.signalOn) {
        const [cx, cy] = nm([PLACE.tcr - 6.6, 1.85]);
        labs.push({ x: cx, y: cy + 4, anchor: 'end', from: [cx + 4, cy], name: 'CD3', fill: ROLE.ink.text, to: nm([PLACE.tcr - 4.75, 3.05]), whileHeld: true });
      }
      labs.push({ x: lx, y: ty + 4, anchor: 'end', from: [lx + 5, ty], name: 'Tebentafusp', gloss: snap.signalOn ? 'TCR end + anti-CD3' : 'cannot bind here', fill: ROLE.drug.text, to: [tx, ty], whileHeld: true });
    }
    const teb = snap.mode === 'tcr', [mx, my] = nm(snap.class1 ? [PLACE.mhc - 2.05, 11.9] : [PLACE.mhc - 2.6, 12]), my0 = snap.mode === 'antibody' ? 354 : 364;
    labs.push({ x: lx, y: my0, anchor: 'end', from: [lx + 5, my0 - 4], to: [mx, my],
      name: !snap.class1 ? 'No MHC class I' : !teb ? 'MHC class I' : snap.otherHla ? 'Other HLA' : 'HLA-A*02:01',
      gloss: !snap.class1 ? 'lost' : !teb ? (snap.mode === 'none' ? 'tumor peptide' : 'ignored') : snap.otherHla ? ['displays other', 'peptides'] : 'displays gp100',
      fill: snap.class1 ? MHC_TEXT : muted });
    const made = F.labels(labs.map((o) => [loupeLabs, o]));
    plumNames(loupeLabs);
    // what the drug's label says holds only while the drug is in place: a try hides it
    syn.whenOn.push(...made.filter((_, i) => labs[i].whileHeld && snap.signalOn).map((l) => l.grp));
    syn.whenLoose = made.filter((_, i) => labs[i].whileHeld && !snap.signalOn).map((l) => l.grp);

    const readout = drawReadout(root, { x: 28, y: 566, layout: 'desktop', count: snap.destroyed });
    const bench = drawBench(root, { x: 580, y: 612, s: molS, right: 906, snap });

    return {
      layout: 'desktop', L, field, FL, lp, syn, readout, bench, head,
      headLines: [snap.headline], synOrigin: [lcx, lcy + drop], molS, sourceG: lp.source.grp,
      messageAt: [lcx, lcy + lr + 19, 'middle'],
      lensLabels: loupeLabs.querySelectorAll('.fk-label'),
      keepOut: [head.grp, readout.grp],
    };
  }

  /** the two lines from a close-up's source to its window, as [[a, b], [a, b]] */
  function linesOf(source) {
    return source.lines.map((ln) => { const v = (k) => +ln.getAttribute(k); return [[v('x1'), v('y1')], [v('x2'), v('y2')]]; });
  }

  // ==================================================================== TABLET (600 × 760)
  function drawTablet(root, L, snap) {
    F.caps(root, 18, 24, 'Tissue field', { fill: INK.type2 });
    F.caps(root, L.w - 18, 22, 'Not to scale', { anchor: 'end', fill: INK.type2 });
    F.caps(root, L.w - 18, 37, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    const head = headline(root, 18, 50, [snap.headline]);

    const FL = fieldWithLabels(root, {
      cells: CLUSTERS.tablet,
      layout: 'tablet',
      box: { x: 18, y: 66, w: 564, h: 268 },
      keepRects: [
        { x: 10, y: 62, w: 144, h: 48 },
        { x: 404, y: 62, w: 186, h: 52 },
        ...(snap.mode === 'none' ? [] : [{ x: 24, y: 295, w: 88, h: 30 }]),
      ],
      totalT: 34,
      helpers: 5,
      snap,
    }, { left: { x: 18, y: 86 }, right: { x: 580, y: 86 }, idle: 24, anchor: 'end' });
    const { field } = FL;

    // The lens stands under the contact, on the right, so that its two lines run down over open ground;
    // the key to its numbers on the left.
    const lcx = 430, lcy = 496, lr = 150, molS = 7, drop = 24;
    const lp = F.loupe(root, { cx: lcx, cy: lcy, r: lr, from: field.source, k: 1, layout: 'tablet' });
    clearZoomLines(field, [...linesOf(lp.source), ...FL.leads], field.source);
    const syn = drawSynapseContent(lp.inner, { s: molS, R: lr, drop, layout: 'tablet', snap });
    const map = (x, y) => lp.map(x, y + drop);

    [snap.mode === 'none' ? 'Matching' : 'Ordinary', 'T cell'].forEach((w, i) => F.caps(lp.labels, lcx + (snap.mode === 'antibody' ? 36 : -22), lcy - lr + 34 + 14 * i, w, { anchor: 'middle', fill: tone('cd8', 'subject').text }));
    F.caps(lp.labels, lcx, lcy + lr - 15, 'Cancer cell', { anchor: 'middle', fill: tone('cancer', 'subject').text });
    signalLabels(lp.labels, map, syn, snap);

    placeBadges(lp.labels, map, syn, snap, molS, 'tablet');
    const keyG = g(root), setKey = (loose) => keyInto(keyG, 18, 392, keyItems(snap, 'tablet', loose), { chars: 38, gap: 12 });
    setKey(!snap.signalOn);

    const readout = drawReadout(root, { x: 18, y: 672, layout: 'tablet', count: snap.destroyed });
    const bench = drawBench(root, { x: 318, y: 704, s: molS, right: L.w - 14, snap });

    return {
      layout: 'tablet', L, field, FL, lp, syn, readout, bench, head, setKey,
      headLines: [snap.headline], synOrigin: [lcx, lcy + drop], molS, sourceG: lp.source.grp,
      messageAt: [lcx, lcy + lr + 18, 'middle'],
      keepOut: [head.grp, readout.grp],
    };
  }

  // ==================================================================== COMPACT / PHONE (328 × 800)
  function drawCompact(root, L, snap) {
    F.caps(root, 14, 18, 'Tissue', { fill: INK.type2 });
    F.caps(root, L.w - 14, 18, 'Not to scale', { anchor: 'end', fill: INK.type2 });
    F.caps(root, L.w - 14, 32, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    const head = headline(root, 14, 39, snap.headlineCompact);

    const FL = fieldWithLabels(root, {
      cells: CLUSTERS.compact,
      layout: 'compact',
      box: { x: 10, y: 66, w: 308, h: 178 },
      keepRects: snap.mode === 'none' ? [] : [{ x: 8, y: 94, w: 68, h: 54 }],
      totalT: 22,
      helpers: 4,
      snap,
    }, { idle: 14, chars: 9 });
    const { field } = FL;

    // The window lies under the field: its two lines leave the source's ring below, toward its upper corners, over
    // open ground.
    const mgX = 14, mgY = 258, mgW = 300, mgH = 268, molS = 6.9, drop = 25;
    const { x: sx, y: sy, r: sr } = field.source;
    const zoom = [[polar(sx, sy, sr, 128), [mgX, mgY]], [polar(sx, sy, sr, 52), [mgX + mgW, mgY]]];
    const { grp: sourceG } = F.sourceRing(root, { x: sx, y: sy, r: sr });
    for (const [a, b] of zoom) el('line', { x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), stroke: F.INK2, 'stroke-width': 0.75 }, sourceG);
    clearZoomLines(field, zoom, field.source);
    const mg = F.magnifier(root, { x: mgX, y: mgY, w: mgW, h: mgH });
    const cx = mgX + mgW / 2, cy = mgY + mgH / 2;
    const synWrap = g(mg.inner, { transform: `translate(${fx(cx)},${fx(cy)})` });
    const syn = drawSynapseContent(synWrap, { s: molS, halfW: mgW / 2, halfH: mgH / 2, drop, layout: 'compact', snap });
    const map = (lx, ly) => [cx + lx, cy + drop + ly];

    // the T cell's name on the side away from its granule
    const right = snap.mode === 'antibody';
    F.caps(root, right ? mgX + mgW - 8 : mgX + 8, mgY + 17, snap.mode === 'none' ? 'Matching T cell' : 'Ordinary T cell', { anchor: right ? 'end' : 'start', fill: tone('cd8', 'subject').text });
    F.caps(root, mgX + 8, mgY + mgH - 6, 'Cancer cell', { fill: tone('cancer', 'subject').text });
    signalLabels(root, map, syn, snap);
    // (the antibody engager's key has no number for it; in the other states the key names it, or its outline)
    if (snap.mode === 'antibody') {
      const ex = map(syn.xMhc - 3.4 * molS, 0)[0], ey = map(0, 3.6 * molS)[1], put = (x, y, ls, fill) => F.lines(root, x, y, ls, 'fk-gloss', { anchor: 'end', lh: 15, fill });
      if (snap.class1) { put(ex - 5, ey - 8.5, ['MHC', 'class I'], MHC_TEXT); put(ex - 5, ey + 21.5, ['ignored'], INK.type2); } else put(ex, ey, ['No MHC', 'class I'], INK.type2);
    }

    // (tebentafusp's key has no number for it)
    if (snap.mode === 'tcr') { const [ax, ay] = map(...syn.agRim); F.lines(root, ax + 5, ay - 3, ['Surface', 'protein'], 'fk-gloss', { lh: 14, fill: ROLE.antigen.text }); }

    placeBadges(root, map, syn, snap, molS, 'compact');
    const keyG = g(root), setKey = (loose) => keyInto(keyG, 14, mgY + mgH + 20, keyItems(snap, 'compact', loose), { chars: 42, gap: snap.mode === 'none' ? 11 : 4 });
    const afterKey = setKey(!snap.signalOn);

    // with no drug there is no tray, and the count stands in the middle of the room
    const readoutY = snap.mode === 'none' ? (afterKey + L.h) / 2 - 24 : afterKey + 6;
    const readout = drawReadout(root, { x: 14, y: readoutY, layout: 'compact', count: snap.destroyed });
    const bench = drawBench(root, { x: 14, y: readoutY + 72, s: molS, right: L.w - 8, snap });

    return {
      layout: 'compact', L, field, FL, mg, syn, readout, bench, head, keyG, setKey,
      cardAt: { x: mgX, y: mgY + mgH + 7, w: mgW, lanes: [-3.5, 6].map((v) => map(v * molS, 0)[0]) },
      headLines: snap.headlineCompact, synOrigin: [cx, cy + drop], molS, sourceG,
      messageAt: [mgX + mgW - 8, mgY + mgH - 6, 'end'],
      keepOut: [head.grp, readout.grp],
    };
  }

  // Numbered discs beside the close-up's molecules, in open cleft, and the key's items, for tablet and phone. One number
  // for one molecule in all states of a mode; the tablet, with more room, names a fourth.
  const BADGE = { antibody: [12.6, 6.2], tcr: [-15, 6.4], loose: [-19.1, 4.7], mhc: [-14.9, 13.6], ag: [16.3, 13.6], own: [PLACE.tcr, 12.8], match: [-5.4, 8.7] };
  function placeBadges(parent, map, syn, snap, molS, layout) {
    const r = layout === 'compact' ? 8.5 : 9, more = layout === 'tablet';
    const put = (n, at, fill) => { const [bx, by] = map(at[0] * molS, (at[1] - SYN.gap / 2) * molS); return F.badge(parent, bx, by, n, { fill, r }); };
    const mhcFill = snap.class1 ? MHC_TEXT : INK.type2;
    if (snap.mode === 'antibody') {
      syn.whenOn.push(put(1, BADGE.antibody, ROLE.drug.text));
      put(2, BADGE.ag, ROLE.antigen.text);
      put(3, BADGE.own, INK.type2);
      if (more) put(4, BADGE.mhc, mhcFill);
    } else if (snap.mode === 'tcr') {
      const one = put(1, snap.signalOn ? BADGE.tcr : BADGE.loose, ROLE.drug.text);
      if (snap.signalOn) syn.whenOn.push(one); else syn.whenLoose = [one];
      put(2, BADGE.mhc, mhcFill);
      put(3, BADGE.own, INK.type2);
      if (more) put(4, BADGE.ag, ROLE.antigen.text);
    } else {
      put(1, BADGE.match, ROLE.ink.text);
      put(2, BADGE.ag, ROLE.antigen.text);
      put(3, BADGE.mhc, mhcFill);
    }
  }
  /** the key written anew into its group → the y under it */
  function keyInto(grp, x, y, items, opts) {
    grp.replaceChildren();
    const end = F.key(grp, x, y, items, opts);
    plumNames(grp);
    return end;
  }
  /** loose: the drug holds nothing */
  function keyItems(snap, layout, loose) {
    const more = layout === 'tablet', own = INK.type2, agFill = ROLE.antigen.text, drugFill = ROLE.drug.text;
    const item = (n, name, gloss, fill, nameFill = fill) => ({ n, name, gloss, fill, nameFill });
    const bypassed = 'Bypassed; CD3 activates T\u00A0cell';
    const lost = (n, gloss) => item(n, 'No MHC class I', gloss, own, INK.type);
    if (snap.mode === 'antibody') {
      return [
        loose ? item(1, 'Antibody engager', 'Two ends; not yet bound', drugFill) : item(1, 'Antibody engager → CD3', 'Two ends; kill signal (+) on', drugFill),
        item(2, 'Surface protein', !snap.class1 ? 'Still present' : 'Engager target', agFill),
        item(3, 'Own TCR (unmatched)', loose ? 'Unmatched; no kill signal' : bypassed, own, INK.type),
        ...(!more ? [] : [snap.class1 ? item(4, 'MHC class I', 'Ignored', MHC_TEXT) : lost(4, 'Not needed here')]),
      ];
    }
    if (snap.mode === 'tcr') {
      return [
        !loose ? item(1, 'Tebentafusp → CD3', 'TCR end + anti-CD3; kill signal (+)', drugFill)
          : item(1, 'Tebentafusp (unbound)', !snap.class1 ? 'No class I for TCR end; no bridge' : snap.otherHla ? 'TCR end cannot bind other HLA; no\u00A0bridge' : 'TCR end + anti-CD3; not yet bound', drugFill),
        !snap.class1 ? lost(2, 'Lost: tebentafusp has nothing to bind')
          : snap.otherHla ? item(2, 'Other HLA', 'Different groove; other peptides', MHC_TEXT)
            : item(2, 'HLA-A*02:01 + gp100', more ? 'Required' : 'Required; surface protein untouched', MHC_TEXT),
        item(3, 'Own TCR (unmatched)', loose ? 'Unmatched; no kill signal' : bypassed, own, INK.type),
        ...(more ? [item(4, 'Surface protein', 'Untouched', agFill)] : []),
      ];
    }
    return [
      item(1, 'Matching TCR', snap.class1 ? 'Binds tumor peptide in class I (+)' : 'Faces bare membrane; no signal', ROLE.ink.text),
      item(2, 'Surface protein', 'Untouched without engager', agFill),
      snap.class1 ? item(3, 'MHC class I', 'Displays the tumor peptide', MHC_TEXT) : lost(3, 'Lost: nothing for the TCR to bind'),
    ];
  }

  // ==================================================================== hands-on bridging drag
  function attachHandsOn(root, D, snap) {
    const { bench, syn, synOrigin, molS } = D;
    if (!bench) return null;

    const [ox, oy] = synOrigin;
    const skey = stateKeyOf(state);
    const K = DRUG[snap.mode];
    const held = (pose) => { const q = poseAt(pose, molS); return { x: ox + q.x, y: oy + q.y, r: q.r }; };

    // The two sites: 0 class I (left), 1 the surface protein (right). x, y, r: where the piece lies there: seated
    // with both arms on their partners (r 0), or, at a site it does not fit, askew and touching nothing.
    const canFit = (i) => i === K.seat && (snap.mode === 'antibody' || (snap.class1 && !snap.otherHla));
    const siteOf = (i) => (canFit(i)
      ? { fits: true, ...held(K.at), hover: held(K.hover) }
      : { fits: false, ...held(i === K.seat ? K.loose : K.refused), hover: held(i === K.seat ? K.loose : K.refused) });
    const slots = [
      {
        ...siteOf(0),
        site: held(DRUG.tcr.at),
        name: !snap.class1
          ? 'bare membrane (no MHC class I)'
          : (snap.otherHla ? 'other HLA' : (snap.mode === 'tcr' ? 'HLA-A*02:01 with gp100' : 'MHC class I with tumor peptide')),
        miss: snap.mode === 'antibody'
          ? 'Binds surface protein, not MHC class I'
          : (!snap.class1 ? 'No MHC class I to bind' : 'Wrong peptide–HLA match'),
      },
      {
        ...siteOf(1),
        site: held(DRUG.antibody.at),
        name: 'tumor surface protein',
        miss: 'Reads peptide–HLA, not surface proteins',
      },
    ];
    const pitch = Math.abs(slots[1].site.x - slots[0].site.x);
    const synTopY = oy + syn.yTf - 12;
    const synBotY = oy + syn.yBf + 12;

    const dragLayer = g(root, { class: 'br-drag-layer' });
    const feedbackG = g(root, { class: 'br-feedback', style: 'pointer-events:none' });
    const recordG = g(bench.grp, { class: 'br-record' });

    // The drug is in the cleft from the start and in the close-up's own drawing: seated where it bridges, else loose beside
    // the site it would fit. mode: 'bridged' | 'loose' | 'home' (in the tray) | 'picked' | 'drag' | 'seating' | 'miss' | 'return'.
    // input: the input of the current try ('key' | 'mouse' | 'touch' | 'pen'), for its own instructions.
    // msg: a reason or result line is held on the stage and in the bench prompt until holdTimer lapses
    // or the next pick-up. A piece at rest in the cleft stays until the reader takes it out.
    const seatOf = slots.findIndex((sl) => sl.fits), REST = seatOf >= 0 ? 'bridged' : 'loose';
    const H = {
      x: slots[K.seat].x, y: slots[K.seat].y, rot: slots[K.seat].r,
      mode: REST, via: null, ptype: 'mouse', input: 'mouse', slot: K.seat, sel: 0, t: 0,
      holdTimer: 0, msg: false,
    };
    const inCleft = () => H.mode === 'bridged' || H.mode === 'loose';
    // Flights (seat, miss, return) take about 0.3 s, slow enough to follow
    const SP = {
      x: new F.Spring(H.x, 3.4, 0.92),
      y: new F.Spring(H.y, 3.4, 0.92),
      r: new F.Spring(0, 3.4, 0.92),
    };
    let drag = null, statusEl = null, missEl = null, destroyed = false;
    const say = (t) => ctx.announce(t);
    const PULL_NEED = 28;   // stage units of pull before a seated piece comes free
    const MSG_LIFE = 2.0;   // s a refusal reason stays up
    const MISS_HOLD = MSG_LIFE;  // the refused piece rests askew at the wrong site, the try staged, as long

    const handG = g(dragLayer, { class: 'br-hand-wrap', tabindex: '0', role: 'button' });
    handG.style.outline = 'none';
    const pieceInner = g(handG);
    drugPiece(pieceInner, snap.mode, molS);
    // the key's number rides beside the piece while it is out (tablet and phone)
    const rides = D.setKey ? F.badge(dragLayer, 0, 0, 1, { fill: ROLE.drug.text, r: D.layout === 'compact' ? 8.5 : 9 }) : null;
    const rideAt = snap.mode === 'antibody' ? BADGE.antibody : [K.at[0] + 3.5, K.at[1] + 4.1];   // tebentafusp's: under its scFv, clear of the linker and of the molecules on either side
    rides?.setAttribute('pointer-events', 'none');
    // the visible keyboard focus box, and a hit target over the piece itself, 44 px across or more, so that in the seat it
    // leaves the molecules beside it to their own names
    const pw = Math.max(48, molS * K.w + 12);
    const ph = Math.max(52, molS * K.h + 10);
    const focusBox = el('rect', { x: -pw / 2, y: -ph / 2, width: pw, height: ph, rx: 8, fill: 'none', stroke: INK.type, 'stroke-width': 1.8, 'stroke-dasharray': '4 3', visibility: 'hidden', 'pointer-events': 'none' }, handG);
    const [pa, pb] = snap.mode === 'antibody' ? [[6.2, 6.4], [11, 9.95]] : [[-9.9, 6.6], [-4.8, 7.7]], rel = ([x, y]) => `${fx((x - K.at[0]) * molS)},${fx((y - K.at[1]) * molS)}`;
    const pad = el('path', { d: `M${rel(pa)}L${rel(pb)}`, fill: 'none', stroke: 'transparent', 'stroke-linecap': 'round', 'stroke-width': fx(Math.max(44, molS * (snap.mode === 'antibody' ? 4.2 : 6))), 'pointer-events': 'stroke', class: 'br-grab', style: 'cursor: grab;' }, handG);

    // Tap-then-tap target pads over the two cleft sites
    const tapPads = slots.map((sl, i) => {
      const r = el('rect', {
        x: sl.site.x - pitch / 2, y: synTopY, width: pitch, height: synBotY - synTopY,
        fill: 'transparent', 'pointer-events': 'none', class: 'br-slot-pad', style: 'cursor: pointer;',
      }, dragLayer);
      r.addEventListener('click', (e) => {
        if (H.mode !== 'picked') return;
        e.stopPropagation();
        H.sel = i;
        chooseSlot(i);
      });
      // a click on a site keeps focus on a keyboard-held piece, so the blur does not put it back
      r.addEventListener('mousedown', (e) => e.preventDefault());
      return r;
    });

    // each site's outline: a dashed oval from the CD3 above to the target below, under the piece
    const siteG = g(null, { style: 'pointer-events:none' });
    root.insertBefore(siteG, dragLayer);
    const slotRings = [DRUG.tcr, DRUG.antibody].map(({ cd3, target }) => {
      const a = held(cd3), b = held(target), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      return el('ellipse', {
        cx: fx(x), cy: fx(y), rx: fx(Math.hypot(b.x - a.x, b.y - a.y) / 2 + molS * 1.3), ry: fx(molS * 2.9),
        transform: `rotate(${fx(Math.atan2(b.y - a.y, b.x - a.x) / D2R)} ${fx(x)} ${fx(y)})`,
        fill: 'none', stroke: ROLE.drug.text, 'stroke-width': 1.4, 'stroke-dasharray': '4 3.4', opacity: 0,
      }, siteG);
    });

    // The dashed ring shows whenever the piece holds keyboard focus, and marks a tap- or click-held piece
    const ring = () => {
      const on = H.mode !== 'drag' && (handG.matches(':focus-visible') || (H.mode === 'picked' && H.via !== 'key'));
      focusBox.setAttribute('visibility', on ? 'visible' : 'hidden');
    };
    const place = () => {
      handG.setAttribute('transform', `translate(${fx(H.x)},${fx(H.y)}) rotate(${fx(H.rot)})`);
      if (!rides) return;
      // (its place turns with the piece, so that it stays off the binding ends)
      rides.setAttribute('transform', `translate(${pointIn({ x: H.x, y: H.y, r: H.rot }, rideAt.map((v, i) => (v - K.at[i]) * molS)).map((v) => fx(v)).join(',')})`);
      rides.setAttribute('visibility', ['home', 'return', 'bridged', 'loose'].includes(H.mode) ? 'hidden' : 'visible');
    };
    const snapSprings = (x = SP.x.t, y = SP.y.t, r = SP.r.t) => {
      SP.x.snap(x); SP.y.snap(y); SP.r.snap(r);
      H.x = x; H.y = y; H.rot = r;
      place();
    };
    const aimTo = (x, y, r = 0) => {
      SP.x.to(x); SP.y.to(y); SP.r.to(r);
      if (RM()) snapSprings(x, y, r); else wakeHand();
    };

    const updateAria = () => {
      const nm = snap.mode === 'antibody' ? 'Your antibody engager' : 'Your tebentafusp';
      handG.setAttribute('aria-label',
        H.mode === 'bridged'
          ? `${nm}, bridging ${slots[H.slot].name} to CD3. Enter lifts it out.`
          : H.mode === 'loose'
            ? `${nm}, loose in the cleft: it cannot bind here. Enter lifts it out.`
          : H.mode === 'picked'
            ? `${nm}, held over ${slots[H.sel].name}. Left and Right switch targets, Enter drops, Escape returns.`
            : `${nm}. Drag into the cleft to bridge a target to CD3, or press Enter to pick up.`);
    };
    updateAria();

    /**
     * The whole figure follows the reader's drug. Seated: the bridge at rest, in the close-up's own drawing. Out: the
     * piece, no signal and no granule, and in the field, the headline, the count and the key, the tissue before a bridge.
     * Where nothing can bridge, only the close-up's loose drug and its label go.
     */
    let out = null;
    function setStaging() {
      const on = !inCleft(), still = !on && !H.give;
      pieceInner.setAttribute('visibility', still ? 'hidden' : 'visible');
      syn.bridgeG.setAttribute('visibility', still ? 'visible' : 'hidden');
      if (seatOf < 0) for (const n of syn.whenLoose || []) n.setAttribute('visibility', on ? 'hidden' : 'visible');
      bench.ghost.setAttribute('visibility', H.mode === 'home' ? 'hidden' : 'visible');
      bench.pad.setAttribute('pointer-events', on ? 'none' : 'all');
      // at rest in the cleft, the piece lets a finger scroll the page past it; to the side it comes along
      pad.style.touchAction = on ? 'none' : 'pan-y';
      if (on === out) return;
      if (on) pauseSim();
      if (seatOf < 0) { out = on; return; }
      if (on || out) {
        for (const n of D.FL.before()) n.setAttribute('visibility', on ? 'visible' : 'hidden');
        for (const n of D.FL.after) n.setAttribute('visibility', on ? 'hidden' : 'visible');
        syn.setOn(!on);
        D.head.set(on ? [NO_BRIDGE] : D.headLines);
        D.setKey?.(on);
        D.readout.setCount(on ? 0 : sim ? sim.killed : snap.destroyed);
        names.sync();
      }
      out = on;
    }

    function clearFeedback() {
      statusEl?.remove(); statusEl = null;
      H.holdTimer = 0; H.msg = false;
    }
    function restPrompt() {
      if (H.msg) return;
      bench.setPrompt(idlePrompt());
    }

    function showFeedback(text, color, life = 0, shortStage = text) {
      statusEl?.remove();
      missEl?.remove();
      statusEl = null; missEl = null;
      // The message stands close under the lens; on the phone in the window, at the right end of the cancer cell's cytoplasm
      const [mx, my, anchor] = D.messageAt;
      statusEl = F.text(feedbackG, mx, my, shortStage, 'fk-gloss', { anchor, fill: color });
      bench.setPrompt(text, color);
      H.holdTimer = life;
      H.msg = life > 0;
      if (life > 0) wakeHand();
    }

    function renderRecord() {
      recordG.replaceChildren();
      const keys = Object.keys(SHORT_REC).filter((k) => record[k]);
      if (!keys.length) return;
      if (D.layout === 'desktop') {
        const x = 924, y0 = bench.home[1] - 9;
        F.text(recordG, x, y0, 'Your tries', 'fk-gloss', { fill: INK.type2 });
        keys.slice(-3).forEach((k, i) => {
          const ok = record[k] === 'yes', y = y0 + (i + 1) * 18;
          F.verdictMark(recordG, { x: x + 5, y: y - 4, kind: ok ? 'yes' : 'no', s: 9, color: ok ? ROLE.go.text : INK.type3 });
          F.text(recordG, x + 16, y, SHORT_REC[k], 'fk-gloss', { fill: k === skey ? INK.type : INK.type2 });
        });
      } else {
        const k = keys[keys.length - 1];
        const ok = record[k] === 'yes', y = bench.y + (D.layout === 'tablet' ? 46 : 42);
        const x = bench.lx, words = F.text(recordG, x + 16, y, SHORT_REC[k], 'fk-gloss', { fill: INK.type2 });
        if (x + 16 + words.getBBox().width > D.L.w - 14) words.textContent = SHORT_REC[k].replace('Antibody engager', 'Engager');   // the tablet's column is narrow
        F.verdictMark(recordG, { x: x + 5, y: y - 4, kind: ok ? 'yes' : 'no', s: 8.5, color: ok ? ROLE.go.text : INK.type3 });
      }
    }
    renderRecord();

    // A site's reach: half a pitch around its seat. A drop within it seats (or is refused there);
    // farther out the piece goes back to the bench. The fit's pull and the misfit's tilt act within it.
    const REACH = pitch * 0.5;
    function nearestSlot(x, y) {
      const d = slots.map((sl) => Math.hypot(x - sl.x, y - sl.y));
      const idx = d[0] <= d[1] ? 0 : 1;
      return d[idx] <= REACH ? idx : -1;
    }

    /** The fit's pull into its seat; at a site that does not fit no pull, and the piece turns askew */
    function constrain(x, y, skip = -1) {
      const idx = nearestSlot(x, y);
      let rot = 0;
      if (idx >= 0) {
        const sl = slots[idx];
        const d = Math.hypot(x - sl.x, y - sl.y);
        if (idx === skip) {
          // just pulled out of this seat: no pull back into it until the piece has left its reach
        } else if (sl.fits) {
          const pull = 1 - sstep(6, REACH, d);
          x += (sl.x - x) * pull * 0.86;
          y += (sl.y - y) * pull * 0.86;
        } else {
          rot = sl.r * (1 - sstep(8, REACH, d));
        }
      }
      return { x, y, rot, idx };
    }

    // Both sites are outlined from pick-up to drop; the one under the piece is drawn stronger.
    // A piece on its way into its seat keeps that site's outline until the bridge forms.
    function highlightSlot(idx) {
      const trying = H.mode === 'picked' || H.mode === 'drag';
      slotRings.forEach((r, i) => {
        const hot = i === idx;
        r.setAttribute('opacity', hot ? (trying ? '0.9' : '0.45') : trying ? '0.5' : '0');
        r.setAttribute('stroke-width', hot && trying ? '2' : '1.4');
      });
    }

    function idlePrompt(so = 'In place') {
      const again = H.input === 'key' ? 'Enter lifts it out to try again' : 'Drag it out to try again';
      if (H.mode === 'bridged') return D.layout === 'compact' ? `${so}. Tap here to take it out` : [`${so}.`, again];
      if (H.mode === 'loose') return D.layout === 'compact' ? ['Placed; cannot bind.', 'Tap here to take it out'] : ['Placed. It cannot bind here.', again];
      return D.layout === 'compact' ? 'Drag or tap into close-up' : 'Drag into the cleft';
    }

    function goHome(instant = false) {
      H.mode = 'return'; H.slot = -1; H.via = null;
      highlightSlot(-1);
      tapPads.forEach((r) => r.setAttribute('pointer-events', 'none'));
      restPrompt();
      if (instant || RM()) {
        H.mode = 'home';
        snapSprings(bench.home[0], bench.home[1], 0);
      } else {
        aimTo(bench.home[0], bench.home[1], 0);
      }
      setStaging();
      updateAria();
      ring();
    }

    /** the try's first move: the last result or reason goes, both sites are outlined */
    function beginTry(input) {
      clearFeedback();
      restPrompt();
      names.hide();
      H.input = input;
    }

    function completeBridge() {
      const sl = slots[H.slot];
      H.mode = 'bridged'; H.t = 0;
      highlightSlot(-1);
      place();
      setStaging();
      record[skey] = 'yes';
      renderRecord();
      // The seat holds until the reader takes the piece out, each input with its own instruction.
      showFeedback(idlePrompt('Bridged'), ROLE.go.text, 0, 'Bridged · kill signal on');
      say(`Bridged ${sl.name} to CD3. Kill signal is on and a granule opens. ${snap.destroyed} of 8 cancer cells destroyed. Binding is reversible; ${H.input === 'key' ? 'press Enter to lift the engager out' : 'pull the engager out, or tap its tray, to release it'}.`);
      updateAria();
      ring();
    }

    /** the reader takes the piece out of its seat: a pull past its give, Escape, or a tap or click on its tray */
    function releaseBridge(pulled) {
      showFeedback('Detached intact', INK.type, 1.8, 'Detached intact');
      say('Engager released reversibly, freeing the killer T cell intact.');
      if (pulled) {
        // the piece stays in the hand: from here on it is an ordinary drag
        H.mode = 'drag'; H.slot = -1; H.via = null;
        setStaging();
        highlightSlot(-1);
        updateAria();
        ring();
        return;
      }
      goHome();
    }

    /** a drug that its site refused stays there, loose, until the reader takes it out */
    function lieLoose() {
      H.mode = 'loose'; H.slot = K.seat; H.via = null;
      restPrompt();
      setStaging();
      updateAria();
      ring();
    }

    function chooseSlot(idx) {
      tapPads.forEach((r) => r.setAttribute('pointer-events', 'none'));
      H.slot = idx;
      const sl = slots[idx];
      if (sl.fits) {
        H.mode = 'seating';
        highlightSlot(idx);
        aimTo(sl.x, sl.y, 0);
        if (RM()) completeBridge();
      } else {
        H.mode = 'miss'; H.t = 0;
        highlightSlot(-1);
        if (!slots.some((s) => s.fits)) {
          record[skey] = 'no';
          renderRecord();
        }
        showFeedback(sl.miss, ROLE.brake.text, MSG_LIFE, 'No bridge formed');
        say(`No bridge at ${sl.name}: ${sl.miss}.`);
        // it rests there (also under reduced motion) until the reason goes; a press takes it from there
        aimTo(sl.x, sl.y, sl.r);
      }
      updateAria();
      ring();
    }

    function dropPiece(skip = -1) {
      const q = constrain(H.x, H.y, skip);
      tapPads.forEach((r) => r.setAttribute('pointer-events', 'none'));
      if (q.idx < 0) {
        say('Dropped outside the cleft. Returning to the bench.');
        goHome();
        return;
      }
      chooseSlot(q.idx);
    }

    function hoverSlot() {
      const { hover } = slots[H.sel];
      aimTo(hover.x, hover.y, hover.r);
      highlightSlot(H.sel);
    }

    function pickUp(via, ptype = H.ptype) {
      // a tap or click takes the piece where it rests: on the bench, or at a site that refused it
      const at = H.mode === 'miss' ? [H.x, H.y] : bench.home;
      // by key straight out of the cleft: from there it rises to hover over the same site
      if (inCleft()) snapSprings(slots[H.slot].x, slots[H.slot].y, slots[H.slot].r);
      beginTry(via === 'key' ? 'key' : ptype);
      H.mode = 'picked'; H.via = via; H.ptype = ptype;
      H.sel = snap.mode === 'antibody' ? 1 : 0;
      setStaging();
      tapPads.forEach((r) => r.setAttribute('pointer-events', 'all'));
      if (via === 'key') {
        bench.setPrompt('Left/Right choose; Enter drops');
        hoverSlot();
        say(`Picked up. Over ${slots[H.sel].name}. Left and Right switch targets, Enter drops, Escape returns.`);
      } else {
        const verb = ptype === 'mouse' ? 'Click' : 'Tap';
        bench.setPrompt(`${verb} a cleft site to bridge`);
        aimTo(at[0], at[1] - 10, -6);
        highlightSlot(-1);
        say(`Picked up. ${verb} a cleft target to test binding, or ${verb.toLowerCase()} elsewhere to put back.`);
      }
      updateAria();
      ring();
    }

    // Spring-driven frame loop registered cleanly through ctx.loop
    const handLoop = ctx.loop((dt) => {
      if (destroyed) { handLoop.pause(); return; }
      // A pointer pressed on the piece (not yet a drag) holds it where it is: no flight moves it and no
      // timer runs on (a refused piece's return, a return under way), until the press ends or drags.
      if (drag && (H.mode === 'miss' || H.mode === 'return' || H.mode === 'home')) return;
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      for (const sp of [SP.x, SP.y, SP.r]) for (let k = 0; k < n; k++) sp.step(dt / n);
      if (H.mode !== 'drag') {
        H.x = SP.x.x; H.y = SP.y.x; H.rot = SP.r.x;
      }
      const near = Math.hypot(SP.x.t - H.x, SP.y.t - H.y) < 0.9;
      if (H.mode === 'seating' && near) {
        const sl = slots[H.slot];
        snapSprings(sl.x, sl.y, 0);
        completeBridge();
      } else if (H.mode === 'miss') {
        H.t += dt;
        if (H.t >= MISS_HOLD) { clearFeedback(); if (seatOf < 0 && H.slot === K.seat) lieLoose(); else goHome(); }
      } else if (H.mode === 'return' && near) {
        H.mode = 'home';
        snapSprings(bench.home[0], bench.home[1], 0);
        setStaging();
        updateAria();
        ring();
      }
      // a held reason or result lapses after its life (also under reduced motion: no movement, only text)
      if (H.holdTimer > 0) {
        H.holdTimer -= dt;
        if (H.holdTimer <= 0 && H.mode !== 'bridged') {
          clearFeedback();
          if (H.mode === 'home' || H.mode === 'return') restPrompt();
        }
      }
      place();
      const moving = ![SP.x, SP.y, SP.r].every((sp) => sp.settled(0.03));
      if (H.give && !drag && !moving) { H.give = false; setStaging(); }   // back in its seat: the close-up's own drawing again
      const busy = moving || ['seating', 'miss'].includes(H.mode) || (H.mode === 'return' && !near) || H.holdTimer > 0;
      if (!busy) handLoop.pause();
    }, { autoplay: false });
    const wakeHand = () => { if (!destroyed) handLoop.play(); };

    // Pointer: mouse, touch (34 px offset above finger, scroll locked), pen
    const toStage = (e) => {
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM().inverse());
      return [pt.x, pt.y];
    };
    /** the held piece follows the hand (constrained by the sites' pull); skip: the seat it was just pulled from */
    function dragTo(px, py) {
      // a piece pulled out of its seat by touch rises to ride above the finger gradually (liftAt)
      const x = px + drag.ox, y = py + drag.oy + drag.lift * (1 - liftAt(drag));
      if (drag.skip >= 0) {
        const sl = slots[drag.skip];
        if (Math.hypot(x - sl.x, y - sl.y) > REACH) drag.skip = -1;
      }
      const q = constrain(x, y, drag.skip);
      snapSprings(q.x, q.y, q.rot);
      highlightSlot(q.idx);
    }

    // Edge scroll: a dragged piece held near the top or bottom of the window scrolls the page toward the
    // part of the stage out of view (the page cannot scroll under a held piece), so a site above or
    // below the window can still be reached.
    // share of the touch lift applied: all of it for a piece taken from the bench, and for one pulled
    // from the cleft a share that grows with the pull, so the lift never cancels a seat's give
    const liftAt = (d) => (d.from === 'bridged' || d.from === 'loose' ? sstep(0, PULL_NEED + 40, d.moved) : 1);

    const EDGE = 64, EDGE_V = 640;
    const edgeOf = (cy) => {
      const vh = window.innerHeight;
      const r = root.getBoundingClientRect();
      if (cy < EDGE && r.top < EDGE) return -(1 - Math.max(0, cy) / EDGE);
      if (cy > vh - EDGE && r.bottom > vh - EDGE) return Math.min(1, (cy - (vh - EDGE)) / EDGE);
      return 0;
    };
    const edgeStep = (dt) => {
      if (destroyed || !drag || H.mode !== 'drag' || !drag.last) return false;
      const v = edgeOf(drag.last[1]);
      if (!v) return false;
      window.scrollBy(0, v * EDGE_V * dt);
      dragTo(...toStage({ clientX: drag.last[0], clientY: drag.last[1] }));
      return true;
    };

    pad.addEventListener('touchstart', (e) => { if (!inCleft()) e.preventDefault(); }, { passive: false });
    // at rest in the cleft the piece lies over the close-up's drug and answers for its name card: a hover shows it, a tap or click pins it
    const naming = () => inCleft() && !drag;
    let wasPinned = false;
    for (const type of ['pointerover', 'pointerout', 'pointermove']) pad.addEventListener(type, (e) => { if (naming()) e.stopPropagation(); });
    pad.addEventListener('pointerenter', (e) => { if (naming() && e.pointerType === 'mouse' && !names.pinned) names.show(syn.drugG); });
    pad.addEventListener('pointerleave', () => { if (naming() && !names.pinned) names.hide(); });
    pad.addEventListener('click', (e) => {
      if (!inCleft()) return;
      e.stopPropagation();
      if (tapped && !wasPinned) names.show(syn.drugG, { pin: true, say: true });
    });
    let tapped = false;
    /** by Escape, or a tap or click on the tray: the piece goes back to the tray */
    const takeOut = () => {
      if (H.mode === 'bridged') { releaseBridge(false); return; }
      say('Taken out of the cleft.');
      goHome();
    };
    bench.pad.addEventListener('click', (e) => { if (inCleft()) { e.stopPropagation(); names.hide(); takeOut(); } });
    pad.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || H.mode === 'seating') return;
      wasPinned = !!names.pinned; tapped = false;
      names.hide();
      const [px, py] = toStage(e);
      try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
      const lift = e.pointerType === 'touch' ? 34 : 0;
      drag = {
        id: e.pointerId,
        ox: H.x - px,
        oy: H.y - py - lift,
        lift, skip: -1, last: null,
        sx: px, sy: py, moved: 0, from: H.mode, ptype: e.pointerType || 'mouse',
      };
      pad.style.cursor = 'grabbing';
      e.preventDefault();
    });
    pad.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [px, py] = toStage(e);
      drag.last = [e.clientX, e.clientY];
      const dx = px - drag.sx, dy = py - drag.sy, pull = Math.hypot(dx, dy);
      drag.moved = Math.max(drag.moved, pull);
      if (drag.from === 'bridged' && H.mode === 'bridged') {
        const sl = slots[H.slot];
        if (pull < PULL_NEED) {
          // The seat gives from the first pixel against the hold of the fit, and comes free with the
          // piece exactly where the hand holds it, so nothing jumps at the moment it lets go.
          const k = sstep(0, PULL_NEED, pull);
          const give = 0.3 + 0.7 * k;
          if (!H.give) { H.give = true; setStaging(); }
          snapSprings(sl.x + dx * give, sl.y + dy * give - drag.lift * liftAt(drag), 0);
          return;
        }
        drag.skip = H.slot;
        H.give = false;
        releaseBridge(true);
      }
      if (drag.moved < 4 && H.mode !== 'drag') return;
      if (H.mode !== 'drag') {
        H.mode = 'drag'; H.via = null;
        beginTry(drag.ptype);
        tapPads.forEach((r) => r.setAttribute('pointer-events', 'none'));
        setStaging();
        ring();
      }
      dragTo(px, py);
      if (edgeOf(e.clientY)) { edgeTick = edgeStep; edgeLoop.play(); }
    });
    /** let go short of free, the piece springs back into its seat */
    const settleBack = () => {
      const sl = slots[H.slot];
      aimTo(sl.x, sl.y, 0);
      if (RM() && H.give) { H.give = false; setStaging(); }
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null; pad.style.cursor = 'grab';
      if (H.mode === 'drag') dropPiece(d.skip);
      else if (H.mode === 'bridged') {
        tapped = d.moved < 4;                     // a tap or click on a piece in the cleft names it
        settleBack();
      } else if (H.mode === 'loose') tapped = d.moved < 4;
      else if (d.moved < 4 && (H.mode === 'home' || H.mode === 'return' || H.mode === 'miss')) pickUp('tap', d.ptype);
      else if (d.moved < 4 && H.mode === 'picked') { say('Returned to the bench.'); goHome(); }
    };
    // A cancelled gesture (touchcancel, lost capture) commits nothing: a held piece goes back
    const onCancel = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null; pad.style.cursor = 'grab';
      if (H.mode === 'drag') { say('Returned to the bench.'); goHome(); }
      else if (H.mode === 'bridged') settleBack();
    };
    pad.addEventListener('pointerup', onUp);
    pad.addEventListener('pointercancel', onCancel);

    // Keyboard: Enter/Space pick & drop, Left/Right switch slots, Escape return
    handG.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); e.stopPropagation();
        if (H.mode === 'home' || H.mode === 'return' || H.mode === 'miss') pickUp('key');
        else if (H.mode === 'picked') {
          if (H.via !== 'key') { pickUp('key'); return; }
          chooseSlot(H.sel);
        } else if (inCleft()) pickUp('key');
      } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && H.mode === 'picked') {
        e.preventDefault(); e.stopPropagation();
        if (H.via !== 'key') { pickUp('key'); return; }
        H.sel = e.key === 'ArrowLeft' ? 0 : 1;
        hoverSlot(); updateAria();
        say(`Over ${slots[H.sel].name}.`);
      } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && H.mode === 'picked' && H.via === 'key') {
        e.preventDefault(); e.stopPropagation();   // a held piece keeps the page still
      } else if (e.key === 'Escape' && (H.mode === 'picked' || inCleft())) {
        e.preventDefault(); e.stopPropagation();
        if (inCleft()) takeOut();
        else { say('Returned to the bench.'); goHome(); }
      }
    });
    handG.addEventListener('focus', ring);
    // A keyboard-held piece goes back when focus leaves it (Tab away, a click elsewhere)
    handG.addEventListener('blur', () => {
      if (H.mode === 'picked' && H.via === 'key') { say('Returned to the bench.'); goHome(); }
      ring();
    });

    // A tap- or click-held piece goes back on a tap or click elsewhere; a touch that scrolls the page
    // makes no click, so the piece stays held while the reader scrolls to the close-up.
    const cancelDoc = (e) => {
      if (H.mode !== 'picked' || H.via === 'key') return;
      if (e.target === pad || tapPads.includes(e.target) || handG.contains(e.target)) return;
      say('Returned to the bench.');
      goHome();
    };
    document.addEventListener('click', cancelDoc, true);

    snapSprings(H.x, H.y, H.rot);
    bench.setPrompt(idlePrompt());
    setStaging();
    return {
      H, slots,
      destroy() {
        destroyed = true;
        handLoop.pause();
        if (edgeTick === edgeStep) edgeTick = null;
        document.removeEventListener('click', cancelDoc, true);
      },
      /** back to rest at once: the drug in the cleft, in its seat where it has one */
      cancel() {
        drag = null;
        H.give = false;
        clearFeedback();
        H.mode = REST; H.slot = K.seat; H.via = null;
        highlightSlot(-1);
        tapPads.forEach((r) => r.setAttribute('pointer-events', 'none'));
        snapSprings(slots[K.seat].x, slots[K.seat].y, slots[K.seat].r);
        setStaging();
        restPrompt();
        updateAria();
        ring();
      },
    };
  }

  // ==================================================================== live 18 s seeded simulation (on Play)
  function buildLiveSim() {
    if (!drawn) return null;
    const { field, layout } = drawn;
    const snap = SNAPSHOTS[stateKeyOf(state)];
    const cells = CLUSTERS[layout];
    const { box, tR, subR, totalT, helpers } = field;
    const keepRects = layout === 'compact' ? [] : field.keepRects;   // the phone's one label goes while the cells move
    const Z = SIZE[layout];

    const simG = g(null, { class: 'br-sim-field' });
    field.grp.replaceChildren();
    field.grp.append(simG);

    const cancerLayer = g(simG);
    const bridgeLayer = g(simG);
    const tLayer = g(simG);

    // Build all 8 cancer cells alive at t = 0
    const simCancers = cells.map((spec, idx) => {
      const holder = g(cancerLayer);
      const dc = drawClusterCell(holder, spec, idx, layout, snap, { aliveOverride: true, others: cells.filter((c) => c !== spec), open: openIn(box, keepRects) });
      return {
        idx, spec, holder, dc, alive: true, dying: false,
        hp: 1.0, dockedBy: null,
        targets: {
          ag: dc.agPins.filter(Boolean).map((pin) => ({ x: pin.tip[0], y: pin.tip[1], norm: pin.norm, cap: pin.cap, busy: false })),
          gp100: dc.gp100Pin ? [{ x: dc.gp100Pin.head[0], y: dc.gp100Pin.head[1], norm: dc.gp100Pin.norm, cap: dc.gp100Pin.cap, busy: false }] : [],
        },
      };
    });

    // Spawn patrolling T cells outside cancer cells and keepRects (equal unbiased walk!)
    const pts = placeBystanders({
      count: totalT,
      helpers,
      box,
      cells,
      keepCircles: [],
      keepRects,
      minDist: layout === 'compact' ? 21 : layout === 'tablet' ? 28 : 34,
      r: tR,
      seed: 1409 + state.seed * 73,
    });

    const speed = layout === 'compact' ? 28 : layout === 'tablet' ? 34 : 42;
    const simTs = pts.map((pt, i) => {
      const isMatch = i === helpers; // first CD8 is the 1 matching T cell
      const kind = i < helpers ? 'cd4' : 'cd8';
      const r = isMatch ? subR * 0.92 : tR;
      const T = { i, kind, isMatch, r, wg: g(tLayer, { transform: `translate(${fx(pt.x)},${fx(pt.y)})` }) };
      drawSimT(T, layout);
      return {
        ...T, x: pt.x, y: pt.y,
        vx: 0, vy: 0, rand: null, // heading and walk: set by startWalk()
        state: 'roam', // 'roam' | 'dock'
        target: null, pin: null, dockT: 0, cool: 0,
        bridgeEl: null,
      };
    });

    const S = {
      t: 0, duration: SIM_SECONDS, killed: 0, target: snap.destroyed, speed, box, keepRects,
      cancers: simCancers, ts: simTs, bridgeLayer, snap, layout, Z, dry: false,
    };
    pickWalk(S);
    return S;
  }

  /** a T cell of the run about its own place: at rest, or (pin) at work on a target, crawling to it */
  function drawSimT(T, layout, pin = null, mode = null) {
    const Z = SIZE[layout], compact = layout === 'compact', { wg, r, isMatch } = T;
    wg.replaceChildren();
    const seed = 1 + ((T.i * 5) % 7), R = pin ? r * 1.15 : r;
    if (T.kind === 'cd4') { F.helperT(wg, { x: 0, y: 0, r, state: 'resting', emph: 'context', seed }); return null; }
    const atWork = ([x, y]) => F.killerT(wg, { x, y, r: R, state: 'activated', polarity: pin.norm + 180, granules: true, emph: 'subject', seed });
    let at = [0, 0];
    if (pin && mode === 'none') {   // set back or forward so that the receptor closes on the knob whatever the cell's outline
      const probe = atWork(at), front = probe.edge(pin.norm + 180, 0);
      probe.grp.remove();
      at = polar(0, 0, Math.hypot(front[0], front[1]) - 1.2 * r - 0.5, pin.norm);
    }
    const cell = pin ? atWork(at)
      : F.killerT(wg, { x: 0, y: 0, r, seed, ...(isMatch ? { ...AT_REST, emph: 'subject' } : { state: 'resting', granules: false, emph: 'context' }) });
    if (isMatch) matchHalo(cell, { compact, pad: pin ? Z.halo : compact ? 3 : 4, idle: state.mode !== 'none' });
    if (isMatch) clonePinOn(wg, cell, pin && mode === 'none' ? { ang: pin.norm + 180, r: Z.key, len: 2.6, floor: false } : { ang: pin ? pin.norm + 110 : 0, r: Z.lock, len: 2.4 });
    return cell;
  }

  // The run ends on the resting state's tally: it stops at that count, and of the seeded walks (all
  // equal and unbiased) it plays the first that reaches the count within the run's time. Each T cell
  // walks on its own seeded stream, so a walk is tried as a dry run of the same step with only the cells
  // that can dock, without drawing. Motion and reduced motion step alike.
  function startWalk(S, seed) {
    for (const T of S.ts) {
      T.rand = F.rng(seed + 101 * (T.i + 1));
      const a = T.rand() * Math.PI * 2;
      T.vx = Math.cos(a) * S.speed; T.vy = Math.sin(a) * S.speed;
    }
  }
  const canDockKind = (S, T) => T.kind === 'cd8' && (S.snap.mode !== 'none' || T.isMatch);
  function cloneSim(S) {
    return {
      ...S, dry: true, t: 0, killed: 0,
      cancers: S.cancers.map((c) => ({
        idx: c.idx, spec: c.spec, alive: c.alive, dying: false, hp: 1, dockedBy: null,
        targets: { ag: c.targets.ag.map((p) => ({ ...p })), gp100: c.targets.gp100.map((p) => ({ ...p })) },
      })),
      ts: S.ts.filter((T) => canDockKind(S, T)).map((T) => ({ ...T, target: null, pin: null, bridgeEl: null })),
    };
  }
  const simDone = (S) => S.t >= S.duration - 1e-9 || (S.target > 0 && S.killed >= S.target);
  function pickWalk(S) {
    const base = (S.layout === 'compact' ? 5101 : S.layout === 'tablet' ? 6101 : 7101) + state.seed * 977;
    const seedOf = (k) => base + k * 7919;
    if (!S.target) { startWalk(S, seedOf(0)); return; }
    const t0 = performance.now();
    for (let k = 0; k < 600 && (k < 4 || performance.now() - t0 < 120); k++) {
      startWalk(S, seedOf(k));
      const D = cloneSim(S);
      while (!simDone(D)) stepSim(D, SIM_DT);
      if (D.killed >= S.target) { startWalk(S, seedOf(k)); return; }
    }
    // none within the run's time: play the first walk for as long as it takes to reach the count
    startWalk(S, seedOf(0));
    const D = cloneSim(S);
    D.duration = 120;
    while (!simDone(D)) stepSim(D, SIM_DT);
    S.duration = Math.max(SIM_SECONDS, D.t + 0.5);
    startWalk(S, seedOf(0));
  }

  function stepSim(S, dt) {
    S.t += dt;
    const { box, keepRects, speed, cancers, ts, snap, bridgeLayer, Z, layout, dry } = S;

    for (const T of ts) {
      if (T.cool > 0) T.cool = Math.max(0, T.cool - dt);
      if (T.state === 'dock') {
        T.dockT += dt;
        const c = T.target;
        if (!c || !c.alive) {
          releaseSimT(S, T);
          continue;
        }
        const killDur = snap.mode === 'antibody' ? 1.85 : 2.1;
        if (T.dockT >= killDur && !(S.target > 0 && S.killed >= S.target)) {
          // Target dies by apoptosis; killer detaches intact!
          c.alive = false;
          S.killed++;
          if (!dry) {
            c.holder.replaceChildren();
            drawClusterCell(c.holder, c.spec, c.idx, layout, snap, { aliveOverride: false });
            drawn?.readout?.setCount(S.killed);
          }
          releaseSimT(S, T);
        }
        continue;
      }

      // Equal unbiased random walk for ALL T cells
      const turn = (T.rand() - 0.5) * 4.2 * dt;
      const curA = Math.atan2(T.vy, T.vx) + turn;
      T.vx = Math.cos(curA) * speed;
      T.vy = Math.sin(curA) * speed;
      T.x += T.vx * dt;
      T.y += T.vy * dt;

      // Stay inside field box
      const m = T.isMatch ? T.r + 3.4 * Z.lock : T.r;   // the matching one with its receptor
      if (T.x < box.x + m) { T.x = box.x + m; T.vx = Math.abs(T.vx); }
      if (T.x > box.x + box.w - m) { T.x = box.x + box.w - m; T.vx = -Math.abs(T.vx); }
      if (T.y < box.y + m) { T.y = box.y + m; T.vy = Math.abs(T.vy); }
      if (T.y > box.y + box.h - m) { T.y = box.y + box.h - m; T.vy = -Math.abs(T.vy); }

      // Keep clear of field label keep-out rects so audit stays clean mid-sim!
      for (const k of keepRects) {
        const x0 = T.x - T.r - 4, x1 = T.x + T.r + 4, y0 = T.y - T.r - 4, y1 = T.y + T.r + 4;
        if (x1 <= k.x || x0 >= k.x + k.w || y1 <= k.y || y0 >= k.y + k.h) continue;
        const dl = x1 - k.x, dr = k.x + k.w - x0, du = y1 - k.y, dd = k.y + k.h - y0;
        const m = Math.min(dl, dr, du, dd);
        if (m === dl) { T.x -= dl; T.vx = -Math.abs(T.vx); }
        else if (m === dr) { T.x += dr; T.vx = Math.abs(T.vx); }
        else if (m === du) { T.y -= du; T.vy = -Math.abs(T.vy); }
        else { T.y += dd; T.vy = Math.abs(T.vy); }
      }

      // Soft bounce off cancer cells; check physical contact for recognition / bridging
      for (const c of cancers) {
        const dx = T.x - c.spec.x, dy = T.y - c.spec.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minD = (c.alive ? c.spec.r : c.spec.r * 0.72) + T.r + 5;
        if (dist < minD) {
          const nx = dx / dist, ny = dy / dist;
          T.x = c.spec.x + nx * minD;
          T.y = c.spec.y + ny * minD;
          const vn = T.vx * nx + T.vy * ny;
          if (vn < 0) { T.vx -= 1.8 * vn * nx; T.vy -= 1.8 * vn * ny; }

          // Only experienced CD8s rapidly kill (CD4s patrol/carry CD3 without rapid lysis)
          if (c.alive && T.kind === 'cd8' && T.cool <= 0 && !c.dockedBy) {
            let canDock = false, pin = null;
            if (snap.mode === 'none' && snap.class1 && T.isMatch) {
              pin = c.targets.gp100[0];
              if (pin && Math.hypot(T.x - pin.x, T.y - pin.y) < T.r + 22) canDock = true;
            } else if (snap.mode === 'antibody') {
              pin = c.targets.ag.find((p0) => !p0.busy && Math.hypot(T.x - p0.x, T.y - p0.y) < T.r + 24);
              if (pin) canDock = true;
            } else if (snap.mode === 'tcr' && snap.class1 && !snap.otherHla) {
              pin = c.targets.gp100[0];
              if (pin && !pin.busy && Math.hypot(T.x - pin.x, T.y - pin.y) < T.r + 26) canDock = true;
            }
            if (canDock && pin) {
              T.state = 'dock'; T.target = c; T.pin = pin; T.dockT = 0;
              c.dockedBy = T; pin.busy = true;
              const gap = T.r * 1.2 + (snap.mode === 'none' ? 2.6 + 2.6 * Z.key : Z[snap.mode]);
              const [tx, ty] = polar(pin.x, pin.y, gap, pin.norm);
              T.x = clamp(tx, box.x + T.r, box.x + box.w - T.r);
              T.y = clamp(ty, box.y + T.r, box.y + box.h - T.r);
              if (dry) break;
              const kt = drawSimT(T, layout, pin, snap.mode);
              pin.cap?.setAttribute('visibility', 'hidden');   // the drug that waited on this pin is the one that bridges
              if (snap.mode === 'none') {
                contactPlus(T.bridgeEl = g(bridgeLayer), pin.x, pin.y, pin.norm, Z, layout === 'compact');
              } else {
                const [ex, ey] = kt.edge(pin.norm + 180, 0);
                T.bridgeEl = drugPin(bridgeLayer, snap.mode, Z, [T.x + ex, T.y + ey], [pin.x, pin.y]);
              }
              break;
            }
          }
        }
      }
    }

    // T cells give way to one another, so that none hides another. One that can dock yields only to its like (and a
    // docked one to nobody), so its walk is the same in the dry run, which leaves the others out.
    const can = (T) => canDockKind(S, T);
    // the room a cell takes: a docked one is drawn larger and longer, the match with its ring
    const room = (T) => (T.state === 'dock' ? T.r * 1.35 + (T.isMatch ? Z.halo : 0) : T.r + (T.isMatch ? 5 : 0));
    for (let i = 0; i < ts.length; i++) {
      for (let j = i + 1; j < ts.length; j++) {
        const A = ts[i], B = ts[j], dx = B.x - A.x, dy = B.y - A.y, need = room(A) + room(B) + 2;
        if (Math.abs(dx) > need || Math.abs(dy) > need) continue;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= need) continue;
        const fa = A.state === 'dock' ? 0 : can(A) === can(B) ? 1 : can(A) ? 0 : 2;
        const fb = B.state === 'dock' ? 0 : can(A) === can(B) ? 1 : can(B) ? 0 : 2;
        const push = Math.min(speed * dt * 1.2, (need - d) / 2) / d;
        A.x = clamp(A.x - dx * push * fa, box.x + A.r, box.x + box.w - A.r);
        A.y = clamp(A.y - dy * push * fa, box.y + A.r, box.y + box.h - A.r);
        B.x = clamp(B.x + dx * push * fb, box.x + B.r, box.x + box.w - B.r);
        B.y = clamp(B.y + dy * push * fb, box.y + B.r, box.y + box.h - B.r);
      }
    }
    // and to a bridge: none walks over the drug between a docked cell and its target
    for (const D of ts) {
      if (D.state !== 'dock') continue;
      const mx = (D.x + D.pin.x) / 2, my = (D.y + D.pin.y) / 2;
      for (const T of ts) {
        if (T.state === 'dock') continue;
        const dx = T.x - mx, dy = T.y - my, need = T.r + 0.45 * Z.sub + 3, d = Math.hypot(dx, dy) || 0.01;
        if (d >= need) continue;
        const push = Math.min(speed * dt * 2, need - d) / d;
        T.x = clamp(T.x + dx * push, box.x + T.r, box.x + box.w - T.r);
        T.y = clamp(T.y + dy * push, box.y + T.r, box.y + box.h - T.r);
      }
    }
    if (!dry) for (const T of ts) T.wg.setAttribute('transform', `translate(${fx(T.x)},${fx(T.y)})`);
  }

  function stepLiveSim(dt) {
    if (!sim || simDone(sim)) return;
    stepSim(sim, dt);
    if (simDone(sim)) {
      pauseSim(true);
      ctx.announce(`Simulation finished. ${sim.killed} of 8 cancer cells destroyed.`);
    }
  }

  function releaseSimT(S, T) {
    if (T.target && T.target.dockedBy === T) T.target.dockedBy = null;
    if (T.pin) { T.pin.busy = false; if (!S.dry) T.pin.cap?.setAttribute('visibility', 'visible'); }
    T.state = 'roam'; T.target = null; T.pin = null; T.dockT = 0; T.cool = 0.9;
    if (S.dry) return;
    T.bridgeEl?.remove(); T.bridgeEl = null;
    drawSimT(T, S.layout);
    T.wg.setAttribute('transform', `translate(${fx(T.x)},${fx(T.y)})`);
  }

  const advanceSim = fixedStep(stepLiveSim, { dt: SIM_DT, max: 4 });
  const simLoop = ctx.loop((dt) => {
    if (!simActive || !sim) { simLoop.pause(); return; }
    advanceSim(dt);
  }, { autoplay: false });

  function startSim() {
    handApi?.cancel();
    names.hide();
    sim = buildLiveSim();
    drawn?.readout?.setCount(0);
    // the cells that the labels' leaders and the close-up's lines led to are on the move: the lines go, the words stay
    drawn?.sourceG?.setAttribute('visibility', 'hidden');
    // (and with them the words that only stand under a cell)
    if (drawn) for (const n of drawn.FL.labs.querySelectorAll('.fk-lead, .fk-lead-dot, .br-idle')) n.setAttribute('visibility', 'hidden');
    if (RM()) {
      // Reduced motion: advance synchronously to the end state, in the same steps as the run with motion
      while (sim && !simDone(sim)) stepSim(sim, SIM_DT);
      simActive = false;
      simLoop.pause();
      playBtn?.set(false);
      names.sync();
      ctx.announce(`Simulation end state: ${sim?.killed ?? 0} of 8 cancer cells destroyed.`);
      return;
    }
    simActive = true;
    simLoop.play();
    playBtn?.set(true);
    ctx.announce('Simulation running');
  }

  function pauseSim(silent = false) {
    if (!simActive && !simLoop.playing) return;
    simActive = false;
    simLoop.pause();
    playBtn?.set(false);
    names.sync();
    if (!silent) ctx.announce('Simulation paused');
  }

  // ==================================================================== stage draw & state transitions
  function drawScene(root, L) {
    handApi?.destroy();
    handApi = null;
    pauseSim(true);
    sim = null;
    const snap = SNAPSHOTS[stateKeyOf(state)];
    if (L.name === 'compact') drawn = drawCompact(root, L, snap);
    else if (L.name === 'tablet') drawn = drawTablet(root, L, snap);
    else drawn = drawDesktop(root, L, snap);
    footN.textContent = String(drawn.field?.totalT ?? 42);
    handApi = attachHandsOn(root, drawn, snap);
    names.sync();
  }

  stageHandle = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 9.4: Bridging T cells to a tumor' },
    draw: drawScene,
  });

  function applyState({ announce = true, runSim = false } = {}) {
    names.hide();
    pauseSim(true);
    setCaption();
    stageHandle.redraw();
    names.sync();
    if (runSim) {
      startSim();
    } else if (announce) {
      const snap = SNAPSHOTS[stateKeyOf(state)];
      ctx.announce(`${snap.headline}. ${snap.destroyed} of 8 cancer cells destroyed.`);
    }
  }

  // ==================================================================== controls (100% parity with main + states JSON)
  playBtn = ctx.ui.playPause({
    playing: false,
    onChange: (on) => {
      if (on) {
        if (sim && !simDone(sim) && !RM()) {
          handApi?.cancel();
          simActive = true;
          simLoop.play();
          ctx.announce('Simulation running');
        } else {
          startSim();
        }
      } else {
        pauseSim();
      }
    },
  });

  const engSeg = ctx.ui.segmented({
    label: 'Engager',
    value: 'none',
    options: [
      { value: 'none', label: 'None' },
      { value: 'antibody', label: 'Antibody-based (e.g., blinatumomab, tarlatamab)' },
      { value: 'tcr', label: 'TCR-based (tebentafusp)' },
    ],
    onChange: (v) => {
      state.mode = v;
      if (v !== 'tcr') state.hla = 'a02';
      applyState();
    },
  });
  engSeg.el.classList.add('br-engager');

  ctx.ui.toggle({
    label: 'Tumor loses MHC class I',
    checked: false,
    onChange: (on) => {
      state.hidden = on;
      applyState();
    },
  });

  ctx.ui.button({
    label: 'Replay',
    icon: 'replay',
    variant: 'ghost',
    small: true,
    onClick: () => {
      state.seed++;
      applyState({ announce: false, runSim: !RM() });
      if (RM()) {
        const snap = SNAPSHOTS[stateKeyOf(state)];
        ctx.announce(`Replayed. ${snap.destroyed} of 8 cancer cells destroyed.`);
      }
    },
  });

  ctx.on(hlaBtn, 'click', () => {
    state.hla = state.hla === 'a02' ? 'other' : 'a02';
    applyState();
  });

  ctx.ui.legend([
    { label: 'Killer T cell', color: C.cd8, shape: 'circle' },
    { label: 'Helper T cell', color: C.cd4, shape: 'circle' },
    { label: 'The one T cell whose receptor matches', color: ROLE.gold.line, shape: 'ring' },
    { label: 'Cancer cell', color: C.cancer, shape: 'circle' },
  ]);

  return {
    pause() { pauseSim(true); },
    destroy() {
      pauseSim(true);
      handApi?.destroy();
      names.hide();
    },
  };
}
