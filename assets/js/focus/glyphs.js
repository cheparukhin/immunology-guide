//# allFunctionsCalledOnLoad
// Focus kit · the shape grammar every glyph is built from, in the pen-and-wash hand.
//   solid      any closed shape as a wash, one soft shade on the side away from the light, and (with `line`) the
//              pen's contour: thin toward the light, swelling away from it. Light from the upper left, everywhere.
//              The shade is the shape's own copy moved toward the light and clipped inside it; the contour is its
//              copy in ink moved away from the light and laid under it. Both follow a morph or a turn by setting
//              attributes: nothing is recomputed.
//   Ig domain  a traced Ig fold (four, so that neighbours differ) with the half tone of its form, 2.5 x 4.1 nm
//   CDR loop   an omega of chain (narrow neck, round head) in orange gold, cased in ink
//   helix      a rod with the turns of its coil as fine lines
//   membrane   the plain ribbon, at every size: two tinted leaflet bands about a pale core, each face a fine line. A
//              broad one (RULES.membrane.fine) has the light on its leaflets and fine inner lines; under 16 px it is one
//              line as thick as the bilayer, in its tint. Straight (membrane), round an arc (arcMembrane) or along any
//              path (membranePath, which returns its two faces). Where lipids are the subject, `lipids: true` draws two
//              rows of head groups instead: the 100 nm view of ch01-scale, and nowhere else.
//              At cell scale (cellBody) the cell's own rim is its membrane.
//   put        a drawn SVG string into a group, once: for glyphs that build their drawing with ink.js
// No blur, glow, filters or noise. Gradients only through tokens.js washOf (never under radius 36, never on a sprite).
import { el, g, fx, D2R, uid, polar, polyD, circleD } from './svg.js';
import { INK, PEN, roleOf, luminance, mix } from './tokens.js';
import * as I from './ink.js';

/** nm sizes of the signs (scale them with s = px per nm) */
export const IG = Object.freeze({ w: 2.5, h: 4.1, gap: 0.3, r: 0.4, chain: 0.32 });
export const CDR = Object.freeze({ w: 0.36, h: 1.15, head: 0.27, sw: 0.17 });
/** unit vector toward the light (screen coordinates): upper left. The pen's own (ink.js LIGHT), as { x, y }. */
export const LIGHT = Object.freeze({ x: I.LIGHT[0], y: I.LIGHT[1] });
/**
 * The hand's thresholds, for every drawing module.
 *   cell      radius from which a cell is drawn large (L: organelles, stipple, an envelope with pores), as a figure's
 *             actor (M: chromatin patches, one nucleolus) and below which it keeps silhouette, nucleus and pins only
 *   stipple   no stipple under this radius; hatch: only on a domain at least this many px wide, and on cut faces
 *   wash      a gradient wash (washOf) only from this radius
 *   membrane  thickness from which a bilayer is two leaflet bands (`bands`; one line below it), and from which its
 *             light and inner lines begin to show (`fine`)
 *   line      the pen's nominal width for a cell and for a molecule, each at L, M and S, with the range it runs
 *             through, from `lo` of the nominal toward the light to `hi` of it in shadow. A small cell's line swells
 *             least (a heavy shadow side on a 20 px cell is cel shading). An inner line (a domain over a domain, a
 *             nucleus) is `inner` as wide as the contour.
 */
export const RULES = Object.freeze({
  cell: Object.freeze({ L: 90, M: 36, bare: 22 }),
  stipple: 40, hatch: 60, wash: 36,
  membrane: Object.freeze({ bands: 16, fine: 42 }),
  line: Object.freeze({ cell: Object.freeze([2, 1.6, 1.3]), cellRange: Object.freeze([[0.62, 1.5], [0.62, 1.5], [0.82, 1.25]]), mol: Object.freeze([1.7, 1.35, 1.1]), lo: 0.6, hi: 1.6, inner: 0.6 }),
});
/** 'L' | 'M' | 'S' for a cell of radius r, and the pen's nominal width for it */
export const cellLevel = (r) => (r >= RULES.cell.L ? 'L' : r >= RULES.cell.M ? 'M' : 'S');
export const cellLine = (r) => RULES.line.cell[r >= RULES.cell.L ? 0 : r >= RULES.cell.M ? 1 : 2];
/**
 * the pen for a cell of radius r → { w, lo, hi }: nominal width, and the fractions of it the line runs between. Under
 * radius 9 the line thins with the cell (to 0.55 of its width), or it would be most of what is seen.
 */
export const cellPen = (r) => { const i = r >= RULES.cell.L ? 0 : r >= RULES.cell.M ? 1 : 2, [lo, hi] = RULES.line.cellRange[i]; return { w: RULES.line.cell[i] * (r < 9 ? Math.max(0.55, r / 9) : 1), lo, hi }; };
/** 'bands' | 'line' for a bilayer th px thick */
export const membraneLevel = (th) => (th >= RULES.membrane.bands ? 'bands' : 'line');
/** depth of the shade for a shape whose smaller dimension is m px: one rule for every object */
export const facet = (m) => Math.max(1.1, Math.min(5.5, m * 0.09));

/**
 * put(parent, svg, attrs) → the new group. A drawing made as an SVG string (path data from ink.js, fills from
 * tokens.js) goes into the DOM in one step. Ids inside it must come from uid(parent, kind), taken before the call.
 */
export function put(parent, svg, attrs = {}) {
  const grp = g(parent, attrs);
  grp.innerHTML = svg;
  return grp;
}

// the pen's contour as an ink copy under the shape: stroked 2a wide and moved t away from the light, it shows
// a - t wide on the lit side and a + t in shadow
const penOf = (lw) => ({ a: lw * (RULES.line.hi + RULES.line.lo) / 2, t: lw * (RULES.line.hi - RULES.line.lo) / 2 });
const away = (deg, dist) => {
  const a = -deg * D2R, x = LIGHT.x * Math.cos(a) - LIGHT.y * Math.sin(a), y = LIGHT.x * Math.sin(a) + LIGHT.y * Math.cos(a);
  return `translate(${fx(-x * dist)},${fx(-y * dist)})`;
};
const inkOf = (R, line) => (line === true ? R.ink || R.line || PEN : line);

/**
 * solid(parent, d, role, opts) → { grp, body, lit, line, set(d), recolor(role), light(rot) }
 *   role   a ROLE name ('ink', 'self', 'hot', ...) or any { lit, sh, line } (e.g. from tone()): `lit` is the wash,
 *          `sh` its shade
 *   size   the shape's smaller dimension in px (sets the depth of the shade), or e: an explicit depth
 *   line   true (the role's `ink`, the pen's; a role without one gives its `line`) or a colour: adds the contour,
 *          of nominal width lw
 *   rot    rotation (deg) of the frame the shape is drawn in, so the light stays fixed on the page
 *   evenodd  fill rule for shapes with holes (a ring)
 * set(d) morphs it; light(rot) sets shade and contour again for a frame turned by rot, for a shape whose frame turns as
 * it moves. `body` holds the shade colour and `lit` the wash; `line` is the contour's element (null without one).
 */
export function solid(parent, d, role, { size = 40, e = null, line = null, lw = 1.2, rot = 0, evenodd = false, attrs = {} } = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const rule = evenodd ? 'evenodd' : null;
  const stroke = inkOf(R, line), P = penOf(lw);
  const ln = stroke ? el('path', { d, fill: stroke, 'fill-rule': rule, stroke, 'stroke-width': fx(2 * P.a), 'stroke-linejoin': 'round', transform: away(rot, P.t), class: 'fk-pen' }, grp) : null;
  const id = uid(parent, 'sd');
  const cp = el('clipPath', { id }, grp);
  const cpp = el('path', { d, 'clip-rule': rule }, cp);
  const body = el('path', { d, fill: R.sh, 'fill-rule': rule }, grp);
  const depth = e === null ? facet(size) : e;
  // the clip sits on a wrapper, so it stays in the shape's own space while the lit face moves
  const lit = el('path', { d, fill: R.lit, 'fill-rule': rule, transform: away(rot, -depth) }, el('g', { 'clip-path': `url(#${id})` }, grp));
  return {
    grp, body, lit, line: ln, clip: id,
    set(dd) { for (const p of [ln, cpp, body, lit]) p?.setAttribute('d', dd); },
    recolor(r2) { const Q = roleOf(r2); body.setAttribute('fill', Q.sh); lit.setAttribute('fill', Q.lit); if (ln && line === true) { const c = inkOf(Q, true); ln.setAttribute('fill', c); ln.setAttribute('stroke', c); } },
    light(deg) { lit.setAttribute('transform', away(deg, -depth)); ln?.setAttribute('transform', away(deg, P.t)); },
  };
}

/** a circle drawn as a solid without a clip path (the wash a disc inset toward the light): for many small dots */
export function dot(parent, x, y, r, role, attrs = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const k = Math.min(0.24, facet(2 * r) / (2 * r));
  el('circle', { cx: x, cy: y, r, fill: R.sh }, grp);
  el('circle', { cx: x + LIGHT.x * r * k, cy: y + LIGHT.y * r * k, r: r * (1 - k), fill: R.lit }, grp);
  return grp;
}

/** A cheap rounded rect centred on (cx, cy) (no clip path), for many tiles: the pen's contour under it (lw: 0 for none), the shade, the wash toward the light. */
export function tile(parent, cx, cy, w, h, r, role, { lw = 1, attrs = {} } = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const e = Math.min(facet(Math.min(w, h)), Math.min(w, h) * 0.3), ex = e * -LIGHT.x, ey = e * -LIGHT.y;
  const x = cx - w / 2, y = cy - h / 2, rr = Math.min(r, w / 2, h / 2);
  if (lw) { const P = penOf(lw), c = R.ink || R.line; el('rect', { x: fx(x - P.a - LIGHT.x * P.t), y: fx(y - P.a - LIGHT.y * P.t), width: fx(w + 2 * P.a), height: fx(h + 2 * P.a), rx: fx(rr + P.a), fill: c, class: 'fk-pen' }, grp); }
  el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: fx(rr), fill: R.sh }, grp);
  el('rect', { x: fx(x), y: fx(y), width: fx(Math.max(0.5, w - ex)), height: fx(Math.max(0.5, h - ey)), rx: fx(rr), fill: R.lit }, grp);
  return grp;
}

// ------------------------------------------------------------------ key shapes
/** a closed outline through corner points, each corner rounded over r px of the sides that meet there (path data) */
export function roundedD(pts, r) {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ra = Math.min(r, la * 0.45), rc = Math.min(r, lc * 0.45);
    d += `${i ? 'L' : 'M'}${fx(b[0] + ((a[0] - b[0]) / la) * ra)} ${fx(b[1] + ((a[1] - b[1]) / la) * ra)}Q${fx(b[0])} ${fx(b[1])} ${fx(b[0] + ((c[0] - b[0]) / lc) * rc)} ${fx(b[1] + ((c[1] - b[1]) / lc) * rc)}`;
  }
  return d + 'Z';
}
// each key shape: its corners about the origin, in shares of r and degrees from the way it points, and how far they are rounded (of r)
const regular = (n, f, a0 = 0) => Array.from({ length: n }, (_, i) => [typeof f === 'function' ? f(i) : f, a0 + (i * 360) / n]);
const KEYS = { square: [regular(4, 1.18, 45), 0.22], diamond: [[[1.36, 0], [1, 90], [1.36, 180], [1, 270]], 0.22], triangle: [regular(3, 1.3), 0.26], star: [regular(10, (i) => (i % 2 ? 0.66 : 1.45)), 0.16], pentagon: [regular(5, 1.2), 0.24] };
/**
 * A plain geometric shape centred on (x, y), its point (diamond, triangle, star, pentagon) facing ang, with soft corners:
 * 'circle' | 'square' | 'diamond' | 'triangle' | 'star' (five points) | 'pentagon': a sign, a token, a groove's anchor.
 * (The clone keys are not these: their outlines are cloneKeyD()'s, in marks.js.) Each fills about the
 * circle of radius r: a square's corners lie at 1.18 r, a triangle's at 1.3 r. The diamond is a rhombus, longer the way it
 * points (1.36 r to its points, 1 r to its sides), so that it stays a diamond however it is turned and is never the square.
 * soft: how far the corners are rounded (1; less where the exact outline decides a fit); sharp: true is the bare polygon.
 */
export function shapeD(shape, x, y, r, ang = -90, { sharp = false, soft = 1 } = {}) {
  if (shape === 'circle') return circleD(x, y, r);
  const K = KEYS[shape];
  if (!K) throw new Error(`focus: no key shape "${shape}"`);
  const pts = K[0].map(([q, a]) => polar(x, y, r * q, ang + a));
  return sharp || !soft ? polyD(pts, true) : roundedD(pts, r * K[1] * soft);
}

// a surface antigen's four heads, each the outer half of one body: points in shares of r about its centre, x across, u out
const AG_FOOT = [[1.08, -0.02], [0.94, -0.5], [0.66, -0.94], [0.1, -0.92], [-0.42, -1.04], [-0.96, -0.72], [-1.0, -0.2]];
const AG_TOP = {
  circle: [[-1.02, 0.34], [-0.66, 0.8], [-0.06, 1.0], [0.52, 0.86], [0.98, 0.46]],
  diamond: [[-0.86, 0.2], [-0.46, 0.5], [-0.24, 0.9], [0.0, 1.03], [0.2, 0.86], [0.48, 0.5], [0.92, 0.26]],
  square: [[-1.13, 0.34], [-1.07, 0.74], [-0.78, 0.95], [-0.06, 1.0], [0.66, 0.99], [1.05, 0.79], [1.17, 0.38]],
  triangle: [[-1.13, 0.36], [-1.0, 0.8], [-0.64, 0.95], [-0.3, 0.68], [-0.07, 0.26], [0.13, 0.28], [0.34, 0.78], [0.68, 1.01], [1.05, 0.78], [1.17, 0.34]],
};
/**
 * The head of a surface antigen about (x, y), pointing along ang, within the circle of radius r: the antigen's identity is
 * the outline of its outer end. shape 'circle': a round dome (a generic target, CD19); 'diamond': drawn to a blunt point
 * (HER2); 'square': broad and flat-topped with rounded shoulders; 'triangle': two lobes with a hollow between them. Any
 * other of shapeD()'s names gives that shape.
 */
export function antigenHeadD(shape, x, y, r, ang = -90) {
  const top = AG_TOP[shape]; if (!top) return shapeD(shape, x, y, r, ang);
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  return I.toD(I.spline([...AG_FOOT, ...top].map(([u, v]) => [x + (v * c - u * s) * r, y + (v * s + u * c) * r]), true, 0.5), 2);
}
/** how far under its highest point such a head's outline lies at u across (shares of r): what a binder's end is cut to */
export function antigenDrop(shape, u) {
  const P = [AG_FOOT[6], ...(AG_TOP[shape] || AG_TOP.circle), AG_FOOT[0]];
  for (let i = 1; i < P.length; i++) if (u >= P[i - 1][0] && u <= P[i][0]) return 1 - (P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * (u - P[i - 1][0])) / (P[i][0] - P[i - 1][0]));
  return 1.1;
}

// ------------------------------------------------------------------ the Ig fold
// Four traced domains (PD-L1's two, one of CD4's, B7's inner one), each fitted to a box 100 by 100 about its centre:
// its outline, the half tone its form takes under the kit's light, and the light on its shoulder. Irregular, as a
// fold is, and unlike enough that two neighbours are not the same stamp.
const FOLD = [
  { o: 'M49 -14C53 1 46 26 34 38C22 49 1 54 -16 46C-32 39 -42 12 -47 -1C-54 -14 -47 -33 -45 -43C-42 -53 -4 -50 13 -48C32 -47 44 -30 49 -14Z', s: 'M-28 36C-18 33 -1 36 -1 26C3 17 13 6 17 -6C20 -17 20 -31 23 -45C37 -35 47 -24 47 -12C51 -1 47 13 44 22C37 33 23 49 6 49C-11 52 -21 43 -28 36Z', l: 'M-11 -45C-11 -40 -35 -19 -38 -17C-45 -15 -42 -33 -42 -40C-42 -47 -11 -49 -11 -45Z' },
  { o: 'M50 2C50 13 42 30 38 41C32 53 6 52 -6 46C-20 40 -50 48 -50 37C-50 26 -36 7 -46 -6C-56 -18 -46 -34 -34 -42C-22 -49 14 -54 26 -45C38 -37 48 -11 50 2Z', s: 'M-46 42C-30 34 -14 28 2 19C14 9 30 1 26 -12C18 -24 18 -35 26 -45C34 -37 38 -28 42 -18C46 -8 54 3 46 11C38 21 46 34 34 44C26 53 6 51 -6 46C-22 40 -34 46 -46 42Z', l: 'M-2 -45C2 -41 -18 -24 -34 -22C-46 -18 -42 -28 -38 -35C-30 -41 -6 -49 -2 -45Z' },
  { o: 'M50 -2C50 13 45 34 33 42C19 50 -14 54 -24 44C-36 35 -34 13 -46 2C-59 -10 -38 -24 -28 -35C-17 -45 3 -56 24 -47C47 -38 50 -16 50 -2Z', s: 'M-24 43C-3 39 7 31 14 20C21 8 34 -11 24 -19C10 -30 3 -40 7 -50C21 -48 38 -42 45 -32C48 -19 52 4 48 16C45 28 38 41 21 47C3 51 -14 51 -24 43Z', l: 'M-14 -38C-7 -34 -14 -21 -17 -15C-21 -11 -38 -5 -45 -9C-48 -11 -34 -21 -31 -25C-28 -32 -17 -42 -14 -38Z' },
  { o: 'M50 -36C54 -24 31 -17 32 -5C35 5 41 25 38 36C35 48 22 54 7 48C-7 42 -26 31 -41 24C-56 17 -50 5 -42 -3C-35 -12 -48 -27 -40 -38C-29 -50 -4 -46 13 -49C31 -53 45 -48 50 -36Z', s: 'M31 -5C34 1 34 7 37 13C37 22 43 34 34 45C22 55 10 49 -4 42C-19 36 -31 28 -45 22C-34 20 -16 18 -7 26C-1 32 7 34 4 24C1 13 13 -1 16 -11C19 -24 37 -32 40 -45C45 -40 54 -34 48 -28C43 -22 34 -13 31 -5Z', l: 'M7 -45C7 -42 -22 -30 -31 -28C-40 -26 -37 -38 -31 -40C-22 -45 7 -45 7 -45Z' },
];
const foldAt = (d, cx, cy, w, h) => I.parse(d).map((ch) => I.toD(I.mapChain(ch, ([x, y]) => [cx + (x * w) / 100, cy + (y * h) / 100]), 2)).join('');
const foldOf = (variant) => FOLD[((variant % FOLD.length) + FOLD.length) % FOLD.length];
/** the outline of an Ig domain w by h px centred on (cx, cy), long axis vertical; variant 0..3 */
export function igFoldD(cx, cy, w, h, variant = 0) {
  const v = ((variant % FOLD.length) + FOLD.length) % FOLD.length;
  return I.memo(`fold/${v}/${fx(cx)}/${fx(cy)}/${fx(w)}/${fx(h)}`, () => foldAt(FOLD[v].o, cx, cy, w, h));
}
/**
 * The half tone the pen gives a closed outline (path data): a crescent on the side away from the light, `depth` deep
 * at its fullest, for a frame turned by rot degrees. Fill it with fill-rule evenodd.
 */
export const penShade = (d, depth, rot = 0) => I.halfTone(I.parse(d), I.lightIn(rot), depth);
/**
 * Ig-family domain centred on (cx, cy), long axis vertical. w, h in px: a traced fold as a wash, the half tone of its
 * form (a facet on the side away from the light), a light on its shoulder and the pen's contour.
 * rot turns the domain about its centre; turn is the rotation of a frame it is already drawn in
 * (shade, contour and label are corrected for both, so light and type stay fixed on the page; a domain turned by more
 * than 25 degrees has its facet worked out by the pen for the light it stands in).
 * variant: which of the four folds (default: by its place, so that neighbours differ).
 * → { grp, solid (its recolor() retones the facet and the light too), facet, light }
 */
export function igDomain(parent, { cx = 0, cy = 0, w, h, role = 'self', line = true, lw = 1.2, label = null, labelFill = null, rot = 0, turn = 0, variant = null }) {
  const grp = g(parent, rot ? { transform: `rotate(${fx(rot)} ${fx(cx)} ${fx(cy)})` } : {});
  const v = variant ?? Math.abs(Math.round(cx / Math.max(1, w) * 1.7) + Math.round(cy / Math.max(1, h) * 2.3));
  const R = roleOf(role), F = foldOf(v), d = igFoldD(cx, cy, w, h, v), a = ((rot + turn) % 360 + 360) % 360, upright = a <= 25 || a >= 335;
  // the solid's own shade is a thin rim; the facet carries the form
  const s = solid(grp, d, role, { e: Math.max(0.8, w * 0.05), line, lw, rot: rot + turn });
  const inside = g(grp, { 'clip-path': `url(#${s.clip})` });
  const rb = Math.round(a / 5) * 5;
  const fd = upright ? I.memo(`foldS/${v}/${fx(cx)}/${fx(cy)}/${fx(w)}/${fx(h)}`, () => foldAt(F.s, cx, cy, w, h)) : I.memo(`foldP/${v}/${fx(cx)}/${fx(cy)}/${fx(w)}/${fx(h)}/${rb}`, () => penShade(d, Math.min(w, h) * 0.26, rb));
  const facet = el('path', { d: fd, fill: R.sh, 'fill-rule': upright ? null : 'evenodd' }, inside);
  const lightOf = (Q) => mix(Q.lit, INK.plate, 0.4);
  const light = upright && w >= 14 ? el('path', { d: I.memo(`foldL/${v}/${fx(cx)}/${fx(cy)}/${fx(w)}/${fx(h)}`, () => foldAt(F.l, cx, cy, w, h)), fill: lightOf(R) }, inside) : null;
  const recolor = s.recolor;
  s.recolor = (r2) => { recolor(r2); const Q = roleOf(r2); facet.setAttribute('fill', Q.sh); light?.setAttribute('fill', lightOf(Q)); };
  if (label) domainLabel(grp, cx, cy, label, labelFill || (luminance(R.lit) < 0.3 ? INK.white : INK.type), rot + turn);
  return { grp, solid: s, facet, light };
}

/** domain name centred on (x, y), subscripts set for VH, CL, CH1 ...; class fk-dom (12 px) */
export function domainLabel(parent, x, y, label, fill = INK.type, rot = 0) {
  const t = el('text', { x, y, class: 'fk-dom', 'text-anchor': 'middle', 'dominant-baseline': 'central', style: { fill }, transform: rot ? `rotate(${fx(-rot)} ${fx(x)} ${fx(y)})` : null }, parent);
  const m = /^([VC])([HL])(\d?)$/.exec(label);
  if (!m) { t.textContent = label; return t; }
  el('tspan', { text: m[1] }, t);
  el('tspan', { text: m[2], dy: '0.28em', 'font-size': '72%' }, t);
  if (m[3]) el('tspan', { text: m[3], dy: '-0.28em' }, t);
  return t;
}

// ------------------------------------------------------------------ CDR loops
function loopGeom(x, y, w, h, dir, r, tilt) {
  r = r || w * 0.75;
  const a = w / 2, cy = Math.max(h - r, r * 0.6), beta = 38 * D2R;
  const ca = Math.cos(tilt * D2R), sa = Math.sin(tilt * D2R);
  const map = ([px, py]) => { const qx = px * ca - py * sa, qy = px * sa + py * ca; return [x + qx, y + (dir < 0 ? -qy : qy)]; };
  return { a, cy, r, beta, map };
}
/** an omega standing on (x, y), growing toward dir (-1 up, +1 down): legs w apart, head radius r, height h */
export function loopPath(x, y, w, h, dir = -1, r = null, tilt = 0) {
  const { a, cy, beta, map, r: R } = loopGeom(x, y, w, h, dir, r, tilt);
  const A = [-R * Math.cos(beta), cy - R * Math.sin(beta)], B = [R * Math.cos(beta), A[1]];
  const t = Math.max(0.1, A[1]) * 0.5;
  const P = [[-a, 0], [-a, A[1] * 0.35], [A[0] + t * Math.sin(beta), A[1] - t * Math.cos(beta)], A, B, [B[0] - t * Math.sin(beta), B[1] - t * Math.cos(beta)], [a, A[1] * 0.35], [a, 0]].map(map);
  const f = (q) => `${fx(q[0])},${fx(q[1])}`;
  return `M${f(P[0])}C${f(P[1])} ${f(P[2])} ${f(P[3])}A${fx(R)},${fx(R)} 0 1 ${dir < 0 ? 1 : 0} ${f(P[4])}C${f(P[5])} ${f(P[6])} ${f(P[7])}`;
}
/** the head centre and far tip of a loop drawn with loopPath */
export function loopHead(x, y, w, h, dir = -1, r = null, tilt = 0) {
  const { cy, map, r: R } = loopGeom(x, y, w, h, dir, r, tilt);
  const [hx, hy] = map([0, cy]);
  const [tx, ty] = map([0, cy + R]);
  return { x: hx, y: hy, r: R, tip: [tx, ty] };
}
/** a cased loop: orange gold in the pen's ink (`chain`, the role of the chain it belongs to, tints the casing a little) */
export function loop(parent, d, sw, chain = 'ink', { casing = 0.42 } = {}) {
  const grp = g(parent);
  el('path', { d, fill: 'none', stroke: mix(PEN, roleOf(chain).line || PEN, 0.25), 'stroke-width': sw * (1 + 2 * casing), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: roleOf('gold').lit, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** an open circle where two molecules touch (filled dots are bonds; open circles are contacts) */
export function contact(parent, x, y, r = 4, { stroke = PEN, lw = 1.5 } = {}) {
  return el('circle', { cx: x, cy: y, r, fill: INK.paper, stroke, 'stroke-width': lw }, parent);
}

const ENDS = new Set(['x1', 'y1', 'x2', 'y2']);
/**
 * A chain segment (stalk, linker, hinge strand) in the chain's colour. A light colour (a wash or its shade) on a chain
 * at least CASED px wide is cased in ink, like every rope under a molecule; a deep colour (a role's own `line`, the
 * ink) and a thinner chain are drawn alone: they are lines already, and a casing would triple their weight.
 * opts: cased (true or false decides it whatever the width and colour), ink (the casing's colour: the pen's at
 * another emphasis), casing (its width on each side, px).
 * → the coloured <line>; setting x1, y1, x2 or y2 on it moves its casing too, so a stalk can be stretched each frame.
 *   Its casing, when it has one, is `.casing`.
 */
const CASED = 2.4;
export function chain(parent, x1, y1, x2, y2, color, w, { cased = null, ink = PEN, casing = null } = {}) {
  const bare = cased === false || (cased == null && (w < CASED || luminance(color) < 0.2));
  const under = bare ? null : el('line', { x1, y1, x2, y2, stroke: ink, 'stroke-width': fx(w + 2 * (casing ?? Math.max(0.7, Math.min(1.2, w * 0.28)))), 'stroke-linecap': 'round', class: 'fk-pen' }, parent);
  const top = el('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
  if (under) {
    const set = top.setAttribute;
    top.setAttribute = function (k, v) { set.call(this, k, v); if (ENDS.has(k)) under.setAttribute(k, v); };
    top.casing = under;
  }
  return top;
}

// ------------------------------------------------------------------ membranes and helices
// what a membrane tone may lack (a figure's own { head, core, tail }): the edge line and the leaflet tint
const lipid = (t) => ({ head: t.head, core: t.core, tail: t.tail, line: t.line || mix(t.head, PEN, 0.3), leaf: t.leaf || mix(t.head, t.core, 0.25) });
/**
 * What a bilayer is drawn as: 'lipids' where a call asks for them ({ lipids: true }, where the lipids themselves are
 * the subject), else the ribbon: 'bands', or 'line' for a thin one. The thickness decides between those two, or
 * `level` names one, as the last argument of membrane(), arcMembrane() and membranePath() or on the tone object they
 * all take (`{ ...membraneTone('cd8'), level }`): two membranes that meet in one picture (a synapse, a vesicle at a
 * cell's edge) are both bands or both lines, even when their thicknesses fall either side of 16 px.
 */
const levelFor = (th, tone, { level = null, lipids = false } = {}) => {
  if (lipids) return 'lipids';
  const lv = level || (tone && tone.level) || membraneLevel(th);
  if (lv !== 'bands' && lv !== 'line') throw new Error(`focus membrane: no level "${lv}" ('bands' or 'line'; rows of lipids: { lipids: true })`);
  return lv;
};
/** a leaflet band's part of the thickness */
const LEAF = 0.29;
/**
 * The one drawing of a bilayer, whatever its course. run(off): path data of the line off px to one side of the centre
 * line; core(): draws the pale core, th thick; heads(off, r): path data of head groups of radius r along such a line.
 */
function bilayer(grp, lv, th, T, { run, core, heads }) {
  const lay = (d, stroke, sw, more) => (d ? el('path', { d, fill: 'none', stroke, 'stroke-width': fx(sw), 'stroke-linejoin': 'round', ...more }, grp) : null), both = (off) => run(off) + run(-off);
  if (lv === 'line') {
    // one line as thick as the bilayer, so that what crosses it crosses it whole: the leaflets' own tint (no jump
    // in tone where the two bands of a thicker membrane begin), between two hairlines that carry it where the tint
    // is near the paper's
    lay(run(0), T.leaf, Math.max(1.5, th));
    if (th >= 5) lay(both(th / 2), T.line, 0.9);
    return;
  }
  core();
  if (lv === 'lipids') {
    // head groups: small, filled, quiet; a faint midline between the two leaflets' tails
    const r = th * 0.0925;
    lay(run(0), T.tail, 0.9);
    lay(heads(th / 2 - r, r) + heads(-th / 2 + r, r), T.line, Math.max(0.6, Math.min(0.9, r * 0.16)), { fill: T.head });
    return;
  }
  // the ribbon. A broad one is lit as any solid here, and needs no clip on any course: each leaflet is laid in its
  // shade, then a little narrower and moved toward the light in its light, then once more in its tint (0.8 and 0.6: how
  // squarely a side has to face the light for the layer above to reach its edge, or leave it). Then the fine lines
  // where the leaflets end and where their tails meet. All of it grows in from RULES.membrane.fine on.
  const b = th * LEAF, leaves = both((th - b) / 2), k = Math.max(0, Math.min(1, (th - RULES.membrane.fine) / 12));
  if (k > 0) {
    const d1 = 0.14 * b * k, d2 = 0.13 * b * k, toLight = (d) => ({ transform: `translate(${fx(LIGHT.x * d)},${fx(LIGHT.y * d)})` });
    lay(leaves, mix(T.leaf, T.line, 0.17), b);
    lay(leaves, mix(T.leaf, T.core, 0.42), b - 1.6 * d1, toLight(d1));
    lay(leaves, T.leaf, b - 1.6 * d1 - 1.2 * d2, toLight(d1 - d2));
    lay(both(th / 2 - b), mix(T.leaf, T.line, 0.4 * k), 0.8);
    lay(run(0), mix(T.core, T.tail, k), 0.9);
  } else lay(leaves, T.leaf, b);
  lay(both(th / 2), T.line, Math.max(0.8, th * 0.036));
}
const ring = (cx, cy, r) => `M${fx(cx - r)},${fx(cy)}a${fx(r)},${fx(r)} 0 1 0 ${fx(2 * r)},0a${fx(r)},${fx(r)} 0 1 0 ${fx(-2 * r)},0Z`;
/**
 * Lipid bilayer seen edge on, from x0 to x1, centred on y, thickness th (px): the plain ribbon. tone: membraneTone(),
 * or any { head, core, tail } (optionally line, leaf, level). level, lipids: see levelFor. The group carries what was
 * drawn as `data-level` ('bands' | 'line' | 'lipids'). Transmembrane segments are solid and go through: draw them after it.
 */
export function membrane(parent, x0, x1, y, th, tone, { level = null, lipids = false } = {}) {
  const T = lipid(tone), lv = levelFor(th, tone, { level, lipids }), grp = g(parent, { class: 'fk-membrane', 'data-level': lv }), w = x1 - x0;
  bilayer(grp, lv, th, T, {
    run: (off) => `M${fx(x0)},${fx(y - off)}h${fx(w)}`,
    core: () => el('rect', { x: x0, y: y - th / 2, width: w, height: th, fill: T.core }, grp),
    heads(off, r) { const n = Math.max(1, Math.round(w / (2 * r))), step = w / n; let d = ''; for (let i = 0; i < n; i++) d += ring(x0 + (i + 0.5) * step, y - off, Math.min(r, step / 2)); return d; },
  });
  return grp;
}

/**
 * The same bilayer bent round an arc (a cell's edge at molecular scale, where it curves away from a
 * contact): centre (cx, cy), centre-line radius rad, from a0 to a1 (screen degrees), thickness th.
 * tone, level and lipids as membrane()'s.
 */
export function arcMembrane(parent, cx, cy, rad, a0, a1, th, tone, { level = null, lipids = false } = {}) {
  const T = lipid(tone), lv = levelFor(th, tone, { level, lipids }), grp = g(parent, { class: 'fk-membrane', 'data-level': lv });
  // in steps of at most 120 degrees, so that a whole turn (0 to 360: a vesicle's membrane) is drawn, not lost as an
  // arc whose two ends are one point
  const run = (off) => { const rr = rad + off, n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 120)), sw = a1 > a0 ? 1 : 0; let d = ''; for (let i = 0; i <= n; i++) { const [px, py] = polar(cx, cy, rr, a0 + ((a1 - a0) * i) / n); d += i ? `A${fx(rr)},${fx(rr)} 0 0 ${sw} ${fx(px)},${fx(py)}` : `M${fx(px)},${fx(py)}`; } return d; };
  bilayer(grp, lv, th, T, {
    run,
    core: () => el('path', { d: run(0), fill: 'none', stroke: T.core, 'stroke-width': fx(th) }, grp),
    heads(off, r) { const rr = rad + off, n = Math.max(1, Math.round((Math.abs(a1 - a0) * D2R * rr) / (2 * r))); let d = ''; for (let i = 0; i < n; i++) d += ring(...polar(cx, cy, rr, a0 + ((a1 - a0) * (i + 0.5)) / n), r); return d; },
  });
  return grp;
}

// a polyline with no two points more than `step` apart (a closed one without its repeated end)
function denser(P, step, closed) {
  const out = [], n = P.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}
// the polyline moved d px to the left of its direction (on the page: north of a line that runs east), without the
// loop a bend tighter than |d| would fold into it: a point is dropped when it lands nearer than |d| to another stretch
function beside(P, d, closed) {
  const n = P.length, m = closed ? n : n - 1, lim = Math.abs(d) - 0.7, far = lim + 5, out = [];   // (far: no stretch is longer than denser()'s 4 px)
  const at = (i) => (closed ? P[((i % n) + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  // the stretches by the square of a grid they start in, so that a point is held against those near it alone; about:
  // those of a square and the eight round it, put together once
  const grid = new Map(), about = new Map(), cell = (v) => Math.floor(v / far);
  if (lim > 0) for (let j = 0; j < m; j++) { const k = cell(P[j][0]) * 65536 + cell(P[j][1]), q = grid.get(k); if (q) q.push(j); else grid.set(k, [j]); }
  const near = (x, y) => {
    const a = cell(x), b = cell(y), k = a * 65536 + b; let q = about.get(k);
    if (!q) { q = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = grid.get((a + i) * 65536 + b + j); if (c) for (const t of c) q.push(t); } about.set(k, q); }
    return q;
  };
  const folds = (i, x, y) => {
    for (const j of near(x, y)) {
      const gap = Math.abs(j - i);
      if (gap < 3 || (closed && n - gap < 4)) continue;
      const u = P[j]; if ((x - u[0]) * (x - u[0]) + (y - u[1]) * (y - u[1]) > far * far) continue;
      const v = P[(j + 1) % n], vx = v[0] - u[0], vy = v[1] - u[1], t = Math.max(0, Math.min(1, ((x - u[0]) * vx + (y - u[1]) * vy) / (vx * vx + vy * vy || 1e-9)));
      const ex = x - u[0] - vx * t, ey = y - u[1] - vy * t;
      if (ex * ex + ey * ey < lim * lim) return true;
    }
    return false;
  };
  for (let i = 0; i < n; i++) {
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const x = P[i][0] + ((b[1] - a[1]) / l) * d, y = P[i][1] - ((b[0] - a[0]) / l) * d;
    if (lim <= 0 || !folds(i, x, y)) out.push([x, y]);
  }
  return out;
}
const runD = (P, closed) => (P.length < 2 ? '' : polyD(P, closed));
/**
 * membranePath(parent, pts, th, tone, { level, lipids, closed = false }) → { grp, level, th, centre, faces: [left, right], at(t, off) }
 * The bilayer along any path: a membrane that bends into a pit, wraps a vesicle or runs round a cell's edge keeps its
 * thickness all the way. level, lipids: as membrane()'s.
 *   pts     its centre line: a polyline [[x, y], ...] (as dense as the curve needs), or a spline() from svg.js
 *   closed  the path returns to its start (a vesicle, a whole cell)
 * faces: the two surfaces as polylines, th / 2 either side of the centre line: `left` lies to the left of the path's
 * direction (above a path that runs east), `right` to its right. Stand molecules on them, fill a cell's interior from
 * one, measure a cleft between two membranes' faces. at(t, off = 0) → [x, y, deg]: the point at fraction t of the
 * centre line's length, moved off px to the left (off = th / 2: on the left face), with the heading there.
 * Where the path bends tighter than th / 2 the inner surface is cut short across the fold, never looped.
 */
export function membranePath(parent, pts, th, tone, { level = null, lipids = false, closed = false } = {}) {
  const T = lipid(tone), lv = levelFor(th, tone, { level, lipids }), grp = g(parent, { class: 'fk-membrane', 'data-level': lv });
  const C = denser((pts.pts || pts).map((q) => [q[0], q[1]]), Math.max(1.5, Math.min(4, th * 0.12)), closed);
  const left = beside(C, th / 2, closed), right = beside(C, -th / 2, closed);
  const side = (off) => (off === 0 ? C : off === th / 2 ? left : off === -th / 2 ? right : beside(C, off, closed)), run = (off) => runD(side(off), closed);
  bilayer(grp, lv, th, T, {
    run,
    core: () => el('path', { d: run(0), fill: 'none', stroke: T.core, 'stroke-width': fx(th), 'stroke-linejoin': 'round' }, grp),
    heads(off, r) {
      // a head group every 2 r along the row, the first half a pitch in
      const row = side(off);
      let need = r, hd = '';
      for (let i = 0, m = closed ? row.length : row.length - 1; i < m; i++) {
        const a = row[i], b = row[(i + 1) % row.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        let t = need;
        while (t <= l) { hd += ring(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l, r); t += 2 * r; }
        need = t - l;
      }
      return hd;
    },
  });
  // arc lengths along the centre line, for at()
  const cum = [0], n = C.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = C[i], b = C[(i + 1) % n]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const at = (t, off = 0) => {
    const d = Math.max(0, Math.min(1, t)) * cum[m];
    let i = 1;
    while (i < m && cum[i] < d) i++;
    const a = C[i - 1], b = C[i % n], l = cum[i] - cum[i - 1] || 1, k = (d - cum[i - 1]) / l, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    return [a[0] + (b[0] - a[0]) * k + uy * off, a[1] + (b[1] - a[1]) * k - ux * off, Math.atan2(uy, ux) / D2R];
  };
  return { grp, level: lv, th, centre: C, faces: [left, right], at };
}

/** alpha helix: a rod from x0 to x1 at y, diameter d, with the turns of its coil as fine lines in its own hue.
 *  outline: true draws its dashed outline alone (an empty place for one). */
export function helix(parent, x0, x1, y, d, { role = 'self', line = true, lw = 1.2, angle = 62, outline = false } = {}) {
  const grp = g(parent), R = roleOf(role);
  const shape = `M${fx(x0 + d / 2)},${fx(y - d / 2)}H${fx(x1 - d / 2)}a${fx(d / 2)},${fx(d / 2)} 0 0 1 0,${fx(d)}H${fx(x0 + d / 2)}a${fx(d / 2)},${fx(d / 2)} 0 0 1 0,${fx(-d)}Z`;
  if (outline) {
    const stroke = line === true ? R.line : line;
    if (stroke) el('path', { d: shape, fill: 'none', stroke, 'stroke-width': lw, 'stroke-dasharray': `${fx(d * 0.22)} ${fx(d * 0.1)}` }, grp);
    return grp;
  }
  const s = solid(grp, shape, role, { size: d, line, lw });
  if (d < 6) return grp;   // too thin for its turns to read: a plain rod
  const step = d * 0.8, t = Math.tan((90 - angle) * D2R) * d;
  let p = '';
  for (let x = x0 - t + step * 0.5; x < x1 + t; x += step) p += `M${fx(x)},${fx(y + d / 2)}L${fx(x + t)},${fx(y - d / 2)}`;
  el('path', { d: p, stroke: mix(R.lit, R.line || PEN, 0.32), 'stroke-width': fx(Math.max(0.7, d * 0.06)), 'stroke-linecap': 'round', fill: 'none', 'clip-path': `url(#${s.clip})` }, grp);
  return grp;
}

/**
 * A cell body at cell scale: a wash in the cell's tone with its shade, inside the pen's contour. Its membrane is
 * its own rim: with `cased` (the default from lw 3, the cells drawn large enough to show one) a band of the cell's
 * deeper tint runs inside the contour.
 *   size    the cell's width in px (2 r): the pen's weight and how far it swells are read from it (cellPen)
 *   lw      with `cased: false` given, the pen's nominal width itself (a hero's fine line, a thin wall), swelling as
 *           little as a small cell's; otherwise it only decides the rim (from 3)
 * t: tone(entity, emph); its `ink` draws the contour (a tone without one: its `line`).
 * The contour is two elements: the swell, an ink copy of the body laid under it and moved away from the light, and
 * over the body a fine line.
 * Returns { grp, solid, contour, swell, rim, set(d), line(lw) }: `solid` is the body's solid() handle; `contour`, `swell`
 * and `rim` are those three elements by name (null where there is none), for code that dresses a cell without
 * counting children; set(d) reshapes all of it by setting attributes (cheap enough for every frame); line(lw) redraws
 * the contour as one pen line of that nominal width, without a rim.
 */
export function cellBody(parent, d, t, { size = 60, lw = 2.4, cased = null, attrs = {} } = {}) {
  const grp = g(parent, attrs);
  const plain = cased === false, rimmed = cased ?? lw >= 3;
  const small = cellPen(0), P = plain ? { ...small, w: Math.max(0.8, lw) } : cellPen(size / 2);
  const ink = t.ink || t.line || null;
  // the fine line is lo of the nominal, centred on the outline; the swell adds the rest of hi beyond its outer half
  const fineOf = (Q) => Q.w * Q.lo, swellOf = (Q) => Q.w * (Q.hi - Q.lo / 2);
  const under = ink ? el('path', { d, fill: ink, transform: away(0, swellOf(P)), class: 'fk-pen' }, grp) : null;
  const body = solid(grp, d, t, { size });
  const fine = ink ? el('path', { d, fill: 'none', stroke: ink, 'stroke-width': fx(fineOf(P)), 'stroke-linejoin': 'round', class: 'fk-pen' }, grp) : null;
  // the rim: a stroke centred on the outline and clipped to the body, so that its inner half shows
  let rim = rimmed && t.line ? el('path', { d, fill: 'none', stroke: mix(t.sh, t.line, 0.14), 'stroke-width': fx(lw * 0.62), 'stroke-linejoin': 'round', 'clip-path': `url(#${body.clip})`, class: 'fk-rim' }, grp) : null;
  return {
    grp, solid: body, contour: fine, swell: under, get rim() { return rim; },
    set(dd) { under?.setAttribute('d', dd); body.set(dd); fine?.setAttribute('d', dd); rim?.setAttribute('d', dd); },
    line(nw) {
      const Q = { ...small, w: Math.max(0.8, nw) };
      under?.setAttribute('transform', away(0, swellOf(Q)));
      fine?.setAttribute('stroke-width', String(fx(fineOf(Q))));
      rim?.remove(); rim = null;
    },
  };
}
