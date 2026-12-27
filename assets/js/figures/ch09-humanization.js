// ch09-humanization · Figure 9.1 "From mouse to human, one part at a time", on the Focus kit (assets/js/focus/).
//
// One drug antibody stands upright as a Y, the end of one arm closed on its target, a round-headed protein on the
// cancer cell's surface. It never moves. Each part is a deep slate, hatched, where it is mouse protein and the guide's
// antibody ochre where it is human, so that the two are as far apart in grey as in colour, and at the last stop the drug
// looks like the patient's own antibodies beside it, ink outline and hinge (the kit's drug sign, dark at every stop) aside. Those
// antibodies, the same molecule at the same scale, hold only what is still mouse, each with the loops of one arm closed
// on the part it binds and clear ground round the rest: five at mouse (the free arm's tip and side, both sides of
// the stem and its end); two at chimeric (the free arm's variable region); one at humanized
// (the free arm's mouse loops); one paler at fully human (its loops are a shape new to the body).
// A loupe on open ground, tied to the bound end, shows the six loops that form the binding site as a cradle round the
// target's head: mouse slate until the fully human stop, where a new antibody's own loops, a different set that fits
// the same head, take their place.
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
// A name card hides only the labels it lies on: the example's name and the meters stand clear of it at every width. On the
// phone all but the stem's lie on the cell's wash, right of the loupe, so that the loupe, the drug and the patient's antibodies stay in sight;
// on the tablet those of the arms' parts and the hinge lie on the cell's edge, right over the arms, and that of a patient's antibody stands on the open ground beside it, where there is some, and not on its neighbours.
//
// The drug and the patient's antibodies are the kit's igg(), without its loops and hinge. Drawn here in the kit's grammar:
//   hinge()    the two heavy chains' strands side by side, tied by two bonds; dark umber on the drug
//   loopSet()  an arm's six binding loops, each a short looped finger (its eye shows in the loupe), in the outline its partner asks for
//   props()    the few mouse framework amino acids of a humanized arm, small ticks at the roots of its loops
//   cellEdge() the cancer cell's wash and bilayer along its curved edge
//   ringOn()   the ring of an open card where a circle would not do: along an antibody's limbs or the target's, along the cell's edge
//   tier()     a word meter: a name in caps, three steps, the level as a word
import * as F from '../focus/index.js';

const ID = 'ch09-humanization';
const { INK, ROLE, IG, MOL, I, el, g, fx, put, mix, T } = F;
const D2R = Math.PI / 180;
const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ the molecule
const FAB1 = -48, FAB2 = 48, FC = 180;          // compass angles of the drug's free arm, bound arm and stem
const ARM = 1.3 + 2 * IG.h;                      // hinge to an arm's end at k = 1, nm (igg's contract)
const ANG = ARM / 83.4;                          // nm per ångström of the traced antibody: its arm is 83.4 Å long
const HEAD = [-1.4, 97];                         // the middle of the target's head from the arm: across it, out along it, Å
const TARGET = 6.85;                             // that middle above the target's foot, nm (antigen()'s head)
/** a point of an arm on the stage: `out` Å along it from the hinge, `lat` Å across it toward its heavy chain (or, for no
 *  part of the drug, along the angle a, `lat` Å to its right) */
function armPt(H, s, part, lat, out, a = { fab1: FAB1, fab2: FAB2, fc: FC }[part]) {
  const k = s * ANG, v = vec(a), q = lat * (part === 'fab1' || part === 'fab2' ? heavySign(a, -a) : 1);
  return [H[0] + k * (v[0] * out - v[1] * q), H[1] + k * (v[1] * out + v[0] * q)];
}
// the light chain lies on the outside of each arm (the kit's rule)
function heavySign(a, other) { const vo = vec(other); return Math.cos(a * D2R) * vo[0] + Math.sin(a * D2R) * vo[1] > 0 ? 1 : -1; }

const M = 'mouse', HU = 'human';
const STOPS = [
  { id: 'mouse', label: 'Mouse', year: '1986', name: ['ibritum', 'o', 'mab'], drug: 'ibritumomab', kind: 'mouse', react: [3, 'High'], c: M, v: M, loops: M },
  { id: 'chimeric', label: 'Chimeric', year: '1994 (a\u00a0fragment)', name: ['ritu', 'xi', 'mab'], drug: 'rituximab', kind: 'chimeric', react: [2, 'Medium'], c: HU, v: M, loops: M },
  { id: 'humanized', label: 'Humanized', year: '1997', name: ['trastu', 'zu', 'mab'], drug: 'trastuzumab', kind: 'humanized', react: [1, 'Low'], c: HU, v: HU, loops: M, specks: true },
  { id: 'human', label: 'Fully human', year: '2002', name: ['daratum', 'u', 'mab'], drug: 'daratumumab', kind: 'human', react: [1, 'Low'], c: HU, v: HU, loops: HU },
];

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 740 }, tablet: { w: 600, h: 772 }, compact: { w: 328, h: 810 } };
// The patient's antibodies, per layout: the hinge, the compass angles of the arm that binds, the other arm and the stem,
// how far out each of the six loops that bind reaches (Å, in LOOPS' order), the part of the drug held (`foot`: it leaves
// when that part turns human) and the stops it stays for. The places come from a search over the traced outlines: the
// loops end on the drug's surface, and nothing else touches anything. card: where its name card stands, [the middle, the
// lower edge, characters to a line]; without one, as near its ring as there is room.
const ada = (id, foot, at, arm, other, stem, reach, card = null) => ({ id, foot, at, arm, other, stem, card, fit: grip(reach), on: { loops: [1, 1, 1, 1], v: [1, 1, 0, 0] }[foot] ?? [1, 0, 0, 0] });
// cell: the tilt of the surface under the target (compass degrees), and the cell's edge, from its far left end to its
// right: an arc of radius R through the target's foot, or points of a curve that passes it.
// Text places are [x, y, anchor]; lp: the loupe's labels, loopTo and propTo the loop and the amino acid they point at
// ([across, out], Å, on the rim that faces the label); the target is named beside it, or, with no place given, on its head in the loupe.
// stemTo: where on the stem the leader of what is human ends, mouseTo: where on the bound arm that of what is mouse does; from: where a leader starts, at the name, when the gloss is wider. blocks: the example's name and the meters, [x, y, w, h].
function geom(name) {
  if (name === 'compact') {
    return {
      s: 7.3, H: [168, 404], cell: { tilt: 24, pts: (foot) => [[196, -40], [197, 20], [199, 90], [203, 155], [211, 224], [225, 276], foot, [291, 322], [340, 335], [430, 346]] },
      cellCaps: [[266, 88, 'middle', 'Cancer'], [266, 104, 'middle', 'cell']],
      loupe: { c: [106, 151], r: 61, sm: 21.2 },
      lp: { loops: [48, 62, 'start'], loopTo: [22, 86], specks: [12, 24, 'start'], specksFrom: [16, 47], propTo: [20.2, 75] },
      drug: { mouse: [322, 395, 'end'], rest: [322, 412, 'end'], to: ['fab2'], mouseTo: [-19, 42], from: { mouse: [222, 390], rest: [245, 406] } }, human: [322, 548, 'end'], humanFrom: [220, 543], stemTo: [-23, 64],
      ada: { many: [9, 560, 'start', 'R'], two: [9, 560, 'start', 'W'], one: [9, 500, 'start', 'T'] },
      name: [16, 636], meters: { x: 16, y: 742, row: true }, blocks: [[12, 622, 262, 94], [12, 728, 304, 74]],
      adas: [
        ada('T', 'loops', [69.4, 295.1], 142, 232.7, 2.5, [86, 82, 94, 96, 93, 87]),
        ada('W', 'v', [56.4, 421.3], 51.1, 328.3, 215.7, [91.3, 87.3, 84.3, 84.3, 83.3, 83.3]),
        ada('C', 'c2', [255.5, 474.8], 299.3, 61.4, 155.2, [82.2, 84.2, 82.2, 87.2, 89.2, 93.2]),
        ada('R', 'c2', [87.6, 490.3], 54.3, 126, 244.2, [93.8, 88.8, 83.8, 83.8, 82.8, 81.8]),
        ada('B', 'c3', [201, 536.1], 338.8, 214.9, 119.4, [94.9, 90.4, 86.9, 87.4, 90.4, 95.4]),
      ],
    };
  }
  if (name === 'tablet') {
    return {
      s: 11, H: [322, 360], cell: { tilt: 22, R: 380 }, cardAt: [412, 176, 1],
      cellCaps: [[424, 84, 'middle', 'Cancer cell']],
      loupe: { c: [508, 334], r: 76, sm: 25 },
      lp: { loops: [592, 433, 'end'], loopTo: [-22, 85], specks: [556, 433, 'end'], specksFrom: [501, 418], propTo: [-17, 69.6], loops2: [592, 480, 'end'], loops2From: [585, 465] },
      drug: { mouse: [322, 222, 'middle'], rest: [322, 222, 'middle'], to: ['fab1', 'fab2'] }, human: [392, 566, 'start'], stemTo: [-23, 64],
      ada: { many: [16, 48, 'start', 'T'], one: [16, 48, 'start', 'T'] },
      name: [24, 660], meters: { x: 330, y: 646 }, blocks: [[20, 646, 256, 96], [326, 632, 262, 124]],
      adas: [
        ada('T', 'loops', [176.7, 192.2], 144, 60.3, 282.7, [89.3, 95.3, 96.3, 95.3, 82.3, 90.3], [118, 112, 36]),
        ada('W', 'v', [131.1, 353.7], 70.7, 348.2, 235.3, [99.9, 92.9, 88.9, 84.9, 81.9, 82.9]),
        ada('C', 'c2', [437.6, 502.4], 308.4, 183.8, 86.3, [93.7, 87.7, 87.7, 83.7, 84.7, 85.7]),
        ada('R', 'c2', [184.2, 453.9], 69.1, 151.3, 264.3, [90.2, 87.2, 86.2, 83.2, 85.2, 84.2], [89, 642.5, 25]),
        ada('B', 'c3', [296.8, 561.4], 9.6, 249, 113.6, [88.7, 83.7, 84.7, 82.7, 86.7, 92.7], [89, 642.5, 25]),
      ],
    };
  }
  return {
    s: 15.6, H: [538, 382], cell: { tilt: 22, R: 620 },
    cellCaps: [[900, 84, 'middle', 'Cancer cell']],
    loupe: { c: [1000, 350], r: 118, sm: 34 },
    lp: { target: [656, 196, 'end'], loops: [1134, 498, 'end'], loopTo: [-22, 85], specks: [962, 498, 'end'], specksFrom: [958, 482], propTo: [-17, 69.6] },
    drug: { mouse: [538, 212, 'middle'], rest: [538, 212, 'middle'], to: ['fab1', 'fab2'] }, human: [660, 532, 'start'], stemTo: [-29, 40],
    ada: { many: [24, 40, 'start', 'T'], one: [24, 40, 'start', 'T'], oneFrom: [174, 84] },
    name: [24, 648], meters: { x: 838, y: 628 }, blocks: [[20, 634, 262, 96], [834, 614, 300, 118]],
    adas: [
      ada('T', 'loops', [336.8, 143.6], 147.2, 48.6, 276.7, [88.9, 93.9, 94.9, 93.9, 81.9, 81.9]),
      ada('W', 'v', [273.6, 385], 65.8, 338.8, 225.4, [97.2, 91.2, 87.2, 84.2, 82.2, 82.2]),
      ada('C', 'c2', [725.2, 537.1], 299.5, 27.2, 151.7, [82.5, 83.5, 83.5, 88.5, 90.5, 93.5]),
      ada('R', 'c2', [359.1, 563.1], 58.7, 170.4, 283.4, [92.8, 88.8, 86.8, 84.8, 85.8, 86.8]),
      ada('B', 'c3', [581.6, 663.2], 348.7, 259.3, 95, [93.8, 86.8, 82.8, 81.8, 82.8, 85.8]),
    ],
  };
}

// ------------------------------------------------------------------ the mouse look
// The kit draws a mouse domain in a slate deeper than any human part, and hatched; the loops drawn here take the deepest of it.
const MM = MOL.mouse, MOUSE_TEXT = F.tone('mouse').text;
const MOUSE_LOOP = T(mix(MM.core, MM.deep, 0.2), mix(MM.core, INK.pen, 0.42), mix(MM.core, INK.pen, 0.7), MM.base);
const PROP_TONE = mix(MM.deep, MM.core, 0.25);   // a step lighter than the loops they prop
const HUMAN_TEXT = ROLE.drug.text, AB_TEXT = ROLE.ab.text, TARGET_TEXT = ROLE.antigen.text, CANCER_TEXT = F.tone('cancer').text;
// what of the drug is protein that can be mouse (the sugar on the stem is not protein)
const isMouse = (d) => d.name !== 'sugar';

// ------------------------------------------------------------------ the binding loops
// Six loops at an arm's end, L2 L1 L3 of the light chain, then H3 H1 H2 of the heavy: [across the arm at the root, at the
// tip, how far out the tip is, width, in front] in ångströms of the traced antibody (the domains end at 76 to 82). The
// outline of the six is the shape they fit: `mouse` and `human`, two different sets, a cradle for the target's head;
// grip(), the set of a patient's antibody, each loop as long as its way to the drug.
const LOOPS = {
  mouse: [[-19.2, -17.0, 94.8, 8.6], [-12.0, -11.4, 88.4, 8.8, 1], [-4.6, -4.4, 84, 8.4], [3.6, 3.8, 83.6, 9, 1], [11.6, 11.0, 88.8, 8.2], [19.0, 16.6, 94.6, 9, 1]],
  human: [[-19.4, -17.4, 91.5, 9.4, 1], [-11.8, -11.6, 89.6, 7.8], [-4.6, -3.8, 83.9, 9.4, 1], [4.4, 5.0, 84.6, 8], [12.0, 11.4, 89.2, 9.2, 1], [19.6, 16.8, 95.4, 8.2]],
};
const grip = (reach) => [[-19, 8.8], [-11.8, 8.8, 1], [-4.4, 8.4], [3.8, 9, 1], [11.6, 8.2], [18.8, 9, 1]].map(([a, w, front], i) => [a, a * 1.05, reach[i], w, front]);
const ROOT = 72;   // where a loop leaves its domain, under the domain's end
/** a loop's middle line, u from its root to its tip: it leans over as it goes */
const along = ([a0, a1, out], u) => [a0 + (a1 - a0) * (0.3 * u + 0.7 * u * u), ROOT + (out - ROOT) * u];
/** one loop: its outline and the eye its chain turns round, as closed chains in the arm's frame (y up it is -out) */
function loopShape(q, sH) {
  const w = q[3], r = w / 2, len = Math.hypot(q[1] - q[0], q[2] - ROOT), end = 1 - r / len, turn = (P) => { const Q = P.map(([x, y]) => [x * sH, -y]); return I.spline(I.polyArea(Q) < 0 ? Q.reverse() : Q, true, 0.5); };
  const dir = (u) => { const a = along(q, u), b = along(q, u + 0.02), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]]; };
  const L = [], R = [], eL = [], eR = [], from = Math.max(0.28, end - 8.7 / len), h = w * 0.13;
  [0.8, 0.8, 0.92, 1].forEach((f, i) => { const [c, d] = dir((end * i) / 3); L.push([c[0] - d[1] * r * f, c[1] + d[0] * r * f]); R.unshift([c[0] + d[1] * r * f, c[1] - d[0] * r * f]); });
  [0.5, 1, 1.15, 0.8].forEach((f, i) => { const c = along(q, from + ((end - from) * i) / 3); eL.push([c[0] - h * f, c[1]]); eR.unshift([c[0] + h * f, c[1]]); });
  const [c, d] = dir(end), th = Math.atan2(d[1], d[0]), tip = along(q, end + 0.02);
  return { body: turn([...L, ...[50, 0, -50].map((a) => [c[0] + Math.cos(th + a * D2R) * r, c[1] + Math.sin(th + a * D2R) * r]), ...R]), eye: turn([...eL, [tip[0], tip[1] + h], ...eR]) };
}
/**
 * Small modelled parts of an arm in the kit's hand (wash, half tone, contour), one row behind another, as one drawing.
 * rows: [{ key, make() → { bodies, eyes } }], each lit from the page's upper left whatever way the arm points.
 */
function modelled(p, rows, { at, s, ang, tone, emph }) {
  const k = s * ANG, rb = ((Math.round(ang / 5) * 5) % 360 + 360) % 360, c = F.quiet(tone, emph), ink = F.inkAt(emph), light = I.lightIn(rb), sw = k >= 2.4 ? 1.4 : 1.1, inner = mix(c.core, ink, 0.35);
  let svg = '';
  rows.forEach(({ key, make }, i) => {
    const front = i === rows.length - 1;
    const G = I.memo(`hz/${key}/${rb}/${k.toFixed(2)}`, () => {
      const { bodies, eyes = [] } = make(), hv = bodies.map((b) => I.halve(b)), out = I.swell(sw / k, light, 0.7, 1.4), inn = I.swell((sw * 0.45) / k, light, 0.55, 1.2);
      return { d: I.chainsD(bodies, 2), halo: I.chainsD(hv.map((b) => I.offset(b, out)), 2), ring: hv.map((b) => I.toD(b, 2) + I.toD(I.offset(b, (x, y) => -inn(x, y)), 2)).join(''), shade: I.halfTone(bodies, light, 2.6), eyes: I.chainsD(eyes, 2) };
    });
    svg += `<path d="${G.halo}" fill="${ink}"/><path d="${G.d}" fill="${front ? c.base : mix(c.base, c.deep, 0.42)}"/><path d="${G.shade}" fill="${mix(c.base, c.deep, front ? 0.75 : 1)}" fill-rule="evenodd"/>`
      + (G.eyes && k > 2.2 ? `<path d="${G.eyes}" fill="${inner}"/>` : '') + `<path d="${G.ring}" fill="${inner}" fill-rule="evenodd"/>`;
  });
  return put(p, svg, { transform: `translate(${fx(at[0])},${fx(at[1])}) rotate(${fx(ang)}) scale(${k.toFixed(4)})` });
}
/** the six loops of an arm that points along ang, its heavy chain on the side sH; draw them before the arm: its domains cover their roots */
function loopSet(p, set, { sH, eyes = true, ...o }) {
  return modelled(p, [0, 1].map((row) => ({ key: `${set.join('|')}/${sH}/${row}/${eyes}`, make: () => { const q = set.filter((l) => (l[4] || 0) === row).map((l) => loopShape(l, sH)); return { bodies: q.map((l) => l.body), eyes: eyes ? q.map((l) => l.eye) : [] }; } })), o);
}
// the framework amino acids kept from the mouse: [across, out, lean], each a tick PROP Å long and wide, just inside its
// domain's rim where the loops take root; two on the light chain, three on the heavy
const PROPS = [[-16.2, 71.8, 8], [-8.4, 72.3, -9], [5.6, 71.4, 10], [12.2, 73.2, -5], [18.8, 75.2, 12]], PROP = [6, 3];
function props(p, { at, s, ang, sH }) {
  const k = s * ANG, [len, w] = PROP, h = (len - w) / 2;
  const d = PROPS.map(([a, out, lean]) => { const c = Math.cos(lean * D2R) * h, n = Math.sin(lean * D2R) * h; return `M${fx((a - n) * sH)},${fx(-out + c)}L${fx((a + n) * sH)},${fx(-out - c)}`; }).join('');
  const line = (stroke, sw) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>`;
  return put(p, line(INK.pen, w + (k > 2.2 ? 2.2 : 1.5) / k) + line(PROP_TONE, w), { transform: `translate(${fx(at[0])},${fx(at[1])}) rotate(${fx(ang)}) scale(${k.toFixed(4)})` });
}

// ------------------------------------------------------------------ the hinge
/**
 * The hinge of an antibody whose arms point along arms = [a, b] and its stem along fc: each heavy chain's own strand from
 * its CH1 to its CH2, the two side by side down the middle, tied by the two disulfide bonds. Drawn before the domains: they cover the
 * strands' ends.
 */
const LANE = 4.7, STRAND = 4.3, BOND = [2.1, 6.4];   // half the way between the strands, their width; a bond's width and half its length (Å)
function hinge(p, { at, s, arms, fc, tone = MOL.heavy, emph }) {
  const k = s * ANG, c = F.quiet(tone, emph), ink = F.inkAt(emph), u = vec(fc), n = [-u[1], u[0]], P = (lat, out) => [u[0] * out + n[0] * lat, u[1] * out + n[1] * lat];
  const foot = arms.map((a, i) => { const v = vec(a), q = 9 * heavySign(a, arms[1 - i]); return [v[0] * 24.5 - v[1] * q, v[1] * 24.5 + v[0] * q]; });   // where each arm's CH1 lets its chain go
  const side = foot.map(([x, y]) => x * n[0] + y * n[1]), sd = side[0] < side[1] ? [-1, 1] : [1, -1];
  const run = foot.map((q, i) => I.toD(I.spline([[q[0] * 1.3, q[1] * 1.3], q, P(sd[i] * (LANE + 0.7), -10), P(sd[i] * LANE, -4), P(sd[i] * LANE, 4), P(sd[i] * (LANE + 0.7), 10), P(sd[i] * 8.5, 18.5), P(sd[i] * 10, 26)], false, 0.5), 2)).join('');
  const bond = [-3.7, 3.7].map((o) => { const [a, b] = [P(-BOND[1], o), P(BOND[1], o)]; return `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}`; }).join('');
  const w = Math.max(STRAND, 2.6 / k), bw = Math.max(BOND[0], 1.6 / k), line = (d, stroke, sw, cap = 'butt') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
  return put(p, line(run, ink, w + 2.1 / k) + line(run, c.base, w) + line(bond, ink, bw + 1.8 / k, 'round') + line(bond, mix(INK.paper, c.base, tone === MOL.drugbond ? 0.06 : 0.3), bw, 'round'), { transform: `translate(${fx(at[0])},${fx(at[1])}) scale(${k.toFixed(4)})` });
}

// the traced domains of each arm, back to front
const DOMAINS = { fab1: ['CH1', 'VL', 'CL', 'VH'], fab2: ['CL', 'VH', 'CH1', 'VL'] };
/**
 * The drug: the kit's drug IgG at k = 1, hinge at `at`, drawn part by part, each part's human protein with its mouse
 * protein over it. The mouse parts and loop sets are collected in O by when they turn: c3 (CH3), c2 (CH2), c1 (CH1, CL),
 * v (VH, VL), loopsM, loopsH, specks. The hinge is the drug's sign and keeps its dark at every stop. lens: [x, y, r] of the
 * loupe, where the bound arm's end is drawn alone. cardAt: the place, as a small circle, that the cards of its arms' parts and
 * its hinge stand off (null: the part itself); toRoot: a point of the drawing on the stage.
 */
function drawDrug(p, { at, s, O, reg, lens = null, cardAt = null, toRoot = (q) => q }) {
  const o = { at, s, k: 1, fab1: FAB1, fab2: FAB2, fc: FC, variant: 'drug', labels: false, loops: false, hinge: false };
  const human = (q, only) => F.igg(q, { ...o, only }), mouse = (q, only, key) => { const w = g(q); F.igg(w, { ...o, only, origin: isMouse }); O[key].push(w); };
  // a part's card and its ring: round the part, or (in the loupe, where a circle would run over the target) a band along the row
  const partOf = (kind, { ang, sH }) => {
    const [lat, out, r] = PART_AT[kind], k = s * ANG, on = (a, o) => toRoot(armPt(at, s, null, a * sH, o, ang)), circle = [...on(lat, out), r * k + 3];
    const row = lens && { loops: [LOOPS.mouse.map(([, a, tip]) => [a, tip - 6.5]), 7], specks: [PROPS, 5] }[kind];
    return [() => cardAt || circle, { ...(row ? { limbs: row[0].slice(1).map((q, i) => ({ from: on(...row[0][i]), to: on(...q), r: row[1] * k + 2 })) } : { circle }), lens, far: FAR }];
  };
  const both = (kind, only, key, frame) => { const q = g(p); human(q, only); mouse(q, only, key); reg(q, kind, ...partOf(kind, frame)); };
  const arms = [['fab1', FAB1, FAB2], ['fab2', FAB2, FAB1]].slice(lens ? 1 : 0).map(([part, ang, other]) => ({ part, frame: { at, s, ang, sH: heavySign(ang, other) } }));
  if (!lens) hinge(p, { at, s, arms: [FAB1, FAB2], fc: FC, tone: MOL.drugbond });
  for (const { frame } of arms) {
    const q = g(p);
    O.loopsH.push(loopSet(q, LOOPS.human, { ...frame, tone: MOL.cdr }));
    O.loopsM.push(loopSet(q, LOOPS.mouse, { ...frame, tone: MOUSE_LOOP }));
    reg(q, 'loops', ...partOf('loops', frame));
  }
  for (const { part, frame } of arms) for (const name of DOMAINS[part]) if (!lens || name[0] === 'V') both(name.toLowerCase(), (d) => d.part === part && d.name === name, name[0] === 'V' ? 'v' : 'c1', frame);
  if (!lens) {
    const fc = g(p);
    human(fc, (d) => d.part === 'fc');
    mouse(fc, (d) => d.name === 'CH3', 'c3');
    mouse(fc, (d) => d.name === 'CH2' || d.name === 'sugar', 'c2');
    reg(fc, 'fc');
    const mid = g(p), r = 13 * s * ANG;   // what answers for the hinge, over the domains round it
    el('circle', { cx: fx(at[0]), cy: fx(at[1]), r: fx(r), fill: 'transparent' }, mid);
    reg(mid, 'hinge', () => cardAt, { circle: [at[0], at[1], r + 4], far: FAR });   // (its card stands over the cleft, and the leader comes down between the arms)
  }
  for (const { frame } of arms) { const q = props(p, frame); O.specks.push(q); reg(q, 'specks', ...partOf('specks', frame)); }
}

/**
 * One of the patient's antibodies, the same molecule at the same scale, into its group w; `fit`: the loops of the arm that
 * binds. → the group that answers for it, its two arms and its stem as three unpainted slabs (its name's hit area is fitted
 * to those, not to every part of the drawing)
 */
function drawADA(w, { at, arm, other, stem, fit, s }) {
  hinge(w, { at, s, arms: [arm, other], fc: stem, emph: ADA_EMPH });
  loopSet(w, fit, { at, s, ang: arm, sH: heavySign(arm, other), tone: ADA_LOOP, emph: ADA_EMPH, eyes: false });
  F.igg(w, { at, s, k: 1, fab1: arm, fab2: other, fc: stem, variant: 'antibody', labels: false, hinge: false, emph: ADA_EMPH, tones: (d) => (d.name === 'loop' ? ADA_LOOP : null), only: (d) => d.name !== 'loop' || d.part === 'fab2' });
  const hit = g(w), k = s * ANG;
  for (const a of [arm, other, stem]) el('rect', { x: -23 * k, y: -86 * k, width: 46 * k, height: 80 * k, fill: 'transparent', transform: `translate(${fx(at[0])},${fx(at[1])}) rotate(${fx(a)})` }, hit);
  return hit;
}
const ADA_EMPH = 0.34;                    // between the kit's context and its faint: a crowd round the subject
const ADA_LOOP = T(mix(MOL.cdr.base, MOL.light.base, 0.45), mix(MOL.cdr.deep, MOL.heavy.base, 0.45), MOL.cdr.core);
const ADA_OP = [1, 1, 1, 0.74];           // the last binds only "now and then"

// a patient's antibody as three rounded bars from its hinge: how far each runs before its round end, half its width, and how
// far on under the drug, past the loops that hold it, the bar of the arm that binds goes (Å)
const BARS = [['arm', 55, 28, 24], ['other', 65, 28, 0], ['stem', 51, 36, 0]];
// (the free arm's has a little more air where the stage is wide; on the phone it stands close to the frame)
const limbsOf = (A, s) => BARS.map(([key, len, half, on]) => {
  const v = vec(A[key]), k = s * ANG, air = key === 'other' && s > 9 ? 1.5 : 0, end = (d) => [A.at[0] + v[0] * d * k, A.at[1] + v[1] * d * k];
  return { from: A.at, seen: end(len + air), to: end(len + on + air), r: (half + air) * k };
});
/** the room the bars take in sight, as the circle its card stands off → [x, y, r] */
function ringOf(A, s) {
  const P = limbsOf(A, s).flatMap(({ seen: q, r }) => [[q[0] - r, q[1] - r], [q[0] + r, q[1] + r]]);
  const [x0, y0] = [0, 1].map((i) => Math.min(...P.map((q) => q[i]))), [x1, y1] = [0, 1].map((i) => Math.max(...P.map((q) => q[i])));
  return [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2 - 8];
}
/** the target as such bars: its stalk through the membrane, its body, its head; `air` px clear of them */
function targetLimbs(C, s, tilt, air) {
  const v = vec(tilt), at = ([up, right]) => [C[0] + (v[0] * up - v[1] * right) * s, C[1] + (v[1] * up + v[0] * right) * s];
  return TARGET_BARS.map(([a, b, r]) => ({ from: at(a), to: at(b), r: r * s + air }));
}
// [up toward the cell from the head's middle, to the right of that way] of a bar's two ends, and half its width, nm
const TARGET_BARS = [[[10.6, 0.1], [5.2, 0], 0.32], [[4.1, -0.45], [3.2, -0.05], 1.08], [[3.2, 0.1], [2.2, 0.4], 1.28], [[0.05, 0], [0, 0], 1.5]];
/**
 * The open card's own ring, where the kit's circle or box would not do. on: { limbs: [{ from, to, r }] }, a line that follows
 * the bars of an antibody (its limbs reach between its neighbours, and a circle round them would cut across the drug and the
 * next antibody) or of the target; under: a layer below the drug for that line, so that the whole of a patient's antibody is
 * inside it, loops and all, and the drug lies over its end; { circle: [x, y, r] }, the part's true ring where the card stands off another place;
 * { edge: points }, a line along the cancer cell's outer face, which has no far side here. lens: [x, y, r], the loupe that
 * holds the part and cuts the line with it. The card's leader goes to the nearest point of the line, or to the lens's rim; a
 * card that stands more than `far` px off has none.
 */
const FAR = 200;   // for a card whose place was chosen with open ground between it and its part
function ringOn(root, { limbs, circle, edge, under = null, lens = null, far = 70 }) {
  const layer = root.querySelector('.fk-card'), ring = layer?.firstElementChild, plate = layer?.querySelector('.fk-card-plate');
  if (!ring || !plate || ring === plate) return;
  const W = 1.5, line = g(under || layer), near = [];   // near: points of the ring's middle line, and how far out it stands
  if (circle) { const [cx, cy, r] = circle; el('circle', { cx: fx(cx), cy: fx(cy), r: fx(r), fill: 'none', stroke: INK.type, 'stroke-width': W }, line); near.push([circle, r]); } else if (edge) {
    el('path', { d: F.polyD(edge), fill: 'none', stroke: INK.type, 'stroke-width': W }, line); edge.forEach((q) => near.push([q, 0]));
  } else {
    const id = F.uid(root, 'hz'), bars = (stroke, more) => limbs.map(({ from, to, r }) => `<path d="${F.polyD([from, to])}" fill="none" stroke="${stroke}" stroke-width="${fx(2 * r + more)}" stroke-linecap="round"/>`).join('');
    const { x, y, width, height } = root.viewBox.baseVal, box = `x="${x}" y="${y}" width="${width}" height="${height}"`;
    line.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/>${bars('#000', 0)}</mask><g mask="url(#${id})">${bars(INK.type, 2 * W)}</g>`;
    for (const { from: a, to, seen: b = to, r } of limbs) for (let i = 0; i <= 12; i++) near.push([[a[0] + ((b[0] - a[0]) * i) / 12, a[1] + ((b[1] - a[1]) * i) / 12], r]);
  }
  if (lens) { const cut = el('clipPath', { id: F.uid(root, 'hz') }); el('circle', { cx: lens[0], cy: lens[1], r: lens[2] - 1 }, cut); line.prepend(cut); const drawn = g(line, { 'clip-path': `url(#${cut.id})` }); drawn.append(...[...line.children].filter((n) => n !== cut && n !== drawn)); }
  if (under) ring.remove(); else ring.replaceWith(line);
  layer.querySelector(':scope > .fk-lead')?.remove();
  const [x, y, w, h] = plateBox(plate);
  const best = (lens ? [[lens, lens[2]]] : near).map(([q, r]) => {
    // (from the plate's edge, a little in from its corners)
    const over = q[1] < y || q[1] > y + h, from = over ? [clamp(q[0], x + 6, x + w - 6), clamp(q[1], y, y + h)] : [clamp(q[0], x, x + w), clamp(q[1], y + 6, y + h - 6)], l = Math.hypot(from[0] - q[0], from[1] - q[1]) || 1;
    return { d: l - r, from, to: [q[0] + ((from[0] - q[0]) / l) * r, q[1] + ((from[1] - q[1]) / l) * r] };
  }).reduce((m, q) => (q.d < m.d ? q : m));
  if (best.d > 4 && best.d < far) F.leader(layer, [best.from, best.to], { dot: false });
}
const plateBox = (plate) => ['x', 'y', 'width', 'height'].map((key) => +plate.getAttribute(key));
/** does a leader (its path) run under the plate */
function runsUnder(path, [x, y, w, h]) {
  const P = path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
  for (let i = 0; i + 3 < P.length; i += 2) for (let u = 0; u <= 1; u += 0.05) { const X = P[i] + (P[i + 2] - P[i]) * u, Y = P[i + 1] + (P[i + 3] - P[i + 1]) * u; if (X > x && X < x + w && Y > y && Y < y + h) return true; }
  return false;
}
// the parts of an arm: the middle of each and the radius of its ring, [across, out, r] (Å)
const PART_AT = { vh: [9.7, 64, 21], vl: [-9.9, 62.8, 21], ch1: [8.1, 32.9, 23], cl: [-6.9, 30.8, 23], loops: [0, 85, 26], specks: [0, 73, 20] };

/** the target, its head's middle at C, standing at `tilt` on the cell above; → where its foot is */
const footOf = (C, s, tilt) => { const v = vec(tilt); return [C[0] + v[0] * TARGET * s, C[1] + v[1] * TARGET * s]; };
function drawTarget(p, C, s, tilt) {
  // (its pieces lean one by one inside an upright group, so that the frame round its name fits it closely)
  const foot = footOf(C, s, tilt), grp = g(p), transform = `translate(${fx(foot[0])},${fx(foot[1])}) rotate(${tilt})`;
  const A = F.antigen(grp, { x: 0, y: 0, s, dir: 1, labels: false });
  for (const piece of [A.stalk, A.head, A.knob]) { const w = g(A.grp, { transform }); w.append(piece); }
  return grp;
}

/** the cancer cell's edge: its wash and its bilayer, a plain ribbon, the outer face through `foot` */
function cellEdge(p, L, { foot, s, cell }) {
  const grp = g(p), th = F.SYN.th * s;
  let face;
  if (cell.R) {
    const v = vec(cell.tilt), c = [foot[0] + v[0] * cell.R, foot[1] + v[1] * cell.R], a0 = Math.acos(clamp((L.x1 + 30 - c[0]) / cell.R, -1, 1)) / D2R;
    const n = 90; face = Array.from({ length: n + 1 }, (_, i) => F.polar(c[0], c[1], cell.R, 196 + ((a0 - 196) * i) / n));
  } else face = F.spline(cell.pts(foot), 80).pts;
  // the middle of the bilayer, half its thickness inside the outer face; → { grp, rim: a line just outside that face }
  const off = (d) => face.map((q, i) => { const a = face[Math.max(0, i - 1)], b = face[Math.min(face.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + ((b[1] - a[1]) / l) * d, q[1] - ((b[0] - a[0]) / l) * d]; });
  const mid = off(th / 2);
  el('path', { d: `${F.polyD(mid)}L${fx(mid[mid.length - 1][0])},-30L${fx(mid[0][0])},-30Z`, fill: F.tone('cancer', 'context').wash, class: 'fk-ground' }, grp);
  F.membranePath(grp, mid, th, F.membraneTone('cancer', 'context'), { level: 'bands' });
  return { grp, rim: off(-6) };
}

/** a word meter: three steps filled to `level`, the level's word. → group */
function tier(p, { x, y, word, level, of = 3 }) {
  const grp = g(p);
  const tw = 22, th = 9, gap = 4;
  for (let i = 0; i < of; i++) {
    el('rect', { x: x + i * (tw + gap), y, width: tw, height: th, rx: 2, fill: i < level ? INK.type2 : 'none', stroke: i < level ? INK.type2 : INK.lead, 'stroke-width': 1 }, grp);
  }
  F.text(grp, x + of * (tw + gap) + 8, y + th, word, 'fk-name', { fill: INK.type });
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
// characters to a line of a card, where the kit's own measure is too wide: on the phone a card stands beside the loupe,
// elsewhere that of an arm's part or the hinge between the arms or, wide and low, over the cell's edge (tablet)
const narrow = (kind, name) => (name === 'compact' ? ({ cell: 17, ada: 21, fc: 30 })[kind] ?? 22 : ['hinge', 'vh', 'vl', 'ch1', 'cl', 'loops', 'specks'].includes(kind) ? (name === 'tablet' ? 35 : 22) : null);
const FILL = { specks: MOUSE_TEXT, target: TARGET_TEXT, ada: AB_TEXT, cell: CANCER_TEXT };
// a part's name takes the mouse slate or the human sand, as it is drawn at this stop
const fillOf = (key, st) => (['v', 'c', 'loops'].includes(key) ? (st[key] === M ? MOUSE_TEXT : HUMAN_TEXT) : FILL[key] || INK.type);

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
[data-figure="${ID}"] .hz-cut { opacity: 0 !important; }
/* the wide stage's glosses a step up, so they hold their own beside the big drawing */
[data-figure="${ID}"] svg.hz-wide .fk-gloss { font-size: 14px; }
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
  let stop = 0, revealed = false, tl = null, V = null, crowd = null;   // crowd: the patient's antibodies still to be drawn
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
  // every card keeps off the example's name and the meters; all but the cell's off the drug and its target too, one about
  // a part of the drug or its target off the loupe, and the target's off the patient's antibodies beside it
  const keepOut = (rec) => {
    if (!V) return [];
    const { H, s, cell, blocks, loupe: { c, r } } = V.G, k = s * ANG, C = armPt(H, s, 'fab2', ...HEAD), foot = footOf(C, s, cell.tilt), q = rec.kind === 'target' ? 0.85 * r : r;   // (the target's card may stand at the lens's corner)
    const base = blocks.filter(() => shown());
    if (rec.kind === 'cell') return base;
    return [
      ...base, [H[0] - 92 * k, H[1] - 87 * k, 184 * k, 172 * k], rec.kind !== 'ada' && [c[0] - q, c[1] - q, 2 * q, 2 * q],
      rec.kind === 'target' && [0, foot[1] - 110, H[0] - 50 * k, H[1] - foot[1] + 110],
      [C[0] - 1.8 * s, foot[1] - (rec.kind === 'target' ? 3.6 : 0) * s, foot[0] - C[0] + 4.6 * s, C[1] - foot[1] + (rec.kind === 'target' ? 5.4 : 1.8) * s],
    ];
  };
  const names = F.namer(ctx, { keepOut, onChange: (rec) => {
    if (!V) return;
    V.under.replaceChildren();
    if (rec?.ringed) ringOn(V.root, rec.ringed);
    if (V.targetName) F.setAlpha(V.targetName.grp, rec?.kind === 'target' ? 0 : 1);   // (the ring round the target would cut its name, and the card says it)
    // one frame round the target: the loupe's source ring steps back; and so do the loupe's two lines, there and where a card lies on them
    const own = rec?.kind === 'target';
    F.setAlpha(V.lens.ring, own ? 0.25 : 1); F.setAlpha(V.lens.tangents, own || (rec && rec.kind !== 'cell' && V.L.name === 'compact') ? 0.35 : 1);
    // the kit clears the labels a card lies on; so go those whose leader runs under it, and one that its own leader crosses
    const card = rec && V.root.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), box = plate && plateBox(plate), lead = card?.querySelector('path.fk-lead');
    for (const { lb } of V.labels) { const B = lb.box; lb.grp.classList.toggle('hz-cut', !!box && ((lb.leaders || []).some((q) => runsUnder(q.path, box)) || (!!lead && !!B && runsUnder(lead, [B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0])))); }
  } });
  ctx.onVisible((on) => { if (on) crowd?.flush(); });
  // one handle for the figure's lifetime: whatever timeline is current lands when the figure leaves the screen
  ctx.track({ pause() { if (tl) { const t = tl; tl = null; t.progress(1); } }, resume() {}, stop() { tl?.kill(); tl = null; } });

  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number || '9.1'}: a drug antibody bound to its target, its mouse parts replaced by human ones stop by stop` },
    draw: (root, L) => draw(root, L),
    onLayout: () => names.hide(),   // (draw() lands on the current stop, and the stage syncs the names after it)
  });
  syncCaption();
  slider.input.disabled = false;
  stopBtns.forEach((b) => { b.disabled = false; });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    tl?.kill(); tl = null;
    crowd?.cancel(); crowd = null;
    const G = geom(L.name);
    const { s, H } = G;
    const compact = L.name === 'compact';
    // where the cards stand: on the phone all but the stem's and the cell's over the cell's wash, their lower edge above the
    // target's stalk; elsewhere those of the arms' parts and the hinge right over the arms: on the tablet over the cell's edge,
    // clear of the patient's antibody, on the wide stage in the cleft
    const overCell = compact ? [246, 280, 1] : null, cardAt = overCell || G.cardAt || [H[0] - 7, H[1] - 87 * s * ANG + 14, 1];
    root.classList.toggle('hz-wide', L.name === 'desktop');
    const O = { c3: [], c2: [], c1: [], v: [], loopsM: [], loopsH: [], specks: [] };
    V = { root, G, L, O, adas: [], labels: [], tiers: [] };
    const reg = (node, kind, at, ringed = null, chars = narrow(kind, L.name)) => {
      if (!node) return;
      node.setAttribute('data-hit', kind);
      names.add(node, { kind, fill: () => fillOf(NAMES[kind](STOPS[stop])[2], STOPS[stop]), name: () => NAMES[kind](STOPS[stop])[0], gloss: () => { const t = NAMES[kind](STOPS[stop])[1]; return chars ? F.wrap(t, chars) : t; }, pad: 6, ringed, ...(at && { at }) });
    };

    // the geometry: the middle of the target's head, just past the bound arm's end, and the cell it stands on
    const C = armPt(H, s, 'fab2', ...HEAD), tilt = G.cell.tilt;
    const ground = g(root);
    const edge = cellEdge(ground, L, { foot: footOf(C, s, tilt), s, cell: G.cell }), [cx, cy] = G.cellCaps[0];
    reg(edge.grp, 'cell', () => [cx, cy, 26], { edge: edge.rim });
    // the loupe on the bound end: its middle, between the arm's end and the target's head, at sm px per nm
    const LP = G.loupe, sm = LP.sm, k = sm / s, Z = armPt(H, s, 'fab2', 0, 86.5);
    const lp = F.loupe(root, { cx: LP.c[0], cy: LP.c[1], r: LP.r, from: { x: Z[0], y: Z[1], r: LP.r / k }, layout: L.name });
    lp.tangents.forEach((t) => ground.append(t));   // its two lines run over open ground, under the molecules
    V.lens = lp;
    reg(drawTarget(root, C, s, tilt), 'target', overCell && (() => overCell), { limbs: targetLimbs(C, s, tilt, compact ? 4 : 5) });

    // the patient's antibodies (under the drug), then the drug
    // (drawn at once when the figure is on screen; else in the browser's idle time, before it scrolls into view)
    const adaG = g(root), due = [];
    V.under = g(root, { 'pointer-events': 'none' });
    for (const A of G.adas) { const q = { ...A, w: g(adaG), v: vec(A.arm), reach: ARM * s }; V.adas.push(q); due.push(q); }
    const drawNext = () => { const A = due.shift(); if (A) reg(drawADA(A.w, { ...A, s }), 'ada', () => overCell || (A.card ? [A.card[0], A.card[1] + 18, 1] : ringOf(A, s)), { limbs: limbsOf(A, s), under: V.under, far: compact ? 110 : 70 }, A.card?.[2]); return !due.length; };
    if (ctx.visible) while (!drawNext());
    else crowd = F.later(() => { const all = drawNext(); if (all) names.sync(); return all; });
    drawDrug(g(root), { at: H, s, O, reg, cardAt });
    root.append(lp.grp);

    // in the loupe the same arm end and head, about the loupe's middle
    const toL = (P) => [(P[0] - Z[0]) * k, (P[1] - Z[1]) * k], lpArm = (lat, out) => lp.map(...toL(armPt(H, s, 'fab2', lat, out)));
    const head = lp.map(...toL(C));
    reg(drawTarget(lp.inner, toL(C), sm, tilt), 'target', () => overCell || [...head, 1.45 * sm + 4], { limbs: targetLimbs(head, sm, tilt, 4), lens: [...LP.c, LP.r], far: FAR });
    drawDrug(lp.inner, { at: toL(H), s: sm, O, reg, lens: [...LP.c, LP.r], cardAt: overCell || G.cardAt, toRoot: (q) => lp.map(...q) });

    // ---------------------------------------------------------------- labels (measured together at the end)
    const labs = g(root, { style: 'pointer-events:none' });
    const batch = F.labelBatch();
    const lab = (on, [x, y, anchor], opts) => { const lb = batch.add(labs, { x, y, anchor, ...opts }); V.labels.push({ lb, on }); };
    const onStop = (...ids) => (st) => ids.includes(STOPS[st].id);
    // what is still mouse, over the cleft; what is human, beside the stem
    // (every leader ends on the rim of its part: a dot in the middle of a domain makes an eye of it)
    const pair = G.drug.to.length > 1, vAt = G.drug.to.map((part) => armPt(H, s, part, ...(pair ? [21.5, 69] : [-20.5, 63])));
    const loopsAt = G.drug.to.map((part) => armPt(H, s, part, ...(pair ? [17.5, 93] : [-20, 90])));
    lab(onStop('mouse'), G.drug.mouse, { name: 'Mouse protein', gloss: 'every part', fill: MOUSE_TEXT, from: G.drug.from?.mouse, to: G.drug.mouseTo ? armPt(H, s, 'fab2', ...G.drug.mouseTo) : vAt });
    lab(onStop('chimeric'), G.drug.rest, { name: 'Still mouse', gloss: 'the variable regions', fill: MOUSE_TEXT, from: G.drug.from?.rest, to: vAt });
    lab(onStop('humanized'), G.drug.rest, { name: 'Still mouse', gloss: 'mainly the loops', fill: MOUSE_TEXT, from: G.drug.from?.rest, to: loopsAt });
    const stemPt = armPt(H, s, 'fc', ...G.stemTo);
    lab(onStop('chimeric'), G.human, { name: 'Human protein', gloss: 'the constant regions', fill: HUMAN_TEXT, from: G.humanFrom, to: stemPt });
    lab(onStop('humanized'), G.human, { name: 'Human protein', gloss: 'everything else', fill: HUMAN_TEXT, from: G.humanFrom, to: stemPt });
    lab(onStop('human'), G.human, { name: 'Human protein', gloss: 'every part', fill: HUMAN_TEXT, from: G.humanFrom, to: stemPt });
    // the patient's antibodies: a label names one, on the limb nearest to it
    const adaGloss = compact
      ? { many: ['the patient’s own: they', 'bind mouse protein', 'and clear the drug'], one: ['the patient’s own: one', 'binds the mouse loops'], rare: ['now and then, one binds', 'a tip: its shape is new', 'to the body'] }
      : { many: ['the patient’s own: they', 'bind mouse protein and', 'clear the drug'], one: ['the patient’s own: one binds', 'the mouse loops'], rare: ['now and then, one binds a tip:', 'its shape is new to the body'] };
    const named = ([x, y, , id]) => {
      const A = V.adas.find((q) => q.id === id), k = s * ANG, from = [x + 60, y];
      const [q, d] = [[A.stem, 62], [A.other, 60]].map(([a, out]) => { const u = vec(a), p = [A.at[0] + u[0] * out * k, A.at[1] + u[1] * out * k]; return [p, Math.hypot(p[0] - from[0], p[1] - from[1])]; }).sort((p, r) => p[1] - r[1])[0];
      return [q[0] + ((from[0] - q[0]) / d) * 19 * k, q[1] + ((from[1] - q[1]) / d) * 19 * k];
    };
    const { many, one, two = many } = G.ada;
    lab(onStop('mouse'), many, { name: 'Anti-drug antibodies', gloss: adaGloss.many, fill: AB_TEXT, to: named(many) });
    lab(onStop('chimeric'), two, { name: 'Anti-drug antibodies', gloss: adaGloss.many, fill: AB_TEXT, to: named(two) });
    lab(onStop('humanized'), one, { name: 'Anti-drug antibody', gloss: adaGloss.one, fill: AB_TEXT, from: G.ada.oneFrom, to: named(one) });
    lab(onStop('human'), one, { name: 'Anti-drug antibody', gloss: adaGloss.rare, fill: AB_TEXT, from: G.ada.oneFrom, to: named(one) });
    // the cell
    const cellName = g(labs, { class: 'fk-label' });   // (its two lines go together under a card)
    for (const [x, y, anchor, t] of G.cellCaps) F.caps(cellName, x, y, t, { fill: CANCER_TEXT, anchor });
    // the loupe: the loops, the target, the framework amino acids
    const LT = G.lp, loopAt = LT.loopTo;
    const mouseLoops = { name: 'Six mouse loops', gloss: 'form the binding site', fill: MOUSE_TEXT, to: lpArm(...loopAt) }, { loops2 } = LT;   // (loops2: its place where the amino acids' label needs the first)
    lab(loops2 ? onStop('mouse', 'chimeric') : onStop('mouse', 'chimeric', 'humanized'), LT.loops, mouseLoops);
    if (loops2) lab(onStop('humanized'), loops2, { ...mouseLoops, from: LT.loops2From });
    lab(onStop('human'), LT.loops, { name: 'Six human loops', gloss: 'selected to fit the target', fill: HUMAN_TEXT, to: lpArm(...loopAt) });
    if (LT.target) V.targetName = batch.add(labs, { x: LT.target[0], y: LT.target[1], anchor: LT.target[2], name: 'Target', fill: TARGET_TEXT, to: [C[0] + 0.25 * s, C[1] - 3.2 * s] });
    else F.text(labs, head[0], head[1] + 5, 'Target', 'fk-name', { anchor: 'middle', fill: mix(TARGET_TEXT, INK.pen, 0.8) }).setAttribute('data-fk-ok', '');
    lab(onStop('humanized'), LT.specks, { name: 'A few mouse amino acids', gloss: 'hold the loops in shape', fill: MOUSE_TEXT, from: LT.specksFrom, to: lpArm(...(LT.propTo)) });

    // ---------------------------------------------------------------- the example drug's name and the meters
    const panel = g(root, { style: 'pointer-events:none' });
    V.panel = panel;
    const [nx, ny] = G.name;
    F.caps(panel, nx, ny, 'Example of this kind', { fill: INK.type2 });
    const by = ny + (compact ? 42 : 46), reads = [];
    V.nameBlocks = STOPS.map((st) => {
      const grp = g(panel), [a, b, c] = st.name;
      const t = F.text(grp, nx, by, [[a + '·'], [b], ['·' + c]], 'fk-read', { fill: INK.type });
      t.children[1].style.fontWeight = 700;
      reads.push([grp, t, a.length + 1, a.length + b.length]);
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
    land();
    // everything that needs the laid-out text, in one pass: the labels' boxes, the source letters' ends
    const ends = reads.map(([, t, i0, i1]) => { try { return [t.getStartPositionOfChar(i0).x, t.getEndPositionOfChar(i1).x]; } catch { return null; } });   // (not laid out: no underline)
    batch.end();
    reads.forEach(([grp], i) => { if (ends[i]) el('line', { x1: fx(ends[i][0]), y1: by + 7, x2: fx(ends[i][1]), y2: by + 7, stroke: INK.type, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, grp); });
  }

  // ---------------------------------------------------------------- states
  // how far a leaving antibody backs out, in its own reach: short of the name and the meters, which stand closer under a narrow stage
  const backOut = () => (V.L.name === 'desktop' ? 0.6 : 0.38);
  function adaPose(A, st) {
    const on = !!A.on[st];
    return { on, x: on ? 0 : -A.v[0] * A.reach * backOut(), y: on ? 0 : -A.v[1] * A.reach * backOut(), o: on ? ADA_OP[st] : 0 };
  }
  function looks(st) {
    const S = STOPS[st];
    return { c3: S.c === M, c2: S.c === M, c1: S.c === M, v: S.v === M, loopsM: S.loops === M, loopsH: S.loops !== M, specks: !!S.specks };
  }
  /** set every part to the stop's look at once (an antibody that has never left its place needs no transform) */
  function land() {
    if (!V) return;
    tl?.kill(); tl = null;
    const lk = looks(stop);
    for (const [key, nodes] of Object.entries(V.O)) F.setAlpha(nodes, lk[key] ? 1 : 0);
    for (const A of V.adas) { const P = adaPose(A, stop); if (A.moved || !P.on) { gsap.set(A.w, { x: P.x, y: P.y }); A.moved = true; } F.setAlpha(A.w, P.o); }
    for (const l of V.labels) F.setAlpha(l.lb.grp, l.on(stop) ? 1 : 0);
    V.nameBlocks.forEach((n, i) => F.setAlpha(n, i === stop ? 1 : 0));
    V.tiers.forEach((n, i) => F.setAlpha(n, i === stop ? 1 : 0));
    F.setAlpha(V.panel, shown() ? 1 : 0);
  }
  // when each part recolours (s): the stem first, the arm ends last
  const WHEN = { c3: 0.05, c2: 0.17, c1: 0.29, v: 0.43, loopsM: 0.57, loopsH: 0.57, specks: 0.62 };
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
        const at = WHEN[A.foot === 'loops' ? 'loopsM' : A.foot] + 0.12;
        A.moved = true;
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
    crowd?.flush();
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
    destroy() { tl?.kill(); tl = null; crowd?.cancel(); names.hide(); },
  };
}
