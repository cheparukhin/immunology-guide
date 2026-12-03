// home-vignette (Focus): the emblem beside each Part's header on the home page. One module, drawn three
// times (fig-data `variant`), each a small hero in the hero language (FIGURE-AUDIT §6, thumb tier): one
// flat ground for all three (warm sand), the subject in full colour and filling the disc, cut by its
// edge where it is large, a few saturated accents, no text, no sign but the recognition ring, and
// nothing that moves. Decorative (aria-hidden): the Part's header says what it shows. The three share
// one scale (HERO.R, T and B cells × TK), one line (HERO.line), one way of drawing a cell (an organic
// outline in the kit's tone, its nucleus a shape in the cell's own hue, a step deeper, off its centre)
// and one bead: a peptide on its MHC stalk, small, grey and round for the body's own, larger, vermilion
// and square for what is not (as on the cover), so the two differ by size and shape as well as colour
// (in greyscale too).
//   defenders  Part I, the cast. A mature dendritic cell, the largest shape (green, its processes run
//              off the plate), holds peptides up in the notch between two processes: one of the body's
//              own (grey) and one foreign (vermilion). A killer T cell (Prussian blue, its receptors
//              cups) leans toward the foreign one and turns its largest receptor at it, a gap short;
//              its two other receptors are smaller. A B cell (ochre, its receptors antibodies: Ys)
//              stands above the next process, its Ys turned to open ground, none on the dendritic cell.
//              Three silhouettes; nothing is docked yet (that is chapter 5's hero).
//   enemy      Part II, a near-self cell out of control. A lining of body cells seen side-on, cut by the
//              plate's lower edge, each holding one of its own peptides up from its free face. One of
//              them is a cancer cell: a lining cell still, wall to wall with its neighbours, but grown
//              past its place, its nucleus large and irregular; its daughter is wedged at its shoulder,
//              over the next cell, which it pushes aside (that cell leans away, pressed down). The
//              cancer cell holds up two grey peptides and one vermilion, its daughter one of each: a
//              display still mostly self.
//   tide       Part III, the brake released. The killer T cell, switched on (a blast, its granules
//              massed at its front), is docked on the cancer cell's vermilion peptide, with the ring,
//              which stands clear of the T cell's outline. A drug antibody (an ochre Y with the drug's
//              dark stem) holds the T cell by one arm: the drug is on the T cell, never on the cancer
//              cell. The cancer cell is dying (FIGURE-AUDIT §4 rule 6): shrunken, its outline crumpled
//              and blebbed, two blebs pinched off as apoptotic bodies, its nucleus in pieces.
//              PD-1 and PD-L1 are left out: at this size they are specks.
// Drawn locally (kit requests): an organic lymphocyte, dendritic cell and dying cell (the kit's are
// circles and a five-point star, at a hero's size they read as blanks), a lining cell side-on and its
// grown and piled forms (the kit's healthyCell is seen from above, with no free face to carry pins),
// and boundY (copied from ch08-hero).
import * as F from '../focus/index.js';

const { focusHero, lift, HERO } = F;
const D2R = Math.PI / 180;
const fx = (v) => Math.round(v * 100) / 100;
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const unit = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)];
const gauss = (d, w) => Math.exp(-((d / w) ** 2));

// T and B cells, × HERO.R.lymphocyte: the same in I and III
const TK = 1.3;
// the bead: an MHC pin's stalk and its peptide bead, su (floors in px). A foreign bead is `hot` × a
// self one (and square), so the two differ by size and shape as well as colour. A receptor's cup is `cup` × the bead it faces.
const PIN = { len: 0.05, r: 0.038, minLen: 3.6, minR: 2.6, hot: 1.5, cup: 1.28 };
// a phone's disc (6rem) and a tablet's (6.5rem) are under this many px: the phone tables apply below it
const PHONE = 100;

export default async function mount(fig, ctx) {
  const key = VARIANTS[ctx.data?.variant] ? ctx.data.variant : 'defenders', v = VARIANTS[key];
  // The page mounts this figure three times under one id. ctx.uid() looks for a clash among element
  // ids, but the kit stamps its id base as data-fk-ids, so all three roots would get the same base and
  // their clip paths the same ids (each instance then clipped by the first one's shapes). Local
  // fallback (request to the runtime's owner): give each root a base of its own.
  const own = (base) => { let out = `${base}-${key}`; for (let j = 2; document.querySelector(`[data-fk-ids="${out}"]`); j++) out = `${base}-${key}-${j}`; return out; };
  const hctx = Object.create(ctx, { uid: { value: (kind) => (kind === 'fk' ? own(ctx.uid(kind)) : ctx.uid(kind)) } });
  await focusHero(hctx, { seed: 3, ground: 'warm', compose: v });
  return {};
}

/** the bead sizes for a frame: stalk, a self bead's radius and a foreign one's */
function beads(h) {
  const len = Math.max(PIN.minLen, h.S(PIN.len)), pr = Math.max(PIN.minR, h.S(PIN.r));
  return { len, pr, hr: pr * PIN.hot };
}
/** a peptide on its MHC stalk, standing out of a membrane at (x, y) along ang: grey and round (self) or
 *  vermilion, larger and square (foreign), as on the cover */
function bead(p, K, x, y, ang, role) {
  return F.mhcPin(p, { x, y, ang, len: K.len, r: role === 'hot' ? K.hr : K.pr, role, shape: 'square' });
}

// ------------------------------------------------------------------ shapes
/** a closed smooth path through pts (as svg.js blobD: quadratics through the midpoints) */
function closedD(pts) {
  const n = pts.length, P = (q) => `${fx(q[0])},${fx(q[1])}`, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${P(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${P(pts[i])} ${P(mid(pts[i], pts[(i + 1) % n]))}`;
  return d + 'Z';
}
/** an outline given as pt(deg) → [x, y], deg round the cell clockwise on screen: its path and edge(deg, out) → [x, y, normalDeg] */
function outline(pt, n = 144) {
  const edge = (deg, out = 0) => {
    const [x, y] = pt(deg), [ax, ay] = pt(deg - 0.4), [bx, by] = pt(deg + 0.4);
    const tx = bx - ax, ty = by - ay, m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
    return [x + nx * out, y + ny * out, Math.atan2(ny, nx) / D2R];
  };
  return { d: closedD(Array.from({ length: n }, (_, i) => pt((i * 360) / n))), edge };
}
const radial = (x, y, R) => (deg) => [x + R(deg) * Math.cos(deg * D2R), y + R(deg) * Math.sin(deg * D2R)];
/** a nucleus that is a shape, not a disc: a bean of radius rn at c, its notch toward `notch` (deg), in the cell's own hue a step deeper */
function nucleus(p, t, c, rn, { notch = 0, depth = 0.26, squash = 0.08, turn = 0, k = 0.6, seed = 1 } = {}) {
  const ph = F.rng(seed * 53 + 5)() * 6.28;
  const R = (deg) => rn * (1 + squash * Math.cos(2 * (deg - turn) * D2R) + 0.035 * Math.sin(3 * deg * D2R + ph)) * (1 - depth * gauss(angDiff(deg, notch), 34));
  F.solid(p, closedD(Array.from({ length: 72 }, (_, i) => radial(c[0], c[1], R)(i * 5))), { lit: F.mix(t.lit, t.nuc, k), sh: F.mix(t.sh, t.nucSh, k) }, { size: 2 * rn });
}

/**
 * lymphocyte: a T or B cell drawn with an organic outline, in the kit's tone: a round cell, a little
 * lopsided (`wob`), leaning toward `pol` (deg) by `lead`, with a knob behind (`uropod`) when it crawls;
 * its nucleus a large bean behind its centre (`nuc`: off, k × r, and nucleus() options), its notch
 * toward the front. lymR(o) gives the outline's radius R(deg) without drawing, to place a cell by its front.
 * → { grp, x, y, r, R, edge, at: { nucleus } }
 */
function lymR({ r, pol = 0, lead = 0.05, uropod = 0, wob = 0.03, seed = 1 }) {
  const q = F.rng(seed * 131 + 7), ph = [q() * 6.28, q() * 6.28, q() * 6.28];
  return (deg) => {
    const a = deg * D2R, c = Math.cos(a - pol * D2R);
    return r * (1 + lead * c * (c > 0 ? 1 : 0.35) + wob * (0.8 * Math.sin(2 * a + ph[0]) + 0.6 * Math.sin(3 * a + ph[1]) + 0.3 * Math.sin(5 * a + ph[2])) + uropod * gauss(angDiff(deg, pol + 180), 24));
  };
}
function lymphocyte(p, { x, y, r, entity, lw, nuc = {}, ...o }) {
  const t = F.tone(entity, 'subject'), R = lymR({ r, ...o }), pol = o.pol ?? 0;
  const grp = F.g(p), ol = outline(radial(x, y, R), 120);
  F.cellBody(grp, ol.d, t, { size: 2 * r, lw });
  const { off = 0.16, k = 0.62, ...nopt } = nuc, [ux, uy] = unit(pol), nc = [x - ux * r * off, y - uy * r * off];
  nucleus(grp, t, nc, r * k, { notch: pol, seed: o.seed, ...nopt });
  return { grp, x, y, r, R, edge: ol.edge, t, at: { nucleus: nc } };
}

/**
 * dendriticCell: a mature dendritic cell with an organic outline: a small body and long processes of
 * different lengths and widths, each bent a little (`arms`: [deg, length × r, width deg, bend deg at
 * its tip]), its nucleus a kidney off the centre.
 * → { grp, x, y, r, edge }   (edge(deg): deg round the body; the notches between processes bend least)
 */
function dendriticCell(p, { x, y, r, arms, lw, nuc = [0, 0], seed = 1, dL = 0.04 }) {
  const t = F.tone('dc', 'subject'), ph = F.rng(seed * 977 + 1)() * 6.28;
  // each process: a long taper on a broad foot, so it leaves the body as a limb, not a spike
  const R = (deg) => r * (1 + 0.05 * Math.sin(3 * deg * D2R + ph)) + arms.reduce((s, [a, len, w]) => s + r * len * gauss(angDiff(deg, a), w) + r * 0.4 * gauss(angDiff(deg, a), w * 2.4), 0);
  const bend = (deg) => arms.reduce((s, [a, , w, b = 0]) => s + b * gauss(angDiff(deg, a), w * 1.7), 0);
  const pt = (deg) => { const rr = R(deg), u = Math.min(1, Math.max(0, rr - r) / (2.6 * r)), phi = (deg + bend(deg) * u ** 1.5) * D2R; return [x + rr * Math.cos(phi), y + rr * Math.sin(phi)]; };
  const grp = F.g(p), ol = outline(pt, 360);
  F.cellBody(grp, ol.d, t, { size: 1.6 * r, lw });
  nucleus(grp, t, [x + nuc[0] * r, y + nuc[1] * r], r * 0.56, { notch: nuc[2] ?? -40, depth: 0.22, squash: 0.12, turn: 30, k: 0.55, seed });
  const cell = { grp, x, y, r, edge: ol.edge };
  if (dL) lift(cell, dL);
  return cell;
}

// ------------------------------------------------------------------ I · the defenders
// su from the disc's centre; angles in screen degrees (0 east, 90 south)
//   dc      the dendritic cell: centre, body radius, arms (dendriticCell), nucleus [du, dv, notch]
//   foreign where on its body (deg) it holds the foreign peptide; self where it holds one of the body's own
//   aim     the way from the foreign bead to the T cell (deg); gap how far the T cell's lead receptor
//           stands off the bead (su); lean its lopsidedness toward it; offs its other receptors (deg
//           off the lead one), drawn smaller
//   b       the B cell: centre (su), its receptors (deg) and their size (su), all to open ground
const I = {
  desk: {
    dc: { at: [-0.27, 0.27], r: 0.19, seed: 4, nuc: [-0.1, 0.08, -30], arms: [[-56, 1.7, 9, 7], [-150, 1.5, 9, -6], [170, 3.0, 9, -6], [118, 3.1, 9, 7], [70, 3.0, 9, -6], [24, 2.8, 9, 8]] },
    foreign: -18, self: 47, aim: -40, gap: 0.06, lean: 0.07, offs: [128, 232],
    b: { at: [-0.37, -0.31], bcr: [-175, -128, -82, -36, 145], by: 0.088 },
  },
  phone: {
    dc: { at: [-0.27, 0.27], r: 0.19, seed: 4, nuc: [-0.1, 0.08, -30], arms: [[-56, 1.7, 9, 7], [-150, 1.5, 9, -6], [170, 3.0, 9, -6], [118, 3.1, 9, 7], [70, 3.0, 9, -6], [24, 2.8, 9, 8]] },
    foreign: -18, self: 47, aim: -40, gap: 0.06, lean: 0.07, offs: [128, 232],
    b: { at: [-0.37, -0.31], bcr: [-170, -116, -62, 145], by: 0.095 },
  },
};
function defenders(h) {
  const T = h.W < PHONE ? I.phone : I.desk, S = h.S;
  const rt = S(HERO.R.lymphocyte * TK), K = beads(h), lwT = HERO.line(rt);
  const D = T.dc, rd = S(D.r);
  const dc = dendriticCell(h.back, { x: h.cx + S(D.at[0]), y: h.cy + S(D.at[1]), r: rd, arms: D.arms, lw: HERO.line(rd * 1.6), nuc: D.nuc, seed: D.seed });
  const pinG = F.g(h.main);
  { const [x, y, nn] = dc.edge(T.self, 0.4); bead(pinG, K, x, y, nn, 'pep'); }
  const [px, py, nd] = dc.edge(T.foreign, 0.4);
  const m = bead(pinG, K, px, py, nd, 'hot');
  // the T cell up `aim` from the foreign bead, its lead receptor (the largest) turned to it and standing off it
  const cup = K.hr * PIN.cup, tLen = Math.max(3, rt * 0.28), tw = T.aim + 180, n = unit(T.aim);
  const Rt = lymR({ r: rt, pol: tw, lead: T.lean, seed: 2 });
  const off = K.hr + S(T.gap) + cup * 1.07 + tLen + Rt(tw) - 0.6;
  const C = [m.head[0] + n[0] * off, m.head[1] + n[1] * off];
  const t = lymphocyte(h.main, { x: C[0], y: C[1], r: rt, entity: 'cd8', lw: lwT, pol: tw, lead: T.lean, seed: 2, nuc: { off: 0.14, k: 0.6 } });
  for (const o of [0, ...T.offs]) {
    const [x, y, a] = t.edge(tw + o, -0.6);
    F.tcrPin(h.main, o ? { x, y, ang: a, len: tLen * 0.7, cup: cup * 0.56 } : { x, y, ang: tw, len: tLen, cup });
  }
  // the B cell, its receptors antibodies (Ys, arms out), none toward the dendritic cell
  const B = T.b, b = lymphocyte(h.main, { x: h.cx + S(B.at[0]), y: h.cy + S(B.at[1]), r: rt * 0.97, entity: 'bCell', lw: lwT, pol: -60, lead: 0.03, seed: 6, nuc: { off: 0.12, k: 0.58, notch: -150 } });
  for (const a of B.bcr) { const [x, y, nn] = b.edge(a, -0.4); F.bcrPin(h.main, { x, y, ang: nn, size: Math.max(5, S(B.by)) }); }
}

// ------------------------------------------------------------------ II · the enemy within
// su from the disc's centre (y down). The lining's feet are below the plate: the edge cuts it.
//   top        the body cells' free face; bot their feet; cells: [x0, x1] at the feet, [l, r] how far
//              each wall's top is pushed sideways, [dTop] how much lower its free face sits (pressed)
//   c          the cancer cell: its feet, its free face, how far its walls bow out over its neighbours
//              (bulge, at `shoulder` below the face, from `neck`), its corners, its nucleus [dx, dy]
//              from the face's middle and the nucleus's radius
//   d          its daughter: centre, size [w, h], turn (deg); drawn behind it and over the next cell,
//              which it pushes aside
//   cPins, dPins  their peptides: [t along the free face, role]; bodyPins: the body cells that hold one
//              of their own
const II = {
  desk: {
    top: -0.04, bot: 1.0,
    cells: [[-0.9, -0.63, -0.01, -0.03, 0], [-0.63, -0.36, -0.03, -0.1, 0.02], [0.1, 0.36, 0.2, 0.08, 0.12], [0.36, 0.63, 0.07, 0.03, 0.02], [0.63, 0.9, 0.03, 0.02, 0]],
    c: { x0: -0.35, x1: 0.09, top: -0.2, bulge: 0.04, shoulder: 0.14, neck: 0.42, corner: 0.5, bow: 0.05, nuc: [-0.07, 0.27], nr: 0.135 },
    d: { at: [0.255, -0.05], w: 0.32, h: 0.29, turn: 26 },
    cPins: [[0.06, 'pep'], [0.42, 'hot'], [0.84, 'pep']], dPins: [[0.26, 'hot'], [0.74, 'pep']],
    bodyPins: [1, 3], lift: [-0.04, 2.0],
  },
  phone: {
    top: -0.04, bot: 1.0,
    cells: [[-0.9, -0.63, -0.01, -0.03, 0], [-0.63, -0.36, -0.03, -0.1, 0.02], [0.1, 0.36, 0.2, 0.08, 0.12], [0.36, 0.63, 0.07, 0.03, 0.02], [0.63, 0.9, 0.03, 0.02, 0]],
    c: { x0: -0.35, x1: 0.09, top: -0.2, bulge: 0.04, shoulder: 0.14, neck: 0.42, corner: 0.5, bow: 0.05, nuc: [-0.07, 0.27], nr: 0.135 },
    d: { at: [0.255, -0.05], w: 0.32, h: 0.29, turn: 26 },
    cPins: [[0.06, 'pep'], [0.42, 'hot'], [0.84, 'pep']], dPins: [[0.26, 'hot'], [0.74, 'pep']],
    bodyPins: [1, 3], lift: [-0.04, 2.0],
  },
};
function enemy(h) {
  const T = h.W < PHONE ? II.phone : II.desk;
  const S = h.S, X = (u) => h.cx + S(u), Y = (v) => h.cy + S(v);
  const top = Y(T.top), bot = Y(T.bot), K = beads(h);
  const tH = F.tone('healthy', 'subject'), tC = F.tone('cancer', 'subject');
  const row = F.g(h.back), pinG = F.g(h.main), lw = HERO.line(S(0.14)), rr = S(0.05);
  // the body cells, a step deeper than the ground and with more colour, so none is the colour of the page
  const body = T.cells.map(([x0, x1, l, r, dt], i) => {
    const t0 = top + S(dt);
    const c = liningCell(row, { x0: X(x0), x1: X(x1), top: t0, bot, l: S(l), r: S(r), dome: S(0.016), rr, tone: tH, lw, nuc: { at: [0.5 + (i % 2 ? 0.08 : -0.06), S(i % 2 ? 0.26 : 0.21)], rx: S(0.05), ry: S(0.085) }, seed: i + 1 });
    lift(c, ...T.lift);
    return c;
  });
  for (const i of T.bodyPins) {
    const [x, y, nn] = body[i].face(0.5, 0.3);
    if (h.dist(x, y) > K.len + 2 * K.pr + 2) bead(pinG, K, x, y, nn, 'pep');
  }
  // the daughter, wedged at the cancer cell's shoulder and over the next cell (behind the cancer cell)
  const dd = T.d;
  const dau = softCell(h.back, { x: X(dd.at[0]), y: Y(dd.at[1]), a: S(dd.w) / 2, b: S(dd.h) / 2, turn: dd.turn, tone: tC, lw: HERO.line(S(dd.w) / 2), nr: S(0.08), nuc: [-0.1, 0.16], seed: 7 });
  // the cancer cell in the row: a lining cell grown past its place, its walls bowed out over its neighbours'
  const c = T.c;
  const cell = grownCell(h.back, { x0: X(c.x0), x1: X(c.x1), top: Y(c.top), bot, bulge: S(c.bulge), shoulder: S(c.shoulder), neck: S(c.neck), corner: c.corner, bow: S(c.bow ?? 0), dome: S(0.04), tone: tC, lw: HERO.line(S((c.x1 - c.x0) / 2)), nr: S(c.nr), nuc: [S(c.nuc[0]), S(c.nuc[1])] });
  for (const [t, role] of T.cPins) { const [x, y, nn] = cell.face(t, 0.3); bead(pinG, K, x, y, nn, role); }
  for (const [t, role] of T.dPins) { const [x, y, nn] = dau.face(t, 0.3); bead(pinG, K, x, y, nn, role); }
}

/**
 * liningCell: a body cell of a lining (an epithelium cut across) seen side-on: walls from its foot up
 * to a rounded, slightly domed free face, wall to wall with its neighbours, the walls bowed a little.
 *   x0, x1   its walls at the foot (px); top the free face, bot the foot
 *   l, r     how far each wall's top end is pushed sideways (px): a wall pressed over by a neighbour
 *   dome     how far the free face bows up (px); rr its corners' radius
 *   nuc      { at: [u, dy], rx, ry }: an upright oval nucleus, u across the cell, dy below the free face
 * → { grp, face(t, out) → [x, y, normalDeg] (a point on the free face, t from left to right) }
 */
function liningCell(p, { x0, x1, top, bot, l = 0, r = 0, dome = 2, rr = 5, tone, lw = 1.2, nuc, seed = 1 }) {
  const H = bot - top, wl = (y) => x0 + l * (bot - y) / H, wr = (y) => x1 + r * (bot - y) / H;
  const a = [wl(top), top], b = [wr(top), top], bow = (x1 - x0) * 0.06 * (seed % 2 ? 1 : -1);
  const mx = (a[0] + b[0]) / 2, my = top - 2 * dome, ym = top + H * 0.35;
  const d = `M${fx(x0)},${fx(bot)}Q${fx(wl(ym) - bow)},${fx(ym)} ${fx(wl(top + rr))},${fx(top + rr)}Q${fx(a[0])},${fx(a[1])} ${fx(a[0] + rr)},${fx(a[1])}`
    + `Q${fx(mx)},${fx(my)} ${fx(b[0] - rr)},${fx(b[1])}Q${fx(b[0])},${fx(b[1])} ${fx(wr(top + rr))},${fx(top + rr)}Q${fx(wr(ym) - bow)},${fx(ym)} ${fx(x1)},${fx(bot)}Z`;
  const cell = F.cellBody(p, d, tone, { size: Math.abs(x1 - x0) * 1.6, lw });
  if (nuc) {
    const ny = top + nuc.at[1], nx = wl(ny) + (wr(ny) - wl(ny)) * nuc.at[0], tilt = Math.atan2(l + r, 2 * H) / D2R;
    const R = (deg) => { const q = (deg - 90 - tilt) * D2R; return 1 / Math.hypot(Math.cos(q) / nuc.ry, Math.sin(q) / nuc.rx) * (1 + 0.04 * Math.sin(3 * deg * D2R + seed)); };
    F.solid(cell.grp, closedD(Array.from({ length: 60 }, (_, i) => radial(nx, ny, R)(i * 6))), { lit: F.mix(tone.lit, tone.nuc, 0.75), sh: F.mix(tone.sh, tone.nucSh, 0.75) }, { size: 2 * nuc.rx });
  }
  return { grp: cell.grp, face: quadFace([a[0] + rr, a[1]], [mx, my], [b[0] - rr, b[1]]) };
}

/**
 * grownCell: the cancer cell of a lining, side-on: a lining cell (its foot between its neighbours'
 * feet, its free face on top) grown past its place, its walls bowed out over its neighbours' and its
 * free face higher than theirs, its nucleus large and irregular. Drawn over them.
 *   x0, x1   its feet; top its free face, bot its foot; its walls rise to `neck` px below the free
 *            face, bowed out by `bow` (px) on the way, then swell by `bulge` (px) at `shoulder`
 *   dome     how far the free face bows up; corner its corners' rounding, a share of its half-width
 *   nuc      [dx, dy]: the nucleus (radius nr), px from the free face's middle
 * → { grp, face(t, out) → [x, y, normalDeg] (t from left to right along the free face) }
 */
function grownCell(p, { x0, x1, top, bot, bulge, shoulder, neck, dome, corner = 0.62, bow = 0, tone, lw = 1.2, nr = 6, nuc = [0, 0], seed = 3 }) {
  const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, f1 = hw + bulge, y1 = top + shoulder, yn = top + neck, sh = f1 * corner;
  const P = (x, y) => `${fx(x)},${fx(y)}`, k = (yn - y1) * 0.6;
  const ym = (bot + yn) / 2;
  const d = `M${P(x0, bot)}Q${P(x0 - bow, ym)} ${P(x0, yn)}C${P(x0, yn - k)} ${P(cx - f1, y1 + k)} ${P(cx - f1, y1)}`
    + `C${P(cx - f1, top + sh * 0.35)} ${P(cx - f1 + sh * 0.35, top)} ${P(cx - f1 + sh, top - dome * 0.4)}`
    + `Q${P(cx, top - dome * 1.6)} ${P(cx + f1 - sh, top - dome * 0.4)}`
    + `C${P(cx + f1 - sh * 0.35, top)} ${P(cx + f1, top + sh * 0.35)} ${P(cx + f1, y1)}`
    + `C${P(cx + f1, y1 + k)} ${P(x1, yn - k)} ${P(x1, yn)}Q${P(x1 + bow, ym)} ${P(x1, bot)}Z`;
  const cell = F.cellBody(p, d, tone, { size: 2 * f1, lw });
  nucleus(cell.grp, tone, [cx + nuc[0], top + nuc[1]], nr, { notch: -60 + seed * 20, depth: 0.3, squash: 0.14, turn: 80, k: 0.62, seed });
  return { grp: cell.grp, face: quadFace([cx - f1 + sh, top - dome * 0.4], [cx, top - dome * 1.6], [cx + f1 - sh, top - dome * 0.4]) };
}

/**
 * softCell: the daughter, pushed in at the cancer cell's shoulder: a rounded box (a superellipse, not an
 * egg), semi-axes a × b, turned `turn` deg, its nucleus off-centre. Its free face is its top.
 * → { grp, face(t, out) → [x, y, normalDeg] (t from left to right across its top) }
 */
function softCell(p, { x, y, a, b, n = 2.6, turn = 0, tone, lw = 1.2, nr = 4, nuc = [0, 0], seed = 1 }) {
  const ph = F.rng(seed * 17 + 3)() * 6.28;
  const R = (th) => { const q = th - turn * D2R; return Math.pow(Math.abs(Math.cos(q) / a) ** n + Math.abs(Math.sin(q) / b) ** n, -1 / n) * (1 + 0.03 * Math.sin(3 * th + ph)); };
  const cell = F.cellBody(p, F.blobD(x, y, R, { n: 96 }), tone, { size: 2 * Math.max(a, b), lw });
  const c = Math.cos(turn * D2R), s = Math.sin(turn * D2R), nx = x + nuc[0] * a * c - nuc[1] * b * s, ny = y + nuc[0] * a * s + nuc[1] * b * c;
  nucleus(cell.grp, tone, [nx, ny], nr, { notch: turn - 60, depth: 0.28, squash: 0.12, turn: turn + 20, k: 0.62, seed });
  const pt = (th) => [x + R(th) * Math.cos(th), y + R(th) * Math.sin(th)];
  const face = (t, out = 0) => {
    const th = (turn - 90 + (t - 0.5) * 90) * D2R, [px, py] = pt(th), [ax, ay] = pt(th - 0.01), [bx, by] = pt(th + 0.01);
    const nd = Math.atan2(-(bx - ax), by - ay) / D2R, [ux, uy] = unit(nd);
    return [px + ux * out, py + uy * out, nd];
  };
  return { grp: cell.grp, face };
}

/** a free face drawn as the quadratic p0 → p1 → p2: face(t, out) → [x, y, normalDeg], the point at t moved `out` px along the outward normal */
function quadFace(p0, p1, p2) {
  return (t, out = 0) => {
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const tx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), ty = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const nd = Math.atan2(-tx, ty) / D2R, [ux, uy] = unit(nd);
    return [x + ux * out, y + uy * out, nd];
  };
}

// ------------------------------------------------------------------ III · turning the tide
//   cancer   the dying cell: radius (su), the contact (deg) where the T cell docks, its blebs ([deg,
//            radius × r]), the two it has shed ([deg, distance × r, radius × r, whether a piece of its
//            nucleus is in it]) and its nuclear pieces ([du, dv, radius × r])
//   y        the drug: where on the T cell its arm holds (deg off the T cell's way to the contact), the
//            side its stem turns to, and its size (su)
//   bias     su: a nudge after the event is centred in the disc
const III = {
  desk: {
    cancer: { r: 0.245, contact: -16, seed: 5, blebs: [[-118, 0.2], [-172, 0.16], [128, 0.21], [42, 0.15]], shed: [[78, 1.42, 0.24, 1], [118, 1.42, 0.17, 0]], frags: [[-0.26, -0.16, 0.17], [0.12, -0.12, 0.14], [-0.12, 0.2, 0.13], [0.2, 0.22, 0.09]] },
    y: { at: 74, sg: -1, size: 0.12 }, bias: [0.02, 0.01],
  },
  phone: {
    cancer: { r: 0.245, contact: -16, seed: 5, blebs: [[-118, 0.2], [-172, 0.16], [128, 0.21], [42, 0.15]], shed: [[78, 1.42, 0.24, 1], [104, 1.42, 0.17, 0]], frags: [[-0.26, -0.16, 0.17], [0.12, -0.12, 0.14], [-0.12, 0.2, 0.13], [0.2, 0.22, 0.09]] },
    y: { at: 74, sg: -1, size: 0.13 }, bias: [0.04, 0.0],
  },
};
// a Y's geometry (marks.js yPin, in units of size / 7): the arm's length and its angle off the stem
const ARM = Math.hypot(5.5, 6), SPLAY = Math.atan2(5.5, 6) / D2R;
// the dying cell's tone: apoptotic recedes a step below the subject (cells.js), here halfway, so it keeps some plum
const dyingTone = () => { const s = F.tone('cancer', 'subject'), c = F.tone('cancer', 'context'), m = (k) => F.mix(c[k], s[k], 0.3); return { ...c, lit: m('lit'), sh: m('sh'), line: F.mix(c.line, s.line, 0.5) }; };
// condensed chromatin: the kit's ink, drawn toward the cell's plum so it reads as its broken nucleus, not as holes
const CHROM = { lit: F.mix(F.INK.cond, '#592861', 0.35), sh: F.mix(F.INK.condSh, '#592861', 0.25) };

/**
 * dyingCell: a cell dying by apoptosis (FIGURE-AUDIT §4 rule 6), drawn organically: shrunken, its
 * outline crumpled, blebs bulging from it, two pinched off and drifting (apoptotic bodies), its
 * nucleus condensed and broken into pieces. → { grp, edge }
 */
function dyingCell(p, { x, y, r, seed, blebs, shed, frags, lw }) {
  const t = dyingTone(), q = F.rng(seed * 7919 + 13), ph = [q() * 6.28, q() * 6.28, q() * 6.28];
  const dome = (deg) => blebs.reduce((s, [a, k]) => { const w = (k * 1.05) / D2R, u = angDiff(deg, a) / w; return s + (Math.abs(u) < 1 ? r * k * 1.25 * Math.sqrt(1 - u * u) : 0); }, 0);
  const R = (deg) => { const a = deg * D2R; return r * (1 + 0.05 * Math.sin(3 * a + ph[0]) + 0.035 * Math.sin(5 * a + ph[1]) + 0.025 * Math.sin(9 * a + ph[2])) + dome(deg); };
  const grp = F.g(p), ol = outline(radial(x, y, R), 360);
  for (const [a, dk, k, chrom] of shed) {
    const [bx, by] = F.polar(x, y, r * dk, a), br = r * k;
    const b = F.cellBody(grp, F.blobD(bx, by, (th) => br * (1 + 0.06 * Math.sin(3 * th + a))), t, { size: 2 * br, lw: Math.max(1, lw * 0.9) });
    if (chrom) F.solid(b.grp, F.circleD(bx - br * 0.28, by + br * 0.18, Math.max(1.4, br * 0.3)), CHROM, { size: br, e: 0.9 });
  }
  F.cellBody(grp, ol.d, t, { size: 2 * r, lw });
  for (const [du, dv, k] of frags) {
    const fr = Math.max(1.5, r * k), cx = x + du * r, cy = y + dv * r, w = q() * 6.28;
    F.solid(grp, F.blobD(cx, cy, (th) => fr * (1 + 0.12 * Math.sin(2 * th + w) + 0.06 * Math.sin(3 * th + w * 2))), CHROM, { size: 2 * fr, e: Math.max(0.8, fr * 0.3) });
  }
  return { grp, x, y, r, edge: ol.edge };
}

function tide(h) {
  const T = h.W < PHONE ? III.phone : III.desk;
  const S = h.S, rt = S(HERO.R.lymphocyte * TK), K = beads(h), lwT = HERO.line(rt);
  const Cn = T.cancer, rc = S(Cn.r);
  const cell = dyingCell(h.back, { x: h.cx, y: h.cy, r: rc, seed: Cn.seed, blebs: Cn.blebs, shed: Cn.shed, frags: Cn.frags, lw: HERO.line(rc) });
  const pinG = F.g(h.main);
  // the dock, nearly square on (FIGURE-AUDIT §6: a fit turned 45° reads as two diamonds): the pin is
  // turned 16° up, so the T cell sits upper right of the dying cell and the pair fills the disc
  const nd = Cn.contact, [mx, my] = cell.edge(nd, 0.4);
  const m = F.mhcPin(pinG, { x: mx, y: my, ang: nd, len: K.len, r: K.hr, role: 'hot', shape: 'square' });
  const tw = nd + 180, n = unit(nd), cup = K.hr * PIN.cup;
  // the ring round bead and cup, and the T cell's receptor stalk long enough that its membrane clears it
  const ringR = cup * 1.3, ringC = F.polar(m.head[0], m.head[1], K.hr * 0.45, nd), ringW = Math.max(1.2, rt * 0.075);
  const cupAt = K.hr - 0.6 + cup * 1.07;                               // from the bead's centre to the cup's base
  const tLen = Math.max(rt * 0.3, ringR + ringW + 1.6 - (cupAt - K.hr * 0.45));
  const Ro = { r: rt * 1.08, pol: tw, lead: 0.15, uropod: 0.08, wob: 0.025, seed: 2 };
  const C = F.polar(m.head[0], m.head[1], cupAt + tLen + lymR(Ro)(tw) - 0.6, nd);
  const t = lymphocyte(h.main, { x: C[0], y: C[1], lw: lwT, entity: 'cd8', ...Ro, nuc: { off: 0.3, k: 0.52 } });
  // granules massed at its front, facing the contact
  const gr = Math.max(1.6, rt * 0.1);
  for (const [d, a] of [[0.66, -34], [0.84, -9], [0.82, 17], [0.62, 40], [0.46, 3]]) { const [gx, gy] = F.polar(C[0], C[1], rt * d, tw + a); F.solid(t.grp, F.circleD(gx, gy, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) }); }
  { const [x, y] = t.edge(tw, -0.6); F.tcrPin(h.main, { x, y, ang: tw, len: tLen, cup }); }
  // the drug, one arm on the T cell's membrane (on its PD-1, too small to draw), its stem turned away
  const yS = Math.max(6.6, S(T.y.size));
  const [ex, ey, en] = t.edge(tw + T.y.at, 0);
  const Y = boundY([ex, ey], en, T.y.sg, yS);
  F.yPin(h.front, { x: Y.H[0], y: Y.H[1], ang: Y.ang, size: yS, variant: 'drug' });
  F.recognition(h.front, { x: ringC[0], y: ringC[1], r: ringR, line: 'cd8', lw: ringW, chip: false });
  // centre the event in the disc
  const bb = [h.back, h.main, h.front].map((gr2) => gr2.getBBox()).filter((b) => b.width);
  if (!bb.length) return;                       // not rendered: nothing to measure
  const x0 = Math.min(...bb.map((b) => b.x)), x1 = Math.max(...bb.map((b) => b.x + b.width));
  const y0 = Math.min(...bb.map((b) => b.y)), y1 = Math.max(...bb.map((b) => b.y + b.height));
  const dx = h.cx - (x0 + x1) / 2 + S(T.bias[0]), dy = h.cy - (y0 + y1) / 2 + S(T.bias[1]);
  for (const gr2 of [h.back, h.main, h.front]) gr2.setAttribute('transform', `translate(${fx(dx)} ${fx(dy)})`);
}

/**
 * Copied unchanged from ch08-hero.js (kit request: a shared pose for a drug Y bound by one arm).
 * a drug Y bound by one arm on the face of a pin whose tip is at `tip`, the pin pointing along `dir`:
 * the arm meets the face head on, and the stem turns off it to the side `sg` (±1).
 * → { H: the hinge, ang: the stem's way }
 */
function boundY(tip, dir, sg, size) {
  const s = size / 7, out = 2.3 * s + ARM * s;          // the arm's round end touches the face
  return { H: F.polar(tip[0], tip[1], out, dir), ang: dir + sg * SPLAY };
}

const VARIANTS = { defenders, enemy, tide };
