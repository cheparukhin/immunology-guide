// ch01-scale · Figure 1.1 "Seven powers of ten", on the Focus kit (assets/js/focus/).
//
// A continuous zoom from a hand to the amino acids where an antibody's arm tip meets a virus spike,
// in eight stops a factor of ten apart (width of view 10 cm × 10^−z, z from 0 to 7). Every stop is a
// drawing to scale standing on one ruler of ten divisions. Its dashed frame, the next view in the
// plate's proportions, stands on exactly one division, bold and named under the ruler ("Next view:
// 1 µm"), so the next picture is one division of this one, and what the frame holds is drawn by both
// stops in one place: the fingertip, its ridges, a capillary loop's tip, a T cell, a virus particle, a
// spike's head. Readout top left, ruler at the foot, one deep subject on open cream.
//
// Camera: each stop's scene is drawn once per layout in its own units (the view's px at that stop).
// Zooming from stop k to k+1 scales scene k by m = 10^t about the point that carries its frame onto
// the whole view, and scene k+1 by m/10 inside that frame; the next scene fades in over the last
// third of the approach as the old one pales (from the fingertip's surface to the cut through it the
// dissolve comes earlier: a change of viewpoint, not a zoom into matching detail). Ruler and readout
// run continuously: the old divisions spread apart while tenths appear between them and grow into
// the new ones. Labels belong to their stop and show only near it.
//
// Controls (as on main): Play all / Pause (a tour to the last stop), zoom out / in one step, a
// slider that moves continuously and settles on the nearest stop on release, a button for each stop
// under it, a horizontal drag on the stage, the slider's arrow keys and Home / End. Reduced motion:
// stops only, with a short crossfade, and no tour. The caption is the nearest stop's step; "What if a
// T cell were your height?" opens the scaled-up comparison. Hover, tap or keyboard names the parts.
// QA hook: fig._s1.jump(z) shows any zoom value at once (tools/states/ch01-scale.json).
import * as F from '../focus/index.js';

const ID = 'ch01-scale';
const { INK, ROLE, el, g, fx, mix, tone, ramp, polar, polyD, circleD } = F;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
// the view (to scale) over a 38 px ruler rail; desktop 1152 × 684, tablet 4:3, phone 4:5
const LAYOUTS = { desktop: { w: 1152, h: 722 }, tablet: { w: 600, h: 488 }, compact: { w: 328, h: 448 } };
const RAIL = 38;
const LAST = 7;
const AB_K = 0.85;   // the IgG's domain scale at stop 7 (and, shrunk, at stop 6): see scene7

// ------------------------------------------------------------------ reader-facing text
const STOPS = [
  { w: '10 cm', spoken: '10 centimeters', plain: 'a hundred millimeters' },
  { w: '1 cm', spoken: '1 centimeter', plain: 'ten millimeters' },
  { w: '1 mm', spoken: '1 millimeter', plain: 'one millimeter' },
  { w: '100 µm', spoken: '100 micrometers', plain: 'a tenth of a millimeter' },
  { w: '10 µm', spoken: '10 micrometers', plain: 'a hundredth of a millimeter' },
  { w: '1 µm', spoken: '1 micrometer', plain: 'a thousandth of a millimeter' },
  { w: '100 nm', spoken: '100 nanometers', plain: 'a ten-thousandth of a millimeter' },
  { w: '10 nm', spoken: '10 nanometers', plain: 'a hundred-thousandth of a millimeter' },
];
// the bold division's name under the ruler at each stop (the next view's width; at the last, one division)
const NEXT = ['1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm'];
// "What if a T cell were your height?" (the draft's data; scale factor 1.7 m / 7 µm ≈ 240,000)
const SPACE = 'You would stand about 400 km tall, roughly the altitude at which the International Space Station orbits.';
const TALL = [
  SPACE, SPACE, SPACE,
  'A red blood cell would be about as wide as you are tall; a macrophage would be as tall as a giraffe (4–5 m).',
  'The bacterium would be the size of a house cat (~0.5 m).',
  'Each virus particle would be the size of a grape (~2.5 cm).',
  'Each antibody would be the size of a sesame seed (~3 mm).',
  'Each amino acid would be about the size of the finest grains of sand (~0.15 mm).',
];
const SOURCE = 'Sizes: Milo and Phillips, Cell Biology by the Numbers (2015); Reth 2013 (lymphocyte); Klein 2020 (virus particle and spikes); Tan 2008 (antibody). A composite scene: each stop is drawn to scale.';

/** a length in metres → "320 µm" (two significant figures, a sensible unit) */
function fmtLen(m) {
  const units = [['cm', 1e-2], ['mm', 1e-3], ['µm', 1e-6], ['nm', 1e-9]];
  let i = m >= 0.995e-2 ? 0 : m >= 0.995e-3 ? 1 : m >= 0.995e-6 ? 2 : 3;
  let v = Number((m / units[i][1]).toPrecision(2));
  if (v >= 1000 && i > 0) { i -= 1; v = Number((m / units[i][1]).toPrecision(2)); }
  return `${v} ${units[i][0]}`;
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  finger: ['Fingertip', 'Its pad carries the ridges of a fingerprint. The dashed frame on it is the next view.'],
  hand: ['Hand', 'About 19 cm from wrist to fingertip; this view is 10 cm wide.'],
  ridges: ['Fingerprint ridges', 'Raised lines of skin about 0.5 mm apart that help the finger grip.'],
  pores: ['Sweat pores', 'The openings of sweat glands, in a row along each ridge.'],
  corneum: ['Dead outer layer', 'Flattened dead skin cells packed with keratin, shed and renewed from below.'],
  living: ['Living layers', 'Skin cells about 15 µm across. They divide at the bottom and move up as they mature.'],
  loop: ['Capillary loop', 'The smallest kind of blood vessel. One loop rises into each fold of the dermis.'],
  dermis: ['Dermis', 'The connective tissue under the skin’s cells, with its blood vessels and nerves.'],
  cap: ['Capillary', 'A blood vessel so narrow that red blood cells pass through it one at a time.'],
  rbc: ['Red blood cell', 'A disc 7–8 µm wide with no nucleus. It carries oxygen.'],
  tcell: ['T cell', 'A memory T cell living in the skin: about 7 µm across, most of it nucleus.'],
  mac: ['Macrophage', 'A resident macrophage, about 18 µm across. It eats debris and microbes.'],
  skin: ['Skin cell', 'One of the cells of the epidermis, 10–20 µm across.'],
  bm: ['Basement membrane', 'A thin sheet of protein under the skin’s cells, between them and the dermis.'],
  nucleus: ['Nucleus', 'Holds the cell’s DNA. In a resting T cell it fills most of the cell.'],
  villi: ['Microvilli', 'Short finger-like projections of the T cell’s membrane, about 0.1 µm thick.'],
  bact: ['Bacterium', 'A complete living cell about 2 µm long. Its DNA lies in the cell’s interior, not in a nucleus.'],
  specks: ['Virus particles', 'About 0.1 µm each: at this size, specks.'],
  virion: ['Virus particle', 'About 90–100 nm across: RNA packed with protein, in a membrane envelope studded with spikes.'],
  env: ['Envelope', 'The virus’s membrane, a double layer of fat taken from the cell it last left.'],
  ab: ['Antibody', 'A Y-shaped protein about 15 nm across. Each of its two arm tips is a binding site.'],
  edge: ['T cell', 'Its edge at this zoom: the whole cell is about 7 µm across, some 70 particles wide.'],
  spike: ['Spike', 'A protein about 25 nm tall: a head 16 nm long on a stalk that crosses the envelope.'],
  hinge: ['Hinge', 'Where the antibody’s two arms and its stem meet. It lets the arms swing.'],
  inside: ['RNA and protein', 'The virus’s genes (RNA), packed with protein inside the envelope.'],
  aa: ['Amino acid', 'One building block of a protein, about 0.6 nm across.'],
  armtip: ['Antibody arm tip', 'Two folded domains, one from each of the antibody’s chains (heavy and light).'],
  head: ['Spike head', 'The top of one spike. Its shape is what this antibody recognizes.'],
};

// ================================================================== geometry per layout
// Every scene is designed in units of one ruler division, u = W / 10, so every stop is to scale at
// every width. The chain is solved here: what a frame holds is the next scene shrunk ten times.
function geom(name, W, Hv) {
  const C = name === 'compact', T = name === 'tablet';
  const u = W / 10, fh = Hv / 10;
  const pk = (d, t, c) => (C ? c : T ? t : d);
  const U = (p) => [p[0] * u, p[1] * u];
  const G = { name, C, T, u, W, Hv, fh, pk };
  G.read = pk({ m: 24, cy: 34, vy: 72, py: 92 }, { m: 18, cy: 30, vy: 68, py: 88 }, { m: 14, cy: 26, vy: 62, py: 81 });

  // ---- stop 1: a hand, palm up (HANDM), placed by its index fingertip: the tip (u), the way the index
  // points (deg, on the page) and m, the thumb's side (−1: above the index, fingers pointing left, on a
  // wide plate; +1: left of it, upright, on a phone). The frame stands on the index's pad.
  const H1 = pk({ tip: [8.95, 2.6], ang: -15, m: 1, thumb: 18, frame: [8, 1.85] },
    { tip: [8.95, 3.55], ang: -15, m: 1, thumb: 19, frame: [8, 2.8] },
    { tip: [4.35, 3.1], ang: -97.1, m: 1, thumb: 30, frame: [4, 2.75], core: [5.3, 4.0] });
  G.s1 = handGeom(H1, u);
  G.f = [];
  G.f[0] = U(H1.frame);
  // ---- stop 2: the pad's ridges, a whorl round the core; the fingertip's edge crosses the view
  G.s2 = { core: [(G.s1.core[0] - G.f[0][0]) * 10, (G.s1.core[1] - G.f[0][1]) * 10] };
  G.f[1] = U(pk([6, 3.5], [6, 4.2], [4, 6.2]));
  // ---- stop 3: the skin cut across. Junction: papillae every 2.5u (two per ridge), tops at xp;
  // the frame stands on the papilla whose top is stop 4's basement-membrane apex
  const s3 = pk({ s0: 0.95, j0: 3.5, plex: 5.0 }, { s0: 1.85, j0: 4.5, plex: 6.4 }, { s0: 3.4, j0: 6.3, plex: 8.7 });
  s3.xp = 6.52; s3.sa = 0.45; s3.corn = 1.35; s3.ja = 0.4;
  s3.yS = (x) => (s3.s0 + s3.sa * (1 - Math.cos((TAU * (x / u - s3.xp + 1.25)) / 5)) / 2) * u;
  s3.yC = (x) => s3.yS(x) + s3.corn * u;
  s3.yJ = (x) => (s3.j0 - s3.ja * Math.cos((TAU * (x / u - s3.xp)) / 2.5)) * u;
  G.s3 = s3;
  const apex4 = pk(0.868, 1.1, 2.9);   // stop 4's basement membrane at its apex (u)
  G.f[2] = [6 * u, s3.yJ(s3.xp * u) - (apex4 * u) / 10];
  // ---- stop 4: the papilla's top. The basement membrane is stop 3's junction ten times larger.
  const f2 = G.f[2];
  G.s4 = {
    bm: (x) => (s3.yJ(f2[0] + x / 10) - f2[1]) * 10,
    loopX: [4.4 * u, 6.0 * u], loopTop: apex4 * u + 0.95 * u, tube: 0.9 * u,
    mac: U(pk([1.5, 4.9], [1.5, 5.6], [2.0, 9.9])),
  };
  G.f[3] = U(pk([7, 2.6], [7, 3.0], [7, 5.0]));
  // ---- stop 5: the T cell (7 divisions), the bacterium (2), virus specks in the frame
  G.s5 = pk(
    { cell: [6.5, 5.2], frame: [6, 1.207], dimY: 0.85, bact: [1.45, 3.9, -58] },
    { cell: [6.5, 5.45], frame: [6, 1.327], dimY: 1.0, bact: [1.5, 4.6, -58] },
    { cell: [3.5, 7.4], frame: [3, 2.86], dimY: 11.25, bact: [8.6, 4.65, -62] });
  G.f[4] = U(G.s5.frame);
  G.s4.tcell = [G.f[3][0] + G.s5.cell[0] * u / 10, G.f[3][1] + G.s5.cell[1] * u / 10];
  G.s4.bact = [G.f[3][0] + G.s5.bact[0] * u / 10, G.f[3][1] + G.s5.bact[1] * u / 10, G.s5.bact[2]];
  // ---- stop 7 first (stop 6's frame is fixed by it): the top of one particle and its spikes.
  // A spike's rotation is its angle round the particle + 90 + dt.
  const D7 = U(pk([5.36, 9.375], [5.36, 10.75], [5.36, 15.0]));
  G.s7 = {
    c: D7, R: 4.51 * u,
    spikes: C ? [{ a: -90, dt: 3, emph: 'subject', ab: 'subject' }, { a: -121, dt: 12, emph: 'context', ab: null }]
      : [{ a: -90, dt: 3, emph: 'subject', ab: 'subject' }, { a: -60, dt: -16, emph: 'context', ab: 'context' }, { a: -120, dt: 10, emph: 'context', ab: null }],
  };
  // the bound arm leans 11° on desktop; on narrower plates 40–45°, so at stop 8 it comes in from the
  // upper right and leaves the readout's corner clear
  G.abTilt = pk(8, 37, 42);
  const sp0 = spikeGeom(D7[0], D7[1], G.s7.R, -90, 3, u / 10);
  G.s7.seat = sp0.seat;
  // ---- stop 6: four particles above the T cell's edge; the deep one is stop 7's particle
  const V6 = pk([[5.536, 2.6, 'subject'], [2.34, 3.65, 'context'], [8.4, 1.37, 'context'], [9.05, 3.9, 'context']],
    [[5.536, 3.3, 'subject'], [2.3, 4.6, 'context'], [8.4, 1.8, 'context'], [8.9, 5.0, 'context']],
    [[5.536, 6.0, 'subject'], [2.0, 8.3, 'context'], [8.3, 3.7, 'context'], [8.6, 8.6, 'context']]);
  G.s6 = { virions: V6.map(([x, y, e]) => ({ x: x * u, y: y * u, emph: e })), r: 0.451 * u };
  G.f[5] = [V6[0][0] * u - D7[0] / 10, V6[0][1] * u - D7[1] / 10];
  const f4 = G.f[4];
  G.s6.cell = [(G.s5.cell[0] * u - f4[0]) * 10, (G.s5.cell[1] * u - f4[1]) * 10];
  G.s6.cellR = 35 * u;
  // ---- stop 8: the contact, centred where stop 7's frame put it
  const my = pk(3.54, 5.4, 9.0) * u;
  G.f[6] = [5 * u, G.s7.seat[1] - my / 10];
  G.s8 = { mx: (G.s7.seat[0] - 5 * u) * 10, my, tilt: 3 + G.abTilt };
  // the bold division at each stop: its frame's column; at the last stop, one division
  G.bar = G.f.map((f) => [f[0], f[0] + u]);
  G.bar[7] = [5 * u, 6 * u];
  return G;
}

// ================================================================== local parts (kit requests)
const HR = ramp('healthy');
const HAND = {
  ctx: { lit: mix(HR.body, HR.mid, 0.42), sh: mix(HR.body, HR.mid, 0.62), line: mix(HR.rim, HR.mid, 0.4) },
  sub: { lit: HR.mid, sh: mix(HR.mid, HR.rim, 0.2), line: HR.rim },
};

/**
 * A finger or the thumb, palm side, from its tip to its base crease and on into the palm by ext (so the
 * hand's outline is one union): the whole digit, the part from the tip to the crease (deep, for the
 * index), its open contour, the pad, and its creases (two pairs on a finger, one on the thumb).
 */
function fingerGeom(tip, base, wt, wb, { ext = 0, thumb = false } = {}) {
  const ax = base[0] - tip[0], ay = base[1] - tip[1], len = Math.hypot(ax, ay);
  const a = [ax / len, ay / len], n = [-a[1], a[0]];
  // the cap is a half disc of radius rc; the sides leave it with the same half-width (no step, which
  // stop 2 would show ten times larger), taper to the base and swell a little over each segment's pad,
  // so the creases fall at the waists
  const rc = wt / 2, J = thumb ? [0.45 * len] : [0.33 * len, 0.64 * len];
  const bump = (s, s0, s1, k) => (s > s0 && s < s1 ? k * wt * Math.sin((Math.PI * (s - s0)) / (s1 - s0)) : 0);
  const segs = [rc, ...J, len];
  const hw = (s) => {
    let h = rc + (wb / 2 - rc) * clamp((s - rc) / (len - rc), 0, 1);
    for (let i = 0; i < segs.length - 1; i++) h += bump(s, segs[i], segs[i + 1], i === 0 ? 0.03 : 0.02);
    return h;
  };
  const at = (s, side, k = 1) => [tip[0] + a[0] * s + n[0] * hw(s) * side * k, tip[1] + a[1] * s + n[1] * hw(s) * side * k];
  // a point on the outline itself (round the cap near the tip), k of the way out from the axis
  const rim = (s, side, k = 1) => { const h = s < rc ? Math.sqrt(Math.max(0, rc * rc - (rc - s) * (rc - s))) : hw(s); return [tip[0] + a[0] * s + n[0] * h * side * k, tip[1] + a[1] * s + n[1] * h * side * k]; };
  const Tc = [tip[0] + a[0] * rc, tip[1] + a[1] * rc];
  const cap = [];
  for (let i = 0; i <= 96; i++) { const th = -Math.PI / 2 + (i / 96) * Math.PI; cap.push([Tc[0] - a[0] * rc * Math.cos(th) + n[0] * rc * Math.sin(th), Tc[1] - a[1] * rc * Math.cos(th) + n[1] * rc * Math.sin(th)]); }
  const side = (sg, s1) => { const pts = []; for (let i = 0; i <= 64; i++) pts.push(at(rc + ((s1 - rc) * i) / 64, sg)); return pts; };
  const plus = side(1, len + ext), minus = side(-1, len + ext);
  const pts = [...cap, ...plus, ...minus.slice().reverse()];
  // a crease: a shallow curve across the digit, bowed toward the tip
  const quad = (A, M, B) => `M${fx(A[0])},${fx(A[1])}Q${fx(M[0])},${fx(M[1])} ${fx(B[0])},${fx(B[1])}`;
  const crease = (s, bw, k = 0.9) => { const A = at(s, -1, k), B = at(s, 1, k); return [A, [(A[0] + B[0]) / 2 - a[0] * bw, (A[1] + B[1]) / 2 - a[1] * bw], B]; };
  const J0 = J[0], bw = wt * 0.08;
  const creases = J.map((s, i) => quad(...crease(s, bw)) + quad(...crease(s + wt * (i ? 0.07 : 0.06), bw))).join('');
  // the pad: from the tip to the first crease, which closes it (the deep fingertip, and the print's clip)
  const [cA, cM, cB] = crease(J0, bw, 1), cC = [];
  for (let i = 1; i < 16; i++) { const t = i / 16; cC.push([0, 1].map((k) => (1 - t) * (1 - t) * cB[k] + 2 * t * (1 - t) * cM[k] + t * t * cA[k])); }
  const pL = side(1, J0), mL = side(-1, J0);
  return {
    fill: polyD(pts, true),
    pad: polyD([...cap, ...pL, ...cC, ...mL.slice().reverse()], true),
    padEdge: polyD([...mL.slice().reverse(), ...cap, ...pL]),
    padCrease: quad(cA, cM, cB),
    creases,
    pts, a, n, len, at, rim, rc,
  };
}

// The hand at stop 1, in cm in its own frame: palm side up, fingers along +y, the thumb toward −x.
// b: where a digit leaves the palm (a finger's palmar crease; the thumb's crease with its ball); len: b
// to the tip; wt, wb: widths at the tip and at b; fan: the digit's angle off the hand's axis, toward the
// thumb (deg). An adult's: index 1.6–1.9 cm wide, the hand 19 cm from wrist to fingertip.
const HANDM = {
  index: { b: [-2.7, -0.35], len: 6.2, wt: 1.55, wb: 1.85, fan: 7 },
  middle: { b: [-0.85, 0], len: 6.9, wt: 1.6, wb: 1.9, fan: 1 },
  ring: { b: [0.98, -0.42], len: 6.4, wt: 1.5, wb: 1.8, fan: -5 },
  little: { b: [2.65, -1.4], len: 5.0, wt: 1.35, wb: 1.6, fan: -12 },
  thumb: { b: [-4.05, -3.4], len: 5.3, wt: 1.8, wb: 2.25, fan: 30 },
};
/** the hand placed on the page (geom's H1): its digits, palm and creases in px */
function handGeom(H, u) {
  const th = (H.ang + H.m * HANDM.index.fan) * D2R;   // the hand's axis (the index points fan° off it)
  const ey = [Math.cos(th), Math.sin(th)], ex = [-H.m * Math.sin(th), H.m * Math.cos(th)];
  const dg = (k) => (k === 'thumb' && H.thumb != null ? { ...HANDM.thumb, fan: H.thumb } : HANDM[k]);
  const dir = (d) => [-Math.sin(d.fan * D2R), Math.cos(d.fan * D2R)], nrm = (d) => [Math.cos(d.fan * D2R), Math.sin(d.fan * D2R)];
  // a digit's point t cm from b toward its tip, k half-widths toward the little finger
  const hwL = (d, t) => (d.wb + (d.wt - d.wb) * clamp(t / d.len, 0, 1)) / 2;
  const on = (d, t, k = 0) => { const D = dir(d), N = nrm(d), h = hwL(d, t) * k; return [d.b[0] + D[0] * t + N[0] * h, d.b[1] + D[1] * t + N[1] * h]; };
  const ix = dg('index'), T0 = on(ix, ix.len);
  const loc = (l) => [l[0] * ex[0] + l[1] * ey[0], l[0] * ex[1] + l[1] * ey[1]];
  const O = [H.tip[0] - loc(T0)[0], H.tip[1] - loc(T0)[1]];
  const P = (l) => { const q = loc(l); return [(O[0] + q[0]) * u, (O[1] + q[1]) * u]; };
  const digits = {};
  for (const k of ['index', 'middle', 'ring', 'little', 'thumb']) {
    const d = dg(k);
    digits[k] = { tip: P(on(d, d.len)), base: P(d.b), wt: d.wt * u, wb: d.wb * u, ext: (k === 'thumb' ? 1.6 : 1.5) * u };
  }
  // the palm: the web from the index to the thumb, the ball of the thumb, the wrist, the little finger's
  // edge, then the webs between the fingers. Each web is a fillet tangent to the two edges it joins: the
  // curve from a point r out along one edge, through the edges' meeting point, to the point r out along
  // the other (r: the thumb's web reaches the index's crease; between fingers 0.35 cm)
  const tb = dg('thumb'), mi = dg('middle'), ri = dg('ring'), li = dg('little');
  const edge = (d, k) => { const D = dir(d), N = nrm(d), dh = (k * (d.wt - d.wb)) / (2 * d.len), q = [D[0] + N[0] * dh, D[1] + N[1] * dh], l = Math.hypot(q[0], q[1]); return { p: on(d, 0, k), d: [q[0] / l, q[1] / l] }; };
  const fillet = (e1, e2, r, deep = 0.55) => {
    const den = e1.d[0] * e2.d[1] - e1.d[1] * e2.d[0];
    const s = ((e2.p[0] - e1.p[0]) * e2.d[1] - (e2.p[1] - e1.p[1]) * e2.d[0]) / den;
    const X = [e1.p[0] + e1.d[0] * s, e1.p[1] + e1.d[1] * s];
    const rr = r ?? Math.hypot(e1.p[0] - X[0], e1.p[1] - X[1]);
    const A = [X[0] + e1.d[0] * rr, X[1] + e1.d[1] * rr], B = [X[0] + e2.d[0] * rr, X[1] + e2.d[1] * rr];
    // the web's skin spans the gap: its curve dips only part way toward the meeting point
    const M = [0, 1].map((k) => (A[k] + B[k]) / 2 + (X[k] - (A[k] + B[k]) / 2) * deep), out = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; out.push([0, 1].map((k) => (1 - t) * (1 - t) * A[k] + 2 * t * (1 - t) * M[k] + t * t * B[k])); }
    return out;
  };
  const web = fillet(edge(ix, -1), edge(tb, 1), null, 0.4);
  const outer = F.spline([on(tb, 0.9), on(tb, 0.2, -1), on(tb, -0.9, -1.12), [-4.75, -6.6], [-4.0, -8.8], [-3.1, -11], [-2.6, -12.5], [3.2, -12.5],
    [3.9, -10], [4.25, -7.2], [4.2, -4.6], on(li, -0.3, 1)], 160).pts.map((q) => [q[0], q[1]]);
  const palm = polyD([...web, ...outer, on(li, 0.3), ...fillet(edge(li, -1), edge(ri, 1), 0.9), on(ri, 0.25),
    ...fillet(edge(ri, -1), edge(mi, 1), 0.9), on(mi, 0.25), ...fillet(edge(mi, -1), edge(ix, 1), 0.9), on(ix, 0.25)].map(P), true);
  // the palm's creases: the heart line, the head line and the life line round the ball of the thumb
  const quad = (p0, c, p1) => { const [a0, c0, b0] = [P(p0), P(c), P(p1)]; return `M${fx(a0[0])},${fx(a0[1])}Q${fx(c0[0])},${fx(c0[1])} ${fx(b0[0])},${fx(b0[1])}`; };
  const creases = quad([4.2, -2.8], [1.2, -1.3], [-1.6, -0.65]) + quad(on(ix, -1.1, -1.02), [0, -2.3], [3.6, -4.9]) + quad(on(ix, -1.15, -0.85), [-0.7, -5.2], [-1.6, -10.5]);
  const ixd = digits.index, la = Math.hypot(ixd.base[0] - ixd.tip[0], ixd.base[1] - ixd.tip[1]);
  const core = H.core ? [H.core[0] * u, H.core[1] * u] : [ixd.tip[0] + ((ixd.base[0] - ixd.tip[0]) / la) * 1.45 * u, ixd.tip[1] + ((ixd.base[1] - ixd.tip[1]) / la) * 1.45 * u];
  return { digits, palm, creases, core };
}

/** ridge circles round a whorl's core at a pitch, as one path, limited to radii that reach the box */
function whorlD(cx, cy, pitch, box) {
  const [x0, y0, x1, y1] = box;
  const dx = Math.max(x0 - cx, 0, cx - x1), dy = Math.max(y0 - cy, 0, cy - y1);
  const rMin = Math.hypot(dx, dy), rMax = Math.max(...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
  let d = '';
  const r0 = Math.max(pitch * 0.6, Math.floor(rMin / pitch) * pitch);
  for (let r = r0; r <= rMax + pitch; r += pitch) d += circleD(cx, cy, r);
  return { d, rMin: r0, rMax };
}

/** a spike in its own frame: base on the envelope's outer face, up is away from the particle */
function spikeGeom(cx, cy, R, a, dt, s) {
  const [bx, by] = polar(cx, cy, R + 2.26 * s, a);
  const rot = a + 90 + dt, c = Math.cos(rot * D2R), sn = Math.sin(rot * D2R);
  const W = (x, y) => [bx + (x * c - y * sn) * s, by + (x * sn + y * c) * s];
  return { base: [bx, by], rot, W, seat: W(0, -24.5), top: W(0, -25.2) };
}
/** the spike's head: a club 16 nm tall and 13 nm wide with a shallow seat on top (nm, base at 0) */
function spikeHeadD(W) {
  const P = (x, y) => { const q = W(x, y); return `${fx(q[0])},${fx(q[1])}`; };
  return `M${P(-1.6, -9)}C${P(-5.4, -11.5)} ${P(-7.2, -17)} ${P(-6.4, -21.2)}C${P(-5.9, -24)} ${P(-4.4, -25.2)} ${P(-2.7, -25.1)}Q${P(0, -24.3)} ${P(2.7, -25.1)}C${P(4.4, -25.2)} ${P(5.9, -24)} ${P(6.4, -21.2)}C${P(7.2, -17)} ${P(5.4, -11.5)} ${P(1.6, -9)}Z`;
}
const paleRole = (R, k) => ({ lit: mix(R.lit, INK.plate, k), sh: mix(R.sh, INK.plate, k * 0.9), line: mix(R.line, INK.plate, k * 0.8) });
const spikeRole = (emph) => (emph === 'subject' ? ROLE.virus : paleRole(ROLE.virus, 0.52));
/** a spike at molecular scale (stop 7): its stalk crosses both leaflets of the envelope */
function spike(p, G, sp, s) {
  const grp = g(p, { class: 'sc-spike' });
  const role = spikeRole(sp.emph), { W, rot } = G;
  const stalk = polyD([W(-1.1, 4.6), W(1.1, 4.6), W(1.1, -9.6), W(-1.1, -9.6)], true);
  F.solid(grp, stalk, role, { size: 2.2 * s, line: true, lw: 1.2, rot });
  F.solid(grp, spikeHeadD(W), role, { size: 13 * s, line: true, lw: 1.5, rot });
  // the trimer's three subunits: two seams down the head
  for (const sx of [-1, 1]) { const A = W(sx * 1.5, -24.6), B = W(sx * 2.6, -17), Cq = W(sx * 0.9, -10.4); el('path', { d: `M${fx(A[0])},${fx(A[1])}Q${fx(B[0])},${fx(B[1])} ${fx(Cq[0])},${fx(Cq[1])}`, fill: 'none', stroke: role.line, 'stroke-width': 1, opacity: 0.45 }, grp); }
  return grp;
}
/** a small spike at particle scale (stop 6): the same club, flat */
function spikeSmall(p, W, emph) {
  const role = spikeRole(emph);
  el('path', { d: polyD([W(-1.1, 0), W(1.1, 0), W(1.1, -9.6), W(-1.1, -9.6)], true), fill: role.sh, stroke: role.line, 'stroke-width': 0.6 }, p);
  el('path', { d: spikeHeadD(W), fill: role.lit, stroke: role.line, 'stroke-width': 0.9 }, p);
}

/**
 * An enveloped virus particle (stops 5 and 6): spikes, a membrane envelope, and inside it RNA packed
 * with protein as a few granules. No capsid: a coronavirus has none (the kit's virus() draws one).
 */
function virion(p, { x, y, r, s, spikes, emph = 'subject', seed = 1 }) {
  const grp = g(p, { class: 'sc-virion' });
  const t = tone('virus', emph), q = F.rng(seed * 31 + 3);
  if (r < 9) {
    // a speck: a disc with a few short spikes
    const R = ROLE.virus;
    for (const sp of spikes) { const [x1, y1] = polar(x, y, r, sp.a), [x2, y2] = polar(x, y, r * 1.5, sp.a + sp.dt * 0.3); el('line', { x1, y1, x2, y2, stroke: R.line, 'stroke-width': Math.max(0.8, r * 0.16) }, grp); }
    F.cellBody(grp, circleD(x, y, r), { ...t, lit: mix(t.lit, INK.white, 0.15) }, { size: 2 * r, lw: Math.max(1, r * 0.18) });
    return { grp };
  }
  const env = g(grp);
  for (const sp of spikes) spikeSmall(grp, spikeGeom(x, y, r, sp.a, sp.dt, s).W, emph);
  F.cellBody(env, circleD(x, y, r), { ...t, lit: mix(t.lit, INK.white, 0.3), sh: mix(t.sh, INK.white, 0.3) }, { size: 2 * r, lw: Math.max(1.4, r * 0.06) });
  grp.append(env);
  const inner = g(grp);
  const gc = emph === 'subject' ? mix(t.line, t.lit, 0.35) : mix(t.line, INK.plate, 0.45);
  for (let i = 0; i < 9; i++) { const a = q() * 360, d = r * (0.18 + 0.5 * Math.sqrt(q())); const [gx, gy] = polar(x, y, d, a); el('circle', { cx: gx, cy: gy, r: r * (0.07 + 0.04 * q()), fill: gc }, inner); }
  return { grp, env, inner };
}
/** irregular spike angles round a particle (6–10, tilted), keeping any fixed ones */
function spikeSet(seed, fixed = []) {
  const q = F.rng(seed), out = [...fixed];
  const n = 8 + Math.floor(q() * 2);
  for (let i = 0; i < n; i++) {
    const a = -180 + (i + 0.2 + q() * 0.6) * (360 / n);
    if (out.some((s) => Math.abs(((a - s.a + 540) % 360) - 180) < 24)) continue;
    out.push({ a, dt: (q() - 0.5) * 34 });
  }
  return out;
}

/** a natural antibody bound by one arm tip at particle scale (stop 6): stop 7's IgG shrunk, flat */
function yOneArm(p, at, k) {
  const R = ROLE.ab, grp = g(p, { class: 'sc-yarm' });
  const d = [at.tip1, at.tip2, at.fcEnd].map((q) => `M${fx(at.hinge[0])},${fx(at.hinge[1])}L${fx(q[0])},${fx(q[1])}`).join('');
  el('path', { d, fill: 'none', stroke: R.line, 'stroke-width': 5.6 * k, 'stroke-linecap': 'round', class: 'sc-scale' }, grp);
  el('path', { d, fill: 'none', stroke: R.lit, 'stroke-width': 3.4 * k, 'stroke-linecap': 'round', class: 'sc-scale' }, grp);
  return grp;
}

/** a resting T cell, nearly all nucleus (5.5–6 µm of its 7): the kit's grammar, nucleus at 83 % */
function tCellRest(p, { x, y, r, emph = 'subject', villi = null, detail = false }) {
  const t = tone('cd8', emph), grp = g(p, { class: 'sc-tcell' });
  const lw = r >= 22 ? 3.4 : Math.max(1.6, r * 0.15);
  const d = circleD(x, y, r);
  let villiPath = null;
  if (villi) {
    // microvilli: fingers of membrane, each its own bent capsule rooted just inside the cell (the body,
    // drawn over them, hides the roots), of uneven length, lean and spacing. Each contour drawn twice
    // as wide under all the fills leaves the outline of the cell and its fingers as one shape.
    const fingers = villi.map((f) => villusD(x, y, r, f)), lwV = 2.2;
    for (const fd of [d, ...fingers]) el('path', { d: fd, fill: 'none', stroke: t.line, 'stroke-width': 2 * lwV, 'stroke-linejoin': 'round' }, grp);
    villi.forEach((f, i) => F.solid(grp, fingers[i], t, { size: f.w }));
    F.solid(grp, d, t, { size: 2 * r });
    villiPath = circleD(x, y, r + 0.45 * Math.max(...villi.map((f) => f.L)));
  } else F.cellBody(grp, d, t, { size: 2 * r, lw });
  const nr = r * 0.83, nc = [x + r * 0.05, y + r * 0.04];
  const nucG = g(grp);
  F.solid(nucG, circleD(nc[0], nc[1], nr), { lit: t.nuc, sh: t.nucSh }, { size: r });
  if (detail) {
    // heterochromatin in patches against the nuclear envelope, a nucleolus; mitochondria in the rim
    // dense chromatin lies in flat patches along the nuclear envelope (a lymphocyte's "clock face")
    const q = F.rng(17), dark = mix(t.nucSh, INK.type, 0.25);
    const patch = (cx, cy, rx, ry, rot, seed) => {
      const pts = [];
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, k = 1 + 0.16 * Math.sin(3 * a + seed) + 0.08 * Math.sin(5 * a + seed * 2); const ex = Math.cos(a) * rx * k, ey = Math.sin(a) * ry * k; pts.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot)]); }
      return polyD(pts, true);
    };
    let pd = '';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + q() * 0.18, rr = nr * (0.045 + 0.03 * q()), dd = nr - rr * 0.75;
      pd += patch(nc[0] + Math.cos(a) * dd, nc[1] + Math.sin(a) * dd, rr * 1.7, rr * 0.85, a + Math.PI / 2, i);
    }
    for (const [u2, v2, k] of [[-0.34, -0.18, 0.06], [0.22, 0.34, 0.055], [0.38, -0.3, 0.05], [-0.16, 0.46, 0.05], [0.05, -0.5, 0.05]]) pd += patch(nc[0] + u2 * nr, nc[1] + v2 * nr, k * nr * 1.3, k * nr, u2 * 4, k * 99);
    el('path', { d: pd, fill: dark, opacity: 0.5 }, nucG);
    el('path', { d: circleD(nc[0] - nr * 0.08, nc[1] + nr * 0.06, nr * 0.12), fill: dark, opacity: 0.85 }, nucG);
    el('path', { d: circleD(nc[0], nc[1], nr), fill: 'none', stroke: mix(t.nucSh, INK.type, 0.3), 'stroke-width': 1.6 }, nucG);
    // two mitochondria in the thin rim of cytoplasm
    const mito = mix(t.lit, t.sh, 0.5);
    for (const [a, len] of [[-152, 0.2], [-28, 0.18]]) {
      const [mx, my] = polar(x, y, r * 0.915, a), ang = a + 90;
      const L2 = len * r / 2, w2 = r * 0.04;
      el('path', { d: F.rrect(0, 0, 2 * L2, 2 * w2, w2), transform: `translate(${fx(mx)},${fx(my)}) rotate(${fx(ang)})`, fill: mito, stroke: mix(t.line, t.lit, 0.4), 'stroke-width': 1 }, grp);
    }
  }
  return { grp, nuc: nucG, x, y, r, villiPath };
}

/** one microvillus: a capsule along a bent line, rooted inside the membrane (tCellRest) */
function villusD(cx, cy, r, { th, L, w, tilt, bend }) {
  const N = 10, root = w * 0.8, step = (L + root) / N, cl = [[cx + (r - root) * Math.cos(th), cy + (r - root) * Math.sin(th)]];
  let a = th + tilt;
  for (let i = 0; i < N; i++) { a += bend / N; const p = cl[i]; cl.push([p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step]); }
  const s1 = [], s2 = [];
  cl.forEach((p, i) => {
    const j = Math.min(i, N - 1), dx = cl[j + 1][0] - cl[j][0], dy = cl[j + 1][1] - cl[j][1], l = Math.hypot(dx, dy), h = (w / 2) * (1 - (0.15 * i) / N);
    s1.push([p[0] - (dy / l) * h, p[1] + (dx / l) * h]); s2.push([p[0] + (dy / l) * h, p[1] - (dx / l) * h]);
  });
  const T = cl[N], hT = (w / 2) * 0.85, cap = [];
  for (let k = 1; k < 12; k++) { const ph = Math.PI / 2 - (k / 12) * Math.PI; cap.push([T[0] + hT * Math.cos(a + ph), T[1] + hT * Math.sin(a + ph)]); }
  return polyD([...s1, ...cap, ...s2.reverse()], true);
}

/** the kit's rod bacterium (pathogens.js) with a thin envelope: E. coli's is 30–40 nm (kit request: lw) */
function rod(p, { x, y, len, w, ang, lw, emph = 'subject' }) {
  const t = tone('bacteria', emph), grp = g(p, { class: 'fk-bacterium fk-bacterium-rod' });
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
  const P2 = (a, b) => [x + a * ca - b * sa, y + a * sa + b * ca];
  const L = len / 2, Wd = w / 2, pts = [];
  for (let i = 0; i <= 16; i++) { const a = -90 + (i * 180) / 16; pts.push(P2(L - Wd + Math.cos(a * D2R) * Wd, Math.sin(a * D2R) * Wd)); }
  for (let i = 0; i <= 16; i++) { const a = 90 + (i * 180) / 16; pts.push(P2(-L + Wd + Math.cos(a * D2R) * Wd, Math.sin(a * D2R) * Wd)); }
  F.cellBody(grp, polyD(pts, true), t, { size: w, lw });
  // the nucleoid: the cell's one circular chromosome, a single thread supercoiled on itself in the
  // middle of the cell, with no membrane round it (too small to draw in a speck)
  if (w >= 30) {
    const Lr = (L - Wd) * 0.62 + Wd * 0.22, Wr = Wd * 0.3, rc = w * 0.042, coil = [];
    for (let i = 0; i <= 900; i++) {
      const s = (i / 900) * TAU;
      coil.push(P2(Lr * Math.cos(s) * (1 + 0.07 * Math.sin(3 * s)) + rc * Math.cos(46 * s), Wr * Math.sin(s) * (1 + 0.18 * Math.cos(2 * s + 0.6)) + rc * Math.sin(46 * s)));
    }
    el('path', { d: polyD(coil, true), fill: 'none', stroke: t.nucSh, 'stroke-width': Math.max(0.8, w * 0.017), 'stroke-linejoin': 'round', opacity: 0.85 }, grp);
  }
  return { grp, ends: [P2(L, 0), P2(-L, 0)], P2 };
}

/**
 * Stop 8: one jittered lattice of beads shared by both proteins, so the two surfaces interlock along
 * the seam. A site inside the spike head is the spike's; a site inside the arm tip is the antibody's
 * (heavy chain left, light chain right); beads with a neighbour of the other protein are the contact.
 * Of the touching beads the six nearest the seam's middle on each side are drawn deep.
 */
function beadField(p, { W, Hv, nm, mx, my, tilt }) {
  const r0 = 0.3 * nm, pitch = 2 * r0 * 1.03, q = F.rng(7);
  const surf = (x) => my + (0.00012 * (x - mx) * (x - mx) * 115) / nm + 0.26 * nm * Math.exp(-Math.pow((x - mx) / (1.8 * nm), 2)) + 0.08 * nm * Math.sin(x / (0.82 * nm) + 1);
  // the arm is stop 7's Fab arm ten times larger: 4.4 nm across (igg at k 0.85)
  const tl = tilt * D2R, half = 2.2 * nm, rc = 1.6 * nm, bot = my + 0.31 * nm;
  // the arm tip is the two V domains (heavy and light chain) packed face to face, the chains told
  // apart by tone alone; 3.8 nm from the tip, where stop 7's V domains end, the arm narrows before
  // the C domains (corners rounded on both sides of the neck)
  const vEnd = 3.8 * nm, cBeg = 4.25 * nm, rw = 1.0 * nm;
  const outCorner = (aa, v, r) => aa > half - r && Math.hypot(aa - (half - r), v) > r;
  const inArm = (x, y) => {
    const dx = x - mx, dy = y - bot, a = dx * Math.cos(tl) + dy * Math.sin(tl), v = -dx * Math.sin(tl) + dy * Math.cos(tl);
    const aa = Math.abs(a);
    if (aa > half || v > 0) return 0;
    if (v > -rc && outCorner(aa, v + rc, rc)) return 0;
    if (v <= -vEnd && v > -cBeg) { if (aa > half - rw) return 0; }
    else if (v > -vEnd && v < -vEnd + rw && outCorner(aa, v + vEnd - rw, rw)) return 0;
    else if (v <= -cBeg && v > -cBeg - rw && outCorner(aa, v + cBeg + rw, rw)) return 0;
    return a < 0 ? 1 : 2;
  };
  const sites = [];
  const ca = Math.cos(0.26), sa = Math.sin(0.26), J = 0.06 * nm;
  const span = Math.ceil(Math.max(W, Hv) / pitch) + 6;
  for (let j = -span; j < span; j++) for (let i = -span; i < span * 1.4; i++) {
    const lx = (i + (j % 2 ? 0.5 : 0)) * pitch, ly = j * pitch * 0.866;
    const x = lx * ca - ly * sa + (q() - 0.5) * J, y = lx * sa + ly * ca + (q() - 0.5) * J;
    if (x < -r0 || x > W + r0 || y < -r0 || y > Hv + r0) continue;
    const kind = y > surf(x) ? 3 : inArm(x, y);
    if (kind) sites.push({ x, y, r: r0 * (0.94 + q() * 0.1), kind });
  }
  for (const a of sites) for (const b of sites) if ((a.kind === 3) !== (b.kind === 3) && Math.hypot(a.x - b.x, a.y - b.y) < pitch * 1.22) a.hit = true;
  // six of each side, nearest the seam's middle
  const pickN = (arr) => arr.sort((a, b) => Math.abs(a.x - mx) - Math.abs(b.x - mx)).slice(0, 6);
  const abHit = pickN(sites.filter((s) => s.hit && s.kind !== 3)), spHit = pickN(sites.filter((s) => s.hit && s.kind === 3));
  const deep = new Set([...abHit, ...spHit]);
  // the two domains in two tones, both solid enough to hold in greyscale: the heavy chain's in the
  // antibody's own amber, the light chain's in its paler peach; the touching beads a step deeper
  const A0 = ROLE.ab, L0 = ROLE.abL;
  const AB = { lit: mix(A0.lit, A0.sh, 0.15), sh: mix(A0.sh, A0.line, 0.12), line: A0.line }, ABL = { lit: L0.lit, sh: mix(L0.sh, A0.sh, 0.25), line: A0.line };
  const ABd = { lit: mix(A0.sh, A0.line, 0.16), sh: mix(A0.sh, A0.line, 0.38), line: A0.line }, ABLd = { lit: mix(A0.sh, A0.line, 0.06), sh: mix(A0.sh, A0.line, 0.28), line: A0.line };
  const SP = paleRole(ROLE.virus, 0.42);
  const roles = { 1: [AB, ABd], 2: [ABL, ABLd], 3: [SP, ROLE.virus] };
  const grp = g(p, { class: 'sc-beads' });
  const groups = { 1: g(grp, { class: 'sc-heavy' }), 2: g(grp, { class: 'sc-light' }), 3: g(grp, { class: 'sc-head' }) };
  const deepG = g(grp, { class: 'sc-contact' });
  for (const s of sites) if (!deep.has(s)) F.dot(groups[s.kind], s.x, s.y, s.r, roles[s.kind][0]);
  for (const s of deep) F.dot(deepG, s.x, s.y, s.r, roles[s.kind][1]);
  const arm = sites.filter((s) => s.kind !== 3), head = sites.filter((s) => s.kind === 3);
  const all = [...deep];
  return {
    groups, deepG, arm, head, all,
    box: [Math.min(...all.map((s) => s.x - s.r)), Math.min(...all.map((s) => s.y - s.r)), Math.max(...all.map((s) => s.x + s.r)), Math.max(...all.map((s) => s.y + s.r))],
    surf, inArm,
  };
}

/**
 * Stop 3's living layers: an irregular mosaic (each cell the Voronoi cell of a jittered lattice point,
 * from the circumcentres of its six triangles), rows following the band between yTop and yBot.
 */
function mosaicD(x0, x1, yTop, yBot, rows, cw, seed, nucR) {
  const q = F.rng(seed), P = [];
  const cols = Math.ceil((x1 - x0) / cw) + 3;
  for (let j = -1; j <= rows; j++) {
    const row = [];
    for (let i = -2; i < cols; i++) {
      const edge = j < 0 || j === rows;
      const x = x0 + (i + (j & 1 ? 0.5 : 0)) * cw + (edge ? 0 : (q() - 0.5) * cw * 0.42);
      const f = j < 0 ? -0.15 : j === rows ? 1.15 : (j + 0.5 + (q() - 0.5) * 0.36) / rows;
      row.push([x, yTop(x) + (yBot(x) - yTop(x)) * f]);
    }
    P.push(row);
  }
  // each cell: a box round its point cut by the perpendicular bisector with every point of the rows
  // around it (a true Voronoi cell, convex however much the rows are squeezed)
  const cut = (poly, p, o) => {
    const mx = (p[0] + o[0]) / 2, my = (p[1] + o[1]) / 2, nx = o[0] - p[0], ny = o[1] - p[1];
    const side = (A) => (A[0] - mx) * nx + (A[1] - my) * ny, out = [];
    for (let k = 0; k < poly.length; k++) {
      const A = poly[k], B = poly[(k + 1) % poly.length], sa = side(A), sb = side(B);
      if (sa <= 0) out.push(A);
      if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) { const t = sa / (sa - sb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    return out;
  };
  let walls = '', nuc = '';
  const cells = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 1; i < P[j + 1].length - 1; i++) {
      const p0 = P[j + 1][i], R0 = 2.5 * cw;
      let poly = [[p0[0] - R0, p0[1] - R0], [p0[0] + R0, p0[1] - R0], [p0[0] + R0, p0[1] + R0], [p0[0] - R0, p0[1] + R0]];
      for (let jj = Math.max(0, j - 1); jj <= Math.min(rows + 1, j + 3); jj++) {
        for (let ii = Math.max(0, i - 3); ii <= Math.min(P[jj].length - 1, i + 3); ii++) if (jj !== j + 1 || ii !== i) poly = cut(poly, p0, P[jj][ii]);
      }
      if (poly.length < 3) continue;
      walls += polyD(poly, true);
      if (nucR) nuc += circleD(p0[0], p0[1], nucR);
      cells.push({ poly, c: p0, row: j });
    }
  }
  return { walls, nuc, cells };
}
/** stop 3's living layers as drawn (the same call), for stop 4 to show ten times larger */
const s3Mosaic = (G) => mosaicD(-G.u * 0.3, G.W + G.u * 0.3, G.s3.yC, G.s3.yJ, G.C ? 9 : 8, 0.15 * G.u, 5, G.C ? 0 : 0.026 * G.u);

/** a dimension line with end ticks */
function dim(p, a, b, { tick = 6, color = INK.type } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * tick, ny = (dx / L) * tick;
  const d = `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}M${fx(a[0] - nx)},${fx(a[1] - ny)}L${fx(a[0] + nx)},${fx(a[1] + ny)}M${fx(b[0] - nx)},${fx(b[1] - ny)}L${fx(b[0] + nx)},${fx(b[1] + ny)}`;
  return el('path', { d, stroke: color, 'stroke-width': 1.1, fill: 'none', class: 'sc-dim' }, p);
}
/** a dotted hairline drop (the frame's drops to its division; a cell's extent to the ruler) */
const drop = (p, x, y0, y1) => el('line', { x1: x, y1: y0, x2: x, y2: y1, stroke: INK.lead, 'stroke-width': 0.9, 'stroke-dasharray': '1.5 5', 'stroke-linecap': 'round', class: 'sc-drop' }, p);

/** the next view: a dashed frame in the plate's proportions, one division wide, with its drops (broken
 *  where a label's box [x0, y0, x1, y1] lies across one) */
function nextBox(p, x, y, w, h, Hv, skip = []) {
  const b = g(p, { class: 'sc-next' });
  el('rect', { x, y, width: w, height: h, fill: 'none', stroke: INK.plate, 'stroke-width': 3.2 }, b);
  el('rect', { x, y, width: w, height: h, fill: 'none', stroke: INK.type, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, b);
  for (const xx of [x, x + w]) {
    let y0 = y + h + 3;
    for (const [a0, b0, a1, b1] of skip.filter((q) => q[0] - 4 < xx && q[2] + 4 > xx).sort((m, n) => m[1] - n[1])) { if (b0 - 6 > y0) drop(b, xx, y0, b0 - 6); y0 = Math.max(y0, b1 + 6); }
    drop(b, xx, y0, Hv + 40);
  }
  return b;
}

// ================================================================== the scenes
// Each draws its stop into V.art (its own units) and its words into V.labs, and names its parts.

function scene1(V, G) {
  const { art, labs, names } = V, { u } = G, S = G.s1;
  const handG = g(art, { class: 'sc-hand' });
  const C = HAND.ctx, ridgeC = mix(C.line, C.lit, 0.62), creaseC = mix(C.line, C.lit, 0.3), lw = 1.5;
  const keys = ['thumb', 'little', 'ring', 'middle', 'index'], dgs = {};
  for (const k of keys) { const d = S.digits[k]; dgs[k] = fingerGeom(d.tip, d.base, d.wt, d.wb, { ext: d.ext, thumb: k === 'thumb' }); }
  // one hand, not overlapping pieces: each part's contour, drawn twice as wide under all the fills,
  // leaves only the outline of the whole; then one step of form shading over the whole (the kit's
  // solid, on the union of the parts)
  const parts = [S.palm, ...keys.map((k) => dgs[k].fill)];
  const cid = F.uid(art, 'hand');
  const cp = el('clipPath', { id: cid }, handG);
  for (const d of parts) el('path', { d }, cp);
  for (const d of parts) el('path', { d, fill: 'none', stroke: C.line, 'stroke-width': 2 * lw, 'stroke-linejoin': 'round' }, handG);
  for (const d of parts) el('path', { d, fill: C.sh }, handG);
  const e = F.facet(1.6 * u);
  const litG = g(g(handG, { 'clip-path': `url(#${cid})` }), { transform: `translate(${fx(F.LIGHT.x * e)},${fx(F.LIGHT.y * e)})` });
  for (const d of parts) el('path', { d, fill: C.lit }, litG);
  // the creases: across each digit at its joints, and the palm's own (fainter)
  el('path', { d: S.creases, fill: 'none', stroke: mix(C.line, C.lit, 0.45), 'stroke-width': 1.1, 'stroke-linecap': 'round', 'clip-path': `url(#${cid})` }, handG);
  // the thumb, seen from the palm, turns its side to us: the side away from the index shows its nail
  const th = dgs.thumb, ixB = S.digits.index.base;
  const away = Math.hypot(th.at(u, 1)[0] - ixB[0], th.at(u, 1)[1] - ixB[1]) > Math.hypot(th.at(u, -1)[0] - ixB[0], th.at(u, -1)[1] - ixB[1]) ? 1 : -1;
  for (const k of ['thumb', 'little', 'ring', 'middle', 'index']) {
    const fgm = dgs[k];
    el('path', { d: fgm.creases, fill: 'none', stroke: creaseC, 'stroke-width': 1.1, 'stroke-linecap': 'round' }, handG);
    if (G.C || k === 'index') continue;
    // a print on each pad, faint (the thumb's turned toward the index)
    const id = F.uid(art, 'pad');
    el('path', { d: fgm.pad }, el('clipPath', { id }, handG));
    const sh = k === 'thumb' ? -away * 0.3 : 0;
    const core = [fgm.at(0, 0)[0] + fgm.a[0] * 1.3 * u + fgm.n[0] * sh * u, fgm.at(0, 0)[1] + fgm.a[1] * 1.3 * u + fgm.n[1] * sh * u];
    const box = [core[0] - 1.6 * u, core[1] - 1.6 * u, core[0] + 1.6 * u, core[1] + 1.6 * u];
    el('path', { d: whorlD(core[0], core[1], 0.05 * u, box).d, fill: 'none', stroke: ridgeC, 'stroke-width': 0.7, 'clip-path': `url(#${id})` }, handG);
  }
  // the thumbnail in profile: a lens along that side, from near the tip over most of the last segment
  const s0 = 0.3 * th.rc, s1 = 1.7 * u, nail = [], back = [];
  for (let i = 0; i <= 24; i++) {
    const s = s0 + ((s1 - s0) * i) / 24, w = Math.sin((Math.PI * i) / 24);
    nail.push(th.rim(s, away, 1));
    back.push(th.rim(s, away, 1 - 0.28 * Math.pow(w, 0.6)));
  }
  F.solid(handG, polyD([...nail, ...back.reverse()], true), { lit: mix(C.lit, INK.plate, 0.55), sh: mix(C.lit, INK.plate, 0.25), line: C.line }, { size: 0.3 * u, line: true, lw: 1.1 });
  names.add(handG, { kind: 'hand', name: NAMES.hand[0], gloss: NAMES.hand[1], fill: tone('healthy').text });
  // the subject: the index fingertip, from its tip to its first crease, with its print to scale (ridges
  // 0.5 mm apart round a whorl); the finger runs on, pale, into the hand
  const I = HAND.sub, ixG = g(art, { class: 'sc-index' }), ix = dgs.index;
  el('path', { d: ix.padEdge, fill: 'none', stroke: I.line, 'stroke-width': 2 * 1.6, 'stroke-linejoin': 'round' }, ixG);
  F.solid(ixG, ix.pad, I, { size: 1.6 * u });
  const id = F.uid(art, 'ipad');
  el('path', { d: ix.pad }, el('clipPath', { id }, ixG));
  const core = S.core, xsI = ix.pts.map((q) => q[0]), ysI = ix.pts.map((q) => q[1]);
  const box = [Math.min(...xsI), Math.min(...ysI), Math.max(...xsI), Math.max(...ysI)];
  el('path', { d: whorlD(core[0], core[1], 0.05 * u, box).d, fill: 'none', stroke: mix(I.line, I.lit, 0.5), 'stroke-width': G.C ? 0.6 : G.T ? 0.8 : 1.05, 'clip-path': `url(#${id})` }, ixG);
  el('path', { d: ix.padCrease, fill: 'none', stroke: mix(I.line, I.lit, 0.15), 'stroke-width': 1.4, 'stroke-linecap': 'round' }, ixG);
  names.add(ixG, { kind: 'finger', name: NAMES.finger[0], gloss: NAMES.finger[1], fill: tone('healthy').text });
  V.index = ix;
  const [bx, by] = G.f[0];
  V.frame = nextBox(art, bx, by, u, G.fh, G.Hv);
  // words: the fingertip and what the frame is
  const fill = tone('healthy').text;
  if (G.C) F.label(labs, { x: 14, y: 3.7 * u, name: 'Fingertip', gloss: ['dashed frame:', 'the next view'], fill, to: [bx - 3, by + G.fh / 2] });
  else F.label(labs, { x: (G.T ? 5.0 : 5.45) * u, y: G.T ? 0.95 * u : 0.55 * u, name: 'Fingertip', gloss: ['the dashed frame', 'is the next view'], fill, to: [bx + 0.3 * u, by - 3] });
}

function scene2(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G;
  const f0 = G.f[0], M = (q) => [(q[0] - f0[0]) * 10, (q[1] - f0[1]) * 10];
  // the index finger's outline, ten times larger: here only its rounded end crosses the view
  const ix = V.s1index, out = polyD(ix.pts.map(M), true);
  const R = HR, ridge = R.mid, furrow = mix(R.mid, R.rim, 0.42);
  const grp = g(art, { class: 'sc-print fk-ground' });
  const id = F.uid(art, 'tip');
  el('path', { d: out }, el('clipPath', { id }, grp));
  const inner = g(grp, { 'clip-path': `url(#${id})` });
  el('path', { d: out, fill: furrow }, inner);
  const [cx, cy] = G.s2.core, pitch = 0.5 * u;
  const wh = whorlD(cx, cy, pitch, [0, 0, W, Hv]);
  const ridges = el('path', { d: wh.d, fill: 'none', stroke: ridge, 'stroke-width': 0.27 * u, class: 'sc-scale' }, inner);
  // sweat pores along each ridge, about 0.45 mm apart
  let pd = '';
  for (let r = wh.rMin; r <= wh.rMax + pitch; r += pitch) {
    const step = (0.45 * u) / r, off = (r * 7.3) % 1;
    for (let a = off * step; a < TAU; a += step) { const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (x > -5 && x < W + 5 && y > -5 && y < Hv + 5) pd += circleD(x, y, 0.035 * u); }
  }
  const pores = el('path', { d: pd, fill: mix(furrow, R.rim, 0.35) }, inner);
  el('path', { d: out, fill: 'none', stroke: R.rim, 'stroke-width': 2.2 }, grp);
  names.add(ridges, { kind: 'ridges', name: NAMES.ridges[0], gloss: NAMES.ridges[1], fill: tone('healthy').text });
  names.add(pores, { kind: 'pores', name: NAMES.pores[0], gloss: NAMES.pores[1], fill: tone('healthy').text });
  const [bx, by] = G.f[1];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words, on the cream beyond the fingertip's edge
  const fill = tone('healthy').text;
  // a ridge to point at: the one through the frame's top, where it meets the frame
  const rr = Math.round(Math.hypot(bx + u / 2 - cx, by - cy) / pitch) * pitch;
  const ang = Math.atan2(by - 0.6 * u - cy, bx + 0.2 * u - cx);
  const tgt = [cx + rr * Math.cos(ang), cy + rr * Math.sin(ang)];
  if (G.C) F.label(labs, { x: W - 14, y: 2.0 * u, anchor: 'end', name: 'Ridges', gloss: ['0.5 mm apart,', 'about 20 across'], fill, to: tgt });
  else F.label(labs, { x: G.T ? 5.2 * u : 4.6 * u, y: G.T ? 1.25 * u : 0.75 * u, name: 'Fingerprint ridges', gloss: 'about 20 across the view: 0.5 mm apart', fill, to: tgt });
}

function scene3(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s3;
  const R = HR, xs = [];
  for (let x = -6; x <= W + 6; x += Math.max(2, u / 30)) xs.push(x);
  const band = (f0, f1) => polyD([...xs.map((x) => [x, f0(x)]), ...xs.slice().reverse().map((x) => [x, f1(x)])], true);
  const skin = g(art, { class: 'sc-skin' });
  // the dead outer layer: flattened cells as flakes that follow the surface
  const corn = g(skin, { class: 'fk-ground' });
  el('path', { d: band(S.yS, S.yC), fill: mix(R.body, R.wash, 0.25) }, corn);
  let flakes = '';
  for (let k = 1; k < 8; k++) flakes += polyD(xs.map((x) => [x, S.yS(x) + (S.corn * u * k) / 8 + Math.sin(x / (0.31 * u) + k * 1.7) * 0.012 * u]));
  el('path', { d: flakes, fill: 'none', stroke: mix(R.body, R.mid, 0.55), 'stroke-width': G.C ? 0.5 : 0.8 }, corn);
  el('path', { d: polyD(xs.map((x) => [x, S.yS(x)])), fill: 'none', stroke: R.rim, 'stroke-width': 1.6 }, corn);
  // the living layers: an irregular mosaic of cells about 15 µm across
  const live = g(skin, { class: 'fk-ground' });
  const liveD = band(S.yC, S.yJ);
  el('path', { d: liveD, fill: mix(R.body, R.mid, 0.4) }, live);
  const id = F.uid(art, 'live');
  el('path', { d: liveD }, el('clipPath', { id }, live));
  const mz = s3Mosaic(G);
  const mg = g(live, { 'clip-path': `url(#${id})` });
  el('path', { d: mz.walls, fill: 'none', stroke: mix(R.mid, R.rim, 0.35), 'stroke-width': G.C ? 0.45 : G.T ? 0.6 : 0.8, 'stroke-linejoin': 'round' }, mg);
  if (mz.nuc) el('path', { d: mz.nuc, fill: mix(R.mid, R.rim, 0.55) }, mg);
  el('path', { d: polyD(xs.map((x) => [x, S.yJ(x)])), fill: 'none', stroke: R.rim, 'stroke-width': 1.3 }, live);
  names.add(corn, { kind: 'corneum', name: NAMES.corneum[0], gloss: NAMES.corneum[1], fill: tone('healthy').text });
  names.add(live, { kind: 'living', name: NAMES.living[0], gloss: NAMES.living[1], fill: tone('healthy').text });
  // capillary loops, one in each papilla, from a small vessel that runs under them
  const RB = tone('rbc', 'subject'), en = tone('endothelium', 'subject');
  const tw = 0.09 * u, yP = S.plex * u, vw = 0.2 * u;
  const vess = g(art, { class: 'sc-vessels' });
  let loops = '';
  const tips = [];
  for (let k = -3; k <= 3; k++) {
    const x = (S.xp + 2.5 * k) * u;
    if (x < -u || x > W + u) continue;
    const yt = S.yJ(x) + 0.095 * u, hw = 0.08 * u;
    tips.push([x, yt]);
    loops += `M${fx(x - hw)},${fx(yP)}V${fx(yt + hw)}A${fx(hw)},${fx(hw)} 0 0 1 ${fx(x + hw)},${fx(yt + hw)}V${fx(yP)}`;
  }
  el('path', { d: `M-8,${fx(yP)}H${fx(W + 8)}`, stroke: en.line, 'stroke-width': vw + 2.4, fill: 'none', class: 'sc-scale' }, vess);
  el('path', { d: `M-8,${fx(yP)}H${fx(W + 8)}`, stroke: RB.lit, 'stroke-width': vw, fill: 'none', class: 'sc-scale' }, vess);
  if (2 * 0.08 * u - tw - 2.4 >= 3) {
    el('path', { d: loops, fill: 'none', stroke: en.line, 'stroke-width': tw + 2.4, 'stroke-linejoin': 'round', class: 'sc-scale' }, vess);
    el('path', { d: loops, fill: 'none', stroke: RB.lit, 'stroke-width': tw, 'stroke-linejoin': 'round', class: 'sc-scale' }, vess);
  } else {
    // too small to case: each loop a fine red hairpin, its two limbs apart, so it reads as a loop
    el('path', { d: loops, fill: 'none', stroke: mix(RB.lit, en.line, 0.3), 'stroke-width': Math.max(1.3, tw * 0.5), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'sc-scale' }, vess);
  }
  names.add(vess, { kind: 'loop', name: NAMES.loop[0], gloss: NAMES.loop[1], fill: tone('rbc').text });
  const [bx, by] = G.f[2];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words
  const hf = tone('healthy').text, rf = tone('rbc').text;
  // a ridge's crest: where the surface stands highest (yS smallest), over the papilla pair's middle
  const ridgeTop = [(S.xp - 1.25) * u, S.yS((S.xp - 1.25) * u)];
  const tipL = tips.find((q) => Math.abs(q[0] - S.xp * u) < 1) || tips[0];
  const loopTo = [tipL[0] + 0.08 * u + tw / 2 + 1, (tipL[1] + yP) / 2 + 0.25 * u];
  const liveAt = [3.2 * u, S.yJ(3.2 * u) - 0.25 * u];
  if (G.C) {
    F.label(labs, { x: W - 14, y: 1.9 * u, anchor: 'end', name: 'Fingerprint ridge', gloss: 'cut across', fill: hf, to: [ridgeTop[0], ridgeTop[1] - 3] });
    F.label(labs, { x: 14, y: 10.1 * u, name: 'Living cells', gloss: ['70 across the view,', 'under dead layers'], fill: hf, to: [2.0 * u, S.yJ(2.0 * u) - 0.3 * u] });
    F.label(labs, { x: W - 14, y: 11.6 * u, anchor: 'end', name: 'Capillary loop', gloss: 'a fine blood vessel', fill: rf, to: [9.02 * u + 0.08 * u + tw, yP - 0.6 * u] });
  } else {
    F.label(labs, { x: G.T ? W - 14 : 6.05 * u, y: G.T ? 0.95 * u : 0.42 * u, anchor: G.T ? 'end' : 'start', name: 'Fingerprint ridge', gloss: 'cut across', fill: hf, to: [ridgeTop[0], ridgeTop[1] - 3] });
    F.label(labs, { x: 1.95 * u, y: (S.j0 + 0.95) * u, name: 'Living cells', gloss: ['70 across the view,', 'under dead layers'], fill: hf, to: liveAt });
    F.label(labs, { x: 7.18 * u, y: (S.j0 + 0.95) * u, name: 'Capillary loop', gloss: G.T ? ['a fine', 'blood vessel'] : 'a fine blood vessel', fill: rf, to: loopTo });
  }
}

function scene4(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s4;
  const xs = [];
  for (let x = -8; x <= W + 8; x += 4) xs.push(x);
  // the epidermis above the basement membrane: stop 3's mosaic of living cells, ten times larger,
  // packed edge to edge; the basal row sits on the membrane. Pale: the loop is the subject.
  const ep = g(art, { class: 'sc-epi fk-ground' });
  const epiD = polyD([...xs.map((x) => [x, S.bm(x)]), [W + 8, -8], [-8, -8]], true);
  // in stop 3's colours, so the reader sees the same cells ten times larger: a tan mosaic, each cell
  // with its nucleus (stronger than context: the caption's "individual cells")
  const et = { lit: mix(HR.body, HR.mid, 0.4), line: mix(HR.mid, HR.rim, 0.32), nuc: mix(HR.mid, HR.rim, 0.1), nucSh: mix(HR.mid, HR.rim, 0.24) };
  el('path', { d: epiD, fill: et.lit }, ep);
  const eid = F.uid(art, 'epi');
  el('path', { d: epiD }, el('clipPath', { id: eid }, ep));
  const mg = g(ep, { 'clip-path': `url(#${eid})` });
  const f2 = G.f[2], M = (q) => [(q[0] - f2[0]) * 10, (q[1] - f2[1]) * 10];
  // distance from a point to the membrane (sampled), so a basal nucleus stays inside its cell
  const bmPts = xs.map((x) => [x, S.bm(x)]);
  const toBm = (p) => Math.min(...bmPts.map((b) => Math.hypot(b[0] - p[0], b[1] - p[1])));
  const toEdge = (p, P) => Math.min(...P.map((A, k) => {
    const B = P[(k + 1) % P.length], dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1;
    const t = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / L2, 0, 1);
    return Math.hypot(A[0] + t * dx - p[0], A[1] + t * dy - p[1]);
  }));
  let walls = '';
  const nuclei = [];
  for (const cell of s3Mosaic(G).cells) {
    const P = cell.poly.map(M);
    if (P.every((p) => p[0] < -8) || P.every((p) => p[0] > W + 8) || P.every((p) => p[1] < -8) || P.every((p) => p[1] > Hv + 8)) continue;
    const c0 = M(cell.c);
    if (c0[1] > S.bm(c0[0])) continue;
    walls += polyD(P, true);
    // the nucleus: about half the cell's width, smaller where the cell is flattened
    const nr = Math.min(0.36 * u, 0.74 * toEdge(c0, P), 0.74 * toBm(c0));
    if (c0[0] > -nr && c0[0] < W + nr && c0[1] > -nr) nuclei.push([c0, nr]);
  }
  el('path', { d: walls, fill: 'none', stroke: et.line, 'stroke-width': G.C ? 1.1 : 1.5, 'stroke-linejoin': 'round' }, mg);
  for (const [[nx, ny], nr] of nuclei) F.solid(mg, circleD(nx, ny, nr), { lit: et.nuc, sh: et.nucSh }, { size: 2 * nr, line: mix(HR.mid, HR.rim, 0.55), lw: 1.1 });
  names.add(ep, { kind: 'skin', name: NAMES.skin[0], gloss: NAMES.skin[1], fill: tone('healthy').text });
  const bmG = g(art, { class: 'sc-bm' });
  el('path', { d: polyD(xs.map((x) => [x, S.bm(x)])), fill: 'none', stroke: mix(HR.rim, HR.mid, 0.2), 'stroke-width': 2.2 }, bmG);
  names.add(bmG, { kind: 'bm', name: NAMES.bm[0], gloss: NAMES.bm[1], fill: tone('healthy').text, pad: 10 });
  // the capillary loop, one red cell wide, and its red cells in single file
  const [xl, xr] = S.loopX, top = S.loopTop, ar = (xr - xl) / 2, xc = (xl + xr) / 2;
  // the centreline: two straight legs and a true half circle of radius ar (stop 3's loop tip, ten
  // times larger), with control points spaced evenly enough that the spline cannot overshoot the bend
  const yc = top + ar, stepL = ar * 0.3, leg = [];
  for (let y = yc + stepL; y < Hv + u + stepL; y += stepL) leg.push(y);
  const arc = Array.from({ length: 13 }, (_, i) => { const th = Math.PI - (i / 12) * Math.PI; return [xc + ar * Math.cos(th), yc - ar * Math.sin(th)]; });
  const c = F.spline([...leg.slice().reverse().map((y) => [xl, y]), ...arc, ...leg.map((y) => [xr, y])], 200);
  const capG = g(art, { class: 'sc-cap' });
  F.vesselAlong(capG, { c, w: S.tube, kind: 'blood', emph: 'subject' });
  names.add(capG, { kind: 'cap', name: NAMES.cap[0], gloss: NAMES.cap[1], fill: tone('endothelium').text });
  const rbcG = g(art, { class: 'sc-rbcs' });
  const ts = [0.07, 0.19, 0.31, 0.43, 0.555, 0.68, 0.8, 0.92];
  ts.forEach((t, i) => { const [x, y, deg] = c.at(t); if (y > Hv + 0.4 * u) return; F.redBloodCell(rbcG, { x, y, r: 0.375 * u, view: 'side', ang: deg + 90 + [8, -12, 4, -6, 10, -4, 12, -8][i] }); });
  names.add(rbcG, { kind: 'rbc', name: NAMES.rbc[0], gloss: NAMES.rbc[1], fill: tone('rbc').text });
  // the macrophage, resident, pale; the T cell and a bacterium in the frame
  const mac = F.macrophage(art, { x: S.mac[0], y: S.mac[1], r: 0.9 * u, emph: 'context' });
  names.add(mac.grp, { kind: 'mac', name: NAMES.mac[0], gloss: NAMES.mac[1], fill: tone('macrophage').text });
  const tc = tCellRest(art, { x: S.tcell[0], y: S.tcell[1], r: 0.35 * u });
  names.add(tc.grp, { kind: 'tcell', name: NAMES.tcell[0], gloss: NAMES.tcell[1], fill: tone('cd8').text });
  const [bx0, by0, ba] = S.bact;
  const bac4 = rod(art, { x: bx0, y: by0, len: 0.2 * u, w: 0.1 * u, ang: ba, lw: 1.2 });
  names.add(bac4.grp, { kind: 'bact', name: NAMES.bact[0], gloss: NAMES.bact[1], fill: tone('bacteria').text, pad: 6 });
  const [bx, by] = G.f[3];
  const skip = [];
  // words
  const rbcAt = c.at(G.C ? 0.66 : 0.68), capAt = c.at(0.86);
  if (G.C) {
    const rl = c.at(0.2);
    F.label(labs, { x: 12, y: 6.75 * u, name: 'Red blood cells', gloss: ['in single file', 'through a capillary'], fill: tone('rbc').text, to: [rl[0] - 0.3 * u, rl[1]] });
    const tl = F.label(labs, { x: W - 12, y: 6.95 * u, anchor: 'end', name: 'T cell', gloss: ['7 µm; beside it,', 'a bacterium, 2 µm'], fill: tone('cd8').text, to: [S.tcell[0] + 0.2 * u, S.tcell[1] + 0.34 * u] });
    skip.push([tl.box.x0, tl.box.y0, tl.box.x1, tl.box.y1]);
    F.label(labs, { x: 12, y: 11.55 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
  } else if (G.T) {
    // tablet: the left column between the macrophage and the loop, the right column past the frame
    const rbcL = c.at(0.22);
    F.label(labs, { x: 2.1 * u, y: 3.5 * u, name: 'Red blood cells', gloss: ['7–8 µm,', 'in single file'], fill: tone('rbc').text, to: [rbcL[0] - 0.2 * u, rbcL[1]] });
    F.label(labs, { x: 0.3 * u, y: 6.95 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
    F.label(labs, { x: 8.15 * u, y: S.tcell[1] - 0.05 * u, name: 'T cell', gloss: '7 µm', fill: tone('cd8').text });
    F.label(labs, { x: 8.15 * u, y: S.tcell[1] + 1.05 * u, name: 'Bacterium', gloss: '2 µm', fill: tone('bacteria').text, to: [bx0 - 0.02 * u, by0 + 0.08 * u], via: [[bx0 + 0.05 * u, by + G.fh + 0.3 * u]] });
    F.label(labs, { x: W - 10, y: 5.0 * u, anchor: 'end', name: 'Body cells', gloss: '10–20 µm each', fill: tone('healthy').text, to: [9.6 * u, S.bm(9.6 * u) - 0.55 * u] });
    F.label(labs, { x: W - 10, y: 6.45 * u, anchor: 'end', name: 'Capillary', gloss: 'one red cell wide', fill: tone('endothelium').text, to: [capAt[0] + S.tube / 2 + 1, capAt[1]] });
  } else {
    // the capillary named beside its left leg, clear of the frame's drops
    const yl = 4.62 * u, rbcL = c.at(0.22);
    F.label(labs, { x: xl - S.tube / 2 - 0.22 * u, y: 5.36 * u, anchor: 'end', name: 'Capillary', gloss: 'one red cell wide', fill: tone('endothelium').text, to: [xl - S.tube / 2 - 1, 5.28 * u] });
    F.label(labs, { x: bx + 0.1 * u, y: by + G.fh + 0.46 * u, name: 'Bacterium', gloss: '2 µm', fill: tone('bacteria').text, to: [bx0, by0 + 0.05 * u] });
    F.label(labs, { x: 2.62 * u, y: 3.25 * u, name: 'Red blood cells', gloss: '7–8 µm, in single file', fill: tone('rbc').text, to: [rbcL[0] - 0.2 * u, rbcL[1]] });
    F.label(labs, { x: 8.2 * u, y: S.tcell[1] - 0.05 * u, name: 'T cell', gloss: '7 µm', fill: tone('cd8').text });
    F.label(labs, { x: S.mac[0] + 1.15 * u, y: S.mac[1] - 0.15 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
    F.label(labs, { x: 8.15 * u, y: yl, name: 'Body cells', gloss: '10–20 µm each', fill: tone('healthy').text, to: [9.35 * u, S.bm(9.35 * u) - 0.55 * u] });
  }
  V.frame = nextBox(art, bx, by, u, G.fh, Hv, skip);
}

function scene5(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s5;
  const [cx, cy] = [S.cell[0] * u, S.cell[1] * u], r = 3.5 * u;
  const [fx0, fy0] = G.f[4];
  // microvilli all round except over the frame, where stop 6 shows the bare membrane
  // microvilli 0.1 µm thick and up to half a micrometre long, unevenly spaced, leaning and bent
  const q = F.rng(41), villi = [];
  const skip = Math.atan2(fy0 + G.fh * 0.8 - cy, fx0 + u / 2 - cx);
  for (let th = q() * 0.1; th < TAU; th += ((0.12 + 0.4 * Math.pow(q(), 2.4)) * u) / r) {
    if (Math.abs(Math.atan2(Math.sin(th - skip), Math.cos(th - skip))) < (0.95 * u) / r) continue;
    villi.push({ th, L: (0.12 + 0.36 * Math.pow(q(), 1.3)) * u, w: (0.085 + 0.035 * q()) * u, tilt: (q() - 0.5) * 0.8, bend: (q() - 0.5) * 1.0 });
  }
  const tc = tCellRest(art, { x: cx, y: cy, r, villi, detail: true });
  names.add(tc.grp, { kind: 'tcell', name: NAMES.tcell[0], gloss: NAMES.tcell[1], fill: tone('cd8').text });
  names.add(tc.nuc, { kind: 'nucleus', name: NAMES.nucleus[0], gloss: NAMES.nucleus[1], fill: tone('cd8').text });
  // the microvilli: a band along the fingered outline names them (an invisible hit area, as the hinge's)
  const vh = el('path', { d: tc.villiPath, fill: 'none', stroke: 'transparent', 'stroke-width': 0.32 * u, 'pointer-events': 'stroke' }, art);
  names.add(vh, { kind: 'villi', name: NAMES.villi[0], gloss: NAMES.villi[1], fill: tone('cd8').text, pad: 4 });
  // the bacterium, 2 µm by 1 µm, its envelope about 35 nm
  const [bx, by, ba] = S.bact;
  const bac = rod(art, { x: bx * u, y: by * u, len: 2 * u, w: u, ang: ba, lw: Math.max(1.6, 0.035 * u) });
  names.add(bac.grp, { kind: 'bact', name: NAMES.bact[0], gloss: NAMES.bact[1], fill: tone('bacteria').text });
  // virus specks: stop 6's particles shrunk ten times, plus a few beside the frame
  const sp = g(art, { class: 'sc-specks' });
  const vr = G.s6.r / 10;
  // each speck's spikes stand where its particle's do at stop 6, so the zoom carries one into the other
  const fixed = G.s7.spikes.map((q) => ({ a: q.a, dt: q.dt }));
  G.s6.virions.forEach((v, i) => virion(sp, { x: fx0 + v.x / 10, y: fy0 + v.y / 10, r: vr, s: 0, spikes: i === 0 ? spikeSet(5, fixed) : spikeSet(11 + i * 7), seed: i }));
  const extra = G.C ? [[-0.55, 0.3], [1.5, 0.15]] : [[1.5, 0.1], [2.3, 0.2], [-1.4, 0.3]];
  extra.forEach(([dx, dy], i) => virion(sp, { x: fx0 + dx * u, y: fy0 + dy * u, r: vr, s: 0, spikes: spikeSet(70 + i).slice(0, 8), seed: 9 + i }));
  names.add(sp, { kind: 'specks', name: NAMES.specks[0], gloss: NAMES.specks[1], fill: tone('virus').text, pad: 6 });
  V.frame = nextBox(art, fx0, fy0, u, G.fh, Hv);
  const v2 = G.s6.virions[2];
  // while the camera moves in, the specks keep their name (a fixed place on cream; the leader follows)
  V.travel = [{ name: 'Virus particles', gloss: '0.1 µm each', at: [fx0 + v2.x / 10 + vr, fy0 + v2.y / 10], fill: tone('virus').text, pos: pk3(G, [7.95, 0.95, 'start'], [7.9, 1.25, 'start'], [9.63, 4.15, 'end']) },
    { caps: 'T cell', fill: INK.paper, pos: pk3(G, [4.6, 5.72, 'start'], [5.4, 7.15, 'start'], [0.43, 11.65, 'start']) }];
  // the cell's width: a dimension line outside it, its ends dropped to the ruler (ticks 3 and 10,
  // or 0 and 7 on a phone, where the line runs under the whole cell)
  const hf = tone('cd8').text;
  const x0 = cx - r, x1 = cx + r;
  if (G.C) {
    const y = S.dimY * u;
    dim(labs, [x0 + 1, y], [x1, y]);
    drop(labs, x1, cy, Hv);
    F.label(labs, { x: x1 + 8, y: y - 3, name: 'T cell', gloss: '7 µm across', fill: hf });
  } else {
    const y = S.dimY * u;
    dim(labs, [x0, y], [Math.min(x1, W - 1), y]);
    drop(labs, x0, y + 8, Hv);
    F.label(labs, { x: cx, y: y - 24, anchor: 'middle', name: 'T cell', gloss: '7 µm across', fill: hf });
  }
  // the bacterium's length, beside it
  const a = ba * D2R, off = G.C ? -0.72 * u : 0.75 * u, o = [-Math.sin(a) * off, Math.cos(a) * off];
  dim(labs, [bac.ends[1][0] + o[0], bac.ends[1][1] + o[1]], [bac.ends[0][0] + o[0], bac.ends[0][1] + o[1]]);
  const bf = tone('bacteria').text;
  if (G.C) F.label(labs, { x: W - 12, y: 6.35 * u, anchor: 'end', name: 'Bacterium', gloss: '2 µm long', fill: bf });
  else F.label(labs, { x: (G.T ? 0.45 : 0.62) * u, y: (by + (G.T ? 1.35 : 1.3)) * u, name: 'Bacterium', gloss: '2 µm long', fill: bf });
  // the specks
  const vf = tone('virus').text, sx = fx0 + G.s6.virions[2].x / 10, sy = fy0 + G.s6.virions[2].y / 10;
  if (G.C) F.label(labs, { x: 5.3 * u, y: fy0 + 0.12 * u, name: 'Virus particles', gloss: '0.1 µm: specks', fill: vf, to: [sx + vr * 2, sy] });
  else if (G.T) F.label(labs, { x: 3.25 * u, y: 0.55 * u, name: 'Virus particles', gloss: '0.1 µm: specks here', fill: vf, to: [fx0 + G.s6.virions[1].x / 10 - vr * 2, fy0 + G.s6.virions[1].y / 10] });
  else F.label(labs, { x: fx0 - 0.25 * u, y: fy0 - 0.08 * u, anchor: 'end', name: 'Virus particles', gloss: '0.1 µm each: specks here', fill: vf, to: [fx0 + G.s6.virions[1].x / 10 - vr * 2, fy0 + G.s6.virions[1].y / 10] });
}

function scene6(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s6;
  // the T cell's edge: a low horizon, pale (ground for its words)
  const [tx, ty] = S.cell, R = S.cellR;
  const edgeG = g(art, { class: 'sc-edge fk-ground' });
  const xs = [];
  for (let x = -10; x <= W + 10; x += 8) xs.push(x);
  const hz = (x) => ty - Math.sqrt(R * R - (x - tx) * (x - tx));
  const t = tone('cd8', 'context');
  el('path', { d: polyD([...xs.map((x) => [x, hz(x)]), [W + 10, Hv + 20], [-10, Hv + 20]], true), fill: t.lit }, edgeG);
  el('path', { d: polyD(xs.map((x) => [x, hz(x)])), fill: 'none', stroke: t.line, 'stroke-width': 3.4 }, edgeG);
  names.add(edgeG, { kind: 'edge', name: NAMES.edge[0], gloss: NAMES.edge[1], fill: tone('cd8').text });
  // the particles: the deep one is stop 7's; antibodies hold two of its spikes by one arm tip
  const s = u / 100;   // px per nm
  const fixed = G.s7.spikes.map((q) => ({ a: q.a, dt: q.dt }));
  let sub = null;
  S.virions.forEach((v, i) => {
    const vg = virion(art, { x: v.x, y: v.y, r: S.r, s, spikes: i === 0 ? spikeSet(5, fixed) : spikeSet(11 + i * 7), emph: v.emph, seed: i + 1 });
    if (i === 0) sub = vg;
    names.add(vg.grp, { kind: i === 0 ? 'virion' : 'virion-ctx', name: NAMES.virion[0], gloss: NAMES.virion[1], fill: tone('virus').text });
  });
  names.add(sub.env, { kind: 'env', name: NAMES.env[0], gloss: NAMES.env[1], fill: tone('virus').text });
  const f5 = G.f[5], M = (q) => [f5[0] + q[0] / 10, f5[1] + q[1] / 10];
  const abG = g(art, { class: 'sc-abs' });
  V.ab6 = [];
  for (const ab of V.s7abs) { const at = { hinge: M(ab.hinge), tip1: M(ab.tip1), tip2: M(ab.tip2), fcEnd: M(ab.fcEnd) }; yOneArm(abG, at, Math.max(0.55, AB_K * u / 115.2)); V.ab6.push(at); }
  names.add(abG, { kind: 'ab', name: NAMES.ab[0], gloss: NAMES.ab[1], fill: ROLE.ab.text, pad: 8 });
  V.frame = nextBox(art, f5[0], f5[1], u, G.fh, Hv);
  // words
  const v0 = S.virions[0], vf = tone('virus').text, cf = tone('cd8').text;
  const dy = v0.y + S.r + 0.34 * u;
  dim(labs, [v0.x - S.r, dy], [v0.x + S.r, dy]);
  const A = V.ab6[0], B = V.ab6[1] || V.ab6[0];
  const env = polar(v0.x, v0.y, S.r, 168), spk = spikeGeom(v0.x, v0.y, S.r, -120, 10, s).W(-5, -18);
  const y0 = hz(G.C ? 1 * u : 0.4 * u);
  if (G.C) {
    F.label(labs, { x: v0.x + S.r + 8, y: dy + 4, name: 'Virus particle', gloss: '100 nm', fill: vf });
    F.label(labs, { x: 14, y: v0.y - 2.2 * u, name: 'Antibody', gloss: 'bound by one arm tip', fill: ROLE.ab.text, to: [B.fcEnd[0] - 1, B.fcEnd[1]] });
    F.caps(labs, 14, y0 + 0.75 * u, 'T cell', { fill: cf });
    F.text(labs, 14, y0 + 1.25 * u, '7 µm: 70 particles wide', 'fk-gloss', { fill: INK.type2 });
  } else {
    F.label(labs, { x: v0.x + S.r + 12, y: dy + 2, name: 'Virus particle', gloss: 'about 100 nm across', fill: vf });
    F.label(labs, { x: v0.x - 1.55 * u, y: v0.y - 1.05 * u, anchor: 'end', name: 'Antibodies', gloss: 'each bound by one arm tip', fill: ROLE.ab.text, to: [A.fcEnd[0] - 2, A.fcEnd[1]] });
    F.label(labs, { x: v0.x - S.r - 0.55 * u, y: v0.y + 0.36 * u, anchor: 'end', name: 'Envelope', fill: vf, to: env });
    F.label(labs, { x: v0.x - S.r - 0.55 * u, y: v0.y - 0.26 * u, anchor: 'end', name: 'Spike', fill: vf, to: spk });
    const ty0 = y0 + 0.4 * u;
    const cap = F.caps(labs, 0.35 * u, ty0, 'Edge of a T cell', { fill: cf });
    let cw = 130;
    try { cw = cap.getComputedTextLength(); } catch { /* not laid out */ }
    F.text(labs, 0.35 * u + cw + 12, ty0, G.T ? '7 µm across: 70 particles wide' : 'the whole cell is 7 µm across: 70 particles wide', 'fk-gloss', { fill: INK.type2 });
  }
}

function scene7(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s7, s = u / 10;   // px per nm
  const [cx, cy] = S.c, R = S.R;
  // the inside of the particle: RNA packed with protein, as granules (the same as stop 6's)
  const vt = tone('virus', 'context');
  const inside = g(art, { class: 'sc-inside fk-ground' });
  el('path', { d: circleD(cx, cy, R), fill: mix(vt.wash, INK.plate, 0.3) }, inside);
  const q = F.rng(3);
  let gd = '';
  for (let i = 0; i < 70; i++) { const a = -180 + q() * 180, d = R * (0.3 + 0.62 * Math.sqrt(q())); const [x, y] = polar(cx, cy, d, a); if (y < Hv + 20) gd += circleD(x, y, s * (1.4 + 1.2 * q())); }
  el('path', { d: gd, fill: mix(vt.lit, INK.plate, 0.35) }, inside);
  names.add(inside, { kind: 'inside', name: NAMES.inside[0], gloss: NAMES.inside[1], fill: tone('virus').text });
  const memG = g(art, { class: 'sc-env' });
  F.arcMembrane(memG, cx, cy, R, -178, -2, 4.6 * s, F.membraneTone('virus', 'context'));
  names.add(memG, { kind: 'env', name: NAMES.env[0], gloss: NAMES.env[1], fill: tone('virus').text });
  // the spikes (their stalks cross both leaflets) and the antibodies, each on one arm tip
  V.s7abs = [];
  const spG = [];
  let A = null, bare = null, sub = null;
  for (const sp of S.spikes) {
    const geo = spikeGeom(cx, cy, R, sp.a, sp.dt, s);
    const grp = spike(art, geo, sp, s);
    spG.push(grp);
    names.add(grp, { kind: 'spike', name: NAMES.spike[0], gloss: NAMES.spike[1], fill: tone('virus').text });
    if (sp.ab) {
      const r = geo.rot;
      const tl = sp.ab === 'subject' ? G.abTilt : 8;
      // k 0.85: each branch 8.3 nm from the hinge, arm tips 14 nm apart (an IgG is ~14.5 nm across)
      const ab = F.igg(art, { tip: geo.seat, s, k: AB_K, fab1: 180 + tl + r, fab2: 64 + tl + r, fc: 302 + tl + r, variant: 'antibody', labels: false, emph: sp.ab });
      V.s7abs.push(ab.at);
      names.add(ab.grp, { kind: sp.ab === 'subject' ? 'ab' : 'ab-ctx', name: NAMES.ab[0], gloss: NAMES.ab[1], fill: ROLE.ab.text });
      if (sp.ab === 'subject') {
        A = ab.at; sub = geo;
        const hg = el('circle', { cx: A.hinge[0], cy: A.hinge[1], r: Math.max(6, 1.4 * s), fill: 'transparent' }, art);
        names.add(hg, { kind: 'hinge', name: NAMES.hinge[0], gloss: NAMES.hinge[1], fill: ROLE.ab.text, pad: 4 });
      }
    } else bare = geo;
  }
  const [bx, by] = G.f[6];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words
  const af = ROLE.ab.text, vf = tone('virus').text;
  const base = sub.base, seat = sub.seat;
  const dx = G.C ? 1.45 * u : -1.0 * u;
  dim(labs, [base[0] + dx, base[1] - 4], [seat[0] + dx - (G.C ? 0 : 0.12 * u), seat[1] + 2]);
  const midY = (base[1] + seat[1]) / 2;
  // leaders end on the arm tips: the free one, and the one seated on the spike's head
  const t2 = [lerp(A.tip2[0], A.hinge[0], 0.12), lerp(A.tip2[1], A.hinge[1], 0.12)];
  const t1 = [lerp(A.tip1[0], A.hinge[0], 0.14), lerp(A.tip1[1], A.hinge[1], 0.14)];
  // the seated tip's leader comes in from outside the antibody: past the free arm's tip, under that
  // arm, to the seated tip's outer edge (on the side toward the free arm)
  const d1 = [A.tip1[0] - A.hinge[0], A.tip1[1] - A.hinge[1]], l1 = Math.hypot(d1[0], d1[1]);
  const sg = (-d1[1] * (A.tip2[0] - A.tip1[0]) + d1[0] * (A.tip2[1] - A.tip1[1])) > 0 ? 1 : -1;
  const n1 = [(-d1[1] / l1) * sg, (d1[0] / l1) * sg], P1 = [t1[0] + n1[0] * 2.5 * s, t1[1] + n1[1] * 2.5 * s];
  const via1 = G.T ? [A.tip2[0] + 2.6 * s, A.tip2[1] + 2.4 * s] : [Math.max(A.tip2[0], P1[0]) + 2.6 * s, P1[1] - 1.2 * s];
  // the free tip's leader ends on its outer end
  const d2 = [A.tip2[0] - A.hinge[0], A.tip2[1] - A.hinge[1]], l2 = Math.hypot(d2[0], d2[1]);
  const T2 = [A.tip2[0] + (d2[0] / l2) * 0.3 * s, A.tip2[1] + (d2[1] / l2) * 0.3 * s];
  // phone: the label stands right of the antibody; the seated tip's leader passes left of it all
  const P1c = [t1[0] - n1[0] * 2.5 * s, t1[1] - n1[1] * 2.5 * s];
  const viaC = [Math.min(A.fcEnd[0], A.hinge[0], A.tip1[0]) - 3.2 * s, Math.min(A.hinge[1], P1c[1] - 3 * s)];
  if (G.C) {
    F.label(labs, { x: seat[0] + dx + 8, y: midY + 0.2 * u, name: 'Spike', gloss: '25 nm', fill: vf });
    F.label(labs, { x: W - 12, y: 3.4 * u, anchor: 'end', name: 'Antibody', gloss: ['about 15 nm; one of', 'its two arm tips binds'], fill: af, to: [t2, P1c], via: [[t2], [viaC]] });
    F.label(labs, { x: 14, y: bare.top[1] - 1.45 * u, name: 'Bare spike', gloss: 'nothing bound', fill: INK.type, to: [bare.top[0] - 0.1 * u, bare.top[1] - 0.12 * u] });
  } else {
    F.label(labs, { x: seat[0] + dx - 0.3 * u, y: midY + 0.05 * u, anchor: 'end', name: 'Spike', gloss: '25 nm tall', fill: vf });
    F.label(labs, { x: A.fcEnd[0] - 0.45 * u, y: A.fcEnd[1] - 0.1 * u, anchor: 'end', name: 'Antibody', gloss: ['about 15 nm across;', 'its stem points away'], fill: af, to: [A.fcEnd[0] - 0.12 * u, A.fcEnd[1] + 0.02 * u] });
    F.label(labs, { x: G.T ? 6.95 * u : A.tip2[0] + 0.45 * u, y: G.T ? 0.62 * u : A.tip2[1] - 0.45 * u, name: 'Binding sites', gloss: ['one at each arm tip;', 'here one of the two binds'], fill: af, to: [T2, P1], via: [[T2], [via1]] });
    F.label(labs, { x: 0.85 * u, y: bare.top[1] - 0.85 * u, name: 'Bare spike', gloss: 'nothing bound', fill: INK.type, to: [bare.top[0] - 0.25 * u, bare.top[1] + 0.05 * u] });
    F.caps(labs, cx, Hv - (G.T ? 0.32 : 0.22) * u, 'Inside the virus', { fill: vf, anchor: 'middle' });
  }
  V.s7 = { sub, A };
}

function scene8(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s8, nm = u;
  const B = beadField(art, { W, Hv, nm, mx: S.mx, my: S.my, tilt: S.tilt });
  names.add(B.groups[1], { kind: 'armtip', name: NAMES.armtip[0], gloss: NAMES.armtip[1], fill: ROLE.ab.text });
  names.add(B.groups[2], { kind: 'armtip2', name: NAMES.armtip[0], gloss: NAMES.armtip[1], fill: ROLE.ab.text });
  names.add(B.groups[3], { kind: 'head', name: NAMES.head[0], gloss: NAMES.head[1], fill: tone('virus').text });
  names.add(B.deepG, { kind: 'aa', name: NAMES.aa[0], gloss: NAMES.aa[1], fill: INK.type });
  // words: one bead measured; the patch, counted and sized against the T cell
  const vf = tone('virus').text, af = ROLE.ab.text, wide = !G.C && !G.T;
  const free = B.arm.filter((s) => !B.all.includes(s));
  // the measured bead: on the arm's right edge (desktop) or its left edge, beside the words
  const oy = pk3(G, 1.55, 2.3, 3.9) * u;
  const one = free.filter((s) => Math.abs(s.y - oy) < 0.35 * u).sort((a, b) => (wide ? b.x - a.x : a.x - b.x))[0];
  dim(labs, [one.x - one.r, one.y - one.r - 10], [one.x + one.r, one.y - one.r - 10], { tick: 5 });
  const oneTo = wide ? [one.x + one.r + 4, one.y - one.r - 10] : [one.x - one.r - 4, one.y - one.r - 10];
  const rd = B.all.slice().sort((a, b) => (wide ? b.x - a.x : a.x - b.x))[0];
  const rdTo = wide ? [rd.x + rd.r * 0.72, rd.y - rd.r * 0.72] : [rd.x - rd.r * 0.72, rd.y - rd.r * 0.72];
  const ay = pk3(G, 1.9, 4.75, 2.6) * u;
  const armL = free.filter((s) => Math.abs(s.y - ay) < 0.4 * u).sort((a, b) => a.x - b.x)[0];
  const headL = B.head.filter((s) => s.x > 0.7 * u && s.x < 1.4 * u).sort((a, b) => a.y - b.y)[0];
  if (G.C) {
    F.label(labs, { x: 14, y: 3.3 * u, name: 'One amino acid', gloss: 'each bead, 0.6 nm', fill: INK.type, to: oneTo });
    F.label(labs, { x: 14, y: 4.7 * u, name: 'Contact patch', gloss: ['3 nm: a 2,000th of a', 'T cell; 6 + 6 of the', '15–20 per side'], fill: INK.type, to: rdTo });
  } else if (G.T) {
    F.label(labs, { x: 0.3 * u, y: 2.05 * u, name: 'One amino acid', gloss: 'each bead, about 0.6 nm', fill: INK.type, to: oneTo });
    F.label(labs, { x: 0.3 * u, y: 2.95 * u, name: 'Contact patch', gloss: ['about 3 nm across:', 'a 2,000th of a T cell;', 'this slice shows 6 + 6', 'of the 15–20 per side'], fill: INK.type, to: rdTo });
    F.label(labs, { x: 0.3 * u, y: 4.75 * u, name: 'Antibody arm tip', fill: af, to: [armL.x - armL.r - 2, armL.y] });
    F.label(labs, { x: 0.3 * u, y: 5.35 * u, name: 'Spike head', fill: vf, to: [headL.x + headL.r * 0.5, headL.y - headL.r - 2] });
  } else {
    const xr = Math.max(...B.arm.filter((s) => s.y < B.surf(s.x) - 0.2 * u).map((s) => s.x + s.r)) + 0.22 * u;
    F.label(labs, { x: xr, y: 1.3 * u, name: 'One amino acid', gloss: ['each bead,', 'about 0.6 nm'], fill: INK.type, to: oneTo });
    F.label(labs, { x: xr, y: 2.42 * u, name: 'Contact patch', gloss: ['about 3 nm across:', 'a 2,000th of a T cell;', 'this slice shows 6 + 6', 'of the 15–20 per side'], fill: INK.type, to: rdTo });
    F.label(labs, { x: 0.35 * u, y: 1.65 * u, name: 'Antibody arm tip', gloss: ['two folded domains,', 'one from each chain'], fill: af, to: [armL.x - armL.r - 2, armL.y] });
    F.label(labs, { x: 0.35 * u, y: 3.0 * u, name: 'Spike head', fill: vf, to: [headL.x, headL.y - headL.r - 2] });
  }
}
const pk3 = (G, d, t, c) => (G.C ? c : G.T ? t : d);

const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];

// ================================================================== camera helpers
// crossfade windows for step k → k+1: [in from, in to] for scene k+1, [out from, out to] for scene k
const XF = (k) => (k === 1 ? [0.5, 0.82, 0.35, 0.7] : [0.64, 0.92, 0.74, 0.985]);
function opacityOf(j, z) {
  let o = 1;
  if (j > 0) { const w = XF(j - 1); o *= sstep(j - 1 + w[0], j - 1 + w[1], z); }
  if (j < LAST) { const w = XF(j); o *= 1 - sstep(j + w[2], j + w[3], z); }
  return o;
}
const ID_XF = [1, 0, 0];
const setOp = (s, key, node, v) => { if (!node) return; const o = v > 0.997 ? '1' : v < 0.003 ? '0' : v.toFixed(3); if (s[key] !== o) { node.setAttribute('opacity', o); node.style.visibility = o === '0' ? 'hidden' : ''; s[key] = o; } };
// a stop's frame shows near the stop and while it grows into the next view
const frameOp = (k, z) => sstep(k - 0.3, k - 0.04, z) * (1 - sstep(k + 0.55, k + 0.85, z));
const labelOp = (k, z) => 1 - sstep(0.04, 0.16, Math.abs(z - k));

// ================================================================== CSS (controls and caption)
const CSS = `
[data-figure="${ID}"] .fig__stage { touch-action: pan-y; user-select: none; -webkit-user-select: none; }
[data-figure="${ID}"] .fig__stage.is-dragging { cursor: grabbing; }
[data-figure="${ID}"] .sc-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .sc-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .sc-labels { transition: none; } }
[data-figure="${ID}"] .sc-art :is(path, line, rect, circle, ellipse, polyline, polygon):not(.sc-scale) { vector-effect: non-scaling-stroke; }
[data-figure="${ID}"] .s1-ctl { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--s-3) var(--s-4); width: 100%; }
[data-figure="${ID}"] .s1-ctl > .btn--play { margin-top: 0.1rem; }
[data-figure="${ID}"] .s1-zoom { flex: 1 1 26rem; min-width: 0; display: flex; align-items: flex-start; gap: var(--s-2); }
[data-figure="${ID}"] .s1-zoom > .btn { flex: none; margin-top: 0.1rem; }
[data-figure="${ID}"] .s1-track {
  --fill: 0%; --track: var(--rule-strong); --fill-color: var(--accent);
  position: relative; flex: 1 1 auto; min-width: 0; padding-top: calc((var(--btn-h, 2.5rem) - 1.75rem) / 2 + 0.1rem);
}
[data-figure="${ID}"] .s1-track .slider__input { display: block; }
[data-figure="${ID}"] .s1-ticks { position: relative; height: 1.7rem; margin-top: -0.15rem; }
[data-figure="${ID}"] .s1-tick {
  position: absolute; top: 0; transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 0.12rem;
  min-width: 2.2rem; padding: 0.15rem 0.2rem 0.25rem; margin: 0;
  border: 0; background: none; border-radius: var(--r-xs); cursor: pointer;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 560; line-height: 1;
  color: var(--ink-3); white-space: nowrap; font-variant-numeric: tabular-nums;
  -webkit-tap-highlight-color: transparent;
}
[data-figure="${ID}"] .s1-tick::before { content: ""; width: 1px; height: 0.3rem; background: var(--rule-strong); }
[data-figure="${ID}"] .s1-tick:hover { color: var(--ink); }
[data-figure="${ID}"] .s1-tick.is-current { color: var(--accent); }
[data-figure="${ID}"] .s1-tick.is-current::before { background: var(--accent); }
[data-figure="${ID}"] .s1-tick:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
[data-figure="${ID}"] .s1-tick[data-minor] { pointer-events: none; }
[data-figure="${ID}"] .s1-tick[data-minor] .s1-tick__t { visibility: hidden; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .s1-zoom { order: -1; flex-basis: 100%; }
  [data-figure="${ID}"] .s1-tick { min-width: 2.75rem; padding-bottom: 0.7rem; }
  [data-figure="${ID}"] .s1-ticks { height: 2.2rem; }
}
[data-figure="${ID}"] .s1-source { margin: var(--s-3) 0 0; max-width: 78ch; font: 400 12px/1.5 var(--font-ui); color: var(--fg-3); text-wrap: pretty; }
[data-figure="${ID}"] .s1-steps .fig__step-num .t { font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] .s1-tall { margin-top: var(--s-3); font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .s1-tall > summary {
  display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.2rem; cursor: pointer;
  list-style: none; font-weight: 560; color: var(--accent);
}
[data-figure="${ID}"] .s1-tall > summary::-webkit-details-marker { display: none; }
[data-figure="${ID}"] .s1-tall > summary::before {
  content: ""; width: 0.42rem; height: 0.42rem; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
  transform: rotate(-45deg); transition: transform var(--dur-2) var(--ease-out); margin-right: 0.1rem;
}
[data-figure="${ID}"] .s1-tall[open] > summary::before { transform: rotate(45deg); }
[data-figure="${ID}"] .s1-tall__line { margin: 0.15rem 0 0; font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.5; color: var(--ink); }
[data-figure="${ID}"] .s1-tall__note { margin: 0.3rem 0 0; color: var(--ink-3); font-size: var(--text-2xs); }
@media (pointer: coarse) { [data-figure="${ID}"] .s1-track { --btn-h: 2.75rem; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const state = { z: 0 };
  let blend = null;        // reduced motion: { a, b, p }, a crossfade from stop a to stop b
  let V = null;            // what draw() made for the current layout
  let anim = null, animTarget = null, touring = false, settleTimer = 0;
  const rm = () => ctx.reducedMotion;
  const steps = ctx.steps.length ? ctx.steps : STOPS.map((s) => ({ html: s.w, text: s.w }));

  let ctlReady = false;     // the controls exist (the stage draws first)
  // while a name card is open, the stop's own words step back (their leaders would cross the card)
  const names = F.namer(ctx, { onChange: (rec) => V?.labsAll?.classList.toggle('is-off', !!rec) });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 1.1: a zoom in eight steps of ten, from a hand to the amino acids where an antibody meets a virus' },
    draw(root, L) { draw(root, L); },
    onLayout() { render(); names.sync(); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const W = L.w, Hv = L.h - RAIL;
    const G = geom(L.name, W, Hv);
    const cid = F.uid(root, 'view');
    el('rect', { x: 0, y: 0, width: W, height: Hv }, el('clipPath', { id: cid }, root));
    const world = g(root, { 'clip-path': `url(#${cid})`, class: 'sc-world' });
    const labsAll = g(root, { class: 'sc-labels', style: 'pointer-events:none' });
    V = { L, G, W, Hv, scenes: [], labsAll };
    // each scene may use what another drew (stop 6 shrinks stop 7's antibodies; stop 2 enlarges
    // stop 1's finger), so they are drawn in this order, then put back in stop order
    const sc = [], shared = {};
    // each named part also carries its kind (data-sc), for keyboard and QA selectors
    const tagged = { add: (node, spec) => { node?.setAttribute?.('data-sc', spec.kind); return names.add(node, spec); } };
    for (const k of [7, 6, 5, 4, 3, 2, 0, 1]) {
      const sg = g(world, { class: 'sc-scene', 'data-stop': k + 1 });
      const art = g(sg, { class: 'sc-art' });
      const labs = g(labsAll, { class: 'sc-labs' });
      const VV = { art, labs, names: tagged, ...shared };
      SCENES[k](VV, G);
      if (VV.s7abs) shared.s7abs = VV.s7abs;
      if (VV.index) shared.s1index = VV.index;
      sc[k] = { g: sg, art, labs, frame: VV.frame || null, travel: VV.travel || [], shown: true, tr: null, op: null, lop: null, fop: null };
    }
    for (let k = 0; k <= LAST; k++) { world.append(sc[k].g); labsAll.append(sc[k].labs); }
    V.scenes = sc;
    // names that travel with what a frame holds while the camera moves in on it (both sides drawn;
    // the side with room shows)
    const tg = g(root, { class: 'sc-travel', style: 'pointer-events:none' });
    sc.forEach((scn) => { scn.trav = scn.travel.map((tr) => {
      const wrap = g(tg, { opacity: 0 });
      if (tr.caps) { F.caps(wrap, tr.pos[0] * G.u, tr.pos[1] * G.u, tr.caps, { fill: tr.fill }); return { ...tr, wrap, lb: null }; }
      const lb = F.label(wrap, { x: tr.pos[0] * G.u, y: tr.pos[1] * G.u, anchor: tr.pos[2], name: tr.name, gloss: tr.gloss, fill: tr.fill, to: tr.at });
      return { ...tr, wrap, lb };
    }); });
    V.hud = hud(root, G);
    render();
  }

  // the readout (top left) and the ruler (the view's foot): built once per layout, set every frame
  function hud(root, G) {
    const { W, Hv, read: R } = G;
    const h = g(root, { class: 'sc-hud', style: 'pointer-events:none' });
    // a plate behind the readout: invisible on the cream at a stop, it keeps the words clear while
    // art passes under them in a zoom
    const plate = el('rect', { x: R.m - 9, y: R.cy - 18, rx: 3, fill: INK.plate, class: 'fk-ground' }, h);
    const capT = F.caps(h, R.m, R.cy, 'Width of view', { fill: INK.type2 });
    const val = F.text(h, R.m - 1, R.vy, '', 'fk-read fk-num', { fill: INK.type });
    const plain = F.text(h, R.m, R.py, '', 'fk-gloss', { fill: INK.type2 });
    // on its plate the readout stays legible over any art a zoom carries under it (audit: exempt)
    for (const t of [capT, val, plain]) t.setAttribute('data-fk-ok', '');
    el('line', { x1: 0, y1: Hv, x2: W, y2: Hv, stroke: INK.type, 'stroke-width': 1.2 }, h);
    const maj = el('path', { stroke: INK.type, 'stroke-width': 1.2, fill: 'none' }, h);
    const min = el('path', { stroke: INK.type, 'stroke-width': 1, fill: 'none' }, h);
    const bars = [0, 1].map(() => {
      const rect = el('rect', { y: Hv, height: 5, fill: INK.type }, h);
      const t = el('text', { y: Hv + 26, class: 'fk-gloss', 'text-anchor': 'middle' }, h);
      const a = el('tspan', { class: 'fk-gloss', style: { fill: INK.type2 } }, t), b = el('tspan', { class: 'fk-name fk-num', style: { fill: INK.type } }, t);
      return { rect, t, a, b, key: '' };
    });
    return { val, plain, plate, capT, maj, min, bars, last: {}, R };
  }

  // ---------------------------------------------------------------- camera
  function transformsAt(z) {
    const k0 = Math.min(LAST - 1, Math.floor(z + 1e-9)), t = z - k0, m = Math.pow(10, t);
    const B = V.G.f[k0], P = [(B[0] * 10) / 9, (B[1] * 10) / 9];
    const tx = P[0] * (1 - m), ty = P[1] * (1 - m);
    const xf = {};
    xf[k0] = [m, tx, ty];
    xf[k0 + 1] = [m / 10, tx + m * B[0], ty + m * B[1]];
    return { k0, t, xf };
  }
  function setScene(j, xf, op) {
    const s = V.scenes[j];
    if (!xf || op < 0.003) { if (s.shown) { s.g.setAttribute('display', 'none'); s.shown = false; } return; }
    if (!s.shown) { s.g.removeAttribute('display'); s.shown = true; }
    const tr = `matrix(${xf[0].toPrecision(7)} 0 0 ${xf[0].toPrecision(7)} ${xf[1].toFixed(2)} ${xf[2].toFixed(2)})`;
    if (s.tr !== tr) { s.g.setAttribute('transform', tr); s.tr = tr; }
    const o = op > 0.997 ? '1' : op.toFixed(3);
    if (s.op !== o) { s.g.setAttribute('opacity', o); s.op = o; }
  }

  function render(fromInput = false) {
    if (!V) return;
    if (blend) { renderBlend(); return; }
    const z = state.z;
    const { k0, t, xf } = transformsAt(z);
    V.scenes.forEach((s, j) => {
      setScene(j, xf[j], xf[j] ? opacityOf(j, z) : 0);
      setOp(s, 'fop', s.frame, frameOp(j, z));
      setOp(s, 'lop', s.labs, labelOp(j, z));
    });
    placeTravel(z, xf, k0);
    drawHud(z, xf, k0, t);
    if (ctlReady) syncControls(z, fromInput);
  }
  function placeTravel(z, xf, k0) {
    V.scenes.forEach((s, k) => {
      const o = k === k0 && xf ? sstep(k + 0.16, k + 0.28, z) * (1 - sstep(k + 0.66, k + 0.76, z)) : 0;
      for (const tr of s.trav) {
        setOp(tr, 'op', tr.wrap, o);
        if (o < 0.003) continue;
        const X = xf[k];
        if (tr.lb) tr.lb.retarget([X[0] * tr.at[0] + X[1], X[0] * tr.at[1] + X[2]]);
      }
    });
  }
  function renderBlend() {
    const { a, b, p } = blend;
    V.scenes.forEach((s, j) => {
      setScene(j, j === a || j === b ? ID_XF : null, j === b ? p : j === a ? 1 - p : 0);
      setOp(s, 'fop', s.frame, j === b ? sstep(0.4, 1, p) : 0);
      setOp(s, 'lop', s.labs, j === b ? sstep(0.4, 1, p) : 0);
    });
    // scene b on top
    if (b < a) V.scenes[b].g.parentNode.append(V.scenes[b].g);
    drawHud(b, { [b]: ID_XF, [b + 1]: null }, b, 0, true);
    V.scenes.forEach((s) => s.trav.forEach((tr) => setOp(tr, 'op', tr.wrap, 0)));
    if (ctlReady) syncControls(b, false);
  }
  const restoreOrder = () => { if (!V) return; const w = V.scenes[0].g.parentNode; for (const s of V.scenes) w.append(s.g); };

  function drawHud(z, xf, k0, t, still = false) {
    const H = V.hud, { G } = V, { W, Hv, u } = G;
    const wt = fmtLen(0.1 * Math.pow(10, -z));
    if (H.last.w !== wt) { H.val.textContent = wt; H.last.w = wt; }
    const nearest = clamp(Math.round(z), 0, LAST);
    if (H.last.p !== nearest) { H.plain.textContent = STOPS[nearest].plain; H.last.p = nearest; }
    const po = (1 - sstep(0.03, 0.12, Math.abs(z - nearest))).toFixed(2);
    if (H.last.po !== po) { H.plain.setAttribute('opacity', po); H.last.po = po; }
    const pk = `${wt}|${nearest}|${po > 0.5}`;
    if (H.last.pk !== pk) {
      H.last.pk = pk;
      let w = 0;
      try { w = Math.max(H.capT.getComputedTextLength(), H.val.getComputedTextLength() + 2, po > 0.5 ? H.plain.getComputedTextLength() : 0); } catch { w = 180; }
      H.plate.setAttribute('width', fx(w + 18));
      // between stops the plate still reaches the plain line's place, so a frame growing up the
      // view passes behind it rather than under the value's descenders
      H.plate.setAttribute('height', fx(H.R.py + 6 - (H.R.cy - 18)));
    }
    // majors: this stop's divisions, spreading apart as the camera moves in
    const X0 = xf[k0];
    let dM = '';
    for (let i = 0; i <= 10; i++) { const x = X0[0] * i * u + X0[1]; if (x >= -1 && x <= W + 1) dM += `M${fx(clamp(x, 0.6, W - 0.6))},${Hv}v8`; }
    // minors: the next stop's divisions, appearing as tenths and growing into the new majors
    let dm = '';
    const X1 = xf[k0 + 1];
    const mo = still || !X1 ? 0 : sstep(0.02, 0.45, t);
    if (mo > 0.003) {
      const sp = X1[0] * u, j0 = Math.ceil(-X1[1] / sp), j1 = Math.floor((W - X1[1]) / sp), hh = 3 + 5 * t * t;
      for (let j = j0; j <= j1; j++) { const x = X1[0] * j * u + X1[1]; if (j % 10 !== 0) dm += `M${fx(clamp(x, 0.6, W - 0.6))},${Hv}v${fx(hh)}`; }
    }
    if (H.last.dM !== dM) { H.maj.setAttribute('d', dM); H.last.dM = dM; }
    if (H.last.dm !== dm) { H.min.setAttribute('d', dm); H.last.dm = dm; }
    H.min.setAttribute('opacity', mo.toFixed(3));
    // the bold division (this stop's frame column, carried by the camera) and the next stop's
    const setBar = (bar, k, X, o) => {
      if (!X || o < 0.01 || k > LAST) { if (bar.vis !== false) { bar.rect.setAttribute('opacity', 0); bar.t.setAttribute('opacity', 0); bar.vis = false; } return; }
      bar.vis = true;
      const [c0, c1] = G.bar[k], x0 = X[0] * c0 + X[1], x1 = X[0] * c1 + X[1];
      const a = clamp(x0, 0, W), b = clamp(x1, 0, W);
      bar.rect.setAttribute('x', fx(a)); bar.rect.setAttribute('width', fx(Math.max(0, b - a)));
      const key = `${k}`;
      if (bar.key !== key) { bar.a.textContent = k < LAST ? 'Next view: ' : ''; bar.b.textContent = NEXT[k]; bar.key = key; bar.w = null; }
      if (bar.w == null) { try { bar.w = bar.t.getComputedTextLength(); } catch { bar.w = 90; } }
      const half = bar.w / 2 + 4, cx = clamp((a + b) / 2, half + 6, W - half - 6);
      bar.t.setAttribute('x', fx(cx));
      bar.rect.setAttribute('opacity', o.toFixed(3)); bar.t.setAttribute('opacity', o.toFixed(3));
    };
    const oA = still ? 1 : 1 - sstep(0.45, 0.8, t), oB = still ? 0 : sstep(0.8, 0.98, t);
    setBar(H.bars[0], k0, X0, oA);
    setBar(H.bars[1], k0 + 1, X1, oB);
  }

  // ---------------------------------------------------------------- controls
  const ctl = ctx.h('div', { class: 's1-ctl' });
  ctx.controls.append(ctl);
  const tourBtn = ctx.ui.playPause({ labels: { play: 'Play all', pause: 'Pause' }, parent: ctl, onChange: (on) => (on ? startTour() : stopTour(true)) });
  const zoomRow = ctx.h('div', { class: 's1-zoom' });
  ctl.append(zoomRow);
  const minus = ctx.ui.button({ label: 'Zoom out one step', icon: 'minus', iconOnly: true, parent: zoomRow, onClick: () => { userInput(); step(-1); } });
  const track = ctx.h('div', { class: 's1-track' });
  zoomRow.append(track);
  const plus = ctx.ui.button({ label: 'Zoom in one step', icon: 'plus', iconOnly: true, parent: zoomRow, onClick: () => { userInput(); step(1); } });
  const input = ctx.h('input', { class: 'slider__input s1-range', type: 'range', min: 0, max: LAST, step: 'any', value: 0, 'aria-label': 'Width of view (zoom)' });
  track.append(input);
  const ticksEl = ctx.h('div', { class: 's1-ticks' });
  track.append(ticksEl);
  const ticks = STOPS.map((s, i) => {
    const b = ctx.h('button', { type: 'button', class: 's1-tick', tabindex: '-1', 'aria-label': `Zoom to ${s.spoken} across`, style: { left: `calc(0.625rem + (100% - 1.25rem) * ${i / LAST})` } }, ctx.h('span', { class: 's1-tick__t' }, s.w));
    b.addEventListener('click', () => { userInput(); goTo(i); }, { signal: ctx.signal });
    ticksEl.append(b);
    return b;
  });
  const syncTicks = () => ticks.forEach((b, i) => { if (ctx.compact && i % 2) b.dataset.minor = ''; else delete b.dataset.minor; });

  // caption: the nearest stop's step (verbatim) and "What if a T cell were your height?"
  const capWrap = ctx.h('div', { class: 'fig__steps s1-steps' });
  const capEls = steps.map((s, i) => {
    const e = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' },
      ctx.h('span', { class: 'fig__step-num', html: `Stop ${i + 1} <span class="of">of ${steps.length}</span> <span class="t">· ${STOPS[i]?.w ?? ''} across</span>` }),
      ctx.h('p', { class: 'fig__step-text', html: s.html }));
    capWrap.append(e);
    return e;
  });
  const tallLine = ctx.h('p', { class: 's1-tall__line' }, TALL[0]);
  const tall = ctx.h('details', { class: 's1-tall' },
    ctx.h('summary', null, 'What if a T cell were your height?'),
    tallLine,
    ctx.h('p', { class: 's1-tall__note' }, 'Everything scaled up about 240,000 times (1.7 m ÷ 7 µm).'));
  ctx.caption.append(capWrap, tall, ctx.h('p', { class: 's1-source' }, SOURCE));

  let lastCap = -1;
  function syncControls(z, fromInput) {
    if (!fromInput) input.value = String(z);
    track.style.setProperty('--fill', `${(z / LAST) * 100}%`);
    const nearest = clamp(Math.round(z), 0, LAST);
    input.setAttribute('aria-valuetext', `Width of view ${fmtLen(0.1 * Math.pow(10, -z))}${Math.abs(z - nearest) < 0.02 ? `, ${STOPS[nearest].plain}` : ''}`);
    if (nearest !== lastCap) {
      capEls.forEach((e, i) => { e.classList.toggle('is-active', i === nearest); e.setAttribute('aria-hidden', String(i !== nearest)); });
      ticks.forEach((b, i) => b.classList.toggle('is-current', i === nearest));
      tallLine.textContent = TALL[nearest];
      lastCap = nearest;
    }
    minus.disabled = z <= 0.001 && !anim;
    plus.disabled = z >= LAST - 0.001 && !anim;
  }

  // ---------------------------------------------------------------- moves
  function kill() { if (anim) { anim.kill(); anim = null; } animTarget = null; }
  // one handle for the figure's lifetime: it pauses, resumes and stops whichever move is current
  ctx.track({ pause() { anim?.pause(); }, resume() { anim?.resume(); }, stop() { kill(); } });
  function stopTour(user = false) {
    if (!touring) return;
    touring = false;
    kill();
    tourBtn.set(false);
    if (user) settleTo(Math.round(state.z));
  }
  function userInput() { if (touring) stopTour(false); names.hide(); }
  // at rest on a stop: name cards follow, and the stop is announced
  function landed() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const i = clamp(Math.round(state.z), 0, LAST);
      if (Math.abs(state.z - i) < 0.02 && !anim) { names.sync(); ctx.announce(`Width of view ${STOPS[i].spoken}. ${steps[i].text || ''}`); }
    }, 450);
  }
  const instant = () => !ctx.visible || document.hidden;
  function jumpTo(target) { kill(); blend = null; state.z = target; restoreOrder(); render(); names.sync(); landed(); }
  function goTo(target, { duration } = {}) {
    target = clamp(target, 0, LAST);
    names.hide();
    if (rm()) { rmJump(Math.round(target)); return; }
    if (instant()) { jumpTo(target); return; }
    kill();
    const dz = Math.abs(target - state.z);
    if (dz < 1e-4) { state.z = target; render(); landed(); return; }
    animTarget = target;
    anim = gsap.to(state, { z: target, duration: duration ?? Math.min(2.6, 0.7 + 0.55 * dz), ease: 'so.inOut', onUpdate: () => render(), onComplete: () => { anim = null; animTarget = null; render(); landed(); } });
  }
  function settleTo(target) {
    target = clamp(target, 0, LAST);
    if (rm()) { rmJump(target); return; }
    if (instant()) { jumpTo(target); return; }
    kill();
    if (Math.abs(target - state.z) < 1e-4) { state.z = target; render(); landed(); return; }
    animTarget = target;
    anim = gsap.to(state, { z: target, duration: 0.35 + 0.5 * Math.abs(target - state.z), ease: 'so.out', onUpdate: () => render(), onComplete: () => { anim = null; animTarget = null; render(); landed(); } });
  }
  function step(dir) {
    const base = animTarget ?? (blend ? blend.b : state.z);
    goTo(clamp(dir > 0 ? Math.floor(base + 1e-6) + 1 : Math.ceil(base - 1e-6) - 1, 0, LAST));
  }
  function rmJump(target) {
    kill();
    names.hide();
    const from = clamp(Math.round(blend ? blend.b : state.z), 0, LAST);
    target = clamp(Math.round(target), 0, LAST);
    blend = null;
    state.z = target;
    if (from === target || instant()) { restoreOrder(); render(); names.sync(); landed(); return; }
    blend = { a: from, b: target, p: 0 };
    anim = gsap.to(blend, { p: 1, duration: 0.32, ease: 'none', onUpdate: () => render(), onComplete: () => { anim = null; blend = null; restoreOrder(); render(); landed(); } });
  }
  function startTour() {
    if (rm()) { tourBtn.set(false); return; }
    kill();
    names.hide();
    touring = true;
    tourBtn.set(true);
    const tl = gsap.timeline({ onUpdate: () => render(), onComplete: () => { anim = null; touring = false; tourBtn.set(false); render(); landed(); } });
    let from = state.z;
    if (from > LAST - 0.02) { tl.to(state, { z: 0, duration: 2.2, ease: 'so.inOut' }).to({}, { duration: 1.0 }); from = 0; }
    let first = true;
    for (let k = Math.floor(from + 0.02) + 1; k <= LAST; k++) {
      if (!first) tl.to({}, { duration: 1.2 });
      tl.to(state, { z: k, duration: 1.4 * (first ? Math.max(0.4, k - from) : 1), ease: 'so.inOut' });
      first = false;
    }
    anim = tl;
    if (instant()) tl.progress(1);
  }

  // slider
  let dragging = false;
  ctx.on(input, 'pointerdown', () => { userInput(); kill(); dragging = true; });
  ctx.on(input, 'input', () => {
    userInput();
    const v = Number(input.value);
    if (rm()) { const t = Math.round(v); if (t !== Math.round(blend ? blend.b : state.z)) rmJump(t); input.value = String(t); return; }
    kill();
    state.z = v;
    render(true);
  });
  const release = () => { if (!dragging) return; dragging = false; if (!rm()) settleTo(Math.round(state.z)); };
  ctx.on(input, 'change', release);
  ctx.on(input, 'pointerup', release);
  ctx.on(input, 'pointercancel', release);
  ctx.on(input, 'keydown', (e) => {
    const k = e.key;
    let t = null;
    const cur = animTarget ?? (blend ? blend.b : state.z);
    if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp') t = Math.floor(cur + 1e-6) + 1;
    else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown') t = Math.ceil(cur - 1e-6) - 1;
    else if (k === 'Home') t = 0;
    else if (k === 'End') t = LAST;
    if (t == null) return;
    e.preventDefault();
    userInput();
    goTo(clamp(t, 0, LAST));
  });

  // a horizontal drag on the stage zooms (vertical swipes still scroll the page); a drag is not a tap
  let drag = null, dragged = 0;
  ctx.on(ctx.stage, 'pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, z0: state.z, on: false };
  });
  ctx.on(ctx.stage, 'pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) { if (Math.abs(dy) > 12) drag = null; return; }
      drag.on = true;
      userInput(); kill();
      drag.z0 = blend ? blend.b : state.z;
      drag.x = e.clientX;
      ctx.stage.classList.add('is-dragging');
      try { ctx.stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      return;
    }
    const w = ctx.stage.clientWidth || 1;
    const z = clamp(drag.z0 + ((e.clientX - drag.x) / w) * 2.4, 0, LAST);
    if (rm()) { const t = Math.round(z); if (t !== Math.round(blend ? blend.b : state.z)) rmJump(t); return; }
    state.z = z;
    render();
  });
  const endDrag = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const was = drag.on;
    drag = null;
    ctx.stage.classList.remove('is-dragging');
    if (was) { dragged = performance.now(); if (!rm()) settleTo(Math.round(state.z)); }
  };
  ctx.on(ctx.stage, 'pointerup', endDrag);
  ctx.on(ctx.stage, 'pointercancel', endDrag);
  ctx.on(ctx.stage, 'lostpointercapture', endDrag);
  ctx.stage.addEventListener('click', (e) => { if (performance.now() - dragged < 350) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: ctx.signal });

  // reduced motion switched while the page is open: stop the tour and land on a stop
  const syncRM = () => {
    tourBtn.el.hidden = rm();
    input.step = rm() ? '1' : 'any';
    if (rm()) { if (touring) stopTour(false); kill(); blend = null; state.z = Math.round(state.z); restoreOrder(); render(); names.sync(); }
  };
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  mq?.addEventListener?.('change', () => requestAnimationFrame(syncRM), { signal: ctx.signal });
  ctx.onResize(() => { syncTicks(); });

  ctlReady = true;
  syncTicks();
  syncRM();
  render();
  names.sync();

  // QA hook (tools/shot.mjs --eval): fig._s1.jump(3.5) shows any zoom value at once
  fig._s1 = { jump: (z) => jumpTo(clamp(z, 0, LAST)), goTo, get z() { return state.z; } };

  return {
    destroy() { kill(); clearTimeout(settleTimer); names.hide(); delete fig._s1; },
  };
}
