// Focus kit · small signs at cell scale: surface pins that repeat the molecular fit, signals, the
// killer T cell's payload, cytokines and collagen. ang is the outward direction in screen degrees
// (0 east, 90 south), as cells' edge() returns it.
import { el, g, fx, D2R, circleD, rrect, polar, polyD } from './svg.js';
import { INK, ROLE, roleOf, ramp, mix, tone, emphOpacity } from './tokens.js';
import { solid, dot } from './glyphs.js';

/** MHC pin: a self-line stalk topped by its peptide bead (role 'pep' self, 'hot' recognized).
 *  shape 'circle' | 'square': with 'square' a peptide that is not the cell's own (any role but 'pep')
 *  is a square standing on the stalk, 0.82 r to a side's middle; a self peptide stays a round bead */
export function mhcPin(p, { x, y, ang, len = 6, r = 3, role = 'pep', shape = 'circle' }) {
  const grp = g(p);
  const [x2, y2] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2, y2, stroke: ROLE.self.line, 'stroke-width': Math.max(1.2, r * 0.42) }, grp);
  const [bx, by] = polar(x, y, len + r - 0.6, ang);
  if (shape === 'square' && role !== 'pep') solid(grp, polyD([45, 135, 225, 315].map((a) => polar(bx, by, r * 0.82 * Math.SQRT2, ang + a)), true), role, { size: 1.64 * r, e: Math.min(0.22 * 1.64 * r, Math.max(1.4, 1.64 * r * 0.085)) });
  else dot(grp, bx, by, r, role);
  return { grp, tip: polar(x, y, len + 2 * r, ang), head: [bx, by] };
}

/** receptor pin: an ink stalk topped by an ochre cup opening outward (a T-cell receptor at cell scale) */
export function tcrPin(p, { x, y, ang, len = 11, cup = 4.2 }) {
  const grp = g(p);
  const [x2, y2] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2, y2, stroke: ROLE.ink.lit, 'stroke-width': Math.max(1.4, cup * 0.42) }, grp);
  const [a1, b1] = polar(x2, y2, cup, ang - 90), [a2, b2] = polar(x2, y2, cup, ang + 90);
  const [c1, d1] = polar(a1, b1, cup * 1.07, ang), [c2, d2] = polar(a2, b2, cup * 1.07, ang);
  el('path', { d: polyD([[c1, d1], [a1, b1], [a2, b2], [c2, d2]]), fill: 'none', stroke: ROLE.gold.lit, 'stroke-width': Math.max(1.8, cup * 0.57), 'stroke-linejoin': 'round' }, grp);
  return { grp, tip: polar(x, y, len + cup, ang) };
}

/**
 * PD-L1 pin, drawn by its architecture: a short carmine stalk and two stacked domains (IgC by the
 * membrane, IgV outside). Its head is a two-block stack, never a round bead, so it never reads as an
 * MHC class I pin. → { grp, tip, head } (head: the outer block's centre)
 */
export function pdl1Pin(p, { x, y, ang, len = 7, r = 2.9 }) {
  return stackPin(p, { x, y, ang, len, r, fill: ROLE.brake.lit, line: ROLE.pdl1.line });
}
/** B7 (CD80 / CD86) pin: the same two-domain stack as PD-L1 (both are B7-family proteins), in pale mint */
export function b7Pin(p, { x, y, ang, len = 7, r = 2.9 }) {
  return stackPin(p, { x, y, ang, len, r, fill: ROLE.b7.lit, line: ROLE.b7.line });
}
function stackPin(p, { x, y, ang, len, r, fill, line }) {
  const grp = g(p);
  const st = len * 0.36, dh = r * 1.3, dw = r * 1.85, gap = r * 0.18;
  const [sx, sy] = polar(x, y, st + 0.4, ang);
  el('line', { x1: x, y1: y, x2: sx, y2: sy, stroke: line, 'stroke-width': 1.6 }, grp);
  let head = null;
  for (const k of [0, 1]) {
    const [cx, cy] = polar(x, y, st + dh / 2 + k * (dh + gap), ang);
    el('path', { d: rrect(cx, cy, dh, dw, Math.min(dh, dw) * 0.42), fill, stroke: line, 'stroke-width': 0.8, transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})` }, grp);
    head = [cx, cy];
  }
  return { grp, tip: polar(x, y, st + 2 * dh + gap, ang), head };
}

/** stress-ligand pin (MICA / MICB, what a stressed cell raises for NK cells): a stalk topped by a flat,
 *  empty platform (an MHC-like groove with no peptide), in pale gold */
export function stressPin(p, { x, y, ang, len = 6, r = 3 }) {
  const grp = g(p);
  const [x2, y2] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2, y2, stroke: ROLE.self.line, 'stroke-width': Math.max(1.2, r * 0.42) }, grp);
  const [cx, cy] = polar(x, y, len + r * 0.45, ang);
  el('path', { d: rrect(cx, cy, r * 0.95, r * 2.9, r * 0.32), fill: ROLE.alarm.lit, stroke: ROLE.alarm.line, 'stroke-width': 0.9, transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})` }, grp);
  return { grp, tip: polar(x, y, len + r, ang), head: [cx, cy] };
}

/** B-cell receptor pin: an antibody anchored by its stem, arms opening outward (sand cased in umber) */
export function bcrPin(p, { x, y, ang, size = 6 }) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang - 90)})` });
  const s = size / 6;
  const d = `M0,0V${fx(3.4 * s)}M0,${fx(3.4 * s)}L${fx(-3.2 * s)},${fx(7 * s)}M0,${fx(3.4 * s)}L${fx(3.2 * s)},${fx(7 * s)}`;
  el('path', { d, fill: 'none', stroke: ROLE.ab.line, 'stroke-width': 3.6 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: ROLE.ab.lit, 'stroke-width': 1.7 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return { grp, tip: polar(x, y, size * 1.2, ang) };
}

/** CAR pin: a grey hinge topped by an scFv (the antibody's two variable domains side by side: sand, ink outline).
 *  A CAR is a receptor, not a drug antibody, so it carries no drug sign */
export function carPin(p, { x, y, ang, size = 7 }) {
  const grp = g(p);
  const st = size * 0.55, h = size * 0.5, w = size * 0.34;
  const [sx, sy] = polar(x, y, st, ang);
  el('line', { x1: x, y1: y, x2: sx, y2: sy, stroke: ROLE.linker.line, 'stroke-width': Math.max(1.3, size * 0.2) }, grp);
  for (const [side, role] of [[-1, 'drug'], [1, 'drugL']]) {
    const [cx, cy] = polar(...polar(x, y, st + h / 2, ang), (w / 2 + 0.3) * side, ang + 90);
    el('path', { d: rrect(cx, cy, h, w, w * 0.42), fill: ROLE[role].lit, stroke: INK.type, 'stroke-width': 0.9, transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})` }, grp);
  }
  return { grp, tip: polar(x, y, st + h, ang) };
}

/** surface antigen pin (a CAR, antibody or engager target such as CD19 or HER2): a stalk with a lavender
 *  head whose shape is its identity. shape: any of shapeD()'s */
export function antigenPin(p, { x, y, ang, len = 6, r = 3.2, shape = 'circle' }) {
  const grp = g(p);
  const [x2, y2] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2, y2, stroke: ROLE.antigen.line, 'stroke-width': Math.max(1.2, r * 0.38) }, grp);
  const [cx, cy] = polar(x, y, len + r * 0.9, ang);
  el('path', { d: shapeD(shape, cx, cy, r, ang), fill: ROLE.antigen.lit, stroke: ROLE.antigen.line, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, grp);
  return { grp, tip: polar(x, y, len + 2 * r, ang), head: [cx, cy] };
}
/** a head shape centred on (x, y), its point (diamond, triangle, star, pentagon) facing ang:
 *  'circle' | 'square' | 'diamond' | 'triangle' | 'star' (five points) | 'pentagon'. The six are also
 *  the clone keys (a receptor and the peptide it fits share one shape) */
export function shapeD(shape, x, y, r, ang = -90) {
  if (shape === 'circle') return circleD(x, y, r);
  if (shape === 'square') return polyD([45, 135, 225, 315].map((a) => polar(x, y, r * 1.18, ang + a)), true);
  if (shape === 'diamond') return polyD([0, 90, 180, 270].map((a) => polar(x, y, r * 1.22, ang + a)), true);
  if (shape === 'triangle') return polyD([0, 120, 240].map((a) => polar(x, y, r * 1.3, ang + a)), true);
  if (shape === 'star') return polyD(Array.from({ length: 10 }, (_, i) => polar(x, y, r * (i % 2 ? 0.66 : 1.45), ang + i * 36)), true);
  if (shape === 'pentagon') return polyD([0, 72, 144, 216, 288].map((a) => polar(x, y, r * 1.2, ang + a)), true);
  throw new Error(`focus: no antigen shape "${shape}"`);
}

/** clone key (rule 13): a receptor's key in gold, the antigen it fits in its own role ('hot', 'virus');
 *  the same shape on both means they fit. A triangle points down by default, the rest up. → group */
export function cloneKey(p, { x, y, r, shape, role = 'gold', ang = shape === 'triangle' ? 90 : -90 }) {
  return solid(p, shapeD(shape, x, y, r, ang), role, { size: 2 * r, line: true }).grp;
}

/** PD-1 pin: an ink stalk with a square head (on a T cell); capped: a drug Y sits on it */
export function pd1Pin(p, { x, y, ang, len = 6, r = 2.6 }) {
  const grp = g(p);
  const [x2, y2] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2, y2, stroke: ROLE.ink.lit, 'stroke-width': 1.6 }, grp);
  el('path', { d: rrect(x2, y2, 2 * r, 2 * r, r * 0.5), fill: ROLE.ink.lit, transform: `rotate(${fx(ang)} ${fx(x2)} ${fx(y2)})` }, grp);
  return { grp, tip: polar(x, y, len + r, ang), head: [x2, y2] };
}

/**
 * The drug sign (docs/aggregate/FIGURE-AUDIT.md §4 rule 9): a drug antibody's hinge is drawn dark, in
 * the deep umber of its label (ROLE.knot), flat. The hinge is the fork of strands that joins the arms
 * to the stem, so the sign is part of the molecule and the fork stays open; the domains keep their
 * tones, free for what a figure shows there (mouse-derived parts, the two arms of a bispecific).
 *   at molecular scale   the hinge strands, KNOT.strand(s) wide (igg, adc); on a format with no hinge,
 *                        the linker (engager)
 *   at cell scale        a Y is too small to show a hinge, so its whole stem is drawn dark (yPin); an
 *                        engagerBridge's linker, KNOT.link(h) wide
 * A natural antibody's hinge is pale and thin. For a drug antibody drawn any other way, drugHinge()
 * draws the strands.
 */
export const KNOT = Object.freeze({
  /** width of the dark hinge strands at s px per nm (the pale strands of a natural antibody are 0.3 s) */
  strand: (s) => Math.min(7, Math.max(2, 0.5 * s)),
  /** width of an engagerBridge's dark linker, its blocks h thick */
  link: (h) => Math.max(2.4, 0.4 * h),
  /** radius of drugKnot()'s node, where a bespoke form has no strand to darken: never wider than the
   *  sign's own line (at molecular scale, on a Y of that size, on a bridge h thick) */
  mol: (s) => Math.min(5, Math.max(2, 0.45 * s)),
  pin: (size) => Math.min(3, Math.max(1.4, 0.21 * size)),
  bridge: (h) => Math.max(1.6, 0.3 * h),
});
/**
 * The dark hinge of a drug antibody drawn outside igg(): strands from the hinge point `from` to each
 * point of `tos` (where a heavy chain's first domain begins), w px wide (KNOT.strand(s)), round-ended.
 * Draw it under the domains. → the group (class fk-knot)
 */
export function drugHinge(p, from, tos, { w = 4 } = {}) {
  const grp = g(p, { class: 'fk-knot' });
  for (const t of tos) el('line', { x1: from[0], y1: from[1], x2: t[0], y2: t[1], stroke: ROLE.knot.lit, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** A round node in the sign's tone, for a bespoke drug form with no strand to darken (a point where
 *  linkers meet). Keep it small: r from KNOT.mol(s), KNOT.pin(size) or KNOT.bridge(h). Where the form
 *  has a hinge, draw drugHinge() instead. → the circle (class fk-knot) */
export function drugKnot(p, { x, y, r }) {
  return el('circle', { cx: x, cy: y, r, fill: ROLE.knot.lit, class: 'fk-knot' }, p);
}

/**
 * Y: an antibody at cell scale. (x, y) is its hinge: the two arms (what binds) reach back toward the
 * cell by 6/7 of size, the stem (Fc) points out along ang. Place the hinge at edge(deg, len + size).
 * variant 'drug' (sand cased in ink, its stem drawn dark, the drug sign: the medicine) | 'antibody'
 * (cased in umber, the stem sand like the arms).
 * tip: [x, y] places it bound by one arm instead: that arm's end stands on the point and the arm
 * points out along ang (the target's outward normal there), so the Y leans, its other arm free and its
 * stem 42.5° off the normal; arm 1 (default) is the arm on the left as the stem points up, 2 the other.
 * → { grp, knot, at } (knot: the dark stem, null on a natural antibody; at: { hinge, stem, tip }, the
 *   hinge, the middle of the stem and its end, for a leader; bound by one arm, also at.arm, its end)
 */
export function yPin(p, { x, y, ang, size = 7, variant = 'drug', tip = null, arm = 1 }) {
  const drug = variant === 'drug', R = roleOf(drug ? 'drug' : 'ab');
  const s = size / 7, bound = tip;
  if (tip) {
    [x, y] = polar(tip[0], tip[1], Math.hypot(5.5, 6) * s, ang);
    ang += (arm === 2 ? 1 : -1) * (Math.atan2(5.5, 6) / D2R);
  }
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang + 90)})` });
  const d = `M0,${fx(-7 * s)}V0M0,0L${fx(-5.5 * s)},${fx(6 * s)}M0,0L${fx(5.5 * s)},${fx(6 * s)}`;
  el('path', { d, fill: 'none', stroke: R.line, 'stroke-width': 4.6 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: R.lit, 'stroke-width': 2.4 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  const knot = drug ? el('path', { d: `M0,${fx(-7 * s)}V0`, fill: 'none', stroke: ROLE.knot.lit, 'stroke-width': 2.4 * s, 'stroke-linecap': 'round', class: 'fk-knot' }, grp) : null;
  return { grp, knot, at: { hinge: [x, y], stem: polar(x, y, 3.5 * s, ang), tip: polar(x, y, 7 * s, ang), ...(bound ? { arm: bound } : {}) } };
}

/**
 * T-cell engager at cell scale (the bispecific antibody that bridges a T cell to a target's surface
 * protein): two scFv blocks (drug sand, ink outline) from (x1, y1) on the T cell's membrane to (x2, y2)
 * on the target's, on a short linker drawn dark: an engager has no hinge, so its linker carries the drug
 * sign. h: the blocks' thickness. molecules.js engager() is the same molecule at molecular scale.
 */
export function engagerBridge(p, { x1, y1, x2, y2, h = 7 }) {
  const grp = g(p, { class: 'fk-engager' });
  const ang = Math.atan2(y2 - y1, x2 - x1) / D2R;
  const L = Math.hypot(x2 - x1, y2 - y1), bw = L * 0.4;
  el('line', { x1, y1, x2, y2, stroke: ROLE.knot.lit, 'stroke-width': KNOT.link(h), class: 'fk-knot' }, grp);
  for (const [t, role] of [[0.22, 'drug'], [0.78, 'drugL']]) {
    const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
    el('path', { d: rrect(cx, cy, bw, h, h * 0.42), fill: ROLE[role].lit, stroke: INK.type, 'stroke-width': 1.1, transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})` }, grp);
  }
  return grp;
}

// ------------------------------------------------------------------ exhaustion (chapter 5's vocabulary)
// The marks of an exhausted killer T cell's family, drawn on the cell they describe. (x, y) for TOX and
// TCF1 is the nucleus centre (a cell's at.nucleus, or a dividing cell's at.halves[i].nuc) and r the
// cell's radius (a daughter's half-width), so they scale with the cell.
/** TOX, the factor that commits a T cell to the exhausted family: three small paper squares on the
 *  chromatin (light, so they read on the killer's dark nucleus) */
export function toxMark(p, { x, y, r }) {
  const grp = g(p);
  const h = Math.max(3.2, r * 0.17);
  for (const [u, v] of [[-0.3, -0.2], [0.1, -0.34], [-0.06, 0.12]]) el('path', { d: rrect(x + u * r, y + v * r, h, h, h * 0.2), fill: INK.paper }, grp);
  return grp;
}
/** TCF1, kept by the stem-like reserve: one larger paper diamond on the chromatin, outlined */
export function tcf1Mark(p, { x, y, r }) {
  const grp = g(p);
  el('path', { d: shapeD('diamond', x + 0.3 * r, y + 0.26 * r, Math.max(3.8, r * 0.21)), fill: INK.paper, stroke: INK.type, 'stroke-width': 0.9 }, grp);
  return grp;
}
/** the padlock, "terminal (TCF1 lost)": a shackle and a body, beside the cell (out of its membrane);
 *  (x, y) is the body's centre, k its size (about 0.27 of the cell's radius) */
export function lockMark(p, { x, y, k = 5.5 }) {
  const grp = g(p);
  el('path', { d: `M${fx(x - k * 0.52)},${fx(y - k * 0.2)}V${fx(y - k * 0.75)}A${fx(k * 0.52)},${fx(k * 0.52)} 0 0 1 ${fx(x + k * 0.52)},${fx(y - k * 0.75)}V${fx(y - k * 0.2)}`, fill: 'none', stroke: INK.type2, 'stroke-width': Math.max(1.4, k * 0.26) }, grp);
  solid(grp, rrect(x, y + k * 0.32, k * 1.7, k * 1.25, k * 0.22), { lit: mix(INK.type2, INK.plate, 0.25), sh: INK.type2, line: INK.type }, { size: k * 1.7, e: Math.max(0.8, k * 0.16), line: true, lw: 0.9 });
  el('circle', { cx: x, cy: y + k * 0.28, r: Math.max(0.9, k * 0.16), fill: INK.plate }, grp);
  return grp;
}

// ------------------------------------------------------------------ verdicts
/**
 * A verdict as a path (FIGURE-AUDIT §4 rule 10: never a glyph from a font): kind 'yes' (✓), 'partial'
 * (≈) or 'no' (✕), centred on (x, y), s px across. color: default ink ('no' in type-3, so a column of
 * them reads at a glance); w: the stroke. A function table's cells, or the sign inside a verdict disc.
 */
export function verdictMark(p, { x, y, kind = 'yes', s = 10, color = null, w = 1.8 }) {
  const col = color || (kind === 'no' ? INK.type3 : INK.type);
  const a = { fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (kind === 'yes') return el('path', { ...a, d: `M${fx(x - s * 0.45)},${fx(y + s * 0.02)}L${fx(x - s * 0.12)},${fx(y + s * 0.36)}L${fx(x + s * 0.5)},${fx(y - s * 0.42)}` }, p);
  if (kind === 'no') return el('path', { ...a, d: `M${fx(x - s * 0.36)},${fx(y - s * 0.36)}L${fx(x + s * 0.36)},${fx(y + s * 0.36)}M${fx(x + s * 0.36)},${fx(y - s * 0.36)}L${fx(x - s * 0.36)},${fx(y + s * 0.36)}` }, p);
  const wave = (dy) => `M${fx(x - s * 0.48)},${fx(y + dy)}C${fx(x - s * 0.22)},${fx(y + dy - s * 0.3)} ${fx(x + s * 0.0)},${fx(y + dy + s * 0.12)} ${fx(x + s * 0.02)},${fx(y + dy)}S${fx(x + s * 0.3)},${fx(y + dy - s * 0.26)} ${fx(x + s * 0.48)},${fx(y + dy - s * 0.04)}`;
  return el('path', { ...a, 'stroke-width': w * (1.6 / 1.8), d: wave(-s * 0.18) + wave(s * 0.2) }, p);
}

// ------------------------------------------------------------------ signals
/**
 * a signal chip. sign +1: recognition or co-stimulation (viridian '+'); -1: a brake (carmine '-');
 * 0: unsigned, a molecule that is engaged but sends neither (CTLA-4 holding B7), in `color` (default
 * the T cell's ink) with no sign drawn.
 *   state 'on'      a filled disc: the signal is sent
 *         'silent'  a hollow ring with its sign, in the signal's colour: engaged but sending nothing
 *                   (PD-1 bound to PD-L1 when there is no recognition signal to hold back)
 *         'off'     an empty dashed ring: no signal (blocked, or nothing bound)
 *   on: true | false is the older form of 'on' | 'off'.
 *   emph 'subject' (default) | 'context' | 'faint', or opacity: the value rule as opacity (EMPH), as on
 *   a molecule, for a chip that belongs to the context of a state
 */
export function chip(p, { x, y, r = 11, sign = 1, on = true, state = null, color = null, emph = null, opacity = null }) {
  const st = state || (on ? 'on' : 'off');
  const o = emphOpacity(emph, opacity);
  const grp = g(p, o != null && o < 1 ? { opacity: o } : {});
  const col = color || (sign > 0 ? ROLE.go.lit : sign < 0 ? ROLE.brake.lit : ROLE.ink.lit);
  const a = r * 0.5, w = Math.max(1.6, r * 0.22);
  if (st === 'off') {
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: INK.lead, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, grp);
    return grp;
  }
  const ink = st === 'on' ? INK.white : col;
  if (st === 'on') el('circle', { cx: x, cy: y, r, fill: col }, grp);
  else el('circle', { cx: x, cy: y, r: r - w / 2, fill: INK.paper, stroke: col, 'stroke-width': w }, grp);
  if (sign) el('line', { x1: x - a, y1: y, x2: x + a, y2: y, stroke: ink, 'stroke-width': w }, grp);
  if (sign > 0) el('line', { x1: x, y1: y - a, x2: x, y2: y + a, stroke: ink, 'stroke-width': w }, grp);
  return grp;
}

/**
 * The recognition ring (docs/aggregate/FIGURE-AUDIT.md §4 rule 5): a hairline ring in the recognizing
 * cell's line colour round a recognition contact, with the activating "+" chip beside it. Only
 * recognition pairs (TCR–MHC, CAR–antigen) get it.
 *   (x, y)  the contact (the peptide's head, say); r the ring's radius
 *   line    the recognizing cell's entity ('cd8', 'cd4', 'nk', ...: its tone's line) or a colour
 *   chip    true, or false to leave the chip out (a hero thumbnail); chipR its radius (default
 *           max(6, 0.8 r)); ang where it sits round the ring (screen degrees; default -45, upper right)
 * → { grp, ring, chip, place(ang) }: chip is the chip's group (null without one); place(ang) moves it
 *   round the ring without a redraw (a contact that moves, a chip that keeps clear of the cells).
 */
export function recognition(p, { x, y, r = 8, line = 'cd8', lw = 1.5, chip: withChip = true, chipR = null, ang = -45, gap = 4 }) {
  const grp = g(p, { class: 'fk-recognition' });
  const col = line[0] === '#' ? line : tone(line).line;
  const ring = el('circle', { cx: x, cy: y, r, fill: 'none', stroke: col, 'stroke-width': lw }, grp);
  if (!withChip) return { grp, ring, chip: null, place() {} };
  const cr = chipR ?? Math.max(6, r * 0.8);
  const chipG = g(grp);
  chip(chipG, { x: 0, y: 0, r: cr, sign: 1, state: 'on' });
  const place = (a) => {
    const [cx, cy] = polar(x, y, r + cr + gap, a);
    chipG.setAttribute('transform', `translate(${fx(cx)} ${fx(cy)})`);
  };
  place(ang);
  return { grp, ring, chip: chipG, place };
}

/** an arrow along pts (px) with an open or solid head; color defaults to the leader ink */
export function arrow(p, pts, { color = INK.lead, w = 1, head = 6, solidHead = false } = {}) {
  const grp = g(p);
  el('path', { d: polyD(pts), fill: 'none', stroke: color, 'stroke-width': w }, grp);
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
  const l = polar(b[0], b[1], head, ang + 150), r = polar(b[0], b[1], head, ang - 150);
  el('path', { d: polyD(solidHead ? [l, b, r] : [l, b, r], solidHead), fill: solidHead ? color : 'none', stroke: color, 'stroke-width': w }, grp);
  return grp;
}

// ------------------------------------------------------------------ the killer T cell's payload
/**
 * lytic granule: a payload-green sphere. docked: fused with the membrane at (x, y), drawn as a dome
 * inside the T cell whose open side faces the cleft (dir: the side the cleft is on, +1 below).
 */
export function granule(p, { x, y, r = 12, docked = false, dir = 1 }) {
  if (!docked) return solid(p, circleD(x, y, r), 'pay', { size: 2 * r }).grp;
  const d = `M${fx(x - r)},${fx(y)}A${fx(r)},${fx(r)} 0 0 ${dir > 0 ? 1 : 0} ${fx(x + r)},${fx(y)}Z`;
  return solid(p, d, 'pay', { size: r, e: Math.max(1.4, r * 0.12) }).grp;
}
/** perforin: a rod (a pore is a gap in a membrane lined by these) */
export function perforin(p, { x, y, ang = 0, s = 1 }) {
  return solid(p, rrect(x, y, 3.6 * s, 11 * s, 1.8 * s), 'pay', { size: 4 * s, e: 1, rot: ang, attrs: ang ? { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` } : {} }).grp;
}
/** granzyme: a diamond */
export function granzyme(p, { x, y, s = 1 }) {
  const a = 5 * s;
  return solid(p, `M${fx(x)},${fx(y - a)}L${fx(x + a)},${fx(y)}L${fx(x)},${fx(y + a)}L${fx(x - a)},${fx(y)}Z`, 'pay', { size: 2 * a, e: 1.2 }).grp;
}
/** perforin rods and granzyme diamonds crossing the cleft from (x, y), going dir (+1 down) */
export function payload(p, { x, y, s = 1, dir = 1 }) {
  const grp = g(p);
  const pts = [[-10, 0, 'rod', 20], [6, 14, 'dia'], [-4, 32, 'dia'], [10, 46, 'rod', -15], [-8, 62, 'dia'], [4, 80, 'rod', 10]];
  for (const [dx, dy, k, a] of pts) {
    const cx = x + dx * s, cy = y + dir * dy * s;
    if (k === 'rod') perforin(grp, { x: cx, y: cy, ang: a, s }); else granzyme(grp, { x: cx, y: cy, s });
  }
  return grp;
}

// ------------------------------------------------------------------ cytokines and matrix
/** interferon-gamma: a dimer of two small spheres (the T cell's tint) */
export function ifng(p, { x, y, r = 5 }) {
  const grp = g(p);
  solid(grp, circleD(x - r * 0.8, y, r), 'tint', { size: 2 * r, e: 1.4 });
  solid(grp, circleD(x + r * 0.8, y, r), 'tint', { size: 2 * r, e: 1.4 });
  return grp;
}
/** type I interferon (IFN-α/β, the antiviral alarm): a small four-helix bundle seen as a rounded rhombus
 *  in its sender's line (FIGURE-AUDIT §4 rule 12), its own sign: not a dot (a cytokine) and not a dimer
 *  (IFN-γ). from: the sending cell's entity ('healthy', the infected body cell; 'dc', ...) */
export function ifn1(p, { x, y, r = 5, ang = 20, from = 'healthy' }) {
  const t = tone(from, 'subject');
  const a = ang * D2R;
  const pts = [[0, -r], [r * 0.85, 0], [0, r], [-r * 0.85, 0]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
  return solid(p, polyD(pts, true), { lit: mix(t.line, t.lit, 0.35), sh: t.line }, { size: 2 * r, e: Math.max(0.9, r * 0.25) }).grp;
}
/** TGF-beta: a pair of small diamonds (olive, from the suppressive palette) */
export function tgfb(p, { x, y, a = 3.2, color = '#4a4d05' }) {
  const grp = g(p);
  for (const dx of [-a, a]) el('rect', { x: x + dx - a * 0.94, y: y - a * 0.94, width: a * 1.88, height: a * 1.88, fill: color, transform: `rotate(45 ${fx(x + dx)} ${fx(y)})` }, grp);
  return grp;
}
/**
 * collagen: n wavy fibres along the segment (x0, y0) → (x1, y1), spaced `gap` px apart across it.
 * dense: the barrier of an excluded tumour (darker, thicker fibres).
 */
export function collagen(p, { x0, y0, x1, y1, n = 6, gap = 10, amp = 3.2, wave = 13, dense = false, color = null }) {
  const grp = g(p);
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
  const c = color || (dense ? '#6f6055' : '#b3a598');
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * gap, pts = [];
    for (let t = 0; t <= L; t += 4) { const w = amp * Math.sin(t / wave + i * 0.9); pts.push([x0 + ux * t + nx * (off + w), y0 + uy * t + ny * (off + w)]); }
    el('path', { d: polyD(pts), fill: 'none', stroke: c, 'stroke-width': dense ? 3 : 1.6, 'stroke-linecap': 'round', opacity: dense ? 1 : 0.85 }, grp);
  }
  return grp;
}

// ------------------------------------------------------------------ the tumour's suppressive molecules
/** lactic acid, which cancer cells release: small plum dots (n of them, clustered round (x, y)) */
export function lactate(p, { x, y, r = 3.4, n = 1 }) {
  const grp = g(p);
  const at = n === 1 ? [[0, 0]] : [[-7, 3], [4, -5], [6, 6], [-3, -8], [9, -1]].slice(0, n).map(([u, v]) => [u * r / 3.4, v * r / 3.4]);
  for (const [u, v] of at) dot(grp, x + u, y + v, r, 'plum');
  return grp;
}
/** adenosine, which slows T cells down: a small dark triangle */
export function adenosine(p, { x, y, a = 4.4 }) {
  return el('path', { d: polyD([[x, y - a], [x + a * 0.9, y + a * 0.6], [x - a * 0.9, y + a * 0.6]], true), fill: INK.cond }, p);
}
/**
 * low oxygen (hypoxia): a regular stipple of fine dots over the region far from the blood supply, a
 * flat screen tone that marks a condition of the place. Regular, so it never reads as molecules (the
 * scattered lactate dots and adenosine triangles drawn in the same region), and without an outline,
 * so it never reads as the off chip's dashed ring.
 * Pass pts (a closed polygon) or x, y, r for a disc (a key icon). compact: the phone layout's finer
 * pitch. pitch, dot: the grid spacing and dot radius (px), to override.
 * → the stipple's group (class fk-ground, data-fk-ground: ground, for the label audit)
 */
export function lowOxygen(p, { pts = null, x = 0, y = 0, r = 13, compact = false, pitch = null, dot: dr = null, color = INK.type3 } = {}) {
  const icon = !pts;
  const P = pitch ?? (icon ? Math.max(3.6, r / 3.2) : compact ? 6 : 9);
  const R = dr ?? (icon ? Math.max(0.75, P * 0.22) : compact ? 0.8 : 1.15);
  const poly = pts || null;
  const inside = poly
    ? (px, py) => {   // even-odd ray test
      let c = false;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
        const [xa, ya] = poly[a], [xb, yb] = poly[b];
        if ((ya > py) !== (yb > py) && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) c = !c;
      }
      return c;
    }
    : (px, py) => Math.hypot(px - x, py - y) <= r - R;
  const xs = poly ? poly.map((q) => q[0]) : [x - r, x + r], ys = poly ? poly.map((q) => q[1]) : [y - r, y + r];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // a hex grid (rows offset by half a pitch), anchored on the region's centre so it sits symmetrically
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rowH = P * 0.866;
  let d = '';
  for (let k = Math.floor((y0 - cy) / rowH); cy + k * rowH <= y1; k++) {
    const py = cy + k * rowH, off = (k & 1) ? P / 2 : 0;
    for (let m = Math.floor((x0 - cx - off) / P); cx + off + m * P <= x1; m++) {
      const px = cx + off + m * P;
      if (inside(px, py)) d += circleD(px, py, R);
    }
  }
  const grp = g(p, { class: 'fk-ground fk-lowo2', 'data-fk-ground': '' });
  if (d) el('path', { d, fill: color }, grp);
  return grp;
}

// ------------------------------------------------------------------ messengers and alarms
/**
 * cytokine: a small signalling protein, a faceted dot in its sender's colour.
 * from: the sending cell's entity ('cd4', 'm1', 'dc', ...) or a hex.
 */
export function cytokine(p, { x, y, r = 3, from = 'cd4' }) {
  const base = from[0] === '#' ? from : ramp(from).mid;
  return dot(p, x, y, r, { lit: base, sh: mix(base, INK.type, 0.3) });
}
/** danger signal (a DAMP, released by cells that die messily): a four-point star in pale gold */
export function danger(p, { x, y, r = 6, rot = 0 }) {
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push(polar(x, y, i % 2 ? r * 0.36 : r, rot - 90 + i * 45));
  return solid(p, polyD(pts, true), 'alarm', { size: r, e: Math.max(0.8, r * 0.14), line: true, lw: 0.9 }).grp;
}
/** perforin pore seen from above: a ring of perforin subunits round an open channel through the membrane */
export function pore(p, { x, y, r = 10, n = 10 }) {
  const grp = g(p);
  el('circle', { cx: x, cy: y, r: r * 0.52, fill: INK.paper, stroke: ROLE.pay.line, 'stroke-width': 1 }, grp);
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n, [cx, cy] = polar(x, y, r * 0.78, a);
    const w = r * 0.42, h = Math.min(r * 0.34, (2 * Math.PI * r * 0.78) / n - 0.8);
    solid(grp, rrect(cx, cy, w, h, h * 0.45), 'pay', { size: h, e: Math.max(0.7, h * 0.18), rot: a, attrs: { transform: `rotate(${fx(a)} ${fx(cx)} ${fx(cy)})` } });
  }
  return grp;
}
