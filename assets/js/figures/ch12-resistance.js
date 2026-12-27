// ch12-resistance · Figure 12.1 "Where the cycle breaks", on the Focus kit (assets/js/focus/).
//
// FIGURE-AUDIT §2B: this figure DIAGNOSES. One large scene shows one break; a small wheel beside it (the
// cancer-immunity cycle, a locator) says where on the cycle it sits. The reader picks one of seven
// resistance mechanisms (chips; a select on phones) and can add anti-PD-1 (a switch, off on every chip
// change). Vignettes 1 and 3 are the same killer T cell on the same cancer cell, same place and size,
// with one thing changed at the contact; the others are earlier pictures with one part broken:
//   1 Brake on       a lens on the contact: the receptor on its peptide (ring, "+") and PD-1 on PD-L1 ("−"), a second PD-1
//                    beside it with nothing to bind; the granules wait behind the nucleus. PD-1 stands by twos, on the
//                    cells as in the lens, for the drug's antibody holds two, one with each arm. Drug: every pair held,
//                    PD-L1 let go and free beside them, the "−" goes out, the granules gather, one docks, the cell dies, what it carried paling with it.
//                    On a phone the two cells stand side by side, and the lens lies as they do.
//   2 Nothing new    five killed cells, paler, kept their neoantigen; three of one hatched subclone, with self
//                    peptides only, divide. A short non-looping sequence (Replay): living cells showing one, 5 of 8 → 0 of 3.
//   3 Shop window    no MHC class I pins (they sink into the ER); in the lens the receptor stands over an empty,
//                    dashed place, and the ER under the membrane holds the chains by their stalks.
//                    "Who else could detect it?": the T cell steps aside and an NK cell docks in its place, the
//                    lens on its contact: NKG2D on a stress ligand ("+"), the inhibitory receptor over nothing (no
//                    brake), a granule firing; the cell dies.
//   4 Interferon     IFN-γ dimers bind the same receptor on both cells; JAK1 and JAK2 relay STAT1 into one nucleus;
//                    the other cell has one JAK's place empty, so nothing is passed on, and it is dividing (late anaphase).
//   5 Excluded       a packed nest in a woven collagen wall: seven T cells held in the wall's outer fibres, by the
//                    vessel they came in; with the drug each is capped and none has moved ("0 of 7").
//   6 Idle DCs       an immature dendritic cell takes up what dead cells left and travels to a node, where a ⊣ stands
//                    before its one naive T cell; one T cell ringed by suppressors; T-cell activity at one sixth, half with the drug (Illustrative).
//   7 Host factors   a static trio (HLA, gut bacteria, medicines) with arrows to the node and the tumor; the medicines' goes
//                    to the gut bacteria, through which antibiotics act.
// The wheel is ch07-cycle's small one: seven steps on a road coloured by place, numbered and named; a marked step is a round
// plate of its place with two or three cells in it, and its state ("broken", "weak", "repaired"), a ⊣ after a broken one; the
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
// slide to the contact, the cell shrinks; MHC pins sink into the ER; an NK cell docks and kills; IFN-γ
// travels and STAT1 enters the nucleus; the kills and divisions of vignette 2). Reduced motion lands on end states.
// Hover, tap or keyboard names any cell or molecule (F.namer).
import * as F from '../focus/index.js';
import { MOLECULES } from '../focus/shapes.js';
import { STEPS, MECHANISMS } from './shared/cycle-data.js';

const ID = 'ch12-resistance';
const { I, INK, ROLE } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;

const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 760 }, compact: { w: 328, h: 768 } };

// ------------------------------------------------------------------ the mechanisms (rulings held here)
// marks: the wheel's marked steps; emb: the emblem variant at a marked step (default 'ok')
const MARKS = {
  'brake-on': { marks: { 7: 'broken' }, drug: { 7: 'repaired' }, emb: { 7: 'broken' } },
  'nothing-new': { marks: { 1: 'weak', 6: 'broken' }, emb: { 1: 'broken', 6: 'self' }, tags: { 1: 'weak: few mutations' } },
  'shop-window': { marks: { 6: 'broken' }, emb: { 6: 'broken' } },
  deaf: { marks: { 6: 'weak', 7: 'weak' }, emb: { 6: 'weak' } },
  excluded: { marks: { 5: 'broken', 4: 'weak' }, emb: { 4: 'weak', 5: 'broken' } },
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
  hider: ['Cancer cell without B2M', ['MHC class I needs this small partner chain', 'to reach the surface, so none is there.']],
  dying: ['Dying cancer cell', 'It dies by apoptosis: it shrinks and breaks up.'],
  tcr: ['T-cell receptor', 'It reads a peptide held by MHC class I.'],
  mhcNeo: ['MHC class I with a neoantigen', 'A mutated peptide on display: the T cell’s target.'],
  mhcSelf: ['MHC class I with a self peptide', 'A normal peptide: nothing to react to.'],
  pd1: ['PD-1', 'A brake receptor on the T cell.'],
  pdl1: ['PD-L1', 'On the cancer cell. Bound to PD-1, it brakes the T cell.'],
  drug: ['Anti-PD-1 antibody (the drug)', 'It covers PD-1, so PD-L1 cannot bind it.'],
  stress: ['Stress ligand', 'Raised by stressed cells, many cancer cells among them. NK cells read it as “+”.'],
  granule: ['Lytic granules', 'Perforin and granzymes. Released at the contact, they make the target die.'],
  sac: ['MHC class I held inside', ['Without its small partner chain, B2M (dashed),', 'it stays in the cell and is broken down.']],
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
  collagen: ['Collagen wall', 'Dense fibers around the tumor, laid down by fibroblasts.'],
  tgfb: ['TGF-β', 'A cytokine that drives scarring and helps hold T cells in the wall.'],
  nest: ['Cancer cells', 'The tumor’s core, out of the T cells’ reach.'],
  vessel: ['Blood vessel', 'T cells, and the drug, reach the tumor in the blood.'],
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
// the lymph node's tissue, the same wherever it stands: B-cell follicles under the capsule round the T cells' field
const CORTEX = { core: [0.72, 0.68], follicles: [-160, -113, -64, 60, 109, 157], fr: 0.21, cells: 'stipple' };

// ------------------------------------------------------------------ geometry per layout
// wheel: centre, radius, road width, medallion and badge radii; side: the status/verdict column
function geom(name) {
  if (name === 'desktop') {
    return {
      name, form: 'wide',
      W: { cx: 230, cy: 208, R: 96, road: 33, mr: 31, br: 11, names: true, zones: { tumor: [-14, -36], node: [26, -9], blood: [1, 40] } },
      status: { x: 230, y: 398, anchor: 'middle' },
      verdict: { x: 52, y: 452, chars: 40, key: true },
      // the scene's frame: desktop units as drawn
      T: { X: (x) => x, Y: (y) => y, S: (r) => r },
    };
  }
  if (name === 'tablet') {
    return {
      name, form: 'wide',
      W: { cx: 206, cy: 158, R: 81, road: 28, mr: 26, br: 10, names: true, zones: { tumor: [-6, -30], node: [21, -7], blood: [0, 32] } },
      side: { x: 414, y: 92, chars: 24, head: 18 },
      T: { X: (x) => 12 + (x - 430) * 0.8, Y: (y) => 262 + (y - 12) * 0.8, S: (r) => r * 0.8 },
    };
  }
  return {
    name, form: 'tall',
    // everything 22 units higher than the scenes' own numbers
    W: { cx: 88, cy: 112, R: 60, road: 22, mr: 18.5, br: 9, names: false, zones: null },
    side: { x: 178, y: 74, chars: 22, head: 13 },
    T: { X: (x) => x, Y: (y) => y - 22, S: (r) => r },
  };
}

// ------------------------------------------------------------------ the figure's own parts
/** the first place where a line from o along the unit vector u meets a closed outline P (moved by off) → [x, y] or null */
function strike(P, o, u, off = [0, 0]) {
  let best = null;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ax = P[j][0] + off[0] - o[0], ay = P[j][1] + off[1] - o[1], bx = P[i][0] + off[0] - o[0], by = P[i][1] + off[1] - o[1];
    const sa = ax * u[1] - ay * u[0], sb = bx * u[1] - by * u[0];
    if ((sa > 0) === (sb > 0)) continue;
    const k = sa / (sa - sb), t = (ax + (bx - ax) * k) * u[0] + (ay + (by - ay) * k) * u[1];
    if (t > -2 && (best == null || t < best)) best = t;
  }
  return best == null ? null : [o[0] + u[0] * best, o[1] + u[1] * best];
}
/** a molecule of the kit's standing frame set on a cell's outline: drawn by draw(g) with its foot at (0, 0), growing
 *  up, and turned to grow along ang */
const stood = (p, x, y, ang, draw) => draw(F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(ang + 90)})` }));
const NO_B2M = MOLECULES.pmhc.parts.find((q) => q.id === 'b2m').S.outline;   // the outline of B2M, in ångströms from the molecule's middle
/** a stretch of rough ER, large: one sac in its bilayer, ribosomes on its outer face, and in its lumen class I heavy
 *  chains without B2M, each held in the sac's membrane by its stalk, with nothing in its groove, leaning; beside each,
 *  under its platform, the place of the B2M it lacks, dashed as everything missing is.
 *  (x, y) the sac's middle; s px per nm for the chains. → { grp, chains: [g], at: [[x, y]] } */
function erHolding(p, { x, y, w, h, s, n = 3, th = 9 }) {
  const grp = F.g(p, { class: 'r12-er' }), hw = w / 2, hh = h / 2, pts = [], T = F.membraneTone('cancer', 'context'), t = F.tone('cancer');
  const wave = (u) => Math.sin(u / 27 + 0.6) * h * 0.04;
  for (let i = 0; i <= 18; i++) { const u = -hw + hh + ((w - h) * i) / 18; pts.push([x + u, y - hh + th / 2 + wave(u)]); }
  for (let i = 1; i < 18; i++) { const a = (-90 + i * 10) * D2R; pts.push([x + hw - hh + Math.cos(a) * (hh - th / 2), y + Math.sin(a) * (hh - th / 2) + wave(hw - hh)]); }
  for (let i = 18; i >= 0; i--) { const u = -hw + hh + ((w - h) * i) / 18; pts.push([x + u, y + hh - th / 2 + wave(u)]); }
  for (let i = 1; i < 18; i++) { const a = (90 + i * 10) * D2R; pts.push([x - hw + hh + Math.cos(a) * (hh - th / 2), y + Math.sin(a) * (hh - th / 2) + wave(-hw + hh)]); }
  F.el('path', { d: F.polyD(pts, true), fill: F.mix(F.tone('cancer', 'context').wash, INK.paper, 0.6), class: 'fk-ground', 'data-fk-ground': '' }, grp);
  const M = F.membranePath(grp, pts, th, T, { closed: true, level: 'bands' }), rr = Math.max(1.5, 0.3 * s), step = rr * 4.4, len = 2 * (w - h) + Math.PI * (h - th), nr = Math.round(len / step);
  // (the path runs clockwise: its outer face is on its left)
  let ribo = '';
  for (let i = 0; i < nr; i++) { const [rx, ry] = M.at((i + 0.5) / nr, th / 2 + rr * 1.05); ribo += I.toD(I.ellipse(rx, ry, rr * 1.12, rr * 0.92, i * 47, 6), 1); }
  F.el('path', { d: ribo, fill: F.mix(t.line, t.nuc, 0.35), class: 'fk-ground', 'data-fk-ground': '' }, grp);
  const chains = [], at = [], lean = [-7, 4, 9, 5];
  for (let i = 0; i < n; i++) {
    const cx = x + ((i + 0.5) / n - 0.5) * (w - h * 0.9), fy = y + hh - th + wave(cx - x), g = F.g(grp, { transform: `rotate(${lean[i % 4]} ${F.fx(cx)} ${F.fx(fy)})` });
    // (behind the chain and drawn a little out from its seat, so that most of the outline shows)
    F.el('path', { d: NO_B2M, transform: `translate(${F.fx(cx + 1.5 * s)} ${F.fx(fy + 1.15 * s)}) scale(${F.fx(s * 100) / 1000})`, fill: INK.paper, stroke: INK.type2, 'stroke-width': 1.2, 'stroke-dasharray': '2.8 1.9', 'vector-effect': 'non-scaling-stroke', class: 'fk-absent' }, g);
    F.mhc1(g, { x: cx, y: fy, s, dir: -1, th: (0.72 * th) / s, peptide: 'none', b2m: false, labels: false });
    chains.push(g); at.push([cx, fy]);
  }
  return { grp, chains, at };
}
const ARMS = 5.5 / 7, HINGE = 6 / 7;   // a yPin's half-width across its arms' ends and its hinge's height over them, per px of size
/** where two pins 2 w apart stand on a cell's surface at deg: the middle of the chord between their feet, its outward normal, and
 *  how far the cell bulges over it */
function pairSeat(cell, deg, w) {
  const d = Math.asin(Math.min(0.9, w / cell.r)) / D2R, [ax, ay] = cell.edge(deg - d, 0), [bx, by] = cell.edge(deg + d, 0), [ex, ey] = cell.edge(deg, 0);
  const x = (ax + bx) / 2, y = (ay + by) / 2, n = Math.atan2(by - ay, bx - ax) / D2R - 90;
  return { n, over: Math.max(0, (ex - x) * Math.cos(n * D2R) + (ey - y) * Math.sin(n * D2R)), at: (u, v) => F.polar(...F.polar(x, y, v, n), u, n + 90) };
}
/** a free T-cell receptor on a cell: cup, its size */
const receptor = (p, { x, y, ang, cup, len = cup * 1.55, emph }) => F.tcrPin(p, { x, y, ang, cup, len, emph });
/** MHC class I on a cell of a scene: with the cell's own peptide ('pep'), or the mutated one ('hot': grey, its changed residue red) */
const classI = (p, kind, o) => (kind === 'hot' ? F.mutPin(p, o) : F.mhcPin(p, o));
/** the tumor-associated macrophage: the kit's, in a macrophage's own orange */
function tumourMacrophage(p, o) {
  const cell = F.tam(p, o), S = F.cellSet('macrophage'), c = F.quiet(S.cyt, o.emph), n = F.quiet(S.nuc, o.emph);
  cell.recolor({ lit: c.base, sh: F.mix(c.base, c.deep, 0.6), nuc: n.base, nucSh: n.deep });
  for (const v of cell.grp.querySelectorAll('.fk-vacuoles')) { v.setAttribute('fill', c.paper); v.setAttribute('stroke', INK.pen); }
  return cell;
}
/** an idle dendritic cell: a full, rounded body with a few short, blunt arms and the vacuoles of a cell still eating.
 *  STUBS: each arm's [deg, reach past the body, half its width], in shares of r */
const STUBS = [[-158, 0.36, 0.2], [-112, 0.58, 0.17], [-42, 0.4, 0.23], [16, 0.6, 0.18], [62, 0.3, 0.2], [128, 0.52, 0.19]];
function idleDC(p, { x, y, r, emph = 'subject' }) {
  const pts = [], n = STUBS.length, on = (a, d, off = 0) => { const c = Math.cos(a * D2R), q = Math.sin(a * D2R); return [c * d - q * off, q * d + c * off]; };
  STUBS.forEach(([a, h, q], i) => {
    const w = r * q, R = r * (1 + h), next = STUBS[(i + 1) % n][0] + (i === n - 1 ? 360 : 0);
    pts.push(on(a, r * 0.95, -w * 1.55), on(a, r * 1.1, -w * 1.02), on(a, R - w * 0.6, -w * 0.98), on(a, R, 0), on(a, R - w * 0.6, w * 0.98), on(a, r * 1.1, w * 1.02), on(a, r * 0.95, w * 1.55));
    if (next - a > 50) pts.push(on((a + next) / 2, r * (0.95 + 0.04 * (i % 2))));
  });
  const cell = F.shapedCell(p, { x, y, r, shape: pts, entity: 'dc', emph, seed: 4, nucleus: { at: [-0.12, 0.08], rx: r * 0.44, ry: r * 0.36, ang: 28, dent: { ang: -60, depth: 0.2 }, nucleoli: 1 } });
  const c = cell.body.tone || F.quiet(F.CELL.dc.cyt, F.emphOf(emph));
  const vac = F.g(cell.grp);
  for (const [u, v, q] of [[0.52, -0.42, 0.14], [0.62, 0.1, 0.08], [-0.5, 0.56, 0.1], [0.24, 0.66, 0.125], [-0.62, -0.34, 0.07]].slice(0, r < 14 ? 2 : 5)) F.el('circle', { cx: F.fx(x + u * r), cy: F.fx(y + v * r), r: F.fx(q * r), fill: c.paper, stroke: F.inkAt(emph), 'stroke-width': 0.8 }, vac);
  return cell;
}
/** a fibroblast in the wall: a spindle whose ends are drawn out along the fibres, with a long oval nucleus */
function spindle(p, { x, y, len, w, ang, seed }) {
  const L = len / 2, W = w / 2, c = Math.cos(ang * D2R), q = Math.sin(ang * D2R), b = (seed % 2 ? 1 : -1) * 0.14 * W, k = 0.94 + (seed % 3) * 0.07;
  const top = [[-L, 0], [-L * 0.74, -0.16], [-L * 0.48, -0.44], [-L * 0.2, -0.92 * k], [L * 0.1, -0.98 * k], [L * 0.38, -0.56], [L * 0.7, -0.18]], bot = [[L, 0], [L * 0.72, 0.16], [L * 0.44, 0.46], [L * 0.16, 0.94], [-L * 0.14, 0.98], [-L * 0.42, 0.52], [-L * 0.72, 0.18]];
  const shape = [...top, ...bot].map(([u, v]) => { const vv = v * W + b * (1 - (u / L) ** 2) * 2; return [u * c - vv * q, u * q + vv * c]; });
  return F.shapedCell(p, { x, y, r: w, shape, entity: 'fibroblast', emph: 0.86, lw: 1.15, level: 'M', seed, dL: 0.03, nucleus: { at: [0, 0], rx: Math.min(L * 0.32, w * 0.62), ry: W * 0.56, ang, nucleoli: 1 } });
}
/** the two chromosome sets of a cell in late anaphase, drawn apart along the axis (ang: from the first daughter to the
 *  second) by the spindle: each chromosome a bent rod led by one end, its arm trailing. d: each set's way from the
 *  middle; pole: the poles'; hw: half a set's width; r: the cell's nominal radius */
function drawnApart(p, { x, y, ang, d, pole, hw, r }) {
  const g0 = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(ang)})` }), cy = F.CELL.cancer.cyt, cn = F.CELL.cancer.nuc, n = 6, w = r * 0.078;
  const long = [1, 0.72, 1.12, 0.86, 1.05, 0.7], ahead = [0, 0.5, -0.2, 0.55, 0.1, -0.1];
  let fib = '', between = '', rods = '';
  for (const q of [-1, 1]) for (let i = 0; i < n; i++) {
    const c = q > 0 ? (i + 2) % n : i, v = ((i + 0.5) / n - 0.5) * 2 * hw, bow = Math.sign(v) * w * (0.5 + 0.25 * (c % 2)), u = q * (d - Math.abs(v) * 0.2 + ahead[c] * w), a = r * 0.2 * long[c];
    fib += `M${F.fx(q * pole)},0L${F.fx(u)},${F.fx(v)}`;
    rods += `M${F.fx(u)},${F.fx(v)}Q${F.fx(u - q * a * 0.6)},${F.fx(v + bow * 0.2)} ${F.fx(u - q * a)},${F.fx(v + bow)}`;
  }
  for (const v of [-0.6, 0, 0.6]) between += `M${F.fx(-d + r * 0.24)},${F.fx(v * hw * 0.86)}Q0,${F.fx(v * hw * 1.02)} ${F.fx(d - r * 0.24)},${F.fx(v * hw * 0.86)}`;
  const st = { fill: 'none', stroke: F.mix(cy.core, cy.deep, 0.35), 'stroke-width': F.fx(Math.max(0.7, r * 0.015)), 'stroke-linecap': 'round' }, rod = { d: rods, fill: 'none', 'stroke-linecap': 'round' };
  F.el('path', { ...st, d: fib, opacity: 0.8 }, g0);
  F.el('path', { ...st, d: between, opacity: 0.6 }, g0);
  F.el('path', { ...rod, stroke: INK.pen, 'stroke-width': F.fx(w + 1.4) }, g0);
  F.el('path', { ...rod, stroke: F.mix(cn.deep, cn.base, 0.45), 'stroke-width': F.fx(w) }, g0);
  return g0;
}
/** the two hairlines from a source ring to its lens, as wide apart as the ground between the cells allows: each leaves
 *  the ring's rim and reaches the lens's, clear px from every outline in solids (polygons). most: the widest they may
 *  open, as a share of the two circles' common tangents. → [[from, to], [from, to]] */
function cone(ring, lens, solids, clear, most = 1) {
  const phi = Math.atan2(lens.y - ring.y, lens.x - ring.x), dist = Math.hypot(lens.x - ring.x, lens.y - ring.y), beta = Math.acos((ring.r - lens.r) / dist);
  const on = (o, a) => [o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r], rough = solids.map((P) => P.filter((_, i) => i % 3 === 0));
  const free = (a, b) => { for (let i = 0; i <= 20; i++) { const x = a[0] + ((b[0] - a[0]) * i) / 20, y = a[1] + ((b[1] - a[1]) * i) / 20; if (rough.some((P) => I.edgeDist(P, x, y) > -clear)) return false; } return true; };
  return [-1, 1].map((q) => {
    for (let k = most; k > 0.08; k -= 0.04) for (let j = 1; j > 0.05; j -= 0.08) {   // k: the share of the full spread the lens's end takes; j: the ring's
      const ta = phi + q * beta * j, a = on(ring, ta), b = on(lens, phi + Math.PI - q * (Math.PI - beta) * k);
      if ((b[0] - a[0]) * Math.cos(ta) + (b[1] - a[1]) * Math.sin(ta) > 0 && free(a, b)) return [a, b];
    }
    return [on(ring, phi), on(lens, phi + Math.PI)];
  });
}
/** the interferon-gamma receptor in a cell's membrane, at a size of its own: two chains drawn together round an
 *  interferon dimer, a JAK on each tail inside. (x, y) on the outline, ang outward; s px per nm. jaks: for each tail 'on' (it
 *  carries its phosphate and relays), 'idle' (present, nothing to relay) or 'lost' (its place, dashed).
 *  → { chains, jaks: [g], seat, at: { ifn, jak: [2], end } }: seat, the page point of the interferon; end, just inside the JAKs */
function ifnReceptor(p, inside, { x, y, ang, s, jaks }) {
  const turn = ang + 90, map = ([u, v]) => { const c = Math.cos(turn * D2R), q = Math.sin(turn * D2R); return [x + u * c - v * q, y + u * q + v * c]; };
  const chains = stood(p, x, y, ang, (g) => { F.cytokineReceptor(g, { x: 0, y: 0, s, dir: -1, state: 'bound', jak: false, role: 'plum', tm: false }).parts.cytokine?.remove(); return g; });
  const r = 3.5 * s, dx = 4.1 * s, dy = 6.4 * s, gs = [];
  const tailCol = F.mix(F.MOL.plum.base, F.MOL.plum.deep, 0.4);
  [-1, 1].forEach((q, i) => {
    const g = F.g(inside[i], { transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(turn)})` }), kind = jaks[i];
    F.el('path', { d: `M${F.fx(q * 3 * s)},${F.fx(-0.3 * s)}C${F.fx(q * 3 * s)},${F.fx(1.6 * s)} ${F.fx(q * 3.9 * s)},${F.fx(1.6 * s)} ${F.fx(q * dx)},${F.fx(dy - r * 0.8)}`, fill: 'none', stroke: INK.pen, 'stroke-width': F.fx(0.75 * s + 1.8), 'stroke-linecap': 'round' }, g);
    F.el('path', { d: `M${F.fx(q * 3 * s)},${F.fx(-0.3 * s)}C${F.fx(q * 3 * s)},${F.fx(1.6 * s)} ${F.fx(q * 3.9 * s)},${F.fx(1.6 * s)} ${F.fx(q * dx)},${F.fx(dy - r * 0.8)}`, fill: 'none', stroke: tailCol, 'stroke-width': F.fx(0.75 * s), 'stroke-linecap': 'round' }, g);
    if (kind === 'lost') {
      const k = r / 32.5;
      F.el('path', { d: MOLECULES.kinase.whole.S.outline, transform: `translate(${F.fx(q * dx)} ${F.fx(dy + r * 0.12)}) rotate(${q * 14}) scale(${F.fx(k * 1000) / 1000})`, fill: F.mix(F.tone('cancer').lit, INK.paper, 0.45), stroke: INK.pen, 'stroke-width': 1.3, 'stroke-dasharray': '3.4 2.8', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
    } else F.relay(g, { x: q * dx, y: dy, r, ang: q * 14, on: kind === 'on', emph: kind === 'on' ? 'subject' : 0.72 });
    gs.push(g);
  });
  return { chains, jaks: gs, seat: map([0, -6.6 * s]), at: { jak: [map([-dx, dy]), map([dx, dy])], end: map([0, dy + r + 1.2 * s]) } };
}
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ------------------------------------------------------------------ the wheel's medallions
// Each step of the cycle as ch07-cycle's small wheel shows it: a round plate on the ground of its place, two or three cells.
const PALE = 0.24;   // the cells that only say where a plate is
// where a medallion's number sits (deg): off both of its neighbours on the road, so that a chevron or a ⊣ never runs under it
const BADGE = { 1: -135, 2: -45, 3: -45, 4: 110, 5: 70, 6: 135, 7: -135 };
/** variant: ok | weak | broken, and at step 6 self (only the body's own peptides on show), at step 7 kill (the brake released) */
function emblem(p, k, x, y, r, variant) {
  const lens = F.loupe(p, { cx: x, cy: y, r, fill: INK.paper }), g = lens.inner, U = (a) => (a * r) / 100, broken = variant === 'broken', dead = { entity: 'cancer', emph: 'subject' };
  const ground = (kind, seed) => F.tissueGround(g, { kind, texture: false, cx: 0, cy: 0, r: U(108), wobble: 0, cell: U(30), seed });
  const pale = (list) => list.forEach(([cx, cy, cr, seed]) => F.cancerCell(g, { x: U(cx), y: U(cy), r: U(cr), seed, emph: PALE }));
  const lumen = (y0, y1) => F.el('rect', { x: U(-102), y: U(y0), width: U(204), height: U(y1 - y0), fill: F.GROUND.blood, class: 'fk-ground', 'data-fk-ground': '' }, g);
  const wall = (y0, side, w, seed, o = {}) => F.vesselWall(g, { x0: U(-108), x1: U(108), y: U(y0), side, th: U(16), cell: U(w), seed, ...o });
  const bit = (bx, by, role) => F.dot(g, U(bx), U(by), Math.max(1.8, U(6)), role);
  const T = (o) => F.killerT(g, { emph: 'subject', ...o });
  if (k === 1) {
    ground('stroma', 4);
    pale([[-92, 4, 24, 5], [-82, 48, 25, 7], [-50, 84, 25, 3], [-6, 92, 24, 9]]);
    F.burstCell(g, { x: U(-8), y: U(8), r: U(54), ...dead, seed: 6, tear: -46, width: 74, debris: 3 });
    // few of the pieces it spills are mutated
    [[56, -18], [40, 60], [82, -4], [30, -64]].forEach(([bx, by], i) => bit(bx, by, broken && i ? 'pep' : 'hot'));
  } else if (k === 2) {
    ground('stroma', 9);
    F.dendritic(g, { x: U(2), y: U(4), r: U(broken ? 50 : 40), arms: 5, seed: 7, state: broken ? 'immature' : 'mature', pins: !broken && r > 29, emph: 'subject' });
    [[-62, 40], [-52, -52], [50, 58]].slice(0, broken ? 1 : 3).forEach(([bx, by]) => bit(bx, by, 'hot'));
  } else if (k === 3) {
    F.lymphNodeInterior(g, { x: U(-102), y: U(-102), w: U(204), h: U(204), seed: 4 });
    F.dendritic(g, { x: U(-34), y: U(26), r: U(32), arms: 5, seed: 7, state: 'mature', emph: 'context' });
    if (broken) { F.tCell(g, { x: U(38), y: U(-30), r: U(27), state: 'naive' }); F.regT(g, { x: U(14), y: U(50), r: U(27), emph: 'subject' }); }
    else F.tCell(g, { x: U(28), y: U(-20), r: U(37), state: 'dividing', ang: -35 });
  } else if (k === 4) {
    ground('stroma', 5);
    lumen(-64, 50);
    wall(-66, 1, 88, 2); wall(56, -1, 88, 3);
    for (const [bx, by, br, view, ang] of [[-62, 14, 19, 'tilt', 30], [34, -40, 19, 'side', 14], [78, -4, 17, 'face', 0]]) F.redBloodCell(g, { x: U(bx), y: U(by), r: U(br), view, ang, emph: 'context' });
    T(variant === 'weak' ? { x: U(6), y: U(-6), r: U(30) } : { x: U(4), y: U(16), r: U(31), flat: [{ ang: 90, d: U(28) }] });   // weak: it is swept past the wall
  } else if (k === 5) {
    ground('stroma', 8);
    lumen(-102, -46);
    wall(-46, -1, 92, 2, { j0: 0 });
    pale([[-30, 86, 36, 3], [42, 88, 34, 5]]);
    F.collagenBand(g, { x0: U(-104), y0: U(40), x1: U(104), y1: U(40), width: U(30), dense: true, seed: 3 });
    T({ x: U(2), y: U(-6), r: U(30), state: 'activated', polarity: 90, flat: [{ ang: 90, d: U(28) }] });
  } else if (k === 6) {
    F.tissueGround(g, { kind: 'tumour', cx: 0, cy: 0, r: U(108), wobble: 0 });
    const pr = U(6), rim = { ok: [[-100, 1], [-30, 0], [40, 1], [104, 0]], weak: [[70, 0]], self: [[-128, 0], [-74, 0], [-20, 0], [40, 0], [104, 0], [160, 0]], broken: [] }[variant];
    const pins = rim.map(([deg, hot]) => ({ deg, pin: hot ? 'neo' : 'mhc', len: pr * 1.2, r: pr * 0.82 }));
    if (broken || variant === 'self') {
      F.cancerCell(g, { x: U(40), y: U(14), r: U(44), seed: 3, pins: pins.length ? pins : null });
      const t = T({ x: U(-50), y: U(-26), r: U(32), seed: 3 });
      for (const d of [20, 70]) { const [ex, ey, n] = t.edge(d, 0); receptor(t.grp, { x: ex, y: ey, ang: n, cup: pr * 0.95 }); }
    } else {
      const D = F.dock(g, { a: { draw: F.killerT, r: U(33), seed: 3, granules: 'rear' }, b: { draw: F.cancerCell, x: U(40), y: U(10), r: U(44), seed: 3, pins }, ang: 190, press: 0.12, pairs: [{ a: { pin: 'tcr', cup: pr * 1.3, len: pr * 1.6 }, b: { pin: 'neo', r: pr, len: pr * 0.75 } }] });
      F.recognition(g, { x: D.pairs[0].at[0], y: D.pairs[0].at[1], r: pr * 2.6, line: 'cd8', chip: false });
    }
  } else {
    F.tissueGround(g, { kind: 'tumour', cx: 0, cy: 0, r: U(108), wobble: 0 });
    const ang = -74, pr = U(7), b = { x: U(-6), y: U(42), r: U(49) }, own = { draw: F.killerT, r: U(38), seed: 5 }, grip = { a: { pin: 'tcr', cup: pr * 1.25, len: pr * 1.45 }, b: { pin: 'neo', r: pr, len: pr * 0.6 }, off: 0 };
    if (variant === 'kill') {
      const c = F.dyingCell(g, { ...b, r: b.r * 1.02, ...dead, seed: 5, shrink: 0.88, rot: 60, fragments: [[-0.26, -0.12, 0.3], [0.14, 0.14, 0.17], [0.34, 0.3, 0.1]], bodies: [[24, 1.36, 0.2, true]] });
      F.dock(g, { a: { ...own, granules: true }, b: c, ang, press: 0.18, pairs: [grip] });
    } else {
      const brake = (off) => ({ a: { pin: 'pd1', r: pr, len: pr * 1.1 }, b: { pin: 'pdl1', r: pr * 0.95, len: pr }, off: U(off) });
      F.dock(g, { a: { ...own, granules: false, nucleus: { at: [0.12, -0.24], k: 0.92 } }, b: { draw: F.cancerCell, ...b, seed: 6, pins: broken ? [30, 150].map((deg) => ({ deg, pin: 'pdl1', len: pr, r: pr * 0.8 })) : null }, ang, press: 0.2, pairs: broken ? [brake(-14), brake(14)] : [grip] });
    }
  }
}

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
  const names = F.namer(ctx, { chars: 44 });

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
    if (!prev && !animate) { F.setAutoAlpha([v.root, v.wheel, v.scene, v.labs], 1); v.end?.(); names.sync(); return; }   // the first picture: nothing to move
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
    E.batch = F.labelBatch();
    const out = SCENES[s.m](V) || {};
    E.batch.end();
    E.batch = null;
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
    // the road: its places' pale tones, firm enough to read as a band on the plate, a fine line of each place's hue along its edges
    const roadTone = { tumor: F.mix(F.ramp('cancer').wash, F.tone('cancer', 'context').lit, 0.8), node: F.mix(F.ramp('lymph').wash, F.ramp('lymph').body, 0.75), blood: F.mix(F.ramp('rbc').wash, F.tone('rbc', 'context').lit, 0.7) };
    for (const [key, a, b, ent] of [['tumor', 3.5, 8, 'cancer'], ['node', 1, 2.5, 'lymph'], ['blood', 2.5, 3.5, 'rbc']]) {
      const own = { d: F.polyD(pts(a, b, 60)), fill: 'none', class: 'fk-ground', 'data-fk-ground': '' };
      F.el('path', { ...own, stroke: F.mix(roadTone[key], F.tone(ent).line, 0.34), 'stroke-width': W.road + 1.6 }, nameW);
      F.el('path', { ...own, stroke: roadTone[key], 'stroke-width': W.road }, nameW);
    }
    if (W.zones) {
      // the places' names, within the ring by their arcs, clear of the road and of any medallion on it
      const zone = (key, lines, entity) => { const [dx, dy] = W.zones[key]; F.lines(txt, W.cx + dx, W.cy + dy, lines, 'fk-caps', { anchor: 'middle', fill: F.tone(entity).text, lh: 14 }); };
      zone('tumor', ['Tumor'], 'cancer');
      zone('node', ['Lymph', 'node'], 'lymph');
      zone('blood', ['Blood'], 'rbc');
    }
    for (let k = 1; k <= 7; k++) {
      const pos = k - 1, [x, y] = at(pos), a = ang(pos), mk = marks[k];
      // the chevron to the next step, or the ⊣ after a broken one
      const [mx, my] = at(pos + 0.5), dir = ang(pos + 0.5) + 90;
      if (mk === 'broken') F.blockMark(arrows, { x: mx, y: my, ang: dir, bar: W.road + 7, stem: G.form === 'tall' ? 8 : 11, w: G.form === 'tall' ? 3 : 3.4 });   // across the whole road
      else {
        const hh = G.form === 'tall' ? 4 : 5, tip = F.polar(mx, my, hh * 0.6, dir);
        F.el('path', { d: F.polyD([F.polar(tip[0], tip[1], hh * 1.5, dir + 150), tip, F.polar(tip[0], tip[1], hh * 1.5, dir - 150)]), fill: 'none', stroke: INK.lead, 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, arrows);
      }
      let r = W.br;
      if (mk) {
        r = mk === 'broken' || mk === 'repaired' ? W.mr : W.mr * 0.88;
        emblem(F.g(nodes), k, x, y, r, mk === 'repaired' ? 'kill' : M.emb?.[k] || 'ok');
        const ring = { broken: ROLE.brake.lit, repaired: ROLE.go.lit }[mk];
        if (ring) { F.el('circle', { cx: x, cy: y, r: r + 2.2, fill: 'none', stroke: ring, 'stroke-width': 2.4 }, nodes); r += 3.4; }
        const [bx, by] = F.polar(x, y, r - 1, BADGE[k]);
        F.badge(nodes, bx, by, k, { fill: mk === 'broken' ? ROLE.brake.lit : INK.type2, r: W.br - 1 });
      } else {
        F.badge(nodes, x, y, k, { fill: INK.type3, r: W.br });
      }
      // where the drug acts: a Y at step 7 (and a smaller one at 3, wide layouts)
      if (s.drug && (k === 7 || (k === 3 && G.form === 'wide'))) {
        const sz = k === 7 ? (G.form === 'tall' ? 9 : 11) : 8;
        const ya = k === 3 && marks[2] === 'broken' ? 58 : -90;   // clear of the ⊣ that follows step 2
        const [yx, yy] = F.polar(x, y, r + sz + 3, ya);
        F.yPin(nodes, { x: yx, y: yy, ang: ya, size: sz, lobed: true });
      }
      // names: every step on wide layouts (a marked one in name type, with its state under it)
      if (W.names) {
        const side = { 1: 't', 2: 'r', 3: 'r', 4: 'br', 5: 'bl', 6: 'l', 7: 'l' }[k];
        const off = r + 8;
        let lx = x, ly = y + 5, anchor = 'middle';
        if (side === 'l') { lx = x - off; anchor = 'end'; } else if (side === 'r') { lx = x + off; anchor = 'start'; } else if (side === 't') { ly = y - off - 4 - (mk ? 16 : 0); } else if (side === 'br') { lx = x + r * 0.35; ly = y + off + 12; anchor = 'start'; } else { lx = x - r * 0.35; ly = y + off + 12; anchor = 'end'; }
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
        F.verdictDisc(labs, { x: x + 12, y: y + 26, r: 12, kind: vk });
        F.text(labs, x + 33, y + 32, vh, 'fk-head', { fill: INK.type });
        y += 32;
        if (vr) { const ls = F.wrap(vr, V.chars); F.lines(labs, x + 33, y + 20, ls, 'fk-gloss', { fill: INK.type2 }); y += 20 + (ls.length - 1) * 16; }
        F.yPin(labs, { x: x + 12, y: y + 26, ang: -90, size: 8, lobed: true });
        F.text(labs, x + 33, y + 31, drugKey, 'fk-gloss', { fill: INK.type3 });
      } else {
        // the drug off: the verdict's place holds the question it will answer, its disc an empty ring
        const V = G.verdict, x = V.x, y = V.y;
        F.caps(labs, x, y, 'With anti-PD-1', { fill: INK.type3 });
        F.el('circle', { cx: x + 12, cy: y + 26, r: 11.2, fill: 'none', stroke: INK.lead, 'stroke-width': 1.4 }, labs);
        F.text(labs, x + 33, y + 32, 'Not added yet', 'fk-name', { fill: INK.type2 });
        F.text(labs, x + 33, y + 52, 'Does releasing the brake help?', 'fk-gloss', { fill: INK.type2 });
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
        const hs = F.wrap(vh, C.head);
        F.verdictDisc(labs, { x: x + 11, y: y + 22, r: 11, kind: vk });
        F.lines(labs, x + 28, y + 28, hs, 'fk-head', { lh: 19, fill: INK.type });
        y += 28 + (hs.length - 1) * 19;
        if (vr) { const ls = F.wrap(vr, C.chars); F.lines(labs, x, y + 22, ls, 'fk-gloss', { fill: INK.type2 }); y += 22 + (ls.length - 1) * 16; }
      } else {
        // (as on the wide stage: the verdict's place, waiting)
        y += 34;
        F.caps(labs, x, y, 'With anti-PD-1', { fill: INK.type3 });
        F.el('circle', { cx: x + 11, cy: y + 22, r: 10.2, fill: 'none', stroke: INK.lead, 'stroke-width': 1.4 }, labs);
        F.text(labs, x + 28, y + 27, 'Not added yet', 'fk-name', { fill: INK.type2 });
      }
    }
  }

  // ---------------------------------------------------------------- naming helper
  const nm = (p, key, fill, extra = {}) => { const w = F.g(p, { 'data-kind': key }); names.add(w, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: fill || INK.type, ...extra }); return w; };
  const lbl = (p, o) => (E.batch ? E.batch.add(p, o) : F.label(p, o));   // a view's labels are measured in one pass (buildView)
  /** PD-1 on a T cell, two side by side at each of these outline angles; with the drug, one antibody across the two, each of its arms
   *  on one of them → [{ w, a }] for the antibodies' travel. kc: their size */
  const brakesOn = (p, cell, angles, kc, drug, emph = 'subject') => angles.flatMap((deg) => {
    const size = 8.6 * kc, r = 4.2 * kc, len = 5 * kc, Q = pairSeat(cell, deg, ARMS * size);
    for (const sg of [-1, 1]) { const [x, y] = Q.at(sg * ARMS * size, -1.4); F.pd1Pin(nm(p, 'pd1', ROLE.ink.text, { pad: 4 }), { x, y, ang: Q.n, len: len + Q.over + 1.4, r, emph }); }
    if (!drug) return [];
    const w = nm(p, 'drug', ROLE.drug.text, { pad: 4 }), [hx, hy] = Q.at(0, Q.over + len + 0.7 * r + HINGE * size);
    F.yPin(w, { x: hx, y: hy, ang: Q.n, size, lobed: true, emph });
    return [{ w, a: Q.n }];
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

  // ---------------------------------------------------------------- vignettes 1 and 3: one T cell, one cancer cell, and a lens on their contact
  // c: the cancer cell; tAng: from it to the T cell; gap (nkGap): between them; lens: [cx, cy, r]; away: where the T cell
  // has moved to when the NK cell takes its place; tcr, pd1: the T cell's free receptors and pairs of PD-1; pins: the cancer cell's own, by
  // angle, the same alive and dying (the third number: where the dying cell's outline asks for a little more room). On a phone the two cells stand side by side and the lens is turned with them, so
  // that it shows the contact as it lies in the scene.
  const ENC = {
    wide: { c: [594, 448, 120], tAng: -90, rt: 69, gap: 44, nkGap: 36, lens: [952, 306, 166], ring: 38, k: 1.5, nkA: -77, away: [512, 176], rn: 58, er: [-137, 0.62],
      tcr: [-17, 186], pd1: [-58, 229], gone: { tcr: [136, 196], pd1: [221, 325] }, bodies: [[-156, 1.38, 0.12, false], [94, 1.24, 0.14, true]],
      pins: [[3, 'stress'], [19, 'pep'], [36, 'pdl1', 45], [55, 'hot', 62], [117, 'pdl1'], [141, 'stress'], [164, 'hot'], [187, 'pdl1'], [222, 'pep']], named: [[3, 'stress ligand'], [19, 'normal peptide'], [36, 'PD-L1'], [55, 'mutated peptide']] },
    tall: { c: [227, 380, 73], tAng: 180, rt: 40, gap: 29, nkGap: 24, lens: [138, 622, 118], ring: 25, k: 0.95, nkA: 180, away: [62, 293], rn: 36, er: [-156, 0.6],
      tcr: [214, 158], pd1: [256], gone: { tcr: [150, 206], pd1: [318] }, bodies: [[-112, 1.52, 0.12, false], [25, 1.32, 0.13, true]],
      pins: [[-128, 'stress'], [-96, 'pep'], [-66, 'pdl1'], [-38, 'hot'], [-12, 'stress'], [12, 'pdl1'], [38, 'pep'], [64, 'hot']] },
  };
  // the lens: nm across the contact, from its middle. The receptor and its peptide at tcr; PD-1 at pd1, on its partner, and
  // a second at pd1 + DRUG.span, free, as far off as the drug's two arms reach. NK: what each receptor stands over, and the lane its granule fires in
  const LENS = { span: 26, tcr: -10.2, pd1: 6.8, nkMhc: -13, nkStress: 11, lane: -1 };
  const DRUG = { k: 0.6, half: 50, get span() { return 2 * (1.3 + 8.2 * this.k) * Math.sin(this.half * D2R); } };   // its scale, the half-angle between its arms, and the nm between their ends
  function encounter(V, mode) {
    const { p, labs, T, s } = V;
    const wide = T.form === 'wide', D = wide ? ENC.wide : ENC.tall;
    const cx = T.X(D.c[0]), cy = T.Y(D.c[1]), rc = T.S(D.c[2]), rt = T.S(D.rt), k = T.S(D.k), gap = T.S(mode === 'nk' ? D.nkGap : D.gap);
    const A = mode === 'nk' ? D.nkA : D.tAng, n = F.polar(0, 0, 1, A), t = wide ? [-n[1], n[0]] : [n[1], -n[0]];   // n: from the cancer cell to its visitor; t: along the contact, the lens's own axis
    const drug = s.drug, dying = mode === 'drug' || mode === 'nk';
    const cellsL = F.g(p), pinsL = F.g(p), front = F.g(p);
    const pts = {}, anim = {};
    const rm = 5.2 * k, cup = 6.6 * k, rl = 4.2 * k, rp = 4.1 * k, lp1 = 5 * k, ysz = 7.6 * k;

    // --- the cancer cell: alive (and, when it dies, the apoptotic cell it becomes)
    const aliveW = nm(cellsL, mode === 'bare' || mode === 'nk' ? 'hider' : 'cancer', tx('cancer'));
    const live = F.cancerCell(aliveW, { x: cx, y: cy, r: rc, seed: 3, nucleus: { at: [0.08, 0.1], k: 0.94 } });
    // its ER, where class I is loaded
    const ea = D.er[0], [ex, ey] = F.polar(cx, cy, rc * D.er[1], ea);
    const sacW = mode === 'bare' ? nm(aliveW, 'sac', tx('cancer')) : F.g(aliveW);
    F.er(F.g(sacW, { transform: `rotate(${F.fx(wide ? ea + 90 : ea - 90)} ${F.fx(ex)} ${F.fx(ey)})` }), { x: ex, y: ey, w: rc * 0.62, h: rc * 0.27, sacs: 3, host: 'cancer', emph: 'subject' });
    pts.er = [ex, ey];
    // one pin on a cell's surface, by its kind → its tip
    const pinOn = (w0, kind, x, y, na, emph = 'subject') => {
      if (kind === 'stress') return F.stressPin(nm(w0, 'stress', ROLE.alarm.text || INK.type2, { pad: 6 }), { x, y, ang: na, len: 6.5 * k, r: 5 * k, emph }).tip;
      if (kind === 'pdl1') return F.pdl1Pin(nm(w0, 'pdl1', ROLE.pdl1.text, { pad: 6 }), { x, y, ang: na, len: 9 * k, r: rl, emph }).tip;
      return classI(nm(w0, kind === 'hot' ? 'mhcNeo' : 'mhcSelf', kind === 'hot' ? ROLE.hot.text : ROLE.pep.text, { pad: 6 }), kind, { x, y, ang: na, len: 7.5 * k, r: rm, emph }).tip;
    };
    const lone = (w0, x, y, a, len, emph) => receptor(nm(w0, 'tcr', ROLE.ink.text, { pad: 6 }), { x, y, ang: a, cup, len, emph });
    const mhcSurf = [], head = {};
    for (const [a, kind] of D.pins) {
      const [x, y, na] = live.edge(a, 0.2), isMhc = kind === 'hot' || kind === 'pep';
      if (isMhc && (mode === 'bare' || mode === 'nk')) mhcSurf.push({ x, y, na, kind });
      else head[a] = pinOn(aliveW, kind, x, y, na);
    }

    // --- who stands at the contact: the killer T cell, or the NK cell that has come in its place
    const tW = nm(cellsL, mode === 'nk' ? 'tcellCtx' : 'tcell', tx('cd8'));
    const G0 = gap * (mode === 'bare' ? 1.12 : 1);
    const NT = { at: [n[0] * 0.04, n[1] * 0.04], k: 0.74 };   // room beside its nucleus for the granules to gather or wait
    // the visitor stands with a flat face across the axis, G0 from the cancer cell's surface
    const top = live.edge(A, 0), stand = (r, k0) => { const d = r * k0 + G0; return { x: top[0] + n[0] * d, y: top[1] + n[1] * d, r, flat: { ang: A + 180, d: r * k0 }, hof: A + 180 }; };
    let TT, NK = null;
    if (mode === 'nk') {
      TT = F.tCell(tW, { x: T.X(D.away[0]), y: T.Y(D.away[1]), r: rt * 0.94, kind: 'cd8', state: 'resting', seed: 4, granules: true, nucleus: NT, emph: 'context' });
      anim.nkW = F.g(cellsL);
      NK = F.nkCell(nm(anim.nkW, 'nk', tx('nk')), { ...stand(T.S(D.rn), 0.9), granules: 'contact' });
    } else {
      TT = F.tCell(tW, { ...stand(rt, mode === 'bare' ? 0.97 : 0.88), kind: 'cd8', state: 'resting', granules: false, seed: 4, nucleus: NT });
    }
    const src = [top[0] + n[0] * G0 / 2, top[1] + n[1] * G0 / 2];

    // --- the dying cell, its outline brought to where the living one's stood at the contact
    let deadW = null, DEAD = null, sh = [0, 0];
    if (dying) {
      deadW = nm(cellsL, 'dying', tx('cancer'));
      cellsL.insertBefore(deadW, aliveW);
      const inner = F.g(deadW);
      DEAD = F.dyingCell(inner, { x: cx, y: cy, r: rc, entity: 'cancer', seed: 3, bodies: D.bodies, blebs: [[A, 0.09], [A + 50, 0.2], [A + 97, 0.13], [A + 141, 0.21], [A - 166, 0.12], [A - 121, 0.19], [A - 82, 0.11], [A - 44, 0.17]] });   // a low bleb in the contact, high ones round the rest
      const h = DEAD.edge(A, 0);
      sh = [top[0] - h[0], top[1] - h[1]];
      inner.setAttribute('transform', `translate(${F.fx(sh[0])} ${F.fx(sh[1])})`);
      // what it carried it still carries, paler with it (without B2M there was no class I to keep)
      for (const [a, kind, b = a] of D.pins) { if (mode === 'nk' && (kind === 'hot' || kind === 'pep')) continue; const [x, y, na] = DEAD.edge(b, 0.2); pinOn(inner, kind, x, y, na, 0.66); }
    }
    const outline = (DEAD || live).poly();
    /** the two membranes at off px along the contact: { a: the visitor's, b: the target's, gap } */
    const at = (off) => {
      const a = [top[0] + n[0] * G0 + t[0] * off, top[1] + n[1] * G0 + t[1] * off], b = strike(outline, a, [-n[0], -n[1]], sh) || [a[0] - n[0] * G0, a[1] - n[1] * G0];
      return { a, b, gap: (a[0] - b[0]) * n[0] + (a[1] - b[1]) * n[1] };
    };

    // --- the T cell's free receptors, and its PD-1 by twos; with the drug an antibody holds each pair, one arm on each
    const ys = [], e1 = mode === 'nk' ? 'context' : 'subject', tPins = F.g(tW);
    const own = mode === 'nk' ? D.gone : D;
    for (const a0 of own.tcr) { const [x, y, a] = TT.edge(a0, 0); lone(tPins, x, y, a, undefined, e1); }
    /** a pair of PD-1 pointing along n1 from the two points a, b of a membrane (lens: the pair at the contact); with the drug, the antibody across them */
    const pair = (w0, spots, n1, root = 0) => {
      for (const [x, y] of spots) F.pd1Pin(nm(w0, 'pd1', ROLE.ink.text, { pad: 6 }), { x, y, ang: n1, len: lp1 + root, r: rp, emph: e1 });
      if (!drug) return;
      const [m0, m1] = [(spots[0][0] + spots[1][0]) / 2, (spots[0][1] + spots[1][1]) / 2], [hx, hy] = F.polar(m0, m1, lp1 + root + 0.7 * rp + HINGE * ysz, n1), w = nm(w0, 'drug', ROLE.drug.text, { pad: 6 });
      F.yPin(w, { x: hx, y: hy, ang: n1, size: ysz, lobed: true, emph: e1 });
      ys.push({ w, a: n1 });
    };
    for (const deg of own.pd1) { const Q = pairSeat(TT, deg, ARMS * ysz); pair(tPins, [-1, 1].map((sg) => Q.at(sg * ARMS * ysz, -1.6)), Q.n, Q.over + 1.6); }

    // --- the contact
    const off1 = -14.5 * k, offs = [5.6 * k, 5.6 * k + 2 * ARMS * ysz];   // the receptor's place, and the two PD-1's
    if (mode === 'brake' || mode === 'drug') {
      const c1 = at(off1), m = { len: 2.6 * k, r: rm * 0.94 };
      lone(pinsL, c1.a[0], c1.a[1], A + 180, Math.max(cup * 1.1, c1.gap - F.REACH.mut(m).dock + 0.08 * cup + 0.3));   // closed on the changed residue
      F.mutPin(nm(pinsL, 'mhcNeo', ROLE.hot.text, { pad: 6 }), { x: c1.b[0], y: c1.b[1], ang: A, ...m });
      const [c2, c3] = offs.map(at), l0 = { len: 5 * k, r: rl };
      if (mode === 'brake') {
        F.pdl1Pin(nm(pinsL, 'pdl1', ROLE.pdl1.text, { pad: 6 }), { x: c2.b[0], y: c2.b[1], ang: A, ...l0, len: l0.len + Math.max(0, c2.gap - lp1 - 0.8 * rp - F.REACH.pdl1(l0).dock) / 0.36 });   // as tall as the gap asks
        pair(pinsL, [c2.a, c3.a], A + 180);
      } else {
        // PD-L1 has let go and stands free beside the two PD-1 the drug holds, as in the lens
        const c4 = at(offs[0] - 5.4 * k);
        anim.pdlW = nm(pinsL, 'pdl1', ROLE.pdl1.text, { pad: 6 });
        F.pdl1Pin(anim.pdlW, { x: c4.b[0], y: c4.b[1], ang: A, ...l0 });
        anim.pdlFrom = [c2.b[0] - c4.b[0], c2.b[1] - c4.b[1]];
        pair(pinsL, [c2.a, c3.a], A + 180);
      }
    } else if (mode === 'bare') {
      // the same receptors, over a surface with nothing on it
      const c1 = at(off1);
      lone(pinsL, c1.a[0], c1.a[1], A + 180);
      pair(pinsL, offs.map((o) => at(o).a), A + 180);
    } else {
      // the NK cell's two: the activating one on a stress ligand; the inhibitory one hangs free
      const sm = 1.25 * k, ligW = F.g(cellsL), c1 = at(-12 * k), c2 = at(12 * k), ln = { len: 4.2 * k, r: 4.8 * k };
      const hung = (w, c, L, draw, x) => stood(w, c.a[0], c.a[1], A + 180, (g) => draw(g, { x, y: 0, s: sm, dir: -1, tm: false, labels: false, gap: L / sm + F.SYN.mhcTop }));
      hung(nm(anim.nkW, 'nkInh', tx('nk'), { pad: 6 }), c1, c1.gap * 0.66, F.kir, 0);
      cellsL.insertBefore(ligW, anim.nkW);
      F.stressPin(nm(ligW, 'stress', ROLE.alarm.text || INK.type2, { pad: 6 }), { x: c2.b[0], y: c2.b[1], ang: A, ...ln });
      hung(nm(anim.nkW, 'nkAct', tx('nk'), { pad: 6 }), c2, c2.gap - F.REACH.stress(ln).dock + 0.6, F.nkg2d, 0);
      const g0 = at(0).a, gW = F.g(anim.nkW, { transform: `translate(${F.fx(g0[0])} ${F.fx(g0[1])}) rotate(${F.fx(A + 90)})` });
      F.granule(gW, { x: 0, y: 0, r: Math.max(4.4, T.S(D.rn) * 0.12), docked: true, dir: 1 });
      anim.ligW = ligW;
      anim.nkDir = F.polar(0, 0, T.S(74), A);
      const was = stand(rt, 0.97);
      anim.tFrom = [was.x - TT.x, was.y - TT.y];
    }

    // --- granules: behind the nucleus while the cell is held back, at the contact when it kills
    if (mode !== 'nk') {
      const gW = nm(cellsL, 'granule', ROLE.pay.text, { pad: 4 }), gr = Math.max(3.6, rt * 0.105), N = TT.nucleus, size = [1.08, 0.86, 1, 0.9, 1.12, 0.94];
      const rest = [[-72, 1.3], [-38, 1.33], [-104, 1.27], [66, 1.32], [33, 1.3], [99, 1.27]].map(([a, d]) => F.polar(N.x, N.y, N.r * d + gr * 0.5, A + a));
      if (mode === 'drug') {
        const c = at(0).a, dockAt = [at(-1.2 * k).a, null], massed = [[-0.33, 0.36], [0.3, 0.32], [-0.02, 0.44], [0.52, 0.5], [-0.56, 0.52]].map(([q, d]) => [c[0] + t[0] * q * rt + n[0] * d * rt, c[1] + t[1] * q * rt + n[1] * d * rt]);
        const ends = [F.polar(dockAt[0][0], dockAt[0][1], gr * 1.2, A), ...massed];
        anim.grans = rest.map((q, i) => { const w = F.g(gW); F.granule(w, { x: ends[i][0], y: ends[i][1], r: gr * size[i], seed: i + 2 }); return { w, dx: q[0] - ends[i][0], dy: q[1] - ends[i][1], dock: i < 1 }; });
        const dome = F.g(gW, { transform: `rotate(${F.fx(A + 90)} ${F.fx(dockAt[0][0])} ${F.fx(dockAt[0][1])})` });
        F.granule(dome, { x: dockAt[0][0], y: dockAt[0][1], r: gr * 1.35, docked: true, dir: 1 });
        anim.domes = [dome];
        F.setAlpha(anim.grans[0].w, 0);
      } else { rest.forEach((q, i) => F.granule(gW, { x: q[0], y: q[1], r: gr * size[i], seed: i + 2 })); pts.gran = [rest[4][0], rest[4][1] - gr * size[4]]; }
    }

    // --- the surface's class I, posed for the sink into the ER (hidden at rest)
    let sinkers = [];
    if (mode === 'bare') {
      const sinkG = F.g(aliveW);
      sinkers = mhcSurf.map((q) => { const w = F.g(sinkG); classI(w, q.kind, { x: q.x, y: q.y, ang: q.na, len: 7.5 * k, r: rm }); F.setAlpha(w, 0); return { w, x: q.x, y: q.y, dx: ex - q.x, dy: ey - q.y }; });
    }

    // --- the lens on the contact
    const Z = lensOn(V, D, mode, src, [(NK || TT).poly(), outline.map(([x, y]) => [x + sh[0], y + sh[1]])], front, anim);

    // --- words
    const above = (cell) => cell.edge(-90, 0)[1];
    if (wide) {
      const ly = T.Y(94);
      const plusL = (name, gloss, fill, to, via = null) => lbl(labs, { x: T.X(782), y: ly, name, gloss, fill, to, via });
      const minusL = (name, gloss, fill, to) => lbl(labs, { x: T.X(1128), y: ly, name, gloss, anchor: 'end', fill, to });
      const tName = (gloss, to = null) => lbl(labs, { x: TT.x, y: above(TT) - (mode === 'nk' ? 30 : drug ? 46 : 40), name: 'Killer T cell', gloss: gloss ? [gloss] : [], anchor: 'middle', fill: tx('cd8'), to });
      const colX = cx + rc + T.S(41);
      const pinCol = (mhc) => { for (const [a, text] of D.named) { const q = head[a]; if (q && (mhc || !/peptide/.test(text))) lbl(labs, { x: colX, y: q[1] + 4 + (a < 10 ? T.S(4) : 0), gloss: [text], glossFill: INK.type2, to: q }); } };
      const cName = (name, gloss = []) => lbl(labs, { x: cx, y: cy + rc + T.S(34) - (gloss.length ? T.S(6) : 0), name, gloss, anchor: 'middle', fill: tx('cancer') });
      if (mode === 'brake') {
        tName('granules held back: no kill', pts.gran);
        plusL('Recognized: +', ['its receptor fits', 'the mutated peptide'], ROLE.go.text, Z.plus);
        minusL('PD-1 meets PD-L1: −', ['the brake damps the +'], ROLE.brake.text, Z.minus);
        cName('Cancer cell');
        pinCol(true);
      } else if (mode === 'drug') {
        tName('granules at the contact');
        plusL('Recognized: +', ['as before'], ROLE.go.text, Z.plus);
        minusL('Anti-PD-1 covers PD-1', ['PD-L1 cannot bind: no −'], ROLE.drug.text, Z.drug);
        cName('The cancer cell dies', ['by apoptosis']);
      } else if (mode === 'bare') {
        tName('finds nothing; moves on');
        plusL('No MHC class I', ['nothing for its receptor', 'to read: no +'], INK.type, Z.ghost, Z.ghostVia);
        lbl(labs, { x: Z.cx + T.S(6), y: Z.cy + Z.R + T.S(30), name: 'MHC class I stays inside', gloss: Z.R < 150 ? ['without its small partner chain,', 'B2M (dashed), it cannot reach the', 'surface and is broken down'] : ['without its small partner chain, B2M (dashed),', 'it cannot reach the surface and is broken down'], anchor: 'middle', fill: tx('cancer'), to: Z.er });
        cName('Cancer cell');
        pinCol(false);
      } else {
        tName('still finds nothing');
        lbl(labs, { x: NK.x + T.S(D.rn) * 0.72, y: NK.y - T.S(D.rn) * 0.92, name: 'NK cell', fill: tx('nk') });
        plusL(null, ['no MHC class I: no brake'], null, Z.minus);
        minusL(null, ['stress ligand: +'], null, Z.plus);
        cName('The cancer cell dies', ['by apoptosis']);
      }
    } else {
      // phone: names beside their cells; the lens's upper pair is named at its shoulder, the lower one under it
      const below = Z.cy + Z.R + 22, shoulder = Z.cy - Z.R - 21;
      const upper = (o) => lbl(labs, { x: 314, y: shoulder, anchor: 'end', ...o }), lower = (o) => lbl(labs, { x: Z.cx, y: below, anchor: 'middle', ...o });
      const tName = (gloss) => lbl(labs, { x: 16, y: above(TT) - (mode === 'nk' ? 31 : drug ? 58 : 49) + (gloss.length < 2 && mode !== 'nk' ? 16 : 0), name: 'Killer T cell', gloss, fill: tx('cd8') });
      const cName = (name, gloss = []) => lbl(labs, { x: 314, y: cy - rc - (gloss.length ? 36 : 21), name, gloss, anchor: 'end', fill: tx('cancer') });
      if (mode === 'brake') {
        tName(['granules held back']);
        upper({ name: 'Recognized: +', gloss: ['its receptor fits', 'the mutated peptide'], fill: ROLE.go.text, from: [206, shoulder + 39], to: Z.fit });
        lower({ name: 'PD-1 meets PD-L1: −', gloss: ['the brake damps the +'], fill: ROLE.brake.text, to: Z.pdl1 });
        cName('Cancer cell');
      } else if (mode === 'drug') {
        tName(['granules at', 'the contact']);
        upper({ name: 'Recognized: +', gloss: ['as before'], fill: ROLE.go.text, from: [251, shoulder + 13], to: Z.fit });
        lower({ name: 'Anti-PD-1 covers PD-1', gloss: ['PD-L1 cannot bind: no −'], fill: ROLE.drug.text, to: Z.drug });
        cName('The cancer cell dies', ['by apoptosis']);
      } else if (mode === 'bare') {
        tName(['finds nothing;', 'moves on']);
        upper({ name: 'No MHC class I', gloss: ['nothing to read:', 'no +'], fill: INK.type, from: [222, shoulder + 24], to: Z.ghost });
        lower({ x: 164, name: 'MHC class I stays inside', gloss: ['broken down: its partner chain, B2M, is missing'], fill: tx('cancer'), to: Z.er });
        cName('Cancer cell');
      } else {
        tName(['still finds nothing']);
        lbl(labs, { x: 16, y: NK.y + T.S(D.rn) + 24, name: 'NK cell', fill: tx('nk') });
        upper({ gloss: ['no MHC class I:', 'no brake'], glossFill: INK.type, from: [252, shoulder + 13], to: Z.absent });
        lower({ x: Z.mica[0] - 6, gloss: ['stress ligand: +'], glossFill: INK.type, to: Z.mica });
        cName('The cancer cell dies', ['by apoptosis']);
      }
    }

    // --- motion
    if (dying) F.setAlpha(aliveW, 0);
    const pivot = (q) => `${F.fx(q[0])} ${F.fx(q[1])}`;
    const face = pivot(top);
    /** the living cell shrinks about the contact into the dying one, from t0 */
    const dies = (T0, t0) => {
      T0.set(aliveW, { autoAlpha: 1, scale: 1, svgOrigin: face }, 0);
      T0.to(aliveW, { scale: 0.86, svgOrigin: face, duration: 0.8, ease: MOVE }, t0);
      F.fade(T0, aliveW, 0, t0 + 0.15, 0.6);
      T0.set(deadW, { autoAlpha: 0, scale: 1.12, svgOrigin: face }, 0);
      T0.to(deadW, { scale: 1, svgOrigin: face, duration: 0.8, ease: MOVE }, t0);
      F.fade(T0, deadW, 1, t0, 0.55);
    };
    const play = ({ from, replay: again }) => {
      const sameMech = from && from.m === s.m;
      if (mode === 'drug' && sameMech && !from.drug) {
        return { run(T0) {
          // the Ys travel to PD-1, on the cell and in the lens; PD-L1 lets go; the "−" goes out
          ysIn(T0, ys, 30 * k);
          T0.fromTo(anim.pdlW, { x: anim.pdlFrom[0], y: anim.pdlFrom[1] }, { x: 0, y: 0, duration: 0.7, ease: MOVE }, 0.35);
          anim.lensDrug(T0);
          // the granules slide to the contact and one docks
          anim.grans.forEach((g0, i) => { T0.set(g0.w, { autoAlpha: 1 }, 0); T0.fromTo(g0.w, { x: g0.dx, y: g0.dy }, { x: 0, y: 0, duration: 0.85, ease: MOVE }, 1.0 + i * 0.05); if (g0.dock) T0.set(g0.w, { autoAlpha: 0 }, 1.95); });
          anim.domes.forEach((d) => { T0.set(d, { autoAlpha: 0 }, 0); F.fade(T0, d, 1, 1.75, 0.3); });
          dies(T0, 2.0);
          return { end: 2.9, land: 2.6 };   // the dead cell is whole at 2.55: only then does the wheel say "repaired"
        } };
      }
      if (mode === 'bare' && (again || !sameMech)) {
        return { run(T0) {
          sinkers.forEach((q, i) => {
            const o = `${F.fx(q.x)} ${F.fx(q.y)}`;
            T0.set(q.w, { autoAlpha: 1, x: 0, y: 0, scale: 1, svgOrigin: o }, 0);
            T0.to(q.w, { x: q.dx * 0.92, y: q.dy * 0.92, scale: 0.45, svgOrigin: o, duration: 1.1, ease: MOVE }, 0.35 + i * 0.07);
            T0.to(q.w, { autoAlpha: 0, duration: 0.35, ease: FADE }, 1.05 + i * 0.07);
          });
          anim.lensBare(T0);
          return 1.8;
        } };
      }
      if (mode === 'nk' && from && from.m === s.m && !from.nk) {
        return { run(T0) {
          // the T cell steps aside; the NK cell docks; the cancer cell dies
          T0.fromTo(tW, { x: anim.tFrom[0], y: anim.tFrom[1] }, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.05);
          const [dx, dy] = anim.nkDir;
          T0.fromTo(anim.nkW, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.1, ease: MOVE }, 0.35);
          T0.set([Z.grp, Z.ring], { autoAlpha: 0 }, 0); F.fade(T0, [Z.grp, Z.ring], 1, 0.9, 0.5);
          T0.set(anim.ligW, { autoAlpha: 0 }, 0); F.fade(T0, anim.ligW, 1, 0.5, 0.4);
          dies(T0, 1.7);
          return 2.6;
        } };
      }
      if (drug && sameMech && !from.drug && ys.length) return { run(T0) { ysIn(T0, ys, 30 * k); anim.lensDrug(T0); return 1.1; } };
      return null;
    };
    return { play };
  }

  /** the close-up of the contact: two membranes 18 nm apart and the molecules between them, the visitor's cell above; on
   *  a phone, where the two cells stand side by side, its axes are exchanged (the visitor's cell to the left, the
   *  receptor above PD-1: the light stays at the upper left). solids: the outlines its two lines keep clear of */
  function lensOn(V, D, mode, src, solids, front, anim) {
    const { T, s } = V, wide = T.form === 'wide', drug = s.drug;
    const Lx = T.X(D.lens[0]), Ly = T.Y(D.lens[1]), R = T.S(D.lens[2]), sc = R / LENS.span, spot = { x: src[0], y: src[1], r: T.S(D.ring) };
    const bare = mode === 'bare', ring = F.sourceRing(front, { ...spot, to: { cx: Lx, cy: Ly, r: R } });
    // (narrower where a label's leader comes down beside it: the two never cross)
    cone(spot, { x: Lx, y: Ly, r: R }, solids, T.S(wide ? 7 : 4), !wide ? 0.4 : bare ? 0.6 : 1).forEach(([a, b], i) => { for (const [key, v] of [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]]) ring.lines[i].setAttribute(key, F.fx(v)); });
    const lp = F.loupe(front, { cx: Lx, cy: Ly, r: R });
    const field = F.g(lp.inner, wide ? {} : { transform: 'matrix(0 1 1 0 0 0)' }), turn = ([u, v]) => (wide ? [u, v] : [v, u]);
    // without class I the picture moves up a little: the ER lies under the cancer cell's membrane
    const B = F.contactGround(field, { box: [-R, -R, R, R], round: R, s: sc, top: mode === 'nk' ? 'nk' : 'cd8', bottom: 'cancer', gap: bare ? 19.6 : F.SYN.gap, y: bare ? -2.3 * sc : mode === 'nk' ? 5.4 * sc : 0 });
    const mol = F.g(field), sig = F.g(lp.inner);
    const foot = (side, nmx) => ({ ...B.foot(side, nmx * sc), s: sc, labels: false });
    const chipAt = (nmx, up = 0) => { const [x, y] = turn([nmx * sc, B.at(nmx * sc).yChip - up * sc]); return { x, y, r: Math.max(6.4, 1.5 * sc) }; };
    const on = (q) => lp.map(...turn(q));
    const out = { grp: lp.grp, ring: ring.grp, cx: Lx, cy: Ly, R };
    const chipPt = (c) => lp.map(c.x, c.y - c.r - 1);
    // the cells' names, in their own cytoplasm
    const small = wide && R < 150;   // on a tablet the leaders come down where the upper name would stand
    const vis = mode === 'nk' ? 'NK cell' : 'Killer T cell', vFill = tx(mode === 'nk' ? 'nk' : 'cd8');
    if (wide) {
      if (!small) F.caps(lp.labels, ...on([B.names.top.x - (bare ? -1.4 : 1.7) * sc, B.names.top.y]), vis, { anchor: B.names.top.anchor, fill: vFill });
      if (!bare) F.caps(lp.labels, ...on([B.names.bottom.x, B.names.bottom.y]), 'Cancer cell', { anchor: B.names.bottom.anchor, fill: tx('cancer') });
    } else if (!bare) {
      const name = (x, y, str, fill) => F.lines(lp.labels, x, y, str, 'fk-gloss', { anchor: 'middle', fill, lh: 15 });
      if (mode === 'nk') name(Lx - 0.5 * R, Ly - 0.6 * R, ['NK cell'], vFill);
      else { name(Lx - 0.78 * R, Ly - 3, ['killer', 'T cell'], vFill); name(Lx + 0.78 * R, Ly - 3, ['cancer', 'cell'], tx('cancer')); }
    }
    if (mode === 'nk') {
      const xm = LENS.nkMhc, xg = LENS.nkStress, th = F.SYN.th * sc;
      F.mhc1(mol, { ...foot('bottom', xm), absent: true });
      F.kir(nm(mol, 'nkInh', tx('nk')), { ...foot('top', xm + 1.8), gap: F.SYN.gap - 1.2 });   // held a little short: it touches nothing
      const M = F.mica(nm(mol, 'stress', ROLE.alarm.text || INK.type2), foot('bottom', xg));
      F.nkg2d(nm(mol, 'nkAct', tx('nk')), foot('top', xg));
      const cK = chipAt(xm + 1.4), cG = chipAt(xg);
      F.chip(sig, { ...cK, sign: -1, state: 'off' });
      F.chip(sig, { ...cG, sign: 1, state: 'on' });
      // the kill: a granule fused with the NK cell's membrane, its load crossing to a pore in the cancer cell's
      const lx = LENS.lane * sc, L = B.at(lx), w = nm(mol, 'granule', ROLE.pay.text, { pad: 4 }), crown = 2.8 * sc;
      const sac = F.fusedGranule(null, { band: B.top, x: lx, rx: 5.2 * sc, ry: 3.1 * sc, open: 3.9 * sc, neck: 0.15 * th, held: wide ? 7 : 6, run: F.SYN.gap * sc - crown - 1.4 * sc });
      w.append(sac.loose.grp);
      nm(sac.inside, 'granule', ROLE.pay.text, { pad: 4 });
      F.perforinPore(w, { x: lx, y: L.yB, th, w: 6.4 * sc, h: crown });
      out.minus = chipPt(cK); out.plus = chipPt(cG);
      out.absent = on([(xm - 2.6) * sc, foot('bottom', xm).y - 2.6 * sc]); out.mica = on(M.at.a3);
      return out;
    }
    const xt = LENS.tcr, xp = LENS.pd1, cT = chipAt(xt, 1), cP = chipAt(xp);   // the receptor's sign clear of its tails
    F.tcr(nm(mol, 'tcr', ROLE.ink.text), foot('top', xt));
    const [, pd] = [xp, xp + DRUG.span].map((x) => F.pd1(nm(mol, 'pd1', ROLE.ink.text), foot('top', x)));
    if (bare) {
      // the leader comes to the empty place beside the receptor, never over it
      out.ghost = on([(xt - 2.6) * sc, foot('bottom', xt).y - (wide ? 5.7 : 2.6) * sc]);
      out.ghostVia = [on([(xt - 8.2) * sc, foot('bottom', xt).y - 10.5 * sc])];
      const ghost = F.mhc1(mol, { ...foot('bottom', xt), absent: true }).grp;
      const was = F.g(mol); F.mhc1(was, { ...foot('bottom', xt), peptide: 'self', form: 'self2' }); F.setAlpha(was, 0);
      F.chip(sig, { ...cT, sign: 1, state: 'off' });
      // under its membrane, the ER that holds the chains
      const eh = 9 * sc, ew = 25.5 * sc, eY = B.yBf + F.SYN.th * sc + 1.6 * sc + eh / 2;
      const E1 = erHolding(nm(mol, 'sac', tx('cancer')), { x: 0, y: eY, w: ew, h: eh, s: sc * 0.8, n: 3, th: Math.max(4.6, 1.3 * sc) });
      out.er = wide ? on([E1.at[1][0], eY + eh / 2 - 1]) : on([ew / 2 - 1.2 * sc, eY]);
      anim.lensBare = (T0) => {
        T0.set(was, { autoAlpha: 1, y: 0 }, 0); T0.to(was, { y: 9 * sc, duration: 0.9, ease: MOVE }, 0.35); F.fade(T0, was, 0, 0.6, 0.45);
        T0.set(ghost, { autoAlpha: 0 }, 0); F.fade(T0, ghost, 1, 0.9, 0.4);
        E1.chains.forEach((c, i) => { T0.set(c, { autoAlpha: 0 }, 0); F.fade(T0, c, 1, 1.0 + i * 0.12, 0.4); });
      };
    } else {
      F.mhc1(nm(mol, 'mhcNeo', ROLE.hot.text), { ...foot('bottom', xt), peptide: 'neo' });
      const [rx, ry] = [xt * sc, B.at(xt * sc).yMid + 0.6 * sc];
      F.recognition(sig, { x: turn([rx, ry])[0], y: turn([rx, ry])[1], r: 4.4 * sc, line: 'cd8', chip: false });
      F.chip(sig, { ...cT, sign: 1, state: 'on' });
      out.fit = wide ? on([rx + 1.2 * sc, ry + 4.4 * sc]) : on([rx - 3.1 * sc, ry + 3.1 * sc]);
      out.plus = chipPt(cT);
      const lW = nm(mol, 'pdl1', ROLE.pdl1.text), pl = F.pdl1(lW, foot('bottom', xp));
      const chOn = F.g(sig); F.chip(chOn, { ...cP, sign: -1, state: 'on' });
      out.minus = chipPt(cP); out.pdl1 = on(pl.at.igc);
      if (mode === 'drug') {
        const dx = -F.PD_CLEAR * sc, chOff = F.g(sig);
        F.chip(chOff, { ...cP, sign: -1, state: 'off' });
        lW.setAttribute('transform', `translate(${F.fx(dx)} ${F.fx(B.at(xp * sc + dx).yBf - B.at(xp * sc).yBf)})`);
        F.setAlpha(chOn, 0);
        anim.pdl = { lW, dx, dy: B.at(xp * sc + dx).yBf - B.at(xp * sc).yBf, chOn, chOff };
      }
    }
    if (drug) {
      const dW = nm(mol, 'drug', ROLE.drug.text), ab = F.igg(dW, { tip: pd.at.face, s: sc, k: DRUG.k, fab1: DRUG.half, fab2: -DRUG.half, fc: 172, variant: 'drug', labels: false });   // one arm on each PD-1
      out.drug = on(ab.at.hinge);
      anim.lensDrug = (T0) => {
        T0.fromTo(dW, { x: 7 * sc, y: 5 * sc, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.2);
        const q = anim.pdl;
        if (!q) return;
        T0.fromTo(q.lW, { x: 0, y: 0 }, { x: q.dx, y: q.dy, duration: 0.8, ease: MOVE }, 0.15);
        T0.set(q.chOn, { autoAlpha: 1 }, 0); F.fade(T0, q.chOn, 0, 0.65, 0.3);
        T0.set(q.chOff, { autoAlpha: 0 }, 0); F.fade(T0, q.chOff, 1, 0.8, 0.3);
      };
    }
    return out;
  }

  // ---------------------------------------------------------------- vignette 2: nothing new to see
  // dead: the five that showed the neoantigen, in the order they die; left: the three with none, dividing (ang: the axis)
  const NOVEL = {
    wide: { k: 1.15, gap: 38, dead: [[556, 236, 50, 11], [706, 186, 53, 12], [618, 372, 47, 14], [566, 496, 51, 13], [724, 536, 49, 15]], left: [[872, 322, 47, -46], [782, 424, 45, 20], [934, 470, 48, 61]],
      rt: 50, free: [-150, 84], caps: [-66, 14] },
    tall: { k: 0.72, gap: 42, dead: [[46, 388, 30, 11], [114, 442, 31, 12], [42, 506, 29, 14], [66, 606, 31, 13], [164, 640, 29, 15]], left: [[214, 442, 27, -52], [140, 534, 26, 24], [240, 566, 28, 66]],
      rt: 31, free: [-128], caps: [-50, 40] },
  };
  function nothingNew(V) {
    const { p, labs, T, s } = V, wide = T.form === 'wide', C = wide ? NOVEL.wide : NOVEL.tall, k = T.S(C.k);
    const cells = F.g(p), pins = F.g(p), front = F.g(p);
    const mhc = { len: 5.6 * k, r: 4.9 * k };
    // the five that showed the neoantigen: killed (alive first, for the sequence). Paler once dead, their pins with them:
    // the living carry the weight
    const GONE = 0.34;
    const kills = C.dead.map(([x0, y0, r0, seed], i) => {
      const [x, y, r] = [T.X(x0), T.Y(y0), T.S(r0)], aliveW = nm(cells, 'cancer', tx('cancer')), deadW = nm(cells, 'killed', tx('cancer'));
      const a = F.cancerCell(aliveW, { x, y, r, seed }), d = F.cancerCell(deadW, { x, y, r, seed, state: 'apoptotic', emph: GONE });
      const hot = [-62, 48, 171].map((da, j) => {
        const deg = da + i * 41 + j * 9, [ax, ay, an] = a.edge(deg, 0.2), [px, py, pa] = d.edge(deg, 0.2);
        F.mutPin(aliveW, { x: ax, y: ay, ang: an, ...mhc });
        return F.mutPin(deadW, { x: px, y: py, ang: pa, ...mhc, emph: 0.55 }).tip;
      });
      F.setAlpha(aliveW, 0);
      return { aliveW, deadW, x, y, hot };
    });
    // the three with no neoantigen on show (lost, or never had one): one subclone, alive and dividing
    const SPLIT = 0.74;
    const survivors = C.left.map(([x0, y0, r0, ang], i) => {
      const w = nm(cells, 'survivor', tx('cancer'));
      const c = F.dividingCell(w, { x: T.X(x0), y: T.Y(y0), r: T.S(r0), entity: 'cancer', clone: 1, dL: -0.035, progress: SPLIT, ang, spindle: false, seed: 5 + i * 3, pins: [{ pin: 'mhc', at: i ? [-74, -18, 44, 92] : [-88, 62, 104], ...mhc }] });
      return { w, c };
    });
    // one killer T cell tries a survivor: its receptor stands clear of a self peptide, no ring, no +
    const S0 = survivors[0].c, ta = C.left[0][3];
    const tW = nm(cells, 'tcell', tx('cd8'));
    const dk = F.dock(tW, { a: { draw: F.tCell, r: T.S(C.rt), kind: 'cd8', state: 'resting', granules: true, hof: ta, seed: 6 }, b: S0, ang: ta, press: 0.1, gap: C.gap * k, pairs: [] });
    const TT = dk.a, met = dk.contact.at(0), own = { len: 5 * k, r: 5.2 * k, role: 'pep' }, cup = 6.4 * k;
    F.mhcPin(nm(pins, 'mhcSelf', ROLE.pep.text, { pad: 6 }), { x: met.b[0], y: met.b[1], ang: ta, ...own });
    receptor(nm(pins, 'tcr', ROLE.ink.text, { pad: 6 }), { x: met.a[0], y: met.a[1], ang: ta + 180, cup });
    for (const a0 of C.free) { const [x, y, a] = TT.edge(a0, 0); receptor(nm(tW, 'tcr', ROLE.ink.text, { pad: 5 }), { x, y, ang: a, cup }); }
    const nys = brakesOn(pins, TT, C.caps, k * 1.05, s.drug);
    // the readout: living cells only, the count and the whole running down together as the five die (5 of 8 → 0 of 3)
    const rx = wide ? T.X(448) : 16, ry = T.Y(wide ? 70 : 260);
    F.caps(front, rx, ry, 'Living cells showing a neoantigen', { fill: INK.type2 });
    const num = F.text(front, rx, ry + (wide ? 46 : 44), '0', 'fk-read', { fill: ROLE.hot.text });
    const ofN = F.text(front, rx + (wide ? 32 : 30), ry + (wide ? 46 : 44), 'of 3', 'fk-name', { fill: INK.type2 });
    const count = (n) => { num.textContent = String(n); ofN.textContent = `of ${3 + n}`; };
    // words
    const near = (pts, q) => pts.reduce((a, b) => (Math.hypot(a[0] - q[0], a[1] - q[1]) < Math.hypot(b[0] - q[0], b[1] - q[1]) ? a : b));
    const k3 = kills[3], S2 = survivors[2].c;
    if (wide) {
      const at = [T.X(448), T.Y(590)];
      lbl(labs, { x: at[0], y: at[1], name: 'Showed a neoantigen', gloss: ['killed by T cells'], fill: ROLE.hot.text, to: near(k3.hot, [at[0] + 60, at[1] - 20]) });
      lbl(labs, { x: T.X(968), y: T.Y(V.G.name === 'tablet' ? 566 : 562), name: 'No neoantigen', gloss: ['lost, or never had one;', 'these cells divide'], fill: tx('cancer'), to: S2.edge(70, -5).slice(0, 2) });
      lbl(labs, { x: T.X(1128), y: T.Y(92), name: 'Killer T cell', gloss: ['finds only normal peptides: no +'], anchor: 'end', fill: tx('cd8') });
    } else {
      lbl(labs, { x: 16, y: T.Y(714), name: 'Showed a neoantigen', gloss: ['killed by T cells'], fill: ROLE.hot.text, to: near(k3.hot, [50, T.Y(690)]) });
      lbl(labs, { x: 312, y: T.Y(714), name: 'No neoantigen', gloss: ['lost, or never had one;', 'these cells divide'], anchor: 'end', fill: tx('cancer'), to: S2.edge(84, -4).slice(0, 2) });
      lbl(labs, { x: TT.x - T.S(C.rt) * 1.3 - 8, y: TT.y - 24, name: 'Killer T cell', gloss: ['finds only normal', 'peptides: no +'], anchor: 'end', fill: tx('cd8') });
    }
    // the sequence: the five die one by one (the counter runs down), then the three divide
    const split = { u: 1 }, divide = () => survivors.forEach((q, i) => q.c.set(SPLIT * F.clamp(split.u * 1.24 - i * 0.12, 0, 1)));   // each a little after the last
    const play = ({ from, replay: again }) => {
      if (!again && from && from.m === s.m) return s.drug && !from.drug ? { run(T0) { ysIn(T0, nys, 36); return 1.0; } } : null;
      return { run(T0) {
        T0.call(() => { count(5); split.u = 0; divide(); }, null, 0);
        kills.forEach((q, i) => {
          T0.set(q.aliveW, { autoAlpha: 1 }, 0); T0.set(q.deadW, { autoAlpha: 0 }, 0);
          const t0 = 0.5 + i * 0.42;
          F.fade(T0, q.aliveW, 0, t0, 0.45); F.fade(T0, q.deadW, 1, t0, 0.45);
          T0.call(() => count(4 - i), null, t0 + 0.25);
        });
        T0.fromTo(split, { u: 0 }, { u: 1, duration: 1.3, ease: 'power1.inOut', onUpdate: divide, immediateRender: false }, 2.5);
        return 3.8;
      } };
    };
    return { play, end() { count(0); if (split.u !== 1) { split.u = 1; divide(); } } };
  }

  // ---------------------------------------------------------------- vignette 4: ignores interferon
  function deaf(V) {
    const { p, labs, T, s, G } = V, wide = T.form === 'wide';
    const C = wide
      ? { t: [798, 120, 47], a: [628, 424, 110], b: [972, 428, 90], s: 4.3, k: 1.05, stat: 3.1, rif: 6.2, caps: [172, 318], fly: [0.36, 0.66] }
      : { t: [58, 334, 32], a: [82, 548, 62], b: [250, 582, 54], s: 2.75, k: 0.7, stat: 2, rif: 4.6, caps: [168, 316], fly: [0.36, 0.64] };
    const k = T.S(C.k), sc = T.S(C.s), P = (q) => [T.X(q[0]), T.Y(q[1]), T.S(q[2])];
    const [tX, tY, tR] = P(C.t), [aX, aY, aR] = P(C.a), [bX, bY, bR] = P(C.b);
    const cells = F.g(p), pins = F.g(p), front = F.g(p);
    const tW = nm(cells, 'tcell', tx('cd8'));
    const TC = F.tCell(tW, { x: tX, y: tY, r: tR, kind: 'cd8', state: 'resting', seed: 5, emph: 'context' });
    const dys = brakesOn(pins, TC, C.caps, k * 0.95, s.drug, 0.75);
    // left: the relay works. The cell is alive and has stopped dividing
    const aW = nm(cells, 'responder', tx('cancer'));
    const cellA = F.cancerCell(aW, { x: aX, y: aY, r: aR, seed: 9, nucleus: { at: [0.02, 0.3], k: 0.92 } });
    // right: JAK1 or JAK2 lost. The same receptor on a cell in late anaphase: two chromosome sets, a furrow between them
    const bW = nm(cells, 'deaf', tx('cancer'));
    const B = F.dividingCell(bW, { x: bX, y: bY, r: bR, entity: 'cancer', progress: 0.66, ang: 90, seed: 4 });
    B.nuclei.forEach((q) => { q.style.display = 'none'; });   // no nucleus has formed again yet
    const H = B.at.halves, reach = Math.hypot(H[1].x - H[0].x, H[1].y - H[0].y) / 2;
    if (wide && bR >= 70) for (const [u, v, a] of [[-0.62, 0.86, 62], [0.66, 1.0, 118], [0.56, -0.78, 60]]) F.g(bW).innerHTML = F.cellParts.mito(bX + u * H[0].r, bY + v * reach, bR * 0.17, bR * 0.042, a, F.CELL.cancer.cyt, INK.pen);
    drawnApart(bW, { x: bX, y: bY, ang: 90, d: reach * 0.95, pole: reach * 1.36, hw: H[0].r * 0.47, r: bR });
    B.body.line(aR * 0.019 + 0.35);
    const onTop = (cell, w, jaks, keys) => {
      const [x, y, na] = cell.edge(-90, 0), inside = keys.map((key) => nm(front, key, key === 'jakLost' ? ROLE.brake.text : ROLE.go.text, { pad: 4 }));
      return ifnReceptor(nm(pins, 'ifngr', ROLE.plum.text, { pad: 6 }), inside, { x, y, ang: -90 + F.clamp(((na + 90 + 540) % 360) - 180, -8, 8), s: sc, jaks });
    };
    const RA = onTop(cellA, aW, ['on', 'on'], ['jak', 'jak']), RB = onTop(B, bW, ['idle', 'lost'], ['jak', 'jakLost']);
    // STAT1: phosphorylated under the JAKs, paired on its way, and in the nucleus
    const nA = cellA.at.nucleus, d0 = RA.at.end, st = T.S(C.stat), kin = F.MOL.kin, green = { base: F.mix(kin.base, kin.deep, 0.85), deep: F.mix(kin.deep, kin.core, 0.5), core: kin.core, paper: kin.paper };   // the JAKs' green, a step darker: one relay
    const stats = [[0.1, 'p', -7 * st / 2.7, 24], [0.98, 'dimer', 0, -18]].map(([f, state, off, rot]) => {
      const w = nm(front, 'stat', F.textOn(kin.core), { pad: 6 }), q = mid(d0, nA, f);
      F.stat(w, { x: q[0] + off, y: q[1], s: st, rot, state, role: green });
      return { w, dx: RA.at.jak[0][0] - q[0] - off, dy: RA.at.jak[0][1] - q[1] };
    });
    const arr = F.g(front), arrPts = [mid(d0, nA, 0.22), mid(d0, nA, 0.66)].map(([x, y]) => [x + 9 * st / 2.7, y]);
    F.arrow(arr, arrPts, { color: INK.paper, w: 4, head: 8 });
    F.arrow(arr, arrPts, { color: ROLE.go.line, w: 1.8, head: 6.5 });
    // its surface: the class I and PD-L1 the signal raised (extra: those that came with it)
    const extra = F.g(pins), size = { len: 5.4 * k, r: 4.5 * k };
    const ring = wide ? [-56, -35, -13, 6, 27, 49, 71, 93, 116, 137, 158, 179, 202, 226] : [-46, -20, 6, 33, 60, 90, 120, 150, 178, 212];
    ring.forEach((da, i) => {
      const [x, y, a] = cellA.edge(da, 0.2), isP = i % 4 === 2, hot = i % 5 === 3;
      const w = nm(i % 2 ? extra : pins, isP ? 'pdl1' : hot ? 'mhcNeo' : 'mhcSelf', isP ? ROLE.pdl1.text : hot ? ROLE.hot.text : ROLE.pep.text, { pad: 5 });
      if (isP) F.pdl1Pin(w, { x, y, ang: a, len: 7 * k, r: 3.5 * k }); else classI(w, hot ? 'hot' : 'pep', { x, y, ang: a, ...size });
    });
    for (const [da, role] of [[-14, 'pep'], [38, 'hot'], [168, 'pep']]) { const [x, y, a] = B.edge(da, 0.2); classI(nm(pins, role === 'hot' ? 'mhcNeo' : 'mhcSelf', role === 'hot' ? ROLE.hot.text : ROLE.pep.text, { pad: 5 }), role, { x, y, ang: a, ...size }); }
    // interferon-gamma: held by both receptors, two more on the way to each
    const ifW = nm(front, 'ifng', ROLE.tint.text, { pad: 4 }), rif = T.S(C.rif), src = [tX, TC.edge(90, 0)[1] + rif * 2];
    const bound = [RA.seat, RB.seat].map((q) => { const w = F.g(ifW); F.ifng(w, { x: q[0], y: q[1], r: rif }); return { w, tip: q }; });
    const flying = [];
    [RA.seat, RB.seat].forEach((q, j) => C.fly.forEach((f, i) => { const w = F.g(ifW), e = mid(src, [q[0], q[1] - rif * 3], f + (j ? 0.05 : -0.04)); const pt = [e[0] + (i ? -5 : 6) * (j ? 1 : -1), e[1]]; F.ifng(w, { x: pt[0], y: pt[1], r: rif }); flying.push({ w, dx: src[0] - pt[0], dy: src[1] - pt[1] }); }));
    // words: over each receptor what its cell has, on a short leader to a JAK (or to where one should be); under each cell what follows
    const ghost = [RB.at.jak[1][0] + 2.4 * sc, RB.at.jak[1][1] - 1.6 * sc], jak = [RA.at.jak[0][0] - 2.6 * sc, RA.at.jak[0][1] - 0.6 * sc];
    if (wide) {
      const y0 = T.Y(G.name === 'tablet' ? 218 : 232);
      lbl(labs, { x: tX + tR * 1.5, y: tY - 8, name: 'Killer T cell', gloss: ['releases interferon-gamma'], fill: tx('cd8') });
      lbl(labs, { x: T.X(448), y: y0, name: 'JAK1 and JAK2 intact', gloss: G.name === 'tablet' ? ['the signal reaches', 'the nucleus'] : ['the signal reaches the nucleus'], fill: ROLE.go.text, to: jak });
      lbl(labs, { x: T.X(1128), y: y0 - 40, name: 'JAK1 or JAK2 lost', gloss: ['one seat empty: interferon', 'binds; nothing is passed on'], anchor: 'end', fill: ROLE.brake.text, to: ghost });
      lbl(labs, { x: aX, y: T.Y(580), name: 'More MHC class I and PD-L1', gloss: ['alive; it stops dividing'], anchor: 'middle', fill: INK.type });
      lbl(labs, { x: bX, y: T.Y(580), name: 'No new MHC class I', gloss: ['it keeps dividing'], anchor: 'middle', fill: tx('cancer') });
    } else {
      lbl(labs, { x: tX + tR * 1.6, y: tY - 12, name: 'Killer T cell', gloss: ['releases', 'interferon-gamma'], fill: tx('cd8') });
      lbl(labs, { x: 16, y: T.Y(652), name: 'JAK1, JAK2 intact', gloss: ['more MHC class I', 'and PD-L1;', 'it stops dividing'], fill: ROLE.go.text });
      lbl(labs, { x: 312, y: T.Y(398), name: 'JAK1 or JAK2 lost', gloss: ['one seat empty:', 'nothing passed on;', 'it keeps dividing'], anchor: 'end', fill: ROLE.brake.text, to: ghost });
    }
    // the signal: interferon travels and binds; STAT1 moves in; more MHC class I and PD-L1 appear
    const play = ({ from, replay: again }) => {
      if (!again && from && from.m === s.m) return s.drug && !from.drug ? { run(T0) { ysIn(T0, dys, 30); return 1.0; } } : null;
      return { run(T0) {
        const all = [...bound.map((q) => ({ w: q.w, dx: src[0] - q.tip[0], dy: src[1] - q.tip[1] })), ...flying];
        all.forEach((q, i) => T0.fromTo(q.w, { x: q.dx, y: q.dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.0, ease: MOVE }, 0.1 + (i % 3) * 0.12));
        RA.jaks.forEach((b) => T0.fromTo(b, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.35, ease: FADE }, 1.1));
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
    const { p, labs, T, s, G } = V, wide = T.form === 'wide';
    // a packed nest of cancer cells in its woven collagen wall, seven T cells caught in the wall's outer fibres, and
    // beside it the vessel they came by
    const C = wide ? { cx: 806, cy: 326, k: 1.08, ves: [147, 262, 42], tilt: 0 } : { cx: 166, cy: 474, k: 0.79, ves: [128, 226, 38], tilt: 0 };
    const cx = T.X(C.cx), cy = T.Y(C.cy), k = T.S(C.k), wall = 60 * k;
    const ground = F.g(p), cells = F.g(p), over = F.g(p), pinsL = F.g(p);
    const nestW = nm(ground, 'nest', tx('cancer'));
    const nest = F.tumourNest(nestW, { cx, cy, r: 112 * k, wobble: 0.05, seed: 7, cell: 21 * k, emph: 0.86, draw: 'cells', dividing: 1 });
    const colW = nm(ground, 'collagen', INK.type2);
    const W = F.collagenWall(colW, { pts: nest.pts, gap: 2 * k, width: wall, dense: true, fibroblasts: 0, seed: 5 });
    // the vessel, cut across
    const [va, vd, vr] = C.ves, [vx, vy] = F.polar(cx, cy, vd * k, va);
    F.vessel(nm(cells, 'vessel', tx('endothelium')), { x: vx, y: vy, rx: vr * k, ry: vr * k * 0.92, wall: Math.max(6, 9 * k), rbc: 2, seed: 5 });
    /** a point of the wall: f of the way from its inner face to its outer one, on the ray at deg */
    const inWall = (deg, f) => { const a = W.inner(deg), b = W.outer(deg); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2]]; };
    const tAngs = [-152, -101, -47, 4, 55, 108, 161], gaps = tAngs.slice(0, 6).map((a, i) => (a + tAngs[i + 1]) / 2);
    // the fibroblasts that lay it down, along its fibres; TGF-β between them
    gaps.forEach((a, i) => { const [x, y, d] = inWall(a - 5, i % 2 ? 0.7 : 0.55); spindle(nm(cells, 'fibroblast', tx('fibroblast')), { x, y, len: 62 * k, w: 15 * k, ang: d, seed: i + 1 }); });
    const tgfs = [[0, 0.24], [1, 0.28], [2, 0.24], [3, 0.8], [4, 0.26], [5, 0.22]].map(([i, f]) => { const [x, y] = inWall(gaps[i] + 9, f); F.tgfb(nm(cells, 'tgfb', tx('mdsc'), { pad: 6 }), { x, y, a: 3.5 * Math.min(1.1, k + 0.12), ang: [24, -38, 68, -12, 140, 52][i] }); return [x, y]; });
    // seven killer T cells, each held by a fibre that runs over it, two PD-1 on each; with the drug an antibody holds the two
    const ys = [], rT = 19 * k;
    const ts = tAngs.map((a, i) => {
      const [x, y] = inWall(a, i % 2 ? 0.6 : 0.68);
      F.tCell(nm(cells, 'wallT', tx('cd8')), { x, y, r: rT * (1 + ((i * 3) % 4 - 1.5) * 0.03), kind: 'cd8', state: 'resting', seed: i + 2 });
      const f0 = i % 2 ? 0.28 : 0.98, span = (rT * 1.9) / (Math.hypot(x - cx, y - cy) * D2R), pts = [];
      for (let j = 0; j <= 10; j++) { const d = a - span + (2 * span * j) / 10, q = inWall(d, f0 + (i % 2 ? 0.1 : -0.1) * Math.cos((d - a) * D2R * 9)); pts.push([q[0], q[1]]); }
      F.collagenBand(over, { pts, width: 9 * k, n: 1, dense: true, ground: false, seed: 20 + i, wave: 10 * k });
      return { x, y };
    });
    ts.forEach(({ x, y }, i) => {
      const round = { r: rT, edge: (deg) => [...F.polar(x, y, rT, deg), deg] };
      ys.push(...brakesOn(pinsL, round, [tAngs[i] + [-52, 40, -34, 48, -44][i % 5]], 0.98 * k, s.drug));
    });
    // words
    const capd = s.drug ? ['PD-1 capped by the drug,', 'still held in the wall'] : ['they reached the tumor', 'but are held in the wall'];
    const tTo = (i, d = 0) => F.polar(ts[i].x, ts[i].y, rT * 0.92, tAngs[i] + d), fib = (deg, f = 0.9) => inWall(deg, f).slice(0, 2);
    if (wide) {
      lbl(labs, { x: T.X(G.name === 'tablet' ? 644 : 626), y: T.Y(110), name: 'Killer T cells', gloss: capd, anchor: 'end', fill: tx('cd8'), to: tTo(0, 24) });
      lbl(labs, { x: T.X(1128), y: T.Y(110), name: 'Collagen wall', gloss: ['laid down by fibroblasts'], anchor: 'end', fill: INK.type2, to: fib(-21, 0.72) });
      lbl(labs, { x: T.X(1128), y: T.Y(G.name === 'tablet' ? 462 : 474), name: 'TGF-β', gloss: ['helps hold T cells'], anchor: 'end', fill: tx('mdsc'), to: [tgfs[3][0] + 5, tgfs[3][1] + 3] });
      lbl(labs, { x: vx, y: vy + vr * k + T.S(34), name: 'Blood vessel', gloss: ['where they arrived'], anchor: 'middle', fill: tx('endothelium') });
      if (G.name === 'tablet') {
        F.caps(labs, T.X(1128), T.Y(538), 'T cells among', { anchor: 'end' });
        F.caps(labs, T.X(1128), T.Y(558), 'the cancer cells', { anchor: 'end' });
        F.text(labs, T.X(1128), T.Y(616), '0 of 7', 'fk-read', { anchor: 'end', fill: tx('cd8') });
      } else {
        F.caps(labs, T.X(1128), T.Y(574), 'T cells among the cancer cells', { anchor: 'end' });
        F.text(labs, T.X(1128), T.Y(620), '0 of 7', 'fk-read', { anchor: 'end', fill: tx('cd8') });
      }
    } else {
      lbl(labs, { x: 16, y: T.Y(262), name: 'Killer T cells', gloss: s.drug ? ['PD-1 capped,', 'still in the wall'] : ['held in the wall'], fill: tx('cd8'), to: tTo(0, 20) });
      lbl(labs, { x: 312, y: T.Y(262), name: 'Collagen wall', gloss: ['laid down', 'by fibroblasts'], anchor: 'end', fill: INK.type2, to: fib(-66) });
      lbl(labs, { x: 312, y: T.Y(690), name: 'TGF-β', gloss: ['helps hold T cells'], anchor: 'end', fill: tx('mdsc'), to: [tgfs[3][0] + 3, tgfs[3][1] + 4] });
      lbl(labs, { x: vx + vr * k + 10, y: vy + 14, name: 'Blood vessel', gloss: ['where they arrived'], fill: tx('endothelium') });
      F.caps(labs, 16, T.Y(720), 'T cells among', { fill: INK.type2 });
      F.caps(labs, 16, T.Y(736), 'the cancer cells', { fill: INK.type2 });
      F.text(labs, 16, T.Y(778), '0 of 7', 'fk-read', { fill: tx('cd8') });
    }
    const play = ({ from }) => {
      if (!(s.drug && from && from.m === s.m && !from.drug)) return null;
      return { run(T0) { ys.forEach((y0, i) => { const [dx, dy] = F.polar(0, 0, 30 * k, y0.a); T0.fromTo(y0.w, { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 0.05 + i * 0.07); }); return 1.4; } };
    };
    return { play };
  }

  // ---------------------------------------------------------------- vignette 6: idle dendritic cells
  function noScouts(V) {
    const { p, labs, T, s, G } = V, wide = T.form === 'wide';
    const ground = F.g(p), cells = F.g(p), pinsL = F.g(p), front = F.g(p);
    const X = T.X, Y = T.Y, S2 = T.S;
    // --- too little priming
    const Lp = wide
      ? { caps: [446, 58], cc: [[480, 126, 32, 32], [560, 116, 27, 26]], eat: [[518, 158], [503, 194]], dc: [510, 278, 46], ln: [706, 270, 88, 73], naive: [716, 270, 23],
        dcL: { x: 446, y: 392, a: 'start' }, lnL: { x: 706, y: 392, a: 'middle' } }
      : { caps: [16, 296], cc: [[34, 322, 16, 32], [78, 320, 14, 26]], eat: [[60, 336], [58, 348]], dc: [56, 390, 25], ln: [244, 366, 66, 49], naive: [252, 366, 15],
        dcL: { x: 16, y: 440, a: 'start' }, lnL: { x: 312, y: 440, a: 'end' } };
    F.caps(labs, X(Lp.caps[0]), Y(Lp.caps[1]), 'Too little priming');
    for (const [x, y, r, seed] of Lp.cc) F.cancerCell(nm(cells, 'dying', tx('cancer')), { x: X(x), y: Y(y), r: S2(r), seed, state: 'apoptotic', emph: 'context' });
    const DC = idleDC(nm(cells, 'dc', tx('dc')), { x: X(Lp.dc[0]), y: Y(Lp.dc[1]), r: S2(Lp.dc[2]) });
    F.arrow(front, Lp.eat.map(([x, y]) => [X(x), Y(y)]), { color: INK.type3, w: 1.4, head: wide ? 6 : 5 });   // what is left of the dead cells goes to it
    const lnW = nm(ground, 'node', tx('lymph'));
    const LN = F.lymphNode(lnW, { cx: X(Lp.ln[0]), cy: Y(Lp.ln[1]), rx: S2(Lp.ln[2]), ry: S2(Lp.ln[3]), hilum: 0, emph: 'context', ...CORTEX });
    // the immature cell still travels to the node; there the one naive T cell is not primed (⊣)
    const ax0 = Math.max(...DC.poly().map((q) => q[0])) + 7, a1 = LN.rim(180);
    F.arrow(front, [[ax0, a1[1]], [a1[0] - 7, a1[1]]], { color: INK.type3, w: 1.4, head: 7 });
    const naive = F.tCell(nm(cells, 'naive', tx('cd8')), { x: X(Lp.naive[0]), y: Y(Lp.naive[1]), r: S2(Lp.naive[2]), kind: 'cd8', state: 'naive', seed: 3 });
    F.blockMark(front, { x: naive.edge(180, 0)[0] - 7, y: naive.y, ang: 0, bar: S2(wide ? 30 : 22), stem: S2(wide ? 24 : 15), w: 3 });
    lbl(labs, { x: X(Lp.dcL.x), y: Y(Lp.dcL.y), name: 'Idle dendritic cell', gloss: ['not alerted: little B7,', 'so few T cells are primed'], anchor: Lp.dcL.a, fill: tx('dc') });
    F.caps(labs, X(Lp.lnL.x), Y(Lp.lnL.y) - 2, 'Lymph node', { anchor: Lp.lnL.a, fill: tx('lymph') });
    // --- suppressor cells round the one T cell that arrives
    const Sp = wide
      ? { caps: [812, 58], c: [1064, 272, 64], rt: 43, treg: [846, 170, 28], mdsc: [828, 338, 27], tam: [926, 446, 44], pd1: [-52, 54], tcr: [-98],
        tregL: [848, 126, 'middle'], mdscL: [828, 384, 'middle'], tamL: [984, 466, 'start'], sigL: { x: 1128, y: 518 }, tL: [956, 188, 'middle'] }
      : { caps: [16, 502], c: [262, 594, 48], rt: 29, treg: [40, 554, 18], mdsc: [40, 628, 17], tam: [104, 670, 24], pd1: [-50, 58], tcr: [-98],
        tregL: [16, 528, 'start'], mdscL: [16, 662, 'start'], tamL: [134, 700, 'start'], sigL: { x: 312, y: 668 }, tL: [204, 530, 'middle'] };
    if (G.name === 'tablet') { Sp.tam = [886, 446, 42]; Sp.tamL = [832, 476, 'end']; Sp.sigL.y = 484; }
    F.caps(labs, X(Sp.caps[0]), Y(Sp.caps[1]), 'Suppressor cells');
    const cancer = F.cancerCell(nm(cells, 'cancer', tx('cancer')), { x: X(Sp.c[0]), y: Y(Sp.c[1]), r: S2(Sp.c[2]), seed: 3 });
    const tW = nm(cells, 'tcell', tx('cd8')), kp = S2(wide ? 1 : 0.94);
    const own = { len: 2 * kp, r: 4.7 * kp }, cup = 6 * kp, stem = cup * 1.5;
    const dk = F.dock(tW, { a: { draw: F.tCell, r: S2(Sp.rt), kind: 'cd8', state: 'resting', granules: true, hof: 180, seed: 6 }, b: cancer, ang: 180, press: 0.12, gap: F.REACH.mut(own).dock + F.REACH.tcr({ len: stem, cup }).dock, pairs: [] });
    const TT = dk.a, met = dk.contact.at(0), lone = (x, y, ang, len) => receptor(nm(pinsL, 'tcr', ROLE.ink.text, { pad: 5 }), { x, y, ang, cup, len });
    lone(met.a[0], met.a[1], 0, met.gap - F.REACH.mut(own).dock + 0.08 * cup);
    F.mutPin(nm(pinsL, 'mhcNeo', ROLE.hot.text, { pad: 5 }), { x: met.b[0], y: met.b[1], ang: 180, ...own });
    const ys = brakesOn(pinsL, TT, Sp.pd1, 1.05 * kp, s.drug);
    for (const deg of Sp.tcr) { const [x, y, a] = TT.edge(deg, 0); lone(x, y, a, stem); }
    const at3 = (q) => [X(q[0]), Y(q[1]), S2(q[2])], [gx, gy, gr] = at3(Sp.treg), [mx, my, mr] = at3(Sp.mdsc), [ax, ay, ar] = at3(Sp.tam);
    const senders = [F.regT(nm(cells, 'treg', tx('treg')), { x: gx, y: gy, r: gr, emph: 'subject' }),
      F.mdsc(nm(cells, 'mdsc', tx('mdsc')), { x: mx, y: my, r: mr, emph: 'subject' }),
      tumourMacrophage(nm(cells, 'tam', tx('macrophage')), { x: ax, y: ay, r: ar, emph: 'subject' })];
    // their signals drift to the T cell and reach its membrane, clear of its receptors
    const sig = nm(front, 'suppSig', INK.type, { pad: 4 });
    const drift = (from, deg, n, draw) => {   // n of them, from the sender's rim to the T cell's membrane at deg
      const b = TT.edge(deg, S2(10)), a = from.edge(Math.atan2(b[1] - from.y, b[0] - from.x) / D2R, S2(12)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let i = 0; i < n; i++) { const q = mid(a, b, n > 1 ? i / (n - 1) : 0.5), w = S2(4.5) * (i % 2 ? 1 : -1) * (i > 0 && i < n - 1 ? 1 : 0.35); draw(q[0] - u[1] * w, q[1] + u[0] * w, i); }
    };
    drift(senders[0], wide ? 200 : 198, wide ? 4 : 3, (x, y, i) => F.tgfb(sig, { x, y, a: S2(3.4), ang: [-20, 48, 12, -64][i] }));
    drift(senders[1], wide ? 158 : 162, 3, (x, y, i) => F.adenosine(sig, { x, y, a: S2(4.6), rot: [15, -70, 120][i] }));
    drift(senders[2], wide ? 98 : 112, 3, (x, y) => F.cytokine(sig, { x, y, r: S2(3.8), from: 'macrophage' }));
    F.text(labs, X(Sp.tregL[0]), Y(Sp.tregL[1]), 'Regulatory T cell', 'fk-gloss', { anchor: Sp.tregL[2], fill: tx('treg') });
    F.text(labs, X(Sp.mdscL[0]), Y(Sp.mdscL[1]), 'MDSC', 'fk-gloss', { anchor: Sp.mdscL[2], fill: tx('mdsc') });
    F.text(labs, X(Sp.tamL[0]), Y(Sp.tamL[1]), 'Macrophage', 'fk-gloss', { anchor: Sp.tamL[2], fill: tx('macrophage') });
    lbl(labs, { x: X(Sp.sigL.x), y: Y(Sp.sigL.y), name: 'Their signals remain', gloss: G.name === 'desktop' ? ['most do not go through PD-1'] : ['most do not go', 'through PD-1'], anchor: 'end', fill: INK.type });
    lbl(labs, { x: X(Sp.tL[0]), y: Y(Sp.tL[1]), name: 'Killer T cell', anchor: Sp.tL[2], fill: tx('cd8') });
    // --- the meter
    const Bx = wide ? { x: X(446), y: Y(G.name === 'tablet' ? 566 : 584), w: T.S(682) } : { x: 16, y: Y(734), w: 296 };
    const bar = F.bar(front, { ...Bx, h: 14, zones: ACT.zones, level: s.drug ? ACT.on : ACT.off, threshold: { at: ACT.kill, label: 'needed to kill' }, role: 'ink', title: 'T-cell activity' });
    const play = ({ from }) => {
      if (!(s.drug && from && from.m === s.m && !from.drug)) return null;
      return { run(T0) {
        ysIn(T0, ys, 30);
        bar.set(ACT.off);
        bar.tween(T0, ACT.on, 0.6);
        return 1.6;
      } };
    };
    return { play, end() { bar.set(s.drug ? ACT.on : ACT.off); } };
  }

  // ---------------------------------------------------------------- vignette 7: host factors (static)
  function host(V) {
    const { p, labs, T, G } = V, wide = T.form === 'wide';
    const lines = F.g(p), cells = F.g(p), X = T.X, Y = T.Y, S2 = T.S, sk = S2(wide ? 1 : 0.86);
    const L = wide
      ? { hla: [662, 164], mic: [662, 336], med: [662, 502], ln: [958, 432, 112, 84], cc: [966, 158, 62], lab: { x: 446, dy: -6 } }
      : { hla: [62, 346], mic: [62, 524], med: [62, 654], ln: [240, 584, 70, 54], cc: [244, 346, 46], lab: { x: 16, dy: -42 } };
    // HLA: two class I molecules on a stretch of membrane, from two alleles: each of its own tint; one can hold the mutated
    // peptide, the other a normal one of another shape
    const hw = nm(cells, 'hla', ROLE.self.text), hx = X(L.hla[0]), hy = Y(L.hla[1]), hs = 6.4 * sk, half = 52 * sk;
    const arc = Array.from({ length: 21 }, (_, i) => { const u = -1 + i / 10; return [hx + u * half, hy + 26 * sk + u * u * 9 * sk]; });
    F.membranePath(hw, arc, 13 * sk, F.membraneTone('healthy', 'subject'), { level: 'bands' });
    [[-24, -8], [27, 9]].forEach(([dx, lean], i) => {
      const u = dx / 52;
      stood(hw, hx + dx * sk, hy + (19.5 + u * u * 9) * sk, -90 + lean, (g) => F.mhc1(g, { x: 0, y: 0, dir: -1, s: hs, labels: false, th: 1.4, ...(i ? { allele: 'other', peptide: 'self', form: 'self3' } : { peptide: 'neo' }) }));
    });
    // gut bacteria over the lining of the gut
    const mw = nm(cells, 'microbe', tx('bacteria')), bx = X(L.mic[0]), by = Y(L.mic[1]);
    F.epithelium(mw, { x0: bx - 54 * sk, x1: bx + 54 * sk, y: by + 40 * sk, h: 32 * sk, w: 18 * sk, th: 2.4 * sk, brush: true, seed: 4 });
    [[-46, 0, -24, 11], [-31, -14, 40, 12], [-37, -27, 8, 10], [-20, -3, 78, 11], [-13, -21, -36, 12], [-4, -9, 12, 10], [3, -30, 62, 11], [11, -1, -14, 12], [17, -17, 24, 11], [28, -7, -58, 10], [31, -26, -8, 12], [43, -15, 34, 11], [46, 1, 5, 10]].forEach(([dx, dy, a, len], i) => F.bacterium(mw, { x: bx + dx * sk, y: by + dy * sk, len: len * sk, w: 4.8 * sk, ang: a, seed: i + 2 }));
    // medicines
    const cw = nm(cells, 'medicine', INK.type2), qx = X(L.med[0]), qy = Y(L.med[1]);
    F.capsule(cw, { x: qx - 17 * sk, y: qy - 9 * sk, len: 52 * sk, w: 21 * sk, ang: -34 });
    F.capsule(cw, { x: qx + 19 * sk, y: qy + 15 * sk, len: 52 * sk, w: 21 * sk, ang: 14 });
    // the lymph node, where T cells are primed: one dendritic cell, T cells about it, one of them dividing
    const lnW = nm(cells, 'node', tx('lymph')), nx = X(L.ln[0]), ny = Y(L.ln[1]);
    const LN = F.lymphNode(lnW, { cx: nx, cy: ny, rx: S2(L.ln[2]), ry: S2(L.ln[3]), hilum: 0, emph: 'context', ...CORTEX });
    const [ku, kv, kr] = wide ? [sk, sk, sk] : [0.76, 0.66, 0.74];   // all within the T cells' field, on the smaller node of a phone too
    F.dendritic(lnW, { x: nx - 4 * ku, y: ny + 4 * kv, r: 17 * kr, arms: 5, seed: 6, state: 'mature', emph: 'subject' });
    for (const [dx, dy, r, state, seed] of [[-46, -18, 11, 'naive', 3], [-42, 26, 10, 'naive', 5], [38, 27, 11, 'naive', 2], [34, -24, 14, 'dividing', 1]]) F.tCell(lnW, { x: nx + dx * ku, y: ny + dy * kv, r: r * kr, state, seed, ang: 20 });
    const ccW = nm(cells, 'cancer', tx('cancer'));
    const CC = F.cancerCell(ccW, { x: X(L.cc[0]), y: Y(L.cc[1]), r: S2(L.cc[2]), seed: 5, pins: [-64, -18, 24, 62, 116, 151, 208, 251].map((deg, i) => ({ deg, pin: i % 4 === 1 ? 'mut' : 'mhc', len: 5.4 * sk, r: 4.6 * sk })) });
    // hairlines: HLA and the gut bacteria to the node, HLA also to the tumor (what it can present), the antibiotics to the gut
    // bacteria, through which they act
    const from = (y, d = 66) => [hx + d * sk, y], rim = (q) => { const a = Math.atan2(q[1] - ny, q[0] - nx) / D2R, r = LN.rim(a); return F.polar(r[0], r[1], 6, a); };
    const go = (a, b) => F.arrow(lines, [a, b], { color: INK.type3, w: 1.2, head: 7 });
    for (const a of [from(hy + 14 * sk), from(by)]) go(a, rim(a));
    go([qx, qy - 42 * sk], [qx, by + 54 * sk]);
    { const a = from(hy - 6 * sk), [ex, ey] = CC.edge(Math.atan2(a[1] - CC.y, a[0] - CC.x) / D2R, 16 * sk); go(a, [ex, ey]); }
    // words: beside the icons on desktop, above them on narrower stages (phones: the medicines' under theirs, clear of the arrow)
    const side = G.name === 'desktop', lx = wide ? X(L.lab.x) : 16;
    const lab = (q, dy, name, gloss, fill) => lbl(labs, { x: lx, y: Y(q[1]) + (side ? L.lab.dy : dy), name, gloss, fill });
    lab(L.hla, -80, 'HLA alleles', ['inherited; they set which', 'peptides can be shown'], ROLE.self.text);
    lab(L.mic, wide ? -54 : -52, 'Gut bacteria', [], tx('bacteria'));
    lab(L.med, wide ? -60 : 48, 'Medicines', ['antibiotics disturb', 'the gut bacteria'], INK.type2);
    const lny = ny + S2(L.ln[3]) + (wide ? 30 : 24);
    F.caps(labs, nx, lny, 'Lymph node', { anchor: 'middle', fill: tx('lymph') });
    F.lines(labs, nx, lny + 17, wide ? ['how well T cells are primed'] : ['how well T cells', 'are primed'], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    lbl(labs, { x: CC.x, y: CC.y + S2(L.cc[2]) + (wide ? 38 : 34), name: 'Cancer cell', gloss: ['what it can present'], anchor: 'middle', fill: tx('cancer') });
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

/** the drug's sign on its switch: the kit's own Y, drawn when the page is idle */
function drugIcon() {
  const s = F.el('svg', { viewBox: '-11 -11.5 22 22', class: 'r12-ab', 'aria-hidden': 'true' });
  F.later(() => { F.yPin(s, { x: 0, y: 0.6, ang: -90, size: 10, lobed: true }); return true; });
  return s;
}

const CSS = `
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
