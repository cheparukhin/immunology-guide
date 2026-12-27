// ch03-hero (Focus): selection, in one picture. B cells (ochre, on the cool ground of the lymph) each
// carry receptors: small antibodies anchored by their stems, each arm ending in a head of two lobes with
// a pocket between them, lined pale. The pocket differs from clone to clone: a deep narrow cleft, a wide
// shallow bowl, a round hollow behind a narrow mouth, two pits side by side, a shelf beside a slot. These are the
// receptors made at random, in advance. An antigen (vermilion), a molecule with a rounded wedge for a
// knob, has come: it sits seated in the cleft of one B cell's receptor, upright at the top of the cell,
// where the fit is seen square on; another has come to the bowl of a cell beside it, tips over it, clear of
// its floor, and cannot seat. The cell it fitted has multiplied: round it stand its copies, a small clone with the
// same cleft in every receptor, one of them still pinched in two. The clone is the picture's subject, in
// full colour; the library is quieter. Other lymphocytes of the node stand behind, on the far plane. The
// thumb keeps the founder, its antigen and a daughter caught dividing. The still is the whole picture;
// nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the antigen adrift and one B
// cell of the cleft's clone (q = 0) to the key picture (q = 1): the antigen comes in and seats, then
// the cell divides, and its daughters divide. Moving the pointer from the antigen's place toward the
// clone carries the story along; entering the plate, or hovering or focusing the Next card, replays it:
// a quick rewind, then the story plays again. Leaving returns to the key picture; reduced motion jumps.
// A division is mitosis, the kit's dividingCell(): the cell grows, its chromosomes gather on a plate and
// are drawn apart, the body pinches in two with a nucleus in each half, and each daughter is as large as
// the mother was. The receptors stay on the membrane, and the new cell raises its own: each comes up whole from
// behind the membrane's line in a moment of its own (raise), so that a story held anywhere shows no half-made one.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn here with the kit's painter (F.PAINT), in the manner of its receptor() and ligand(), whose two
// lobes and pocket chapter 1 taught: the B-cell receptor (receptorAt) and the antigen (antigenAt). Their
// shapes are in nanometres, u up from the membrane.
import * as F from '../focus/index.js';
import { focusHero, HERO } from '../focus/hero.js';

const { D2R, I, MOL, T, mix } = F, { hand, lump, paintParts } = F.PAINT;
const SPREAD = 52;                      // deg from a receptor's axis to each of its arms
const HINGE = 3.3, SEAT = 5.2;          // nm: the stem's length, and from the hinge to the mouth of an arm's pocket
const SINK = 1.2;                       // nm from the membrane's line to a receptor's foot, behind the cell's edge
const RISE = 9.8, RAISE = 0.4;          // nm a receptor stands back, out of sight behind its cell, before it is raised; and the seconds it takes
const LIFT = 0.1;                       // su: how far above its pocket the antigen stops before it seats
// a division's course, as shares of its own progress u: the mother grown to twice her volume, the daughters
// apart, and the hand-over to them; and the last division's progress in the key picture: pinched in two
const GROWN = 0.15, APART = 0.7, OVER = 0.72, REST_U = 0.66;
// a dividing body's scale over its course, the daughters ending at 1: as she begins and when she is grown (the kit's
// round mother is 1.125 r across her middle, r being 1 / 0.74 of a daughter), and u by which it is 1
const SCALE = [0.74 / 1.125, 0.84], FULL = 0.45;
const NEW = [0.3, 0.85];                // t over which a dividing body's new half raises its receptors
const SEAM = [0.84, 0.92];              // t over which the fold between the two halves shows, once the body has a waist
const ARRIVE = [0, 0.24, 0.31];         // q: the antigen leaving its place, above the pocket, seated

// The pocket of each clone: a run of points from lip to lip, [across, into the head (negative)] from the
// middle of its mouth. The antigen's knob is the cast of the first.
const POCKET = {
  cleft: [[-1.24, 0], [-1.02, -0.46], [-0.74, -1.18], [-0.42, -1.88], [0, -2.24], [0.42, -1.88], [0.74, -1.18], [1.02, -0.46], [1.24, 0]],
  bowl: [[-1.86, 0], [-1.52, -0.42], [-0.9, -0.8], [0, -0.94], [0.9, -0.8], [1.52, -0.42], [1.86, 0]],
  round: [[-0.72, 0], [-0.74, -0.42], [-1.2, -0.98], [-1.26, -1.64], [-0.78, -2.2], [0, -2.4], [0.78, -2.2], [1.26, -1.64], [1.2, -0.98], [0.74, -0.42], [0.72, 0]],
  pits: [[-1.72, 0], [-1.62, -0.72], [-1.3, -1.4], [-0.82, -1.56], [-0.4, -1.08], [0, -0.42], [0.4, -1.08], [0.82, -1.56], [1.3, -1.4], [1.62, -0.72], [1.72, 0]],
  step: [[-1.74, 0], [-1.62, -0.46], [-1.2, -0.68], [-0.42, -0.74], [-0.04, -1.14], [0.06, -1.84], [0.44, -2.34], [1.0, -2.32], [1.3, -1.8], [1.36, -0.8], [1.48, 0]],
};
const FIT = 'cleft';                    // the selected clone's pocket, and the antigen's knob
const KNOB = 2.24;                      // nm: how far the knob reaches below the mouth of its pocket
const MISS = { at: [0.25, -0.3], tip: 38 };   // the antigen that does not fit: the end of its knob from the middle of the bowl's mouth (nm, down), and its tilt (deg)
// an arm, u from the hinge: a lower lobe, and the head's two, the left in front with most of the pocket's floor. Each
// is given up to where the pocket's wall takes over
const HEAD = 3.75;                      // nm: the head's height, from its base to the pocket's mouth
const ARM_LOW = [[0, 0], [0.7, 0.24], [1.06, 0.94], [0.84, 1.7], [0, 2.0], [-0.84, 1.7], [-1.06, 0.94], [-0.7, 0.24]];
const ARM_LEFT = [[0.6, 1.1], [0.3, 0.42], [-0.36, 0.06], [-1.16, 0.08], [-1.98, 0.56], [-2.46, 1.42], [-2.6, 2.36], [-2.46, 3.12], [-2.02, 3.66]];
const ARM_RIGHT = [[2.02, 3.64], [2.48, 3.06], [2.62, 2.24], [2.42, 1.38], [1.86, 0.68], [1.1, 0.4], [0.4, 0.62], [-0.04, 1.3]];
// the stem's two halves, side by side
const STEM = [-1, 1].map((k) => [[0.06, 0], [0.1, 1.2], [0.08, 2.4], [0.16, 3.3], [0.62, 3.6], [1.0, 3.1], [1.12, 2.2], [1.02, 1.2], [1.08, 0]].map(([x, u]) => [k * x, u]));
// the antigen above the mouth of the pocket it is seated in: a lobe behind, and a body whose outline runs into the knob
const AG_BACK = [[0.4, 1.1], [1.2, 0.7], [2.0, 0.86], [2.56, 1.5], [2.46, 2.36], [1.84, 2.96], [1.02, 3.02], [0.3, 2.4]];
const AG_BODY = [[1.46, 0.2], [1.92, 0.7], [1.74, 1.4], [1.3, 1.94], [0.98, 2.6], [0.2, 2.98], [-0.72, 2.84], [-1.46, 2.98], [-2.1, 2.46], [-2.1, 1.76], [-2.42, 1.1], [-2.12, 0.46], [-1.46, 0.18]];
// ochre, a step deeper than a diagram's antibody, so that a head stands off its cell and the ground; its light chain's
// lobe a step paler, and the pocket's lining the palest thing on it
const OCHRE = T(mix(MOL.heavy.base, MOL.heavy.deep, 0.4), mix(MOL.heavy.deep, MOL.heavy.core, 0.35), MOL.heavy.core, MOL.heavy.paper);
const PALER = T(mix(OCHRE.base, MOL.light.base, 0.24), mix(OCHRE.deep, MOL.light.deep, 0.24), OCHRE.core, MOL.light.paper);
const TONES = { left: OCHRE, right: PALER, low: PALER, stem0: OCHRE, stem1: OCHRE, lining: T(mix(MOL.cdr.paper, MOL.light.paper, 0.6), MOL.light.base, OCHRE.core, MOL.light.paper) };

// Per tier, in su from the frame's centre (heroFrame P; no focus shift):
//   rb, rl the radius of the clone's cells (dividing B cells are activated blasts: larger) and of the library's
//   nm, dock px per nm, in su, of a receptor and of the one that takes the antigen, which is drawn a little larger;
//          so are the antigen and the receptor it does not fit
//   c      the clone's cells in the key picture, by index: [u, v, the angles of its receptors (deg; 0 east,
//          90 south)]; the founder c0 has the dock as well, at its top. A receptor stands well round from the
//          sides on which its cell divides, where the furrow runs; those farthest from its sister come first, as they
//          grow in that order
//   pair   the cell still dividing: its centre, axis (deg), the two cells it becomes and each one's receptors ([deg, k]:
//          one that its cell raises only in division k, on a side where it stood against a sister before)
//   div    the divisions as spans of q (parent p, child c). Those of one generation overlap: cells do not
//          divide in step
//   lib    the library, B cells of other clones: [u, v, pocket (POCKET), receptor angles]
//   odd    the cell of the library whose receptor the antigen tries (none in the thumb): at its top
//   lean   the side the founder's docked receptor leans to: 1 (the default) right, -1 left, away from its daughters
//   from   where the antigen is before it comes in (in the thumb, beyond the edge)
//   far    the far plane, other lymphocytes of the node: [deg, k] (h.rim)
const TIERS = {
  lens: {
    rb: 0.187, rl: 0.15, nm: 0.0178, dock: 0.0222,
    c: { 0: [-0.18, -0.18, [-158, -110]], 1: [0.1, 0.13, [35, -12, -60]], 2: [-0.475, 0.105, [118, 164, -150]] },
    pair: { at: [-0.115, 0.55], ang: 17, ids: [3, 4], socks: [[98, 148], [16, 68]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.56] },
      { p: 0, c: 2, q: [0.52, 0.74] },
      { p: 1, c: 3, q: [0.62, 0.86] },
      { p: 3, c: 4, q: [0.82, 1], u1: REST_U },
    ],
    lib: [[0.44, -0.27, 'bowl', [14]], [0.74, 0.21, 'round', [-68, 82]], [0.62, 0.76, 'pits', [-108]], [-0.705, -0.41, 'step', [-76, 118]]],
    odd: 0,
    from: [0.1, -0.7],
    far: [[-104, 1.02], [172, 1.03]],
  },
  band: {
    rb: 0.21, rl: 0.17, nm: 0.0225, dock: 0.0285,
    c: { 0: [-0.87, 0.2, [146, 98]], 2: [-0.4, 0.18, [-128, 104, -76]] },
    pair: { at: [0.24, 0.22], ang: -18, ids: [1, 3], socks: [[60, [120, 2]], [-62, 42]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.62] },
      { p: 1, c: 2, q: [0.56, 0.82] },
      { p: 1, c: 3, q: [0.8, 1], u1: REST_U },
    ],
    lib: [[0.98, 0.2, 'bowl', [48]], [-0.42, -0.43, 'round', [-14]], [0.5, -0.47, 'pits', [8]]],
    odd: 0,
    lean: -1,
    from: [-1.12, -0.5],
    far: [[165, 1.03], [-24, 1.0], [35, 1.08]],
  },
  thumb: {
    rb: 0.2, rl: 0.16, nm: 0.022, dock: 0.0285,
    c: { 0: [-0.22, -0.14, [-160]] },
    pair: { at: [0.05, 0.35], ang: 20, ids: [1, 2], socks: [[150], [-20]] },
    div: [
      { p: 0, c: 1, q: [0.33, 0.68] },
      { p: 1, c: 2, q: [0.66, 1], u1: REST_U },
    ],
    lib: [],
    odd: null,
    from: [0, -1.05],
    far: [],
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
const tr = (p, k = 1) => `translate(${fx(p[0])} ${fx(p[1])})${k !== 1 ? ` scale(${fx(k)})` : ''}`;

/** a pocket's run as points evenly spaced along it: a lobe takes its share of them */
const RUN = 12;
const runOf = (key) => I.memo(`ch3h/run/${key}`, () => {
  const P = I.flat(I.spline(POCKET[key], false, 0.5), 8), cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
  let j = 1;
  return Array.from({ length: RUN + 1 }, (_, i) => { const d = (cum[cum.length - 1] * i) / RUN; while (j < P.length - 1 && cum[j] < d) j++; return lerp2(P[j - 1], P[j], (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1)); });
});
/** nm, u up → the painter's ångströms, y down */
const up = ([x, u]) => [x * 10, -u * 10];
/** an arm of a clone's receptor as the painter's parts, its hinge at the origin and its pocket opening upward */
const armOf = (key) => I.memo(`ch3h/arm/${key}`, () => {
  const glint = key === FIT;   // the light on its lobes: the clone's alone, the library is quieter
  const base = SEAT - HEAD, run = runOf(key), wall = run.map(([x, y]) => [x, SEAT + y]), raise = ([x, u]) => [x, u + base];
  // the lining: the pocket's wall, thickest at its floor and gone at the lips
  const mid = RUN / 2, inner = run.map(([x, y], i) => { const [tx, ty] = unit(sub(run[Math.min(RUN, i + 1)], run[Math.max(0, i - 1)])), w = 0.34 * Math.sqrt(Math.max(0, 1 - Math.abs((i - mid) / mid) ** 5)); return [x + ty * w, SEAT + y - tx * w]; });
  return [
    hand('low', 'heavy', lump(ARM_LOW.map(up)), { at: [0, -14], depth: 6 }),
    hand('right', 'light', lump([...ARM_RIGHT.map(raise), ...wall.slice(5)].map(up)), { at: up([1.4, base + 1.6]), depth: 7, glint }),
    hand('left', 'heavy', lump([...ARM_LEFT.map(raise), ...wall.slice(0, 8)].map(up)), { at: up([-1.2, base + 1.6]), depth: 7, glint }),
    hand('lining', 'cdr', lump([...wall, ...inner.slice(1, -1).reverse()].map(up)), { depth: 0.8, tag: 'cdr' }),
  ];
});
const stemOf = () => I.memo('ch3h/stem', () => STEM.map((q, i) => hand(`stem${i}`, 'heavy', lump(q.map(up)), { depth: 4 })));
/** the painter's options for a thing s px per nm, lit for a frame turned by rot (deg) */
const paint = (node, s, rot, emph, id, tones) => ({ k: s / 10, level: 'M', paint: emph === 'subject' ? 'M' : 'S', sw: F.clamp(s * 0.17, 0.8, 1.2), rot, emph, id, node, tones });
/**
 * What the receptors of one picture are copied from: a stem or an arm is painted once, at s px per nm, for a clone, an
 * emphasis and a light, which on parts this small need only be right to within 30° (60° in the quiet library). → part(p, key, emph, rot, transform)
 */
function stockAt(root, s) {
  const made = new Map();
  return { s, part(p, key, emph, rot, transform) {
    const step = emph === 'subject' ? 60 : 120, lit = ((Math.round(rot / step) * step) % 360 + 360) % 360, id = `${key}/${emph}/${lit}`;
    let G = made.get(id);
    if (!G) { G = F.g(null); G.innerHTML = paintParts(key === 'stem' ? stemOf() : armOf(key), paint(root, s, lit, emph, `ch3h/${key}`, (q) => TONES[q.id])); made.set(id, G); }
    const copy = p.appendChild(G.cloneNode(true));
    copy.setAttribute('transform', transform);
  } };
}

/**
 * A B-cell receptor at cell scale, its foot at the origin of its own group: an antibody standing on its stem, each
 * arm ending in a head with its clone's pocket. ang: the way it points (deg); s: px per nm; key: the pocket; stock: stockAt().
 * → { grp, seats }: the middle of each pocket's mouth from the foot, with the way it opens (deg)
 */
function receptorAt(p, stock, { ang, s, key, emph = 'subject' }) {
  const grp = F.g(p, { class: 'ch3h-rec' }), k = s / 10, at = (o, a) => `translate(${fx(o[0])} ${fx(o[1])}) rotate(${fx(a + 90)}) scale(${k.toFixed(3)})`;
  const hinge = F.polar(0, 0, (HINGE - SINK) * s, ang);
  stock.part(grp, 'stem', emph, ang + 90, at(F.polar(0, 0, -SINK * s, ang), ang));
  const seats = [-SPREAD, SPREAD].map((off) => {
    const a = ang + off;
    stock.part(grp, key, emph, a + 90, at(hinge, a));
    return { at: F.polar(...hinge, SEAT * s, a), ang: a };
  });
  return { grp, seats };
}
/** a receptor of the clone, in a group of its own that carries it on its cell, with raise(out, still): up on the membrane, or back out of sight behind the cell */
function standing(p, stock, { ang, s, ...o }) {
  const at = F.g(p), R = receptorAt(at, stock, { ang, s, ...o }), [bx, by] = F.polar(0, 0, -RISE * s, ang), css = R.grp.style;
  let up = null;
  return { ...R, at, raise(out, still) {
    if (out === up) return;
    up = out;
    css.transition = still ? 'none' : `transform ${RAISE}s ease-out, visibility 0s ${out ? 0 : RAISE}s`;
    css.transform = out ? 'translate(0px, 0px)' : `translate(${fx(bx)}px, ${fx(by)}px)`;
    css.visibility = out ? 'visible' : 'hidden';
  } };
}
/** The antigen, the middle of its pocket's mouth at the origin and its knob pointing down. s: px per nm; rot: the turn of the frame it is drawn in (deg) */
function antigenAt(p, s, rot = 0) {
  const parts = I.memo('ch3h/antigen', () => [
    hand('back', 'pep', lump(AG_BACK.map(up)), { depth: 6, glint: true }),
    hand('body', 'pep', lump([...AG_BODY, ...runOf(FIT).map(([x, y]) => [x * 0.9, y * 0.94])].map(up)), { depth: 8, glint: true }),
  ]);
  return F.put(p, paintParts(parts, paint(p, s, rot, 'subject', 'ch3h/antigen', () => MOL.pep)), { transform: `scale(${fx(s / 10)})` });
}
/** the seat of a receptor that opens straight up */
const upSeat = (rec) => rec.seats.reduce((m, q) => (Math.abs(Math.sin((q.ang + 90) * D2R)) < Math.abs(Math.sin((m.ang + 90) * D2R)) ? q : m));

/**
 * A lymphocyte's chromatin, dense and in clumps: the kit's coarse patches, which stand on the envelope and reach in, in
 * place of the nucleolus (inconspicuous in these cells, and a dot in a disc is an eye). node: a drawn cell's group
 */
function clumped(node, seed) {
  node.querySelectorAll('.fk-nucleus').forEach((nuc, i) => {
    for (const n of nuc.querySelectorAll('.fk-nucleolus')) n.remove();
    const core = nuc.querySelector('.fk-n-core'), whole = nuc.querySelector('.fk-n-paper');
    if (!core || !whole) return;
    const poly = I.flat(I.parse(whole.getAttribute('d'))[0], 4);
    core.setAttribute('d', F.cellParts.chromatin((t) => I.rayHit(poly, 0, 0, t).t, { style: 'coarse', seed: seed * 3 + i, lv: 'M' }));
  });
}

/**
 * The clone's story as places: the key picture's cells, and where each stood before each division (a parent stands
 * midway between the two cells it becomes). → { rb, angs (each cell's receptors), divs }
 */
function plan(h, T) {
  const rb = h.S(T.rb), M = h.P(...T.pair.at), e = [Math.cos(T.pair.ang * D2R), Math.sin(T.pair.ang * D2R)], post = [], angs = [];
  for (const [i, [u, v, a]] of Object.entries(T.c)) { post[+i] = h.P(u, v); angs[+i] = a; }
  T.pair.ids.forEach((i, k) => { const sg = k ? 1 : -1; post[i] = [M[0] + sg * e[0] * rb * 1.08, M[1] + sg * e[1] * rb * 1.08]; angs[i] = T.pair.socks[k]; });
  // stage positions, back from the key picture: pre is where a division's parent stands before it
  const cur = post.map((q) => [...q]), divs = [];
  for (let k = T.div.length - 1; k >= 0; k--) {
    const D = T.div[k], Pi = [...cur[D.p]], Pj = [...cur[D.c]], pre = mid(Pi, Pj);
    divs[k] = { ...D, Pi, Pj, pre, e: unit(sub(Pj, Pi)) };
    cur[D.p] = pre; cur[D.c] = pre;
  }
  return { rb, angs, divs, M };
}
/**
 * The clone at progress q: each cell's place (at), how far its surface is along an angle (reach(deg)), and how much of it
 * and of its receptors is there. halves(k, t) → how far a daughter's middle is from the middle of dividing body k at its
 * progress t, and reach(j, deg), how far that body's surface is from the middle of its daughter j; it is asked for a body
 * only while that body is seen. put(k, scale) places the body about its `pre`, and put(k, 0) hides it. fresh[k]: how far
 * division k has come in raising new receptors.
 */
function stand(q, { rb, angs, divs }, halves, put) {
  const st = angs.map((_, i) => ({ at: i ? null : divs[0].pre, reach: () => rb, whole: 1, rec: 1 })), fresh = divs.map(() => 0);
  divs.forEach((D, k) => {
    const u = F.seg(q, D.q[0], D.q[1]) * (D.u1 ?? 1), P = st[D.p], Q = st[D.c];
    if (u <= 0 || u >= OVER) put(k, 0);
    if (u <= 0) return;
    fresh[k] = Q.rec = F.seg(F.seg(u, GROWN, APART), ...NEW);
    const sides = (s) => [[D.pre[0] - D.e[0] * s, D.pre[1] - D.e[1] * s], [D.pre[0] + D.e[0] * s, D.pre[1] + D.e[1] * s]];
    if (u < OVER) {
      const t = F.seg(u, GROWN, APART), H = halves(k, t), z = F.lerp(F.lerp(SCALE[0], SCALE[1], F.smooth(F.seg(u, 0, GROWN))), 1, F.smooth(F.seg(u, GROWN, FULL)));
      put(k, z);
      [P.at, Q.at] = sides(H.off * z);
      P.reach = (deg) => H.reach(0, deg) * z; Q.reach = (deg) => H.reach(1, deg) * z;
      // the mother gives way to the dividing body, and that to the two daughters
      P.whole = u < APART ? 1 - F.seg(u, 0, GROWN * 0.25) : F.seg(u, APART, OVER);
      Q.whole = F.seg(u, APART, OVER);
    } else {
      // apart: two cells moving on to their places
      const w = F.smooth(F.seg(u, OVER, 1)), [p0, q0] = sides(rb * 1.027);
      P.at = lerp2(p0, D.Pi, w); Q.at = lerp2(q0, D.Pj, w);
    }
  });
  return { st, fresh };
}
/** where a receptor's foot stands along deg on a cell that stand() placed: on its line, behind its edge */
const footOn = (cell, deg) => F.polar(...cell.at, cell.reach(deg) - 0.5, deg);

function compose(h) {
  const T = TIERS[h.tier], rl = h.S(T.rl), nm = h.S(T.nm), nmDock = h.S(T.dock), stock = stockAt(h.root, nm);

  // the far plane: other lymphocytes of the node, cut by the edge (focusHero prints them in the ground's colour)
  T.far.forEach(([deg, k], i) => {
    const [x, y] = h.rim(deg, k);
    clumped(F.bCell(h.far, { x, y, r: rl, bcr: false, seed: 29 + i * 4, lw: 1 }).grp, 29 + i);
  });

  // the library: resting B cells of other clones, quieter than the clone, each with its own pocket
  const libG = F.g(h.main, { class: 'ch3h-library' });
  T.lib.forEach(([u, v, key, angs], i) => {
    const [x, y] = h.P(u, v), r = rl * [1, 0.94, 1.05, 0.97][i], g0 = F.g(libG), recG = F.g(g0), emph = 'context';
    const cell = F.bCell(g0, { x, y, r, bcr: false, seed: 21 + i * 4, lw: HERO.line(rl), level: 'M', emph });
    clumped(cell.grp, 21 + i);
    const bear = (a, ang, s) => { const [fx0, fy0] = cell.edge(a, -0.5), R = receptorAt(recG, stock, { ang, s, key, emph }); R.grp.setAttribute('transform', tr([fx0, fy0])); return { ...R, foot: [fx0, fy0] }; };
    for (const a of angs) bear(a, a, nm);
    if (T.odd !== i) return;
    // the antigen at a pocket it does not fit: tipped over, the end of its knob clear of the bowl's floor (what touches is bound)
    const R = bear(-90 + SPREAD * 0.4, -90 + SPREAD, nmDock), seat = upSeat(R).at, tip = [R.foot[0] + seat[0] + MISS.at[0] * nmDock, R.foot[1] + seat[1] + MISS.at[1] * nmDock];
    antigenAt(F.g(h.front, { transform: `${tr(tip)} rotate(${MISS.tip}) translate(0 ${fx(-KNOB * 0.94 * nmDock)})` }), nmDock, MISS.tip);
  });

  const S = plan(h, T), { rb, angs, divs } = S;
  // back to front: the receptors (each stands behind its cell's edge), the dividing bodies, the cells
  const cloneG = F.g(h.main, { class: 'ch3h-clone' }), recG = F.g(cloneG), pairG = F.g(cloneG), cellG = F.g(cloneG);
  const cells = angs.map((list, i) => {
    const grp = F.g(cellG), recs = list.map((q) => { const [a, k = null] = [q].flat(); return { a, k, ...standing(recG, stock, { ang: a, s: nm, key: FIT }) }; });
    // (its body is drawn when it is first seen whole: two of them are still one body in the key picture)
    let drawn = false;
    const whole = () => { if (!drawn) { drawn = true; clumped(F.bCell(grp, { x: 0, y: 0, r: rb, bcr: false, seed: 3 + i * 5, lw: HERO.line(rb) }).grp, 3 + i); } };
    return { grp, recs, whole };
  });
  // the founder's receptor that takes the antigen: on its shoulder, leaning so that one arm stands upright
  const lean = SPREAD * (T.lean ?? 1), dock = { a: -90 + lean * 0.55, k: null, ...standing(recG, stock, { ang: -90 + lean, s: nmDock, key: FIT }) };
  cells[0].recs.push(dock);
  const agG = F.g(h.front, { class: 'ch3h-antigen' });
  antigenAt(agG, nmDock);

  // a dividing cell: the kit's, about its own centre, made when the story first needs it. The mother grows
  // until each of her daughters is as large as she was
  const body = divs.map(() => null);
  const dividing = (k, t) => body[k] || (body[k] = (() => {
    const D = divs[k], grp = F.g(pairG), cell = F.dividingCell(grp, { x: 0, y: 0, r: rb / 0.74, entity: 'bCell', ang: Math.atan2(D.e[1], D.e[0]) / D2R, progress: t, seed: 2 + k, lw: HERO.line(rb) });
    clumped(cell.grp, 2 + k);
    return { grp, cell };
  })());

  const seat = upSeat(dock).at;
  return { ...S, cells, body, dividing, dock, seat, agG, A0: h.P(...T.from), seat0: add(footOn({ at: divs[0].pre, reach: () => rb }, dock.a), seat), Z: S.M };
}

function render({ a, b }, h, d) {
  if (!d.cells) return;
  const q = F.clamp(1 - a + b, 0, 1), { cells, divs, dock } = d;
  const { st, fresh } = stand(q, d,
    (k, t) => {
      const { cell } = d.dividing(k, t);
      if (cell.progress !== t) cell.set(t);
      cell.grp.querySelector('.fk-furrow').style.opacity = fx(0.9 * F.seg(t, ...SEAM));
      const { halves } = cell.at, poly = cell.poly();
      return { off: Math.hypot(halves[1].x, halves[1].y), reach: (j, deg) => Math.min(halves[j].r * 1.2, I.rayHit(poly, halves[j].x, halves[j].y, deg * D2R).t) };
    },
    (k, z) => { const o = d.body[k]; if (!o) return; F.setAlpha(o.grp, z ? 1 : 0); if (z) o.grp.setAttribute('transform', tr(divs[k].pre, z)); });
  cells.forEach((c, i) => {
    const s = st[i];
    if (s.at && s.whole > 0) c.whole();
    F.setAlpha(c.grp, s.at ? s.whole : 0);
    if (s.at) c.grp.setAttribute('transform', tr(s.at));
    // (a new cell's receptors come up one after another)
    c.recs.forEach((R, j) => {
      R.raise(!!s.at && (R.k == null ? s.rec : fresh[R.k]) >= 0.2 + j * 0.25, h.reduced);
      F.setAlpha(R.at, s.at ? 1 : 0);
      if (s.at) R.at.setAttribute('transform', tr(footOn(s, R.a)));
    });
  });
  // the antigen: from its place to just above the pocket, then down into it; then it rides the founder's receptor
  const above = [d.seat0[0], d.seat0[1] - h.S(LIFT)];
  const p = q < ARRIVE[1] ? lerp2(d.A0, above, F.smooth(F.seg(q, ARRIVE[0], ARRIVE[1])))
    : q < ARRIVE[2] ? lerp2(above, d.seat0, F.smooth(F.seg(q, ARRIVE[1], ARRIVE[2])))
      : add(footOn(st[0], dock.a), d.seat);
  d.agG.setAttribute('transform', tr(p));
}
