//# allFunctionsCalledOnLoad
// Focus kit · the proteins beyond the synapse's own, in the same hand as molecules.js: domains from the shape library
// where it has them (traced, or packed and traced: packed()), lumps drawn by hand and shaded by the pen where it has
// none. Receptors of the innate cells
// (Fc receptor, KIR, NKG2D and its ligand MICA), adhesion (LFA-1, ICAM-1, a selectin and its sugar-tipped ligand),
// complement (C1q, C3b, the membrane attack pore) and the perforin pore, the pattern-recognition sensors with a seat
// for what each one holds, signalling (a cytokine receptor with its JAKs, STAT, EGFR and its growth factor, KRAS, a
// relay kinase, CD40 and its ligand), antigen processing (TAP, a peptidase, a protease), the machinery that makes a
// protein (ribosome, tRNA, release factor, RNA polymerase), a chain of amino acids and a folded protein, and a drug's
// payload.
// Three frames, each said in its function's comment:
//   standing   (x, y) the foot on the membrane's outer face, s px per nm, dir the way it grows (+1 down, -1 up),
//              th the membrane (nm): as molecules.js. k scales a molecule that is too long for its figure.
//   units      (x, y) an origin, ang degrees, k px per unit: the frame the sensors' recesses and tokens are cut in
//   page       px throughout: the parts a figure fits to its own grid (the ribosome over a message, a bead chain)
// Every function returns { grp, at, ... }: named points on the page for leaders and fits, named groups to move or fade.
// emph is 'subject' | 'context' | 'faint' (tones taken back, never opacity); role is a ROLE name, a tone set or a
// { lit, sh, line }; host is a cell entity whose tone the protein takes ('nk', 'macrophage').
import { el, g, fx, polar, D2R } from './svg.js';
import { MOL, CELL, INK, T, mix, quiet, inkAt, emphOf, luminance, receptorSet } from './tokens.js';
import { put, igFoldD } from './glyphs.js';
import * as I from './ink.js';
import { MOLECULES as LIB } from './shapes.js';
import { PAINT, SYN, igg } from './molecules.js';

const { hand, lump, ropes, rods, wavy, pose, wrap, names, showLabels, movePart, mapD, partOf, partsOf, boxOf, levelFor, paintFor, toneSet, hexD } = PAINT;
const f2 = (v) => I.fx(v, 2);

// ================================================================== the bench
const BUILT = new Map();
/** geometry made once for a key (a layout's parts) */
const once = (key, make) => { let v = BUILT.get(key); if (v === undefined) { if (BUILT.size > 600) BUILT.clear(); BUILT.set(key, v = make()); } return v; };
// ---- form: a part with no traced shade is given one like the tracings': a half tone deep on its far side, a core
// shadow at the edge of that, a light lying along its near side, and a shadow in the hollow behind each of its ribs
const back = (ch) => { const pts = [ch.p, ...ch.segs.map((q) => [q[4], q[5]])]; return { p: pts[pts.length - 1], segs: ch.segs.map((q, i) => [q[2], q[3], q[0], q[1], pts[i][0], pts[i][1]]).reverse(), closed: ch.closed }; };
/** the band inside a closed chain between two depths, each a function of how far its edge faces along v (0..1) */
const bandD = (h, v, d0, d1) => { const f = (d) => (x, y) => -d(Math.max(0, x * v[0] + y * v[1])); return I.toD(I.offset(h, f(d0)), 2) + I.toD(back(I.offset(h, f(d1))), 2); };
const PLAIN = new Set(['cdr', 'phosphate', 'glycan', 'knob', 'section']);
const dressed = new WeakMap();
/** a part shaded for the light in a group turned by rot degrees, once for each light; k: px per unit (a part under 15 px across goes without its light) */
function dress(pt, rot = 0, k = 1) {
  const t = pt.M || pt.S;
  if (PLAIN.has(pt.tag) || (t.shade && !pt.pen) || pt.dressed) return pt;
  const rb = ((Math.round(rot / 5) * 5) % 360 + 360) % 360;
  if (rb > 25 && rb < 335) return pt;   // (the painter shades a part swung further than that itself)
  let m = dressed.get(pt); if (!m) dressed.set(pt, m = new Map());
  let q = m.get(rb);
  if (!q) {
    const L = I.lightIn(rb), A = [-L[0], -L[1]], b = boxOf(pt), w = Math.min(b[2] - b[0], b[3] - b[1]), D = pt.depth || Math.max(1.2, Math.min(9, 0.25 * w)), hs = I.parse(t.outline).map((c) => I.halve(c)), way = hs.length && I.polyArea(I.flat(hs[0], 2)) < 0;
    let shade = hs.map((h) => bandD(h, A, () => 0.15, (u) => 0.15 + D * u * u)).join('');
    for (const r of pt.ribs || []) {
      const u = -(r.u[0] * L[0] + r.u[1] * L[1]); if (Math.abs(u) < 0.12) continue;
      const g0 = -Math.sign(u) * r.w * (0.35 + 0.65 * Math.abs(u)), c2 = [r.c[0] + r.u[0] * g0 * 2, r.c[1] + r.u[1] * g0 * 2], turn = (r.b[0] - r.a[0]) * (c2[1] - r.c[1]) - (r.b[1] - r.a[1]) * (c2[0] - r.c[0]) > 0;
      const [a, z] = turn !== way ? [r.a, r.b] : [r.b, r.a];   // (wound as the outline is: the path is filled nonzero)
      shade += `M${f2(a[0])} ${f2(a[1])}Q${f2(r.c[0])} ${f2(r.c[1])} ${f2(z[0])} ${f2(z[1])}Q${f2(c2[0])} ${f2(c2[1])} ${f2(a[0])} ${f2(a[1])}Z`;
    }
    if (pt.dim) shade += way ? I.toD(back(I.parse(pt.dim)[0]), 2) : pt.dim;
    const core = hs.map((h) => bandD(h, A, () => 0.15, (u) => 0.15 + D * 0.5 * u * u * u)).join('');
    const light = hs.map((h) => bandD(h, L, (u) => D * 0.42 * u, (u) => D * (0.42 * u + 0.95 * Math.max(0, u - 0.3)))).join('');
    const lv = (x) => (x ? { ...x, shade: [shade, core], light: pt.ribs ? undefined : light } : x);
    const full = { ...pt, dressed: true, pen: false, depth: D, M: lv(pt.M), S: lv(pt.S) };
    m.set(rb, q = { w, full, small: { ...full, M: full.M && { ...full.M, light: undefined } } });
  }
  return q.w * k < 15 ? q.small : q.full;
}
const paintParts = (parts, o) => PAINT.paintParts(parts.map((p) => dress(p, o.rot || 0, o.k)), o);
/** mapPart, taking a part's ribs along, and `dim`, a stretch of it that lies in shade */
const mapPart = (pt, fn, keep) => { const q = PAINT.mapPart(pt, fn, keep); if (pt.ribs) { const o = fn([0, 0]); q.ribs = pt.ribs.map((r) => { const v = fn(r.u); return { a: fn(r.a), b: fn(r.b), c: fn(r.c), u: [v[0] - o[0], v[1] - o[1]], w: r.w }; }); } if (pt.dim) q.dim = mapD(pt.dim, fn, 2); return q; };
const halfMap = ([x, y]) => [-x, -y];
const halves = new WeakMap();
/** a part turned half round, for the other cell (shaded again by the pen) */
const halfOf = (pt) => { let q = halves.get(pt); if (!q) halves.set(pt, q = mapPart(pt, halfMap)); return q; };
const turnAbout = (deg, cx = 0, cy = 0) => { const r = deg * D2R, c = Math.cos(r), n = Math.sin(r); return ([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]; };
/** a part drawn by hand in a tone set of its own: outline as points (a lump through them), a chain or path data */
function part(id, set, outline, { at = [0, 0], depth = null, tag = '', t = 0.5, lines = null } = {}) {
  const p = { ...hand(id, 'cyt', Array.isArray(outline) ? lump(outline, t) : outline, { at, depth, tag }), set };
  if (lines) { p.M = { ...p.M, lines }; p.S = p.M; }
  return p;
}
/** a traced part in another tone set, or moved, turned and scaled (then the pen shades it) */
function reuse(key, id, { set = null, dx = 0, dy = 0, rot = 0, f = 1, flip = false, about = [0, 0] } = {}) {
  const src = partOf(LIB[key], id);
  let p = src;
  if (rot || f !== 1 || flip) { const tr = turnAbout(rot, about[0], about[1]); p = mapPart(src, ([x, y]) => { const q = tr([flip ? -x : x, y]); return [q[0] * f + dx, q[1] * f + dy]; }); } else if (dx || dy) p = movePart(src, dx, dy);
  return set ? { ...p, set } : p;
}
/**
 * The packed proteins of the library (shapes.js: the ones with a `U`) by part id, in the units their function draws in: f
 * scales the library's ångströms (1 / U), (dx, dy) shifts, their traced shade with them. A part's `set` is null in the
 * molecule's own tone, 'pale' a step paler.
 */
const packed = (key, f = 1 / LIB[key].U, dx = 0, dy = 0) => once(`lib/${key}/${f}/${dx}/${dy}`, () => Object.fromEntries(LIB[key].parts.map((p) => {
  const fn = ([x, y]) => [x * f + dx, y * f + dy], t = p.M, lv = { outline: mapD(t.outline, fn, 2), shade: t.shade.map((d) => mapD(d, fn, 2)), light: t.light ? mapD(t.light, fn, 2) : undefined };
  return [p.id, { ...p, id: `${key}:${p.id}`, set: p.chain === 'main' ? null : p.chain, at: fn(p.at), M: lv, S: lv }];
})));
/** a packed part sent through fn, its traced shade with it (keep) or shaded again */
const warp = (pt, fn, keep = true) => { const lv = (t) => ({ outline: mapD(t.outline, fn, 2), shade: keep && t.shade ? t.shade.map((d) => mapD(d, fn, 2)) : undefined, light: t.light ? mapD(t.light, fn, 2) : undefined }), M = lv(pt.M); return { ...pt, at: fn(pt.at), M, S: M, pen: !keep }; };
/** v along knots [[from, to], ...], straight between them and on past the ends at the last step's slope (1 past a flat one) */
const along1 = (kn) => (v) => { let i = 1; while (i < kn.length - 1 && v > kn[i][0]) i++; const [a, A] = kn[i - 1], [b, B] = kn[i]; return v < kn[0][0] ? kn[0][1] + (v - kn[0][0]) : v > kn[kn.length - 1][0] ? kn[kn.length - 1][1] + (v - kn[kn.length - 1][0]) : A + ((B - A) * (v - a)) / (b - a || 1); };
/** an Ig-like fold w by h ångströms about (cx, cy), one of the kit's four tracings, turned by rot */
const fold = (id, set, cx, cy, w, h, v, rot = 0, o = {}) => part(id, set, rot ? mapD(igFoldD(cx, cy, w, h, v), turnAbout(rot, cx, cy), 2) : igFoldD(cx, cy, w, h, v), { at: [cx, cy], ...o });
/** a closed outline from a smooth run of points joined to a run of soft corners (a recess cut to fit, a flat seat) */
function joinD(smooth, cornered, r = 1, t = 0.5) {
  const sm = I.spline(smooth, false, t), last = sm.segs[sm.segs.length - 1];
  let d = I.toD(sm, 2);
  for (let i = 0; i < cornered.length; i++) {
    const a = i ? cornered[i - 1] : [last[4], last[5]], b = cornered[i], c = i < cornered.length - 1 ? cornered[i + 1] : smooth[0];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ra = Math.min(r, la * 0.45), rc = Math.min(r, lc * 0.45);
    d += `L${f2(b[0] + ((a[0] - b[0]) / la) * ra)} ${f2(b[1] + ((a[1] - b[1]) / la) * ra)}Q${f2(b[0])} ${f2(b[1])} ${f2(b[0] + ((c[0] - b[0]) / lc) * rc)} ${f2(b[1] + ((c[1] - b[1]) / lc) * rc)}`;
  }
  return d + 'Z';
}
/** points and directions along a smooth open curve: t (0..1, by length) → { p, u } */
function track(pts) {
  const poly = I.flat(I.spline(pts, false, 0.5), 10), acc = [0];
  for (let i = 1; i < poly.length; i++) acc.push(acc[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const len = acc[acc.length - 1];
  const f = (t) => {
    const d = Math.max(0, Math.min(1, t)) * len; let j = 1; while (j < acc.length - 1 && acc[j] < d) j++;
    const a = poly[j - 1], b = poly[j], q = (d - acc[j - 1]) / (acc[j] - acc[j - 1] || 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { p: [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  };
  f.len = len;
  return f;
}
/**
 * A ridged solenoid along a curve: n turns, each a swelling across the band (hw: its half-width at t 0..1), with a
 * crease between one and the next. bulge: how far a turn stands out at the curve's left and right edge.
 */
function solenoid(id, set, pts, hw, n, { bulge = [0.2, 0.08], depth = null, cap = 0.75 } = {}) {
  const f = track(pts), L = [], R = [], ribs = [], lines = [], half = (t) => (typeof hw === 'function' ? hw(t) : hw);
  const off = (t, e) => { const { p, u } = f(t); return [p[0] + u[1] * e, p[1] - u[0] * e]; };
  for (let i = 0; i <= n; i++) {
    const t = i / n, h = half(t), a = off(t, h * (1 - bulge[0] * 0.5)), b = off(t, -h * (1 - bulge[1] * 0.5)), { p, u } = f(t);
    L.push(a); R.push(b);
    if (i < n) { const tm = (i + 0.5) / n, hm = half(tm); L.push(off(tm, hm * (1 + bulge[0] * 0.5))); R.push(off(tm, -hm * (1 + bulge[1] * 0.5))); }
    if (i && i < n) { const c = [p[0] + u[0] * h * 0.34, p[1] + u[1] * h * 0.34]; ribs.push({ a, b, c, u, w: (f.len / n) * 0.42 }); lines.push(`M${f2(a[0])} ${f2(a[1])}Q${f2(c[0])} ${f2(c[1])} ${f2(b[0])} ${f2(b[1])}`); }
  }
  const s = f(0), e = f(1), h0 = half(0), h1 = half(1);
  const out = [...L, [e.p[0] + e.u[0] * h1 * cap, e.p[1] + e.u[1] * h1 * cap], ...R.reverse(), [s.p[0] - s.u[0] * h0 * cap, s.p[1] - s.u[1] * h0 * cap]];
  return { ...part(id, set, lump(out), { at: f(0.5).p, depth, lines }), ribs };
}
/**
 * The top of a lobe that a recess is hollowed in: points from xa to xb along the recess's floor at rim height y1 (the
 * rim itself, outside it), its steps worn round and the lobe's own swell (dome) under a flat stretch.
 */
function seatPts(pr, y1, xa, xb, dome = 0) {
  const all = [[-999, 0], ...pr, [999, 0]]; let flat = Infinity, steps = false;
  for (let i = 1; i < pr.length; i++) { const dx = pr[i][0] - pr[i - 1][0]; if (dx < 0.01) steps = true; else if (Math.abs(pr[i][1] - pr[i - 1][1]) < 0.01) flat = Math.min(flat, dx); }
  const d = (x) => { for (let i = 1; i < all.length; i++) { const [x0, d0] = all[i - 1], [x1, d1] = all[i]; if (x1 > x0 && x >= x0 && x <= x1) return d0 + ((d1 - d0) * (x - x0)) / (x1 - x0); } return 0; };
  // (a narrow ridge between two hollows is a low knob, not a tooth, and one stands a little lower than the next)
  const knobs = []; for (let i = 2; i < pr.length - 1; i++) { const [x0, d0] = pr[i - 1], [x1, d1] = pr[i]; if (d0 < 0.01 && d1 < 0.01 && x1 - x0 > 0.5 && x1 - x0 < 12 && i > 1 && i < pr.length - 1) knobs.push([(x0 + x1) / 2, (x1 - x0) / 2, Math.max(d1, 0) + (knobs.length % 2 ? 0.42 : 0.54) * Math.max(...pr.map(([, q]) => q))]); }
  const worn = (x) => { for (const [c, h, low] of knobs) { const q = Math.abs(x - c) / h; if (q <= 1.05) return low + h * 1.15 * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, q) ** 2))); } return 0; };
  const r = steps ? (flat < 99 ? Math.max(0.9, Math.min(3, flat * 0.16)) : 1.3) : 0.7, n = Math.max(3, Math.round((xb - xa) / (r * 0.95))), out = [];
  for (let i = 0; i <= n; i++) { const x = xa + ((xb - xa) * i) / n; let q = 0; for (let j = -4; j <= 4; j++) q += d(x + (j * r) / 4) / 9; out.push([x, y1 + Math.max(q, worn(x)) - dome * Math.sin((Math.PI * i) / n)]); }
  for (let k = 0; k < 2; k++) { const y = out.map((p) => p[1]); for (let i = 1; i < n; i++) out[i][1] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; }   // (every edge of it rounded)
  return out;
}
/** how a group of parts is painted at k px per unit */
const paintAt = (k, emph, id, node, rot = 0, set = null, more = {}) => ({ k, level: levelFor(k), paint: paintFor(k), emph, id, node, rot, tones: (p) => p.set || set, ...more });
const setFor = (role, host, own) => (host ? receptorSet(host) : toneSet(role, own));
/** a result whose named points are also its own fields, as the figures' local parts returned them */
const withPoints = (grp, at, more = {}) => ({ grp, ...at, ...more, at });
const paler = (t, f = 0.45) => T(mix(t.base, t.paper, f), mix(t.deep, t.paper, f * 0.8), t.core, t.paper);
/**
 * One group of a standing molecule laid out upright (ångströms, the membrane's face at y = 0, the molecule above it for
 * side -1 or below it for side +1): helices through the membrane, flexible runs, then the parts. Drawn for the other
 * cell, every point is turned half round.
 */
function stand(grp, F, o2, { parts = [], runs = [], rod = null, cls = null, tf = null }) {
  const sg = F.sg, th = F.th * 10, inn = -F.side;
  let s = '';
  if (rod) s += rods(rod.xs.map((q) => (typeof q === 'number' ? [sg * q, sg * 1.6] : [sg * q[0], sg * q[1]])), sg * inn * -1.2, sg * inn * (th + 2), rod.w || 5.8, rod.set, o2);
  s += ropes(runs.map((r) => ({ ...r, d: r.d ? (sg < 0 ? mapD(r.d, halfMap) : r.d) : wavy(F.Q(r.a[0], r.a[1]), F.Q(r.b[0], r.b[1]), r.amp, r.period) })), o2);
  return put(grp, s + paintParts(sg < 0 ? parts.map(halfOf) : parts, o2), { transform: tf || F.tf, class: cls });
}
/** a standing molecule leant by ang degrees about its foot → { tf (its group's transform), P (a layout point on the page) } */
function leant(F, ang) {
  if (!ang) return { tf: F.tf, P: F.P };
  const tr = turnAbout(ang, F.x, F.y);
  return { tf: `translate(${fx(F.x)} ${fx(F.y)}) rotate(${fx(ang)}) scale(${fx(F.k)})`, P: (cx, cy) => tr(F.P(cx, cy)) };
}
const swung = new WeakMap();
/** a part turned by ang degrees about its frame's origin, once for each angle */
function turned(pt, ang) {
  const a = Math.round(ang * 2) / 2; if (!a) return pt;
  let m = swung.get(pt); if (!m) swung.set(pt, m = new Map());
  let q = m.get(a); if (!q) { if (m.size > 24) m.clear(); m.set(a, q = mapPart(pt, turnAbout(a))); }
  return q;
}
/**
 * Parts in a free molecule's frame, laid turned (so that the pen shades each for the light it stands in): under them
 * `under`, a string already drawn in the frame's own units.
 */
const lay = (grp, fr, parts, o2, { under = '', cls = null } = {}) => { const h = put(grp, '', { class: cls }); if (under) put(h, under, { transform: fr.tf }); put(h, paintParts(parts.map((p) => turned(p, fr.ang)), { ...o2, rot: 0 }), { transform: fr.flat }); return h; };
/** a free molecule's frame: origin (x, y), turned by ang, k px per unit → { tf, flat (the same without the turn), ang, at(u, v) → page } */
function freeFrame(x, y, k, ang = 0) {
  const c = Math.cos(ang * D2R), n = Math.sin(ang * D2R);
  return { ang, flat: `translate(${fx(x)} ${fx(y)})${k === 1 ? '' : ` scale(${fx(k)})`}`, tf: `translate(${fx(x)} ${fx(y)})${ang ? ` rotate(${fx(ang)})` : ''}${k === 1 ? '' : ` scale(${fx(k)})`}`, at: (u, v) => [x + (u * c - v * n) * k, y + (u * n + v * c) * k] };
}

// ================================================================== receptors of the innate cells
/**
 * Where an Fc receptor takes hold of an igg(): the lower hinge, at the hinge ends of the two CH2 domains, between the
 * two chains, on the side that faces `from` ([x, y], the receptor's foot). The stem must leave that side clear: tilt
 * the antibody (its `fc` about square to the way the receptor comes), as a bound one lies, and its far end clears the
 * receptor's membrane too. → [x, y]
 */
export function fcSeat(ab, from) {
  const H = ab.at.hinge, [p, q] = ab.at.dom.fc.CH2, C = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], v = [C[0] - H[0], C[1] - H[1]], l = Math.hypot(v[0], v[1]) || 1, half = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2;
  const side = Math.sign((from[0] - H[0]) * -v[1] + (from[1] - H[1]) * v[0]) || 1, n = [(-v[1] / l) * side, (v[0] / l) * side];
  return [H[0] + v[0] * 0.4 + n[0] * half * 0.42, H[1] + v[1] * 0.4 + n[1] * half * 0.42];
}
/**
 * Fc receptor (the FcγR family: CD16 on an NK cell, its relatives on a macrophage): two traced Ig domains bent at an
 * elbow. The one on the stalk grips an antibody at the lower hinge, its far end between the two CH2 domains; the other
 * leans away beside it. foot: [x, y] on its cell's membrane face (or x, y). on: an igg() result, and the receptor
 * reaches for fcSeat() of it; or grip: [x, y], the point its far end is brought to. It is turned about its foot to
 * reach, its stalk taking up the length. Without either it stands straight out along dir (+1 down, from a cell above:
 * also the way its helix, drawn with tm: true, leaves the membrane). lean: the side the outer domain leans to, -1 left
 * or +1 right of the way it reaches. k scales it as igg's.
 * → { grp, at: { foot, grip, d1 (the outer domain, clear of the antibody), d2 (the one that grips) } }
 */
export function fcReceptor(parent, { foot = null, grip = null, on = null, x = 0, y = 0, s = 10, dir = 1, k = 1, lean = -1, th = SYN.th, role = null, host = null, tm = false, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), Fp = foot || [x, y], kk = (s / 10) * k, set = setFor(role, host, MOL.fcr), q = lean < 0 ? 1 : -1;
  // the traced pair, opened a little at its elbow and set upright on the stalk; the outer domain behind
  const [D1, D2] = once(`fcr/${q}`, () => { const bend = turnAbout(-12, -6, 40), up = turnAbout(-4, 0, 40); return [mapPart(partOf(LIB.fcgr, 'D1'), (p) => { const [u, v] = bend(p); return [q * (u - 1), v + 4]; }, q > 0), mapPart(partOf(LIB.fcgr, 'D2'), (p) => { const [u, v] = up(p); return [q * u * 1.06, 40 + (v - 40) * 1.14]; }, q > 0)]; });
  const A0 = [q * 1.6, 40], G0 = [q * 1, 72], body = Math.hypot(G0[0] - A0[0], G0[1] - A0[1]);
  const Gp = grip || (on ? fcSeat(on, Fp) : [Fp[0], Fp[1] + dir * (body + 30) * kk]), v = [Gp[0] - Fp[0], Gp[1] - Fp[1]];
  const rot = (Math.atan2(v[1], v[0]) - Math.atan2(G0[1] - A0[1], G0[0] - A0[0])) / D2R, tr = turnAbout(rot);
  const page = (p0) => { const p = tr([p0[0] - G0[0], p0[1] - G0[1]]); return [Gp[0] + p[0] * kk, Gp[1] + p[1] * kk]; };
  const o2 = paintAt(kk, emph, `fcr/${q}`, parent, 0, set), Ap = page(A0), ux = v[0] / (Math.hypot(v[0], v[1]) || 1), uy = v[1] / (Math.hypot(v[0], v[1]) || 1);
  let s0 = ropes([{ d: wavy([0, 0], [(Ap[0] - Fp[0]) / kk + ux * 4, (Ap[1] - Fp[1]) / kk + uy * 4], 2.4, 18), set }], o2);
  if (tm) s0 = rods([[0, 1.6]], dir * 1.2, -dir * (th * 10 + 2), 5.6, set, o2) + s0;
  put(grp, s0, { transform: `translate(${fx(Fp[0])} ${fx(Fp[1])}) scale(${fx(kk)})` });
  const near = Math.round(rot * 2) / 2, about = [turnAbout(near)(G0)[0], turnAbout(near)(G0)[1]];
  put(grp, paintParts([D1, D2].map((p) => turned(p, near)), o2), { transform: `translate(${fx(Gp[0] - about[0] * kk)} ${fx(Gp[1] - about[1] * kk)}) scale(${fx(kk)})`, class: 'fk-fcr' });
  return { grp, at: { foot: Fp, grip: Gp, d1: page(D1.at), d2: page(D2.at) } };
}

/**
 * KIR, the NK cell's inhibitory receptor: two Ig domains joined at a sharp elbow, D2 coming down from the membrane and
 * D1 turning away from it. The elbow is what meets the class I molecule: it sits across the end of the platform, where
 * that slopes down, 1.8 nm to the side of an mhc1() (x: the class I's x + 1.8 s).
 * Standing frame, from the NK cell above (dir +1). tip, at the level of the class I helix's crest across the cleft
 * (gap, nm): SYN.gap - SYN.mhcTop from its membrane, 0.9 nm to the side of its stem; the elbow closes on the platform
 * just past it.
 * → { grp, at: { foot, tip (in the elbow), d1, d2, tail } } (the points are the result's own fields too, here and
 *   below, where a figure's local part returned them so)
 */
export function kir(parent, { role = null, host = 'nk', gap = SYN.gap, labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: 1, ...o }, 1), grp = wrap(parent, opacity), set = setFor(role, role ? null : host, MOL.cd4);
  const reach = (gap - SYN.mhcTop) * 10, c2 = [-0.4, reach - 14.5], c1 = [22, reach - 10.5];
  const parts = once(`kir/${f2(reach)}`, () => [fold('kirD1', null, c1[0], c1[1], 25, 41, 2, 58), fold('kirD2', null, c2[0], c2[1], 25.6, 41, 1, -14)]);
  stand(grp, F, paintAt(F.k, emph, `kir${F.sg}/${f2(reach)}`, parent, 0, set), { parts, runs: [{ a: [-4, 1], b: [-3.6, c2[1] - 17], set, amp: 3, period: 24 }], rod: tm ? { xs: [-4], set } : null, cls: 'fk-kir' });
  if (showLabels(labels, F.s)) names(grp, [[F.P(c2[0] - 1, c2[1] - 3), 'D2', set], [F.P(c1[0] + 3, c1[1] - 3), 'D1', set]], emph);
  return withPoints(grp, { foot: F.P(-4, 0), tip: F.P(9, reach), d1: F.P(c1[0], c1[1]), d2: F.P(c2[0], c2[1]), tail: F.P(-4, -(F.th * 10 + 6)) });
}

const LECTIN = [[-12.6, -11], [-6, -18], [5, -17], [13, -9.6], [14.6, 2], [11, 13.6], [2.6, 18.4], [-6.4, 16.4], [-13.4, 8.6], [-11.4, -1]];
/**
 * NKG2D, the NK cell's activating receptor for stress ligands: a pair of lectin-like heads on two stalks that leave
 * the membrane together. Standing frame, from the NK cell above (dir +1). The heads' far faces meet MICA's platform
 * across the cleft: SYN.gap - SYN.mhcTop from its membrane. → { grp, at: { foot, tip, head, tail } }
 */
export function nkg2d(parent, { role = null, host = 'nk', gap = SYN.gap, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: 1, ...o }, 1), grp = wrap(parent, opacity), set = setFor(role, role ? null : host, MOL.cd4);
  const reach = (gap - SYN.mhcTop) * 10, hc = reach - 19, hx = 13.4;
  // the two heads lean together into a saddle, the far one a little the smaller: not one stamp twice
  const parts = once(`nkg2d/${f2(reach)}`, () => [-1, 1].map((q) => part(`nkgH${q}`, null, lump(LECTIN.map(([x, y]) => { const p = turnAbout(q * -14)([q * x * (q > 0 ? 1 : 0.93), y * (q > 0 ? 1 : 1.04)]); return [p[0] + q * hx, p[1] + hc]; })), { at: [q * hx, hc] })));
  stand(grp, F, paintAt(F.k, emph, `nkg2d${F.sg}/${f2(reach)}`, parent, 0, set), { parts, runs: [-1, 1].map((q) => ({ a: [q * 3.4, 1], b: [q * 10, hc - 15], set, amp: q * 2.6, period: 24 })), rod: tm ? { xs: [[-3.4, -1.6], [3.4, 1.6]], set, w: 5.2 } : null, cls: 'fk-nkg2d' });
  return withPoints(grp, { foot: F.P(0, 0), tip: F.P(0, reach), head: F.P(hx, hc), tail: F.P(0, -(F.th * 10 + 6)) });
}

/**
 * MICA, a stress ligand: built like class I (an alpha3 domain under an alpha1-alpha2 platform) but with no
 * beta2-microglobulin beside it and no peptide in its groove, in the yellow of danger. Standing frame, on the
 * stressed cell below (dir -1); x is the platform's axis, as mhc1's. Its crest is SYN.mhcTop from the membrane.
 * → { grp, at: { foot, top, a3, plat } }
 */
export function mica(parent, { role = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o }, -1), grp = wrap(parent, opacity), set = toneSet(role, MOL.alarm), DY = 8.5, sx = -15.3;
  const parts = once('mica', () => ['a3', 'floor', 'h1', 'h2'].map((id) => reuse('pmhc', id, { dy: DY })));
  stand(grp, F, paintAt(F.k, emph, `mica${F.sg}`, parent, 0, set), { parts, runs: [{ a: [sx, 1], b: [sx, -19 + DY], set }], rod: tm ? { xs: [[sx, 1.5]], set, w: 6.6 } : null, cls: 'fk-mica' });
  const a3 = partOf(LIB.pmhc, 'a3').at;
  return withPoints(grp, { foot: F.P(sx, 0), top: F.P(1, -SYN.mhcTop * 10), a3: F.P(a3[0], a3[1] + DY), plat: F.P(2, -66 + DY) });
}

// ================================================================== adhesion
const ICAM_IDS = ['D5', 'D4', 'D3', 'D2', 'D1'];
// the tracing holds the integrin on its ligand across 374 Å, its foot 49.3 to the side: from there to a frame on its own foot
const LFA_TR = [-49.3, 374];
// ångströms: the two molecules' cleft as drawn here, LFA-1's foot from ICAM-1's, its knee, the face that grips
const LFA = Object.freeze({ gap: 397, dx: -33.6, knee: [-4, 128], tip: [-24, 225] });
// its domains stood up one on another in two columns, the alpha chain's and the beta's: [middle, turn] of each
const LFA_AT = { tail: [13, 40, 0], calf2: [-3, 62, 8], egf: [14, 90, 12], calf1: [-6, 116, 46], hyb: [17, 137, 9], thigh: [-8, 148, 62], prop: [-7, 178, 4], bI: [20, 178, 0], aI: [-7, 211, 34] };
/**
 * ICAM-1, the adhesion molecule a lining cell or a target puts out: five traced Ig domains in a bent rod, about 18 nm
 * tall. Standing frame, on the cell below (dir -1). k scales it for a cleft drawn narrower than the pair's own 40 nm.
 * → { grp, at: { foot, tip (the first domain's face, where an integrin grips), d: [D1 … D5] } }
 */
export function icam1(parent, { k = 1, role = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o, s: (o.s ?? 10) * k, th: (o.th ?? SYN.th) / k }, -1), grp = wrap(parent, opacity), set = toneSet(role, MOL.icam1), A = LIB.lfa1_icam1.anchors;
  stand(grp, F, paintAt(F.k, emph, `icam${F.sg}`, parent, 0, set), { parts: partsOf(LIB.lfa1_icam1, ICAM_IDS), runs: [{ a: [0, 1], b: [A.stalkI[0], A.stalkI[1] + 3], set }], rod: tm ? { xs: [0], set } : null, cls: 'fk-icam' });
  return withPoints(grp, { foot: F.P(0, 0), tip: F.P(A.contact[0], A.contact[1]), d: ICAM_IDS.slice().reverse().map((id) => F.P(...partOf(LIB.lfa1_icam1, id).at)) });
}
/** how much paler than its legs each part of the head is, the domain that grips most */
const LFA_PALE = { bI: 0.42, prop: 0.42, aI: 0.72 };
const LFA_HEAD = ['hyb', 'thigh', 'bI', 'prop', 'aI'];
/**
 * LFA-1, the integrin a T cell or a neutrophil holds on with: two legs side by side and a headpiece, of traced domains;
 * the head is paler than the legs, the domain that grips palest, so that where it points can be seen.
 * state 'open' (stretched to its full height, about 23 nm, its head up and out to grip ICAM-1) | 'bent' (folded double
 * at the knee, 15 nm, its head turned back beside its legs to face its own membrane: the resting form, which holds
 * nothing). Standing frame, from the cell above (dir +1); k as icam1's.
 * → { grp, at: { foot, tip (open: the face that grips; bent: the knee), head, knee } }
 */
export function lfa1(parent, { state = 'open', k = 1, role = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: 1, ...o, s: (o.s ?? 10) * k, th: (o.th ?? SYN.th) / k }, 1), grp = wrap(parent, opacity), A = LIB.lfa1_icam1.anchors, bent = state === 'bent';
  const fold2 = turnAbout(158, ...LFA.knee);
  const parts = once(`lfa1/${state}`, () => {
    const set1 = (id) => { const src = partOf(LIB.lfa1_icam1, id), [cx, cy, a] = LFA_AT[id], c0 = [src.at[0] + LFA_TR[0], src.at[1] + LFA_TR[1]], tr = turnAbout(a), over = bent && LFA_HEAD.includes(id); return mapPart(src, ([x, y]) => { const q = tr([x + LFA_TR[0] - c0[0], y + LFA_TR[1] - c0[1]]), p = [q[0] + cx, q[1] + cy]; return over ? fold2(p) : p; }, !over && Math.abs(a) < 15); };
    return (bent ? ['hyb', 'tail', 'egf', 'bI', 'calf2', 'calf1', 'thigh', 'prop', 'aI'] : ['tail', 'egf', 'calf2', 'hyb', 'calf1', 'thigh', 'bI', 'prop', 'aI']).map(set1);
  });
  const tones = role ? toneSet(role, MOL.lfa1a) : null, light = new Map(), toneOf = (p) => { const id = p.id.split('~')[0], t = tones || MOL[p.chain], f = LFA_PALE[id]; if (!f) return t; if (!light.has(id)) light.set(id, paler(t, f)); return light.get(id); }, sA = [-1, A.stalkA[1] + LFA_TR[1]], sB = [10, A.stalkB[1] + LFA_TR[1]];
  stand(grp, F, { ...paintAt(F.k, emph, `lfa1${F.sg}/${state}`, parent, 0, null), tones: toneOf }, { parts, runs: [{ a: [sA[0], 1], b: [sA[0], sA[1] + 3], set: tones || MOL.lfa1a }, { a: [sB[0], 1], b: [sB[0], sB[1] + 3], set: tones || MOL.lfa1b }], rod: tm ? { xs: [[sA[0], 1.6], [sB[0], -1.6]], set: tones || MOL.lfa1a } : null, cls: 'fk-lfa1' });
  const head = LFA_AT.aI, hb = bent ? fold2([head[0], head[1]]) : head, tip = bent ? [LFA.knee[0] + 2, LFA.knee[1] + 18] : LFA.tip;
  return withPoints(grp, { foot: F.P(0, 0), tip: F.P(tip[0], tip[1]), head: F.P(hb[0], hb[1]), knee: F.P(LFA.knee[0], LFA.knee[1]) });
}
/**
 * LFA-1 holding ICAM-1 across a cleft: the pair, scaled so that the two meet between the membrane faces yA (the
 * T cell's, above) and yB (the target's). x: the middle of the pair. → { grp, lfa1, icam1, at: { contact, head, icam } }
 * (head: LFA-1's gripping domain; icam: ICAM-1's middle)
 */
export function adhesionPair(parent, { x, yA, yB, s = 10, th = SYN.th, tm = true, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = Math.abs(yB - yA) / (LFA.gap / 10 * s), dir = yB > yA ? 1 : -1, off = (-LFA.dx / 2 / 10) * s * k;
  const b = icam1(grp, { x: x - off, y: yB, s, k, dir: -dir, th, tm, emph }), a = lfa1(grp, { x: x + off, y: yA, s, k, dir, th, tm, emph });
  return withPoints(grp, { contact: b.at.tip, head: a.at.head, icam: b.at.d[2] }, { lfa1: a, icam1: b });
}

const SCR = [[-9.4, -11], [-4, -15.4], [5, -14.4], [10.2, -7], [9.4, 3], [10.6, 10], [4, 15], [-5, 14.4], [-10.4, 7], [-9, -2]];
/**
 * A selectin (E- or P-selectin on an inflamed vessel's lining): a lectin head that catches a sugar, a small EGF-like
 * knob under it, and a stalk of n short repeats. Standing frame (dir -1 up); the sugar's seat is 4.7 + 2.7 n nm from
 * the membrane (n = 3: 12.8), so a PSGL-1 across a cleft of g nm is g - 12.8 long. ang (deg) leans it about its foot.
 * → { grp, at: { foot, tip (the sugar's seat on the head), head } }
 */
export function selectin(parent, { n = 3, ang = 0, role = null, host = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o }, -1), grp = wrap(parent, opacity), set = setFor(role, host, MOL.icam1), Lz = leant(F, ang);
  const top = -(8 + n * 27), parts = once(`selectin/${n}`, () => {
    const out = [];
    for (let i = 0; i < n; i++) { const cy = -(8 + 13.5 + i * 27), cx = (i % 2 ? 2 : -2); out.push(part(`selR${i}`, null, lump(SCR.map(turnAbout(i % 2 ? 8 : -9)).map(([x, y]) => [x + cx, y + cy])), { at: [cx, cy] })); }
    out.push(part('selE', null, lump([[-7, top + 2], [-8.6, top - 6], [-3.6, top - 12.6], [4.6, top - 11.6], [8.8, top - 5], [6.4, top + 2], [0, top + 3.4]]), { at: [0, top - 5] }));
    // the head: a bean with a seat for the sugar hollowed in its upper outer side
    out.push(part('selH', null, lump([[-11, top - 9], [-19.6, top - 17], [-21.4, top - 30], [-14.4, top - 42.4], [-2, top - 47], [7, top - 44.4], [9.6, top - 38], [14.6, top - 36.6], [21, top - 38.4], [23.4, top - 29], [20, top - 17.6], [11, top - 10], [0, top - 8]]), { at: [0, top - 27] }));
    return out;
  });
  stand(grp, F, paintAt(F.k, emph, `sel${F.sg}/${n}`, parent, ang, set), { parts, runs: [{ a: [0, 1], b: [0, -9], set }], rod: tm ? { xs: [0], set } : null, cls: 'fk-selectin', tf: Lz.tf });
  return { grp, at: { foot: F.P(0, 0), tip: Lz.P(13, top - 39), head: Lz.P(0, top - 27) } };
}
/**
 * PSGL-1, the selectin's ligand on a neutrophil or a T cell: a long, sugar-coated stalk whose tip carries the sugar a
 * selectin catches (sialyl Lewis x, drawn as three six-sided units in leaf green). Standing frame (dir -1 up); len
 * (nm): foot to tip, the stalk taking up the length; ang (deg) leans it about its foot. → { grp, at: { foot, tip, sugar } }
 */
export function psgl1(parent, { len = 12, ang = 0, role = null, host = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o }, -1), grp = wrap(parent, opacity), set = setFor(role, host, MOL.cd45), L = len * 10, top = -(L - 27), Lz = leant(F, ang);
  const runs = [{ a: [0, 1], b: [0, top], set, amp: 3.2, period: 30, w: 7.4 }];
  // the stalk's own sugars: short side twigs, in turn to each side
  for (let u = 18, i = 0; u < L - 32; u += 17, i++) { const q = i % 2 ? 1 : -1; runs.push({ d: `M${f2(q * 2)} ${f2(-u)}l${f2(q * 7.5)} ${f2(-4)}`, set: MOL.sugar, w: 3, flat: true }); }
  const parts = once(`psgl/${f2(L)}`, () => [[0, top - 3, 6.2, 0], [5.4, top - 11.6, 5.8, 30], [0.4, top - 20.6, 6.6, 60]].map(([cx, cy, r, a], i) => part(`psglS${i}`, MOL.sugar, I.spline(Array.from({ length: 6 }, (_, j) => polar(cx, cy, r, a + j * 60)), true, 0.3), { at: [cx, cy], tag: 'knob', depth: 2 })));
  stand(grp, F, { ...paintAt(F.k, emph, `psgl${F.sg}/${f2(L)}`, parent, ang, set), sw: 1 }, { parts, runs, rod: tm ? { xs: [0], set } : null, cls: 'fk-psgl1', tf: Lz.tf });
  return { grp, at: { foot: F.P(0, 0), tip: Lz.P(0.4, top - 27), sugar: Lz.P(2, top - 12) } };
}

// ================================================================== complement
const C1Q_HEAD = [[-9.6, -2.4], [-8.4, -8], [-2.8, -10.8], [2.6, -8.8], [6.9, -9.9], [10.6, -4.8], [9.3, 1.6], [10.4, 6.4], [5.6, 10.6], [-0.8, 9.1], [-5.9, 10.4], [-10.1, 5.2]];
/**
 * C1q, the first protein of the classical complement pathway: a stem of bundled collagen-like strands that parts into
 * six arms, each ending in a globular head that binds an antibody's Fc. s px per nm.
 * Free: (x, y) the branch point, tilt (deg) leans the bouquet; its six heads fan out below. Bound: pass top, knot and
 * heads (six [x, y]) and it is drawn through them, the arms curving from the knot to each head.
 * → { grp, hr (a head's radius, px: 1.05 s), at: { top, knot, heads: [6] } }
 */
export function c1q(parent, { x = 0, y = 0, s = 12, tilt = 0, top = null, knot = null, heads = null, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = s / 10, set = toneSet(role, MOL.comp);
  const K = knot || [x, y], Hs = heads || [18, 46, 74, 106, 134, 162].map((b) => [K[0] + Math.cos((b + tilt) * D2R) * 3.9 * s, K[1] + Math.sin((b + tilt) * D2R) * 3.4 * s]);
  const Tp = top || [K[0] + Math.sin(tilt * D2R) * 3.6 * s + 0.8 * s, K[1] - 3.6 * s], loc = ([px, py]) => [(px - K[0]) / k, (py - K[1]) / k];
  const o2 = paintAt(k, emph, 'c1q', parent, 0, set), tl = loc(Tp);
  const runs = [{ d: `M${f2(tl[0])} ${f2(tl[1])}Q${f2(tl[0] * 0.3)} ${f2(tl[1] * 0.5)} 0 0`, set, w: 9 }];
  for (const h of Hs) { const [hx, hy] = loc(h), mx = hx / 2 + hx * 0.18, my = Math.min(0, hy) + Math.abs(hy) * 0.3; runs.push({ d: `M0 0Q${f2(mx)} ${f2(my)} ${f2(hx)} ${f2(hy)}`, set, w: 4.4 }); }
  put(grp, ropes(runs, o2) + paintParts([once('c1qKnot', () => part('c1qK', null, I.ellipse(0, 0, 5.4, 4.8, 20, 8), { tag: 'knob', depth: 1.6 }))], o2), { transform: `translate(${fx(K[0])} ${fx(K[1])}) scale(${fx(k)})`, class: 'fk-c1q-arms' });
  Hs.forEach((h, i) => {
    const rot = Math.round((Math.atan2(h[1] - K[1], h[0] - K[0]) / D2R - 90 + (i % 2 ? 24 : -18)) / 15) * 15;
    put(grp, paintParts([once('c1qHead', () => part('c1qH', null, lump(C1Q_HEAD)))], { ...o2, rot }), { transform: `translate(${fx(h[0])} ${fx(h[1])}) rotate(${fx(rot)}) scale(${fx(k)})`, class: 'fk-c1q-head' });
  });
  return { grp, hr: 1.05 * s, at: { top: Tp, knot: K, heads: Hs } };
}
const C3B = [[-10.6, -2], [-8, -6.4], [-2.4, -7.2], [1.8, -5.6], [6, -7.4], [10.4, -4.2], [11.2, 1.2], [8, 6], [2.6, 6.9], [-3, 5.6], [-8, 6.8], [-11.2, 2.6]];
/**
 * C3b, the complement fragment that coats a surface it has been bonded to: a two-lobed bean, 2.2 r long and 1.4 r
 * across about (x, y), turned by ang. → { grp, at: { c } }
 */
export function c3b(parent, { x, y, r = 8, ang = 0, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = r / 10;
  put(grp, paintParts([once('c3b', () => part('c3b', null, lump(C3B)))], paintAt(k, emph, 'c3b', parent, ang, toneSet(role, MOL.comp))), { transform: freeFrame(x, y, k, ang).tf, class: 'fk-c3b' });
  return { grp, at: { c: [x, y] } };
}
// ---- a barrel of staves standing in a bilayer (px, upright about the channel's axis: u across, v down)
/**
 * One curved wall of it: n staves seen round half the barrel, from an upper edge to a lower one, each edge a function
 * of the angle round it (pi at the left, 0 at the right) → [u, v]. crown, foot (px): how far each stave's head and foot
 * stand out; lean: how far round the staves run on from the upper edge to the lower; dim: how much of a hollow wall, from
 * the left, lies in the shade of its own edge.
 */
function staveWall(id, set, n, up, low, { crown = 0, foot = 0, lean = 0, bow = 0, depth = 1.6, dim = 0 } = {}) {
  const A = (i) => Math.PI * (1 - i / n), top = [], bot = [], ribs = [], lines = [];
  for (let i = 0; i <= n; i++) {
    const a = A(i), p = up(a), q = low(a); top.push([p[0], p[1] + crown * 0.45]); bot.push([q[0], q[1] - foot * 0.45]);
    if (i < n) { const am = A(i + 0.5), pm = up(am), qm = low(am); top.push([pm[0], pm[1] - crown * 0.55]); bot.push([qm[0], qm[1] + foot * 0.55]); }
    const t = low(Math.max(0, Math.min(Math.PI, a - lean)));
    if (i && i < n) { const c = [(p[0] + t[0]) / 2 + bow * Math.cos(a), (p[1] + t[1]) / 2], s0 = up(A(i - 1)), v = t[1] - foot * 0.45; ribs.push({ a: [p[0], p[1] + crown * 0.45], b: [t[0], v], c, u: [1, 0], w: Math.abs(p[0] - s0[0]) * 0.34 }); lines.push(`M${f2(p[0])} ${f2(p[1] + crown * 0.45)}Q${f2(c[0])} ${f2(c[1])} ${f2(t[0])} ${f2(v)}`); }
  }
  const side = (p, q, k) => [[p[0] + (q[0] - p[0]) * 0.35 + bow * k, p[1] + (q[1] - p[1]) * 0.35], [p[0] + (q[0] - p[0]) * 0.7 + bow * k * 0.7, p[1] + (q[1] - p[1]) * 0.7]];
  const last = top.length - 1, pts = [...top, ...side(top[last], bot[last], 1), ...bot.reverse(), ...side(bot[last], top[0], -1)];
  let shadow = null;
  if (dim) { const ed = (f, i0, i1) => Array.from({ length: Math.abs(i1 - i0) + 1 }, (_, i) => f(A(i0 + Math.sign(i1 - i0) * i))), k = Math.max(1, Math.round(n * dim)); shadow = `M${[...ed(up, 0, k), ...ed((a) => low(Math.min(Math.PI, Math.max(0, a - lean))), k, 0)].map(([u, v]) => `${f2(u)} ${f2(v)}`).join('L')}Z`; }
  return { ...part(id, set, lump(pts, 0.5), { at: up(Math.PI / 2), depth, lines }), ribs, dim: shadow };
}
/** a pore: see macPore. tones: { out, inn } the staves' outside and the channel's lining */
function porePair(parent, cls, { x, y, th, w, h, dir, view, out, inn, opacity, emph }) {
  const grp = wrap(parent, opacity), cut = view === 'cut', R = w / 2, W = Math.max(3.4, Math.min(24, w * 0.2)), vf = -th / 2, vt = vf - h, vb = th / 2 + Math.min(4, th * 0.06), e = Math.min(w * 0.11, h * 0.3), sg = dir < 0 ? 1 : -1;
  const n = Math.max(5, Math.min(13, Math.round(w / (w < 60 ? 7 : 10)))), cr = Math.min(5, (w / n) * 0.34), key = `${cls}/${view}/${[w, h, th].map(f2).join('/')}/${sg}`;
  const ring = (r, v, ee) => (a) => [r * Math.cos(a), v - ee * Math.sin(a)];
  const parts = once(key, () => {
    let list;
    if (cut) {
      // the far half's lining, collar and barrel, then the two faces of the cut: a stave's head, its foot on the membrane, its strand through it
      const vk = vf - h * 0.34, face = (id, q) => part(id, 'face', lump([[0.1, vt + h * 0.1], [0.5, vt - 1], [0.94, vt + h * 0.09], [1.02, vt + h * 0.3], [1.0, vt + h * 0.52], [1.24, vt + h * 0.74], [1.62, vf - h * 0.09], [1.66, vf - 0.6], [1.2, vf + 0.2], [0.84, vf - h * 0.1], [0.56, vf - h * 0.12], [0.5, vf + th * 0.3], [0.52, vb - 2], [0.26, vb + 1.6], [0.02, vb - 2], [0, vf + th * 0.3], [0.04, vf - h * 0.2], [-0.04, vk - h * 0.16]].map(([u, v]) => [q * (R + u * W), v]), 0.42), { at: [q * (R + W * 0.6), (vt + vf) / 2], tag: 'section' });
      list = [staveWall('poreB', 'in', n, ring(R * 1.0, vk, e * 0.62), ring(R * 1.0, vb, e * 0.5), { lean: 0.22, dim: 0.2 }), staveWall('poreC', 'in', n, ring(R + W * 0.4, vt + h * 0.05, e), ring(R * 1.02, vk + cr, e * 0.62), { crown: cr, foot: cr * 0.7, dim: 0.2 }), face('poreFR', 1), face('poreFL', -1)];
    } else {
      // whole: the far rim's lining seen over the near one, the barrel through the membrane, the collar of heads and feet
      list = [staveWall('poreI', 'in', n, ring(R + W * 0.8, vt + e * 0.2, e), ring(R + W * 0.8, vt + e * 0.4, -e), { crown: cr, dim: 0.3 }), staveWall('poreT', 'out', n, ring(R + W * 0.4, vf - h * 0.12, -e * 0.6), ring(R + W * 0.4, vb, -e * 0.6), { lean: 0.22, depth: 2.4 }), staveWall('poreO', 'out', n, ring(R + W * 0.96, vt + e * 0.2, -e), ring(R + W * 1.2, vf - e * 0.45, -e * 0.8), { crown: cr * 1.3, foot: cr * 1.6, bow: -W * 0.16, depth: 2.4 })];
    }
    return sg > 0 ? list : list.map(halfOf);
  });
  const o2 = { ...paintAt(1, emph, key, parent, 0, out), tones: (p) => (p.set === 'face' ? MOL.section : p.set === 'in' ? inn : out), lines: true, sw: w < 34 ? 0.95 : null };
  let s = paintParts(parts, o2);
  // (a cut face too narrow for the painter's hatching has its own, finer)
  if (cut && W * 1.7 < 9) for (const p of parts.slice(-2)) s += `<path d="${once(`${key}/${p.id}/hatch`, () => I.hatch(I.parse(p.M.outline).map((c) => I.flat(c, 4)), { ang: 48, gap: 2.3, w: 0.5, even: true, p: 2, min: 1.2 }))}" fill="${quiet(MOL.section, emphOf(emph)).core}" fill-opacity="0.8"/>`;
  put(grp, s, { transform: `translate(${fx(x)} ${fx(y)})`, class: cls });
  return { grp, w, h, at: { mouth: [x, y + sg * vt], exit: [x, y + sg * vb], left: [x - R - W * 0.5, y], right: [x + R + W * 0.5, y] } };
}
/**
 * The membrane attack complex, complement's pore: a fluted barrel of staves standing in a bilayer, their heads a
 * crown above the outer face and their strands a lining through it. view 'cut' (in section, the near half taken away:
 * two hatched cut faces line the open channel) | 'whole' (from outside, the channel's mouth seen a little from above).
 * (x, y): the channel's axis at the bilayer's centre; th (px): the bilayer; dir -1: the outer face is up.
 * w (px): the channel's width, and h (px): how far the crown stands above the outer face. Without them the pore is in
 * proportion to its membrane (2.7 th wide, 2.3 th tall): pass both where a figure has less room; there are fewer
 * staves in a narrower one, so that each still shows. Draw it over the membrane.
 * → { grp, at: { mouth, exit, left, right }, w, h (as drawn, px) }
 */
export function macPore(parent, { x, y, th, w = null, h = null, dir = -1, view = 'cut', role = null, opacity, emph } = {}) {
  const set = toneSet(role, MOL.comp);
  return porePair(parent, 'fk-macpore', { x, y, th, w: w || 2.7 * th, h: h || 2.3 * th, dir, view, out: set, inn: T(mix(set.base, set.deep, 0.35), mix(set.deep, set.core, 0.25), set.core, set.paper), opacity, emph });
}
/**
 * A perforin pore in a target's membrane, from the side: as macPore, in the green of the lytic granule, and wider
 * (3.7 th, 2.4 th tall without w and h). dir -1: the killer's side is up. pore() draws the ring from above.
 * → { grp, at: { mouth, exit, left, right }, w, h }
 */
export function perforinPore(parent, { x, y, th, w = null, h = null, dir = -1, view = 'cut', role = null, opacity, emph } = {}) {
  const set = toneSet(role, MOL.pfn);
  return porePair(parent, 'fk-perforin-pore', { x, y, th, w: w || 3.7 * th, h: h || 2.4 * th, dir, view, out: set, inn: role ? paler(set, 0.25) : MOL.pfnin, opacity, emph });
}

// ================================================================== pattern-recognition sensors
const semi = (r, d, cx = 0, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i * Math.PI) / n; return [cx + Math.cos(a) * r, Math.sin(a) * d]; });
/**
 * The recesses the sensors are cut with, each the cast of what it holds: [x, depth into the head] across the head's
 * top, in the sensors' units. lps (three slots for the fatty tails of lipid A), flagellin (a cup), dna (a flat
 * trough for a double strand), ssrna (four dimples, a base in each), dsrna (a step: a blunt end and its strand).
 */
export const RECESS = Object.freeze({
  lps: [[-15, 0], [-15, 12], [-9, 12], [-9, 0], [-3, 0], [-3, 12], [3, 12], [3, 0], [9, 0], [9, 12], [15, 12], [15, 0]],
  flagellin: semi(10, 10),
  dna: [[-17, 0], [-17, 11], [17, 11], [17, 0]],
  ssrna: [-15, -5, 5, 15].flatMap((c) => semi(5, 6, c, 8)),
  dsrna: [[-18, 0], [-18, 14], [-9, 14], [-9, 9], [17, 9], [17, 0]],
});
const recessOf = (prof) => (typeof prof === 'string' ? RECESS[prof] || (() => { throw new Error(`focus: no recess "${prof}"`); })() : prof || []);
const recessKey = (prof) => (typeof prof === 'string' ? prof : JSON.stringify(prof || []));
const sensorSet = (role) => toneSet(role, MOL.sensor);
/** what the sensors return: the figure's frame points, on the page, also as the result's own fields */
const sensorOut = (grp, fr, ang, pts, more = {}) => { const at = {}; for (const [n, [u, v]] of Object.entries(pts)) at[n] = fr.at(u, v); return { grp, ang, ...at, ...more, at }; };
/** how a packed sensor is painted at k px per unit: a flat wash and the finer line until its domains are large on the page */
const sensorPaint = (k, U, ...a) => ({ ...paintAt(k, ...a), paint: k / U >= 2.6 ? 'L' : k >= 0.62 ? 'M' : 'S' });
/** the packed lobes under a recess, traced to the recess `own`, let down or raised to another one (their upper side follows it) */
function reseat(parts, ids, own, prof, y1) {
  if (recessKey(prof) === own) return parts;
  const deep = (pr) => (x) => { const all = [[-999, 0], ...pr, [999, 0]]; let s = 0; for (let j = -4; j <= 4; j++) { const u = x + j * 0.6; for (let i = 1; i < all.length; i++) { const [x0, d0] = all[i - 1], [xb, d1] = all[i]; if (xb > x0 && u >= x0 && u <= xb) { s += d0 + ((d1 - d0) * (u - x0)) / (xb - x0); break; } } } return s / 9; };
  const a = deep(RECESS[own]), b = deep(recessOf(prof)), fn = ([x, y]) => { const f = y1 + a(x), q = Math.max(0, Math.min(1, (f + 9 - y) / 9)); return [x, y + (b(x) - a(x)) * q]; };
  return Object.fromEntries(Object.entries(parts).map(([id, p]) => [id, ids.includes(id) ? warp(p, fn, false) : p]));
}
/** a seat's floor at rim height y1 */
const seatFloor = (pr, y1) => y1 + Math.max(0, ...pr.map(([, d]) => d));
const TIR = [[-6, -6.2], [-1, -7.4], [4.6, -5.8], [6.6, -0.6], [5, 5], [0.4, 7], [-4.8, 5.6], [-6.8, 0]];
/**
 * A Toll-like receptor, on the surface or in an endosome's wall: a pair of receptors, each a ridged horseshoe of
 * leucine-rich repeats, leaning together about what they sense; a small lobe on each reaches in under it, shaped to
 * it. A helix each through the membrane, and the pair of TIR signalling domains inside.
 * Units frame: (x, y) where the stalks meet the membrane's outer face, ang turns it (0: it stands up), k px per unit;
 * th (px): the membrane; w: the head's width (46; wider where the recess needs it); prof: a RECESS name or [x, depth]
 * pairs, the seat's floor.
 * → { grp, ang, recess (the token's seat: the middle of the mouth at its rim), tail, head, side, foot, at: the same }
 */
export function tlr(parent, { x, y, ang = 0, k = 1, prof = 'flagellin', th = 12, w = 46, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = sensorSet(role), fr = freeFrame(x, y, k, ang), t = th / k, y1 = -50, pr = recessOf(prof);
  // the mouth is as wide as its recess; a horseshoe's tip stands on each side of it
  const m = Math.max(10.6, ...pr.map(([px]) => Math.abs(px) + 0.8)), h = Math.max(w / 2, m + 7.4), fl = seatFloor(pr, y1);
  const parts = once(`tlr/${recessKey(prof)}/${w}/${f2(t)}`, () => {
    const tip = Math.min(5, (h - m) / 2 + 0.6), hw = (u) => (u < 0.62 ? 5.5 : 5.5 + ((tip - 5.5) * (u - 0.62)) / 0.38);
    const arc = (id, q, sh, dy) => solenoid(id, sh, [[3, -12.4 + dy], [9.6, -12.4 + dy], [h - 7.4, -17.6 + dy], [h - 4.2, -27.6], [h - 4.8, -39], [m + tip + 0.1, -51.6 - dy]].map(([u, v]) => [q * u, v]), hw, 9, { bulge: q > 0 ? [0.24, 0.04] : [0.04, 0.24], depth: 3 });
    // the lobe under the ligand: its top follows the recess, its underside is its own
    const pad = (id, xa, xb, dy) => { const st = seatPts(pr, y1, xa, xb), ya = st[0][1], yb = st[st.length - 1][1]; return part(id, 'pad', lump([[xb + 0.8, yb + 2.6], [xb, Math.max(fl + 2.6, yb + 4)], [xb - 3.6, fl + 6.4 + dy], [(xa + xb) / 2, fl + 6.6 + Math.min(2.2, (xb - xa) * 0.09) - dy], [xa + 3.6, fl + 6.2 + dy], [xa, Math.max(fl + 2.6, ya + 4)], [xa - 0.8, ya + 2.6], ...st]), { at: [(xa + xb) / 2, fl + 3], depth: 2 }); };
    const tir = (id, q, a) => part(id, q > 0 ? null : 'twin', lump(TIR.map(turnAbout(a)).map(([u, v]) => [u * 0.92 + q * 4.9, v + t + 10.6 + (q > 0 ? 0.6 : 0)])), { at: [q * 4.9, t + 11], depth: 2.4 });
    return [tir('tlrT1', -1, 8), tir('tlrT2', 1, -14), pad('tlrP1', -m - 1.5, 3, 0.7), pad('tlrP2', -0.8, m + 1.5, -0.5), arc('tlrA1', -1, 'twin', 0.8), arc('tlrA2', 1, null, 0)];
  });
  const twin = paler(set, 0.2), pads = paler(set, 0.42), o2 = { ...sensorPaint(k, 1.5, emph, `tlr/${recessKey(prof)}/${w}/${f2(t)}`, parent, ang, set), tones: (p) => (p.set === 'twin' ? twin : p.set === 'pad' ? pads : set), lines: true };
  const under = rods([[-3.4, 1]], -1.2, t + 5, 4, twin, o2) + rods([[3.4, -1]], -1.2, t + 5, 4, set, o2) + ropes([{ d: 'M-3.6 -9.5Q-4.4 -5 -3.4 -1', set: twin, w: 3.8 }, { d: 'M3.6 -9.5Q4.4 -5 3.4 -1', set, w: 3.8 }], o2);
  lay(grp, fr, parts, o2, { under, cls: 'fk-sensor fk-tlr' });
  return sensorOut(grp, fr, ang, { recess: [0, y1], tail: [0, t + 30], head: [0, y1 - 10], side: [h + 4, -30], foot: [0, 0] });
}
/**
 * RIG-I, a sensor of viral RNA in the cytoplasm: four unlike lobes closed round the end of a double strand (its seat
 * is RECESS.dsrna, or prof): the C-terminal lobe caps the blunt end, one lobe of the helicase closes over the strand
 * from there and two lie under it; the two CARD signalling domains hang on a tail. Another prof lets the two lobes under
 * the strand down, or raises them, to its floor. Units frame: (x, y) the middle of its base, ang, k.
 * → { grp, ang, recess, head, right, left, tail, at }
 */
export function rigI(parent, { x, y, ang = 0, k = 1, prof = 'dsrna', role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = sensorSet(role), fr = freeFrame(x, y, k, ang), y1 = -30;
  const q = once(`rigI/${recessKey(prof)}`, () => reseat(packed('rigi'), ['hel1', 'hel2'], 'dsrna', prof, y1)), parts = ['hel2', 'ctd', 'hel1', 'h2i', 'card2', 'card1'].map((id) => q[id]);
  const pale = paler(set, 0.32), o2 = { ...sensorPaint(k, LIB.rigi.U, emph, `rigI/${recessKey(prof)}`, parent, ang, set), tones: (p) => (p.set === 'pale' ? pale : set) };
  lay(grp, fr, parts, o2, { under: ropes([{ d: 'M-12 -2Q-21 3 -16 10Q-10 17 -3 18', set, w: 2.8 }], o2), cls: 'fk-sensor fk-rigi' });
  return sensorOut(grp, fr, ang, { recess: [0, y1], head: [0, y1 - 12], right: [28, -10], left: [-28, -14], tail: [4, 24] });
}
/**
 * cGAS, the sensor of DNA in the cytoplasm: two broad lobes side by side under a strip of DNA (their trough is
 * RECESS.dna, or prof), a cleft between them below where it makes the messenger cGAMP, one long helix across the back
 * of both, and a thumb that hooks up beside the strand. Units frame: (x, y) the middle of its base, k. → { grp, ang, recess, head, right, left, tail, at }
 */
export function cgas(parent, { x, y, ang = 0, k = 1, prof = 'dna', role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = sensorSet(role), fr = freeFrame(x, y, k, ang), y1 = -26;
  const q = once(`cgas/${recessKey(prof)}`, () => reseat(packed('cgas'), ['clobe', 'nlobe'], 'dna', prof, y1)), parts = ['thumb', 'spine', 'clobe', 'nlobe'].map((id) => q[id]);
  const pale = paler(set, 0.3), o2 = { ...sensorPaint(k, LIB.cgas.U, emph, `cgas/${recessKey(prof)}`, parent, ang, set), tones: (p) => (p.set === 'pale' ? pale : set) };
  lay(grp, fr, parts, o2, { cls: 'fk-sensor fk-cgas' });
  return sensorOut(grp, fr, ang, { recess: [0, y1], head: [0, y1 - 12], right: [31, -12], left: [-31, -12], tail: [0, 8] });
}
/**
 * STING, the adaptor on the endoplasmic reticulum that cGAMP switches on: two lobed halves leaning on one another at
 * the foot and parted above, the messenger's seat in the cleft between them, two helices under each. Units frame:
 * (x, y) where it stands on the ER's outer face (it grows up), k; th (px): the ER's membrane.
 * → { grp, x, y, seat, right, left, head, at }
 */
export function sting(parent, { x, y, k = 1, th = 10, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = sensorSet(role), fr = freeFrame(x, y, k, 0), t = th / k;
  const q = packed('sting'), parts = ['wingR', 'bodyR', 'wingL', 'bodyL'].map((id) => q[id]);
  const pale = paler(set, 0.3), o2 = { ...sensorPaint(k, LIB.sting.U, emph, `sting/${f2(t)}`, parent, 0, set), tones: (p) => (p.set === 'pale' ? pale : set) };
  const helix = (xs, st) => rods(xs, -1, t + 3.4, 4.4, st, o2);
  lay(grp, fr, parts, o2, { under: helix([[2.7, 0.6], [7.6, -0.4]], pale) + helix([[-2.3, 0.7], [-7.2, -0.9]], set), cls: 'fk-sensor fk-sting' });
  return sensorOut(grp, fr, 0, { seat: [0, -14], right: [28, -12], left: [-28, -12], head: [0, -32] }, { x, y });
}
/**
 * A NOD-like receptor's ring (the NLRP3 inflammasome): n subunits, each a wedge of three lobes, one at the hub and two
 * outside it, closed into a wheel about an empty hub when it assembles. It holds nothing: it senses a disturbance, not a
 * molecule. Units frame: (x, y) the hub, r the wheel's radius, k. Each subunit is its own group inside the frame,
 * drawn in the wheel, with `loose`, a place to scatter it to (an offset in units and a turn) and `mid`, its middle.
 * → { grp, wedges: [{ g, mid, loose: { x, y, rotation } }], x, y, r (px), tail, right, left, top, at }
 */
export function nlr(parent, { x, y, r = 24, k = 1, n = 7, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = sensorSet(role), fr = freeFrame(x, y, k, 0), R = I.rng(17), wedges = [];
  const wedge = once(`nlrP/${r}/${n}`, () => { const f = r / 24, v = (180 / n - 3.5) / (180 / 7 - 3.5); return warp(packed('nlrp3').wedge, ([x, y]) => [x * f, y * f * v]); });
  const frame = g(grp, { transform: fr.tf, class: 'fk-sensor fk-nlr' });
  for (let i = 0; i < n; i++) {
    const a = -90 + (i * 360) / n, wg = g(frame), o2 = sensorPaint(k, LIB.nlrp3.U, emph, `nlr/${r}/${n}`, parent, a, set);
    put(wg, paintParts([wedge], o2), { transform: `rotate(${fx(a)})` });
    const out = 16 + R() * 16, side = (R() - 0.5) * 26, turn = (R() - 0.5) * 220, ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
    wedges.push({ g: wg, mid: [r * 0.7 * ca, r * 0.7 * sa], loose: { x: ca * out - sa * side, y: sa * out + ca * side, rotation: turn } });
  }
  return sensorOut(grp, fr, 0, { tail: [0, r + 14], right: [r + 8, 0], left: [-r - 8, 0], top: [0, -r - 6] }, { wedges, x, y, r: (r + 2) * k });
}

// ================================================================== cytokine signalling
const RB = [[[-13, -4], [-15, -22], [-9, -36], [3, -38], [11, -28], [12, -12], [6, -2], [-4, 0]], [[-8, -34], [-4, -52], [6, -66], [18, -70], [26, -62], [24, -46], [14, -34], [2, -30]]];
const GC = [[[13, -4], [15, -22], [10, -36], [-2, -38], [-11, -28], [-12, -12], [-6, -2], [4, 0]], [[8, -34], [5, -50], [-4, -64], [-16, -68], [-25, -60], [-23, -45], [-13, -34], [-2, -30]]];
const FERM = [[-14, 2], [-16, 16], [-8, 28], [6, 30], [15, 20], [14, 6], [5, -2], [-6, -3]];
const STAT = [[-20, -6], [-14, -18], [0, -22], [12, -16], [22, -18], [30, -10], [28, 2], [18, 8], [20, 18], [12, 24], [2, 18], [-8, 12], [-18, 8]];
const phosD = (cx, cy, r = 3.6) => I.ellipse(cx, cy, r, r * 0.94, 20, 8);
/** a JAK as parts about (jx, jy): the lobe that holds the receptor's tail over the traced kinase; q -1 mirrors it */
function jakParts(jx, jy, q, on) {
  const m = ([px, py]) => [jx + q * px, jy + py], out = [part(`jakF${q}/${jx}/${jy}`, MOL.kin, lump(FERM.map(([px, py]) => m([px + 4, py - 52]))), { at: m([4, -38]), depth: 5 })];
  for (const id of on ? ['N', 'ptyr', 'C'] : ['N', 'C']) out.push(mapPart(partOf(LIB.kinase, id), m));
  return out;
}
/**
 * A cytokine receptor of the JAK-STAT kind (the receptors for IL-2, IL-6, IL-12 and the interferons): two chains,
 * each two outer domains bent at an elbow toward the other, a helix through the membrane and a tail inside that
 * carries a JAK kinase. Standing frame; (x, y) midway between the chains' feet; dir defaults to +1 (from a T cell
 * above into the cleft). reach (nm): how far out the cytokine's seat is (6; the stalks take up more).
 * state  'empty' (the chains stand apart) | 'bound' (a cytokine, the traced four-helix bundle, between the elbows:
 *        the chains drawn together, each JAK carrying a phosphate) | 'blocked' (a drug antibody's arm on the seat)
 * jak: false leaves the tails and kinases out; drug: false leaves the antibody of 'blocked' to the figure.
 * role: one tone for both chains (else the beta chain's blue and the common gamma's pale steel); cytokine: its role.
 * → { grp, tip (the seat, as at.site), at: { foot, feet: [2], site, top, tails: [2], jak: [2], pocket: [2] (each
 *     kinase's ATP cleft, where an inhibitor sits) }, parts: { chains, cytokine, jaks, drug } }
 */
export function cytokineReceptor(parent, { state = 'empty', reach = 6, jak = true, drug = true, role = null, cytokine = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: 1, ...o }, -1), grp = wrap(parent, opacity), bound = state === 'bound', th = F.th * 10;
  const sep = bound ? 30 : 37, lift = Math.max(0, reach * 10 - 60), sets = role ? [toneSet(role, MOL.il2rb), toneSet(role, MOL.il2rb)] : [MOL.il2rb, MOL.gc];
  const key = `ckr/${sep}/${f2(lift)}`, o2 = paintAt(F.k, emph, `${key}/${F.sg}/${f2(th)}`, parent, 0, null);
  const chains = once(key, () => [[RB, -sep, 'rb'], [GC, sep, 'gc']].flatMap(([L, cx, id], c) => [1, 0].map((j) => part(`${id}${j}`, c, lump(L[1 - j].map(([px, py]) => [px + cx, py - lift])), { at: [cx + (c ? -6 : 6) * (1 - j), -20 - 30 * (1 - j) - lift], depth: 7 }))));
  const runs = [-sep, sep].map((cx, c) => (lift ? { a: [cx, 1], b: [cx, -lift - 2], set: sets[c] } : null)).filter(Boolean);
  const parts = { chains: null, cytokine: null, jaks: null, drug: null };
  if (tm) for (const c of [0, 1]) stand(grp, F, o2, { rod: { xs: [[c ? sep : -sep, c ? 1.6 : -1.6]], set: sets[c], w: 7.4 }, cls: 'fk-ckr-tm' });
  parts.chains = stand(grp, F, { ...o2, tones: (p) => sets[p.set] }, { parts: chains, runs, cls: 'fk-ckr-chains' });
  const site = [1, -60 - lift];
  if (bound) parts.cytokine = stand(grp, F, { ...o2, id: `cyk${F.sg}`, tones: cytokine ? () => toneSet(cytokine, MOL.cyk) : null }, { parts: once(`ckr/cyk/${f2(lift)}`, () => LIB.cytokine.parts.map((p) => mapPart(p, ([px, py]) => [px * 1.08 + site[0], py * 1.08 + site[1]]))), cls: 'fk-ckr-cytokine' });
  const jakAt = [-1, 1].map((q) => [q * (sep + 36), th + 82]), tails = [-1, 1].map((q) => [q * (sep + 31), th + 38]);
  if (jak && tm) {
    const tail = (q, set) => ({ d: `M${q * sep} ${th - 1}q${q * 5.2} 14 ${q * 18.2} 20t${q * 13} 20`, set, w: 3.6 });
    parts.jaks = stand(grp, F, { ...o2, id: `jak${F.sg}/${sep}/${bound}/${f2(th)}`, tones: (p) => p.set || null }, { parts: once(`ckr/jak/${sep}/${bound}/${f2(th)}`, () => [-1, 1].flatMap((q, i) => jakParts(jakAt[i][0], jakAt[i][1], -q, bound))), runs: [tail(-1, sets[0]), tail(1, sets[1])], cls: 'fk-ckr-jaks' });
  }
  const P = (pt) => F.P(pt[0], pt[1]);
  if (state === 'blocked' && drug) {
    const up = F.dir < 0 ? 0 : 180;
    parts.drug = igg(grp, { tip: P([site[0] - 9, site[1] + 6]), s: F.s, k: 0.6, fab1: up + 200, fab2: up + 96, fc: up + 330, variant: 'drug', labels: false, emph }).grp;
  }
  const cleft = LIB.kinase.anchors.cleft;
  return { grp, tip: P(site), parts, at: { foot: F.P(0, 0), feet: [P([-sep, 0]), P([sep, 0])], site: P(site), top: P([0, -72 - lift]), tails: tails.map(P), jak: jakAt.map(([jx, jy]) => P([jx, jy - 4])), pocket: jakAt.map(([jx, jy], i) => P([jx + (i ? -1 : 1) * cleft[0], jy + cleft[1]])) } };
}
/**
 * A STAT, the messenger a JAK phosphorylates: a long lump with the knob that meets a phosphotyrosine. (x, y) its
 * middle, s px per nm, rot. state 'single' (unphosphorylated: it stays single) | 'p' (a phosphate on it) | 'dimer'
 * (two, each holding the other's phosphate: the form that enters the nucleus) | 'ghost' (a dashed outline: what
 * would have followed). → { grp, at: { c, p } }
 */
export function stat(parent, { x, y, s = 10, rot = 0, state = 'single', role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = s / 10, set = toneSet(role, MOL.stat), fr = freeFrame(x, y, k, rot);
  if (state === 'ghost') { put(grp, `<path d="${I.toD(lump(STAT), 2)}" fill="none" stroke="${INK.lead}" stroke-width="${f2(1.1 / k)}" stroke-dasharray="${f2(3.5 / k)} ${f2(3 / k)}" stroke-linejoin="round"/>`, { transform: fr.tf }); return { grp, at: { c: [x, y], p: fr.at(24, 14) } }; }
  const one = (id, dx, dy, a, p) => { const m = ([px, py]) => { const q = turnAbout(a)([px, py]); return [q[0] + dx, q[1] + dy]; }; return [part(id, null, lump(STAT.map(m)), { at: [dx, dy], depth: 7 }), ...(p ? [part(id + 'P', MOL.phos, phosD(...m([23, 13])), { at: m([23, 13]), tag: 'phosphate' })] : [])]; };
  const parts = once(`stat/${state}`, () => (state === 'dimer' ? [...one('stA', -15, -5, 0, true), ...one('stB', 15, 9, 180, true)] : one('st', 0, 0, 0, state === 'p')));
  put(grp, paintParts(parts, paintAt(k, emph, `stat/${state}`, parent, rot, set)), { transform: fr.tf, class: 'fk-stat' });
  return { grp, at: { c: [x, y], p: fr.at(23, 13) } };
}

// ================================================================== growth-factor signalling
const EGFR = Object.freeze({ k: 0.75, ids: ['IV', 'III', 'I', 'II'], dx: -11.9, cup: [-17, -98] });
/**
 * EGFR (and its family: HER2 is the same build), a receptor for a growth factor: four traced outer domains, a helix
 * through the membrane and a kinase inside. Standing frame, (x, y) its foot, growing up (dir -1) by default.
 * side +1: its cup, where the growth factor sits between the first and third domains, faces right (the right-hand
 * receptor of a back-to-back pair); -1: left. k (0.75) scales it, as igg's. ligand: true seats a growth factor in
 * the cup; on: true puts a phosphate on the kinase. In plum, the kinase inside the cell a step paler.
 * → { grp, outer, kin (the two groups), gf (the seated growth factor's group, or null),
 *     at: { cup, cupAng, kinase, kinaseOut, kinaseEnd, flank, top, foot } }
 */
export function egfr(parent, { side = 1, k = EGFR.k, ligand = false, on = false, role = null, tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o }, -1), grp = wrap(parent, opacity), set = toneSet(role, MOL.plum), inSet = role ? paler(set, 0.4) : MOL.plumIn, th = F.th * 10, q = -side;
  const m = ([px, py]) => [q * (px + EGFR.dx) * k, py * k], key = `egfr/${q}/${k}`;
  const ecto = once(key, () => EGFR.ids.map((id) => mapPart(partOf(LIB.her2, id), m)));
  const o2 = paintAt(F.k, emph, `${key}/${F.sg}`, parent, 0, set), sA = LIB.her2.anchors.stalk;
  const outer = stand(grp, F, o2, { parts: ecto, runs: [{ a: [0, 1], b: m([sA[0], sA[1] - 5]), set }], rod: tm ? { xs: [0], set, w: 6 } : null, cls: 'fk-egfr-outer' });
  const ky = th + 44, kinase = once(`egfr/kin/${q}/${on}/${f2(th)}`, () => (on ? ['N', 'ptyr', 'C'] : ['N', 'C']).map((id) => mapPart(partOf(LIB.kinase, id), ([px, py]) => [q * -px, py + ky])));
  const kin = tm ? stand(grp, F, { ...o2, id: `egfrK/${q}/${on}/${F.sg}/${f2(th)}`, tones: (p) => (p.chain === 'phos' ? MOL.phos : inSet) }, { parts: kinase, runs: [{ a: [0, th + 1], b: [0, ky - 30], set: inSet, amp: 1.8, period: 12 }], cls: 'fk-egfr-kin' }) : null;
  const cup = m(EGFR.cup), P = (pt) => F.P(pt[0], pt[1]);
  const gf = ligand ? growthFactor(grp, { x: P(cup)[0], y: P(cup)[1], s: F.s, ang: (F.sg < 0 ? 180 : 0) + (side > 0 ? -35 : 215), emph }).grp : null;
  return { grp, outer, kin, gf, at: { foot: F.P(0, 0), cup: P(cup), cupAng: side > 0 ? -45 : -135, kinase: P([0, ky]), kinaseOut: P([-q * 22, ky + 8]), kinaseEnd: P([0, ky + 30]), flank: P(m([-18, -50])), top: P([m([13, 0])[0], -151 * k]) } };
}
const GF_HEAD = [[-11, -3], [-8.6, -10], [-1, -12.6], [6.6, -10.4], [11.6, -4], [10.6, 4.4], [5, 10.4], [-3, 11.6], [-9.4, 7.4]];
/**
 * A growth factor of the EGF family: a small bean with a short tail, in teal. Drawn with its head on (x, y) and
 * its tail along ang (deg). `tail` is its own group, so a figure can turn it about the head.
 * → { grp, tail, r (the head's radius, px) }
 */
export function growthFactor(parent, { x = 0, y = 0, s = 10, ang = 0, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = s / 10, set = toneSet(role, MOL.cd28), o2 = paintAt(k, emph, 'gf', parent, 0, set), tf = `translate(${fx(x)} ${fx(y)})`;
  const tail = g(grp, ang ? { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` } : {});
  put(tail, ropes([{ d: 'M6 0Q14 -3 23 0', set, w: 6.2 }], { ...o2, rot: ang }), { transform: `${tf} scale(${fx(k)})` });
  put(grp, paintParts([once('gfHead', () => part('gfH', null, lump(GF_HEAD)))], o2), { transform: `${tf} scale(${fx(k)})`, class: 'fk-gf' });
  return { grp, tail, r: 1.2 * s };
}
// KRAS, in ångströms about the middle of its body: two lobes, the front one hollowed on its right, where the switch arm lies
// when it is shut; the arm; and the changed residue, in the crook of the arm: a wedge that holds it open, or a bead.
const KR = {
  back: { at: [-10, 7], pts: [[-24, 4], [-23, -6], [-15, -11], [-4, -7], [4, 4], [5, 14], [-1, 21], [-11, 23], [-20, 17]], lines: [[[-22, 5], [-13, 3], [-8, 11]]] },
  front: { at: [2, -6], pts: [[-17, -9], [-15, -18], [-6, -23], [5, -22], [16, -18], [17, -9], [12, -2], [12, 6], [15, 13], [10, 20], [2, 21], [-2, 14], [-1, 6], [-8, 2], [-15, -1]], lines: [[[-7, -22], [-3, -12], [6, -8], [12, -2]]] },
  arm: { at: [22, 1], pts: [[11, -16], [15, -23], [23, -23], [29, -16], [28, -8], [33, 1], [33, 12], [27, 22], [18, 24], [12, 18], [14, 9], [11, 1], [15, -7]], lines: [[[28, -8], [21, -5], [14, -7]]] },
  wedge: { at: [20, -2], pts: [[12, -9], [19, -12], [27, -8], [29, 0], [24, 6], [19, 4], [14, 8], [9, 3], [10, -4]], lines: [[[14, 0], [19, 4]]] },
};
const KRAS = Object.freeze({ hinge: [17.5, -15], open: -94, len: 40, tk: 17, tail: [-12, 34.5], bead: 6.5, out: [-24, -23.5, 33.5, 24.5], wide: [-24, -33, 57.5, 24.5] });
/** a part of KRAS in the pen's hand, its creases with it */
const krPart = (id) => once(`kr/${id}`, () => { const q = KR[id], p = hand(`kr-${id}`, 'plum', lump(q.pts, 0.46), { at: q.at, glint: true }), lv = { ...p.M, lines: q.lines.map((l) => I.toD(I.spline(l, false, 0.5), 2)) }; return { ...p, M: lv, S: lv }; });
/**
 * KRAS, a switch: a body of two lobes and an arm hinged at its shoulder, which lies shut against the body (off: GDP) or
 * stands out from it (on: GTP). Its body's middle is under (x, y); s px per nm.
 * form 'anchored'  under a membrane: (x, y) on the membrane's inner face, from which it hangs by a loose tail that ends in
 *                  a lipid, a zigzag up into the inner leaflet; hang (nm) lengthens the tail, th (nm) is the membrane's
 *      'whole'     the protein alone, with no tail: (x, y) the top of its body (the open arm rises 1 nm above it)
 * state 'off' | 'on' sets the arm, and the side its light falls from. The arm is a group of its own, drawn shut and turned
 * about at.hinge (-94 degrees when open): swing(a) turns it, a 0 shut, 1 open. To light the switch up, lay an 'on' over
 * an 'off', fade the first in and swing both.
 * mutant: the changed residue, vermilion, in the crook between body and arm (group `mut`; made in mutParent, where a
 * figure draws the mutation in a layer of its own): anchored, the wedge that holds the arm open; whole, a round bead,
 * as in a chain of amino acids (beadChain), and letter: its one-letter code on it, where the bead is 9 px in radius or more.
 * role: the body's tone, the arm a step paler, or armRole; without one, in plum: deep while it is on, pale while it is off.
 * → { grp, body, anchor (the tail), lever, mut, swing(a), at: { body, bw, bh, hinge, len, tk, left, right (the shut arm's
 *     flank), top, bottom, tip(a) (the arm's end; a: its angle on the page, by default as drawn), joint: [x, y, r] (the
 *     changed residue and a ring round it), box } }
 */
export function kras(parent, { x, y, s = 10, form = 'anchored', hang = 0, th = SYN.th, state = 'off', mutant = false, letter = null, mutParent = null, role = null, armRole = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = s / 10, on = state === 'on', whole = form === 'whole', e = emphOf(emph);
  const set = role ? toneSet(role, MOL.plumIn) : on ? CELL.cancer.nuc : MOL.plumIn, armSet = armRole ? toneSet(armRole, MOL.plum) : role ? paler(set, 0.3) : on ? MOL.plum : set;
  const cy = whole ? 23 : KRAS.tail[1] + hang * 10, tf = `translate(${fx(x)} ${fx(y + cy * k)}) scale(${I.fx(k, 3)})`, P = ([u, v]) => [x + u * k, y + (cy + v) * k];
  const o2 = { ...paintAt(k, emph, 'kras', parent, 0, set), lines: true }, layer = (host, cls, str) => put(host, str, { transform: tf, class: cls });
  let anchor = null;
  if (!whole) {
    const [tx] = KRAS.tail, lip = th * 4.4, n = 6, zz = Array.from({ length: n + 1 }, (_, i) => [tx + (i % 2 ? 1.8 : -1.8), 1 - cy - (lip * i) / n]);
    anchor = layer(grp, 'fk-kras-anchor', ropes([{ d: `M${zz.map(([u, v]) => `${f2(u)} ${f2(v)}`).join('L')}`, set, w: 1.7, flat: true }, { d: wavy([-9, -17], [zz[0][0], -cy], 1.9, 14), set, w: 3.8 }], { ...o2, paint: 'M' }));
  }
  const body = layer(grp, 'fk-kras-body', PAINT.paintParts([krPart('back'), krPart('front')], o2));
  const mg = mutParent ? null : g(grp), lever = g(grp, { class: 'fk-kras-lever' }), [hx, hy] = KRAS.hinge, H = P(KRAS.hinge), turn = (a) => (a ? `rotate(${fx(KRAS.open * a)} ${fx(H[0])} ${fx(H[1])})` : '');
  const swing = (a) => lever.setAttribute('transform', turn(a));
  layer(lever, null, PAINT.paintParts([krPart('arm')], { ...o2, rot: on ? KRAS.open : 0, tones: () => armSet }));
  if (on) swing(1);
  // the changed residue: over the body and under the open arm, or, a bead with the arm shut, over the seam between them
  const mut = g(mutParent || mg, { class: 'fk-kras-mut' }), J = whole ? (on ? [17.6, -3.6] : [13.4, -8]) : KR.wedge.at, jr = whole ? KRAS.bead : 9;
  if (mutant && !whole) layer(mut, null, PAINT.paintParts([krPart('wedge')], { ...o2, sw: 1.5, tones: () => MOL.pep }));
  const tk = KRAS.tk * k, out = on ? KRAS.wide : KRAS.out, [ax, ay] = P([out[0], out[1]]), [bx, by] = P([out[2], out[3]]);
  if (mutant && whole) {
    if (!mutParent && !on) grp.append(mg);
    const [mx, my] = P(J), r = jr * k, ms = quiet(MOL.pep, e);
    put(mut, paintParts([part(`krB/${f2(k)}`, null, I.ellipse(0, 0, r, r * 0.96, 24, 10), { depth: Math.max(1, r * 0.42), tag: 'knob' })], { ...PX(emph, `krB/${f2(k)}`, parent, MOL.pep, { sw: r < 6 ? 1 : 1.3 }) }), { transform: `translate(${fx(mx)} ${fx(my)})` });
    if (letter && r >= 9) { const sz = Math.max(12, r * 0.78), ink = luminance(ms.base) < 0.3 ? INK.white : INK.type; el('text', { x: fx(mx), y: fx(my + sz * 0.35), class: 'fk-name', 'text-anchor': 'middle', 'data-fk-ok': '', style: `fill:${ink};font-size:${fx(sz)}px;font-weight:700`, text: letter }, mut); }
  }
  return { grp, body, anchor, lever, mut, swing, at: { body: P([0, 0]), bw: 41 * k, bh: 46 * k, hinge: H, len: KRAS.len * k, tk, left: P([-24, 0]), right: P([33, 6]), top: P([0, -23]), bottom: P([0, 23]), tip: (a = on ? -3 : 83) => polar(H[0], H[1], KRAS.len * k, a), joint: [...P(J), (whole ? jr * 1.5 : 13) * k], box: { x0: ax, x1: bx, y0: whole ? ay : y, y1: by } } };
}
/**
 * A relay kinase (RAF, MEK, ERK; any kinase domain): the traced two-lobed fold about (x, y), r its half-height (px),
 * turned by ang. on: true shows the phosphate on its activation loop.
 * → { grp, at: { c, r, cleft (its ATP pocket), p (where the phosphate sits) } }
 */
export function relay(parent, { x, y, r = 16, ang = 28, on = false, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), k = r / 32.5, set = toneSet(role, MOL.kin), fr = freeFrame(x, y, k, ang), A = LIB.kinase.anchors;
  put(grp, paintParts(partsOf(LIB.kinase, on ? ['N', 'ptyr', 'C'] : ['N', 'C']), { ...paintAt(k, emph, 'relay', parent, ang, null), tones: (p) => (p.chain === 'phos' ? null : set) }), { transform: `${fr.tf} translate(0 2)`, class: 'fk-relay' });
  return { grp, at: { c: [x, y], r, cleft: fr.at(A.cleft[0], A.cleft[1] + 2), p: fr.at(A.ptyr[0], A.ptyr[1] + 2) } };
}

// ================================================================== CD40 and its ligand
const CRD = [[-8.6, -7], [-4, -10.4], [3.6, -9.6], [9, -5], [8.2, 2], [9.6, 7], [4, 10.4], [-3.4, 9.6], [-9.2, 5], [-8, -1]];
/**
 * CD40 on a dendritic cell, a B cell or a macrophage: a slim rod of four cysteine-rich modules. Standing frame (dir -1
 * up). reach (nm): its top above the membrane (9; the stalk takes up what four modules, 7.6 nm, leave).
 * → { grp, at: { foot, face (its top, where CD40L sits), mid, d: [4] } }
 */
export function cd40(parent, { reach = 9, role = null, host = 'dc', tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: -1, ...o }, -1), grp = wrap(parent, opacity), set = setFor(role, role ? null : host, MOL.b7), top = -reach * 10;
  const cs = [0, 1, 2, 3].map((i) => [(i % 2 ? 1.8 : -1.8), top + 10 + i * 19]);
  const parts = once(`cd40/${f2(top)}`, () => cs.map(([cx, cy], i) => part(`cd40M${i}`, null, lump(CRD.map(turnAbout(i % 2 ? 9 : -9)).map(([px, py]) => [px * (1 - i * 0.03) + cx, py + cy])), { at: [cx, cy] })).reverse());
  stand(grp, F, paintAt(F.k, emph, `cd40${F.sg}/${f2(top)}`, parent, 0, set), { parts, runs: [{ a: [0, 1], b: [0, top + 74], set }], rod: tm ? { xs: [0], set } : null, cls: 'fk-cd40' });
  return { grp, at: { foot: F.P(0, 0), face: F.P(0, top), mid: F.P(0, top + 38), d: cs.map(([cx, cy]) => F.P(cx, cy)) } };
}
/**
 * CD40L (CD154) on an activated helper T cell: three chains of the TNF family closed into one bell, on a stalk.
 * Standing frame, from the T cell above (dir +1). reach (nm): its far face from the membrane (9).
 * → { grp, at: { foot, face, head } }
 */
export function cd40l(parent, { reach = 9, role = null, host = 'helper', tm = true, opacity, emph, ...o } = {}) {
  const F = pose({ dir: 1, ...o }, 1), grp = wrap(parent, opacity), set = setFor(role, role ? null : host, MOL.cd4), f = reach * 10, t = f - 50;
  // two lobes behind and one in front: the trimer seen from its side
  const parts = once(`cd40l/${f2(f)}`, () => [
    part('cd40lA', null, lump([[-8, t + 2], [-21, t + 8], [-30.6, t + 22], [-33, t + 38], [-29, t + 49.4], [-17, t + 51], [-7, t + 47], [-3, t + 30], [-4, t + 12]]), { at: [-18, t + 30] }),
    part('cd40lB', null, lump([[8, t + 2.6], [20, t + 7], [30, t + 20], [33.4, t + 36], [30, t + 48.6], [18, t + 51.4], [7, t + 47.6], [3.6, t + 30], [4, t + 12]]), { at: [18, t + 30] }),
    part('cd40lC', null, lump([[-6, t], [5, t - 0.6], [11.6, t + 10], [15.4, t + 28], [14, t + 44], [8, t + 51.6], [-7, t + 51.4], [-14, t + 43], [-15.6, t + 27], [-11.4, t + 9]]), { at: [0, t + 28] }),
  ]);
  stand(grp, F, paintAt(F.k, emph, `cd40l${F.sg}/${f2(f)}`, parent, 0, set), { parts, runs: [{ a: [0, 1], b: [0, t + 4], set, w: 7.6, amp: 2.2, period: 22 }], rod: tm ? { xs: [0], set, w: 6.4 } : null, cls: 'fk-cd40l' });
  return { grp, at: { foot: F.P(0, 0), face: F.P(0, f), head: F.P(0, t + 28) } };
}
/**
 * CD40L on CD40 across a cleft (the helper's licensing contact): CD40L hangs from the T cell's face at yT and meets
 * CD40, standing on the other cell's face at yA, halfway. → { grp, face, head, cd40, cd40l, at: { face, head } }
 */
export function cd40Pair(parent, { x, yT, yA, s = 10, th = SYN.th, tm = true, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), reach = Math.abs(yA - yT) / s / 2, dir = yA > yT ? 1 : -1;
  const b = cd40(grp, { x, y: yA, s, dir: -dir, reach, th, tm, emph }), a = cd40l(grp, { x, y: yT, s, dir, reach, th, tm, emph });
  return { grp, cd40: b, cd40l: a, face: a.at.face, head: a.at.head, at: { face: a.at.face, head: a.at.head } };
}

// ================================================================== antigen processing
/**
 * TAP, the pump that carries peptides from the cytosol into the endoplasmic reticulum: two halves leaning together, each
 * a sheaf of helices through the membrane on a two-lobed nucleotide-binding domain on the cytosol's side, round a
 * channel that opens that way.
 * Units frame: (x, y) the channel's middle in the membrane; ang 0: the membrane stands upright with the cytosol to the
 * left, 90: it lies flat with the cytosol above; k px per unit (the pump is 54 units long, 46 across).
 * plug: true wedges a viral protein (vermilion: a hairpin of two helices) into the channel's mouth; it is its own group.
 * → { grp, plug, at: { mouth, exit, block, side, R(u, v) → page } }
 */
export function tap(parent, { x, y, ang = 0, k = 1, plug = false, role = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role, MOL.cd4), fr = freeFrame(x, y, k, ang), o2 = { ...paintAt(k, emph, 'tap', parent, ang, set), lines: true };
  const parts = once('tap', () => [1, -1].flatMap((q) => {
    // the two halves are twins, not mirror images: the second is a little shorter and stands further in
    const m = ([u, v]) => (q > 0 ? [u, v] : [u * 0.96 - 0.4, -v * 0.97 - 0.2]), hue = q > 0 ? 'pale' : null;
    // a helix as a tube from the cytosol's end to the lumen's, wide w, bowed a little
    const tube = (n, a, b, w, bow) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, at = (t, e) => { const o = Math.sin(Math.PI * t) * bow; return [a[0] + dx * t + nx * (o + e), a[1] + dy * t + ny * (o + e)]; }; return part(`tapH${n}${q}`, hue, lump([at(-0.03, 0), at(0.05, w / 2), at(0.35, w / 2), at(0.65, w / 2), at(0.95, w / 2), at(1.03, 0), at(0.95, -w / 2), at(0.65, -w / 2), at(0.35, -w / 2), at(0.05, -w / 2)].map(m), 0.5), { at: m(at(0.5, 0)), depth: 1.7 }); };
    // its nucleotide-binding domain: a core of two lobes and a smaller helical one beside it
    const lib = packed('tap'), nbd = (id) => ({ ...(q > 0 ? lib[id] : warp(lib[id], m, false)), id: `${id}${q}`, set: hue }), big = nbd('nbd'), small = nbd('nbdS');
    return [tube('b', [-19, 11.4], [12.6, 7.6], 5.6, 0.8), tube('d', [-17, 20.4], [14, 17.8], 5.6, 0.5), small, tube('a', [-20.6, 7.4], [15.6, 3.8], 5.8, 1.4), tube('c', [-20, 16.2], [15, 12.8], 6, -0.9), big];
  }));
  const pale = paler(set, 0.3);
  lay(grp, fr, parts, { ...o2, tones: (p) => (p.set === 'pale' ? pale : set) }, { cls: 'fk-tap' });
  const plugG = !plug ? null : lay(grp, fr, ['plug2', 'plug1'].map((id) => packed('tap')[id]), { ...paintAt(k, emph, 'tapPlug', parent, ang, MOL.pep), tones: () => MOL.pep }, { cls: 'fk-tap-plug' });
  return { grp, plug: plugG, at: { mouth: fr.at(-40, 0), exit: fr.at(20, 0), block: fr.at(-46, 0), side: fr.at(-25, 24), R: fr.at } };
}
// a two-lobed enzyme of radius 10 whose cleft opens along +x: a larger lobe below, a smaller one over it, joined at
// the back and parted at the front
const LOBE_LOW = [[-9.3, 0.8], [-10.3, 4.6], [-8.9, 8.5], [-5.2, 10.3], [-1.2, 11.5], [2.8, 10.9], [6.2, 9.3], [9.6, 8.2], [10.4, 5.4], [11.7, 3.1], [8.6, 1.3], [5.2, 2.1], [1.6, 1.1], [-1.6, 0.6], [-4.8, -1.5], [-7.8, -1.7]];
const LOBE_UP = [[-8.4, -3.2], [-7.9, -7], [-5.3, -9.9], [-1.8, -10.3], [1.4, -11.1], [4.7, -9.6], [7.6, -7.5], [8.2, -5.2], [9.2, -3.1], [6.2, -1.3], [3.4, -1.7], [0.2, -0.8], [-3.8, 0.5], [-7.4, 0.6]];
function enzyme(parent, kind, gape, { x, y, r, ang, role, own, opacity, emph }) {
  const grp = wrap(parent, opacity), k = r / 10, fr = freeFrame(x, y, k, ang);
  const parts = once(kind, () => [part(`${kind}L`, null, lump(LOBE_LOW.map(turnAbout(gape / 2, -7, 0))), { at: [0, 5] }), part(`${kind}U`, null, lump(LOBE_UP.map(turnAbout(-gape / 2, -7, 0))), { at: [0, -5] })]);
  put(grp, paintParts(parts, paintAt(k, emph, kind, parent, ang, toneSet(role, own))), { transform: fr.tf, class: `fk-${kind}` });
  return { grp, at: { c: [x, y], cleft: fr.at(4, 0), mouth: fr.at(10.5, 0) } };
}
/**
 * A trimming peptidase (in the cytosol, or ERAP in the endoplasmic reticulum): an enzyme of two lobes, radius r about
 * (x, y), the cleft between them opening toward ang (screen degrees; 90 down). → { grp, at: { c, cleft, mouth } }
 */
export function peptidase(parent, { x, y, r = 8, ang = 90, role = null, opacity, emph } = {}) {
  return enzyme(parent, 'peptidase', 5, { x, y, r, ang, role, own: MOL.linker, opacity, emph });
}
/**
 * A protease (a lysosome's cathepsin, which cuts a cleavable linker): as peptidase, its cleft open wider, in the plum
 * of the cancer cell's own proteins. → { grp, at: { c, cleft, mouth } }
 */
export function protease(parent, { x, y, r = 8, ang = 0, role = null, opacity, emph } = {}) {
  return enzyme(parent, 'protease', 10, { x, y, r, ang, role, own: MOL.plum, opacity, emph });
}

// ================================================================== making a protein (page frame: px)
const PX = (emph, id, node, set, more = {}) => ({ ...paintAt(1, emph, id, node, 0, set), ...more });
// the laid-out ribosome of the library (ribo_msg), in the units it was packed in: the message at y 0
const RIBO = Object.freeze({ hw: 107, hS: 29, S: 73, Rm: 50, B: 184, xi: 109, xo: 125, out: 133 });
/**
 * A ribosome. Over a message: fitted to a figure's grid, in px. The small subunit lies over the message at height y,
 * from y - hS down to ySplit (hw: its half-width), where the codons are read: its head above the message, drawn out into
 * a beak on the side the message comes in, its body under it in two masses, platform and shoulder, and between head and
 * body the hollow the message runs in. The large one is a cup under it whose two stalks rise beside it to yRim (rim: how
 * thick), and goes down to yBot, bulging by `bulge`: it holds the tRNAs and the growing chain. tunnel: true shows the way
 * the chain leaves through it. open (px) parts the two. Each subunit is its own group. Without codon tiles between them,
 * a tRNA's foot stands against the message itself: trna({ y0 }) just under the thread.
 * Alone, as a mark in a cell: pass { x, y, r, ang } instead, and a human ribosome as its structure has it is drawn about
 * (x, y), the small subunit above.
 * → { grp, small, large, top, bottom, left, right, hw, rimTop } (the four points and rimTop on the page)
 */
export function ribosome(parent, { cx, y, hw, hS, ySplit, yRim, yBot, rim = 16, bulge = 14, open = 0, tunnel = false, x = null, r = 10, ang = 0, role = null, tone = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role || tone, MOL.ribo), light = paler(set, 0.36);
  if (x != null) {
    // the human ribosome as it is, seen from the small subunit's head
    const fr = freeFrame(x, y, r / 10, ang), lib = packed('ribo80', 0.0925, 1.5, 0.6), parts = (r < 5 ? ['large', 'small'] : ['l1', 'large', 'small', 'head']).map((id) => lib[id]);
    lay(grp, fr, parts, { ...paintAt(r / 10, emph, 'riboMark', parent, ang, set), paint: r < 6 ? 'S' : r < 45 ? 'M' : 'L', tones: (p) => (p.set === 'pale' ? light : set) }, { cls: 'fk-ribosome' });
    return { grp, small: grp, large: grp, top: fr.at(0, -11), bottom: fr.at(0, 13), left: fr.at(-11, 3), right: fr.at(11, 3), hw: r, rimTop: y };
  }
  const T0 = -hS, S = ySplit - y, Rm = yRim - y, B = yBot - y, xi = hw + 2, xo = xi + rim, b = bulge, key = [hw, hS, S, Rm, B, rim, bulge].map(f2).join('/'), tf = `translate(${fx(cx)} ${fx(y)})`, e = emphOf(emph);
  const o2 = PX(emph, `ribo/${key}`, parent, set, { tones: (p) => (p.set === 'pale' ? light : p.set === 'in' ? inn : set) }), inn = T(mix(light.base, light.deep, 0.95), mix(light.deep, light.core, 0.3), light.core, light.paper);
  // the packed ribosome fitted to the figure's grid: stretched along each axis between the lines the grid names
  const [bigger, smaller] = once(`riboMsg/${key}`, () => {
    const lib = packed('ribo_msg'), R = RIBO, fu = along1([[0, 0], [R.hw, hw], [R.xi, xi], [R.xo, xo], [R.out, xo + b * 0.6]]), X = (u) => Math.sign(u) * fu(Math.abs(u));
    const vS = along1([[-R.hS, T0], [0, 0], [R.S, S]]), vL = along1([[R.Rm, Rm], [R.S, Math.max(S, Rm + 4)], [R.B, B]]), large = (id) => warp(lib[id], ([u, v]) => [X(u), vL(v)]), small = (id) => warp(lib[id], ([u, v]) => [X(u), vS(v)]);
    // the hollow the message runs in, seen between the small subunit's head and its body
    const groove = part('riboC', 'in', lump([[-0.92, -4], [-0.4, -8], [0.2, -8], [0.7, -6], [0.95, -2], [0.9, 8], [0.5, 18], [0.1, 24], [-0.2, 18], [-0.6, 11], [-0.93, 5]].map(([u, v]) => [u * hw, vS(v)])), { at: [0, 0], depth: 2 });
    return [['l1', 'pst', 'cup', 'lobL', 'lobR'].map(large), [groove, ...['shoulder', 'platform', 'head'].map(small)]];
  });
  const lc = quiet(set, e);
  const large = g(grp, { class: 'fk-ribosome-large', 'data-fk-ground': '' }), small = g(grp, { class: 'fk-ribosome-small', 'data-fk-ground': '' });
  put(large, paintParts(bigger, o2) + (tunnel ? `<path d="${I.stroke(I.spline([[hw * 0.02, S + 4], [-hw * 0.06, S + (B - S) * 0.36], [hw * 0.07, S + (B - S) * 0.68], [hw * 0.02, B - 1]], false), Math.max(5, hw * 0.1), Math.max(8, hw * 0.17), null, 2)}" fill="${mix(lc.base, lc.deep, 0.85)}"/>` : ''), { transform: tf });
  put(small, paintParts(smaller, o2), { transform: tf });
  if (open) { small.setAttribute('transform', `translate(0,${-open})`); large.setAttribute('transform', `translate(0,${open})`); }
  const yT = y - hS, wide = xo + b * 0.6, ym = yRim + (B - Rm) * 0.4 + open;
  return { grp, small, large, top: [cx, yT - open], bottom: [cx, yBot + open], left: [cx - wide, ym], right: [cx + wide, ym], hw, rimTop: yRim + open };
}
// two lobes of a protein, drawn once in a unit box and stretched between the ends of an arm
const DOM = [
  [[-1, -0.1], [-0.74, -0.8], [-0.22, -0.98], [0.22, -0.74], [0.64, -0.9], [1, -0.34], [0.95, 0.42], [0.52, 0.96], [0.02, 0.76], [-0.5, 1], [-0.92, 0.56]],
  [[-1, 0.12], [-0.82, -0.6], [-0.36, -0.94], [0.14, -1.02], [0.62, -0.72], [0.99, -0.16], [0.86, 0.5], [0.44, 0.72], [0.08, 1], [-0.42, 0.84], [-0.86, 0.66]],
];
/** the L that a tRNA and a release factor share, about the middle of the codon (u across, v down from it): its elbow, its arms' width */
function ellOf(H, w, stem, dir) {
  const t = Math.min(stem, H * 0.21), foot = Math.min(t * 0.95, H * 0.17), ex = Math.min(H * 0.42, w * 0.64), ey = foot + (H - foot) * 0.34;
  return { t, foot, E: [dir * ex, ey], dir };
}
/**
 * A transfer RNA under a codon, in px: the molecule's L. Its short arm stands under the message, its foot (w wide, at
 * y0) carrying the anticodon (three bases, or the figure's own tiles over them); the two loops kiss at the elbow, to
 * the side dir; the long arm comes back from there and ends in a single strand at (cx, y1), where its amino acid
 * hangs. stem: the arms' width at most. bases: false leaves the three bases out. neck is accepted and changes nothing.
 * → { grp, at: { anticodon, acceptor, side (the foot's end), elbow } }
 */
export function trna(parent, { cx, y0, y1, w, stem = 14, neck = 26, dir = 1, bases = true, role = null, tone = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role || tone, MOL.trna), H = y1 - y0, a = w / 2, { t, foot, E } = ellOf(H, w, stem, dir), q = dir, pale = paler(set, 0.35);
  const end = [q * t * 0.42, H - Math.max(5, H * 0.13)], key = [H, w, stem, dir, bases].map((v) => (typeof v === 'number' ? f2(v) : v)).join('/');
  const parts = once(`trna/${key}`, () => {
    const l1 = Math.hypot(E[0], E[1] - foot), l2 = Math.hypot(end[0] - E[0], end[1] - E[1]), side = q > 0 ? [0.22, 0.1] : [0.1, 0.22];
    const long = solenoid('tnA', null, [[E[0] - q * t * 0.1, E[1] - t * 0.1], [E[0] + (end[0] - E[0]) * 0.5 + q * t * 0.22, E[1] + (end[1] - E[1]) * 0.5 + t * 0.1], end], (u) => t * (0.52 - 0.06 * u), Math.max(3, Math.round(l2 / (t * 0.72))), { bulge: side, depth: t * 0.24 });
    const short = solenoid('tnC', null, [[q * t * 0.1, foot * 0.8], [E[0] * 0.5, foot + (E[1] - foot) * 0.5], [E[0], E[1]]], t * 0.5, Math.max(2, Math.round(l1 / (t * 0.72))), { bulge: side, depth: t * 0.24 });
    const loop = (id, hue, u, v, rx, ry, rot) => part(id, hue, lump([[-1, -0.1], [-0.62, -0.84], [0.1, -1], [0.8, -0.7], [1, 0.1], [0.66, 0.86], [-0.1, 1], [-0.8, 0.7]].map(([c, d]) => turnAbout(rot)([c * rx, d * ry])).map(([c, d]) => [c + u, d + v])), { at: [u, v], depth: t * 0.22 });
    const seat = part('tnS', null, lump([[-a + 0.6, 0.6], [-a - 0.4, foot * 0.28], [-a * 0.72, foot * 0.62], [-t * 0.66, foot * 0.98], [-t * 0.2, foot * 1.5], [t * 0.36, foot * 1.46], [t * 0.86, foot * 0.98], [a * 0.74, foot * 0.6], [a + 0.4, foot * 0.28], [a - 0.6, 0.5], [a * 0.5, 0], [0, 0.2], [-a * 0.5, 0]].map(([u, v]) => [u + (v > foot * 0.9 ? q * t * 0.16 : 0), v])), { at: [0, foot / 2], depth: foot * 0.24 });
    const bw = Math.min(w * 0.13, 6), nubs = bases ? [-1, 0, 1].map((j) => part(`tnB${j}`, 'pale', lump([[-bw, 3], [-bw * 1.04, -2.2], [-bw * 0.6, -4.6], [bw * 0.5, -4.8], [bw, -2.4], [bw * 0.96, 3]].map(([u, v]) => [u + j * w * 0.31, v + (j ? 0 : -0.6)])), { at: [j * w * 0.31, 0], depth: 1.2 })) : [];
    return [...nubs, long, loop('tnD', 'pale', E[0] + q * t * 0.3, E[1] - t * 0.3, t * 0.56, t * 0.5, 20), short, loop('tnT', null, E[0] + q * t * 0.36, E[1] + t * 0.26, t * 0.52, t * 0.46, -30), seat];
  });
  const o2 = PX(emph, `trna/${key}`, parent, set, { lines: true, tones: (p) => (p.set === 'pale' ? pale : set) });
  put(grp, ropes([{ d: `M${f2(end[0])} ${f2(end[1])}Q${f2(q * t * 0.36)} ${f2(H - 3)} 0 ${f2(H)}`, set, w: Math.max(2.2, t * 0.24) }], o2) + paintParts(parts, o2), { class: 'fk-trna', 'data-fk-ground': '', transform: `translate(${fx(cx)} ${fx(y0)})` });
  return { grp, at: { anticodon: [cx, y0], acceptor: [cx, y1], side: [cx + a, y0 + Math.min(8, foot * 0.5)], elbow: [cx + E[0], y0 + E[1]] } };
}
/**
 * A release factor in a tRNA's place, in px: a protein that has taken the tRNA's L, in four lobes of its own green. Its
 * foot reads the stop codon, its long arm ends round and empty at y1. tip: the foot's upper edge as [x, y] points from
 * left to right (the figure's cut to its codon tiles); without it the foot has three blunt fingers. dir: the side its
 * elbow is on, as trna's.
 * → { grp, mid, edge, at: { tip, end, mid, edge, elbow } }
 */
export function releaseFactor(parent, { cx, y0, y1, w, stem = 14, neck = 26, tip = null, dir = 1, role = null, tone = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role || tone, MOL.factor), H = y1 - y0, a = w / 2, { t, foot, E } = ellOf(H, w, stem, dir), q = dir, pale = paler(set, 0.3);
  const cutTo = tip ? tip.map(([px, py]) => [px - cx, py - y0]) : null, key = [H, w, stem, dir].map(f2).join('/') + (cutTo ? cutTo.flat().map(f2).join(',') : '');
  const M = [E[0] * 0.62, E[1] + (H - E[1]) * 0.48], parts = once(`rf/${key}`, () => {
    const blob = (id, hue, c, d, wd, form, flip = 1) => { const l = Math.hypot(d[0] - c[0], d[1] - c[1]), an = Math.atan2(d[1] - c[1], d[0] - c[0]) / D2R, mid = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], tr = turnAbout(an); return part(id, hue, lump(DOM[form].map(([u, v]) => tr([u * (l / 2 + wd * 0.42), v * flip * wd * 0.66])).map(([u, v]) => [u + mid[0], v + mid[1]])), { at: mid }); };
    const f2t = foot * 1.25, under = [[a + 0.8, f2t * 0.3], [a * 0.9, f2t * 0.72], [a * 0.56, f2t * 0.84], [a * 0.3, f2t * 1.16], [-a * 0.2, f2t * 1.2], [-a * 0.5, f2t * 0.9], [-a * 0.84, f2t * 0.8], [-a - 0.9, f2t * 0.36]];
    const teeth = cutTo || [[-a, 1], ...[-1, 0, 1].flatMap((j) => { const tx = j * w * 0.31, tw = w * 0.12; return [[tx - tw, 0.6], [tx - tw * 0.7, -4.4], [tx + tw * 0.6, -5], [tx + tw, 0.4]]; }), [a, 1]];
    const seat = part('rfS', null, joinD(under, teeth, cutTo ? 1.6 : 2.6), { at: [0, foot / 2], depth: foot * 0.24 });
    return [blob('rfM', null, [M[0] + E[0] * 0.02, M[1]], [0, H - t * 0.46], t * 1.02, 0), blob('rfL', 'pale', [E[0] * 1.06, E[1] - t * 0.1], [M[0], M[1]], t * 1.24, 1, -1), blob('rfN', null, [E[0] * 0.08, foot * 1.05], [E[0] * 0.84, E[1] - t * 0.16], t * 1.06, 0, -1), seat];
  });
  const o2 = PX(emph, `rf/${key}`, parent, set, { tones: (p) => (p.set === 'pale' ? pale : set) });
  put(grp, paintParts(parts, o2), { class: 'fk-release-factor', transform: `translate(${fx(cx)} ${fx(y0)})` });
  const mid = [cx + M[0] + q * t * 0.5, y0 + M[1]], edge = [cx + a, y0 + Math.min(14, foot * 0.6)];
  return { grp, mid, edge, at: { tip: [cx, y0], end: [cx, y1], mid, edge, elbow: [cx + E[0], y0 + E[1]] } };
}
/**
 * RNA polymerase over the opened stretch of a gene, in px: w by h about (x, y), a claw of seven unlike masses: a body,
 * its side and a lower jaw below, a paler clamp and an upper jaw above, joined at the back, with a cleft between them
 * that opens to the front (the way it reads: dir +1 right), the upper jaw hooked over its mouth, and runs right
 * through, where the DNA lies (drawn by the figure, over it); a small stalk under the back by the place the new RNA leaves.
 * → { grp, at: { c, front, back, exit (below the back: where the new RNA leaves), top } }
 */
export function rnaPolymerase(parent, { x, y, w, h, dir = 1, role = null, tone = null, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role || tone, MOL.pol), a = w / 2, b = h / 2, q = dir, key = [w, h, dir].map(f2).join('/');
  const m = ([u, v]) => [x + q * u * a, y + v * b], fit = ([u, v]) => [(q * u * a) / 150, (v * b) / 75];
  const parts = once(`pol/${key}`, () => {
    const lib = packed('pol2'), hollow = part(`polI/${key}`, 'in', lump([[-126, -26], [-60, -34], [40, -36], [112, -34], [124, -8], [118, 26], [40, 34], [-60, 34], [-126, 26]].map(fit)), { at: [0, 0], depth: Math.min(6, h * 0.05) });
    return [hollow, ...['stalk', 'back', 'jawL', 'side', 'body', 'jawU', 'clamp'].map((id) => ({ ...warp(lib[id], fit, q > 0), id: `${id}/${key}` }))];
  });
  const pale = paler(set, 0.36), inn = T(mix(set.base, set.deep, 0.8), mix(set.deep, set.core, 0.3), set.core, set.paper);
  put(grp, paintParts(parts, PX(emph, `pol/${key}`, parent, set, { tones: (p) => (p.set === 'pale' ? pale : p.set === 'in' ? inn : set) })), { class: 'fk-polymerase', 'data-fk-ground': '', transform: `translate(${fx(x)} ${fx(y)})` });
  return { grp, at: { c: [x, y], front: m([1, 0.02]), back: m([-1, 0]), exit: m([-0.36, 1]), top: m([0, -1]) } };
}

// ================================================================== chains of amino acids (page frame: px)
let beadSeq = 0;
const beadD = (x, y, r, i) => I.toD(I.ellipse(x, y, r, r * (0.93 + 0.06 * Math.sin(i * 2.1)), i * 37, 8), 2);
/** n points evenly along the smooth curve through pts */
function alongCurve(pts, n) {
  const poly = I.flat(I.spline(pts, false, 0.5), 10), acc = [0];
  for (let i = 1; i < poly.length; i++) acc.push(acc[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const L = acc[acc.length - 1], out = []; let j = 1;
  for (let i = 0; i < n; i++) { const d = n === 1 ? 0 : (L * i) / (n - 1); while (j < acc.length - 1 && acc[j] < d) j++; const u = (d - acc[j - 1]) / (acc[j] - acc[j - 1] || 1); out.push([poly[j - 1][0] + (poly[j][0] - poly[j - 1][0]) * u, poly[j - 1][1] + (poly[j][1] - poly[j - 1][1]) * u]); }
  return out;
}
/**
 * A chain of amino acids as beads on a thread, in px: spaced, each bead outlined, never merged into a bar.
 * pts: the beads' centres; or along: points of a curve and n, the number of beads set evenly along it.
 * r: a bead's radius (the pitch should be at least 2.3 r). role: the chain's (default 'pep', the self peptide's grey;
 * 'hot' a viral or mutant chain). marks: [{ i, role, r, ring }] residues told apart: another role (a mutant residue in
 * 'hot'), a size (in r), a dashed ring round it. thread: false leaves the backbone out.
 * The unmarked beads are one path; each marked one is its own group.
 * → { grp, at: the centres, marked: [{ i, grp, at }], thread }
 */
export function beadChain(parent, { pts = null, along = null, n = 9, r = 4, role = 'pep', marks = [], thread = true, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), set = toneSet(role, MOL.self), C = pts || alongCurve(along, n), e = emphOf(emph), c = quiet(set, e);
  const byI = new Map(marks.map((m) => [m.i, m])), o2 = PX(emph, 'bead', parent, set, { sw: r < 3.4 ? 0.8 : 1 });
  let th = null;
  if (thread && C.length > 1) th = el('path', { d: I.toD(I.spline(C, false, 0.5), 1), fill: 'none', stroke: mix(c.deep, c.core, 0.4), 'stroke-width': fx(Math.max(1.2, r * 0.5)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  let d = '';
  C.forEach(([bx, by], i) => { if (!byI.has(i)) d += beadD(bx, by, r, i); });
  // (the beads' geometry is the figure's, so it is not kept: a part is made for this call alone)
  if (d) put(grp, paintParts([part(`beads${++beadSeq}`, null, d, { depth: Math.max(1, r * 0.42), tag: 'knob' })], o2), { class: 'fk-beads' });
  const marked = [];
  for (const m of marks) {
    if (!C[m.i]) continue;
    const [bx, by] = C[m.i], rr = r * (m.r || 1.12), ms = toneSet(m.role || 'hot', MOL.pep), mg = g(grp, { class: 'fk-bead-mark' });
    put(mg, paintParts([part(`beadM${++beadSeq}`, null, beadD(bx, by, rr, m.i), { depth: Math.max(1, rr * 0.42), tag: 'knob' })], { ...o2, tones: () => ms }));
    if (m.ring) el('circle', { cx: fx(bx), cy: fx(by), r: fx(rr * 1.5), fill: 'none', stroke: quiet(ms, e).base, 'stroke-width': 1.4, 'stroke-dasharray': '3 2.5' }, mg);
    marked.push({ i: m.i, grp: mg, at: [bx, by] });
  }
  return { grp, at: C, marked, thread: th };
}
/**
 * A folded protein, in px: the chain wound into a globule, its beads packed inside a soft outline, with marked
 * residues (a mutant one, exposed at the surface) told apart as in beadChain. (x, y) its middle; rx, ry its
 * half-axes (or r, a round one); n beads of radius br (default: what fills it); seed varies the outline and the path.
 * beads: false draws the globule alone (a protein seen whole, at small size).
 * → { grp, pts (the beads' centres, in chain order), marked, at: { c, rx, ry }, rx, ry }
 */
export function foldedProtein(parent, { x, y, r = null, rx = 40, ry = 32, n = 32, br = null, seed = 4, role = 'pep', marks = [], beads = true, opacity, emph } = {}) {
  if (r != null) { rx = r; ry = r * 0.92; }
  const grp = wrap(parent, opacity), set = toneSet(role, MOL.self), R = I.rng(seed);
  const ph = [R() * 6.28, R() * 6.28], out = I.polar(x, y, (a) => { const c = Math.cos(a), s = Math.sin(a), e = (rx * ry) / Math.hypot(ry * c, rx * s); return e * (1 + 0.055 * Math.sin(3 * a + ph[0]) + 0.04 * Math.cos(5 * a + ph[1])); }, 18, 0.5);
  put(grp, paintParts([part(`fold${++beadSeq}`, null, out, { at: [x, y], depth: Math.min(8, ry * 0.2) })], PX(emph, 'fold', parent, paler(set, beads ? 0.55 : 0.2))), { class: 'fk-folded' });
  // the chain's path: runs across the globule, back and forth, each as long as the outline allows there, and the whole
  // bent as a fold is: the runs swing, and turn further the nearer they lie to the middle
  const lie = R() * 6.28, swing = 0.12 + R() * 0.05, bend = (u, v) => { const w = v + swing * Math.sin(u * 2.7 + v * 2.1 + lie), q = lie * 0.4 + 0.75 * (1 - Math.min(1, u * u + w * w)), c = Math.cos(q), n = Math.sin(q); return [x + (u * c - w * n) * rx, y + (u * n + w * c) * ry]; };
  const rows = Math.max(2, Math.round(Math.sqrt((n * ry) / rx) * 0.98)), pts = [];
  const lens = Array.from({ length: rows }, (_, i) => { const v = ((i + 0.5) / rows) * 2 - 1; return Math.sqrt(Math.max(0.05, 1 - v * v * 0.94)); }), sum = lens.reduce((a, b) => a + b, 0);
  let left = n;
  lens.forEach((len, i) => {
    const cnt = i === rows - 1 ? left : Math.max(1, Math.round((n * len) / sum)); left -= cnt;
    const v = (((i + 0.5) / rows) * 2 - 1) * 0.74;
    for (let j = 0; j < cnt; j++) { const u = cnt === 1 ? 0 : (j / (cnt - 1)) * 2 - 1; pts.push(bend((i % 2 ? -u : u) * 0.78 * len, v)); }
  });
  const size = br || Math.max(1.6, Math.min((rx * 1.6) / (Math.max(...lens.map((l) => Math.round((n * l) / sum))) * 2.5), (ry * 1.56) / (rows * 2.4)));
  if (!beads) return { grp, pts, marked: [], at: { c: [x, y], rx, ry }, rx, ry };
  const ch = beadChain(grp, { pts, r: size, role, marks, emph });
  return { grp, pts, marked: ch.marked, chain: ch, at: { c: [x, y], rx, ry }, rx, ry, br: size };
}

// ================================================================== a drug's payload
/**
 * A payload molecule freed from an antibody-drug conjugate, in px: the warhead's ring (as adc() draws it) about
 * (x, y), radius r. stub (screen degrees): it keeps its linker along that way, and with lysine: true the amino acid
 * of the antibody it was tied to, a small ochre bead at the linker's end (what is left of a conjugate whose linker
 * cannot be cut). halo: true lays a paper edge under it, for a deep ground.
 * → { grp, at: { c, end (the linker's end) } }
 */
export function warhead(parent, { x, y, r = 6, stub = null, lysine = false, halo = false, opacity, emph } = {}) {
  const grp = wrap(parent, opacity), e = emphOf(emph), wh = quiet(MOL.warhead, e), lk = quiet(MOL.linker, e), ink = inkAt(e);
  let s = '', end = null;
  if (halo) s += `<path d="${hexD([x, y], r)}" fill="${INK.paper}" stroke="${INK.paper}" stroke-width="${f2(Math.max(3, r * 0.55))}" stroke-linejoin="round"/>`;
  if (stub != null) {
    const a = polar(x, y, r * 0.8, stub), b = polar(x, y, r * 2.35, stub), w = Math.max(1.5, r * 0.3), mid = [(a[0] + b[0]) / 2 + Math.cos((stub + 90) * D2R) * r * 0.16, (a[1] + b[1]) / 2 + Math.sin((stub + 90) * D2R) * r * 0.16];
    const d = `M${f2(a[0])} ${f2(a[1])}Q${f2(mid[0])} ${f2(mid[1])} ${f2(b[0])} ${f2(b[1])}`;
    s += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${f2(w + 1.6)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${lk.base}" stroke-width="${f2(w)}" stroke-linecap="round"/>`;
    end = b;
  }
  put(grp, s, { class: 'fk-payload-linker' });
  if (lysine && end) put(grp, paintParts([part(`lys${++beadSeq}`, null, beadD(end[0], end[1], Math.max(2.2, r * 0.42), 1), { tag: 'knob', depth: 1 })], PX(emph, 'lys', parent, MOL.heavy, { sw: 0.9 })), { class: 'fk-payload-lysine' });
  put(grp, `<path d="${hexD([x, y], r)}" fill="${wh.base}" stroke="${ink}" stroke-width="${f2(Math.max(0.9, r * 0.16))}" stroke-linejoin="round"/><path d="${hexD([x + r * 0.1, y + r * 0.12], r * 0.56)}" fill="none" stroke="${mix(wh.base, wh.paper, 0.4)}" stroke-width="${f2(Math.max(0.7, r * 0.1))}" stroke-linejoin="round"/>`, { class: 'fk-payload' });
  return { grp, at: { c: [x, y], end } };
}
