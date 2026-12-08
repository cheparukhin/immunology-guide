// Focus kit · the class I groove from above: the α1–α2 platform with its two pockets, two helix walls
// and ridge, and a nine-residue peptide whose anchors seat in the pockets. u is px per residue.
// The anchor and pocket sizes make every fit and misfit geometric (an anchor fits inside the pocket
// of its shape and not inside any other pocket it meets), so they are fixed here, not options.
import { el, g, uid, rrect, circleD } from './svg.js';
import { ROLE, INK, roleOf, mix } from './tokens.js';
import { solid, helix } from './glyphs.js';
import { shapeD } from './marks.js';

// Anchor and pocket sizes, as fractions of u, in shapeD's r (a square's corners at 1.18 r, a
// triangle's at 1.3 r). A square's half-side < the square pocket's < the circle's radius < the round
// pocket's < the square's corner radius, each step about 9%; the triangle's corners overhang the round
// pocket and a circle is wider than the triangle pocket's inner circle. The wide pocket is visibly
// larger and takes a circle or a square. Keep these as they are: the rule is in their ratios.
export const ANCHOR = Object.freeze({ circle: 0.357, square: 0.36, triangle: 0.344 });
export const POCKET = Object.freeze({
  round: { shape: 'circle', r: 0.389, fits: ['circle'], word: 'round', takes: 'a circle' },
  square: { shape: 'square', r: 0.392, fits: ['square'], word: 'square', takes: 'a square' },
  triangle: { shape: 'triangle', r: 0.378, fits: ['triangle'], word: 'triangle', takes: 'a triangle' },
  wide: { shape: 'circle', r: 0.6, fits: ['circle', 'square'], word: 'wide', takes: 'a circle or a square' },
});
/** does an anchor shape seat in a pocket (a POCKET name)? */
export const fits = (pocket, anchor) => POCKET[pocket].fits.includes(anchor);
/** the groove's measures, in u: floor half-width, wall diameter, wall half-length, end cap; the ridge
 * pairs' centres (residue positions), their half-spacing and a ridge residue's radius, tall or short */
export const GROOVE = Object.freeze({ hw: 0.62, wd: 0.62, len: 4.55, end: 0.75, ridge: Object.freeze({ at: [3.2, 6.8], sp: 0.42, r: { T: 0.24, S: 0.13 } }) });
/** a face residue's size from above, by height (larger is taller): tall, short, flat (a self peptide) */
export const FACE_SIZE = Object.freeze({ T: 1.25, S: 0.7, M: 0.92 });

/** the groove's inks from its role: the ridge's solid, a pocket's shaded floor and lit inner wall */
export function grooveTone(role = 'self') {
  const R = roleOf(role);
  return {
    ridge: { lit: mix(R.sh, R.line, 0.42), sh: mix(R.sh, R.line, 0.62), line: R.line },
    dark: mix(R.sh, R.line, 0.8),
    wallLit: mix(R.sh, R.line, 0.22),
  };
}

function clipped(p, d) {
  const id = uid(p, 'pc');
  el('path', { d }, el('clipPath', { id }, p));
  return g(p, { 'clip-path': `url(#${id})` });
}
const pocketOf = (pocket) => (typeof pocket === 'string' ? POCKET[pocket] : pocket);

/**
 * pocketHole(p, { x, y, u, pocket, role = 'self' })
 * A pocket: a recess in the floor with a raised lip, its lower-right inner wall lit by the upper-left
 * light and its floor in the shade of the upper-left wall. pocket: a POCKET name or { shape, r }.
 */
export function pocketHole(p, { x, y, u, pocket, role = 'self' }) {
  const P = pocketOf(pocket), R = roleOf(role), T = grooveTone(R), r = P.r * u, lip = Math.max(1.6, 0.075 * u);
  solid(p, shapeD(P.shape, x, y, r + lip), R, { size: 2 * r, line: true, lw: 1.2 });
  const c = clipped(p, shapeD(P.shape, x, y, r));
  el('path', { d: shapeD(P.shape, x, y, r), fill: T.wallLit }, c);
  const dd = Math.max(1.4, 0.2 * r);
  el('path', { d: shapeD(P.shape, x - 0.55 * dd, y - 0.83 * dd, r), fill: T.dark }, c);
  el('path', { d: shapeD(P.shape, x, y, r), fill: 'none', stroke: R.line, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, p);
}

/**
 * seatShade(p, { shape, x, y, r, role = 'self' }) → grp
 * An anchor seated in its pocket: the rim's shade (the groove's, from `role`) across its upper left.
 */
export function seatShade(p, { shape, x, y, r, role = 'self' }) {
  const grp = g(p);
  const c = clipped(grp, shapeD(shape, x, y, r));
  const e = Math.max(1.6, 0.3 * r);
  el('path', { d: shapeD(shape, x, y, r * 1.8) + shapeD(shape, x + 0.55 * e, y + 0.83 * e, r * 1.02), fill: grooveTone(role).dark, 'fill-opacity': 0.5, 'fill-rule': 'evenodd' }, c);
  return grp;
}

/**
 * grooveTop(p, { x, y, u, pockets, ridge, role = 'self' }) → { body, pockets[2], walls[2], ridge[2], at }
 * The α1–α2 platform of MHC class I seen from above, u px per residue, centred on residue 5 at (x, y):
 * closed ends, the β-sheet floor (eight strands), the two pockets under residues 2 and 9 (`pockets`:
 * two POCKET names or { shape, r }), the two helix walls (the α1 and α2 helices) and the ridge: two
 * residues on each wall's top, tall (larger) or short, as `ridge` = [upper, lower] spells ('TS' …).
 * Each part is its own group (to name or fade).
 * at: bead(i) → [x, y]; wall(pos, side) → a point on the upper (side < 0) or lower wall's crest;
 * ridge(k) → the centre of wall k's ridge pair; pocket(k) → the centre of pocket k; box.
 */
export function grooveTop(p, { x = 0, y = 0, u, pockets, ridge, role = 'self' }) {
  const { hw, wd, len, end } = GROOVE, RG = GROOVE.ridge, bx = (i) => x + (i - 5) * u;
  const R = roleOf(role), T = grooveTone(R);
  const W = 2 * (len + end) * u, H = 2 * (hw + wd) * u + 0.3 * u;
  const body = g(p);
  solid(body, rrect(x, y, W, H, H / 2), R, { size: H, line: true, lw: 1.4 });
  el('rect', { x: x - len * u, y: y - hw * u, width: 2 * len * u, height: 2 * hw * u, fill: mix(R.lit, INK.paper, 0.35) }, body);
  for (let k = 0; k < 8; k++) {
    const sx = x - len * u + ((k + 0.5) * 2 * len * u) / 8;
    el('line', { x1: sx, y1: y - hw * u, x2: sx + 0.25 * u, y2: y + hw * u, stroke: R.sh, 'stroke-width': Math.max(2, 0.28 * u), 'stroke-linecap': 'round' }, body);
  }
  const pk = [2, 9].map((i, k) => { const q = g(p); pocketHole(q, { x: bx(i), y, u, pocket: pockets[k], role: R }); return q; });
  const wy = [y - (hw + wd / 2) * u, y + (hw + wd / 2) * u];
  const walls = wy.map((yy) => { const q = g(p); helix(q, x - len * u, x + len * u, yy, wd * u, { role: R, lw: 1.2 }); return q; });
  const rg = ridge.map((pair, k) => {
    const q = g(p);
    const d = [...pair].map((c, j) => circleD(bx(RG.at[k] + (j ? RG.sp : -RG.sp)), wy[k], RG.r[c] * u)).join('');
    solid(q, d, T.ridge, { size: 0.3 * u, line: true, lw: 1.1 });
    return q;
  });
  const at = {
    bead: (i) => [bx(i), y],
    wall: (pos, side) => [bx(pos), wy[side < 0 ? 0 : 1]],
    ridge: (k) => [bx(RG.at[k]), wy[k]],
    pocket: (k) => [bx(k ? 9 : 2), y],
    box: { x0: x - W / 2, x1: x + W / 2, y0: y - H / 2, y1: y + H / 2 },
  };
  return { body, pockets: pk, walls, ridge: rg, at };
}

/**
 * peptideTop(p, { u, anchors, face, role = 'hot', groove = 'self' }) → { grp, shades[2] }
 * A nine-residue peptide seen from above, drawn about residue 5 at (0, 0) (place it with a transform):
 * the backbone, residues 2 and 9 as anchor shapes (`anchors`: two ANCHOR names), 4–6 as the face
 * (`face`: three FACE_SIZE letters, 'TST' …). role: 'hot' (viral) or 'pep' (self), or any role.
 * shades: the rim's shade on each anchor (in the `groove` role's ink), to show while it sits in its
 * pocket and hide while it is out.
 */
export function peptideTop(p, { u, anchors, face, role = 'hot', groove = 'self' }) {
  const grp = g(p);
  const R = roleOf(role), bx = (i) => (i - 5) * u;
  el('line', { x1: bx(1), y1: 0, x2: bx(9), y2: 0, stroke: R.sh, 'stroke-width': Math.max(2.4, 0.16 * u), 'stroke-linecap': 'round' }, grp);
  let d = '';
  for (let i = 1; i <= 9; i++) {
    if (i === 2 || i === 9) continue;
    const k = i >= 4 && i <= 6 ? FACE_SIZE[face[i - 4]] : 0.78;
    d += circleD(bx(i), 0, 0.27 * u * k);
  }
  solid(grp, d, R, { size: 0.6 * u, e: Math.max(1, 0.07 * u) });
  const shades = [2, 9].map((i, k) => {
    const r = ANCHOR[anchors[k]] * u;
    solid(grp, shapeD(anchors[k], bx(i), 0, r), R, { size: 1.6 * r, line: true, lw: 1.2 });
    return seatShade(grp, { shape: anchors[k], x: bx(i), y: 0, r, role: groove });
  });
  return { grp, shades };
}
