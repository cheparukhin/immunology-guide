// ch03-clonal-selection · Figure 3.3 "Select, copy, remember", on the Focus kit (assets/js/focus/).
//
// The subject is one lymph node seen whole, large on the left: its B cells are a canvas crowd (the kit's crowd()) in
// five follicles, and a clone grows inside its own follicle, which swells round it and pushes its resting cells to
// the rim (the mantle), then shrinks again round the memory cells that stay. On the right, from the top: the
// pathogen and how many drawn cells fit it, a magnifier that stages each step's mechanism, and one chart. Each
// picture has its own note under it: the node shows B cells; the measured chart counts killer T cells in mice, and
// says so with a blue T cell and a mouse in its heading. Under the node, a strip of real sizes.
//
// Clone keys (rule 13) are the kit's: each arm of a receptor ends in a gold tip whose hollow is cut to its key's outline
// (cloneSocket, clonePin), and a pathogen piece is a knob of one outline on its own small head, in the hot role
// (cloneKey); a piece enters only a hollow of its own shape.
//
// Steps (the draft's captions): 1 every naive cell carries one kind of receptor (five sockets, no
// pathogen yet); 2 virus A arrives (pieces drift in under the capsule, one rides a dendritic cell):
// three cells in the field fit, each a different piece, and a helper T cell presses against each, its
// ligands across the contact: the second signal; in the magnifier three sockets hold and two lift off; 3 the three divide into three clones
// (a lineage tree in which every daughter inherits the founder's receptor; the founder stays in the field,
// drawn large among its daughters, until its memory cell takes its place); 4 some become plasma cells in the
// medulla, whose antibodies (two arms, each the same socket, set free) coat the virus, and some leave
// for the bone marrow; 5 most of each clone dies (apoptotic bodies, which macrophages clear), 18 memory
// cells remain against the 3 that started (tallies); 6 months later the same virus meets 18 memory
// cells that all fit and antibody already standing, the clones regrow past their first size by day 5,
// and the pathogen stays under the illness band; 7 bacterium B fits no memory cell: its two naive
// matches start a slow first response in two other follicles.
//
// Stepper-safe: every step tweens plain numbers (S.step, S.q, S.p) through a proxy whose setter calls
// render(), which derives the crowd, the follicles, the clock, the counts and the charts' playheads from them; SVG
// subjects and labels are faded on the step's timeline. Back, dot jumps, reduced motion and a layout
// change land on the same end states. Nothing moves on its own (no drift).
//
// Drawn here from the kit's parts: antibodyAt (a small antibody, yPin, with a clone's socket on each arm:
// one arm on its piece, the other free, or both free), receptorCell (the same, anchored in a B cell's membrane),
// pieces (the keyed knobs round a pathogen), mouse (the measured animal, a sign).
//
// The lens: a dashed ring in the field and two lines to the magnifier, one ring for each thing it frames: a follicle's
// resting cells, the selected cell and what meets it, its clone, the memory cells it leaves, a plasma cell, and bacterium B's pair.
// The resting cells leave a lane of ground along the rings and the lines, so that neither crosses a cell; a clone's
// ring runs round it, between it and the mantle. No label's leader crosses a ring: what a label names stands outside it.
//
// The measured chart's time axis is 14 days long until the clock passes day 14, then ends at the clock's day, so that
// the curve always fills it.
import * as F from '../focus/index.js';
import { rng } from './shared/agents.js';
import { lateSteps } from './shared/late.js';
import { scale as ckScale, chartRoot, axis as ckAxis, line as ckLine, band as ckBand, cursor as ckCursor } from './shared/chart.js';

const ID = 'ch03-clonal-selection';
const { INK, ROLE, g, el, polar, fx } = F;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const ramp = (v, a, b) => sm((v - a) / (b - a || 1));

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 744 }, tablet: { w: 600, h: 1184 }, compact: { w: 328, h: 1048 } };

// ====================================================================== the story
const A_KEYS = ['finger', 'slab', 'bulb'];   // virus A's three pieces: one founder each
const B_KEYS = ['twin', 'bell'];             // bacterium B's two
const KEY_WORD = { finger: 'narrow', slab: 'wide', bulb: 'round', bell: 'pointed', twin: 'two-lobed' };   // a socket, in words
const PLASMA = 1;          // the clone whose plasma cell is followed: its follicle stands beside the medulla
const MEM = 6;            // memory cells per clone after the first exposure (18)
const MEM2 = 3;           // memory cells each clone adds (18 → 27)

// The clear space a B cell keeps inside the capsule; how far a cell's outline reaches past its radius (half its
// contour); a dividing clone cell's size (the crowd's div glyph is 2.2 r long, so that it covers the places of both
// daughters), and how much smaller it begins
const CAP = 2, LINE = 0.6, DIV_R = 1.8, DIV_0 = 0.72;
// dividing cells a clone shows when its growth stops at the step's end: few, at its edge, each on ground of its own
const DIVIDING = 4;
// The clear space a cell keeps from the lens's rings and lines, and how far the kit's memory ring reaches from the
// centre of a cell of radius r
const LINE_ENDS = ['x1', 'y1', 'x2', 'y2'];
const LANE = 1.6;
const memRing = (r) => r + Math.max(2.1, r * 0.17) + Math.max(1.3, r * 0.09) + 0.6;
// A follicle swells round its clone and shrinks again (G.swell): the scale of its tint about its resting middle when it is
// hidden under the node's own follicle, and how far below its place the tint is drawn (swell())
const SMALL = 0.4, SWELL_OFF = 4000;
// how much larger or smaller than the rest a cell of the crowd is, by its variant
const SIZES = [1, 0.92, 1.05, 0.97, 1.08];
const sized = (p, { seed = 1, r, ...o }) => F.bCell(p, { ...o, seed, r: r * SIZES[(seed - 1) % SIZES.length] });

// Steps: the exposure (0 virus A, 1 virus A again, 2 bacterium B), the days the clock runs over, the
// step's seconds, and an opening cross-fade (pre) when an exposure begins months later.
const ST = [
  { ex: 0, d: [0, 0], dur: 1.2 },
  { ex: 0, d: [0, 3], dur: 4.2 },
  { ex: 0, d: [3, 8], dur: 4.8 },
  { ex: 0, d: [8, 14], dur: 4.4 },
  { ex: 0, d: [14, 30], dur: 4.6 },
  { ex: 1, d: [0, 5], dur: 4.4, pre: 0.9 },
  { ex: 2, d: [0, 8], dur: 5, pre: 0.9 },
];
const DAY_EASE = (p) => -(Math.cos(Math.PI * clamp(p, 0, 1)) - 1) / 2;    // sine in-out: the clock never runs back
const pOfDay = (st, d) => Math.acos(1 - 2 * clamp((d - st.d[0]) / (st.d[1] - st.d[0] || 1), 0, 1)) / Math.PI;
/** seconds into step i at which its clock reads `day` */
const tAt = (i, day) => (ST[i].pre || 0) + ST[i].dur * pOfDay(ST[i], day);

// schedules (days of their exposure)
const SEL = [1.2, 1.8, 2.4];          // the three founders meet their pieces
const SEL_B = [1.4, 2.2];
const GEN0 = 3.3, GAP = 0.68;         // first division, then a generation every 0.68 days (7 rounds to 128)
const GEN0_2 = 0.9, GAP_2 = 0.55;     // the second response: sooner and faster
const MOVE = 0.25;                    // days a daughter takes to settle beside its parent
const PINCH = 0.26;                   // days a parent shows its division before the daughter appears
const CLEAR = [2.2, 4.4];               // days after death an apoptotic body starts to fade, and is gone
const LEAVE = [11.4, 12];             // two plasma cells leave through the hilum for the bone marrow
/** the day plasma cell i is gone: the two that leave, or the rest as the response ends */
const PL_END = (i) => (i === 1 ? LEAVE[0] + 1.3 : i === 3 ? LEAVE[1] + 1.3 : 16 + i * 0.8);

// ====================================================================== data (charts)
// Measured (Blattman et al. 2002): every killer T cell that fits one viral fragment in LCMV-infected
// mice: ≈150 at the start → ≈10 million by day 8 → ≈500,000 memory by day 30, then stable.
const T1 = [[0, 150], [1, 165], [2, 420], [3, 2100], [4, 1.2e4], [5, 7e4], [6, 4e5], [7, 2.5e6], [8, 1e7], [9, 9e6], [10, 7e6],
  [12, 4e6], [15, 2e6], [20, 1e6], [25, 6.5e5], [30, 5e5]];
// Illustrative pathogen and antibody, days 0–30 of each exposure (arbitrary units).
const PA1 = [[0, 0], [1, 0.1], [2, 0.28], [3, 0.5], [4, 0.72], [5, 0.88], [6, 0.96], [7, 0.95], [8, 0.85], [9, 0.66], [10, 0.43], [11, 0.2], [12, 0.04], [13, 0], [30, 0]];
const AB1 = [[0, 0], [5, 0], [6, 0.015], [7, 0.05], [8, 0.11], [10, 0.3], [12, 0.52], [14, 0.69], [17, 0.8], [20, 0.79], [25, 0.66], [30, 0.53]];
const PA2 = [[0, 0], [1, 0.09], [2, 0.18], [3, 0.19], [4, 0.1], [5, 0.01], [6, 0], [30, 0]];
const AB2 = [[0, 0.26], [1, 0.27], [2, 0.32], [3, 0.52], [4, 0.82], [5, 1.04], [6, 1.17], [8, 1.27], [10, 1.25], [15, 1.1], [20, 0.96], [30, 0.82]];
const ILL = 0.55;                      // "enough pathogen to make you ill" (illustrative)
const DAYS = 14;                       // the measured chart's time axis, until the clock runs past it

// ====================================================================== where a drawn founder carries things
// deg from the way into the node: the receptor that holds the piece, the helper T cell (both on the founder's inner
// side, where the lens's ring takes them in) and the free receptors
const HOLD = -40, HELP = 42, FREE = [98, 148, 224];

// ====================================================================== text
// each picture's note, under it
const NOTE = {
  field: 'The field shows B cells, which make antibodies; its cell counts are illustrative.',
  meas: 'The measured count is of killer T cells in mice (Blattman et al. 2002), which expand similarly.',
  ill: 'The pathogen-and-antibody chart is stylized; antibody timing from human vaccine data (Pollard & Bijker 2021).',
};
const NAMES = {
  naive: ['Naive B cell', 'Has never met its target. It carries one kind of receptor, made at random before any infection.'],
  zone: ['T-cell zone', 'Where dendritic cells show T cells what they carry; helper T cells then move to the follicles. Cells crawl along its mesh of fine fibers.'],
  fol: ['B-cell follicle', 'Where naive B cells gather in the lymph node. It swells as a clone grows inside it.'],
  founder: ['Selected B cell', 'Its receptor fits one piece of virus A. With a helper T cell’s signal it starts to divide.'],
  founderB: ['Selected B cell', 'One of the two naive cells whose receptor fits a piece of bacterium B: the response starts from scratch.'],
  helper: ['Helper T cell', 'Gives the selected B cell its second signal, the confirmation that the threat is real.'],
  dc: ['Dendritic cell', 'Brings pieces of the virus in from the tissue, mainly for T cells; B cells also take pieces straight from the lymph.'],
  piece: ['Virus A', 'Its three pieces (epitopes) differ in shape. Drawn far larger than life: a B cell is typically over 50 times as wide.'],
  bact: ['Bacterium B', 'A different pathogen. Its two pieces have shapes that no memory cell of virus A fits.'],
  plasma: ['Plasma cell', 'A B cell turned antibody factory, in the medulla. Some move to the bone marrow and keep secreting for years.'],
  memory: ['Memory B cell', 'A survivor of its clone (the pale band). It keeps the clone’s receptor and responds faster next time.'],
  memoryB: ['Memory B cell of virus A', 'Its receptor fits a piece of virus A, not bacterium B, so it stays at rest.'],
  rcpt: ['B-cell receptor', 'An antibody anchored to the cell. Each orange tip is a binding site: a socket cut to the one piece it fits.'],
  epi: ['Piece of the pathogen (epitope)', 'A receptor binds it only if the shapes match.'],
  ab: ['Antibody', 'A plasma cell’s receptor, set free in the blood. Both arms carry the same tip, so they bind the same piece.'],
  tree: ['One clone, generation by generation', 'Every daughter inherits the founder’s receptor. Later, B cells fine-tune its fit by mutation (affinity maturation).'],
  tally: ['What is left of each clone', 'About 95% of each clone died by apoptosis, cleared by macrophages; the survivors are memory cells.'],
  measured: ['Killer T cells in mice (measured)', 'Every killer T cell in a mouse that fits one viral fragment, to day 30; after that the number holds steady (Blattman et al. 2002). Log scale.'],
  pathogen: ['Pathogen (illustrative)', 'How much of the pathogen is in the body; the shaded band is enough to make you ill.'],
  antibody: ['Antibody in the blood (illustrative)', 'Timing after human vaccine data (Pollard & Bijker 2021): slow the first time, fast and higher after.'],
  ill: ['Enough to make you ill', 'Illustrative: above this level of pathogen, you feel sick.'],
  sizes: ['Real sizes', 'Antibody about 15 nm across; virus about 100 nm; bacterium 1–2 µm; body cell 10–20 µm.'],
  clock: ['Clock', 'Days since the pathogen arrived; time is compressed.'],
};

// ====================================================================== local parts (from the kit's)
/** a clone's receptor at cell scale: the kit's clonePin in a B-cell receptor's tone */
const pin = (p, o) => F.clonePin(p, { role: 'ab', ...o });
/** a role's tones, as a solid takes them */
const tones = (role) => { const q = F.roleSet(role); return { lit: q.base, sh: F.mix(q.base, q.deep, 0.7), ink: F.PEN }; };
const HALF = 42.5;                               // deg from a small antibody's axis to each of its arms (yPin)
const ARM = Math.hypot(5.5, 6) / 7;              // the length of its arm, in its stem's
/** an antibody holding (or facing) a piece with one arm, in the pose a leaning Y takes: (x, y) the seat of that
 *  arm's socket, ang the way it opens; lean (1 or -1): the side its stem turns to, the free arm going the
 *  other way. Or, holding nothing, hinge: the point its arms and stem meet, and axis the way its stem points.
 *  size: its stem's length; r: its key's radius →
 *  { grp, hinge, axis (the way the stem points),
 *  foot (its stem's end), held, free (its two sockets, as cloneSocket returns them) } */
function antibodyAt(p, { x, y, ang, lean = 1, hinge = null, axis = null, size, r, shape, emph = 'subject', stock }) {
  const grp = g(p, { class: 'cs-ab' }), under = g(grp);
  if (hinge) ang = axis - 180 - lean * HALF; else axis = ang + 180 + lean * HALF;
  const held = F.cloneSocket(grp, { x, y, r, shape, ang, emph, back: hinge && polar(hinge[0], hinge[1], ARM * size, ang) }), a2 = axis + 180 + lean * HALF;
  hinge = hinge || polar(held.back[0], held.back[1], ARM * size, ang + 180);
  // the Y itself is drawn once for an emphasis and a light, which on parts this small need only be right to within
  // 60°, and copied (stock: a Map the antibodies of one layout share); too small for its lobes, it is plain strokes
  const lobed = size >= 7, lit = ((Math.round(axis / 120) * 120) % 360 + 360) % 360, id = `${emph}/${lit}/${lobed}`, Y = stock.get(id) || { size, grp: F.yPin(g(null), { x: 0, y: 0, ang: lit, size, variant: 'antibody', lobed, emph }).grp };
  stock.set(id, Y);
  under.appendChild(Y.grp.cloneNode(true)).setAttribute('transform', `translate(${fx(hinge[0])},${fx(hinge[1])}) rotate(${fx(axis + 90)}) scale(${fx(size / Y.size)})`);
  const free = F.cloneSocket(grp, { back: polar(hinge[0], hinge[1], ARM * size, a2), r, shape, ang: a2, emph });
  return { grp, hinge, axis, foot: polar(hinge[0], hinge[1], size, axis), held, free };
}
/** a B cell and its receptor: such an antibody, its stem's foot in the cell's membrane, in grp → { grp, ab, cc, axis } */
function receptorCell(p, { rc, state = 'resting', seed = 1, cellEmph = null, grp = g(null), ...o }) {
  p.appendChild(grp);
  const ab = antibodyAt(grp, o), cc = polar(ab.foot[0], ab.foot[1], rc - 1.5, ab.axis);
  F.bCell(grp, { x: cc[0], y: cc[1], r: rc, bcr: false, state, seed, emph: cellEmph || o.emph || 'subject' });
  return { grp, ab, cc, axis: ab.axis };
}
/** how far from a pathogen's surface its pieces' knobs are centred, for knobs of radius r on stalks of length stalk */
const pieceOut = (r, stalk) => stalk + 2.45 * r;
/** the pieces of a pathogen's surface: at each of spots { x, y, ang, shape } (on the surface, ang outward) a knob of
 *  that shape on its own small head, in the hot role; stalks: false where the pathogen's own spikes carry them
 *  → the knobs' centres, [x, y, ang] */
function pieces(p, spots, { r, stalk, stalks = true }) {
  return spots.map((q) => {
    const [x, y] = polar(q.x, q.y, pieceOut(r, stalk), q.ang);
    if (stalks) F.chain(p, q.x, q.y, ...polar(q.x, q.y, stalk + r, q.ang), ROLE.hot.sh, Math.max(1.8, r * 0.34));
    F.cloneKey(p, { x, y, r, shape: q.shape, role: 'hot', ang: q.ang, base: true });
    return [x, y, q.ang];
  });
}
/** interpolate a [[x, y]] series (log-linear when `log`) */
function at(series, x, log = false) {
  if (x <= series[0][0]) return series[0][1];
  for (let i = 1; i < series.length; i++) {
    const [x1, y1] = series[i];
    if (x <= x1) {
      const [x0, y0] = series[i - 1], t = (x - x0) / (x1 - x0 || 1);
      return log ? 10 ** lerp(Math.log10(y0), Math.log10(y1), t) : lerp(y0, y1, t);
    }
  }
  return series[series.length - 1][1];
}
/** Math.hypot(dx, dy) < r, decided on the squared distance except where the two could disagree (render()
 *  tests it many thousand times) */
function within(dx, dy, r) {
  if (!(r > 0)) return Math.hypot(dx, dy) < r;
  const d2 = dx * dx + dy * dy, r2 = r * r;
  return d2 < r2 * (1 - 1e-9) || (d2 <= r2 * (1 + 1e-9) && Math.hypot(dx, dy) < r);
}
/**
 * Points pushed apart until each stands at least gap from the next, off what is in the way and inside their ground:
 * cells that have grown against one another, close but never ruled. pts are moved in place; the first `fixed` of
 * them stay. holes: discs [x, y, r] no point enters; lanes: { ring: [x, y, r] } or { seg: [x1, y1, x2, y2], more } and off, how
 * far a point keeps from their line (from a seg, `more` than that); within(x, y) → [x, y], the point drawn back inside the ground.
 * (A squared distance passes over what is too far to matter; the exact one, which costs far more, is taken for the rest.)
 */
function settle(pts, { gap, fixed = 0, holes = [], lanes = [], off = 0, within: keep = null, rounds = 90 }) {
  const n = pts.length, X = Float64Array.from(pts, (q) => q[0]), Y = Float64Array.from(pts, (q) => q[1]), g2 = gap * gap;
  const up = 1 + 1e-9, down = 1 - 1e-9, discs = holes.map(([x, y, r]) => [x, y, r, r > 0 ? r * r * up : 0]);
  const rings = lanes.map((l) => (l.ring ? [...l.ring, (l.ring[2] + off) ** 2 * up, l.ring[2] > off ? (l.ring[2] - off) ** 2 * down : -1] : null));
  let u = 0, v = 0;   // the point in hand
  const away = (x, y, r) => {
    const dx = u - x, dy = v - y, d = Math.hypot(dx, dy);
    if (d >= r) return;
    const k = d > 1e-6 ? r / d : 0;
    u = x + (k ? dx * k : r); v = y + dy * k;
  };
  for (let round = 0; round < rounds; round++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      let ax = X[i], ay = Y[i];
      for (let j = Math.max(i + 1, fixed); j < n; j++) {
        const dx = X[j] - ax, dy = Y[j] - ay, d2 = dx * dx + dy * dy;
        if (d2 >= g2) continue;
        const d = Math.sqrt(d2) || 1e-6, m = gap - d, k = i < fixed ? m / d : m / (2 * d);
        if (m > worst) worst = m;
        X[j] += dx * k; Y[j] += dy * k;
        if (i >= fixed) { ax -= dx * k; ay -= dy * k; }
      }
      X[i] = ax; Y[i] = ay;
    }
    for (let i = fixed; i < n; i++) {
      u = X[i]; v = Y[i];
      for (const h of discs) { const dx = u - h[0], dy = v - h[1]; if (dx * dx + dy * dy < h[3]) away(h[0], h[1], h[2]); }
      for (let q = 0; q < lanes.length; q++) {
        const l = lanes[q], ring = rings[q];
        if (ring) {
          const [x, y, r, far, near] = ring, dx = u - x, dy = v - y, d2 = dx * dx + dy * dy;
          if (d2 >= far || d2 <= near) continue;
          const d = Math.hypot(dx, dy) || 1e-6;
          if (Math.abs(d - r) < off) { const k = (d < r ? r - off : r + off) / d; u = x + (u - x) * k; v = y + (v - y) * k; }
        } else {
          const [x1, y1, x2, y2] = l.seg, dx = x2 - x1, dy = y2 - y1, t = clamp(((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const x = x1 + t * dx, y = y1 + t * dy, r = off + (l.more || 0), ex = u - x, ey = v - y;
          if (ex * ex + ey * ey < r * r * up) away(x, y, r);
        }
      }
      if (keep) { const p = keep(u, v); u = p[0]; v = p[1]; }
      X[i] = u; Y[i] = v;
    }
    if (worst < 0.12) break;
  }
  pts.forEach((q, i) => { q[0] = X[i]; q[1] = Y[i]; });
  return pts;
}
/** each of `from` given one of `to`, the pairs taken nearest first → indices into to (-1: none left) */
function paired(from, to) {
  const all = [], out = from.map(() => -1), used = new Set();
  from.forEach((a, i) => to.forEach((b, j) => all.push([(a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, i, j])));
  all.sort((a, b) => a[0] - b[0]);
  for (const [, i, j] of all) if (out[i] < 0 && !used.has(j)) { out[i] = j; used.add(j); }
  return out;
}
/** the mouse whose cells were counted: a sign, side on, its nose toward the left, w wide from nose to rump, standing on y */
function mouse(p, { x, y, w = 40 }) {
  const grp = g(p, { class: 'cs-mouse' }), k = w / 41, q = F.quiet(F.MOL.mouse, 0.62), C = { lit: q.base, sh: F.mix(q.base, q.deep, 0.6), ink: F.PEN };
  const at = (d) => F.I.chainsD(F.I.parse(d).map((ch) => F.I.mapChain(ch, ([u, v]) => [x + u * k, y + (v - 23) * k])), 2);
  el('path', { d: at('M39,20.2C45,22.6 48.5,20 51,16.6C53,13.9 56,13.4 58.5,14.8'), fill: 'none', stroke: F.PEN, 'stroke-width': 2.6 * k, 'stroke-linecap': 'round' }, grp);
  el('path', { d: at('M39,20.2C45,22.6 48.5,20 51,16.6C53,13.9 56,13.4 58.5,14.8'), fill: 'none', stroke: q.base, 'stroke-width': 1.1 * k, 'stroke-linecap': 'round' }, grp);
  F.solid(grp, at('M.2,16.6C1.2,14.2 5.4,11 10,9.8C13.6,8.9 16.6,9.6 19,9.4C22.4,6.6 27,5.4 31.2,6.6C37.4,8.4 41,13.2 41,18C41,20 40.4,21.2 39.2,21.7C39.4,22.6 38.6,23 37.6,23L31.6,23C30.8,23 30.6,22.2 31.2,21.8C27.6,22.4 20.6,22.4 16.8,21.6C16.9,22.6 16.2,23 15.2,23L11.4,23C10.6,23 10.5,22.2 11.2,21.6C8.2,20.6 4.8,19.2 2.2,18.3C.9,18 -.1,17.5 .2,16.6Z'), C, { size: 18 * k, line: true, lw: 1 });
  F.solid(grp, at('M12.2,10.4C10.4,7.6 11.4,3.6 14.6,3.2C18,2.9 19.6,6.6 17.8,9.6C16.6,11.6 13.6,12.3 12.2,10.4Z'), { ...C, lit: F.mix(q.base, q.paper, 0.45) }, { size: 8 * k, line: true, lw: 0.9 });
  el('circle', { cx: fx(x + 6.6 * k), cy: fx(y + (14 - 23) * k), r: fx(Math.max(0.9, 1 * k)), fill: F.PEN }, grp);
  return grp;
}
/** a tween that drives fn(p), p 0 → 1, on a stepper timeline (setters fire on seeks too) */
function drive(tl, fn, { duration = 1, ease = 'none', pos } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; fn(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration: Math.max(0.001, duration), ease, immediateRender: false }, pos);
}

// ====================================================================== geometry per layout
// node.emph: the kit's context ink on its paler grounds, so that the cells lead in greyscale too
// famF, famB: the follicles (their places in node.follicles) of virus A's three clones and bacterium B's two
// fam: the cells drawn per clone the first time (about 95% die: 6 remain); fam2: in the second response (by day 5, more
// than the first by day 8); famNew: per clone of bacterium B's
// swell: a follicle round a grown clone: R its radius, rc the clone's, off how far the clone stands from the follicle's
// middle toward the node's (the resting cells it has pushed aside gather on the capsule's side), mem the share of
// that size it keeps round the memory cells, seat how far inward of its resting middle the founder stands (in its radius)
// mem: the ground of a clone's memory cells: k how far from the follicle's resting middle toward its clone's, r its radius
// sel: the ring round a selected cell and what meets it: its radius, and how far inward of the cell it is centred
// touch: the cleft between a founder and its helper T cell, wide enough for the ligands to show
// plasma: the plasma cells' places about the medulla, [dx, dy, axis]: 1 and 3 leave for the bone marrow, 2 is the one
// magnified, its ring (ringP, [dx, dy, r] about it) taking in the first two antibodies, so that its lines cross no
// other cell. abs: the antibodies they have secreted, [dx, dy, the way the stem points]
// cones: the stretch of the window's near side that each ring's lines run to, in shares of its length: the clones'
// rings, the plasma cell's, bacterium B's
// look: the ring round the resting cells a follicle shows first, about its own middle (without it: the selected cell's ring)
// zone: the T-cell zone's name: at, the middle of its (first) line; late, where it stands once bacterium B's follicle has
// swollen over that place (on a patch of the zone's ground, over the mesh); lines, where one line has no room
// tell: the clone one of whose memory cells is named, and where that leader comes from
// rest: where the magnifier's five naive cells stand before the infection, each [its middle, across and down the window
// in shares of its size; the way its receptor points, deg]
const REST = [[0.1, 0.8, -10], [0.28, 0.36, 40], [0.46, 0.225, 41], [0.875, 0.27, 160], [0.895, 0.72, 192]];
const FOLLICLES = [-132, -48, 132, 48, 180];
function geom(name) {
  if (name === 'desktop') {
    return {
      name, W: 1152, side: 'left',
      clock: [20, 32],
      node: { cx: 334, cy: 374, rx: 310, ry: 258, hilum: 0, follicles: FOLLICLES, fr: 0.25, cells: false, emph: 0.4 },
      famF: [0, 1, 2], famB: [3, 4], nNaive: 180, fam: 120, fam2: 112, famNew: 120, src: 1,
      rN: 5.3, rF: 5, gap: 0.8, rS: 16, rK: 3.5, rM: 9.4, rKm: 3.4, rH: 12.5, rP: 18, rV: 7, rB: [22, 9.4], dcR: 19, touch: 4.8,
      swell: { R: 95, rc: 73.5, off: 9, mem: 0.56, seat: 0.28 }, mem: { k: 0.4, r: 53 }, sel: [49, 9],
      card: { x: 690, y: 66, w: 442, two: true },
      mag: { x: 690, y: 146, w: 442, h: 316 }, rest: REST, cones: [[0, 0.36], [0.36, 0.86], [0.62, 1]], zone: { at: [343, 568] }, tell: [2, 127, 589],
      chart: { x: 690, y: 482, w: 442, h: 190 },
      notes: { field: [20, 664, 100], chart: [690, 698, 72] },
      sizes: { caps: [20, 712], y: 708, at: [[128, 144], [237, 257], [334, 383], [485, 511]] },
      caps: { x: 30, y: 100 },
      plasma: [[-34, -18, 200], [28, -40, 165], [6, 0, 190], [44, 45, 202], [-58, 18, 176], [-10, 48, 192]], ringP: [14, 0, 36],
      abs: [[38, -11, 28], [35, 13, -38], [19, 68, 18], [-22, 24, 34]], abS: 5.4, abR: 2.5,
    };
  }
  if (name === 'tablet') {
    return {
      name, W: 600, side: 'top',
      clock: [16, 30],
      node: { cx: 300, cy: 368, rx: 282, ry: 208, hilum: 0, follicles: FOLLICLES, fr: 0.25, cells: false, emph: 0.4 },
      famF: [0, 1, 2], famB: [3, 4], nNaive: 180, fam: 120, fam2: 112, famNew: 120, src: 2,
      rN: 4.5, rF: 4.2, gap: 0.7, rS: 13.5, rK: 3.1, rM: 7.8, rKm: 2.9, rH: 10.5, rP: 15.5, rV: 5.8, rB: [19, 8], dcR: 16, touch: 4.4,
      swell: { R: 80, rc: 62, off: 8, mem: 0.6, seat: 0.28 }, mem: { k: 0.4, r: 44 }, sel: [42, 8],
      card: { x: 16, y: 60, w: 568, two: true },
      mag: { x: 16, y: 592, w: 568, h: 276 }, rest: REST, cones: [[0, 0.42], [0.62, 1], [0.6, 1]], look: 38, zone: { at: [303, 526] }, tell: [1, 440, 159],
      chart: { x: 16, y: 884, w: 568, h: 182 },
      notes: { field: [16, 1124, 92], chart: [16, 1086, 98] },
      sizes: { caps: [16, 1165], y: 1161, at: [[118, 133], [224, 244], [322, 370], [470, 495]] },
      caps: { x: 30, y: 162 },
      plasma: [[-30, -15, 200], [24, -35, 165], [5, 0, 190], [39, 42, 202], [-50, 16, 176], [-9, 43, 192]], ringP: [12, 0, 31],
      abs: [[33, -9, 28], [31, 14, -38], [14, 66, 18]], abS: 4.8, abR: 2.2,
    };
  }
  return {
    name, W: 328, side: 'top', compact: true,
    clock: [12, 26],
    node: { cx: 164, cy: 304, rx: 156, ry: 132, hilum: 0, follicles: FOLLICLES, fr: 0.25, cells: false, emph: 0.4 },
    famF: [0, 1, 2], famB: [3, 4], nNaive: 120, fam: 120, fam2: 112, famNew: 120, src: 2,
    rN: 2.9, rF: 2.75, gap: 0.4, rS: 10.5, rK: 2.6, rM: 4.8, rKm: 2.15, rH: 8, rP: 10, rV: 4.5, rB: [14, 6], dcR: 12, touch: 3.8,
    swell: { R: 50, rc: 39.5, off: 5, mem: 0.74, seat: 0.42 }, mem: { k: 0.5, r: 36 }, sel: [30, 5],
    card: { x: 12, y: 58, w: 304, two: false },
    mag: { x: 8, y: 452, w: 312, h: 216 }, cones: [[0, 0.46], [0.62, 1], [0.56, 1]], look: 23, zone: { at: [181, 386], late: [164, 232], lines: ['T-cell', 'zone'] }, tell: [1, 222, 166],
    rest: [[0.1, 0.73, -12], [0.28, 0.36, 40], [0.45, 0.21, 41], [0.875, 0.26, 160], [0.9, 0.69, 192]],
    chart: { x: 12, y: 682, w: 304, h: 178 },
    notes: { field: [12, 930, 50], chart: [12, 877, 48] },
    sizes: { caps: [12, 970], y: 991, at: [[46], [122], [200], [282]] },
    caps: { x: 12, y: 160 },
    plasma: [[-34, -7, 200], [6, -10, 165], [-11, 5, 192], [10, 24, 202], [-44, 14, 176], [-12, 39, 190]], ringP: [9, 0, 22],
    abs: [[8, -2, 28], [7, 16, -38]], abS: 3.6, abR: 1.7,
  };
}

// ====================================================================== the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');
  const S = { step: 0, q: 1, p: 1 };   // what render() draws: the step, its opening cross-fade, its progress
  let E = null;                        // the drawing of the current layout
  let G = null;
  let cr = null, crLay = null;
  let stepper = null;
  const scene = [];                    // what a jump veils: the crowd's canvas and the root svg
  const ORDER = [
    ['crowd:naive', 'cs-rcpt', 'cs-fol', 'cs-zone', 'cs-measured', 'cs-clock'],
    ['cs-founder', 'cs-helper', 'cs-piece', 'cs-dc', 'cs-zone', 'cs-rcpt', 'cs-epi', 'crowd:naive', 'cs-measured'],
    ['cs-clone', 'cs-tree', 'cs-founder', 'cs-measured', 'crowd:naive'],
    ['cs-plasma', 'cs-ab', 'cs-clone', 'cs-measured'],
    ['cs-memory', 'cs-tally', 'cs-clone', 'cs-measured'],
    ['cs-memory', 'cs-ab', 'cs-rcpt', 'cs-plasma', 'cs-clone', 'cs-pathogen', 'cs-antibody', 'cs-ill'],
    ['cs-founderB', 'cs-bact', 'cs-rcpt', 'cs-memoryB', 'cs-clone', 'cs-pathogen', 'cs-ill'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepper ? stepper.index : 0] || ORDER[0],
    onChange: (rec) => seatCard(rec),
  });
  /** a name (NAMES); chars: the longest line of its gloss, where its card's place asks for another than the namer's */
  const nm = (key, fill, { chars = 0, ...extra } = {}) => ({ kind: `cs-${key}`, fill, name: NAMES[key][0], gloss: chars ? F.wrap(NAMES[key][1], chars) : NAMES[key][1], ...extra });
  /**
   * A card whose entity seats it: the kit has drawn it, and before it is painted it goes where it hides nothing it speaks
   * of and cuts no cell. rec.seat(rec), read each time the card opens → null (as the kit places it) or
   *   ring   [x0, y0, x1, y1]: the frame, where the kit's circle would run into a neighbour
   *   l | r | cx, t | b: the plate's left or right edge or its middle; its top or its foot (left out: as placed)
   *   stem   the x at which a plumb stem joins the plate to the frame; or its two ends; false: none; without it, the shortest one
   *   also   [x, y, r]: a second ring, round the same thing where it is drawn large
   */
  function seatCard(rec) {
    const s = rec?.seat?.(rec), layer = s && E?.root.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate');
    if (!plate) return;
    const num = (n, ...ks) => ks.map((k) => Number(n.getAttribute(k))), frame = layer.firstElementChild, line = { fill: 'none', stroke: INK.type, 'stroke-width': 1.5 };
    let box = s.ring, circle = null;
    if (box) { frame.remove(); layer.insertBefore(el('rect', { x: fx(box[0]), y: fx(box[1]), width: fx(box[2] - box[0]), height: fx(box[3] - box[1]), rx: 6, ...line }), plate); }
    else if (frame.tagName === 'circle') { circle = num(frame, 'cx', 'cy', 'r'); const [x, y, r] = circle; box = [x - r, y - r, x + r, y + r]; }
    else { const [x, y, w, h] = num(frame, 'x', 'y', 'width', 'height'); box = [x, y, x + w, y + h]; }
    if (s.also) { const [cx, cy, r] = s.also; layer.insertBefore(el('circle', { cx, cy, r, ...line }), plate); }
    const [x0, y0, w, h] = num(plate, 'x', 'y', 'width', 'height'), X = s.l ?? (s.r != null ? s.r - w : s.cx != null ? s.cx - w / 2 : x0), Y = s.t ?? (s.b != null ? s.b - h : y0);
    plate.setAttribute('x', fx(X)); plate.setAttribute('y', fx(Y));
    const words = layer.querySelector(':scope > g');
    words.setAttribute('transform', `translate(${fx(X - x0)},${fx(Y - y0)}) ${words.getAttribute('transform') || ''}`);
    layer.querySelector(':scope > .fk-lead')?.remove();
    if (s.stem === false) return;
    const mx = (box[0] + box[2]) / 2, my = (box[1] + box[3]) / 2, p = [clamp(mx, X, X + w), clamp(my, Y, Y + h)];
    const to = circle ? polar(mx, my, circle[2], Math.atan2(p[1] - my, p[0] - mx) / F.D2R) : [clamp(p[0], box[0], box[2]), clamp(p[1], box[1], box[3])];
    const stem = Array.isArray(s.stem) ? s.stem : s.stem ? [[s.stem, Y > my ? Y : Y + h], [s.stem, Y > my ? box[3] : box[1]]] : [p, to];
    el('path', { d: F.polyD(stem), class: 'fk-lead' }, layer);
  }
  /** an entity's box (the namer has just measured it), m wider all round */
  const boxOf = ({ rb }, m) => [rb.x0 - m, rb.y0 - m, rb.x1 + m, rb.y1 + m];
  /** the value for this layout: of desktop, tablet, phone */
  const per3 = (d, t, c) => (G.compact ? c : G.name === 'tablet' ? t : d);
  const bText = F.tone('bCell').text;

  // ================================================================ time, from the state
  function time(s = S) {
    const st = ST[s.step], day = lerp(st.d[0], st.d[1], DAY_EASE(s.p));
    const D = [st.ex === 0 ? day : 30, st.ex === 1 ? day : st.ex > 1 ? 5 : -1, st.ex === 2 ? day : -1];
    // how much of each exposure's crowd is on: an earlier one fades out as the next begins
    const W = [st.ex === 0 ? 1 : st.ex === 1 ? 1 - s.q : 0, st.ex === 1 ? 1 : st.ex === 2 ? 1 - s.q : 0, st.ex === 2 ? 1 : 0];
    return { ex: st.ex, day, D, W, q: s.q, step: s.step };
  }
  /** a follicle of virus A's (or B's), how far it has swollen: k toward a grown clone's (0 at rest), m of that back
   *  toward its memory cells' (1: all the way), on how much of the ground its clone stands on shows */
  function swelling(T, A) {
    if (!A) return { k: T.ex === 2 ? ramp(T.D[2], 2.9, 6.6) : 0, m: 0, on: T.ex === 2 ? ramp(T.D[2], 5, 7.4) : 0 };
    if (T.ex === 0) { const m = ramp(T.D[0], 22, 30); return { k: ramp(T.D[0], 2.9, 6.6), m, on: ramp(T.D[0], 5, 7.4) * (1 - m) }; }
    const m = T.ex === 1 ? 1 - ramp(T.D[1], 0.4, 2.4) : sm(T.q);
    return { k: 1, m, on: 1 - m };
  }

  // ================================================================ the model (one per layout)
  /** a clone that grows by division from (x, y) into its places (slots): every cell persists and each division adds one
   *  daughter beside its parent (k ≥ 1 is born in generation floor(log2 k) + 1, of parent k − 2^(g−1)) */
  function growClone({ x, y, gen0, gap, seed, roots = null, slots }) {
    const R = rng(seed);
    const nRoot = roots ? roots.length : 1, n = slots.length + (roots ? 0 : 1);
    const cells = [];
    const free = new Set(slots.map((_, i) => i));
    const take = (near) => {
      let best = -1, bd = Infinity;
      for (const i of free) { const d = Math.hypot(slots[i][0] - near[0], slots[i][1] - near[1]); if (d < bd) { bd = d; best = i; } }
      free.delete(best);
      return slots[best];
    };
    for (let k = 0; k < n; k++) {
      let parent = null, gen = 0;
      if (roots) {
        // a second response: the roots (memory cells) divide first, then everyone
        const lv = Math.floor(Math.log2(Math.floor(k / nRoot) + 1)) + 1, s0 = nRoot * (2 ** (lv - 1) - 1), j = k - s0;
        parent = j < nRoot ? { pos: roots[j], born: -1e9 } : cells[j - nRoot];
        gen = lv;
      } else if (k > 0) {
        gen = Math.floor(Math.log2(k)) + 1;
        parent = cells[k - 2 ** (gen - 1)];
      }
      // the last round drawn straggles past the step's end (day 8), so cells are still dividing when it stops; none
      // is then on its way, over its neighbours
      const last = !roots && gen === Math.floor(Math.log2(Math.max(1, n - 1))) + 1;
      const late = R();
      let born = k === 0 && !roots ? gen0 - 0.1 : gen0 + (gen - 1) * gap + gap * (last ? 1.25 * late ** 2.2 : 0.45 * late);
      if (last && born > 8 - MOVE && born <= 8) born = 8 - MOVE;
      const pos = k === 0 && !roots ? [x, y] : take(parent ? parent.pos : [x, y]);
      const c = { k, gen, born, pos, parent, kids: [], h: R(), dir: 0 };
      if (parent && parent.kids) parent.kids.push(c);
      if (parent) c.dir = Math.atan2(pos[1] - parent.pos[1], pos[0] - parent.pos[0]) * 180 / Math.PI;
      cells.push(c);
    }
    // a daughter that comes to stand beside its parent: the parent is seen to divide, over both their places
    const pitch = 2 * G.rF + G.gap, off = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1]);
    for (const c of cells) if (c.parent) c.near = off(c, c.parent) < 1.45 * pitch;
    // of the cells yet to come when the step ends, DIVIDING are caught in division, at the clone's edge and apart, each from
    // the cell next to it; the others come once those have parted
    const late = roots ? [] : cells.filter((c) => c.born > 8);
    if (late.length) {
      const mid = { pos: [0, 1].map((i) => cells.reduce((q, c) => q + c.pos[i], 0) / n) }, last = cells.filter((c) => c.gen === cells[n - 1].gen).sort((a, b) => off(b, mid) - off(a, mid)), pick = [];
      const mother = (c) => cells.filter((p) => p.k > 0 && p !== c && p.born < 7.4 && off(p, c) < 1.25 * pitch).sort((a, b) => off(a, c) - off(b, c))[0];
      for (const c of last) {
        if (pick.length === Math.min(DIVIDING, late.length)) break;
        const p = pick.every((q) => off(q, c) > 5 * pitch) && mother(c);
        if (!p) continue;
        c.parent.kids.splice(c.parent.kids.indexOf(c), 1);
        Object.assign(c, { parent: p, near: true, dir: Math.atan2(c.pos[1] - p.pos[1], c.pos[0] - p.pos[0]) * 180 / Math.PI });
        p.kids.push(c);
        pick.push(c);
      }
      const rest = last.filter((c) => !pick.includes(c)).slice(0, late.length - pick.length), chosen = [...pick, ...rest], early = chosen.filter((c) => !late.includes(c)).map((c) => c.born);
      for (const c of late) if (!chosen.includes(c)) c.born = early.pop();
      pick.forEach((c, i) => { c.born = 8.02 + 0.025 * i; });
      rest.forEach((c, i) => { c.born = 8.04 + PINCH + 0.06 * i; });
    }
    return cells;
  }

  /**
   * The model's resting cells as step 1 shows them; what grows, and where the resting cells go then, is worked out in
   * parts as the steps that show it are drawn (late.at): step 2 needs the places round a clone, for its last hours
   */
  function buildModel(e) {
    const { F: fols } = e;
    const M = e.model = { divs: [], naive: [], famA: [], memA: [], plA: [], famA2: [], memA2: [], famB: [], agents: [] };
    const homeA = G.famF.map((i) => fols[i]), homeB = G.famB.map((i) => fols[i]);
    const inDisc = (x0, y0, r) => (x, y) => { if (r > 0 && (x - x0) ** 2 + (y - y0) ** 2 < r * r * (1 - 1e-9)) return [x, y]; const d = Math.hypot(x - x0, y - y0); return d > r ? [x0 + ((x - x0) * r) / d, y0 + ((y - y0) * r) / d] : [x, y]; };
    const pitch = 2 * G.rF + G.gap, mr = memRing(G.rM);
    /** n places in a clone's ground, grown against one another from its middle out: loose round the edge, never ruled.
     *  fixed: places taken already, which are among them; holes: what stands there */
    const packed = (f, n, { fixed = [], holes, seed }) => {
      const R = rng(seed), [x0, y0] = f.c, p1 = R() * TAU, p2 = R() * TAU, r0 = G.swell.rc - G.rF;
      const edge = (a) => r0 * (0.985 + 0.02 * Math.sin(2 * a + p1) + 0.02 * Math.sin(3 * a + p2)), m = n - fixed.length;
      const seedAt = (i, N) => { const a = i * 2.399963, d = edge(a) * Math.sqrt((i + 0.5) / N); return [x0 + d * Math.cos(a), y0 + d * Math.sin(a)]; };
      const open = (N) => Array.from({ length: N }, (_, i) => seedAt(i, N)).filter(([x, y]) => !holes.some((h) => within(x - h[0], y - h[1], h[2] - 1)));
      let N = m; while (open(N).length < m) N += 2;
      const kept = fixed.map((q) => [...q]), free = open(N).slice(0, m).map(([x, y]) => [x + (R() - 0.5) * pitch * 0.7, y + (R() - 0.5) * pitch * 0.7]);
      const press = () => settle([...kept, ...free], { gap: pitch, fixed: kept.length, holes, within: (x, y) => { if ((x - x0) ** 2 + (y - y0) ** 2 < (0.94 * r0) ** 2) return [x, y]; const a = Math.atan2(y - y0, x - x0), d = Math.hypot(x - x0, y - y0), r = edge(a); return d > r ? [x0 + ((x - x0) * r) / d, y0 + ((y - y0) * r) / d] : [x, y]; } });
      press();
      // a cell caught over a hole, held there by the edge, goes where there is most room, and all settle again
      const over = ([x, y], d) => holes.some((h) => within(x - h[0], y - h[1], h[2] - d)), spots = Array.from({ length: 220 }, (_, i) => seedAt(i, 220)).filter((p) => !over(p, 0));
      for (let k = 0; k < 4; k++) {
        const caught = free.filter((q) => over(q, 1.2));
        for (const q of caught) {
          const room = (p) => Math.min(...[...kept, ...free].map((o) => (o === q ? Infinity : (o[0] - p[0]) ** 2 + (o[1] - p[1]) ** 2)));
          [q[0], q[1]] = spots.map((p) => [room(p), p]).reduce((a, b) => (b[0] > a[0] ? b : a))[1];
        }
        if (!caught.length) break;
        press();
      }
      return free;
    };
    // the memory cells' places, chosen first: the founder's own, five more after the first response, three after the
    // second, strewn over the ground the follicle keeps when the clone has gone, their rings and receptors apart
    // (beyond: the ground of bacterium B's clones, which none of them may reach into)
    const keyOut = G.rM + 1.5 + 2.4 * G.rKm, keyR = 2.1 * G.rKm, beyond = homeB.map((f) => [...f.c, G.swell.rc]);
    const memOf = (f, j) => {
      const at0 = f.founder, r = G.mem.r - mr, gap = 2 * mr + 0.3 * G.rM;
      const ground = inDisc(f.m[0], f.m[1], r), core = inDisc(f.c[0], f.c[1], G.swell.rc + 3.2 - mr);     // (inside the lens's ring round the clone too)
      const seats = e.clearF[`A${j}`];
      const strewn = (t) => {
        const R = rng(37 + 5 * j + 97 * t), pts = [[...at0], ...Array.from({ length: MEM + MEM2 - 1 }, (_, i) => polar(f.m[0], f.m[1], r * (i < 2 ? 0.5 : 0.95), 40 * j + 137.5 * i + R() * 30))];
        settle(pts, { gap, fixed: 1, holes: [...beyond.map(([x, y, q]) => [x, y, q + mr + 1]), ...seats], within: (x, y) => core(...ground(x, y)), rounds: 200 });
        return { R, pts, room: Math.min(...pts.flatMap((a, i) => pts.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))) };
      };
      // (strewn anew where two of the cells came to rest one against the other, as they can on the phone)
      let best = strewn(0);
      for (let t = 1; t < 12 && best.room < 2.3 * G.rM; t++) { const q = strewn(t); if (q.room > best.room + 1) best = q; }
      const { R, pts } = best;
      // the first clone's cells stand on the first five: a place still under one of the founder's receptors comes last, and
      // of clone tell's the one nearest to its label's leader first
      const [tj, tx, ty] = G.tell, late = ([x, y]) => (seats.some((h) => within(x - h[0], y - h[1], h[2] - 1.2)) ? 1e6 : 0), near = ([x, y]) => Math.hypot(x - tx, y - ty);
      const rest = pts.slice(1).sort((p, q) => late(p) - late(q));
      if (j === tj) { const q = rest.filter((p) => !late(p)).reduce((p, o) => (near(o) < near(p) ? o : p)); rest.splice(rest.indexOf(q), 1); rest.unshift(q); }
      pts.splice(1, Infinity, ...rest);
      // each receptor turned its own way, up to the right where there is room, clear of the cells beside it and of the
      // leader that comes down to the one "Memory cells" names
      const told = j === tj ? pts.slice(0, MEM).reduce((a, b) => (near(b) < near(a) ? b : a)) : null;
      const offLeader = (x, y) => { if (!told) return Infinity; const dx = tx - told[0], dy = ty - told[1], t = clamp(((x - told[0]) * dx + (y - told[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(told[0] + t * dx - x, told[1] + t * dy - y) - keyR - 1.5; };
      const keys = [], turns = pts.map(() => -48 + (R() - 0.5) * 44);
      pts.forEach((q, i) => {
        const free = (deg) => { const [x, y] = polar(q[0], q[1], keyOut, deg); return Math.min(offLeader(x, y), ...pts.map((o, k) => (k === i ? Infinity : Math.hypot(o[0] - x, o[1] - y) - mr - keyR)), ...keys.map((o) => Math.hypot(o[0] - x, o[1] - y) - 2 * keyR), ...beyond.map((o) => Math.hypot(o[0] - x, o[1] - y) - o[2] - keyR)); };
        const all = Array.from({ length: 24 }, (_, k) => turns[i] + 15 * Math.ceil(k / 2) * (k % 2 ? 1 : -1)), deg = all.find((a) => free(a) >= 1) ?? all.reduce((a, b) => (free(b) > free(a) ? b : a));
        q.push(deg);
        keys.push(polar(q[0], q[1], keyOut, deg));
      });
      return pts;
    };
    const mems = [];
    homeA.forEach((f, j) => late.at(1, () => { mems[j] = memOf(f, j); }));
    // ("Memory cells" points at the one of clone tell's that its leader reaches first; the resting cells leave the leader a lane)
    late.at(1, () => {
      const [j, x, y] = G.tell, q = mems[j].slice(0, MEM).reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));
      e.tell = polar(q[0], q[1], mr - 1, Math.atan2(y - q[1], x - q[0]) / F.D2R);
      const L = Math.hypot(x - e.tell[0], y - e.tell[1]);
      e.told = { j, lane: Array.from({ length: Math.ceil(L / G.rN) }, (_, i) => [lerp(e.tell[0], x, (i * G.rN) / L), lerp(e.tell[1], y, (i * G.rN) / L), G.rN + LANE]) };
    });
    const memHoles = (list, m) => list.flatMap(([x, y, deg]) => [[x, y, mr + m], [...polar(x, y, keyOut, deg), keyR + m - 0.4]]);
    // resting B cells in the follicles, the five founders among them: strewn at rest; pushed to the rim, on the
    // capsule's side, by a clone; round the memory cells when it has gone
    // (beside: what stands in virus A's follicles while bacterium B's swell next to them)
    const { naive, agents: ag } = M, beside = [];
    const per = (i) => Math.floor(G.nNaive / fols.length) + (i < G.nNaive % fols.length ? 1 : 0);
    fols.forEach((f, i) => {
      const j = G.famF.indexOf(i), b = G.famB.indexOf(i), id = j >= 0 ? `A${j}` : `B${b}`, R = rng(11 + 7 * i), n = per(i) - 1, at = naive.length + 1;   // (the numbers of R are drawn in the order its cells are placed)
      const inside = (r) => { const disc = inDisc(...r); return (x, y) => { let q = disc(x, y); for (let k = 0; k < 14 && !e.inNode(q[0], q[1], G.rN + LINE); k++) q = [q[0] + (f.x - q[0]) * 0.09, q[1] + (f.y - q[1]) * 0.09]; return q; }; };
      const strew = (r, m, o) => settle([...(o.fixed || []), ...Array.from({ length: m }, () => { const a = R() * TAU, d = Math.sqrt(R()) * r[2]; return [r[0] + d * Math.cos(a), r[1] + d * Math.sin(a)]; })], { rounds: 160, ...o, fixed: (o.fixed || []).length, within: inside(r) });
      const off = G.rN + LANE, at0 = [f.x, f.y, f.r - G.rN - 1], loose = { gap: 3.1 * G.rN, fixed: [f.founder], off }, rest = strew(at0, n, { ...loose, lanes: e.lanes.rest }).slice(1);
      // (where the lens looks first at the whole follicle, its cells leave a lane for that ring, and shift as it closes on the selected cell)
      const first = G.look && i === G.famF[G.src] ? strew(at0, n, { ...loose, lanes: e.lanes.first }).slice(1) : null, m0 = first && paired(rest, first);
      naive.push({ x: f.founder[0], y: f.founder[1], rest: f.founder, founder: id, A: j >= 0 });
      rest.forEach((q, k) => naive.push({ rest: q, first: first ? first[m0[k]] : q, man: null, mem: null, A: j >= 0, id }));
      late.at(1, () => {
        // (the rim of the swollen follicle, outside the clone's ring)
        // (and off the plasma cells that stand at its foot)
        const told = j === e.told.j ? e.told.lane : [], [fx0, fy0, fR] = f.full, R0 = fR - G.rN - 1.4, inner = [[...f.c, G.swell.rc + 4 + off], ...(b >= 0 ? beside : [...G.plasma.map(([dx, dy]) => [e.medulla[0] + dx, e.medulla[1] + dy, 1.2 * G.rP + G.rN + 1]), ...told])];
        const rim = Array.from({ length: n }, (_, k) => polar(fx0, fy0, R0 - (k % 3 === 2 ? 2.1 * G.rN : 0), f.deg + ((k + 0.5) / n - 0.5) * 236 + (R() - 0.5) * 6));
        const man = settle(rim, { gap: 2 * G.rN + 0.7, holes: inner, lanes: e.lanes.full, off, within: inDisc(fx0, fy0, R0), rounds: 160 });
        const mem = j >= 0 ? strew(f.kept, n, { gap: 2 * G.rN + 1.2, holes: [...memHoles(mems[j], G.rN + LINE + 0.8), ...told], lanes: e.lanes.mem, off }) : null;
        if (mem) beside.push(...memHoles(mems[j], G.rN + 0.8), ...mem.map((q) => [q[0], q[1], 2 * G.rN + 0.7]));
        const m1 = paired(rest, man), m2 = mem && paired(rest.map((_, k) => man[m1[k]]), mem);
        // (a small follicle has no room for them all: one that would overlap is let go while it is so full)
        const crowded = (list, q, holes) => list.some((o) => o !== q && list.indexOf(o) < list.indexOf(q) && within(o[0] - q[0], o[1] - q[1], 1.85 * G.rN)) || holes.some((h) => within(h[0] - q[0], h[1] - q[1], h[2] - 0.8));
        const lost = [new Set(man.filter((q) => crowded(man, q, inner))), new Set(mem ? mem.filter((q) => crowded(mem, q, [...memHoles(mems[j], G.rN), ...told])) : [])];
        rest.forEach((_, k) => { const q = man[m1[k]], m = mem && mem[m2[k]]; Object.assign(naive[at + k], { man: q, mem: m, noMan: lost[0].has(q), noMem: lost[1].has(m) }); });
      });
    });
    const under = (A) => { for (const a of naive) if (!a.founder && a.A === A && e.footprint[a.id].some(([x, y, r]) => within(a.rest[0] - x, a.rest[1] - y, r + G.rN + 1))) a.under = a.id; };
    late.at(1, () => under(true));
    late.at(6, () => under(false));
    // the agents the crowd draws (in drawing order: the follicles' swelling, the resting cells, then the clones; cells in
    // division last, over their neighbours, by glyphs of their own)
    ag.push(...['swell', 'centre'].flatMap((kind) => fols.map((f, i) => ({ kind, v: i, e: 2, x: 0, y: 0, scale: SMALL, f, A: G.famF.includes(i) }))));
    for (const a of naive) ag.push(a.agent = { kind: 'naive', x: a.rest[0], y: a.rest[1], e: 1, v: (ag.length * 3) % 5, alpha: 1, src: a, founder: a.founder });
    const add = (cells, ex, j) => ag.splice(ag.length - M.divs.length, 0, ...cells.map((c) => (c.agent = { kind: 'fam', x: c.pos[0], y: c.pos[1], e: 2, v: Math.floor(c.h * 5), alpha: 0, hidden: true, cell: c, ex, j, dir: 0 })));
    late.at(2, () => { M.divs = Array.from({ length: 160 }, () => ({ kind: 'div', x: 0, y: 0, e: 2, v: 0, dir: 0, alpha: 0, scale: 1, hidden: true })); ag.push(...M.divs); });
    // first time: three clones from the A founders, a cell on each place its six memory cells will keep
    const founderHoles = (id) => e.clearF[id];
    homeA.forEach((f, j) => late.at(2, () => {
      const sites = mems[j].slice(1, MEM), slots = [...sites, ...packed(f, G.fam - 1, { fixed: sites.map((q) => [q[0], q[1]]), holes: founderHoles(`A${j}`), seed: 103 + j * 7 })];
      M.famA[j] = growClone({ x: f.founder[0], y: f.founder[1], gen0: GEN0, gap: GAP, seed: 3 + j * 7, slots });
      add(M.famA[j], 0, j);
    }));
    // fates: memory (the founder and the five cells on its clone's chosen places), plasma cells (two nearest the
    // medulla), and apoptosis for the rest (contraction from day 10, most of it days 14–25)
    late.at(2, () => {
      const famA = M.famA;
      M.memA = famA.map((cells, j) => {
        const first = mems[j].slice(1, MEM), pick = [cells[0], ...cells.filter((c) => first.includes(c.pos))];
        pick.forEach((c, i) => { c.memAt = 16 + j * 1.6 + i * 1.1; c.turn = i ? c.pos[2] : mems[j][0][2]; });
        return pick;
      });
      // (in the order of G.plasma, whose third is the one magnified: a cell of clone PLASMA)
      M.plA = famA.map((cells) => {
        const m = e.medulla;
        return cells.filter((c) => c.memAt == null && c.k > 2).sort((a, b) => Math.hypot(a.pos[0] - m[0], a.pos[1] - m[1]) - Math.hypot(b.pos[0] - m[0], b.pos[1] - m[1])).slice(0, 2);
      });
      M.plA.flat().forEach((c, i) => { c.plasmaAt = 9.2 + i * 0.35; c.endAt = PL_END(i); });
      for (const cells of famA) for (const c of cells) if (c.memAt == null) c.dieAt = 10 + 15 * Math.sqrt(c.h * 0.96 + 0.04);
    });
    // second time: each clone regrows from its six memory cells, round them
    homeA.forEach((f, j) => late.at(5, () => {
      const old = mems[j].slice(0, MEM), sites = mems[j].slice(MEM), slots = [...sites, ...packed(f, G.fam2, { fixed: sites.map((q) => [q[0], q[1]]), holes: memHoles(old, G.rF + 0.8), seed: 141 + j * 5 })];
      const cells = M.famA2[j] = growClone({ x: f.founder[0], y: f.founder[1], gen0: GEN0_2, gap: GAP_2, seed: 41 + j * 5, roots: old, slots });
      // the memory each clone adds after the second response
      const pick = M.memA2[j] = cells.filter((c) => sites.includes(c.pos));
      for (const c of pick) c.turn = c.pos[2];
      add(cells, 1, j);
    }));
    // pathogen B: two clones, in follicles of their own
    homeB.forEach((f, j) => late.at(6, () => {
      M.famB[j] = growClone({ x: f.founder[0], y: f.founder[1], gen0: GEN0, gap: GAP, seed: 71 + j * 3, slots: packed(f, G.famNew - 1, { holes: founderHoles(`B${j}`), seed: 171 + j * 3 }) });
      add(M.famB[j], 2, j);
    }));
  }

  /** a clone cell's place and look on its exposure's day d → false while it is not there */
  function cellState(c, d, out) {
    if (d < c.born) return false;
    let x = c.pos[0], y = c.pos[1];
    const par = c.parent;
    if (par) {
      // born touching its parent, it moves on to its own place
      const from = par.pos, dx = c.pos[0] - from[0], dy = c.pos[1] - from[1], k = lerp(Math.min(1, 2 * (G.rF + LINE) / (Math.hypot(dx, dy) || 1)), 1, sm((d - c.born) / MOVE));
      x = from[0] + dx * k; y = from[1] + dy * k;
    }
    out.x = x; out.y = y; out.kind = 'fam'; out.dir = 0; out.alpha = 1; out.e = 2;
    // dividing: the parent grows long toward the daughter about to appear, until the two halves stand where the two will
    for (const kid of c.kids) if (kid.near && d >= kid.born - PINCH && d < kid.born) {
      const k = sm((d - kid.born + PINCH) / (0.5 * PINCH)), D = Math.hypot(kid.pos[0] - c.pos[0], kid.pos[1] - c.pos[1]) || 1, h = (0.5 * k * Math.min(D, 2 * (G.rF + LINE))) / D;
      out.kind = 'div'; out.dir = kid.dir; out.scale = lerp(DIV_0, 1, k);
      out.x += (kid.pos[0] - c.pos[0]) * h; out.y += (kid.pos[1] - c.pos[1]) * h;
      break;
    }
    if (c.dieAt != null && d >= c.dieAt) {
      // apoptosis: the cell shrinks to a faint body, which macrophages then clear (all gone by day 30)
      if (d >= c.dieAt + CLEAR[1]) return false;
      out.kind = 'dead';
      const k = (d - c.dieAt) / 2.5;
      out.alpha = lerp(1, 0.55, clamp(k, 0, 1)) * (1 - ramp(d, c.dieAt + CLEAR[0], c.dieAt + CLEAR[1]));
      out.e = lerp(1, 0, clamp(k * 2, 0, 1));
    }
    return true;
  }

  // ================================================================ render: a pure function of S
  function render() {
    if (!E) return;
    const T = time();
    const M = E.model;
    const out = { x: 0, y: 0, kind: 'fam', dir: 0, alpha: 1, e: 2 };
    // the follicles: each swells round its clone, about its resting middle, and shrinks round its memory cells
    const sw = { true: swelling(T, true), false: swelling(T, false) };
    for (const ag of M.agents) {
      if (!ag.f) break;
      const { k, m, on } = sw[ag.A], s = lerp(lerp(SMALL, 1, k), G.swell.mem, m);
      ag.scale = s; ag.x = ag.f.x; ag.y = ag.f.y - SWELL_OFF * s;
      ag.alpha = ag.kind === 'centre' ? on : 1;
      ag.hidden = s < SMALL + 0.01;
    }
    // naive cells: the subject before the infection, then context; they step back while a clone is the subject, and
    // aside, to their follicle's rim, as it grows
    const eN = T.step === 0 ? 1.5 : T.step === 1 ? lerp(1.5, 1, ramp(T.day, 0.2, 1.4)) : T.step === 2 ? lerp(1, 0.55, ramp(T.day, 3.4, 5)) : 0.55;
    for (const a of M.naive) {
      const ag = a.agent;
      ag.e = eN;
      ag.hidden = false;
      ag.alpha = 1;
      if (a.founder) {
        const j = +a.founder[1];
        ag.hidden = a.A ? T.ex > 0 || T.D[0] >= SEL[j] : T.ex === 2 && T.D[2] >= SEL_B[j];
        continue;
      }
      const { k, m } = sw[a.A];
      const k0 = T.step === 0 ? 0 : T.step === 1 ? ramp(T.day, 0.1, 1.2) : 1;
      ag.x = lerp(a.first[0], a.rest[0], k0); ag.y = lerp(a.first[1], a.rest[1], k0);
      if (a.man) { ag.x = lerp(ag.x, a.man[0], k); ag.y = lerp(ag.y, a.man[1], k); }   // (not worked out while step 1 shows: k is 0)
      if (a.noMan) ag.alpha *= 1 - k * (1 - m);
      if (a.noMem) ag.alpha *= 1 - m;
      if (a.mem && m > 0) { ag.x = lerp(ag.x, a.mem[0], m); ag.y = lerp(ag.y, a.mem[1], m); }
      if (a.under) {
        // a neighbour under a founder, its helper or its piece steps aside while they are drawn
        const j = +a.under[1], d = T.D[a.A ? 0 : 2];
        if (T.ex === (a.A ? 0 : 2) && d >= (a.A ? SEL : SEL_B)[j]) { ag.alpha *= ramp(d, GEN0 + 0.7, GEN0 + 1.6); }
      }
      ag.hidden = ag.alpha < 0.02;
    }
    let nFit = 0, nDiv = 0;
    const grid = new Map(), cs = 2 * G.rF + 2, keyOf = (x, y) => Math.floor(x / cs) * 4096 + Math.floor(y / cs);
    for (const ag of M.agents) {
      if (!ag.cell) continue;
      const c = ag.cell, d = T.D[ag.ex], w = T.W[ag.ex];
      const isMem = ag.ex === 0 && c.memAt != null, isPl = ag.ex === 0 && c.plasmaAt != null;
      let on = w > 0.004 && d >= 0 && cellState(c, d, out);
      // the founder is drawn in SVG while it is selected; memory and plasma cells leave the crowd for SVG
      if (on && ag.ex !== 1 && c.k === 0 && d < GEN0) on = false;
      if (on && isMem && d >= c.memAt) on = false;
      if (on && isPl && d >= c.plasmaAt) on = false;
      if (on && ag.ex === 1 && T.ex === 2 && c.turn != null) on = false;
      if (!on) { ag.hidden = true; ag.alpha = 0; continue; }
      ag.hidden = false;
      ag.kind = out.kind; ag.x = out.x; ag.y = out.y; ag.dir = out.dir;
      ag.alpha = out.alpha * w;
      // the first clones step back a little while their plasma cells are the subject (step 4 on), and the second
      // ones beside the memory cells they come from
      ag.e = ag.ex === 0 && out.kind !== 'dead' ? (T.step === 3 ? lerp(2, 1.8, ramp(S.p, 0.05, 0.35)) : T.step >= 4 ? 1.8 : 2) : ag.ex === 1 && out.kind !== 'dead' ? 1.75 : out.e;
      if (out.kind === 'div' && nDiv < M.divs.length) { Object.assign(M.divs[nDiv++], { x: ag.x, y: ag.y, dir: ag.dir, e: ag.e, alpha: ag.alpha, scale: out.scale, hidden: false }); ag.hidden = true; }
      if (out.kind !== 'dead' && ag.ex === T.ex) nFit++;
      if (ag.alpha > 0.3 && out.kind !== 'dead') { const k = keyOf(ag.x, ag.y); (grid.get(k) || grid.set(k, []).get(k)).push(ag); }
    }
    for (let i = nDiv; i < M.divs.length; i++) M.divs[i].hidden = true;
    // a growing clone, or a memory cell, covers the resting cells still on their way out of its ground
    for (const m of E.mem) m.on = T.ex > 0 || T.D[0] >= m.c.memAt;
    for (const m of E.mem2) m.on = T.ex === 2;
    const memOn = [...E.mem, ...E.mem2].filter((m) => m.on), mr = memRing(G.rM);
    for (const a of M.naive) {
      if (a.founder || a.agent.hidden) continue;
      const { x, y } = a.agent, i0 = Math.floor(x / cs), j0 = Math.floor(y / cs);
      let hit = false;
      for (let i = i0 - 1; i <= i0 + 1 && !hit; i++) for (let j = j0 - 1; j <= j0 + 1 && !hit; j++) {
        for (const ag of grid.get(i * 4096 + j) || []) if (within(ag.x - x, ag.y - y, G.rF + G.rN - 0.4)) { hit = true; break; }
      }
      if (!hit) for (const m of memOn) if (within(m.c.pos[0] - x, m.c.pos[1] - y, mr + G.rN - 0.6) || within(m.key[0] - x, m.key[1] - y, 2 * G.rKm + G.rN - 0.6)) { hit = true; break; }
      a.agent.hidden = hit;
    }
    // what the card counts: the drawn cells whose receptor fits the pathogen of this exposure
    if (T.ex === 0) {
      const d = T.D[0];
      nFit += M.memA.flat().filter((c) => d >= c.memAt).length + M.plA.flat().filter((c) => d >= c.plasmaAt && d < c.endAt).length;
      if (d < GEN0) nFit = 3;
    } else if (T.ex === 1) nFit += 18 + (T.D[1] >= 2.6 ? 6 : 0);
    else if (T.D[2] < GEN0) nFit = 2;
    if (E.count[T.ex] && E.countShown[T.ex] !== nFit) { E.countShown[T.ex] = nFit; E.count[T.ex].textContent = String(nFit); }
    // clock: never backward within an exposure; a step that has not begun (Back lands on its first instant) still
    // shows the end of the one before
    const still = S.p === 0 && (S.step === 1 || (S.step > 0 && S.q === 0)), i = still ? S.step - 1 : S.step, dd = still ? ST[i].d[1] : Math.floor(T.day + 1e-6);
    const clk = i === 0 ? 'Before infection' : ST[i].ex === 0 ? `Day ${dd}` : ST[i].ex === 1 ? `Months later · Day ${dd}` : `Pathogen B · Day ${dd}`;
    E.clock.set(clk);
    // charts: the measured count up to the clock's day (first exposure), the illustrative windows' playheads (later)
    if (E.meas) E.meas.set(T.ex === 0 ? T.D[0] : 30);
    if (E.ill) {
      for (const set of E.ill.sets) set.forEach((w, k) => {
        const d = k === 0 ? 30 : T.D[k] < 0 ? 0 : T.D[k];
        w.cursor.set(d);
        w.clip.setAttribute('width', fx(Math.max(0, w.X(d) - w.x0 + 2)));
      });
    }
    cr?.draw();
  }
  // while the stepper primes its timeline (every step rendered to its end and back to its start) the
  // drawing would be redone at every step and none of it seen: S is kept and drawn once after (prime())
  let priming = false, primed = false;
  const put = (o) => { Object.assign(S, o); if (priming) primed = true; else render(); };
  const prime = (build) => { priming = true; try { build(); } finally { priming = false; } if (primed) { primed = false; render(); } };

  /** a step's tweens join the timeline (late.js) under what is drawn, which stays */
  const steady = (join) => prime(() => { const was = { ...S }; join(); Object.assign(S, was); });

  // ================================================================ drawing
  // The figure mounts with what step 1 shows; what a later step brings is drawn after that (late.at, steps from 0), in
  // places made for it here where it lies under or among what is there. A yield is a turn for the page while it mounts.
  function* draw(root, L) {
    names.hide();
    G = geom(L.name);
    late.begin(root);
    const e = { L, root, clearF: {}, footprint: {}, lanes: { first: [], rest: [], full: [], mem: [] }, count: [], countShown: [], lab: {}, cards: [], mem: [], mem2: [] };
    E = e;
    // the node's geometry (drawn on the crowd's canvas, under the cells)
    e.info = F.lymphNode(g(null), G.node);
    // a cell whose outline reaches r from (x, y) lies inside the capsule (the bean, its dent at the hilum included) and
    // keeps CAP clear of the sinus
    e.inNode = nodeTest(e.info);
    e.hil = e.info.hilum;
    e.medulla = [e.info.medulla.x, e.info.medulla.y, e.info.medulla.r];
    e.F = e.info.follicles.map((f, i) => follicle(e, f, FOLLICLES[i]));
    // the founders: each a little inward of its follicle's middle, where its clone will grow
    e.founders = {};
    G.famF.forEach((fi, j) => { e.founders[`A${j}`] = e.F[fi].founder; });
    G.famB.forEach((fi, j) => { e.founders[`B${j}`] = e.F[fi].founder; });
    // layers
    e.hits = g(root, { class: 'cs-hits' });
    e.art = g(root, { class: 'cs-art' });
    e.src = g(root, { class: 'cs-srcs' });
    e.magG = g(root, { class: 'cs-mag' });
    e.cardG = g(root, { class: 'cs-card' });
    e.chartG = g(root, { class: 'cs-chart' });
    e.labs = g(root, { class: 'cs-labs' });
    e.magLabs = g(e.labs, { class: 'cs-maglabs' });
    e.hud = g(root, { class: 'cs-hud' });
    // the clock (a readout: it stays while a name card is open)
    e.clock = F.clock(e.hud, { x: G.clock[0], y: G.clock[1], value: 'Before infection' });
    // its name target: a fixed box, so the hit area does not follow the text as it changes
    const ch = el('rect', { x: G.clock[0] - 4, y: G.clock[1] - 20, width: G.compact ? 150 : 190, height: 28, fill: 'transparent' }, e.hud);
    names.add(ch, nm('clock', INK.type, { pad: 0 }));
    yield;
    drawPlace(e);
    drawSources(e);
    drawField(e);
    drawCard(e);
    yield;
    yield* drawMagnifier(e);
    yield;
    drawCharts(e);
    drawSizes(e);
    yield;
    e.lanes.rest.push({ seg: [e.matchAt()[0], G.node.cy - G.node.ry, ...e.matchAt()], more: 2.5 });
    // the crowd: placed clear of the lens's rings and lines and of what stands in the follicles
    buildModel(e);
    yield;
    drawFieldLabels(e);
    drawMemory(e);
    drawClones(e);
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, {
        names,
        ground: nodeGround,
        kinds: {
          swell: { draw: swell, seeds: FOLLICLES.map((_, i) => i), emph: ['subject'] },
          centre: { draw: centre, seeds: FOLLICLES.map((_, i) => i), emph: ['subject'] },
          naive: { draw: sized, opts: { r: G.rN, bcr: false }, variants: 5, name: NAMES.naive[0], gloss: NAMES.naive[1], fill: bText },
          fam: { draw: sized, opts: { r: G.rF, bcr: false, lw: 1 }, variants: 5, emph: ['faint', 'context', 'subject'] },
          div: { draw: F.bCell, opts: { r: G.rF * DIV_R, state: 'dividing', lw: 1 }, dirs: 16, dirKey: 'ang', emph: ['context', 'subject'] },
          dead: { draw: F.apoptoticBody, opts: { r: G.rF * 0.8, entity: 'bCell', lw: 1 }, variants: 2, emph: ['faint', 'context'] },
        },
      });
      crLay = L.name;
      yield;
    }
    cr.layout(root, L, e.model.agents);
    scene.length = 0;
    scene.push(cr.canvas, root);
    render();
  }
  const hidden = (n) => { F.setAlpha(n, 0); return n; };
  const ws = (list) => list.map((q) => q.w);
  /** info.inside(x, y, m), m how far within the capsule a cell of radius r stands (e.inNode), by a map of the small squares that lie
   *  wholly inside: the test itself is along the whole outline, and a placement asks it thousands of times */
  function nodeTest(info) {
    const N = G.node, Q = 4, H = Q * Math.SQRT1_2 + 1e-6, maps = new Map();
    return (x, y, r) => {
      const m = r + info.sinus + CAP;
      if (!(((x - N.cx) / (N.rx - m)) ** 2 + ((y - N.cy) / (N.ry - m)) ** 2 < 1)) return false;
      const map = maps.get(m) || maps.set(m, new Map()).get(m), i = Math.floor(x / Q), j = Math.floor(y / Q), k = i * 4096 + j;
      let whole = map.get(k);
      if (whole === undefined) map.set(k, whole = info.inside((i + 0.5) * Q, (j + 0.5) * Q, m + H));
      return whole || info.inside(x, y, m);
    };
  }

  // ---- a follicle, at rest as the kit draws it, and swollen: pressed inward from the capsule as its clone grows
  /** → { x, y, r, deg (the way to the capsule), full: [x, y, R] (swollen), c (its clone's middle), kept: [x, y, r] (the
   *  ground its resting cells share with the memory cells), m (their middle), founder (where its founder stands) } */
  function follicle(e, f, deg) {
    const N = G.node, { R, off } = G.swell, d0 = Math.hypot(f.x - N.cx, f.y - N.cy), out = [(f.x - N.cx) / d0, (f.y - N.cy) / d0], on = (d) => [N.cx + out[0] * d, N.cy + out[1] * d];
    const turn = Array.from({ length: 36 }, (_, i) => i * 10), clear = (d) => { const [x, y] = on(d); return turn.every((a) => e.info.inside(...polar(x, y, R, a), e.info.sinus + 0.8)); };
    let d1 = d0;
    while (d1 > 0 && !clear(d1)) d1 -= 1;
    const s = G.swell.mem, dc = d1 - off, dm = d0 + (dc - d0) * G.mem.k;
    return { x: f.x, y: f.y, r: f.r, deg: Math.atan2(out[1], out[0]) / F.D2R, full: [...on(d1), R], c: on(dc), kept: [...on(d0 + (d1 - d0) * s * 0.6), Math.max(f.r, R * s) - G.rN - 1.2], m: on(dm), founder: on(Math.max(dc, d0 - G.swell.seat * f.r)) };
  }
  /** a swollen follicle's tint, drawn far below its place so that the crowd's pointer never takes it for a cell: the
   *  crowd scales it about the follicle's resting middle */
  function swell(p, { seed = 0 } = {}) {
    const f = E.F[seed], [x, y, R] = f.full, R1 = F.I.rng(53 + 17 * seed), p1 = R1() * TAU, p2 = R1() * TAU;
    const pts = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU, r = R * (0.985 + 0.02 * Math.sin(2 * a + p1) + 0.015 * Math.sin(3 * a + p2)); return [x - f.x + r * Math.cos(a), y - f.y + SWELL_OFF + r * Math.sin(a)]; });
    el('path', { d: F.I.toD(F.I.spline(pts, true, 0.5), 1), fill: F.groundAt(F.GROUND.follicle, G.node.emph) }, p);
    return { r: 1 };
  }
  /** the ground its clone stands on, a step deeper: where a follicle's cells divide (its germinal centre) */
  function centre(p, { seed = 0 } = {}) {
    const f = E.F[seed];
    el('circle', { cx: fx(f.c[0] - f.x), cy: fx(f.c[1] - f.y + SWELL_OFF), r: G.swell.rc + 1, fill: F.mix(F.groundAt(F.GROUND.follicle, G.node.emph), F.CELL.b.cyt.core, 0.2) }, p);
    return { r: 1 };
  }
  /** the node, and over its T-cell zone the mesh of fine fibres its cells crawl along (the kit's), as far as the
   *  follicles and the medulla */
  function nodeGround(p) {
    const { zone, medulla } = F.lymphNode(p, G.node), N = G.node, x = N.cx - N.rx, y = N.cy - N.ry, w = 2 * N.rx, h = 2 * N.ry;
    let q = p;
    const clip = (d) => { const id = F.uid(E.root, 'net'); q = g(q, { 'clip-path': `url(#${id})` }); el('path', { d, 'clip-rule': 'evenodd' }, el('clipPath', { id }, p)); };
    clip(F.polyD(zone, true));
    for (const f of [...E.F.map((s) => [s.x, s.y, s.r * 1.08]), [medulla.x + medulla.r * 0.4, medulla.y, medulla.r * 1.25]]) clip(`M${x},${y}h${w}v${h}h${-w}Z${F.circleD(...f)}`);
    const Z = G.zone, two = Z.lines ? 1 : 0;
    const [zx, zy] = Z.at;
    clip(`M${x},${y}h${w}v${h}h${-w}Z${F.ellipseD(zx, zy + (two ? 5 : 1), two ? 30 : 58, two ? 20 : 16)}`);
    F.lymphNodeInterior(q, { x, y, w, h, seed: 5 });
  }

  // ---- the place: follicles' name targets, the node's name
  function drawPlace(e) {
    // the T-cell zone and its mesh: its card's ring stands on the mesh beside its name
    const Z = G.zone, late = () => Z.late && stepper?.index === 6, zone = (n, more = {}) => names.add(n, nm('zone', F.tone('lymph').text, more));
    zone(el('path', { d: F.polyD(e.info.zone, true), fill: 'transparent' }, e.hits), { pad: 0, at: () => (late() ? [Z.late[0], Z.late[1] + 28, 9] : [Z.at[0], Z.at[1] - (G.compact ? 30 : 46), G.compact ? 9 : 17]) });
    e.zone = [Z.at, Z.late].filter(Boolean).map(([x, y], i) => {
      const w = g(e.labs);
      if (i) el('path', { d: F.ellipseD(x, y + 5, 30, 20), fill: F.groundAt(F.GROUND.zone, G.node.emph), class: 'fk-ground' }, w);
      (Z.lines || ['T-cell zone']).forEach((q, i) => F.caps(w, x, y + 13 * i, q, { anchor: 'middle', fill: F.tone('lymph').text }));
      zone(w, { pad: 3 });
      return w;
    });
    for (const f of e.F) {
      const c = el('circle', { cx: fx(f.x), cy: fx(f.y), r: fx(f.r), fill: 'transparent' }, e.hits);
      names.add(c, nm('fol', bText, { pad: 0 }));
    }
    F.caps(e.labs, G.caps.x, G.caps.y, 'Lymph node', { fill: F.tone('lymph').text });
  }

  // ---- the field's SVG subjects: pieces, the dendritic cell, founders and their helpers, plasma cells
  function drawField(e) {
    const N = G.node, info = e.info, C = !!G.compact;
    e.f = {};
    // virus A's pieces drifting in under the capsule, between the follicles (first time) and again (second time, met
    // by antibody)
    const pieceSpots = (angs, seed, k = 0.87) => {
      const R = rng(seed), out = [];
      for (const at of angs) {
        const rim = info.rim(at + (R() - 0.5) * 5), k1 = k - R() * 0.03;
        out.push({ rest: [N.cx + (rim[0] - N.cx) * k1, N.cy + (rim[1] - N.cy) * k1], from: [N.cx + (rim[0] - N.cx) * 1.12, N.cy + (rim[1] - N.cy) * 1.12], rot: R() * 60 });
      }
      return out;
    };
    const down = G.side === 'top' ? 13 : 0, GAPS = [-156, -90, down ? -17 : -9, 17, 90 - down, 156];   // (clear of the lens's lines)
    e.cloneL = g(e.art, { class: 'cs-clones' });   // under the pieces, founders, plasma and memory cells
    const place = Object.fromEntries([['piecesA', 1], ['piecesA2', 5], ['bact', 6], ['dc', 1], ['foundA', 1], ['foundB', 6], ['plasma', 3], ['mem', 4], ['mem2', 6]].map(([k, i]) => [k, late.veil(i, g(e.art))]));
    e.place = place;
    // (in step 2 a virus's card keeps off the cell that "Match" points at and its leader, and off the dendritic cell and
    // its name. The phone's node has no room for a card between its cells: there a pathogen's card stands beside the large
    // one over the node, which has the pieces it speaks of, and rings that too)
    const matched = () => { if (C || stepper?.index !== 1) return []; const { x, y, r } = e.f.foundA[0], [lx, ly] = e.matchAt(), t = N.cy - N.ry - 30, m = r + 9; return [[lx - 5, t, 10, ly - t], [x - m, y - m, 2 * m, 2 * m], e.f.dc.w, e.lab.dc]; };
    const atLarge = C ? { seat: ({ kind }) => { const x = G.card.x + 24.5, y = G.card.y + (kind === 'cs-bact' ? 26 : 19); return { l: x + 40, t: G.card.y - 3, also: [x, y, 33], stem: [[x + 40, y], [x + 33, y]] }; } } : {};
    late.at(1, () => { e.f.piecesA = pieceSpots(GAPS, 3).map((s) => {
      const w = g(place.piecesA, { class: 'cs-piece' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      F.virus(inner, { x: 0, y: 0, r: G.rV, spikes: 9, ang: s.rot });
      names.add(w, nm('piece', ROLE.hot.text, { pad: 4, keepOut: matched, ...atLarge }));
      return { w, s, abs: null };
    }); late.read(ws(e.f.piecesA)); });
    late.at(5, () => { e.f.piecesA2 = pieceSpots(GAPS, 9).map((s) => {
      const w = g(place.piecesA2, { class: 'cs-piece' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      // two antibodies on it, each by one arm on the end of a spike
      const v = F.virus(inner, { x: 0, y: 0, r: G.rV, spikes: 9, ang: s.rot }), abs = g(inner);
      for (const i of [1, 5]) { const q = v.at.spikes[i]; F.yPin(abs, { x: 0, y: 0, tip: q.tip, ang: q.deg, arm: i === 1 ? 1 : 2, size: G.rV * 1.15, variant: 'antibody' }); }
      names.add(w, nm('piece', ROLE.hot.text, { pad: 4, ...atLarge }));
      return { w, s, abs };
    }); late.read(ws(e.f.piecesA2)); });
    late.at(6, () => { e.f.bact = pieceSpots([-150, -90, -17, 90 + down, 150], 17).map((s) => {
      const w = g(place.bact, { class: 'cs-bact' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      F.bacterium(inner, { x: 0, y: 0, len: G.rB[0], w: G.rB[1], ang: s.rot * 3, flagella: 0 });
      names.add(w, nm('bact', F.tone('bacteria').text, { pad: 4, ...atLarge }));
      return { w, s };
    }); late.read(ws(e.f.bact)); });
    // the dendritic cell: in from the capsule's far side, carrying a piece, into the T-cell zone (context)
    late.at(1, () => {
      const rest = [N.cx - N.rx * (C ? 0.02 : 0.06), N.cy + N.ry * (C ? 0.02 : -0.02)];
      const rim = info.rim(165);
      const w = g(place.dc, { class: 'cs-dc' });
      const inner = g(w, { transform: `translate(${fx(rest[0])},${fx(rest[1])})` });
      const dc = F.dendritic(inner, { x: 0, y: 0, r: G.dcR, state: 'mature', arms: 5, seed: 4, emph: 'context' });
      // the piece it brings, held at the end of one of its processes
      const tip = dc.at.tips.reduce((a, b) => (b[0] - b[1] > a[0] - a[1] ? b : a)), ta = Math.atan2(tip[1], tip[0]) / F.D2R;
      const [vx, vy] = polar(tip[0], tip[1], G.rV * 1.15, ta);
      F.virus(inner, { x: vx, y: vy, r: G.rV * 0.85, spikes: 9, ang: ta + 200 });
      names.add(w, nm('dc', F.tone('dc').text));
      const side = dc.edge(24);
      e.f.dc = { w, rest, flank: [rest[0] + side[0], rest[1] + side[1]], from: [rim[0] + 6, rim[1]] };
      late.read([w]);
    });
    // founders: the selected cell with its clone's receptors, the piece one of them holds, and a helper T cell
    // pressed to it, its ligands bridging the contact. The cell and its receptors stay, among its daughters; the rest goes.
    const founder = (shape, pos, kind, holdKind, idx) => {
      const w = g(kind === 'founder' ? place.foundA : place.foundB, { class: `cs-${kind}` }), id = `${kind === 'founder' ? 'A' : 'B'}${idx}`;
      const [x, y] = pos, r = G.rS, rk = G.rK, len = 2.5, inward = Math.atan2(N.cy - y, N.cx - x) / F.D2R, holdAt = inward + HOLD;
      const cell = g(w), pinG = g(cell), held = g(w), help = g(w);
      const [hx, hy] = polar(x, y, r + G.touch + G.rH - 1, inward + HELP);
      const body = F.bCell(cell, { x, y, r, bcr: false, emph: 'subject', seed: 5 + idx * 3 + (id[0] === 'B' ? 7 : 0) });
      const seats = [holdAt, ...FREE.map((deg, i) => inward + deg + ((idx * 2 + i) % 3 - 1) * 5)].map((deg) => { const [px, py] = body.edge(deg); return pin(pinG, { x: px, y: py, ang: deg, len, r: rk, shape }).seat; });
      names.add(cell, nm(kind, bText));
      // the piece, its knob in the socket
      const out = rk + 1.4 + (holdKind === 'virus' ? G.rV : G.rB[1] / 2), [vx, vy] = polar(seats[0][0], seats[0][1], out, holdAt);
      F.cloneKey(held, { x: seats[0][0], y: seats[0][1], r: rk, shape, role: 'hot', ang: holdAt + 180 });
      if (holdKind === 'virus') F.virus(held, { x: vx, y: vy, r: G.rV, spikes: 9, ang: holdAt + 180 });
      else F.bacterium(held, { x: vx, y: vy, len: G.rB[0], w: G.rB[1], ang: holdAt + 90, flagella: 0 });
      names.add(held, nm(holdKind === 'virus' ? 'piece' : 'bact', holdKind === 'virus' ? ROLE.hot.text : F.tone('bacteria').text, { pad: 2, ...atLarge }));
      // the helper T cell, flattened along the founder, and the second signal: its ligands across the cleft, each
      // held by a receptor of the founder's
      F.helperT(help, { x: hx, y: hy, r: G.rH, state: 'resting', on: body, gap: G.touch, seed: 2 + idx });
      const a0 = Math.atan2(hy - y, hx - x) / F.D2R, step = 6.1 / r / F.D2R, C = tones('go'), B = tones('ab'), cleft = g(help);
      for (const i of [-1, 0, 1]) {
        const deg = a0 + i * step, [ax, ay] = body.edge(deg), at = (d) => polar(ax, ay, d, deg);
        F.chain(cleft, ...at(0), ...at(G.touch * 0.5), B.lit, 1.5, { cased: true, casing: 0.6 });
        F.chain(cleft, ...at(G.touch * 0.55), ...at(G.touch + 0.6), C.lit, 2, { cased: true, casing: 0.6 });
      }
      // (the first one's card stands in the T-cell zone, between the three selected cells and, but for the phone, over the
      // dendritic cell; the others' keep off these)
      const seat = per3({ l: 243, t: 222 }, { l: 213, t: 224 }, { l: 125, t: 281 });
      names.add(help, nm('helper', F.tone('cd4').text, idx || id[0] === 'B' ? { keepOut: () => (id[0] === 'B' ? [] : [e.f.dc.w, ...e.f.foundA.filter((_, i) => i !== idx).map((f) => f.w)]) } : { chars: per3(29, 29, 34), seat: () => seat }));
      e.footprint[id] = [[x, y, r + 1, true], ...seats.map((q) => [q[0], q[1], 2.1 * rk, true]), [hx, hy, G.rH + 1], [vx, vy, holdKind === 'virus' ? G.rV * 1.5 : G.rB[0] * 0.55]];
      e.clearF[id] = [[x, y, r + G.rF + 1.4], ...seats.map((q) => [q[0], q[1], 2 * rk + G.rF + 0.8])];
      return { w, cell, held, help, helper: [hx, hy], x, y, r, seats };
    };
    e.f.foundA = []; e.f.foundB = [];
    A_KEYS.forEach((k, j) => late.at(1, () => { e.f.foundA[j] = founder(k, e.founders[`A${j}`], 'founder', 'virus', j); }));
    e.matchAt = () => matchRim({ x: e.founders.A0[0], y: e.founders.A0[1], r: G.rS });
    B_KEYS.forEach((k, j) => late.at(6, () => { e.f.foundB[j] = founder(k, e.founders[`B${j}`], 'founderB', 'bact', j); }));
    // plasma cells in the medulla, by the hilum; two leave through it for the bone marrow
    late.at(3, () => {
      const m = e.medulla;
      e.f.plasma = G.plasma.map(([dx, dy, a], i) => {
        const w = g(place.plasma, { class: 'cs-plasma' });
        const x = m[0] + dx, y = m[1] + dy;
        const inner = g(w, { transform: `translate(${fx(x)},${fx(y)})` });
        F.plasmaCell(inner, { x: 0, y: 0, r: G.rP, ang: a, secreting: false, emph: 'subject', seed: 4 + i });
        names.add(w, nm('plasma', bText));
        return { w, inner, x, y };
      });
      late.read(ws(e.f.plasma));
    });
    late.at(3, () => {
      // what they secrete: antibodies of the clone beside them, adrift toward the hilum
      const m = e.medulla, small = new Map(), from = e.f.plasma[2];
      e.f.abs = G.abs.map(([dx, dy, axis], i) => {
        const w = g(place.plasma, { class: 'cs-abfield' }), x = m[0] + dx, y = m[1] + dy;
        antibodyAt(w, { stock: small, hinge: [x, y], axis, size: G.abS, r: G.abR, shape: A_KEYS[PLASMA] });
        // (on the tablet the first one's card stands in the ground above it, beside the follicle: a narrow one)
        names.add(w, nm('ab', ROLE.ab.text, { pad: 3, ...(G.name !== 'tablet' ? {} : i ? { keepOut: () => e.f.plasma.map((q) => q.w) } : { chars: 17, seat: () => ({ r: G.W - 6, b: y - 24 }) }) }));
        const d = Math.hypot(x - from.x, y - from.y) || 1, k = 10 / d;
        return { w, off: [(from.x - x) * k, (from.y - y) * k] };
      });
      late.read(ws(e.f.abs));

      // the way out: through the hilum, toward the bone marrow
      const ex = e.hil;
      e.f.arrow = g(place.plasma, { class: 'cs-arrow' });
      F.arrow(e.f.arrow, [[ex[0] - N.rx * 0.03, ex[1] + 4], [ex[0] + (C ? 14 : 30), ex[1] + 2]], { color: INK.type2, w: 1.5 });
      e.f.exit = [ex[0] + (C ? 10 : 22), ex[1] + 2];
    });
  }

  // (what "Match" points at: the first founder's rim, midway between its topmost receptor and the one that holds the
  // virus, so that no receptor's shape is covered)
  const matchRim = ({ x, y, r }) => polar(x, y, r, Math.atan2(G.node.cy - y, G.node.cx - x) / F.D2R + (HOLD + FREE[2] - 360) / 2);

  // ---- memory cells (SVG, each with a receptor of its clone, turned its own way) and the clones' name targets
  function drawMemory(e) {
    const M = e.model, r = G.rM;
    const mk = (c, j, kind) => {
      const w = g(kind === 'late' ? e.place.mem2 : e.place.mem, { class: 'cs-memory' });
      const live = g(w), pale = g(w), [x, y] = c.pos, deg = c.turn, [px, py] = polar(x, y, r - 0.4, deg);
      for (const [p, emph] of [[live, 'subject'], [pale, 'context']]) {
        pin(p, { x: px, y: py, ang: deg, len: 1.9, r: G.rKm, shape: A_KEYS[j], emph });
        F.bCell(p, { x, y, r, state: 'memory', bcr: false, emph, seed: 1 + (c.k % 7) });
      }
      F.setAlpha(pale, 0);
      names.add(w, nm('memory', bText));
      return { w, live, pale, c, j, key: polar(x, y, r + 1.5 + 2.4 * G.rKm, deg) };
    };
    for (let j = 0; j < A_KEYS.length; j++) late.at(4, () => { for (const c of M.memA[j]) e.mem.push(mk(c, j)); });
    late.at(6, () => { e.mem2 = M.memA2.flatMap((cells, j) => cells.map((c) => mk(c, j, 'late'))); });
  }
  function drawClones(e) {
    const fam = (f, shape, ex) => {
      // its target: the ground it grows over
      const w = late.veil([2, 5, 6][ex], g(e.cloneL, { class: 'cs-clone' }));
      el('circle', { cx: fx(f.c[0]), cy: fx(f.c[1]), r: G.swell.rc, fill: 'transparent' }, w);
      const word = KEY_WORD[shape];
      names.add(w, {
        kind: 'cs-clone', fill: bText,
        name: () => (stepper?.index === 4 ? `What is left of the clone with the ${word} socket` : `The clone with the ${word} socket`),
        gloss: () => (stepper?.index === 4 ? 'Most of its cells died by apoptosis and were cleared by macrophages; six remain as memory cells.' : ex === 1 ? 'Its memory cells divide again, sooner and faster than the first time.' : 'Copies of one selected B cell. Every daughter inherits its receptor, so every one fits the same piece.'),
        pad: 0,
      });
      return { w };
    };
    late.at(2, () => { e.clonesA = G.famF.map((i, j) => fam(e.F[i], A_KEYS[j], 0)); });
    late.at(5, () => { e.clonesA2 = G.famF.map((i, j) => fam(e.F[i], A_KEYS[j], 1)); });
    late.at(6, () => { e.clonesB = G.famB.map((i, j) => fam(e.F[i], B_KEYS[j], 2)); });
  }

  // ---- the pathogen card: what arrived, and how many drawn cells fit it (the demo beside the real)
  function drawCard(e) {
    const C = G.card, cmp = !!G.compact;
    [0, 1, 2].forEach((ex) => late.at([1, 5, 6][ex], () => {
      const w = e.cards[ex] = hidden(g(e.cardG, { class: 'cs-cardx' }));
      const ix = C.x + 24, iy = C.y + 26;
      const icon = g(w);
      if (ex < 2) {
        const r = 13.5;
        F.virus(icon, { x: ix, y: iy, r, spikes: 3, ang: -90 });
        pieces(icon, [-90, 30, 150].map((ang, i) => { const [x, y] = polar(ix, iy, r, ang); return { x, y, ang, shape: A_KEYS[i] }; }), { r: 4.4, stalk: 1.2, stalks: false });
      } else {
        F.bacterium(icon, { x: ix, y: iy, len: 42, w: 17, ang: 0, flagella: 0 });
        pieces(icon, B_KEYS.map((shape, i) => ({ x: ix + (i ? 9 : -9), y: iy + (i ? 8 : -8), ang: i ? 90 : -90, shape })), { r: 4.6, stalk: 1.5 });
      }
      names.add(icon, nm(ex < 2 ? 'piece' : 'bact', ex < 2 ? ROLE.hot.text : F.tone('bacteria').text, { pad: 4 }));
      const tx = C.x + 60;
      const who = ex === 0 ? 'Virus A' : ex === 1 ? 'Virus A, again' : 'Bacterium B', has = ex < 2 ? '3 different pieces' : '2 different pieces';
      if (cmp) F.text(w, tx, C.y + 20, [[`${who}  `, 'fk-name'], [has, 'fk-gloss', INK.type2]], 'fk-name', { attrs: { 'xml:space': 'preserve' } });
      else { F.text(w, tx, C.y + 20, who, 'fk-name'); F.text(w, tx, C.y + 38, has, 'fk-gloss', { fill: INK.type2 }); }
      const cx = C.two ? C.x + (G.name === 'tablet' ? 300 : 182) : tx;
      const cy = C.two ? C.y : C.y + 22;
      const t = F.text(w, cx, cy + 20, [[`${ex === 1 ? 18 : ex === 0 ? 3 : 2}`], [' cells drawn fit it']], 'fk-name', { fill: bText });
      e.count[ex] = t.querySelector('tspan') || t;
      e.countShown[ex] = null;
      // the ratios are per piece (one drawn cell fits each), as the real one is per fragment
      const demo = ex === 1 ? 'at the start: 18 memory cells' : ex === 2 ? `at the start: 2 ${cmp ? '' : 'naive '}cells, 1 of ${G.nNaive} per piece` : `at the start: 1 of ${G.nNaive} naive cells per piece`;
      const real = ex === 1 ? 'the first time: 3' : cmp ? 'in a body: about 1 in 100,000 per piece' : 'in a body: roughly 1 in 100,000 per piece';
      F.lines(w, cx, cy + 38, [demo, real], 'fk-gloss', { fill: INK.type2 });
    }));
  }

  // ================================================================ the magnifier: one scene per step
  function* drawMagnifier(e) {
    const M = G.mag;
    const mg = F.magnifier(e.magG, { x: M.x, y: M.y, w: M.w, h: M.h });
    e.mg = mg;
    const I = mg.inner;
    const k = Math.min(M.w / 436, M.h / 316);
    const ml = e.magLabs;
    const title = (p, s) => F.caps(p, M.x + 12, M.y + (G.compact ? 20 : 24), s, { fill: INK.type2 });
    e.mag = {};
    e.magL = {};
    // a pathogen's pieces round it, and the receptors that meet them: the measures at k = 1
    const foot = G.compact ? 23 : 25;                         // the line of type along the window's foot
    const VR = 40 * k, KR = 9.2 * k, STALK = 4 * k, SIZE = 18 * k, RC = 20 * k;
    const spots8 = Array.from({ length: 8 }, (_, i) => -177 + i * 45);
    const stock = new Map();
    // three fingers, three slabs and two bulbs, no two alike side by side. The three slabs take step 4's three antibodies
    const SHAPES8 = ['finger', 'bulb', 'slab', 'finger', 'slab', 'finger', 'bulb', 'slab'];
    const cxV = M.x + M.w / 2, cyFoot = M.y + M.h - 2 - VR - pieceOut(KR, STALK) - KR;
    /** virus A with its eight pieces, drawn with step i: { vir, virK, recL (between the two: what binds the pieces), keys (the
     *  middles of its pieces, [x, y, ang], as pieces() returns them) } */
    const virusA = (scene, cyV, i) => {
      const vir = late.veil(i, g(scene, { class: 'cs-mvirus' })), recL = g(scene), virK = late.veil(i, g(scene));
      const spots = spots8.map((ang, i) => { const [x, y] = polar(cxV, cyV, VR, ang); return { x, y, ang, shape: SHAPES8[i] }; });
      late.at(i, () => {
        F.virus(vir, { x: cxV, y: cyV, r: VR, spikes: 8, ang: spots8[0] });
        pieces(virK, spots, { r: KR, stalk: STALK, stalks: false });
        names.add(vir, nm('piece', ROLE.hot.text));
        names.add(virK, nm('epi', ROLE.hot.text, { pad: 2 }));
        late.read([vir, virK]);
      });
      return { vir, virK, recL, keys: spots.map((q) => [...polar(q.x, q.y, pieceOut(KR, STALK), q.ang), q.ang]) };
    };
    const leanOf = (i) => (i < 2 ? 1 : -1);                    // the fan's left cells lean one way, the others the other
    const markAt = [-140, 176, -48, -128, -40];                // where each cell's verdict stands round it (deg)
    // ---- the fit (steps 1, 2): five receptors round where the virus will be
    {
      const scene = g(I), labs = g(ml);
      const cyV = cyFoot - foot, { vir, virK, recL, keys } = virusA(scene, cyV, 1);
      // the two that fit nothing face pieces they plainly cannot take: the two-lobed socket a narrow one, the pointed socket a wide one
      const cells = ['twin', 'bulb', 'slab', 'finger', 'bell'];
      const recs = cells.map((shape, i) => {
        const [x, y, a] = keys[i], fit = shape === SHAPES8[i];
        const w = g(recL, { class: 'cs-rec' });
        const R = receptorCell(w, { stock, x, y, ang: a + 180, lean: leanOf(i), size: SIZE, r: KR, shape, rc: RC, seed: 3 + i * 4 }), body = R.grp;
        const around = () => { const c = atRest(R.cc), two = [R.ab.held, R.ab.free].map((q) => atRest(q.seat)), k2 = 2.1 * KR, m = per3(5, 5, 2.5), lim = (i, f) => f(c[i] + (f === Math.min ? -RC : RC), ...two.map((q) => q[i] + (f === Math.min ? -k2 : k2))); return [lim(0, Math.min) - m, lim(1, Math.min) - m, lim(0, Math.max) + m, lim(1, Math.max) + m]; };
        // (its frame fits it, clear of the cells round it. Before the infection the first one's card stands outside the
        // desktop's window and the last one's in its middle; the phone's under it, in the place of the chart's heading)
        names.add(body, nm('rcpt', ROLE.gold.text, {
          pad: 2, chars: per3(i === 4 ? 22 : 0, 0, 54),
          keepOut: () => (stepper?.index || G.compact ? [] : [...e.mag.fit.recs.filter((q) => q.body !== body).map((q) => q.body), e.meas.p, ...(G.name === 'desktop' ? [e.magL.none] : [])]),
          seat: () => (stepper?.index ? null : { ring: around(), ...(G.compact ? { cx: G.W / 2, t: M.y + M.h - 2, stem: i ? false : 60 } : G.name === 'desktop' ? { 0: { r: M.x - 8 }, 4: { r: M.x + 288, t: M.y + 194 } }[i] : {}) }),
        }));
        const vm = g(body), side = polar(R.cc[0], R.cc[1], RC + 5 + 6 * k, markAt[i]);
        F.verdictMark(vm, { x: side[0], y: side[1], kind: fit ? 'yes' : 'no', s: Math.max(8, 10 * k), color: fit ? INK.type : INK.type3 });
        // how far out along its piece's axis it waits; one that fits closes on the piece, the others stop short of theirs
        const out1 = (i === 2 ? 14 : fit ? 24 : 34) * k, [ux1, uy1] = polar(0, 0, 1, a);
        // before the virus comes it stands elsewhere, turned another way (G.rest): the move and the turn about its middle
        const [u, v, deg] = G.rest[i], dx = M.x + u * M.w - R.cc[0], dy = M.y + v * M.h - R.cc[1], turn = ((deg - R.axis) % 360 + 360) % 360 - 180;
        const atRest = ([px, py]) => { const c = Math.cos(turn * F.D2R), s = Math.sin(turn * F.D2R), qx = px - R.cc[0], qy = py - R.cc[1]; return [R.cc[0] + dx + qx * c - qy * s, R.cc[1] + dy + qx * s + qy * c]; };
        return { w, body, vm, a, fit, R, out1, out2: (i ? 28 : 38) * k, rest: { x: dx, y: dy, rotation: turn, svgOrigin: `${fx(R.cc[0])} ${fx(R.cc[1])}` }, atRest, at: (d, [px, py]) => [px + ux1 * d, py + uy1 * d] };
      });
      e.mag.fit = { scene, vir: [vir, virK], recs, labs };
      yield;
      const tl1 = title(labs, 'Naive B cells, magnified');
      const at2 = [late.veil(1, g(labs))];   // what step 2 writes, in its place among the rest
      const ly = M.y + (G.compact ? 42 : 52);
      const r0 = recs[0], r1 = recs[1], r4 = recs[4], tip0 = r0.atRest(r0.R.ab.held.seat)[1] < r0.atRest(r0.R.ab.free.seat)[1] ? r0.R.ab.held : r0.R.ab.free, at0 = r0.atRest(tip0.seat), rim = ({ R }, deg) => polar(R.cc[0], R.cc[1], RC, deg);
      const one = F.label(labs, { x: M.x + 12, y: ly, name: G.compact ? 'One kind each' : 'One kind of receptor', gloss: G.compact ? [] : ['per cell, made at random'], fill: bText, to: polar(at0[0], at0[1], tip0.half, -140) });
      const none = F.text(labs, cxV, cyV + 21 * k, 'no pathogen yet', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      at2.push(late.veil(1, g(labs)));
      late.at(1, () => { e.magL.tl2 = title(at2[0], 'Virus A meets their receptors'); });
      late.at(1, () => { e.magL.yes = F.label(at2[1], { x: M.x + 12, y: ly, name: 'Shape fits', gloss: G.compact ? [] : ['the cell holds on'], fill: bText, to: rim(r1, -150) }).grp; });
      late.at(1, () => { e.magL.no = F.label(at2[1], { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'No fit', gloss: G.compact ? [] : ['it lets go'], fill: INK.type2, to: r4.at(r4.out2, rim(r4, -70)) }).grp; });
      const foot1 = g(labs);
      ['Receptors drawn far larger than life', G.compact ? '5 drawn; a body has over 100 million' : '5 kinds drawn; a body has over 100 million'].forEach((q, i) => F.text(foot1, M.x + M.w - 12, M.y + M.h - (G.compact ? 8 : 10) - 16 * (1 - i), q, 'fk-gloss', { anchor: 'end', fill: INK.type2 }));
      // the demo beside the real: one fitting cell per piece is drawn
      at2.push(late.veil(1, g(labs)));
      late.at(1, () => { e.magL.foot2 = F.text(at2[2], M.x + 12, M.y + M.h - (G.compact ? 8 : 10), G.compact ? 'drawn: 1 per piece; in a body: many' : '1 cell drawn per piece; in a body, many different cells fit each one', 'fk-gloss', { fill: INK.type2 }); });
      Object.assign(e.magL, { tl1, one: one.grp, none, foot: foot1 });
    }
    // ---- the clone (step 3): one selected cell, again and again
    late.at(2, () => {
      const scene = late.veil(2, g(I)), labs = late.veil(2, g(ml));
      const shape = A_KEYS[G.src];
      const gens = G.compact ? [1, 2, 4, 8, 16] : [1, 2, 4, 8, 16, 32];
      const x0 = M.x + 30 * k + 10, x1 = M.x + M.w - 22 * k - (G.name === 'desktop' ? 6 : 9), step = (x1 - x0) / (gens.length - 1);
      const top = M.y + (G.compact ? 50 : G.name === 'tablet' ? 74 : 79), bot = M.y + M.h - (G.compact ? 43 : 50);
      const T = F.tone('bCell'), R0 = G.compact ? [12.5, 10.5, 8.6, 5.6, 4.4] : [17, 14, 11.5, 8.4, 6.2, 3.9];
      // the last rounds stand in two files, so that their cells are not drawn too small to be cells
      const apart = G.compact ? [0, 0, 0, 0, 6.4] : [0, 0, 0, 0, 8, 7.2], file = (gi, q) => (q % 2 ? 1 : -1) * apart[gi];
      // every daughter with the founder's receptor: whole in the first two rounds, then its tip alone on its stalk, up to the
      // right of the cell, into the gap its branch leaves, and clear of the cells above; in the last round straight out,
      // all of one size: [the way it points, its key's radius, its stalk, its turns]
      const whole = 2, last = gens.length - 1, small = G.compact ? 1.9 : 2.6;
      const tipAt = (gi, q) => (gi === last ? [0, 1.6, 0.9, 0] : gi === 2 ? [-42, G.compact ? 2.6 : 3.1, 2, 5] : gi === 3 ? [-26, small, 2, 2.5] : G.name === 'tablet' ? [q % 2 ? -32 : -58, 1.7, 0.9, 1] : [q % 2 ? -40 : -62, 2, 1.6, 1]);
      const Y = (G.compact ? [7.5, 3.1] : G.name === 'tablet' ? [9.5, 4] : [11, 4.4]), whole2 = { size: Y[0], r: Y[1] };
      let prev = [];
      const cols = [];
      gens.forEach((n, gi) => {
        const gx = x0 + gi * step, rr = R0[gi], col = g(scene), lin = g(col), pts = [], kinds = {};
        for (let q = 0; q < n; q++) pts.push([gx + file(gi, q), n === 1 ? (top + bot) / 2 : top + ((q + 0.5) * (bot - top)) / n]);
        if (prev.length) pts.forEach((c, q) => { const pp = prev[Math.floor(q / 2)], xa = pp[0] + pp[2] + 1, xb = c[0] - rr - 1, xm = (xa + xb) / 2; el('path', { d: `M${fx(xa)},${fx(pp[1])}C${fx(xm)},${fx(pp[1])} ${fx(xm)},${fx(c[1])} ${fx(xb)},${fx(c[1])}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, lin); });
        const cell = (p, x, y, seed, q) => {
          if (gi >= whole) { const [deg, kr, len, turn] = tipAt(gi, q), a = deg + ((seed * 3) % 7 - 3) * turn, [ex, ey] = polar(x, y, rr - 0.5, a); pin(p, { x: ex, y: ey, ang: a, len, r: kr, shape }); }
          return F.bCell(p, { x, y, r: rr, bcr: false, seed });
        };
        pts.forEach((q, i) => {
          const [px, py] = q; q.push(rr);
          const seed = 3 + ((gi * 5 + i * 3) % 7);
          if (gi < whole) { const up = [-98, -70, -112, -66, -96, -74, -104][gens[gi] - 1 + i]; antibodyAt(col, { stock, hinge: polar(px, py, rr - 1.5 + whole2.size, up), axis: up + 180, ...whole2, shape }); }
          if (n < 16) { cell(col, px, py, seed, i); return; }
          const id = `${seed}/${i % 4}`;
          if (!kinds[id]) cell(kinds[id] = g(null), 0, 0, seed, i);
          g(col, { transform: `translate(${fx(px)},${fx(py)})` }).appendChild(kinds[id].cloneNode(true));
        });
        const num = F.text(labs, gx, M.y + (G.compact ? 40 : 52), String(n), 'fk-name', { anchor: 'middle', fill: T.text });
        cols.push({ col, num });
        prev = pts;
      });
      // (its card stands over the numbers of its generations, its stem between two of them)
      names.add(scene, nm('tree', bText, {
        pad: 0, chars: 57,
        seat: (rec) => { const q = boxOf(rec, 4); if (G.compact) q[1] = M.y + 43.5; return { ring: q, stem: x0 + step * per3(3.5, 4.5, 2.5), ...per3({ cx: M.x + M.w * 0.62, b: M.y + 35 }, { r: G.W - 6, b: M.y + 36 }, { cx: G.W / 2, b: M.y + 26 }) }; },
      }));
      const t = title(labs, G.compact ? 'One cell, again and again' : 'One selected cell, again and again');
      const f1 = F.text(labs, M.x + 12, M.y + M.h - (G.compact ? 24 : 30), G.compact ? 'Every daughter inherits the founder’s receptor.' : 'Every daughter inherits the founder’s receptor (fine-tuned later).', 'fk-gloss', { fill: INK.type });
      const f2 = F.text(labs, M.x + 12, M.y + M.h - (G.compact ? 8 : 12), G.compact ? '4 rounds drawn; mice: over 14' : '5 rounds drawn · in the mouse study, more than 14 in a week', 'fk-gloss', { fill: INK.type2 });
      e.mag.tree = { scene, cols, labs, t, f1, f2 };
    });
    // ---- plasma cells (step 4): the receptor, set free
    late.at(3, () => {
      const scene = late.veil(3, g(I)), labs = late.veil(3, g(ml));
      const shape = A_KEYS[PLASMA];
      const py = M.y + M.h * 0.555, pr = 44 * k, px = M.x + 18 * k + pr;
      const pc = g(scene);
      F.plasmaCell(pc, { x: px, y: py, r: pr, ang: 190, secreting: false });
      names.add(pc, nm('plasma', bText));
      const vr = 32 * k, sr = 8 * k, stalk = 3 * k, size = 16 * k, vx = M.x + M.w - 112 * k, vy = py + 4 * k;
      const vir = g(scene), abL = g(scene), virK = g(scene);
      // the virus of step 2, turned so that one of the three pieces the clone fits faces the plasma cell
      const at8 = 180 - 45 * 7;
      F.virus(vir, { x: vx, y: vy, r: vr, spikes: 8, ang: at8 });
      const keys = pieces(virK, SHAPES8.map((q, i) => { const ang = at8 + i * 45, [x, y] = polar(vx, vy, vr, ang); return { x, y, ang, shape: q }; }), { r: sr, stalk, stalks: false });
      names.add(vir, nm('piece', ROLE.hot.text));
      names.add(virK, nm('epi', ROLE.hot.text, { pad: 2 }));
      // the docked antibodies, one on each piece of the clone's shape; and in flight, more on their way
      const docked = [], flying = [], held = [];
      keys.forEach(([x, y, a], i) => {
        if (SHAPES8[i] !== shape) return;
        const w = g(abL, { class: 'cs-abdock' }), right = Math.cos(a * F.D2R) > 0;
        held.push(antibodyAt(w, { stock, x, y, ang: a + 180, lean: right ? -1 : 1, size, r: sr, shape }));
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        docked.push(w);
      });
      for (const [dx, dy, ang, lean] of [[78, -72, -20, 1], [116, 18, 62, -1], [48, 84, 14, 1], [106, 98, 100, -1]]) {
        const w = g(abL, { class: 'cs-abfly' }), at0 = [px + dx * k, py + dy * k];
        antibodyAt(w, { stock, x: at0[0], y: at0[1], ang, lean, size, r: sr, shape });
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        flying.push({ w, from: [px + pr * 0.35 - at0[0], py - at0[1]] });
      }
      const t = title(labs, G.compact ? 'Plasma cell, magnified' : 'A plasma cell, magnified');
      const ly = M.y + (G.compact ? 42 : 52);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: 'Plasma cell', gloss: G.compact ? [] : ['secretes its receptor'], fill: bText, to: [px - pr * 0.1, py - pr * 0.74] });
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'Antibody', gloss: G.compact ? [] : ['two arms, each the same socket, set free'], fill: ROLE.ab.text, to: ((q) => polar(q.foot[0], q.foot[1], 1, q.axis))(held.reduce((a, b) => (b.foot[1] < a.foot[1] ? b : a))) });
      const f1 = F.text(labs, M.x + M.w - 12, M.y + M.h - 10, G.compact ? 'Coated virus is cleared' : 'Coated virus can no longer infect; it is cleared', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      late.read(ws(flying));
      e.mag.plasma = { scene, labs, docked, flying, t, l1: l1.grp, l2: l2.grp, f1 };
    });
    // ---- contraction (step 5): each clone counted, then memory against the start
    late.at(4, () => {
      const scene = late.veil(4, g(I)), labs = late.veil(4, g(ml));
      const cmp = !!G.compact, tab = G.name === 'tablet', by = (d, t, c) => (cmp ? c : tab ? t : d);
      const mem = F.tone('bCell'), alive = { lit: mem.nuc, sh: mem.nucSh, line: mem.ink };
      // three columns, a clone to each; on the phone three rows, so that a dot is large enough to be a cell
      const cols = cmp ? 30 : 15, cell = cmp ? 5.7 : 7, gp = cmp ? 1.5 : 1.8, tw = cols * (cell + gp), gx = (M.w - 3 * tw) / 4, colX = (j) => M.x + gx + j * (tw + gx);
      const talG = g(scene), tal = A_KEYS.map((shape, j) => {
        const tx = cmp ? M.x + M.w - 9 - tw : colX(j), ty = cmp ? M.y + 31 + 37 * j : M.y + 64, q = cmp ? [M.x + 17, ty + 13] : [tx + 8.5, ty - 15.5];
        // the clone's tip, and seated in it the piece it fits
        F.cloneSocket(talG, { x: q[0], y: q[1], r: cmp ? 4.2 : 4.8, shape });
        F.cloneKey(talG, { x: q[0], y: q[1], r: cmp ? 4.2 : 4.8, shape, role: 'hot', ang: 90 });
        const lab = F.text(labs, q[0] + (cmp ? 13.5 : 15.5), q[1] + 7 - (cmp ? 1 : 0), [[`${G.fam}`], [' → '], [`${G.fam}`]], 'fk-gloss', { fill: INK.type });
        const tly = F.tally(talG, { x: tx, y: ty, groups: [{ n: G.fam, role: alive }, { n: 0, role: 'empty' }], cols, cell, gap: gp, shape: 'dot' });
        return { tly, lab: lab.querySelectorAll('tspan')[2] || lab };
      });
      // (one name for the three; its card stands over the window, and its stem runs down beside the title)
      names.add(talG, nm('tally', bText, { pad: 0, chars: per3(0, 50, 50), seat: (rec) => ({ ring: boxOf(rec, 4), ...per3({ l: M.x + 182, b: M.y + 8, stem: M.x + 340 }, { r: G.W - 6, b: M.y + 13, stem: M.x + 430 }, { r: G.W - 6, b: M.y + 6, stem: M.x + 300 }) }) }));
      // below, the survivors, six memory cells of each clone, and the one cell each began with
      const mr = by(8.8, 7.4, 5.2), kr = by(3.1, 2.8, 2.2), wide = memRing(mr), pitchX = 2 * wide + by(14, 14, 1.8), pitchY = 2 * wide + by(5, 3, 2.6);
      const one = (p, x, y, shape, i, o) => { const deg = -46 + ((i * 7) % 5 - 2) * 9, [ex, ey] = polar(x, y, mr - 0.4, deg); pin(p, { x: ex, y: ey, ang: deg, len: cmp ? 1.3 : 1.9, r: kr, shape, emph: o.emph }); F.bCell(p, { x, y, r: mr, bcr: false, ...o }); };
      const rows = Math.ceil(G.fam / cols), oy = cmp ? M.y + 153 : M.y + 64 + rows * (cell + gp) + by(27, 22), y0 = oy + by(30, 26.5, 23), x0 = (j) => (cmp ? M.x + 22 + j * (3 * pitchX + 2) : colX(j) + wide);
      const memL = F.text(labs, cmp ? M.x + 12 : colX(0), oy, '18 memory cells', 'fk-name', { fill: mem.text }), memG = g(scene);
      A_KEYS.forEach((shape, j) => { for (let q = 0; q < MEM; q++) one(memG, x0(j) + (q % 3) * pitchX, y0 + Math.floor(q / 3) * pitchY, shape, q + 2 * j, { state: 'memory', emph: 'subject', seed: 1 + ((q * 3 + j) % 7) }); });
      const sy = cmp ? oy : y0 + pitchY + wide + by(25, 19), sx = M.x + 214, stL = F.text(labs, cmp ? sx : colX(0), sy, '3 at the start', 'fk-name', { fill: INK.type2 }), stG = g(scene);
      A_KEYS.forEach((shape, j) => one(stG, cmp ? sx + 9 + 27 * j : x0(j), sy + by(24, 20, 20), shape, 3 * j + 1, { emph: 'context', seed: 2 + j }));
      // (where the window is over the chart, its card takes the place of the chart's heading)
      names.add(memG, nm('memory', bText, { pad: 0, chars: per3(0, 54, 54), keepOut: [talG, stG], seat: () => per3(null, { l: 10, t: M.y + M.h - 2, stem: 185 }, { l: 10, t: M.y + M.h - 1 }) }));
      const t = title(labs, 'Each clone: most die, a few remain');
      e.mag.tally = { scene, labs, tal, memL, memG, stL, stG, t };
    });
    // (its memory cells are named here, before those of the field: of a kind, the first that shows is its keyboard stop)
    late.at(4, () => { e.again = [1, 2, 3].map(() => { const n = g(null); names.add(n, nm('memory', bText, { pad: 2 })); return n; }); });
    // ---- the second time (step 6): every receptor that reaches it fits, and antibody stands ready
    late.at(5, () => {
      const scene = late.veil(5, g(I)), labs = late.veil(5, g(ml));
      const { vir, virK, recL, keys } = virusA(scene, cyFoot - 6 * k, 5);
      const recs = [1, 2, 3].map((i) => {
        const [x, y, a] = keys[i], w = g(recL, { class: 'cs-rec' });
        const R = receptorCell(w, { grp: e.again[i - 1], stock, x, y, ang: a + 180, lean: leanOf(i), size: SIZE, r: KR, shape: SHAPES8[i], rc: RC, state: 'memory', seed: 3 + i * 4 });
        const side = polar(R.cc[0], R.cc[1], memRing(RC) + 4 + 6 * k, markAt[i]);
        F.verdictMark(w, { x: side[0], y: side[1], kind: 'yes', s: Math.max(8, 10 * k), color: INK.type });
        return { w, a, cc: R.cc, out: 40 * k };
      });
      // standing antibody on the outer pieces (0 and 4), already in the blood: the same receptors, set free
      const abs = [0, 4].map((i) => {
        const [x, y, a] = keys[i], w = g(recL, { class: 'cs-abst' });
        const A = antibodyAt(w, { stock, x, y, ang: a + 180, lean: leanOf(i), size: SIZE, r: KR, shape: SHAPES8[i] });
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        return { w, a, A, out: 30 * k };
      });
      const t = title(labs, 'Virus A, the second time');
      const ly = M.y + (G.compact ? 42 : 52);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: 'Memory cells', gloss: G.compact ? [] : ['every one fits'], fill: bText, to: polar(recs[0].cc[0], recs[0].cc[1], memRing(RC) + 0.5, -150) });
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: G.compact ? 'Antibody' : 'Standing antibody', gloss: G.compact ? [] : ['binds pieces at once'], fill: ROLE.ab.text, from: [abs[1].A.foot[0] + 30 * k, ly + (G.compact ? 8 : 24)], to: polar(abs[1].A.foot[0], abs[1].A.foot[1], 1, abs[1].A.axis) });
      late.read(ws([...recs, ...abs]));
      e.mag.again = { scene, labs, vir: [vir, virK], recs, abs, t, l1: l1.grp, l2: l2.grp };
    });
    // ---- bacterium B (step 7): A's memory fits none of its pieces; only B's two naive cells do
    late.at(6, () => {
      const scene = late.veil(6, g(I)), labs = late.veil(6, g(ml));
      const len = 172 * k, wide = 62 * k, half = (len - wide) / 2, cx = M.x + M.w / 2, cy = M.y + M.h - 9 * k - wide / 2 - pieceOut(KR, STALK) - KR;
      const bac = g(scene), recL = g(scene), bacK = g(scene);
      F.bacterium(bac, { x: cx, y: cy, len, w: wide, ang: 0, flagella: 0 });
      // its pieces stand round it, on its two rounded ends and along its sides: a pointed one is held, or points sideways or
      // down (upright on its round head it would look like a hat), and each memory cell faces a piece its socket plainly cannot take
      const spots = [[-1, -156, 'bell'], [-1, -112, 'bell'], [0, -90, 'twin'], [1, -68, 'twin'], [1, -24, 'twin'], [1, 48, 'bell'], [0, 90, 'twin'], [-1, 132, 'bell']]
        .map(([end, ang, shape]) => { const [x, y] = polar(cx + end * half, cy, wide / 2, ang); return { x, y, ang, shape }; });
      const keys = pieces(bacK, spots, { r: KR, stalk: STALK });
      names.add(bac, nm('bact', F.tone('bacteria').text));
      names.add(bacK, nm('epi', ROLE.hot.text, { pad: 2 }));
      // out: how far out along its piece's axis one that does not fit stands, and how far that is moved sideways, clear of the match beside it
      const cells = [{ key: 'slab', fit: false, out: [29, -7] }, { key: 'bell', fit: true }, { key: 'bulb', fit: false, out: [29, 0] }, { key: 'finger', fit: false, out: [26, -7] }, { key: 'twin', fit: true }];
      const recs = cells.map((c, i) => {
        const [kx, ky, a] = keys[i], w = g(recL, { class: 'cs-rec' }), [out, side0] = c.out || [0, 0], [x0, y] = polar(kx, ky, out * k, a), x = x0 + side0 * k;
        const R = receptorCell(w, { stock, x, y, ang: a + 180, lean: leanOf(i), size: SIZE * 0.86, r: KR, shape: c.key, rc: RC, state: c.fit ? 'resting' : 'memory', emph: c.fit ? 'subject' : 'context', seed: 3 + i * 4 });
        names.add(R.grp, nm(c.fit ? 'founderB' : 'memoryB', bText, { pad: 2 }));
        const side = polar(R.cc[0], R.cc[1], (c.fit ? RC : memRing(RC)) + 5 + 6 * k, [-52, -62, -84, -150, -48][i]);
        F.verdictMark(w, { x: side[0], y: side[1], kind: c.fit ? 'yes' : 'no', s: Math.max(8, 10 * k), color: c.fit ? INK.type : INK.type3 });
        return { w, a, cc: R.cc, fit: c.fit, out: 34 * k };
      });
      const t = title(labs, G.compact ? 'Bacterium B, magnified' : 'Bacterium B meets the cells');
      const ly = M.y + (G.compact ? 42 : 56);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: G.compact ? 'A’s memory' : 'A’s memory cells', gloss: G.compact ? [] : ['no fit: they stay at rest'], fill: INK.type2, to: polar(recs[0].cc[0], recs[0].cc[1], memRing(RC) + 0.5, -84) });
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'Naive matches', gloss: G.compact ? [] : ['B fits only these'], fill: bText, to: polar(recs[4].cc[0], recs[4].cc[1], RC, -76) });
      late.read([bac, bacK, ...ws(recs)]);
      e.mag.bact = { scene, labs, bac: [bac, bacK], recs, t, l1: l1.grp, l2: l2.grp };
    });
  }
  /** where in the field each step's scene is magnified from, one ring for each: a selected cell and what meets it (its
   *  resting neighbours before that), its clone, the memory cells it leaves, a plasma cell and its antibodies, and
   *  bacterium B's cell and clone. The resting cells keep off the rings and their lines (e.lanes). */
  function drawSources(e) {
    const M = G.mag, side = G.side === 'top', ends = ([a, b]) => (side ? [[M.x + M.w * a, M.y], [M.x + M.w * b, M.y]] : [[M.x, M.y + M.h * a], [M.x, M.y + M.h * b]]);
    const [cA, cP, cB] = G.cones, A = e.F[G.famF[G.src]], B = e.F[G.famB[0]], [px, py] = G.plasma[2], [ox, oy, or] = G.ringP;
    const by = (f) => { const a = Math.atan2(f.c[1] - f.y, f.c[0] - f.x) / F.D2R; return [...polar(f.founder[0], f.founder[1], G.sel[1], a), G.sel[0]]; };
    const ring = ([x, y, r], cone, lanes) => {
      const src = F.sourceRing(e.src, { x, y, r, to: ends(cone), side: G.side });
      for (const k of lanes) e.lanes[k].push({ ring: [x, y, r] }, ...src.lines.map((ln) => ({ seg: LINE_ENDS.map((a) => +ln.getAttribute(a)) })));
      return hidden(src.grp);
    };
    e.srcs = {
      first: G.look ? ring([A.x, A.y, G.look], cA, ['first']) : null, sel: ring(by(A), cA, ['rest']), clone: ring([...A.c, G.swell.rc + 4], cA, ['full']), mem: ring([...A.m, G.mem.r + 3], cA, ['mem']),
      plasma: ring([e.medulla[0] + px + ox, e.medulla[1] + py + oy, or], cP, ['first', 'rest', 'full']),
      selB: ring(by(B), cB, ['rest']), cloneB: ring([...B.c, G.swell.rc + 4], cB, ['full', 'mem']),
    };
  }

  // ================================================================ charts (shared/chart.js, on the plate)
  function drawCharts(e) {
    const C = G.chart, cmp = !!G.compact;
    const note = (p, [x, y, chars], s) => F.lines(p, x, y, F.wrap(s, chars), 'fk-gloss', { fill: INK.type2 });
    // ---- the measured count (steps 1–5): whose cells they are is drawn in its heading
    {
      const p = g(e.chartG, { class: 'cs-meas' });
      const ck = chartRoot(p), T = F.tone('cd8');
      const mw = cmp ? 36 : 42, tx = C.x + (cmp ? 82 : 98);
      F.killerT(p, { x: C.x + 10, y: C.y + 14, r: cmp ? 9 : 10.5, granules: true, seed: 3 });
      mouse(p, { x: C.x + (cmp ? 23 : 27), y: C.y + 25, w: mw });
      F.text(ck, tx, C.y + 13, 'Killer T cells in mice (measured)', 'fk-name', { fill: T.text });
      F.text(ck, tx, C.y + 30, cmp ? 'all that fit one viral fragment · log' : 'every cell that fits one viral fragment · log scale', 'fk-gloss', { fill: INK.type2 });
      const x0 = C.x + (cmp ? 66 : 80), x1 = C.x + C.w - (cmp ? 20 : 24), y0 = C.y + 52, y1 = C.y + C.h - 22;
      const Y = ckScale({ type: 'log', domain: [10, 1e8], range: [y1, y0] });
      const tick = { 1e3: '1,000', 1e5: '100,000', 1e7: '10 million' };
      ckAxis(ck, { scale: Y, orient: 'left', at: x0, ticks: [1e3, 1e5, 1e7], format: (v) => tick[v], tickSize: 0, grid: [x0, x1], labelClass: 'fk-gloss fk-num' });
      // the days: the axis ends at day 14 until the clock passes it, then at the clock's day; its marks close up, and
      // those that would crowd give way to later ones
      const axis = g(ck);
      el('line', { x1: x0, y1, x2: x1, y2: y1, stroke: INK.lead, 'stroke-width': 1 }, axis);
      const on = { 5: (D) => 1 - ramp(D, 15, 18), 14: (D) => 1 - ramp(D, 14, 15.5), 20: (D) => ramp(D, 20, 22), 30: (D) => ramp(D, 29, 30) };
      const days = [0, 5, 10, 14, 20, 30].map((d) => {
        const w = g(axis);
        el('line', { x1: 0, y1, x2: 0, y2: y1 + 4, stroke: INK.lead, 'stroke-width': 1 }, w);
        F.text(w, 0, y1 + 18, d === 14 || d === 30 ? `day ${d}` : String(d), 'fk-gloss fk-num', { anchor: 'middle', fill: INK.type2 });
        return { d, w };
      });
      const lg = g(ck), curve = el('path', { fill: 'none', stroke: T.line, 'stroke-width': 2.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, lg);
      // the curve's hit path runs as far as the line is drawn; named as a group, so its ring and pad refit at each sync
      const hitG = g(lg), hit = el('path', { fill: 'none', stroke: 'transparent', 'stroke-width': 14, 'stroke-linecap': 'round', 'pointer-events': 'stroke' }, hitG);
      // (its frame takes in the axes; its card replaces the heading, whose words it repeats, or stands under the chart)
      names.add(hitG, nm('measured', T.text, { pad: 0, chars: per3(72, 72, 54), seat: () => ({ ring: [C.x - 5, y0 - 8, C.x + C.w + 4, y1 + 23], ...per3({ l: C.x - 6, b: y0 - 14 }, { l: C.x - 6, t: y1 + 28 }, { l: C.x - 4, t: y1 + 28 }) }) }));
      const now = el('line', { y1: y0 - 4, y2: y1, stroke: INK.type2, 'stroke-width': 1 }, ck);
      const labG = g(ck);
      const vals = [];
      const val = (d, v, s, dx, dy, anchor = 'start') => {
        const q = g(labG), at0 = g(q);
        el('circle', { r: 3.4, cx: 0, cy: 0, fill: T.line }, at0);
        F.text(at0, dx, dy, s, 'fk-gloss', { fill: T.text, anchor });
        vals.push({ d, v, at0 });
        return q;
      };
      val(0, 150, '≈150', -8, 8, 'end');
      const vPeak = hidden(val(8, 1e7, cmp ? '≈10 million' : '≈10 million by day 8', 8, -9));
      const vMem = hidden(val(30, 5e5, cmp ? '≈500,000' : '≈500,000 memory', cmp ? -6 : 0, cmp ? 20 : -14, 'end'));
      let was = null;
      const set = (d) => {
        if (d === was) return;
        was = d;
        const D = Math.max(DAYS, d), X = (v) => x0 + ((x1 - x0) * v) / D, n = Math.floor(d / 0.5 + 1e-6);
        const pts = Array.from({ length: n + 1 }, (_, i) => i * 0.5).concat(d > n * 0.5 + 1e-6 ? [d] : []).map((v) => [X(v), Y(at(T1, v, true))]);
        const path = F.polyD(pts.length > 1 ? pts : [pts[0], [pts[0][0] + 1, pts[0][1]]]);
        curve.setAttribute('d', path); hit.setAttribute('d', path);
        now.setAttribute('x1', fx(X(d))); now.setAttribute('x2', fx(X(d)));
        now.setAttribute('opacity', d > 0.02 ? 1 : 0);
        now.setAttribute('y1', fx(pts[pts.length - 1][1]));
        for (const q of days) { const a = q.d > D + 1e-6 ? 0 : on[q.d] ? on[q.d](D) : 1; F.setAlpha(q.w, a); q.w.setAttribute('transform', `translate(${fx(X(Math.min(q.d, D)))},0)`); }
        for (const q of vals) q.at0.setAttribute('transform', `translate(${fx(X(Math.min(q.d, D)))},${fx(Y(q.v))})`);
      };
      note(p, G.notes.chart, NOTE.meas);
      e.meas = { p, set, vPeak, vMem };
    }
    // ---- pathogen and antibody: two exposures side by side in step 6, three in step 7
    const illG = hidden(g(e.chartG, { class: 'cs-ill' }));
    late.at(5, () => {
      const p = illG;
      const ck = chartRoot(p), wide = G.name === 'tablet';
      F.text(ck, C.x, C.y + 13, 'Pathogen and antibody', 'fk-name');
      F.text(ck, C.x + C.w, C.y + 13, cmp ? 'not measured' : 'Illustrative, not measured', 'fk-gloss', { anchor: 'end', fill: INK.type3 });
      const vir = F.tone('virus').line, bac = F.tone('bacteria').line, ab = ROLE.ab.line;
      const lx = C.x, x1 = C.x + C.w, top = C.y + 55;
      const pTop = top + 9, aBot = C.y + C.h - 22, span = aBot - pTop, pBot = pTop + span * 0.53, aTop = pBot + 10;
      // the lines' names, each with its line's style: virus A, bacterium B where it is there, the antibody
      const key = (grp, x, color, dash, s1) => { ckLine(grp, [[x, C.y + 28.5], [x + 22, C.y + 28.5]], { color, width: 2.6, dash, wipe: false }); F.text(grp, x + 28, C.y + 33, s1, 'fk-gloss'); };
      const YP = ckScale({ domain: [0, 1.05], range: [pBot, pTop] }), YA = ckScale({ domain: [0, 1.35], range: [aBot, aTop] });
      const WIN = cmp ? ['A, first', 'A again', 'New: B'] : ['First time: A', 'A again', 'New: B'], gapW = cmp ? 13 : wide ? 26 : 20;
      /** the first n exposures over the whole width, the last of them the one that runs → { grp, wins } */
      const panels = (n) => {
        const grp = g(ck), ww = (x1 - lx - gapW * (n - 1)) / n, left = (i) => lx + i * (ww + gapW);
        key(grp, C.x, vir, '7 5', 'Virus A');
        if (n === 3) key(grp, C.x + (cmp ? 88 : 90), bac, '7 5', 'Bacterium B');
        key(grp, C.x + (n === 3 ? (cmp ? 206 : 208) : cmp ? 110 : 126), ab, null, cmp && n === 3 ? 'Antibody' : 'Antibody in the blood');
        // the band, enough pathogen to make you ill: one strip behind every pathogen lane, so named once, where no curve reaches it
        const b = ckBand(grp, { x0: lx, x1, y0: YP(1.05), y1: YP(ILL), color: F.tone('virus', 'faint').wash, opacity: 1 });
        b.el.classList.add('fk-ground'); b.el.setAttribute('data-fk-ground', '');
        names.add(el('rect', { x: lx, y: YP(1.05), width: x1 - lx, height: YP(ILL) - YP(1.05), fill: 'transparent' }, grp), nm('ill', F.tone('virus').text, {
          // (its card keeps off the chart's key: outside the plate's column, or right of the key; on the phone it takes the place of heading and key)
          pad: 0, chars: cmp ? 60 : 0, seat: () => per3({ r: C.x - 10, t: YP(ILL) + 22, stem: [[C.x - 18, YP(ILL) + 22], [C.x - 2.5, YP(ILL) + 4]] }, { r: G.W - 6, b: YP(1.05) - 11, stem: 500 }, { cx: G.W / 2, b: top - 12, stem: 110 }),
        }));
        const wins = WIN.slice(0, n).map((nameW, i) => {
          const wx0 = left(i), wx1 = wx0 + ww, X = ckScale({ domain: [0, 30], range: [wx0, wx1] }), wg = g(grp, { class: `cs-win cs-win${i}`, opacity: i < n - 1 ? 0.4 : null });
          F.caps(wg, wx0, top, nameW, { fill: INK.type2 });
          for (const yy of [pBot, aBot]) el('line', { x1: wx0, y1: yy, x2: wx1, y2: yy, stroke: INK.lead, 'stroke-width': 1 }, wg);
          for (const xx of [wx0, wx1]) el('line', { x1: xx, y1: aBot, x2: xx, y2: aBot + 4, stroke: INK.lead, 'stroke-width': 1 }, wg);
          const P = i === 1 ? PA2 : PA1, A = i === 1 ? AB2 : AB1, pc = i === 2 ? bac : vir;
          const pp = P.map(([d, v]) => [X(d), YP(v)]), ap = A.map(([d, v]) => [X(d), YA(v)]);
          const pale = g(wg, { opacity: 0.38 });
          ckLine(pale, pp, { curve: 'monotone', color: pc, width: 2, dash: '7 5', wipe: false });
          ckLine(pale, ap, { curve: 'monotone', color: ab, width: 2, wipe: false });
          const id = F.uid(e.root, 'cw');
          const clip = el('rect', { x: wx0 - 2, y: pTop - 14, width: 0, height: aBot - pTop + 28 }, el('clipPath', { id }, wg));
          const deep = g(wg, { 'clip-path': `url(#${id})` });
          ckLine(deep, pp, { curve: 'monotone', color: pc, width: 2.6, dash: '7 5', wipe: false });
          ckLine(deep, ap, { curve: 'monotone', color: ab, width: 2.6, wipe: false });
          const hp = el('path', { d: F.polyD(pp), fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, wg);
          const ha = el('path', { d: F.polyD(ap), fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, wg);
          names.add(hp, nm('pathogen', F.tone(i === 2 ? 'bacteria' : 'virus').text, { pad: 0 }));
          names.add(ha, nm('antibody', ROLE.ab.text, { pad: 0 }));
          // each window's days once, under its middle, so that one window's last never runs into the next one's first
          F.text(wg, (wx0 + wx1) / 2, aBot + 17, 'days 0–30', 'fk-gloss fk-num', { anchor: 'middle', fill: INK.type3 });
          const cursor = ckCursor(ctx, wg, { scale: X, domain: [0, 30], step: 0.01, value: 0, y0: i === 1 ? YP(ILL) + 1 : pTop - 1, y1: aBot, interactive: false });
          return { X, x0: wx0, x1: wx1, clip, cursor };
        });
        // (over the second window, whose pathogen stays under the band)
        F.text(grp, (n === 2 ? x1 : left(2)) - 6, (YP(1.05) + YP(ILL)) / 2 + 4.5, cmp && n === 3 ? 'makes you ill' : 'enough to make you ill', 'fk-gloss', { anchor: 'end', fill: F.tone('virus').text });
        return { grp, wins };
      };
      const two = panels(2), three = panels(3);
      // the "why", named where it shows
      const w1 = two.wins[1], w2 = three.wins[2];
      const lA = F.label(two.grp, { x: cmp ? w1.X(7) : w1.x1 - 2, y: YA(0.17), anchor: cmp ? 'start' : 'end', name: null, gloss: [cmp ? 'there on day 0' : 'already there on day 0'], glossFill: ROLE.ab.text, to: [w1.X(0.3), YA(0.27)] });
      const lP = F.label(two.grp, { x: w1.x1 - 2, y: YP(0.24), anchor: 'end', name: null, gloss: cmp ? ['stays under the band'] : ['the virus stays under the band'], glossFill: F.tone('virus').text, to: [w1.X(3), YP(0.2)] });
      const lB = F.label(three.grp, { x: w2.X(9) + 2, y: YA(1.04), name: null, gloss: ['slow again'], glossFill: ROLE.ab.text, to: [w2.X(11.5), YA(0.47)] });
      note(p, G.notes.chart, NOTE.ill);
      e.ill = { p, two: two.grp, three: hidden(three.grp), sets: [two.wins, three.wins], lA: hidden(lA.grp), lP: hidden(lP.grp), lB: hidden(lB.grp) };
    });
    // ---- what the node shows, under it
    { const [x, y, chars] = G.notes.field; F.bCell(e.chartG, { x: x + 8, y: y - 4.5, r: 7.5, bcr: false, seed: 3 }); note(e.chartG, [x + 24, y, chars], NOTE.field); }
  }

  // ---- real sizes: a strip along the foot, since the pictures above it are at no one scale
  function drawSizes(e) {
    const Z = G.sizes, cmp = !!G.compact, w = g(e.chartG), art = g(w), k = cmp ? 0.86 : 1;
    F.caps(w, Z.caps[0], Z.caps[1], 'Real sizes', { fill: INK.type2 });
    const T = (q) => F.tone(q).text;
    const items = [
      ['Antibody', '~15 nm', ROLE.ab.text, (x, y) => F.yPin(art, { x, y: y - 3 * k, ang: -90, size: 11 * k, variant: 'antibody' })],
      ['Virus', '~100 nm', T('virus'), (x, y) => F.virus(art, { x, y, r: 10 * k, spikes: 10 })],
      ['Bacterium', '1–2 µm', T('bacteria'), (x, y) => F.bacterium(art, { x: x + (cmp ? 0 : 20), y, len: 40 * k, w: 15 * k, flagella: 0 })],
      ['Body cell', '10–20 µm', T('healthy'), (x, y) => F.healthyCell(art, { x, y, r: 18 * k })],
    ];
    items.forEach(([name, size, fill, draw], i) => {
      const [x, tx] = Z.at[i];
      draw(x, Z.y);
      if (cmp) { F.text(w, x, Z.y + 30, name, 'fk-name', { anchor: 'middle', fill }); F.text(w, x, Z.y + 45, size, 'fk-gloss fk-num', { anchor: 'middle', fill: INK.type2 }); }
      else F.label(w, { x: tx, y: Z.y - 3, name, gloss: [size], fill });
    });
    names.add(art, nm('sizes', INK.type, { pad: 0 }));
  }

  // ================================================================ field labels (one set per step)
  function drawFieldLabels(e) {
    const P = e.labs, N = G.node, M = e.model;
    const lab = (o) => hidden(F.label(P, o).grp);
    const top = N.cy - N.ry, near = (cells, [x, y]) => cells.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));
    /** the rim, toward (x, y), of the cell nearest to it */
    const rimOf = (cells, r, from) => { const q = near(cells, from); return polar(q[0], q[1], r, Math.atan2(from[1] - q[1], from[0] - q[0]) / F.D2R); };
    const at0 = (cells) => cells.map((c) => c.pos), resting = M.naive.filter((a) => !a.founder).map((a) => a.rest);
    // a helper T cell's far rim; a clone's nearest cell; a memory cell
    const matchAt = e.matchAt();
    const helperOf = (j) => e.f.foundA[j].helper, cloneB = () => at0(M.famB[1]), mem = () => at0([...M.memA.flat(), ...M.memA2.flat()]);
    const p4 = { x: e.medulla[0] + G.plasma[4][0], y: e.medulla[1] + G.plasma[4][1] };
    // a swollen follicle: a resting cell at its rim
    const rimAt = (i, deg) => { const [x, y, R] = e.F[G.famF[i]].full; return rimOf(M.naive.filter((a) => a.id === `A${i}` && !a.noMan).map((a) => a.man), G.rN, polar(x, y, R + 6, deg)); };
    const put = (i, key, o) => late.at(i, () => { e.lab[key] = lab(o()); });   // step i's label, its places read when it is drawn
    if (G.name === 'desktop') {
      const cx = N.cx - 18, cy = N.cy;
      e.lab.naive = lab({ x: 450, y: 78, name: 'Naive B cells', gloss: ['each with one kind of receptor'], fill: bText, to: rimOf(resting, G.rN, [470, 140]) });
      put(1, 'match', () => ({ x: 170, y: 78, name: 'Match', gloss: ['3 cells, 3 different receptors'], fill: bText, to: matchAt }));
      put(1, 'helper', () => { const [hx, hy] = helperOf(2); return { x: hx + 34, y: hy - 34, name: 'Helper T cell', gloss: ['the second signal'], fill: F.tone('cd4').text, to: polar(hx, hy, G.rH, -20) }; });
      put(1, 'dc', () => ({ x: e.f.dc.rest[0] + 50, y: e.f.dc.rest[1] + 14, name: 'Dendritic cell', gloss: ['carries pieces in'], fill: F.tone('dc', 'context').text, to: e.f.dc.flank }));
      put(2, 'clones', () => ({ x: cx, y: cy - 10, name: 'A clones', gloss: ['3 families, each with', 'its founder’s receptor'], fill: bText, to: null }));
      put(2, 'fol', () => ({ x: 24, y: 602, name: 'Follicle', gloss: ['swells round its clone'], fill: bText, to: rimAt(2, 152) }));
      put(3, 'plasma', () => ({ x: p4.x - G.rP - 16, y: p4.y - 8, anchor: 'end', name: 'Plasma cells', gloss: ['some leave for', 'the bone marrow'], fill: bText, to: [p4.x - G.rP * 0.93, p4.y] }));
      put(4, 'mem1', () => ({ x: 24, y: 594, name: 'Memory cells', gloss: ['18: more than', 'the 3 that started'], fill: bText, to: e.tell }));
      put(5, 'mem2', () => ({ x: 24, y: 594, name: 'Memory cells', gloss: ['18 at the start; 27', 'after this response'], fill: bText, to: e.tell }));
      put(6, 'memB', () => ({ x: 268, y: cy - 84, name: 'A’s memory cells', gloss: ['no match: they stay at rest'], fill: INK.type2, to: rimOf(mem(), memRing(G.rM), [262, cy - 100]) }));
      put(6, 'matchB', () => ({ x: 268, y: cy - 2, name: 'Two new clones', gloss: ['each from one matching naive cell'], fill: bText, to: rimOf(cloneB(), G.rF, [240, cy]) }));
    } else if (G.name === 'tablet') {
      const cx = N.cx - 36, cy = N.cy;
      e.lab.naive = lab({ x: 370, y: top - 14, name: 'Naive B cells', gloss: [], fill: bText, to: rimOf(resting, G.rN, [410, top + 20]) });
      put(1, 'match', () => ({ x: 160, y: top - 14, name: 'Match: 3 cells, 3 receptors', gloss: [], fill: bText, to: matchAt }));
      put(1, 'helper', () => { const [hx, hy] = helperOf(1); return {   // (the lens is on the third)
        x: hx - 34, y: hy + 40, anchor: 'end', name: 'Helper T cell', gloss: ['the second signal'], fill: F.tone('cd4').text, to: polar(hx, hy, G.rH, 140) }; });
      put(1, 'dc', () => ({ x: e.f.dc.rest[0] + 44, y: e.f.dc.rest[1] + 13, name: 'Dendritic cell', gloss: ['carries pieces in'], fill: F.tone('dc', 'context').text, to: e.f.dc.flank }));
      put(2, 'clones', () => ({ x: cx, y: cy - 8, name: 'A clones', gloss: ['3 families, each with', 'its founder’s receptor'], fill: bText, to: null }));
      put(2, 'fol', () => ({ x: 446, y: 164, name: 'Follicle', gloss: ['swells round its clone'], fill: bText, to: rimAt(1, -42) }));
      put(3, 'plasma', () => ({ x: p4.x - G.rP - 14, y: p4.y - 8, anchor: 'end', name: 'Plasma cells', gloss: ['some leave'], fill: bText, to: [p4.x - G.rP * 0.93, p4.y] }));
      put(4, 'mem1', () => ({ x: 446, y: 164, name: 'Memory cells', gloss: ['18 vs 3 at the start'], fill: bText, to: e.tell }));
      put(5, 'mem2', () => ({ x: 446, y: 164, name: 'Memory cells', gloss: ['18 at the start; 27 after'], fill: bText, to: e.tell }));
      put(6, 'memB', () => ({ x: 244, y: cy - 62, name: 'A’s memory cells', gloss: ['no match: at rest'], fill: INK.type2, to: rimOf(mem(), memRing(G.rM), [238, cy - 76]) }));
      put(6, 'matchB', () => ({ x: 244, y: cy - 2, name: 'Two new clones', gloss: ['each from one naive cell'], fill: bText, to: rimOf(cloneB(), G.rF, [220, cy]) }));
    } else {
      const cx = N.cx - 40, cy = N.cy;
      e.lab.naive = lab({ x: 122, y: 104, name: 'Naive B cells', gloss: ['each with one kind of receptor'], fill: bText, to: rimOf(resting, G.rN, [232, 196]) });
      put(1, 'match', () => ({ x: 122, y: top - 12, name: 'Match: 3 cells', gloss: [], fill: bText, to: matchAt }));
      put(2, 'clones', () => ({ x: cx + 14, y: cy + 5, name: 'A clones', gloss: [], fill: bText, to: null }));
      put(2, 'fol', () => ({ x: 316, y: top - 12, anchor: 'end', name: 'Swollen follicle', gloss: [], fill: bText, to: rimAt(1, -58) }));
      // (a name with its numbers on the one line there is room for)
      const line = (s) => [['Memory cells '], [s, 'fk-gloss', INK.type2]];
      put(4, 'mem1', () => ({ x: 316, y: top - 12, anchor: 'end', name: line('18 vs 3 at the start'), fill: bText, to: e.tell }));
      put(5, 'mem2', () => ({ x: 316, y: top - 12, anchor: 'end', name: line('18; 27 after'), fill: bText, to: e.tell }));
      put(6, 'memB', () => ({ x: 316, y: top - 12, anchor: 'end', name: 'A’s memory: no match', gloss: [], fill: INK.type2, to: rimOf(mem(), memRing(G.rM), [N.cx + 66, top + 18]) }));
      put(6, 'matchB', () => ({ x: N.cx - 38, y: cy - 15, name: 'Two new clones', gloss: ['each from 1 naive cell'], fill: bText, to: rimOf(cloneB(), G.rF, [N.cx - 40, cy - 8]) }));
    }
  }

  // ================================================================ states
  // Of what step 1 draws, then of what each later step brings. Every element moved has its transform read first, from one
  // layout (F.readTransforms; a later step's part by part, late.read), and every opacity is written as GSAP writes it (F.setAutoAlpha: visibility inherit, where
  // setAlpha leaves it empty), so the steps' fades read their start from the element and not from a restyle.
  const alpha = F.setAutoAlpha;
  const readW = (...lists) => F.readTransforms(gsap, lists.flat().map((q) => q.w || q));
  const outside = (qs) => { for (const q of qs) { gsap.set(q.w, { x: q.s.from[0] - q.s.rest[0], y: q.s.from[1] - q.s.rest[1] }); alpha(q.w, 0); } };   // pieces, before they drift in
  const unmet = (fs) => { for (const f of fs) { alpha([f.cell, f.held, f.help], 0); alpha(f.w, 1); } };
  const back = (qs) => { for (const q of qs) { const [x, y] = ux(q.a); gsap.set(q.w, { x: x * q.out, y: y * q.out }); } };   // out along its piece's axis, waiting
  const asleep = (ms) => { for (const m of ms) { alpha(m.w, 0); alpha(m.live, 1); alpha(m.pale, 0); } };
  /** a scene's own titles and notes, shown with their scene: written at the 1 they are at, so that the steps' fades of them
   *  read it from the element (opacity 1 is what they have, unwritten) */
  const plain = (...ns) => { for (const n of ns) if (n && !n.style.opacity && !n.hasAttribute('opacity')) alpha(n, 1); };
  const resets = [
    () => {
      const e = E, fit = e.mag.fit;
      readW(fit.recs.map((r) => r.body));
      alpha(Object.values(e.srcs).filter(Boolean), 0); alpha(e.srcs.first || e.srcs.sel, 1);
      alpha(e.zone[0], 1); if (e.zone[1]) alpha(e.zone[1], 0);
      alpha(e.lab.naive, 1);
      // the magnifier: receptors waiting, no virus yet
      alpha(fit.scene, 1); alpha(fit.labs, 1);
      for (const r of fit.recs) { gsap.set(r.body, r.rest); alpha(r.body, 1); alpha(r.vm, 0); }
      for (const k of ['tl1', 'one', 'none', 'foot']) alpha(e.magL[k], 1);
      alpha(e.meas.p, 1); alpha([e.meas.vPeak, e.meas.vMem], 0);
      Object.assign(S, { step: 0, q: 1, p: 1 });
      render();
    },
    () => { // virus A, what meets it, its card
      const e = E, dc = e.f.dc, vir = e.mag.fit.vir;
      readW(e.f.piecesA, dc, vir);
      outside(e.f.piecesA);
      gsap.set(dc.w, { x: dc.from[0] - dc.rest[0], y: dc.from[1] - dc.rest[1] }); alpha(dc.w, 0);
      unmet(e.f.foundA);
      alpha([e.cards[0], e.lab.match, e.lab.helper, e.lab.dc], 0);
      gsap.set(vir, { y: G.mag.h * 0.62 }); alpha(vir, 0);
      for (const k of ['tl2', 'yes', 'no', 'foot2']) alpha(e.magL[k], 0);
    },
    () => { // the clones
      const e = E, tr = e.mag.tree;
      alpha(e.clonesA.map((c) => c.w), 0);
      alpha([e.lab.clones, e.lab.fol, tr.scene, tr.labs], 0);
      for (const c of tr.cols) alpha([c.col, c.num], 0);
      plain(tr.t, tr.f1, tr.f2);
    },
    () => { // plasma cells and antibody
      const e = E, pl = e.mag.plasma;
      readW(e.f.plasma, e.f.abs, pl.flying);
      for (const q of e.f.plasma) { gsap.set(q.w, { x: 0, y: 0 }); alpha(q.w, 0); }
      for (const q of e.f.abs) { gsap.set(q.w, { x: q.off[0], y: q.off[1] }); alpha(q.w, 0); }
      alpha([e.f.arrow, e.lab.plasma, pl.scene, pl.labs, ...pl.docked], 0);
      for (const f of pl.flying) { gsap.set(f.w, { x: f.from[0], y: f.from[1] }); alpha(f.w, 0); }
      plain(pl.t, pl.l1, pl.l2, pl.f1);
    },
    () => { // what is left
      const e = E, ta = e.mag.tally;
      asleep(e.mem);
      alpha([e.lab.mem1, ta.scene, ta.labs, ta.memL, ta.memG, ta.stL, ta.stG], 0);
      tallyAt(1);
      plain(ta.t);
    },
    () => { // the second time
      const e = E, ag = e.mag.again;
      readW(e.f.piecesA2, ag.vir, ag.recs, ag.abs);
      outside(e.f.piecesA2);
      alpha(e.clonesA2.map((c) => c.w), 0);
      alpha([e.cards[1], e.lab.mem2, ag.scene, ag.labs], 0);
      gsap.set(ag.vir, { y: G.mag.h * 0.62 });
      back(ag.recs); back(ag.abs);
      alpha([ag.l1, ag.l2], 0);
      plain(ag.t);
      alpha([e.ill.p, e.ill.lA, e.ill.lP, e.ill.lB, e.ill.three], 0); alpha(e.ill.two, 1);
    },
    () => { // bacterium B
      const e = E, bc = e.mag.bact;
      readW(e.f.bact, bc.bac, bc.recs);
      outside(e.f.bact);
      unmet(e.f.foundB);
      asleep(e.mem2);
      alpha(e.clonesB.map((c) => c.w), 0);
      alpha([e.cards[2], e.lab.memB, e.lab.matchB, bc.scene, bc.labs], 0);
      gsap.set(bc.bac, { y: G.mag.h * 0.5 });
      back(bc.recs);
      alpha([bc.l1, bc.l2], 0);
      plain(bc.t);
    },
  ];
  /** the tallies, from all alive (t = 1) to six left of each clone (t = 0) */
  function tallyAt(t) {
    const n = Math.round(MEM + (G.fam - MEM) * t);
    for (const q of E.mag.tally.tal) { q.tly.set(n); q.lab.textContent = String(n); }
  }
  const driveTally = (tl, from, to, at, duration) => drive(tl, (p) => tallyAt(lerp(from, to, sm(p))), { duration, pos: at });
  const ux = (a) => [Math.cos(a * F.D2R), Math.sin(a * F.D2R)];
  const MV = F.EASE.move;

  /** each step: the clock's days through a proxy (render), and its subjects faded in time with them */
  function dayDrive(tl, i) {
    const st = ST[i];
    if (st.pre) drive(tl, (q) => put({ step: i, q, p: 0 }), { duration: st.pre, ease: 'power1.inOut' });
    drive(tl, (p) => put({ step: i, q: 1, p }), { duration: st.dur, pos: st.pre || 0 });
  }
  const steps = [
    { // 1 · before infection: every cell carries one kind of receptor
      enter(tl) {
        dayDrive(tl, 0);
        F.fade(tl, E.lab.naive, 1, 0.1);
        F.fade(tl, E.srcs.first || E.srcs.sel, 1, 0.1);
        for (const k of ['tl1', 'one', 'none', 'foot']) F.fade(tl, E.magL[k], 1, 0.2);
      },
    },
    { // 2 · virus A arrives; three cells fit, each a different piece
      enter(tl) {
        const e = E;
        dayDrive(tl, 1);
        F.fade(tl, e.lab.naive, 0, 0);
        if (e.srcs.first) { F.fade(tl, e.srcs.first, 0, tAt(1, 0.1), 0.4); F.fade(tl, e.srcs.sel, 1, tAt(1, 0.7), 0.4); }
        F.fade(tl, e.cards[0], 1, 0.2);
        e.f.piecesA.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1.1, ease: MV }, 0.2 + i * 0.12); F.fade(tl, q.w, 1, 0.2 + i * 0.12); });
        tl.to(e.f.dc.w, { x: 0, y: 0, duration: 1.4, ease: MV }, 0.4);
        F.fade(tl, e.f.dc.w, 1, 0.4);
        e.f.foundA.forEach((f, j) => { const t = tAt(1, SEL[j]); F.fade(tl, [f.cell, f.held], 1, t, 0.35); F.fade(tl, f.help, 1, t + 0.3, 0.4); });
        F.fade(tl, e.lab.match, 1, tAt(1, SEL[0]) + 0.2);
        if (e.lab.helper) F.fade(tl, e.lab.helper, 1, tAt(1, SEL[1]) + 0.4);
        if (e.lab.dc) F.fade(tl, e.lab.dc, 1, 1.6);
        // the magnifier: the receptors make room, the virus rises in, three sockets close on their keys, two stop short
        const fit = e.mag.fit;
        F.fade(tl, [e.magL.tl1, e.magL.one, e.magL.none, e.magL.foot], 0, 0.1, 0.3);
        F.fade(tl, e.magL.tl2, 1, 0.4);
        F.fade(tl, fit.vir, 1, 0.3, 0.3);
        tl.to(fit.vir, { y: 0, duration: 1.3, ease: MV }, 0.3);
        fit.recs.forEach((r, i) => {
          const [x, y] = ux(r.a), d = r.fit ? 0 : r.out2, t = 1.6 + i * 0.12;
          tl.to(r.body, { x: x * r.out1, y: y * r.out1, rotation: 0, duration: 1.2, ease: MV }, 0.1);
          tl.to(r.body, { x: x * d, y: y * d, duration: 0.9, ease: MV }, t);
          F.fade(tl, r.vm, 1, t + 0.8, 0.35);
          if (!r.fit) F.fade(tl, r.body, 0.6, t + 0.6, 0.5);
        });
        F.fade(tl, e.magL.yes, 1, 2.6);
        F.fade(tl, e.magL.no, 1, 2.8);
        F.fade(tl, e.magL.foot2, 1, 3);
      },
    },
    { // 3 · clonal expansion
      enter(tl) {
        const e = E;
        dayDrive(tl, 2);
        F.fade(tl, [e.lab.match, e.lab.helper, e.lab.dc], 0, 0);
        e.f.foundA.forEach((f) => F.fade(tl, [f.held, f.help], 0, tAt(2, GEN0 + 0.1), 0.5));
        F.fade(tl, e.f.dc.w, 0, 0.3);
        e.clonesA.forEach((c) => F.fade(tl, c.w, 1, tAt(2, GEN0 + 0.2)));
        F.fade(tl, [e.lab.clones, e.lab.fol], 1, tAt(2, 6));
        // the lens draws back from the founder to its clone
        F.fade(tl, e.srcs.sel, 0, tAt(2, GEN0 - 0.2));
        F.fade(tl, e.srcs.clone, 1, tAt(2, 6.6));
        // the magnifier: one founder, then each generation as it is born
        F.fade(tl, [e.mag.fit.scene, e.mag.fit.labs], 0, 0, 0.35);
        F.fade(tl, [e.mag.tree.scene, e.mag.tree.labs], 1, 0.3, 0.35);
        const tr = e.mag.tree;
        F.fade(tl, [tr.t, tr.f1, tr.f2], 1, 0.3);
        tr.cols.forEach((c, gi) => { const t = gi === 0 ? 0.3 : tAt(2, Math.min(7.9, GEN0 + (gi - 1) * GAP * (gi > 3 ? 1.15 : 1))); F.fade(tl, [c.col, c.num], 1, t, 0.4); });
        F.fade(tl, e.meas.vPeak, 1, tAt(2, 7.6));
      },
    },
    { // 4 · plasma cells and antibody; the virus is cleared
      enter(tl) {
        const e = E;
        dayDrive(tl, 3);
        F.fade(tl, [e.lab.clones, e.lab.fol], 0, 0);
        const M = e.model, cells = M.plA.flat();
        e.f.plasma.forEach((q, i) => {
          const c = cells[i % cells.length], t = tAt(3, c.plasmaAt);
          tl.fromTo(q.w, { x: c.pos[0] - q.x, y: c.pos[1] - q.y }, { x: 0, y: 0, duration: 1.1, ease: MV, immediateRender: false }, t);
          F.fade(tl, q.w, 1, t, 0.35);
        });
        // two leave through the hilum for the bone marrow
        [e.f.plasma[1], e.f.plasma[3]].forEach((q, i) => {
          const t = tAt(3, LEAVE[i]);
          tl.to(q.w, { x: e.f.exit[0] - q.x, y: e.f.exit[1] - q.y, duration: 1.2, ease: 'power1.in' }, t);
          F.fade(tl, q.w, 0, t + 0.85, 0.35);
        });
        // and what they secrete drifts toward it
        e.f.abs.forEach((q, i) => { const t = tAt(3, 11.4 + i * 0.3); F.fade(tl, q.w, 1, t, 0.4); tl.to(q.w, { x: 0, y: 0, duration: 1, ease: MV }, t); });
        F.fade(tl, e.f.arrow, 1, tAt(3, 11));
        if (e.lab.plasma) F.fade(tl, e.lab.plasma, 1, tAt(3, 10.2));
        // antibody coats the pieces, which are cleared
        e.f.piecesA.forEach((q, i) => F.fade(tl, q.w, 0, tAt(3, 11 + i * 0.25), 0.6));
        F.fade(tl, e.srcs.clone, 0, 0.2);
        F.fade(tl, e.srcs.plasma, 1, tAt(3, 9.9));
        // the magnifier: a plasma cell's antibodies reach the virus and sit only on their own shape
        F.fade(tl, [e.mag.tree.scene, e.mag.tree.labs], 0, 0, 0.35);
        const pl = e.mag.plasma;
        F.fade(tl, [pl.scene, pl.labs], 1, 0.3, 0.35);
        F.fade(tl, [pl.t, pl.l1], 1, 0.4);
        pl.flying.forEach((f, i) => { F.fade(tl, f.w, 1, 0.6 + i * 0.4, 0.3); tl.to(f.w, { x: 0, y: 0, duration: 1.2, ease: MV }, 0.6 + i * 0.4); });
        pl.docked.forEach((d, i) => F.fade(tl, d, 1, 1.4 + i * 0.35, 0.4));
        F.fade(tl, pl.l2, 1, 1.8);
        F.fade(tl, pl.f1, 1, 2.8);
      },
    },
    { // 5 · contraction: most die, memory remains
      enter(tl) {
        const e = E;
        dayDrive(tl, 4);
        F.fade(tl, [e.lab.plasma, e.f.arrow], 0, 0);
        e.f.plasma.forEach((q, i) => { if (i !== 1 && i !== 3) F.fade(tl, q.w, 0, tAt(4, PL_END(i)), 0.6); });
        F.fade(tl, e.f.abs.map((q) => q.w), 0, tAt(4, 17), 0.6);
        e.clonesA.forEach((c) => F.fade(tl, c.w, 0.0, tAt(4, 26)));
        e.mem.forEach((m) => F.fade(tl, m.w, 1, tAt(4, m.c.memAt), 0.4));
        e.f.foundA.forEach((f, j) => F.fade(tl, f.cell, 0, tAt(4, e.model.memA[j][0].memAt), 0.4));
        F.fade(tl, e.lab.mem1, 1, tAt(4, 25));
        F.fade(tl, e.srcs.plasma, 0, 0.2);
        F.fade(tl, e.srcs.clone, 1, 0.6);
        F.fade(tl, e.srcs.clone, 0, tAt(4, 21), 0.4);
        F.fade(tl, e.srcs.mem, 1, tAt(4, 27.5), 0.4);
        // the magnifier: the tallies count down as the clones die
        F.fade(tl, [e.mag.plasma.scene, e.mag.plasma.labs], 0, 0, 0.35);
        const ta = e.mag.tally;
        F.fade(tl, [ta.scene, ta.labs, ta.t], 1, 0.3, 0.35);
        driveTally(tl, 1, 0, tAt(4, 15), tAt(4, 25) - tAt(4, 15));
        F.fade(tl, [ta.memL, ta.memG], 1, tAt(4, 24));
        F.fade(tl, [ta.stL, ta.stG], 1, tAt(4, 24.6));
        F.fade(tl, e.meas.vMem, 1, tAt(4, 28));
      },
    },
    { // 6 · months later, virus A again: memory and standing antibody
      enter(tl) {
        const e = E;
        const pre = ST[5].pre;
        dayDrive(tl, 5);
        F.fade(tl, e.lab.mem1, 0, 0);
        F.fade(tl, e.cards[0], 0, 0, 0.4);
        F.fade(tl, e.cards[1], 1, pre * 0.6);
        // the charts: the measured count gives way to pathogen and antibody
        F.fade(tl, e.meas.p, 0, 0, 0.5);
        F.fade(tl, e.ill.p, 1, pre * 0.5, 0.6);
        e.f.piecesA2.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1, ease: MV }, pre + i * 0.1); F.fade(tl, q.w, 1, pre + i * 0.1); F.fade(tl, q.w, 0, tAt(5, 3.4 + i * 0.18), 0.6); });
        e.f.plasma.forEach((q, i) => { tl.set(q.w, { x: 0, y: 0 }, 0.05); if (G.compact && (i === 1 || i === 3)) return;   // (the phone's medulla holds four)
          F.fade(tl, q.w, 1, tAt(5, 2.4 + i * 0.12), 0.45); });
        e.f.abs.forEach((q, i) => F.fade(tl, q.w, 1, tAt(5, 3.2 + i * 0.1), 0.45));
        e.clonesA2.forEach((c) => F.fade(tl, c.w, 1, tAt(5, 1.4)));
        F.fade(tl, e.lab.mem2, 1, pre + 0.4);
        F.fade(tl, e.srcs.mem, 0, pre);
        F.fade(tl, e.srcs.clone, 1, tAt(5, 3));
        // the magnifier: antibody binds at once, then every memory socket closes on its key
        const ta = e.mag.tally, ag = e.mag.again;
        F.fade(tl, [ta.scene, ta.labs], 0, 0, 0.35);
        F.fade(tl, [ag.scene, ag.labs, ag.t], 1, 0.3, 0.35);
        tl.to(ag.vir, { y: 0, duration: 1.2, ease: MV }, pre);
        ag.abs.forEach((a) => tl.to(a.w, { x: 0, y: 0, duration: 0.9, ease: MV }, pre + 0.2));
        ag.recs.forEach((r, i) => tl.to(r.w, { x: 0, y: 0, duration: 0.9, ease: MV }, pre + 1 + i * 0.12));
        F.fade(tl, ag.l2, 1, pre + 0.8);
        F.fade(tl, ag.l1, 1, pre + 1.6);
        // the chart: the second window's curves; the virus never reaches the band
        F.fade(tl, e.ill.lA, 1, tAt(5, 1.2));
        F.fade(tl, e.ill.lP, 1, tAt(5, 3.6));
      },
    },
    { // 7 · bacterium B: no memory fits; a first response from scratch
      enter(tl) {
        const e = E;
        const pre = ST[6].pre;
        dayDrive(tl, 6);
        F.fade(tl, [e.lab.mem2, e.ill.lA, e.ill.lP], 0, 0);
        F.fade(tl, e.cards[1], 0, 0, 0.4);
        F.fade(tl, e.cards[2], 1, pre * 0.6);
        F.fade(tl, [...e.f.plasma, ...e.f.abs].map((q) => q.w), 0, 0, pre);
        e.clonesA2.forEach((c) => F.fade(tl, c.w, 0, 0, pre));
        if (e.zone[1]) { F.fade(tl, e.zone[0], 0, 0, 0.4); F.fade(tl, e.zone[1], 1, pre); }
        // A's memory, now 27, steps back: pale
        e.mem2.forEach((m) => F.fade(tl, m.w, 1, pre * 0.4, pre * 0.6));
        for (const m of [...e.mem, ...e.mem2]) { F.fade(tl, m.live, 0, pre * 0.3, 0.6); F.fade(tl, m.pale, 1, pre * 0.3, 0.6); }
        F.fade(tl, e.lab.memB, 1, pre + 0.3);
        e.f.bact.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1.1, ease: MV }, pre + 0.1 + i * 0.12); F.fade(tl, q.w, 1, pre + 0.1 + i * 0.12); });
        e.f.foundB.forEach((f, j) => { const t = tAt(6, SEL_B[j]); F.fade(tl, [f.cell, f.held], 1, t, 0.35); F.fade(tl, f.help, 1, t + 0.3, 0.4); F.fade(tl, [f.held, f.help], 0, tAt(6, GEN0 + 0.1), 0.5); });
        e.clonesB.forEach((c) => F.fade(tl, c.w, 1, tAt(6, GEN0 + 0.2)));
        F.fade(tl, e.lab.matchB, 1, tAt(6, 7));
        F.fade(tl, e.srcs.clone, 0, 0.1);
        F.fade(tl, e.srcs.selB, 1, tAt(6, SEL_B[0]));
        F.fade(tl, e.srcs.selB, 0, tAt(6, GEN0 - 0.2));
        F.fade(tl, e.srcs.cloneB, 1, tAt(6, 6.6));
        // the chart: the two windows close up, and a third runs
        F.fade(tl, e.ill.two, 0, 0.1, 0.35);
        F.fade(tl, e.ill.three, 1, pre * 0.5);
        F.fade(tl, e.ill.lB, 1, tAt(6, 7));
        // the magnifier: B rises in; only its two naive matches close on their keys
        const ag = e.mag.again, bc = e.mag.bact;
        F.fade(tl, [ag.scene, ag.labs], 0, 0, 0.35);
        F.fade(tl, [bc.scene, bc.labs, bc.t], 1, 0.3, 0.35);
        tl.to(bc.bac, { y: 0, duration: 1.2, ease: MV }, pre);
        bc.recs.forEach((r, i) => tl.to(r.w, { x: 0, y: 0, duration: 0.9, ease: MV }, pre + 1 + i * 0.1));
        F.fade(tl, bc.l1, 1, pre + 1.6);
        F.fade(tl, bc.l2, 1, pre + 1.9);
      },
    },
  ];

  // ================================================================ stage and stepper
  const late = lateSteps(ctx, { steps: steps.map((q) => q.enter), reset: resets, names, around: steady });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 3.3: a lymph node whose B cells are selected by a pathogen, multiply, mostly die and leave memory cells, beside a magnified view and a chart' },
    draw,
    onLayout: () => { names.hide(); prime(() => stepper?.rebuild()); render(); names.sync(); },
  });
  await F.breathe();
  prime(() => { stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    scene,
    phases: [
      { label: 'First exposure', short: 'First', steps: [0, 1, 2, 3, 4] },
      { label: 'Pathogen A again', short: 'Again', steps: [5] },
      { label: 'A new pathogen', short: 'New pathogen', steps: [6] },
    ],
    onChange() { names.hide(); render(); names.syncAfter(stepper); },
  }); });
  late.start(stepper);
  names.sync();
  if (/[?&]cs-debug/.test(location.search)) fig.__cs = { get E() { return E; }, get cr() { return cr; }, S, render };
  return { destroy() { names.hide(); cr?.destroy(); } };
}
