// ch01-binding · Figure 1.3 "Fit, bind, release", on the Focus kit (assets/js/focus/).
//
// The subject is a living cell surface: its membrane bows across the plate, and the receptors stand in it, each
// with its own lean, height, breadth and spacing, at grabbing size, so the fit is read in the main view: the snug
// ligand's knob fills the receptor's pocket with its + over the pocket's −; the look-alike's half knob leaves a gap
// over the −, its + beside it; the wrong shape's flat face can only rest on the rim. Free ligands tumble at every
// angle above. Inside the cell each receptor's tail, a loose strand as long as it takes, comes down to one level and
// ends there in the signal, a green bead (there while bound, an empty dashed seat when not; the + is kept for charge),
// and from the bead hangs a thread, as long as its present binding has lasted ("Bound for": all from one straight 0 s
// line, against level lines every 5 s, to 20 s); a small key beside the words shows bead and thread together. The count and the signal bar below read occupancy. A lens,
// outside the cell, shows the ringed pair more than twice its size and as it leans, and says how it stands: seated,
// above the pocket, going in, pulled. The ring holds the lens's own paper, and the lens's tail turns to it. One deep
// ligand on a bench is the reader's own: drag it (mouse, touch, pen), tap it and then a pocket, or move it by
// keyboard into a pocket, and time its hold; until the first try a dotted path leads from it down onto the nearest empty
// pocket. Bound pairs are deep, the rest pale; the receptors, the bench and the readouts never move.
//   Step 1  Snug at the set amount: a seeded still of the model, threads of mixed length.
//   Step 2  The same 5 s on: one ligand of the field, named and timed over its pocket ("This one: bound
//           5 s"); most threads have grown, some bindings have turned over and the pocket refilled, and one
//           neighbour, labelled, has let go and tumbles off, its pocket empty; the other pairs at middle
//           strength. The reader's own ligand stays on the bench, ready to drag.
//   Step 3  Look-alike: fewer pockets full, every thread a stub; at the top amount nearly as many full.
//   Step 4  Wrong shape: flat ligands askew on rims at middle strength, nothing enters a pocket, the
//           tails stay silent.
// The Fit control morphs every ligand in place; the slider sets how many ligand molecules there are.
//
// The model (the draft's rates): capture 30 s⁻¹ for snug and look-alike, 1.5 s⁻¹ for the wrong shape,
// exponential dwell with mean 8, 0.8 and 0.08 s; a contact under 0.15 s is a touch, neither counted nor
// signalling. It takes two forms with one tuning:
//   · Play and Run 10 seconds run it in space: free ligands drift and tumble (a damped random walk), turn upright
//     as they come down on an empty pocket, and bind at the capture rate while they are in its capture zone. The
//     zone's area (a share of the field) and shape (its half width over its reach), per layout, are the tuned
//     parameters (simulateOccupancy() checks them). Molecules keep clear of one another by their outlines, and when
//     the run stops those still too close to a neighbour or a receptor ease apart (roomFor()).
//   · Each state is a still: a seeded draw of the same kinetics with the zone reduced to its measured
//     on-rate per free ligand (K1), found by stillFor() (counts on the model's mean, ages and events
//     from the draw); free ligands stand at seeded places, turned any way, scattered over the field (a fixed
//     sequence, so a still with more ligands keeps the places of one with fewer; from MANY on they are
//     drawn a little smaller and close up to make room, the field's edges left uneven).
// Nothing moves on its own: the model runs only on Play or Run 10 seconds.
//
// The reader's try is staged: while its ligand holds a pocket the rest of the field stays still and
// pale (a running model pauses), its clock stands over its pocket (in the close-up on phones), its thread
// grows, and the count is the still's plus its own. Its hold is an exponential draw from the fit's
// dwell, redrawn until it falls within 0.3–2.5 τ. When it ends, its thread stays as a ghost with its
// length until the next try or a control change, and the bench keeps each fit's last hold and tries.
// The hand moves on the kit's springs: near an empty pocket the snug knob is drawn down and in, the
// look-alike half as strongly, the flat face not at all; a seated ligand stretches before it comes free.
//
// The molecules are the kit's teaching pair, receptor() and ligand({ from: 'seat' }), each instance set in its own
// affine frame. The figure's own: the charges, the tail with its signal and "Bound for" thread, the ring round the pair
// in the lens, the lens's tail, and the drag, tap and keyboard handling.
import * as F from '../focus/index.js';
import { fixedStep, rateToP } from './shared/agents.js';

const { INK, ROLE, I, el, g, fx } = F;
const D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 740 }, tablet: { w: 600, h: 800 }, compact: { w: 328, h: 816 } };

// ====================================================================== the model
export const FITS = {
  snug: { name: 'Snug', tau: 8, kCap: 30 },
  look: { name: 'Look-alike', tau: 0.8, kCap: 30 },
  wrong: { name: 'Wrong shape', tau: 0.08, kCap: 1.5 },
};
const KINDS = ['snug', 'look', 'wrong'];
const SNAP = 0.15;              // s: a contact shorter than this is a touch: not counted, no signal
export const K1 = 0.028;        // stills: binding per empty receptor per free ligand per s, at capture 30 s⁻¹
export const ZONE = 0.0048;     // Play: a capture zone's area as a share of the field the ligands roam (phones; each layout tunes its own)
const HOLD = [0.3, 2.5];        // the reader's hold, × τ (an exponential draw, redrawn into this window)
const LATER = 5;                // s: step 2 is this long after step 1
const LANE = 20;                // s: the "Bound for" scale's end (no state shows a longer binding)
const WAY_END = 7;              // px: how far over a pocket's mouth the reader's path stops
const REST = 0.6;               // s: how long a wrong-shape try visibly rests on the rims
const RANGE = { wide: { min: 4, max: 80, def: 20 }, compact: { min: 3, max: 54, def: 14 } };
const STEP_FIT = ['snug', 'snug', 'look', 'wrong'];
const DRIFT = { v: 9, gamma: 2.2, kick: 3, spin: 150 };   // nm/s rms speed, 1/s damping, nm/s upward kick on release, the tumbling's noise
/** the fit in the hand (nm): pull, the share of the way to the seat an empty pocket draws the ligand when
 *  close; need, the pull that frees a seated one; give, how far it stretches before it comes free */
const FEEL = { snug: { pull: 0.9, need: 5, give: 1.3 }, look: { pull: 0.45, need: 2.2, give: 0.8 }, wrong: { pull: 0, need: 0, give: 0 } };

// ====================================================================== the pair (nm, the frame of the kit's receptor)
// (x, y) is the middle of a pocket's mouth, where a seated ligand's origin lies; y grows down. The mouth is SEAT
// above the receptor's foot. A ligand's body reaches BODY above it and HW to either side, its knob DEPTH into the
// pocket; RIM is where the pocket's two lips stand (nm from its axis, nm above its mouth). A free ligand turns about
// its middle, MID above its origin.
const LENS_SEAT = 0.45;          // nm: how far below the lens's centre the pocket's mouth lies
const PAN = { x: 0.5, y: 0.35, at: 0.45 };   // nm: how far the lens moves over to keep a flat face that leans to one side (by `at` or more) whole
const HW = 2.4, DEPTH = 1.1, SEAT = 6.6, BODY = 2.86, RIM = { x: 1.5, u: 0.14 }, MID = 0.88, HH = 1.98;
/**
 * How each receptor differs from the next: its pocket's step off the even pitch (a share of it), its own lean (degrees, on
 * top of the membrane's slope: its foot moves, its pocket stays), how far it stands out of the membrane (nm), its breadth
 * and its height (factors). A ligand in its pocket takes its breadth and height, so that the fit stays exact.
 */
const STAND = [
  [0, 0.5, 0.12, 1.03, 0.98], [0.04, -4, -0.38, 0.96, 1.02], [0, 5, 0.42, 1.0, 1.03], [0.06, 1.5, -0.12, 1.05, 0.96],
  [0, -6, 0.36, 0.97, 1.02], [-0.03, 3, -0.42, 1.02, 0.98], [0.04, 6.5, 0.24, 0.96, 1.04], [0.02, -4.5, -0.25, 1.04, 0.97],
  [0.07, -7.5, 0.45, 0.98, 1.0], [0.02, 1, -0.4, 1.03, 1.01], [0.05, -5, 0.3, 0.97, 0.97], [0, 2, -0.12, 1.01, 1.03],
];
/** a turn (degrees) as the shortest one */
const turn = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
/**
 * The room a molecule takes: a convex outline (nm; x across, u up from the pocket's mouth) round the whole ligand, knob
 * and all, and round the top of an empty receptor. hull(P, s, pts): that outline as it stands at P = { x, y, rot, k, wx, wy };
 * apart(A, B): the gap between two of them (px; < 0: they overlap), its direction from A to B left in AX.
 */
const LIG_HULL = [[-0.72, -1.08], [-2.1, 0.36], [-2.44, 1.04], [-2.06, 2.42], [-1.4, 2.88], [0.32, 2.8], [1.76, 2.66], [2.34, 2.1], [2.4, 1.2], [1.86, 0.6], [0.72, -1.08]];
const HEAD_HULL = [[-2.5, -2.2], [-2.5, -0.6], [-2.04, 0.02], [-1.5, 0.2], [1.5, 0.2], [2.14, -0.14], [2.5, -2.2]];
const AX = [1, 0];
function hull(P, s, pts = LIG_HULL) {
  const a = (P.rot || 0) * D2R, c = Math.cos(a), sn = Math.sin(a), kx = s * (P.k ?? 1) * (P.wx ?? 1), ky = s * (P.k ?? 1) * (P.wy ?? 1);
  const p = pts.map(([x, u]) => [c * x * kx + sn * u * ky, sn * x * kx - c * u * ky]), n = [];
  let ox = 0, oy = 0, r = 0;
  for (const q of p) { ox += q[0] / p.length; oy += q[1] / p.length; }
  for (const q of p) r = Math.max(r, Math.hypot(q[0] - ox, q[1] - oy));
  p.forEach((q, i) => {
    const w = p[(i + 1) % p.length], ex = w[0] - q[0], ey = w[1] - q[1], l = Math.hypot(ex, ey) || 1;
    let nx = ey / l, ny = -ex / l;
    if (nx * (q[0] - ox) + ny * (q[1] - oy) < 0) { nx = -nx; ny = -ny; }
    n.push([nx, ny, nx * q[0] + ny * q[1]]);
  });
  return { P, p, n, ox, oy, r };
}
function apart(A, B) {
  const dx = B.P.x - A.P.x, dy = B.P.y - A.P.y;
  let m = -Infinity;
  for (const [nx, ny, o] of A.n) {
    let v = Infinity;
    for (const q of B.p) v = Math.min(v, (q[0] + dx) * nx + (q[1] + dy) * ny);
    if (v - o > m) { m = v - o; AX[0] = nx; AX[1] = ny; }
  }
  for (const [nx, ny, o] of B.n) {
    let v = Infinity;
    for (const q of A.p) v = Math.min(v, (q[0] - dx) * nx + (q[1] - dy) * ny);
    if (v - o > m) { m = v - o; AX[0] = -nx; AX[1] = -ny; }
  }
  return m;
}
/** push free molecules (hulls) apart, and off the fixed ones, until each has `gap` px of air or `turns` are spent;
 *  move(P, dx, dy) moves one and keeps it where it may be; off(P, d, ax): the push (px) off a fixed one that is d too near
 *  along ax. → whether all have it */
function makeRoom(free, fixed, gap, move, turns, off = null) {
  const near = (A, B) => { const r = A.r + B.r + gap; return Math.abs(B.P.x + B.ox - A.P.x - A.ox) < r && Math.abs(B.P.y + B.oy - A.P.y - A.oy) < r; };
  for (let it = 0; it < turns; it++) {
    let worst = 0;
    free.forEach((A, i) => {
      for (const B of fixed) {
        if (!near(A, B)) continue;
        const d = gap - apart(A, B);
        if (d > 0) { worst = Math.max(worst, d); move(A.P, ...(off ? off(A.P, d, AX) : [-AX[0] * d, -AX[1] * d])); }
      }
      for (let j = i + 1; j < free.length; j++) {
        const B = free[j];
        if (!near(A, B)) continue;
        const d = (gap - apart(A, B)) / 2;
        if (d > 0) { const [x, y] = AX; worst = Math.max(worst, 2 * d); move(A.P, -x * d, -y * d); move(B.P, x * d, y * d); }
      }
    });
    if (worst < 0.1) return true;
  }
  return false;
}
const PROFILE = { snug: 'notch', look: 'half', wrong: 'flat' };
// where the charges sit (nm from the axis): the pocket's − under its right half, so the snug knob's right
// half carries the +; the look-alike keeps only the left half and its + sits there
const CHARGE = { pocket: 0.45, snug: 0.45, look: -0.45, wrong: null };
/** the emphasis of what is not bound: paler than the kit's context, so that the bound pairs lead a row of twelve */
const CTX = 0.34;
/** the "Bound for" thread: the signal's green let down toward the ink, so that it reads as the signal's own and not as the bead */
const HOLD_INK = { lit: F.mix(F.MOL.go.base, F.INK3, 0.35), line: F.mix(F.MOL.go.deep, F.INK2, 0.35) };
/** the cell's inside, deep enough to stand off the plate; the "Bound for" lines on it; the signal bar's four tiers, tints of its green */
const CYTOPLASM = F.mix(INK.plate, F.MEMB.base, 0.72);
const LINE_INK = F.mix(CYTOPLASM, F.INK3, 0.4), GO_TRACK = [0.14, 0.24, 0.34, 0.44].map((k) => F.mix(INK.paper, F.MOL.go.base, k));
/** a charge: bare paper strokes on the molecule (no disc, no ring), so it never reads as the signal */
function chargeMark(p, x, y, a, sign) {
  const w = Math.max(1.5, a * 0.44);
  return el('path', { d: `M${fx(x - a)},${fx(y)}H${fx(x + a)}${sign > 0 ? `M${fx(x)},${fx(y - a)}V${fx(y + a)}` : ''}`, fill: 'none', stroke: INK.paper, 'stroke-width': fx(w), 'stroke-linecap': 'round' }, p);
}
/** how far an emphasis stands between pale (0) and deep (1) */
const depth = (e) => clamp((e - CTX) / (1 - CTX), 0, 1);
/** a turn as the light on a molecule takes it: in steps of 10 degrees */
const lightOf = (rot) => Math.round(rot / 10) * 10;
const markSize = (s) => Math.max(2.3, 0.3 * s);
/**
 * mover(p, { kind, s }): the kit's ligand with its charge, in its own frame (origin: the middle of the pocket's
 * mouth), so that it can move, turn and change fit in place: place(x, y, rot), shape(from, to, m) and paint(e)
 * (e its emphasis; a its opacity, only for fading in and out). k: its size (a crowd's free ones are drawn smaller);
 * wx, wy: its own breadth and height (factors); base: the turn of the frame it is drawn in, for its light.
 * rot, e: the turn and the emphasis it is first shown at, so that it is drawn once.
 */
function mover(p, { kind = 'snug', s = 10, rot = 0, e = null }) {
  const grp = g(p), own = g(grp);
  const V = {
    grp, s, kind, x: 0, y: 0, rot: 0, k: 1, wx: 1, wy: 1, base: 0, a: 1, e: 1, at: 0,
    drawing: { grp: own, lig: F.ligand(own, { x: 0, y: 0, s, dir: -1, from: 'seat', profile: PROFILE[kind], rot: lightOf(rot), emph: e == null ? undefined : Math.round(e * 20) / 20 }), mark: chargeMark(own, 0, 0, markSize(s), +1) },
    place(x, y, rot) {
      V.x = x; V.y = y; V.rot = rot;
      const kx = V.k * V.wx, ky = V.k * V.wy;
      grp.setAttribute('transform', `translate(${fx(x)},${fx(y)})${Math.abs(rot) > 0.01 ? ` rotate(${fx(rot)})` : ''}${Math.abs(kx - 1) + Math.abs(ky - 1) > 0.002 ? ` scale(${kx.toFixed(3)},${ky.toFixed(3)})` : ''}`);
      V.drawing.lig.light(lightOf(rot + V.base)); upright();
    },
    shape(a, b, m) {
      const { lig, mark } = V.drawing, ca = CHARGE[a], cb = CHARGE[b];
      lig.shape(PROFILE[a], PROFILE[b], m);
      const op = ca == null && cb == null ? 0 : ca == null ? m : cb == null ? 1 - m : 1;
      V.at = ((ca ?? cb) + ((cb ?? ca) - (ca ?? cb)) * m) * s; upright();
      mark.style.display = op < 0.02 ? 'none' : '';
      mark.setAttribute('opacity', fx(op));
    },
    paint(e = V.e) {
      grp.style.opacity = V.a > 0.995 ? '' : fx(V.a); grp.style.visibility = V.a < 0.02 ? 'hidden' : '';
      V.drawing.lig.paint(e);
    },
    /** take over another mover's drawing as it stands (its fit, light and depth), so that nothing is drawn again */
    take(d) { if (d === V.drawing) return; V.drawing = d; grp.insertBefore(d.grp, grp.firstChild); },
  };
  /** the + leans with a seated ligand, as the pocket's − does, and stands upright on one that tumbles */
  function upright() {
    const r = turn(V.rot), back = r * sstep(12, 34, Math.abs(r));
    V.drawing.mark.setAttribute('transform', `translate(${fx(V.at)},${fx((DEPTH - 0.5) * s)})${Math.abs(back) > 0.01 ? ` rotate(${fx(-back)})` : ''}`);
  }
  V.shape(kind, kind, 0);
  return V;
}
/**
 * site(p, { s, at, emph }): the kit's receptor with its pocket's charge, about the middle of its pocket's mouth, set at
 * a pose at = { x, y, rot, wx, wy }; drawn twice, pale (emph) and deep: set(e) fades the deep one in over the pale one
 * (e from CTX to 1), so the membrane never shows through it. Each look is drawn when it first shows; fill() draws what
 * is left (→ whether anything was). light(rot): for a frame that turns.
 */
function site(p, { s, at = null, emph = CTX }) {
  const grp = g(p, at ? { transform: `translate(${fx(at.x)},${fx(at.y)}) rotate(${fx(at.rot)}) scale(${at.wx.toFixed(3)},${at.wy.toFixed(3)})` } : {});
  const o = { x: 0, y: SEAT * s, s, dir: -1, labels: false, rot: at ? at.rot : 0 };
  const mark = chargeMark(grp, CHARGE.pocket * s, (DEPTH + 0.62) * s, markSize(s), -1);
  let pale = null, deep = null, turned = null, now = emph;
  const look = (own, over) => { const r = F.receptor(grp, own); grp.insertBefore(r.grp, over); if (turned != null) r.light(turned); return r; };
  const R = { grp, light(rot) { turned = rot; pale?.light(rot); deep?.light(rot); }, set(e) {
    const t = depth(now = e);
    if (t <= 0.995) pale ??= look({ ...o, emph }, deep?.grp || mark);
    if (t >= 0.005) deep ??= look(o, mark);
    if (pale) pale.grp.style.display = t > 0.995 ? 'none' : '';
    if (deep) { deep.grp.style.display = t < 0.005 ? 'none' : ''; deep.grp.setAttribute('opacity', fx(t)); }
  }, fill() {
    if (pale && deep) return false;
    pale ??= look({ ...o, emph }, deep?.grp || mark); deep ??= look(o, mark);
    R.set(now);
    return true;
  } };
  return R;
}
/** the receptor's tail from its helix's inner end (x0, y0) to its signal (x1, y1): a loose strand, cased like the kit's
 *  stalks, swaying first to one side (sway 1 or −1), a long one more than once */
function tailStrand(p, [x0, y0], [x1, y1], s, sway) {
  const a = 0.5 * s * sway, n = Math.max(1, Math.round((y1 - y0) / (2.2 * s))), w = Math.max(2.2, 0.32 * s), at = (t, dx) => `${fx(lerp(x0, x1, t) + dx)},${fx(lerp(y0, y1, t))}`;
  const d = `M${at(0, 0)}${Array.from({ length: n }, (_, k) => `C${at((k + 0.42) / n, a)} ${at((k + 0.58) / n, -a)} ${at((k + 1) / n, 0)}`).join('')}`;
  const under = el('path', { d, fill: 'none', 'stroke-width': fx(w + 2), class: 'fk-pen' }, p), top = el('path', { d, fill: 'none', 'stroke-width': fx(w) }, p);
  return { set(e) { under.setAttribute('stroke', F.inkAt(e)); top.setAttribute('stroke', F.quiet(F.MOL.pd1, e).base); } };
}
/**
 * the signal at the end of a tail: a bead in the go colour (a phosphate's place), inked and lit like the proteins, there
 * while the receptor holds a ligand; without it the bead's seat, an empty dashed ring. set(on, e): e its emphasis.
 */
function signalBead(p, x, y, r) {
  const seat = g(p), lit = g(p), form = [I.ellipse(x, y, r, r * 0.95, 0, 12)];
  const ring = el('circle', { cx: x, cy: y, r: r - 0.4, fill: 'none', 'stroke-width': 1.1, 'stroke-dasharray': '2.6 2.2' }, seat);
  const body = el('path', { d: I.chainsD(form, 2) }, lit), shade = el('path', { d: I.halfTone(form, I.LIGHT, r * 0.62), 'fill-rule': 'evenodd' }, lit);
  const shine = el('path', { d: I.toD(I.ellipse(x - r * 0.36, y - r * 0.4, r * 0.3, r * 0.17, -42), 2) }, lit);
  const pen = el('path', { d: I.ring(form, 1.2, I.LIGHT, 2, 0.7, 1.6), 'fill-rule': 'evenodd', class: 'fk-pen' }, lit);
  return { grp: lit, set(on, e) {
    const T = F.quiet(F.MOL.go, e);
    lit.style.display = on ? '' : 'none'; seat.style.display = on ? 'none' : '';
    body.setAttribute('fill', T.base); shade.setAttribute('fill', T.deep); shine.setAttribute('fill', F.mix(T.base, INK.paper, 0.6)); pen.setAttribute('fill', F.inkAt(e));
    ring.setAttribute('stroke', F.mix(INK.lead, INK.plate, 0.35 * (1 - depth(e))));
  } };
}
/** the thread that hangs from a signal, as long as its binding has lasted: flat where it starts (the 0 s line), round where
 *  it ends. d(x, y, w, h): its outline; thread(p, w): the drawing, set(x, y, h) */
const threadD = (x, y, w, h) => { const r = Math.min(w / 2, h); return `M${fx(x - w / 2)},${fx(y)}V${fx(y + h - r)}Q${fx(x - w / 2)},${fx(y + h)} ${fx(x)},${fx(y + h)}Q${fx(x + w / 2)},${fx(y + h)} ${fx(x + w / 2)},${fx(y + h - r)}V${fx(y)}Z`; };
function thread(p, w) {
  const body = el('path', { d: 'M0,0', fill: HOLD_INK.lit, stroke: HOLD_INK.line, 'stroke-width': 0.9 }, p);
  return { body, set(x, y, h) { body.setAttribute('d', threadD(x, y, w, h)); } };
}
/** the ring round the pair that the lens shows: the lens again, small, its rim lighter and its paper laid under the
 *  receptors (in `under`). set(x, y), show(on) */
function lensRing(p, under, r) {
  const disc = el('circle', { r, fill: INK.paper, class: 'fk-ground' }, under), grp = g(p);
  el('path', { d: I.ring([I.ellipse(0, 0, r, r, 0, 16)], 1.15, I.LIGHT, 2, 0.7, 1.7), fill: INK.pen, 'fill-rule': 'evenodd', class: 'fk-pen' }, grp);
  return {
    set(x, y) { for (const q of [disc, grp]) q.setAttribute('transform', `translate(${fx(x)},${fx(y)})`); },
    show(on) { for (const q of [disc, grp]) q.style.display = on ? '' : 'none'; },
  };
}
/** the lens's tail, a short point of its paper outside the rim (drawn under the lens) that turns to the ring. aim(x, y):
 *  left out where it would stand on the lens's words, with the ring under them */
function lensTail(p, { cx, cy, r, name }) {
  const X = fx(r * 0.98), Y = r * 0.13, side = (k) => `${fx(r * 1.04)},${fx(k * Y * 0.42)}`;
  const grp = g(p);
  el('path', { d: `M${X},${fx(-Y)}Q${side(-1)} ${fx(r * 1.21)},0Q${side(1)} ${X},${fx(Y)}`, fill: INK.paper, stroke: INK.pen, 'stroke-width': 1.3, 'stroke-linejoin': 'round', class: 'fk-pen' }, grp);
  return { aim(x, y) {
    const a = Math.atan2(y - cy, x - cx) / D2R, on = x != null && !(a > 55 && a < (name ? 125 : 140));
    grp.style.display = on ? '' : 'none';
    if (on) grp.setAttribute('transform', `translate(${fx(cx)},${fx(cy)}) rotate(${fx(a)})`); else grp.removeAttribute('transform');
  } };
}

// ====================================================================== geometry per layout (pure numbers)
// foot: the membrane's outer face at its crest (x = xc); sag: how far it falls by the stage's edge; ripple: the height
// and length (px) of its small unevenness; lean, step: how much of STAND's lean and step the pitch leaves room for. tail: the strand
// between membrane and signal (nm); chipR the signal's radius; many: the size of the free ligands from MANY on, soft: how
// uneven their field's edges are (px).
// field: where the stills' free ligands stand (its bottom follows the receptors' tops and keeps a band over them clear
// for the clock); keep: boxes no ligand enters (bench, tags, close-up, names); keepCrowd: the same for a
// crowd, closer round the words; roam: more boxes the run avoids; gutter: left of it, in the column of words, a free
// ligand stands only in a crowd; nook: right of it and below it, the run's narrow way in under the lens's words.
function geo(name, zone = null, aspect = null) {
  const D = name === 'desktop', T = name === 'tablet';
  const G = D ? {
    s: 12, R: 12, x0: 166, pitch: 82.6, foot: 436, xc: 590, sag: 58, ripple: [3, 47], lean: 0.8, step: 1, chipR: 8.5, tail: 1, many: 0.72, soft: 14, barW: 7, band: 38, pk: 0.86, zone: 0.0046, za: 0.8,
    lane: { pxs: 4, x0: 146, x1: 1112, ticks: [0, 5, 10, 15, 20], mid: 5, gapW: 18 },
    field: { x: 8, y: 44, w: 1136 },
    keep: [{ x: 20, y: 50, w: 376, h: 134 }, { x: 916, y: 0, w: 236, h: 336 }],
    keepCrowd: [{ x: 96, y: 50, w: 300, h: 130 }, { x: 20, y: 50, w: 90, h: 100 }, { x: 928, y: 0, w: 224, h: 274 }, { x: 960, y: 266, w: 192, h: 66 }],
    roam: [{ x: 0, y: 352, w: 124, h: 90 }], gutter: 120, nook: { x: 916, y: 300 },
    home: [66, 116], way: [0, 480], seed: 50,
    bench: { x: 108, y: 74, rowX: 108, rowY: 116, step: 18, colW: 92, pxs: 4, wide: true, maxX: 394 },
    loupe: { cx: 1036, cy: 168, r: 100, s: 27, name: true, clock: null },
    rims: [9, 2, 6],
    ro: { x: 166, y: 660, bx: 478, by: 676, bw: 360 },
  } : T ? {
    s: 7.4, R: 12, x0: 40, pitch: 47.2, foot: 520, xc: 306, sag: 27, ripple: [1.6, 30], lean: 0.8, step: 1, chipR: 6.6, tail: 1.5, many: 0.86, soft: 12, barW: 5.5, band: 34, pk: 0.92, zone: 0.0032, za: 0.3,
    lane: { pxs: 3, x0: 12, x1: 588, ticks: [0, 10, 20], mid: 5, gapW: 16 },
    field: { x: 8, y: 44, w: 584 },
    keep: [{ x: 6, y: 50, w: 420, h: 130 }, { x: 440, y: 0, w: 160, h: 250 }, { x: 6, y: 354, w: 92, h: 58 }],
    keepStill: [{ x: 0, y: 408, w: 28, h: 50 }],
    roam: [],
    home: [36, 106], way: [110, 330], seed: 122,
    bench: { x: 70, y: 72, rowX: 70, rowY: 114, step: 18, colW: 84, pxs: 3, wide: true, maxX: 424 },
    loupe: { cx: 516, cy: 138, r: 74, s: 20, name: false, clock: null },
    rims: [9, 2, 6],
    ro: { x: 12, y: 722, bx: 214, by: 738, bw: 374 },
    recLabel: { x: 12, y: 372 }, keyY: 676,
  } : {
    s: 6.2, R: 8, x0: 29, pitch: 39.3, foot: 520, xc: 170, sag: 14, ripple: [1.1, 21], lean: 0.45, step: 0.5, chipR: 6.2, tail: 1.5, many: 0.92, soft: 8, barW: 5, band: 24, pk: 0.92, zone: ZONE, za: 1.25,
    lane: { pxs: 3, x0: 8, x1: 320, ticks: [0, 10, 20], mid: 3, gapW: 14 },
    field: { x: 6, y: 44, w: 316 },
    keep: [{ x: 6, y: 50, w: 212, h: 142 }, { x: 180, y: 0, w: 148, h: 222 }, { x: 138, y: 180, w: 190, h: 42 }, { x: 6, y: 360, w: 92, h: 58 }],
    keepStill: [{ x: 0, y: 414, w: 16, h: 50 }],
    roam: [],
    home: [30, 96], way: [95, 200], seed: 166,
    bench: { x: 58, y: 72, rowX: 12, rowY: 128, step: 16, colW: 84, pxs: 2, wide: false, maxX: 200 },
    loupe: { cx: 263, cy: 120, r: 59, s: 16.8, name: false, clock: [322, 200] },
    rims: [5, 2],
    ro: { x: 12, y: 726, bx: 12, by: 764, bw: 304 },
    recLabel: { x: 12, y: 378 }, keyY: 662,
  };
  const { s } = G, w0 = LAYOUTS[name].w;
  G.name = name;
  G.th = F.SYN.th * s;
  // the membrane's bow and its rise and fall (px below the crest), and its slope (degrees)
  const [amp, len] = G.ripple, bow = (x) => G.sag * ((x - G.xc) / (w0 / 2)) ** 2, raw = (x) => bow(x) + amp * (Math.sin(x / len + 0.6) + 0.5 * Math.sin(x / (0.43 * len) + 2));
  G.wave = (x) => raw(x);
  G.wave.slope = (x) => Math.atan2(raw(x + 1) - raw(x - 1), 2) / D2R;
  G.face = (x) => G.foot + raw(x);
  // the receptors: at[i] = { x, y } the middle of a pocket's mouth, rot its lean, wx and wy its breadth and height; tail
  // its helix's inner end; chip its signal, on the 0 s line
  G.at = Array.from({ length: G.R }, (_, i) => {
    const [step, lean, rise, wx, wy] = STAND[i], x = G.x0 + (i + step * G.step) * G.pitch, up = (SEAT * wy + rise) * s, down = (SEAT + 4.1) * wy * s;
    // the foot that a pocket at x stands on, for the lean the membrane gives it there
    let foot = x, rot = 0;
    for (let k = 0; k < 4; k++) { rot = clamp(0.8 * G.wave.slope(foot) + lean * G.lean, -10, 10); foot = x - Math.sin(rot * D2R) * up; }
    const sn = Math.sin(rot * D2R), c = Math.cos(rot * D2R), P = { x, y: G.face(foot) - c * up, rot, wx, wy, sn, c };
    P.tail = [P.x - sn * down, P.y + c * down];
    P.chip = [P.tail[0] - 0.25 * sn * down * 0.3, 0];
    return P;
  });
  // the 0 s line, straight and level, as far down as the tail that stands lowest on the bow needs; every signal sits on it
  G.zero = Math.max(...G.at.map((P) => G.foot + bow(P.chip[0]))) + G.th + G.tail * s + 2 * G.chipR + 0.8;
  for (const P of G.at) P.chip[1] = G.zero - G.chipR - 0.8;
  G.xs = G.at.map((q) => q.x);
  G.gap = Math.min(...G.xs.slice(1).map((x, i) => x - G.xs[i]));       // the least step between two pockets
  /** the height of the pockets' mouths at x (their mean line); of the field's floor in the stills */
  G.seatLine = (x) => G.face(x) - SEAT * s;
  G.fieldFloor = (x) => G.seatLine(x) - (BODY + 0.5 * DEPTH) * s - G.band;
  /** a point in pocket i's own frame: { dx, lift } in nm across its mouth and above it; and back to the stage */
  G.local = (i, x, y) => { const P = G.at[i], dx = x - P.x, dy = y - P.y; return { dx: (P.c * dx + P.sn * dy) / s, lift: (P.sn * dx - P.c * dy) / s }; };
  G.page = (i, dx, lift) => { const P = G.at[i]; return { x: P.x + (P.c * dx + P.sn * lift) * s, y: P.y + (P.sn * dx - P.c * lift) * s }; };
  G.nearest = (x) => { let b = 0; for (let i = 1; i < G.R; i++) if (Math.abs(x - G.xs[i]) < Math.abs(x - G.xs[b])) b = i; return b; };
  G.hw = HW * s;
  // the ring round the pair in the lens takes in what the lens does, as far as the next receptor lets it
  G.ringR = Math.min((G.loupe.r / G.loupe.s) * s, G.gap - (D || T ? 2.35 : 2.77) * s);
  G.clockY = (i) => G.at[i].y - LENS_SEAT * s - G.ringR - 8;       // the clock over a pocket and its ring (baseline)
  G.lane.max = LANE;
  G.lane.cx = (G.at[G.lane.mid].chip[0] + G.at[G.lane.mid + 1].chip[0]) / 2;
  G.maxN = (D || T ? RANGE.wide : RANGE.compact).max;
  G.places = places(G);
  // where the run's free ligands may go: their middles, a half extent inside the field, down to the mouths' line
  const f = G.field, mid = (f.x + f.w / 2);
  G.lowest = (x, reach) => G.seatLine(x) - 0.35 * s - reach;           // the lowest a ligand's middle goes, reach px from its bottom
  const area = (f.w - 2 * G.hw) * (G.lowest(mid, HH * s) + G.sag / 3 - f.y - HH * s);
  // the boxes the run keeps clear of; one that comes near the field's edge reaches past it, so that nothing is caught between
  const reach = 2.4 * G.hw, wall = (k) => ({
    x0: k.x < f.x + reach ? -1e4 : k.x, x1: k.x + k.w > f.x + f.w - reach ? 1e4 : k.x + k.w,
    y0: k.y < f.y + reach ? -1e4 : k.y, y1: k.x + k.w < G.xs[0] && k.y + k.h > G.lowest(k.x, 0) - reach ? 1e4 : k.y + k.h,
  });
  G.walls = { thin: [...G.keep, ...G.roam, ...(G.gutter ? [{ x: 0, y: 60, w: G.gutter, h: 400 }] : [])].map(wall), crowd: [...(G.keepCrowd || G.keep), ...G.roam].map(wall) };
  // the zone's shape: zx (half its width) = za × zy (its reach above the lowest place); its area is the tuned share
  const za = aspect ?? G.za;
  G.zone = { zy: Math.sqrt(((zone ?? G.zone) * area) / (2 * za)) };
  G.zone.zx = za * G.zone.zy;
  /** any place in the field, for a ligand that enters a run */
  G.somewhere = (r) => { const x = lerp(f.x + G.hw, f.x + f.w - G.hw, r()); return { x, y: lerp(f.y + BODY * s, G.lowest(x, HH * s), r()) }; };
  return G;
}
/**
 * The stills' free places: a fixed seeded sequence of ligands turned any way, scattered over the field, clear of
 * the keep-out boxes, each the best of several random candidates (the one farthest, edge to edge, from
 * those placed before it and from the field's edges): of a few for the first ones, so that a thin field is
 * scattered unevenly, of many for the rest, which must find what room is left. thin: the first MANY, clear of one
 * another; crowd: all of them at the crowd's size (many), the first ones moved over a little for the rest, each kept its own
 * distance (up to soft) from the edges, so that the field ends unevenly.
 * Each place: { x, y, rot } (the seat face's centre), wx and wy (its own breadth and height), its box { cx, cy, ex, ey }
 * (centre, half extents) and its number n. The thin field takes the places in the words' column last.
 * The search takes long and always ends the same, so its results are kept (FOUND, at the end of this file) with a sign of the
 * numbers they were found from, placesOf(G); a layout that has been changed since is searched again.
 */
const PLACES = new Map(), MANY = 40, placesOf = (G) => seedOf(JSON.stringify([G.seed, G.s, G.pk, G.many, G.soft, G.gutter, G.maxN, G.band, G.foot, G.sag, G.ripple, G.xc, G.field, G.keep, G.keepStill, G.keepCrowd]));
function places(G) {
  if (PLACES.has(G.name)) return PLACES.get(G.name);
  const found = FOUND.places[G.name];
  if (found?.of === placesOf(G)) {   // searched before, for this very geometry
    const own = (list, k, pk, more) => list.map(([x, y, rot, wx, wy, n]) => {
      const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), hx = G.hw * pk * k, hy = (((BODY + 0.55 * DEPTH) * G.s) / 2) * pk * k, oy = (((0.55 * DEPTH - BODY) * G.s) / 2) * k;
      return { x, y, rot, wx, wy, n, cx: x - sn * oy, cy: y + c * oy, ex: hx * Math.abs(c) + hy * Math.abs(sn), ey: hx * Math.abs(sn) + hy * Math.abs(c), ...more };
    });
    const P = { thin: own(found.thin, 1, G.pk), crowd: own(found.crowd, G.many, 1, { k: G.many }) };
    PLACES.set(G.name, P);
    return P;
  }
  const r = F.rng(G.seed), s = G.s, f = G.field;
  let boxes = [...G.keep, ...(G.keepStill || [])];
  // the footprint: the body and the upper half of its knob, a little smaller where a field must hold many
  let hx, hy, oy;
  const size = (k, pk) => { hx = G.hw * pk * k; hy = (((BODY + 0.55 * DEPTH) * s) / 2) * pk * k; oy = (((0.55 * DEPTH - BODY) * s) / 2) * k; };
  size(1, G.pk);
  const make = (x, y, rot, pad = 0) => {
    const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    const cx = x - sn * oy, cy = y + c * oy;
    return { x, y, rot, pad, cx, cy, c, sn, ex: hx * Math.abs(c) + hy * Math.abs(sn), ey: hx * Math.abs(sn) + hy * Math.abs(c) };
  };
  const gapTo = (q, b) => Math.max(b.x - (q.cx + q.ex), q.cx - q.ex - (b.x + b.w), b.y - (q.cy + q.ey), q.cy - q.ey - (b.y + b.h)) - q.pad;
  const floorOf = (q) => Math.min(G.fieldFloor(q.cx - q.ex), G.fieldFloor(q.cx), G.fieldFloor(q.cx + q.ex)), low = Math.max(G.fieldFloor(f.x), G.fieldFloor(f.x + f.w));
  const wall = (q) => Math.min(Math.min(q.cx - q.ex - f.x, f.x + f.w - q.cx - q.ex, q.cy - q.ey - f.y, floorOf(q) - q.cy - q.ey) - q.pad, ...boxes.map((b) => gapTo(q, b)));
  const proj = (Q, nx, ny) => hx * Math.abs(Q.c * nx + Q.sn * ny) + hy * Math.abs(-Q.sn * nx + Q.c * ny);
  /** the gap between two turned boxes (separating axes): > 0 apart, < 0 overlapping; and its axis, A to B */
  let axis = [1, 0];
  const sep = (A, B) => {
    const dx = B.cx - A.cx, dy = B.cy - A.cy;
    let m = -Infinity;
    for (const [nx, ny] of [[A.c, A.sn], [-A.sn, A.c], [B.c, B.sn], [-B.sn, B.c]]) {
      const pr = dx * nx + dy * ny, v = Math.abs(pr) - proj(A, nx, ny) - proj(B, nx, ny);
      if (v > m) { m = v; axis = pr < 0 ? [-nx, -ny] : [nx, ny]; }
    }
    return m;
  };
  /** move a place's box by (dx, dy), then back inside the field and out of the boxes */
  const shift = (q, dx, dy) => {
    q.cx = clamp(q.cx + dx, f.x + q.ex + q.pad, f.x + f.w - q.ex - q.pad);
    q.cy = clamp(q.cy + dy, f.y + q.ey + q.pad, floorOf(q) - q.ey - q.pad);
    for (const b of boxes) {
      const g0 = gapTo(q, b);
      if (g0 >= 0) continue;
      const dl = q.cx + q.ex + q.pad - b.x, dr = b.x + b.w - (q.cx - q.ex) + q.pad, du = q.cy + q.ey + q.pad - b.y, dd = b.y + b.h - (q.cy - q.ey) + q.pad;
      const m = Math.min(dl, dr, du, dd);
      if (m === dl) q.cx -= dl; else if (m === dr) q.cx += dr; else if (m === du) q.cy -= du; else q.cy += dd;
    }
    q.x = q.cx + q.sn * oy; q.y = q.cy - q.c * oy;
  };
  let out = [];
  /** neighbours closer than `gap` push apart along their separating axis (their turns kept) */
  const relax = (gap) => {
    for (let it = 0; it < 420; it++) {
      let worst = 0;
      for (let a = 0; a < out.length; a++) {
        for (let b = a + 1; b < out.length; b++) {
          const A = out[a], B = out[b];
          if (Math.abs(A.cx - B.cx) > A.ex + B.ex + gap + 1 || Math.abs(A.cy - B.cy) > A.ey + B.ey + gap + 1) continue;
          const d = sep(A, B);
          if (d >= gap) continue;
          worst = Math.min(worst, d - gap);
          const m = (gap - d) * 0.5, [nx, ny] = axis;
          shift(A, -nx * m, -ny * m); shift(B, nx * m, ny * m);
        }
      }
      if (worst > -0.05) break;
    }
  };
  const uneven = F.rng(G.seed + 1), own = F.rng(G.seed + 2), shapes = Array.from({ length: G.maxN }, () => ({ wx: 0.94 + 0.12 * own(), wy: 0.94 + 0.12 * own() }));
  const dressed = () => out.map((q, i) => ({ ...q, ...shapes[i], n: i }));
  const aside = (q) => (q.x < (G.gutter || 0) ? 1 : 0);
  /** place k .. n − 1, each the best of its candidates */
  const fill = (k, n) => {
    for (; k < n; k++) {
      const pad = k < MANY ? 0 : G.soft * uneven();
      let best = null, bestS = -Infinity;
      for (let tries = 0, got = 0; tries < 800 && got < (k < 24 ? 5 : 28); tries++) {
        const rot = r() * 360 - 180;
        const q = make(f.x + r() * f.w, f.y + r() * (low - f.y), rot, pad);
        if (wall(q) < 0) continue;
        got++;
        let sc = 2 * wall(q) + 2;
        for (const p of out) { const d = sep(p, q); if (d < sc) sc = d; }
        if (sc > bestS) { bestS = sc; best = q; }
      }
      if (!best) break;
      out.push(best);
    }
  };
  fill(0, Math.min(MANY, G.maxN));
  relax(11);
  let crowd = null;
  const thin = dressed();
  makeRoom(thin.map((q) => hull(q, s)), [], 5, shift, 200);
  const P = { thin: thin.sort((p, q) => aside(p) - aside(q) || p.n - q.n),
    // (solved when a state first asks for it)
    get crowd() {
      if (crowd) return crowd;
      size(G.many, 1); boxes = [...(G.keepCrowd || G.keep), ...(G.keepStill || [])];
      out = out.map((q) => { const p = make(q.x, q.y, q.rot, G.soft * uneven()); shift(p, 0, 0); return p; });
      fill(MANY, G.maxN);
      relax(2.5);
      // then by their outlines, so that no two touch
      out = dressed().map((q) => ({ ...q, k: G.many }));
      makeRoom(out.map((q) => hull(q, s)), [], 2.4, shift, 300);
      return (crowd = out);
    } };
  PLACES.set(G.name, P);
  return P;
}

// ====================================================================== the stills: the kinetics, drawn
// R receptors and n ligands. Each empty receptor binds at K1 × (free ligands) (× the fit's capture rate
// over 30); each binding lasts an exponential dwell drawn when it starts, and one shorter than SNAP is a
// touch. Event-driven, so a seeded draw is the same in every browser.
const seedOf = (...p) => [...p.join('|')].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
function model(fit, n, R, seed) {
  return { fit, n, R, t: 0, nb: 0, r: F.rng(seed), k1: (K1 * FITS[fit].kCap) / 30, tau: FITS[fit].tau, block: -1, events: [],
    rec: Array.from({ length: R }, () => ({ b: false, t0: 0, end: 0, real: false })) };
}
function advance(M, T) {
  const { rec, R } = M;
  for (;;) {
    const empties = R - M.nb - (M.block >= 0 && !rec[M.block].b ? 1 : 0), free = M.n - M.nb;
    const rate = empties > 0 && free > 0 ? empties * M.k1 * free : 0;
    const tb = rate > 0 ? M.t - Math.log(1 - M.r()) / rate : Infinity;
    let rel = Infinity, ri = -1;
    for (let i = 0; i < R; i++) if (rec[i].b && rec[i].end < rel) { rel = rec[i].end; ri = i; }
    if (Math.min(tb, rel) > T) { M.t = T; return M; }
    if (tb < rel) {
      M.t = tb;
      let k = Math.floor(M.r() * empties);
      for (let i = 0; i < R; i++) {
        if (rec[i].b || i === M.block || k-- !== 0) continue;
        const d = -M.tau * Math.log(1 - M.r());
        rec[i] = { b: true, t0: M.t, end: M.t + d, real: d >= SNAP };
        M.nb++; M.events.push({ t: M.t, i, on: true });
        break;
      }
    } else {
      M.t = rel; rec[ri].b = false; M.nb--;
      M.events.push({ t: rel, i: ri, on: false, held: rel - rec[ri].t0, real: rec[ri].real });
    }
  }
}
const cloneM = (M, seed, block) => ({ ...M, r: F.rng(seed), block, events: [], rec: M.rec.map((c) => ({ ...c })) });
const countedOf = (M) => M.rec.reduce((k, c) => k + (c.b && c.real ? 1 : 0), 0);
const snapOf = (M) => M.rec.map((c) => ({ st: c.b ? (c.real ? 'bound' : 'rim') : 'empty', age: c.b ? M.t - c.t0 : 0 }));

const MEAN = new Map();
/** the model's mean count of receptors occupied (a 600-s draw after 60 s) */
export function meanFor(fit, n, R) {
  const key = `${fit}|${n}|${R}`;
  if (MEAN.has(key)) return MEAN.get(key);
  const M = model(fit, n, R, seedOf('mean', key));
  advance(M, 60);
  let sum = 0, k = 0;
  for (let t = 60.01; t < 460; t += 0.02) { advance(M, t); sum += countedOf(M); k++; }
  const v = sum / k;
  MEAN.set(key, v);
  return v;
}

const STILL = new Map();
/** the sign of the numbers the stills are drawn from; those of the first amounts are kept in FOUND */
const stillsOf = (laneMax) => seedOf(JSON.stringify([K1, FITS, SNAP, LATER, laneMax]));
/**
 * A still of the model for (fit, n) on R receptors: the first moment (after a 60-s start, sampled every
 * 0.05 s over seeds in a fixed order) whose count is the model's mean rounded, with no touch under way
 * and every thread within the lane; for the snug fit, also threads of mixed length and, 5 s on with one pocket
 * kept for the binding step 2 times, a long binding nearby (no longer than the lane) that lets go; for the look-alike,
 * a bound pair near the right end, so that the lens stands over the one it shows.
 * Relaxed in passes if none. → { rec: [{ st, age }], want, mean, s2: { track, nb, held, rec } | null }
 */
function stillFor(fit, n, R, variant, laneMax) {
  const key = `${fit}|${n}|${R}|${variant}`;
  if (STILL.has(key)) return STILL.get(key);
  if (FOUND.stills[key] && FOUND.stills.of === stillsOf(laneMax)) {
    const [want, mean, ages, s2] = FOUND.stills[key], rec = (list) => list.map((a) => ({ st: a ? 'bound' : 'empty', age: a }));
    const still = { rec: rec(ages), want, mean, s2: s2 && { track: s2[0], nb: s2[1], held: s2[2], rec: rec(s2[3]) } };
    STILL.set(key, still);
    return still;
  }
  const mean = meanFor(fit, n, R), want = Math.round(mean);
  const mid = Math.floor(R / 2);
  let out = null, last = null;
  const s2Of = (M, seed, j, strict) => {
    const tracks = [mid - 1, mid, mid - 2, mid + 1].filter((i) => i > 0 && !M.rec[i].b);
    for (const tr of tracks) {
      const C = cloneM(M, seedOf(seed, j, tr), tr);
      advance(C, M.t + LATER);
      // turnover at a steady level: as many occupied (with the timed one) as before, and one new binding
      if (strict && (countedOf(C) + 1 !== countedOf(M) || !C.events.some((e) => e.on))) continue;
      // (the one that lets go, and its words, need room to its right: pocket R − 4 at most)
      const rel = C.events.find((e) => !e.on && e.real && e.i >= tr + 2 && e.i <= Math.min(tr + 3, R - (R > 8 ? 4 : 2)) && e.held >= 6 && e.held <= laneMax);
      if (!rel) continue;
      // the one that let go has not bound again
      if (C.rec[rel.i].b) continue;
      const rec = snapOf(C);
      if (rec.some((c) => c.age > laneMax || c.st === 'rim')) continue;
      return { track: tr, nb: rel.i, held: rel.held, rec };
    }
    return null;
  };
  for (let pass = 0; pass < 3 && !out; pass++) {
    for (let k = 0; k < (pass === 0 ? 300 : 120) && !out; k++) {
      const seed = seedOf(fit, n, R, variant, k);
      const M = model(fit, n, R, seed);
      advance(M, 60);
      for (let j = 0; j < 240 && !out; j++) {
        advance(M, 60 + j * 0.05);
        const rec = snapOf(M);
        last = rec;
        if (countedOf(M) !== want) continue;
        if (pass < 2 && (rec.some((c) => c.age > laneMax) || (fit !== 'wrong' && rec.some((c) => c.st === 'rim')))) continue;
        if (pass === 0 && fit === 'look' && want > 0 && !rec.some((c, i) => c.st === 'bound' && (R === 8 ? i === 5 || i === 6 : i >= 9))) continue;
        let s2 = null;
        if (pass === 0 && fit === 'snug' && want >= 3) {
          const ages = rec.filter((c) => c.st === 'bound').map((c) => c.age);
          if (ages.filter((a) => a > 6).length < 2 || ages.filter((a) => a < 3).length < 2) continue;
          s2 = s2Of(M, seed, j, true);
          if (!s2) continue;
        } else if (fit === 'snug' && pass === 1) s2 = s2Of(M, seed, j, false);
        out = { rec, want, mean, s2 };
      }
    }
  }
  if (!out) out = { rec: last, want, mean, s2: null };
  STILL.set(key, out);
  return out;
}

// ====================================================================== the run (Play, Run 10 seconds)
const gauss = (r) => (r() + r() + r() + r() - 2) * 1.7320508;
/**
 * The model in space, on the layout's geometry G: ligands L ({ x, y, rot, kind, st, ... }) drift and tumble as a
 * damped random walk in the field, about their middles (cx, cy), and turn upright as they come down on an empty pocket;
 * a free one in an empty pocket's capture zone binds at the fit's capture rate; a binding lasts an exponential dwell.
 * occ(i) says whether pocket i is taken by something the run does not own (the reader's ligand).
 */
function createRun(G, { fit, seed = 7, occ = () => false }) {
  const r = F.rng(seed), s = G.s;
  const v = DRIFT.v * s, sig = v * Math.sqrt(2 * DRIFT.gamma);
  const run = { fit, ligs: [], recs: Array.from({ length: G.R }, () => null), r, t: 0, count: 0, onBind: null, onRelease: null };
  run.free = (L) => { L.st = 'free'; L.rec = -1; L.vx = gauss(r) * v * 0.7; L.vy = gauss(r) * v * 0.7; L.va = gauss(r) * 40; L.cool = 0; L.key = null; middle(G, L); };
  run.release = (L, kick = true) => {
    if (L.rec >= 0 && run.recs[L.rec] === L) run.recs[L.rec] = null;
    const i = L.rec;
    run.free(L);
    L.cool = 0.25;
    if (kick) { L.vy = -DRIFT.kick * s * (1 + r()); L.vx = gauss(r) * 2 * s; L.va = gauss(r) * 70; }
    run.onRelease?.(L, i);
  };
  run.bind = (L, i, dwell) => {
    L.grp?.parentNode?.appendChild(L.grp);     // a bound ligand is drawn over the free ones
    L.st = dwell >= SNAP ? 'bound' : 'touch'; L.real = dwell >= SNAP; L.rec = i; L.age = 0; L.dwell = dwell;
    L.from = { x: L.x, y: L.y, rot: L.rot, wx: L.wx, wy: L.wy }; L.snapT = 0; L.key = `p${i}`;
    run.recs[i] = L;
    run.onBind?.(L, i);
  };
  /** adopt a ligand as it stands: bound ones keep their age and draw a fresh remaining dwell (memoryless) */
  run.adopt = (L, { bound = -1, age = 0 } = {}) => {
    if (bound >= 0) {
      L.st = 'bound'; L.real = true; L.rec = bound; L.age = age; L.dwell = age - FITS[run.fit].tau * Math.log(1 - r());
      L.snapT = 1; run.recs[bound] = L; L.key = `p${bound}`; middle(G, L);
    } else run.free(L);
    run.ligs.push(L);
  };
  run.setFit = (f) => {
    run.fit = f;
    for (const L of run.ligs) if (L.st !== 'free') L.dwell = L.age - FITS[f].tau * Math.log(1 - r());
  };
  run.step = (dt) => {
    run.t += dt;
    const Fi = FITS[run.fit], pCap = rateToP(Fi.kCap, dt), sq = Math.sqrt(dt);
    for (const L of run.ligs) {
      if (L.gone) continue;
      if (L.st !== 'free') {
        L.age += dt;
        if (L.st === 'bound' && L.snapT < 1) {
          // into its seat, by the shorter turn
          L.snapT = Math.min(1, L.snapT + dt / SNAP);
          const k = sstep(0, 1, L.snapT), P = G.at[L.rec], q = L.from;
          L.x = lerp(q.x, P.x, k); L.y = lerp(q.y, P.y, k); L.rot = q.rot + turn(P.rot - q.rot) * k;
          L.wx = lerp(q.wx, P.wx, k); L.wy = lerp(q.wy, P.wy, k);
        }
        middle(G, L);
        if (L.age >= L.dwell) run.release(L);
        continue;
      }
      const i = G.nearest(L.cx), taken = run.recs[i] || occ(i), high = G.lowest(L.cx, HH * s) - L.cy;
      L.vx += -DRIFT.gamma * L.vx * dt + sig * sq * gauss(r);
      L.vy += -DRIFT.gamma * L.vy * dt + sig * sq * gauss(r);
      // it tumbles; coming down on an empty pocket it turns upright
      const near = taken ? 0 : 1 - sstep(1.2 * s, 5.5 * s, high);
      L.va += (-(1.3 + 9 * near) * L.va - 70 * near * turn(L.rot - G.at[i].rot)) * dt + DRIFT.spin * (1 - 0.7 * near) * sq * gauss(r);
      L.cx += L.vx * dt; L.cy += L.vy * dt; L.rot = turn(L.rot + L.va * dt);
      contain(G, L, run.ligs.length >= MANY);
      if (L.cool > 0) { L.cool -= dt; continue; }
      if (taken || Math.abs(L.cx - G.xs[i]) > G.zone.zx || high > G.zone.zy) continue;
      if (r() < pCap) run.bind(L, i, -Fi.tau * Math.log(1 - r()));
    }
    spread(G, run.ligs);
    run.count = run.recs.reduce((k, L) => k + (L && L.real && L.st === 'bound' ? 1 : 0), 0);
  };
  return run;
}
/** a ligand's middle (cx, cy) from its origin, and its origin from its middle */
function middle(G, L) { const a = L.rot * D2R; L.cx = L.x + Math.sin(a) * MID * G.s; L.cy = L.y - Math.cos(a) * MID * G.s; }
function origin(G, L) { const a = L.rot * D2R; L.x = L.cx - Math.sin(a) * MID * G.s; L.y = L.cy + Math.cos(a) * MID * G.s; }
/** keep a free ligand in the field, however it is turned: walls, the pockets' mouths as a floor, the keep-out boxes */
function contain(G, L, many = false) {
  const s = G.s, f = G.field, a = L.rot * D2R, c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
  const ex = G.hw * c + HH * s * sn, ey = G.hw * sn + HH * s * c;
  const x0 = f.x + ex, x1 = f.x + f.w - ex, y0 = f.y + ey;
  if (L.cx < x0) { L.cx = 2 * x0 - L.cx; L.vx = Math.abs(L.vx) * 0.7; }
  if (L.cx > x1) { L.cx = 2 * x1 - L.cx; L.vx = -Math.abs(L.vx) * 0.7; }
  if (L.cy < y0) { L.cy = 2 * y0 - L.cy; L.vy = Math.abs(L.vy) * 0.7; }
  const fl = G.lowest(L.cx, ey);
  if (L.cy > fl) { L.cy = 2 * fl - L.cy; L.vy = -Math.abs(L.vy) * 0.6; }
  for (const k of many ? G.walls.crowd : G.walls.thin) {
    const dl = L.cx + ex - k.x0, dr = k.x1 - L.cx + ex, du = L.cy + ey - k.y0, dd = k.y1 - L.cy + ey, m = Math.min(dl, dr, du, dd);
    if (m <= 0) continue;
    if (m === dl) { L.cx -= dl; L.vx = -Math.abs(L.vx); } else if (m === dr) { L.cx += dr; L.vx = Math.abs(L.vx); }
    else if (m === du) { L.cy -= du; L.vy = -Math.abs(L.vy); } else { L.cy += dd; L.vy = Math.abs(L.vy); }
  }
  origin(G, L);
}
/** the push off a bound pair or a receptor: along the axis, and where the pocket below is taken (up(L)) upward too, so that
 *  none is caught between two; under the lens's words (G.nook), where there is no way up, out to the left */
const offFixed = (G, up) => (L, d, [x, y]) => (G.nook && L.cx > G.nook.x && L.cy > G.nook.y && up(L) ? [-d - 1, 0] : [-x * d, -y * d - (up(L) ? 0.5 * d : 0)]);
/** molecules do not overlap: the free ones are pushed apart, and off the bound ones, by their outlines, and lose the speed
 *  that brought them together */
function spread(G, ligs) {
  const list = ligs.filter((L) => !L.gone && L.a !== 0), many = list.length >= MANY;
  const push = (L, dx, dy) => {
    const v = L.vx * dx + L.vy * dy, q = dx * dx + dy * dy;
    if (v < 0 && q > 1e-9) { L.vx -= (dx * v) / q; L.vy -= (dy * v) / q; }
    L.cx += dx * 0.7; L.cy += dy * 0.7;
    contain(G, L, many);
  };
  const H = list.map((L) => hull(L, G.s)), over = new Set(list.filter((L) => L.st !== 'free').map((L) => L.rec));
  makeRoom(H.filter(({ P }) => P.st === 'free'), H.filter(({ P }) => P.st !== 'free'), 2, push, many ? 3 : 2, offFixed(G, (L) => over.has(G.nearest(L.cx))));
}
/** where the free ones of a run that has stopped have room: clear of one another, of the bound pairs and of the empty
 *  receptors' heads (occ(i): pocket i is the reader's). → [[ligand, x, y]], those that must move */
function roomFor(G, run, occ) {
  const list = run.ligs.filter((L) => !L.gone && !L.leaving), many = list.length >= MANY, gap = many ? 2.4 : Math.min(6, 0.6 * G.s);
  const free = list.filter((L) => L.st === 'free').map((L) => { const q = { L, x: L.x, y: L.y, rot: L.rot, k: many ? G.many : 1, wx: L.wx, wy: L.wy, vx: 0, vy: 0 }; middle(G, q); return q; });
  const fixed = list.filter((L) => L.st !== 'free').map((L) => hull({ ...G.at[L.rec] }, G.s));
  G.at.forEach((P, i) => { if (!run.recs[i]) fixed.push(hull(P, G.s, occ(i) ? LIG_HULL : HEAD_HULL)); });
  makeRoom(free.map((q) => hull(q, G.s)), fixed, gap, (q, dx, dy) => { q.cx += dx; q.cy += dy; contain(G, q, many); }, 160, offFixed(G, () => true));
  return free.filter((q) => Math.hypot(q.x - q.L.x, q.y - q.L.y) > 0.3).map((q) => [q.L, q.x, q.y]);
}
/**
 * Headless check of the run's tuning: mean share of receptors occupied over `seconds` after `warm`
 * seconds, on a layout's geometry (`zone`, `aspect`: a zone share and shape overriding the layout's).
 */
export function simulateOccupancy({ layout = 'desktop', fit = 'snug', n = 20, seconds = 60, warm = 20, seed = 3, zone = null, aspect = null } = {}) {
  const G = geo(layout, zone, aspect), run = createRun(G, { fit, seed }), r = F.rng(seed + 1);
  for (let k = 0; k < n; k++) {
    run.adopt({ kind: fit, ...G.somewhere(r), rot: r() * 360 - 180, wx: 1, wy: 1, k: n >= MANY ? G.many : 1, a: 1 });
  }
  const dt = 1 / 60;
  for (let t = 0; t < warm; t += dt) run.step(dt);
  let acc = 0, k = 0;
  for (let t = 0; t < seconds; t += dt) { run.step(dt); acc += run.count; k++; }
  return acc / k / G.R;
}

// ====================================================================== words
const NAME = { snug: 'Snug ligand', look: 'Look-alike ligand', wrong: 'Wrong-shape ligand' };
const GLOSS = { snug: '+ charge on its knob', look: 'half the knob; + off to one side', wrong: 'flat face, no charge' };
/** the close-up's words: each fit in its place, and, after a slash, on its way there or away; a pocket without a ligand */
const LOUPE = {
  snug: ['knob fills the pocket;', '+ meets −'], look: ['half the knob: a gap', 'over the −, + beside it'], wrong: ['flat face cannot', 'enter; no charge'],
  'snug/over': ['above the pocket:', 'knob and pocket match'], 'look/over': ['above the pocket:', 'half the knob is missing'], 'wrong/over': ['above the pocket:', 'flat face, no charge'],
  'snug/in': ['knob going in:', 'release to seat it'], 'look/in': ['half knob going in:', 'release to seat it'],
  'snug/pull': ['pulling free:', '+ leaving the −'], 'look/pull': ['pulling free: only', 'half a knob holds it'],
  'snug/off': ['let go: the knob', 'is out of the pocket'], 'look/off': ['let go: the half knob', 'is out of the pocket'], 'wrong/off': ['not held: nothing', 'entered the pocket'],
  empty: ['empty pocket:', 'its − uncovered'],
};
const SHORT = { snug: 'Snug', look: 'Look-alike', wrong: 'Wrong shape' };
/** the bench's line: [wide, phone lines] */
const STATUS = {
  idle: ['yours: drag it into a pocket', ['yours: drag it', 'into a pocket']],
  tap: ['now tap a pocket', ['now tap a pocket']],
  click: ['now click a pocket', ['now click a pocket']],
  key: ['Left and Right choose a pocket; Enter lets go', ['Left and Right choose;', 'Enter lets go']],
  paused: ['rest of the field paused', ['rest of the field paused']],
  miss: ['no pocket in reach', ['no pocket in reach']],
  taken: ['that pocket is taken', ['that pocket is taken']],
};
const PAIR_E = 0.56;        // step 2: the bound pairs beside the timed one
const REACH_E = 0.62;       // a pocket with the reader's ligand over it, not yet released: deep comes with the signal
const RIM_E = 0.8;          // a touching ligand: a middle strength, neither bound (deep) nor drifting (pale)
const DIM_FREE = 0.2;        // a drifting ligand while the reader's try holds the stage
/** free ligands are context, all at one depth (deep means bound); in a crowded field one step paler, so the bound pairs still lead */
const freeE = (n) => (n >= MANY ? 0.3 : 0.4);
const secs = (t) => (t < 9.95 ? t.toFixed(1) : String(Math.round(t)));

// ====================================================================== the figure
export default async function mount(fig, ctx) {
  const gsap = ctx.gsap;
  const RM = () => ctx.reducedMotion;
  const S = { step: 0, fit: 'snug', n: ctx.compact ? RANGE.compact.def : RANGE.wide.def, variant: 0, playing: false, runLeft: 0 };
  const record = {};            // fit → { last (s), n (tries), touch }
  const T = { dim: 0, to: 0 };  // the try's staging: 0 the field at full strength, 1 still and pale
  let E = null, G = null, shown = null, base = null, trans = null, run = null, avg = 0, morph = null, rest = null;
  let wasCompact = ctx.compact;
  const holdRng = F.rng(20231);
  const names = F.namer(ctx, { order: ['receptor', 'ligand', 'signal', 'bound', 'membrane', 'readout'], onChange: () => {} });

  // ---------------------------------------------------------------- configurations (what a state shows)
  function stillCfg(fit, n, variant) {
    const st = stillFor(fit, n, G.R, variant, G.lane.max);
    const rec = st.rec.map((c) => ({ ...c }));
    if (fit === 'wrong') {
      const rims = n >= 60 ? 3 : n >= 25 ? 2 : n >= 8 ? 1 : 0;
      G.rims.slice(0, G.R === 8 ? Math.min(2, rims) : rims).forEach((i) => { if (rec[i].st === 'empty') rec[i] = { st: 'rim', age: 0 }; });
    }
    return finish({ fit, n, rec, timed: null, gone: null, focus: false });
  }
  /** step 2: one binding of the field timed over its pocket, 5 s on */
  function step2Cfg(n, variant) {
    const st = stillFor('snug', n, G.R, variant, G.lane.max);
    if (!st.s2) {
      // no long binding let go nearby in this draw: time the bound pair nearest the middle
      const rec = st.rec.map((c) => ({ ...c }));
      const mid = (G.R - 1) / 2;
      const ti = rec.map((c, i) => [c, i]).filter(([c]) => c.st === 'bound').sort((p, q) => Math.abs(p[1] - mid) - Math.abs(q[1] - mid))[0]?.[1];
      return finish({ fit: 'snug', n, rec, timed: ti == null ? null : { i: ti, age: rec[ti].age }, gone: null, focus: ti != null });
    }
    const rec = st.s2.rec.map((c) => ({ ...c }));
    rec[st.s2.track] = { st: 'bound', age: LATER };
    const cfg = { fit: 'snug', n, rec, timed: { i: st.s2.track, age: LATER }, gone: { i: st.s2.nb, held: st.s2.held }, focus: true };
    // free places under the words of the one that let go, and where its arrow points, stay empty
    const s = G.s, P = gonePose(st.s2.nb);
    cfg.left = G.loupe.name && P.x + 14.5 * s > G.loupe.cx - 66;       // its words go to its left where the close-up's are near
    cfg.avoid = [{ x: P.x - (cfg.left ? 21 * s : G.hw), y: P.y - 6 * s, w: G.name === 'compact' ? 8 * s : 24 * s, h: 6 * s + DEPTH * s }, { x: P.x + s, y: P.y - 8.6 * s, w: 5 * s, h: 4 * s }];
    return finish(cfg);
  }
  function finish(cfg) {
    const bound = cfg.rec.filter((c) => c.st === 'bound').length, rims = cfg.rec.filter((c) => c.st === 'rim').length;
    // so does the place of the timed one's clock
    if (cfg.timed && cfg.n < MANY && !G.loupe.clock) cfg.avoid = [...(cfg.avoid || []), { x: G.xs[cfg.timed.i] - 104, y: G.clockY(cfg.timed.i) - 24, w: 232, h: 36 }];
    // in a field with room for it, the way from the reader's ligand to an empty pocket stays clear of free ones
    if (cfg.n < 30) { cfg.way = wayTo(cfg); if (cfg.way) cfg.avoid = [...(cfg.avoid || []), ...cfg.way.keep]; }
    cfg.m = cfg.n - bound - rims - (cfg.gone ? 1 : 0);
    cfg.count = bound;
    return cfg;
  }
  const cfgNow = () => (S.step === 1 && S.fit === 'snug' ? step2Cfg(S.n, S.variant) : stillCfg(S.fit, S.n, S.variant));

  // poses
  const pocketPose = (i) => { const { x, y, rot, wx, wy } = G.at[i]; return { x, y, rot, wx, wy }; };
  /** a flat face touching: tilted, resting on the lip on its lower side, the other side lifted clear */
  const rimPose = (i, k = i % 3) => {
    const th = [13, -12, 15][k], side = Math.sign(th), dx = 0.45;
    const lift = RIM.u - 0.04 + (RIM.x - dx) * Math.tan((Math.abs(th) * Math.PI) / 180);
    return { ...G.page(i, side * dx, lift), rot: G.at[i].rot + th, wx: 1, wy: 1, dx: side * dx, lift, own: th };
  };
  /** just let go: risen out of its pocket and turned, clear of the ligand next door */
  const gonePose = (i) => ({ ...G.page(i, Math.min(0.9, G.pitch / G.s - 5.4), 2.9), rot: 26, wx: G.at[i].wx, wy: G.at[i].wy });
  /** the way a reader's ligand can go: a curve from the bench that ends in a drop onto the first empty pocket of those near
   *  it (G.way, a stretch of x; on tablets not beside the timed one, whose clock stands there), its tip WAY_END px over the
   *  mouth; its points, and boxes that keep the free ligands off it */
  function wayTo(cfg) {
    const i = cfg.rec.findIndex((c, k) => c.st === 'empty' && cfg.gone?.i !== k && G.xs[k] >= G.way[0] && G.xs[k] <= G.way[1] && !(G.name === 'tablet' && cfg.timed && Math.abs(cfg.timed.i - k) < 2));
    if (i < 0) return null;
    const s = G.s, A = [G.home[0] + 0.2 * s, G.home[1] + (DEPTH + 1.3) * s], q = G.page(i, 0, RIM.u), end = [q.x, q.y - WAY_END], B = [q.x, end[1] - 4.2 * s], dy = B[1] - A[1];
    const C1 = [A[0] + 0.02 * (B[0] - A[0]), A[1] + 0.7 * dy], C2 = [B[0], B[1] - 0.42 * dy], pts = [];
    for (let k = 0; k <= 24; k++) { const u = k / 24, v = 1 - u; pts.push([0, 1].map((j) => v ** 3 * A[j] + 3 * v * v * u * C1[j] + 3 * v * u * u * C2[j] + u ** 3 * B[j])); }
    pts.push(end);
    return { i, pts, keep: pts.filter((_, k) => k % 3 === 0).map(([x, y]) => ({ x: x - 12, y: y - 14, w: 24, h: 28 })) };
  }
  function slotsOf(cfg) {
    const out = [];
    cfg.rec.forEach((c, i) => {
      if (c.st === 'bound') out.push({ key: `p${i}`, ...pocketPose(i), e: cfg.focus && cfg.timed?.i !== i ? PAIR_E : 1, bound: i, age: c.age });
      else if (c.st === 'rim') out.push({ key: `r${i}`, ...rimPose(i), e: RIM_E });
    });
    if (cfg.gone) out.push({ key: 'g', ...gonePose(cfg.gone.i), e: 1 });
    const clear = (q) => !(cfg.avoid || []).some((b) => q.cx + q.ex > b.x && q.cx - q.ex < b.x + b.w && q.cy + q.ey > b.y && q.cy - q.ey < b.y + b.h);
    const P = cfg.n < MANY ? G.places.thin : G.places.crowd;
    for (let k = 0, m = 0; k < P.length && m < cfg.m; k++) {
      const q = P[k];
      if (clear(q)) { out.push({ key: `c${q.n}`, x: q.x, y: q.y, rot: q.rot, wx: q.wx, wy: q.wy, e: freeE(cfg.n), k: freeK(cfg.n) }); m++; }
    }
    return out;
  }
  function recsOf(cfg) {
    return cfg.rec.map((c, i) => {
      const on = c.st === 'bound';
      return { e: !on ? CTX : !cfg.focus || cfg.timed?.i === i ? 1 : PAIR_E, on, age: on ? c.age : 0 };
    });
  }

  // ---------------------------------------------------------------- the ligands on stage
  // A pool per layout, made and named once and lengthened when the slider asks for more: a state shows the
  // first ones in its places' order, so the same state is the same drawing however it was reached.
  const live = () => E.ligs.filter((V) => V.on);
  /** a free ligand's size among n */
  const freeK = (n) => (n >= MANY ? G.many : 1);
  function makePool(n, slots = []) {   // slots: where a first one is to stand, for its light and depth
    for (let k = E.ligs.length; k < n; k++) {
      const at = slots[k], e = at?.e ?? CTX;
      const V = mover(E.ligG, { kind: S.fit, s: G.s, rot: at?.rot, e });
      Object.assign(V, { on: false, kind: S.fit, key: null, st: 'free', rec: -1, a: 0, e, k: 1, age: 0 });
      V.paint();
      names.add(V.grp, {
        kind: 'ligand', fill: ROLE.hot.text,
        name: () => `${NAME[V.kind]}${V.st === 'bound' ? ', bound' : ''}`,
        gloss: () => (V.st === 'bound' ? `Bound to this receptor ${secs(V.age || 0)} s so far. It lets go at a random moment; on average after ${FITS[V.kind].tau} s.`
          : V.key && V.key[0] === 'r' ? 'Its flat face touches the rim: nothing enters the pocket, so it cannot hold.'
            : `Drifting free. ${GLOSS[V.kind][0].toUpperCase()}${GLOSS[V.kind].slice(1)}.`),
      });
      E.ligs.push(V);
    }
  }
  /** a field ligand on its way to another fit: each in its own time and in a few steps, so that eighty can change at once */
  function refit(V, a, b, m) {
    const steps = live().length >= MANY ? 2 : 5, own = (E.ligs.indexOf(V) * 0.618) % 1;
    V.shape(a, b, Math.round(clamp(1.5 * m - 0.5 * own, 0, 1) * steps) / steps);
  }
  function newLig(kind, pose, e = CTX) {
    if (E.ligs.length < G.maxN && !E.ligs.some((q) => !q.on)) makePool(E.ligs.length + 1);
    const V = E.ligs.find((q) => !q.on);
    if (!V) return null;
    Object.assign(V, { on: true, leaving: false, gone: false, kind, key: null, st: 'free', rec: -1, a: 1, e, k: pose.k ?? 1, age: 0, real: false, wx: pose.wx ?? 1, wy: pose.wy ?? 1 });
    V.shape(kind, kind, 0);
    V.place(pose.x, pose.y, pose.rot);
    V.paint();
    return V;
  }
  function dropLig(V) {
    Object.assign(V, { on: false, leaving: false, gone: false, key: null, st: 'free', rec: -1, k: 1, wx: 1, wy: 1, a: 0, age: 0, real: false });
    V.place(0, 0, 0); V.paint();
  }
  /** the end of a change: the pool's first elements in the state's places, in order, each with the drawing that
   *  stands there; the rest hidden */
  function canon(cfg, slots, at) {
    const there = slots.map((sl) => at.get(sl).drawing), used = new Set(there), spare = E.ligs.map((V) => V.drawing).filter((d) => !used.has(d));
    E.ligs.forEach((V, k) => V.take(there[k] || spare[k - there.length]));
    E.ligs.forEach((V, k) => {
      const sl = slots[k];
      if (!sl) { dropLig(V); return; }
      Object.assign(V, { on: true, leaving: false, gone: false, kind: cfg.fit, key: sl.key, st: sl.bound != null ? 'bound' : 'free', rec: sl.bound ?? -1, age: sl.age || 0, real: sl.bound != null, a: 1, e: sl.e, k: sl.k ?? 1, wx: sl.wx ?? 1, wy: sl.wy ?? 1 });
      V.shape(cfg.fit, cfg.fit, 0);
      V.place(sl.x, sl.y, sl.rot);
      V.paint();
    });
  }

  // ---------------------------------------------------------------- receptors, lane and readouts, painted
  function paintRec(i, { e, on, age }) {
    const R = E.recs[i];
    R.e = e; R.on = on; R.age = age;
    R.site.set(e); R.strand.set(e);
    const o = fx(lerp(0.5, 1, depth(e)));      // (a readout fades: it has no tones to take back)
    R.signal.set(on, e); R.barG.setAttribute('opacity', o);
    R.tail.dataset.on = on ? '1' : '0';
    const h = Math.min(age, G.lane.max) * G.lane.pxs, P = G.at[i];
    // (without a hold, the same hidden thread by every path)
    R.barG.style.display = age > 0.05 ? '' : 'none';
    R.bar.set(P.chip[0], G.zero, age > 0.05 ? Math.max(2.5, h) : 2.5);
  }
  /** the field's own look of receptor i (the still's, or the run's as it stands) */
  function fieldRec(i) {
    if (run) { const L = run.recs[i], on = !!(L && L.st === 'bound' && L.real); return { e: on ? 1 : CTX, on, age: L && L.st === 'bound' ? L.age : 0 }; }
    return base ? base[i] : { e: CTX, on: false, age: 0 };
  }
  /** every receptor as it is now: the field's, the reader's pocket deep and the one in reach half as deep, the rest paled by a try */
  function paintRecs() {
    if (trans) return;
    const H = hand.H;
    for (let i = 0; i < G.R; i++) {
      if (H.rec === i && H.mode === 'bound') { paintRec(i, { e: 1, on: true, age: H.t }); continue; }
      if (H.lit === i || (H.rec === i && H.mode === 'seating')) { paintRec(i, { e: REACH_E, on: false, age: 0 }); continue; }
      const b = fieldRec(i);
      paintRec(i, T.dim > 0 ? { ...b, e: lerp(b.e, Math.min(b.e, CTX), T.dim) } : b);
    }
    E.laneG.setAttribute('opacity', fx(lerp(1, 0.62, T.dim)));
    hand.markPads();
  }
  /** each field ligand at its emphasis, paled toward the try's while the reader's ligand holds the stage */
  const dimOf = (V) => (V.st === 'bound' || V.key === 'g' ? CTX : V.key && V.key[0] === 'r' ? CTX : DIM_FREE);
  function paintLigs() { for (const V of live()) V.paint(T.dim > 0 ? lerp(V.e, Math.min(V.e, dimOf(V)), T.dim) : V.e); }
  function paintCount(k, level = k / G.R) {
    E.count = k;
    const str = String(k), at = `${str}/${E.st.view.s}`;
    if (E.num.textContent !== str) E.num.textContent = str;
    E.of.setAttribute('x', fx(E.numX + (E.numW[at] ??= E.num.getBBox().width) + 8));   // (each number is measured once at a scale)
    E.meter.set(clamp(level, 0, 1));
  }
  const baseCount = () => (run ? run.count : shown ? shown.count : 0);
  const countNow = () => baseCount() + (hand.H.mode === 'bound' ? 1 : 0);
  /** the count and the signal: from the count, except while the model runs (its one-second average) */
  function recount() { paintCount(countNow(), runGoing() ? avg : countNow() / G.R); }
  /** the lane's lines, straight and level, broken where words stand in the lane (the scale, a ghost's length) */
  function laneLines() {
    const L = G.lane, gaps = [[L.cx - L.gapW, L.cx + L.gapW, -1e9, 1e9]];
    if (E.ghost?.box) gaps.push(E.ghost.box);
    const run = (a, b, y) => (b - a < 2 ? '' : `M${fx(a)},${fx(y)}H${fx(b)}`);
    E.laneLines.forEach(({ path, t }) => {
      const y = G.zero + t * L.pxs, cuts = gaps.filter((q) => y >= q[2] && y <= q[3]).map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0]);
      let d = '', x = L.x0;
      for (const [a, b] of cuts) { if (a > x) d += run(x, a, y); x = Math.max(x, b); }
      if (x < L.x1) d += run(x, L.x1, y);
      path.setAttribute('d', d || 'M0,0');
    });
  }
  /** the reader's last hold, kept in the lane as a ghost with its length until the next try or a control change */
  function setGhost(i, t) {
    clearGhost(false);
    const L = G.lane, h = Math.max(2.5, Math.min(t, L.max) * L.pxs), x = G.at[i].chip[0], y0 = G.zero, w = G.barW;
    const grp = g(E.ghostG);
    // (a hold too short for a dashed outline is a plain pale stub)
    if (h >= 8) el('path', { d: threadD(x, y0 + 0.6, w, h - 1.2), fill: HOLD_INK.lit, 'fill-opacity': 0.2, stroke: HOLD_INK.line, 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, grp);
    else el('path', { d: threadD(x, y0, w, h), fill: HOLD_INK.lit, 'fill-opacity': 0.6 }, grp);
    // its length beside its end, below the zero line, on the side with no taller neighbour and away from the scale
    const reach = (j) => (j < 0 || j >= G.R ? -1 : E.recs[j].age > 0.05 ? Math.min(E.recs[j].age, L.max) * L.pxs : -1);
    const blocked = (j) => reach(j) > Math.max(h, 11) - 14;
    const right = i === L.mid + 1 || i === 0 || (i !== L.mid && i !== G.R - 1 && !(blocked(i + 1) && !blocked(i - 1)));
    const tx = right ? x + w / 2 + 5 : x - w / 2 - 5;
    const ty = y0 + Math.max(h + 4, 15);
    const label = F.text(grp, tx, ty, `${secs(t)} s`, 'fk-gloss fk-num', { anchor: right ? 'start' : 'end', fill: INK.type2 });
    const lw = label.getBBox().width;
    E.ghost = { grp, i, box: right ? [tx - 2, tx + lw + 3, ty - 13, ty + 3] : [tx - lw - 3, tx + 2, ty - 13, ty + 3] };
    laneLines();
  }
  function clearGhost(redraw = true) {
    if (!E?.ghost) return;
    E.ghost.grp.remove(); E.ghost = null;
    if (redraw) laneLines();
  }

  // ---------------------------------------------------------------- transitions between states
  function cancelTrans() { if (trans) { trans.kill(); trans = null; } }
  ctx.track({ pause() { if (trans) { const t = trans; trans = null; t.progress(1); } }, resume() {}, stop() { cancelTrans(); } });
  /** go to cfg from whatever is on screen: the ligands whose place is kept stay; the others move */
  function go(cfg, { instant = false, dur = F.DUR.move } = {}) {
    cancelTrans();
    names.hide();
    const slots = slotsOf(cfg);
    makePool(slots.length, slots);
    const shownL = live().filter((V) => !V.leaving);
    const byKey = new Map(), pairs = [], freeS = [], used = new Set();
    for (const V of shownL) if (V.key) byKey.set(V.key, V);
    for (const sl of slots) { const V = byKey.get(sl.key); if (V && !used.has(V)) { pairs.push([V, sl]); used.add(V); } else freeS.push(sl); }
    const freeV = shownL.filter((V) => !used.has(V));
    const cand = [];
    freeV.forEach((V, a) => freeS.forEach((sl, b) => cand.push([(V.x - sl.x) ** 2 + (V.y - sl.y) ** 2, a, b])));
    cand.sort((p, q) => p[0] - q[0]);
    const takenV = new Set(), takenS = new Set();
    for (const [, a, b] of cand) { if (takenV.has(a) || takenS.has(b)) continue; takenV.add(a); takenS.add(b); pairs.push([freeV[a], freeS[b]]); }
    const born = freeS.filter((_, b) => !takenS.has(b)).map((sl) => { const V = newLig(cfg.fit, sl, sl.e); if (V) { V.a = 0; V.paint(); } return [V, sl]; }).filter(([V]) => V);
    // those no state needs fade where they are (with any still fading from a change cut short)
    const dying = [...freeV.filter((_, a) => !takenV.has(a)), ...live().filter((V) => V.leaving)];
    for (const V of dying) V.leaving = true;
    const moves = [...pairs, ...born].map(([V, sl]) => ({ V, f: { x: V.x, y: V.y, rot: V.rot, k: V.k, wx: V.wx, wy: V.wy, a: V.a, e: V.e }, t: { x: sl.x, y: sl.y, rot: V.rot + turn(sl.rot - V.rot), k: sl.k ?? 1, wx: sl.wx ?? 1, wy: sl.wy ?? 1, a: 1, e: sl.e }, sl }));
    const fades = dying.map((V) => ({ V, a: V.a }));
    const kindFrom = new Map(E.ligs.map((V) => [V, V.kind]));
    for (const [V] of born) kindFrom.set(V, cfg.fit);
    const recF = E.recs.map((R) => ({ e: R.e, on: R.on, age: R.age })), recT = recsOf(cfg);
    const countF = E.count, levelF = E.meter.level;
    const hk0 = hand.H.kind;
    // what is drawn new for the state
    setExtras(cfg);
    const apply = (p) => {
      const pm = F.EASE.move(p), pf = F.EASE.fade(p);
      for (const { V, f, t } of moves) {
        V.k = lerp(f.k, t.k, pm); V.wx = lerp(f.wx, t.wx, pm); V.wy = lerp(f.wy, t.wy, pm);
        V.place(lerp(f.x, t.x, pm), lerp(f.y, t.y, pm), lerp(f.rot, t.rot, pm));
        V.a = lerp(f.a, t.a, pf); V.e = lerp(f.e, t.e, pf); V.paint();
        const k0 = kindFrom.get(V);
        if (k0 !== cfg.fit) refit(V, k0, cfg.fit, pf);
      }
      for (const { V, a } of fades) { V.a = a * (1 - pf); V.paint(); }
      recT.forEach((t, i) => paintRec(i, { e: lerp(recF[i].e, t.e, pf), on: p < 0.5 ? recF[i].on : t.on, age: lerp(recF[i].age, t.age, pm) }));
      paintCount(p < 0.5 ? countF : cfg.count, lerp(levelF, cfg.count / G.R, pm));
      if (hk0 !== cfg.fit) { hand.shape(hk0, cfg.fit, pf); loupeShape(hk0, cfg.fit, pf); }
      E.extrasG.style.opacity = fx(pf);
      if (cfg.timed) { E.extras.stepClock.set(`This one: bound ${Math.round(lerp(0, cfg.timed.age, Math.min(1, p * 1.25)))} s`); if (G.loupe.clock) placeClock(E.extras.stepClock, cfg.timed.i); }
    };
    const land = () => {
      trans = null;
      apply(1);
      canon(cfg, slots, new Map(moves.map(({ V, sl }) => [sl, V])));
      shown = cfg; base = recsOf(cfg);
      hand.setKind(cfg.fit);
      setLoupe();
      paintRecs(); paintLigs(); recount(); showWay();
      names.sync();
    };
    if (instant || RM() || !ctx.visible || document.hidden) { land(); return; }
    E.extrasG.style.opacity = '0';
    const P = { p: 0 };
    trans = gsap.to(P, { p: 1, duration: dur, ease: 'none', onUpdate: () => apply(P.p), onComplete: land });
  }
  /** the state's own marks: step 2's clock and the neighbour that let go; the bench words */
  function setExtras(cfg) {
    const X = E.extras;
    const tm = cfg.timed;
    X.stepClock.grp.style.display = tm ? '' : 'none';
    X.stepClock.set(tm ? `This one: bound ${Math.round(tm.age)} s` : 'This one: bound 0 s');
    placeClock(X.stepClock, tm ? tm.i : 0, { right: !!tm && cfg.way?.i === tm.i - 1 });
    X.gone.style.display = cfg.gone ? '' : 'none';
    if (cfg.gone) {
      const P = gonePose(cfg.gone.i);
      X.gone.setAttribute('transform', `translate(${fx(P.x)},${fx(P.y)})`);
      X.held.textContent = G.name === 'compact' ? 'Let go' : `Let go after ${Math.round(cfg.gone.held)} s`;
      if (cfg.left) X.words.setAttribute('transform', `translate(${fx(-8 * G.s - X.held.getBBox().width)},0)`); else X.words?.removeAttribute('transform');
    } else { X.gone.removeAttribute('transform'); X.words?.removeAttribute('transform'); X.held.textContent = G.name === 'compact' ? 'Let go' : 'Let go after 10 s'; }
    paintBench(cfg.fit);
    if (E.lp) loupeWordsShown();
  }
  /** a clock over its pocket (on phones, under the close-up). lift: how far (px) its ligand is lifted; right: begun at the
   *  ring's left edge, where the reader's path comes down next to it */
  function placeClock(C, i, { lift = 0, right = false } = {}) {
    const W = C.grp.style.display === 'none' ? 0 : C.grp.getBBox().width;
    if (G.loupe.clock) { C.grp.setAttribute('transform', `translate(${fx(G.loupe.clock[0] - W)},${fx(G.loupe.clock[1])})`); return; }
    // centred over its pocket, clear of the step's neighbour that let go (it drifts in the same band)
    let x = right ? G.xs[i] - G.ringR + 2 : G.xs[i] - W / 2;
    if (shown?.gone && !run) {
      const gx = gonePose(shown.gone.i).x, a = gx - G.hw - 8, b = gx + G.hw + 8;
      if (x < b && x + W > a) x = G.xs[i] < gx ? a - W : b;
    }
    // (on tablets past the receptor's leader) and over the ligands it reaches across
    x = clamp(x, G.recLabel ? 28 : 8, G.w - 8 - W);
    const tops = G.at.filter((P) => P.x + G.hw > x && P.x - G.hw < x + W).map((P) => P.y - BODY * G.s * P.wy - 9);
    C.grp.setAttribute('transform', `translate(${fx(x)},${fx(Math.min(G.clockY(i) - Math.max(0, lift), ...tops))})`);
  }
  /** step 2's marks and the reader's clock, made once per layout (hidden until a state shows them) */
  function makeExtras() {
    const s = G.s, X = {};
    X.stepClock = F.clock(E.extrasG, { x: 0, y: 0, value: 'This one: bound 0 s' });
    X.gone = g(E.extrasG);
    F.arrow(X.gone, [[2.5 * s, -3.4 * s], [4.0 * s, -5.6 * s]], { color: INK.lead, w: 1.4, head: 6 });
    if (G.name === 'compact') X.held = F.text(X.gone, 5.5 * s, -7.3 * s, 'Let go', 'fk-gloss', { fill: ROLE.hot.text, anchor: 'end' });
    else { const N = F.label(X.gone, { x: 4.6 * s, y: -2.5 * s, name: 'Let go after 10 s', gloss: ['drifting free'], fill: ROLE.hot.text }); X.words = N.grp; X.held = N.grp.querySelector('text'); }
    X.stepClock.grp.style.display = 'none'; X.gone.style.display = 'none';
    E.extras = X;
    // the reader's own clock, over its pocket while it holds (drawn above the step's marks, never faded with them)
    E.tryClock = F.clock(E.tryG, { x: 0, y: 0, value: 'Yours: bound 0.0 s' });
    E.tryClock.grp.style.display = 'none';
  }

  // ---------------------------------------------------------------- the bench: the reader's ligand and its record
  function paintBench(fit = S.fit) {
    const B = E.benchG, P = G.bench, wide = P.wide;
    B.replaceChildren();
    F.text(B, P.x, P.y, NAME[fit], 'fk-name', { fill: ROLE.hot.text });
    const st = STATUS[hand.status()];
    F.lines(B, P.x, P.y + 17, wide ? [st[0]] : st[1], 'fk-gloss', { fill: hand.H.msg ? INK.type : INK.type2 });
    // one row per fit tried: its last hold and the tries
    const tried = KINDS.filter((k) => record[k]);
    tried.forEach((k, n) => {
      const y = P.rowY + P.step * n, v = record[k], x1 = P.rowX + P.colW;
      F.text(B, P.rowX, y, SHORT[k], 'fk-gloss', { fill: k === fit ? INK.type : INK.type2 });
      const tries = `${v.n} ${v.n === 1 ? 'try' : 'tries'}`;
      if (!v.touch) {
        const w = Math.max(2, Math.min(v.last, LANE) * P.pxs);
        el('rect', { x: x1, y: y - 7.5, width: fx(w), height: 6, rx: fx(Math.min(3, w / 2)), fill: HOLD_INK.lit, stroke: HOLD_INK.line, 'stroke-width': 0.9 }, B);
        const t = F.text(B, x1 + w + 6, y, [[`${secs(v.last)} s`, 'fk-num'], [`  · ${tries}`, null]], 'fk-gloss', { fill: INK.type2 });
        // the tries where there is room for them
        if (x1 + w + 6 + t.getBBox().width > P.maxX) t.lastChild.remove();
      } else F.text(B, x1, y, wide ? `touched ${secs(v.last)} s, not held  · ${tries}` : 'touched, not held', 'fk-gloss', { fill: INK.type2 });
    });
    if (E.wayG) showWay();
    if (tried.length) F.text(B, P.rowX, P.rowY + P.step * tried.length, wide ? 'each hold is random; fit sets the average' : 'each hold is random', 'fk-gloss', { fill: INK.type2 });
  }

  /** the dashed way from the bench to the nearest empty pocket, until the reader has tried */
  function showWay() {
    const w = shown?.way, on = !!w && !run && !hand.busy && !KINDS.some((k) => record[k]);
    E.wayG.style.display = on ? '' : 'none';
    if (!on || E.way === w.i) return;
    E.way = w.i;
    E.wayG.replaceChildren();
    const n = w.pts.length, [a, b] = [w.pts[n - 2], w.pts[n - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), tip = (d) => `${fx(b[0] - 8 * Math.cos(ang + d))},${fx(b[1] - 8 * Math.sin(ang + d))}`;
    el('path', { d: `M${w.pts.map((q) => q.map(fx).join(',')).join('L')}`, fill: 'none', stroke: INK.type3, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-dasharray': '1 6' }, E.wayG);
    el('path', { d: `M${tip(0.5)}L${fx(b[0])},${fx(b[1])}L${tip(-0.5)}`, fill: 'none', stroke: INK.type3, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, E.wayG);
  }

  // ---------------------------------------------------------------- the close-up: one ligand over one pocket, in a lens
  /** made once per layout: one receptor's head with its pocket and one ligand, a ring round the pair it
   *  shows on the stage, and the fit's words. It shows the state's pair, or the reader's own, live. */
  function makeLoupe() {
    const C = G.loupe, S2 = C.s, tail = lensTail(E.loupeG, C);
    const lp = F.loupe(E.loupeG, { cx: C.cx, cy: C.cy, r: C.r, k: 1, connector: false, layout: G.name });
    const seatL = LENS_SEAT * S2;
    const pan = g(lp.inner);
    const rc = site(pan, { s: S2, emph: 0.5 });
    const V = mover(pan, { kind: S.fit, s: S2 });
    const ring = lensRing(E.ringG, E.discG, G.ringR);
    E.lp = { lp, pan, rc, V, S2, R: C.r / S2, seatL, ring, tail, words: g(lp.labels), kind: null, byFit: {} };
    // the words for each fit as it can stand, and for a pocket without a ligand, made once (so a state's drawing is the
    // same however it was reached)
    for (const key in LOUPE) {
      const wg = g(E.lp.words), out = key === 'empty', fit = key.split('/')[0];
      if (C.name) F.label(wg, { x: C.cx, y: C.cy + C.r + 22, anchor: 'middle', name: out ? 'Empty pocket' : NAME[fit], gloss: out ? LOUPE.empty.slice(1) : LOUPE[key], fill: out ? ROLE.ink.text : ROLE.hot.text });
      else F.label(wg, { x: Math.min(C.cx + C.r, G.w - 6), y: C.cy + C.r + 20, anchor: 'end', gloss: LOUPE[key] });
      wg.style.display = 'none';
      E.lp.byFit[key] = wg;
    }
  }
  /** the close-up's words for what is in it, a key of LOUPE: the ligand's name (desktop) and how it stands to the pocket */
  function loupeWords(key) {
    const L = E.lp;
    if (L.kind === key) return;
    L.kind = key;
    for (const k in L.byFit) L.byFit[k].style.display = k === key ? '' : 'none';
  }
  function loupeShape(k0, k1, m) { E.lp.V.shape(k0, k1, m); }
  /** the pair the close-up shows: pocket i (−1 none), as it leans; the ligand's offset from its seat (nm) and turn, in the
   *  pocket's own frame; how: how it stands, for the words ('' seated, 'over', 'in', 'pull', 'off'); ring: whether the pair on
   *  the stage is ringed */
  function showPair({ i = -1, dx = 0, lift = 0, rot = 0, on = false, lit = false, hide = false, how = '', ring = true }) {
    const L = E.lp, flat = S.fit === 'wrong', lean = i >= 0 ? G.at[i].rot : 0;
    // a flat face rests to one side of the pocket: the lens moves over with it, so that all of it is in view
    // (and back over the pocket when it has gone)
    const a = (rot * Math.PI) / 180, bx = dx + 1.4 * Math.sin(a), by = lift + 1.4 * Math.cos(a) - LENS_SEAT;
    const w = flat && !hide ? 1 - sstep(2.6, 4.2, Math.hypot(bx, by)) : 0, px = -PAN.x * w * clamp(dx / PAN.at, -1, 1), py = PAN.y * w;
    L.pan.setAttribute('transform', `translate(${fx(px * L.S2)},${fx(L.seatL + py * L.S2)}) rotate(${fx(lean)})`);
    // the words name the ligand while the middle of its body is in the lens, else the pocket without it
    const off = Math.hypot(bx + px, by - py);
    loupeWords(hide || off > L.R ? 'empty' : how ? `${S.fit}/${how}` : S.fit);
    L.V.grp.style.display = hide || off > L.R + 3 ? 'none' : '';
    L.V.base = lean; L.rc.light(lean);
    L.V.place(dx * L.S2, -lift * L.S2, rot);
    L.V.paint(1);
    L.rc.set(on ? 1 : lit ? REACH_E : CTX);
    L.ring.show(i >= 0 && ring);
    if (i < 0) L.tail.aim(null);
    else { const x = G.xs[i] - px * G.s, y = G.at[i].y - (LENS_SEAT + py) * G.s; L.ring.set(x, y); L.tail.aim(x, y); }
    loupeWordsShown();
  }
  /** on phones a clock stands where the close-up's words do: one or the other */
  function loupeWordsShown() {
    if (!G.loupe.clock) return;
    const busy = E.tryClock.grp.style.display !== 'none' || E.extras.stepClock.grp.style.display !== 'none';
    E.lp.words.style.display = busy ? 'none' : '';
  }
  /** the state's pair: the timed one, else a bound one (a touching one for the wrong shape), else a ligand over an empty pocket */
  function setLoupe() {
    if (!E?.lp) return;
    const cfg = shown, fit = S.fit, L = E.lp;
    L.V.shape(fit, fit, 0);
    if (hand.live()) { hand.loupe(); return; }
    if (run || !cfg) { showPair(fit === 'wrong' ? { lift: 0.9, how: 'over' } : { on: true }); return; }
    // (the one nearest the lens)
    const off = (i) => Math.abs(G.xs[i] - G.loupe.cx), near = (st) => cfg.rec.map((c, i) => [c, i]).filter(([c]) => c.st === st).sort((p, q) => off(p[1]) - off(q[1]))[0]?.[1] ?? -1;
    if (cfg.timed) { showPair({ i: cfg.timed.i, on: true }); return; }
    if (fit === 'wrong') {
      const i = near('rim');
      if (i >= 0) { const P = rimPose(i); showPair({ i, dx: P.dx, lift: P.lift, rot: P.own }); }
      else showPair({ lift: 1.2, how: 'over' });
      return;
    }
    const i = near('bound');
    if (i >= 0) showPair({ i, on: true }); else showPair({ lift: 1.6, how: 'over' });
  }

  // ---------------------------------------------------------------- drawing (once per layout)
  function* draw(root, L, st) {
    G = geo(L.name);
    // phones have 8 receptors and their own amounts: a switch to or from them starts at the default
    if ((G.R === 8) !== wasCompact) { wasCompact = G.R === 8; S.n = (wasCompact ? RANGE.compact : RANGE.wide).def; }
    G.w = L.w;
    const s = G.s, foot = G.foot, C = L.name === 'compact', D = L.name === 'desktop';
    E = { root, st, ligs: [], recs: [], ghost: null, numW: {} };
    T.dim = T.to = 0;
    S.draws = (S.draws || 0) + 1;
    // the stage itself is no keyboard stop (Chrome makes an outer svg one): the reader's ligand comes first
    root.setAttribute('tabindex', '-1');
    // the reader's ligand's keyboard stop comes first among the stage's stops
    hand.drawKey(root);
    // the cell below its membrane, which bows across the plate
    const memG = F.cellBand(root, { entity: 'healthy', y: foot, dir: -1, s, x0: L.x0, x1: L.x1, far: L.h, wave: G.wave, wash: CYTOPLASM, fade: 0.2 }).membrane;
    names.add(memG, { kind: 'membrane', name: 'Cell membrane', gloss: 'A double layer of lipids. The ligand stays outside; only the signal crosses.', fill: INK.type });
    F.caps(root, D ? 28 : 12, C ? 24 : 30, 'Outside', { fill: INK.type2 });
    // the "Bound for" lines: 0 s along the signals, then one every 5 s to 20 s, the scale between the middle threads
    const LN = G.lane;
    E.laneG = g(root);
    E.laneLines = [];
    for (let t = 0; t <= LN.max; t += 5) E.laneLines.push({ t, path: el('path', { d: 'M0,0', fill: 'none', stroke: LINE_INK, 'stroke-width': t === 0 ? 1.4 : 1 }, E.laneG) });
    for (const t of LN.ticks) F.text(E.laneG, LN.cx, G.zero + t * LN.pxs + 4.5, `${t} s`, 'fk-gloss fk-num', { anchor: 'middle', fill: INK.type2 });
    // receptors, their tails, signals and threads, over the paper of the lens's ring
    E.discG = g(root);
    const recLayer = g(root);
    for (const [i, P] of G.at.entries()) {
      if (i && i % 4 === 0) yield;
      const tail = g(recLayer, { class: 'bind-tail' });
      const strand = tailStrand(tail, P.tail, [P.chip[0], P.chip[1] - G.chipR + 0.5], s, i % 3 === 1 ? -1 : 1);
      const barG = g(tail), bar = thread(barG, G.barW), signal = signalBead(tail, P.chip[0], P.chip[1], G.chipR);
      const Rk = site(recLayer, { s, at: P });
      Rk.grp.classList.add('bind-rec');
      const R = { grp: Rk.grp, site: Rk, strand, signal, tail, barG, bar, e: CTX, on: false, age: 0, i };
      E.recs.push(R);
      names.add(Rk.grp, { kind: 'receptor', fill: ROLE.ink.text, name: 'Receptor',
        gloss: () => (R.on ? 'Holding a ligand in its pocket. Its tail inside the cell signals.' : 'Its pocket, with a − charge, is empty. It spans the membrane: pocket outside, tail inside.') });
      names.add(signal.grp, { kind: 'signal', fill: ROLE.go.text, name: 'Signal', gloss: 'On while the receptor holds a ligand. The ligand stays outside; only the signal crosses the membrane.' });
      names.add(barG, { kind: 'bound', fill: INK.type, name: () => `Bound for ${secs(R.age)} s`, gloss: 'How long this receptor has held its present ligand. A line every 5 s.' });
    }
    E.ghostG = g(root);
    laneLines();
    // names and region words. The key: a signal and its thread, small, beside the words that name them
    const key = (x, y, h) => { const k = g(root), r = 5.5; const th0 = thread(k, 4.5); th0.set(x, y + r + 0.6, h); signalBead(k, x, y, r).set(true, 1); };
    if (D) {
      const x = 28, y = G.zero + 16;
      const q = G.page(0, -2.42, -2.2);
      F.label(root, { x, y: q.y - 8, name: 'Receptor', gloss: ['− charge in', 'its pocket'], fill: ROLE.ink.text, to: [q.x, q.y] });
      key(x + 5.5, y - 5, 52);
      F.label(root, { x: x + 20, y, name: 'Signal', gloss: ['on while bound'], fill: ROLE.go.text });
      F.label(root, { x: x + 20, y: y + 43, name: 'Bound for', gloss: ['this binding,', 'so far'], fill: INK.type });
      F.caps(root, 28, L.h - 44, 'Inside', { fill: INK.type2 });
      F.caps(root, 28, L.h - 28, 'the cell', { fill: INK.type2 });
    } else {
      // no gutter: the receptor's name stands over the first receptor, with a leader to its head, past the
      // ligand it may hold (a keep-out box holds the field's ligands off it); the key and the region under the threads
      const q = G.page(0, -2.44, -2.2), v = G.page(0, -2.9, 1.6);
      F.label(root, { x: G.recLabel.x, y: G.recLabel.y, name: 'Receptor', gloss: ['− charge', 'in its pocket'], fill: ROLE.ink.text, to: [q.x, q.y], from: [Math.max(6, v.x), G.recLabel.y + 40], via: [[Math.max(6, v.x), v.y]] });
      const y = G.keyY;
      key(17.5, y - 5, 18);
      F.text(root, 32, y, [['Signal', 'fk-name', ROLE.go.text], ['  on while bound', 'fk-gloss', INK.type2]]);
      F.text(root, 32, y + 18, [['Bound for', 'fk-name', INK.type], ['  this binding, so far', 'fk-gloss', INK.type2]]);
      F.caps(root, L.w - 12, y, 'Inside the cell', { fill: INK.type2, anchor: 'end' });
    }
    yield;
    // the ligands' layer, the state's marks, the bench, the close-up
    E.wayG = g(root); E.way = -1;
    E.ligG = g(root);
    E.extrasG = g(root);
    E.ringG = g(root);
    E.tryG = g(root);
    makeExtras();
    E.benchG = g(root);
    E.loupeG = g(root);
    makeLoupe();
    // readouts: the count and the signal
    const ro = G.ro;
    const roG = g(root);
    E.numX = ro.x;
    if (C) {
      // phones: one line, "5 of 8 receptors occupied"
      E.num = F.text(roG, ro.x, ro.y, '0', 'fk-read fk-num', { fill: INK.type });
      E.of = F.text(roG, ro.x + 30, ro.y, `of ${G.R} receptors occupied`, 'fk-name', { fill: INK.type });
    } else {
      F.text(roG, ro.x, ro.y, 'Receptors occupied', 'fk-name', { fill: INK.type });
      E.num = F.text(roG, ro.x, ro.y + 42, '0', 'fk-read fk-num', { fill: INK.type });
      E.of = F.text(roG, ro.x + 30, ro.y + 42, `of ${G.R}`, 'fk-name', { fill: INK.type2 });
    }
    names.add(roG, { kind: 'readout', fill: INK.type, name: 'Receptors occupied', gloss: 'Holding a ligand now. A touch under 0.15 s does not count.' });
    // tiers broken between whole counts; "None" for an empty bar
    const z = G.R === 8 ? [0.5, 2.5, 4.5] : [0.5, 3.5, 7.5];
    F.caps(root, ro.bx, ro.by - 16, 'Signal inside the cell', { fill: ROLE.go.text });
    E.meter = F.bar(root, { x: ro.bx, y: ro.by, w: ro.bw, h: 14, role: 'go', track: GO_TRACK,
      zones: [{ to: z[0] / G.R, name: 'None' }, { to: z[1] / G.R, name: 'Weak' }, { to: z[2] / G.R, name: 'Medium' }, { to: 1, name: 'Strong' }] });
    names.add(E.meter.grp, { kind: 'readout', fill: ROLE.go.text, name: 'Signal inside the cell', gloss: 'Here the share of receptors occupied. Real cells amplify it and level off.' });
    // the reader's ligand, on top, and the pockets it can be put in by tap
    hand.draw(root);
    yield;
    // the scene: the state's configuration, at once
    const cfg = cfgNow();
    shown = null; base = null;
    E.count = cfg.count;
    E.meter.set(cfg.count / G.R);
    go(cfg, { instant: true });
    // the receptors' other looks, while the browser is idle
    rest?.cancel();
    const sites = [...E.recs.map((R) => R.site), E.lp.rc];
    rest = F.later(() => !sites.some((q) => q.fill()));
  }

  // ====================================================================== the reader's ligand
  const hand = (() => {
    const H = { mode: 'home', via: null, ptype: 'mouse', x: 0, y: 0, rot: 0, rec: -1, last: -1, t: 0, dwell: 0, sel: -1, kind: 'snug', lit: -1, a: 0, lean: 0, ax: 0, ay: 0, msg: null, msgLife: 0, clockLife: 0 };
    const SP = { x: new F.Spring(0, 9, 0.82), y: new F.Spring(0, 9, 0.82), r: new F.Spring(0, 6, 0.8) };
    let V = null, pad = null, pads = [], focusBox = null, keyEl = null, drag = null, hush = null, lastPt = null, wired = false;
    const say = (t) => ctx.announce(t);
    const tune = (f, z) => { SP.x.set(f, z); SP.y.set(f, z); SP.r.set(f * 0.7, z); };
    /** send the springs to a pose (they follow on the frame loop; reduced motion: a cut) */
    function aimAt(x, y, rot = 0) {
      SP.x.to(x); SP.y.to(y); SP.r.to(rot);
      if (RM()) snapNow(); else wake();
    }
    function snapNow() { SP.x.snap(); SP.y.snap(); SP.r.snap(); H.x = SP.x.x; H.y = SP.y.x; H.rot = SP.r.x; render(); }
    const occupied = (i) => {
      if (run) return !!run.recs[i];
      const c = shown?.rec[i];
      return (!!c && c.st !== 'empty') || shown?.gone?.i === i;
    };
    const nearest = (x) => G.nearest(x);
    /** two boxes round the reader's ligand, about its origin: its grab pad and keyboard stop (44 px at least), and the
     *  closer one that shows the focus */
    const pad44 = () => ({ hw: Math.max(44, 2 * G.hw + 8) / 2, top: -BODY * G.s - 8, hh: Math.max(44, (BODY + DEPTH) * G.s + 16) });
    const shownBox = () => ({ hw: G.hw + 5, top: -BODY * G.s - 5, hh: (BODY + DEPTH) * G.s + 10 });
    const seat = (i) => { const { x, y, rot } = G.at[i]; return [x, y, rot]; };
    function nearestEmpty(x) {
      let b = -1, d = Infinity;
      for (let j = 0; j < G.R; j++) if (!occupied(j) && Math.abs(x - G.xs[j]) < d) { d = Math.abs(x - G.xs[j]); b = j; }
      return b;
    }
    /** the pocket a release at (x, y) goes into: the nearest within half a pitch sideways and in reach above */
    function reach(x, y) {
      const i = nearest(x), lift = G.local(i, x, y).lift;
      if (Math.abs(x - G.xs[i]) > 0.53 * G.pitch + 0.5 || lift > (H.kind === 'wrong' ? 2.2 : 3.2)) return { i: -1 };
      return { i, taken: occupied(i) };
    }
    const fits = (kind, dx) => (kind === 'snug' ? Math.abs(dx) <= 0.15 : dx >= -0.15 && dx <= 0.3);
    /** the lowest a ligand's origin goes at x (px on the stage): receptor tops and seated ligands; a knob drops
     *  into an empty pocket only where it fits (and while it is still in the hand stays a little proud of the floor), and a
     *  flat face rests on the rims */
    function floorAt(x, kind = H.kind) {
      let fl = Infinity;
      for (let j = 0; j < G.R; j++) {
        const P = G.at[j], dx = (x - P.x) / G.s;
        if (Math.abs(dx) >= 2 * HW) continue;
        const f = occupied(j) ? BODY + (kind === 'wrong' ? 0 : DEPTH) + 0.1 : kind === 'wrong' ? RIM.u : fits(kind, dx) ? (H.mode === 'drag' ? Math.max(0.16, 1.6 / G.s) : 0) : DEPTH;
        const y = P.y + (P.sn / P.c) * dx * G.s - f * G.s;
        if (y < fl) fl = y;
      }
      return fl === Infinity ? G.seatLine(x) - DEPTH * G.s : fl;
    }
    /** where the ligand goes for a pointer aim (x, y): the floor holds; near an empty pocket the snug
     *  knob is drawn down and in, and turned to the pocket's lean, the look-alike half as strongly; a knob down in a
     *  pocket leaves upward only */
    function aim(x, y) {
      const s = G.s, kind = H.kind;
      x = clamp(x, G.hw + 4, G.w - G.hw - 4);
      y = clamp(y, BODY * s + 6, G.seatLine(x) + 4 * s);
      let i = nearestEmpty(x), a = 0;
      let { dx, lift } = i >= 0 ? G.local(i, x, y) : { dx: 0, lift: 9 };
      const j = nearest(H.x), cur = G.local(j, H.x, H.y).lift, into = G.local(j, x, y);
      if (kind !== 'wrong' && !occupied(j) && cur < DEPTH * 0.85 && into.lift < DEPTH) {
        // the pocket's walls hold the knob sideways until it has risen out
        i = j; dx = clamp(into.dx, -0.15, kind === 'snug' ? 0.15 : 0.3); lift = into.lift;
      }
      if (i >= 0 && FEEL[kind].pull > 0) {
        const w = (1 - sstep(0.6, 2.6, Math.abs(dx))) * (1 - sstep(1.0, 4.0, Math.max(0, lift)));
        a = FEEL[kind].pull * w;
        dx *= 1 - a; lift *= 1 - a;
      }
      const q = i >= 0 ? G.page(i, dx, lift) : { x, y };
      return { x: q.x, y: Math.min(q.y, floorAt(q.x)), a, lean: i >= 0 ? G.at[i].rot * a : 0 };
    }
    function light(i) {
      if (i === H.lit) return;
      H.lit = i;
      paintRecs();
    }
    const render = () => {
      if (!V) return;
      V.place(H.x, H.y, H.rot);
      keyEl?.setAttribute('transform', `translate(${fx(H.x)},${fx(H.y)})`);
      if (api.live()) api.loupe();
    };
    const label = () => {
      if (!keyEl) return;
      const nm = NAME[H.kind].toLowerCase();
      keyEl.setAttribute('aria-label', H.mode === 'bound' ? `Your ${nm}, seated in pocket ${H.rec + 1}. Enter pulls it out.`
        : H.mode === 'picked' && H.via === 'key' ? `Your ${nm}, held over pocket ${H.sel + 1} of ${G.R}. Left and Right choose a pocket, Enter lets go, Escape puts it back.`
          : `Your ${nm}. Press Enter to pick it up, or drag it into an empty pocket.`);
    };
    /** a word on the bench for a moment (a miss, a taken pocket) */
    function note(key, life = 2.2) { H.msg = key; H.msgLife = life; paintBench(); wake(); }
    // the reader's clock: over its pocket (on phones, under the close-up)
    function showClock(i, text, life = 0, lift = 0) {
      E.tryClock.grp.style.display = ''; E.tryClock.set(text); placeClock(E.tryClock, i, { lift });
      H.clockLife = life;
      E.extras.stepClock.grp.style.display = 'none';
      loupeWordsShown();
    }
    function hideClock() {
      H.clockLife = 0;
      if (E.tryClock.grp.style.display === 'none') return;
      E.tryClock.grp.style.display = 'none';
      if (shown?.timed && !run) E.extras.stepClock.grp.style.display = '';
      loupeWordsShown();
      if (!api.live()) setLoupe();
    }
    function setPads(on) { for (const p of pads) p.setAttribute('pointer-events', on ? 'all' : 'none'); }
    /** the try holds the stage: the rest of the field stays still (a running model pauses) and pales */
    function stage(on) {
      if (on) { pauseField(); if (shown?.gone) E.extras.gone.style.display = 'none'; }
      else if (shown?.gone && !run) E.extras.gone.style.display = '';
      T.to = on ? 1 : 0;
      if (RM()) { T.dim = T.to; paintField(); } else wake();
    }
    function goHome(now = false) {
      H.mode = 'return'; H.rec = -1; H.via = null; H.lit = -1;
      setPads(false); focusBox.setAttribute('visibility', keyEl.matches(':focus-visible') ? 'visible' : 'hidden');
      tune(3.4, 0.9);
      aimAt(G.home[0], G.home[1], 0);
      if (now || RM()) { snapNow(); H.mode = 'home'; }
      label(); paintRecs(); paintBench(); setLoupe();
    }
    /** a hold: the fit's exponential dwell, redrawn until it falls in HOLD × τ */
    function drawHold(kind) {
      const tau = FITS[kind].tau;
      for (let k = 0; k < 200; k++) {
        const d = -tau * Math.log(1 - holdRng());
        if (d >= HOLD[0] * tau && d <= HOLD[1] * tau) return d;
      }
      return tau;
    }
    /** into pocket i: a knob seats (then binds), a flat face comes to rest askew on the rims */
    function seatAt(i) {
      clearGhost();
      H.rec = i; H.last = i; H.t = 0; H.msg = null;
      hushNow();
      stage(true);
      if (H.kind === 'wrong') {
        H.mode = 'touching'; H.lit = -1;
        const P = rimPose(i, 0);
        tune(7, 0.85); aimAt(P.x, P.y, P.rot);
        showClock(i, 'Yours: touching', 0, 6);
      } else {
        H.mode = 'seating'; H.lit = i;
        tune(7, 0.92); aimAt(...seat(i));
      }
      setPads(false); focusBox.setAttribute('visibility', keyEl.matches(':focus-visible') ? 'visible' : 'hidden');
      label(); paintRecs(); paintBench(); wake();
    }
    function bind() {
      const i = H.rec;
      H.mode = 'bound'; H.t = 0; H.dwell = drawHold(H.kind); H.lit = -1;
      paintRecs(); recount(); showClock(i, 'Yours: bound 0.0 s');
      const k = countNow();
      say(H.kind === 'snug' ? `Seated in pocket ${i + 1}: the knob fills the pocket and plus meets minus. The receptor signals. ${k} of ${G.R} occupied. The rest of the field is paused.`
        : `Seated in pocket ${i + 1} with a gap: half the knob is missing and plus sits beside the minus. The receptor signals. ${k} of ${G.R} occupied. The rest of the field is paused.`);
      label();
    }
    /** the hold ends: by itself (recorded, its thread kept as a ghost) or pulled out by the reader (not recorded) */
    function letGo(pulled) {
      const i = H.rec, t = H.t;
      H.rec = -1; H.mode = pulled ? 'drag' : 'leaving';
      stage(false);
      if (!pulled) {
        const r = record[H.kind];
        record[H.kind] = { last: t, n: (r?.n || 0) + 1, touch: false };
        H.t = 0;
        paintRecs(); recount();
        setGhost(i, t);
        showClock(i, `Yours: let go after ${secs(t)} s`, 2);
        say(`It let go after ${secs(t)} seconds. ${countNow()} of ${G.R} occupied.`);
        const up = G.page(i, 0, 0.6);
        tune(6, 0.8); aimAt(up.x, up.y, G.at[i].rot + 4);
        hushNow();
      } else { hideClock(); paintRecs(); recount(); }
      label(); paintBench();
    }
    function endTouch() {
      const i = H.rec;
      const r = record.wrong;
      record.wrong = { last: H.t, n: (r?.n || 0) + 1, touch: true };
      showClock(i, `Touched ${secs(H.t)} s, not held`, 2, 6);
      say(`The flat face cannot enter the pocket and carries no charge. It touched for ${secs(H.t)} seconds and was not held. ${countNow()} of ${G.R} occupied.`);
      H.rec = -1;
      stage(false);
      H.mode = 'leaving'; H.t = 0;
      tune(6, 0.8); aimAt(H.x, H.y - 0.5 * G.s, H.rot + 4);
      hushNow(); label(); paintBench();
    }
    function hover() {
      const i = H.sel;
      tune(8, 0.85);
      // (over a pair, its box clears the ring round it)
      const q = G.page(i, 0, occupied(i) ? (G.ringR + DEPTH * G.s + 5 + 5) / G.s + LENS_SEAT : H.kind === 'wrong' ? 1.0 : 2.4);
      aimAt(q.x, q.y, G.at[i].rot);
      light(occupied(i) || H.kind === 'wrong' ? -1 : i);
    }
    /** picked up by a tap or click (it lifts on the bench; a pocket's tap places it) or by the keyboard
     *  (it hovers over a pocket; Left and Right choose) */
    function pick(via, ptype = H.ptype) {
      clearGhost();
      H.mode = 'picked'; H.via = via; H.ptype = ptype; H.msg = null;
      setPads(true);
      if (via === 'key') {
        const first = G.xs.findIndex((_, i) => !occupied(i));
        H.sel = first < 0 ? Math.floor(G.R / 2) : first;
        hover();
        say(`Picked up. Over pocket ${H.sel + 1} of ${G.R}, ${occupied(H.sel) ? 'taken' : 'empty'}. Left and Right choose a pocket; Enter lets go; Escape puts it back.`);
      } else {
        tune(8, 0.7); aimAt(G.home[0], G.home[1] - 0.9 * G.s, -6);
        focusBox.setAttribute('visibility', 'visible');
        const verb = ptype === 'mouse' ? 'Click' : 'Tap';
        say(`Picked up. ${verb} a pocket to place it there; ${verb.toLowerCase()} anywhere else to put it back.`);
      }
      label(); paintBench(); setLoupe();
    }
    function putBack(text = 'Your ligand is back on the bench.') { say(text); goHome(); }
    /** a pocket chosen while picked up (a tap, a click, Enter) */
    function choose(i) {
      if (occupied(i)) { note('taken'); say(`Pocket ${i + 1} is taken. Choose an empty one.`); return; }
      seatAt(i);
    }
    /** a release from a drag: into the nearest empty pocket within half a pitch and in reach, else home */
    function drop() {
      const q = reach(H.ax, H.ay);
      H.lit = -1;
      if (q.i < 0) { note('miss'); putBack('No pocket in reach. Your ligand goes back to the bench.'); return; }
      if (q.taken) { note('taken'); putBack(`Pocket ${q.i + 1} is taken. Your ligand goes back to the bench.`); return; }
      seatAt(q.i);
    }
    // names stay down where the reader's pointer rests when the ligand leaves it, until the pointer moves
    function hushNow() { if (lastPt) hush = { ...lastPt }; names.hide(); }
    // the per-frame update: runs on the figure's loop while the ligand moves or holds
    function tick(dt) {
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      for (const sp of [SP.x, SP.y, SP.r]) for (let k = 0; k < n; k++) sp.step(dt / n);
      if (RM()) { SP.x.snap(); SP.y.snap(); SP.r.snap(); }
      if (H.mode === 'drag') SP.r.to(clamp(SP.x.v * 0.008, -7, 7) * (1 - H.a) + H.lean);
      let moving = ![SP.x, SP.y, SP.r].every((sp) => sp.settled(0.02));
      H.x = SP.x.x; H.y = SP.y.x; H.rot = SP.r.x;
      // the floor holds through a spring's overshoot
      if (H.mode === 'drag' || H.mode === 'seating') {
        const fy = floorAt(H.x);
        if (H.y > fy) { H.y = fy; SP.y.x = fy; SP.y.v = Math.min(0, SP.y.v); }
      }
      const near = Math.hypot(SP.x.t - H.x, SP.y.t - H.y) < 0.6;
      if (H.mode === 'seating' && near) { SP.x.snap(); SP.y.snap(); SP.r.snap(); H.x = SP.x.x; H.y = SP.y.x; H.rot = SP.r.x; bind(); }
      else if (H.mode === 'bound') {
        H.t += dt; paintRecs(); E.tryClock.set(`Yours: bound ${secs(H.t)} s`);
        placeClock(E.tryClock, H.rec, { lift: G.at[H.rec].y - H.y });   // over the ligand as a pull lifts it
        if (H.t >= H.dwell) {
          if (drag) drag = null;
          letGo(false);
        }
      } else if (H.mode === 'touching') {
        if (near || H.t > 0) H.t += dt;   // the rest is timed from when it comes to rest on the rims
        if (H.t >= REST) endTouch();
      } else if (H.mode === 'leaving') { H.t += dt; if (H.t > (RM() ? 0.6 : 0.3)) goHome(); }
      else if (H.mode === 'return' && near) { H.mode = 'home'; label(); }
      if (H.clockLife > 0) { H.clockLife -= dt; if (H.clockLife <= 0) hideClock(); }
      if (H.msgLife > 0) { H.msgLife -= dt; if (H.msgLife <= 0) { H.msg = null; paintBench(); } }
      render();
      if (RM()) moving = false;
      return moving || ['seating', 'bound', 'touching', 'leaving'].includes(H.mode) || (H.mode === 'return' && !near) || H.clockLife > 0 || H.msgLife > 0;
    }
    const api = {
      H, tick,
      // the pocket the reader's ligand holds, or is over and in reach of (the run leaves it to the reader)
      occupiedBy: (i) => (H.rec === i && (H.mode === 'bound' || H.mode === 'seating' || H.mode === 'touching')) || (H.mode === 'drag' && H.lit === i),
      get busy() { return H.mode !== 'home'; },
      /** the bench's line now */
      status() {
        if (H.msg) return H.msg;
        if (H.mode === 'picked') return H.via === 'key' ? 'key' : H.ptype === 'mouse' ? 'click' : 'tap';
        if (H.mode === 'seating' || H.mode === 'bound' || H.mode === 'touching') return 'paused';
        return 'idle';
      },
      /** whether the close-up follows the reader's ligand */
      live: () => ['drag', 'seating', 'bound', 'touching', 'leaving'].includes(H.mode) || (H.mode === 'picked' && H.via === 'key') || (H.clockLife > 0 && H.last >= 0),
      /** the close-up, live: the reader's ligand over the pocket it is at or would go into */
      loupe() {
        if (!E?.lp) return;
        const past = H.mode === 'leaving' || (H.clockLife > 0 && H.mode !== 'drag');      // it has let go
        const i = H.rec >= 0 ? H.rec : past ? H.last : H.lit >= 0 ? H.lit : H.mode === 'picked' ? H.sel : nearestEmpty(H.x);
        if (i < 0) { showPair({ hide: true }); return; }
        if (H.mode === 'picked' && occupied(i)) { showPair({ i, on: true }); return; }      // held over a taken pocket: the pair in it
        const q = G.local(i, H.x, H.y), out = Math.hypot(q.dx, Math.max(0, q.lift));
        const how = past ? 'off' : H.mode === 'bound' ? (out > 0.12 ? 'pull' : '') : H.mode === 'touching' ? (H.t > 0 ? '' : 'over')
          : H.mode === 'seating' && out < 0.5 ? '' : H.kind !== 'wrong' && q.lift < 0.9 * DEPTH && Math.abs(q.dx) < 0.5 ? 'in' : 'over';
        // (over an empty pocket, or round the pair, the keyboard's own box marks the place)
        showPair({ i, ...q, rot: H.rot - G.at[i].rot, on: H.mode === 'bound', lit: H.lit === i || H.mode === 'seating', how, ring: focusBox.getAttribute('visibility') !== 'visible' });
      },
      drawKey(root) {
        // the keyboard stop: a box the ligand's size, first in the stage (drawn under everything, it moves with the ligand)
        const { hw, top, hh } = pad44();
        keyEl = el('rect', { x: -hw, y: top, width: 2 * hw, height: hh, fill: 'none', 'pointer-events': 'none', tabindex: '0', role: 'button', class: 'bind-hand' }, root);
        keyEl.style.outline = 'none';
        wireKeys();
      },
      draw(root) {
        E.handG = g(root);
        pads = G.at.map((P, i) => {
          const w = Math.max(G.pitch, 46);
          const r = el('rect', { x: P.x - w / 2, y: P.y - 4 * G.s, width: w, height: 11 * G.s, fill: 'transparent', 'pointer-events': 'none', class: 'bind-pocket', style: 'cursor: pointer;' }, E.handG);
          r.addEventListener('click', (e) => {
            if (H.mode !== 'picked') return;
            e.stopPropagation();
            // pads overlap where the pitch is under 46: the pocket nearest the tap
            let j = i;
            if (e.clientX || e.clientY) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(E.root.getScreenCTM().inverse()); j = nearest(p.x); }
            choose(j);
          });
          return r;
        });
        V = mover(E.handG, { kind: H.kind, s: G.s });
        V.grp.classList.add('bind-lig');
        const { hw, top, hh } = pad44(), q = shownBox();
        focusBox = el('rect', { x: -q.hw, y: q.top, width: 2 * q.hw, height: q.hh, fill: 'none', stroke: INK.type, 'stroke-width': 1.5, rx: 3, 'stroke-dasharray': '4 3', visibility: 'hidden', 'pointer-events': 'none' }, V.grp);
        pad = el('rect', { x: -hw, y: top, width: 2 * hw, height: hh, fill: 'transparent', 'pointer-events': 'all', class: 'bind-grab', style: 'cursor: grab; touch-action: none;' }, V.grp);
        wire();
        H.mode = 'home'; H.rec = -1; H.lit = -1; H.via = null; H.msg = null; H.msgLife = 0; H.clockLife = 0;
        SP.x.snap(G.home[0]); SP.y.snap(G.home[1]); SP.r.snap(0);
        H.x = G.home[0]; H.y = G.home[1]; H.rot = 0;
        render(); label();
      },
      shape(k0, k1, m) { V.shape(k0, k1, m); },
      /** each pocket's pad says whether the pocket is taken (for scripts and tests) */
      markPads() { pads.forEach((p, i) => { p.dataset.taken = occupied(i) ? '1' : '0'; p.dataset.gone = shown?.gone?.i === i ? '1' : '0'; }); },
      setKind(k) { H.kind = k; V.kind = k; V.shape(k, k, 0); label(); },
      morph(k0, k1, m) { V.shape(k0, k1, m); if (m >= 1) { H.kind = k1; V.kind = k1; label(); } },
      /** a control change: the try ends at once, unrecorded, and the ligand is back on the bench */
      cancel() {
        drag = null;
        if (H.mode === 'home') return;
        H.rec = -1; H.lit = -1; H.msg = null; H.msgLife = 0;
        T.to = T.dim = 0;
        hideClock();
        goHome(true);
      },
    };
    function wireKeys() {
      keyEl.addEventListener('keydown', (e) => {
        const k = e.key;
        const act = () => { e.preventDefault(); e.stopPropagation(); };
        if (k === 'Enter' || k === ' ' || (k === 'ArrowDown' && H.mode === 'picked')) {
          act();
          if (H.mode === 'home' || H.mode === 'return' || H.mode === 'leaving') pick('key');
          else if (H.mode === 'picked') {
            if (H.via !== 'key') { pick('key'); return; }
            choose(H.sel);
          } else if (H.mode === 'bound') { letGo(true); putBack('Pulled out. Your ligand is back on the bench.'); }
        } else if ((k === 'ArrowLeft' || k === 'ArrowRight') && H.mode === 'picked') {
          act();
          if (H.via !== 'key') { pick('key'); return; }
          H.sel = clamp(H.sel + (k === 'ArrowLeft' ? -1 : 1), 0, G.R - 1);
          H.msg = null; hover(); label(); paintBench();
          say(`Pocket ${H.sel + 1} of ${G.R}, ${occupied(H.sel) ? 'taken' : 'empty'}.`);
        } else if ((k === 'Escape' || k === 'ArrowUp') && (H.mode === 'picked' || H.mode === 'bound')) {
          act();
          if (H.mode === 'bound') letGo(true);
          putBack();
        }
        wake();
      });
      keyEl.addEventListener('focus', () => { if (keyEl.matches(':focus-visible')) focusBox.setAttribute('visibility', 'visible'); });
      keyEl.addEventListener('blur', () => { if (!(H.mode === 'picked' && H.via !== 'key')) focusBox.setAttribute('visibility', 'hidden'); });
    }
    function wire() {
      const toStage = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(E.root.getScreenCTM().inverse()); return [p.x, p.y]; };
      pad.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      pad.addEventListener('pointerdown', (e) => {
        if (e.button > 0 || H.mode === 'seating' || H.mode === 'touching') return;
        names.hide();
        const [px, py] = toStage(e);
        try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
        // on a touch screen the ligand rides above the finger, so its knob stays in view
        const touch = e.pointerType === 'touch';
        drag = { id: e.pointerId, ox: H.x - px, oy: H.y - py - (touch ? 34 : 0), sx: px, sy: py, moved: 0, from: H.mode, ptype: e.pointerType || 'mouse' };
        pad.style.cursor = 'grabbing';
        e.preventDefault();
      });
      pad.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const [px, py] = toStage(e);
        drag.moved = Math.max(drag.moved, Math.hypot(px - drag.sx, py - drag.sy));
        if (drag.from === 'bound' && H.mode === 'bound') {
          // a seated ligand gives before it comes free: it stretches away from its pocket against the pull of
          // its fit (never into it), the snug one over a longer pull than the look-alike
          const dx = px - drag.sx, dy = py - drag.sy, p = Math.hypot(dx, dy), Fe = FEEL[H.kind], need = Fe.need * G.s;
          if (p < need) {
            const gv = Fe.give * G.s * (1 - Math.exp(-p / (0.45 * need))), ux = p ? dx / p : 0, uy = p ? dy / p : 0;
            tune(14, 0.7);
            const P = G.at[H.rec];
            aimAt(P.x + ux * gv * 0.5, P.y + Math.min(0, uy * gv), P.rot + clamp(ux * (gv / G.s) * 6, -8, 8));
            return;
          }
          letGo(true); say('You pulled it out.');
          H.mode = 'drag'; drag.moved = 99;
          tune(9, 0.82);
        }
        if (drag.moved < 4 && H.mode !== 'drag') return;
        if (H.mode !== 'drag') {
          clearGhost(); hideClock(); setPads(false); H.msg = null;
          focusBox.setAttribute('visibility', 'hidden');
          H.mode = 'drag'; H.via = null; H.ptype = drag.ptype;
          tune(9, 0.82); paintBench();
        }
        H.ax = px + drag.ox; H.ay = py + drag.oy;
        const q = aim(H.ax, H.ay);
        H.a = q.a; H.lean = q.lean;
        const was = H.lit, r = reach(H.ax, H.ay);
        light(H.kind !== 'wrong' && r.i >= 0 && !r.taken ? r.i : -1);
        if (H.lit >= 0 && H.lit !== was) say(`Over pocket ${H.lit + 1}, empty.`);
        SP.x.to(q.x); SP.y.to(q.y);
        if (RM()) snapNow(); else wake();
      });
      const up = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null; pad.style.cursor = 'grab';
        if (H.mode === 'drag') drop();
        else if (H.mode === 'bound') { tune(10, 0.55); aimAt(...seat(H.rec)); }   // let go short of free: it springs back into its seat
        else if (d.moved < 4 && (H.mode === 'home' || H.mode === 'return' || H.mode === 'leaving')) pick('tap', d.ptype);
        else if (d.moved < 4 && H.mode === 'picked') putBack();
        wake();
      };
      pad.addEventListener('pointerup', up);
      pad.addEventListener('pointercancel', up);
      if (wired) return;
      wired = true;
      // while picked up by a tap or click, a tap or click anywhere else puts it back
      ctx.on(document, 'pointerdown', (e) => {
        if (H.mode !== 'picked' || H.via === 'key') return;
        const t = e.target;
        if (t === pad || pads.includes(t) || t === keyEl) return;
        putBack();
      }, { capture: true });
      // the pointer's last place, and the hush on names that it lifts by moving
      ctx.on(fig, 'pointermove', (e) => {
        lastPt = { x: e.clientX, y: e.clientY };
        if (hush && Math.hypot(e.clientX - hush.x, e.clientY - hush.y) > 6) hush = null;
      }, { capture: true });
      ctx.on(fig, 'pointerover', (e) => { if (hush && e.pointerType === 'mouse') e.stopPropagation(); }, { capture: true });
    }
    return api;
  })();

  // ====================================================================== the run and the frame loop
  let parting = null;           // the free ligands of a stopped run on their way apart: { t, moves }
  function startRun() {
    parting = null;
    if (run) return;
    if (trans) trans.progress(1);     // a change under way lands first, so every ligand is where its state put it
    if (!shown) return;
    names.hide();
    clearGhost();
    run = createRun(G, { fit: S.fit, seed: seedOf('run', S.variant, S.n, S.fit, Math.round(performance.now())), occ: (i) => hand.occupiedBy(i) });
    for (const V of live()) {
      if (V.leaving) { dropLig(V); continue; }
      V.kind = S.fit;
      if (V.key && V.key[0] === 'p') run.adopt(V, { bound: +V.key.slice(1), age: V.age || 0 });
      else run.adopt(V);
      V.e = V.st === 'bound' ? 1 : freeE(S.n); V.paint();
    }
    run.step(0);
    E.wayG.style.display = 'none';
    avg = run.count / G.R;
    shown = null; base = null;
    E.extras.stepClock.grp.style.display = 'none'; E.extras.gone.style.display = 'none';
    setLoupe(); loupeWordsShown();
  }
  function stopRun({ stay = true } = {}) {
    // the run stays on screen as it stands (stay); the next change of state lands on that state's still
    if (!run) return;
    S.playing = false; S.runLeft = 0;
    settleRun(stay);
  }
  /** the reader's try begins: a running model pauses where it stands */
  function pauseField() {
    if (!runGoing()) return;
    const wasPlay = S.playing;
    stopRun();
    if (wasPlay) playBtn?.set(false);
    runBtn?.el.removeAttribute('aria-disabled');
  }
  const runGoing = () => !!run && (S.playing || S.runLeft > 0);
  /** a run that stops leaves a still: snaps finished, touches over, fades done, each ligand at its own emphasis; the
   *  free ones too close to a neighbour then ease apart (unless a change of state follows) */
  function settleRun(stay = true) {
    for (const V of live()) if (V.st === 'touch') run.release(V, false);
    for (const V of live()) {
      if (V.st === 'bound' && V.snapT < 1) { V.snapT = 1; Object.assign(V, pocketPose(V.rec)); }
      if (V.leaving) V.gone = true;
      V.a = V.gone ? 0 : 1; V.e = V.st === 'bound' && V.real ? 1 : freeE(S.n); V.k = V.st === 'free' ? freeK(S.n) : 1;
      V.place(V.x, V.y, V.rot); V.paint();
    }
    for (const V of live().filter((q) => q.gone)) { run.ligs.splice(run.ligs.indexOf(V), 1); dropLig(V); }
    parting = !stay ? null : { t: 0, moves: roomFor(G, run, hand.occupiedBy).map(([V, x, y]) => ({ V, x0: V.x, y0: V.y, x, y })) };
    paintField();
    recount();
    names.sync();
    wake();
  }
  function part(dt) {
    parting.t = Math.min(1, parting.t + dt / 0.3);
    const k = sstep(0, 1, parting.t);
    for (const { V, x0, y0, x, y } of parting.moves) if (V.on && V.st === 'free') { V.place(lerp(x0, x, k), lerp(y0, y, k), V.rot); middle(G, V); }
    if (parting.t >= 1) parting = null;
  }
  /** the field as it stands, with the try's paling */
  function paintField() { paintLigs(); paintRecs(); }
  const simStep = fixedStep((dt) => run.step(dt));
  let runEnding = false;
  function frame(dt) {
    let busy = false;
    if (runGoing()) {
      let d = dt;
      if (S.runLeft > 0) {
        d = Math.min(dt, S.runLeft); S.runLeft -= d;
        if (S.runLeft <= 1e-9) { S.runLeft = 0; runEnding = true; }
      }
      simStep(d);
      paintRun(d);
      if (runEnding) {
        runEnding = false; settleRun(); runBtn?.el.removeAttribute('aria-disabled');
        ctx.announce(`Ten seconds simulated. ${E.count} of ${G.R} receptors occupied.`);
      }
      busy = runGoing();
    } else if (parting) { if (run) part(dt); else parting = null; if (parting) busy = true; }
    if (morph) {
      morph.t = Math.min(1, morph.t + dt / (RM() ? 1e-6 : 0.4));
      for (const V of live()) refit(V, morph.k0, morph.k1, morph.t);
      hand.morph(morph.k0, morph.k1, morph.t);
      loupeShape(morph.k0, morph.k1, morph.t);
      if (morph.t >= 1) { for (const V of E.ligs) V.kind = morph.k1; morph = null; } else busy = true;
    }
    if (T.dim !== T.to) {
      T.dim = RM() ? T.to : T.to > T.dim ? Math.min(T.to, T.dim + dt / 0.3) : Math.max(T.to, T.dim - dt / 0.3);
      paintField();
      if (T.dim !== T.to) busy = true;
    }
    if (hand.tick(dt)) busy = true;
    if (!busy) loop.pause();
  }
  function paintRun(dt) {
    for (const V of live()) {
      if (V.leaving && V.a > 0) { V.a = Math.max(0, V.a - dt / 0.4); if (V.a <= 0) V.gone = true; }
      else if (!V.leaving && V.a < 1) V.a = Math.min(1, V.a + dt / 0.4);
      const to = (v, want) => (Math.abs(want - v) < 0.01 ? want : v + (want - v) * Math.min(1, dt * 8));
      V.e = to(V.e, V.st === 'bound' && V.real ? 1 : freeE(S.n)); V.k = to(V.k, V.st === 'free' ? freeK(S.n) : 1);
      V.place(V.x, V.y, V.rot); V.paint();
    }
    for (const V of live().filter((q) => q.gone)) { run.ligs.splice(run.ligs.indexOf(V), 1); dropLig(V); }
    paintRecs();
    // the signal: the share occupied, averaged over the last second
    avg += (run.count / G.R - avg) * Math.min(1, dt / 1.0);
    recount();
  }
  const loop = ctx.loop((dt) => frame(dt), { autoplay: false });
  function wake() { if (!loop.playing) loop.play(); }

  /** the count of ligands while the run goes: add at free places, or take free ones first */
  function setRunCount(n) {
    const cur = live().filter((V) => !V.leaving);
    if (n > cur.length) {
      for (let k = cur.length; k < n; k++) {
        const V = newLig(S.fit, { ...G.somewhere(run.r), rot: run.r() * 360 - 180, k: freeK(n) }, freeE(n));
        if (!V) break;
        V.a = 0; V.paint();
        run.adopt(V);
      }
    } else if (n < cur.length) {
      const order = cur.slice().sort((p, q) => (p.st === 'free' ? 0 : 1) - (q.st === 'free' ? 0 : 1) || run.r() - 0.5);
      for (let k = 0; k < cur.length - n; k++) { const V = order[k]; if (V.st !== 'free') run.release(V, false); V.leaving = true; }
    }
    wake();
  }


  // ====================================================================== stage, controls, stepper
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');
  let stepper = null, runBtn = null, playBtn = null, seg = null, slider = null;
  await F.focusStage(ctx, {
    layouts: LAYOUTS, names,
    svg: { interactive: true, label: 'Figure 1.3: receptors in a cell membrane with ligand molecules above them, and one ligand you can move into a pocket' },
    *draw(root, L, st) { cancelTrans(); run = null; morph = null; S.playing = false; S.runLeft = 0; yield* draw(root, L, st); },
    onLayout: () => {
      playBtn?.set(false);
      runBtn?.el.removeAttribute('aria-disabled');
      const r = range();
      if (slider) { slider.input.min = String(r.min); slider.input.max = String(r.max); slider.set(S.n, { silent: true }); }
      names.sync();
    },
  });
  await F.breathe();

  function toState({ instant = false, say = null } = {}) {
    stopRun({ stay: false }); playBtn?.set(false);
    run = null; morph = null; parting = null;
    hand.cancel();
    clearGhost();
    go(cfgNow(), { instant });
    if (say) ctx.announce(say);
  }
  const range = () => (G.R === 8 ? RANGE.compact : RANGE.wide);
  const occupiedText = () => `${E.count} of ${G.R} receptors occupied.`;

  if (!RM()) {
    playBtn = ctx.ui.playPause({
      playing: false,
      onChange: (on) => {
        if (on) { hand.cancel(); startRun(); if (!run) { playBtn.set(false); return; } S.playing = true; wake(); }
        else stopRun();
        ctx.announce(on ? 'Simulation running' : `Simulation paused. ${occupiedText()}`);
      },
    });
    playBtn.el.classList.add('btn--primary');
  } else {
    runBtn = ctx.ui.button({
      label: 'Run 10 seconds', icon: 'play',
      onClick: () => {
        if (S.runLeft > 0) return;
        hand.cancel();
        startRun();
        if (!run) return;
        S.runLeft = 10; runBtn.el.setAttribute('aria-disabled', 'true'); wake();
      },
    });
  }
  seg = ctx.ui.segmented({
    label: 'Fit', value: S.fit,
    options: KINDS.map((k) => ({ value: k, label: FITS[k].name })),
    onChange: (v) => setFit(v, { user: true }),
  });
  seg.el.querySelectorAll('.segmented__opt').forEach((b) => {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 22 17'); sv.setAttribute('class', 'bind-ico'); sv.setAttribute('aria-hidden', 'true');
    sv.setAttribute('width', '22'); sv.setAttribute('height', '17');
    sv.style.marginRight = '.15rem'; sv.style.verticalAlign = '-3px';   // (the option's gap spaces it too; more clips "Wrong shape" at 360 px)
    F.ligand(sv, { x: 11, y: 12, s: 4, dir: -1, from: 'seat', profile: PROFILE[b.dataset.value] });
    b.prepend(sv);
  });
  function setFit(f, { user = false } = {}) {
    if (f === S.fit) return;
    const k0 = S.fit;
    S.fit = f;
    seg.set(f);
    if (run && (S.playing || S.runLeft > 0)) {
      // while the model runs, every ligand changes shape where it is, bound ones too
      run.setFit(f);
      for (const V of live()) V.kind = f;
      morph = { k0, k1: f, t: 0 };
      hand.cancel();
      loupeWords(f);
      paintBench(f);
      wake();
      if (user) ctx.announce(`Fit: ${FITS[f].name}`);
      return;
    }
    toState({ say: user ? `Fit: ${FITS[f].name}. ${countAfter()}` : null });
  }
  const countAfter = () => `${cfgNow().count} of ${G.R} receptors occupied.`;
  slider = ctx.ui.slider({
    label: 'Ligand molecules', min: range().min, max: range().max, step: 1, value: S.n,
    format: (v) => String(v),
    onInput: (v) => {
      S.n = v;
      if (runGoing()) { setRunCount(v); return; }
      toState();
    },
    onChange: () => { if (!run) ctx.announce(occupiedText()); },
  });
  ctx.ui.button({
    label: 'Reset', icon: 'reset', variant: 'ghost',
    onClick: () => {
      S.n = range().def; S.variant++;
      slider.set(S.n, { silent: true });
      for (const k of KINDS) delete record[k];
      toState({ say: `Reset: fresh ligands. ${countAfter()}` });
      paintBench();
    },
  });
  stepper = ctx.ui.stepper({
    steps: (ctx.steps || []).map(() => ({ enter() {} })),
    reset() {},
    onChange(i, { instant } = {}) {
      // the step already on screen (the stepper's intro re-enters step 1): leave the reader's try alone
      if (i === S.step && shown && !run && STEP_FIT[i] === S.fit) return;
      S.step = i;
      S.fit = STEP_FIT[i] || S.fit;
      seg.set(S.fit);
      toState({ instant });
    },
  });
  void stepper;
  names.sync();

  if (/[?&]bind-debug/.test(location.search)) fig.__bind = { S, T, record, get run() { return run; }, get shown() { return shown; }, get E() { return E; }, get G() { return G; }, hand, stillFor, meanFor, simulateOccupancy };
  return {
    destroy() { cancelTrans(); rest?.cancel(); loop.pause(); names.hide(); },
  };
}

// ====================================================================== the searches' results
/** the stills' free places in each layout ([x, y, rot, wx, wy, n]: see places()), and the stills of the first amounts
 *  ([want, mean, each receptor's binding so far (s; 0 empty), step 2's [track, nb, held, bindings]]: see stillFor()), each with the
 *  sign of the numbers it was found from */
const FOUND = {
  places: {
    desktop: { of: 3894376514,
      thin: [[490.4196,128.5312,-112.65385,.9657,.94052,0],[708.08812,151.64462,-155.34856,.99201,1.03943,1],[802.07632,126.95703,177.74961,1.00579,1.00183,2],[561.93379,172.38968,139.24775,.94939,.97628,3],[809.01022,224.98185,-159.59895,1.03677,1.0181,4],[160.38439,211.53739,-141.92277,1.05569,1.01426,5],[320.0746,268.92185,-55.46856,.94091,1.03244,7],[466.72023,86.12173,-16.40101,.94224,1.0095,8],[875.3054,137.22957,-169.50569,.96054,.99048,9],[727.04698,236.34754,-125.23254,1.05586,1.01872,10],[211.68393,223.27546,27.33543,.96192,.94136,11],[725.48554,68.15283,-116.12445,1.04952,1.03024,12],[897.19481,93.76958,-69.11209,1.0479,1.031,13],[421.54846,261.78563,26.08311,.97453,1.01471,14],[652.51216,207.37008,-29.28197,.99263,1.0256,15],[555.52365,250.17865,79.69698,.97995,.97115,16],[587.07695,77.64557,-71.72096,1.05737,.94085,17],[467.70174,206.62276,-69.87955,1.02168,1.03465,19],[640.41079,73.88137,-80.52336,.94485,.98506,20],[861.05683,187.28775,-162.68397,.95457,.97221,21],[167.71315,269.27619,-178.79145,.98394,1.03011,22],[236.16055,256.22869,132.90415,1.05926,.94163,23],[867.60123,266.61554,16.91938,.95933,1.01631,24],[503.58008,263.27297,19.56109,.95428,1.00605,25],[762.45595,76.67318,115.1984,1.02457,.97344,27],[635.59484,241.45254,-154.74381,1.02395,.99631,28],[409.23177,138.48396,80.53551,1.05106,.95769,29],[747.75254,209.66348,29.32282,.95505,.96943,30],[607.26069,147.47359,75.49142,1.04051,.97354,31],[532.80375,73.80773,-91.70496,1.00413,1.00841,33],[372.56945,215.82686,.97631,.97242,1.01092,34],[842.65126,81.74017,-88.50119,1.04817,.96806,35],[678.17685,124.94482,-30.69553,.9833,1.01261,36],[538.01873,124.69548,129.87446,.9867,.95103,37],[350.53503,262.9628,80.42509,.99359,1.04659,38],[524.85114,193.7158,-79.77079,1.04902,1.02135,39],[79.73902,239.24427,65.7441,1.03378,.98195,6],[42.50273,305.11144,-87.45631,.94533,.97744,18],[24.7085,243.48966,76.45644,.97758,.94393,26],[84.01473,280.58001,160.50529,1.04258,1.03726,32]],
      crowd: [[505.68665,117.12588,-112.65385,.9657,.94052,0],[689.82843,169.80373,-155.34856,.99201,1.03943,1],[797.98633,114.79982,177.74961,1.00579,1.00183,2],[576.81814,194.93515,139.24775,.94939,.97628,3],[813.26417,194.03794,-159.59895,1.03677,1.0181,4],[174.47906,201.20486,-141.92277,1.05569,1.01426,5],[72.04088,242.39863,65.7441,1.03378,.98195,6],[338.55404,266.86857,-55.46856,.94091,1.03244,7],[475.3361,86.4332,-16.40101,.94224,1.0095,8],[873.03927,141.99471,-169.50569,.96054,.99048,9],[760.15942,244.95687,-125.23254,1.05586,1.01872,10],[246.59838,230.7242,27.33543,.96192,.94136,11],[729.46941,74.12387,-116.12445,1.04952,1.03024,12],[898.41625,88.39941,-69.11209,1.0479,1.031,13],[410.30747,263.89662,26.08311,.97453,1.01471,14],[679.20663,227.59586,-29.28197,.99263,1.0256,15],[548.26027,242.99875,79.69698,.97995,.97115,16],[602.11957,78.19885,-71.72096,1.05737,.94085,17],[41.81394,305.87482,-87.45631,.94533,.97744,18],[445.89456,223.82592,-69.87955,1.02168,1.03465,19],[638.81745,77.6638,-80.52336,.94485,.98506,20],[860.83443,176.15551,-162.68397,.95457,.97221,21],[168.0714,271.07446,-178.79145,.98394,1.03011,22],[228.21342,263.29214,132.90415,1.05926,.94163,23],[868.55559,269.07663,16.91938,.95933,1.01631,24],[512.86209,256.7258,19.56109,.95428,1.00605,25],[23.98672,231.68958,76.45644,.97758,.94393,26],[766.57143,76.3388,115.1984,1.02457,.97344,27],[655.74605,246.3717,-154.74381,1.02395,.99631,28],[408.68334,129.8824,80.53551,1.05106,.95769,29],[754.44743,218.55475,29.32282,.95505,.96943,30],[606.12435,170.83398,75.49142,1.04051,.97354,31],[100.36752,284.39268,160.50529,1.04258,1.03726,32],[564.55339,74.83095,-91.70496,1.00413,1.00841,33],[346.97179,212.97784,.97631,.97242,1.01092,34],[863.0656,71.69628,-88.50119,1.04817,.96806,35],[696.01252,113.39751,-30.69553,.9833,1.01261,36],[550.08958,117.25137,129.87446,.9867,.95103,37],[362.16713,258.191,80.42509,.99359,1.04659,38],[500.72276,177.65231,-79.77079,1.04902,1.02135,39],[743.84382,121.98766,44.88395,.97489,1.04079,40],[698.03334,242.61534,115.95889,1.04324,.98703,41],[639.73618,217.96029,-60.4013,1.02306,.95151,42],[40.70894,177.04348,-96.35054,1.02847,1.03074,43],[283.70221,270.09516,-5.73333,.95098,1.00307,44],[820.10068,85.49343,-63.64754,.94728,1.01726,45],[811.88964,162.64425,93.76951,1.00123,1.02686,46],[807.28206,247.4359,-76.0169,1.03208,1.01224,47],[919.28219,131.28209,-94.0321,1.04781,.95103,48],[391.84516,225.44044,-1.86879,.95837,1.0421,49],[649.79651,144.14181,152.7407,1.03071,.99132,50],[199.82645,237.21552,-172.95187,1.01484,.96563,51],[708.27673,137.75815,-144.53398,1.01514,.94286,52],[673.08529,82.67608,-12.89905,.94145,.9711,53],[125.38384,240.18095,174.55431,.97113,.96336,54],[884.88049,224.1247,108.65983,1.03383,.94563,55],[445.82646,173.1772,113.25668,.95377,1.03182,56],[298.3123,210.80202,158.20218,.98079,1.01784,57],[750.0404,163.11977,-72.35291,1.05239,.95597,58],[470.00442,262.91391,-24.40153,1.02695,.97823,59],[459.44959,144.29342,-7.92063,1.00914,1.02073,60],[612.91399,117.10409,-121.55278,1.04922,.99784,61],[516.51048,160.15626,90.55644,.96581,.95245,62],[537.866,215.85588,-36.91617,.95119,.98729,63],[477.78489,223.56225,16.45294,1.03886,.986,64],[123.61795,196.36538,-147.22036,.99674,1.04852,65],[605.93655,233.43032,-131.887,.94812,1.0189,66],[53.52955,280.01222,42.05985,1.0061,.96584,67],[649.22478,120.88579,-24.23971,.9502,1.01437,68],[69.63216,204.19162,4.85699,.96214,.94882,69],[840.31005,110.60474,140.98929,1.04603,1.04904,70],[203.26955,205.49212,105.80428,.95586,1.02462,71],[904.61495,180.03188,-169.13259,.96116,.99354,72],[575.89866,170.4591,-49.34794,1.02394,1.03686,73],[851.89104,233.15956,-48.48705,1.05184,1.01995,74],[419.4841,84.42724,46.37198,.96459,1.05767,75],[426.7042,182.14507,-71.3296,.94725,.991,76],[526.37585,79.84212,-71.33419,.96058,1.04717,77],[712.87767,197.50364,115.6691,1.01344,.99642,78],[785.79422,180.68752,-43.30984,.98783,.95045,79]] },
    tablet: { of: 971145330,
      thin: [[249.40094,343.98477,75.82689,1.03134,.9711,0],[149.25924,373.65075,62.46175,.98431,1.01925,1],[336.1636,241.62499,125.05188,1.00135,.97621,2],[408.08775,310.93347,49.89388,1.04185,1.05028,3],[169.26318,236.1806,74.90074,.95645,.98319,4],[531.66321,346.35584,-25.86354,.98409,.94562,5],[67.15036,310.31882,13.62978,.96373,1.01716,6],[118.4491,269.54256,116.28986,1.0176,.99192,7],[85.4572,218.05949,37.54664,.97643,.94009,8],[224.77012,377.12593,-87.60677,1.03618,1.01538,9],[549.26685,400.40714,99.37529,1.04117,1.0498,10],[373.52732,296.66844,-82.54676,.95501,.99923,11],[239.61528,219.98083,60.79947,.94483,1.03804,12],[206.65746,298.87536,-163.46354,.95414,1.00307,13],[410.48796,254.1303,-124.91724,1.02195,.946,14],[502.7897,386.30581,-138.4158,1.04509,1.0393,15],[168.79766,319.42667,-93.20848,.97242,.97377,16],[396.31378,207.50594,151.66407,1.0582,1.03607,17],[443.28561,281.49774,117.193,.94367,1.023,18],[318.80767,334.61982,-40.74735,1.00323,1.01993,19],[560.12562,350.13124,128.2584,1.02657,.9703,20],[44.7733,232.3788,-60.61968,1.04424,.96294,21],[425.70056,364.08621,140.19254,1.01997,1.05844,22],[540.36135,306.35092,-5.10216,.96914,1.00844,23],[482.61972,326.96556,-131.00632,1.04296,1.00617,24],[246.39449,295.37381,42.9335,1.03741,.95571,25],[292.05791,208.07406,141.80446,.9996,1.01578,26],[360.37714,371.03472,78.15141,.94805,.97872,27],[339.49597,373.86144,-102.20514,.97725,1.02134,28],[104.06981,321.17118,77.84764,.94867,.97887,29],[293.4538,380.04396,-27.25937,1.03763,.94795,30],[274.64855,256.48605,-41.62822,.99144,.94589,31],[81.36517,259.37041,12.26361,.94706,.95009,32],[213.49918,260.63118,130.73704,1.05001,1.04837,33],[294.4078,266.59278,131.98934,.96754,1.04453,34],[34.48768,279.81119,-84.63109,.99109,1.03116,35],[363.33224,205.97844,-42.33831,1.01579,1.00066,36],[396.37776,330.61355,-132.91386,1.00974,1.04112,37],[44.03038,326.90765,-179.67345,1.0057,.97653,38],[496.30222,275.59056,-172.62313,.97837,.9554,39]],
      crowd: [[250.10635,346.77804,75.82689,1.03134,.9711,0],[152.26898,372.08143,62.46175,.98431,1.01925,1],[340.446,235.08458,125.05188,1.00135,.97621,2],[411.66556,318.08519,49.89388,1.04185,1.05028,3],[172.10757,241.51063,74.90074,.95645,.98319,4],[532.16295,346.11357,-25.86354,.98409,.94562,5],[61.53062,303.56744,13.62978,.96373,1.01716,6],[119.37526,270.66644,116.28986,1.0176,.99192,7],[84.01648,213.33597,37.54664,.97643,.94009,8],[225.26326,377.14654,-87.60677,1.03618,1.01538,9],[551.92512,401.06779,99.37529,1.04117,1.0498,10],[374.01944,296.82917,-82.54676,.95501,.99923,11],[243.6264,217.67345,60.79947,.94483,1.03804,12],[205.63647,298.40507,-163.46354,.95414,1.00307,13],[417.26539,249.39926,-124.91724,1.02195,.946,14],[501.9712,389.52735,-138.4158,1.04509,1.0393,15],[170.96945,321.10591,-93.20848,.97242,.97377,16],[396.31378,207.50594,151.66407,1.0582,1.03607,17],[443.70428,272.55083,117.193,.94367,1.023,18],[317.9018,336.01047,-40.74735,1.00323,1.01993,19],[560.07919,350.86976,128.2584,1.02657,.9703,20],[36.94002,230.038,-60.61968,1.04424,.96294,21],[423.43552,367.59795,140.19254,1.01997,1.05844,22],[540.41014,306.30829,-5.10216,.96914,1.00844,23],[484.59604,329.27237,-131.00632,1.04296,1.00617,24],[256.00241,290.1595,42.9335,1.03741,.95571,25],[290.06937,207.61915,141.80446,.9996,1.01578,26],[356.52743,371.84237,78.15141,.94805,.97872,27],[340.49986,374.0234,-102.20514,.97725,1.02134,28],[103.30396,320.74909,77.84764,.94867,.97887,29],[292.00755,372.64096,-27.25937,1.03763,.94795,30],[280.34572,251.64566,-41.62822,.99144,.94589,31],[90.72289,251.82723,12.26361,.94706,.95009,32],[209.3931,264.06768,130.73704,1.05001,1.04837,33],[287.65834,267.2596,131.98934,.96754,1.04453,34],[33.16717,282.19187,-84.63109,.99109,1.03116,35],[365.74814,210.74117,-42.33831,1.01579,1.00066,36],[398.04569,328.29198,-132.91386,1.00974,1.04112,37],[34.51882,324.57047,-179.67345,1.0057,.97653,38],[493.90977,276.80808,-172.62313,.97837,.9554,39],[155.38503,206.23753,-48.09059,1.05287,.96536,40],[278.51933,315.47481,63.61714,.96084,1.04803,41],[201.01678,203.7865,105.73056,.942,.97655,42],[397.37187,359.8742,-147.38691,.96449,1.00934,43],[402.8385,292.64168,-32.83361,.98826,.99476,44],[498.67401,371.32235,13.57019,1.00446,.94151,45],[174.9334,282.97494,39.48106,1.01632,1.02154,46],[200.18604,341.95128,-130.48869,1.03257,.98271,47],[231.47119,335.71009,-65.26845,.94952,1.04733,48],[536.09383,390.42593,-105.26052,1.02508,1.0064,49],[348.13307,284.16323,-85.87949,1.0528,1.03514,50],[526.60495,259.35401,-158.84033,1.01826,1.02031,51],[462.90328,383.32784,9.56385,1.03106,1.0291,52],[400.3522,405.49561,.20643,1.00575,.972,53],[156.701,246.40062,-102.83783,1.05756,.99009,54],[353.05722,347.9866,-16.66214,1.00964,.97795,55],[58.4685,221.93372,138.10441,.98243,1.03868,56],[364.87145,248.05485,117.35758,.95082,.978,57],[251.37121,374.63285,142.68441,1.02083,.96272,58],[500.81216,311.09027,136.82688,1.03677,1.00843,59],[47.37942,203.34263,1.18463,.96602,.97132,60],[248.64146,305.12756,-154.61385,.99745,.95768,61],[61.05815,333.36446,70.26659,.98293,.99955,62],[439.24839,344.32367,-27.36747,1.03572,1.02651,63],[153.97204,293.86809,-52.28848,.98991,1.0197,64],[125.07466,384.89812,18.00556,.98349,.95451,65],[124.44348,223.00502,-74.56937,.95728,.99142,66],[103.24241,280.33038,-65.26703,1.02451,1.04991,67],[180.6515,385.97576,140.83581,.98607,1.05514,68],[239.43074,259.16845,49.79361,1.00177,1.04129,69],[57.27178,258.66928,-118.40339,1.01948,.98331,70],[453.12492,300.821,-177.32079,1.01317,.98403,71],[565.50927,328.83355,-42.17461,1.01975,.96984,72],[319.85489,212.42182,102.88551,1.04783,1.02387,73],[125.01441,343.73126,118.86079,.95682,1.01303,74],[228.64106,236.03439,-51.95248,.98579,.94977,75],[308.01866,397.76284,-8.19955,.99178,1.03315,76],[316.70689,295.46062,-56.9199,.96915,.94304,77],[172.37473,202.18499,102.88955,.97162,1.05544,78],[313.12325,257.59173,44.03388,.98117,1.03152,79]] },
    compact: { of: 2439309146,
      thin: [[205.29522,366.35935,-81.5101,.96394,1.01388,0],[171.99634,288.51222,160.97672,1.01925,1.00612,1],[71.23549,234.21108,-113.07063,.99892,1.05922,2],[127.6741,318.7603,87.21012,.96396,.94769,3],[210.7714,272.3858,-117.51954,.95932,1.05667,4],[281.88031,316.33599,-171.56999,1.05859,1.01455,5],[283.55808,394.71961,46.94529,.96577,.98119,6],[44.25006,330.14533,84.18448,.99158,1.02771,7],[103.98568,268.6679,-161.45798,1.03337,.99467,8],[157.99126,395.68974,-7.62562,.95929,1.00906,9],[212.38911,404.36745,-98.20711,1.02075,.97345,10],[265.34141,251.07897,77.15255,1.01476,.97591,11],[139.58305,239.19492,77.30806,1.02799,1.02248,12],[233.2435,391.91693,50.53424,.94017,.94901,13],[27.72752,282.5187,-129.28199,1.00803,1.01039,14],[190.78935,235.34773,158.46073,.99012,.95526,15],[198.81441,311.12714,147.17028,.96626,.97065,16],[107.44272,197.35246,169.4359,.95602,.95908,17],[106.50278,232.03044,155.69603,.99863,.98258,18],[145.11164,279.59219,-84.92197,.95217,.97359,19],[231.87858,305.09868,67.63301,1.03082,1,20],[21.76456,204.2179,162.52792,1.02223,1.04944,21],[136.34092,415.53689,-113.9032,1.04684,.95812,22],[107.76116,377.58298,122.31065,1.0413,1.03666,23],[99.65514,301.76441,-174.29534,1.00438,1.00139,24],[302.99765,291.67596,100.04799,.9844,.97857,25],[308.07826,245.40425,-17.65844,1.04221,1.0052,26],[59.85475,282.80049,12.13214,.98829,1.02683,27],[169.29576,428.56816,9.81571,1.00202,.96854,28],[314.55896,424.25145,-110.2011,.94784,1.02988,29],[245.96239,247.49335,-92.44048,.9486,.99571,30],[308.21186,362.35264,-2.14273,1.02077,1.02812,31],[237.55816,343.41503,-92.99073,1.03405,1.03076,32],[10.74307,332.04598,97.88813,1.02618,1.03967,33],[100.50626,333.90134,-169.5234,1.00221,1.0142,34],[269.41528,421.35597,-93.0906,.97959,.95959,35],[275.724,282.55663,-163.53525,1.00343,.97812,36],[268.93363,346.13256,-167.19864,.94547,.94011,37],[25.01176,252.99267,46.97699,.97849,.95553,38],[166.17104,345.15158,-155.72034,.9458,1.04972,39]],
      crowd: [[203.36197,372.08635,-81.5101,.96394,1.01388,0],[172.31932,290.66242,160.97672,1.01925,1.00612,1],[73.20993,228.17794,-113.07063,.99892,1.05922,2],[128.37952,317.24354,87.21012,.96396,.94769,3],[207.10652,274.2952,-117.51954,.95932,1.05667,4],[281.5371,314.3011,-171.56999,1.05859,1.01455,5],[284.24253,394.90365,46.94529,.96577,.98119,6],[43.64972,336.33369,84.18448,.99158,1.02771,7],[103.98568,268.6679,-161.45798,1.03337,.99467,8],[157.88666,395.45648,-7.62562,.95929,1.00906,9],[212.38911,404.36745,-98.20711,1.02075,.97345,10],[266.52548,250.43269,77.15255,1.01476,.97591,11],[139.58305,246.93118,77.30806,1.02799,1.02248,12],[233.45292,397.72668,50.53424,.94017,.94901,13],[33.15578,276.25129,-129.28199,1.00803,1.01039,14],[191.86696,232.48283,158.46073,.99012,.95526,15],[195.06385,306.23233,147.17028,.96626,.97065,16],[107.44272,205.70878,169.4359,.95602,.95908,17],[106.50278,232.03044,155.69603,.99863,.98258,18],[145.11164,279.59219,-84.92197,.95217,.97359,19],[219.80099,306.9643,67.63301,1.03082,1,20],[21.76456,204.2179,162.52792,1.02223,1.04944,21],[136.34092,409.74751,-113.9032,1.04684,.95812,22],[108.76081,377.58298,122.31065,1.0413,1.03666,23],[100.58946,301.64292,-174.29534,1.00438,1.00139,24],[301.73965,296.32801,100.04799,.9844,.97857,25],[301.26664,246.69165,-17.65844,1.04221,1.0052,26],[59.81233,290.4899,12.13214,.98829,1.02683,27],[169.40036,420.04412,9.81571,1.00202,.96854,28],[308.13442,418.2333,-110.2011,.94784,1.02988,29],[249.02823,242.03078,-92.44048,.9486,.99571,30],[306.67581,365.6113,-2.14273,1.02077,1.02812,31],[239.13721,336.96569,-92.99073,1.03405,1.03076,32],[11.53324,332.04598,97.88813,1.02618,1.03967,33],[102.63206,334.29444,-169.5234,1.00221,1.0142,34],[269.41528,420.87511,-93.0906,.97959,.95959,35],[278.0941,283.83363,-163.53525,1.00343,.97812,36],[269.96138,341.60939,-167.19864,.94547,.94011,37],[25.06663,252.50559,46.97699,.97849,.95553,38],[164.5762,349.93506,-155.72034,.9458,1.04972,39],[59.0198,264.50237,18.12153,.95813,.94652,40],[165.59492,324.60686,115.48048,1.05944,.97643,41],[301.3961,330.76637,102.15587,1.03752,.96884,42],[68.23305,327.01648,82.59115,.99109,.96904,43],[225.62739,254.54237,-114.27988,1.0413,.98607,44],[168.62315,263.61398,111.35963,1.02495,.98385,45],[303.9762,273.25945,-35.07685,1.03071,.99804,46],[261.78116,380.18516,-12.67941,.99382,.96413,47],[248.01046,265.00437,151.37375,1.00222,1.00067,48],[200.34187,339.42693,107.37217,1.03004,.94319,49],[224.76239,361.42065,159.39728,1.01724,1.05061,50],[135.26889,342.14517,-155.05782,.98336,.97712,51],[45.99479,313.51676,-.02322,.98079,.98552,52],[246.56737,315.18835,76.29739,1.01323,.99246,53]] },
  },
  stills: { of: 3198252388,
    'snug|20|12|0': [9,8.8441,[0,6.07342,1.88962,0,0,9.26793,9.3286,1.3424,7.98268,13.32948,2.20482,2.07384],[4,6,12.53832,[1.96605,1.83344,6.88962,0,0,14.26793,0,6.3424,0,18.32948,7.20482,7.07384]]],
    'look|20|12|0': [3,3.1896,[0,0,0,1.36883,0,.89703,0,0,0,0,1.4254,0],0],
    'wrong|20|12|0': [0,.0124,[0,0,0,0,0,0,0,0,0,0,0,0],0],
    'snug|14|8|0': [5,5.46995,[0,11.9477,0,0,12.26502,2.12486,2.14881,.74128],[2,4,13.48722,[4.28435,16.9477,0,2.91993,0,7.12486,0,0]]],
    'look|14|8|0': [2,1.7815,[0,0,0,0,.58535,.0488,0,0],0],
    'wrong|14|8|0': [0,.0041,[0,0,0,0,0,0,0,0],0],
  },
};
