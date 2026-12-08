// ch08-hero (Focus): releasing a brake, in one picture. A killer T cell (Prussian blue, the subject)
// is docked on a cancer cell, its receptor on a neoantigen in MHC class I, with the recognition ring
// round the contact. The cancer cell, the largest shape, is drawn a step lighter than a subject (the
// platform: lift) and carries PD-L1 (light carmine stacks) and MHC class I with self peptides. The T
// cell's PD-1 (ink squares) are capped by drug antibodies (ochre Ys, their stems drawn dark: the drug
// sign), each bound by one arm on PD-1's face, so the PD-L1 that held them stand free, facing empty
// space. The T cell has switched on: the activated form, a blast crawling into its contact with its
// granules (payload green) massed at its front. More of the drug is on its way in (not in the thumb). The drug is on the T cell, never on the cancer cell. Cells
// of the tumour stand behind, on the far plane. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the brake on (no drug; each
// PD-1 bound face to face to a PD-L1; the T cell docked and ringed but resting, its granules at its
// back) to the key picture. Moving the pointer in toward the T cell brings the drug in: each antibody
// arrives, its PD-1 lets go of PD-L1 and turns into the antibody's arm, and then the T cell switches
// on. Entering the plate, or hovering or focusing the Next card, replays it: a quick rewind, then the
// drug arrives again. Leaving returns to the key picture; reduced motion jumps. Decorative
// (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// the dock, in su: drawn large, so that the fit reads without a sign (FIGURE-AUDIT §6, Signs): the MHC
// pin's stalk and its peptide bead; the T cell's receptor cup is 1.25 × the bead
const DOCK = { len: 0.06, r: 0.036, ring: 1.85 };
// the brake and the drug, in su: PD-1's square head (half its side), PD-L1's domains, the stalks' share
// of a PD-1–PD-L1 pair's span, and a drug Y's size (yPin: arms 8.1/7 and stem 7/7 of it)
const PD1 = { r: 0.026, share: 0.55 };
// a freed PD-L1's clear air (× its domain radius: a little more than its head's width) and how far it
// may lean off its membrane's normal
const PDL1 = { r: 0.026, len: 0.05, clear: 2.5, lean: 64 };
const YS = 0.062;
// a Y's geometry (marks.js yPin, in units of size / 7): the arm's length and its angle off the stem
const ARM = Math.hypot(5.5, 6), SPLAY = Math.atan2(5.5, 6) / D2R;
// Per tier (su from the scene origin, the cancer cell's centre; angles in screen degrees, 0 east, 90 south):
//   k       the cells' scale, × HERO.R; m the molecules' scale
//   cancer  the cancer cell: centre, seed, nucleus offset (× its radius, from its centre)
//   contact where on the cancer cell the MHC with the neoantigen stands; the T cell docks on it
//   pairs   PD-1 on the T cell's flanks, each with a PD-L1 opposite on the cancer cell: the side of the
//           contact (−1, 1), how far off the contact's axis the pair stands (× the T cell's radius), and
//           how far a free PD-1 turns out of the gap (deg), where the antibody holds it
//   back    PD-1 on the T cell's far side, deg from its way to the contact, with no PD-L1 to meet
//   pdl1    more PD-L1 round the cancer cell (deg from the contact)
//   mhc     more MHC class I round it, holding self peptides (deg from the contact): the dock's is not
//           its only one
//   free    drug antibodies not yet bound: where (su), the bound one whose pose each keeps, and a turn
//   far     cancer cells of the tumour on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus   the point the frame centres on
const TIERS = {
  lens: {
    k: 1, m: 1,
    cancer: { at: [0, 0], seed: 8, nuc: [0.2, 0.18] },
    contact: -136,
    pairs: [{ side: -1, lat: 0.78, turn: 84 }, { side: 1, lat: 0.78, turn: 84 }],
    back: [214],
    pdl1: [62, -84],
    mhc: [195],
    free: [{ at: [0.3, -0.84], like: 0, turn: -6 }, { at: [0.06, -1.06], like: 0, turn: 6 }],
    far: [[150, 1, 33], [12, 0.96, 31], [-98, 1.08, 35]],
    focus: [-0.32, -0.3],
  },
  band: {
    k: 1, m: 1,
    cancer: { at: [0, 0], seed: 8, nuc: [0.2, 0.14] },
    contact: -170,
    pairs: [{ side: -1, lat: 0.78, turn: 84 }, { side: 1, lat: 0.78, turn: 84 }],
    back: [196],
    pdl1: [64, 124, -124],
    mhc: [180],
    free: [{ at: [-1.32, 0.16], like: 1, turn: 10 }],
    far: [[-14, 1.02, 31], [16, 1, 35], [180, 1.02, 33]],
    focus: [-0.42, -0.02],
  },
  thumb: {
    k: 0.9, m: 1.2,
    cancer: { at: [0, 0], seed: 8, nuc: [-0.08, -0.08] },
    contact: -138,
    pairs: [{ side: -1, lat: 0.8, turn: 84 }],
    back: [64],
    pdl1: [],
    mhc: [],
    free: [],
    far: [],
    focus: [-0.3, -0.28],
  },
};
// the story along q: when each bound antibody sets off (q) and how long its way in takes; when its
// PD-1 lets go of PD-L1 (the last share of its way); when the T cell switches on; and the progress past
// which a pointer completes the story (every antibody is seated by then)
const SETOFF = [0.04, 0.14, 0.24], WAY = 0.34, LETGO = 0.3;
const ON = [0.62, 0.94], DONE = 0.6;

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress in toward the T cell (1 without a point): q rewinds quickly, then follows b.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.5, 1) };
  await focusHero(ctx, {
    seed: 8,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      // past DONE the story completes: the T cell is never left half switched on
      target: (p, h, d) => { const v = p && d.C ? inward(p, d.C, d.rt, h) : 1; return { a: 1, b: v >= DONE ? 1 : v }; },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const angTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const fx = (v) => Math.round(v * 100) / 100;
/** the story's progress at a pointer: 0 at the plate's edge, 1 on the T cell, along the ray from it */
function inward(p, C, rt, h) {
  const d = dist(p, C), u = [(p[0] - C[0]) / (d || 1), (p[1] - C[1]) / (d || 1)];
  let lo = 0, hi = h.W + h.H;                           // where that ray leaves the frame
  for (let i = 0; i < 24; i++) { const t = (lo + hi) / 2; if (h.dist(C[0] + u[0] * t, C[1] + u[1] * t) > 0) lo = t; else hi = t; }
  return F.clamp(1 - (d - rt * 1.3) / Math.max(1, lo - rt * 1.3), 0, 1);
}

/** a cancer cell: one fine contour, its nucleus at `nuc` (× r) from the centre, off it */
function cancer(p, x, y, r, seed, nuc) {
  const cell = F.cancerCell(p, { x, y, r, seed, emph: 'subject' });
  const [nx, ny] = cell.at.nucleus;
  return refine(cell, { lw: HERO.line(r), nucleus: { at: [nuc[0] - (nx - x) / cell.r, nuc[1] - (ny - y) / cell.r], k: 0.86 } });
}

/**
 * a drug Y bound by one arm on the face of a pin whose tip is at `tip`, the pin pointing along `dir`:
 * the arm meets the face head on, and the stem turns off it to the side `sg` (±1).
 * → { H: the hinge, ang: the stem's way }
 */
function boundY(tip, dir, sg, size) {
  const s = size / 7, out = 2.3 * s + ARM * s;          // the arm's round end touches the face
  return { H: F.polar(tip[0], tip[1], out, dir), ang: dir + sg * SPLAY };
}

function compose(h) {
  const T = TIERS[h.tier], m = T.m;
  const rc = h.S(HERO.R.cancer * T.k), rt = h.S(HERO.R.lymphocyte * T.k);
  const M = (u) => h.S(u * m);
  const pinLen = Math.max(4, M(DOCK.len)), pr = Math.max(2.4, M(DOCK.r));
  const tLen = Math.max(3, rt * 0.28), cup = pr * 1.25;
  const reach = pinLen + pr - 0.6 + tLen + cup * 0.55;          // from the membrane to a T cell's edge, docked
  const lwT = HERO.line(rt);
  const pdR = Math.max(1.8, M(PD1.r)), plR = Math.max(1.7, M(PDL1.r)), yS = Math.max(6, M(YS));

  // the far plane: cancer cells of the tumour, cut by the plate (focusHero prints them in the ground's colour)
  for (const [deg, k, seed] of T.far) {
    const [x, y] = h.rim(deg, k), rf = h.S(HERO.R.cancer * 0.9);
    cancer(h.far, x, y, rf, seed, [0.14, -0.12]);
  }

  // the cancer cell, the platform: a step lighter than a subject, so that the T cell is the picture's dark
  const pdl1G = F.g(h.main, { class: 'ch8h-pdl1' });
  const [cx, cy] = h.P(...T.cancer.at);
  const cell = lift(cancer(h.back, cx, cy, rc, T.cancer.seed, T.cancer.nuc));
  const fromCancer = (pt) => dist(pt, [cx, cy]);

  // the contact: MHC class I holding a neoantigen (vermilion), and the T cell's way to it
  const pinG = F.g(h.main, { class: 'ch8h-pins' });
  const [mx, my, nd] = cell.edge(T.contact, 0.4);
  const mhc = F.mhcPin(pinG, { x: mx, y: my, ang: nd, len: pinLen, r: pr, role: 'hot' });
  const tw = nd + 180, n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
  // the T cell's centre docked, resting and switched on (the blast's front is farther from its centre)
  const probe = F.killerT(F.g(null), { x: 0, y: 0, r: rt, state: 'activated', polarity: tw });
  const front = Math.hypot(...probe.edge(tw, 0).slice(0, 2));
  const C0 = [mx + n[0] * (reach + rt), my + n[1] * (reach + rt)];
  const C1 = [mx + n[0] * (reach + front), my + n[1] * (reach + front)];

  // the T cell, two looks docked on the same peptide: held back (resting, its granules at its back) and
  // switched on (a blast crawling into the contact, its granules massed at its front). Neither turns,
  // so the light stays upper left.
  const tG = F.g(h.main, { class: 'ch8h-t' });
  const looks = [['resting', C0], ['activated', C1]].map(([state, C]) => {
    const grp = F.g(tG, { transform: `translate(${fx(C[0])} ${fx(C[1])})` });
    const c = refine(F.killerT(grp, { x: 0, y: 0, r: rt, state, polarity: tw, seed: 2, granules: true }), { lw: lwT });
    const [px, py] = c.edge(tw, -0.6);
    F.tcrPin(grp, { x: px, y: py, ang: tw, len: tLen, cup });
    return { grp, cell: c, C, pd1: [] };
  });
  const foot = (L, deg) => { const [x, y, a] = L.cell.edge(deg, -0.6); return { A: [L.C[0] + x, L.C[1] + y], nrm: a }; };

  // PD-1 on the flanks, each with a PD-L1 opposite across the gap, both parallel to the contact's axis
  // at `lat` × rt off it (clear of the dock and its ring): lat() measures across the axis
  const lat = (pt) => (pt[0] - mx) * -n[1] + (pt[1] - my) * n[0];
  const sgnOf = (v) => (v < 0 ? -1 : 1);
  // the point of a look's outline (or the cancer cell's) on the side facing the other cell, `off` px across the axis
  const footAt = (L, side, off) => {
    for (let a = 0; a <= 100; a += 0.5) { const f = foot(L, tw + side * a); if (Math.abs(lat(f.A)) >= off) return f; }
    return foot(L, tw + side * 100);
  };
  const cancerAt = (sg, off) => {
    for (let a = 0; a <= 90; a += 0.5) {
      for (const s of [-1, 1]) { const e = cell.edge(T.contact + s * a, 0.4); if (sgnOf(lat(e)) === sg && Math.abs(lat(e)) >= off) return e; }
    }
    return cell.edge(T.contact, 0.4);
  };
  const pdl1Tip = (len) => len * 0.36 + 0.4 + 2.78 * plR;
  const heads = pdR + pdl1Tip(0);
  const brakes = T.pairs.map(({ side, lat: k, turn }) => {
    const { A } = footAt(looks[0], side, rt * k), sg = sgnOf(lat(A)), [bx, by, nB] = cancerAt(sg, rt * k), B = [bx, by], D = dist(A, B);
    // the stalks share what the heads leave of the span
    const lenP = Math.max(3, (D - heads) * PD1.share), lenL = Math.max(plR * 2, (D - heads - lenP) / 0.36);
    return { side, k, sg, turn, B, nB, lenP, lenL };
  });
  const pdLen = brakes.length ? brakes[0].lenP : M(0.05);
  const pd1s = [...brakes.map((b) => ({ b })), ...T.back.map((o) => ({ deg: tw + o, b: null }))];

  // each look's PD-1: drawn in its own wrapper, turned about its foot by render(). In the held-back
  // look a flank PD-1 points at its PD-L1 (bound face to face); free, it turns out of the gap by `turn`.
  // One on the far side points straight out.
  for (const L of looks) {
    for (const P of pd1s) {
      const { A, nrm } = P.b ? footAt(L, P.b.side, rt * P.b.k) : foot(L, P.deg);
      let bound = nrm, free = nrm;
      if (P.b) {
        bound = angTo(A, P.b.B);
        free = [tw - P.b.turn, tw + P.b.turn].reduce((u, v) => (lat(F.polar(A[0], A[1], 10, v)) * P.b.sg > lat(F.polar(A[0], A[1], 10, u)) * P.b.sg ? v : u));
      }
      const len = P.b ? P.b.lenP : pdLen, drawn = L === looks[0] ? bound : free;
      const wrap = F.g(L.grp);
      F.pd1Pin(wrap, { x: A[0] - L.C[0], y: A[1] - L.C[1], ang: drawn, len, r: pdR });
      L.pd1.push({ wrap, A, bound: drawn, free, foot: [A[0] - L.C[0], A[1] - L.C[1]], len });
    }
  }

  // the drug on each PD-1, in both looks: bound by one arm, its stem turned away from the cancer cell
  const yG = F.g(h.front, { class: 'ch8h-drug' });
  const ys = pd1s.map((P, i) => {
    const poses = looks.map((L) => {
      const q = L.pd1[i], tip = F.polar(q.A[0], q.A[1], q.len + pdR, q.free);
      const cand = [-1, 1].map((sg) => boundY(tip, q.free, sg, yS));
      return cand.reduce((a, b) => (fromCancer(F.polar(...a.H, yS, a.ang)) >= fromCancer(F.polar(...b.H, yS, b.ang)) ? a : b));
    });
    const grp = F.g(yG);
    F.yPin(grp, { x: 0, y: 0, ang: 0, size: yS, variant: 'drug' });
    return { grp, poses, e: SETOFF[i] ?? SETOFF.at(-1) };
  });

  // PD-L1 on the cancer cell: one opposite each flank PD-1, the rest round the cell, straight out
  const ringR = cup * DOCK.ring;
  const tOutline = Array.from({ length: 120 }, (_, i) => foot(looks[1], i * 3).A);
  const pd1Heads = looks[1].pd1.map((q) => F.polar(q.A[0], q.A[1], q.len, q.free));
  const yPts = ys.flatMap(({ poses: [, y] }) => [y.H, ...[-1, 1].map((sg) => F.polar(y.H[0], y.H[1], (ARM * yS) / 7, y.ang + 180 + sg * SPLAY))]);
  const pairs = brakes.map((b, i) => {
    const wrap = F.g(pdl1G);
    const A0 = looks[0].pd1[i].A, bound = angTo(b.B, A0);
    F.pdl1Pin(wrap, { x: b.B[0], y: b.B[1], ang: bound, len: b.lenL, r: plR });
    // free, it turns from where PD-1 was, as little as leaves clear air (more than its head's width)
    // round its head: from the switched-on T cell (a blast, larger than the resting cell it was bound
    // to), from every PD-1 and from the antibodies (the PD-L1's two domains, against the blast's
    // outline, the PD-1 heads and the antibodies' hinges and arm tips), so it faces empty space; it
    // leans no more than PDL1.lean off its membrane's normal
    const tipAt = (a, t) => F.polar(b.B[0], b.B[1], t, a), tip = pdl1Tip(b.lenL);
    const doms = (a) => [tip - plR * 0.65, tip - plR * 1.95].map((t) => tipAt(a, t));
    const clear = (a) => Math.min(...doms(a).map((c) => Math.min(
      Math.min(...tOutline.map((p) => dist(p, c))) - plR,
      ...pd1Heads.map((p) => dist(p, c) - plR - pdR * 1.2),
      ...yPts.map((p) => dist(p, c) - plR - yS * 0.33),
      dist(mhc.head, c) - ringR - plR)));
    const ok = (s) => Math.abs(angDiff(bound + s, b.nB)) <= PDL1.lean;
    let swing = 0;
    for (let w = 0; w <= 120 && clear(bound + swing) < PDL1.clear * plR; w += 2) {
      swing = [swing, ...[-w, w].filter(ok)].reduce((p, c) => (clear(bound + c) > clear(bound + p) ? c : p));
    }
    return { wrap, B: b.B, swing };
  });
  for (const deg of T.pdl1) {
    const [x, y, a] = cell.edge(T.contact + deg, 0.4);
    F.pdl1Pin(pdl1G, { x, y, ang: a, len: h.S(PDL1.len * m), r: plR });
  }

  // MHC class I elsewhere on the cancer cell, holding self peptides: three quarters of the dock's size
  for (const deg of T.mhc) {
    const [x, y, a] = cell.edge(T.contact + deg, 0.4);
    F.mhcPin(pinG, { x, y, ang: a, len: pinLen * 0.75, r: pr * 0.75, role: 'pep' });
  }

  // recognition at the contact, in the killer's line colour: the ring alone (no "+" chip in a picture
  // without text)
  F.recognition(h.front, { x: mhc.head[0], y: mhc.head[1], r: ringR, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });

  // drug antibodies on their way in, each in the pose of a bound one, a little turned
  const frees = T.free.map((f) => {
    const grp = F.g(yG);
    F.yPin(grp, { x: 0, y: 0, ang: 0, size: yS, variant: 'drug' });
    const [x, y] = h.P(...f.at);
    return { grp, H: [x, y], ang: ys[f.like].poses[1].ang + f.turn };
  });

  return { C: C0, rt, looks, ys, pairs, frees, far: h.S(0.55) };
}

function render({ a, b }, h, d) {
  if (!d.looks) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const on = F.smooth(F.seg(q, ON[0], ON[1]));
  const [rest, act] = d.looks;
  F.setAlpha(act.grp, F.seg(on, 0, 0.6));
  F.setAlpha(rest.grp, 1 - F.seg(on, 0.6, 1));
  d.ys.forEach((y, i) => {
    // its way in: along its stem, arms first, from beyond its place; it seats as its PD-1 lets go
    const u = F.seg(q, y.e, y.e + WAY), go = F.smooth(F.seg(u, 1 - LETGO, 1));
    const P0 = y.poses[0], P1 = y.poses[1];
    const ang = P0.ang + angDiff(P1.ang, P0.ang) * on;
    const H = [F.lerp(P0.H[0], P1.H[0], on), F.lerp(P0.H[1], P1.H[1], on)];
    const [x, y2] = F.polar(H[0], H[1], d.far * (1 - F.smooth(u)), ang);
    y.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y2)}) rotate(${fx(ang)})`);
    F.setAlpha(y.grp, F.seg(u, 0, 0.12));
    // the held-back look's PD-1 turns from its PD-L1 to the antibody
    const p = rest.pd1[i];
    if (p) p.wrap.setAttribute('transform', `rotate(${fx(angDiff(p.free, p.bound) * go)} ${fx(p.foot[0])} ${fx(p.foot[1])})`);
    const L = d.pairs[i];
    if (L) L.wrap.setAttribute('transform', `rotate(${fx(L.swing * go)} ${fx(L.B[0])} ${fx(L.B[1])})`);
  });
  for (const f of d.frees) {
    const u = F.smooth(F.seg(q, 0.3, 0.8));
    const [x, y] = F.polar(f.H[0], f.H[1], d.far * (1 - u), f.ang);
    f.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(f.ang)})`);
    F.setAlpha(f.grp, F.seg(q, 0.3, 0.36));
  }
}
