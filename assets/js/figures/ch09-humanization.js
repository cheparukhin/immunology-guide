// ch09-humanization · Figure 9.1 "From mouse to human, one part at a time", on the Focus kit (assets/js/focus/).
//
// One drug antibody stands upright as a Y, one arm's end on its target, a circle-headed protein on the
// cancer cell's surface. It never moves. Each part is hatched slate where it is mouse protein and the
// guide's antibody sand where it is human, so at the last stop it looks like the patient's own
// antibodies beside it, ink outline and dark hinge (the kit's drug sign) aside. Those antibodies, the
// same molecule at the same scale, cap only what is still slate: five at mouse (the free arm's tip and
// flank, the bound arm's constant domain by the hinge, the stem's side and its end), each a Y set round
// the drug with clear ground between them (on the wide stage the last enters from the plate's edge); two at chimeric (the free arm's variable region); one at
// humanized (the free arm's mouse loops); one paler at fully human (its loops are a shape new to the body).
// A loupe set in the cell above the bound end shows the six loops that form the binding site round the
// target's head: four under it, two beside it, mouse slate until the fully human stop, where a new
// antibody's own loops, a different set, take their place.
//
// Stops (a four-stop slider, also four buttons): mouse, chimeric, humanized, fully human. A change
// recolours the domains in place, stem first, arm ends last; an antibody whose footing turned human backs
// out along its arm and leaves, and comes back on the way back. The example drug's name (source letters
// heavy and underlined) and two word meters appear at the first change on the wide stage, where they stand
// in the plate's lower corners; on the tablet and the phone, where they have a band of their own under the
// drawing, they show from the start, so that band is never empty. Captions are the draft's steps
// (content/drafts/09-antibodies.md), one per stop. Hover, tap or keyboard names each part (F.namer).
// Nothing moves on its own; reduced motion and an off-screen figure land on the end state.
//
// Parts the kit lacks, drawn here in its grammar (kit requests):
//   igg()      ch03-antibody's igg, copied unchanged: each heavy chain's own hinge strand, disulfide rungs
//   mouse look an origin per domain on igg (the kit's mouse tone plus a hatch, FIGURE-AUDIT §4 rule 9),
//              painted here over the kit's domains and hinge strands (drawDrug, hatch)
//   loops()    CDR loops as short knobs on the variable domains' ends, leaning onto a round target
//              (the accuracy read: real loops form a fairly flat site, not stalked hairpins)
//   tier()     a word meter: a name in caps, three steps, the level as a word
import * as F from '../focus/index.js';

const ID = 'ch09-humanization';
const { INK, ROLE, IG, el, g, fx, mix } = F;
const D2R = Math.PI / 180;
const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ the molecule, in nm (k = 1)
const FAB1 = -48, FAB2 = 48, FC = 180;          // compass angles of the drug's free arm, bound arm and Fc
const LNM = 1 + 2 * IG.h + IG.gap;               // hinge to the arm's end: 9.5 nm
const LAT = IG.w / 2 + 0.08;                     // a column's centre from the arm's axis
const SIDE = LAT + IG.w / 2;                     // a column's outer face
const ROW = [-(1 + IG.h / 2), -(1 + 1.5 * IG.h + IG.gap)];   // centre of the constant (0) and variable (1) rows
const HEAD = { R: 1.7, c: 1.8 };                 // the target's head (the kit antigen's radius) and its centre past the arm's end

const M = 'mouse', HU = 'human';
const STOPS = [
  { id: 'mouse', label: 'Mouse', year: '1986', name: ['ibritum', 'o', 'mab'], drug: 'ibritumomab', kind: 'mouse', react: [3, 'High'], c: M, v: M, loops: M },
  { id: 'chimeric', label: 'Chimeric', year: '1994 (a\u00a0fragment)', name: ['ritu', 'xi', 'mab'], drug: 'rituximab', kind: 'chimeric', react: [2, 'Medium'], c: HU, v: M, loops: M },
  { id: 'humanized', label: 'Humanized', year: '1997', name: ['trastu', 'zu', 'mab'], drug: 'trastuzumab', kind: 'humanized', react: [1, 'Low'], c: HU, v: HU, loops: M, specks: true },
  { id: 'human', label: 'Fully human', year: '2002', name: ['daratum', 'u', 'mab'], drug: 'daratumumab', kind: 'human', react: [1, 'Low'], c: HU, v: HU, loops: HU },
];

// where a patient's antibody can land: [part, x, y] in that part's frame (nm; -y runs out along it)
// (the Fc's frame is turned 180°: +x there is the stem's left on the page; L and R below are the page's)
const ANCHOR = {
  tip1: ['fab1', 0, -(LNM + 0.5)], fcEnd: ['fc', 0, -(LNM + 0.1)], fcEndL: ['fc', SIDE * 0.62, -(LNM + 0.1)], fcEndR: ['fc', -SIDE * 0.62, -(LNM + 0.1)],
  VL1: ['fab1', -SIDE, ROW[1]], VH1: ['fab1', SIDE, ROW[1]], CL1: ['fab1', -SIDE, ROW[0]],
  VL2: ['fab2', SIDE, ROW[1]], CL2: ['fab2', SIDE, ROW[0]],
  CH2L: ['fc', SIDE, ROW[0]], CH2R: ['fc', -SIDE, ROW[0]], CH3L: ['fc', SIDE, ROW[1]], CH3R: ['fc', -SIDE, ROW[1]],
};
const PART_ANG = { fab1: FAB1, fab2: FAB2, fc: FC };
function partPt(H, s, part, lx, ly) {
  const a = PART_ANG[part] * D2R, c = Math.cos(a), sn = Math.sin(a);
  return [H[0] + s * (lx * c - ly * sn), H[1] + s * (lx * sn + ly * c)];
}
// the light chain lies on the outside of each arm (the kit's rule)
function heavySign(a, other) { const vo = vec(other); return Math.cos(a * D2R) * vo[0] + Math.sin(a * D2R) * vo[1] > 0 ? 1 : -1; }

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 740 }, tablet: { w: 600, h: 900 }, compact: { w: 328, h: 870 } };
// The patient's antibodies, per layout: anchor, the compass direction their binding arm points in,
// which way the rest turns (side), the half-angle of their Y, and the stops they hold on (placed with
// a capsule-overlap search so none touches another, the drug's other parts, the loupe or a label).
const ADA_OP = [0.32, 0.36, 0.38, 0.3];   // context, paler while there are many; the last "now and then"
// Text places are [x, y, anchor]; lp: the loupe's labels (absolute; their leaders reach into it).
function geom(name) {
  if (name === 'compact') {
    return {
      s: 7, H: [164, 440], mth: 12, cell: { rad: 40, a1: 200, dx: 8 },
      cellCaps: [316, 318, 'end'],
      loupe: { c: [262, 175], r: 60, sm: 22 },
      lp: { target: [184, 44, 'end'], loops: [184, 82, 'end'], specks: [184, 138, 'end'] },
      drugLab: [184, 200, 'end'], drugTo: 'fab1', human: [316, 606, 'end'],
      ada: { many: [12, 618, 'start'], two: [12, 566, 'start'], one: [12, 550, 'start'], manyTo: ['R'], twoTo: ['W'], oneTo: ['T'] },
      name: [16, 690], meters: { x: 16, y: 800, row: true },
      adas: [
        { id: 'T', at: 'tip1', dir: 156, side: 1, half: 44, on: [1, 1, 1, 1] },
        { id: 'W', at: 'VL1', dir: 64, side: -1, half: 44, on: [1, 1, 0, 0] },
        { id: 'C', at: 'CL2', dir: 292, side: 1, half: 44, on: [1, 0, 0, 0] },
        { id: 'R', at: 'CH3L', dir: 56, side: -1, half: 22, on: [1, 0, 0, 0] },
        { id: 'B', at: 'fcEndR', dir: 336, side: 1, half: 26, on: [1, 0, 0, 0] },
      ],
    };
  }
  if (name === 'tablet') {
    return {
      s: 11, H: [270, 400], mth: 16, cell: { rad: 150, a1: 200, dx: 14 },
      cellCaps: [252, 132, 'start'],
      loupe: { c: [470, 150], r: 80, sm: 28 },
      lp: { target: [590, 266, 'end'], loops: [590, 302, 'end'], specks: [590, 356, 'end'] },
      drugLab: [288, 264, 'middle'], human: [360, 650, 'start'],
      ada: { many: [16, 44, 'start'], one: [16, 44, 'start'], manyTo: ['T'], oneTo: ['T'] },
      name: [24, 790], meters: { x: 330, y: 776 },
      adas: [
        { id: 'T', at: 'tip1', dir: 144, side: -1, half: 26, on: [1, 1, 1, 1] },
        { id: 'W', at: 'VL1', dir: 64, side: -1, half: 30, on: [1, 1, 0, 0] },
        { id: 'C', at: 'CL2', dir: 288, side: -1, half: 22, on: [1, 0, 0, 0] },
        { id: 'R', at: 'CH3L', dir: 60, side: -1, half: 22, on: [1, 0, 0, 0] },
        { id: 'B', at: 'fcEndR', dir: 354, side: 1, half: 22, on: [1, 0, 0, 0] },
      ],
    };
  }
  return {
    s: 14, H: [470, 405], mth: 18, cell: { rad: 140, a1: 200, dx: 18 },
    cellCaps: [740, 116, 'middle'],
    loupe: { c: [975, 240], r: 118, sm: 34 },
    lp: { target: [1140, 394, 'end'], loops: [962, 394, 'middle'], specks: [842, 380, 'end'] },
    drugLab: [470, 232, 'middle'], human: [536, 584, 'start'],
    ada: { many: [24, 196, 'start'], one: [24, 196, 'start'], manyTo: ['T'], oneTo: ['T'] },
    name: [24, 648], meters: { x: 832, y: 628 },
    adas: [
      { id: 'T', at: 'tip1', dir: 164, side: 1, half: 26, on: [1, 1, 1, 1] },
      { id: 'W', at: 'VL1', dir: 72, side: 1, half: 26, on: [1, 1, 0, 0] },
      { id: 'C', at: 'CL2', dir: 290, side: -1, half: 26, on: [1, 0, 0, 0] },
      { id: 'R', at: 'CH3L', dir: 60, side: 1, half: 30, on: [1, 0, 0, 0] },
      { id: 'B', at: 'fcEndR', dir: 340, side: 1, half: 34, on: [1, 0, 0, 0] },
    ],
  };
}

// ------------------------------------------------------------------ the mouse look (kit request)
const MT = F.tone('mouse'), MR = F.ramp('mouse');
const MOUSE = {
  H: { lit: MT.lit, sh: MT.sh, line: INK.type },
  L: { lit: mix(MT.lit, MR.wash, 0.38), sh: mix(MT.sh, MR.wash, 0.38), line: INK.type },
  hatch: MR.rim, rim: MR.rim, core: MR.body, text: MT.text,
};
const HUMAN_TEXT = ROLE.drug.text, AB_TEXT = ROLE.ab.text, TARGET_TEXT = ROLE.antigen.text, CANCER_TEXT = F.tone('cancer').text;

/** a hatch inside one domain: "/" strokes on the page whatever the arm's angle */
function hatch(pg, { cx, cy, w, h, a, pitch, sw }) {
  const id = F.uid(pg, 'ht');
  const cp = el('clipPath', { id }, pg);
  el('path', { d: F.rrect(cx, cy, w - 1.2, h - 1.2, w * 0.4 - 0.6) }, cp);
  const th = (-45 - a) * D2R, dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx;
  const R = Math.hypot(w, h) / 2 + 2, n = Math.ceil(R / pitch);
  let d = '';
  for (let i = -n; i <= n; i++) {
    const ox = cx + nx * i * pitch, oy = cy + ny * i * pitch;
    d += `M${fx(ox - dx * R)},${fx(oy - dy * R)}L${fx(ox + dx * R)},${fx(oy + dy * R)}`;
  }
  el('path', { d, fill: 'none', stroke: MOUSE.hatch, 'stroke-width': sw, opacity: 0.62, 'clip-path': `url(#${id})` }, pg);
}

/**
 * The kit's igg with each heavy chain's own hinge, copied unchanged from ch03-antibody.js (kit request
 * there: igg({ hinge: 'paired' })). The kit runs all four heavy-chain strands into the hinge point,
 * which reads as one shared chain. Here each heavy chain's strand leaves its own CH1 and runs down a
 * short leg beside the other chain's to its own CH2, and disulfide bonds (rungs in the chain's line)
 * join the two legs. Same options as F.igg.
 */
function igg(p, o) {
  const ab = F.igg(p, o);
  const strands = ab.grp.firstElementChild;
  if (!strands || strands.tagName !== 'g' || ![...strands.children].every((c) => c.tagName === 'line')) return ab;
  strands.replaceChildren();
  const { s = 10, k = 0.6, fab1 = -58, fab2 = 58, fc = 180, variant = 'drug' } = o;
  const role = ROLE[variant === 'drug' ? 'drug' : 'ab'];
  const H = ab.at.hinge, off = 1.0 * s, lat = (IG.w * k * s) / 2 + 0.08 * s;
  const at = (a, cx, cy) => { const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R); return [H[0] + cx * ca - cy * sa, H[1] + cx * sa + cy * ca]; };
  // each arm's heavy column (the kit's rule: the light chain on the outside), at its base
  const armBase = (a, other) => {
    const vo = vec(other), side = Math.cos(a * D2R) * vo[0] + Math.sin(a * D2R) * vo[1] > 0 ? 1 : -1;
    return at(a, side * lat, -off);
  };
  const u = vec(fc), nx = [Math.cos(fc * D2R), Math.sin(fc * D2R)];
  const tops = [at(fc, -lat, -off), at(fc, lat, -off)];
  const dl = 0.36 * s, e1 = 0.35 * s, sw = 0.3 * s;
  const bases = [armBase(fab1, fab2), armBase(fab2, fab1)];
  // the legs start under the CH1 domains (hidden), so each strand leaves its own CH1
  const e0 = Math.min(...bases.map((b) => (b[0] - H[0]) * u[0] + (b[1] - H[1]) * u[1])) - 0.25 * s;
  // one strand each side of the Fc's axis, to the CH2 on that side, so they never cross
  const legs = [];
  for (const side of [-1, 1]) {
    const top = tops[side > 0 ? 1 : 0];
    const leg = (t) => [H[0] + side * dl * nx[0] + t * u[0], H[1] + side * dl * nx[1] + t * u[1]];
    const pts = [leg(e0), leg(e1), top];
    el('path', { d: 'M' + pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join('L'), fill: 'none', stroke: role.sh, 'stroke-width': fx(sw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, strands);
    legs.push(leg);
  }
  // the disulfide bonds between the legs, under the strands so only the rung between them shows
  const bw = Math.max(1, 0.14 * s);
  if (2 * dl - sw >= 3) {
    for (const t of [-0.24 * s, 0.14 * s]) {
      const [P, Q] = legs.map((l) => l(t));
      strands.prepend(el('line', { x1: fx(P[0]), y1: fx(P[1]), x2: fx(Q[0]), y2: fx(Q[1]), stroke: role.line, 'stroke-width': fx(bw), 'stroke-linecap': 'round' }));
    }
  }
  return ab;
}

// ------------------------------------------------------------------ CDR loops (kit request)
// Six short loops per arm end: three on VH, three on VL, at these distances from the arm's axis (nm).
// The drug's mouse set and its fully human set differ in spacing and width (the human set's widths vary
// loop by loop): a human antibody picked from human genes has loops of its own. Both sets keep within
// 1.6 nm of the axis and no human loop stands taller than the tallest mouse one (hmax), so each leans
// onto the target's head and is as tall as the gap to it: four sit under the head and the outer two
// beside it, in both sets. The free arm carries the same site, empty.
const LOOPSETS = {
  mouse: { H: [0.45, 1.05, 1.62], L: [0.45, 1.05, 1.62], w: 0.3, sw: 0.15 },
  human: { H: [0.32, 0.9, 1.5], L: [0.48, 1.06, 1.6], wH: [0.42, 0.34, 0.4], wL: [0.36, 0.38, 0.3], w: 0.38, sw: 0.16, hmax: 0.73 },
  ada: { H: [0.45, 1.05, 1.62], L: [0.45, 1.05, 1.62], w: 0.3, sw: 0.15, upright: 0.42 },
};
function loopGeom(set, sH) {
  const S = LOOPSETS[set], out = [];
  const C = [0, -(LNM + HEAD.c)];
  for (const ch of ['H', 'L']) {
    const sign = ch === 'H' ? sH : -sH;
    S[ch].forEach((xa, i) => {
      const w = S['w' + ch]?.[i] ?? S.w;
      const d0 = Math.abs(xa - LAT), r0 = IG.w * 0.4;
      const drop = d0 <= IG.w / 2 - r0 ? 0 : r0 - Math.sqrt(Math.max(0, r0 * r0 - (d0 - (IG.w / 2 - r0)) ** 2));
      const x = sign * xa, y = -LNM + drop + 0.06;
      if (S.upright) { out.push({ x, y, w, h: S.upright, tilt: 0, ch }); return; }
      const dx = C[0] - x, dy = C[1] - y;
      out.push({ x, y, w, h: clamp(Math.hypot(dx, dy) - HEAD.R - 0.04, 0.28, S.hmax ?? 0.95), tilt: Math.atan2(-dx, -dy) / D2R, ch });
    });
  }
  return out;
}
/** a short loop: an arch standing on (x, y), legs w apart, h tall, leaning by tilt (deg; + leans to -x) */
function archPath(x, y, w, h, tilt) {
  const c = Math.cos(tilt * D2R), sn = Math.sin(tilt * D2R), a = w / 2, k = Math.max(0, h - a) * 1.3 + a * 1.33;
  const map = ([px, py]) => `${fx(x + px * c - py * sn)},${fx(y - (px * sn + py * c))}`;
  return `M${map([-a, 0])}C${map([-a, k])} ${map([a, k])} ${map([a, 0])}`;
}
/** the loops of one arm end, drawn in the arm's frame (origin at the hinge, the arm along -y) */
function loops(p, s, set, sH, variant = 'drug') {
  const S = LOOPSETS[set];
  const sw = Math.max(1.6, S.sw * s);
  for (const L of loopGeom(set, sH)) {
    const d = archPath(L.x * s, L.y * s, L.w * s, L.h * s, L.tilt);
    if (set === 'mouse') {
      el('path', { d, fill: 'none', stroke: MOUSE.rim, 'stroke-width': fx(sw * 1.84), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
      el('path', { d, fill: 'none', stroke: MOUSE.core, 'stroke-width': fx(sw * 0.62), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
    } else {
      const chain = variant === 'drug' ? (L.ch === 'H' ? 'drug' : 'drugL') : L.ch === 'H' ? 'ab' : 'abL';
      F.loop(p, d, sw, chain);
    }
  }
}
/** a few mouse framework amino acids beside the loops (humanized): slate discs on the V domains */
function specks(p, s, sH) {
  const r = Math.max(2.4, 0.2 * s);
  for (const [x, y] of [[sH * 0.72, -LNM + 0.85], [sH * 1.78, -LNM + 1.35], [-sH * 1.12, -LNM + 0.95]]) {
    el('circle', { cx: fx(x * s), cy: fx(y * s), r: fx(r), fill: MOUSE.H.lit, stroke: MOUSE.rim, 'stroke-width': fx(Math.max(0.9, 0.05 * s)) }, p);
  }
}

/**
 * The drug: the kit's drug IgG (ink outline, its knot on the hinge) at k = 1, hinge at `at`, with a mouse
 * look painted over every domain and both hinge strands, and both loop sets and the framework discs on
 * each arm's end. The mouse looks and loop sets are collected in O by when they turn: c3 (CH3), c2
 * (CH2), c1 (CH1, CL and the hinge strands), v (VH, VL), loopsM, loopsH, specks.
 */
function drawDrug(p, { at, s, O, reg }) {
  const ab = igg(p, { at, s, k: 1, fab1: FAB1, fab2: FAB2, fc: FC, variant: 'drug', labels: false });
  const strands = ab.grp.firstElementChild;
  const pgs = [...ab.grp.children].filter((c) => c.hasAttribute('transform'));   // fab1, fab2, fc
  const w = IG.w * s, h = IG.h * s, lat = LAT * s;
  const lw = Math.max(1, Math.min(1.5, 0.1 * s));
  const hp = { pitch: clamp(0.34 * s, 4.2, 8.5), sw: clamp(0.06 * s, 0.9, 1.5) };
  // the hinge strands in the mouse tone, over the kit's (the rungs stay under both)
  const ms = g(strands);
  for (const path of strands.querySelectorAll(':scope > path')) { const c = path.cloneNode(); c.setAttribute('stroke', MOUSE.H.sh); ms.append(c); }
  O.c1.push(ms);
  reg?.(ab.knot || strands, 'hinge');
  [[pgs[0], FAB1, FAB2], [pgs[1], FAB2, FAB1], [pgs[2], FC, null]].forEach(([pg, a, other]) => {
    const fc = other == null;
    const sH = fc ? 1 : heavySign(a, other);
    const cols = fc ? [[-lat, 'H'], [lat, 'H']] : [[sH * lat, 'H'], [-sH * lat, 'L']];
    const doms = [...pg.children];
    cols.forEach(([cx, ch], ci) => {
      for (let r = 0; r < 2; r++) {
        const dg = doms[ci * 2 + r];
        const cy = (ROW[r]) * s;
        const o = g(dg);
        F.igDomain(o, { cx, cy, w, h, role: MOUSE[ch], line: true, lw, turn: a });
        hatch(o, { cx, cy, w, h, a, ...hp });
        O[fc ? (r ? 'c3' : 'c2') : r ? 'v' : 'c1'].push(o);
        if (!fc) reg?.(dg, r ? (ch === 'H' ? 'vh' : 'vl') : ch === 'H' ? 'ch1' : 'cl');
      }
    });
    if (fc) reg?.(pg, 'fc');
  });
  // each arm's end: both loop sets (one shown) and the framework discs
  const top = g(p);
  for (const [a, other] of [[FAB1, FAB2], [FAB2, FAB1]]) {
    const ag = g(top, { transform: `translate(${fx(at[0])},${fx(at[1])}) rotate(${fx(a)})` });
    const sH = heavySign(a, other);
    const sp = g(ag);
    specks(sp, s, sH);
    O.specks.push(sp);
    reg?.(sp, 'specks');
    const lw2 = g(ag);
    const mL = g(lw2), hL = g(lw2);
    loops(mL, s, 'mouse', sH);
    loops(hL, s, 'human', sH);
    O.loopsM.push(mL); O.loopsH.push(hL);
    reg?.(lw2, 'loops');
  }
  return ab;
}

/** one of the patient's antibodies, the same molecule at the same scale, its binding arm's loops on `touch` */
function drawADA(p, { touch, dir, side, half, s }) {
  const reach = (LNM + 0.48) * s, v = vec(dir);
  const H = [touch[0] - v[0] * reach, touch[1] - v[1] * reach];
  const fab2 = dir + 2 * side * half, fc = dir + side * half + 180;
  const w = g(p), inner = g(w);
  igg(inner, { at: H, s, k: 1, fab1: dir, fab2, fc, variant: 'antibody', labels: false });
  for (const [a, o] of [[dir, fab2], [fab2, dir]]) {
    loops(g(inner, { transform: `translate(${fx(H[0])},${fx(H[1])}) rotate(${fx(a)})` }), s, 'ada', heavySign(a, o), 'antibody');
  }
  return { w, H, v, reach, fab2, fc };
}

/** a word meter: NAME in caps, three steps filled to `level`, the level's word (kit request). → group */
function tier(p, { x, y, word, level, of = 3 }) {
  const grp = g(p);
  const tw = 22, th = 9, gap = 4;
  for (let i = 0; i < of; i++) {
    el('rect', { x: x + i * (tw + gap), y, width: tw, height: th, rx: 2, fill: i < level ? INK.type2 : 'none', stroke: i < level ? INK.type2 : INK.lead, 'stroke-width': 1 }, grp);
  }
  F.text(grp, x + of * (tw + gap) + 8, y + th, word, 'fk-name', { fill: INK.type });
  return grp;
}

/** the cancer cell's edge: a flat membrane whose left end curves up off the plate */
function cellEdge(p, L, { my, mth, xa, rad, a1 }) {
  const t = F.tone('cancer', 'context'), mt = F.membraneTone('cancer', 'context');
  const grp = g(p);
  const end = F.polar(xa, my - rad, rad, a1);
  el('path', { d: `M${fx(L.x1 + 2)},-2L${fx(L.x1 + 2)},${fx(my)}L${fx(xa)},${fx(my)}A${rad},${rad} 0 0 1 ${fx(end[0])},${fx(end[1])}L${fx(end[0])},-2Z`, fill: t.wash, class: 'fk-ground' }, grp);
  F.membrane(grp, xa, L.x1 + 2, my, mth, mt);
  F.arcMembrane(grp, xa, my - rad, rad, 90, a1, mth, mt);
  return grp;
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const here = (o) => ` Here: ${o === M ? 'mouse' : 'human'} protein.`;
const NAMES = {
  vh: (st) => ['VH domain', `The heavy chain’s variable domain. Three of the six loops sit on its end.${here(st.v)}`, 'v'],
  vl: (st) => ['VL domain', `The light chain’s variable domain. The other three loops sit on its end.${here(st.v)}`, 'v'],
  ch1: (st) => ['CH1 domain', `The heavy chain’s first constant domain.${here(st.c)}`, 'c'],
  cl: (st) => ['CL domain', `The light chain’s constant domain; with VL it makes the light chain.${here(st.c)}`, 'c'],
  fc: (st) => ['Fc region', `CH2 and CH3 of both heavy chains, the antibody’s stem.${here(st.c)}`, 'c'],
  hinge: (st) => ['Hinge', `Where the two heavy chains join, drawn dark: the guide’s sign for a drug antibody.${here(st.c)}`, 'c'],
  loops: (st) => ['CDR loops', `Three per chain at each arm’s end; together they form the binding site.${here(st.loops)}`, 'loops'],
  specks: () => ['Mouse amino acids', 'A few kept in the human framework to hold the mouse loops in shape.', 'specks'],
  target: () => ['Target', 'A protein on the cancer cell’s surface. Each example drug binds a different one.', 'target'],
  ada: () => ['Anti-drug antibody', 'One of the patient’s own antibodies, made against the drug. It binds a part the body treats as foreign, and can clear or block the drug.', 'ada'],
  cell: () => ['Cancer cell', 'Its surface carries the target.', 'cell'],
};
const FILL = { specks: MOUSE.text, target: TARGET_TEXT, ada: AB_TEXT, cell: CANCER_TEXT };
// a part's name takes the mouse slate or the human sand, as it is drawn at this stop
const fillOf = (key, st) => (['v', 'c', 'loops'].includes(key) ? (st[key] === M ? MOUSE.text : HUMAN_TEXT) : FILL[key] || INK.type);

// ------------------------------------------------------------------ controls (the live figure's slider and buttons)
const CSS = `
[data-figure="${ID}"] .hz-ctl { flex: 1 1 100%; min-width: 0; font-family: var(--font-ui); }
[data-figure="${ID}"] .hz-ctl .slider { --thumb: 1.25rem; width: 100%; }
[data-figure="${ID}"] .hz-ctl .slider__input { width: calc(75% + var(--thumb)); margin-left: calc(12.5% - var(--thumb) / 2); }
[data-figure="${ID}"] .hz-stops { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.35rem; margin-top: 0.15rem; }
[data-figure="${ID}"] .hz-stop { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.05rem; min-height: 2.9rem;
  padding: 0.3rem 0.2rem; border: 1px solid transparent; border-radius: var(--r-md); background: transparent; color: var(--ink-2);
  font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--dur-1), border-color var(--dur-1), color var(--dur-1); }
[data-figure="${ID}"] .hz-stop:hover { background: var(--paper-3); color: var(--ink); }
[data-figure="${ID}"] .hz-stop[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); color: var(--ink); }
[data-figure="${ID}"] .hz-stop:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .hz-stop:disabled { cursor: default; }
[data-figure="${ID}"] .hz-stop__name { font-size: var(--text-xs); font-weight: 620; line-height: 1.2; text-align: center; }
[data-figure="${ID}"] .hz-stop__year { font-size: var(--text-2xs); font-variant-numeric: tabular-nums; color: var(--ink-2); text-align: center; line-height: 1.25; }
[data-figure="${ID}"] .hz-note { margin: 0.45rem 0 0; font-size: var(--text-2xs); line-height: 1.45; color: var(--ink-3); text-align: center; }
[data-figure="${ID}"] .hz-note b { color: var(--ink-2); font-weight: 650; }
[data-figure="${ID}"] .hz-labels { transition: opacity 0.2s ease-out; }
/* the wide stage's glosses a step up, so they hold their own beside the big drawing */
[data-figure="${ID}"] svg.hz-wide .fk-gloss { font-size: 14px; }
[data-figure="${ID}"] .hz-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .hz-labels { transition: none; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

export default async function mount(fig, ctx) {
  injectCSS();
  const gsap = ctx.gsap;
  let stop = 0, revealed = false, tl = null, V = null;
  // the name and the meters: on the wide stage from the first change, elsewhere from the start (their own band)
  const shown = () => revealed || (!!V && V.L.name !== 'desktop');
  if ((ctx.steps?.length || 0) < 4) console.warn(`[figure ${ID}] expects 4 captions in the draft's steps, got ${ctx.steps?.length || 0}`);

  // ---------------------------------------------------------------- controls: four stops, a slider and four buttons
  const ctl = ctx.h('div', { class: 'hz-ctl' });
  ctx.controls.append(ctl);
  const slider = ctx.ui.slider({
    label: 'Source of the antibody’s parts', min: 0, max: 3, step: 1, value: 0, parent: ctl,
    format: (v) => STOPS[v].label, describe: (v) => `${STOPS[v].label} antibody, for example ${STOPS[v].drug}`,
    onInput: (v) => setStop(v),
  });
  const stops = ctx.h('div', { class: 'hz-stops', role: 'group', 'aria-label': 'Antibody types' });
  const stopBtns = STOPS.map((st, i) => {
    const b = ctx.h('button', { type: 'button', class: 'hz-stop', 'aria-pressed': String(i === 0), onClick: () => { slider.set(i); setStop(i); } },
      ctx.h('span', { class: 'hz-stop__name' }, st.label), ctx.h('span', { class: 'hz-stop__year' }, st.year));
    stops.append(b);
    return b;
  });
  ctl.append(stops,
    ctx.h('p', { class: 'hz-note' }, 'Year of the first US approval of this kind of antibody, for any disease. The example drugs bind different targets; the reaction is typical of the kind.'),
    ctx.h('p', { class: 'hz-note', html: 'Source letters: <b>-o-</b> mouse · <b>-xi-</b> chimeric · <b>-zu-</b> humanized · <b>-u-</b> human. Names chosen since 2017 drop these letters (see “Go deeper” below).' }));
  // the controls change the drawn stage: off until it is drawn
  slider.input.disabled = true;
  stopBtns.forEach((b) => { b.disabled = true; });

  // captions: the draft's four steps, one per stop
  const capWrap = ctx.h('div', { class: 'fig__steps' });
  const capEls = STOPS.map((_, i) => {
    const c = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' }, ctx.h('p', { class: 'fig__step-text', html: ctx.steps?.[i]?.html || '' }));
    capWrap.append(c);
    return c;
  });
  ctx.caption.prepend(capWrap);
  const syncCaption = () => capEls.forEach((c, k) => { c.classList.toggle('is-active', k === stop); c.setAttribute('aria-hidden', String(k !== stop)); });

  // ---------------------------------------------------------------- stage
  ctx.tag('Illustrative');
  ctx.tag('Not to scale');
  const names = F.namer(ctx, { onChange: (rec) => { V?.labs.classList.toggle('is-off', !!rec); V?.nameG?.classList.toggle('is-off', !!rec); } });
  // one handle for the figure's lifetime: whatever timeline is current lands when the figure leaves the screen
  ctx.track({ pause() { if (tl) { const t = tl; tl = null; t.progress(1); } }, resume() {}, stop() { tl?.kill(); tl = null; } });

  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number || '9.1'}: a drug antibody bound to its target, its mouse parts replaced by human ones stop by stop` },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); land(); names.sync(); },
  });
  syncCaption();
  land();
  names.sync();
  slider.input.disabled = false;
  stopBtns.forEach((b) => { b.disabled = false; });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    tl?.kill(); tl = null;
    const G = geom(L.name);
    const { s, H, mth } = G;
    const compact = L.name === 'compact';
    root.classList.toggle('hz-wide', L.name === 'desktop');
    const O = { c3: [], c2: [], c1: [], v: [], loopsM: [], loopsH: [], specks: [] };
    V = { G, L, O, adas: [], labels: [], tiers: [] };
    const reg = (node, kind) => {
      if (!node) return;
      node.setAttribute('data-hit', kind);
      names.add(node, { kind, fill: () => fillOf(NAMES[kind](STOPS[stop])[2], STOPS[stop]), name: () => NAMES[kind](STOPS[stop])[0], gloss: () => NAMES[kind](STOPS[stop])[1], pad: 6 });
    };

    // the geometry: both arm ends, the target's head beyond the bound one, the cell's membrane above it
    const tip2 = partPt(H, s, 'fab2', 0, -LNM);
    const v2 = vec(FAB2);
    const C = [tip2[0] + v2[0] * HEAD.c * s, tip2[1] + v2[1] * HEAD.c * s];
    const foot = C[1] - 5.9 * s;                       // the kit antigen's head sits 5.9 nm from its foot
    const my = foot - mth / 2;
    const ground = g(root);
    const cell = cellEdge(ground, L, { my, mth, xa: C[0] + G.cell.dx, rad: G.cell.rad, a1: G.cell.a1 });
    reg(cell, 'cell');
    const tgt = g(ground);
    F.antigen(tgt, { x: C[0], y: foot, s, dir: 1, th: mth / s, opacity: 0.66, labels: false });
    reg(tgt, 'target');

    // the patient's antibodies (under the drug), then the drug
    const adaG = g(root);
    for (const A of G.adas) {
      const [part, lx, ly] = ANCHOR[A.at];
      const touch = partPt(H, s, part, lx, ly);
      const ada = drawADA(adaG, { touch, dir: A.dir, side: A.side, half: A.half, s });
      reg(ada.w, 'ada');
      V.adas.push({ ...A, ...ada, touch });
    }
    const drugG = g(root);
    drawDrug(drugG, { at: H, s, O, reg });

    // the loupe on the bound end: the arm's end, its loops and the target's head at sm px per nm
    const LP = G.loupe, sm = LP.sm, k = sm / s;
    const F0 = [(tip2[0] + C[0]) / 2, (tip2[1] + C[1]) / 2];
    const lp = F.loupe(root, { cx: LP.c[0], cy: LP.c[1], r: LP.r, from: { x: F0[0], y: F0[1], r: LP.r / k }, connector: !G.hair, layout: L.name });
    if (G.hair) {
      // one hairline from the source ring down the right margin to the loupe, under everything else
      const a = F.polar(F0[0], F0[1], LP.r / k, 40), b = F.polar(LP.c[0], LP.c[1], LP.r, -38), mx = G.hair;
      el('path', { d: `M${fx(a[0])},${fx(a[1])}L${fx(mx)},${fx(a[1] + (mx - a[0]))}L${fx(mx)},${fx(b[1] - (mx - b[0]))}L${fx(b[0])},${fx(b[1])}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1, opacity: 0.8, 'stroke-linejoin': 'round' }, ground);
    }
    const toL = (P) => [(P[0] - F0[0]) * k, (P[1] - F0[1]) * k];
    const Cl = toL(C), Hl = toL(H);
    const ltg = g(lp.inner);
    F.antigen(ltg, { x: Cl[0], y: Cl[1] - 5.9 * sm, s: sm, dir: 1, th: mth / s, opacity: 0.66, labels: false });
    reg(ltg, 'target');
    const lO = { c3: [], c2: [], c1: [], v: [], loopsM: [], loopsH: [], specks: [] };
    drawDrug(lp.inner, { at: Hl, s: sm, O: lO, reg: (node, kind) => { if (['loops', 'specks', 'vh', 'vl'].includes(kind)) reg(node, kind); } });
    for (const key of Object.keys(O)) O[key].push(...lO[key]);
    // stage points of the loupe's parts, for its labels (local units, mapped by the loupe)
    const lpArm = (lx, ly) => toL(partPt(H, s, 'fab2', lx, ly));
    const sH2 = heavySign(FAB2, FAB1);

    // ---------------------------------------------------------------- labels
    const labs = g(root, { class: 'hz-labels', style: 'pointer-events:none' });
    V.labs = labs;
    const lab = (on, opts) => { const lb = F.label(labs, opts); V.labels.push({ lb, on }); return lb; };
    const onStop = (...ids) => (st) => ids.includes(STOPS[st].id);
    // what is still mouse, over the cleft; what is human, beside the stem
    const vTop = (part) => partPt(H, s, part, heavySign(PART_ANG[part], part === 'fab1' ? FAB2 : FAB1) * LAT, ROW[1] - 0.4);
    const loopsAt = (part) => partPt(H, s, part, heavySign(PART_ANG[part], part === 'fab1' ? FAB2 : FAB1) * 0.9, -LNM - 0.45);
    const [dx, dy, da] = G.drugLab;
    const arms = G.drugTo ? [G.drugTo] : ['fab1', 'fab2'];
    lab(onStop('mouse'), { x: dx, y: dy, anchor: da, name: 'Mouse protein', gloss: 'every part', fill: MOUSE.text, to: arms.map(vTop) });
    lab(onStop('chimeric'), { x: dx, y: dy, anchor: da, name: 'Still mouse', gloss: 'the variable regions', fill: MOUSE.text, to: arms.map(vTop) });
    lab(onStop('humanized'), { x: dx, y: dy, anchor: da, name: 'Still mouse', gloss: 'mainly the loops', fill: MOUSE.text, to: arms.map(loopsAt) });
    const [hx, hy, ha] = G.human;
    const stemPt = partPt(H, s, 'fc', (hx < H[0] ? 1 : -1) * SIDE * 0.55, ROW[0] - 0.4);   // the stem's side that faces the label
    lab(onStop('chimeric'), { x: hx, y: hy, anchor: ha, name: 'Human protein', gloss: 'the constant regions', fill: HUMAN_TEXT, to: stemPt });
    lab(onStop('humanized'), { x: hx, y: hy, anchor: ha, name: 'Human protein', gloss: 'everything else', fill: HUMAN_TEXT, to: stemPt });
    lab(onStop('human'), { x: hx, y: hy, anchor: ha, name: 'Human protein', gloss: 'every part', fill: HUMAN_TEXT, to: stemPt });
    // the patient's antibodies
    const T = V.adas.find((a) => a.id === 'T');
    const tAt = [T.H[0] + T.v[0] * 3.2 * s, T.H[1] + T.v[1] * 3.2 * s];
    const adaGloss = compact
      ? { many: ['the patient’s own: they', 'bind mouse protein and', 'clear the drug'], one: ['the patient’s own: one', 'binds the mouse loops'], rare: ['now and then, one binds', 'a tip: its shape is new', 'to the body'] }
      : { many: ['the patient’s own: they', 'bind mouse protein and', 'clear the drug'], one: ['the patient’s own: one binds', 'the mouse loops'], rare: ['now and then, one binds a tip:', 'its shape is new to the body'] };
    // the point of the named antibodies nearest a label: a hinge, or the middle of an Fc or a free arm
    const nearest = (pt, ids) => {
      let best = null;
      for (const A of V.adas.filter((q) => ids.includes(q.id))) {
        for (const a of [null, A.fc, A.fab2]) {
          const u = a == null ? [0, 0] : vec(a), P = [A.H[0] + u[0] * A.reach * 0.55, A.H[1] + u[1] * A.reach * 0.55];
          const d = Math.hypot(P[0] - pt[0], P[1] - pt[1]);
          if (!best || d < best.d) best = { d, P };
        }
      }
      return best.P;
    };
    const [mx, my2, ma] = G.ada.many, [ox, oy, oa] = G.ada.one;
    const manyIds = V.adas.filter((A) => A.on[0] && !A.on[2]).map((A) => A.id);
    lab(onStop('mouse'), { x: mx, y: my2, anchor: ma, name: 'Anti-drug antibodies', gloss: adaGloss.many, fill: AB_TEXT, to: nearest([mx + 60, my2], G.ada.manyTo ?? manyIds) });
    const oneAt = G.ada.oneTo ? nearest([ox + 60, oy], G.ada.oneTo) : tAt;
    const [wx, wy, wa] = G.ada.two ?? G.ada.one;
    lab(onStop('chimeric'), { x: wx, y: wy, anchor: wa, name: 'Anti-drug antibodies', gloss: adaGloss.many, fill: AB_TEXT, to: G.ada.twoTo ? nearest([wx + 60, wy], G.ada.twoTo) : oneAt });
    lab(onStop('humanized'), { x: ox, y: oy, anchor: oa, name: 'Anti-drug antibody', gloss: adaGloss.one, fill: AB_TEXT, to: oneAt });
    lab(onStop('human'), { x: ox, y: oy, anchor: oa, name: 'Anti-drug antibody', gloss: adaGloss.rare, fill: AB_TEXT, to: oneAt });
    // the cell
    F.caps(labs, G.cellCaps[0], G.cellCaps[1], 'Cancer cell', { fill: CANCER_TEXT, anchor: G.cellCaps[2] });
    // the loupe: the loops, the target, the framework amino acids
    const LP2 = G.lp;
    const lpTo = (P) => lp.map(P[0], P[1]);
    const loopPt = lpArm(-sH2 * 1.6, -LNM - 0.25);
    for (const [on, nm, gl, fill] of [[onStop('mouse', 'chimeric', 'humanized'), 'Six mouse loops', 'form the binding site', MOUSE.text], [onStop('human'), 'Six human loops', 'selected to fit the target', HUMAN_TEXT]]) {
      lab(on, { x: LP2.loops[0], y: LP2.loops[1], anchor: LP2.loops[2], name: nm, gloss: gl, fill, to: lpTo(loopPt) });
    }
    const tgtAt = [Cl[0] + HEAD.R * sm * 0.35, Cl[1] + HEAD.R * sm * 0.1];
    F.label(labs, { x: LP2.target[0], y: LP2.target[1], anchor: LP2.target[2], name: 'Target', fill: TARGET_TEXT, to: lpTo(tgtAt) });
    // the framework disc the label points at: one inside the loupe's window, nearest the label
    const spAt = [[sH2 * 1.78, -LNM + 1.35], [sH2 * 0.72, -LNM + 0.85], [-sH2 * 1.12, -LNM + 0.95]].map(([x, y]) => lpArm(x, y))
      .filter((P) => Math.hypot(P[0], P[1]) < LP.r - 10)
      .sort((a, b) => Math.hypot(...lpTo(a).map((v, i) => v - LP2.specks[i])) - Math.hypot(...lpTo(b).map((v, i) => v - LP2.specks[i])))[0] ?? lpArm(sH2 * 0.72, -LNM + 0.85);
    lab(onStop('humanized'), { x: LP2.specks[0], y: LP2.specks[1], anchor: LP2.specks[2], name: 'A few mouse amino acids', gloss: 'hold the loops in shape', fill: MOUSE.text, to: lpTo(spAt) });

    // ---------------------------------------------------------------- the example drug's name and the meters
    const panel = g(root, { style: 'pointer-events:none' });
    V.panel = panel;
    const [nx, ny] = G.name;
    // the name block steps back with the labels while a card is open (a ring round a patient's antibody crosses it)
    const nameG = g(panel, { class: 'hz-labels' });
    V.nameG = nameG;
    F.caps(nameG, nx, ny, 'Example of this kind', { fill: INK.type2 });
    V.nameBlocks = STOPS.map((st) => {
      const grp = g(nameG);
      const [a, b, c] = st.name;
      const by = ny + (compact ? 42 : 46);
      const t = F.text(grp, nx, by, [[a + '·'], [b], ['·' + c]], 'fk-read', { fill: INK.type });
      t.children[1].style.fontWeight = 700;
      const i0 = a.length + 1, i1 = i0 + b.length - 1;
      try {
        const x0 = t.getStartPositionOfChar(i0).x, x1 = t.getEndPositionOfChar(i1).x;
        el('line', { x1: fx(x0), y1: by + 7, x2: fx(x1), y2: by + 7, stroke: INK.type, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, grp);
      } catch { /* not laid out (hidden): no underline */ }
      const kw = { mouse: 'mouse', chimeric: 'chimeric', humanized: 'humanized', human: 'human' }[st.kind];
      F.text(grp, nx, by + 30, [[`-${b}-`, 'fk-name', INK.type], [` in a name: ${kw}`, 'fk-gloss', INK.type2]], 'fk-gloss');
      return grp;
    });
    const MX = G.meters;
    const mt = compact ? ['Binding', 'Typical reaction'] : L.name === 'tablet' ? ['Binding to the target', 'Typical reaction to this kind'] : ['Binding to the target', 'Typical immune reaction to this kind'];
    const m2 = MX.row ? [MX.x + 150, MX.y] : [MX.x, MX.y + 52];
    F.caps(panel, MX.x, MX.y, mt[0], { fill: INK.type2 });
    tier(panel, { x: MX.x, y: MX.y + 12, word: 'Strong', level: 3 });
    F.caps(panel, m2[0], m2[1], mt[1], { fill: INK.type2 });
    V.tiers = STOPS.map((st) => tier(panel, { x: m2[0], y: m2[1] + 12, word: st.react[1], level: st.react[0] }));
    F.note(panel, MX.x, (MX.row ? MX.y : m2[1]) + 52, 'Illustrative, not measured');
  }

  // ---------------------------------------------------------------- states
  const ADA_D = 1.5;   // how far a leaving antibody backs out, in its own reach
  function adaPose(A, st) {
    const on = !!A.on[st];
    return { on, x: on ? 0 : -A.v[0] * A.reach * ADA_D, y: on ? 0 : -A.v[1] * A.reach * ADA_D, o: on ? ADA_OP[st] : 0 };
  }
  function looks(st) {
    const S = STOPS[st];
    return { c3: S.c === M, c2: S.c === M, c1: S.c === M, v: S.v === M, loopsM: S.loops === M, loopsH: S.loops !== M, specks: !!S.specks };
  }
  /** set every part to the stop's look at once */
  function land() {
    if (!V) return;
    tl?.kill(); tl = null;
    const lk = looks(stop);
    for (const [key, nodes] of Object.entries(V.O)) F.setAlpha(nodes, lk[key] ? 1 : 0);
    for (const A of V.adas) { const P = adaPose(A, stop); gsap.set(A.w, { x: P.x, y: P.y }); F.setAlpha(A.w, P.o); }
    for (const l of V.labels) F.setAlpha(l.lb.grp, l.on(stop) ? 1 : 0);
    V.nameBlocks.forEach((n, i) => F.setAlpha(n, i === stop ? 1 : 0));
    V.tiers.forEach((n, i) => F.setAlpha(n, i === stop ? 1 : 0));
    F.setAlpha(V.panel, shown() ? 1 : 0);
  }
  // when each part recolours (s): the stem first, the arm ends last
  const WHEN = { c3: 0.05, c2: 0.17, c1: 0.29, v: 0.43, loopsM: 0.57, loopsH: 0.57, specks: 0.62 };
  const FOOT = { tip1: 'loopsM', VL1: 'v', VH1: 'v', VL2: 'v', CL1: 'c1', CL2: 'c1', CH2L: 'c2', CH2R: 'c2', CH3L: 'c3', CH3R: 'c3', fcEnd: 'c3', fcEndL: 'c3', fcEndR: 'c3' };
  function animate(from, to, reveal) {
    const a = looks(from), b = looks(to);
    const t = gsap.timeline({ onComplete: () => { if (tl === t) tl = null; names.sync(); } });
    for (const [key, nodes] of Object.entries(V.O)) if (a[key] !== b[key]) F.fade(t, nodes, b[key] ? 1 : 0, WHEN[key], 0.34);
    for (const A of V.adas) {
      const P = adaPose(A, to), Q = adaPose(A, from);
      if (P.on && !Q.on) {
        // back in along its arm once the parts have turned
        t.to(A.w, { x: 0, y: 0, duration: 0.9, ease: F.EASE.move }, 0.62);
        F.fade(t, A.w, P.o, 0.62, 0.45);
      } else if (!P.on && Q.on) {
        // its footing turned human: it backs out along its arm and leaves
        const at = WHEN[FOOT[A.at]] + 0.12;
        t.to(A.w, { x: P.x, y: P.y, duration: 0.8, ease: 'power2.in' }, at);
        F.fade(t, A.w, 0, at + 0.25, 0.5);
      } else if (P.on && P.o !== Q.o) F.fade(t, A.w, P.o, 0.62, 0.45);
    }
    for (const l of V.labels) { const x = l.on(from), y = l.on(to); if (x && !y) F.fade(t, l.lb.grp, 0, 0, 0.22); else if (!x && y) F.fade(t, l.lb.grp, 1, 0.78, 0.35); }
    V.nameBlocks.forEach((n, i) => { if (i === from && i !== to) F.fade(t, n, 0, 0.1, 0.22); if (i === to && i !== from) F.fade(t, n, 1, 0.34, 0.3); });
    V.tiers.forEach((n, i) => { if (i === from && i !== to) F.fade(t, n, 0, 0.1, 0.22); if (i === to && i !== from) F.fade(t, n, 1, 0.34, 0.3); });
    if (reveal) F.fade(t, V.panel, 1, 0, 0.45);
    return t;
  }

  function setStop(v) {
    v = clamp(Math.round(v), 0, 3);
    const reveal = !shown();
    revealed = true;
    if (v === stop && !reveal) return;
    const from = stop;
    stop = v;
    stopBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === v)));
    if (slider.value !== v) slider.set(v, { silent: true });
    syncCaption();
    names.hide();
    if (tl) { const t = tl; tl = null; t.progress(1); }
    if (!V) return;
    if (ctx.reducedMotion || !ctx.visible || document.hidden) { land(); names.sync(); }
    else tl = animate(from, v, reveal);
    if (from !== v) ctx.announce(`${STOPS[v].label}: for example ${STOPS[v].drug}. ${ctx.steps?.[v]?.text || ''}`);
  }

  return {
    destroy() { tl?.kill(); tl = null; names.hide(); },
  };
}
