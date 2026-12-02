// ch03-hero (Focus): selection, in one picture. B cells (ochre, on the cool ground of the lymph) each
// carry receptors whose tips are gold sockets, and the socket's shape differs from clone to clone: a
// square, a circle, a star, a pentagon. These are the receptors made at random, in advance. An antigen
// (vermilion), a triangle, has come: it sits seated in the triangular socket of one B cell, upright at
// the top of the cell, where the fit is seen square on, and nowhere else; over a square socket the
// same triangle hangs askew, a hairline off it, and cannot seat. The cell it fitted has multiplied:
// round it stand its copies, a small clone with the same triangular sockets, one still pinched in two.
// The clone is drawn a step deeper than the library, so that it is the picture's subject. Other
// lymphocytes of the node stand behind, on the far plane. The thumb keeps the clone, the founder's
// socket and its antigen. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the antigen adrift and one B
// cell of the triangle clone (q = 0) to the key picture (q = 1): the antigen comes in and seats, then
// the cell divides, and its daughters divide. Moving the pointer from the antigen's place toward the
// clone carries the story along; entering the plate, or hovering or focusing the Next card, replays it:
// a quick rewind, then the story plays again. Leaving returns to the key picture; reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): socket(), a B-cell receptor at cell scale whose
// tip is a gold block with a recess of its clone's key (the clone keys of rule 13 as a physical fit,
// as ch03-clonal-selection draws them; the kit's bcrPin is a plain Y), on an umber stem thickened to
// carry at hero size; and the dividing cell as a body that can be tweened (the kit's dividing bCell is
// drawn once, already pinched): a cellBody whose outline is the smooth union of two lobes in the
// clone's tone, its nucleus drawn out the same way until it parts in two, which matches the kit's
// resting B cell at the start and hands over to two of them once the lobes part.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const FIT = 'triangle';                 // the antigen's shape, and the selected clone's socket
const KR = { dock: 0.042, rec: 0.033 }; // su: a socket's key radius, the docked one and the others (about three quarters of it)
const KR_MIN = { dock: 3.6, rec: 3.4 }; // px: the least a key may be, so that its shape still reads
const DEEP = [-0.065, 1.12];            // the clone retoned in its own hue (lift): a step deeper than the library, the subject
const BLEND = 0.6;                      // the lobes' smooth union (× the cell's radius): the dividing cell's waist
const SPLIT = 1 + BLEND / 4;            // half the lobes' spacing (× r) at which they part
const LIFT = 0.07;                      // su: how far above its socket the antigen stops before it seats
const ASKEW = [1.05, 0.5, 20];          // the antigen against a socket it does not fit: [× its radius out beyond the face, × its radius aside, tilt (deg)]
// The story, as spans of q. The antigen comes in and seats; the founder divides; both daughters
// divide; then three of the four divide again, and one of them is caught half-way through in the key
// picture (REST_U). Divisions of one generation overlap: cells do not divide in step.
const ARRIVE = [0, 0.24, 0.31];         // q: leaving its place, above the socket, seated
const REST_U = 0.36;                    // the last division's progress in the key picture: pinched in two
const DIV = [
  { p: 0, c: 1, q: [0.33, 0.52] },
  { p: 0, c: 2, q: [0.54, 0.72] },
  { p: 1, c: 3, q: [0.55, 0.73] },
  { p: 2, c: 4, q: [0.74, 0.93] },
  { p: 1, c: 6, q: [0.75, 0.94] },
  { p: 3, c: 5, q: [0.76, 1], u1: REST_U },
];
const SHAPES = { a: 'square', b: 'circle', c: 'star', d: 'pentagon' };
// a recess's radius (× the socket's key radius) for its shape, inside a block 2.8 wide: the star's arms
// reach furthest to the side, so its recess is drawn smaller, to keep a wall
const HOLE = { star: 0.8 };
const hole = (shape) => HOLE[shape] ?? 0.95;
const GAP = 1.1;                        // a recess's radius over the radius of the key that seats in it: a hairline of ground round the key

// The clone in the key picture, in su from its own origin (placed per tier by `at`): the cells, by
// index, [u, v, socket angles (deg; 0 east, 90 south; a tier keeps the first n)], the founder c0 first
// (its socket at −90 holds the antigen); and `pair`, the cell still dividing (c3 → c3 + c5): its centre,
// axis (deg) and the two cells it becomes. Packed close, as a clone sits (each a little over the next),
// each cell's sockets on its outer side.
const CLONE = {
  c: { 0: [0, 0, [-90, 185, -140]], 1: [0.31, 0.02, [-80, -30]], 2: [-0.16, 0.27, [180, 130, -140]], 4: [0.06, 0.55, [140, 50, 95]], 6: [0.6, 0.14, [-40, 25, 70]] },
  pair: { at: [0.36, 0.44], ang: 60, ids: [3, 5] },
};
// Per tier, in su from the frame's centre (heroFrame P; no focus shift):
//   at     where the clone's origin stands
//   lib    the library, B cells of other clones: [u, v, key (SHAPES), socket angles]
//   odd    the antigen against a socket it does not fit: [library cell, socket] (none in the thumb)
//   from   where the antigen is before it comes in: [u, v] (in the thumb, beyond the edge)
//   far    the far plane, other lymphocytes of the node: [deg, k] (h.rim)
//   n      sockets per cell in this tier (the thumb keeps the founder's alone)
const TIERS = {
  lens: {
    at: [-0.2, -0.15],
    lib: [[-0.66, -0.3, 'a', [-90, 140]], [-0.62, 0.46, 'c', [-110, -155]], [0.36, -0.57, 'b', [-90, -150]], [0.54, 0.58, 'd', [-70, 160]]],
    odd: [0, 0],
    from: [0.02, -0.6],
    far: [[208, 1], [-38, 1], [100, 1.01]],
    n: 2,
  },
  band: {
    at: [-0.3, -0.2],
    lib: [[-0.98, -0.22, 'a', [-90, -170]], [-0.86, 0.34, 'c', [-110, 175]], [0.74, -0.31, 'b', [-90, -10]], [1.1, 0.26, 'd', [-80, 125]]],
    odd: [0, 0],
    from: [0.25, -0.55],
    far: [[180, 1.02], [-14, 1.01], [62, 1]],
    n: 2,
  },
  thumb: {
    at: [-0.2, -0.16],
    lib: [],
    odd: null,
    from: [0, -1.05],
    far: [],
    n: 0,
  },
};

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.42, 1) };
  await focusHero(ctx, {
    seed: 3,
    ground: 'cool',
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && !h.thumb && d.A0 ? along(p, d.A0, d.Z) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp2 = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
const unit = (v) => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
/** the story's progress at a pointer: how far it is along the line from the antigen's place to the clone */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
/** a colour retoned as lift() retones a cell: dL lighter (OKLab) and c × its chroma */
const retone = (hex, [dL, c]) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([Math.min(0.97, L + dL), a * c, b * c]); };

/**
 * A B-cell receptor at cell scale (kit request): an umber stem from the membrane, and a gold block
 * whose outer face holds a recess in the shape of its clone's key. (x, y) the foot, ang the way it
 * points (deg), kr the key's radius (px), ground the ground's colour (the recess is open to it).
 * → { grp, seat }: seat, the recess's centre (where a fitting key sits), in p's frame
 */
function socket(p, { x, y, ang, kr, shape, ground }) {
  const grp = F.g(p, { class: 'ch3h-socket', transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang + 90)})` });
  const st = kr * 0.8, w = kr * 2.8, dep = kr * 2.2, c = Math.min(kr * 0.5, 3.2);
  const yb = -st, yf = -st - dep;
  F.el('line', { x1: 0, y1: 0.6, x2: 0, y2: fx(yb + 0.6), stroke: F.ROLE.ab.line, 'stroke-width': fx(Math.max(1.5, kr * 0.42)), 'stroke-linecap': 'round' }, grp);
  const d = `M${fx(-w / 2)},${fx(yf)}H${fx(w / 2)}V${fx(yb - c)}Q${fx(w / 2)},${fx(yb)} ${fx(w / 2 - c)},${fx(yb)}H${fx(-w / 2 + c)}Q${fx(-w / 2)},${fx(yb)} ${fx(-w / 2)},${fx(yb - c)}Z`;
  const lw = Math.max(0.9, Math.min(1.3, kr * 0.2));
  F.solid(grp, d, 'gold', { size: w, line: true, lw, rot: ang + 90 });
  // the recess: the key's shape cut into the face, its point into the block, open to the ground
  const rr = kr * hole(shape), yc = yf + 0.3 * rr, id = F.uid(p, 'sk');
  F.el('path', { d }, F.el('clipPath', { id }, grp));
  F.el('path', { d: F.shapeD(shape, 0, yc, rr, 90), fill: ground, stroke: F.ROLE.gold.line, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, F.g(grp, { 'clip-path': `url(#${id})` }));
  return { grp, seat: F.polar(x, y, -yc, ang) };
}

/** the outline of two lobes of radius r at ±s along e from m, as one smooth union: → R(t) about m (radians) */
function lobesR(m, e, s, r) {
  const k = BLEND * r, c1 = [m[0] - e[0] * s, m[1] - e[1] * s], c2 = [m[0] + e[0] * s, m[1] + e[1] * s];
  const f = (x, y) => {
    const a = Math.hypot(x - c1[0], y - c1[1]) - r, b = Math.hypot(x - c2[0], y - c2[1]) - r;
    const hh = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - hh * hh * k / 4;
  };
  // from a point inside, out along a ray to the outline
  const ray = (o, t) => {
    const cx = Math.cos(t), cy = Math.sin(t);
    let lo = 0, hi = s + r * 1.6;
    for (let i = 0; i < 22; i++) { const md = (lo + hi) / 2; if (f(o[0] + cx * md, o[1] + cy * md) < 0) lo = md; else hi = md; }
    return lo;
  };
  return { R: (t) => ray(m, t), from: ray, c1, c2 };
}

function compose(h) {
  const T = TIERS[h.tier];
  const rc = h.S(HERO.R.lymphocyte), lw = HERO.line(rc);
  const kd = Math.max(KR_MIN.dock, h.S(KR.dock)), kr = Math.max(KR_MIN.rec, h.S(KR.rec));
  const ground = h.ground, ka = kd * hole(FIT) / GAP;   // ka: the antigen's radius, a hairline inside its recess
  const t0 = F.tone('bCell', 'subject');
  const tD = { lit: retone(t0.lit, DEEP), sh: retone(t0.sh, DEEP), line: retone(t0.line, DEEP), nuc: retone(t0.nuc, DEEP), nucSh: retone(t0.nucSh, DEEP) };
  // the kit's resting B cell: its nucleus 0.64 r across, off-centre by (0.1, 0.07) r; a hero moves it a
  // little further, so that it is not a disc centred in a disc
  const NUC = { at: [0.05, 0.04], k: 1.04 };
  const nucOff = [rc * (0.1 + NUC.at[0]), rc * (0.07 + NUC.at[1])], nucR = rc * 0.64 * NUC.k;
  const recs = (list) => list.slice(0, T.n);

  // the far plane: other lymphocytes of the node, cut by the edge (focusHero prints them in the ground's colour)
  for (const [deg, k] of T.far) {
    const [x, y] = h.rim(deg, k);
    refine(F.bCell(h.far, { x, y, r: rc, bcr: false }), { lw, nucleus: { at: [0.1, -0.12], k: 0.86 } });
  }

  // the library: B cells of other clones, in the kit's tone, each with its own socket
  const libG = F.g(h.main, { class: 'ch3h-library' });
  const lib = T.lib.map(([u, v, key, angs]) => {
    const [x, y] = h.P(u, v);
    const cell = refine(F.bCell(libG, { x, y, r: rc, bcr: false }), { lw, nucleus: NUC });
    return { cell, socks: recs(angs).map((a) => { const [px, py] = cell.edge(a, -0.5); return { a, ...socket(libG, { x: px, y: py, ang: a, kr, shape: SHAPES[key], ground }) }; }) };
  });

  // the antigen against a socket it does not fit: the triangle on a square, askew, a hairline off it
  if (T.odd && lib[T.odd[0]]) {
    const s = lib[T.odd[0]].socks[T.odd[1]], [ox, oy] = F.polar(...F.polar(...s.seat, kr * hole('square') * 0.3 + ka * ASKEW[0], s.a), ka * ASKEW[1], s.a + 90);
    F.cloneKey(h.front, { x: ox, y: oy, r: ka, shape: FIT, role: 'hot', ang: s.a + 180 + ASKEW[2] });
  }

  // the clone: the key picture's cells, and where each stood before each division (a parent stands
  // midway between the two cells it becomes)
  const C = CLONE, at = (u, v) => h.P(T.at[0] + u, T.at[1] + v);
  const M = at(...C.pair.at), e = [Math.cos(C.pair.ang * D2R), Math.sin(C.pair.ang * D2R)];
  const post = [];
  for (const [i, [u, v]] of Object.entries(C.c)) post[+i] = at(u, v);
  C.pair.ids.forEach((i, k) => { const sg = k ? 1 : -1; post[i] = [M[0] + sg * e[0] * rc * 1.18, M[1] + sg * e[1] * rc * 1.18]; });
  const recAngs = post.map((_, i) => C.c[i]?.[2] ?? []);
  // stage positions, back from the key picture: pre[k] is where division k's parent stands before it
  const cur = post.map((q) => [...q]), divs = [];
  for (let k = DIV.length - 1; k >= 0; k--) {
    const D = DIV[k], Pi = [...cur[D.p]], Pj = [...cur[D.c]], pre = mid(Pi, Pj);
    divs[k] = { ...D, Pi, Pj, pre, e: unit(sub(Pj, Pi)) };
    cur[D.p] = pre; cur[D.c] = pre;
  }

  // back to front: the dividing bodies, then the cells, the last born first and the founder in front
  const cloneG = F.g(h.main, { class: 'ch3h-clone' }), pairG = F.g(cloneG);
  // each cell: the kit's resting B cell at its own origin, retoned a step deeper, and its sockets
  const cells = [];
  for (let i = post.length - 1; i >= 0; i--) cells[i] = (() => {
    const grp = F.g(cloneG);
    const core = F.g(grp);
    lift(refine(F.bCell(core, { x: 0, y: 0, r: rc, bcr: false }), { lw, nucleus: NUC }), ...DEEP);
    const recG = F.g(grp);
    for (const a of recs(recAngs[i]).filter((a) => !(i === 0 && a === -90))) {
      const [px, py] = F.polar(0, 0, rc - 0.5, a);
      socket(recG, { x: px, y: py, ang: a, kr, shape: FIT, ground });
    }
    return { grp, core, recG };
  })();
  // a dividing cell: one body whose outline is the union of two lobes, and its nucleus, which parts the same way
  const pairs = divs.map(() => {
    const grp = F.g(pairG);
    const body = F.cellBody(grp, F.circleD(0, 0, rc), tD, { size: 2 * rc, lw });
    const nuc = F.solid(grp, F.circleD(0, 0, nucR), { lit: tD.nuc, sh: tD.nucSh }, { size: rc });
    return { grp, body, nuc };
  });
  // the founder's socket that takes the antigen, at its top, and the antigen
  const dockG = F.g(h.main, { class: 'ch3h-dock' });
  const dock = socket(dockG, { x: 0, y: 0, ang: -90, kr: kd, shape: FIT, ground });
  const agG = F.g(h.front, { class: 'ch3h-antigen' });
  F.cloneKey(agG, { x: 0, y: 0, r: ka, shape: FIT, role: 'hot', ang: 90 });

  const A0 = h.P(...T.from);
  const foot0 = [divs[0].pre[0], divs[0].pre[1] - rc + 0.5];
  const seat0 = [foot0[0] + dock.seat[0], foot0[1] + dock.seat[1]];
  return { rc, nucOff, nucR, cells, pairs, divs, dockG, dock, agG, A0, seat0, Z: M };
}

function render({ a, b }, h, d) {
  if (!d.cells) return;
  const q = F.clamp(1 - a + b, 0, 1), { rc, nucOff, nucR, cells, pairs, divs, dock } = d;
  // each cell's place, whether it is whole, and its sockets' strength; a dividing cell's lobes
  const st = cells.map((_, i) => ({ at: i ? null : divs[0].pre, whole: !i, rec: 1, lobe: null }));
  divs.forEach((D, k) => {
    const u = F.seg(q, D.q[0], D.q[1]) * (D.u1 ?? 1), pr = pairs[k];
    const P = st[D.p], Q = st[D.c];
    if (u <= 0) { F.setAlpha(pr.grp, 0); return; }
    const sMax = SPLIT * rc, fade = u < 0.5 ? 1 - F.seg(u, 0, 0.1) : F.seg(u, 0.82, 1);
    if (u < 0.5) {
      // pinched: one body, two lobes parting along e
      const s = sMax * F.smooth(u / 0.5) * 0.985, L = lobesR(D.pre, D.e, s, rc);
      pr.body.set(F.blobD(D.pre[0], D.pre[1], L.R, { n: 84 }));
      // the nucleus: one, drawn out, until its two halves part
      const cn = [D.pre[0] + nucOff[0], D.pre[1] + nucOff[1]];
      pr.nuc.set(s < nucR * SPLIT * 0.97 ? F.blobD(cn[0], cn[1], lobesR(cn, D.e, s, nucR).R, { n: 64 })
        : [L.c1, L.c2].map((c) => F.circleD(c[0] + nucOff[0], c[1] + nucOff[1], nucR)).join(''));
      F.setAlpha(pr.grp, 1);
      P.at = L.c1; Q.at = L.c2; P.whole = Q.whole = false; P.lobe = { L, c: L.c1 };
    } else {
      // parted: two cells moving on to their places
      const w = F.smooth((u - 0.5) / 0.5);
      F.setAlpha(pr.grp, 0);
      P.at = lerp2([D.pre[0] - D.e[0] * sMax, D.pre[1] - D.e[1] * sMax], D.Pi, w);
      Q.at = lerp2([D.pre[0] + D.e[0] * sMax, D.pre[1] + D.e[1] * sMax], D.Pj, w);
      P.whole = Q.whole = true; P.lobe = null;
    }
    P.rec = Q.rec = fade;
  });
  cells.forEach((c, i) => {
    const s = st[i];
    if (!s.at) { F.setAlpha(c.grp, 0); return; }
    F.setAlpha(c.grp, 1);
    c.grp.setAttribute('transform', `translate(${fx(s.at[0])} ${fx(s.at[1])})`);
    F.setAlpha(c.core, s.whole ? 1 : 0);
    F.setAlpha(c.recG, s.whole ? s.rec : 0);
  });
  // the founder's top socket rides its outline, whole or pinched
  const f = st[0], foot = f.lobe ? [f.lobe.c[0], f.lobe.c[1] - f.lobe.L.from(f.lobe.c, -Math.PI / 2) + 0.5] : [f.at[0], f.at[1] - rc + 0.5];
  d.dockG.setAttribute('transform', `translate(${fx(foot[0])} ${fx(foot[1])})`);
  // the antigen: from its place to just above the socket, then down into it; then it rides the socket
  const seat = [foot[0] + dock.seat[0], foot[1] + dock.seat[1]];
  let p;
  if (q < ARRIVE[1]) p = lerp2(d.A0, [d.seat0[0], d.seat0[1] - h.S(LIFT)], F.smooth(F.seg(q, ARRIVE[0], ARRIVE[1])));
  else if (q < ARRIVE[2]) p = lerp2([d.seat0[0], d.seat0[1] - h.S(LIFT)], d.seat0, F.smooth(F.seg(q, ARRIVE[1], ARRIVE[2])));
  else p = seat;
  d.agG.setAttribute('transform', `translate(${fx(p[0])} ${fx(p[1])})`);
}
