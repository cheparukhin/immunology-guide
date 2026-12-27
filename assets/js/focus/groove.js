//# allFunctionsCalledOnLoad
// Focus kit · the class I groove from above, as the T cell meets it: the α1–α2 platform (a sheet of eight strands under
// two α helices, ribbons wound round their axes), the two pockets sunk in its floor, and a nine-residue peptide whose
// anchors seat in the pockets. u is px per residue.
//   grooveTop, peptideTop, tcrTop     the groove, its peptide, and the receptor lying across both
//   grooveMini, peptideMini           the same at the size of a tile
//   grooveWindow                      the same in a small round window, a marker's sign for "a peptide in its groove"
//   pocketHole, anchorTop, seatShade, ridgePair, floorTile     its parts, for a figure that builds one up
// The anchor and pocket sizes make every fit and misfit geometric (an anchor fits inside the pocket
// of its shape and not inside any other pocket it meets), so they are fixed here, not options. The shapes keep their
// words (circle, square, triangle) and are drawn as relief: corners a little softened, never enough to change a fit.
// As in the structures the receptor runs from the lower wall on the left, under Vα, to the upper wall on the right, under
// Vβ: the ridge pairs that it meets stand on that diagonal.
import { el, g, uid, fx, circleD } from './svg.js';
import { INK, MOL, T, roleOf, roleSet, mix } from './tokens.js';
import { shapeD, put } from './glyphs.js';
import { PAINT } from './molecules.js';
import * as I from './ink.js';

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
/** the groove's measures, in u: floor half-width, wall diameter, wall half-length, end cap (len + end: the platform's half
 * length), the platform's half-width; the ridge pairs' centres (residue positions, [upper, lower]), their half-spacing and
 * a ridge residue's radius, tall or short; and the point on the upper edge of a receptor lying on it that a leader meets
 * (tcrTop's at.rim), from the groove's centre */
export const GROOVE = Object.freeze({ hw: 0.71, wd: 0.72, len: 4.3, end: 1, hh: 1.61, ridge: Object.freeze({ at: [6.7, 3.3], sp: 0.42, r: { T: 0.25, S: 0.14 } }), rim: Object.freeze([-0.03, -1.23]) });
/** a face residue's size from above, by height (larger is taller): tall, short, flat (a self peptide); in units of 0.27 u */
export const FACE_SIZE = Object.freeze({ T: 1.25, S: 0.7, M: 0.92 });
// how far an anchor's and a pocket's corners are softened (of shapeD's own rounding): the square still overhangs the
// round pocket and the triangle's corners still stand outside it
const SOFT = 0.48;
/** an anchor's or a pocket's outline: the named shape about (x, y), r in shapeD's measure, as relief */
export const anchorD = (shape, x, y, r) => shapeD(shape, x, y, r, -90, { soft: SOFT });

/** the groove's inks from its role: the ridge's solid, a pocket's shaded floor and lit inner wall */
export function grooveTone(role = 'self') {
  const R = roleOf(role);
  return {
    ridge: { lit: mix(R.sh, R.line, 0.42), sh: mix(R.sh, R.line, 0.62), line: R.line, ink: R.ink },
    dark: mix(R.sh, R.line, 0.8),
    wallLit: mix(R.sh, R.line, 0.22),
  };
}

// ------------------------------------------------------------------ the pen
// The drawings are laid out once, Q units to a residue, and set at their size by their group's scale k = u / Q.
const PT = PAINT, Q = 10, f3 = (v) => I.fx(v, 4);
const scaled = (pts, k = Q) => pts.map(([x, y]) => [x * k, y * k]);
const smoothD = (pts, closed = true) => I.toD(I.spline(pts, closed, 0.5), 2);
const place = (x, y, k) => ({ transform: `translate(${fx(x)} ${fx(y)}) scale(${f3(k)})` });
/** a role's tone set and the ink of its contour (a role object, { lit, sh, line, ink }, keeps its own ink: a paled groove's line is pale) */
function setOf(role) {
  if (typeof role === 'string') return { ...roleSet(role), ink: roleOf(role).ink || INK.pen };
  if (role.base) return { ink: INK.pen, ...role };
  return { ...T(role.lit, mix(role.sh, role.line, 0.13), role.line), ink: role.ink || role.line };
}
/** a set taken f of the way back to the plate */
const paleSet = (S, f) => (f ? { base: mix(S.base, INK.plate, f), deep: mix(S.deep, INK.plate, f), core: mix(S.core, INK.plate, f * 0.8), paper: mix(S.paper, INK.plate, f), ink: mix(S.ink, INK.plate, f * 0.7) } : S);
/** parts painted in one set, with that set's ink for their contour, as a string; rot: how their group is turned (degrees) */
function painted(parts, S, { k, id, node, sw = null, rot = 0 }) {
  const s = PT.paintParts(parts, { k, level: 'M', paint: k >= 4 ? 'L' : 'M', id: `groove/${id}`, node, tones: () => S, sw, rot });
  return S.ink === INK.pen ? s : s.replaceAll(`fill="${INK.pen}"`, `fill="${S.ink}"`);
}
/** a closed outline through a few points, its joints set evenly along it (so that the shade the pen gives it runs smooth) */
const even = (pts, n = 28) => {
  const poly = I.flat(I.spline(pts, true, 0.5), 12), len = [0], m = poly.length;
  for (let i = 1; i <= m; i++) len.push(len[i - 1] + Math.hypot(poly[i % m][0] - poly[i - 1][0], poly[i % m][1] - poly[i - 1][1]));
  let j = 0;
  return PT.lump(Array.from({ length: n }, (_, i) => { const d = (len[m] * i) / n; while (len[j + 1] < d) j++; const t = (d - len[j]) / (len[j + 1] - len[j]), a = poly[j], b = poly[(j + 1) % m]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }));
};
/** a small rounded lump, not quite round, about (x, y) */
const lumpAt = (x, y, r, seed = 1, n = 7) => even(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI + seed * 0.7, q = r * (1 + 0.055 * Math.sin(a * 2 + seed * 1.9) + 0.03 * Math.sin(a * 3 + seed)); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), 9);
function clipped(p, d) {
  const id = uid(p, 'pc');
  el('path', { d }, el('clipPath', { id }, p));
  return g(p, { 'clip-path': `url(#${id})` });
}

// ------------------------------------------------------------------ a pocket, and an anchor in it
const pocketOf = (pocket) => (typeof pocket === 'string' ? POCKET[pocket] : pocket);
// an outline grown by b px all round: how much of b its r takes, how much its corners' rounding, and that rounding in shares of r (shapeD's)
const GROW = { circle: [1, 0, 1], square: [1.198, 1, 0.22], triangle: [1.538, 1.732, 0.26] };
const grownD = (shape, x, y, r, b) => { const [f, c, q] = GROW[shape] || GROW.square, R = r + b * f; return shapeD(shape, x, y, R, -90, { soft: Math.max(0.1, (r * q * SOFT + b * c) / (R * q)) }); };
/** how far a pocket's mouth stands outside the well its anchor fills, px: what still shows round a seated anchor, at any size */
const mouth = (u) => Math.max(1.6, Math.min(2.1, 0.11 * u), 0.042 * u);
/**
 * pockets [{ x, y, pocket }] at u px a residue, as one drawing: each a shaped well in the floor. Its mouth is a little wider
 * than the well (whose size makes the fit) and slopes in, shaded on the upper left and lit across from it, with a dark line
 * all round it and a worn rim outside: an anchor seated in the well leaves the slope and the line showing round it.
 */
function wells(p, list, u, S) {
  const D = (dr, dx = 0, dy = dx * 1.2) => list.map((w) => { const P = pocketOf(w.pocket); return grownD(P.shape, w.x + dx, w.y + dy, P.r * u, dr); }).join('');
  const b = mouth(u), lw = Math.max(1.15, 0.03 * u), e = Math.max(1.1, 0.075 * u), t = 0.13 * lw, rim = D(b, t), id = uid(p, 'pc');   // (t: the line is a little heavier on the side of the light, as a hollow's is)
  const s = 0.5 * b + 0.04 * u * Math.max(0, Math.min(1, (u - 20) / 25));   // (small, the well's dark shape carries it: less of the lit slope)
  return `<path d="${D(b + lw + e)}" fill="${mix(S.base, S.deep, 0.35)}" stroke="${mix(S.deep, S.core, 0.5)}" stroke-width="${fx(Math.max(0.7, 0.018 * u))}" stroke-linejoin="round"/>`
    + `<path d="${D(b + lw + 0.6 * e, -0.35 * e)}" fill="${mix(S.base, S.paper, 0.5)}"/><path d="${D(b + lw)}" fill="${S.ink}"/><path d="${rim}" fill="${mix(S.deep, S.base, 0.2)}"/>`
    + `<clipPath id="${id}"><path d="${rim}"/></clipPath><g clip-path="url(#${id})"><path d="${D(0.02 * u, -s)}" fill="${mix(S.core, S.ink, 0.42)}"/>`
    + (u < 34 ? '' : `<path d="${D(-0.13 * u, -0.05 * u)}" fill="none" stroke="${mix(S.core, S.deep, 0.3)}" stroke-width="${fx(Math.max(0.6, 0.016 * u))}" opacity="0.8"/>`) + '</g>';
}
/**
 * pocketHole(p, { x, y, u, pocket, role = 'self' })
 * A pocket: a shaped well in the floor, its rim worn round, its upper-left wall in the shade that wall throws and the
 * opposite wall lit. pocket: a POCKET name or { shape, r }.
 */
export function pocketHole(p, { x, y, u, pocket, role = 'self' }) { put(p, wells(p, [{ x, y, pocket }], u, setOf(role))); }

/**
 * seatShade(p, { shape, x, y, r, role = 'self' }) → grp
 * An anchor seated in its pocket: the rim's shade (the groove's, from `role`) across its upper left.
 */
export function seatShade(p, { shape, x, y, r, role = 'self' }) {
  const grp = g(p);
  const c = clipped(grp, anchorD(shape, x, y, r));
  const e = Math.max(1.6, 0.3 * r);
  el('path', { d: anchorD(shape, x, y, r * 1.8) + anchorD(shape, x + 0.55 * e, y + 0.83 * e, r * 1.02), fill: grooveTone(role).dark, 'fill-opacity': 0.5, 'fill-rule': 'evenodd' }, c);
  return grp;
}

// ------------------------------------------------------------------ the platform
const WALL = { r: 0.36, pitch: 0.78, band: 0.46 };                 // a wall's helix: radius, rise of a turn, ribbon width
const AXIS = {                                                     // the two helices' centre lines; the lower one is kinked, as α2 is
  up: [[-4.5, -0.93], [-3, -1.02], [-1, -1.07], [1, -1.07], [3, -1.02], [4.5, -0.9]],
  lo: [[-4.5, 0.9], [-3, 1.03], [-1.2, 1.07], [0.6, 1.08], [1.9, 1.0], [3, 1.03], [4.5, 0.88]],
};
const axisAt = (() => {
  const made = {};
  return (k, x) => {
    const P = (made[k] ||= I.flat(I.spline(AXIS[k], false, 0.5), 14));
    let i = 1; while (i < P.length - 1 && P[i][0] < x) i++;
    const a = P[i - 1], b = P[i], t = (x - a[0]) / (b[0] - a[0] || 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l };
  };
})();
const ridgeAt = (k) => [GROOVE.ridge.at[k] - 5, axisAt(k ? 'lo' : 'up', GROOVE.ridge.at[k] - 5).y];

/**
 * An α helix as a ribbon wound right-handed round its axis, n and a half turns of it from x0 to x1: path data for its far
 * turns, its near turns, their shade and their light. axis(x) → { x, y, tx, ty }; r its radius, w the ribbon's width.
 */
function ribbonD(axis, x0, x1, n, r, w) {
  const p = (x1 - x0) / (n + 0.5);
  const band = (i, a0, a1, w0 = -0.5, w1 = 0.5) => {
    const edge = (f) => Array.from({ length: 7 }, (_, j) => {
      const a = a0 + ((a1 - a0) * j) / 6, A = axis(x0 + p * (i + a / (2 * Math.PI)) + f * w), q = -r * Math.cos(a);
      return [(A.x - A.ty * q) * Q, (A.y + A.tx * q) * Q];
    });
    return `${smoothD(edge(w0), false)}L${smoothD(edge(w1).reverse(), false).slice(1)}Z`;
  };
  const all = (m, ...a) => Array.from({ length: m }, (_, i) => band(i, ...a)).join('');
  return { far: all(n, Math.PI, 2 * Math.PI), near: all(n + 1, 0, Math.PI), shade: all(n + 1, 0.6 * Math.PI, Math.PI), light: all(n + 1, 0.16 * Math.PI, 0.46 * Math.PI, -0.36, 0.08) };
}
const helixD = (k) => I.memo(`groove/helix/${k}`, () => { const x = AXIS[k][AXIS[k].length - 1][0] - 0.2; return ribbonD((q) => axisAt(k, q), -x, x, Math.round((2 * x) / WALL.pitch - 0.5), WALL.r, WALL.band); });
/** ribbons painted (path data in one string each): their far turns dark, their near turns lit from the upper left; lw px, at scale k */
const ribbonSvg = (H, S, k, lw) => `<path d="${H.far}" fill="${mix(S.deep, S.core, 0.6)}" stroke="${mix(S.ink, S.core, 0.25)}" stroke-width="${fx(Math.min(0.9, lw * 0.6) / k)}" stroke-linejoin="round"/>`
  + `<path d="${H.near}" fill="${S.ink}" stroke="${S.ink}" stroke-width="${fx(lw / k)}" stroke-linejoin="round"/><path d="${H.near}" fill="${mix(S.base, S.deep, 0.12)}"/>`
  + `<path d="${H.shade}" fill="${mix(S.deep, S.core, 0.12)}"/>${H.light ? `<path d="${H.light}" fill="${mix(S.base, S.paper, 0.62)}"/>` : ''}`;
/** the ribbon's line, px, at u px a residue: a fine one where the turns lie close */
const ribbonLine = (u) => Math.max(0.85, Math.min(2.2, 0.55 + 0.0265 * u));
// the sheet: eight strands side by side, crossing under the helices on a slant
const SLAB = [[-4.86, -1.24], [-4.35, -1.53], [-3.5, -1.56], [-2.75, -1.47], [-1.95, -1.58], [-1.1, -1.6], [-0.35, -1.5], [0.5, -1.58], [1.35, -1.61], [2.1, -1.51], [2.95, -1.59], [3.8, -1.57], [4.5, -1.42], [5.05, -1.02], [5.24, -0.42], [5.16, 0.2], [5.22, 0.78], [4.9, 1.28], [4.3, 1.54], [3.45, 1.6], [2.65, 1.5], [1.8, 1.6], [0.95, 1.61], [0.2, 1.5], [-0.65, 1.59], [-1.5, 1.61], [-2.25, 1.51], [-3.1, 1.6], [-3.95, 1.56], [-4.7, 1.36], [-5.14, 0.92], [-5.26, 0.32], [-5.15, -0.25], [-5.2, -0.78]];
const slabD = I.toD(even(scaled(SLAB), 40), 2);
const strandD = (x, hh = 1.44) => { const s = 0.458 * hh; return `M${[[x + s - 0.24, -hh], [x + s + 0.24, -hh], [x - s + 0.24, hh], [x - s - 0.24, hh]].map(([a, b]) => `${I.fx(a * Q, 2)} ${I.fx(b * Q, 2)}`).join('L')}Z`; };
const strandsD = Array.from({ length: 8 }, (_, i) => strandD(-3.85 + 1.1 * i)).join('');
/** the clear, pale ground of the sheet, and the strands lying on it: flat ribbons, lit, their thickness in shade along the far edge */
const floorSet = (S) => ({ base: mix(S.base, INK.plate, 0.3), deep: mix(S.base, S.deep, 0.35), core: S.core, paper: mix(S.paper, INK.plate, 0.3), ink: S.ink });
const relief = (d, S, k) => `<path d="${d}" transform="translate(0.45 0.65)" fill="${mix(S.deep, S.core, 0.15)}" opacity="0.6"/><path d="${d}" fill="${mix(S.base, INK.plate, 0.66)}" stroke="${mix(S.deep, S.core, 0.3)}" stroke-width="${fx(0.8 / k)}" stroke-linejoin="round"/>`;
/** a piece of the floor inside the outline d: its ground and the strands on it (as a string for p) */
function floorSvg(p, d, strands, S, { k, id, depth, sw }) {
  const clip = uid(p, 'pf');
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath>${painted([PT.hand('slab', 'mhc', d, { depth })], floorSet(S), { k, id, node: p, sw })}<g clip-path="url(#${clip})">${relief(strands, S, k)}</g>`;
}

/**
 * ridgePair(p, { x, y, u, wall, spell, role = 'self' }) → grp
 * The two residues that stand on one wall of the groove whose centre is (x, y), for the receptor to meet: tall (larger)
 * or short, as `spell` spells ('TS'). wall: 0 the upper, 1 the lower.
 */
export function ridgePair(p, { x = 0, y = 0, u, wall, spell, role = 'self' }) {
  const S = setOf(role), k = u / Q, RG = GROOVE.ridge, [cx, cy] = ridgeAt(wall), at = [...spell].map((c, j) => [cx + (j ? RG.sp : -RG.sp), cy, c]);
  const RS = { base: mix(S.deep, S.core, 0.55), deep: mix(S.core, S.ink, 0.22), core: mix(S.core, S.ink, 0.55), paper: mix(S.base, S.paper, 0.3), ink: S.ink };
  return put(p, `<path d="${at.map(([a, b, c]) => I.toD(lumpAt((a + (c === 'T' ? 0.13 : 0.05)) * Q, (b + (c === 'T' ? 0.16 : 0.06)) * Q, RG.r[c] * Q, 2), 2)).join('')}" fill="${S.ink}" opacity="0.28"/>`
    + painted(at.map(([a, b, c], j) => PT.hand(`rg${wall}${j}${c}`, 'mhc', lumpAt(a * Q, b * Q, RG.r[c] * Q, 3 + j), { at: [a * Q, b * Q], depth: c === 'T' ? 1.5 : 0.8, glint: true })), RS, { k, id: 'ridge', node: p }), place(x, y, k));
}

/**
 * grooveTop(p, { x, y, u, pockets, ridge, role = 'self', pocketAt = [2, 9] }) → { grp, body, pockets[2], walls[2], ridge[2], layers, at }
 * The α1–α2 platform of MHC class I seen from above, u px per residue, centred on residue 5 at (x, y):
 * the sheet with its eight strands on the slant, the two pockets sunk in it under residues 2
 * and 9 (`pockets`: two POCKET names or { shape, r }; pocketAt: the residues they lie under, for an HLA type whose
 * first pocket takes residue 3), the two helices that wall the groove (the α1 above, the bent
 * α2 below), each a ribbon wound round its axis, and on each a pair of residues that the receptor meets, tall (larger) or
 * short, as `ridge` = [upper, lower] spells ('TS' …). Either may be [] for a platform without them.
 * Each part is its own group (to name, fade or move); grp holds them all. layers: { pockets, walls, ridge }, the groups
 * they lie in, back to front, for a figure that lays several people's pockets and ridges on one platform (pocketHole, ridgePair).
 * at: bead(i) → [x, y]; wall(pos, side) → a point on the upper (side < 0) or lower wall's crest, over residue pos (held to the
 * helix, 0.8 to 9.2, so that a leader ends on a turn of it);
 * ridge(k) → the centre of wall k's ridge pair; pocket(k) → the centre of pocket k; box; spell: `ridge`, for tcrTop().
 */
export function grooveTop(p, { x = 0, y = 0, u, pockets = [], ridge = [], role = 'self', pocketAt = [2, 9] }) {
  const { len, end, hh } = GROOVE, bx = (i) => x + (i - 5) * u, S = setOf(role), k = u / Q, W = 2 * (len + end) * u, H = 2 * hh * u;
  const grp = g(p, { class: 'fk-groove' }), body = g(grp), holes = g(grp), wallL = g(grp), ridgeL = g(grp);
  put(body, floorSvg(body, slabD, strandsD, S, { k, id: 'slab', depth: 2.6 }), place(x, y, k));
  const pk = pockets.map((pocket, i) => { const q = g(holes); pocketHole(q, { x: bx(pocketAt[i]), y, u, pocket, role: S }); return q; });
  const walls = ['up', 'lo'].map((key) => {
    const mid = Array.from({ length: 9 }, (_, i) => { const A = axisAt(key, -3.9 + (7.8 * i) / 8); return [A.x * Q, A.y * Q]; });
    // (the shade it throws on the sheet, then the ribbon)
    return put(wallL, `<path d="${smoothD(mid, false)}" transform="translate(0.9 1.7)" fill="none" stroke="${S.core}" stroke-width="${2 * WALL.r * Q}" stroke-linecap="round" opacity="0.32"/>${ribbonSvg(helixD(key), S, k, ribbonLine(u))}`, place(x, y, k));
  });
  const rg = ridge.map((spell, wall) => ridgePair(ridgeL, { x, y, u, wall, spell, role: S }));
  const at = {
    bead: (i) => [bx(i), y],
    wall: (pos, side) => { const q = Math.max(0.8, Math.min(9.2, pos)); return [bx(q), y + axisAt(side < 0 ? 'up' : 'lo', q - 5).y * u]; },
    ridge: (i) => { const [a, b] = ridgeAt(i); return [x + a * u, y + b * u]; },
    pocket: (i) => [bx(pocketAt[i ? 1 : 0]), y],
    box: { x0: x - W / 2, x1: x + W / 2, y0: y - H / 2, y1: y + H / 2 },
    spell: ridge,
  };
  return { grp, body, pockets: pk, walls, ridge: rg, layers: { pockets: holes, walls: wallL, ridge: ridgeL }, at };
}

/** floorTile(p, { x, y, s, seed = 1, role = 'self' }) → { grp, u }: a piece of the floor s px across about (x, y), for one pocket
 * drawn on it at u px a residue (a key's tile) */
export function floorTile(p, { x, y, s, seed = 1, role = 'self' }) {
  const u = s / 1.6, k = u / Q, grp = g(p), h = 0.77;
  const d = I.toD(I.polar(0, 0, (a) => { const c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)); return Q * h * (1.02 / Math.pow(c ** 5 + n ** 5, 0.2)) * (1 + 0.025 * Math.sin(3 * a + seed) + 0.018 * Math.sin(5 * a + 2 * seed)); }, 16), 2);
  put(grp, floorSvg(grp, d, [-0.98, 0.02, 1.02].map((c) => strandD(c, 1)).join(''), setOf(role), { k, id: `tile${seed}`, depth: 1.5 }), place(x, y, k));
  return { grp, u };
}

// ------------------------------------------------------------------ the peptide
/** an anchor's tone: it points away, into the floor */
const down = (S) => ({ base: mix(S.base, S.deep, 0.42), deep: mix(S.deep, S.core, 0.3), core: S.core, paper: mix(S.paper, S.base, 0.45), ink: S.ink });
/** an anchor's outline about residue place x, in Q */
const anchorOut = (shape, x) => (shape === 'circle' ? I.toD(even(Array.from({ length: 8 }, (_, i) => [(x + ANCHOR.circle * Math.cos((i * Math.PI) / 4)) * Q, ANCHOR.circle * Math.sin((i * Math.PI) / 4) * Q]), 8), 2) : anchorD(shape, x * Q, 0, ANCHOR[shape] * Q));
// the backbone's middle line, winding a little to each side of the row of residues
const BACK = [[-4.1, 0.06], [-3.5, -0.1], [-3, 0.02], [-2.45, 0.1], [-2, -0.04], [-1.5, -0.1], [-1, 0.02], [-0.5, 0.1], [0, 0], [0.5, -0.1], [1, 0.02], [1.5, 0.1], [2, -0.02], [2.5, -0.1], [3, 0.03], [3.5, 0.08], [4, 0]];
/** a residue of neither the face nor the anchors, lying low: [off the row, radius] */
const LOW = [0, [0.03, 0.2], [-0.04, 0.19], [0.05, 0.18], [0.04, 0.19], [-0.04, 0.185], [0.04, 0.18], [0.05, 0.19], [-0.05, 0.175], [0, 0.19]];
/** an anchor of a peptide that lies along the row, as a part: at residue place x */
const anchorPart = (shape, x = 0) => PT.hand(`a${fx(x)}${shape}`, 'pep', anchorOut(shape, x), { at: [x * Q, 0], depth: 1.5, glint: true });
/**
 * anchorTop(p, { x, y, u, shape, role = 'hot', groove = 'self', seated = false, rot = 0 }) → grp
 * One anchor on its own about (x, y), as peptideTop draws it (a key's tile, a test of a fit): seated, with its pocket's
 * rim shade on it, or turned by rot degrees, resting on a pocket that does not take it.
 */
export function anchorTop(p, { x = 0, y = 0, u, shape, role = 'hot', groove = 'self', seated = false, rot = 0 }) {
  const grp = g(p, { transform: `translate(${fx(x)} ${fx(y)})${rot ? ` rotate(${fx(rot)})` : ''}` }), k = u / Q;
  put(grp, painted([anchorPart(shape)], down(setOf(role)), { k, id: 'anchor', node: grp, rot }), { transform: `scale(${f3(k)})` });
  if (seated) seatShade(grp, { shape, x: 0, y: 0, r: ANCHOR[shape] * u, role: groove });
  return grp;
}
/**
 * peptideTop(p, { u, anchors, face, role = 'hot', groove = 'self', anchorAt = [2, 9], mutant, mutantRole = 'hot', seated = false })
 *   → { grp, shades[2], anchors[2], mutant, mutantAt, under, bead(i) }
 * A nine-residue peptide seen from above, drawn about residue 5 at (0, 0) (place it with a transform):
 * the backbone, two residues as anchor shapes (`anchors`: two ANCHOR names, at the residues `anchorAt`), a step deeper
 * since they point away, into the floor, and three as
 * the face (`face`: three FACE_SIZE letters, 'TST' …; residues 4–6, or 5–7 when the first anchor is residue 3).
 * role: 'hot' (viral) or 'pep' (self), or any role. mutant: one residue (1–9) drawn in `mutantRole` and raised (larger),
 * the rest in `role`: a self peptide with a single changed amino acid. It may be an anchor.
 * shades: the rim's shade on each anchor (in the `groove` role's ink), to show while it sits in its
 * pocket and hide while it is out. under: the shade its face throws on the floor, shown when `seated` (else hidden, for a
 * figure to show as it goes down). anchors, mutant: the two anchors and the changed residue, each { grp, recolor(role) }
 * (mutant: null without one); mutantAt, bead(i): the middle of the changed residue, of residue i.
 */
export function peptideTop(p, { u, anchors, face, role = 'hot', groove = 'self', anchorAt = [2, 9], mutant = null, mutantRole = 'hot', seated = false }) {
  const grp = g(p), S = setOf(role), M = setOf(mutantRole), k = u / Q, tf = { transform: `scale(${f3(k)})` }, f0 = anchorAt[0] === 3 ? 5 : 4;
  const more = Math.max(0, Math.min(1, (28 - u) / 12)), grow = 1 + 0.36 * more;   // (small, the low residues are drawn larger, so that nine can be counted)
  const res = (i) => {
    const c = i >= f0 && i <= f0 + 2 ? face[i - f0] : null, [y, r] = c ? [0, 0.27 * FACE_SIZE[c]] : anchorAt.includes(i) ? [0, ANCHOR[anchors[anchorAt.indexOf(i)]]] : [LOW[i][0], LOW[i][1] * grow];
    return { i, x: i - 5, y, r: i === mutant && !anchorAt.includes(i) ? Math.max(0.33 + 0.06 * more, r * 1.22) : r, tall: c === 'T' || i === mutant, c };
  };
  const lumpOf = (q) => PT.hand(`r${q.i}${fx(q.r)}`, 'pep', lumpAt(q.x * Q, q.y * Q, q.r * Q, q.i + 1), { at: [q.x * Q, q.y * Q], depth: q.tall ? 1.9 : 1, glint: true });
  const all = Array.from({ length: 9 }, (_, j) => res(j + 1)), up = all.filter((q) => !anchorAt.includes(q.i) && (q.c || q.i === mutant)), rest = all.filter((q) => !anchorAt.includes(q.i) && q.i !== mutant);
  const under = put(grp, `<path d="${up.map((q) => { const h = q.tall ? 0.17 : q.c === 'S' ? 0.07 : 0.09; return I.toD(lumpAt((q.x + h) * Q, (q.y + 1.25 * h) * Q, q.r * Q, 2), 2); }).join('')}" fill="${INK.pen}" opacity="0.26"/>`, { ...tf, ...(seated ? {} : { opacity: 0, style: 'visibility:hidden' }) });
  const back = smoothD(scaled(BACK), false), o = (id) => ({ k, id: `pep/${id}`, node: grp });
  put(grp, `<path d="${back}" fill="none" stroke="${S.ink}" stroke-width="${fx(1.8 + Math.max(1.5, Math.min(2.6, 0.9 + 0.03 * u)) / k)}" stroke-linecap="round"/><path d="${back}" fill="none" stroke="${mix(S.base, S.deep, 0.35)}" stroke-width="1.8" stroke-linecap="round"/>`
    + `<path d="${back}" transform="translate(-0.1 -0.42)" fill="none" stroke="${mix(S.base, S.paper, 0.45)}" stroke-width="0.32" stroke-linecap="round"/>${painted(rest.sort((a, b) => !!a.c - !!b.c).map(lumpOf), S, o('row'))}`, tf);
  /** one residue as a group of its own */
  const own = (part, set, id) => { const q = g(grp, tf), draw = (s) => { q.innerHTML = painted([part], s, o(id)); }; draw(set); return { grp: q, recolor: (r) => draw(id === 'a' ? down(setOf(r)) : setOf(r)) }; };
  const solids = anchorAt.map((i, j) => own(anchorPart(anchors[j], i - 5), down(i === mutant ? M : S), 'a'));
  let mut = null;
  if (mutant != null) mut = anchorAt.includes(mutant) ? solids[anchorAt.indexOf(mutant)] : own(lumpOf(res(mutant)), M, 'm');
  const shades = anchorAt.map((i, j) => seatShade(grp, { shape: anchors[j], x: (i - 5) * u, y: 0, r: ANCHOR[anchors[j]] * u, role: groove }));
  const bead = (i) => { const q = res(i); return [q.x * u, q.y * u]; };
  return { grp, shades, anchors: solids, mutant: mut, mutantAt: mutant != null ? bead(mutant) : null, under, bead };
}

// ------------------------------------------------------------------ the groove as a tile
const MINI_EMPH = { subject: 0, context: 0.42, faint: 0.66 };
/**
 * peptideMini(p, { px0, px1, y, u, anchors, role = 'hot', seated = true, groove = 'self', mutant, mutantRole = 'hot' }) → grp
 * The peptide at a tile's size: a backbone, seven small residues and its two anchors, which stand over px0 and px1
 * (a grooveMini's `px`). seated: its anchors carry the pockets' rim shade. mutant: a residue (1–9) in `mutantRole`.
 * Drawn light (about ten nodes), for a table of them.
 */
export function peptideMini(p, { px0, px1, y, u, anchors, role = 'hot', seated = true, groove = 'self', mutant = null, mutantRole = 'hot' }) {
  const grp = g(p, { class: 'fk-peptide-mini' }), S = setOf(role), M = setOf(mutantRole), step = (px1 - px0) / 7, bx = (i) => px0 + (i - 2) * step;
  const bw = Math.max(1.6, 0.11 * u), line = `M${fx(bx(1))},${fx(y)}H${fx(px1)}`;
  el('path', { d: line, fill: 'none', stroke: S.ink, 'stroke-width': fx(bw + 1.2), 'stroke-linecap': 'round' }, grp);
  el('path', { d: line, fill: 'none', stroke: mix(S.base, S.deep, 0.7), 'stroke-width': fx(bw), 'stroke-linecap': 'round' }, grp);
  let d = '';
  for (let i = 1; i <= 8; i++) if (i !== 2 && i !== mutant) d += I.toD(I.ellipse(bx(i), y, (i === 5 ? 0.17 : 0.125) * u, (i === 5 ? 0.16 : 0.12) * u, i * 37), 2);
  el('path', { d, fill: S.base, stroke: S.ink, 'stroke-width': 0.7 }, grp);
  if (mutant != null && mutant !== 2 && mutant !== 9) el('path', { d: I.toD(I.ellipse(bx(mutant), y, 0.22 * u, 0.21 * u, 20), 2), fill: M.base, stroke: M.ink, 'stroke-width': 0.9 }, grp);
  const as = [[px0, anchors[0], 2], [px1, anchors[1], 9]].map(([px, sh, i]) => ({ d: anchorD(sh, px, y, ANCHOR[sh] * u), d2: anchorD(sh, px + 0.1 * u, y + 0.14 * u, ANCHOR[sh] * u * 1.03), S: i === mutant ? M : S }));
  for (const a of as) el('path', { d: a.d, fill: a.S.base, stroke: a.S.ink, 'stroke-width': 1, 'stroke-linejoin': 'round' }, grp);
  // seated: the pocket's rim lays its shade across each anchor's upper left; out of it, each is in shade on its far side
  if (seated) el('path', { d: as.map((a) => a.d + a.d2).join(''), 'fill-rule': 'evenodd', fill: grooveTone(groove).dark, 'fill-opacity': 0.45 }, clipped(grp, as.map((a) => a.d).join('')));
  else for (const a of as) el('path', { d: I.halfTone(I.parse(a.d), I.LIGHT, 0.17 * u), fill: a.S.deep, 'fill-rule': 'evenodd' }, grp);
  return grp;
}

/** the outline of a platform w by h px about (0, 0), in its own units (h = 2 hh): the ends as they are, the sides drawn in to the length, and evener the shorter they are */
function miniSlab(w, h) {
  const from = 3.4, end = 5.26 - from, half = (w / h) * GROOVE.hh, side = Math.max(0.2, half - end), f = side / from, tip = Math.min(1, (half - side) / end);
  return I.toD(even(scaled(SLAB.map(([x, y]) => (Math.abs(x) <= from ? [x * f, Math.sign(y) * (1.56 + (Math.abs(y) - 1.56) * Math.min(1, f))] : [Math.sign(x) * (side + (Math.abs(x) - from) * tip), y]))), 34), 2);
}
/** the two walls of a tile, each from -half to half: the same ribbon; a small tile (not fine) has fewer, broader turns and no light on them */
function miniWalls(half, S, k, { fine, lw }) {
  const ys = [-1.16, 1.16], r = 0.315, pitch = fine ? WALL.pitch : 1.06, n = Math.max(3, Math.round((2 * half) / pitch - 0.5));
  const H = ys.map((y) => ribbonD((x) => ({ x, y, tx: 1, ty: 0 }), -half, half, n, r, fine ? WALL.band : 0.66)), both = (q) => H[0][q] + H[1][q];
  return `<path d="${ys.map((y) => `M${fx((0.3 - half) * Q)} ${fx(y * Q)}H${fx((half - 0.3) * Q)}`).join('')}" transform="translate(0.8 1.4)" fill="none" stroke="${S.core}" stroke-width="${2 * r * Q}" stroke-linecap="round" opacity="0.28"/>`
    + ribbonSvg({ far: both('far'), near: both('near'), shade: both('shade'), light: fine ? both('light') : null }, S, k, lw);
}
/**
 * grooveMini(p, { x, y, w = 96, h = 42, pockets, role = 'self', emph, highlight, lost, seated }) → { grp, px, u, box, mark, at }
 * The class I groove from above at the size of a tile, w by h px about (x, y): the sheet with its strands, the two
 * helices along its long sides (under h 38 with fewer, broader turns), and the two pockets (`pockets`: two POCKET names) with their shapes kept, so
 * that one person's six grooves can be told apart. emph takes its tones back; highlight: the one a figure is about
 * (full tone, a heavier line). lost: a groove the cell no longer makes, as a dashed outline with nothing in it but the
 * places of its pockets (with highlight: those in the deep carmine of a loss).
 * seated: { anchors: [two ANCHOR names], role = 'hot', mutant, mutantRole } draws a peptide in it (peptideMini).
 * px: the pockets' x; u: the measure its pockets and peptideMini are drawn in; mark: its upper right corner, where a
 * figure sets a verdict; at.pocket: the two pockets' centres. Drawn light (under thirty nodes), for a table of them.
 */
export function grooveMini(p, { x = 0, y = 0, w = 96, h = 42, pockets, role = 'self', emph = 'subject', highlight = false, lost = false, seated = null }) {
  const grp = g(p, { class: 'fk-groove-mini' }), S = paleSet(setOf(role), highlight ? 0 : MINI_EMPH[emph] ?? 0);
  const u = h * 0.44, px = [x - w * 0.215, x + w * 0.215], k = h / (2 * GROOVE.hh) / Q, half = (w / h) * GROOVE.hh, box = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
  const out = { grp, px, u, box, mark: [x + w / 2 - 2, y - h / 2 + 1], at: { pocket: px.map((q) => [q, y]), c: [x, y] } };
  const size = `${fx(w / h)}`, d = I.memo(`groove/mini/${size}`, () => miniSlab(w, h));
  if (lost) {
    el('path', { d, ...place(x, y, k), fill: INK.paper, 'fill-opacity': 0.5, stroke: INK.lead, 'stroke-width': f3(1.2 / k), 'stroke-dasharray': `${f3(4 / k)} ${f3(3 / k)}`, 'stroke-linejoin': 'round' }, grp);
    el('path', { d: px.map((q, i) => anchorD(pocketOf(pockets[i]).shape, q, y, pocketOf(pockets[i]).r * u)).join(''), fill: 'none', stroke: highlight ? MOL.brake.base : INK.type3, 'stroke-width': highlight ? 1.8 : 1.3, 'stroke-dasharray': '3 2.4', 'stroke-linejoin': 'round' }, grp);
    return out;
  }
  const n = Math.max(3, Math.round((2 * half - 1.6) / 1.1)), strands = Array.from({ length: n }, (_, i) => strandD((i - (n - 1) / 2) * 1.1)).join('');
  put(grp, floorSvg(grp, d, strands, S, { k, id: `mini/${size}`, depth: 2.6, sw: highlight ? 1.35 : 1 }), place(x, y, k));
  put(grp, wells(grp, px.map((q, i) => ({ x: q, y, pocket: pockets[i] })), u, S));
  put(grp, miniWalls(half - 0.92, S, k, { fine: h >= 38, lw: highlight ? 1.15 : 0.9 }), place(x, y, k));
  if (seated) out.peptide = peptideMini(grp, { px0: px[0], px1: px[1], y, u, anchors: seated.anchors, role: seated.role || 'hot', seated: true, groove: role, mutant: seated.mutant ?? null, mutantRole: seated.mutantRole || 'hot' });
  return out;
}

// ------------------------------------------------------------------ the groove in a round window
/**
 * grooveWindow(p, { x, y, r, role = 'pep', mutant = null, mutantRole = 'hot', groove = 'self', rim }) → grp
 * A round window of radius r on a peptide lying in its groove, seen from above and tipped a little: five residues between
 * the two helices. A marker's sign for an antigen as the T cell meets it, legible from r 14. role: the peptide's; mutant:
 * which of the five (0–4) is the changed one, larger, in `mutantRole`. rim: the width of the window's edge.
 */
const TIP = -14, IN_WINDOW = [[-1.95, 0.04, 0.46], [-1, -0.07, 0.52], [0, 0.05, 0.55], [1, -0.07, 0.5], [1.95, 0.05, 0.46]];
export function grooveWindow(p, { x = 0, y = 0, r, role = 'pep', mutant = null, mutantRole = 'hot', groove = 'self', rim = null }) {
  const w = rim ?? Math.max(1.9, r * 0.07), q = r - w / 2, u = q * 0.39, k = u / Q, S = setOf(groove), P = setOf(role), M = setOf(mutantRole);
  const grp = g(p, { transform: `translate(${fx(x)} ${fx(y)})`, class: 'fk-groove-window' }), inn = clipped(grp, circleD(0, 0, q)), art = g(inn, { transform: `rotate(${TIP}) scale(${f3(k)})` });
  const H = I.memo('groove/window', () => { const s = [-1, 1].map((sg) => ribbonD((a) => ({ x: a, y: sg * 1.86, tx: 1, ty: 0 }), -3.1, 3.1, 5, 0.62, 0.66)); return Object.fromEntries(['far', 'near', 'shade', 'light'].map((n) => [n, s[0][n] + s[1][n]])); });
  const o = (id) => ({ k, id: `window/${id}`, node: grp, sw: Math.max(0.8, Math.min(1.35, r / 26)) });
  const lump = ([a, b, rr], i, f = 1) => PT.hand(`w${i}${f}`, 'pep', lumpAt(a * Q, b * Q, rr * f * Q, i + 2), { at: [a * Q, b * Q], depth: f > 1 ? 2.4 : 1.8, glint: r >= 24 });
  put(art, `<rect x="-30" y="-30" width="60" height="60" fill="${floorSet(S).base}"/>${relief([-2.6, -1.5, -0.4, 0.7, 1.8, 2.9].map((a) => strandD(a, 3)).join(''), S, k)}`
    + `<path d="M-30 -18.6H30M-30 18.6H30" transform="translate(0.9 2)" stroke="${S.core}" stroke-width="12" opacity="0.32"/>${ribbonSvg(H, S, k, Math.max(0.8, Math.min(1.5, r / 26)))}`
    + `<path d="M-30 0H30" stroke="${P.ink}" stroke-width="${fx(2.6 + 1.6 / k)}"/><path d="M-30 0H30" stroke="${mix(P.base, P.deep, 0.5)}" stroke-width="2.6"/>`
    + painted(IN_WINDOW.map((c, i) => (i === mutant ? null : lump(c, i))).filter(Boolean), P, o('row'))
    + (mutant != null ? painted([lump(IN_WINDOW[mutant], mutant, 1.36)], M, o('mut')) : ''));
  el('circle', { cx: 0, cy: 0, r: fx(q), fill: 'none', stroke: INK.pen, 'stroke-width': fx(w) }, grp);
  return grp;
}

// ------------------------------------------------------------------ the receptor on the groove
// Its two variable domains in a frame along the line from the lower wall's ridge to the upper wall's: Vα over the
// lower wall and the peptide's first half, Vβ over the upper wall and its second half, meeting between them.
const LOBE = {
  seam: [[0.02, 0.96], [0.2, 0.42], [-0.14, -0.35], [-0.04, -0.98]],
  a: [[-0.7, -1.06], [-1.5, -1.1], [-2.3, -0.98], [-2.84, -0.55], [-2.9, 0.04], [-2.5, 0.6], [-1.76, 0.98], [-0.86, 1.08]],
  b: [[0.74, 1.08], [1.5, 1.1], [2.26, 0.98], [2.82, 0.54], [2.9, -0.06], [2.48, -0.62], [1.74, -1.0], [0.84, -1.08]],
};
const DIAG = (() => { const up = ridgeAt(0), lo = ridgeAt(1); return Math.atan2(up[1] - lo[1], up[0] - lo[0]); })();
const onDiag = ([x, y]) => [x * Math.cos(DIAG) - y * Math.sin(DIAG), x * Math.sin(DIAG) + y * Math.cos(DIAG)];
const lobeD = (pts) => scaled(pts.map(onDiag));
const outlineD = () => I.memo('groove/tcr', () => smoothD(lobeD([LOBE.seam[3], ...LOBE.a, LOBE.seam[0], ...LOBE.b])));
// Its six loops: two from each domain to its wall, and one from each to the peptide's face, where Vα's closes on residue 4
// and Vβ's, the longer, on residues 5 and 6, pinched between them. Round every residue it reads a loop makes a turn cut to
// the height it expects there: wide for a tall one, close for a short.
const TURN = { w: 0.14, wall: 0.097, face: 0.067 };                    // the chain's width; from an expected residue's edge to the chain's middle
/** the middle line of the loops of a receptor that reads these walls and this face (path data, in Q): on the walls, and on the face */
function loopsOf(spell, face) {
  const RG = GROOVE.ridge, turn = ([x, y, r]) => circleD(x * Q, y * Q, r * Q);
  const walls = [1, 0].flatMap((w) => { const [cx, cy] = ridgeAt(w); return [...spell[w]].map((c, j) => [cx + (j ? RG.sp : -RG.sp), cy, RG.r[c] + TURN.wall]); });
  const [r4, r5, r6] = [...face].map((c) => 0.27 * FACE_SIZE[c] + TURN.face), arc = (x, r, way) => { const shut = r > 0.33 ? 42 : 33; return Array.from({ length: 9 }, (_, i) => { const a = I.rad(way + shut + (45 - shut / 4) * i); return [x + r * Math.cos(a), r * Math.sin(a)]; }); };
  const mid = (1 + r5 - r6) / 2, pinch = 0.095;
  return { walls: walls.map(turn).join(''), face: turn([-1, 0, r4]) + smoothD(scaled([...arc(0, r5, 0), [mid, -pinch], ...arc(1, r6, 180), [mid, pinch]])) };
}
/** the chain painted along d: its ink, its shaded side, its body and its light */
const loopSvg = (d, k) => { const G = MOL.cdr, w = TURN.w * Q, line = (color, sw, q = 0) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${fx(sw)}"${q ? ` transform="translate(${fx(I.LIGHT[0] * q)} ${fx(I.LIGHT[1] * q)})"` : ''}/>`; return line(INK.pen, w + 2.3 / k) + line(G.deep, w) + line(G.base, w * 0.74, w * 0.13) + line(G.paper, w * 0.2, w * 0.24); };
/**
 * tcrTop(p, { at, u, walls, face = 'TST' }) → { grp, shadow, reach, outline, at: { top, rim, loops: [6], zones: [3] } }
 * A T-cell receptor as it lies across a grooveTop (pass its `at`), seen from above and let through, so that what it
 * touches shows: Vα (pale blue) over the lower wall's left and the peptide's first half, Vβ (deeper) over the upper
 * wall's right and the second half; and its six loops in gold, each closed round the residues it reads: two on each
 * wall's ridge pair (the first and second loops of a chain) and the two third loops on the peptide's face.
 * walls ([upper, lower], as grooveTop's `ridge`; the groove's own by default) and face: what this receptor is cut to read:
 * wide turns for tall residues, close for short.
 * shadow: what it throws on the groove, hidden, to show while it is held off. reach: the elements that hold the face's loops,
 * to move together (`transform`, 10 units to a residue) when they alone go down. outline: its contour as path data in px about
 * the groove's centre (for a ring round it). at.top: the footprint's highest point; at.rim: a point on its upper edge near
 * the middle, for a leader; at.zones: the three places of contact (upper ridge, the peptide's face, lower ridge).
 */
export function tcrTop(p, { at, u, walls = null, face = 'TST' }) {
  const [cx, cy] = at.bead(5), k = u / Q, tf = place(cx, cy, k), grp = g(p, { class: 'fk-tcr-top' }), all = outlineD();
  const spell = walls || (at.spell && at.spell.length === 2 ? at.spell : ['TS', 'ST']), loops = loopsOf(spell, face);
  const seam = LOBE.seam, lobes = [lobeD([...seam, ...LOBE.a]), lobeD([...seam.slice().reverse(), ...LOBE.b])], [dA, dB] = lobes.map((q) => smoothD(q));
  const inner = (pts, c) => `<path d="${I.halfTone([even(pts, 24)], I.LIGHT, 3.4)}" fill="${c}" fill-rule="evenodd" fill-opacity="0.3"/>`;
  // the domains' tint leaves each loop's eye open, so that what it closes on keeps its own colour
  const [eyes, eyesF, under] = ['ey', 'ef', 'us'].map((n) => uid(p, n)), open = 'M-60-60H60V60H-60Z';
  const shadow = put(grp, `<clipPath id="${under}"><path d="${slabD}"/></clipPath><g clip-path="url(#${under})"><path d="${all}" transform="translate(4 5.4)" fill="${INK.pen}" opacity="0.2"/></g>`, { ...tf, opacity: 0, style: 'visibility:hidden' });   // (it falls on the platform alone)
  const art = put(grp, `<clipPath id="${eyes}"><path d="${open}${loops.walls}" clip-rule="evenodd"/></clipPath><clipPath id="${eyesF}"><path class="fk-reach" d="${open}${loops.face}" clip-rule="evenodd"/></clipPath>`
    + `<g clip-path="url(#${eyes})"><g clip-path="url(#${eyesF})"><path d="${dA}" fill="${MOL.tcra.base}" fill-opacity="0.46"/><path d="${dB}" fill="${MOL.tcrb.base}" fill-opacity="0.5"/>${inner(lobes[0], MOL.tcra.core)}${inner(lobes[1], MOL.tcrb.core)}`
    + `<path d="${smoothD(lobeD(seam), false)}" fill="none" stroke="${MOL.tcrb.core}" stroke-width="${fx(1.2 / k)}" stroke-linecap="round"/></g></g>`
    + `<path d="${I.ring(I.parse(all), Math.max(1.6, 0.04 * u) / k, I.LIGHT, 2)}" fill="${INK.pen}" fill-rule="evenodd"/>${loopSvg(loops.walls, k)}<g class="fk-reach">${loopSvg(loops.face, k)}</g>`, tf);
  const to = ([a, b]) => [cx + a * u, cy + b * u], RG = GROOVE.ridge, ridge = (w) => [-1, 1].map((q) => { const [a, b] = ridgeAt(w); return to([a + q * RG.sp, b]); });
  const top = I.flat(I.parse(all)[0], 6).reduce((a, b) => (b[1] < a[1] ? b : a));
  return {
    grp, shadow, reach: [...art.querySelectorAll('.fk-reach')], outline: I.toD(I.mapChain(I.parse(all)[0], ([a, b]) => [a * k, b * k]), 2),
    at: { top: to([top[0] / Q, top[1] / Q]), rim: to(GROOVE.rim), loops: [...ridge(0), ...ridge(1), to([-1, 0]), to([0.5, 0])], zones: [at.ridge(0), [cx, cy], at.ridge(1)] },
  };
}
