// ch01-binding · Figure 1.3 "Fit, bind, release", on the Focus kit (assets/js/focus/).
//
// One membrane row of receptors at grabbing size, so the fit is read in the main view: the snug
// ligand's knob fills the receptor's notch with its + over the pocket's −; the look-alike's half knob
// leaves a gap over the −, its + beside it; the wrong shape's flat face can only rest on the rim.
// Inside the cell each receptor's tail carries the signal chip (on while bound) and, under it, a bar of
// how long its present binding has lasted ("Bound for", from a zero line, a line every 5 s, to 20 s);
// the count and the signal bar below read occupancy. A close-up shows one ligand over one pocket at
// 17 px per nm and names the fit. One deep ligand on a bench is the reader's own: drag it (mouse, touch,
// pen), tap it and then a pocket, or move it by keyboard into a pocket, and time its hold. Bound pairs
// are deep, the rest pale; the receptors, the bench and the readouts never move.
//   Step 1  Snug at the set amount: a seeded still of the model, bars of mixed length.
//   Step 2  The same 5 s on: one ligand of the field, named and timed over its pocket ("This one: bound
//           5 s"); most bars have grown, some bindings have turned over and the pocket refilled, and one
//           neighbour, labelled, has let go and drifts off, its pocket empty; the rest pale. The
//           reader's own ligand stays on the bench, ready to drag.
//   Step 3  Look-alike: fewer pockets full, every bar a stub; at the top amount nearly as many full.
//   Step 4  Wrong shape: flat ligands askew on rims at middle strength, nothing enters a notch, the
//           tails stay silent.
// The Fit control morphs every ligand in place; the slider sets how many ligand molecules there are.
//
// The model (the draft's rates): capture 30 s⁻¹ for snug and look-alike, 1.5 s⁻¹ for the wrong shape,
// exponential dwell with mean 8, 0.8 and 0.08 s; a contact under 0.15 s is a touch, neither counted nor
// signalling. It takes two forms with one tuning:
//   · Play and Run 10 seconds run it in space: free ligands drift (a damped random walk), and one whose
//     seat lies in an empty pocket's capture zone binds at the capture rate. The zone's area (a share of
//     the field) and shape (its half width over its reach), per layout, are the tuned parameters
//     (simulateOccupancy() checks them).
//   · Each state is a still: a seeded draw of the same kinetics with the zone reduced to its measured
//     on-rate per free ligand (K1), found by stillFor() (counts on the model's mean, ages and events
//     from the draw); free ligands stand at seeded, turned places scattered over the field (a fixed
//     sequence, so a still with more ligands keeps every place of one with fewer).
// Nothing moves on its own: the model runs only on Play or Run 10 seconds.
//
// The reader's try is staged: while its ligand holds a pocket the rest of the field stays still and
// pale (a running model pauses), its clock stands over its pocket (in the close-up on phones), its bar
// grows, and the count is the still's plus its own. Its hold is an exponential draw from the fit's
// dwell, redrawn until it falls within 0.3–2.5 τ. When it ends, its bar stays as a ghost with its
// length until the next try or a control change, and the bench keeps each fit's last hold and tries.
// The hand moves on the kit's springs: near an empty pocket the snug knob is drawn down and in, the
// look-alike half as strongly, the flat face not at all; a seated ligand stretches before it comes free.
//
// Drawn locally in the kit's grammar (kit requests): plug() (a movable ligand: the kit's
// ligand({ profile: 'notch' }) outline, plus a half knob and a flat face, morphing between them),
// chargeMark() (bare strokes, never a chip), the tail with its chip and "Bound for" bar, the drag,
// tap and keyboard handling. The receptor is the kit's receptor({ profile: 'notch' }).
import * as F from '../focus/index.js';
import { fixedStep, rateToP } from './shared/agents.js';

const { INK, ROLE, el, g, fx, polyD, solid, chain, IG, rrect } = F;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 780 }, tablet: { w: 600, h: 816 }, compact: { w: 328, h: 832 } };

// ====================================================================== the model
export const FITS = {
  snug: { name: 'Snug', tau: 8, kCap: 30 },
  look: { name: 'Look-alike', tau: 0.8, kCap: 30 },
  wrong: { name: 'Wrong shape', tau: 0.08, kCap: 1.5 },
};
const KINDS = ['snug', 'look', 'wrong'];
const SNAP = 0.15;              // s: a contact shorter than this is a touch: not counted, no signal
export const K1 = 0.028;        // stills: binding per empty receptor per free ligand per s, at capture 30 s⁻¹
export const ZONE = 0.0042;     // Play: a capture zone's area as a share of the field the ligands roam (phones; each layout tunes its own)
const HOLD = [0.3, 2.5];        // the reader's hold, × τ (an exponential draw, redrawn into this window)
const LATER = 5;                // s: step 2 is this long after step 1
const LANE = 20;                // s: the "Bound for" scale's end (no state shows a longer binding)
const REST = 0.6;               // s: how long a wrong-shape try visibly rests on the rims
const RANGE = { wide: { min: 4, max: 80, def: 20 }, compact: { min: 3, max: 54, def: 14 } };
const STEP_FIT = ['snug', 'snug', 'look', 'wrong'];
const DRIFT = { v: 9, gamma: 2.2, kick: 3 };   // nm/s rms speed, 1/s damping, nm/s upward kick on release
/** the fit in the hand (nm): pull, the share of the way to the seat an empty pocket draws the ligand when
 *  close; need, the pull that frees a seated one; give, how far it stretches before it comes free */
const FEEL = { snug: { pull: 0.9, need: 5, give: 1.3 }, look: { pull: 0.45, need: 2.2, give: 0.8 }, wrong: { pull: 0, need: 0, give: 0 } };

// ====================================================================== the ligand (nm, the frame of the kit's receptor)
// (x, y) is the centre of the ligand's seat face (its block's lower edge); y grows down. A seated
// ligand's block runs from u = 6.6 to 9.4 nm above the receptor's foot, its knob down into the notch.
const HW = 2.2, DEPTH = 1.1, SEAT = 6.6, TOP = 9.4, BODY = TOP - SEAT;
const KNOB = {
  snug: [[-0.9, 0], [-0.9, -DEPTH], [0.9, -DEPTH], [0.9, 0]],
  look: [[-0.9, 0], [-0.9, -DEPTH], [0, -DEPTH], [0, 0]],
  wrong: [[-0.9, 0], [-0.9, 0], [0.9, 0], [0.9, 0]],
};
// where the charges sit (nm from the axis): the pocket's − under the notch's right half, so the snug
// knob's right half carries the +; the look-alike keeps only the left half and its + sits there
const CHARGE = { pocket: 0.45, snug: 0.45, look: -0.45, wrong: null };
const plugPts = (k) => [[-HW, BODY], [-HW, 0], ...KNOB[k], [HW, 0], [HW, BODY]];
function plugD(a, b, m, s) {
  const A = plugPts(a), B = plugPts(b);
  return polyD(A.map(([x, u], i) => [lerp(x, B[i][0], m) * s, -lerp(u, B[i][1], m) * s]), true);
}
const lwOf = (s) => Math.max(1, Math.min(1.6, 0.1 * s));
/** the ligand's role at emphasis e (1 deep, EMPH.context pale): mixed toward the plate */
function tint(e) {
  const t = clamp(1 - e, 0, 1), H = ROLE.hot;
  return { lit: F.mix(H.lit, INK.plate, t), sh: F.mix(H.sh, INK.plate, t), line: F.mix(H.line, INK.plate, t) };
}
/** a charge: bare paper strokes on the molecule (no disc, no ring), so it never reads as a signal chip */
function chargeMark(p, x, y, a, sign) {
  const w = Math.max(1.3, a * 0.42), grp = g(p);
  el('line', { x1: x - a, y1: y, x2: x + a, y2: y, stroke: INK.paper, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  if (sign > 0) el('line', { x1: x, y1: y - a, x2: x, y2: y + a, stroke: INK.paper, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/**
 * plug(p, { kind, s }): a ligand drawn in its own frame (origin: the centre of its seat face), so it can
 * move, tilt and morph without a redraw: place(x, y, rot), shape(from, to, m) and paint(e) (alpha a).
 */
function plug(p, { kind = 'snug', s = 10 }) {
  const grp = g(p);
  const sol = solid(grp, plugD(kind, kind, 0, s), 'hot', { size: BODY * s, line: true, lw: lwOf(s) });
  const markG = g(grp);
  chargeMark(markG, 0, 0, Math.max(1.6, 0.3 * s), +1);
  const V = {
    grp, sol, markG, s, kind, x: 0, y: 0, rot: 0, a: 1, e: 1,
    place(x, y, rot) { V.x = x; V.y = y; V.rot = rot; grp.setAttribute('transform', `translate(${fx(x)},${fx(y)})${Math.abs(rot) > 0.01 ? ` rotate(${fx(rot)})` : ''}`); },
    shape(a, b, m) {
      sol.set(plugD(a, b, m, s));
      const ca = CHARGE[a], cb = CHARGE[b];
      const op = ca == null && cb == null ? 0 : ca == null ? m : cb == null ? 1 - m : 1;
      const cx = (ca ?? cb) + ((cb ?? ca) - (ca ?? cb)) * m;
      markG.setAttribute('transform', `translate(${fx(cx * s)},${fx((DEPTH - 0.5) * s)})`);
      markG.style.display = op < 0.02 ? 'none' : '';
      markG.setAttribute('opacity', fx(op));
    },
    eDrawn: 1,
    // emphasis as a tint toward the plate (it looks as the kit's opacity does on the plate, but where
    // ligands crowd and overlap they stay clean cut-outs); opacity only fades them in or out
    paint(e = V.e) {
      grp.style.opacity = V.a > 0.995 ? '' : fx(V.a); grp.style.visibility = V.a < 0.02 ? 'hidden' : '';
      if (e !== V.eDrawn) { sol.recolor(tint(e)); V.eDrawn = e; }
    },
  };
  V.shape(kind, kind, 0);
  return V;
}

// ====================================================================== geometry per layout (pure numbers)
// field: where the stills' free ligands stand (its bottom keeps a band over the receptors clear for the
// clock); keep: boxes no ligand enters (bench, tags, close-up, names); roam: more boxes the run avoids.
function geo(name, zone = null, aspect = null) {
  const D = name === 'desktop', T = name === 'tablet';
  const G = D ? {
    s: 11, R: 12, x0: 150, pitch: 84, foot: 452, chipR: 10, tail: 2, barW: 12, tilt: 26, band: 30, pk: 0.96, zone: 0.0036, za: 0.8,
    lane: { gap: 46, pxs: 4, x0: 132, x1: 1092, ticks: [0, 5, 10, 15, 20], mid: 5, gapW: 18, head: [28, -10] },
    field: { x: 8, y: 44, w: 1136 },
    keep: [{ x: 20, y: 50, w: 420, h: 130 }, { x: 1000, y: 0, w: 152, h: 76 }],
    roam: [{ x: 0, y: 360, w: 118, h: 72 }],
    home: [64, 110],
    bench: { x: 104, y: 72, rowX: 104, rowY: 114, step: 18, colW: 92, pxs: 4, wide: true, maxX: 438 },
    loupe: { cx: 1060, cy: 706, r: 62, name: true, clock: null },
    rims: [2, 6, 9],
    ro: { x: 150, y: 668, bx: 462, by: 684, bw: 360 },
  } : T ? {
    s: 8, R: 12, x0: 42, pitch: 47, foot: 545, chipR: 9, tail: 2, barW: 10, tilt: 24, band: 30, pk: 0.96, zone: 0.0024, za: 0.3,
    lane: { gap: 64, pxs: 3, x0: 12, x1: 588, ticks: [0, 10, 20], mid: 5, gapW: 16, head: [12, -10] },
    field: { x: 8, y: 44, w: 584 },
    keep: [{ x: 6, y: 50, w: 420, h: 130 }, { x: 440, y: 0, w: 160, h: 226 }, { x: 6, y: 366, w: 158, h: 44 }],
    keepStill: [{ x: 0, y: 405, w: 28, h: 40 }],
    roam: [],
    home: [36, 106],
    bench: { x: 70, y: 72, rowX: 70, rowY: 114, step: 18, colW: 84, pxs: 3, wide: true, maxX: 424 },
    loupe: { cx: 534, cy: 128, r: 54, name: false, clock: null },
    rims: [2, 6, 9],
    ro: { x: 12, y: 746, bx: 214, by: 762, bw: 374 },
    recLabel: { x: 12, y: 385 },
  } : {
    s: 8, R: 8, x0: 24, pitch: 40, foot: 540, chipR: 8, tail: 1.6, barW: 10, tilt: 22, band: 0, pk: 0.93, zone: ZONE, za: 1.25,
    lane: { gap: 64, pxs: 3, x0: 6, x1: 322, ticks: [0, 10, 20], mid: 3, gapW: 14, head: [12, -14] },
    field: { x: 6, y: 44, w: 316 },
    keep: [{ x: 6, y: 50, w: 212, h: 130 }, { x: 180, y: 0, w: 148, h: 206 }, { x: 6, y: 372, w: 158, h: 42 }],
    keepStill: [{ x: 0, y: 410, w: 16, h: 52 }],
    roam: [],
    home: [30, 96],
    bench: { x: 58, y: 72, rowX: 12, rowY: 128, step: 16, colW: 84, pxs: 2, wide: false, maxX: 214 },
    loupe: { cx: 270, cy: 112, r: 50, name: false, clock: [322, 186] },
    rims: [2, 5],
    ro: { x: 12, y: 740, bx: 12, by: 780, bw: 304 },
    recLabel: { x: 12, y: 390 },
  };
  G.name = name;
  G.th = F.SYN.th * G.s;
  G.xs = Array.from({ length: G.R }, (_, i) => G.x0 + i * G.pitch);
  G.seatY = G.foot - SEAT * G.s;
  G.topY = G.seatY - BODY * G.s;          // a seated ligand's top
  G.clockY = G.topY - 12;                 // the clock over a pocket (baseline)
  G.chipY = G.foot + G.th + G.tail * G.s + G.chipR;
  G.hw = HW * G.s;
  G.ringR = 3 * G.s;
  G.lane.y = Math.round(G.chipY + G.lane.gap);
  G.lane.max = LANE;
  G.lane.bottom = G.lane.y + LANE * G.lane.pxs;
  G.lane.cx = (G.xs[G.lane.mid] + G.xs[G.lane.mid + 1]) / 2;
  // (the places' boxes hold the block and half the knob: the rest of the knob stays above the band too)
  G.field.h = G.topY - (G.band || 6) - 0.5 * DEPTH * G.s - G.field.y;
  G.maxN = (D || T ? RANGE.wide : RANGE.compact).max;
  G.places = places(G);
  // where free ligands may roam while the model runs (seat-face centres): down to the receptor tops
  const f = G.field;
  G.box = { x0: f.x + G.hw + 2, x1: f.x + f.w - G.hw - 2, y0: f.y + BODY * G.s + 2 };
  G.floor = (k) => G.seatY - (k === 'wrong' ? 0 : DEPTH * G.s);
  const area = (G.box.x1 - G.box.x0) * (G.floor('snug') - G.box.y0);
  // the zone's shape: zx (half its width) = za × zy (its reach above the floor); its area is the tuned share
  const za = aspect ?? G.za;
  G.zone = { zy: Math.sqrt(((zone ?? G.zone) * area) / (2 * za)) };
  G.zone.zx = za * G.zone.zy;
  return G;
}
/**
 * The stills' free places: a fixed seeded sequence of turned ligands scattered over the field, clear of
 * the keep-out boxes, each the best of several random candidates (the one farthest, edge to edge, from
 * those placed before it and from the field's edges), so the first n of them are spread out for any n.
 * Each place: { x, y, rot } (the seat face's centre) and its box { cx, cy, ex, ey } (centre, half extents).
 */
const PLACES = new Map();
function places(G) {
  if (PLACES.has(G.name)) return PLACES.get(G.name);
  const r = F.rng(1103), s = G.s, f = G.field, boxes = [...G.keep, ...(G.keepStill || [])];
  // the footprint: the block and the upper half of its knob, a little smaller where a field must hold many
  const hx = G.hw * G.pk, hy = (((BODY + 0.55 * DEPTH) * s) / 2) * G.pk, oy = ((0.55 * DEPTH - BODY) * s) / 2;
  const make = (x, y, rot) => {
    const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    const cx = x - sn * oy, cy = y + c * oy;
    return { x, y, rot, cx, cy, c, sn, ex: hx * Math.abs(c) + hy * Math.abs(sn), ey: hx * Math.abs(sn) + hy * Math.abs(c) };
  };
  const gapTo = (q, b) => Math.max(b.x - (q.cx + q.ex), q.cx - q.ex - (b.x + b.w), b.y - (q.cy + q.ey), q.cy - q.ey - (b.y + b.h));
  const wall = (q) => Math.min(q.cx - q.ex - f.x, f.x + f.w - q.cx - q.ex, q.cy - q.ey - f.y, f.y + f.h - q.cy - q.ey, ...boxes.map((b) => gapTo(q, b)));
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
    q.cx = clamp(q.cx + dx, f.x + q.ex, f.x + f.w - q.ex);
    q.cy = clamp(q.cy + dy, f.y + q.ey, f.y + f.h - q.ey);
    for (const b of boxes) {
      const g0 = gapTo(q, b);
      if (g0 >= 0) continue;
      const dl = q.cx + q.ex - b.x, dr = b.x + b.w - (q.cx - q.ex), du = q.cy + q.ey - b.y, dd = b.y + b.h - (q.cy - q.ey);
      const m = Math.min(dl, dr, du, dd);
      if (m === dl) q.cx -= dl; else if (m === dr) q.cx += dr; else if (m === du) q.cy -= du; else q.cy += dd;
    }
    q.x = q.cx + q.sn * oy; q.y = q.cy - q.c * oy;
  };
  const out = [];
  for (let k = 0; k < G.maxN; k++) {
    let best = null, bestS = -Infinity;
    for (let tries = 0, got = 0; tries < 800 && got < 28; tries++) {
      const u = r() * 2 - 1, rot = Math.sign(u) * Math.abs(u) ** 1.3 * G.tilt;
      const q = make(f.x + r() * f.w, f.y + r() * f.h, rot);
      if (wall(q) < 0) continue;
      got++;
      let sc = 2 * wall(q) + 2;
      for (const p of out) { const d = sep(p, q); if (d < sc) sc = d; }
      if (sc > bestS) { bestS = sc; best = q; }
    }
    if (!best) break;
    out.push(best);
  }
  // then neighbours that still overlap push apart along their separating axis (their turns kept)
  for (let it = 0; it < 240; it++) {
    let worst = 0;
    for (let a = 0; a < out.length; a++) {
      for (let b = a + 1; b < out.length; b++) {
        const A = out[a], B = out[b];
        if (Math.abs(A.cx - B.cx) > A.ex + B.ex + 2 || Math.abs(A.cy - B.cy) > A.ey + B.ey + 2) continue;
        const d = sep(A, B);
        if (d >= 1) continue;
        if (d < worst) worst = d;
        const m = (1 - d) * 0.5, [nx, ny] = axis;
        shift(A, -nx * m, -ny * m); shift(B, nx * m, ny * m);
      }
    }
    if (worst > -0.05) break;
  }
  PLACES.set(G.name, out);
  return out;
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
/**
 * A still of the model for (fit, n) on R receptors: the first moment (after a 60-s start, sampled every
 * 0.05 s over seeds in a fixed order) whose count is the model's mean rounded, with no touch under way
 * and every bar within the lane; for the snug fit, also bars of mixed length and, 5 s on with one pocket
 * kept for the binding step 2 times, a long binding nearby (no longer than the lane) that lets go.
 * Relaxed in passes if none. → { rec: [{ st, age }], want, mean, s2: { track, nb, held, rec } | null }
 */
function stillFor(fit, n, R, variant, laneMax) {
  const key = `${fit}|${n}|${R}|${variant}`;
  if (STILL.has(key)) return STILL.get(key);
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
 * The model in space, on the layout's geometry G: ligands L ({ x, y, rot, kind, st, ... }) drift as a
 * damped random walk in the field; a free one whose seat lies in an empty pocket's capture zone binds at
 * the fit's capture rate; a binding lasts an exponential dwell. occ(i) says whether pocket i is taken by
 * something the run does not own (the reader's ligand).
 */
function createRun(G, { fit, seed = 7, occ = () => false }) {
  const r = F.rng(seed), s = G.s;
  const v = DRIFT.v * s, sig = v * Math.sqrt(2 * DRIFT.gamma);
  const run = { fit, ligs: [], recs: Array.from({ length: G.R }, () => null), r, t: 0, count: 0, onBind: null, onRelease: null };
  const near = (x) => clamp(Math.round((x - G.x0) / G.pitch), 0, G.R - 1);
  run.free = (L) => { L.st = 'free'; L.rec = -1; L.vx = gauss(r) * v * 0.7; L.vy = gauss(r) * v * 0.7; L.va = 0; L.cool = 0; L.key = null; };
  run.release = (L, kick = true) => {
    if (L.rec >= 0 && run.recs[L.rec] === L) run.recs[L.rec] = null;
    const i = L.rec;
    run.free(L);
    L.cool = 0.25;
    if (kick) { L.vy = -DRIFT.kick * s * (1 + r()); L.vx = gauss(r) * 2 * s; L.va = gauss(r) * 30; }
    run.onRelease?.(L, i);
  };
  run.bind = (L, i, dwell) => {
    L.grp?.parentNode?.appendChild(L.grp);     // a bound ligand is drawn over the free ones
    L.st = dwell >= SNAP ? 'bound' : 'touch'; L.real = dwell >= SNAP; L.rec = i; L.age = 0; L.dwell = dwell;
    L.sx = L.x; L.sy = L.y; L.srot = L.rot; L.snapT = 0; L.key = `p${i}`;
    run.recs[i] = L;
    run.onBind?.(L, i);
  };
  /** adopt a ligand as it stands: bound ones keep their age and draw a fresh remaining dwell (memoryless) */
  run.adopt = (L, { bound = -1, age = 0 } = {}) => {
    if (bound >= 0) {
      L.st = 'bound'; L.real = true; L.rec = bound; L.age = age; L.dwell = age - FITS[run.fit].tau * Math.log(1 - r());
      L.snapT = 1; L.sx = L.x; L.sy = L.y; L.srot = L.rot; run.recs[bound] = L; L.key = `p${bound}`;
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
          L.snapT = Math.min(1, L.snapT + dt / SNAP);
          const k = sstep(0, 1, L.snapT);
          L.x = lerp(L.sx, G.xs[L.rec], k); L.y = lerp(L.sy, G.seatY, k); L.rot = lerp(L.srot, 0, k);
        }
        if (L.age >= L.dwell) run.release(L);
        continue;
      }
      L.vx += -DRIFT.gamma * L.vx * dt + sig * sq * gauss(r);
      L.vy += -DRIFT.gamma * L.vy * dt + sig * sq * gauss(r);
      L.va += (-2 * L.rot - 1.6 * L.va) * dt + 60 * sq * gauss(r);
      L.x += L.vx * dt; L.y += L.vy * dt; L.rot = clamp(L.rot + L.va * dt, -24, 24);
      contain(G, L);
      if (L.cool > 0) { L.cool -= dt; continue; }
      const i = near(L.x);
      if (run.recs[i] || occ(i)) continue;
      if (Math.abs(L.x - G.xs[i]) > G.zone.zx || G.floor(L.kind) - L.y > G.zone.zy) continue;
      if (r() < pCap) run.bind(L, i, -Fi.tau * Math.log(1 - r()));
    }
    spread(G, run.ligs);
    run.count = run.recs.reduce((k, L) => k + (L && L.real && L.st === 'bound' ? 1 : 0), 0);
  };
  return run;
}
/** keep a free ligand in the field: walls, the receptor tops as a floor, the keep-out boxes */
function contain(G, L) {
  const s = G.s, b = G.box;
  // the receptor tops are the floor (a free ligand passes behind a bound one, which is drawn over it)
  const fl = G.floor(L.kind);
  if (L.x < b.x0) { L.x = 2 * b.x0 - L.x; L.vx = Math.abs(L.vx) * 0.7; }
  if (L.x > b.x1) { L.x = 2 * b.x1 - L.x; L.vx = -Math.abs(L.vx) * 0.7; }
  if (L.y < b.y0) { L.y = 2 * b.y0 - L.y; L.vy = Math.abs(L.vy) * 0.7; }
  if (L.y > fl) { L.y = 2 * fl - L.y; L.vy = -Math.abs(L.vy) * 0.6; }
  for (const k of [...G.keep, ...G.roam]) {
    const x0 = L.x - G.hw, x1 = L.x + G.hw, y0 = L.y - BODY * s, y1 = L.y + DEPTH * s;
    if (x1 <= k.x || x0 >= k.x + k.w || y1 <= k.y || y0 >= k.y + k.h) continue;
    const dl = x1 - k.x, dr = k.x + k.w - x0, du = y1 - k.y, dd = k.y + k.h - y0, m = Math.min(dl, dr, du, dd);
    if (m === dl) { L.x -= dl; L.vx = -Math.abs(L.vx); } else if (m === dr) { L.x += dr; L.vx = Math.abs(L.vx); }
    else if (m === du) { L.y -= du; L.vy = -Math.abs(L.vy); } else { L.y += dd; L.vy = Math.abs(L.vy); }
  }
}
/** molecules don't overlap: a soft push apart (bound ones stay put) */
function spread(G, ligs) {
  const rr = 0.92 * G.hw, d2 = 4 * rr * rr, k = 0.3, s = G.s;
  const list = ligs.filter((L) => !L.gone && L.a !== 0);
  for (let i = 0; i < list.length; i++) {
    const A = list[i], ay = A.y - 1.2 * s;
    for (let j = i + 1; j < list.length; j++) {
      const B = list[j], dx = B.x - A.x, dy = B.y - 1.2 * s - ay, q = dx * dx + dy * dy;
      if (q >= d2 || q < 1e-6) continue;
      const fa = A.st === 'free' ? 1 : 0, fb = B.st === 'free' ? 1 : 0;
      if (!fa && !fb) continue;
      const d = Math.sqrt(q), push = (2 * rr - d) * k / (fa + fb), ux = dx / d, uy = dy / d;
      A.x -= ux * push * fa; A.y -= uy * push * fa; B.x += ux * push * fb; B.y += uy * push * fb;
    }
  }
  for (const L of list) if (L.st === 'free') contain(G, L);
}
/**
 * Headless check of the run's tuning: mean share of receptors occupied over `seconds` after `warm`
 * seconds, on a layout's geometry (`zone`, `aspect`: a zone share and shape overriding the layout's).
 */
export function simulateOccupancy({ layout = 'desktop', fit = 'snug', n = 20, seconds = 60, warm = 20, seed = 3, zone = null, aspect = null } = {}) {
  const G = geo(layout, zone, aspect), run = createRun(G, { fit, seed }), r = F.rng(seed + 1);
  for (let k = 0; k < n; k++) {
    const L = { kind: fit, x: lerp(G.box.x0, G.box.x1, r()), y: lerp(G.box.y0, G.floor(fit), r()), rot: 0, a: 1 };
    run.adopt(L);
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
const LOUPE = { snug: ['knob fills the pocket;', '+ meets −'], look: ['half the knob: a gap', 'over the −, + beside it'], wrong: ['flat face cannot', 'enter; no charge'] };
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
const BAR = { lit: '#857b70', sh: '#6c6359', line: '#5c544b' };   // "Bound for": a neutral, not the signal's green
const CTX = F.EMPH.context;
const RIM_E = 0.72;          // a touching ligand: a middle strength, neither bound (deep) nor drifting (pale)
const DIM_FREE = 0.3;        // a drifting ligand while the reader's try holds the stage
/** free ligands are context; in a crowded field one step paler, so the bound pairs still lead */
const freeE = (n) => (n >= 40 ? 0.36 : CTX);
const secs = (t) => (t < 9.95 ? t.toFixed(1) : String(Math.round(t)));

// ====================================================================== the figure
export default async function mount(fig, ctx) {
  const gsap = ctx.gsap;
  const RM = () => ctx.reducedMotion;
  const S = { step: 0, fit: 'snug', n: ctx.compact ? RANGE.compact.def : RANGE.wide.def, variant: 0, playing: false, runLeft: 0 };
  const record = {};            // fit → { last (s), n (tries), touch }
  const T = { dim: 0, to: 0 };  // the try's staging: 0 the field at full strength, 1 still and pale
  let E = null, G = null, shown = null, base = null, trans = null, run = null, avg = 0, morph = null;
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
    // free places under the words of the one that let go stay empty
    const s = G.s, P = gonePose(st.s2.nb);
    cfg.avoid = [{ x: P.x - G.hw, y: P.y - 7 * s, w: G.name === 'compact' ? 8 * s : 26 * s, h: 7 * s + DEPTH * s }];
    return finish(cfg);
  }
  function finish(cfg) {
    const bound = cfg.rec.filter((c) => c.st === 'bound').length, rims = cfg.rec.filter((c) => c.st === 'rim').length;
    cfg.m = Math.min(G.places.length, cfg.n - bound - rims - (cfg.gone ? 1 : 0));
    cfg.count = bound;
    return cfg;
  }
  const cfgNow = () => (S.step === 1 && S.fit === 'snug' ? step2Cfg(S.n, S.variant) : stillCfg(S.fit, S.n, S.variant));

  // poses
  const pocketPose = (i) => ({ x: G.xs[i], y: G.seatY, rot: 0 });
  /** a flat face touching: tilted, resting on the outer corner of the rim on its lower side, the other side lifted */
  const rimPose = (i, k = i % 3) => {
    const th = [13, -12, 15][k], a = (th * Math.PI) / 180, t = 1.6, side = Math.sign(th);
    return { x: G.xs[i] + side * (HW - t * Math.cos(a)) * G.s, y: G.seatY - t * Math.abs(Math.sin(a)) * G.s, rot: th };
  };
  const gonePose = (i) => ({ x: G.xs[i] + 0.9 * G.s, y: G.seatY - 2.5 * G.s, rot: 14 });
  function slotsOf(cfg) {
    const out = [];
    cfg.rec.forEach((c, i) => {
      if (c.st === 'bound') out.push({ key: `p${i}`, ...pocketPose(i), e: cfg.focus && cfg.timed?.i !== i ? CTX : 1, bound: i, age: c.age });
      else if (c.st === 'rim') out.push({ key: `r${i}`, ...rimPose(i), e: RIM_E });
    });
    if (cfg.gone) out.push({ key: 'g', ...gonePose(cfg.gone.i), e: 1 });
    const clear = (q) => !(cfg.avoid || []).some((b) => q.cx + q.ex > b.x && q.cx - q.ex < b.x + b.w && q.cy + q.ey > b.y && q.cy - q.ey < b.y + b.h);
    for (let k = 0, m = 0; k < G.places.length && m < cfg.m; k++) {
      const q = G.places[k];
      if (clear(q)) { out.push({ key: `c${k}`, x: q.x, y: q.y, rot: q.rot, e: freeE(cfg.n) }); m++; }
    }
    return out;
  }
  function recsOf(cfg) {
    return cfg.rec.map((c, i) => {
      const on = c.st === 'bound';
      return { e: on && (!cfg.focus || cfg.timed?.i === i) ? 1 : CTX, on, age: on ? c.age : 0 };
    });
  }

  // ---------------------------------------------------------------- the ligands on stage
  // A fixed pool per layout, as many as the slider allows, made and named once: a state shows the first
  // ones in its places' order, so the same state is the same drawing however it was reached.
  const live = () => E.ligs.filter((V) => V.on);
  function makePool(n) {
    for (let k = 0; k < n; k++) {
      const V = plug(E.ligG, { kind: S.fit, s: G.s });
      Object.assign(V, { on: false, kind: S.fit, key: null, st: 'free', rec: -1, a: 0, e: CTX, age: 0 });
      V.paint();
      names.add(V.grp, {
        kind: 'ligand', fill: ROLE.hot.text,
        name: () => `${NAME[V.kind]}${V.st === 'bound' ? ', bound' : ''}`,
        gloss: () => (V.st === 'bound' ? `Bound to this receptor ${secs(V.age || 0)} s so far. It lets go at a random moment; on average after ${FITS[V.kind].tau} s.`
          : V.key && V.key[0] === 'r' ? 'Its flat face touches the rim: nothing enters the notch, so it cannot hold.'
            : `Drifting free. ${GLOSS[V.kind][0].toUpperCase()}${GLOSS[V.kind].slice(1)}.`),
      });
      E.ligs.push(V);
    }
  }
  function newLig(kind, pose, e = CTX) {
    const V = E.ligs.find((q) => !q.on);
    if (!V) return null;
    Object.assign(V, { on: true, leaving: false, gone: false, kind, key: null, st: 'free', rec: -1, a: 1, e, age: 0, real: false });
    V.shape(kind, kind, 0);
    V.place(pose.x, pose.y, pose.rot);
    V.paint();
    return V;
  }
  function dropLig(V) {
    Object.assign(V, { on: false, leaving: false, gone: false, key: null, st: 'free', rec: -1, a: 0, age: 0, real: false });
    V.place(0, 0, 0); V.paint();
  }
  /** the end of a change: the pool's first elements in the state's places, in order; the rest hidden */
  function canon(cfg, slots) {
    E.ligs.forEach((V, k) => {
      const sl = slots[k];
      if (!sl) { dropLig(V); return; }
      Object.assign(V, { on: true, leaving: false, gone: false, kind: cfg.fit, key: sl.key, st: sl.bound != null ? 'bound' : 'free', rec: sl.bound ?? -1, age: sl.age || 0, real: sl.bound != null, a: 1, e: sl.e });
      V.shape(cfg.fit, cfg.fit, 0);
      V.place(sl.x, sl.y, sl.rot);
      V.paint();
    });
  }

  // ---------------------------------------------------------------- receptors, lane and readouts, painted
  function paintRec(i, { e, on, age }) {
    const R = E.recs[i];
    R.e = e; R.on = on; R.age = age;
    const o = fx(e);
    R.grp.setAttribute('opacity', o); R.tail.setAttribute('opacity', o);
    R.chipOn.style.display = on ? '' : 'none'; R.chipOff.style.display = on ? 'none' : '';
    R.tail.dataset.on = on ? '1' : '0';
    const h = Math.min(age, G.lane.max) * G.lane.pxs;
    if (age > 0.05) { R.bar.set(rrect(G.xs[i], G.lane.y + Math.max(2.5, h) / 2, G.barW, Math.max(2.5, h), 0)); R.barG.style.display = ''; }
    else { R.barG.style.display = 'none'; R.bar.set(rrect(G.xs[i], G.lane.y + 1.25, G.barW, 2.5, 0)); }   // the same hidden bar by every path
  }
  /** the field's own look of receptor i (the still's, or the run's as it stands) */
  function fieldRec(i) {
    if (run) { const L = run.recs[i], on = !!(L && L.st === 'bound' && L.real); return { e: on ? 1 : CTX, on, age: L && L.st === 'bound' ? L.age : 0 }; }
    return base ? base[i] : { e: CTX, on: false, age: 0 };
  }
  /** every receptor as it is now: the field's, the reader's pocket and the one in reach deep, the rest paled by a try */
  function paintRecs() {
    if (trans) return;
    const H = hand.H;
    for (let i = 0; i < G.R; i++) {
      if (H.rec === i && (H.mode === 'bound' || H.mode === 'seating')) { paintRec(i, { e: 1, on: H.mode === 'bound', age: H.mode === 'bound' ? H.t : 0 }); continue; }
      if (H.lit === i) { paintRec(i, { e: 1, on: false, age: 0 }); continue; }
      const b = fieldRec(i);
      paintRec(i, T.dim > 0 ? { ...b, e: lerp(b.e, Math.min(b.e, CTX), T.dim) } : b);
    }
    E.laneG.setAttribute('opacity', fx(lerp(1, 0.45, T.dim)));
    hand.markPads();
  }
  /** each field ligand at its emphasis, paled toward the try's while the reader's ligand holds the stage */
  const dimOf = (V) => (V.st === 'bound' || V.key === 'g' ? CTX : V.key && V.key[0] === 'r' ? 0.42 : DIM_FREE);
  function paintLigs() { for (const V of live()) V.paint(T.dim > 0 ? lerp(V.e, Math.min(V.e, dimOf(V)), T.dim) : V.e); }
  function paintCount(k, level = k / G.R) {
    E.count = k;
    E.num.textContent = String(k);
    E.of.setAttribute('x', fx(E.numX + E.num.getBBox().width + 8));
    E.meter.set(clamp(level, 0, 1));
  }
  const baseCount = () => (run ? run.count : shown ? shown.count : 0);
  const countNow = () => baseCount() + (hand.H.mode === 'bound' ? 1 : 0);
  /** the count and the signal: from the count, except while the model runs (its one-second average) */
  function recount() { paintCount(countNow(), runGoing() ? avg : countNow() / G.R); }
  /** the lane's lines, broken where words stand in the lane (the scale, a ghost's length) */
  function laneLines() {
    const L = G.lane, gaps = [[L.cx - L.gapW, L.cx + L.gapW, -1e9, 1e9]];
    if (E.ghost?.box) gaps.push(E.ghost.box);
    E.laneLines.forEach(({ path, y }) => {
      const cuts = gaps.filter((q) => y >= q[2] && y <= q[3]).map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0]);
      let d = '', x = L.x0;
      for (const [a, b] of cuts) { if (a > x) d += `M${fx(x)},${fx(y)}H${fx(a)}`; x = Math.max(x, b); }
      if (x < L.x1) d += `M${fx(x)},${fx(y)}H${fx(L.x1)}`;
      path.setAttribute('d', d || 'M0,0');
    });
  }
  /** the reader's last hold, kept in the lane as a ghost with its length until the next try or a control change */
  function setGhost(i, t) {
    clearGhost(false);
    const L = G.lane, h = Math.max(2.5, Math.min(t, L.max) * L.pxs), x = G.xs[i], y1 = L.y + h;
    const grp = g(E.ghostG);
    el('rect', { x: x - G.barW / 2 + 0.6, y: L.y + 0.6, width: G.barW - 1.2, height: h - 1.2, fill: BAR.lit, 'fill-opacity': 0.22, stroke: BAR.line, 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, grp);
    // its length beside its end, on the side with no taller neighbour and away from the scale
    const reach = (j) => (j < 0 || j >= G.R ? -1 : E.recs[j].age > 0.05 ? L.y + Math.min(E.recs[j].age, L.max) * L.pxs : -1);
    const blocked = (j) => reach(j) > y1 - 14;
    const right = i === L.mid + 1 || i === 0 || (i !== L.mid && i !== G.R - 1 && !(blocked(i + 1) && !blocked(i - 1)));
    const tx = right ? x + G.barW / 2 + 4 : x - G.barW / 2 - 4;
    const label = F.text(grp, tx, y1 + 4, `${secs(t)} s`, 'fk-gloss fk-num', { anchor: right ? 'start' : 'end', fill: INK.type2 });
    const w = label.getBBox().width;
    E.ghost = { grp, i, box: right ? [tx - 2, tx + w + 3, y1 - 9, y1 + 7] : [tx - w - 3, tx + 2, y1 - 9, y1 + 7] };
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
    const moves = [...pairs, ...born].map(([V, sl]) => ({ V, f: { x: V.x, y: V.y, rot: V.rot, a: V.a, e: V.e }, t: { x: sl.x, y: sl.y, rot: sl.rot, a: 1, e: sl.e }, sl }));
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
        V.place(lerp(f.x, t.x, pm), lerp(f.y, t.y, pm), lerp(f.rot, t.rot, pm));
        V.a = lerp(f.a, t.a, pf); V.e = lerp(f.e, t.e, pf); V.paint();
        const k0 = kindFrom.get(V);
        if (k0 !== cfg.fit) V.shape(k0, cfg.fit, pf);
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
      canon(cfg, slots);
      shown = cfg; base = recsOf(cfg);
      hand.setKind(cfg.fit);
      setLoupe();
      paintRecs(); paintLigs(); recount();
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
    placeClock(X.stepClock, tm ? tm.i : 0);
    X.gone.style.display = cfg.gone ? '' : 'none';
    if (cfg.gone) {
      const P = gonePose(cfg.gone.i);
      X.gone.setAttribute('transform', `translate(${fx(P.x)},${fx(P.y)})`);
      X.held.textContent = G.name === 'compact' ? 'Let go' : `Let go after ${Math.round(cfg.gone.held)} s`;
    } else { X.gone.removeAttribute('transform'); X.held.textContent = G.name === 'compact' ? 'Let go' : 'Let go after 10 s'; }
    paintBench(cfg.fit);
    if (E.lp) loupeWordsShown();
  }
  /** a clock over its pocket (on phones, under the close-up) */
  function placeClock(C, i, lift = 0) {
    const W = C.grp.getBBox().width;
    if (G.loupe.clock) { C.grp.setAttribute('transform', `translate(${fx(G.loupe.clock[0] - W)},${fx(G.loupe.clock[1])})`); return; }
    // centred over its pocket, clear of the step's neighbour that let go (it drifts in the same band)
    let x = G.xs[i] - W / 2;
    if (shown?.gone && !run) {
      const gx = gonePose(shown.gone.i).x, a = gx - G.hw - 8, b = gx + G.hw + 8;
      if (x < b && x + W > a) x = G.xs[i] < gx ? a - W : b;
    }
    C.grp.setAttribute('transform', `translate(${fx(clamp(x, 8, G.w - 8 - W))},${fx(G.clockY - Math.max(0, lift))})`);
  }
  /** step 2's marks and the reader's clock, made once per layout (hidden until a state shows them) */
  function makeExtras() {
    const s = G.s, X = {};
    X.stepClock = F.clock(E.extrasG, { x: 0, y: 0, value: 'This one: bound 0 s' });
    X.gone = g(E.extrasG);
    F.arrow(X.gone, [[1.6 * s, -3.6 * s], [3.2 * s, -6.0 * s]], { color: INK.lead, w: 1.4, head: 6 });
    if (G.name === 'compact') X.held = F.text(X.gone, 5.5 * s, -6.6 * s, 'Let go', 'fk-gloss', { fill: ROLE.hot.text, anchor: 'end' });
    else X.held = F.label(X.gone, { x: 4.4 * s, y: -4.4 * s, name: 'Let go after 10 s', gloss: ['drifting free'], fill: ROLE.hot.text }).grp.querySelector('text');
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
        solid(B, rrect(x1 + w / 2, y - 4.5, w, 9, 0), BAR, { e: 0.8 });
        const t = F.text(B, x1 + w + 6, y, [[`${secs(v.last)} s`, 'fk-num'], [`  · ${tries}`, null]], 'fk-gloss', { fill: INK.type2 });
        // the tries where there is room for them
        if (x1 + w + 6 + t.getBBox().width > P.maxX) t.lastChild.remove();
      } else F.text(B, x1, y, wide ? `touched ${secs(v.last)} s, not held  · ${tries}` : 'touched, not held', 'fk-gloss', { fill: INK.type2 });
    });
    if (tried.length) F.text(B, P.rowX, P.rowY + P.step * tried.length, wide ? 'each hold is random; fit sets the average' : 'each hold is random', 'fk-gloss', { fill: INK.type2 });
  }

  // ---------------------------------------------------------------- the close-up: one ligand over one pocket at 17 px per nm
  /** made once per layout: one receptor's head with its pocket and one ligand, a ring round the pair it
   *  shows on the stage, and the fit's words. It shows the state's pair, or the reader's own, live. */
  function makeLoupe() {
    const C = G.loupe, S2 = 17;
    const lp = F.loupe(E.loupeG, { cx: C.cx, cy: C.cy, r: C.r, k: 1, connector: false, layout: G.name });
    const seatL = 0.25 * S2, footL = seatL + SEAT * S2;
    const rc = F.receptor(lp.inner, { x: 0, y: footL, s: S2, dir: -1, labels: false });
    chargeMark(rc.grp, CHARGE.pocket * S2, footL - (SEAT - DEPTH - 0.5) * S2, Math.max(1.6, 0.3 * S2), -1);
    const V = plug(lp.inner, { kind: S.fit, s: S2 });
    const ring = el('circle', { cx: 0, cy: 0, r: G.ringR, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, E.ringG);
    E.lp = { lp, rc, V, S2, seatL, ring, words: g(lp.labels), kind: null, byFit: {} };
    // the words for each fit, made once (so a state's drawing is the same however it was reached)
    const to = lp.map(-HW * S2 + 3, seatL - 1.6 * S2);
    for (const fit of KINDS) {
      const wg = g(E.lp.words);
      if (C.name) F.label(wg, { x: C.cx - C.r - 18, y: C.cy - 18, anchor: 'end', name: NAME[fit], gloss: LOUPE[fit], fill: ROLE.hot.text, to });
      else F.label(wg, { x: C.cx + C.r - 2, y: C.cy + C.r + 20, anchor: 'end', gloss: LOUPE[fit] });
      wg.style.display = 'none';
      E.lp.byFit[fit] = wg;
    }
  }
  /** the close-up's words for the fit: its name (desktop) and what the fit does */
  function loupeWords(fit) {
    const L = E.lp;
    if (L.kind === fit) return;
    L.kind = fit;
    for (const k of KINDS) L.byFit[k].style.display = k === fit ? '' : 'none';
  }
  function loupeShape(k0, k1, m) { E.lp.V.shape(k0, k1, m); }
  /** the pair the close-up shows: pocket i (−1 none), the ligand's offset from its seat (nm) and turn */
  function showPair({ i = -1, dx = 0, lift = 0, rot = 0, on = false, lit = false, hide = false }) {
    const L = E.lp;
    L.V.grp.style.display = hide ? 'none' : '';
    L.V.place(dx * L.S2, L.seatL - lift * L.S2, rot);
    L.V.paint(1);
    L.rc.grp.setAttribute('opacity', fx(on || lit ? 1 : CTX));
    L.ring.style.display = i >= 0 ? '' : 'none';
    if (i >= 0) { L.ring.setAttribute('cx', fx(G.xs[i])); L.ring.setAttribute('cy', fx(G.seatY)); }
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
    loupeWords(fit);
    L.V.shape(fit, fit, 0);
    if (hand.live()) { hand.loupe(); return; }
    if (run || !cfg) { showPair({ i: -1, dx: 0, lift: fit === 'wrong' ? 0.9 : 0, on: fit !== 'wrong' }); return; }
    const mid = (G.R - 1) / 2, near = (st) => cfg.rec.map((c, i) => [c, i]).filter(([c]) => c.st === st).sort((p, q) => Math.abs(p[1] - mid) - Math.abs(q[1] - mid))[0]?.[1] ?? -1;
    if (cfg.timed) { showPair({ i: cfg.timed.i, on: true }); return; }
    if (fit === 'wrong') {
      const i = near('rim');
      if (i >= 0) { const P = rimPose(i, 0); showPair({ i, dx: (P.x - G.xs[i]) / G.s, lift: (G.seatY - P.y) / G.s, rot: P.rot }); }
      else showPair({ i: -1, lift: 1.2 });
      return;
    }
    const i = near('bound');
    if (i >= 0) showPair({ i, on: true }); else showPair({ i: -1, lift: 1.6 });
  }

  // ---------------------------------------------------------------- drawing (once per layout)
  function draw(root, L) {
    G = geo(L.name);
    // phones have 8 receptors and their own amounts: a switch to or from them starts at the default
    if ((G.R === 8) !== wasCompact) { wasCompact = G.R === 8; S.n = (wasCompact ? RANGE.compact : RANGE.wide).def; }
    G.w = L.w;
    const s = G.s, th = G.th, foot = G.foot, C = L.name === 'compact', D = L.name === 'desktop';
    E = { root, ligs: [], recs: [], ghost: null };
    T.dim = T.to = 0;
    S.draws = (S.draws || 0) + 1;
    // the stage itself is no keyboard stop (Chrome makes an outer svg one): the reader's ligand comes first
    root.setAttribute('tabindex', '-1');
    // the reader's ligand's keyboard stop comes first among the stage's stops
    hand.drawKey(root);
    // grounds: the cell below its membrane
    el('rect', { x: L.x0, y: foot + th, width: L.x1 - L.x0, height: L.h - foot - th, fill: F.tone('healthy', 'context').wash, class: 'fk-ground' }, root);
    const memG = g(root);
    F.membrane(memG, L.x0, L.x1, foot + th / 2, th, F.membraneTone('healthy', 'context'));
    names.add(memG, { kind: 'membrane', name: 'Cell membrane', gloss: 'A double layer of lipids. The ligand stays outside; only the signal crosses.', fill: INK.type });
    F.caps(root, D ? 28 : 12, C ? 24 : 30, 'Outside', { fill: INK.type2 });
    // the "Bound for" lane: a zero line at its top, a line every 5 s to 20 s, the scale between the middle bars
    const LN = G.lane;
    E.laneG = g(root);
    E.laneLines = [];
    for (let t = 0; t <= LN.max; t += 5) {
      const y = LN.y + t * LN.pxs;
      E.laneLines.push({ y, path: el('path', { d: 'M0,0', fill: 'none', stroke: t === 0 ? INK.type3 : INK.frame, 'stroke-width': t === 0 ? 1.3 : 1 }, E.laneG) });
    }
    for (const t of LN.ticks) F.text(E.laneG, LN.cx, LN.y + t * LN.pxs + 4.5, `${t} s`, 'fk-gloss fk-num', { anchor: 'middle', fill: INK.type2 });
    F.text(root, LN.head[0], LN.y + LN.head[1], [['Bound for', 'fk-name', INK.type], ['  this binding, so far', 'fk-gloss', INK.type2]]);
    // receptors, their tails, chips and bars
    const recLayer = g(root);
    G.xs.forEach((x, i) => {
      const tail = g(recLayer, { class: 'bind-tail' });
      chain(tail, x, foot + th - 1, x, foot + th + G.tail * s, ROLE.ink.lit, Math.max(1.4, IG.chain * s));
      const chipOn = F.chip(tail, { x, y: G.chipY, r: G.chipR, sign: 1, state: 'on' });
      const chipOff = F.chip(tail, { x, y: G.chipY, r: G.chipR, sign: 1, state: 'off' });
      const barG = g(tail);
      const bar = solid(barG, rrect(x, LN.y + 5, G.barW, 10, 0), BAR, { e: 1.4 });
      const Rk = F.receptor(recLayer, { x, y: foot, s, dir: -1, labels: false });
      Rk.grp.classList.add('bind-rec');
      chargeMark(Rk.grp, x + CHARGE.pocket * s, foot - (SEAT - DEPTH - 0.5) * s, Math.max(1.6, 0.3 * s), -1);
      const R = { grp: Rk.grp, tail, chipOn, chipOff, barG, bar, e: CTX, on: false, age: 0, i };
      E.recs.push(R);
      names.add(Rk.grp, { kind: 'receptor', fill: ROLE.ink.text, name: 'Receptor',
        gloss: () => (R.on ? 'Holding a ligand in its pocket. Its tail inside the cell signals.' : 'Its pocket, with a − charge, is empty. It spans the membrane: pocket outside, tail inside.') });
      names.add(chipOn, { kind: 'signal', fill: ROLE.go.text, name: 'Signal (+)', gloss: 'On while the receptor holds a ligand. It is the receptor’s signal, not the ligand’s charge: only the signal crosses the membrane.' });
      names.add(barG, { kind: 'bound', fill: INK.type, name: () => `Bound for ${secs(R.age)} s`, gloss: 'How long this receptor has held its present ligand. A line every 5 s.' });
    });
    E.ghostG = g(root);
    laneLines();
    // names and region words
    if (D) {
      F.label(root, { x: 28, y: foot - 66, name: 'Receptor', gloss: ['− charge in', 'its pocket'], fill: ROLE.ink.text, to: [G.xs[0] - G.hw - 3, foot - 4.85 * s] });
      F.label(root, { x: 28, y: G.chipY - 6, name: 'Signal', gloss: ['on while bound'], fill: ROLE.go.text, to: [G.xs[0] - G.chipR - 3, G.chipY] });
      F.caps(root, 28, G.ro.y, 'Inside', { fill: INK.type2 });
      F.caps(root, 28, G.ro.y + 16, 'the cell', { fill: INK.type2 });
    } else {
      // no gutter: the receptor's name stands over the first receptor, with a leader to its head (a keep-out
      // box holds the field's ligands off it); the signal's name and the region under the chips
      F.label(root, { x: G.recLabel.x, y: G.recLabel.y, name: 'Receptor', gloss: ['− charge in its pocket'], fill: ROLE.ink.text, to: [G.xs[0] - G.hw - (C ? 2.6 : 3), foot - (C ? 4.4 : 4.85) * s] });
      const y = G.chipY + (C ? 28 : 30);
      F.text(root, 12, y, [['Signal', 'fk-name', ROLE.go.text], ['  on while bound', 'fk-gloss', INK.type2]]);
      F.caps(root, L.w - 12, y, 'Inside the cell', { fill: INK.type2, anchor: 'end' });
    }
    // the ligands' layer, the state's marks, the bench, the close-up
    E.ligG = g(root);
    makePool((C ? RANGE.compact : RANGE.wide).max);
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
    E.meter = F.bar(root, { x: ro.bx, y: ro.by, w: ro.bw, h: 14, role: 'go', title: 'Signal inside the cell',
      zones: [{ to: z[0] / G.R, name: 'None' }, { to: z[1] / G.R, name: 'Weak' }, { to: z[2] / G.R, name: 'Medium' }, { to: 1, name: 'Strong' }] });
    names.add(E.meter.grp, { kind: 'readout', fill: ROLE.go.text, name: 'Signal inside the cell', gloss: 'Here the share of receptors occupied. Real cells amplify it and level off.' });
    // the reader's ligand, on top, and the pockets it can be put in by tap
    hand.draw(root);
    // the scene: the state's configuration, at once
    const cfg = cfgNow();
    shown = null; base = null;
    E.count = cfg.count;
    paintCount(cfg.count);
    go(cfg, { instant: true });
  }

  // ====================================================================== the reader's ligand
  const hand = (() => {
    const H = { mode: 'home', via: null, ptype: 'mouse', x: 0, y: 0, rot: 0, rec: -1, last: -1, t: 0, dwell: 0, sel: -1, kind: 'snug', lit: -1, a: 0, ax: 0, ay: 0, msg: null, msgLife: 0, clockLife: 0 };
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
    const nearest = (x) => clamp(Math.round((x - G.x0) / G.pitch), 0, G.R - 1);
    function nearestEmpty(x) {
      let b = -1, d = Infinity;
      for (let j = 0; j < G.R; j++) if (!occupied(j) && Math.abs(x - G.xs[j]) < d) { d = Math.abs(x - G.xs[j]); b = j; }
      return b;
    }
    /** the pocket a release at (x, y) goes into: the nearest within half a pitch sideways and in reach above */
    function reach(x, y) {
      const i = nearest(x), lift = (G.seatY - y) / G.s;
      if (Math.abs(x - G.xs[i]) > G.pitch / 2 + 0.5 || lift > (H.kind === 'wrong' ? 2.2 : 3.2)) return { i: -1 };
      return { i, taken: occupied(i) };
    }
    const fits = (kind, dx) => (kind === 'snug' ? Math.abs(dx) <= 0.15 : dx >= -0.15 && dx <= 0.3);
    /** the floor under a ligand at x (nm above the seat): receptor tops and seated ligands; a knob drops
     *  into an empty notch only where it fits, and a flat face rests on the rims */
    function floorAt(x, kind = H.kind) {
      let fl = -Infinity;
      for (let j = 0; j < G.R; j++) {
        const dx = (x - G.xs[j]) / G.s;
        if (Math.abs(dx) >= 2 * HW) continue;
        const f = occupied(j) ? BODY + (kind === 'wrong' ? 0 : DEPTH) + 0.1 : kind === 'wrong' ? 0 : fits(kind, dx) ? 0 : DEPTH;
        if (f > fl) fl = f;
      }
      return fl === -Infinity ? DEPTH : fl;
    }
    /** where the ligand goes for a pointer aim (x, y): the floor holds; near an empty pocket the snug
     *  knob is drawn down and in, the look-alike half as strongly; a knob down in a notch leaves upward only */
    function aim(x, y) {
      const s = G.s, kind = H.kind;
      x = clamp(x, G.hw + 4, G.w - G.hw - 4);
      y = clamp(y, BODY * s + 6, G.seatY + 4 * s);
      let i = nearestEmpty(x), a = 0;
      let dx = i >= 0 ? (x - G.xs[i]) / s : 0, lift = (G.seatY - y) / s;
      const j = nearest(H.x), cur = (G.seatY - H.y) / s;
      if (kind !== 'wrong' && !occupied(j) && cur < DEPTH * 0.85 && lift < DEPTH) {
        // the notch's walls hold the knob sideways until it has risen out
        i = j; dx = clamp((x - G.xs[j]) / s, kind === 'snug' ? -0.15 : -0.15, kind === 'snug' ? 0.15 : 0.3);
      }
      if (i >= 0 && FEEL[kind].pull > 0) {
        const w = (1 - sstep(0.6, 2.6, Math.abs(dx))) * (1 - sstep(1.0, 4.0, Math.max(0, lift)));
        a = FEEL[kind].pull * w;
        dx *= 1 - a; lift *= 1 - a;
      }
      const nx = i >= 0 ? G.xs[i] + dx * s : x;
      lift = Math.max(lift, floorAt(nx));
      return { x: nx, y: G.seatY - lift * s, a };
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
      E.tryClock.grp.style.display = ''; E.tryClock.set(text); placeClock(E.tryClock, i, lift);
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
        tune(7, 0.92); aimAt(G.xs[i], G.seatY, 0);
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
    /** the hold ends: by itself (recorded, its bar kept as a ghost) or pulled out by the reader (not recorded) */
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
        tune(6, 0.8); aimAt(G.xs[i], G.seatY - 0.6 * G.s, 4);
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
      const i = H.sel, s = G.s;
      tune(8, 0.85);
      aimAt(G.xs[i], G.seatY - (occupied(i) ? BODY + DEPTH + 1.2 : H.kind === 'wrong' ? 1.0 : 2.4) * s, 0);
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
      if (H.mode === 'drag') SP.r.to(clamp(SP.x.v * 0.008, -7, 7) * (1 - H.a));
      let moving = ![SP.x, SP.y, SP.r].every((sp) => sp.settled(0.02));
      H.x = SP.x.x; H.y = SP.y.x; H.rot = SP.r.x;
      // the floor holds through a spring's overshoot
      if (H.mode === 'drag' || H.mode === 'seating') {
        const fy = G.seatY - floorAt(H.x) * G.s;
        if (H.y > fy) { H.y = fy; SP.y.x = fy; SP.y.v = Math.min(0, SP.y.v); }
      }
      const near = Math.hypot(SP.x.t - H.x, SP.y.t - H.y) < 0.6;
      if (H.mode === 'seating' && near) { SP.x.snap(); SP.y.snap(); SP.r.snap(); H.x = SP.x.x; H.y = SP.y.x; H.rot = 0; bind(); }
      else if (H.mode === 'bound') {
        H.t += dt; paintRecs(); E.tryClock.set(`Yours: bound ${secs(H.t)} s`);
        placeClock(E.tryClock, H.rec, G.seatY - H.y);   // over the ligand as a pull lifts it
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
        const i = H.rec >= 0 ? H.rec : H.mode === 'leaving' || (H.clockLife > 0 && H.mode !== 'drag') ? H.last : H.lit >= 0 ? H.lit : H.mode === 'picked' ? H.sel : nearestEmpty(H.x);
        if (i < 0) { showPair({ i: -1, hide: true }); return; }
        showPair({ i, dx: (H.x - G.xs[i]) / G.s, lift: (G.seatY - H.y) / G.s, rot: H.rot, on: H.mode === 'bound', lit: H.lit === i || H.mode === 'seating' });
      },
      drawKey(root) {
        // the keyboard stop: a box the ligand's size, first in the stage (drawn under everything, it moves with the ligand)
        const hw = Math.max(44, 2 * G.hw + 8) / 2, top = -BODY * G.s - 8, hh = Math.max(44, (BODY + DEPTH) * G.s + 16);
        keyEl = el('rect', { x: -hw, y: top, width: 2 * hw, height: hh, fill: 'none', 'pointer-events': 'none', tabindex: '0', role: 'button', class: 'bind-hand' }, root);
        keyEl.style.outline = 'none';
        wireKeys();
      },
      draw(root) {
        E.handG = g(root);
        pads = G.xs.map((x, i) => {
          const w = Math.max(G.pitch, 46);
          const r = el('rect', { x: x - w / 2, y: G.seatY - 4 * G.s, width: w, height: 11 * G.s, fill: 'transparent', 'pointer-events': 'none', class: 'bind-pocket', style: 'cursor: pointer;' }, E.handG);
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
        V = plug(E.handG, { kind: H.kind, s: G.s });
        V.grp.classList.add('bind-lig');
        const hw = Math.max(44, 2 * G.hw + 8) / 2, top = -BODY * G.s - 8, hh = Math.max(44, (BODY + DEPTH) * G.s + 16);
        focusBox = el('rect', { x: -hw, y: top, width: 2 * hw, height: hh, fill: 'none', stroke: INK.type, 'stroke-width': 1.5, rx: 3, 'stroke-dasharray': '4 3', visibility: 'hidden', 'pointer-events': 'none' }, V.grp);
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
            aimAt(G.xs[H.rec] + ux * gv * 0.5, G.seatY + Math.min(0, uy * gv), clamp(ux * (gv / G.s) * 6, -8, 8));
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
        H.a = q.a;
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
        else if (H.mode === 'bound') { tune(10, 0.55); aimAt(G.xs[H.rec], G.seatY, 0); }   // let go short of free: it springs back into its seat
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
  function startRun() {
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
    avg = run.count / G.R;
    shown = null; base = null;
    E.extras.stepClock.grp.style.display = 'none'; E.extras.gone.style.display = 'none';
    setLoupe(); loupeWordsShown();
  }
  function stopRun() {
    // the run stays on screen as it stands; the next change of state lands on that state's still
    if (!run) return;
    S.playing = false; S.runLeft = 0;
    settleRun();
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
  /** a run that stops leaves a still: snaps finished, fades done, each ligand at its own emphasis */
  function settleRun() {
    for (const V of live()) {
      if (V.st === 'bound' && V.snapT < 1) { V.snapT = 1; V.x = G.xs[V.rec]; V.y = G.seatY; V.rot = 0; }
      if (V.leaving) V.gone = true;
      V.a = V.gone ? 0 : 1; V.e = V.st === 'bound' && V.real ? 1 : freeE(S.n);
      V.place(V.x, V.y, V.rot); V.paint();
    }
    for (const V of live().filter((q) => q.gone)) { run.ligs.splice(run.ligs.indexOf(V), 1); dropLig(V); }
    paintField();
    recount();
    names.sync();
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
    }
    if (morph) {
      morph.t = Math.min(1, morph.t + dt / (RM() ? 1e-6 : 0.4));
      for (const V of live()) V.shape(morph.k0, morph.k1, morph.t);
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
      const want = V.st === 'bound' && V.real ? 1 : freeE(S.n);
      V.e = Math.abs(want - V.e) < 0.01 ? want : V.e + (want - V.e) * Math.min(1, dt * 8);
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
        const r = run.r, x = lerp(G.box.x0, G.box.x1, r()), y = lerp(G.box.y0, G.floor(S.fit) - 20, r());
        const V = newLig(S.fit, { x, y, rot: 0 }, CTX);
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
    draw: (root, L) => { cancelTrans(); run = null; morph = null; S.playing = false; S.runLeft = 0; draw(root, L); },
    onLayout: () => {
      playBtn?.set(false);
      runBtn?.el.removeAttribute('aria-disabled');
      const r = range();
      if (slider) { slider.input.min = String(r.min); slider.input.max = String(r.max); slider.set(S.n, { silent: true }); }
      names.sync();
    },
  });

  function toState({ instant = false, say = null } = {}) {
    stopRun(); playBtn?.set(false);
    run = null; morph = null;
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
  const icons = {
    snug: '<path d="M2 2H20V8H15V12H7V8H2Z" fill="currentColor" opacity=".85"/>',
    look: '<path d="M2 2H20V8H11V12H7V8H2Z" fill="currentColor" opacity=".85"/>',
    wrong: '<path d="M2 2H20V9H2Z" fill="currentColor" opacity=".85"/>',
  };
  seg = ctx.ui.segmented({
    label: 'Fit', value: S.fit,
    options: KINDS.map((k) => ({ value: k, label: FITS[k].name })),
    onChange: (v) => setFit(v, { user: true }),
  });
  seg.el.querySelectorAll('.segmented__opt').forEach((b) => {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 22 14'); sv.setAttribute('class', 'bind-ico'); sv.setAttribute('aria-hidden', 'true');
    sv.setAttribute('width', '22'); sv.setAttribute('height', '14');
    sv.style.marginRight = '.15rem'; sv.style.verticalAlign = '-2px';   // (the option's gap spaces it too; more clips "Wrong shape" at 360 px)
    sv.innerHTML = icons[b.dataset.value];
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
    destroy() { cancelTrans(); loop.pause(); names.hide(); },
  };
}
