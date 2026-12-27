// ch09-wiring · Figure 9.2 "When blocking the receptor stops working", on the Focus kit.
//
// One route, from the cancer cell's surface to its nucleus, at molecular scale: a pair of EGFR
// receptors in the membrane, KRAS on its lipid tail at the membrane's inner face, relay kinases (two
// drawn, for a longer chain), a gene in the nucleus. Each link is a viridian arrow when the signal
// passes and a hairline when it does not, so every state shows where the signal starts; each part of
// the route inside the cell is deep while it signals and pale while silent, and the "+" chip at the
// gene is filled (on) or a dashed ring (off).
//
//   a  normal, no drug    a growth factor sits in each receptor between its first and third domains and
//                         holds it upright; the pairing arms of the second domains meet, the kinases
//                         touch, KRAS's switch stands open, every link is lit: signal to divide
//   b  normal + drug      cetuximab's tip lies on the third domain, where the growth factor would sit
//                         (Fc away); a carmine ⊣ from that tip shuts the growth factors out, each receptor
//                         folds down on itself, its pairing arm tucked against its own fourth domain,
//                         the kinases part and pale, the switch shuts, every link goes dark
//   c  mutant, no drug    as a, the receptor end at full strength (it still signals), but a vermilion
//                         residue is lodged in KRAS's hinge, so that the switch cannot shut: stuck on
//   d  mutant + drug      above the membrane the same picture as b (the drug present and blocking), the
//                         kinases a step paler still, yet three arrows start at KRAS
//
// EGFR's two shapes are the two its structures show: extended with a growth factor bound (the first two
// domains swing up as one body), folded and held by its own arm without one, which is also how cetuximab
// holds it. KRAS's arm stands for its switch regions, the vermilion residue for the mutation (one changed
// amino acid) that removes its off-step. KRAS is what the figure is about: the deepest thing on the plate, though the
// smallest protein of the chain, and so drawn only a sixth over the scale of its neighbours; the relays after it
// grow lighter.
//
// Captions are the draft's steps (content/drafts/09-antibodies.md), one per state: a, b, c, d.
// Everything every state can show is drawn once per layout, what the first state does not need a moment
// later (F.later); springs (F.settle) drive the change, the links switching one by one downstream, and
// reduced motion lands on the end state. Hover, tap or keyboard names each part (F.namer).
//
// Drawn here with the kit's painter (F.PAINT), for want of a moving form in the kit: EGFR's four domains
// in two poses and the growth factor that fits between them. KRAS is the kit's, on laid over off.
import * as F from '../focus/index.js';

const ID = 'ch09-wiring';
const { INK, ROLE, MOL, PAINT, g, el, fx, polar, polyD, circleD, mix, put } = F;
const c01 = (v) => F.clamp(v, 0, 1);
const { seg, smooth, lerp } = F;
const op = (node, o) => F.setAlpha(node, o);
const shift = (node, dx, dy = 0) => node.setAttribute('transform', `translate(${fx(dx)},${fx(dy)})`);
/** the box round some points, m px clear of them: { x0, y0, x1, y1 } */
const boxOf = (pts, m = 0) => { const X = pts.map((q) => q[0]), Y = pts.map((q) => q[1]); return { x0: Math.min(...X) - m, y0: Math.min(...Y) - m, x1: Math.max(...X) + m, y1: Math.max(...Y) + m }; };
const ang2 = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R;

const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 640 }, compact: { w: 328, h: 630 } };
const NOTE = 'Simplified: real cells have several parallel chains';

const GF_ROLE = ROLE.cd28;
// the cancer cell's own proteins: EGFR's lobes and, a step lighter, its two rod-like domains; inside the
// cell, deep while a part signals (the relays turned a little toward violet), pale while it is silent
const LOBE = MOL.plum;
const ROD = F.T(mix(LOBE.base, LOBE.paper, 0.34), mix(LOBE.deep, LOBE.paper, 0.3), LOBE.core, LOBE.paper);
const MEMBRANE = { ...F.membraneTone('cancer', 'subject'), level: 'bands' };
const DEEP = F.roleSet('plum');
// KRAS is the deepest thing inside the cell; the relays grow a step lighter down the route
const RELAY = [F.turned(DEEP, -10, 0.07), F.turned(DEEP, -20, 0.11)];
const RELAY_TEXT = F.textOn(RELAY[1].base, INK.plate, 7);
const PALE = { role: MOL.plumIn, emph: 0.72 };

// ------------------------------------------------------------------ geometry per layout (1 unit = 1 px)
// s: px per nm, for the membrane, EGFR, its kinases and the antibodies (k = s / 10 per ångström); ks: KRAS's px per
// ångström; feet: how far each receptor's foot stands from the pair's axis, paired and apart; kin: the kinases'
// places from the axis and below the inner face, [left, right] paired, then apart; axA: the axis once they are apart;
// ab: a right-hand antibody's angles (compass) and, in nm, the ring that names it and (low) how far that reaches below the bound tip; wait: where a growth factor waits, shut out, from the apart
// receptor's foot (on the narrow plate on the inner side, where there is room), and block: the way from it to the tip that shuts it out;
// geneCard: the gene's card, its left side, its foot and where its line drops, or its clearance from the ring and its foot (beside the
// gene, whole over the near pore); tipCard: where the card of the bound mouse tip stands, and mutDx: how far the mutation's is moved, off the nucleus's pore; capsIn: the baseline of "Inside the cell", under the relays' name;
// free: growth factors loose in the fluid outside ([x, y, turn, emphasis])
function geom(name) {
  if (name === 'compact') {
    return {
      s: 7.3, apex: [142, 256], rad: 1500, feet: [12, 63.5], axA: 134.5, kin: { pair: [[-15, 30], [16, 38]], apart: [-59.5, 53.5], y: 39 }, sw: 2.4, head: 8,
      ab: { fab1: -178, fab2: -72, fc: 20, ring: 6.5, low: 0.35 }, wait: [-10, -84], block: 0,
      kras: [255, 343], ks: 0.86, relayR: 21, relays: [[293, 412, 16], [276, 478, -18]],
      nuc: { cx: 176, cy: 1000, r: 484 }, gene: { x: 134, y: 556, n: 2, period: 30, amp: 9 }, chipOut: [246, 556, 10],
      outcome: [178, 584, 'middle'], geneCard: [14, 500, 150], capsIn: 498, free: [[202, 68, 25, 0.5], [292, 114, 205, 0.62]],
    };
  }
  if (name === 'tablet') {
    return {
      s: 8.6, apex: [200, 250], rad: 2800, feet: [14, 89], axA: 221, kin: { pair: [[-18, 35], [19, 45]], apart: [-85, 80], y: 38 }, sw: 2.6, head: 9,
      ab: { fab1: -170, fab2: -45, fc: 58, ring: 5.65 }, wait: [73, -96], block: 178,
      kras: [392, 341], ks: 1, relayR: 26, relays: [[544, 366, 18], [534, 462, -16]],
      nuc: { cx: 540, cy: 1100, r: 588 }, gene: { x: 412, y: 568, n: 3, period: 34, amp: 11 }, chipOut: [566, 568, 11],
      outcome: [463, 604, 'middle'], tipCard: [391, 180], geneCard: [7, 600], free: [[522, 206, 40, 0.62], [560, 98, 200, 0.5]],
    };
  }
  return {
    s: 14.5, apex: [372, 368], rad: 6000, feet: [24, 150], axA: 386, kin: { pair: [[-31, 60], [33, 80]], apart: [-146, 128], y: 66 }, sw: 3, head: 11,
    ab: { fab1: -170, fab2: -45, fc: 62, ring: 5.65 }, wait: [130, -172], block: 176,
    kras: [660, 515], ks: 1.68, mutDx: -34, relayR: 42, relays: [[868, 504, 18], [1010, 506, -16]],
    nuc: { cx: 1100, cy: 1500, r: 905 }, gene: { x: 912, y: 656, n: 3, period: 42, amp: 15 }, chipOut: [1104, 656, 13],
    outcome: [975, 698, 'middle'], nucCaps: [776, 704, 'start'], relayL: [864, 577, 'middle'],
    free: [[796, 268, 25, 0.62], [956, 178, 140, 0.5], [1046, 292, 250, 0.62], [1100, 128, 320, 0.42]],
  };
}

// the nucleus's dressing, in degrees from the pore the signal takes: th the envelope's thickness, other pores, patches of
// dense chromatin [from, depth, span], loose threads [from, depth below the envelope, span]; bow: how far each link curves
const NUC = {
  desktop: { th: 14, bow: [-6, 6, 0, 4], pores: [-10.5, 7.5], patches: [[-27, 34, 6], [-16.5, 22, 4.6], [2.4, 18, 3.6], [9.5, 40, 7]], threads: [[-24, 62, 12], [-19, 96, 13], [-9, 118, 11], [4, 100, 9], [-14, 44, 7]] },
  tablet: { th: 12, bow: [-3, 4, 3, 3], pores: [-14], patches: [[-30, 24, 8], [-11, 14, 5.5], [3.5, 26, 9]], threads: [[-26, 46, 11], [-20, 66, 10], [-9, 78, 10]] },
  compact: { th: 12, bow: [-2, 3, 4, 15], pores: [-14.5], patches: [[-24, 18, 7], [-12, 12, 5], [2.5, 12, 6.5], [14, 22, 7]], threads: [[-20, 34, 9], [6, 30, 10], [-9, 76, 14]] },
};

// ------------------------------------------------------------------ parts
// Outlines in ångströms, y down. paint(): parts back to front in the kit's hand, k px per ångström, in a frame turned
// by rot (so that the light stays put).
const paint = (parts, k, o) => PAINT.paintParts(parts, { k, level: PAINT.levelFor(k), paint: PAINT.paintFor(k), lines: true, ...o });
const lineD = (pts) => F.I.toD(F.I.spline(pts, false, 0.5), 2);
/** a part from its outline and inner lines, each a run of points; q -1 mirrors it left to right */
const PARTS = new Map();
function shape(id, pts, { at = [0, 0], lines = [], glint = true, q = 1, t = 0.46, chain = 'plum' } = {}) {
  const key = `${id}/${q}`;
  if (!PARTS.has(key)) {
    const m = (list) => list.map(([x, y]) => [q * x, y]);
    const p = PAINT.hand(`wi-${key}`, chain, PAINT.lump(m(pts), t), { at: [q * at[0], at[1]], glint });
    const lv = { ...p.M, lines: lines.map((l) => lineD(m(l))) };
    PARTS.set(key, { ...p, M: lv, S: lv });
  }
  return PARTS.get(key);
}

// EGFR's outer domains, the right-hand receptor of a pair, extended, its foot at (0, 0): I and III are the two lobes
// that hold the growth factor between them on the outer side, II and IV jointed rods. II's pairing arm is a finger that
// tapers toward the partner and ends in a hollow of the partner's II: on the right-hand receptor the finger is above
// the hollow, on the left-hand one below it, so that the two lie side by side.
const EG = {
  I: { at: [28, -143], pts: [[-2, -133], [-3, -146], [5, -157], [15, -160], [24, -168], [38, -166], [47, -158], [57, -153], [60, -141], [54, -131], [44, -130], [34, -124], [22, -124], [14, -119], [5, -123]],
    lines: [[[15, -160], [18, -147], [14, -133]], [[33, -166], [31, -150], [35, -138], [33, -125]], [[47, -158], [50, -148], [46, -138]]] },
  II: { at: [3, -106], pts: (hi) => [[3, -141], [-7, -137], ...(hi > 0
    ? [[-11, -129], [-14, -123.5], [-20, -120.5], [-25, -118], [-27, -113.5], [-24, -109.5], [-17, -107.5], [-10.5, -106], [-6, -103], [-4.5, -98], [-6, -93], [-10, -89], [-7, -82]]
    : [[-11, -130], [-10, -123], [-6, -119], [-4.5, -114], [-6, -109], [-10.5, -106], [-17, -104.5], [-24, -102.5], [-27, -98.5], [-25, -94], [-20, -91.5], [-14, -88.5], [-8, -82]]),
    [-3, -76], [5, -71], [13, -76], [14, -87], [11, -96], [14, -106], [11, -116], [14, -127], [11, -137]],
    lines: [[[-3, -122], [4, -119], [11, -116]], [[-2, -95], [4, -94], [11, -96]]] },
  III: { at: [32, -83], pts: [[3, -73], [2, -85], [9, -95], [18, -98], [25, -105], [37, -102], [45, -95], [55, -95], [63, -86], [62, -74], [54, -69], [50, -60], [38, -58], [28, -54], [15, -59], [10, -66]],
    lines: [[[18, -98], [22, -86], [17, -73]], [[35, -102], [33, -86], [38, -73], [37, -58]], [[52, -95], [48, -84], [54, -70]]] },
  IV: { at: [12, -36], pts: [[-7, -5], [-9, -15], [-4, -24], [-5, -34], [2, -43], [2, -54], [9, -63], [20, -69], [30, -63], [31, -53], [25, -45], [26, -35], [17, -27], [17, -17], [10, -11], [7, -3], [0, -1]],
    lines: [[[-4, -24], [6, -26], [17, -27]], [[2, -43], [12, -42], [25, -45]]] },
};
const HINGE = [8, -82], FOLD = 148;      // domains I and II swing as one body about their joint with III, until the arm lies on IV
const CUP = [53, -113], SEAT = [36, -102];   // the growth factor's place, and the face of III the drug's tip lies on
/**
 * EGFR's outer part and helix. (x, y): the foot on the membrane's outer face; k px per ångström; side +1: its open
 * side faces right (the right-hand receptor of a pair), -1 left. pose(f): 0 extended, 1 folded.
 */
function egfr(p, { x, y, k, side, defer }) {
  const grp = g(p), q = side, tf = `translate(${fx(x)} ${fx(y)}) scale(${k})`;
  const dom = (id) => shape(`eg${id}`, EG[id].pts, { ...EG[id], q }), II = (hi) => shape(hi > 0 ? 'egIIa' : 'egIIb', EG.II.pts(hi), { ...EG.II, q });
  const tones = (pt) => (/eg(II[ab]|IV)\//.test(pt.id) ? ROD : LOBE);
  put(grp, PAINT.rods([0], -3, 42, 7, LOBE, { k, paint: 'M' }), { transform: tf });
  // the swinging half is painted for the light at both ends of its swing, and one is laid over the other on the way:
  // upright it stands behind IV, folded it lies on it (the finger, the upper one here on either receptor, across IV)
  const half = (rot, hi) => paint([dom('I'), II(hi)], k, { id: `wi-top${q}`, tones, rot });
  const up = g(grp);
  put(up, half(0, q));
  put(grp, paint([dom('IV')], k, { id: `wi-iv${q}`, tones }), { transform: tf });
  const down = g(grp), H = `${fx(q * HINGE[0])} ${fx(HINGE[1])}`;
  defer(() => put(down, half(-q * FOLD, 1)));
  put(grp, paint([dom('III')], k, { id: `wi-iii${q}`, tones }), { transform: tf });
  const P = ([u, v]) => [x + q * u * k, y + v * k];
  return {
    grp, at: { cup: P(CUP), seat: P(SEAT) },
    pose(f) {
      for (const n of [up, down]) n.setAttribute('transform', `${tf} rotate(${fx(-q * FOLD * f)} ${H})`);
      op(up, f > 0.999 ? 0 : 1); op(down, smooth(seg(f, 0.25, 0.75)));
    },
  };
}

/** a growth factor of the EGF family: a small three-lobed protein about (0, 0), turned by rot */
const GF = { pts: [[-15, 1], [-14, -8], [-6, -13], [2, -10], [9, -14], [16, -8], [15, 2], [8, 6], [5, 13], [-4, 15], [-12, 11]], lines: [[[2, -10], [-1, -2], [-9, 1]], [[8, 6], [3, 2], [-1, -2]]] };
const growthFactor = (p, { k, rot = 0, emph }) => put(p, paint([shape('gf', GF.pts, { lines: GF.lines, chain: 'cd28' })], k, { id: 'wi-gf', rot, emph }), { transform: `rotate(${fx(rot)}) scale(${k})` });

/**
 * KRAS with its middle at (x, y), k px per ångström, hung from the membrane's inner face (yIn; th: the membrane): the kit's
 * switch, on, over the same one off, which is drawn when there is time.
 * pose(a, on, mut): the arm's turn (0 shut, 1 open), how far KRAS is on, how far it is mutant.
 */
function kras(p, { x, y, k, yIn, th, defer }) {
  const grp = g(p), under = g(grp), o = { x, y: yIn, s: 10 * k, hang: ((y - yIn) / k - 34.5) / 10, th: th / (10 * k) }, lit = F.kras(grp, { ...o, state: 'on', mutant: true }), at = lit.at;
  let off = null, now = [1, 1, 0];
  const pose = (a, on, m) => {
    now = [a, on, m]; lit.swing(a); op(lit.grp, on); op(lit.mut, m); op(hit, m > 0.5 ? 1 : 0);
    if (off) { off.swing(a); op(under, on > 0.999 ? 0 : 1); }
  };
  // the mutation's own hit area for its name card
  const hit = g(p);
  el('circle', { cx: at.joint[0], cy: at.joint[1], r: at.joint[2], fill: 'none' }, hit);
  defer(() => { off = F.kras(under, { ...o, emph: PALE.emph }); pose(...now); });
  return { grp, hit, at: { c: at.body, left: at.left, tip: at.tip(), side: at.right, bottom: at.bottom, joint: at.joint }, pose };
}

/** one kinase in its two states, deep over pale; r its half-height. lit(o) sets how deep */
function kinase(p, { x, y, r, ang, set, defer }) {
  const grp = g(p), off = g(grp), on = F.relay(grp, { x, y, r, ang, role: set }).grp;
  defer(() => F.relay(off, { x, y, r, ang, role: PALE.role, emph: PALE.emph }));
  return { grp, lit(o) { op(on, o); op(off, o > 0.999 ? 0 : 1); } };
}

/**
 * The nucleus as ground: its plasm, dense chromatin lying in patches along the envelope and loose threads of it
 * behind, and the envelope with its pores (pores: screen degrees), drawn from a0 to a1.
 */
function nucleus(p, { cx, cy, r, a0, a1, th, pores, patches, threads }) {
  const t = F.tone('cancer', 'context'), plasm = mix(t.nuc, INK.paper, 0.72), dense = mix(t.nuc, INK.paper, 0.5), loose = mix(plasm, dense, 0.42);
  el('path', { d: circleD(cx, cy, r), fill: plasm, class: 'fk-ground' }, p);
  const R = F.rng(11), at = (a, d) => polar(cx, cy, r - d, a);
  let d = '';
  for (const [a, dep, span] of threads) d += lineD(Array.from({ length: 9 }, (_, i) => at(a + (span * i) / 8, dep + (R() - 0.5) * th * 1.5)));
  el('path', { d, fill: 'none', stroke: loose, 'stroke-width': fx(th * 0.42), 'stroke-linecap': 'round', class: 'fk-ground' }, p);
  d = '';
  for (const [a, dep, span] of patches) {
    const inner = Array.from({ length: 8 }, (_, i) => at(a + (span * i) / 7, th * 0.4 + dep * Math.pow(Math.sin(((i + 0.35) / 7.7) * Math.PI), 0.7) * (0.75 + 0.5 * R())));
    d += F.I.toD(F.I.spline([...inner, at(a + span, 0), at(a + span * 0.66, 0), at(a + span * 0.33, 0), at(a, 0)], true, 0.45), 1);
  }
  el('path', { d, fill: dense, class: 'fk-ground' }, p);
  return F.nuclearEnvelope(p, { cx, cy, r, a0, a1, th, pores, entity: 'cancer', emph: 'context', ribosomes: false });
}

/** the two control points of a link from s to e, bowed to its left by bow px */
function bowed(s, e, bow) {
  const l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, n = [(e[1] - s[1]) / l, -(e[0] - s[0]) / l];
  return [0.35, 0.68].map((t) => [lerp(s[0], e[0], t) + n[0] * bow, lerp(s[1], e[1], t) + n[1] * bow]);
}
/** one link of the route from a to b, bowed to its left by bow px: a hairline (silent) and a viridian arrow that
 *  gathers toward its head (passing), to cross-fade; aOff, bOff: the hairline's ends where they differ */
function link(p, a, b, { w, head, bow = 0, aOff = a, bOff = b }) {
  const [o1, o2] = bowed(aOff, bOff, bow);
  const off = F.arrow(p, F.I.flat({ p: aOff, segs: [[...o1, ...o2, ...bOff]], closed: false }, 10), { color: INK.lead, w: 1.1, head: 6 });
  const [c1, c2] = bowed(a, b, bow), t = ang2(c2, b), stop = polar(b[0], b[1], head * 0.7, t + 180);
  const on = g(p), c2s = [c2[0] + (stop[0] - b[0]) * 0.6, c2[1] + (stop[1] - b[1]) * 0.6];
  el('path', { d: F.I.stroke({ p: a, segs: [[...c1, ...c2s, ...stop]], closed: false }, w * 0.5, w), fill: ROLE.go.lit }, on);
  el('path', { d: polyD([polar(b[0], b[1], head * 1.12, t + 152), b, polar(b[0], b[1], head * 1.12, t - 152), polar(b[0], b[1], head * 0.78, t + 180)], true), fill: ROLE.go.lit, stroke: ROLE.go.lit, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, on);
  return { on, off, ends: [a, b, aOff, bOff] };
}

/** a stretch of DNA with a gene on it, n turns long with a turn of plain DNA at either end, deep over pale */
function gene(p, { x, y, n, period, amp, defer }) {
  const grp = g(p), o = { y, amp, period, bw: Math.min(3.1, amp * 0.27) };
  F.dnaHelix(grp, { ...o, x0: x - period, x1: x + (n + 1) * period, emph: 'context' });
  const over = (host, set, emph) => F.dnaHelix(host, { ...o, x0: x, x1: x + n * period, front: set, back: set, emph });
  const off = g(grp), on = over(grp, DEEP, 1).grp;
  defer(() => over(off, MOL.plumIn, 0.8));
  return { grp, lit(v) { op(on, v); op(off, v > 0.999 ? 0 : 1); } };
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  gf: () => ['Growth factor', 'A small protein of the EGF family; tumors often make their own. One binds each receptor.'],
  egfr: (s) => ['EGFR', `Epidermal growth factor receptor. ${s.drug ? 'With its binding site covered, it stays folded and sends nothing.' : 'Bound by a growth factor, each receptor straightens and pairs.'}`],
  kin: (s) => ['Kinase domains', `EGFR’s working part inside the cell. ${s.drug ? 'Apart, they stay silent.' : 'Paired, the two kinases switch each other on and start the signal.'}`],
  drug: () => ['Cetuximab (the drug)', 'An antibody against EGFR. It binds over the site where the growth factor would bind, and keeps the receptors apart.'],
  mouse: () => ['Mouse variable domains', 'Cetuximab is chimeric: these variable domains (hatched) come from a mouse antibody; the rest is human.'],
  kras: (s) => (s.mutant ? ['Mutant KRAS', 'Stuck on: it passes the signal on whatever the receptor does.']
    : ['KRAS', `A switch on the membrane’s inner face, on only while the receptor feeds it a signal (through adaptors not drawn). ${s.drug ? 'Here it is off.' : 'Here it is on.'}`]),
  mutation: () => ['The mutation', 'One changed building block (most often at position 12) stops KRAS from switching itself off.'],
  relay: () => ['Relay proteins', 'Further links in the chain (in reality RAF, MEK and ERK) that carry the signal into the nucleus.'],
  gene: (s) => ['Genes for division', `${runs(s) ? 'The signal reaches them, they are expressed and the cell divides.' : 'No signal reaches them: they stay silent.'}`],
};
const runs = (s) => s.mutant || !s.drug;

const CSS = `
[data-figure="${ID}"] .wi-cap { min-height: 3.2em; }
[data-figure="${ID}"] .wi-kras { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); transition: opacity 0.6s ease, transform 0.6s ease; }
[data-figure="${ID}"] .wi-kras[hidden] { display: none; }
[data-figure="${ID}"] .wi-kras.is-new { opacity: 0; transform: translateY(4px); }
[data-figure="${ID}"] .wi-prompt { margin: 0; font-family: var(--font-ui); font-size: var(--text-sm); color: var(--ink-2); }
[data-figure="${ID}"] .wi-prompt::before { content: "→ "; color: var(--accent); }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .wi-kras { transition: none; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// label weights (0..1) from the springs
const W = {
  rx: (v) => 1 - c01(v.drug), blocked: (v) => c01(v.drug),
  kOn: (v) => (1 - c01(v.mut)) * c01(v.k), kOff: (v) => (1 - c01(v.mut)) * (1 - c01(v.k)),
  mutC: (v) => c01(v.mut) * (1 - c01(v.drug)), mutD: (v) => c01(v.mut) * c01(v.drug),
  run: (v) => c01(v.l2), idle: (v) => 1 - c01(v.l2), out: (v) => c01(v.out), noOut: (v) => 1 - c01(v.out),
};

// caption index (ctx.steps) for a state: a, b, c, d
const captionIndex = (s) => (s.mutant ? 2 : 0) + (s.drug ? 1 : 0);

export default async function mount(fig, ctx) {
  injectCSS();
  const state = { drug: false, mutant: false };
  let V = { ready: false };
  let timers = [];

  const capP = ctx.h('p', { class: 'wi-cap', 'aria-live': 'polite' });
  ctx.caption.append(capP);
  if ((ctx.steps?.length || 0) < 4) console.warn(`[figure ${ID}] expects 4 captions in the draft's steps, got ${ctx.steps?.length || 0}`);
  const setCaption = () => { capP.innerHTML = ctx.steps?.[captionIndex(state)]?.html || ''; };
  setCaption();
  ctx.tag('Illustrative');
  ctx.tag('Not to scale');

  // springs: drug (antibodies on, receptors apart and folded), mut (the changed residue), k (KRAS's arm open),
  // l1..l4 (the links: receptor → KRAS, KRAS → relay, relay → relay, relay → gene), out (the gene's chip)
  const springs = {
    drug: new F.Spring(0, 1.25, 0.86), mut: new F.Spring(0, 1.5, 0.9), k: new F.Spring(1, 1.7, 0.72),
    l1: new F.Spring(1, 2.6, 1), l2: new F.Spring(1, 2.6, 1), l3: new F.Spring(1, 2.6, 1), l4: new F.Spring(1, 2.6, 1), out: new F.Spring(1, 2.2, 1),
  };
  const now = () => Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, s.x]));
  const S = F.settle(ctx, springs, (v) => { if (V.ready) render(v); });

  const names = F.namer(ctx, {
    minHit: 40,
    order: ['gf', 'egfr', 'kin', 'drug', 'mouse', 'kras', 'mutation', 'relay', 'gene'],
    onChange: (rec) => { if (V.ready) seat(rec); },
  });
  /** Once a card is open. On the phone an antibody's has no place clear of the other one: it stands on that one's upper
   *  part, toward the plate's far edge, and leaves its bound end in sight. On the tablet that of the bound mouse tip stands
   *  clear of the membrane's lipid tail; and under KRAS a card leaves its body whole. The phone's card of the gene stands over
   *  the nucleus's envelope, its line down between the near pore and the arrow that ends at the gene; the tablet's covers that pore whole. */
  function seat(rec) {
    const layer = rec && V.root.querySelector('.fk-card'), [plate, body, ring] = ['.fk-card-plate', ':scope > g', ':scope > circle'].map((q) => layer?.querySelector(q));
    if (!plate || !body) return;
    const n = (node, key) => Number(node.getAttribute(key)), [x, y, w, h] = ['x', 'y', 'width', 'height'].map((key) => n(plate, key)), { left, side, bottom } = V.K.at;
    const put = (to) => {
      body.setAttribute('transform', `translate(${fx(to[0] - x)},${fx(to[1] - y)}) ${body.getAttribute('transform')}`);
      plate.setAttribute('x', fx(to[0])); plate.setAttribute('y', fx(to[1]));
      layer.querySelector('.fk-lead')?.remove();
    };
    if (V.G.geneCard && rec.kind === 'gene') {
      const frame = layer.querySelector(':scope > rect:not(.fk-card-plate)'), [fx0, fy0, fh] = ['x', 'y', 'height'].map((key) => n(frame, key)), [cx, foot, lx] = V.G.geneCard, line = (pts) => el('path', { d: polyD(pts), class: 'fk-lead' }, layer);
      if (lx != null) { put([cx, foot - h]); line([[lx, foot], [lx, fy0]]); }
      else { const my = fy0 + fh / 2; put([fx0 - cx - w, foot - h]); line([[fx0 - cx, my], [fx0, my]]); }
    }
    if (!ring) return;
    const a = V.L.name === 'compact' && state.drug ? V.ab.find((q) => [q.wrap, ...q.tips].includes(rec.node)) : null;
    let to = [x, y];
    if (a) {
      const by = V.ab.find((q) => q !== a).boundTop, near = n(ring, 'cx') + a.side * -(n(ring, 'r') + 10), [x0, x1] = [6, V.L.w - 6 - w];
      to = [a.side > 0 ? Math.max(x0, near - w) : a.tips[0] === rec.node ? Math.min(x1, near) : x1, by - h];
    } else if (V.G.tipCard && V.ab[1].tips[0] === rec.node) to = V.G.tipCard;
    else if (x < side[0] && x + w > left[0] && Math.abs(y - bottom[1]) < 12) to = [x + (rec.kind === 'mutation' ? V.G.mutDx || 0 : 0), bottom[1] + 9];
    if (to[0] === x && to[1] === y) return;
    put(to);
    const c = [n(ring, 'cx'), n(ring, 'cy')], from = [F.clamp(c[0], to[0], to[0] + w), F.clamp(c[1], to[1], to[1] + h)];
    if (Math.hypot(from[0] - c[0], from[1] - c[1]) > n(ring, 'r') + 4) el('path', { d: polyD([from, polar(c[0], c[1], n(ring, 'r'), ang2(c, from))]), class: 'fk-lead' }, layer);
  }
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 9.2: from the EGFR receptors on a cancer cell to a gene in its nucleus' },
    draw(root, L) { draw(root, L); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const G = geom(L.name), { s } = G, k = s / 10, [ax, ay] = G.apex, th = F.SYN.th * s, H = L.h;
    V.later?.cancel();
    V = { ready: false, G, L, root, labels: [] };
    // what the first state does not show (the pale and the folded forms, the drug) is drawn in idle time after it, or
    // at the first change of state, whichever comes sooner
    const todo = [], defer = (fn) => todo.push(fn);
    const ro = G.rad + th / 2, ri = G.rad - th / 2, cyc = ay + ro;
    const yOut = (x) => cyc - Math.sqrt(ro * ro - (x - ax) ** 2), yIn = (x) => cyc - Math.sqrt(ri * ri - (x - ax) ** 2);
    const aOf = (x) => -90 + Math.asin((x - ax) / G.rad) / F.D2R;
    const cancer = F.tone('cancer', 'subject');

    // ground: the cytoplasm under the membrane, the nucleus with a pore on the signal's way, the membrane
    const pts = []; for (let x = L.x0 - 40; x <= L.x1 + 40; x += 20) pts.push([x, yIn(x) - th / 2]);
    el('path', { d: polyD([...pts, [L.x1 + 40, H + 40], [L.x0 - 40, H + 40]], true), fill: cancer.wash, class: 'fk-ground' }, root);
    const [r1, r2] = G.relays, rr = G.relayR, gen = G.gene, geneIn = [gen.x + (gen.n * gen.period) / 2, gen.y - gen.amp - 7];
    const N = NUC[L.name], pad = Math.max(5, 0.5 * s), edge = (a, b, d) => polar(a[0], a[1], d, ang2(a, b));
    // the last link, and the pore where it crosses the envelope
    const last = L.name === 'compact' ? [r2[0] - 5, r2[1] + rr + pad * 0.6] : edge(r2, geneIn, rr * 1.04 + pad), way = F.I.flat({ p: last, segs: [[...bowed(last, geneIn, N.bow[3]).flat(), ...geneIn]], closed: false }, 60);
    const door = way.find(([x, y]) => Math.hypot(x - G.nuc.cx, y - G.nuc.cy) <= G.nuc.r) || geneIn, poreA = Math.atan2(door[1] - G.nuc.cy, door[0] - G.nuc.cx) / F.D2R;
    // (the envelope only where it is on the plate)
    const edgeA = (x, sg) => { const q = Math.min(G.nuc.r, Math.abs(x - G.nuc.cx)), foot = Math.asin(F.clamp((G.nuc.cy - H - 20) / G.nuc.r, 0, 1)); return -90 + sg * Math.min(Math.asin(q / G.nuc.r), Math.PI / 2 - foot) / F.D2R; };
    nucleus(root, { ...G.nuc, a0: edgeA(L.x0 - 20, -1), a1: edgeA(L.x1 + 20, 1), th: N.th, pores: [poreA, ...N.pores.map((d) => poreA + d)], patches: N.patches.map(([d, ...q]) => [poreA + d, ...q]), threads: N.threads.map(([d, ...q]) => [poreA + d, ...q]) });
    F.arcMembrane(root, ax, cyc, G.rad, aOf(L.x0 - 40), aOf(L.x1 + 40), th, MEMBRANE);

    const route = g(root), mol = g(root), top = g(mol), marks = g(root);
    const labs = g(root, { style: 'pointer-events:none' });
    V.fixed = g(root, { style: 'pointer-events:none' });   // region names and the note

    // ---- receptors: the outer part and helix, which part and fold; the kinase, which follows on its loose tether
    const [f0, f1] = G.feet;
    V.rec = [-1, 1].map((side, i) => {
      const kin = g(top, { 'data-hit': 'kin' }), wrapR = g(top, { 'data-hit': 'egfr' });
      const x0 = ax + side * f0, x1 = G.axA + side * f1, y0 = yOut(x0), y1 = yOut(x1);
      const R = egfr(wrapR, { x: x0, y: y0, k, side, defer });
      // the kinase's middle, paired and apart, and its tether, from the helix's inner end to the small lobe's top
      const r = 3.25 * s, [px, py] = G.kin.pair[i], pair = [ax + px, yIn(ax) + py], xa = G.axA + G.kin.apart[i], apart = [xa, yIn(xa) + G.kin.y], ang = side < 0 ? -4 : 8;
      const tie = g(kin), wrapK = g(kin), w = 0.6 * s;
      const cas = el('path', { fill: 'none', stroke: INK.pen, 'stroke-width': fx(w + 2.3), 'stroke-linecap': 'round' }, tie);
      const rope = el('path', { fill: 'none', stroke: mix(ROD.base, ROD.deep, 0.35), 'stroke-width': fx(w), 'stroke-linecap': 'round' }, tie);
      const kn = kinase(wrapK, { x: pair[0], y: pair[1], r, ang, set: DEEP, defer });
      return { side, wrap: wrapR, R, kin, x0, x1, dy: y1 - y0, pair, apart, r, place(t) {
        shift(wrapR, (x1 - x0) * t, (y1 - y0) * t);
        const dx = (apart[0] - pair[0]) * t, dy = (apart[1] - pair[1]) * t;
        shift(wrapK, dx, dy);
        const a = [lerp(x0, x1, t), lerp(y0, y1, t) + th + 0.5 * k], b = [pair[0] + dx + 2 * k, pair[1] + dy - r * 0.8], m = (a[1] + b[1]) / 2;
        for (const n of [cas, rope]) n.setAttribute('d', `M${fx(a[0])} ${fx(a[1])}C${fx(a[0])} ${fx(m)} ${fx(b[0])} ${fx(m)} ${fx(b[0])} ${fx(b[1])}`);
      }, lit: kn.lit };
    });
    V.gf = V.rec.map(({ side, R, x1, x0, dy }) => {
      const wrapG = g(top, { 'data-hit': 'gf' });
      growthFactor(wrapG, { k, rot: side > 0 ? 0 : 205 });
      // shut out: beside the drug's tip, which lies on the face of the folded receptor that it would bind
      const to = [x1 + side * G.wait[0], yOut(x1) + G.wait[1]], seat = [R.at.seat[0] + x1 - x0, R.at.seat[1] + dy];
      return { side, wrap: wrapG, from: R.at.cup, to, seat };
    });
    // more growth factor loose in the fluid: present in every state, so with
    // the drug on it is plain that the factor is still there and only its seat is covered
    V.free = G.free.map(([x, y, a, e]) => {
      const wrapF = g(top, { 'data-hit': 'gf', transform: `translate(${fx(x)},${fx(y)})` });
      growthFactor(wrapF, { k, rot: a, emph: e });
      return { wrap: wrapF };
    });
    // cetuximab: its mouse-derived variable domains are drawn as a part of their own, to be named apart
    const variable = (d) => d.name === 'VH' || d.name === 'VL' || d.name === 'loop';
    V.ab = V.rec.map(({ side }, i) => {
      const wrapA = g(top, { 'data-hit': 'drug' }), tips = ['fab1', 'fab2'].map(() => g(top, { 'data-hit': 'mouse' }));
      // (the left one swings its free arm and its stem a little further in: two molecules, not one and its mirror image)
      const sw = side < 0 ? 8 : 0, o = { tip: V.gf[i].seat, s, k: 0.6, fab1: side * G.ab.fab1, fab2: side * (G.ab.fab2 + sw), fc: side * (G.ab.fc - sw), variant: 'drug', origin: 'chimeric', labels: false };
      defer(() => F.igg(wrapA, { ...o, only: (d) => !variable(d) }));
      tips.forEach((w, j) => defer(() => F.igg(w, { ...o, hinge: false, only: (d) => variable(d) && d.part === `fab${j + 1}` })));
      // the stem's far end, for the drug's name (an arm and the stem are each (1.3 + 2 k IG.h) nm from the hinge), and,
      // for the name cards, the box round its three ends and a ring round the whole of it
      const arm = (1.3 + 2 * 0.6 * F.IG.h) * s, hinge = polar(...o.tip, -arm, o.fab1 - 90), ends = [o.tip, polar(...hinge, arm, o.fab2 - 90), polar(...hinge, arm, o.fc - 90)];
      const box = boxOf(ends, 0.9 * s), R = G.ab.ring * s;
      // (boundTop: over the tip that lies on the receptor and a little of the arm above it)
      return { side, wrap: wrapA, tips, fcEnd: ends[2], box, boundTop: o.tip[1] - 3.7 * s, ring: [(box.x0 + box.x1) / 2, o.tip[1] + (G.ab.low ?? 0.8) * s - R, R] };
    });
    // the sign runs from the drug's tip, which blocks, to a bar in front of the growth factor, which is blocked
    V.blocks = V.gf.map((q) => {
      const a = q.side > 0 ? G.block : 180 - G.block, b = polar(q.to[0], q.to[1], 2.1 * s, a);
      return F.blockMark(marks, { x: b[0], y: b[1], ang: a + 180, stem: 1.2 * s, bar: Math.max(13, 1.7 * s), w: s > 10 ? 3 : 2.4 });
    });

    // ---- KRAS and the relays, then the links between the parts: the first starts at the right-hand kinase, where it
    // stands paired (the arrow) and apart (the hairline)
    const krasW = g(mol, { 'data-hit': 'kras' });
    const K = kras(krasW, { x: G.kras[0], y: G.kras[1], k: G.ks, yIn: yIn(G.kras[0]), th, defer });
    marks.append(K.hit);
    K.hit.setAttribute('data-hit', 'mutation');
    V.K = K;
    V.rel = G.relays.map(([x, y, a], i) => { const w = g(mol, { 'data-hit': 'relay' }); return { wrap: w, c: [x, y], ...kinase(w, { x, y, r: rr, ang: a, set: RELAY[i], defer }) }; });
    const R1 = V.rec[1], out = [0.74 * R1.r + pad, 0.12 * R1.r], kIn = [K.at.left[0] - pad, K.at.left[1]];
    // (KRAS shut: the silent link leaves its flank, or, where the relays stand under it, its foot)
    const tip = K.at.tip, side = L.name === 'compact' ? [K.at.bottom[0] + 8 * G.ks, K.at.bottom[1] + pad] : [K.at.side[0] + pad * 0.6, K.at.side[1]];
    const lk = { w: G.sw, head: G.head };
    V.links = [
      link(route, [R1.pair[0] + out[0], R1.pair[1] + out[1]], kIn, { ...lk, aOff: [R1.apart[0] + out[0], R1.apart[1] + out[1]], bow: N.bow[0] }),
      link(route, edge(tip, r1, pad * 1.2), edge(r1, tip, rr * 0.86 + pad), { ...lk, aOff: side, bOff: edge(r1, side, rr * 0.86 + pad), bow: N.bow[1] }),
      link(route, edge(r1, r2, rr * 0.86 + pad), edge(r2, r1, rr * 0.86 + pad), { ...lk, bow: N.bow[2] }),
      link(route, last, geneIn, { ...lk, bow: N.bow[3] }),
    ];

    const geneW = g(mol, { 'data-hit': 'gene' });
    V.gene = gene(geneW, { ...gen, defer });
    const [ox, oy, orr] = G.chipOut;
    V.chipOut = { on: F.chip(marks, { x: ox, y: oy, r: orr, sign: 1, state: 'on' }), off: F.chip(marks, { x: ox, y: oy, r: orr, sign: 1, state: 'off' }) };

    V.Z = { ax, ay, c2: r2, rr, axA: (V.rec[0].apart[0] + V.rec[1].apart[0]) / 2 };
    (L.name === 'compact' ? labelsCompact : L.name === 'tablet' ? labelsTablet : labelsDesktop)(labs, root);

    // ---------------------------------------------------------- names
    // (chars: a card's text set narrower than the namer's own measure, where its place is; a number or a function)
    const nameOf = (kind, fill, keepOut = null, chars = 0) => ({ kind, fill, keepOut, name: () => NAMES[kind](state)[0], gloss: () => { const n = typeof chars === 'function' ? chars() : chars; return n ? F.wrap(NAMES[kind](state)[1], n) : NAMES[kind](state)[1]; } });
    // the cards of what touches the receptors keep off them (each receptor's outer part, upright or folded, as boxes),
    // and a part's own card off its molecule
    const narrow = L.name === 'compact', mid = L.name === 'tablet', caps = [narrow ? [8, G.capsIn - 12, 128, 16] : [16, mid ? 20 : 28, 142, 16]];
    const outer = () => V.rec.flatMap(({ side, x0, x1, dy }) => {
      const at = ([u, v]) => (state.drug ? [x1 + side * u * k, yOut(x1) + v * k] : [x0 + side * u * k, yOut(x1) - dy + v * k]);
      return (state.drug ? [[[-2, -100], [64, 0]], [[-72, -66], [0, 0]]] : [[[-14, -170], [64, 0]]]).map((q) => boxOf(q.map(at)));
    });
    // the kinases are named as a pair while they are one: a ring round both, and a card clear of the relays
    const ringK = (r) => () => {
      const [a, b] = V.rec;
      return state.drug ? [...r.apart, r.r * 1.12] : [(a.pair[0] + b.pair[0]) / 2, (a.pair[1] + b.pair[1]) / 2, Math.hypot(b.pair[0] - a.pair[0], b.pair[1] - a.pair[1]) / 2 + a.r];
    };
    const slim = narrow ? 26 : 0, relays = V.rel.map((q) => q.wrap), kins = V.rec.map((q) => q.kin);
    // the card of a part of the route keeps off the others and, on the narrower plates, off what is outside the cell; on
    // the narrowest also off the nucleus
    const sky = narrow || mid ? [[0, 0, L.w, yIn(ax)]] : [], krasBox = { x0: K.at.left[0], y0: yIn(ax), x1: K.at.tip[0], y1: K.at.bottom[1] - 6 };
    const inside = (...own) => () => [krasBox, ...relays, ...kins, ...sky, ...own, ...(narrow ? [[0, G.capsIn + 6, L.w, L.h]] : [])];
    [...V.gf, ...V.free].forEach((q) => names.add(q.wrap, nameOf('gf', GF_ROLE.text, narrow ? outer : null)));
    // the first receptor, antibody and tip named are those with open ground beside them for the card
    const first = (list, last) => (last ? list.slice().reverse() : list);
    first(V.rec, mid).forEach((r) => names.add(r.wrap, nameOf('egfr', ROLE.plum.text, () => [krasBox, ...relays, ...kins, ...(state.drug ? V.ab.map((q) => q.box) : [])], () => (state.drug && !narrow ? (mid ? 28 : 24) : 0))));
    V.rec.forEach((r) => names.add(r.kin, { ...nameOf('kin', ROLE.plum.text, () => [...outer(), krasBox, ...relays, ...caps, ...(state.drug ? kins.filter((q) => q !== r.kin) : [])], slim), at: ringK(r) }));
    first(V.ab, mid).forEach((a) => {
      const slimA = narrow && a.side > 0 ? 25 : 0;   // (left of the right-hand one the phone has less room)
      const off = () => (narrow ? [a.box, ...outer()] : [...outer(), ...caps, ...(mid && a.side > 0 ? V.ab.map((q) => q.box) : [a.box])]);
      names.add(a.wrap, { ...nameOf('drug', ROLE.drug.text, off, mid ? 26 : slimA), at: () => a.ring });
      first(a.tips, !mid).forEach((w) => names.add(w, nameOf('mouse', F.textOn(MOL.mouse.core), off, mid ? 28 : slimA)));
    });
    names.add(krasW, nameOf('kras', ROLE.plum.text, inside(), slim));
    names.add(K.hit, { ...nameOf('mutation', ROLE.hot.text, () => inside(boxOf(V.links[0].ends))()), at: () => K.at.joint });
    V.rel.forEach((r) => names.add(r.wrap, nameOf('relay', RELAY_TEXT, inside(), slim)));
    names.add(geneW, nameOf('gene', ROLE.plum.text, () => [...relays, ...(narrow ? [boxOf(V.links[3].ends)] : [])], narrow ? 30 : 0));

    V.ready = true;
    render(now());
    V.later = F.later(() => { todo.shift()?.(); return !todo.length; });
    if (state.drug || state.mutant) V.later.flush();
  }

  // ---------------------------------------------------------------- labels
  function addLabel(p, opts, f) {
    const { grp } = F.label(p, { ...opts });
    V.labels.push({ grp, f });
    return grp;
  }
  function addText(p, x, y, str, cls, fill, f, anchor = 'start') {
    const w = g(p);
    F.text(w, x, y, str, cls, { fill, anchor });
    V.labels.push({ grp: w, f });
    return w;
  }

  function commonLabels(p, { kras, relayL, outcome, egfr, egfrApart = egfr, gfL, drugL, blocked, caps, glossOne = false }) {
    const plum = ROLE.plum.text, go = ROLE.go.text, gfT = GF_ROLE.text;
    // growth factors
    if (gfL.split) {
      // two lines of name, for a narrow flank: "Growth" over "factor", then its state
      for (const [o, last, cls, fill, f] of [[gfL.seated, gfL.seatedGloss, 'fk-gloss', INK.type2, W.rx], [gfL.out, 'Blocked', 'fk-name', ROLE.brake.text, W.blocked]]) {
        const w = g(p, { class: 'fk-label' });
        F.text(w, o.x, o.y, 'Growth', 'fk-name', { fill: gfT, anchor: o.anchor });
        F.text(w, o.x, o.y + 17, 'factor', 'fk-name', { fill: gfT, anchor: o.anchor });
        F.text(w, o.x, o.y + 34, last, cls, { fill, anchor: o.anchor });
        V.labels.push({ grp: w, f });
      }
    } else {
      addLabel(p, { ...gfL.seated, name: 'Growth factor', gloss: gfL.seatedGloss ?? ['bound to the receptor'], fill: gfT }, W.rx);
      addLabel(p, { ...gfL.out, name: 'Growth factor', fill: gfT }, W.blocked);
    }
    for (const o of blocked) addText(p, o.x, o.y, 'Blocked', 'fk-name', ROLE.brake.text, W.blocked, o.anchor);
    // EGFR
    addLabel(p, { ...egfr, name: 'EGFR', gloss: glossOne ? ['paired, signaling'] : ['growth receptors,', 'paired and signaling'], fill: plum }, W.rx);
    addLabel(p, { ...egfrApart, name: 'EGFR', gloss: glossOne ? ['apart, silent'] : ['growth receptors,', 'apart and silent'], fill: plum }, W.blocked);
    // the drug
    addLabel(p, { ...drugL, name: 'Cetuximab', gloss: drugL.gloss }, W.blocked);
    // KRAS
    addLabel(p, { ...kras, name: 'KRAS', gloss: kras.on, fill: plum }, W.kOn);
    addLabel(p, { ...kras, name: 'KRAS', gloss: kras.off, fill: plum }, W.kOff);
    addLabel(p, { ...kras, name: 'Mutant KRAS', gloss: kras.c, fill: ROLE.hot.text }, W.mutC);
    addLabel(p, { ...kras, name: 'Mutant KRAS', gloss: kras.d, fill: ROLE.hot.text }, W.mutD);
    // relays
    addLabel(p, { ...relayL, name: 'Relay proteins', gloss: ['pass the signal on'], fill: RELAY_TEXT }, W.run);
    addLabel(p, { ...relayL, name: 'Relay proteins', gloss: ['no signal'], fill: RELAY_TEXT }, W.idle);
    // the outcome
    addText(p, outcome.x, outcome.y, 'Signal to divide', 'fk-name', go, W.out, outcome.anchor);
    addText(p, outcome.x, outcome.y, 'No signal to divide', 'fk-name', INK.type3, W.noOut, outcome.anchor);
    for (const [x, y, str, anchor] of caps) F.caps(V.fixed, x, y, str, { anchor });
  }

  function labelsDesktop(p) {
    const { G, L, Z, K } = V, H = L.h, [gl, gr] = V.gf, [kl] = V.rec, fc = V.ab[1].fcEnd;
    F.note(V.fixed, 28, H - 26, NOTE);
    commonLabels(p, {
      gfL: { seated: { x: gl.from[0] - 34, y: gl.from[1] - 4, anchor: 'end' }, out: { x: gl.to[0] - 26, y: gl.to[1] + 56, anchor: 'middle' } },
      blocked: [{ x: gl.to[0] - 26, y: gl.to[1] + 77, anchor: 'middle' }, { x: gr.to[0] + 34, y: gr.to[1] + 6, anchor: 'start' }],
      egfr: { x: kl.pair[0] - 74, y: kl.pair[1] + 2, anchor: 'end' }, egfrApart: { x: Z.axA, y: kl.apart[1] - 14, anchor: 'middle' },
      drugL: { x: fc[0] + 34, y: fc[1] - 2, anchor: 'start', fill: ROLE.drug.text, gloss: ['an antibody drug that covers', 'the growth factor’s binding site'] },
      // (clear of the gene's card)
      kras: { x: K.at.c[0], y: K.at.bottom[1] + 24, anchor: 'middle', on: ['a switch, held on', 'by the receptor’s signal'], off: ['a switch: off'], c: ['stuck on, whatever', 'the receptor does'], d: ['stuck on: the signal', 'starts here'] },
      relayL: { x: G.relayL[0], y: G.relayL[1], anchor: G.relayL[2] },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[28, 40, 'Outside the cell'], [28, H - 52, 'Inside the cancer cell'], [G.nucCaps[0], G.nucCaps[1], 'Nucleus', G.nucCaps[2]]],
    });
  }

  function labelsTablet(p) {
    const { G, L, Z, K } = V, H = L.h, [gl, gr] = V.gf, [kl] = V.rec, fc = V.ab[1].fcEnd;
    F.note(V.fixed, 20, 546, NOTE);
    commonLabels(p, {
      glossOne: true,
      gfL: { seated: { x: gr.from[0] + 26, y: gr.from[1] - 2, anchor: 'start' }, seatedGloss: ['bound to the receptor'], out: { x: gr.to[0] + 24, y: gr.to[1] - 6, anchor: 'start' } },
      blocked: [{ x: gl.to[0] + 8, y: gl.to[1] + 37, anchor: 'end' }, { x: gr.to[0] + 24, y: gr.to[1] + 13, anchor: 'start' }],
      egfr: { x: kl.pair[0] - 48, y: kl.pair[1] + 2, anchor: 'end' }, egfrApart: { x: Z.axA, y: kl.apart[1] - 4, anchor: 'middle' },
      drugL: { x: fc[0] + 24, y: fc[1] - 4, anchor: 'start', fill: ROLE.drug.text, gloss: ['covers the growth', 'factor’s binding site'] },
      kras: { x: K.at.c[0], y: K.at.bottom[1] + 24, anchor: 'middle', on: ['a switch: on'], off: ['a switch: off'], c: ['stuck on'], d: ['stuck on: the', 'signal starts here'] },
      relayL: { x: Z.c2[0] - Z.rr - 12, y: Z.c2[1] + 2, anchor: 'end' },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[20, 32, 'Outside the cell'], [20, 522, 'Inside the cancer cell'], [304, H - 16, 'Nucleus']],
    });
  }

  function labelsCompact(p) {
    const { G, L, Z, K } = V, H = L.h, Wd = L.w, [gl, gr] = V.gf, yName = K.at.bottom[1] + 22;
    // the note is a caveat on the chain: inside the cell, one line across the foot of the nucleus, well under the outcome
    F.note(V.fixed, Wd / 2, H - 13, NOTE, { anchor: 'middle' });
    commonLabels(p, {
      glossOne: true,
      gfL: { split: true, seated: { x: gr.from[0] + 20, y: gr.from[1] - 14, anchor: 'start' }, seatedGloss: 'bound', out: { x: G.axA, y: gr.to[1] - 3, anchor: 'middle' } },
      blocked: [],   // (one word for the two that are shut out, in the label between them)
      egfr: { x: 14, y: yName, anchor: 'start' },
      drugL: { x: G.axA, y: Z.ay - 150, anchor: 'middle', fill: ROLE.drug.text, gloss: ['the drug'] },
      // KRAS's name stands left of the link that runs down from its arm
      kras: { x: K.at.c[0] - 10, y: yName, anchor: 'end', on: ['a switch: on'], off: ['a switch: off'], c: ['stuck on'], d: ['stuck on: the', 'signal starts here'] },
      relayL: { x: Z.c2[0] - Z.rr - 10, y: Z.c2[1] - 22, anchor: 'end' },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[14, 26, 'Outside the cell'], [14, G.capsIn, 'Inside the cell'], [14, G.outcome[1], 'Nucleus']],
    });
  }

  // ---------------------------------------------------------------- render (every spring frame)
  function render(v) {
    const { G, K } = V, s = G.s;
    const dr = c01(v.drug), mu = c01(v.mut), on = c01(v.k);
    const ls = [v.l1, v.l2, v.l3, v.l4].map(c01);
    // the growth factors leave; each receptor folds and steps away from its partner, and the kinases with it (pale
    // while silent)
    // (apart first, then down: the swinging halves need the room; and the other way round when the factor returns)
    const part = smooth(seg(dr, 0.1, 0.6)), fold = smooth(seg(dr, 0.36, 0.9));
    ls[0] = Math.min(ls[0], 1 - seg(part, 0, 0.4));   // the pair is what signals: no signal once it comes apart
    V.rec.forEach((r) => { r.place(part); r.R.pose(fold); r.lit(ls[0]); });
    // with mutant KRAS the silent kinases step back once more, and the hairline from them with them: KRAS leads
    const still = 1 - 0.26 * mu * smooth(dr);
    V.rec.forEach((r) => op(r.kin, still));
    V.gf.forEach((q) => {
      const t = smooth(seg(dr, 0, 0.5));
      q.wrap.setAttribute('transform', `translate(${fx(lerp(q.from[0], q.to[0], t))},${fx(lerp(q.from[1], q.to[1], t) - Math.sin(t * Math.PI) * 1.6 * s)})`);
    });
    // the antibodies slide in from outside and fade up
    V.ab.forEach((a) => {
      const t = seg(dr, 0.5, 0.98), e = 1 - smooth(t);
      for (const w of [a.wrap, ...a.tips]) { shift(w, a.side * 2.5 * s * e, -4 * s * e); op(w, smooth(seg(t, 0, 0.7))); }
    });
    V.blocks.forEach((b) => op(b, smooth(seg(dr, 0.86, 1))));
    // KRAS: the arm (shut, open), deep while on; the residue lodged in its hinge
    K.pose(v.k, on, mu);
    V.links.forEach((lk, i) => { op(lk.on, ls[i]); op(lk.off, (1 - ls[i]) * (i ? 1 : still)); });
    // relays and gene: deep while the signal passes
    V.rel.forEach((r, i) => r.lit(ls[i + 1]));
    const o = c01(v.out);
    V.gene.lit(o);
    op(V.chipOut.on, o); op(V.chipOut.off, 1 - o);
    // labels: the old text leaves before the new arrives
    for (const l of V.labels) op(l.grp, smooth(seg(l.f(v), 0.45, 0.95)));
  }

  // ---------------------------------------------------------------- state changes
  function clearTimers() { for (const t of timers) clearTimeout(t.id); timers = []; }
  const announce = () => ctx.announce(runs(state) ? 'The signal reaches the gene: signal to divide.' : 'No signal reaches the gene: no signal to divide.');
  /** land on the end state at once: pending steps run, the springs snap, the names follow */
  function flush() {
    const ts = timers; timers = [];
    for (const t of ts) { clearTimeout(t.id); t.fn(); }
    S.snap();
    names.sync();
  }
  function go(next) {
    const was = { ...state };
    V.later?.flush();
    Object.assign(state, next);
    setCaption();
    names.hide();
    clearTimers();
    const run = runs(state), rx = !state.drug;
    const steps = [];
    const later = (ms, fn) => steps.push([ms, fn]);
    // upstream first: the drug and the mutation, then the links one by one downstream
    later(0, () => { S.to('drug', state.drug ? 1 : 0); S.to('mut', state.mutant ? 1 : 0); });
    const t0 = state.drug !== was.drug ? (state.drug ? 450 : 350) : 0;
    later(t0, () => S.to('l1', rx ? 1 : 0));
    const t1 = t0 + (state.mutant !== was.mutant ? 450 : 300);
    later(t1, () => S.to('k', run ? 1 : 0));
    later(t1 + 260, () => S.to('l2', run ? 1 : 0));
    later(t1 + 460, () => S.to('l3', run ? 1 : 0));
    later(t1 + 660, () => S.to('l4', run ? 1 : 0));
    later(t1 + 860, () => { S.to('out', run ? 1 : 0); announce(); });
    later(t1 + 1500, () => names.sync());
    for (const [ms, fn] of steps) {
      if (!ms) { fn(); continue; }
      const t = { fn };
      t.id = setTimeout(() => { timers = timers.filter((x) => x !== t); fn(); }, ms);
      timers.push(t);
    }
    // reduced motion, or off screen: the end state at once
    if (ctx.reducedMotion || !ctx.visible) flush();
  }
  // one handle for the figure's lifetime: off screen, a change in progress lands on its end state
  ctx.track({ pause() { if (timers.length) flush(); }, resume() {}, stop() { clearTimers(); } });

  // ---------------------------------------------------------------- controls (after the first draw)
  let revealed = false;
  const krasWrap = ctx.h('div', { class: 'wi-kras', hidden: true });
  const prompt = ctx.h('p', { class: 'wi-prompt' }, 'Now try a tumor whose KRAS is mutated.');
  ctx.ui.toggle({
    label: 'Add cetuximab',
    onChange: (on) => {
      go({ drug: on });
      if (on && !revealed) {
        revealed = true;
        krasWrap.hidden = false;
        krasWrap.classList.add('is-new');
        requestAnimationFrame(() => requestAnimationFrame(() => krasWrap.classList.remove('is-new')));
      }
    },
  });
  ctx.controls.append(krasWrap);
  ctx.ui.segmented({
    label: 'Tumor’s KRAS',
    parent: krasWrap,
    value: 'normal',
    options: [{ value: 'normal', label: 'Normal' }, { value: 'mutant', label: 'Mutant' }],
    onChange: (val) => { prompt.remove(); go({ mutant: val === 'mutant' }); },
  });
  krasWrap.append(prompt);

  return {
    destroy() { clearTimers(); V.later?.cancel(); S.loop?.pause?.(); names.hide(); },
  };
}
