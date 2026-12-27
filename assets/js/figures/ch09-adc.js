// ch09-adc · Figure "Anatomy of an antibody–drug conjugate", on the Focus kit (assets/js/focus/).
//
// Steps 1–4: the whole cancer cell stands beside a window that runs off the plate, ringed where the window looks. In the
// window the loaded antibody is the largest and deepest thing at every step, and the view goes down with it once: from
// the surface to the inside. The whole cell is what dies.
//   1 bind     the ADC (trastuzumab deruxtecan) comes down on HER2 with one arm tip, Fc away; its eight payload
//              hexagons fan out on either side of the hinge on short cleavable linkers, still tied on. On wide stages
//              another, pale, is still adrift
//   2 swallow  HER2 and the ADC sink as one rigid group into an endosome, a closed ring of the cell's own bilayer; on
//              wide stages the membrane folds in elsewhere round an empty HER2 (the cell does this all the time), and
//              that HER2 is gone from the surface after; a lysosome waits, four proteases inside; the nucleus's edge
//              stands in the corner, its DNA running through it unbroken
//   3 release  the lysosome opens into the endosome; proteases cut the eight linkers; eight hexagons lie loose, one
//              passing through the wall, two already in the cytoplasm
//   4 kill     the hexagons reach the nucleus, now deeper: its DNA is broken at three places, a hexagon wedged at each
//              in the topoisomerase I that holds the cut end; the antibody, digested, lies in three pale pieces; the
//              whole cell turns apoptotic
//   5 patch    seven cells: three HER2-rich, two HER2-low, one HER2-0 among the rich ones, one HER2-0
//              two cell-widths away. Living cells are deep, dead ones pale and shrunken, their HER2 kept.
//              T-DXd: bare hexagons in every cluster cell, thinning out short of the far cell, and a
//              loupe at a membrane shows them crossing; one cell lives. T-DM1: each hexagon keeps a
//              stub of linker and the antibody's lysine (an ochre bead), stays in the cell that took
//              it in; only the rich cells die; four live.
// Captions are the draft's steps (content/drafts/09-antibodies.md), through the site stepper. The Drug
// switch and Play appear at step 5 and rebuild the same seven places. Hover, tap or keyboard names any
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Drawn here in the kit's hand, because the kit has no such part: conjugate (an ADC on the kit's igg() and
// warhead(), its payload and joints clear of the domains and its linkers cut or whole; adc()'s collar lies on the
// stem), bindingSites (each arm's six loops as one cap), her2Up and her2Pins (HER2 as two lobes on a stalk, one shape
// at both scales, in four forms so that a row is not a stamp), nucleus (its edge in the window's corner, on the kit's
// nuclearEnvelope()), liveCell and deadCell (told apart in grey), helixAlong (the double helix on a curve), topo
// (topoisomerase I holding the DNA's cut end), vesicle (one, or two run into one), omega (a pocket in a membrane).
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';
import { MOLECULES } from '../focus/shapes.js';

const ID = 'ch09-adc';
const { INK, ROLE } = F;
const D2R = Math.PI / 180;
const fx = F.fx;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 640 }, compact: { w: 328, h: 700 } };

// steps 1–4: the whole cell beside a window on its edge. win: the window's left and top edges (it runs off the plate on
// the other sides); cell: the whole cell [x, y, r], the pin its ring lies on (deg) and the ring's radius; name: its name
// [x, y, anchor]. The rest is the window's world, in px from the window's corner as it stands at steps 2 and 3; cams:
// where that corner stands at each step (the view goes down with the drug once, and a little toward the nucleus at the
// last). C, R: the dome (the membrane's outer face); th: a bilayer's thickness; sA: HER2's px per nm; s: the ADC's;
// alpha: half the angle between its arms; lean: its tilt; bind: where the ADC binds (x); adrift: another not yet bound
// [x, y, turn]; her2: idle HER2 [x, tilt, form];
// pit: the open pocket (wide stages): x, half its mouth, its lip's radius, its own radius; endo: the endosome's centre;
// lyso0: the waiting lysosome [x, y, r], and lyso1: where it is seen at step 1 (narrow stages); fuse: where it joins the endosome (screen deg), how far out (of the two radii's
// sum); nuc: the nucleus: centre, radius, the arc drawn, its envelope and what lies in it (see nucleus()); dna: its loops,
// each [points, where topoisomerase I sits (of its length)]; amp: the DNA's radius. loose, out: where the freed payload
// lies, in compartment radii about its centre; way: at step 4, on the route and in the nucleus.
const ROUTE = {
  desktop: {
    win: [214, 0], cell: [100, 300, 68, -24, 17], name: [100, 412, 'middle'],
    cams: [[0, -334], [0, 0], [0, 0], [96, 36]],
    C: [380, 2350], R: 2200, th: 32, sA: 11.5, s: 25, alpha: 48, lean: 8, bind: 290, adrift: [104, -204, 38], her2: [[70, -5, 1], [180, 6, 2], [802, -5, 1], [890, -5, 2]],
    pit: { x: 688, neck: 58, rf: 24, rg: 90, her2: [3, 3] },
    endo: [250, 426], lyso0: [572, 466, 60], fuse: [6, 0.88], amp: 12.5,
    nuc: { c: [1050, 800], r: 440, a: [184, 276], th: 15, pores: [208, 237, 262], patches: [[188, 26, 9], [213, 34, 11], [241, 22, 10], [255, 36, 6]], threads: [[190, 60, 24], [205, 150, 40], [226, 190, 30], [200, 235, 50], [232, 60, 26], [240, 280, 40]] },
    dna: [[[[1130, 452], [992, 470], [872, 516], [782, 598], [744, 672], [724, 790]], [0.42, 0.72]], [[[1130, 588], [1030, 604], [948, 634], [892, 696], [866, 800]], [0.42]]],
    loose: [[0.62, -0.5], [-0.44, -0.62], [0.94, -0.36], [-0.74, -0.2], [0.02, 0.73], [0.4, 0.62]], out: [[1.72, -0.2], [1.8, 0.26]],
    way: [[640, 398], [608, 506], [694, 456], [764, 524], [990, 536]],
  },
  tablet: {
    win: [0, 104], cell: [50, 48, 32, 90, 11], name: [100, 42, 'start'],
    cams: [[0, -270], [0, 0], [0, 0], [70, 40]],
    C: [250, 1294], R: 1200, th: 22, sA: 7.6, s: 16, alpha: 48, lean: 8, bind: 178, adrift: [66, -186, 38], her2: [[42, -5, 1], [112, 6, 2], [490, -5, 1], [556, -4, 2]],
    pit: { x: 408, neck: 42, rf: 17, rg: 62, her2: [3, 3] },
    endo: [172, 284], lyso0: [400, 322, 44], lyso1: [452, 198], fuse: [4, 0.88], amp: 8.8,
    nuc: { c: [690, 690], r: 380, a: [186, 272], th: 13, pores: [212, 246], patches: [[192, 18, 10], [217, 26, 12], [250, 18, 9]], threads: [[195, 46, 24], [208, 110, 40], [228, 140, 30], [204, 180, 40], [236, 46, 24]] },
    dna: [[[[740, 392], [640, 402], [540, 440], [468, 502], [430, 566], [416, 640]], [0.4, 0.7]], [[[740, 476], [660, 488], [590, 516], [548, 568], [536, 650]], [0.4]]],
    loose: [[0.62, -0.5], [-0.44, -0.62], [0.94, -0.36], [-0.74, -0.2], [0.02, 0.73], [0.4, 0.62]], out: [[1.75, -0.16], [1.86, 0.3]],
    way: [[446, 262], [420, 368], [492, 318], [508, 514], [634, 452]],
  },
  compact: {
    win: [0, 92], cell: [36, 40, 23, 90, 8], name: [72, 38, 'start'],
    cams: [[0, -276], [0, 0], [0, 0], [0, 156]],
    C: [150, 1000], R: 900, th: 21, sA: 7.1, s: 15.3, alpha: 48, lean: 14, bind: 100, her2: [[32, -7, 1], [296, 5, 1]], pit: null,
    endo: [156, 275], lyso0: [266, 479, 40], lyso1: [264, 240], fuse: [52, 0.88], amp: 8.2,
    nuc: { c: [230, 940], r: 400, a: [218, 292], th: 13, pores: [234, 262, 281], patches: [[222, 16, 8], [240, 22, 10], [266, 18, 9]], threads: [[226, 44, 24], [236, 100, 34], [262, 130, 20], [240, 160, 30], [258, 46, 24]] },
    dna: [[[[400, 644], [310, 620], [220, 616], [120, 634], [40, 680], [-40, 738]], [0.36, 0.68]], [[[400, 738], [300, 710], [200, 706], [130, 738], [80, 818]], [0.42]]],
    loose: [[0.5, -0.66], [-0.46, -0.6], [0.94, -0.36], [-0.74, -0.2], [-0.1, 0.74], [0.24, 0.62]], out: [[-0.02, 1.45], [0.36, 1.28]],
    way: [[176, 476], [228, 498], [150, 528], [40, 634], [300, 666]],
  },
};

// step 5: the patch. r: a cell's radius; cells: [x, y, kind] (rich, low, zero, far), the far one two cell-widths clear
// of the nearest cell that took the drug in; icon: the drug's key (its hinge) and s; name: [x, y]; loupe: [x, y, r];
// src: [x, y, r] on the near HER2-0 cell's border.
// the cluster: a middle HER2-rich cell, two more rich to its left above and below, two HER2-low to its
// right, the HER2-0 cell on the left among the rich ones; d: centre to centre
const cluster = ([cx, cy], d) => [[cx, cy, 'rich'], [cx - d / 2, cy - d * 0.866, 'rich'], [cx - d / 2, cy + d * 0.866, 'rich'],
  [cx + d / 2, cy - d * 0.866, 'low'], [cx + d / 2, cy + d * 0.866, 'low'], [cx - d, cy, 'zero']];
// where each cell of the cluster wears its HER2 (screen deg): the middle cell in the hollows between its neighbours,
// the others on their free sides, so that no pin meets another cell
const PIN_DEGS = [-90, -24, 26, 90, 150, 210];
const PINS = [PIN_DEGS, [158, 193, 226, 262, 293, 327], [32, 62, 106, 132, 156, 181], [-58, 46], [-44, 122], [], []];
function patchGeo(o) {
  const cells = [...cluster(o.c, 2 * o.r + o.gap), [...o.far, 'far']];
  const [z, bl] = [cells[5], cells[2]];
  return { ...o, cells, src: [(z[0] + bl[0]) / 2, (z[1] + bl[1]) / 2, o.r * 0.24] };
}
const PATCH = {
  desktop: patchGeo({ r: 74, gap: 12, hex: 8.6, pin: 7, mid: 0, c: [540, 364], far: [1052, 392], icon: [118, 124, 15], name: [226, 96], line: [36, 286], loupe: [156, 482, 130], lpT: 30, lpGap: 32 }),
  tablet: patchGeo({ r: 46, gap: 9, hex: 6, pin: 5, mid: 0, c: [360, 270], far: [540, 580], icon: [70, 84, 9.4], name: [140, 62], line: [240, 520], loupe: [122, 516, 102], lpT: 20, lpGap: 22 }),
  compact: patchGeo({ r: 38, gap: 8, hex: 5.4, pin: 4.6, mid: 0, c: [232, 252], far: [276, 556], icon: [44, 64, 6.4], name: [98, 48], line: [16, 622], loupe: [120, 494, 104], lpT: 20, lpGap: 22 }),
};

// ------------------------------------------------------------------ words
const NOTE_MASS = 'A payload molecule is a few hundred times lighter than the antibody.';
const NOTE_5 = 'Not shown: payload that leaks into the blood or is taken up by healthy organs, the main source of side effects such as lung inflammation.';
const DRUGS = {
  tdxd: { name: 'T-DXd', gloss: ['≈8 payloads, each on a', 'linker that can be cut'], line: 'Freed payload crosses membranes', lineG: [], aria: 'Trastuzumab deruxtecan',
    lineN: { tablet: ['Freed payload', ['crosses membranes']], compact: ['Freed payload', ['crosses membranes']] } },
  tdm1: { name: 'T-DM1', gloss: ['≈3.5 payloads on average,', 'on linkers that cannot be cut'], line: 'Freed payload cannot cross', lineG: ['it keeps the linker and one amino', 'acid, which is charged'], aria: 'Trastuzumab emtansine',
    lineN: { tablet: ['Freed payload cannot cross', ['it keeps the linker and one', 'amino acid, which is charged']], compact: ['Freed payload', ['cannot cross: it keeps', 'the linker and one amino', 'acid, which is charged']] } },
};
// outcome words per cell kind and drug
const OUTCOME = {
  tdxd: { rich: ['Much HER2', 'dies'], low: ['A little HER2', 'dies'], zero: ['No HER2', 'dies all the same'], far: ['No HER2', 'out of reach: survives'] },
  tdm1: { rich: ['Much HER2', 'dies'], low: ['A little HER2', 'survives: too little drug gets in'], zero: ['No HER2', 'no drug gets in: survives'], far: ['No HER2', 'survives'] },
};
const dies = (drug, kind) => kind === 'rich' || (drug === 'tdxd' && kind !== 'far');

// A living cell stands a step deeper than the kit's plum and a dying one a step paler, so that who lives can be
// counted in grey. dying: three ways of going, [its blebs, [deg, height]; the pieces of its nucleus, [u, v, radius]],
// and how each cell of the patch takes one of them: [which, turned by (deg), mirrored, where its loose body lies (deg):
// on a side with neither a pin nor payload crossing over].
const DYING = [
  [[[8, 0.17], [54, 0.12], [118, 0.16], [196, 0.13], [262, 0.17]], [[-0.16, 0.07, 0.21], [0.22, -0.11, 0.145], [0.14, 0.28, 0.085]]],
  [[[0, 0.12], [36, 0.16], [104, 0.12], [152, 0.17], [226, 0.14], [292, 0.16]], [[0.02, -0.15, 0.175], [-0.11, 0.18, 0.13], [0.26, 0.1, 0.1], [-0.3, -0.05, 0.065], [0.27, -0.29, 0.05]]],
  [[[18, 0.17], [84, 0.13], [170, 0.16], [246, 0.12]], [[-0.1, -0.03, 0.2], [0.21, 0.13, 0.125], [-0.02, 0.32, 0.07], [0.13, -0.29, 0.095]]],
];
const GOES = [[0, 0, 1, 180], [1, 20, 1, 62], [2, 0, 1, -62], [2, 150, -1, 150], [0, 235, -1, 210], [1, 200, -1, 172]];
/** a living cancer cell, its cytoplasm deepened toward its nucleus */
function liveCell(p, o) {
  const c = F.cancerCell(p, { ...o, state: 'alive' }), t = F.tone('cancer', o.emph);
  c.body.recolor({ lit: F.mix(t.lit, t.nuc, 0.3), sh: F.mix(t.sh, t.nuc, 0.42) });
  return c;
}
/** a cancer cell dying by apoptosis (i: its place in the patch), pale and lightly outlined, its nucleus in pieces */
function deadCell(p, i, o) {
  const [w, by, m, loose] = GOES[i], [blebs, bits] = DYING[w], c = Math.cos(by * D2R), n = Math.sin(by * D2R);
  return F.cancerCell(p, { ...o, state: 'apoptotic', emph: 'context', dL: 0.045, lw: 1, level: 'M', blebs: blebs.map(([a, h]) => [m * a + by, h]),
    fragments: bits.map(([u, v, q]) => [u * c - m * v * n, u * n + m * v * c, q]), bodies: [[loose, 1.3, 0.12, true]] });
}

// ================================================================== parts the kit lacks
/** the centreline of a membrane (y, from x0 to x1) that bends through a fillet of radius rf into a round pocket
 *  (centre cx, cy; radius Rg) and back, its mouth open. → { pts, neck: half the opening between the walls' centres } */
function omega(x0, x1, y, cx, cy, Rg, rf) {
  const fy = y - rf, dx = Math.sqrt((Rg + rf) ** 2 - (cy - fy) ** 2), phi = Math.atan2(cy - fy, dx);
  const pts = [[x0, y]];
  const arc = (ox, oy, rr, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([ox + rr * Math.cos(a), oy + rr * Math.sin(a)]); } };
  arc(cx - dx, fy, rf, Math.PI / 2, phi, 14);
  arc(cx, cy, Rg, Math.PI + phi, 2 * Math.PI - phi, 60);
  arc(cx + dx, fy, rf, Math.PI - phi, Math.PI / 2, 14);
  pts.push([x1, y]);
  return { pts, neck: dx - rf, fy };
}

/** the closed outline of a vesicle: a circle a little uneven, true to r at the angle `foot` (radians), where HER2
 *  stands; with `into` [x, y, r], the outline of the two vesicles run into one, a hollow lip on either side */
function vesicle(cx, cy, r, foot, into = null, rf = 0) {
  const pts = [], arc = (ox, oy, rr, a0, a1) => { const n = Math.max(4, Math.ceil((Math.abs(a1 - a0) * rr) / 5)); for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([ox + rr * Math.cos(a), oy + rr * Math.sin(a)]); } };
  if (!into) arc(0, 0, r, 0, 2 * Math.PI);
  else {
    // A at the origin, B along +x: the lips' centres stand rf outside both circles
    const d = Math.hypot(into[0] - cx, into[1] - cy), p = r + rf, q = into[2] + rf, x = (d * d + p * p - q * q) / (2 * d), y = Math.sqrt(Math.max(0, p * p - x * x));
    const a = Math.atan2(y, x), b = Math.atan2(y, x - d), c = Math.atan2(y, d - x);
    arc(0, 0, r, a, 2 * Math.PI - a);
    arc(x, -y, rf, Math.PI - a, c);
    arc(d, 0, into[2], -b, b);
    arc(x, y, rf, -c, a - Math.PI);
  }
  const turn = into ? Math.atan2(into[1] - cy, into[0] - cx) : 0, w = (t) => 0.011 * (Math.sin(2 * t + 1.1) + 0.8 * Math.sin(3 * t + 0.4)), w0 = w(foot);
  return pts.map(([u, v]) => { const t = Math.atan2(v, u) + turn, l = Math.hypot(u, v) * (1 + w(t) - w0); return [cx + l * Math.cos(t), cy + l * Math.sin(t)]; });
}

const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];   // compass degrees → unit vector

/** the smallest circle round the points [x, y, margin], by ever smaller steps toward the farthest → [x, y, r] */
function hold(P) {
  let x = P[0][0], y = P[0][1], r = 0;
  for (let i = 1; i < 500; i++) {
    let far = null; r = -1;
    for (const q of P) { const d = Math.hypot(q[0] - x, q[1] - y) + q[2]; if (d > r) { r = d; far = q; } }
    x += (far[0] - x) / (i + 1); y += (far[1] - y) / (i + 1);
  }
  return [x, y, r];
}

// T-DXd's linkers on one side of the hinge, from the stem to the arm, in deg from the stem and nm from the hinge: where
// each leaves the hinge, where it passes the gap's narrow part, its joint, its payload
const COLLAR = [[64, 65, 50, 4.15, 43, 5.2], [71, 71.5, 66, 3.95, 61, 4.95], [78, 78.5, 82, 4.1, 80, 5.2], [85, 85, 97, 3.95, 98.5, 4.95]];
// the binding site at an arm's tip, one uneven cap of three lobes: [out along the arm, across it toward the heavy chain] in nm
const SITE = [[5, -1.3], [5.7, -1.56], [6.12, -1.34], [6.24, -0.95], [6.06, -0.6], [6.24, -0.34], [6.52, 0.02], [6.44, 0.46], [6.14, 0.72], [6.3, 0.98], [6.26, 1.28], [5.8, 1.36], [5, 1]];
/** the binding sites of both arms of an igg() at its `pose`, to lie under its domains */
function bindingSites(p, at, { s, fab1, fab2 }, emph) {
  const P = F.PAINT, k = s * 0.06, H = at.hinge;
  const parts = [[fab1, at.dom.fab1.VH], [fab2, at.dom.fab2.VH]].map(([a, vh]) => {
    const v = vec(a), n = [-v[1], v[0]], sg = Math.sign((vh[0] - H[0]) * n[0] + (vh[1] - H[1]) * n[1]) || 1, q = SITE.map(([u, t]) => [(v[0] * u + n[0] * sg * t) / 0.06, (v[1] * u + n[1] * sg * t) / 0.06]);
    return P.hand(`site${Math.round(a * 4)}${sg}`, 'cdr', P.lump(q), { at: [(v[0] * 5.2) / 0.06, (v[1] * 5.2) / 0.06], depth: 4, glint: true });
  });
  F.put(p, P.paintParts(parts, { k, level: P.levelFor(k), paint: P.paintFor(k), emph, id: 'adc', node: p }), { transform: `translate(${fx(H[0])} ${fx(H[1])}) scale(${fx(k)})` });
}

/**
 * An antibody–drug conjugate at an igg()'s pose: the drug antibody with its payload where each drug carries it.
 * 'tdxd': eight in a collar round the hinge, four in each hollow between an arm and the stem, each on its linker with
 * the joint that can be cut. 'tdm1': four (of an average 3.5) scattered over the arms and the stem, on
 * plain linkers. cut: what the proteases leave of T-DXd, a stub of each linker up to the joint.
 * → { grp, parts, links, warheads, at: igg()'s, payloads and joints }
 */
function conjugate(p, { drug = 'tdxd', cut = false, emph, ...pose }) {
  const grp = F.g(p), links = F.g(grp), caps = F.g(grp), ab = F.igg(grp, { ...pose, variant: 'drug', labels: false, emph, only: (d) => d.name !== 'loop' }), warheads = F.g(grp);
  const { s, fab1, fab2, fc } = pose, H = ab.at.hinge, hr = hexR(s), w = Math.max(1.1, 0.12 * s), ink = F.quiet(F.MOL.linker, emph), color = emph ? ink.deep : ink.core;
  const payloads = [], joints = [], tie = (a, b) => F.chain(links, ...a, ...b, color, w, { cased: false });
  bindingSites(caps, ab.at, pose, emph);
  if (drug === 'tdxd') for (const arm of [fab1, fab2]) {
    // the gap between an arm and the stem is narrow at the hinge and wide outside: the four leave it as a sheaf, then
    // spread, so that every joint and payload stands clear of the domains
    const turn = ((((arm - fc + 180) % 360) + 360) % 360) - 180, sg = Math.sign(turn) * (Math.abs(turn) / 132);
    const on = (deg, d) => { const v = vec(fc + sg * deg); return [H[0] + v[0] * d * s, H[1] + v[1] * d * s]; };
    COLLAR.forEach(([a0, a1, aJ, rJ, aP, rP]) => {
      const J = on(aJ, rJ), end = on(aP, rP), jr = Math.max(1.6, w * 1.1), l = Math.hypot(end[0] - J[0], end[1] - J[1]), to = (d) => [J[0] + ((end[0] - J[0]) * d) / l, J[1] + ((end[1] - J[1]) * d) / l];
      const run = F.I.spline([on(a0, 0.25), on(a1, 2.7), J], false, 0.5);
      F.el('path', { d: F.I.toD(run, 1) + (cut ? '' : F.polyD([J, to(l - hr * 0.8)])), fill: 'none', stroke: color, 'stroke-width': fx(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, links);
      if (!cut) F.el('circle', { cx: fx(J[0]), cy: fx(J[1]), r: fx(jr), fill: INK.paper, stroke: color, 'stroke-width': fx(Math.max(0.9, w * 0.6)) }, links);
      payloads.push(end); joints.push(J);
    });
  } else {
    // [part, how far out from the hinge (nm), side: an arm's outer side (0) or either side of the stem]
    for (const [a, d, side] of [[fab1, 3.1, 0], [fab2, 4.4, 0], [fc, 2.9, -1], [fc, 4.6, 1]]) {
      const v = vec(a), far = vec(a === fab1 ? fab2 : fab1), n = [-v[1], v[0]], sg = side || (n[0] * far[0] + n[1] * far[1] > 0 ? -1 : 1);
      const on = (o) => [H[0] + (v[0] * d + n[0] * sg * o) * s, H[1] + (v[1] * d + n[1] * sg * o) * s];
      tie(on(1), on(3.6)); payloads.push(on(3.6));
    }
  }
  if (!cut) for (const [x, y] of payloads) F.warhead(warheads, { x, y, r: hr, emph });
  return { grp, parts: ab.parts, links, warheads, at: { ...ab.at, payloads, joints } };
}

/** the double helix along a curve (sp, a spline()) from t0 to t1 of its length, in dnaHelix()'s hand: two strands out
 *  of step, base pairs between them. torn: [px, px], how much sooner one strand ends than the other at either end */
function helixAlong(p, sp, t0, t1, { amp = 9, emph = 'subject', torn = [0, 0] } = {}) {
  const grp = F.g(p, { class: 'fk-helix' }), period = amp * 3.5, W = Math.max(2.2, amp * 0.32), ink = F.inkAt(emph);
  const B = F.quiet(F.DNA.helix.back, emph), Fr = F.quiet(F.DNA.helix.front, emph), L = sp.len, u0 = t0 * L, u1 = t1 * L;
  const at = (u, o) => { const [x, y, deg] = sp.at(Math.max(0, Math.min(1, u / L))), a = (u / period) * 2 * Math.PI + o, off = amp * Math.sin(a); return [x - Math.sin(deg * D2R) * off, y + Math.cos(deg * D2R) * off, Math.cos(a)]; };
  const behind = [], front = [];
  for (const [o, a, b] of [[0, u0, u1 - torn[1]], [0.74 * Math.PI, u0 + torn[0], u1]]) {
    let run = null, side = null;
    for (let u = a; u <= b; u += 1.5) { const q = at(u, o), z = q[2] >= 0; if (z !== side) { if (run) run.push(q); run = [q]; (z ? front : behind).push(run); side = z; } else run.push(q); }
  }
  let rungs = '';
  for (let u = u0 + torn[0] + 2; u < u1 - torn[1] - 1; u += period / 6) { const a = at(u, 0), b = at(u, 0.74 * Math.PI); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > W * 1.4) rungs += `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}`; }
  const strands = (runs, fill, w) => { const d = runs.map((r) => F.polyD(r)).join(''); F.el('path', { d, fill: 'none', stroke: ink, 'stroke-width': fx(w + 1.7), 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }, grp); F.el('path', { d, fill: 'none', stroke: fill, 'stroke-width': fx(w), 'stroke-linecap': 'square', 'stroke-linejoin': 'round' }, grp); };
  strands(behind, B.deep, W * 0.8);
  F.el('path', { d: rungs, fill: 'none', stroke: F.innerInk(B, emph), 'stroke-width': 1.1 }, grp);
  strands(front, Fr.base, W);
  return grp;
}

// topoisomerase I about the DNA's axis (x along it), where the DNA's end is held: the body behind the DNA, a smaller
// lobe over it and a larger under it, parted at the front, where the payload is wedged
const TOPO = {
  back: [[-23, -16], [-8, -22], [10, -18], [15, -4], [14, 10], [4, 20], [-14, 20], [-25, 8]],
  cap: [[-25, -8], [-29.5, -17], [-25, -27.5], [-12, -33], [1, -30], [11, -29.5], [20, -23], [21.5, -13.5], [14, -9.5], [4, -9], [-8, -6]],
  base: [[-28, 8.5], [-15, 5.5], [-1, 8.5], [9, 11], [18, 9.5], [26, 14], [27.5, 24], [19, 32], [6, 34], [-5, 38.5], [-20, 35], [-31, 23]],
};
// where one domain of a lobe ends and the next begins
const TOPO_FOLDS = { cap: [[-2, -30], [-5, -22], [-1, -15]], base: [[4, 34], [3, 26], [-5, 19], [-14, 17]] };
/** topoisomerase I at (x, y) on DNA heading deg, k px per unit: its back goes into `under`, its two lobes into `over` */
function topo(under, over, x, y, deg, k) {
  const t = F.MOL.plum, front = { lit: F.mix(t.base, t.paper, 0.5), sh: F.mix(t.base, t.paper, 0.16), line: t.core, ink: INK.pen }, back = { lit: F.mix(t.base, t.deep, 0.3), sh: F.mix(t.base, t.deep, 0.75), line: t.core, ink: INK.pen };
  const c = Math.cos(deg * D2R), n = Math.sin(deg * D2R), on = (P) => P.map(([u, v]) => [x + (u * c - v * n) * k, y + (u * n + v * c) * k]), out = (P) => F.I.spline(on(P), true, 0.5);
  F.solid(under, F.I.toD(out(TOPO.back), 1), back, { size: 36 * k, line: true, lw: 1.1 });
  for (const part of ['base', 'cap']) {
    const ch = out(TOPO[part]), Q = F.I.flat(ch, 5), m = [0, 1].map((i) => Q.reduce((a, q) => a + q[i], 0) / Q.length);
    F.solid(over, F.I.toD(ch, 1), front, { size: 46 * k, line: true, lw: 1.3 });
    F.el('path', { d: F.I.toD(F.I.spline(on(TOPO_FOLDS[part]), false, 0.5), 1), fill: 'none', stroke: F.innerInk(t), 'stroke-width': 1, 'stroke-linecap': 'round' }, over);
    // the light on its shoulder
    const a0 = Math.atan2(F.LIGHT.y, F.LIGHT.x), lens = (f) => [-3, -2, -1, 0, 1, 2, 3].map((j) => { const a = a0 + j * 0.2, R = F.I.rayHit(Q, m[0], m[1], a).t * (0.84 - f * (1 - (j * j) / 9.4)); return [m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R]; });
    F.el('path', { d: F.polyD([...lens(0), ...lens(0.2).reverse()], true), fill: F.mix(t.base, t.paper, 0.66) }, over);
  }
}

/** n places for a payload of radius r in a cell: clear of its nucleus (whole, or in fragments), of its rim and of one
 *  another. stub: each with the way its linker lies (screen deg), turned to where there is most room. → [[x, y, deg]] */
function berths(cell, n, r, seed, stub = false) {
  const q = F.rng(seed * 41 + 9), dark = cell.at.chromatin || [[...cell.at.nucleus, cell.nucleus.r]], out = [];
  const rims = Array.from({ length: 60 }, (_, i) => { const e = cell.edge(i * 6, 0); return Math.hypot(e[0] - cell.x, e[1] - cell.y); });
  const rimR = (a) => rims[((Math.round(a / 6) % 60) + 60) % 60];
  const free = (x, y, m) => Math.min(rimR(Math.atan2(y - cell.y, x - cell.x) / D2R) - Math.hypot(x - cell.x, y - cell.y) - m, ...dark.map(([u, v, w]) => Math.hypot(x - u, y - v) - w - m));
  for (let i = 0; i < n; i++) {
    let best = null;
    for (let t = 0; t < 240 && (t < 120 || !best); t++) {
      const a = q() * 360, d = Math.sqrt(q()) * rimR(a) * 0.86, x = cell.x + Math.cos(a * D2R) * d, y = cell.y + Math.sin(a * D2R) * d, room = free(x, y, r), near = Math.min(...out.map((o) => Math.hypot(x - o[0], y - o[1])), r * 6);
      if (room < r * (t < 120 ? 0.5 : 0.2) || near < r * 2.7) continue;
      const score = near + Math.min(room, r * 0.8);
      if (!best || score > best[2]) best = [x, y, score];
    }
    if (best) out.push(best);
  }
  return out.map(([x, y], i) => {
    if (!stub) return [x, y];
    let deg = 0, most = -1e9;
    for (let a = 0; a < 360; a += 15) { const u = x + Math.cos(a * D2R) * r * 2.35, v = y + Math.sin(a * D2R) * r * 2.35, m = Math.min(free(u, v, r * 0.5), ...out.map((o, j) => (j === i ? 1e9 : Math.hypot(u - o[0], v - o[1]) - r * 1.6))); if (m > most) { most = m; deg = a; } }
    return [x, y, deg];
  });
}

// HER2, in antigen()'s frame and tones: two of its traced outer domains side by side on a short stalk, and on the one
// nearer the membrane the small lobe, a step deeper, that trastuzumab binds (ångströms, y down, the foot at 0). No two
// that stand in a row are alike. forms: [mirrored, how far the outer domain leans over (deg), how much higher the head stands]
const HER2_SITE = [[-19, -74], [-19.5, -80.5], [-14.5, -86], [-6, -87], [1, -83], [2.5, -76.5], [-3, -71.5], [-12, -70.5]];
const HER2_FORMS = [[1, -9, 0], [-1, 7, 3], [1, 9, -5], [-1, -12, 7]];
const SITE_TONE = F.T(F.mix(F.MOL.antigen.deep, F.MOL.antigen.core, 0.16), F.mix(F.MOL.antigen.deep, F.MOL.antigen.core, 0.6), F.MOL.antigen.core, F.MOL.antigen.base);
const her2Parts = [];
const spinAt = ([x, y], [ox, oy], deg) => { const c = Math.cos(deg * D2R), n = Math.sin(deg * D2R); return [ox + (x - ox) * c - (y - oy) * n, oy + (x - ox) * n + (y - oy) * c]; };
/** the way a point of HER2's drawing goes in one of its forms: outer: on the domain farther from the membrane */
const her2Map = (form, outer) => ([x, y]) => { const [q, lean, up] = HER2_FORMS[form], [u, v] = outer ? spinAt([x, y], [6, -46], lean) : [x, y]; return [q * u, v - up]; };
/** HER2 growing up from (0, 0) on a membrane th px thick; form: which of its forms; tilt: the turn of the frame it is
 *  drawn in → { grp, at: { upper, lower (its two domains' middles), face } } */
function her2Up(p, { s, th, emph, form = 0, tilt = 0 }) {
  const P = F.PAINT, k = s / 10, A = F.MOL.antigen, [q, , up] = HER2_FORMS[form], o = { k, level: P.levelFor(k), paint: P.paintFor(k), emph, rot: (tilt + 360) % 360, id: `adc-her2-${form}`, node: p, tones: (d) => (d.tag === 'site' ? SITE_TONE : A) };
  const inner = her2Map(form), site = ([x, y]) => { const [u, v] = spinAt([x, y], [-9, -60], 48); return inner([u + 33, v + 22]); };
  her2Parts[form] = her2Parts[form] || [
    ...[['III', false], ['I', true]].map(([id, outer]) => { const m = her2Map(form, outer), d = P.mapPart(P.partOf(MOLECULES.her2, id), ([x, y]) => m([x * 0.95 + 7, y * 0.95 + 50]), true); return { ...d, id: `${id}-${form}` }; }),
    P.hand(`her2-site-${form}`, 'antigen', P.lump((q > 0 ? HER2_SITE : [...HER2_SITE].reverse()).map(site)), { at: site([-8, -82]), depth: 4, tag: 'site', glint: true }),
  ];
  const grp = F.put(p, P.rods([[0, -1.6]], -1.2, th / k + 2, 5.8, A, o) + P.ropes([{ d: P.wavy([0, 1], [q * 4, -24 - up], 2, 14), set: A }], o) + P.paintParts(her2Parts[form], o), { transform: `scale(${fx(k)})`, class: 'fk-ag-head' });
  const at = (m, pt) => m(pt).map((v) => v * k);
  return { grp, at: { upper: at(her2Map(form, true), [-9, -60]), lower: at(inner, [24, -38]), face: site([-8, -88.5]).map((v) => v * k) } };
}
/** her2Up() on a curved membrane: along the local normal (tilt: compass deg from up), its foot on the outer face */
const her2 = (p, foot, tilt, s, th, emph, form) => her2Up(F.g(p, { transform: `translate(${fx(foot[0])} ${fx(foot[1])}) rotate(${fx(tilt)})` }), { s, th, emph, form, tilt });

/**
 * The nucleus's edge in the window's corner, drawn as ch09-wiring draws it: its plasm, dense chromatin in patches along
 * the envelope and loose threads of it farther in, the envelope and its pores. far: the corner of the world past which
 * nothing shows. patches: [from (deg), depth, span]; threads: [from, depth below the envelope, span]. deep: as the
 * subject. → { grp, inner (a layer over the plasm, under the envelope) }
 */
function nucleus(p, { c: [cx, cy], r, a: [a0, a1], th, pores, patches, threads }, far, deep) {
  const grp = F.g(p), t = F.tone('cancer', deep ? 'subject' : 'context'), plasm = F.mix(t.nuc, INK.paper, deep ? 0.71 : 0.75), dense = F.mix(t.nuc, INK.paper, deep ? 0.45 : 0.55), loose = F.mix(plasm, dense, 0.42);
  const R = F.rng(11), at = (a, d) => F.polar(cx, cy, r - d, a), run = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const rim = run(60, (u) => at(a0 + (a1 - a0) * u, 0)), low = rim[0][1] > far[1] - 30 ? rim[0][0] : -8;
  F.el('path', { d: F.polyD([...rim, [far[0], rim[60][1]], [far[0], far[1]], [low, far[1]]], true), fill: plasm, class: 'fk-ground' }, grp);
  const lineD = (P) => F.I.toD(F.I.spline(P, false, 0.5), 1);
  F.el('path', { d: threads.map(([a, dep, span]) => lineD(run(9, (u) => at(a + span * u, dep + (R() - 0.5) * th * 1.7)))).join(''), fill: 'none', stroke: loose, 'stroke-width': fx(th * 0.46), 'stroke-linecap': 'round', class: 'fk-ground' }, grp);
  F.el('path', { d: patches.map(([a, dep, span]) => F.I.toD(F.I.spline([...run(7, (u) => at(a + span * u, th * 0.4 + dep * Math.pow(Math.sin(((u * 7 + 0.35) / 7.7) * Math.PI), 0.7) * (0.75 + 0.5 * R()))), at(a + span, 0), at(a + span * 0.5, 0), at(a, 0)], true, 0.45), 1)).join(''), fill: dense, class: 'fk-ground' }, grp);
  const inner = F.g(grp);
  F.nuclearEnvelope(grp, { cx, cy, r, a0, a1, th, pores, entity: 'cancer', emph: deep ? 'subject' : 'context', ribosomes: false });
  return { grp, inner };
}

// the same receptor at cell scale, in units of its head's half width: [out from the end of the stalk, to one side]
const PIN_HEAD = [[0, -0.2], [0.26, -0.78], [0.84, -1.12], [1.46, -1.02], [1.8, -0.5], [1.68, 0.06], [1.42, 0.44], [1.16, 1], [0.6, 1.2], [0.06, 0.84], [-0.08, 0.3]];
/** HER2 on a cell's outline, one drawing: at each [x, y, outward deg], r px its head's half width → each one's far end [x, y] */
function her2Pins(p, places, len, r, emph = 'subject') {
  const A = F.quiet(F.MOL.antigen, emph), ink = F.inkAt(emph), lw = Math.max(0.9, Math.min(1.3, r * 0.19)), at = ([x, y, a], u, v) => { const c = Math.cos(a * D2R), n = Math.sin(a * D2R); return [x + c * u - n * v, y + n * u + c * v]; };
  const heads = places.map((q) => F.I.spline(PIN_HEAD.map(([u, v]) => at(q, len + u * r, v * r)), true, 0.5)), head = F.I.chainsD(heads), line = { fill: 'none', 'stroke-linejoin': 'round' }, stalks = places.map((q) => F.polyD([at(q, -0.7, 0), at(q, len + r * 0.4, 0)])).join('');
  F.el('path', { ...line, d: stalks, stroke: ink, 'stroke-width': fx(Math.max(2.2, r * 0.36) + 1.6) }, p);
  F.el('path', { ...line, d: head, stroke: ink, 'stroke-width': fx(lw * 2) }, p);
  F.el('path', { ...line, d: stalks, stroke: A.base, 'stroke-width': fx(Math.max(1.3, r * 0.3)) }, p);
  F.el('path', { d: head, fill: A.base }, p);
  F.el('path', { d: F.I.halfTone(heads, F.I.LIGHT, r * 0.5), fill: F.mix(A.base, A.deep, 0.8), 'fill-rule': 'evenodd' }, p);
  return places.map((q) => at(q, len + r * 1.8, -r * 0.4));
}

// a payload hexagon's radius at s px per nm, as adc() draws it
const hexR = (s) => 0.8 * s * 0.6 + 1.2;
// a point turned by deg (screen, clockwise) about the origin, then moved by t
const place = ([x, y], t, deg) => { const c = Math.cos(deg * D2R), sn = Math.sin(deg * D2R); return [t[0] + x * c - y * sn, t[1] + x * sn + y * c]; };
const trStr = (t, deg) => `translate(${fx(t[0])} ${fx(t[1])}) rotate(${fx(deg)})`;
const tlStr = (t, k = 1) => `translate(${fx(t[0])} ${fx(t[1])}) scale(${fx(k)})`;

// ================================================================== the figure
export default async function mount(fig, ctx) {
  const gsap = ctx.gsap;
  let drug = 'tdxd';
  let stepper = null;
  let E = null;   // what draw() made for the current layout
  let st = null;
  const names = F.namer(ctx, { order: () => ORDER[stepNow()] });
  const stepNow = () => (stepper ? stepper.index : 0);
  const ORDER = [
    ['adc', 'payload', 'her2', 'linker', 'fc', 'cell', 'membrane', 'nucleus'],
    ['endosome', 'adc', 'her2', 'lysosome', 'pocket', 'cell', 'nucleus'],
    ['lysosome', 'protease', 'payload', 'adc', 'cell', 'nucleus'],
    ['nucleus', 'topo', 'dna', 'payload', 'cell'],
    ['drug', 'rich', 'low', 'zero', 'far', 'payload', 'loupe'],
  ];

  // The figure mounts with what step 1 shows. What only a later step shows is drawn after that, while the page is at rest,
  // or at once when the step is asked for (late.at); its places are made in their order at the start, hidden. At a yield
  // the page has a turn.
  const veiled = (p, o) => { const n = F.g(p, o); F.setAlpha(n, 0); return n; };

  // ---------------------------------------------------------------- the cut-away (steps 1–4)
  function* drawRoute(root, L) {
    const G = ROUTE[L.name], A = { G };
    const th = G.th, tC = F.tone('cancer', 'context'), tS = F.tone('cancer', 'subject'), mt = F.membraneTone('cancer', 'context'), mS = F.membraneTone('cancer', 'subject');
    const caT = F.tone('cancer').text;
    A.grp = F.g(root, { class: 'adc-route' });

    // the window: its left edge (on narrow stages its top one) is drawn, the rest of it runs off the plate
    const [wx, wy] = G.win, side = wx > 0, box = { x: side ? wx : L.x0 - 4, y: side ? -4 : wy, w: L.x1 + 4 - (side ? wx : L.x0 - 4), h: L.h + 4 - (side ? -4 : wy) };
    const win = F.magnifier(A.grp, box);
    A.win = win.grp;
    // the world in it, in px from the window's corner as the view stands at steps 2 and 3
    const x0 = (side ? 0 : L.x0 - 4) - 12, xW = L.x1 - wx, far = [Math.max(...G.cams.map((c) => c[0])) + xW + 12, Math.max(...G.cams.map((c) => c[1])) + L.h - wy + 12];
    A.camAt = G.cams.map(([x, y]) => tlStr([wx - x, wy - y]));
    A.S = (step, [x, y]) => [wx + x - G.cams[step][0], wy + y - G.cams[step][1]];   // a point of the world on the stage, at a step
    A.world = F.g(win.inner, { transform: A.camAt[0] });
    const back = F.g(A.world), mid = F.g(A.world), front = F.g(A.world);

    // the cell: its inside, a little deeper farther in, and its membrane as a dome with HER2 standing on it
    const [cx, cy] = G.C, Rm = G.R - th / 2;   // Rm: the bilayer's centre line; G.R: its outer face
    const degAt = (x) => Math.asin((x - cx) / G.R) / D2R, onDome = (deg, rho = G.R) => F.polar(cx, cy, rho, -90 + deg);
    const arcPts = (a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.25)); return Array.from({ length: n + 1 }, (_, i) => onDome(a0 + ((a1 - a0) * i) / n, Rm)); };
    const aL = degAt(x0), aR = degAt(far[0]), wash = F.mix(tC.wash, INK.plate, 0.2);
    F.el('path', { d: F.polyD([...arcPts(aL, aR), [far[0], far[1]], [x0, far[1]]], true), fill: wash, class: 'fk-ground' }, back);
    A.domeFlat = F.g(back, { class: 'adc-dome' });
    F.membranePath(A.domeFlat, arcPts(aL, aR), th, mt);
    names.add(A.domeFlat, { kind: 'membrane', name: 'Cell membrane', fill: caT, gloss: 'The cancer cell’s surface: a lipid bilayer with HER2 standing in it.', pad: 6, at: () => [...A.S(stepNow(), onDome(degAt(cx), Rm)), th * 1.5] });
    yield;

    // idle HER2, no two alike
    A.her2Idle = F.g(mid);
    const idle = G.her2.map(([x, lean, form]) => { const n = F.g(A.her2Idle); her2(n, onDome(degAt(x)), degAt(x) + lean, G.sA, th, 'context', form); return n; });
    A.her2Edge = L.name === 'tablet' ? idle[0] : null;   // at step 4 the window's side would cut it to a sliver
    names.add(A.her2Idle, { kind: 'her2', name: 'HER2', fill: ROLE.antigen.text, gloss: 'A growth-factor receptor. Some breast and stomach cancers carry very many copies.', at: () => ringOn(G.her2[0]) });
    const ringOn = ([x]) => { const f = onDome(degAt(x), G.R + 5 * G.sA); return [...A.S(stepNow(), f), 6.4 * G.sA]; };

    // the nucleus: pale, its DNA running unbroken through it; in step 4 the subject, the DNA broken where the payload has
    // jammed topoisomerase I on it
    const loops = G.dna.map(([pts, at]) => ({ sp: F.spline(pts, 200), at })), kT = G.amp / 9.5;
    const jam = loops.flatMap(({ sp, at }) => at.map((t) => { const [x, y, deg] = sp.at(t); return [x + Math.cos(deg * D2R) * 14 * kT, y + Math.sin(deg * D2R) * 14 * kT, x, y]; }));   // where it is held, and the enzyme
    const nucAt = (step) => () => { const [x, y] = A.S(step, F.polar(...G.nuc.c, G.nuc.r * 0.62, side ? 222 : 265)), q = Math.min(L.x1 - x, L.h - y, 110) - 6; return [x, y, q]; };
    A.nucFaint = veiled(mid);
    late.at(1, () => {
      const calm = nucleus(A.nucFaint, G.nuc, far, false);
      for (const { sp } of loops) helixAlong(calm.inner, sp, 0, 1, { amp: G.amp, emph: 'context' });
      names.add(A.nucFaint, { kind: 'nucleus', name: 'Nucleus', fill: caT, gloss: 'It holds the cell’s DNA.', at: nucAt(1) });
    });
    A.nucDeep = veiled(mid);
    late.at(3, () => {
      const deep = nucleus(A.nucDeep, G.nuc, far, true);
      const under = F.g(deep.inner), dna = F.g(deep.inner), over = F.g(deep.inner);
      for (const { sp, at } of loops) {
        let t0 = 0;
        for (const t of at) {
          const [x, y, deg] = sp.at(t);
          helixAlong(dna, sp, t0, t + (7 * kT) / sp.len, { amp: G.amp, torn: [t0 ? 6 * kT : 0, 0] });
          const held = F.g(over, { 'data-adc': 'topo' });
          topo(under, held, x, y, deg, kT);
          names.add(held, { kind: 'topo', name: 'Topoisomerase I', fill: caT, gloss: 'An enzyme that cuts one DNA strand to relieve twisting, then reseals it. Jammed, it leaves breaks.', pad: 4 });
          t0 = t + (46 * kT) / sp.len;
        }
        helixAlong(dna, sp, t0, 1, { amp: G.amp, torn: [6 * kT, 0] });
      }
      names.add(A.nucDeep, { kind: 'nucleus', name: 'Nucleus', fill: caT, gloss: 'Its DNA is broken where the payload has jammed topoisomerase I.', at: nucAt(3) });
      names.add(dna, { kind: 'dna', name: 'DNA, broken', fill: INK.type2, gloss: 'Breaks build up where the jammed enzyme meets the copying of DNA.', pad: 6, at: () => [...A.S(3, jam[0].slice(2)), 46 * kT] });
    });
    yield;

    // the ADC on its HER2, drawn about HER2's foot, HER2 pointing up (local frame). tilt: the turn the pair will stand
    // at in the window, which the antibody's angles undo; it leans by G.lean, one arm down on HER2, the stem away
    const pr = G.s * 0.92;   // a protease's radius
    const poseOf = (face, tilt) => ({ tip: face, s: G.s, fab1: 180 + G.alpha - G.lean - tilt, fab2: 180 - G.alpha - G.lean - tilt, fc: -G.lean - tilt });
    const bindTilt = degAt(G.bind), bindFoot = onDome(bindTilt);
    const P1 = A.pair = { grp: F.g(F.g(front), { class: 'adc-pair' }) };
    P1.her2 = F.g(P1.grp);
    P1.her2At = her2Up(P1.her2, { s: G.sA, th, tilt: bindTilt }).at;
    P1.adcWrap = F.g(P1.grp);
    P1.pose = poseOf(P1.her2At.face, bindTilt);
    P1.adc = conjugate(P1.adcWrap, P1.pose);
    P1.at = P1.adc.at; P1.pays = P1.at.payloads;
    // the circle that holds it all: HER2's foot, the far arm's end, the stem's end and the payload
    const m = 1.35 * G.s, d = P1.at.dom, xym = ([x, y]) => [x, y, m];
    const drugged = [...[d.fab2.VH, d.fab2.VL, ...d.fc.CH3].map(xym), ...P1.pays.map(([x, y]) => [x, y, hexR(G.s) + 5])];
    P1.round = hold([[0, 0, 0], ...drugged]);
    P1.own = hold([...drugged, ...[d.fab1.VH, d.fab1.VL].map(xym)]);   // the drug's alone
    // from step 2, moved (not turned) into the endosome: its inner radius, and where HER2's foot stands on its inner face
    const midB = place(P1.round, [0, 0], bindTilt), dFoot = Math.hypot(...midB), uF = [midB[0] / dFoot, midB[1] / dFoot], lum = P1.round[2] + 2, er = lum + th / 2;
    const kc = G.endo, fE = [kc[0] - uF[0] * lum, kc[1] - uF[1] * lum], footA = Math.atan2(-uF[1], -uF[0]);
    A.tBind = trStr(bindFoot, bindTilt);
    A.tEndo = trStr(fE, bindTilt);
    const toEndo = (q) => place(q, fE, bindTilt);
    P1.adc.grp.setAttribute('data-adc', 'adc');
    names.add(P1.adc.grp, { kind: 'adc', at: () => A.ringAt(), keepOut: () => [P1.her2], name: 'Antibody–drug conjugate', fill: ROLE.knot.text, gloss: () => (stepNow() >= 2 ? 'Trastuzumab, a HER2 antibody, now being digested in the lysosome; its linkers are cut.' : 'Trastuzumab, a HER2 antibody, carrying eight payload molecules on linkers. Its dark hinge marks it as a drug.') });
    names.add(P1.adc.warheads, { kind: 'payload', name: 'Payload (deruxtecan)', fill: ROLE.warhead.text, gloss: 'Eight molecules of a topoisomerase I inhibitor, harmless while they stay tied on.', pad: 4 });
    names.add(P1.adc.links, { kind: 'linker', name: 'Linker', fill: INK.type2, gloss: 'It ties a payload to the antibody, stable in the blood. Lysosomal proteases cut it at the joint.', pad: 6 });
    names.add(P1.adc.parts.fc, { kind: 'fc', name: 'Fc region', fill: ROLE.knot.text, gloss: 'The antibody’s constant stem. It points away from the cell.' });
    names.add(P1.her2, { kind: 'her2', name: 'HER2', fill: ROLE.antigen.text, gloss: () => (stepNow() === 0 ? 'One arm tip of the antibody binds it, on the domain nearest the membrane.' : 'Taken in with the drug still bound.') });
    yield;
    // another, still adrift in the fluid outside, on wide stages
    if (G.adrift) {
      const [ax, ay, turn] = G.adrift;
      A.adrift = F.g(front);
      conjugate(A.adrift, { at: [ax, ay], s: G.s, fab1: P1.pose.fab1 + turn, fab2: P1.pose.fab2 + turn, fc: P1.pose.fc + turn, emph: 'faint' });
      names.add(A.adrift, { kind: 'adc', name: 'Antibody–drug conjugate', fill: ROLE.knot.text, gloss: 'Not bound yet. Most of the dose never reaches the tumor.' });
    }

    // the circle a name card draws round the ADC: its own, on the dome or in the endosome, never past the plate's top
    A.ringAt = () => { const i = stepNow(), c = A.S(i, place(P1.own, i === 0 ? bindFoot : fE, bindTilt)); return [c[0], c[1], Math.min(P1.own[2], c[1] - 10)]; };
    // the ADC arrives from above in step 1 (pair frame)
    A.arrive = place([0, -60], [0, 0], -bindTilt);
    yield;

    // the lysosome, waiting: the same membrane round it, its proteases inside, its lumen (acid) deeper than the cytoplasm
    const [lx, ly, lr] = G.lyso0, acid = F.mix(tS.lit, INK.paper, 0.12);
    A.lyso = veiled(mid);
    A.lysoFrom = G.lyso1 ? [G.lyso1[0] - lx, G.lyso1[1] - ly] : [0, 0];
    late.at(G.lyso1 ? 0 : 1, () => {   // (in view from the start, or not)
      const sac = vesicle(lx, ly, lr, 0), q = Math.min(pr, (lr - th / 2) * 0.32);
      F.el('path', { d: F.polyD(sac, true), fill: F.mix(tC.lit, acid, 0.6), class: 'fk-ground' }, A.lyso);
      F.membranePath(A.lyso, sac, th, mt, { closed: true });
      for (const [u, v, ang] of [[-0.4, -0.12, 250], [0.13, -0.42, 25], [0.4, 0.14, 175], [-0.12, 0.38, -40]]) F.protease(A.lyso, { x: lx + u * lr, y: ly + v * lr, r: q, ang, emph: 0.7 });
      names.add(A.lyso, { kind: 'lysosome', name: 'Lysosome', fill: caT, gloss: 'An acidic compartment full of proteases, enzymes that digest what the cell takes in.' });
    });
    yield;

    // the two run into one (step 3): the lysosome open into the endosome at one side, acid all through, and in it what
    // the proteases have left of the drug
    const kR = er + 3, fa = G.fuse[0] * D2R, fd = (kR + lr) * G.fuse[1], fused = [kc[0] + Math.cos(fa) * fd, kc[1] + Math.sin(fa) * fd, lr];
    A.kc = kc; A.fused = fused;
    let wall = null;
    const compartment = (p, lumen, tone) => { F.el('path', { d: F.polyD(wall, true), fill: lumen, class: 'fk-ground' }, p); F.membranePath(p, wall, th, tone, { closed: true }); };
    A.spent = veiled(mid);
    A.protAt = [];
    const bites = [];
    late.at(2, () => {
      A.comp = F.g(A.spent);
      wall = vesicle(kc[0], kc[1], er, footA, fused, th * 0.9);
      compartment(A.comp, acid, mS);
      names.add(A.comp, { kind: 'lysosome', name: 'Lysosome', fill: caT, gloss: 'The endosome has fused with it: acidic, full of proteases.' });
      const spentPair = F.g(A.spent, { transform: A.tEndo });
      const h3 = F.g(spentPair);
      her2Up(h3, { s: G.sA, th, tilt: bindTilt });
      names.add(h3, { kind: 'her2', name: 'HER2', fill: ROLE.antigen.text, gloss: 'Taken in with the drug still bound.' });
      const cut = conjugate(spentPair, { ...P1.pose, cut: true });
      names.add(cut.grp, { kind: 'adc', name: 'The antibody, digested', fill: ROLE.knot.text, gloss: 'Proteases have cut its linkers; they go on to digest the antibody itself.' });
    });
    late.at(2, () => {
      // proteases: two at the cut linkers, out along the spoke where its payload hung, the cleft on the stub; two more
      // coming in from the lysosome
      A.prot = F.g(A.spent);
      const hE = toEndo(P1.at.hinge);
      for (const i of [2, 6]) {
        const j = toEndo(P1.at.joints[i]), dx = j[0] - hE[0], dy = j[1] - hE[1], l = Math.hypot(dx, dy);
        bites.push([j[0] + (dx / l) * pr * 0.75, j[1] + (dy / l) * pr * 0.75, Math.atan2(-dy, -dx) / D2R]);
      }
      for (const [u, v, ang] of [[0.32, -0.27, 215], [-0.4, 0.3, 150]]) { const q = place([u * lr, v * lr], fused, G.fuse[0]); bites.push([...q, ang + G.fuse[0]]); }
      for (const [x, y, ang] of bites) { F.protease(A.prot, { x, y, r: pr, ang }); A.protAt.push([x, y]); }
      names.add(A.prot, { kind: 'protease', name: 'Protease', fill: caT, gloss: 'An enzyme that cuts proteins. Here it cleaves T-DXd’s linkers, then digests the antibody.' });
    });

    A.late = veiled(mid);
    late.at(3, () => {
      // later (step 4) the compartment is the context: HER2 has been digested, and the antibody lies in three pieces, cut
      // at its hinge
      compartment(A.late, F.mix(tC.lit, INK.paper, 0.25), mt);
      const latePair = F.g(A.late, { transform: A.tEndo });
      for (const [part, move, turn] of [['fab1', [-0.3, 1], -9], ['fab2', [1, 0.5], 26], ['fc', [0.3, -0.2], -21]]) {
        const [dx, dy] = place(move.map((v) => v * G.s), [0, 0], -bindTilt), H = P1.at.hinge, { fab1, fab2, fc } = P1.pose;
        F.igg(latePair, { at: [H[0] + dx, H[1] + dy], s: G.s, fab1: fab1 + turn, fab2: fab2 + turn, fc: fc + turn, variant: 'drug', labels: false, hinge: false, emph: 'context', only: (q) => q.part === part });
      }
      for (const [x, y, ang] of bites) F.protease(A.late, { x, y, r: pr, ang, emph: 'context' });
      names.add(A.late, { kind: 'lysosome', name: 'Lysosome', fill: caT, gloss: 'Its proteases go on to digest the antibody. The payload has left.', at: () => [...A.S(3, kc), Math.min(er, A.S(3, kc)[1] - 6)] });
    });

    // the endosome: a closed ring of the cell's own membrane, the fluid from outside the cell in it
    A.endo = veiled(mid);
    A.endoAt = [kc[0], kc[1], er];
    late.at(1, () => {
      const ring = vesicle(kc[0], kc[1], er, footA);
      F.el('path', { d: F.polyD(ring, true), fill: INK.paper, class: 'fk-ground' }, A.endo);
      F.membranePath(A.endo, ring, th, mS, { closed: true });
      names.add(A.endo, { kind: 'endosome', name: 'Endosome', fill: caT, gloss: 'A closed pocket of the cell’s own membrane, pinched off with HER2 and the drug inside.' });
    });

    // free payload: eight hexagons, at the linkers' ends in step 2, loose in step 3, at the nucleus in 4
    const hr = hexR(G.s);
    A.hex = veiled(A.world);
    A.hexes = [];
    const spoke = P1.pays.map(toEndo);
    const loose = [...G.loose, ...G.out].map(([u, v]) => [kc[0] + u * kR, kc[1] + v * kR]);
    const nucPts = [...jam.map(([x, y]) => [x, y]), ...G.way];
    // match each spoke to a loose place by angle; those nearest the nucleus then go furthest
    const byAngle = (P) => P.map((q, i) => i).sort((a, b) => Math.atan2(P[a][1] - kc[1], P[a][0] - kc[0]) - Math.atan2(P[b][1] - kc[1], P[b][0] - kc[0]));
    const nc = G.nuc.c, order = byAngle(spoke), looseOrder = byAngle(loose);
    const nearNuc = loose.map((q, i) => i).sort((a, b) => Math.hypot(loose[b][0] - nc[0], loose[b][1] - nc[1]) - Math.hypot(loose[a][0] - nc[0], loose[a][1] - nc[1]));
    late.at(2, () => {
      for (let k = 0; k < 8; k++) {
        const si = order[k], li = looseOrder[k], rank = nearNuc.indexOf(li);
        const g = F.g(A.hex, { transform: `translate(${fx(spoke[si][0])} ${fx(spoke[si][1])})` });
        F.warhead(g, { x: 0, y: 0, r: hr });
        A.hexes.push({ g, spoke: spoke[si], loose: loose[li], nuc: nucPts[7 - rank] });
      }
      names.add(A.hex, { kind: 'payload', name: 'Payload, set free', fill: ROLE.warhead.text, gloss: () => (stepNow() >= 3 ? 'Deruxtecan. Wedged into topoisomerase I, it stops the enzyme resealing the DNA it has cut.' : 'Deruxtecan. It crosses membranes, so it leaves the lysosome for the cytoplasm.'), pad: 4 });
    });

    // on wide stages, a pocket still open (step 2): the membrane folding in, as it does all the time, with whatever stands
    // on it, here a HER2 that has bound nothing; the fluid outside the cell is inside it
    if (G.pit) {
      const Pt = G.pit, aP = degAt(Pt.x), dx = Pt.neck + Pt.rf, a = aP * D2R, dc = Pt.rf + Math.sqrt((Pt.rg + Pt.rf) ** 2 - dx ** 2);   // dc: the pocket's centre, below the dome line
      const om = omega(-dx, dx, 0, 0, -dc, Pt.rg, Pt.rf);
      // a rigid frame at the pocket (x along the dome, y outward), bent onto the dome near its line
      const T = [Math.cos(a), Math.sin(a)], N = [Math.sin(a), -Math.cos(a)], D0 = onDome(aP, Rm);
      const map = ([x, y]) => { const k = Math.max(0, Math.min(1, 1 + y / 40)), yy = y - (k * x * x) / (2 * Rm); return [D0[0] + x * T[0] + yy * N[0], D0[1] + x * T[1] + yy * N[1]]; };
      const w0 = dx / Rm / D2R, fold = om.pts.slice(1, -1).map(map);
      A.domePit = veiled(back, { class: 'adc-dome' });
      A.pit = veiled(mid);
      A.pitIdle = F.g(mid);
      her2(A.pitIdle, onDome(aP), aP + Pt.her2[0], G.sA, th, 'context', Pt.her2[1]);
      A.pitAt = map([-Pt.rg * Math.cos(20 * D2R), -dc + Pt.rg * Math.sin(20 * D2R)]);
      A.pitLip = map([-dx * 0.92, -Pt.rf * 0.2]);
      late.at(1, () => {
        F.el('path', { d: F.polyD([...fold, onDome(aP + w0, G.R + 4), onDome(aP - w0, G.R + 4)], true), fill: INK.paper, class: 'fk-ground' }, A.domePit);
        F.membranePath(A.domePit, [...arcPts(aL, aP - w0), ...fold, ...arcPts(aP + w0, aR)], th, mt);
        her2(A.pit, map([0, -dc - Pt.rg + th / 2]), aP + Pt.her2[0], G.sA, th, 'context', Pt.her2[1]);
        const c = map([0, -dc]);
        names.add(A.pit, { kind: 'pocket', name: 'The membrane folding in', fill: caT, at: () => [...A.S(1, c), Pt.rg + th], gloss: 'The cell draws in patches of its membrane all the time, with whatever stands on them: here a HER2.' });
      });
    }
    yield;

    // the whole cell beside the window, ringed where the window looks: alive, then apoptotic; it glides into the patch in step 5
    const [sx, sy, sr] = G.cell, [, , , pinDeg, ringR] = G.cell;
    A.cellMove = F.g(A.grp, { transform: tlStr([sx, sy]) });
    A.cellAlive = F.g(A.cellMove);
    A.cellDead = veiled(A.cellMove);
    const whole = smallCell(A.cellAlive, sr, 'alive', 0.62);   // a step back from the subject: the ADC is the darkest thing
    A.cellAt = [sx, sy, sr];
    // its two lines open to a stretch of the window's side, and start under the cell
    const gap = wy - sy - sr, ringAt = (c) => {
      const [u, v] = c.edge(pinDeg, ringR * 0.3), x = sx + u, y = sy + v, n = F.g(A.grp), S = F.sourceRing(n, { x, y, r: ringR, to: side ? [[wx, y - 150], [wx, y + 150]] : [[x - gap * 1.1, wy], [x + gap * 1.1, wy]] });
      const under = F.g(A.grp); under.append(...S.lines); A.grp.insertBefore(under, A.cellMove);
      return [n, under];
    };
    A.source = ringAt(whole);
    late.at(3, () => { A.sourceDead = ringAt(smallCell(A.cellDead, sr, 'apoptotic', 'subject')); F.setAlpha(A.sourceDead, 0); });
    names.add(A.cellMove, { kind: 'cell', name: 'Cancer cell', fill: F.tone('cancer').text, gloss: () => (stepNow() >= 3 ? 'Dying by apoptosis: it shrinks, blebs and breaks into membrane-wrapped pieces. Nothing bursts.' : 'The whole cell, rich in HER2. The window shows its edge, magnified.') });

    A.jam = jam; A.hexR = hr; A.pr = pr; A.bindFoot = bindFoot; A.bindTilt = bindTilt; A.lyc = [lx, ly];
    return A;
  }

  // the HER2-rich cancer cell at cell scale: seed 5, six HER2 pins (kept on the dead cell)
  function smallCell(p, r, state, emph) {
    const c = state === 'apoptotic' ? deadCell(p, 0, { x: 0, y: 0, r, seed: 5 }) : liveCell(p, { x: 0, y: 0, r, seed: 5, emph });
    her2Pins(F.g(p, { class: 'fk-pin' }), PIN_DEGS.map((d) => c.edge(d, 0.4)), r * 0.09, Math.max(2.8, r * 0.1), emph);
    return c;
  }

  // ---------------------------------------------------------------- the patch (step 5)
  function* drawPatch(root, L, grp, below) {
    const G = PATCH[L.name], R = G.r, dxd = drug === 'tdxd';
    const B = { grp, cells: [] };
    // the tissue it lies in: under the whole cell, which glides over it into the patch
    B.ground = F.tissueGround(B.grp, { kind: 'stroma', x: L.x0 - 4, y: -4, w: L.x1 - L.x0 + 8, h: L.h + 8, cell: G.r * 0.7, seed: 4, emph: 'faint' }).grp;
    F.setAlpha(B.ground, 0);
    root.insertBefore(B.ground, below);
    yield;
    B.tan = F.g(B.grp);   // the loupe's two lines, under the cells: they stop at an outline
    const cellsG = F.g(B.grp), hexOwn = F.g(B.grp), hexSpread = F.g(B.grp), labs = F.g(B.grp);
    B.hexOwn = hexOwn; B.hexSpread = hexSpread;
    for (const [i, [x, y, kind]] of G.cells.entries()) {
      const dead = dies(drug, kind);
      const c = { kind, dead, x, y, i };
      c.wrap = F.g(cellsG);
      const seed = i === G.mid ? 5 : 3 + i * 2;
      for (const st of dead ? ['alive', 'apoptotic'] : ['alive']) {
        const sg = F.g(c.wrap);
        const o = { x, y, r: R, seed, emph: 'subject' };
        const cc = st === 'apoptotic' ? deadCell(sg, i, o) : liveCell(sg, o);
        if (PINS[i].length) c.heads = her2Pins(F.g(sg, { class: 'fk-pin' }), PINS[i].map((deg) => cc.edge(deg, 0.4)), R * 0.09, G.pin);
        c.cell = cc;   // as it ends: its leaders and its payload go by this
        if (st === 'alive') c.alive = sg; else c.deadG = sg;
      }
      c.wrap.setAttribute('data-adc', kind);
      names.add(c.wrap, {
        kind, fill: F.tone('cancer').text,
        name: { rich: 'HER2-rich cancer cell', low: 'HER2-low cancer cell', zero: 'Cancer cell with no HER2', far: 'Cancer cell with no HER2' }[kind],
        gloss: () => cellGloss(kind),
      });
      B.cells.push(c);
      yield;
    }
    // payload: where it ended up (u, v in cell radii); own: in the cells that took the drug in; spread:
    // crossing membranes, in the cells it reached, and thinning out toward the far cell
    const hx = (p, x, y, stub) => F.warhead(p, { x, y, r: G.hex, ...(stub == null ? {} : { stub, lysine: true }) });
    const [c0, c1, c2, c3, c4, c5, c6] = B.cells;
    // payload per cell follows the drug's load: T-DXd (≈8 per antibody) leaves four or five in each rich
    // cell, T-DM1 (≈3.5) two or three; both leave fewer in the low cells
    const fill = (p, list, stub = false) => { for (const [c, n] of list) for (const [x, y, a] of berths(c.cell, n, G.hex, 3 + c.i * 5, stub)) hx(p, x, y, stub ? a : null); };
    if (dxd) {
      fill(hexOwn, [[c0, 5], [c1, 4], [c2, 4], [c3, 2], [c4, 2]]);
      fill(hexSpread, [[c5, 2]]);
      const mid = (p, q, t = 0.5, o = 0) => [p.x + (q.x - p.x) * t - (q.y - p.y) * o, p.y + (q.y - p.y) * t + (q.x - p.x) * o];
      for (const [p, q, t, o] of [[c1, c5, 0.5, 0.06], [c2, c5, 0.5, -0.03], [c0, c3, 0.52, 0.04], [c0, c4, 0.5, -0.02]]) { const [x, y] = mid(p, q, t, o); hx(hexSpread, x, y); }
      // a trail from the cluster's edge toward the far cell, stopping well short of it
      const from = c4, dir = [c6.x - from.x, c6.y - from.y], dl = Math.hypot(...dir);
      const u = [dir[0] / dl, dir[1] / dl], n = [-u[1], u[0]];
      for (const [d, o] of [[R * 1.32, -0.12 * R], [R * 1.95, 0.16 * R]]) hx(hexSpread, from.x + u[0] * d + n[0] * o, from.y + u[1] * d + n[1] * o);
    } else fill(hexOwn, [[c0, 3], [c1, 2], [c2, 3], [c3, 1], [c4, 1]], true);
    names.add(hexOwn, { kind: 'payload', name: dxd ? 'Payload (deruxtecan)' : 'Payload (DM1, with its linker)', fill: ROLE.warhead.text, gloss: dxd ? 'Freed inside the cells that took the drug in.' : 'It keeps the linker and a lysine (the bead), which is charged: it stays in the cell that took it in.', pad: 3 });
    if (dxd) names.add(hexSpread, { kind: 'payload', name: 'Payload, crossing over', fill: ROLE.warhead.text, gloss: 'It crosses membranes into nearby cells, and thins out with distance.', pad: 3 });
    yield;

    // the drug's key
    const [ix, iy, is] = G.icon;
    B.key = F.g(B.grp);
    conjugate(B.key, { drug, at: [ix, iy], s: is, fab1: -48, fab2: 48, fc: 180 });
    const D = DRUGS[drug];
    F.label(B.key, { x: G.name[0], y: G.name[1], name: D.name, nameCls: 'fk-head', gloss: D.gloss, fill: ROLE.knot.text });
    names.add(B.key, { kind: 'drug', name: D.aria, fill: ROLE.knot.text, gloss: dxd ? 'Trastuzumab carrying deruxtecan on cleavable linkers, about eight per antibody.' : 'Trastuzumab carrying DM1 on linkers that cannot be cut, about 3.5 per antibody.' });
    yield;

    // the loupe: where a HER2-rich cell touches its HER2-0 neighbour
    const [lx, ly, lr] = G.loupe;
    B.loupe = F.g(B.grp);
    const lp = F.loupe(B.loupe, { cx: lx, cy: ly, r: lr, from: { x: G.src[0], y: G.src[1], r: G.src[2] }, k: 1, layout: L.name });
    B.tan.append(...lp.tangents);
    const In = lp.inner, Rr = lr, th = G.lpT, gap = G.lpGap, bow = Rr * 0.075;
    // two round cells side by side: their membranes stand closest in the middle and bend away toward the rim
    const wash = F.tone('cancer', 'subject').wash, tM = F.membraneTone('cancer', 'subject');
    const low = L.name === 'desktop' ? 0 : 6;   // the membranes a little under the middle where the upper cell's name needs the room
    const bend = (y, side) => Array.from({ length: 25 }, (_, i) => { const u = i / 12 - 1; return [u * Rr * 1.05, low + y + side * bow * u * u]; });
    for (const side of [1, -1]) {
      const line = bend(side * (gap / 2 + th / 2), side);
      F.el('path', { d: F.polyD([...line, [Rr * 1.05, side * Rr * 1.05], [-Rr * 1.05, side * Rr * 1.05]], true), fill: wash, class: 'fk-ground' }, In);
      F.membranePath(In, line, th, tM);
    }
    const yB = gap / 2 + th / 2, yT = -yB, hr = G.hex * 1.45, sc = lr / 124, mB = gap / 2 + th, mT = -mB;
    const inLoupe = (x, y, o = {}) => F.warhead(In, { x, y: y + low, r: hr, ...o });
    if (dxd) {
      // in the HER2-rich cell, half through its membrane, in the gap, half through the neighbour's, beyond
      for (const [x, y] of [[-66, mB + 17 * sc], [26, mB + 19 * sc], [70, yB + 2], [-22, 1], [-60, yT - 1], [44, mT - 14 * sc]]) inLoupe(x * sc, y);
    } else {
      // scattered in the HER2-rich cell's cytoplasm, none crossing: each stands short of the membrane,
      // its stub pointing sideways or down, so the bead (the charge) is never stuck to the bilayer
      for (const [x, d, a] of [[-56, 20, 160], [-2, 21, 12], [56, 18, 28]]) inLoupe(x * sc, mB + d * sc, { stub: a, lysine: true });
    }
    const caT = F.tone('cancer').text;
    F.caps(lp.labels, lx, ly - Rr + Rr * (L.name === 'desktop' ? 0.31 : 0.5), 'Neighbor, no HER2', { anchor: 'middle', fill: caT });
    F.caps(lp.labels, lx, ly + Rr - Rr * 0.19, 'HER2-rich cell', { anchor: 'middle', fill: caT });
    B.loupe.setAttribute('data-adc', 'loupe');
    names.add(B.loupe, { kind: 'loupe', name: 'Two membranes, close up', fill: caT, gloss: dxd ? 'Deruxtecan passes out of the HER2-rich cell and into its neighbor.' : 'DM1, with its charged linker and lysine, cannot pass the membrane.' });
    yield;

    // words: the loupe's line, and each kind's outcome
    B.labs = labs;
    const ln = L.name === 'desktop' ? [D.line, D.lineG] : D.lineN[L.name];
    F.label(labs, { x: G.line[0], y: G.line[1], name: ln[0], gloss: ln[1], fill: ROLE.warhead.text });
    placeOutcomes(labs, L, G, B);
    return B;
  }

  function cellGloss(kind) {
    const o = OUTCOME[drug][kind];
    const pins = { rich: 'Six HER2 shown: it takes in much of the drug.', low: 'Two HER2 shown: it takes in a little.', zero: 'No HER2: no drug binds it.', far: 'No HER2, and two cell-widths from the nearest drug-loaded cell.' }[kind];
    return `${pins} ${o[1][0].toUpperCase()}${o[1].slice(1)}.`;
  }

  function placeOutcomes(labs, L, G, B) {
    const o = OUTCOME[drug], [c0, c1, c2, c3, c4, c5, c6] = B.cells, R = G.r;
    const rim = (c, deg) => c.cell.edge(deg, -3).slice(0, 2);
    const fill = F.tone('cancer').text, hf = ROLE.antigen.text;
    if (L.name === 'desktop') {
      F.label(labs, { x: 548, y: 104, name: o.rich[0], gloss: [o.rich[1]], fill: hf, to: c1.heads[3] });
      F.label(labs, { x: 800, y: 150, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little', 'drug gets in'] : [o.low[1]], fill: hf, to: c3.heads[0] });
      F.label(labs, { x: 378, y: 210, name: o.zero[0], gloss: [o.zero[1]], anchor: 'end', fill, to: rim(c5, -128) });
      F.label(labs, { x: c6.x, y: c6.y + R + 40, name: o.far[0], gloss: [o.far[1]], anchor: 'middle', fill });
    } else if (L.name === 'tablet') {
      F.label(labs, { x: 262, y: 130, name: o.rich[0], gloss: [o.rich[1]], anchor: 'end', fill: hf, to: c1.heads[1] });
      F.label(labs, { x: 468, y: 130, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little', 'drug gets in'] : [o.low[1]], fill: hf, to: c3.heads[0] });
      F.label(labs, { x: 210, y: 242, name: o.zero[0], gloss: drug === 'tdm1' ? ['no drug gets in:', 'survives'] : ['dies all the same'], anchor: 'end', fill, to: rim(c5, -160) });
      F.label(labs, { x: 584, y: c6.y - R - 34, name: o.far[0], gloss: drug === 'tdm1' ? ['survives'] : ['out of reach: survives'], anchor: 'end', fill });
    } else {
      F.label(labs, { x: 316, y: 104, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little gets in'] : [o.low[1]], anchor: 'end', fill: hf, to: c3.heads[0] });
      F.label(labs, { x: 16, y: 168, name: o.rich[0], gloss: [o.rich[1]], fill: hf, to: c1.heads[0] });
      F.label(labs, { x: 16, y: 242, name: o.zero[0], gloss: drug === 'tdm1' ? ['survives'] : ['dies all', 'the same'], fill, to: rim(c5, 212) });
      F.label(labs, { x: 312, y: c6.y + R + 28, name: o.far[0], gloss: drug === 'tdm1' ? ['survives'] : ['out of reach: survives'], anchor: 'end', fill });
    }
  }

  // ---------------------------------------------------------------- the words of steps 1–4
  function routeLabels(root, L, A) {
    const G = A.G, wide = L.name === 'desktop', cmp = L.name === 'compact';
    const caT = F.tone('cancer').text, pay = ROLE.warhead.text, ab = ROLE.knot.text, her = ROLE.antigen.text;
    const words = F.g(root), labs = [0, 1, 2, 3].map(() => veiled(words, { class: 'adc-labs' })), common = F.g(words);
    // the whole cell's name, on every step 1–4; its gloss changes at step 4
    const [nx, ny, anchor] = G.name;
    F.caps(common, nx, ny, 'Cancer cell', { anchor, fill: caT });
    const g13 = F.g(common), g4 = F.g(common);
    F.text(g13, nx, ny + 17, 'its edge, magnified', 'fk-gloss', { fill: INK.type2, anchor });
    F.text(g4, nx, ny + 17, 'dies by apoptosis', 'fk-gloss', { fill: INK.type2, anchor });
    A.common = common; A.g13 = g13; A.g4 = g4;

    const P1 = A.pair, toBind = (q) => A.S(0, place(q, A.bindFoot, A.bindTilt)), at = P1.at, hr = A.hexR, [ex, ey, er] = A.endoAt, [lx, ly] = G.lyso0;
    const on = (i, name, gloss, x, y, fill, to = null, o = {}) => F.label(labs[i], { x, y, name, gloss, fill, ...(to ? { to } : {}), ...o });
    const cap = (i, x, y, s, o = {}) => F.caps(labs[i], x, y, s, { fill: caT, ...o });
    // step 1: the ADC, its payload, HER2
    const right = P1.pays.map(toBind).sort((u, v) => v[0] - u[0])[0], pin = [right[0] + hr + 1, right[1]];
    const top = P1.pays.map(toBind).filter(([x]) => x > toBind(at.hinge)[0]).sort((u, v) => u[1] - v[1])[0];
    const fcAt = (u) => toBind([at.hinge[0] + (at.fcEnd[0] - at.hinge[0]) * u, at.hinge[1] + (at.fcEnd[1] - at.hinge[1]) * u]);
    const whole = ['an antibody that carries a drug'], tied = ['eight drug molecules, each', 'tied on by a linker'];
    // what the words of a later step point at (some of it is drawn with that step)
    const outs = () => A.hexes.map((h) => h.loose).sort((u, v) => Math.hypot(v[0] - ex, v[1] - ey) - Math.hypot(u[0] - ex, u[1] - ey)).map((q) => A.S(2, q));
    const free = () => A.S(2, A.protAt[2]), [bx, by, br] = A.fused, sac = (deg) => A.S(2, F.polar(bx, by, br, deg));
    const jam = A.jam.map((q) => A.S(3, q)), endoRim = (deg) => A.S(1, F.polar(ex, ey, er, deg)), LY = A.S(1, [lx, ly]);
    const say = wide ? [() => {
      on(0, 'Antibody–drug conjugate', whole, 830, 140, ab, fcAt(0.8));
      on(0, 'Payload', tied, 830, 220, pay, pin);
      on(0, 'HER2', ['one arm tip binds it'], 440, 344, her, toBind(P1.her2At.upper), { anchor: 'end' });
      cap(0, 232, L.h - 18, 'Inside the cancer cell');
    }, () => {
      on(1, 'Endosome', ['a closed pocket of the', 'cell’s own membrane'], 716, 584, caT, endoRim(28));
      on(1, 'The membrane folds in', ['and pinches off, all the time'], 618, 232, caT, A.S(1, A.pitAt));
      on(1, 'Lysosome', ['digests what', 'the cell takes in'], LY[0] + 88, LY[1] - 30, caT);
      cap(1, 1022, L.h - 18, 'Nucleus', { anchor: 'middle' });
    }, () => {
      const [, out] = outs(), at = free();
      on(2, 'Lysosome', ['acidic, full of proteases'], 720, 250, caT, sac(-62));
      on(2, 'Payload, set free', ['all eight are loose'], 920, 290, pay, [out[0] + hr * 0.45, out[1] - hr * 0.8]);
      on(2, 'Protease', ['cuts each linker'], 716, 610, caT, [at[0], at[1] + A.pr * 0.6]);
      cap(2, 1022, L.h - 18, 'Nucleus', { anchor: 'middle' });
    }, () => {
      on(3, 'DNA breaks', ['payload jams the', 'enzyme that cuts', 'and reseals DNA'], 580, 574, pay, [jam[1][0] - hr, jam[1][1]]);
      cap(3, 924, L.h - 18, 'Nucleus', { anchor: 'middle' });
    }] : !cmp ? [() => {
      on(0, 'Antibody–drug conjugate', whole, 388, 156, ab, fcAt(0.8));
      on(0, 'Payload', tied, 388, 214, pay, pin);
      on(0, 'HER2', ['one arm', 'tip binds it'], 150, 350, her, toBind(P1.her2At.upper), { anchor: 'end' });
      cap(0, 16, L.h - 16, 'Inside the cancer cell');
      on(0, 'Lysosome', [], 520, 576, caT);
    }, () => {
      on(1, 'Endosome', ['a closed pocket of the', 'cell’s own membrane'], 24, 588, caT, endoRim(100));
      on(1, 'The membrane folds in', ['and pinches off, all the time'], 170, 134, caT, A.S(1, A.pitLip));
      on(1, 'Lysosome', ['digests what', 'the cell takes in'], LY[0] + 66, LY[1] - 34, caT);
      cap(1, 514, L.h - 14, 'Nucleus', { anchor: 'middle' });
    }, () => {
      const [, out] = outs(), at = free();
      on(2, 'Lysosome', ['acidic, full of', 'proteases'], 24, 588, caT, A.S(2, F.polar(ex, ey, er, 100)));
      on(2, 'Protease', ['cuts each linker'], 330, 250, caT, [at[0], at[1] - A.pr * 0.6]);
      on(2, 'Payload, set free', ['all eight are loose'], 460, 290, pay, [out[0] + hr * 0.45, out[1] - hr * 0.8]);
      cap(2, 514, L.h - 14, 'Nucleus', { anchor: 'middle' });
    }, () => {
      on(3, 'DNA breaks', ['payload jams the enzyme', 'that cuts and reseals DNA'], 24, 560, pay, [jam[1][0] - hr, jam[1][1]]);
      cap(3, 553, L.h - 14, 'Nucleus', { anchor: 'middle' });
    }] : [() => {
      on(0, 'Antibody–drug conjugate', whole, 14, 126, ab, fcAt(0.86));
      on(0, 'Payload', ['eight, each', 'on a linker'], 238, 182, pay, [top[0] + 2, top[1] - hr - 1]);
      on(0, 'HER2', ['one arm tip', 'binds it'], 14, 330, her, toBind(P1.her2At.upper));
      cap(0, 14, L.h - 14, 'Inside the cancer cell');
      on(0, 'Lysosome', [], 206, 612, caT, null, { anchor: 'end' });
    }, () => {
      on(1, 'Endosome', ['a closed pocket of', 'the cell’s membrane'], 14, 540, caT, endoRim(112));
      on(1, 'Lysosome', ['digests what the cell takes in'], 206, 598, caT, null, { anchor: 'end' });
      cap(1, L.w - 12, L.h - 12, 'Nucleus', { anchor: 'end' });
    }, () => {
      const [out] = outs(), at = free();
      on(2, 'Lysosome', ['acidic, full of', 'proteases'], 14, 540, caT, A.S(2, F.polar(ex, ey, er, 112)));
      on(2, 'Protease', ['cuts each linker'], 314, 586, caT, [at[0], at[1] + A.pr * 0.6], { anchor: 'end' });
      on(2, 'Payload, set free', ['all eight are loose'], 14, 606, pay, [out[0] - hr * 0.6, out[1] + hr * 0.7]);
      cap(2, L.w - 12, L.h - 12, 'Nucleus', { anchor: 'end' });
    }, () => {
      on(3, 'DNA breaks', ['payload jams the', 'enzyme that cuts', 'and reseals DNA'], 14, 376, pay, [jam[1][0], jam[1][1] - hr]);
      cap(3, L.w - 12, L.h - 12, 'Nucleus', { anchor: 'end' });
    }];
    say.forEach((words, i) => late.at(i, words));
    return labs;
  }

  // ---------------------------------------------------------------- draw
  function* draw(root, L) {
    late.begin(root);
    const e = E = { L, A: null, B: null }, A = yield* drawRoute(root, L), place5 = veiled(root, { class: 'adc-patch' });   // (under the words of steps 1–4)
    yield;
    A.labs = routeLabels(root, L, A);
    // the patch's middle cell is where the small cell lands
    const Gp = PATCH[L.name];
    const m = Gp.cells[Gp.mid];
    A.cellTo = tlStr([m[0], m[1]], Gp.r / A.cellAt[2]);
    e.A = A;
    let patch = null;
    const next = () => { patch ??= drawPatch(root, L, place5, A.grp); const q = patch.next(); if (q.done) e.B = q.value; else late.at(4, next); };
    late.at(4, next);
  }

  // ---------------------------------------------------------------- state before step 1
  const set = (el, v) => { if (el) gsap.set(el, v); };
  const show = (el, o) => { if (el) F.setAlpha(Array.isArray(el) ? el.filter(Boolean) : el, o); };
  const RESET = [() => {
    const { A } = E;
    show([A.grp, A.win, ...A.source, A.pair.grp, A.cellMove, A.her2Idle, A.domeFlat, A.her2Edge], 1);
    set(A.world, { attr: { transform: A.camAt[0] } });
    set(A.pair.grp, { attr: { transform: A.tBind } });
    set(A.pair.adcWrap, { attr: { transform: `translate(${fx(A.arrive[0])} ${fx(A.arrive[1])})` } });
    show(A.pair.adcWrap, 0);
    // below the window at first
    show([A.nucFaint, A.endo, A.spent, A.late, A.hex, A.nucDeep, A.pit], 0);
    if (A.domePit) { show(A.domePit, 0); show(A.pitIdle, 1); }
    show(A.lyso, A.G.lyso1 ? 1 : 0);
    set(A.lyso, { attr: { transform: `translate(${A.lysoFrom.map(fx).join(' ')})` } });
    show(A.cellAlive, 1);
    show(A.cellDead, 0);
    set(A.cellMove, { attr: { transform: tlStr(A.cellAt) } });
    show(A.labs, 0);
    show([A.common, A.g13], 1);
    show(A.g4, 0);
  }, null, () => {
    const { A } = E;
    show(A.prot, 0);
    A.hexes.forEach((h) => set(h.g, { attr: { transform: `translate(${fx(h.spoke[0])} ${fx(h.spoke[1])})` } }));
  }, () => show(E.A.sourceDead, 0), () => {   // the patch
    const { B } = E, mid = PATCH[E.L.name].mid;
    show(B.grp, 0);
    B.cells.forEach((c) => { show(c.alive, c.i === mid ? 0 : 1); if (c.deadG) show(c.deadG, c.i === mid ? 1 : 0); show(c.wrap, 0); });
    show([B.ground, B.hexOwn, B.hexSpread, B.key, B.loupe, B.tan, B.labs], 0);
  }];

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  function enterStep(tl, i) {
    if (!E) return;
    const { A, B } = E;
    const look = (d, at) => tl.to(A.world, { attr: { transform: A.camAt[i] }, duration: d, ease: MV }, at);
    switch (i) {
      case 0: {
        // the ADC arrives and caps one HER2 head
        F.fade(tl, A.pair.adcWrap, 1, 0, 0.5);
        tl.to(A.pair.adcWrap, { attr: { transform: 'translate(0 0)' }, duration: 1.0, ease: MV }, 0);
        F.fade(tl, A.labs[0], 1, 0.7, 0.5);
        break;
      }
      case 1: {
        // HER2 and the ADC sink as one group into an endosome, and the view goes down with them; the lysosome waits
        F.fade(tl, A.labs[0], 0, 0, 0.3);
        F.fade(tl, [A.lyso, A.nucFaint], 1, 0, 0.1);
        look(1.3, 0.1);
        tl.to(A.pair.grp, { attr: { transform: A.tEndo }, duration: 1.3, ease: MV }, 0.1);
        tl.to(A.lyso, { attr: { transform: 'translate(0 0)' }, duration: 1.3, ease: MV }, 0.1);
        F.fade(tl, A.endo, 1, 0.8, 0.6);
        if (A.domePit) { F.fade(tl, A.domePit, 1, 0.4, 0.6); F.fade(tl, A.domeFlat, 0, 0.7, 0.4); F.fade(tl, A.pit, 1, 0.4, 0.6); F.fade(tl, A.pitIdle, 0, 0.6, 0.4); }
        F.fade(tl, A.labs[1], 1, 1.3, 0.5);
        break;
      }
      case 2: {
        // the lysosome comes up and opens into the endosome; the linkers are cut; the payload leaves its spokes
        F.fade(tl, A.labs[1], 0, 0, 0.3);
        if (A.domePit) { F.fade(tl, A.domeFlat, 1, 0, 0.4); F.fade(tl, A.domePit, 0, 0.3, 0.4); F.fade(tl, A.pit, 0, 0, 0.5); }   // the pocket has gone in: its HER2 does not come back to the surface
        tl.to(A.lyso, { attr: { transform: `translate(${fx(A.fused[0] - A.lyc[0])} ${fx(A.fused[1] - A.lyc[1])})` }, duration: 0.9, ease: MV }, 0);
        F.fade(tl, A.spent, 1, 0.7, 0.5);
        F.fade(tl, A.endo, 0, 0.9, 0.4);
        F.fade(tl, A.lyso, 0, 0.9, 0.3);
        F.fade(tl, A.prot, 1, 0.9, 0.4);
        tl.set(A.hex, { autoAlpha: 1 }, 1.3);
        F.fade(tl, A.pair.grp, 0, 1.3, 0.4);
        A.hexes.forEach((h, k) => tl.to(h.g, { attr: { transform: `translate(${fx(h.loose[0])} ${fx(h.loose[1])})` }, duration: 1.0, ease: MV }, 1.4 + k * 0.04));
        F.fade(tl, A.labs[2], 1, 2.0, 0.5);
        break;
      }
      case 3: {
        // the payload reaches the nucleus; the DNA breaks; the cell dies
        F.fade(tl, A.labs[2], 0, 0, 0.3);
        look(1.1, 0.1);
        if (A.her2Edge) F.fade(tl, A.her2Edge, 0, 0.1, 0.4);
        F.fade(tl, A.late, 1, 0.1, 0.6);
        F.fade(tl, A.spent, 0, 0.5, 0.5);
        A.hexes.forEach((h, k) => tl.to(h.g, { attr: { transform: `translate(${fx(h.nuc[0])} ${fx(h.nuc[1])})` }, duration: 1.1, ease: MV }, 0.1 + k * 0.05));
        F.fade(tl, A.nucDeep, 1, 0.9, 0.6);
        F.fade(tl, A.nucFaint, 0, 1.3, 0.4);
        F.fade(tl, [A.cellDead, ...A.sourceDead], 1, 1.4, 0.6);
        F.fade(tl, [A.cellAlive, ...A.source], 0, 1.7, 0.4);
        F.fade(tl, A.g13, 0, 1.4, 0.3);
        F.fade(tl, A.g4, 1, 1.7, 0.4);
        F.fade(tl, A.labs[3], 1, 1.8, 0.5);
        break;
      }
      case 4: {
        // the window closes; the whole cell glides in as the middle rich cell of the patch
        const mid = PATCH[E.L.name].mid;
        F.fade(tl, [A.labs[3], A.common, ...A.sourceDead], 0, 0, 0.3);
        F.fade(tl, A.win, 0, 0, 0.5);
        F.fade(tl, B.grp, 1, 0, 0.01);
        F.fade(tl, B.ground, 1, 0.2, 0.6);
        tl.to(A.cellMove, { attr: { transform: A.cellTo }, duration: 1.1, ease: MV }, 0.2);
        B.cells.forEach((c) => { F.fade(tl, c.wrap, 1, c.i === mid ? 1.25 : 0.7, c.i === mid ? 0.01 : 0.5); });
        F.fade(tl, A.cellMove, 0, 1.3, 0.2);
        F.fade(tl, B.key, 1, 0.9, 0.5);
        F.fade(tl, B.hexOwn, 1, 1.4, 0.5);
        F.fade(tl, B.hexSpread, 1, 2.0, 0.6);
        B.cells.forEach((c) => { if (c.dead && c.i !== mid) { F.fade(tl, c.deadG, 1, 2.6, 0.6); F.fade(tl, c.alive, 0, 2.9, 0.4); } });
        F.fade(tl, [B.loupe, B.tan], 1, 2.2, 0.6);
        F.fade(tl, B.labs, 1, 3.0, 0.6);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage, stepper, controls
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');
  const defaults = { duration: 0.9, ease: MV };
  const late = lateSteps(ctx, { steps: Array.from({ length: 5 }, (_, i) => (tl) => enterStep(tl, i)), reset: RESET, defaults, done: () => names.sync() });
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Anatomy of an antibody–drug conjugate' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  if ((ctx.steps?.length || 0) < 5) console.warn(`[figure ${ID}] expects 5 captions in the draft's steps, got ${ctx.steps?.length || 0}`);

  // notes under the caption: the payload's mass (always), what step 5 leaves out
  const notes = ctx.h('div', { class: 'adc-notes' },
    ctx.h('p', null, NOTE_MASS),
    ctx.h('p', { class: 'adc-n5', hidden: true }, NOTE_5));
  ctx.caption.append(notes);
  const note5 = notes.querySelector('.adc-n5');
  injectCSS();

  const free = ctx.h('div', { class: 'adc-free', hidden: true });
  const replay = () => { if (!stepper) return; names.hide(); stepper.go(3, { instant: true }); stepper.go(4); };

  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    defaults,
    onChange(i) {
      names.hide();
      free.hidden = i !== 4;
      note5.hidden = i !== 4;
      names.syncAfter(stepper);
    },
  });

  late.start(stepper);

  ctx.ui.segmented({
    label: 'Drug', parent: free, value: drug,
    options: [{ value: 'tdxd', label: 'T-DXd' }, { value: 'tdm1', label: 'T-DM1' }],
    onChange: (v) => {
      drug = v;
      names.hide();
      st.redraw();
      stepper.rebuild();
      names.syncAfter(stepper);
      if (!ctx.reducedMotion) replay();
      ctx.announce(`${DRUGS[v].aria} selected. ${v === 'tdxd' ? 'Its payload crosses into nearby cells: every cell in the cluster dies, even the one with no HER2; the cell out of reach survives.' : 'Its payload stays in the cell that took it in: only the HER2-rich cells die.'}`);
    },
  });
  ctx.ui.button({ label: 'Play', icon: 'play', variant: 'ghost', parent: free, onClick: replay });
  ctx.controls.append(free);

  function injectCSS() {
    if (document.getElementById(`${ID}-style`)) return;
    const s = document.createElement('style');
    s.id = `${ID}-style`;
    s.textContent = `
[data-figure="${ID}"] .adc-notes { margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .adc-notes p { margin: 0.35em 0 0; }
[data-figure="${ID}"] .adc-notes .adc-n5[hidden] { display: none; }
[data-figure="${ID}"] .adc-free { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); }
[data-figure="${ID}"] .adc-free[hidden] { display: none; }
[data-figure="${ID}"] [data-adc="adc"]:focus-visible { outline-offset: -3px; }
`;
    document.head.append(s);
  }

  return {
    destroy() { names.hide(); notes.remove(); },
  };
}
