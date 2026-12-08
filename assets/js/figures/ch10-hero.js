// ch10-hero (Focus): a living drug, in one picture. A tumour, cancer cells in their plum a step
// lighter than a subject's (the platform: lift), runs off the plate; its cells stand a little apart, as
// in a lymph node, not pressed into a carcinoma's sheet, and carry the CAR's target, lavender circles
// on stalks. A CAR T cell, the picture's dark, has docked on one of them: its
// engineered receptor (an ochre scFv on a grey hinge) holds the antigen, ringed (recognition), its
// granules massed toward the contact (they gather there only once it has bound). And it has divided: the cell is pinched in two, a nucleus in
// each half, and the daughter that buds off it carries the same receptors. A drug that is a cell
// finds its target and multiplies. Other cells of the tumour stand behind, on the far plane. The
// still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the CAR T cell alone and
// unbound, standing off the tumour with its granules scattered, to the key picture. Moving the pointer
// from the tumour toward the daughter plays it: the cell comes in and docks on the antigen, the ring
// closes round the contact as the granules move to it, then the cell draws out, pinches and buds off its daughter. Entering the plate, or hovering or
// focusing the Next card, replays it: a quick rewind, then the binding and the division again.
// Leaving returns to the key picture; reduced motion jumps. Decorative (aria-hidden): the chapter's
// subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit request): the dividing CAR T cell, as two lobes of one
// outline (a smooth union) so that the division can run on a spring, in the killer's tone with the
// kit's nucleus, granules and CAR pins riding on each lobe. The kit's tCell({ state: 'dividing' }) is a
// fixed pinch with no receptors. The kit's carPin, with its scFv outline thickened from the kit's 0.9 px
// hairline to 1 to 1.4 px, so that the receptor holds on the sand ground and in the thumb.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const TAU = 2 * Math.PI;
// Per tier, in su from the docked cancer cell's centre (angles in screen degrees, 0 east, 90 south):
//   tumour the platform's cancer cells, back to front, the docked one last: [u, v, seed, nucleus
//          offset [du, dv] (× r)]
//   dock   the angle on the docked cell of the antigen the CAR T cell holds
//   turn   the division's axis, deg from the contact's outward normal (the daughter's way)
//   bare   antigens with nothing bound: [tumour cell, angle]
//   carA   the docked half's other receptors, deg from the axis (180: straight away from the daughter)
//   carB   the daughter's receptors, deg from the axis (0: straight out)
//   far    cells of the tumour on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus  the point the frame centres on
//   k      the pins' scale (× the lens's), so that they hold in a small frame
const TIERS = {
  lens: {
    tumour: [[-0.8, -0.3, 9, [0.12, 0.04]], [0.2, 0.8, 4, [-0.1, -0.36]], [0, 0, 12, [-0.24, 0.14]]],
    dock: -40,
    turn: -72,
    bare: [[2, -102], [2, 8], [1, -42]],
    carA: [168],
    carB: [-44, 54],
    far: [[-150, 1.0, 7], [-24, 1.02, 5], [52, 1.0, 11]],
    focus: [0.42, -0.36],
    k: 1,
  },
  band: {
    tumour: [[-0.86, 0.38, 9, [0.26, -0.24]], [0, 0.2, 12, [-0.26, 0.1]]],
    dock: -10,
    turn: -48,
    bare: [[1, -64], [1, -108], [0, -50], [1, 34]],
    carA: [150],
    carB: [-56, 52],
    far: [[-172, 1.0, 7], [-30, 1.0, 11], [24, 1.04, 5]],
    focus: [0.3, 0],
    k: 1,
  },
  thumb: {
    tumour: [[0, 0, 12, [0.02, -0.12]]],
    dock: -45,
    turn: -60,
    bare: [],
    carA: [160],
    carB: [-50, 50],
    far: [],
    focus: [0.35, -0.55],
    k: 1.3,
  },
};
// the dividing cell: one blast (radius R0, su: an activated T cell, a little larger than a resting
// lymphocyte) at the start; at the key picture two lobes of radius RL, their centres SEP × RL apart,
// joined by a smooth union that reaches BLEND × RL (the waist)
const R0 = 0.19, RL = 0.175, SEP = 1.86;
const BLEND = [0.32, 0.055];
// OKLab L: the tumour a step lighter than a subject, a little more than HERO.lift (plum and the
// killer's tint are one grey), so that the T cells on it are the picture's darks
const PLATFORM = 0.09;
const STANDOFF = 0.24;              // su: how far off the antigen the unbound cell stands
const RAYS = 180;                   // the outline, sampled round the lobes' midpoint
// q (the story's progress) over which the cell docks, the ring closes, and the cell divides
const DOCK = [0, 0.38], RING = [0.32, 0.42], SPLIT = [0.44, 1];

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.5, 1) };
  await focusHero(ctx, {
    seed: 10,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.P0 ? along(p, d.P0, d.P1) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the tumour to the daughter */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
const unit = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)];

function compose(h) {
  const T = TIERS[h.tier], k = T.k;
  const rc = h.S(HERO.R.cancer);

  // the far plane: other cells of the tumour (focusHero prints the layer in the ground's colour)
  for (const [deg, kk, seed] of T.far) {
    const [x, y] = h.rim(deg, kk);
    refine(F.cancerCell(h.far, { x, y, r: rc, seed }), { lw: HERO.line(rc), nucleus: { at: [0.1, -0.12], k: 0.8 } });
  }

  // the tumour: the scene's largest shapes, a step lighter than a subject, so that the CAR T cell on
  // it is the picture's dark; each nucleus off-centre; a little ground between the cells (a node's
  // cancer, not a carcinoma's sheet)
  const cells = T.tumour.map(([u, v, seed, nu]) => {
    const [x, y] = h.P(u, v);
    return refine(lift(F.cancerCell(h.back, { x, y, r: rc, seed }), PLATFORM), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });
  });
  const C = cells.at(-1);

  // the CAR's target on the cancer cells: lavender circles on stalks, the bare ones a little smaller
  const agLen = Math.max(3, h.S(0.04) * k), agR = Math.max(2.8, h.S(0.036) * k);
  const agG = F.g(h.main, { class: 'ch10h-antigens' });
  for (const [ci, deg] of T.bare) {
    const [x, y, nd] = cells[ci].edge(deg, -0.4);
    F.antigenPin(agG, { x, y, ang: nd, len: agLen * 0.85, r: agR * 0.8 });
  }
  const [fx0, fy0, nd] = C.edge(T.dock, -0.4);
  const ag = F.antigenPin(agG, { x: fx0, y: fy0, ang: nd, len: agLen, r: agR });
  const n = unit(nd);

  // the CAR T cell. Its docked receptor's foot is fixed: the head of the antigen, then the scFv's
  // length, then the membrane. The docked half's centre sits a lobe's radius behind that foot.
  const carSize = Math.max(9, h.S(0.12) * k), carTip = carSize * 1.05;
  // (the scFv's two tips close on the head's crown, a hair inside its outline, so they read as bound)
  const seat = carTip - agR * 0.1 - 0.4;
  const foot = [ag.tip[0] + n[0] * seat, ag.tip[1] + n[1] * seat];
  const axis = nd + T.turn, ax = unit(axis);
  const r0 = h.S(R0), rl = h.S(RL);
  const tone = F.tone('cd8', 'subject');

  // everything of the T cell is in one group, moved as a whole while it docks
  const tG = F.g(h.main, { class: 'ch10h-cart' });
  const body = F.cellBody(tG, F.circleD(0, 0, r0), tone, { size: 2 * rl, lw: HERO.line(rl) });
  const nucT = { lit: tone.nuc, sh: tone.nucSh };
  const nucA = F.solid(tG, F.circleD(0, 0, 1), nucT, { size: rl });
  const nucB = F.solid(tG, F.circleD(0, 0, 1), nucT, { size: rl });
  // granules: scattered round the nucleus while the cell is unbound (s, ds: deg from the contact's way,
  // × the blast's radius); massed toward the contact in the docked half once it has bound (o, d)
  const grR = Math.max(1.5, rl * 0.1);
  const granG = F.g(tG);
  const scatter = [[-100, 0.76], [-40, 0.72], [30, 0.72], [95, 0.76]];
  const granOffs = [-34, -12, 12, 34].map((o, i) => ({ g: F.g(granG), o, d: i % 2 ? 0.8 : 0.74, s: scatter[i][0], ds: scatter[i][1] }));
  for (const gr of granOffs) F.solid(gr.g, F.circleD(0, 0, grR), 'pay', { size: 2 * grR, e: Math.max(1, grR * 0.34) });
  // receptors: the docked one at the dock's size; the others three quarters of it, riding on their half
  const pinG = F.g(tG, { class: 'ch10h-cars' });
  // (the scFv's ink outline thickened from the kit's hairline, so the receptor holds on the sand)
  const pinLw = fx(F.clamp(carSize * 0.05, 1, 1.4));
  const pin = (deg, size) => {
    const grp = F.g(pinG);
    F.carPin(grp, { x: 0, y: 0, ang: deg, size });
    for (const b of grp.querySelectorAll('path')) b.setAttribute('stroke-width', pinLw);
    return { grp, deg };
  };
  const docked = pin(nd + 180, carSize);
  const pinsA = T.carA.map((o) => pin(axis + o, carSize * 0.74));
  const pinsB = T.carB.map((o) => pin(axis + o, carSize * 0.74));

  // recognition at the contact, in the killer's line colour: the ring alone (no chip in a hero)
  const cc = [ag.tip[0] - n[0] * agR * 0.4, ag.tip[1] - n[1] * agR * 0.4];
  const ringR = Math.max(7, (agR * 2 + carSize * 0.55) * 0.95);
  const ring = F.recognition(h.front, { x: cc[0], y: cc[1], r: ringR, line: 'cd8', lw: Math.max(1.3, rl * 0.05), chip: false });

  // the key picture's daughter centre, and the line the pointer plays the story along
  const A1 = [foot[0] + n[0] * rl, foot[1] + n[1] * rl];
  const B1 = [A1[0] + ax[0] * SEP * rl, A1[1] + ax[1] * SEP * rl];
  return {
    P0: [C.x, C.y], P1: B1, foot, n, ax, r0, rl, standoff: h.S(STANDOFF),
    tG, body, nucA, nucB, granG, granOffs, docked, pinsA, pinsB, ring: ring.grp,
  };
}

/** the dividing cell at division progress t: its two lobes (centres, radius) and the union's blend.
 *  The docked half's centre is set so that the union's outline toward the contact stays on the docked
 *  receptor's foot, whatever the bulge of the blend. */
function lobes(d, t) {
  const u = F.clamp(t, 0, 1);
  const kb = F.lerp(BLEND[0], BLEND[1], u) * d.rl;
  // one cell of radius r0 at the start (the union of two coincident lobes bulges by kb ln 2)
  const rho = F.lerp(d.r0 - kb * Math.LN2, d.rl, F.smooth(u));
  const D = SEP * d.rl * F.smooth(u) * (0.25 + 0.75 * u);
  const L = { A: [0, 0], B: [d.ax[0] * D, d.ax[1] * D], rho, kb };
  const ext = reach(L, L.A, Math.atan2(-d.n[1], -d.n[0]) / D2R);
  const A = [d.foot[0] + d.n[0] * ext, d.foot[1] + d.n[1] * ext];
  return { A, B: [A[0] + L.B[0], A[1] + L.B[1]], rho, kb };
}
/** signed distance to the union of the two lobes (negative inside) */
function sdf(L, x, y) {
  const da = Math.hypot(x - L.A[0], y - L.A[1]) - L.rho, db = Math.hypot(x - L.B[0], y - L.B[1]) - L.rho;
  const m = Math.min(da, db);
  return m - L.kb * Math.log(Math.exp((m - da) / L.kb) + Math.exp((m - db) / L.kb));
}
/** how far the outline is from c (a point inside it) along deg */
function reach(L, c, deg) {
  const dx = Math.cos(deg * D2R), dy = Math.sin(deg * D2R);
  let lo = 0, hi = L.rho * 4;
  for (let b = 0; b < 22; b++) { const m = (lo + hi) / 2; if (sdf(L, c[0] + dx * m, c[1] + dy * m) <= 0) lo = m; else hi = m; }
  return lo;
}
/** the outline's path: rays from the lobes' midpoint (inside both lobes, so the union is star-shaped from there) */
function outline(L) {
  const M = [(L.A[0] + L.B[0]) / 2, (L.A[1] + L.B[1]) / 2], tab = new Float64Array(RAYS);
  for (let i = 0; i < RAYS; i++) tab[i] = reach(L, M, (i / RAYS) * 360);
  const R = (t) => {
    const f = ((((t / TAU) * RAYS) % RAYS) + RAYS) % RAYS, i = Math.floor(f), w = f - i;
    return tab[i] * (1 - w) + tab[(i + 1) % RAYS] * w;
  };
  return F.blobD(M[0], M[1], R, { n: RAYS });
}

function render({ a, b }, h, d) {
  if (!d.tG) return;
  const q = F.clamp(1 - a + b, 0, 1);
  // docking: the whole cell comes in along the contact's normal
  const dk = F.smooth(F.seg(q, DOCK[0], DOCK[1]));
  const off = (1 - dk) * d.standoff;
  d.tG.setAttribute('transform', `translate(${fx(d.n[0] * off)} ${fx(d.n[1] * off)})`);
  F.setAlpha(d.ring, F.seg(q, RING[0], RING[1]));
  // division
  const t = F.seg(q, SPLIT[0], SPLIT[1]);
  const L = lobes(d, t);
  d.body.set(outline(L));
  // nuclei: one at the start (the two discs coincide), off-centre away from the contact, leaving room
  // for the granules to gather; then each moves to its half's far pole
  const nr = F.lerp(d.r0 * 0.6, d.rl * 0.56, t);
  const pole = d.rl * 0.2 * t, back = F.lerp(d.r0 * 0.16, d.rl * 0.12, t);
  const nA = [L.A[0] - d.ax[0] * pole + d.n[0] * back, L.A[1] - d.ax[1] * pole + d.n[1] * back];
  const nB = [L.B[0] + d.ax[0] * pole + d.n[0] * back * (1 - t), L.B[1] + d.ax[1] * pole + d.n[1] * back * (1 - t)];
  d.nucA.set(F.circleD(nA[0], nA[1], nr));
  d.nucB.set(F.circleD(nB[0], nB[1], nr));
  // granules: scattered while unbound; they move to the contact as the ring closes (a result of the
  // binding, never before it), into the docked half
  const inward = Math.atan2(-d.n[1], -d.n[0]) / D2R;
  const gq = F.smooth(F.seg(q, RING[0], RING[1]));
  for (const gr of d.granOffs) {
    const [gx, gy] = F.polar(L.A[0], L.A[1], F.lerp(d.r0 * gr.ds, L.rho * gr.d, gq), inward + F.lerp(gr.s, gr.o, gq));
    gr.g.setAttribute('transform', `translate(${fx(gx)} ${fx(gy)})`);
  }
  // receptors ride on their half's outline
  const place = (p, c) => {
    const [px, py] = F.polar(c[0], c[1], reach(L, c, p.deg) - 0.4, p.deg);
    p.grp.setAttribute('transform', `translate(${fx(px)} ${fx(py)})`);
  };
  place(d.docked, L.A);
  d.pinsA.forEach((p) => place(p, L.A));
  d.pinsB.forEach((p) => place(p, L.B));
}
