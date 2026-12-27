// int-hero (Focus): 130 years of immunotherapy in one picture. A tumour, cancer cells in their plum a
// step lighter than a subject's (the platform: lift), lies along the foot of the picture, cut by the
// plate. Above it, from left to right in the order they came, stand the history's three turns. The
// bacteria of Coley's toxins (yellow green, a step toward the ground's tone, the oldest and the furthest off: a
// chain of streptococci and a Serratia rod; the thumb keeps the rod) lie in the tissue by the tumour, bound to
// nothing. Drug antibodies (Ys with the drug's dark hinge), near upright, hold the tumour's surface antigens (HER2,
// four rounded domains on a stem) by both arms. A CAR T cell, the picture's dark, has docked: its engineered receptor on an antigen
// of its own (a round head on a stalk), ringed (recognition), its granules massed toward the contact. From a loose idea to a molecule aimed
// at the cell to a cell built to kill it. Other cells of the tumour stand behind, on the far plane.
// The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from Coley's bacteria alone to
// the key picture. Moving the pointer from the bacteria toward the CAR T cell runs through history:
// the antibodies come in from beyond the plate and bind, one after another, then the CAR T cell comes down and docks.
// Entering the plate, or hovering or focusing the Next card, replays it: a quick rewind, then the
// turns arrive in order. Leaving returns to the key picture; reduced motion jumps. Decorative
// (aria-hidden): the chapter's subtitle says what it shows.
//
// The chain of streptococci is the kit's coccus pairs laid end to end along a curve.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// Per tier, in su from the frame's centre (angles in screen degrees, 0 east, 90 south):
//   tumour the platform's cancer cells, back to front: [u, v, seed, nucleus offset [du, dv] (× r)]
//   dock   the CAR T cell's antigen, a round head: [tumour cell, angle on it]
//   ys     the drug antibodies, each on two antigens: [tumour cell, angle on it, where it comes from (beyond the plate),
//          the point its way in bends round (clear of the rod), lean (deg)]
//   bare   antigens with nothing bound: [tumour cell, angle, true for the antibodies' own]
//   chains streptococci: [u, v of the chain's middle, heading (deg), pairs of cocci, bend per pair (deg)]
//   rods   Serratia, the toxins' second species: [u, v, axis (deg)]
//   car    the CAR T cell's other receptors, unevenly round it: [deg from the docked one, tilt (deg)]
//   far    cells of the tumour on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   k      the pins' scale (× the lens's), so that they hold in a small frame
const TIERS = {
  lens: {
    tumour: [[0.46, 1.14, 6, [-0.1, -0.1]], [-0.68, 0.92, 9, [0.26, -0.24]], [-0.1, 0.74, 4, [0.06, -0.12]], [0.48, 0.46, 12, [0.14, 0.12]]],
    dock: [3, -92],
    ys: [[2, -83, [0.2, -1.3], [0.05, -0.2]], [2, -115, [0.1, -1.3], [0.12, -0.25]]],
    bare: [[1, -84, true], [3, -46]],
    chains: [[-0.66, 0.14, -30, 3, 22]],
    rods: [[-0.27, -0.26, -36]],
    car: [[96, 8], [172, -9], [284, 6]],
    far: [[-150, 1.0, 7], [-86, 1.04, 11]],
    k: 1,
  },
  band: {
    tumour: [[1.32, 0.64, 6, [-0.22, -0.22]], [-1.22, 0.7, 9, [0.2, -0.2]], [-0.34, 0.62, 4, [0.04, -0.34]], [0.54, 0.5, 12, [0.16, -0.12]]],
    dock: [3, -92],
    ys: [[2, -74, [0, -1], [-0.14, -0.2]], [2, -108, [-0.1, -1], [-0.3, -0.2]]],
    bare: [[1, -60, true], [3, -24], [3, -50]],
    chains: [[-1.0, 0.1, -16, 3, 18]],
    rods: [[-0.76, -0.24, -24]],
    car: [[96, 8], [172, -9], [284, 6]],
    far: [[-166, 1.02, 7], [-106, 1.02, 5], [-14, 1.02, 11]],
    k: 1,
  },
  thumb: {
    tumour: [[0.16, 0.56, 12, [-0.2, -0.12]]],
    dock: [0, -88],
    ys: [[0, -138, [0, -1.1], [0, -0.2], -6]],
    bare: [],
    chains: [],
    rods: [[-0.36, -0.36, -30]],
    car: [[80, 0], [205, 6]],
    far: [],
    k: 1.3,
  },
};
// q at which each drug antibody starts and ends its approach (one after another), the CAR T cell's,
// and its ring's
const Y_IN = [[0.04, 0.38], [0.2, 0.54]];
const T_IN = [0.56, 0.92];
const RING_IN = [0.9, 0.95];
// the tumour's step above a subject's plum, [OKLab L, × chroma]: the platform, on which the CAR T cell stays the darker
const PLATFORM = [0.065, 1.1];
// a coccus's diameter, su, a quarter of the T cell's (a sixth or so in life); the Serratia rod is as wide and three times as
// long. SET: how far the bacteria's tones are drawn toward the ground's, so that they stand a little behind
const BUG = 0.078, SET = 0.16;
const HINGE = 0.8;                // a drug antibody's hinge, × the kit's width: the weight of the stalks round it

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.8, 1) };
  await focusHero(ctx, {
    seed: 130,
    ground: 'warm',
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      // the thumb, too small to point along, plays the whole story through
      target: (p, h, d) => ({ a: 1, b: p && d.B && !h.thumb ? Math.min(1, along(p, d.B, d.K) * 1.15) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the bacteria to the CAR T cell */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;

/** a bacterium's tones, drawn a little toward the ground's */
function bugTone(ground) {
  const t = F.tone('bacteria');
  return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? F.mix(v, ground, k === 'ink' || k === 'line' ? SET * 1.5 : SET) : v]));
}
/**
 * a chain of streptococci: the kit's coccus pairs end to end along a gentle curve, centred on (x, y), each coccus shaded
 * as the ball it is; here and there one shows the new wall across it where it will divide next
 */
function strepChain(p, { x, y, w, heading, n, bend, tone }) {
  const r = w / 2, step = 3.9 * r, half = (n - 1) / 2;
  // pair i turns by bend from the one before; the chain is laid from one end, then centred on (x, y)
  const pts = [];
  let px = 0, py = 0;
  for (let i = 0; i < n; i++) {
    const a = heading + bend * (i - half);
    if (i) { const am = a - bend / 2; px += Math.cos(am * D2R) * step; py += Math.sin(am * D2R) * step; }
    pts.push([px, py, a]);
  }
  const mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
  const grp = F.g(p, { class: 'inth-strep' });
  pts.forEach(([qx, qy, a], i) => {
    const cx = qx + x - mx, cy = qy + y - my, c = Math.cos(a * D2R), s = Math.sin(a * D2R);
    F.bacterium(grp, { x: cx, y: cy, w, shape: 'coccus', ang: a, seed: 3 + i, tone, lw: Math.max(1.1, w * 0.07) });
    for (const sg of [-1, 1]) {
      const o = sg * r * 0.92, at = [cx + c * o, cy + s * o], ball = F.I.ellipse(...at, r * 0.9, r * 0.9), L = F.I.LIGHT;
      F.el('path', { d: F.I.halfTone([ball], L, r * 0.6), fill: F.mix(tone.sh, tone.line, 0.12), 'fill-rule': 'evenodd' }, grp);
      F.el('path', { d: F.I.toD(F.I.ellipse(at[0] + L[0] * r * 0.42, at[1] + L[1] * r * 0.42, r * 0.26, r * 0.17, -45), 2), fill: F.mix(tone.lit, F.INK.paper, 0.6) }, grp);
      if ((i * 2 + (sg > 0 ? 1 : 0)) % 3 === 1) F.el('path', { d: [-1, 1].map((e) => `M${fx(at[0] - s * e * r * 0.86)},${fx(at[1] + c * e * r * 0.86)}L${fx(at[0] - s * e * r * 0.2)},${fx(at[1] + c * e * r * 0.2)}`).join(''), fill: 'none', stroke: F.mix(tone.line, tone.ink, 0.4), 'stroke-width': fx(Math.max(0.8, r * 0.13)), 'stroke-linecap': 'round' }, grp);
    }
  });
  return grp;
}

/** a map from a pin's own frame, [u to its side, v out along ang], to the page */
const pinFrame = (x, y, ang) => { const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R); return ([u, v]) => [x + v * c - u * s, y + v * s + u * c]; };
/** a pin's stalk: a short course through points, w wide, in the pen's line */
function stalk(p, pts, w, lw, fill) {
  const a = { d: F.I.toD(F.I.spline(pts, false), 2), fill: 'none' };
  F.el('path', { ...a, stroke: F.INK.pen, 'stroke-width': fx(w + 1.7 * lw) }, p);
  F.el('path', { ...a, stroke: fill, 'stroke-width': fx(w) }, p);
}
/** a pin's lobes, back to front, as the kit draws a small molecule's: one contour that swells away from the light, each lobe its wash and its shade, a finer line where one lies over the next. parts: [{ ch, set, k: how far toward the set's second wash }] */
function lobes(p, parts, lw, depth) {
  const swell = F.I.swell(lw, F.I.LIGHT, 0.72, 1.5);
  F.el('path', { d: parts.map(({ ch }) => F.I.toD(F.I.offset(F.I.halve(ch), (x, y) => swell(x, y) * 0.85), 2)).join(''), fill: F.INK.pen, class: 'fk-pen' }, p);
  for (const { ch, set, k } of parts) {
    F.el('path', { d: F.I.toD(ch, 2), fill: F.mix(set.base, set.deep, k), stroke: F.mix(F.INK.pen, set.core, 0.45), 'stroke-width': fx(lw * 0.6), 'stroke-linejoin': 'round' }, p);
    F.el('path', { d: F.I.halfTone([ch], F.I.LIGHT, depth), fill: F.mix(set.deep, set.core, 0.25 + 0.3 * k), 'fill-rule': 'evenodd' }, p);
  }
}
/** an uneven lobe about [u, v], its radii ru and rv, turned by tilt (deg), in a pin's frame M */
const lobe = (M, u, v, ru, rv, tilt = 0, i = 0) => F.I.spline(Array.from({ length: 9 }, (_, j) => {
  const b = (j / 9) * 2 * Math.PI, k = 1 + 0.09 * Math.sin(2 * b + i * 2.1) + 0.05 * Math.sin(3 * b + i), U = Math.cos(b) * ru * k, V = Math.sin(b) * rv * k, c = Math.cos(tilt * D2R), s = Math.sin(tilt * D2R);
  return M([u + U * c - V * s, v + U * s + V * c]);
}), true, 0.5);
// the four domains of HER2's outer part, [u, v, ru, rv, tilt] × its height: two up the stem, two side by side at the top
// with a notch between them, where an antibody's arm sits
const HER2 = [[0.03, 0.27, 0.13, 0.15, 14], [-0.07, 0.52, 0.175, 0.16, -28], [0.18, 0.76, 0.16, 0.2, -10], [-0.17, 0.83, 0.175, 0.17, 24]], NOTCH = 0.93;
/** the antibodies' target on the cancer cell (HER2), len tall from (x, y) along ang; side: ±1, which way round it stands */
function her2(p, { x, y, ang, len, side = 1 }) {
  const g = F.g(p, { class: 'fk-pin' }), M = pinFrame(x, y, ang), set = F.MOL.antigen, lw = F.clamp(len / 17, 0.85, 1.3);
  stalk(g, [[0, -0.6], [0.02 * len * side, 0.08 * len], [0.03 * len * side, 0.2 * len]].map(M), Math.max(1.4, len * 0.09), lw, set.deep);
  lobes(g, HER2.map(([u, v, ru, rv, t], i) => ({ ch: lobe(M, side * u * len, v * len, ru * len, rv * len, side * t, i), set, k: [0.35, 0.5, 0.7, 0.6][i] })), lw, len * 0.07);
  return g;
}

function compose(h) {
  const T = TIERS[h.tier], k = T.k;
  const rc = h.S(HERO.R.cancer), rt = h.S(HERO.R.lymphocyte);

  // the far plane: other cells of the tumour (focusHero prints the layer in the ground's colour)
  for (const [deg, kk, seed] of T.far) {
    const [x, y] = h.rim(deg, kk);
    refine(F.cancerCell(h.far, { x, y, r: rc, seed }), { lw: HERO.line(rc), nucleus: { at: [0.1, -0.12], k: 0.8 } });
  }

  // the tumour: the scene's largest shapes, a step lighter than a subject, so that the CAR T cell on
  // it is the picture's dark; each nucleus off-centre, clear of the plate's edge
  const cells = T.tumour.map(([u, v, seed, nu]) => {
    const [x, y] = h.P(u, v);
    return refine(lift(F.cancerCell(h.back, { x, y, r: rc, seed }), PLATFORM[0], PLATFORM[1]), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });
  });

  // its surface antigens: the antibodies' target (HER2), no two neighbours the same way round, and the CAR's own, a
  // round head on a stalk
  const high = Math.max(8, h.S(0.108) * k), agLen = Math.max(3, h.S(0.036) * k), agR = Math.max(2.6, h.S(0.032) * k);
  const agG = F.g(h.main, { class: 'inth-antigens' });
  let side = 1;
  const antigen = ([ci, deg, own]) => {
    const [x, y, nd] = cells[ci].edge(deg, -0.4);
    if (own) return her2(agG, { x, y, ang: nd, len: high, side: (side = -side) });
    return { ...F.antigenPin(agG, { x, y, ang: nd, len: agLen, r: agR }), nd };
  };
  // one whose notch stands at (hx, hy): its foot on the cell's outline straight below
  const antigenAt = (c, [hx, hy]) => {
    const [x, y] = c.edge(Math.atan2(hy - c.y, hx - c.x) / D2R, -0.4);
    her2(agG, { x, y, ang: Math.atan2(hy - y, hx - x) / D2R, len: Math.hypot(hx - x, hy - y) / NOTCH, side: (side = -side) });
  };
  for (const b of T.bare) antigen(b);

  // the drug antibodies: each holds two antigens by its arm tips, its stem (the drug's dark hinge)
  // pointing out, near upright, so that it reads as a Y
  const ySize = Math.max(7, h.S(0.084) * k), ys = ySize / 7;
  const yG = F.g(h.front, { class: 'inth-drugs' });
  const drugs = T.ys.map(([ci, deg, from, bend, lean = 0]) => {
    const c = cells[ci];
    const [mx, my, nd] = c.edge(deg);
    const ya = -90 + (F.lerp(nd, -90, 0.6) + 90) + lean;
    const n = [Math.cos(ya * D2R), Math.sin(ya * D2R)], across = [-n[1], n[0]];
    const lift0 = high * NOTCH + 6 * ys;
    const hinge = [mx + n[0] * lift0, my + n[1] * lift0];
    for (const sg of [-1, 1]) antigenAt(c, [hinge[0] - n[0] * 6 * ys + across[0] * sg * 5.5 * ys, hinge[1] - n[1] * 6 * ys + across[1] * sg * 5.5 * ys]);
    const grp = F.g(yG);
    const { knot } = F.yPin(grp, { x: 0, y: 0, ang: ya, size: ySize, variant: 'drug', lobed: true });
    knot.setAttribute('stroke-width', fx(knot.getAttribute('stroke-width') * HINGE));
    return { grp, way: [h.P(...from), h.P(...bend), hinge] };
  });

  // the CAR T cell, docked: an activated killer crawling toward the tumour, its granules at its
  // front, its CAR's scFv on one antigen
  const dock = antigen(T.dock);
  const u = [Math.cos(dock.nd * D2R), Math.sin(dock.nd * D2R)];
  const pol = dock.nd + 180;
  const carSize = Math.max(8, h.S(0.1) * k);
  // from the antigen's crown to the membrane: the crown on the floor of the scFv's dimple
  const carTip = F.REACH.car({ size: carSize }).dock;
  const probe = F.tCell(F.g(null), { x: 0, y: 0, r: rt, kind: 'cd8', state: 'activated', polarity: pol });
  const front = Math.hypot(...probe.edge(pol, 0).slice(0, 2));
  const K = [dock.tip[0] + u[0] * (carTip + front - 0.4), dock.tip[1] + u[1] * (carTip + front - 0.4)];
  const tG = F.g(h.main, { class: 'inth-cart' });
  const cell = refine(F.tCell(tG, { x: 0, y: 0, r: rt, kind: 'cd8', state: 'activated', polarity: pol, seed: 2, granules: !h.thumb, level: 'M' }), { lw: HERO.line(rt) });
  const carG = F.g(tG);
  for (const [o, tilt] of T.car) {
    const [x, y, nd] = cell.edge(pol + o, -0.4);
    F.carPin(carG, { x, y, ang: nd + tilt, size: carSize * 0.74 });
  }
  const [px, py] = cell.edge(pol, -0.4);
  F.carPin(carG, { x: px, y: py, ang: pol, size: carSize });

  // recognition at the contact, in the killer's line colour: the ring alone (no chip in a hero)
  const cc = [dock.tip[0] - u[0] * agR * 0.6, dock.tip[1] - u[1] * agR * 0.6];
  const ringR = Math.max(7, (agR * 2 + carSize * 0.5) * 0.98);
  const ring = F.recognition(h.front, { x: cc[0], y: cc[1], r: ringR, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });

  // Coley's bacteria: chains of streptococci in the tissue by the tumour, touching nothing
  const w = Math.max(6, h.S(BUG) * (h.thumb ? 1.5 : 1)), tone = bugTone(h.ground);
  const bugs = T.chains.map(([cu, cv, heading, n, bend]) => {
    const [x, y] = h.P(cu, cv);
    strepChain(h.back, { x, y, w, heading, n, bend, tone });
    return [x, y];
  });
  for (const [ru, rv, ang] of T.rods) {
    const [x, y] = h.P(ru, rv);
    F.bacterium(h.back, { x, y, len: w * 3, w, ang, flagella: 1, seed: 5, tone });
    bugs.push([x, y]);
  }
  const B = [bugs.reduce((s, q) => s + q[0], 0) / bugs.length, bugs.reduce((s, q) => s + q[1], 0) / bugs.length];

  // the CAR T cell comes whole from beyond the plate's edge
  let away = 0;
  while (away < h.W + h.H && h.dist(K[0] + u[0] * away, K[1] + u[1] * away) > -(front + carSize * 1.2)) away += 2;
  return { B, K, tG, away, u, drugs, ring: ring.grp };
}

function render({ a, b }, h, d) {
  if (!d.K) return;
  const q = F.clamp(1 - a + b, 0, 1);
  // the antibodies arrive one after another, arms first, each down a bend from beyond the plate's edge
  d.drugs.forEach(({ grp, way: [a0, a1, a2] }, i) => {
    const t = F.smooth(F.seg(q, ...Y_IN[i])), at = (k) => (1 - t) * (1 - t) * a0[k] + 2 * t * (1 - t) * a1[k] + t * t * a2[k];
    grp.setAttribute('transform', `translate(${fx(at(0))} ${fx(at(1))})`);
  });
  // then the CAR T cell comes in along the docking line and docks
  const t = F.smooth(F.seg(q, T_IN[0], T_IN[1]));
  const off = (1 - t) * d.away;
  d.tG.setAttribute('transform', `translate(${fx(d.K[0] + d.u[0] * off)} ${fx(d.K[1] + d.u[1] * off)})`);
  F.setAlpha(d.ring, F.seg(q, RING_IN[0], RING_IN[1]));
}
