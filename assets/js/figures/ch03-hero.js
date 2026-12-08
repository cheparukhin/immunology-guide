// ch03-hero (Focus): selection, in one picture. B cells (ochre, on the cool ground of the lymph) each
// carry receptors whose tips are gold blocks notched in the shape of their clone's key, and the notch
// differs from clone to clone: a square slot, a round one, a star, a flat-floored cup. These are the
// receptors made at random, in advance. An antigen (vermilion), a triangle, has come: it sits seated in
// the V of one B cell's notch, upright at the top of the cell, where the fit is seen square on; beside
// it the same triangle stands tipped on the wall of another cell's square slot, askew to it, and cannot
// seat. The cell it fitted has multiplied: round it stand its copies, a small clone with the same
// V-notched receptors and a little air between them, one still pinched in two. The clone are activated
// blasts, a little larger than the resting library and a clearer, deeper ochre, so that they are the
// picture's subject; the library is a paler ochre. Other lymphocytes of the node stand behind, on the
// far plane. The thumb keeps the founder and its antigen, a daughter caught dividing and two of the
// library. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the antigen adrift and one B
// cell of the triangle clone (q = 0) to the key picture (q = 1): the antigen comes in and seats, then
// the cell divides, and its daughters divide. Moving the pointer from the antigen's place toward the
// clone carries the story along; entering the plate, or hovering or focusing the Next card, replays it:
// a quick rewind, then the story plays again. Leaving returns to the key picture; reduced motion jumps.
// A division is mitosis: the body pinches in two, the one nucleus fades and a round nucleus forms in
// each half, and the receptors stay on the membrane (each half keeps one).
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): socket(), a B-cell receptor at cell scale whose
// tip is a flat gold block with its clone's key cut into the outer face as an open notch (the clone
// keys of rule 13 as a physical fit, as ch03-clonal-selection draws them; the kit's bcrPin is a plain
// Y); and the dividing cell as a body that can be tweened (the kit's dividing bCell is drawn once,
// already pinched): a cellBody whose outline is the smooth union of two lobes.
import * as F from '../focus/index.js';
import { focusHero, refine, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const FIT = 'triangle';                 // the antigen's shape, and the selected clone's key
const KR = { dock: 0.05, rec: 0.037 };  // su: a key's radius, the docked one and the others (about three quarters of it)
const KR_MIN = { dock: 4.3, rec: 3.5 }; // px: the least a key may be, so that its notch still reads
const BLAST = 1.12;                     // the clone's radius over the library's: dividing B cells are activated blasts
const GAP = 0.028;                      // su: the air between two cells of the clone
const BLEND = 0.6;                      // the lobes' smooth union (× the cell's radius): the dividing cell's waist
const SPLIT = 1 + BLEND / 4;            // half the lobes' spacing (× r) at which they part
const LIFT = 0.08;                      // su: how far above its socket the antigen stops before it seats
// the antigen at a notch it does not fit: tipped onto the block's wall beside the notch, its point a
// hairline off the face: where along the face its point stands (× the key's radius), the gap (× its
// radius), and its pose on the page (deg): the docked antigen's, point down, within a small turn. The
// socket it tries is turned from upright, so that the antigen stands askew to it.
const ASKEW = { side: 1.25, gap: 0.08, pose: 92 };
const REST_U = 0.36;                    // the last division's progress in the key picture: pinched in two
const ARRIVE = [0, 0.24, 0.31];         // q: the antigen leaving its place, above the socket, seated
// a notch's radius (× the key's radius): a hairline of ground round the key that seats in it; the star's
// arms reach furthest to the side, so its notch is drawn smaller, to keep a wall
const NOTCH = { star: 0.82 };
const notchR = (shape) => (NOTCH[shape] ?? 1) * 1.1;
// the way a notch's shape points into the block (deg, local; 90 is inward): the pentagon flat side in
const NOTCH_ANG = { pentagon: -90 };
// how far a notch's centre sits inside the block's face (× its radius), so that each cut is a clear,
// shallow notch in the face and the seated triangle stands a third out of its V
const SINK = { triangle: 0, square: 0.12, circle: 0.1, star: 0.02, pentagon: 0.08 };
const SHAPES = { a: 'square', b: 'circle', c: 'star', d: 'pentagon' };

// The palette (OKLCH). The ground is the kit's cool lymph blue (L 0.845). The library sits a little
// above it, the clone a little below it with more colour in it, so each reads by its fill as well as its
// line, in colour and in grey; nuclei are a soft step deeper in the cell's own hue.
const lch = (L, C, h) => F.fromOklab([L, C * Math.cos(h * D2R), C * Math.sin(h * D2R)]);
const TONE = {
  clone: { lit: lch(0.79, 0.14, 83), sh: lch(0.75, 0.14, 81), line: lch(0.48, 0.1, 66), nuc: lch(0.725, 0.145, 78), nucSh: lch(0.685, 0.145, 76) },
  lib: { lit: lch(0.9, 0.07, 84), sh: lch(0.87, 0.075, 82), line: lch(0.57, 0.085, 68), nuc: lch(0.845, 0.085, 78), nucSh: lch(0.815, 0.09, 76) },
};
const GOLD = { fill: lch(0.68, 0.14, 76), line: lch(0.47, 0.1, 66) };

// The story, per tier, in su: `c` the clone's cells in the key picture, by index, [u, v, socket angles
// (deg; 0 east, 90 south; a tier keeps the first n)] from the clone's origin, the founder c0 first (its
// socket at −90 holds the antigen); `pair`, the cell still dividing: its centre, axis (deg), the two cells
// it becomes and each one's sockets; `div`, the divisions as spans of q (parent p, child c). Divisions of
// one generation overlap: cells do not divide in step. The cells stand GAP apart, each socket on the
// clone's outer side.
const D_ = 2 * HERO.R.lymphocyte * BLAST + GAP, H_ = D_ * Math.sqrt(3) / 2;
const CLONES = {
  lens: {
    c: { 0: [0, 0, [-90, -28]], 1: [0.2, 0.345, [-10, 50]], 2: [-0.2, 0.345, [172]], 4: [-0.39, 0, [-125]] },
    pair: { at: [0.158, 0.733], ang: 15, ids: [3, 5], socks: [[122], [62]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.54] },
      { p: 0, c: 2, q: [0.56, 0.76] },
      { p: 1, c: 3, q: [0.57, 0.77] },
      { p: 2, c: 4, q: [0.78, 0.98] },
      { p: 3, c: 5, q: [0.79, 1], u1: REST_U },
    ],
  },
  band: {
    c: { 0: [0, 0, [-90, 212]], 1: [D_, 0.02, [-58, 2]], 2: [-D_, 0.04, [-128, 178]], 4: [-D_ / 2 - 0.02, H_ + 0.02, [148, 100]] },
    pair: { at: [D_ / 2 + 0.16, H_ + 0.05], ang: 14, ids: [3, 5], socks: [[96], [24, 70]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.54] },
      { p: 0, c: 2, q: [0.56, 0.76] },
      { p: 1, c: 3, q: [0.57, 0.77] },
      { p: 2, c: 4, q: [0.78, 0.98] },
      { p: 3, c: 5, q: [0.79, 1], u1: REST_U },
    ],
  },
  thumb: {
    c: { 0: [0, 0, [-90]] },
    pair: { at: [0.376, 0.406], ang: 40, ids: [1, 2], socks: [[150], [-62]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.66] },
      { p: 1, c: 2, q: [0.68, 1], u1: REST_U },
    ],
  },
};
// Per tier, in su from the frame's centre (heroFrame P; no focus shift):
//   at     where the clone's origin (the founder) stands
//   lib    the library, B cells of other clones: [u, v, key (SHAPES), socket angles]
//   odd    the antigen over a notch it does not fit: [library cell, socket] (none in the thumb)
//   from   where the antigen is before it comes in: [u, v] (in the thumb, beyond the edge)
//   far    the far plane, other lymphocytes of the node: [deg, k] (h.rim)
//   n      sockets per cell of the clone in this tier, and nl per cell of the library
const TIERS = {
  lens: {
    at: [-0.2, -0.3],
    lib: [[0.4, -0.32, 'a', [-112, 10]], [0.6, 0.2, 'b', [-50, 40]], [0.47, 0.64, 'c', [-50]], [-0.54, 0.57, 'd', [-150]]],
    odd: [0, 0],
    from: [0.1, -0.78],
    far: [[200, 1], [-45, 1.02], [110, 1.02]],
    n: 2,
    nl: 1,
  },
  band: {
    at: [-0.12, -0.22],
    lib: [[0.82, -0.12, 'a', [-114, 0]], [-1.02, -0.2, 'b', [-110, 175]], [-0.88, 0.37, 'c', [150, 205]], [1.14, 0.32, 'd', [-60, 20]]],
    odd: [0, 0],
    from: [0.38, -0.48],
    far: [[180, 1.03], [-10, 1.02], [118, 1.04]],
    n: 2,
    nl: 1,
  },
  thumb: {
    at: [-0.15, -0.18],
    lib: [[-0.42, 0.34, 'a', [-100]], [0.4, -0.36, 'b', [62]]],
    odd: null,
    from: [0, -1.05],
    far: [],
    n: 1,
    nl: 1,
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
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp2 = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
const unit = (v) => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
/** the story's progress at a pointer: how far it is along the line from the antigen's place to the clone */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
const tr = (p) => `translate(${fx(p[0])} ${fx(p[1])})`;

/** a kit B cell repainted in one of the hero's tones (the kit's subject B-cell tone mapped key by key) */
const K0 = F.tone('bCell', 'subject');
function paint(cell, t) {
  const map = new Map(['lit', 'sh', 'line', 'nuc', 'nucSh'].map((k) => [K0[k].toLowerCase(), t[k]]));
  for (const n of cell.grp.querySelectorAll('[fill], [stroke]')) {
    for (const k of ['fill', 'stroke']) { const v = n.getAttribute(k)?.toLowerCase(); if (map.has(v)) n.setAttribute(k, map.get(v)); }
  }
  return cell;
}

/**
 * A B-cell receptor at cell scale (kit request): a gold stem from the membrane and a flat gold block
 * whose outer face is cut by an open notch in the shape of its clone's key (masked, so the notch shows
 * whatever lies behind). (x, y) the foot, ang the way it points (deg), kr the key's radius (px).
 * → { grp, seat, face }: seat, the notch's centre (where a fitting key sits), in p's frame; face, the
 *   outer face's distance from the foot
 */
function socket(p, { x, y, ang, kr, shape }) {
  const grp = F.g(p, { class: 'ch3h-socket', transform: `${tr([x, y])} rotate(${fx(ang + 90)})` });
  const st = kr * 0.9, w = kr * 3.3, dep = kr * 2.3, c = Math.min(kr * 0.42, 3.6);
  const yb = -st, yf = -st - dep, x0 = -w / 2, x1 = w / 2;
  const lw = fx(Math.max(1, Math.min(1.4, kr * 0.15)));
  F.el('line', { x1: 0, y1: 0.4, x2: 0, y2: fx(yb + 0.5), stroke: GOLD.line, 'stroke-width': fx(Math.max(1.6, kr * 0.48)), 'stroke-linecap': 'round' }, grp);
  const d = `M${fx(x0 + c)},${fx(yf)}H${fx(x1 - c)}Q${fx(x1)},${fx(yf)} ${fx(x1)},${fx(yf + c)}V${fx(yb - c)}Q${fx(x1)},${fx(yb)} ${fx(x1 - c)},${fx(yb)}`
    + `H${fx(x0 + c)}Q${fx(x0)},${fx(yb)} ${fx(x0)},${fx(yb - c)}V${fx(yf + c)}Q${fx(x0)},${fx(yf)} ${fx(x0 + c)},${fx(yf)}Z`;
  // the notch: the key's shape centred a little inside the face, its point (or flat) into the block
  const rr = kr * notchR(shape), yc = yf + (SINK[shape] ?? 0) * rr;
  const nd = F.shapeD(shape, 0, yc, rr, NOTCH_ANG[shape] ?? 90);
  const mid_ = F.uid(p, 'skm'), cid = F.uid(p, 'skc'), pad = w;
  const mask = F.el('mask', { id: mid_, maskUnits: 'userSpaceOnUse', x: fx(x0 - pad), y: fx(yf - pad), width: fx(w + 2 * pad), height: fx(dep + 2 * pad) }, grp);
  F.el('path', { d, fill: '#fff' }, mask);
  F.el('path', { d: nd, fill: '#000' }, mask);
  F.el('path', { d, fill: GOLD.fill, stroke: GOLD.line, 'stroke-width': lw, mask: `url(#${mid_})` }, grp);
  F.el('path', { d }, F.el('clipPath', { id: cid }, grp));
  F.el('path', { d: nd, fill: 'none', stroke: GOLD.line, 'stroke-width': lw, 'stroke-linejoin': 'round' }, F.g(grp, { 'clip-path': `url(#${cid})` }));
  return { grp, seat: F.polar(x, y, -yc, ang), face: -yf };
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
  const T = TIERS[h.tier], C = CLONES[h.tier];
  const rc = h.S(HERO.R.lymphocyte), rb = rc * BLAST, lw = HERO.line(rc);
  const kd = Math.max(KR_MIN.dock, h.S(KR.dock)), kr = Math.max(KR_MIN.rec, h.S(KR.rec));
  const ka = kd;   // the antigen's radius: its notch is a hairline larger
  // the kit's resting B cell: its nucleus 0.64 r across, off-centre by (0.1, 0.07) r; a hero moves it a
  // little further, so that it is not a disc centred in a disc. A blast has more cytoplasm round it.
  const NUC = { at: [0.05, 0.04], k: 1 }, NUC_B = { at: [0.04, 0.03], k: 0.92 };
  const nucOff = [rb * (0.1 + NUC_B.at[0]), rb * (0.07 + NUC_B.at[1])], nucR = rb * 0.64 * NUC_B.k;
  const recs = (list) => list.slice(0, T.n);

  // the far plane: other lymphocytes of the node, cut by the edge (focusHero prints them in the ground's colour)
  for (const [deg, k] of T.far) {
    const [x, y] = h.rim(deg, k);
    refine(F.bCell(h.far, { x, y, r: rc, bcr: false }), { lw, nucleus: { at: [0.1, -0.12], k: 0.86 } });
  }

  // the library: resting B cells of other clones, a paler ochre, each with its own key
  const libG = F.g(h.main, { class: 'ch3h-library' });
  const lib = T.lib.map(([u, v, key, angs]) => {
    const [x, y] = h.P(u, v);
    const cell = paint(refine(F.bCell(libG, { x, y, r: rc, bcr: false }), { lw, nucleus: NUC }), TONE.lib);
    return { cell, socks: angs.slice(0, T.nl).map((a) => { const [px, py] = cell.edge(a, -0.5); return { a, foot: [px, py], ...socket(libG, { x: px, y: py, ang: a, kr, shape: SHAPES[key] }) }; }) };
  });

  // the antigen over a notch it does not fit: the triangle above a square slot, askew and clear of it
  if (T.odd && lib[T.odd[0]]?.socks[T.odd[1]]) {
    // in the socket's frame (x along the face, y out from it): the point at (side, gap), the centre 1.3 ka behind it
    const s = lib[T.odd[0]].socks[T.odd[1]], tilt = ASKEW.pose - (s.a + 180), t = tilt * D2R;
    const lx = kr * ASKEW.side + 1.3 * ka * Math.sin(t), ly = ka * ASKEW.gap + 1.3 * ka * Math.cos(t);
    const c = F.polar(...F.polar(...s.foot, s.face + ly, s.a), lx, s.a + 90);
    F.cloneKey(h.front, { x: c[0], y: c[1], r: ka, shape: FIT, role: 'hot', ang: ASKEW.pose });
  }

  // the clone: the key picture's cells, and where each stood before each division (a parent stands
  // midway between the two cells it becomes)
  const at = (u, v) => h.P(T.at[0] + u, T.at[1] + v);
  const M = at(...C.pair.at), e = [Math.cos(C.pair.ang * D2R), Math.sin(C.pair.ang * D2R)];
  const post = [], recAngs = [];
  for (const [i, [u, v, angs]] of Object.entries(C.c)) { post[+i] = at(u, v); recAngs[+i] = angs; }
  C.pair.ids.forEach((i, k) => { const sg = k ? 1 : -1; post[i] = [M[0] + sg * e[0] * h.S(D_) / 2, M[1] + sg * e[1] * h.S(D_) / 2]; recAngs[i] = C.pair.socks[k]; });
  // each cell's sockets in this tier (the founder's top socket is the dock, drawn apart)
  const own = recAngs.map((angs, i) => recs(angs).filter((a) => !(i === 0 && a === -90)));
  // stage positions, back from the key picture: pre[k] is where division k's parent stands before it
  const cur = post.map((q) => [...q]), divs = [];
  for (let k = C.div.length - 1; k >= 0; k--) {
    const D = C.div[k], Pi = [...cur[D.p]], Pj = [...cur[D.c]], pre = mid(Pi, Pj);
    divs[k] = { ...D, Pi, Pj, pre, e: unit(sub(Pj, Pi)) };
    cur[D.p] = pre; cur[D.c] = pre;
  }

  // back to front: the dividing bodies, then the cells, the last born first and the founder in front
  const cloneG = F.g(h.main, { class: 'ch3h-clone' }), pairG = F.g(cloneG);
  // each cell: the kit's resting B cell at its own origin, as a blast in the clone's tone, and its sockets
  const cells = [];
  for (let i = post.length - 1; i >= 0; i--) cells[i] = (() => {
    const grp = F.g(cloneG);
    const core = F.g(grp);
    paint(refine(F.bCell(core, { x: 0, y: 0, r: rb, bcr: false }), { lw, nucleus: NUC_B }), TONE.clone);
    const recG = F.g(grp);
    for (const a of own[i]) socket(recG, { ...pos(F.polar(0, 0, rb - 0.5, a)), ang: a, kr, shape: FIT });
    return { grp, core, recG };
  })();
  // a dividing cell: one body whose outline is the union of two lobes; the parent's nucleus, which fades
  // as the waist forms, and a nucleus in each lobe, which forms; a socket on each lobe, at the angle of
  // the first socket its cell keeps once parted, so that it hands over without a jump
  const pairs = divs.map((D) => {
    const grp = F.g(pairG), body = F.cellBody(grp, F.circleD(0, 0, rb), TONE.clone, { size: 2 * rb, lw });
    const nuc = { lit: TONE.clone.nuc, sh: TONE.clone.nucSh };
    const n1 = F.solid(grp, F.circleD(0, 0, nucR), nuc, { size: rb }), n2 = F.solid(grp, F.circleD(0, 0, nucR), nuc, { size: rb });
    const sockG = F.g(pairG);
    const socks = [D.p, D.c].map((i) => {
      const a = own[i][0];
      if (a == null) return null;
      const g = F.g(sockG);
      socket(g, { x: 0, y: 0, ang: a, kr, shape: FIT });
      return { g, a };
    });
    return { grp, body, n1, n2, sockG, socks };
  });
  // the founder's socket that takes the antigen, at its top, and the antigen
  const dockG = F.g(h.main, { class: 'ch3h-dock' });
  const dock = socket(dockG, { x: 0, y: 0, ang: -90, kr: kd, shape: FIT });
  const agG = F.g(h.front, { class: 'ch3h-antigen' });
  F.cloneKey(agG, { x: 0, y: 0, r: ka, shape: FIT, role: 'hot', ang: 90 });

  const A0 = h.P(...T.from);
  const foot0 = [divs[0].pre[0], divs[0].pre[1] - rb + 0.5];
  const seat0 = add(foot0, dock.seat);
  return { rb, nucOff, nucR, cells, pairs, divs, dockG, dock, agG, A0, seat0, Z: M };
}
const pos = ([x, y]) => ({ x, y });

function render({ a, b }, h, d) {
  if (!d.cells) return;
  const q = F.clamp(1 - a + b, 0, 1), { rb, nucOff, nucR, cells, pairs, divs, dock } = d;
  // each cell's place, whether it is whole, and its sockets' strength; a dividing cell's lobes
  const st = cells.map((_, i) => ({ at: i ? null : divs[0].pre, whole: !i, rec: 1, lobe: null }));
  divs.forEach((D, k) => {
    const u = F.seg(q, D.q[0], D.q[1]) * (D.u1 ?? 1), pr = pairs[k];
    const P = st[D.p], Q = st[D.c];
    if (u <= 0) { F.setAlpha([pr.grp, pr.sockG], 0); return; }
    const sMax = SPLIT * rb;
    let c1, c2, ray;
    if (u < 0.5) {
      // pinched: one body, two lobes parting along e; the parent's nucleus gone, one forming in each lobe
      const s = sMax * F.smooth(u / 0.5) * 0.985, L = lobesR(D.pre, D.e, s, rb);
      pr.body.set(F.blobD(D.pre[0], D.pre[1], L.R, { n: 84 }));
      pr.n1.set(F.circleD(D.pre[0] + nucOff[0], D.pre[1] + nucOff[1], nucR));
      // the envelope breaks down before the body stretches; the daughters' nuclei form, growing, once the
      // lobes have room for them (by the key picture's REST_U)
      const grow = F.seg(u, 0.22, 0.34);
      pr.n2.set([L.c1, L.c2].map((c) => F.circleD(c[0] + nucOff[0] * 0.6, c[1] + nucOff[1] * 0.6, nucR * 0.9 * (0.7 + 0.3 * grow))).join(''));
      F.setAlpha(pr.n1.grp, 1 - F.seg(u, 0, 0.1));
      F.setAlpha(pr.n2.grp, grow);
      F.setAlpha([pr.grp, pr.sockG], 1);
      P.at = c1 = L.c1; Q.at = c2 = L.c2; P.whole = Q.whole = false; P.lobe = { L, c: L.c1 };
      ray = (c, t) => L.from(c, t);
      P.rec = Q.rec = 0;
    } else {
      // parted: two cells moving on to their places; their own sockets take over from the lobes'
      const w = F.smooth((u - 0.5) / 0.5), fade = F.seg(u, 0.5, 0.72);
      F.setAlpha(pr.grp, 0);
      F.setAlpha(pr.sockG, 1 - fade);
      P.at = c1 = lerp2([D.pre[0] - D.e[0] * sMax, D.pre[1] - D.e[1] * sMax], D.Pi, w);
      Q.at = c2 = lerp2([D.pre[0] + D.e[0] * sMax, D.pre[1] + D.e[1] * sMax], D.Pj, w);
      P.whole = Q.whole = true; P.lobe = null;
      ray = () => rb;
      P.rec = Q.rec = fade;
    }
    pr.socks.forEach((s, j) => {
      if (!s) return;
      const c = j ? c2 : c1;
      s.g.setAttribute('transform', tr(F.polar(c[0], c[1], ray(c, s.a * D2R) - 0.5, s.a)));
    });
  });
  cells.forEach((c, i) => {
    const s = st[i];
    if (!s.at) { F.setAlpha(c.grp, 0); return; }
    F.setAlpha(c.grp, 1);
    c.grp.setAttribute('transform', tr(s.at));
    F.setAlpha(c.core, s.whole ? 1 : 0);
    F.setAlpha(c.recG, s.whole ? s.rec : 0);
  });
  // the founder's top socket rides its outline, whole or pinched
  const f = st[0], foot = f.lobe ? [f.lobe.c[0], f.lobe.c[1] - f.lobe.L.from(f.lobe.c, -Math.PI / 2) + 0.5] : [f.at[0], f.at[1] - rb + 0.5];
  d.dockG.setAttribute('transform', tr(foot));
  // the antigen: from its place to just above the socket, then down into it; then it rides the socket
  const seat = add(foot, dock.seat);
  let p;
  if (q < ARRIVE[1]) p = lerp2(d.A0, [d.seat0[0], d.seat0[1] - h.S(LIFT)], F.smooth(F.seg(q, ARRIVE[0], ARRIVE[1])));
  else if (q < ARRIVE[2]) p = lerp2([d.seat0[0], d.seat0[1] - h.S(LIFT)], d.seat0, F.smooth(F.seg(q, ARRIVE[1], ARRIVE[2])));
  else p = seat;
  d.agG.setAttribute('transform', tr(p));
}
