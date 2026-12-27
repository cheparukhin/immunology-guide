//# allFunctionsCalledOnLoad
// Focus kit · molecules at molecular scale, drawn with the pen from the traced shapes (shapes.js).
// Every molecule stands on its foot: (x, y) is where it leaves its cell's membrane (the membrane's outer face), s is
// px per nm, dir is the way it grows into the cleft (+1 down, from a cell above; -1 up, from a cell below). A molecule
// on the other cell is the same molecule turned half round. With the membranes' outer faces SYN.gap * s apart, every
// pair meets: the receptor's long loops round the peptide's raised bead, PD-1 on PD-L1, CD28 and CTLA-4 on B7, CD8 on
// alpha3, CD4 on beta2. Domains keep their traced size; what a cleft of 18 nm asks for is taken up by the stalks.
// Each function returns { grp, at, ... } with named points (px) for leaders and named groups for the parts a figure
// may fade, move or name.
//   opts common to all: { x, y, s = 10, dir, th = SYN.th (membrane, nm), tm = true (the helix through the membrane),
//   labels = 'auto' (domain names when a domain is >= 30 px wide), emph ('subject' | 'context' | 'faint' or 0..1: the
//   tones are taken back and the line greys, the molecule stays opaque), opacity (the group's, when a figure wants one) }
// How it is drawn. A traced part is a wash, its traced half tone, a light and an inner line; one ink contour runs
// under all the parts of a group, thin toward the light and swelling away from it. By px per ångström k = s / 10: from
// 0.62 the smooth outlines with their shade and light, from 1.75 a wash that settles; below 0.62 the small outlines,
// flat. No texture except even hatching on a cut face. A part turned for the other cell, swung by more than 25
// degrees or drawn by hand has its half tone worked out by the pen for the light it stands in.
import { el, g, fx, polyD, polar, D2R } from './svg.js';
import { MOL, ROLE, INK, roleSet, mix, quiet, inkAt, innerInk, emphOf, washOf, luminance, T } from './tokens.js';
import { IG, RULES, put, solid, domainLabel, chain, antigenHeadD, antigenDrop, membraneLevel } from './glyphs.js';
import * as I from './ink.js';
import { MOLECULES as LIB } from './shapes.js';

/** synapse geometry (nm): the gap between the two membranes' outer faces, a bilayer's thickness (each grows from its
 *  outer face into its own cell, and is about as thick as an Ig domain is tall), and the heights the
 *  pairs are built to: the receptor's reach and class I's crest (they sum to the gap), PD-L1's top, alpha3's middle */
export const SYN = Object.freeze({ gap: 18, th: 4, tcrTip: 10.2, mhcTop: 7.8, pdl1Top: 12.8, a3Mid: 2.64 });
/**
 * A synapse at s px per nm, centred on y = 0 (a molecular loupe's local units): the T cell's membrane
 * above, the other cell's below, their outer faces SYN.gap apart.
 * → { th (membrane thickness), level (the level such a membrane is drawn at), yT, yB (the membranes' centre lines, for membrane()), yTf, yBf (their
 *   outer faces: the feet of the molecules, dir +1 from yTf, -1 from yBf), yChip (the signal-chip row
 *   inside the T cell, above its membrane) }
 */
export function synapseBands(s) {
  const th = SYN.th * s;
  const yT = -SYN.gap * s / 2 - th / 2, yB = SYN.gap * s / 2 + th / 2;
  return { th, level: membraneLevel(th), yT, yB, yTf: yT + th / 2, yBf: yB - th / 2, yChip: yT - th / 2 - 2.8 * s };
}

// ================================================================== the painter (strings, in ångströms)
const f1 = (v) => I.fx(v, 1), f2 = (v) => I.fx(v, 2);
const LINE = RULES.line;
/** which outline suits k px per ångström, and how richly it is painted */
const levelFor = (k) => (k >= 0.62 ? 'M' : 'S');
const paintFor = (k) => (k >= 1.75 ? 'L' : k >= 0.62 ? 'M' : 'S');
const bucket = (rot) => ((Math.round(rot / 5) * 5) % 360 + 360) % 360;
const setOf = (chain) => MOL[chain] || MOL.cyt;
const SMALL = new Set(['cdr', 'phosphate', 'glycan', 'knob']);
const boxes = new WeakMap();
/** a part's box [x0, y0, x1, y1] in its own units */
function boxOf(pt) {
  let b = boxes.get(pt);
  if (!b) { const t = pt.M || pt.S; boxes.set(pt, b = I.polyBox(I.parse(t.outline).flatMap((ch) => I.flat(ch, 4)))); }
  return b;
}
const mapD = (d, fn, p = 1) => I.parse(d).map((ch) => I.toD(I.mapChain(ch, fn), p)).join('');
let partSeq = 0;
/**
 * A part with every point sent through fn. keep: true for a move that leaves the light where it was (a shift): the
 * traced shade goes with it. Otherwise (a turn, a mirror, a stretch) the pen shades it again.
 */
function mapPart(pt, fn, keep = false) {
  const lv = (t) => (t ? { outline: mapD(t.outline, fn), shade: keep && t.shade ? t.shade.map((d) => (d ? mapD(d, fn) : d)) : undefined, light: keep && t.light ? mapD(t.light, fn) : undefined, lines: t.lines ? t.lines.map((d) => mapD(d, fn)) : undefined } : undefined);
  return { ...pt, id: `${pt.id}~${++partSeq}`, at: fn(pt.at), M: lv(pt.M), S: lv(pt.S), pen: keep ? pt.pen : true };
}
const moved = new WeakMap();
/** a traced part shifted by (dx, dy) ångströms, its shade with it */
function movePart(pt, dx, dy) {
  if (!dx && !dy) return pt;
  const key = `${dx}/${dy}`; let m = moved.get(pt);
  if (!m) moved.set(pt, m = new Map());
  let q = m.get(key);
  if (!q) m.set(key, q = mapPart(pt, ([x, y]) => [x + dx, y + dy], true));
  return q;
}
/** a part drawn by hand: an outline (a chain or path data, in ångströms) that the pen shades for the light it stands in;
 *  glint: the light on its shoulder too; unit: for a row of beads in one outline, the width of one */
function hand(id, chain, outline, { at = [0, 0], depth = null, tag = '', glint = false, unit = null } = {}) {
  const lv = { outline: typeof outline === 'string' ? outline : I.toD(outline, 2) };
  return { id, chain, name: id, at, tag, pen: true, depth, glint, unit, M: lv, S: lv };
}
// (one way round, as the traced outlines run: the contours of a group share one path, and two windings would cut holes in it)
const lump = (pts, t = 0.5) => I.spline(I.polyArea(pts) < 0 ? pts.slice().reverse() : pts, true, t);

// the library's molecules that stand the other way: its own tracing where it has one, else the same parts turned
// half round and shaded again by the pen
const TWIN = { tcr: 'tcr_up', tcr_up: 'tcr', pmhc_open: 'pmhc_down', pmhc_down: 'pmhc_open', igg: 'igg_down', igg_down: 'igg' };
const half = ([x, y]) => [-x, -y];
const turnedMols = new Map();
function halfTurn(key) {
  if (TWIN[key]) return LIB[TWIN[key]];
  let m = turnedMols.get(key);
  if (!m) { const src = LIB[key]; turnedMols.set(key, m = { ...src, parts: src.parts.map((p) => mapPart(p, half)) }); }
  return m;
}

/**
 * One part → its drawing (a string); its share of the ink contour goes to `acc`.
 * o: { k, rot (page rotation of its group, degrees), flip (its group is mirrored left to right), emph, id (cache key of its molecule), level, paint, tones(part),
 *      emphOf(part), sw, inner (the line between parts at paint S), lines, pen (shade every part by the pen), node (for a settled wash at paint L) }
 */
function paintPart(pt, o, acc) {
  const t = pt[o.level] || pt.M || pt.S; if (!t) return '';
  // (the scale rounded once, for the cache's key and for what is cached under it: a line's weight never depends on who drew first)
  const { rot = 0 } = o, k = +o.k.toPrecision(3), eo = o.emphOf ? o.emphOf(pt) : null, emph = emphOf(eo == null ? o.emph : eo), rb = bucket(rot), L = I.lightIn(rb, !!o.flip), P = o.paint;
  const c = quiet((o.tones && o.tones(pt)) || setOf(pt.chain), emph), ink = inkAt(emph), inner = innerInk(c, emph);
  const px = (v) => v / k, small = SMALL.has(pt.tag);
  const sw = o.sw || LINE.mol[P === 'L' ? 0 : P === 'M' ? 1 : 2];
  const key = `${o.id}/${pt.id}/${o.level}${P}/${rb}${o.flip ? 'f' : ''}/${k}/${o.sw || 0}`;
  const add = (map, kk, d) => map.set(kk, (map.get(kk) || '') + d);
  if (pt.tag === 'section') {
    // a cut face: a pale flat wash and even, straight hatching
    const h = I.memo(key + '/sec', () => { const chs = I.parse(t.outline), box = I.polyBox(chs.flatMap((ch) => I.flat(ch, 3))); return P === 'S' || (box[2] - box[0]) * k < 9 ? '' : I.hatch(chs.map((ch) => I.flat(ch, 5)), { ang: Math.atan2(L[1], L[0]) * 180 / Math.PI, gap: px(P === 'L' ? 3.1 : 2.7), w: px(0.5), even: true, p: 2 }); });
    add(acc.stroke, `${ink}|${f2(px(sw * 1.1))}`, t.outline);
    return `<path d="${t.outline}" fill="${c.paper}" stroke="${inner}" stroke-width="${f2(px(0.8))}" stroke-linejoin="round"/>` + (h ? `<path d="${h}" fill="${mix(inner, c.paper, 0.25)}"/>` : '');
  }
  const pen = pt.pen || o.pen || o.flip || (rb > 25 && rb < 335) || !t.shade || !t.shade[0];
  const shadeD = () => (!pen ? t.shade[0] : I.memo(key + '/pen', () => { const b = boxOf(pt); return I.halfTone(I.parse(t.outline), L, pt.depth || Math.max(1.2, Math.min(9, 0.23 * Math.min(b[2] - b[0], b[3] - b[1])))); }));
  // (a part too small for a half tone to show goes without: under 0.3 px per ångström, or a loop under 9 px)
  const tiny = k <= 0.3 || (pt.unit ? pt.unit * k < 5 : small && Math.min(boxOf(pt)[2] - boxOf(pt)[0], boxOf(pt)[3] - boxOf(pt)[1]) * k < 9);
  const shade = (f) => (tiny ? '' : `<path d="${shadeD()}" fill="${mix(c.base, c.deep, f)}"${pen || pt.evenodd ? ' fill-rule="evenodd"' : ''}/>`);
  if (P === 'S') {
    add(acc.stroke, `${ink}|${f2(px(sw * 2))}`, t.outline);
    return `<path d="${t.outline}" fill="${c.base}" fill-rule="evenodd" stroke="${inner}" stroke-width="${f2(px(o.inner || 0.7))}" stroke-linejoin="round"/>` + (o.shade === false ? '' : shade(0.75)) + (o.hatch && !small && o.hatch(pt) ? hatched(pt, t, key, k, rot, c) : '');
  }
  const G = I.memo(key, () => {
    const chs = I.parse(t.outline), fo = I.swell(px(sw), L, small ? 0.7 : LINE.lo, small ? 1.3 : LINE.hi), fi = I.swell(px(sw * 0.62), L, 0.55, 1.25);
    const out = { halo: chs.map((ch) => I.halfD(ch, fo, 2)).join(''), ring: chs.map((ch) => I.halfD(ch, 0, 2) + I.halfD(ch, (x, y) => -fi(x, y), 2)).join('') };
    if (P === 'L' && !small) out.wash = I.reserve(chs, px(2.3), L, 2);
    return out;
  });
  add(acc.fill, ink, G.halo);
  let s = '';
  if (G.wash) s += `<path d="${t.outline}" fill="${c.paper}" fill-rule="evenodd"/><path d="${G.wash}" fill="${washOf(c, o.node)}"/>`;
  else s += `<path d="${t.outline}" fill="${c.base}" fill-rule="evenodd"/>`;
  s += shade(P === 'L' ? 0.62 : 0.72);
  if (P === 'L' && !pen && t.shade[1] && !small && !pt.evenodd) s += `<path d="${t.shade[1]}" fill="${c.core}" opacity="0.2"/>`;
  const glow = small ? null : !pen ? t.light : pt.glint || t.light ? I.memo(key + '/lit', () => glintOf(pt, t, L)) : null;
  if (glow) s += `<path d="${glow}" fill="${mix(c.base, c.paper, P === 'L' ? 0.5 : 0.42)}" fill-rule="evenodd"/>`;
  if (t.lines && t.lines.length && (P === 'L' || o.lines === true)) s += `<path d="${t.lines.join('')}" fill="none" stroke="${inner}" stroke-opacity="0.6" stroke-width="${f2(px(0.6))}" stroke-linecap="round"/>`;
  if (o.hatch && !small && o.hatch(pt)) s += hatched(pt, t, key, k, rot, c);
  return s + `<path d="${G.ring}" fill="${inner}" fill-rule="evenodd"/>`;
}
/** the light on the shoulder of a part the pen shades: a lens that follows its outline a little way in, on the side toward
 *  the light (one on each bead of a row) */
const glintOf = (pt, t, L) => { const chs = I.parse(t.outline); return (pt.unit ? chs : chs.slice(0, 1)).map((ch) => glintIn(I.flat(ch, 5), pt.unit ? null : boxOf(pt), L)).join(''); };
function glintIn(poly, box, L) {
  const b = box || I.polyBox(poly), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, a0 = Math.atan2(L[1], L[0]), up = [], dn = [];
  for (let j = -3; j <= 3; j++) {
    const a = a0 + j * 0.24, R = (I.rayHit(poly, cx, cy, a - 0.12).t + I.rayHit(poly, cx, cy, a).t + I.rayHit(poly, cx, cy, a + 0.12).t) / 3, w = 0.24 * (1 - (j * j) / 9.6);
    up.push([cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85]); dn.unshift([cx + Math.cos(a) * R * (0.85 - w), cy + Math.sin(a) * R * (0.85 - w)]);
  }
  return I.toD(I.spline([...up, ...dn], true, 0.5), 2);
}
/** a code hatch over a part (an origin, a subclone): even "/" strokes on the page whatever way the part is turned,
 *  none where the part is under 9 px across */
function hatched(pt, t, key, k, rot, c) {
  const b = boxOf(pt);
  if (Math.min(b[2] - b[0], b[3] - b[1]) * k < 9) return '';
  const gap = Math.max(3.4, Math.min(7.5, 0.3 * (b[2] - b[0]) * k)) / k, w = Math.max(0.8, Math.min(1.3, 0.05 * (b[2] - b[0]) * k)) / k;
  const d = I.memo(`${key}/hat/${Math.round(rot)}`, () => I.hatch(I.parse(t.outline).map((ch) => I.flat(ch, 5)), { ang: -45 - rot, gap, w, even: true, p: 2 }));
  return d ? `<path d="${d}" fill="${c.core}" fill-opacity="0.6"/>` : '';
}
/** parts, back to front, as one drawing: the ink contour under all of them, then each part */
function paintParts(parts, o) {
  const acc = { fill: new Map(), stroke: new Map() }; let body = '', halo = '';
  for (const p of parts) body += paintPart(p, o, acc);
  for (const [ink, d] of acc.fill) halo += `<path d="${d}" fill="${ink}"/>`;
  for (const [key, d] of acc.stroke) { const [ink, w] = key.split('|'); halo += `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`; }
  return halo + body;
}
/** the flexible runs the structures lack (stalks, a hinge): ropes cased in ink. runs: [{ d, set, w (ångströms), thin, flat }] */
function ropes(runs, o) {
  const { k } = o, emph = emphOf(o.emph), ink = inkAt(emph), sw = (o.paint === 'L' ? 1.3 : 1.1) / k;
  const cas = new Map(), col = new Map();
  for (const r of runs) {
    if (!r) continue;
    const c = quiet(r.set, r.emph == null ? emph : emphOf(r.emph)), w = r.w || ROPE, colour = r.flat ? c.base : mix(c.base, c.deep, 0.35);
    cas.set(f2(w + 2 * sw), (cas.get(f2(w + 2 * sw)) || '') + r.d);
    col.set(`${colour}|${f2(w)}`, (col.get(`${colour}|${f2(w)}`) || '') + r.d);
  }
  let s = '';
  for (const [w, d] of cas) s += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const [key, d] of col) { const [colour, w] = key.split('|'); s += `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return s;
}
const ROPE = 6.4;   // ångströms: a stalk's width
/** a flexible run's centre line from a to b (ångströms): bowed a little to each side in turn */
function wavy(a, b, amp = 2.6, period = 16) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(len / period)), nx = -dy / len, ny = dx / len;
  const A = amp * Math.min(1, len / (n * period * 0.7)); let d = `M${f1(a[0])} ${f1(a[1])}`;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, dt = 1 / n, sg = i % 2 ? -1 : 1, p = (t, off) => `${f1(a[0] + dx * t + nx * off)} ${f1(a[1] + dy * t + ny * off)}`;
    d += `C${p(t0 + dt * 0.36, A * 1.3 * sg)} ${p(t0 + dt * 0.64, A * 1.3 * sg)} ${p(t0 + dt, 0)}`;
  }
  return d;
}
/**
 * Solid rods through a membrane (a helix each), drawn over it. list: each rod's x where it leaves the membrane's
 * outer face, or [x, lean]: how far its inner end stands to one side (helices cross a membrane at a slant). yOut,
 * yIn: its two ends; w: its width. → three paths: the ink, the wash, the shade down one side.
 */
function rods(list, yOut, yIn, w, set, o) {
  if (!list.length) return '';
  const c = quiet(set, emphOf(o.emph)), ink = inkAt(emphOf(o.emph)), dir = Math.sign(yIn - yOut) || 1, cap = w / 2, side = o.flip ? -0.24 : 0.24; let body = '', stripe = '';
  for (const q of list) {
    const x0 = typeof q === 'number' ? q : q[0], x1 = x0 + (typeof q === 'number' ? 0 : q[1]), y0 = yOut + dir * cap, y1 = yIn - dir * cap;
    body += `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`;
    stripe += `M${f1(x0 + w * side)} ${f1(y0)}L${f1(x1 + w * side)} ${f1(y1)}`;
  }
  return `<path d="${body}" fill="none" stroke="${ink}" stroke-width="${f2(w + 2.1 / o.k)}" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${c.base}" stroke-width="${f2(w)}" stroke-linecap="round"/>`
    + (o.paint === 'S' ? '' : `<path d="${stripe}" fill="none" stroke="${mix(c.base, c.deep, 0.7)}" stroke-width="${f2(w * 0.28)}" stroke-linecap="round"/>`);
}

// ================================================================== placing
// A molecule is laid out once, in its own frame: ångströms, y down, the membrane's face at y = 0, the molecule below
// it (side +1: it hangs from a cell above) or above it (side -1). Drawn for the other cell it is turned half round:
// every point p of the layout goes to -p. flip mirrors it left to right (the molecule seen from behind): its group is
// mirrored and the pen shades it for the light on the page.
function pose({ x, y, s = 10, dir = 1, th = SYN.th, flip = false }, side) {
  const k = s / 10, sg = dir === side ? 1 : -1, m = flip ? -1 : 1;
  return {
    x, y, s, k, dir, th, sg, turned: sg < 0, side,
    /** a layout point (ångströms) on the page */
    P: (cx, cy) => [x + m * sg * cx * k, y + sg * cy * k],
    /** a layout point in the group's own units */
    Q: (cx, cy) => [sg * cx, sg * cy],
    X: (n) => x + m * n * s, Y: (u) => y + dir * u * s,
    tf: `translate(${fx(x)} ${fx(y)}) scale(${flip ? `${fx(-k)} ` : ''}${fx(k)})`,
    paint: { k, level: levelFor(k), paint: paintFor(k), flip },
    /** the angles of an antibody lying in the cleft (degrees on the page) that this frame turns or mirrors */
    lying: (A) => Object.fromEntries(Object.entries(A).map(([n, a]) => [n, norm(m * (a + (sg < 0 ? 180 : 0)))])),
  };
}
const wrap = (parent, opacity) => g(parent, opacity != null && opacity < 1 ? { opacity } : {});
const showLabels = (labels, s) => (labels === 'auto' ? IG.w * s >= 30 : !!labels);
/** domain names: [[page x, y], text, tone set] ... */
function names(grp, list, emph) {
  const e = emphOf(emph);
  for (const [pt, text, set] of list) domainLabel(grp, pt[0], pt[1], text, luminance(quiet(set, e).base) < 0.3 ? INK.white : e >= 0.999 ? INK.type : INK.type2);
}
const libMol = (key, F) => (F.turned ? halfTurn(key) : LIB[key]);
const partOf = (m, id) => m.parts.find((p) => p.id === id || p.id.startsWith(id + '~'));
const partsOf = (m, ids) => ids.map((id) => partOf(m, id)).filter(Boolean);
/** a role name, a tone set or a { lit, sh, line } as a tone set; 'corec' is `own` */
function toneSet(role, own) {
  if (!role || role === 'corec') return own;
  if (typeof role === 'string') { try { return roleSet(role); } catch { return own; } }
  if (role.base) return role;
  return T(role.lit, role.sh, role.line || mix(role.sh, INK.pen, 0.4));
}
/** the highest point of a part in a frame whose molecule stands up (the least y) → [x, y] */
function apexOf(pt) {
  let best = null;
  for (const ch of I.parse((pt.M || pt.S).outline)) for (const q of I.flat(ch, 6)) if (!best || q[1] < best[1]) best = q;
  return best;
}

// ================================================================== peptides
// A bound peptide from the side: a string of beads lying in the groove, its ends low in the pockets and its middle
// standing out of it (centres' heights in ångströms, in the traced platform's frame, left to right). A peptide of the
// cell's own lies low and flat; a foreign one stands up in the middle, where the receptor's two long loops close on it,
// and its beads on either side of that show under their tips. Each has a few courses, so that two in one picture may differ.
const COURSE = {
  self1: [-74.4, -76, -77.6, -78.2, -75], self2: [-75, -77.4, -78, -76.8, -74.2], self3: [-75.6, -78, -76.6, -75.8, -73.8],
  tax: [-74.8, -77, -80.8, -76.8, -74], mage: [-75.4, -78.2, -80.2, -77.4, -74.8], nyeso: [-74.4, -76.6, -81.4, -77.2, -74.6], flu: [-75.6, -77.8, -78.2, -77.6, -75.2],
};
/** the radius of a neoantigen's changed residue: larger than its neighbours, and more so in a small drawing, or it would be a point */
const hotR = (k) => Math.round((5.9 + 0.9 * Math.max(0, Math.min(1, (1.1 - k) / 0.6))) * 10) / 10;
const HOT = 2, SELF_ROW = 'self2', FOREIGN_ROW = 'tax';   // HOT: which bead of a neoantigen is the changed residue
/** a string of beads. list: [[x, y, r], …]; hot: the index of the one that differs. → { thread, parts }: the thread, and
 *  the beads back to front: every other one, those between them over these, and the one that differs over all */
const strings = new Map();
function beadString(key, list, hot = -1) {
  let q = strings.get(key);
  if (!q) {
    const bead = ([x, y, r], i) => I.toD(I.ellipse(x, y, r * (1.03 - 0.05 * (i % 3)), r * (0.95 + 0.04 * ((i * 2) % 3)), i * 47, 8), 2), r0 = list[0][2];
    const row = (id, chain, idx) => hand(`${id}/${key}`, chain, idx.map((i) => bead(list[i], i)).join(''), { depth: list[idx[0]][2] * 0.5, tag: 'bead', glint: true, unit: 2 * list[idx[0]][2] });
    const some = (odd) => list.map((_, i) => i).filter((i) => i !== hot && i % 2 === odd);
    q = { thread: I.toD(I.spline(list, false, 0.5), 1), w: r0 * 0.55, parts: [row('odd', 'pep', some(1)), row('even', 'pep', some(0)), ...(hot < 0 ? [] : [row('hot', 'hot', [hot])])] };
    strings.set(key, q);
  }
  return q;
}
/** the drawing of a string of beads: set, the beads' tones; hotSet, the different one's */
function strung(q, set, hotSet, o) {
  const c = quiet(set, emphOf(o.emph)), sw = o.k >= 1.75 ? 1.15 : o.k >= 0.62 ? 0.95 : o.k >= 0.45 ? 0.75 : 0.6;
  return `<path d="${q.thread}" fill="none" stroke="${mix(c.deep, c.core, 0.4)}" stroke-width="${f2(q.w)}" stroke-linecap="round"/>` + paintParts(q.parts, { ...o, sw, inner: 0.4, tones: (p) => (p.chain === 'hot' ? hotSet : set) });
}
/** the self peptide's grey in a groove drawn at k px per ångström: from 0.72 down it pales by degrees, as it is on the pins
 *  at cell scale, or its beads, each in a line of its own, would sink into the stone */
const selfTone = (k, e) => { const f = 0.5 * e * Math.max(0, Math.min(1, (0.72 - k) / 0.14)), S = MOL.self; return f ? T(mix(S.base, S.paper, f), mix(S.base, S.paper, f * 0.3), S.core, S.paper) : S; };
/** a peptide's tones by its kind: [the beads', the changed residue's]; o: the molecule's paint */
const pepTones = (kind, role, { k, emph }) => { const own = selfTone(k, emphOf(emph)); return kind === 'neo' ? [own, toneSet(role, MOL.pep)] : [toneSet(role, kind === 'foreign' ? MOL.pep : own), null]; };

/**
 * A peptide on its own (outside an MHC): n residues from x0 to x1 (px) at y, rounded beads of unlike size strung to one
 * side and the other of a backbone. kind 'self' (grey) | 'neo' (a neoantigen: grey, its changed residue at index `up`
 * vermilion, larger and raised toward dir) | 'foreign' (viral: vermilion all through) | 'none' (the empty place for one,
 * dashed). r: a residue's radius. `shape` is accepted and changes nothing.
 * → { grp, beads: the residues' places, top }
 */
export function peptide(parent, { x0, x1, y, r, n = 9, kind = 'self', up = null, dir = -1, emph, opacity }) {
  const grp = wrap(parent, opacity);
  const xs = Array.from({ length: n }, (_, i) => x0 + (i * (x1 - x0)) / Math.max(1, n - 1));
  const beads = xs.map((x) => [x, y]);
  if (kind === 'none') {
    el('path', { d: `M${fx(x0 - r)},${fx(y)}` + xs.map((x, i) => `Q${fx(x)},${fx(y + (i % 2 ? r : -r) * 0.9)} ${fx(x + (xs[1] - xs[0] || 2 * r) / 2)},${fx(y)}`).join(''), fill: 'none', stroke: INK.lead, 'stroke-width': Math.max(1, r * 0.5), 'stroke-dasharray': `${fx(r * 0.9)} ${fx(r * 0.7)}`, 'stroke-linecap': 'round' }, grp);
    return { grp, beads, top: [(x0 + x1) / 2, y + dir * r] };
  }
  // drawn in units of r about (x0, y): residues as rounded beads of unlike size, strung a little to one side and the
  // other of a backbone and touching, so that it reads as a chain
  const k = Math.max(0.2, r), set = kind === 'foreign' ? MOL.pep : MOL.self, raised = kind === 'neo' ? (up == null ? Math.floor(n / 2) : up) : -1, step = (x1 - x0) / Math.max(1, n - 1) / k;
  const o = { k, emph, level: 'M', paint: k >= 2.2 ? 'M' : 'S', id: `pepstr/${n}/${kind}/${raised}/${dir}/${fx(step)}`, tones: (p) => (p.id === 'up' ? MOL.pep : set), sw: k >= 5 ? 1.2 : k >= 2.2 ? 1 : 0.8 };
  const R = I.rng(n * 7 + (kind === 'self' ? 3 : 11)), parts = [], size = Math.max(0.84, Math.min(1.24, step * 0.56));
  parts.push(hand('bb', 'pep', lump([[-0.2, -0.3], [(n - 1) * step + 0.2, -0.3], [(n - 1) * step + 0.4, 0], [(n - 1) * step + 0.2, 0.3], [-0.2, 0.3], [-0.4, 0]], 0.3), { depth: 0.2, tag: 'cdr' }));
  const bead = (id, cx, cy, q) => { const a0 = R() * 6.28, ph = R() * 6.28, pts = []; for (let j = 0; j < 9; j++) { const a = a0 + (j / 9) * Math.PI * 2, w = q * (1 + 0.07 * Math.sin(a * 2 + ph) + 0.05 * Math.sin(a * 3 + ph * 1.7)); pts.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]); } return hand(id, 'pep', lump(pts, 0.5), { at: [cx, cy], depth: q * 0.55, glint: q * k >= 3.4 }); };
  for (let i = 0; i < n; i++) { if (i === raised) continue; const q = size * (i === 0 || i === n - 1 ? 0.8 : 0.84 + R() * 0.26); parts.push(bead(`r${i}`, i * step + (R() - 0.5) * 0.12 * step, (i % 2 ? 0.34 : -0.34) * (0.7 + R() * 0.6), q)); }
  // the changed residue: larger, raised, over its neighbours
  if (raised >= 0) parts.push(bead('up', raised * step, dir * 0.85, size * 1.4));
  put(grp, paintParts(parts, o), { transform: `translate(${fx(x0)} ${fx(y)}) scale(${fx(k)})` });
  return { grp, beads, top: raised >= 0 ? [xs[raised], y + dir * r * (0.85 + size * 1.4)] : [(x0 + x1) / 2, y + dir * r * 1.4] };
}

// ================================================================== MHC
/**
 * MHC class I from the side, its groove whole: alpha3 (anchored) with beta2-microglobulin beside it, the platform's floor,
 * the far helix, the peptide as a string of beads before it, and the near helix, let down a little so that the groove
 * shows between the two. Class I's crest is SYN.mhcTop from the membrane.
 * peptide: 'self' (grey, low; a little paler below 7 px per nm, to stand out from the stone) | 'neo' (a neoantigen, one
 *          changed residue: grey, with one vermilion bead raised toward the receptor) | 'foreign' (a viral or other foreign
 *          peptide: vermilion all through, arched) | 'none' (the groove open, as under a clone's key)
 * form:    the course the beads take ('self1' | 'self2' | 'self3' | 'tax' | 'mage' | 'nyeso' | 'flu', which lies flat)
 * peptideRole: the peptide's colour, where it is not its kind's (a role name or a tone set: 'plum' for a protein of the
 *          body's own that marks a tumour: a cancer-testis antigen, gp100); on 'neo' the changed residue's
 * allele:  'other' draws the platform in another stone: the groove of another HLA type
 * b2m:     false leaves beta2-microglobulin out (a heavy chain held in the ER)
 * absent:  true draws only the place of a molecule that is missing, its outline dashed; at.foot is then its lowest edge
 * `up` and `shape` are accepted and change nothing.
 * → { grp, at, back, pep, front }: the groups of what lies behind the peptide, of the peptide, and of the near helix
 *   (drawn over the peptide's foot). at.top is the peptide's highest point, at.pepEnd its right end, at.contacts the two
 *   places beside its top where the receptor's long loops come down.
 */
export function mhc1(parent, { peptide: kind = 'self', form = null, peptideRole = null, allele = null, b2m: light = true, absent = false, labels = 'auto', tm = true, opacity, emph, up, shape, ...o }) {
  if (absent) return absentMhc1(parent, { opacity, ...o });
  const F = pose(o, -1), grp = wrap(parent, opacity), { k, sg } = F;
  const m = libMol('pmhc', F), DY = 8.5, o2 = { ...F.paint, emph, id: `mhc1${sg}`, node: parent };
  const tf = `translate(${fx(F.x)} ${fx(F.y + sg * DY * k)}) scale(${fx(k)})`;
  const sx = -15.3, th = F.th * 10;
  const neo = kind === 'neo', low = k < 0.45, row = kind === 'none' ? null : COURSE[form] || COURSE[kind === 'foreign' ? FOREIGN_ROW : SELF_ROW];
  const big = hotR(k), beads = row && row.map((v, i) => (neo && i === HOT ? [0, -75.3 - big, big] : [-13.6 + i * 6.8, v, low ? 4 : 3.8]));
  const groove = allele === 'other' ? MHC_OTHER : null, stone = quiet(groove || MOL.mhc, emphOf(emph)), tones = groove ? (p) => (PLATFORM.has(p.id.split('~')[0]) ? groove : null) : null;
  // the stalk and its helix through the membrane (in the body's frame the membrane's face is DY above its own zero)
  let s = tm ? rods([[sg * sx, sg * 1.5]], sg * (-DY - 1.5), sg * (-DY + th + 2), 6.6, MOL.mhc, o2) : '';
  s += ropes([{ d: wavy(F.Q(sx, -DY + 1), F.Q(sx, -19)), set: MOL.mhc }], o2);
  const H = helices('pmhc', m, sg), e = emphOf(emph);
  s += paintParts([...partsOf(m, light ? ['b2m', 'a3', 'floor'] : ['a3', 'floor']), H.far], { ...o2, tones });
  const back = put(grp, s + coils(H.tFar, stone, k, e) + `<path d="${H.trough}" fill="${mix(stone.deep, stone.core, 0.3)}"/>`, { transform: tf, class: 'fk-mhc-back' });
  const pep = g(grp, { transform: tf, class: 'fk-mhc-pep' });
  if (row) pep.innerHTML = strung(beadString(`${neo ? `neo${big}/` : ''}${form || kind}${low ? 's' : ''}${sg}`, beads.map(([x, y, r]) => [sg * x, sg * y, r]), neo ? HOT : -1), ...pepTones(kind, peptideRole, o2), { ...o2, id: 'pep1' });
  const front = put(grp, paintParts([H.near], { ...o2, tones }) + coils(H.tNear, stone, k, e), { transform: tf, class: 'fk-mhc-front' });
  const B = (cx, cy) => F.P(cx, cy + DY), a3 = partOf(LIB.pmhc, 'a3').at, b2m = partOf(LIB.pmhc, 'b2m').at;
  const apex = row ? beads.reduce((a, q) => (q[1] - q[2] < a[1] - a[2] ? q : a)) : [0, -76, 0], end = row ? beads[4] : [13.6, -73, 0];
  const peptideAt = Array.from({ length: 9 }, (_, i) => B(-13.6 + i * 3.4, row ? (beads[Math.floor(i / 2)][1] + beads[Math.ceil(i / 2)][1]) / 2 : -74));
  if (showLabels(labels, F.s)) names(grp, [[B(a3[0] - 1, a3[1] + 2), 'α3', MOL.mhc], ...(light ? [[B(b2m[0] + 5, b2m[1] + 3), 'β2m', MOL.b2m]] : [])], emph);
  return {
    grp, back, pep, front,
    at: { foot: F.P(sx, 0), a3: B(a3[0], a3[1]), a3Side: B(-27.6, a3[1]), b2m: B(b2m[0] + 4, b2m[1]), floor: B(20, -60), groove: B(2.5, -74), peptide: peptideAt, top: B(apex[0], apex[1] - apex[2]), pepEnd: B(end[0] + end[2] * 0.7, end[1]), contacts: [-6.6, 6.6].map((dx) => B(apex[0] + dx, Math.min(apex[1] - apex[2] + 5, -75))) },
  };
}
const PLATFORM = new Set(['floor', 'h1', 'h2']);
/** the place of a class I molecule that is missing: its silhouette, dashed → as mhc1, its groups null */
function absentMhc1(parent, { opacity, ...o }) {
  const F = pose(o, -1), grp = wrap(parent, opacity), { k, sg } = F, d = F.turned ? mapD(LIB.pmhc.whole.S.outline, half) : LIB.pmhc.whole.S.outline, B = (cx, cy) => F.P(cx, cy + 8.5);
  grp.classList.add('fk-absent');
  el('path', { d, transform: `translate(${fx(F.x)} ${fx(F.y + sg * 8.5 * k)}) scale(${Math.round(k * 1000) / 1000})`, fill: 'none', stroke: INK.type3, 'stroke-width': 1.1, 'stroke-dasharray': '3 2.6', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, grp);
  const low = I.flat(I.parse(LIB.pmhc.whole.S.outline)[0], 4).reduce((a, b) => (b[1] > a[1] ? b : a));
  return { grp, back: null, pep: null, front: null, at: { foot: B(low[0], low[1]), a3: B(-10.3, -34.9), top: B(-4, -86), groove: B(2.5, -74) } };
}
/** another HLA type's groove: the same fold in a stone of its own, browner and deeper (mhc1({ allele: 'other' }), and for a
 *  pin of that type at cell scale) */
export const MHC_OTHER = T(mix(MOL.mhc.deep, MOL.pdl1.base, 0.15), mix(MOL.mhc.core, MOL.pdl1.base, 0.12), mix(MOL.mhc.core, INK.pen, 0.4), MOL.mhc.paper);
/**
 * The turns of a helix seen from the side, over its outline: in the hollow between two turns a slanting line, and a
 * crescent of shade on the turn before it. cuts: where each hollow crosses the helix, [x at the upper edge, x at the
 * lower], in the part's own frame; reach: how far down the helix it shows (1 = to the lower edge). → { line, shade }
 */
function turnsOf(pt, cuts, sg, reach = 1) {
  const poly = I.flat(I.parse(pt.M.outline)[0], 6), span = (x) => { const y = []; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[j], b = poly[i]; if ((a[0] > x) !== (b[0] > x)) y.push(a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0])); } return [Math.min(...y), Math.max(...y)]; };
  let line = '', shade = '';
  for (const [xu, xd] of cuts) {
    const u = span(sg * xu), d = span(sg * xd), yu = sg > 0 ? u[0] : -u[1], yb = sg > 0 ? d[1] : -d[0], h = (yb - yu) * reach, at = (t, dx = 0) => [sg * (xu + (xd - xu) * t * reach + dx), sg * (yu + h * t)];
    const run = [at(0.07, -0.3), at(0.34, 0.9), at(0.68, 0.5), at(0.9, -0.4)];
    line += I.toD(I.spline(run, false, 0.5), 1);
    shade += I.toD(lump([...run, at(0.7, -1.2), at(0.4, -1.3), at(0.18, -1.1)]), 1);
  }
  return { line, shade };
}
// The platform's two helices. near: how far the near one is let down from where it was traced (ångströms), so that the
// groove shows; the cuts between their turns (class II's near one lies behind the floor's edge and shows none); trough: the groove's floor between them
const GROOVE = {
  pmhc: { far: 'h1', near: 'h2', by: [1, 7.5], farCuts: [[-9.5, -13.5], [-2.5, -7], [4.5, 0], [11.5, 7], [18, 14]], nearCuts: [[-12.5, -16.5], [-5.5, -9.5], [1.5, -2.5], [8.5, 4.5], [14.2, 11]], trough: [[-16, -72], [-10, -76.6], [0, -78.4], [9, -76.4], [15, -70], [8, -66], [-10, -66]] },
  pmhc2: { far: 'ha', near: 'hb', by: [0.5, 3.6], farCuts: [[-6.5, -10.5], [0.5, -4], [7.5, 3], [14.5, 10], [20.5, 17]], trough: [[-18, -68], [-11, -74.4], [0, -77.4], [10, -74.6], [19, -67], [10, -62], [-10, -62]] },
};
const grooves = new Map();
/** the helices of a traced class I or II (m, its parts as it stands) → { far, near (parts), tFar, tNear (their turns), trough } */
function helices(key, m, sg) {
  let q = grooves.get(key + sg);
  if (!q) {
    const G = GROOVE[key], bare = (pt) => ({ ...pt, M: { ...pt.M, lines: undefined } }), far = bare(partOf(m, G.far)), near = bare(movePart(partOf(m, G.near), sg * G.by[0], sg * G.by[1]));
    grooves.set(key + sg, q = { far, near, tFar: turnsOf(far, G.farCuts, sg, 0.62), tNear: G.nearCuts && turnsOf(near, G.nearCuts, sg), trough: I.toD(lump(G.trough.map(([x, y]) => [sg * x, sg * y])), 1) });
  }
  return q;
}
/** a helix's turns drawn: none under 11 px per nm, then faintly at first, for the peptide leads. c: the helix's tones */
function coils(t, c, k, e) {
  const f = Math.min(1, (k - 1.1) / 0.9);
  return f <= 0 ? '' : `<path d="${t.shade}" fill="${mix(c.base, c.deep, 0.25 + 0.3 * f)}"/><path d="${t.line}" fill="none" stroke="${innerInk(c, e)}" stroke-opacity="${f2(0.3 + 0.35 * f)}" stroke-width="${f2(0.75 / k)}" stroke-linecap="round"/>`;
}

/**
 * MHC class II: alpha2 and beta2 (both anchored), the alpha1-beta1 platform and its longer peptide, a string of beads whose
 * ends hang out of the open groove. peptide, peptideRole: as mhc1 (a self peptide is grey and lies lower).
 * → { grp, at, back, pep, front }: as mhc1, at.pepEnd the end that hangs out on the right
 */
export function mhc2(parent, { peptide: kind = 'self', peptideRole = null, labels = 'auto', tm = true, opacity, emph, up, shape, ...o }) {
  const F = pose(o, -1), grp = wrap(parent, opacity), { k, sg } = F;
  const m = libMol('pmhc2', F), DY = 6.5, o2 = { ...F.paint, emph, id: `mhc2${sg}`, node: parent };
  const tf = `translate(${fx(F.x)} ${fx(F.y + sg * DY * k)}) scale(${fx(k)})`, th = F.th * 10;
  let s = tm ? rods([[sg * -5.9, sg * -1.6], [sg * 5.9, sg * 1.6]], sg * (-DY - 1.5), sg * (-DY + th + 2), 6.2, MOL.mhc2a, o2) : '';
  s += ropes([-5.9, 5.9].map((x, i) => ({ d: wavy(F.Q(x, -DY + 1), F.Q(x * 1.6, -21)), set: i ? MOL.mhc2b : MOL.mhc2a })), o2);
  const H = helices('pmhc2', m, sg), e = emphOf(emph), c = quiet(MOL.mhc2a, e);
  const back = put(grp, s + paintParts([partOf(m, 'fa'), H.far], o2) + coils(H.tFar, c, k, e) + `<path d="${H.trough}" fill="${mix(c.deep, c.core, 0.3)}"/>`, { transform: tf, class: 'fk-mhc-back' });
  // (drawn small, fewer beads, each large enough to be one)
  const pep = g(grp, { transform: tf, class: 'fk-mhc-pep' }), neo = kind === 'neo', low = k < 0.45, course = COURSE2[kind === 'foreign' ? 'foreign' : 'self'], hot = neo ? (low ? 2 : 3) : -1;
  const big = hotR(k), beads = kind === 'none' ? null : (low ? [0, 1.5, 3, 4.5, 6].map((u) => { const a = course[Math.floor(u)], b = course[Math.ceil(u)]; return [(a[0] + b[0]) * 0.49, (a[1] + b[1]) / 2, 5.3]; }) : course.map(([x, y]) => [x, y, 3.9])).map((q, i) => (i === hot ? [0, -73.6 - big, big] : q));
  if (beads) pep.innerHTML = strung(beadString(`two/${kind}${neo ? big : ''}${low ? 's' : ''}${sg}`, beads.map(([x, y, r]) => [sg * x, sg * y, r]), hot), ...pepTones(kind, peptideRole, o2), { ...o2, id: 'pep2' });
  const front = put(grp, paintParts([partOf(m, 'b2'), H.near, ...partsOf(m, ['a2', 'fb'])], o2), { transform: tf, class: 'fk-mhc-front' });
  const B = (cx, cy) => F.P(cx, cy + DY), apex = beads ? beads.reduce((a, q) => (q[1] - q[2] < a[1] - a[2] ? q : a)) : [2, -74, 0], end = beads ? beads[beads.length - 1] : [22, -70, 0];
  if (showLabels(labels, F.s)) names(grp, [[B(-14.5, -36), 'α2', MOL.mhc2a], [B(15, -36), 'β2', MOL.mhc2b]], emph);
  return {
    grp, back, pep, front,
    at: { foot: F.P(0, 0), a2: B(-14.5, -38.2), b2: B(14.5, -38.2), b2Side: B(27.6, -38.2), floor: B(0.5, -56), groove: B(2, -73.9), peptide: Array.from({ length: 13 }, (_, i) => B(-18 + i * 3.25, -72.5)), top: B(apex[0], apex[1] - apex[2]), pepEnd: B(end[0], end[1]) },
  };
}
const COURSE2 = {
  foreign: [[-22.6, -69.2], [-15.6, -73], [-7.8, -76.4], [0, -78.4], [7.8, -77.4], [15.6, -73.8], [22.8, -69]],
  self: [[-22.6, -68.4], [-15.6, -71.6], [-7.8, -74.2], [0, -75.6], [7.8, -75], [15.6, -72], [22.8, -68]],
};

// ================================================================== the T-cell receptor
// The receptor's six binding loops, drawn as fingers that hang from the two V domains so that the fit can be read:
// the two long ones (CDR3) come down either side of the peptide's raised bead, the shorter ones (CDR1, CDR2)
// fan out over the helices. [id, root, tip, width at the root, at the tip, bend], in the receptor's own traced frame.
const FINGERS = [['f2a', [-16.4, 77], [-23, 85.4], 4.8, 3, 0], ['f2b', [18.4, 77], [24.6, 85.1], 4.8, 3, 0], ['f1a', [-11.3, 77], [-14.7, 89.8], 5.2, 3.2, 0.2], ['f1b', [13.3, 77], [16.7, 89.5], 5.2, 3.2, -0.2], ['f3a', [-5.8, 75], [-7, 92.4], 6.2, 3.8, 0.7], ['f3b', [7.8, 75], [8.8, 92.1], 6.2, 3.8, -0.7]];
const LOOP_ORDER = ['f2a', 'f1a', 'f3a', 'f3b', 'f1b', 'f2b'];   // left to right: alpha's three, then beta's
function finger(id, r, t, w0, w1, bend) {
  const n = 5, Lf = [], Rt = [], dx = t[0] - r[0], dy = t[1] - r[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  for (let i = 0; i <= n; i++) { const u = i / n, w = (w0 + (w1 - w0) * Math.pow(u, 1.4)) / 2, cx = r[0] + dx * u + bend * u * u * 2.2, cy = r[1] + dy * u; Lf.push([cx + nx * w, cy + ny * w]); Rt.unshift([cx - nx * w, cy - ny * w]); }
  const tip = [t[0] + bend * 2.2 + ux * w1 * 0.55, t[1] + uy * w1 * 0.55];
  // the chain goes down one side and comes back up the other: a loop, not a peg
  return { ...hand(id, 'cdr', lump([...Lf, tip, ...Rt]), { at: r, depth: 2.2, tag: 'cdr' }), tip };
}
const fingerSets = new Map();
function fingers(sg) {
  let f = fingerSets.get(sg);
  if (!f) fingerSets.set(sg, f = FINGERS.map(([id, r, t, w0, w1, b]) => finger(id + sg, [sg * r[0], sg * r[1]], [sg * t[0], sg * t[1]], w0, w1, sg * b)));
  return f;
}
const TCR = Object.freeze({ ox: -1, drop: 15.2, neck: 7 });   // ångströms: onto the peptide's axis; let down on its stalks; where the neck begins

/**
 * T-cell receptor: alpha and beta chains, each a C and a V domain, six binding loops at the tip, with CD3 (pale:
 * epsilon-delta and epsilon-gamma beside it, zeta-zeta inside the cell). Its loops reach SYN.tcrTip from the membrane
 * and close round the raised bead of the peptide on a class I molecule across the cleft.
 * lift (nm): shortens the reach, for a looser fit; cd3: false leaves CD3 out.
 * What moves with the fit is one group, `outer` (both chains' domains, their loops and the lower run of each stalk).
 * setLift(nm) moves it, shortens the straight tops of the two stalks and, past 0.7 nm, presses their necks together, so
 * that nothing is drawn over the membrane: six attributes, no redraw. A figure that tweens the fit itself sets the same:
 * outer's transform to liftAttrs(nm).outer, y2 of both `stalks` to .y2 and d of the three `necks` to .necks (as many numbers
 * in each at any lift, so that they tween as strings).
 * → { grp, outer, stalks: [alpha's line, beta's], necks: [the two necks' contour, alpha's, beta's], cd3: the group of CD3
 *     (null without), at, setLift(nm) → at, liftAttrs(nm) → { outer, y2, necks } }. `at` holds the points for the current lift; at.contacts are where the two long
 *   loops touch the peptide; at.cd3 and at.cd3R are the middles of CD3's two pairs of outer domains.
 */
export function tcr(parent, { cd3 = true, lift = 0, labels = 'auto', tm = true, opacity, emph, ...o }) {
  const F = pose(o, 1), grp = wrap(parent, opacity), { k, s, sg, dir } = F;
  const m = libMol('tcr', F), o2 = { ...F.paint, emph, id: `tcr${sg}`, node: parent }, th = F.th * 10;
  const at = { loops: [] };
  const xa = LIB.tcr.anchors.stalkA[0] + TCR.ox, xb = LIB.tcr.anchors.stalkB[0] + TCR.ox;
  let cd3G = null;
  if (cd3) {
    const C = libMol('tcr_cd3', F), e3 = emphOf(emph) * 0.86, o3 = { ...o2, emph: e3, id: `cd3${sg}`, paint: o2.paint === 'S' ? 'S' : 'M' };
    // the two pairs of outer domains, tucked in beside the receptor and let down with it; each chain's helix
    const sets = [[['cd3e2', 'cd3d'], 18 + TCR.ox, 8], [['cd3g', 'cd3e1'], -17 + TCR.ox, 8]];
    const parts = [], runs = [], rodX = { cd3e2: -24, cd3d: -17.5, cd3g: 8.5, cd3e1: 15.5 };
    for (const [ids, dx, dy] of sets) for (const id of ids) {
      const p = partOf(C, id), a = LIB.tcr_cd3.anchors.cd3[id];
      parts.push(movePart(p, sg * dx, sg * dy));
      runs.push({ d: wavy(F.Q(rodX[id], tm ? 1 : 0), F.Q(a[0] + dx, a[1] + dy + 3), 2), set: MOL.cd3, w: 5 });
    }
    let s3 = '';
    if (tm) {
      // zeta-zeta: two helices and their tails in the cell; then CD3's four
      s3 += ropes([[-9, -3], [1, 3]].map(([x, to]) => ({ d: wavy(F.Q(x, -th - 1), F.Q(x + to, -th - 14), 2.2), set: MOL.zeta, w: 4.2 })), o3);
      s3 += rods([[-7.5, -1.5], [-1.5, 2.5]].map(([x, l]) => [sg * x, sg * l]), sg * 1.2, sg * (-th - 2), 5.6, MOL.zeta, o3);
      s3 += rods(Object.values(rodX).map((x) => [sg * x, sg * x * 0.2]), sg * 1.2, sg * (-th - 2), 5.8, MOL.cd3, o3);
    }
    cd3G = put(grp, s3 + ropes(runs, o3) + paintParts(parts, o3), { transform: F.tf, class: 'fk-tcr-cd3' });
    at.cd3 = F.P(-49.5 + 18 + TCR.ox, 34 + 8);
    at.cd3R = F.P(44.4 - 17 + TCR.ox, 38 + 8);
  }
  // alpha's and beta's helices, and the upper run of each stalk: a line that setLift shortens
  if (tm) put(grp, rods([[sg * xa, sg * 4]], sg * 1.2, sg * (-th - 2), 6, MOL.tcra, o2) + rods([[sg * xb, sg * -4]], sg * 1.2, sg * (-th - 2), 6, MOL.tcrb, o2), { transform: F.tf, class: 'fk-tcr-tm' });
  const e = emphOf(emph), ropeOf = (set) => { const c = quiet(set, e); return mix(c.base, c.deep, 0.35); };
  const stalks = [[xa, MOL.tcra], [xb, MOL.tcrb]].map(([x, set]) => { const p0 = F.P(x, tm ? -2 : 0), p1 = F.P(x, TCR.neck); return chain(grp, p0[0], p0[1], p1[0], p1[1], ropeOf(set), ROPE * k, { cased: true, ink: inkAt(e), casing: 1.1 }); });
  if (stalks[1].casing) grp.insertBefore(stalks[1].casing, stalks[0]);
  const outer = g(grp, { class: 'fk-tcr-outer' });
  // the lower run of each stalk (the neck), the loops, the four domains
  const tfB = `translate(${fx(F.x + sg * TCR.ox * k)} ${fx(F.y + sg * TCR.drop * k)}) scale(${fx(k)})`;
  const sA = LIB.tcr.anchors.stalkA, sB = LIB.tcr.anchors.stalkB, ny = TCR.neck - TCR.drop;
  const neck = [sA, sB].map((a) => ({ ch: I.parse(wavy(F.Q(a[0], ny - 0.5), F.Q(a[0], a[1] + 2))), end: a[1] + 2 }));
  // the necks at a lift of n nm: past what the straight runs take up they are pressed together, their tops at the membrane
  const neckD = (n) => { const over = Math.max(0, 10 * n - TCR.neck); return neck.map(({ ch, end }) => { const f = Math.max(0.12, 1 - over / (end - ny)); return over ? ch.map((q) => I.toD(I.mapChain(q, ([x, y]) => [x, sg * (end - (end - sg * y) * f)]), 1)).join('') : ch.map((q) => I.toD(q, 1)).join(''); }); };
  const [nA, nB] = neckD(0);
  let sO = ropes([{ d: nA, set: MOL.tcra }, { d: nB, set: MOL.tcrb }], o2);
  const big = o2.level === 'M', fs = big ? fingers(sg) : [];
  const dom = partsOf(m, ['Vb', 'Ca', 'Cb', 'Va']);
  if (big) sO += paintParts(fs, { ...o2, id: `fing${sg}` }) + paintParts(dom, o2);
  else sO += paintParts(m.parts, o2);
  const necks = [...put(outer, sO, { transform: tfB }).children].slice(0, 3);   // (the two necks' contour, alpha's, beta's)
  if (showLabels(labels, s)) {
    const lab = g(outer), Bn = (cx, cy) => F.P(cx + TCR.ox, cy + TCR.drop);
    names(lab, [[Bn(-17, 33), 'Cα', MOL.tcra], [Bn(8, 35), 'Cβ', MOL.tcrb], [Bn(-13.5, 61), 'Vα', MOL.tcra], [Bn(12.5, 62), 'Vβ', MOL.tcrb]], emph);
  }
  const P = (id) => LIB.tcr.parts.find((p) => p.id === id).at;
  const liftAttrs = (n) => { const [a, b] = neckD(n); return { outer: `translate(0,${fx(-dir * n * s)})`, y2: fx(F.y + dir * Math.max(0, TCR.neck / 10 - n) * s), necks: [a + b, a, b] }; };
  function setLift(n) {
    const a = liftAttrs(n);
    outer.setAttribute('transform', a.outer);
    for (const ln of stalks) ln.setAttribute('y2', a.y2);
    necks.forEach((q, i) => q.setAttribute('d', a.necks[i]));
    const B = (cx, cy) => F.P(cx + TCR.ox, cy + TCR.drop - 10 * n);
    const tips = Object.fromEntries(FINGERS.map(([id, , t]) => [id, B(t[0], t[1])]));
    Object.assign(at, {
      foot: F.P(0, 0), alpha: B(...P('Va')), beta: B(...P('Vb')), ca: B(...P('Ca')), cb: B(...P('Cb')),
      loops: LOOP_ORDER.map((id) => tips[id]), tip: F.P(0, SYN.tcrTip * 10 - 10 * n), contacts: [B(-4.6, 90), B(6.6, 90)], lift: n,
    });
    return at;
  }
  setLift(lift);
  return { grp, outer, stalks, necks, cd3: cd3G, at, setLift, liftAttrs };
}

// ================================================================== the checkpoint pairs
// A drug antibody on a checkpoint lies on its side in the cleft: its Fab 1 comes level along the cleft onto the face the
// partner uses, Fab 2 hangs under the hinge and the stem stands over it, both clear of the two membranes. Compass angles,
// for the molecule in its own standing.
const LYING = Object.freeze({ pd1: { fab1: 69, fab2: 190, fc: 338 }, pdl1: { fab1: 290, fab2: 14, fc: 162 }, ctla4: { fab1: 72, fab2: 194, fc: 334 } });
// PD-1 and PD-L1 clasp side by side: PD-1's one IgV domain stands beside PD-L1's outer one, face on face, each on a
// slender stalk about as long as a domain, thinner than its helix through the membrane. In ångströms from a molecule's
// foot, y into the cleft, for a pair that shares its feet's x: PD-1 to the right of PD-L1 (flip: to the left).
// PD1: the domain's outline from its upper pole round by the right; the far face of its fold, a run of that outline
// (from, to) closed by the ridge between the two faces, and the light on its shoulder, for each side, since the light
// stays at the upper left; course: its stalk; face: what PD-L1 and a drug hold; side: its free edge.
const PD1 = {
  outline: [[15, 40], [20.8, 40.8], [25.4, 45], [27.2, 52], [29, 60], [27.8, 68.4], [23, 75], [17.8, 81.8], [10.8, 84], [4.4, 80.4], [1.6, 73], [2.6, 65], [0, 57.4], [1, 49.2], [7, 43.2]],
  far: { 1: [2, 8, [[13, 76.4], [18.8, 69], [18, 60], [21.6, 52]]], [-1]: [7, 13, [[8, 54], [9, 62], [13.6, 69.6], [14.2, 77]]] },
  light: { 1: [[4.8, 56], [6.6, 49.6], [11.6, 45.4], [15, 46], [11.8, 50.4], [9, 57], [6.6, 60]], [-1]: [[24.4, 55], [23.4, 49.4], [19.6, 45.2], [16.6, 45.8], [19.4, 50], [20.8, 56.4], [22.8, 59.4]] },
  course: [[0, -1], [-1.6, 9], [2.2, 20], [10.4, 31], [15.4, 42.6]], middle: [15.4, 62], face: [4, 65], side: [28.4, 62], name: [15.4, 63],
};
const PDL1 = Object.freeze({ dx: -6.5, up: 32, course: [[0, -1], [1.4, -12], [-2.4, -24], [-8, -34], [-8.8, -45]], face: [-1.9, -115.7] });
const PD_STALK = 4.3;
const pd1Parts = new Map();
/** PD-1's domain, its stalk's side (1, or -1 mirrored) and way up (sg) in the outline itself, so that the light stays put */
function pd1Domain(side, sg) {
  const key = `${side}/${sg}`; let d = pd1Parts.get(key);
  if (d) return d;
  const put1 = (pts) => pts.map(([x, y]) => [sg * side * x, sg * y]), chain = I.spline(put1(PD1.outline), true, 0.5), [a, b, ridge] = PD1.far[side], ends = [a, b].map((i) => put1([PD1.outline[i]])[0]);
  const back = I.spline([ends[1], ...put1(ridge), ends[0]], false, 0.5);
  const lv = { outline: I.toD(chain, 2), shade: [I.toD({ p: ends[0], segs: [...chain.segs.slice(a, b), ...back.segs], closed: true }, 2)], light: I.toD(I.spline(put1(PD1.light[side]), true, 0.5), 2) };
  pd1Parts.set(key, d = { id: `igv${key}`, chain: 'pd1', name: 'IgV', at: put1([PD1.middle])[0], tag: '', pen: sg < 0, depth: 6, M: lv, S: lv });
  return d;
}
/** how far aside (nm) PD-L1 stands, or PD-1, when a drug holds the other: a domain's width of clear cleft between them */
export const PD_CLEAR = 8;
/** a traced molecule's parts shifted (ångströms, in the layout's frame) for the way F stands */
const shifted = (m, ids, F, dx, dy) => partsOf(m, ids).map((p) => movePart(p, F.sg * dx, F.sg * dy));
/** one group: helices through the membrane, stalks, then the parts. A stalk: [from, to, tones, sway, its period], or with the
 *  points of its course in place of the sway: a slender one */
function standing(grp, F, o2, { parts, stalks = [], rodSet = null, rodW = 5.8, cls = null }) {
  const th = F.th * 10, inn = -F.side;   // the way into the cell, in the layout's frame
  let s = '';
  if (rodSet) s += rods(stalks.map(([a], i) => [F.sg * a[0], F.sg * (stalks.length > 1 ? (i - (stalks.length - 1) / 2) * 3.4 : 1.6)]), F.sg * inn * -1.2, F.sg * inn * (th + 2), rodW, rodSet, o2);
  s += ropes(stalks.map(([a, b, set, amp, period]) => (Array.isArray(amp) ? { d: I.toD(I.spline(amp.map((q) => F.Q(...q)), false, 0.5), 1), set, w: PD_STALK } : { d: wavy(F.Q(a[0], a[1] - inn * 1), F.Q(b[0], b[1]), amp, period), set })), o2);
  return put(grp, s + paintParts(parts, o2), { transform: F.tf, class: cls });
}

/** PD-1 on the T cell: one IgV domain, a rounded lobe on a slender stalk, held upright against the side of PD-L1's outer
 *  domain. at.face: the face that meets PD-L1, and that an anti-PD-1 antibody covers: igg({ on: pd1 }); at.side: its free
 *  edge. gap (nm): the cleft it is drawn for.
 *  flip (here and on pdl1, b7, cd28, ctla4): the molecule mirrored left to right, for a pair whose drug comes from the
 *  right; flip both of a pair. A partner that a drug has displaced stands clear when it is moved PD_CLEAR nm to the side
 *  away from the drug (+x, or -x when flipped). */
export function pd1(parent, { labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  // (the domain is mirrored in its own outline, not by its group, which keeps the light at the upper left)
  const F = pose(o, 1), side = o.flip ? -1 : 1, N = pose({ ...o, flip: false }, 1), grp = wrap(parent, opacity), o2 = { ...N.paint, emph, id: `pd1${side}/${F.sg}`, node: parent };
  const dy = (gap - SYN.gap) * 10, far = PD1.course[4][1], at = ([x, y]) => F.P(x, y + dy), course = PD1.course.map(([x, y]) => N.Q(side * x, y < 0 ? y : y * (1 + dy / far)));
  const s = (tm ? rods([[0, F.sg * side * 1.6]], F.sg * 1.2, -F.sg * (F.th * 10 + 2), 5.8, MOL.pd1, o2) : '') + ropes([{ d: I.toD(I.spline(tm ? course : [N.Q(0, 0), ...course.slice(1)], false, 0.5), 1), set: MOL.pd1, w: PD_STALK }], o2);
  put(grp, s + paintParts([movePart(pd1Domain(side, F.sg), 0, F.sg * dy)], o2), { transform: N.tf });
  if (showLabels(labels, F.s)) names(grp, [[at(PD1.name), 'IgV', MOL.pd1]], emph);
  return { grp, at: { foot: F.P(0, 0), igv: at(PD1.middle), side: at(PD1.side), face: at(PD1.face), grip: F.lying(LYING.pd1), tail: F.P(0, -(F.th + 0.6) * 10), contacts: [-6.5, 6.5].map((q) => at([1.4, PD1.face[1] - 0.7 + q])) } };
}

// IgC by the membrane, IgV on top: PD-L1 and B7 share the B7-family architecture
function stack2(parent, { key, set, dx, dy, face, course = null, contacts, labels, tm, opacity, emph, ...o }) {
  const F = pose(o, -1), grp = wrap(parent, opacity), o2 = { ...F.paint, emph, id: `${key}${F.sg}`, node: parent };
  const m = libMol(key, F), L = LIB[key], igv = partOf(L, 'IgV').at, igc = partOf(L, 'IgC').at, bv = boxOf(partOf(L, 'IgV'));
  standing(grp, F, o2, { parts: shifted(m, ['IgV', 'IgC'], F, dx, dy), stalks: [course ? [[0, 0], null, set, course] : [[0, 0], [L.anchors.stalk[0] + dx, L.anchors.stalk[1] + dy + 3], set]], rodSet: tm ? set : null });
  if (showLabels(labels, F.s)) names(grp, [[F.P(igc[0] + dx, igc[1] + dy), 'IgC', set], [F.P(igv[0] + dx, igv[1] + dy), 'IgV', set]], emph);
  return { grp, at: { foot: F.P(0, 0), igc: F.P(igc[0] + dx, igc[1] + dy), igv: F.P(igv[0] + dx, igv[1] + dy), side: F.P(bv[0] + dx + 1.5, igv[1] + dy), face: F.P(...face), grip: F.lying(LYING.pdl1), contacts: contacts.map((q) => F.P(...q)) } };
}
/** PD-L1 on the cancer cell (or a macrophage): IgC by the membrane, IgV on top; PD-1 stands against the IgV's side. */
export function pdl1(parent, { labels = 'auto', tm = true, opacity, emph, ...o }) {
  return stack2(parent, { key: 'pdl1', set: MOL.pdl1, dx: PDL1.dx, dy: -PDL1.up, course: PDL1.course, face: PDL1.face, contacts: [-6.5, 6.5].map((q) => [1.4, PDL1.face[1] + q]), labels, tm, opacity, emph, ...o });
}
const B7 = Object.freeze({ dx: -5, up: 4 }), B7_FACE = [LIB.b7.anchors.face.at[0] + B7.dx, LIB.b7.anchors.face.at[1] - B7.up];
/** B7 (CD80 / CD86) on an antigen-presenting cell: IgC by the membrane, IgV on top, in pale mint. Its face (the IgV's
 *  far corner) meets a binding loop of CD28 or CTLA-4 across the cleft. */
export function b7(parent, { labels = 'auto', tm = true, opacity, emph, ...o }) {
  return stack2(parent, { key: 'b7', set: MOL.b7, dx: B7.dx, dy: -B7.up, face: B7_FACE, contacts: [-4, 4].map((q) => [B7_FACE[0] + q, B7_FACE[1]]), labels, tm, opacity, emph, ...o });
}

/**
 * CD28 (a blue teal, a clear step deeper than B7's mint) and CTLA-4 (a deep slate blue, near PD-1's): each a disulfide-linked pair of single IgV domains
 * with a binding loop (orange gold) at each domain's far outer corner; both bind B7. They are told apart by shape and
 * value as well as hue. CD28, which sends the co-stimulatory signal (+), holds its two heads apart on open stalks.
 * CTLA-4, a brake (-), binds B7 more tightly and outcompetes it: its heads are squarer, shut against each other on a
 * short neck, and close down over B7's end. at.face: the loop that meets B7's face across the cleft (the two are
 * at.contacts). at.tail: inside the cell, for a signal chip.
 */
export function cd28(parent, o = {}) { return igvPair(parent, { key: 'cd28', ...o }); }
export function ctla4(parent, o = {}) { return igvPair(parent, { key: 'ctla4', ...o }); }
// CTLA-4's two heads and their loops by their outlines (ångströms, in the frame of B7's face: x from the dimer's axis,
// y from the end of the loop that meets B7, up into the T cell). The left one is shaped to B7's shoulder
const CTLA4 = {
  d1: [[-22.5, -41.5], [-13, -45.4], [-4.5, -44], [0.8, -38.6], [-0.6, -29], [1.4, -19], [0.2, -9.6], [-4.4, -3.4], [-11.5, -3.6], [-17.5, -1.2], [-23.6, 3.4], [-29, 0.4], [-29.4, -9], [-27.6, -18], [-30, -27.4], [-28.4, -36.6]],
  d2: [[4.6, -43.6], [13.4, -45], [23.6, -42.4], [29.4, -36.4], [28.6, -27], [30.6, -17.4], [29.4, -7.4], [25.2, -0.8], [17, 1.6], [8.6, 0.2], [1.4, -3.2], [-3, -11], [-1.2, -21], [-3.2, -31], [-0.8, -39.4]],
  fg1: [[-22, -6], [-19.4, 1.4], [-20.6, 9.6], [-24.8, 14], [-29.6, 11.6], [-31.4, 4], [-29.6, -5]],
  fg2: [[21, -6], [29.6, -7], [32, 0], [30.4, 6.4], [25.6, 8], [21.2, 3.6]],
};
const pairParts = new Map();
/** the two heads and two loops of CD28 or CTLA-4, back to front, about the point where the loop meets B7's face */
function igvParts(key, sg) {
  const id = key + sg; let q = pairParts.get(id);
  if (q) return q;
  if (key === 'ctla4') {
    q = ['fg1', 'fg2', 'd2', 'd1'].map((n) => { const P = CTLA4[n]; return hand(`${n}c${sg}`, n[0] === 'f' ? 'cdr' : 'ctla4', lump(P.map(([x, y]) => [sg * (x + 24.1), sg * y]), 0.5), { depth: n[0] === 'f' ? 2.4 : 7.5, tag: n[0] === 'f' ? 'cdr' : '', glint: n[0] === 'd' }); });
  } else {
    // the traced heads drawn in toward their own loops, so that they stand apart
    const m = sg < 0 ? halfTurn(key) : LIB[key], A = LIB[key].anchors, f = 0.87, tilt = 7 * D2R, c = Math.cos(tilt), n = Math.sin(tilt);
    q = ['fg1', 'd1', 'fg2', 'd2'].map((pid) => {
      const e = pid.endsWith('1') ? A.face1 : A.face2, sd = pid.endsWith('1') ? 1 : -1;
      return mapPart(partOf(m, pid), ([x, y]) => { const dx = (sg * x - e[0]) * f, dy = (sg * y - e[1]) * f; return [sg * (e[0] - A.face1[0] + dx * c + dy * n * sd), sg * (dy * c - dx * n * sd)]; }, true);
    });
  }
  pairParts.set(id, q);
  return q;
}
function igvPair(parent, { key, labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  const tight = key === 'ctla4', set = MOL[key], half2 = tight ? 48.2 : 47.4;   // half2: from loop to loop
  const F = pose(o, 1), grp = wrap(parent, opacity), o2 = { ...F.paint, emph, id: `${key}${F.sg}`, node: parent, tones: (p) => (p.chain === 'cdr' ? null : set) };
  // the loop's end is laid on B7's face; everything else hangs from there
  const fx1 = LIB.b7.anchors.face.at[0] + B7.dx, fy = gap * 10 - (-LIB.b7.anchors.face.at[1] + B7.up) + 3, ax = fx1 + half2 / 2;
  const parts = igvParts(key, F.sg).map((p) => movePart(p, F.sg * fx1, F.sg * fy));
  const stalks = tight ? [[[-2.9, 0], [ax - 6.5, fy - 41], set, 1.2, 20], [[2.9, 0], [ax + 6.5, fy - 41], set, -1.2, 20]] : [[[-2.8, 0], [ax - 12.5, fy - 36], set, 5, 26], [[2.8, 0], [ax + 12.5, fy - 36], set, -5, 26]];
  standing(grp, F, o2, { parts, stalks, rodSet: tm ? set : null, rodW: 5.4 });
  const c1 = tight ? [ax - 14.5, fy - 21] : [ax - 14.6, fy - 20.4], c2 = tight ? [ax + 14, fy - 21.4] : [ax + 14.6, fy - 20.4];
  if (showLabels(labels, F.s)) names(grp, [[F.P(...c1), 'IgV', set], [F.P(...c2), 'IgV', set]], emph);
  return { grp, at: { foot: F.P(0, 0), igv: F.P(...c1), igv2: F.P(...c2), face: F.P(fx1, fy), grip: F.lying(LYING.ctla4), tail: F.P(0, -(F.th + 0.6) * 10), contacts: [F.P(fx1, fy), F.P(fx1 + half2, fy)] } };
}

// ================================================================== the co-receptors
/**
 * CD8 (alpha-beta) on the T cell: two long stalks that carry its paired heads down to the height of class I's
 * alpha3. beside: an mhc1() result, to stand CD8 so that its heads touch alpha3 (else x is the middle of its heads).
 * role: 'corec' (its own blue) | 'rcpt' (pale, as context) | any role or tone set. gap (nm): the cleft it is drawn for.
 */
export function cd8(parent, { beside = null, role = 'corec', labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  const s = o.s ?? 10, dir = o.dir ?? 1;
  if (beside) o = { ...o, x: beside.at.a3Side[0] - dir * 2.7 * s };
  const F = pose(o, 1), grp = wrap(parent, opacity), set = toneSet(role, MOL.cd8), o2 = { ...F.paint, emph, id: `cd8${F.sg}`, node: parent, tones: () => set };
  // traced beside class I, in that molecule's frame: brought into the T cell's, its heads centred on x
  const m = libMol('cd8', F), L = LIB.cd8, dx = -8.5, dy = gap * 10 + 5;
  const a = partOf(L, 'cd8a').at, b = partOf(L, 'cd8b').at, mid = (a[1] + b[1]) / 2 + dy;
  standing(grp, F, o2, { parts: shifted(m, ['cd8b', 'cd8a'], F, dx, dy), stalks: [[[-5, 0], [L.anchors.stalk1[0] + dx - 4, L.anchors.stalk1[1] + dy + 3], set, 6, 60], [[4, 0], [L.anchors.stalk2[0] + dx - 3, L.anchors.stalk2[1] + dy + 3], set, 6, 60]], rodSet: tm ? set : null, rodW: 5.4 });
  if (showLabels(labels, F.s)) names(grp, [[F.P(a[0] + dx - 3, a[1] + dy - 2), 'α', set], [F.P(b[0] + dx + 6, b[1] + dy + 2), 'β', set]], emph);
  return { grp, at: { foot: F.P(0, 0), head: F.P(0, mid), headSide: F.P(26.5, mid), stalk: F.P(-3, mid * 0.45) } };
}

/**
 * CD4 on the T cell: four Ig domains (D4 by the membrane ... D1) in a rod from its foot to MHC II's beta2.
 * beside: an mhc2() result (D1 then lies against beta2's outer side); or to: [x, y], D1's centre. The rod is turned
 * about its foot to reach; its stalk takes up the length.
 */
export function cd4(parent, { beside = null, to = null, role = 'corec', labels = 'auto', tm = true, opacity, emph, ...o }) {
  const s = o.s ?? 10, dir = o.dir ?? 1;
  const E = beside ? [beside.at.b2Side[0] + dir * 1.35 * s, beside.at.b2Side[1]] : to;
  if (!E) throw new Error('focus cd4: pass beside (an mhc2) or to');
  if (o.x == null) o = { ...o, x: E[0] + dir * 5.5 * s };
  const F = pose(o, 1), grp = wrap(parent, opacity), set = toneSet(role, MOL.cd4), { k, sg } = F;
  const m = libMol('cd4', F), L = LIB.cd4, d1 = partOf(L, 'D1').at, fx0 = L.anchors.stalk[0];
  // in the traced frame the rod hangs from its foot at (fx0, 0); e is what its stalk is let out by
  const want = Math.hypot(E[0] - F.x, E[1] - F.y) / k, ux = d1[0] - fx0, e = Math.max(-9, Math.sqrt(Math.max(0, want * want - ux * ux)) - d1[1]);
  const rot = (Math.atan2(E[1] - F.y, E[0] - F.x) - Math.atan2(sg * (d1[1] + e), sg * ux)) / D2R;
  const o2 = { ...F.paint, emph, id: `cd4${sg}`, node: parent, tones: () => set, rot };
  const th = F.th * 10, body = partsOf(m, ['D2', 'D3', 'D4', 'D1']).map((p) => movePart(p, sg * -fx0, sg * e));
  // the helix stands in the membrane; the rod turns below it
  if (tm) put(grp, rods([[0, sg * -1.6]], sg * 1.2, sg * (-th - 2), 5.6, set, o2), { transform: F.tf });
  const sA = L.anchors.stalk;
  const rod = put(grp, ropes([{ d: wavy(F.Q(0, 0), F.Q(sA[0] - fx0, sA[1] + e + 3)), set }], o2) + paintParts(body, o2), { transform: `translate(${fx(F.x)} ${fx(F.y)}) rotate(${fx(rot)}) scale(${fx(k)})` });
  const cr = Math.cos(rot * D2R), sr = Math.sin(rot * D2R), R = (cx, cy) => { const qx = sg * (cx - fx0) * k, qy = sg * (cy + e) * k; return [F.x + qx * cr - qy * sr, F.y + qx * sr + qy * cr]; };
  const at = { foot: F.P(0, 0), d: ['D1', 'D2', 'D3', 'D4'].map((id) => R(...partOf(L, id).at)) };
  at.d1 = at.d[0];
  at.mid = at.d[2];
  if (showLabels(labels, s)) names(grp, at.d.map((pt, i) => [pt, `D${i + 1}`, set]), emph);
  return { grp, rod, at };
}

// ================================================================== antibodies
// The traced Y, its arms hinged at (0, 0). An arm is taken from the tracing whose arm stands nearest the angle asked
// for and whose light chain lies on the side asked for, then swung the rest of the way; swung by more than 25
// degrees it is shaded again by the pen.   [library key, id suffix, compass angle at rest, side of its light chain]
const ARMS = [['igg', '_1', -55, -1], ['igg', '_2', 55, 1], ['igg_down', '_1', 125, -1], ['igg_down', '_2', -125, 1]];
const FCS = [['igg', 180], ['igg_down', 0]];
const FC_IDS = ['glyb', 'CH2b', 'CH3b', 'CH3a', 'glya', 'CH2a'];
const norm = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const TIP = Math.hypot(...LIB.igg.anchors.tip_1.at);   // hinge to an arm's tip, ångströms
/** px per ångström at which an antibody is drawn: its arm as long as igg()'s contract says (1.3 + 2 k IG.h nm) */
const iggScale = (s, k) => ((1.3 + 2 * IG.h * k) * s) / TIP;
const spin = ([x, y], deg) => { const r = deg * D2R, c = Math.cos(r), n = Math.sin(r); return [x * c - y * n, x * n + y * c]; };
const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];

// where a domain's name sits when its middle is covered by the domain in front: [library key][part id] → a nudge, ångströms
const NAME_AT = { igg: { CH1_1: [3, -5], CL_2: [4, 6] }, igg_down: { CH1_1: [-3, 5], CL_2: [-4, -6] } };
const domName = (p) => (p.tag === 'cdr' ? 'loop' : p.tag === 'glycan' ? 'sugar' : p.id.replace(/_\d$|[ab]$/, ''));
// mouse-derived protein on an antibody: slate, on both chains darker than any human part, the light chain's a step paler
// and the loops the darkest, so that in grey the two origins part by value as well as by the hatch (MOL.mouse is the hue)
const MOUSE_H = T(mix(MOL.mouse.deep, MOL.mouse.core, 0.38), mix(MOL.mouse.deep, MOL.mouse.core, 0.9), mix(MOL.mouse.core, INK.pen, 0.55), mix(MOL.mouse.base, MOL.mouse.paper, 0.4));
const MOUSE_L = T(mix(MOL.mouse.base, MOL.mouse.deep, 0.62), mix(MOL.mouse.deep, MOL.mouse.core, 0.35), mix(MOL.mouse.core, INK.pen, 0.35), mix(MOL.mouse.base, MOL.mouse.paper, 0.75));
const MOUSE_LOOP = T(mix(MOL.mouse.core, MOL.mouse.deep, 0.2), mix(MOL.mouse.core, INK.pen, 0.42), mix(MOL.mouse.core, INK.pen, 0.7), MOL.mouse.base);
/** the origins an antibody is spoken of by: which of its parts are mouse-derived */
const ORIGIN = {
  mouse: () => true,
  chimeric: (d) => d.name === 'VH' || d.name === 'VL' || d.name === 'loop',
  humanized: (d) => d.name === 'loop',
  human: () => false,
};
/** a loop of an antibody's tip as a finger: from its root r to its tip t (ångströms), w0 wide at the root, w1 at the tip */
function tipFinger(id, r, t, w0, w1, bend) {
  const n = 4, Lf = [], Rt = [], dx = t[0] - r[0], dy = t[1] - r[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  for (let i = 0; i <= n; i++) { const u = i / n, w = (w0 + (w1 - w0) * Math.pow(u, 1.3)) / 2, cx = r[0] + dx * u + nx * bend * u * u, cy = r[1] + dy * u + ny * bend * u * u; Lf.push([cx + nx * w, cy + ny * w]); Rt.unshift([cx - nx * w, cy - ny * w]); }
  const tip = [t[0] + nx * bend + ux * w1 * 0.5, t[1] + ny * bend + uy * w1 * 0.5];
  return { ...hand(id, 'cdr', lump([...Lf, tip, ...Rt]), { at: [(r[0] + t[0]) / 2, (r[1] + t[1]) / 2], depth: 1.8, tag: 'cdr' }), tip };
}
const tipFingers = new Map();
/** the six loops of one arm as fingers fanned over its tip, heavy chain's three on its VH: [parts, in the tracing's frame] */
function fingersOf(src, suf) {
  const key = src + suf; let f = tipFingers.get(key);
  if (f) return f;
  const L = LIB[src], tip = L.anchors['tip' + suf].at, vh = partOf(L, 'VH' + suf).at, vl = partOf(L, 'VL' + suf).at;
  const l = Math.hypot(tip[0], tip[1]), u = [tip[0] / l, tip[1] / l], n = [-u[1], u[0]], sH = Math.sign((vh[0] - vl[0]) * n[0] + (vh[1] - vl[1]) * n[1]) || 1;
  // roots on a line across the tip, 9 Å short of it; the middle loop of each chain (its third, the longest) leans to the site
  const mid = (vh[0] * u[0] + vh[1] * u[1] + vl[0] * u[0] + vl[1] * u[1]) / 2, off = ((vh[0] + vl[0]) * n[0] + (vh[1] + vl[1]) * n[1]) / 2;
  const row = [[-14.5, 'l2', 8.5, -24], [-9, 'l1', 10.5, -13], [-3.2, 'l3', 13, -4], [3.2, 'h3', 14, 4], [9, 'h1', 10.5, 13], [14.5, 'h2', 8.5, 24]];
  f = row.map(([a, id, len, fan]) => {
    const q = a * sH + off, d0 = mid + 12.5 - Math.abs(a) * 0.32, r = [u[0] * d0 + n[0] * q, u[1] * d0 + n[1] * q], fv = spin(u, fan * sH);
    return tipFinger(`${id}${suf}f${src}`, r, [r[0] + fv[0] * len, r[1] + fv[1] * len], 5.4, 3.4, 0);
  });
  f.forEach((p, i) => { p.loop = row[i][1]; });
  tipFingers.set(key, f);
  return f;
}
/** a strand along a course (points, ångströms), w wide in its middle and 0.7 of that at its ends → { ink, body }: its
 *  contour, sw wide, and itself (closed outlines) */
function tapered(course, w, sw) {
  const c = I.flat(I.spline(course, false, 0.5), 6), n = c.length - 1, tube = (grow) => {
    const L = [], R = [];
    c.forEach(([x, y], i) => {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, h = (w / 2) * (0.7 + 0.3 * Math.sin(Math.PI * u)) + grow, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const e = i === 0 ? -1 : i === n ? 1 : 0, ex = (e * grow * (b[0] - a[0])) / l, ey = (e * grow * (b[1] - a[1])) / l;
      L.push([x + nx * h + ex, y + ny * h + ey]); R.unshift([x - nx * h + ex, y - ny * h + ey]);
    });
    return I.toD(lump([...L, ...R], 0.4), 1);
  };
  return { ink: tube(sw), body: tube(0) };
}
/** an antibody's options with `on` spelled out: the target's face for its tip, and the angles it lies at there */
const lyingOn = ({ on = null, ...o }) => (on ? { tip: on.at.face, ...on.at.grip, ...o } : o);
/**
 * IgG: two Fab arms (heavy VH-CH1 beside light VL-CL, six binding loops at each tip) and the Fc (CH2-CH3 of both
 * heavy chains, a sugar between the CH2), joined at the hinge: each heavy chain's own strand from its CH1 to its CH2,
 * the two tied by disulfide bonds. Angles are compass degrees on the page (0 up, 90 right). Place it by its hinge
 * (at: [x, y]) or by the far end of Fab 1 (tip: [x, y]), e.g. on the face of PD-1.
 * on: a pd1(), pdl1() or ctla4() result: the drug lies on its side in the cleft with Fab 1 on the face that the
 * partner uses (the molecule's at.face and at.grip), no part of it over a membrane; any angle given wins.
 * variant 'drug' (the drug sign: the hinge's strands and a small knot on them in dark umber, the colour of the drug's
 * label) | 'antibody' (a natural antibody: an ochre hinge).
 * k scales it: an arm is (1.3 + 8.2 k) nm from hinge to tip, so 0.86 is life size and the default 0.6 fits it beside
 * its target, a scale break the figure's "Not to scale" covers.
 * tones(d) → a tone set for a part, or null for its own; only(d) → false leaves a part out; d is { name ('VH' | 'VL' |
 * 'CH1' | 'CL' | 'CH2' | 'CH3' | 'loop' | 'sugar' | 'hinge'), part ('fab1' | 'fab2' | 'fc' | 'hinge'), chain ('heavy' |
 * 'light' | 'cdr' | 'gly'), strand ('heavy1' | 'light1' | 'heavy2' | 'light2': the protein chain it belongs to), id }.
 * origin: which parts are mouse-derived, drawn in a slate darker than any human part, and hatched: 'mouse' (all of it) | 'chimeric' (the variable
 * domains and their loops) | 'humanized' (the loops alone) | 'human', or a function of d → true for a mouse part.
 * loops: 'traced' (the loops as the structure has them, a frill) | 'fingers' (six separate loops fanned over each tip,
 * three from each chain, to be counted) | false (none).
 * chain: 'heavy1' | 'light1' | 'heavy2' | 'light2' draws that one protein chain alone (a heavy chain with its hinge
 * strand, no bonds), where it stands in the whole antibody; move it with `at`.
 * hinge: false leaves the hinge out.
 * → { grp, at, knot, strands, parts: { fab1, fab2, fc } }: strands is the group of the hinge's two strands, under the
 *   domains, and knot the group of the drug's knot, over them (null on a natural antibody); the three parts are groups. at.hinge is where a drug label's
 *   leader should end; at.tip1, at.tip2 the arms' binding ends; at.fab1, at.fab2, at.fc the middles of the parts;
 *   at.dom the middle of each domain: { fab1: { VH, VL, CH1, CL }, fab2: { … }, fc: { CH2: [two], CH3: [two] } };
 *   at.loops the six loops of each arm: { fab1: { h1, h2, h3, l1, l2, l3 }, fab2: { … } } (their tips, with fingers);
 *   at.cys the cysteines a conjugate's linkers hold: { hinge: [four, the two bonds' ends], arms: [four, the foot of
 *   each arm's CH1 and CL] }; at.bonds the middles of the two hinge bonds.
 */
export function igg(parent, opts = {}) {
  const { at = null, tip = null, s = 10, k = 0.6, fab1 = -58, fab2 = 58, fc = 180, variant = 'drug', labels = 'auto', tones = null, only = null, origin = null, loops = 'traced', chain = null, hinge = true, opacity, emph } = lyingOn(opts);
  const grp = wrap(parent, opacity), kk = iggScale(s, k), Lpx = TIP * kk, drug = variant === 'drug';
  const H = at || [tip[0] - vec(fab1)[0] * Lpx, tip[1] - vec(fab1)[1] * Lpx];
  const o2 = { k: kk, level: levelFor(kk), paint: paintFor(kk), emph, node: parent };
  const lab = showLabels(labels, s * k) ? [] : null, dom = { fab1: {}, fab2: {}, fc: { CH2: [], CH3: [] } }, loopAt = { fab1: {}, fab2: {} };
  const mouse = typeof origin === 'function' ? origin : origin ? ORIGIN[origin] : null;
  if (origin && !mouse) throw new Error(`focus igg: no origin "${origin}"`);
  const toneOf = (d) => (tones && tones(d)) || (mouse && mouse(d) ? (d.name === 'loop' ? MOUSE_LOOP : d.chain === 'light' ? MOUSE_L : MOUSE_H) : null);
  const retone = !!(tones || mouse);
  const group = (cls, deg, svg) => put(grp, svg, { transform: `translate(${fx(H[0])} ${fx(H[1])})${deg ? ` rotate(${fx(deg)})` : ''} scale(${fx(kk)})`, class: cls });
  const onPage = (pt, deg) => { const q = spin(pt, deg); return [H[0] + q[0] * kk, H[1] + q[1] * kk]; };
  // which tracing each arm and the stem are taken from, and how far each is swung
  const ends = [];   // where each arm's heavy chain leaves for the hinge, in the hinge's frame
  const armOf = [[fab1, fab2], [fab2, fab1]].map(([a, other]) => {
    const side = norm(other - a) > 0 ? -1 : 1;
    const [key, suf, rest] = ARMS.filter((q) => q[3] === side).sort((p, q) => Math.abs(norm(a - p[2])) - Math.abs(norm(a - q[2])))[0];
    const deg = norm(a - rest);
    ends.push(spin(LIB[key].anchors['ch1' + suf], deg));
    return { key, suf, deg };
  });
  const [fkey, frest] = FCS.slice().sort((p, q) => Math.abs(norm(fc - p[1])) - Math.abs(norm(fc - q[1])))[0], fdeg = norm(fc - frest);
  // each heavy chain's strand runs from its CH1 to its own CH2, past the middle on its own side
  const vf = vec(fc), A = LIB[fkey].anchors, q2 = [spin(A.ch2_a, fdeg), spin(A.ch2_b, fdeg)];
  const sideOf = (p) => Math.sign(vf[0] * p[1] - vf[1] * p[0]) || 1;
  let pairs = ends.map((p) => [p, q2.find((q) => sideOf(q) === sideOf(p))]);
  if (!pairs[0][1] || !pairs[1][1] || pairs[0][1] === pairs[1][1]) pairs = [[ends[0], q2[0]], [ends[1], q2[1]]];
  const half = pairs.map(([, q]) => (q === q2[0] ? 'a' : 'b'));   // the stem's half that each arm's heavy chain runs into
  const strandOf = (part, p) => {
    if (part === 'fc') return `heavy${half.indexOf(p.id.slice(-1)) + 1}`;
    const n = part === 'fab1' ? 1 : 2;
    return (p.tag === 'cdr' ? p.id[0] === 'h' : p.chain === 'heavy') ? `heavy${n}` : `light${n}`;
  };
  // one part of the Y (an arm or the stem) from the tracing `src`, turned by deg: its parts, their names and places
  let drawn = 0;   // domains drawn
  const piece = (part, src, ids, deg, extra = []) => {
    const info = new Map(), keep = [];
    for (const p of [...partsOf(LIB[src], ids), ...extra]) {
      const d = { name: domName(p), part, chain: p.chain, strand: strandOf(part, p), id: p.id };
      info.set(p, d);
      if (chain && d.strand !== chain) continue;
      if (only && !only(d)) continue;
      keep.push(p); drawn++;
      if (p.tag === 'cdr') { if (part !== 'fc') loopAt[part][p.loop || p.id.slice(0, 2)] = onPage(p.tip || p.at, deg); continue; }
      if (SMALL.has(p.tag)) continue;
      const n = (NAME_AT[src] || {})[p.id] || [0, 0], pt = onPage([p.at[0] + n[0], p.at[1] + n[1]], deg);
      if (part === 'fc') dom.fc[d.name].push(onPage(p.at, deg)); else dom[part][d.name] = onPage(p.at, deg);
      if (lab) lab.push([pt, d.name, toneOf(d) || setOf(p.chain)]);
    }
    return () => group(`fk-igg-${part}`, deg, paintParts(keep, { ...o2, rot: deg, id: src, tones: retone ? (p) => toneOf(info.get(p)) : null, hatch: mouse ? (p) => mouse(info.get(p)) : null }));
  };
  const arms = armOf.map(({ key, suf, deg }, i) => {
    const ids = LIB[key].parts.filter((p) => p.id.endsWith(suf) && (loops === 'traced' || p.tag !== 'cdr')).map((p) => p.id);
    return piece(`fab${i + 1}`, key, ids, deg, loops === 'fingers' ? fingersOf(key, suf) : []);
  });
  const stem = piece('fc', fkey, FC_IDS, fdeg);
  // the hinge: each heavy chain's strand from its CH1 to its CH2, drawn under the domains, so that it shows where they
  // part; the drug's knot over it. Drawn without a domain (a figure that lays its domains itself), its middle alone
  let strands = null, knot = null;
  const hd = { name: 'hinge', part: 'hinge', chain: 'heavy', strand: null, id: 'hinge' }, showHinge = hinge && (!only || only(hd));
  const bondEnds = [], bondMid = [], bonds = LIB[fkey].links.filter((q) => q.chain === 'bond');
  for (const l of bonds) {
    const ch = I.parse(l.d)[0], last = ch.segs[ch.segs.length - 1], a = spin(ch.p, fdeg), b = spin([last[4], last[5]], fdeg);
    bondEnds.push([H[0] + a[0] * kk, H[1] + a[1] * kk], [H[0] + b[0] * kk, H[1] + b[1] * kk]);
    bondMid.push([H[0] + (a[0] + b[0]) / 2 * kk, H[1] + (a[1] + b[1]) / 2 * kk]);
  }
  if (showHinge) {
    const own = mouse && mouse(hd), hset = (tones && tones(hd)) || (own ? MOUSE_H : drug ? MOL.drugbond : MOL.heavy), c = quiet(hset, emphOf(emph)), ink = inkAt(emphOf(emph));
    const w = drug ? Math.max(3.7, 1.9 / kk) : Math.max(4.4, 1.5 / kk), whole = drawn > 0;
    const runs = pairs.map(([p, q], i) => {
      if (chain && chain !== `heavy${i + 1}`) return null;
      const sd = sideOf(q), m = [-vf[1] * 3 * sd, vf[0] * 3 * sd], near = (a, u) => [a[0] * u + m[0] * (1 - u) * 0.9, a[1] * u + m[1] * (1 - u) * 0.9];
      return tapered(whole ? [[p[0] * 1.3, p[1] * 1.3], p, near(p, 0.5), m, near(q, 0.5), q, [q[0] * 1.25, q[1] * 1.25]] : [near(p, 0.6), near(p, 0.3), m, near(q, 0.4), near(q, 0.8)], w, (drug ? 0.9 : 1.1) / kk);
    }).filter(Boolean);
    const fill = drug && !own ? c.base : mix(c.base, c.deep, 0.35), bw = f2(w * 0.42), bd = chain ? '' : bonds.map((l) => mapD(l.d, (p) => spin(p, fdeg))).join('');
    const hs = `<path d="${runs.map((r) => r.ink).join('')}" fill="${ink}"/>` + (bd ? `<path d="${bd}" fill="none" stroke="${quiet(drug ? MOL.drugbond : MOL.bond, emphOf(emph)).base}" stroke-width="${bw}"/>` : '') + `<path d="${runs.map((r) => r.body).join('')}" fill="${fill}"/>`;
    if (runs.length) strands = group(drug ? 'fk-knot' : 'fk-igg-hinge', 0, hs);
  }
  const made = arms.map((f) => f());
  const fcG = stem();
  if (showHinge && drug && !chain) knot = group('fk-knot', fdeg, `<ellipse cx="0" cy="0" rx="${f1(Math.max(4.7, 2.4 / kk))}" ry="${f1(Math.max(3.4, 1.9 / kk))}" fill="${quiet(MOL.drugbond, emphOf(emph)).base}" stroke="${inkAt(emphOf(emph))}" stroke-width="${f2(0.9 / kk)}"/>`);
  if (lab) names(g(grp), lab, emph);
  const out = { hinge: H, dom, loops: loopAt, bonds: bondMid }, mid = (1.0 + IG.h * k) * s;
  out.cys = { hinge: bondEnds, arms: armOf.flatMap(({ key, suf, deg }) => { const a = LIB[key].anchors['ch1' + suf], cl = partOf(LIB[key], 'CL' + suf).at; return [onPage(a, deg), onPage([cl[0] * 0.62, cl[1] * 0.62 + (cl[1] < 0 ? 4 : -4)], deg)]; }) };
  for (const [name, a, end] of [['fab1', fab1, 'tip1'], ['fab2', fab2, 'tip2'], ['fc', fc, 'fcEnd']]) { const v = vec(a); out[end] = [H[0] + v[0] * Lpx, H[1] + v[1] * Lpx]; out[name] = [H[0] + v[0] * mid, H[1] + v[1] * mid]; }
  return { grp, at: out, knot, strands, parts: { fab1: made[0], fab2: made[1], fc: fcG } };
}

/**
 * IgG mirror helper: the angles of an igg() reflected across the gap between two cells (axis 'gap',
 * a → 180 − a: a drug on the far membrane facing back) or left to right (axis 'side', a → −a).
 * igg(p, { tip: pdl1.at.face, ...iggMirror({ fab1, fab2, fc }) }) draws the mirror image of
 * igg(p, { tip: pd1.at.face, fab1, fab2, fc }) across the cleft.
 */
export function iggMirror({ fab1 = -58, fab2 = 58, fc = 180 } = {}, axis = 'gap') {
  const f = axis === 'side' ? (a) => -a : (a) => 180 - a;
  return { fab1: f(fab1), fab2: f(fab2), fc: f(fc) };
}

// the joint of a cleavable linker: an open circle on it, where a protease cuts
function joint(p, at, lw) {
  el('circle', { cx: at[0], cy: at[1], r: Math.max(1.6, lw * 1.05), fill: INK.paper, stroke: ROLE.linker.line, 'stroke-width': Math.max(0.9, lw * 0.6) }, p);
  return at;
}
const hexD = (C, r) => polyD(Array.from({ length: 6 }, (_, i) => polar(C[0], C[1], r, i * 60)), true);
/**
 * antibody-drug conjugate: a drug IgG (as igg, with its dark hinge) carrying `dar` warheads (the drug-to-antibody
 * ratio; a small molecule's ring, dark umber) on short slate linkers. Same options as igg, and:
 *   sites   where the linkers are attached. Without it, up to six on the Fc and the arms' sides.
 *           'hinge': up to eight in a collar round the hinge, half in each wedge between an arm and
 *           the Fc (the interchain cysteines: trastuzumab deruxtecan's eight). 'lysine': up to eight
 *           scattered over the domains' outer sides, the constant domains first (lysines:
 *           trastuzumab emtansine's three or four)
 *   linker  'plain' (default) | 'cleavable': a joint on each linker, an open circle where a protease
 *           cuts it
 * → { grp, at: { ...igg, payloads, joints }, knot, strands, parts, links, warheads } (links and warheads: the
 *   linkers' group, under the antibody, and the rings', over it; joints: the cleavable joints)
 */
export function adc(parent, { dar = 4, sites = null, linker = 'plain', ...opts } = {}) {
  const o = lyingOn(opts);
  const grp = wrap(parent, o.opacity), e = emphOf(o.emph);
  const links = g(grp, { class: 'fk-adc-links' });
  const ab = igg(grp, { ...o, opacity: null, variant: 'drug' });
  const heads = g(grp, { class: 'fk-adc-warheads' });
  const s = o.s ?? 10, k = o.k ?? 0.6, H = ab.at.hinge, { fab1 = -58, fab2 = 58, fc = 180 } = o, kk = iggScale(s, k);
  const hr = 0.8 * s * k + 1.2, lw = Math.max(1.1, 0.2 * s * k), halfW = 15 * kk;
  const n = Math.max(0, Math.min(8, Math.round(dar))), cut = linker === 'cleavable';
  const lk = quiet(MOL.linker, e), wh = quiet(MOL.warhead, e), whRole = { lit: wh.base, sh: mix(wh.base, wh.deep, 0.7), line: wh.core, ink: inkAt(e) };
  const payloads = [], joints = [];
  const add = (A, C, v) => {
    const B = [C[0] - v[0] * hr * 0.9, C[1] - v[1] * hr * 0.9];
    chain(links, A[0], A[1], B[0], B[1], lk.core, lw, { cased: false });
    if (cut) joints.push(joint(links, [A[0] + (B[0] - A[0]) * 0.58, A[1] + (B[1] - A[1]) * 0.58], lw));
    solid(heads, hexD(C, hr), whRole, { size: 2 * hr, e: Math.max(0.8, hr * 0.22), line: true, lw: 0.9 });
    payloads.push(C);
  };
  if (!sites) {
    // on the Fc's two sides, the arms' outer sides and the Fc's end
    for (const [key, side] of [['fc', -1], ['fc', 1], ['fab1', 1], ['fab2', -1], ['fcEnd', -1], ['fcEnd', 1]].slice(0, n)) {
      const P = ab.at[key], v = [P[0] - H[0], P[1] - H[1]], L = Math.hypot(...v) || 1, nr = [(-v[1] / L) * side, (v[0] / L) * side], back = key === 'fcEnd' ? -0.3 : 0;
      const A = [P[0] + v[0] * back + nr[0] * halfW * 0.7, P[1] + v[1] * back + nr[1] * halfW * 0.7];
      add(A, [A[0] + nr[0] * (halfW * 0.5 + hr * 2.4), A[1] + nr[1] * (halfW * 0.5 + hr * 2.4)], nr);
    }
  } else if (sites === 'hinge') {
    const n360 = (a) => ((a % 360) + 360) % 360, sweep = (a, b) => n360(b - a);
    const wedge = (a, b, m) => {
      if (!m) return;
      if (sweep(a, b) > 180) [a, b] = [b, a];
      // the collar's radius: 4.15 nm, or as far out as the warheads need to stand clear of each other and of the arms
      let rho = 4.15 * s, block, span;
      for (let i = 0; i < 40; i++, rho += 0.15 * s) {
        block = Math.asin(Math.min(1, (halfW + hr + 0.12 * s) / rho)) / D2R; span = sweep(a, b) - 2 * block;
        if (m === 1 ? span >= 0 : 2 * rho * Math.sin(((span / (m - 1)) * D2R) / 2) >= 2.1 * hr) break;
      }
      for (let j = 0; j < m; j++) {
        const v = vec(m === 1 ? a + block + span / 2 : a + block + (span * j) / (m - 1));
        add([H[0] + v[0] * 0.5 * s, H[1] + v[1] * 0.5 * s], [H[0] + v[0] * rho, H[1] + v[1] * rho], v);
      }
    };
    wedge(fab1, fc, Math.ceil(n / 2));
    wedge(fab2, fc, Math.floor(n / 2));
  } else if (sites === 'lysine') {
    // [part, how far along it (of the hinge-to-tip length), side]: an arm's outer side is its light chain's
    const spots = [[fab1, 0.36, 0], [fab2, 0.4, 0], [fc, 0.42, -1], [fc, 0.8, 1], [fc, 0.42, 1], [fc, 0.8, -1], [fab1, 0.74, 0], [fab2, 0.74, 0]].slice(0, n);
    for (const [a, u, side] of spots) {
      const v = vec(a), other = vec(a === fab1 ? fab2 : fab1);
      let nrm = [-v[1], v[0]];
      if (side ? side < 0 : nrm[0] * other[0] + nrm[1] * other[1] > 0) nrm = [-nrm[0], -nrm[1]];
      const dist = TIP * kk * u, A = [H[0] + v[0] * dist + nrm[0] * halfW * 0.75, H[1] + v[1] * dist + nrm[1] * halfW * 0.75];
      add(A, [A[0] + nrm[0] * (halfW * 0.4 + hr * 2.1), A[1] + nrm[1] * (halfW * 0.4 + hr * 2.1)], nrm);
    }
  } else throw new Error(`focus adc: no sites "${sites}"`);
  return { grp, at: { ...ab.at, payloads, joints }, knot: ab.knot, strands: ab.strands, parts: ab.parts, links, warheads: heads };
}

/**
 * B-cell receptor: a natural antibody anchored in the B cell's membrane by its heavy chains' tails, its arms open, with
 * the signalling pair Igα / Igβ (CD79a/b: a single domain each, deep ochre) on one side of its stem: the two touch, and
 * their helices stand beside the heavy chains' two. Same frame as the other molecules; k scales the antibody as in
 * igg(); arms: each arm's angle from the upright.
 * → { grp, at: { ...igg's, foot, iga, igb }, ab: the igg() result }
 */
export function bcr(parent, { k = 0.8, arms = 54, labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = pose(o, -1), grp = wrap(parent, opacity), { s, dir, sg } = F, o2 = { ...F.paint, emph, id: `bcr${sg}`, node: parent };
  const Lnm = 1.3 + 2 * IG.h * k, up = dir < 0 ? 0 : 180, stem = 33 * k;   // stem: half the width of the antibody's stem
  // Igα and Igβ: one traced domain each, Igβ against the stem and Igα against Igβ, on their stalks
  const A = partOf(libMol('pdl1', F), 'IgC'), B = partOf(libMol('b7', F), 'IgC'), ba = boxOf(partOf(LIB.pdl1, 'IgC')), bb = boxOf(partOf(LIB.b7, 'IgC'));
  const xb = -stem - 10, xa = xb - 21, ya = -13, yb = -17;
  const pa = movePart(A, sg * (xa - (ba[0] + ba[2]) / 2), sg * (ya - ba[3])), pb = movePart(B, sg * (xb - (bb[0] + bb[2]) / 2), sg * (yb - bb[3]));
  standing(grp, F, { ...o2, tones: (p) => (p === pb ? CD79B : MOL.cd79) }, { parts: [pb, pa], stalks: [[[-20.5, 0], [xa + 3, ya - 3], MOL.cd79, 2.4, 26], [[-13, 0], [xb + 2, yb - 3], CD79B, -2.4, 26]], rodSet: tm ? MOL.cd79 : null, rodW: 5.4 });
  // the heavy chains' tails into the membrane
  const lat = 3.9;
  standing(grp, F, o2, { parts: [], stalks: [[[-lat, 0], [-lat, -6], MOL.heavy], [[lat, 0], [lat, -6], MOL.heavy]], rodSet: tm ? MOL.heavy : null, rodW: 5.6 });
  const ab = igg(grp, { at: [F.X(0), F.Y(Lnm)], s, k, fab1: up - arms, fab2: up + arms, fc: up + 180, variant: 'antibody', labels, emph });
  return { grp, ab, at: { ...ab.at, foot: F.P(0, 0), iga: F.P(xa, ya - (ba[3] - ba[1]) / 2), igb: F.P(xb, yb - (bb[3] - bb[1]) / 2) } };
}
const CD79B = T(mix(MOL.cd79.base, MOL.light.deep, 0.42), mix(MOL.cd79.deep, MOL.light.deep, 0.25), MOL.cd79.core);

// ================================================================== engineered receptors and their targets
const fvIds = ['l2', 'l1', 'l3', 'VL', 'h3', 'h1', 'h2', 'VH'];
const cutFvs = new Map();
/**
 * An Fv whose binding end is cut to the head it holds, as receptor()'s pocket is: the two domains run down past the head's
 * top on both sides, a hollow of its outline (shape) between them, and the six loops line the hollow. Tip up (sg 1) or
 * down, moved by dy.
 */
function cutFv(shape, sg, dy) {
  const key = `${shape}/${sg}/${dy}`; let q = cutFvs.get(key);
  if (!q) {
    // cast: how far above the Fv's foot the hollow's wall lies at x (the head it holds stands the other way round, 1.5 Å off it)
    const deep = (x) => AG.r * antigenDrop(shape, -x / AG.r), cast = (x) => FV_TIP + Math.min(10.5, deep(x));
    const cut = (id, edge) => {
      const src = partOf(LIB.fab, id), fn = ([x, y]) => { const t = -y, w = Math.max(0, Math.min(1, (t - 50) / (edge - 50))), k = w * w * (3 - 2 * w); return [sg * x, sg * -(t + k * (cast(x) - edge)) + dy]; };
      const lv = { outline: I.parse(src.M.outline).map((ch) => I.toD(I.mapChain(I.halve(I.halve(ch)), fn), 2)).join('') };
      return { ...src, id: `${id}|${key}`, at: fn(src.at), M: lv, S: lv, pen: true, glint: true };
    };
    const n = 24, X = Array.from({ length: n + 1 }, (_, i) => -16.4 + (32.8 * i) / n), rim = X.map((x) => [x, cast(x) - 0.2]), root = X.map((x, i) => [x * 0.98, cast(x) - 3.7 - 2.2 * Math.abs(Math.sin((Math.PI * 6 * i) / n))]);
    const lining = hand(`cast|${key}`, 'cdr', lump([...rim, ...root.reverse()].map(([x, t]) => [sg * x, sg * -t + dy]), 0.5), { at: [0, sg * -FV_TIP + dy], depth: 1.2, tag: 'cdr' });
    cutFvs.set(key, q = [cut('VL', 66), cut('VH', 69), lining]);
  }
  return q;
}
const FV_TIP = 74.5;   // ångströms: the end of an Fv's loops above its own foot
/** the two variable domains of an antibody arm with their six loops (an Fv), tip up or (turned) tip down, moved by (dx, dy) */
const fvParts = (turned, dx, dy) => partsOf(turned ? halfTurn('fab') : LIB.fab, fvIds).map((p) => movePart(p, dx, dy));

/**
 * CAR (chimeric antigen receptor): an scFv (an antibody's two variable domains, joined by a linker, with their six
 * binding loops) on a slate hinge, a helix through the membrane, then inside the cell a co-stimulatory domain (costim
 * 'cd28' a rounded block | '41bb' a six-sided one, teal; null for a first-generation CAR) and CD3ζ (deep blue)
 * with its three ITAMs (orange gold). binds: the antigen()'s shape its binding end is cut to ('circle' | 'diamond' |
 * 'square' | 'triangle'; null: its loops as traced, for no antigen in particular): a hollow of that head's outline, lined
 * by the loops, between the two domains.
 * at.tip is where the top of the head sits. A receptor, not a drug antibody: it carries no drug sign.
 * → { grp, at: { foot, scfv, tip, side, costim, cd3z }, parts: { scfv, hinge, tm, costim, zeta, itams } }: the named
 *   parts are groups (costim null without one; tm, costim, zeta and itams null with tm: false)
 */
export function car(parent, { costim = '41bb', binds = 'circle', labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = pose(o, -1), grp = wrap(parent, opacity), { sg } = F, o2 = { ...F.paint, emph, id: `car${sg}/${F.th}/${costim}`, node: parent };
  const th = F.th * 10, FV = -22, top = -34 + FV;   // the scFv's foot, ångströms above the membrane
  const parts = { scfv: null, hinge: null, tm: null, costim: null, zeta: null, itams: null };
  const at = { foot: F.P(0, 0), scfv: F.P(0, -54 + FV), tip: F.P(0, -74.5 + FV), side: F.P(25, -54 + FV) };
  if (tm) {
    const i0 = th + 4;
    let u = i0;
    if (costim) {
      // 4-1BB's domain six-sided, CD28's a rounded block: the two are told apart by silhouette
      const c = u + 15;
      // (each a lump, not a ruled figure: six blunt corners with a hollow between two of them; a block with one waist)
      const d = costim === '41bb' ? lump(Array.from({ length: 12 }, (_, i) => polar(0, sg * c, (i % 2 ? 12.1 : 14.4) * (1 + 0.05 * Math.sin(i * 2.3 + 1)) - (i === 5 ? 1.6 : 0), i * 30 + 30)), 0.42)
        : lump([[-11.5, c - 12.5], [-2, c - 13.4], [9.5, c - 12.2], [13.2, c - 5], [12, c + 1.5], [13.4, c + 8], [8.5, c + 12.8], [-3, c + 12], [-10.5, c + 12.8], [-13.4, c + 6], [-12.2, c - 1], [-13.6, c - 7]].map(([x, y]) => [sg * x, sg * y]), 0.5);
      at.costim = F.P(0, c);
      parts.costim = [hand(`costim${costim}${sg}`, 'cd28', d, { at: [0, sg * c], depth: 5 })];
      u = c + 15;
    }
    // CD3ζ's tail: a loose run that sways a little and swells at each of its three ITAMs
    const z0 = u + 3, z1 = z0 + 64, itam = [0.2, 0.5, 0.8], sway = (f) => 1.7 * Math.sin(f * 7.4 - 0.6);
    const wide = (f) => 4.3 + 3 * Math.max(...itam.map((q) => Math.exp(-Math.pow((f - q) / 0.085, 2)))), zy = (f) => z0 + (z1 - z0) * f, side = (sd) => Array.from({ length: 13 }, (_, i) => { const f = 0.05 + i * 0.075; return [sway(f) + sd * wide(f), zy(f)]; });
    const zd = lump([[sway(0), z0], ...side(1), [sway(1), z1], ...side(-1).reverse()].map(([x, y]) => [sg * x, sg * y]), 0.5);
    at.cd3z = F.P(0, (z0 + z1) / 2);
    parts.tm = put(grp, ropes([{ d: wavy(F.Q(0, th + 1), F.Q(0, z0 + 3), 1.6, 14), set: MOL.pd1, w: 4.6 }], o2) + rods([[0, 0]], sg * -1.2, sg * (th + 2), 6, MOL.linker, o2), { transform: F.tf, class: 'fk-car-tm' });
    if (parts.costim) parts.costim = put(grp, paintParts(parts.costim, o2), { transform: F.tf, class: 'fk-car-costim' });
    parts.zeta = put(grp, paintParts([hand(`zeta${sg}`, 'pd1', zd, { at: [0, sg * (z0 + z1) / 2], depth: 2.6 })], o2), { transform: F.tf, class: 'fk-car-zeta' });
    const bars = itam.map((f, i) => { const y = zy(f); return hand(`itam${i}${sg}`, 'cdr', I.ellipse(sg * sway(f), sg * y, 5, 3, i % 2 ? -9 : 7, 8), { at: [0, sg * y], depth: 1, tag: 'knob' }); });
    parts.itams = put(grp, paintParts(bars, { ...o2, sw: 0.9 }), { transform: F.tf, class: 'fk-car-itams' });
  }
  // the hinge, then the scFv with the linker that ties its two domains, slung under them
  parts.hinge = put(grp, ropes([{ d: wavy(F.Q(0, tm ? 1 : 0), F.Q(0, top + 4), 3.2, 19), set: MOL.linker }], o2), { transform: F.tf, class: 'fk-car-hinge' });
  const sling = { d: `M${f1(sg * -17)} ${f1(sg * (top - 5))}Q${f1(0)} ${f1(sg * (top + 9))} ${f1(sg * 17)} ${f1(sg * (top - 5))}`, set: MOL.linker, w: 3.4 };
  parts.scfv = put(grp, ropes([sling], o2) + paintParts(binds ? cutFv(binds, sg, sg * FV) : fvParts(F.turned, 0, sg * FV), { ...o2, id: `fv${sg}` }), { transform: F.tf, class: 'fk-car-scfv' });
  if (showLabels(labels, F.s)) names(grp, [[F.P(-15.5, -53 + FV), 'VL', MOL.light], [F.P(10.5, -52 + FV), 'VH', MOL.heavy]], emph);
  return { grp, at, parts };
}

/**
 * T-cell engager (a bispecific antibody: CD3 on any T cell, a surface protein on the target), drawn as two scFvs in
 * tandem (each an antibody's two variable domains with their loops) on a short linker. It has no hinge, so its linker
 * carries the drug sign: dark umber. It floats in the cleft: the upper scFv's loops meet CD3ε at `top` (e.g. a
 * tcr()'s at.cd3R, nudged onto the domain), the lower one's meet the target at `bot` (an antigen()'s at.face).
 * → { grp, at: { upper, lower, mid }, knot } (the two scFvs' centres and the linker's middle; the linker's group)
 */
export function engager(parent, { top, bot, s = 10, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = 0.082 * s, o2 = { k, level: levelFor(k), paint: paintFor(k), emph, node: parent };
  // each scFv lies along the line between its two targets, its loops on its own
  const dx = bot[0] - top[0], dy = bot[1] - top[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, deg = Math.atan2(-ux, uy) / D2R;
  const tf = (pt) => `translate(${fx(pt[0])} ${fx(pt[1])})${Math.abs(deg) > 0.5 ? ` rotate(${fx(deg)})` : ''} scale(${fx(k)})`;
  put(grp, paintParts(fvParts(false, -0.2, 74.5), { ...o2, rot: deg, id: 'fv1' }), { transform: tf(top) });
  put(grp, paintParts(fvParts(true, 0.2, -74.5), { ...o2, rot: deg, id: 'fv-1' }), { transform: tf(bot) });
  // the linker, over the two: from inside one scFv's foot to inside the other's (in the upper one's frame)
  const reach = Math.max(d / k - 2 * 30, 14), y0 = (d / k - reach) / 2;
  const knot = put(grp, ropes([{ d: wavy([0, y0], [0, y0 + reach], 1.8, 20), set: MOL.drugbond, w: Math.max(5.4, 2.8 / k), flat: true }], o2), { transform: tf(top), class: 'fk-knot' });
  const along = (pt, t) => [pt[0] + ux * t * k, pt[1] + uy * t * k];
  return { grp, at: { upper: along(top, 20), lower: along(bot, -20), mid: [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2] }, knot };
}

// a surface antigen: one traced domain on a stalk for every kind, and on it the head that tells the kinds apart (ångströms:
// the domain's top and the head's centre above the membrane, the head's radius)
const AG = Object.freeze({ body: ['cd19', 'D2'], top: 58.5, head: 68.5, r: 14 });
/**
 * surface antigen (a CAR, antibody or engager target: CD19, HER2, BCMA): a domain on a stalk under a lobed head, all
 * lavender, the head a step deeper. Its identity is the outline of the head's outer end (antigenHeadD): shape 'circle' a
 * round dome (a generic target) | 'diamond' drawn to a blunt point (HER2) | 'square' flat-topped with rounded shoulders
 * (logic-gate A) | 'triangle' two lobes with a hollow between (B). at.face: the top of the head, where a binder's loops
 * meet it; car({ binds: shape }) is the receptor cut to it.
 * → { grp, at: { foot, head, face }, stalk, head, knob } (three groups: the stalk, the domain, the head on it; at.head:
 *   the domain's middle)
 */
export function antigen(parent, { shape = 'circle', labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = pose(o, -1), grp = wrap(parent, opacity), { sg } = F, o2 = { ...F.paint, emph, id: `ag${shape}${sg}`, node: parent, tones: (p) => (p.tag === 'head' ? AG_KNOB : MOL.antigen) };
  const [key, id] = AG.body, src = partOf(LIB[key], id), b = boxOf(src), dx = -(b[0] + b[2]) / 2, dy = -AG.top - b[1];
  const body = movePart(partOf(libMol(key, F), id), sg * dx, sg * dy), th = F.th * 10;
  const stalk = put(grp, (tm ? rods([[0, sg * -1.6]], sg * -1.2, sg * (th + 2), 5.8, MOL.antigen, o2) : '') + ropes([{ d: wavy(F.Q(0, tm ? 1 : 0), F.Q(0, b[3] + dy - 4), 2.6, 15), set: MOL.antigen }], o2), { transform: F.tf, class: 'fk-ag-stalk' });
  const head = put(grp, paintParts([body], o2), { transform: F.tf, class: 'fk-ag-head' });
  const knob = put(grp, paintParts([hand(`agk${shape}${sg}`, 'antigen', antigenHeadD(shape, 0, sg * -AG.head, AG.r, sg > 0 ? -90 : 90), { at: [0, sg * -AG.head], depth: 4.6, tag: 'head', glint: true })], o2), { transform: F.tf, class: 'fk-ag-knob' });
  return { grp, stalk, head, knob, at: { foot: F.P(0, 0), head: F.P(0, (b[1] + b[3]) / 2 + dy), face: F.P(0, -(AG.head + AG.r + 1.5)) } };
}
const AG_KNOB = T(MOL.antigen.deep, MOL.antigen.core, mix(MOL.antigen.core, INK.pen, 0.4), mix(MOL.antigen.base, INK.plate, 0.4));

// ================================================================== machines and the teaching pair
const CAP = [[-47, -76], [-51, -89], [-41, -100], [-22, -105.5], [-2, -103], [17, -106.5], [38, -100], [50, -89], [46, -76], [22, -72], [-20, -72]];
/**
 * proteasome, the cell's protein shredder, side view: a barrel of four stacked rings (two outer alpha rings, two
 * inner beta rings that hold the cutting sites), traced, capped at both ends by the regulatory particles that feed
 * proteins in (drawn low, by hand: the whole 26S machine would stand twice as tall). (x, y) is its centre; s px per
 * nm; ang (deg) turns it about its centre. at.mouth and at.exit: its two ends, 10.6 nm from the centre (8.3 without caps).
 */
export function proteasome(parent, { x, y, s = 4, ang = 0, caps = true, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = s / 10, o2 = { k, level: levelFor(k), paint: paintFor(k), emph, rot: ang, id: 'prot', node: parent };
  const parts = [];
  if (caps) parts.push(hand('capT', 'ptC', lump(CAP, 0.5), { at: [0, -90], depth: 8 }), hand('capB', 'ptC', lump(CAP.map(half), 0.5), { at: [0, 90], depth: 8 }));
  parts.push(...partsOf(LIB.proteasome, ['al2', 'al1', 'be2', 'be1']));
  put(grp, paintParts(parts, o2), { transform: `translate(${fx(x)} ${fx(y)})${ang ? ` rotate(${fx(ang)})` : ''} scale(${fx(k)})` });
  const end = (caps ? 10.6 : 8.3) * s, v = vec(ang);
  return { grp, at: { centre: [x, y], mouth: [x + v[0] * end, y + v[1] * end], exit: [x - v[0] * end, y - v[1] * end] } };
}

// The teaching pair. The receptor's pocket opens at the seat (u = 6.6 nm); its profile is a run of points from lip to
// lip, [nm across, nm into the head], every corner soft; the ligand's knob is the same run, a hair smaller.
const SOCKET = Object.freeze({ seat: 6.6, depth: 1.1 });
const PROFILE = {
  notch: [[-1.04, 0], [-0.92, -0.3], [-0.89, -0.74], [-0.66, -1.05], [-0.2, -1.12], [0.2, -1.12], [0.66, -1.05], [0.89, -0.74], [0.92, -0.3], [1.04, 0]],
  round: [[-1.12, 0], [-1.02, -0.26], [-0.86, -0.62], [-0.54, -0.96], [0, -1.13], [0.54, -0.96], [0.86, -0.62], [1.02, -0.26], [1.12, 0]],
  triangle: [[-1.3, 0], [-1.0, -0.24], [-0.62, -0.64], [-0.26, -1.06], [0, -1.2], [0.26, -1.06], [0.62, -0.64], [1.0, -0.24], [1.3, 0]],
  step: [[-1.3, 0], [-1.18, -0.3], [-1.15, -0.76], [-0.94, -1.07], [-0.52, -1.14], [-0.1, -1.06], [0.1, -0.76], [0.36, -0.55], [0.86, -0.52], [1.12, -0.34], [1.3, 0]],
  half: [[-1.04, 0], [-0.92, -0.3], [-0.89, -0.74], [-0.66, -1.05], [-0.36, -1.1], [-0.08, -0.96], [0, -0.6], [0.06, -0.22], [0.34, -0.03], [1.04, 0]],
  flat: [[-1.04, 0], [-0.5, -0.04], [0, -0.05], [0.5, -0.04], [1.04, 0]],
};
const RUN = 18, evenRuns = new Map();
/** a profile as RUN + 1 points evenly spaced along it, so that any two can be blended point by point */
function profile(name) {
  if (!PROFILE[name]) throw new Error(`focus: no profile "${name}"`);
  let q = evenRuns.get(name);
  if (!q) {
    const P = I.flat(I.spline(PROFILE[name], false, 0.5), 8), cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    let j = 1;
    q = Array.from({ length: RUN + 1 }, (_, i) => { const d = (cum[cum.length - 1] * i) / RUN; while (j < P.length - 1 && cum[j] < d) j++; const t = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * t, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t]; });
    evenRuns.set(name, q);
  }
  return q;
}
const blend = (a, b, m) => (m <= 0 ? profile(a) : m >= 1 ? profile(b) : profile(a).map((p, i) => { const q = profile(b)[i]; return [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]; }));
/**
 * Parts drawn into one group and drawn again in place: the light, the emphasis or the shape changes by setting `d` and
 * `fill` on the elements that are there. make(state) → [parts, painter's options].
 */
function live(grp, state, make) {
  const draw = () => { const [parts, o] = make(state); return paintParts(parts, o); };
  let last = null;
  const key = () => `${bucket(state.rot || 0)}/${state.emph}/${state.a}/${state.b}/${state.m}`;
  const redo = () => {
    const k = key(); if (k === last) return; last = k;
    if (!grp.firstChild) { grp.innerHTML = draw(); return; }
    const t = g(grp); t.remove(); t.innerHTML = draw();
    const now = [...grp.children], next = [...t.children];
    if (now.length !== next.length) { grp.replaceChildren(...next); return; }
    next.forEach((n, i) => { for (const a of ['d', 'fill']) { const v = n.getAttribute(a); if (v !== now[i].getAttribute(a)) now[i].setAttribute(a, v); } });
  };
  redo();
  return (o) => { Object.assign(state, o); redo(); };
}
// the receptor's domains by their outlines (nm; u from the membrane): a lower one on the stalk, and a head of two lobes
// that stand either side of the pocket: the left one in front, with the pocket's floor, the right one behind it
const REC_LOW = [[-0.72, 3.3], [-0.98, 2.56], [-0.86, 1.72], [-0.36, 1.06], [0.5, 0.98], [1.2, 1.36], [1.56, 2.1], [1.36, 2.8], [0.9, 3.6], [-0.1, 3.8]];
const REC_LEFT = [[0.66, 5.36], [0.9, 4.86], [0.92, 4.2], [0.62, 3.5], [0.02, 2.98], [-0.86, 2.82], [-1.74, 3.06], [-2.3, 3.72], [-2.52, 4.56], [-2.34, 5.3], [-2.4, 5.96], [-2.0, 6.56], [-1.52, 6.74]];
const REC_RIGHT = [[1.56, 6.7], [2.1, 6.4], [2.36, 5.7], [2.28, 5.08], [2.52, 4.4], [2.28, 3.62], [1.66, 3.1], [0.9, 3.0], [0.2, 3.5], [-0.2, 4.4], [-0.3, 5.2]];
const LIG_BACK = [[0.3, 1.0], [1.0, 0.56], [1.8, 0.66], [2.36, 1.24], [2.3, 2.06], [1.72, 2.62], [1.0, 2.74], [0.3, 2.3]];
const LIG_BODY = [[1.36, 0.14], [1.72, 0.52], [1.62, 1.2], [1.16, 1.72], [0.98, 2.3], [0.3, 2.76], [-0.62, 2.72], [-1.38, 2.86], [-2.02, 2.36], [-2.12, 1.66], [-2.42, 1.04], [-2.08, 0.42], [-1.42, 0.12]];
const REC_SET = MOL.pd1;
const REC_LOWSET = T(mix(REC_SET.base, MOL.tcrb.base, 0.5), mix(REC_SET.deep, MOL.tcrb.deep, 0.5), REC_SET.core, REC_SET.paper);
const REC_LINING = T(mix(MOL.tcra.base, REC_SET.paper, 0.35), MOL.tcra.deep, REC_SET.core, REC_SET.paper);
/**
 * The shape-fit teaching pair: a receptor (deep blue: a helix through the membrane, a stalk, a lower domain, and a head
 * whose two lobes hold a pocket lined in pale blue) and its ligand (vermilion, what is recognized: a lobed body whose
 * soft knob is the pocket's cast). profile 'notch' | 'round' | 'triangle' | 'step'; a ligand also takes 'half' (the
 * notch's knob with one side missing: a look-alike) and 'flat' (no knob). fit 1 seats the ligand, 0 holds it lifted
 * (it cannot seat: the wrong shape). The pocket's mouth is 6.6 nm from the membrane, on the receptor's axis, 1.1 nm
 * deep; the ligand's body ends 9.4 nm out. Both stand upright. Drawn in a turned frame (a group with a rotate
 * transform), pass rot, the frame's rotation in degrees, so that the light stays at the upper left; light(rot) sets it
 * again for a frame that turns as it moves.
 * Same frame as the other molecules (dir -1 grows up).
 * → { grp, at: { foot, socket, head }, head, light(rot), paint(emph) }: head is the group of the two domains;
 *   paint(emph) takes the tones back in place ('subject' | 'context' | 'faint' or 0..1).
 */
export function receptor(parent, { profile: name = 'notch', rot = 0, labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = pose(o, -1), grp = wrap(parent, opacity), S = SOCKET.seat, up = F.dir;
  const V = ([x, u]) => [x * 10, up * u * 10], o2 = { ...F.paint, emph, rot, node: parent };
  // (it stands upright whichever way it grows: mirrored across the membrane, not turned)
  const th = F.th * 10, yIn = -up * (th + 2);
  put(grp, (tm ? rods([[0, 1.5]], up * 1.2, yIn, 6.8, REC_SET, o2) : '') + ropes([{ d: wavy([0, tm ? up : 0], V([0.1, 1.5]), 1.6, 12), set: REC_LOWSET, w: 6.8 }], o2), { transform: F.tf, class: 'fk-rec-stalk' });
  const run = profile(name), low = hand('low', 'pd1', lump(REC_LOW.map(V), 0.5), { at: V([0.1, 2.2]), depth: 7, glint: true });
  // each lobe takes its share of the pocket's run: the left one past the middle of the floor, the right one from short of it
  const wall = run.map(([x, y]) => [x, S + y]), left = lump([...REC_LEFT, ...wall.slice(0, 12)].map(V), 0.5), right = lump([...REC_RIGHT, ...wall.slice(8)].map(V), 0.5);
  // the lining: the pocket's wall, thickest at its floor and gone at the lips
  const mid = RUN / 2, inn = run.map(([x, y], i) => { const a = run[Math.max(0, i - 1)], b = run[Math.min(RUN, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 0.34 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(i - mid) / mid, 5)), 0.5); return [x + ((b[1] - a[1]) / l) * w, S + y - ((b[0] - a[0]) / l) * w]; });
  const lining = hand('lining', 'cdr', lump([...run.map(([x, y]) => [x, S + y]), ...inn.slice(1, -1).reverse()].map(V), 0.5), { at: V([0, S - 1.2]), depth: 0.8, tag: 'cdr' });
  const head = g(grp, { transform: F.tf, class: 'fk-rec-head' });
  const parts = [low, hand('right', 'pd1', right, { at: V([1.3, 4.6]), depth: 7, glint: true }), hand('left', 'pd1', left, { at: V([-1, 4.7]), depth: 7, glint: true }), lining], tones = { low: REC_LOWSET, lining: REC_LINING };
  const upd = live(head, { rot, emph }, (q) => [parts, { ...o2, rot: q.rot, emph: q.emph, id: `rec${name}${up}`, tones: (p) => tones[p.id] || REC_SET }]);
  return { grp, head, at: { foot: [F.X(0), F.Y(0)], socket: [F.X(0), F.Y(S)], head: [F.X(0), F.Y(4.85)] }, light: (deg) => upd({ rot: deg }), paint: (e) => upd({ emph: Math.round(emphOf(e) * 20) / 20 }) };
}
/**
 * The ligand of the pair (see receptor()). from: 'foot' ((x, y) is the receptor's foot) | 'seat' ((x, y) is the middle of
 * the pocket's mouth, for a ligand that moves by its own transform). role: its colour instead of vermilion (a role name
 * or a tone set: 'self' for a molecule of the body's own that does not fit). → { grp, body, at: { ligand }, light(rot), paint(emph), shape(a, b, m) }:
 * shape(a, b, m) sets its knob m of the way (0..1) from profile a to profile b, for a figure in which the fit changes
 * under the reader's eyes; every one of the three sets attributes on the elements that are there.
 */
export function ligand(parent, { profile: name = 'notch', fit = 1, rot = 0, from = 'foot', role = null, opacity, emph, ...o } = {}) {
  const F = pose(o, -1), grp = wrap(parent, opacity), set = toneSet(role, MOL.pep), u0 = (from === 'seat' ? 0 : SOCKET.seat) + (1 - fit) * 1.6, up = F.dir;
  const V = ([x, u]) => [x * 10, up * (u0 + u) * 10], o2 = { ...F.paint, node: parent };
  profile(name);
  const back = hand('back', 'pep', lump(LIG_BACK.map(V), 0.5), { at: V([1.4, 1.7]), depth: 6, glint: true });
  const upd = live(grp, { rot, emph, a: name, b: name, m: 0 }, (q) => {
    const knob = blend(q.a, q.b, q.m).map(([x, y]) => [x * 0.95, y * 0.96]);
    const body = hand('body', 'pep', lump([...LIG_BODY, ...knob].map(V), 0.5), { at: V([0, 1.4]), depth: 8, glint: true });
    return [[back, body], { ...o2, rot: q.rot, emph: q.emph, id: `lig${q.a}/${q.b}/${q.m}/${up}/${f2(u0)}`, tones: () => set }];
  });
  grp.setAttribute('transform', F.tf);
  return { grp, body: grp, at: { ligand: [F.X(0), F.Y(u0 + 1.4)] }, light: (deg) => upd({ rot: deg }), paint: (e) => upd({ emph: Math.round(emphOf(e) * 20) / 20 }), shape: (a, b = a, m = 0) => upd({ a, b, m: Math.round(Math.max(0, Math.min(1, m)) * 24) / 24 }) };
}

// ================================================================== any traced molecule
/** the keys of the traced molecules (shapes.js): for traced() */
export const TRACED = Object.freeze(Object.keys(LIB));
/**
 * Any molecule of the shape library, drawn with the pen: granzyme, a perforin molecule, LFA-1 on ICAM-1, a kinase, a cytokine,
 * the whole docked complexes. key: a name in TRACED. (x, y): where the library's origin goes (for a molecule that
 * stands on a membrane, its foot); s px per nm; rot (degrees) turns it about that point; turned: true draws it for
 * the other cell (half round, shaded again where the library has no tracing that way).
 * only / hide: part ids; tones(part) → a tone set to use instead of the part's own; links: false leaves the stalks out.
 * → { grp, at(name) → the page point of one of the library's anchors or parts (by id), parts: its part ids }
 */
export function traced(parent, key, { x = 0, y = 0, s = 10, rot = 0, turned = false, only = null, hide = null, tones = null, links = true, tm = false, opacity, emph } = {}) {
  const src = LIB[key];
  if (!src) throw new Error(`focus: no traced molecule "${key}"`);
  const grp = wrap(parent, opacity), k = s / 10, m = turned ? halfTurn(key) : src, sg = turned ? -1 : 1;
  const o2 = { k, level: levelFor(k), paint: paintFor(k), emph, rot, id: `lib/${key}/${sg}`, node: parent, tones };
  const keep = (p) => { const id = p.id.split('~')[0]; return (p.tag === 'tm' ? tm : true) && p.tag !== 'substrate' && (!only || only.includes(id)) && !(hide && hide.includes(id)); };
  const runs = links ? (src.links || []).map((l) => ({ d: turned ? mapD(l.d, half) : l.d, set: setOf(l.chain), w: l.chain === 'bond' ? ROPE * 0.42 : ROPE, flat: l.chain === 'bond' })) : [];
  put(grp, ropes(runs, o2) + paintParts(m.parts.filter(keep), o2), { transform: `translate(${fx(x)} ${fx(y)})${rot ? ` rotate(${fx(rot)})` : ''} scale(${fx(k)})` });
  const at = (name) => {
    let p = src.anchors && src.anchors[name];
    if (p && p.at) p = p.at;
    if (!p) { const part = src.parts.find((q) => q.id === name); p = part && part.at; }
    if (!p || typeof p[0] !== 'number') return null;
    const q = spin([sg * p[0], sg * p[1]], rot);
    return [x + q[0] * k, y + q[1] * k];
  };
  return { grp, at, parts: src.parts.map((p) => p.id) };
}

// ================================================================== the painter, for the kit's other molecule files
/**
 * What this file draws with, for a module that adds molecules in the same hand (proteins.js); not for figures.
 * hand(id, chain, outline, { at, depth, tag, glint }) a part drawn by hand (glint: the light on its shoulder); lump(pts, t) a closed outline through points;
 * paintParts(parts, o) → the drawing (a string) of parts back to front under one ink contour; ropes(runs, o) the
 * flexible runs; rods(list, yOut, yIn, w, set, o) helices through a membrane; wavy(a, b, amp, period) a run's centre
 * line; pose(o, side) a standing molecule's frame; movePart, mapPart (a part shifted, or sent through any map and
 * shaded again); partOf, partsOf, libMol, halfTurn (a traced molecule's parts, as they stand or turned half round).
 */
export const PAINT = Object.freeze({ hand, lump, paintParts, ropes, rods, wavy, pose, wrap, names, showLabels, standing, movePart, mapPart, mapD, partOf, partsOf, libMol, halfTurn, boxOf, apexOf, levelFor, paintFor, toneSet, spin, vec, hexD, ROPE });
