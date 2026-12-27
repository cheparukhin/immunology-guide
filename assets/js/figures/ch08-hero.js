// ch08-hero (Focus): releasing a brake, in one picture. A killer T cell (Prussian blue, the subject)
// is docked on a cancer cell, its receptor on a neoantigen in MHC class I, with the recognition ring
// round the contact. The cancer cell, the largest shape, is drawn a step lighter than a subject (the
// platform: lift) and carries PD-L1 (two carmine domains, one on the other) and MHC class I with self peptides. The T
// cell's PD-1 (one domain, deep ink blue, its face notched) are capped by drug antibodies (ochre, their hinges dark:
// the drug sign), each with the end of one arm in PD-1's notch, so the PD-L1 that held them stand free, facing empty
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
const DOCK = { len: 0.06, r: 0.036, ring: 1.85 };                 // ring: the recognition ring's radius, × the cup's
// the brake and the drug, in su: PD-1's domain (its radius), its stalk's share of a PD-1–PD-L1 pair's span and,
// where it faces no PD-L1, its length (× the domain's radius), PD-L1's two domains, and a drug antibody's size
// (yPin: arms 8.1/7 and stem 7/7 of it)
const PD1 = { r: 0.031, share: 0.55, stalk: 2.9 };
// a freed PD-L1's clear air (× its domain radius: a little more than its head's width) and how far it
// may lean off its membrane's normal
const PDL1 = { r: 0.03, len: 0.05, clear: 3.7, lean: 56 };
const YS = 0.086;
const REST = 1.12;                 // the resting T cell's radius, × the radius the blast is drawn for: waking, it grows by about an eighth
const HINGE = { k: 0.8, min: 1.5 };   // a drug antibody's hinge, × the kit's width (the weight of the stalks round it), and never under min px
const ROOT = 3.4;                 // px of a receptor's stalk under the T cell's contour
// OKLab L: the cancer cell's step above a subject's tone: enough to keep the T cell the picture's dark, and still well off the ground
const PLATFORM = 0.025;
// a Y's geometry (marks.js yPin, in units of size / 7): the arm's length and its angle off the stem
const ARM = Math.hypot(5.5, 6), SPLAY = Math.atan2(5.5, 6) / D2R;
// Per tier (su from the scene origin, the cancer cell's centre; angles in screen degrees, 0 east, 90 south):
//   k       the cells' scale, × HERO.R; m the molecules' scale; ring, clear: the recognition ring's
//           size and a freed PD-L1's clear air, if not DOCK.ring and PDL1.clear
//   cancer  the cancer cell: centre, seed, nucleus offset (× its radius, from its centre)
//   contact where on the cancer cell the MHC with the neoantigen stands; the T cell docks on it
//   pairs   PD-1 on the T cell's flanks, each with a PD-L1 opposite on the cancer cell: the side of the
//           contact (−1, 1), how far off the contact's axis the pair stands (× the T cell's radius), and
//           how far a free PD-1 turns out of the gap (deg), where the antibody holds it; share: its stalk's,
//           if not PD1.share; splay: how much further off the axis its PD-L1 stands (× the T cell's radius)
//   back    PD-1 on the T cell's far side, deg from its way to the contact, with no PD-L1 to meet
//   pdl1    more PD-L1 round the cancer cell: [deg from the contact, tilt off its membrane's normal]
//   mhc     more MHC class I round it, holding self peptides (the same): the dock's is not its only one
//   free    drug antibodies not yet bound: where (su), and the way the stem points (deg): each its own, and
//           it drifts in from that side, arms first
//   gran    the granules a switched-on T cell masses at its front (waking()'s GRAN.front): which of them
//   far     cancer cells of the tumour on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus   the point the frame centres on
const TIERS = {
  lens: {
    k: 1, m: 1,
    cancer: { at: [0, 0], seed: 8, nuc: [0.2, 0.18] },
    contact: -150,
    pairs: [{ side: -1, lat: 0.84, turn: 104 }, { side: 1, lat: 0.84, turn: 92 }],
    back: [214],
    pdl1: [[62, 8], [-84, -7]],
    mhc: [[195, 6]],
    free: [{ at: [0.2, -0.72], ang: -38 }, { at: [-0.14, -0.98], ang: -128 }],
    far: [[150, 1, 33], [12, 0.96, 31], [-98, 1.08, 35]],
    focus: [-0.36, -0.26],
  },
  band: {
    k: 1, m: 1.26, ring: 1.65, clear: 5,
    cancer: { at: [0, 0], seed: 8, nuc: [0.2, 0.14] },
    contact: -170,
    pairs: [{ side: -1, lat: 1.02, turn: 84 }, { side: 1, lat: 1, turn: 82, share: 0.62, splay: 0.32 }],
    back: [196],
    pdl1: [[74, -7], [124, 7], [-124, -6]],
    mhc: [[180, 7]],
    free: [{ at: [-1.36, 0.42], ang: 76 }],
    far: [[-14, 1.02, 31], [16, 1, 35], [177, 1.1, 33]],
    focus: [-0.42, -0.02],
  },
  thumb: {
    k: 0.9, m: 1.2,
    cancer: { at: [0, 0], seed: 8, nuc: [-0.08, -0.08] },
    contact: -148,
    pairs: [{ side: -1, lat: 0.8, turn: 84 }],
    back: [64],
    pdl1: [],
    mhc: [],
    free: [],
    gran: [0, 1, 2, 3],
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
 * a drug antibody bound by one arm to a pin whose notch lies at `face`, the pin pointing along `dir`:
 * the arm's end sits in the notch, and the stem turns off it to the side `sg` (±1).
 * → { H: the hinge, ang: the stem's way }
 */
function boundY(face, dir, sg, size) {
  return { H: F.polar(face[0], face[1], (ARM * size) / 7, dir), ang: dir + sg * SPLAY };
}

function compose(h) {
  const T = TIERS[h.tier], m = T.m;
  const rc = h.S(HERO.R.cancer * T.k), rt = h.S(HERO.R.lymphocyte * T.k);
  const M = (u) => h.S(u * m);
  const pinLen = Math.max(4, M(DOCK.len)), pr = Math.max(2.4, M(DOCK.r));
  const tLen = Math.max(3, rt * 0.28), cup = pr * 1.25;
  // from the membrane to a T cell's edge, docked: the peptide's crown on the floor of the receptor's notch
  const held = { len: Math.max(1, pinLen - 0.5 * pr), r: pr }, reach = F.REACH.mut(held).dock + F.REACH.tcr({ len: tLen, cup }).dock - 0.4;
  const lwT = HERO.line(rt);
  const pdR = Math.max(1.8, M(PD1.r)), plR = Math.max(1.7, M(PDL1.r)), yS = Math.max(6, M(YS));

  // the far plane: cancer cells of the tumour, cut by the plate (focusHero prints them in the ground's colour)
  for (const [deg, k, seed] of T.far) {
    const [x, y] = h.rim(deg, k), rf = h.S(HERO.R.cancer * 0.9);
    cancer(h.far, x, y, rf, seed, [0.14, -0.12]);
  }

  // the cancer cell, the platform: a step lighter than a subject, so that the T cell is the picture's dark
  // (what stands on it is drawn behind it, so that each foot goes in under its contour)
  const pinG = F.g(h.back, { class: 'ch8h-pins' }), pdl1G = F.g(h.back, { class: 'ch8h-pdl1' });
  const [cx, cy] = h.P(...T.cancer.at);
  const cell = lift(cancer(h.back, cx, cy, rc, T.cancer.seed, T.cancer.nuc), PLATFORM, 1.1);
  const fromCancer = (pt) => dist(pt, [cx, cy]);

  // the contact: MHC class I holding a neoantigen (grey, its changed residue vermilion), and the T cell's way to it
  const [mx, my, nd] = cell.edge(T.contact, 0.4);
  const mhc = F.mutPin(pinG, { x: mx, y: my, ang: nd, ...held });
  const tw = nd + 180, n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];

  // the T cell, docked by the point P of its membrane: held back (resting, its granules at its back), then
  // switched on (a blast crawling into the contact, its granules massed at its front). The body does not turn, so
  // the light stays upper left.
  const P = [mx + n[0] * reach, my + n[1] * reach], pd1G = F.g(h.main, { class: 'ch8h-pd1' });
  const wake = waking(h.main, { P, tw, pol: tw, r: rt, seed: 2, lw: lwT, level: 'M', rested: true, cls: 'ch8h-t', pins: [{ a: 0, draw: (p, { x, y }) => F.tcrPin(p, { x: x + n[0] * ROOT, y: y + n[1] * ROOT, ang: tw, len: tLen + ROOT, cup }) }], gran: T.gran });
  // its two forms, resting and switched on: where each PD-1 stands on them
  const looks = wake.forms.map((c, i) => ({ cell: c, C: wake.C[i], pd1: [] }));
  const foot = (L, deg) => { const [x, y, a] = L.cell.edge(deg, -1.6); return { A: [L.C[0] + x, L.C[1] + y], nrm: a }; };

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
      for (const s of [-1, 1]) { const e = cell.edge(T.contact + s * a, -1.2); if (sgnOf(lat(e)) === sg && Math.abs(lat(e)) >= off) return e; }
    }
    return cell.edge(T.contact, 0.4);
  };
  const pdl1Tip = (len) => F.REACH.pdl1({ len, r: plR }).tip;
  // (PD-L1's nose in PD-1's notch)
  const heads = F.REACH.pd1({ len: 0, r: pdR }).dock + F.REACH.pdl1({ len: 0, r: plR }).dock;
  const brakes = T.pairs.map(({ side, lat: k, turn, share = PD1.share, splay = 0 }) => {
    const { A } = footAt(looks[0], side, rt * k), sg = sgnOf(lat(A)), [bx, by, nB] = cancerAt(sg, rt * (k + splay)), B = [bx, by], D = dist(A, B);
    // the stalks share what the heads leave of the span
    const lenP = Math.max(3, (D - heads) * share), lenL = Math.max(plR * 2, (D - heads - lenP) / 0.36);
    return { side, k, sg, turn, B, nB, lenP, lenL };
  });
  const pdLen = pdR * PD1.stalk;
  const pd1s = [...brakes.map((b) => ({ b })), ...T.back.map((o) => ({ deg: tw + o, b: null }))];

  // each PD-1: held back, one on a flank points at its PD-L1 (bound face to face); free, it turns out of the gap
  // by `turn`. One on the far side points straight out.
  for (const L of looks) {
    for (const P of pd1s) {
      const { A, nrm } = P.b ? footAt(L, P.b.side, rt * P.b.k) : foot(L, P.deg);
      let bound = nrm, free = nrm;
      if (P.b) {
        bound = angTo(A, P.b.B);
        free = [tw - P.b.turn, tw + P.b.turn].reduce((u, v) => (lat(F.polar(A[0], A[1], 10, v)) * P.b.sg > lat(F.polar(A[0], A[1], 10, u)) * P.b.sg ? v : u));
      }
      L.pd1.push({ A, bound, free, len: P.b ? P.b.lenP : pdLen });
    }
  }
  // (each drawn about its foot, in the pose it has in the key picture; render() moves it with the membrane and turns it)
  const pd1El = pd1s.map((_, i) => {
    const { free, len } = looks[1].pd1[i], grp = F.g(pd1G);
    F.pd1Pin(grp, { x: 0, y: 0, ang: free, len, r: pdR });
    pocket(grp, free, len, pdR);
    return grp;
  });

  // the drug on each PD-1, in both looks: bound by one arm, its stem turned away from the cancer cell
  // (drawn in the pose it has in the key picture, so that the light is right there; render() turns it from that pose)
  const yG = F.g(h.front, { class: 'ch8h-drug' });
  const drug = (p, ang) => { const { knot } = F.yPin(p, { x: 0, y: 0, ang, size: yS, variant: 'drug', lobed: true }); const w = +knot.getAttribute('stroke-width'); knot.setAttribute('stroke-width', fx(Math.min(w, Math.max(w * HINGE.k, HINGE.min)))); };
  const ys = pd1s.map((P, i) => {
    const poses = looks.map((L) => {
      const q = L.pd1[i], face = F.polar(q.A[0], q.A[1], F.REACH.pd1({ len: q.len, r: pdR }).dock, q.free);
      const cand = [-1, 1].map((sg) => boundY(face, q.free, sg, yS));
      return cand.reduce((a, b) => (fromCancer(F.polar(...a.H, yS, a.ang)) >= fromCancer(F.polar(...b.H, yS, b.ang)) ? a : b));
    });
    const grp = F.g(yG);
    drug(grp, poses[1].ang);
    return { grp, poses, e: SETOFF[i] ?? SETOFF.at(-1) };
  });

  // PD-L1 on the cancer cell: one opposite each flank PD-1, the rest round the cell, straight out
  const ringR = cup * (T.ring ?? DOCK.ring);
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
    for (let w = 0; w <= 120 && clear(bound + swing) < (T.clear ?? PDL1.clear) * plR; w += 2) {
      swing = [swing, ...[-w, w].filter(ok)].reduce((p, c) => (clear(bound + c) > clear(bound + p) ? c : p));
    }
    return { wrap, B: b.B, swing };
  });
  for (const [deg, tilt] of T.pdl1) {
    const [x, y, a] = cell.edge(T.contact + deg, -0.6);
    F.pdl1Pin(pdl1G, { x, y, ang: a + tilt, len: h.S(PDL1.len * m), r: plR });
  }

  // MHC class I elsewhere on the cancer cell, holding self peptides: three quarters of the dock's size
  for (const [deg, tilt] of T.mhc) {
    const [x, y, a] = cell.edge(T.contact + deg, 0.4);
    F.mhcPin(pinG, { x, y, ang: a + tilt, len: pinLen * 0.75, r: pr * 0.75, role: 'pep' });
  }

  // recognition at the contact, in the killer's line colour: the ring alone (no "+" chip in a picture
  // without text)
  F.recognition(h.front, { x: mhc.head[0], y: mhc.head[1], r: ringR, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });

  // drug antibodies on their way in
  const frees = T.free.map((f) => {
    const grp = F.g(yG);
    const [x, y] = h.P(...f.at), { ang } = f;
    drug(grp, ang);
    return { grp, H: [x, y], ang };
  });

  return { C: wake.C[0], rt, wake, looks, pd1El, ys, pairs, frees, far: h.S(0.55) };
}

/**
 * PD-1's pocket: the shallow notch in its outer face, lit, in which PD-L1's nose sits or an antibody's arm (a pin about the
 * origin that points along ang, its stalk len long, its domain of radius r)
 */
function pocket(p, ang, len, r) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), at = ([u, v]) => { const o = len + v * r; return [c * o - s * u * r, s * o + c * u * r]; };
  F.el('path', { d: F.I.toD(F.I.spline([[-0.86, 0.5], [-0.5, 0.2], [0.02, 0.16], [0.52, 0.42], [0.72, 0.84], [0.42, 0.93], [0.04, 0.74], [-0.46, 0.68]].map(at)), 2), fill: F.mix(F.MOL.pd1.paper, F.MOL.pd1.base, 0.3) }, p);
}

/** a drawn cell's outline as a radial function of the angle (rad) about its centre, its microvilli laid down a little */
function radial(poly, n = 240) {
  const cut = (i) => { const a = (i / n) * 2 * Math.PI + 1e-4; return F.I.rayHit(poly, 0, 0, a).t; };
  const raw = Array.from({ length: n }, (_, i) => cut(i)), W = [1, 2, 3, 4, 5, 4, 3, 2, 1], tab = raw.map((_, i) => W.reduce((s, w, k) => s + w * raw[(i + k - 4 + n) % n], 0) / 25);
  return (a) => { const u = ((((a * n) / (2 * Math.PI)) % n) + n) % n, i = Math.floor(u), f = u - i; return tab[i] * (1 - f) + tab[(i + 1) % n] * f; };
}
/** where a killer's granules lie, [deg off the way it faces, × its radius]: massed at a blast's front, or at a resting cell's back */
const GRAN = { front: [[-24, 0.62], [-6, 0.86], [14, 0.84], [29, 0.6], [3, 0.67]], back: [[146, 0.68], [164, 0.8], [180, 0.68], [197, 0.8], [215, 0.7]] };
/**
 * A killer T cell that wakes: one cell all the way from rest to the blast, its outline, nucleus, pins and granules going
 * together, about the point P of its membrane that it holds its contact by. Never two bodies at once: the kit's own
 * drawing of it at rest until it stirs, then one body reshaped, which ends as the kit's own drawing of the blast.
 *   tw        deg, from its centre to P; pol: the way the blast faces
 *   pins      [{ a, draw(p, { x, y, ang }, at) }]: what stands on its membrane, a deg on from P (at: its foot on the page, on the blast)
 *   gran      which of the granules (GRAN) it has, all of them without it; rested: whether the resting cell has them already, at its back
 * → { grp, set(on), C: [its centre at rest, the blast's], forms: [the resting cell, the blast], each about the origin }
 */
function waking(p, { P, tw, pol, r, seed, lw, level, pins, gran = null, rested = false, cls = '' }) {
  const grp = F.g(p, { class: cls }), ridersG = F.g(grp), u = [Math.cos(tw * D2R), Math.sin(tw * D2R)];
  // (its nucleus is notched on the side the blast will face; where the granules lie at its back it stands forward of them)
  const r0 = r * REST, rest = refine(F.killerT(grp, { x: 0, y: 0, r: r0, seed, granules: false, level, hof: pol, nucleus: { r: 0.6 } }), { lw });
  if (rested) rest.nucleus.move(...F.polar(0, 0, r0 * 0.17, pol));
  const cell = refine(F.killerT(grp, { x: 0, y: 0, r, state: 'activated', polarity: pol, granules: false, seed, level, nucleus: { r: 0.62 } }), { lw });
  const forms = [rest, cell], R = forms.map((c) => radial(c.poly())), far = forms.map((c) => Math.hypot(...c.edge(tw, 0).slice(0, 2)));
  const home = cell.outline(), N = cell.nucleus, n0 = [rest.nucleus.x, rest.nucleus.y], n1 = [N.x, N.y], k0 = rest.nucleus.r / N.r;
  const spots = (gran || GRAN.front.map((_, i) => i)).map((i) => {
    const [a, d] = GRAN.front[i];
    const g = F.g(grp);
    F.granule(g, { x: 0, y: 0, r: Math.max(1.3, r * 0.085) * (0.92 + 0.08 * (i % 3)), seed: i + 1 });
    const [a0, d0] = GRAN.back[i];
    // (brought forward, each goes round its own side of the nucleus)
    return { g, at: (on) => F.polar(0, 0, rested ? F.lerp(d0 * r0, d * r, on) + r * 0.12 * Math.sin(Math.PI * on) : d * r, pol + (rested ? F.lerp(a0, a0 < 180 ? a : a + 360, on) : a)) };
  });
  const riders = pins.map(({ a, draw }) => {
    const [f0, f1] = forms.map((c) => c.edge(tw + a, -0.6)), g = F.g(ridersG);
    draw(g, { x: f1[0], y: f1[1], ang: f1[2] }, [P[0] - u[0] * far[1] + f1[0], P[1] - u[1] * far[1] + f1[1]]);
    return { g, f0, f1, turn: a ? angDiff(f0[2], f1[2]) : 0 };
  });
  const mid = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  return {
    grp, forms, C: far.map((d) => [P[0] - u[0] * d, P[1] - u[1] * d]),
    set(on) {
      const d = F.lerp(far[0], far[1], on), [nx, ny] = mid(n0, n1, on);
      grp.setAttribute('transform', `translate(${fx(P[0] - u[0] * d)} ${fx(P[1] - u[1] * d)})`);
      rest.grp.style.display = on > 0 ? 'none' : ''; cell.grp.style.display = on > 0 ? '' : 'none';
      if (on > 0) { cell.body.set(on >= 1 ? home : F.blobD(0, 0, (a) => F.lerp(R[0](a), R[1](a), on), { n: 120 })); N.move(nx, ny).scale(F.lerp(k0, 1, on)); }
      for (const q of riders) { const [x, y] = mid(q.f0, q.f1, on); q.g.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(q.turn * (1 - on))}) translate(${fx(-q.f1[0])} ${fx(-q.f1[1])})`); }
      spots.forEach((q, i) => {
        // made as it wakes, one after another, or brought from its back to its front
        const [x, y] = q.at(on), k = rested ? 1 : F.smooth(F.seg(on, 0.35 + i * 0.09, 0.62 + i * 0.09));
        q.g.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) scale(${fx(k)})`); q.g.style.display = k > 0.02 ? '' : 'none';
      });
    },
  };
}

function render({ a, b }, h, d) {
  if (!d.looks) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const on = F.smooth(F.seg(q, ON[0], ON[1]));
  d.wake.set(on);
  d.ys.forEach((y, i) => {
    // its way in: along its stem, arms first, from beyond its place; it seats as its PD-1 lets go
    const u = F.seg(q, y.e, y.e + WAY), go = F.smooth(F.seg(u, 1 - LETGO, 1));
    const P0 = y.poses[0], P1 = y.poses[1];
    const ang = P0.ang + angDiff(P1.ang, P0.ang) * on;
    const H = [F.lerp(P0.H[0], P1.H[0], on), F.lerp(P0.H[1], P1.H[1], on)];
    const [x, y2] = F.polar(H[0], H[1], d.far * (1 - F.smooth(u)), ang);
    y.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y2)}) rotate(${fx(ang - P1.ang)})`);
    F.setAlpha(y.grp, F.seg(u, 0, 0.12));
    // its PD-1 turns from its PD-L1 to the antibody, and goes with the membrane as the cell swells
    const [p0, p1] = d.looks.map((L) => L.pd1[i]), pa = p0.bound + angDiff(p0.free, p0.bound) * go + angDiff(p1.free, p0.free) * on;
    d.pd1El[i].setAttribute('transform', `translate(${fx(F.lerp(p0.A[0], p1.A[0], on))} ${fx(F.lerp(p0.A[1], p1.A[1], on))}) rotate(${fx(pa - p1.free)})`);
    const L = d.pairs[i];
    if (L) L.wrap.setAttribute('transform', `rotate(${fx(L.swing * go)} ${fx(L.B[0])} ${fx(L.B[1])})`);
  });
  for (const f of d.frees) {
    const u = F.smooth(F.seg(q, 0.12, 0.56));
    const [x, y] = F.polar(f.H[0], f.H[1], d.far * (1 - u), f.ang);
    f.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    F.setAlpha(f.grp, F.seg(q, 0.12, 0.2));
  }
}
