//# allFunctionsCalledOnLoad
// Focus kit · cells at cell scale, in the pen-and-wash hand: a wash in the cell's tone, one shade on the side away
// from the light, the pen's contour (thin toward the light, swelling away from it), and a nucleus that tells the
// type apart. Each function returns
//   { grp, x, y, r, edge(deg, out = 0) → [x, y, normalDeg], at: { ... }, body, nucleus, outline() }
// edge() gives a point on the drawn outline (screen angle deg from the cell's centre: 0 east, 90 south) pushed
// `out` px along the outward normal, for pins (marks.js), leaders and contacts.
// A cell is drawn three ways by its radius (glyphs.js RULES.cell): large (stipple, organelles, a nuclear envelope
// with pores), as a figure's actor (microvilli, chromatin in patches, a nucleolus) and small (flat wash, plain
// nucleus); under 22 px it keeps silhouette, nucleus, tone and pins. `level: 'S' | 'M' | 'L'` asks for one.
// Common opts: { x, y, r, emph: 'subject' | 'context' | 'faint', seed, opacity, lw, level }.
//   lw       the contour as one fine line of that width (a hero's: HERO.line(r)); without it the pen's own weight
//   nucleus  on the one-body cells (tCell that is not dividing, bCell, healthyCell, cancerCell, dendritic,
//            macrophage, nkCell): { at: [du, dv], k = 1, r, tone: { lit, sh }, nucleolus }. at moves it by
//            (du, dv) × the cell's radius, k scales it, r sets its radius as a fraction of the cell's (before k),
//            tone refills it, and nucleolus: false leaves out its nucleoli. at.nucleus is its centre.
//   flat     on the lymphocytes, healthyCell, cancerCell, macrophage, neutrophil and monocyte: { ang, d } or a list
//            of them. The outline stops at the line d px from the centre toward ang (deg): a cell pressed against
//            a wall, or against another along a straight contact (dock() in bodies.js sets two cells so).
//   on, gap  on the same cells: another cell (a kit cell, or anything with edge(deg) or { x, y, r }) that this one
//            is pressed on. Its outline follows the other's surface gap px away (default 3) and, a lymphocyte's,
//            spreads along it; `face` (the two ends of the flattened face) and `faceDist` are returned.
//   hof      on the lymphocytes: deg, the way the clear cytoplasm faces (granules there, the nucleus behind);
//            by default the upper left, turned by the seed, or the cell it is pressed on
// Handles: `body` { grp, d, set(d), line(lw), recolor({ lit, sh, ink }) } is the body's group, its outline as drawn
// about the cell's centre, a morph to new path data (absolute, as blobD writes it), the contour as one line of a
// width, and a repaint. `nucleus` { grp, x, y, r, move(x, y), scale(k), recolor({ lit, sh }), plain() } is the
// nucleus (`nuclei` where there are several). `recolor(tone)` repaints the whole cell in a tone { lit, sh, nuc,
// nucSh, ink }. `outline()` is the drawn outline as path data on the page, to clip or hatch a cell with.
// `poly()` is the same outline as a polygon. The pins a cell draws share its emphasis. In a hero (tokens.js heroOf)
// cells take the tones of rich(), and are drawn large from 60 px and as actors from 26 (levelIn).
// Beside the cell types the module draws what happens to a cell of any kind: dividingCell (with a progress that can
// be tweened), dyingCell (apoptosis, its blebs and fragments chosen), burstCell and cellDebris (lysis), virions
// (inside a cell), phagosome and engulfCup (eating), and the subclones of a tumour (CLONE, cloneTone; cancerCell's
// clone, hue, dL and hatch). cellParts hands the parts cells are made of to bodies.js.
// The drawing of a cell is one SVG string put in the DOM once; its geometry is memoized (ink.js memo), so a crowd
// of like cells costs one computation.
import { g, D2R, polar, rng as srng } from './svg.js';
import * as I from './ink.js';
import { INK, PEN, PAPER, MOL, GRANULE, CELL, GROUND, groundAt, cellSet, quiet, nucleusOf, drained, turned, oklab, inkAt, innerInk, washOf, heroOf, tone, textOn, mix, emphOf } from './tokens.js';
import { put, RULES, cellLevel, cellPen } from './glyphs.js';
import { mhcPin, mutPin, tcrPin, pd1Pin, pdl1Pin, yPin, bcrPin, carPin, stressPin, b7Pin, antigenPin, keyPin, clonePin } from './marks.js';
import * as marks from './marks.js';
import { bacterium, bacterialPieces, capsid } from './pathogens.js';

// ------------------------------------------------------------------ geometry
const TAU = Math.PI * 2, LX = I.LIGHT[0], LY = I.LIGHT[1];
const f1 = (v) => I.fx(v, 1), f2 = (v) => I.fx(v, 2);
const gauss = (d, s) => Math.exp(-(d * d) / (s * s));
const wrapA = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const circD = (x, y, r) => `M${f2(x - r)} ${f2(y)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0Z`;
const fromPolar = (list, t = 0.5, cx = 0, cy = 0) => I.spline(list.map(([a, r]) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]), true, t);
const fromFn = (rf, n, t = 0.5, cx = 0, cy = 0) => I.polar(cx, cy, rf, n, t);
const ellFn = (rx, ry, rot = 0) => (t) => { const c = Math.cos(t - rot), s = Math.sin(t - rot); return 1 / Math.sqrt((c * c) / (rx * rx) + (s * s) / (ry * ry)); };
/** a drawn outline about the origin: its chain, its path data and, when first asked for, its polygon */
function shapeOf(ch, r) { let pts = null; return { ch, r, d: I.toD(ch, r < 14 ? 2 : 1), get pts() { return pts || (pts = I.flat(ch, 4)); } }; }
/** the silhouette of overlapping pieces about the origin, as a polygon of n points: the farthest any of them reaches along each of n rays */
function silhouette(polys, n) {
  const far = new Float64Array(n), step = TAU / n;
  for (const pl of polys) for (let i = 0, m = pl.length, j = m - 1; i < m; j = i++) {
    const [ax, ay] = pl[j], [bx, by] = pl[i], ex = bx - ax, ey = by - ay, a0 = Math.atan2(ay, ax), da = wrapA(Math.atan2(by, bx) - a0), cr = ax * ey - ay * ex;
    if (Math.abs(da) < 1e-9) continue;
    const lo = Math.min(a0, a0 + da), hi = Math.max(a0, a0 + da);
    for (let k = Math.ceil(lo / step); k * step <= hi; k++) { const c = Math.cos(k * step), s = Math.sin(k * step), t = cr / (c * ey - s * ex), q = ((k % n) + n) % n; if (t > far[q]) far[q] = t; }
  }
  return Array.from(far, (t, i) => [Math.cos(i * step) * t, Math.sin(i * step) * t]);
}
/** edge(deg, out) on a drawn outline placed at (x, y): the last point of the outline along the ray, and a normal */
function edgeOf(x, y, sh) {
  const hit = (a) => I.rayHit(sh.pts, 0, 0, a);
  return (deg, out = 0) => {
    const a = deg * D2R, h = hit(a), even = (u) => Math.abs(u.t - h.t) < h.t * 0.13;
    let nx = h.nx, ny = h.ny, p = hit(a - 0.15), q = hit(a + 0.15);
    // The normal is the chord's about the point: a wide one where the outline runs evenly, so that a pin or a cell
    // docked there does not lean with a microvillus or a small wave of the edge; a narrow one beside a process or a
    // notch; the outline's own where it is not in one piece there.
    const wide = even(p) && even(q);
    if (!wide) { p = hit(a - 0.035); q = hit(a + 0.035); }
    const tx = q.x - p.x, ty = q.y - p.y, tl = Math.hypot(tx, ty);
    if (wide || (tl > 1e-6 && tl < h.t * 0.2 + 0.6)) { nx = ty / tl; ny = -tx / tl; if (nx * Math.cos(a) + ny * Math.sin(a) < 0) { nx = -nx; ny = -ny; } }
    return [x + h.x + nx * out, y + h.y + ny * out, Math.atan2(ny, nx) / D2R];
  };
}
/** an oval's edge(): deg runs round it as round a circle drawn out to rx by ry, so that equal steps of deg stand evenly along it; ang: the long axis (deg) */
const ovalEdge = (edge, rx, ry, ang = 0) => (deg, out = 0) => { const a = (deg - ang) * D2R; return edge(Math.atan2(ry * Math.sin(a), rx * Math.cos(a)) / D2R + ang, out); };
const softMin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4; };
/** a drawn thing's outline as a polygon on the page: a kit cell's own (poly()), else its edge() sampled, else its circle */
function outlineOf(o) {
  if (typeof o.poly === 'function') return o.poly();
  if (typeof o.edge === 'function') return Array.from({ length: 90 }, (_, i) => o.edge(i * 4, 0).slice(0, 2));
  return Array.from({ length: 48 }, (_, i) => [o.x + Math.cos((i / 48) * TAU) * o.r, o.y + Math.sin((i / 48) * TAU) * o.r]);
}
/** where a ray from (cx, cy) at angle a (radians) first meets a polygon → { t, c } (c: the cosine between the ray and the surface's normal there), or null */
function rayIn(pts, cx, cy, a) {
  const dx = Math.cos(a), dy = Math.sin(a); let best = null;
  for (let i = 0, n = pts.length, j = n - 1; i < n; j = i++) {
    const p = pts[j], q = pts[i], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const t = ((p[0] - cx) * ey - (p[1] - cy) * ex) / den, u = ((p[0] - cx) * dy - (p[1] - cy) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, c: Math.abs(dx * ey - dy * ex) / (Math.hypot(ex, ey) || 1) };
  }
  return best;
}
/**
 * The limit another cell sets on one centred on (x, y): pressOf(on, x, y, r, gap) → { lim(t), key, toward } or null.
 * lim(t) is how far this cell may reach along t (radians) so that its membrane stays gap px off the other's surface;
 * toward: the direction of the other's centre. on: a kit cell, or anything with edge(deg) or { x, y, r }.
 */
function pressOf(on, x, y, r, gap) {
  if (!on) return null;
  const pts = outlineOf(on), N = 144, tab = new Float64Array(N);
  for (let i = 0; i < N; i++) { const h = rayIn(pts, x, y, (i / N) * TAU); tab[i] = h ? Math.max(r * 0.2, h.t - gap / Math.max(0.4, h.c)) : Infinity; }
  let sig = pts.length;
  for (let i = 0; i < pts.length; i += Math.max(1, pts.length >> 3)) sig = (sig * 31 + Math.round((pts[i][0] - x) * 4) * 7 + Math.round((pts[i][1] - y) * 4)) | 0;
  const lim = (t) => { const u = ((((t / TAU) % 1) + 1) % 1) * N, i = Math.floor(u) % N, a = tab[i], b = tab[(i + 1) % N]; return a === Infinity || b === Infinity ? Math.min(a, b) : a + (b - a) * (u - Math.floor(u)); };
  return { lim, key: `on${sig}/${f1(gap)}`, toward: Math.atan2(on.y - y, on.x - x) };
}
/**
 * A radius function stopped at lines and at another cell's surface: flat = { ang (deg), d (px from the centre) } or a
 * list (a cell pressed on a wall, or on another along a straight contact); press = pressOf() (a cell pressed on
 * another's surface, which it follows). round: how far the two ends of a flat face are rounded (px; 0: corners).
 */
function flatten(rf, flat, press = null, round = 0) {
  if (!flat && !press) return rf;
  const planes = flat ? (Array.isArray(flat) ? flat : [flat]).map((f) => [f.ang * D2R, f.d]) : [];
  return (t) => {
    let r = rf(t);
    for (const [a, d] of planes) { const c = Math.cos(wrapA(t - a)); if (c > 0.05) { const lim = d / c, at = lim + Math.max(0, r - lim) * 0.05; r = round ? softMin(r, at, round) : Math.min(r, at); } }
    if (press) { const lim = press.lim(t); if (lim < r * 1.4) r = softMin(r, lim, r * 0.2); }
    return r;
  };
}
const inFlat = (flat, a, w = 0.55) => !!flat && (Array.isArray(flat) ? flat : [flat]).some((f) => Math.cos(wrapA(a - f.ang * D2R)) > w);
const flatKey = (flat, press = null) => (flat ? (Array.isArray(flat) ? flat : [flat]).map((f) => `${f1(f.ang)}:${f1(f.d)}`).join(',') : '') + (press ? press.key : '');
/**
 * The flattened face of an outline: where the limited radius `rf` falls short of the free one `free`, as the run of
 * angles about `mid` (radians). → { face: [[x, y], [x, y]] (its two ends, about the centre), dist (the centre's
 * distance to it along mid), half (its half-width) } or null when nothing limits it there
 */
function faceOf(free, rf, mid) {
  const cut = (t) => rf(t) < free(t) - 0.6;
  if (!cut(mid)) return null;
  let lo = 0, hi = 0;
  while (lo > -1.5 && cut(mid + lo - 0.03)) lo -= 0.03;
  while (hi < 1.5 && cut(mid + hi + 0.03)) hi += 0.03;
  const P = (t) => [Math.cos(t) * rf(t), Math.sin(t) * rf(t)], a = P(mid + lo), b = P(mid + hi);
  return { face: [a, b], dist: rf(mid), half: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 };
}
/**
 * The contact an activated cell has crawled into: the flat face (or the other cell's surface) that lies on the side it
 * faces, pol (radians), and that its front has reached. → { a (radians), d (the contact's distance, px) } or null
 */
function aheadOf(pol, r, flat, press) {
  const all = flat ? [flat].flat().map((f) => ({ a: f.ang * D2R, d: f.d })) : [];
  if (press) all.push({ a: press.toward, d: press.lim(press.toward) });
  return all.filter((q) => Math.cos(q.a - pol) > 0.5 && q.d < r * 1.3).sort((u, v) => Math.cos(v.a - pol) - Math.cos(u.a - pol))[0] || null;
}
/**
 * The outline of an activated cell spread on its target: a dome on a flat foot, broad above the contact and drawn in
 * toward it in one curve, a little uneven everywhere but on the foot. a: the way the contact lies (radians), d: its
 * distance (px). → { rf (the radius function), face (as faceOf() gives it: the foot, as far as it stays within 0.1 r of the
 * contact) }
 */
function domeOf(r, { a, d }, seed) {
  const R = I.rng(seed * 11 + 7), p1 = R() * 6, p2 = R() * 6, k = Math.max(0.3, d / r), W = 1.21, F = 2.7, B = 2.1;
  const still = (c) => (c <= 0 ? 1 : c >= 0.7 ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * c) / 0.7));
  const rf = (t) => { const c = Math.cos(t - a), n = c > 0 ? F : B; return r * Math.pow(Math.pow(Math.abs(Math.sin(t - a)) / W, n) + Math.pow(Math.abs(c) / (c > 0 ? k : 1.36), n), -1 / n) * (1 + still(c) * (0.022 * Math.sin(2 * t + p1) + 0.018 * Math.sin(3 * t + p2))); };
  const half = W * Math.pow(1 - Math.pow((k - 0.1) / k, F), 1 / F), w = Math.atan2(half, k - 0.1), P = (t) => [Math.cos(t) * rf(t), Math.sin(t) * rf(t)], e = [P(a - w), P(a + w)];
  return { rf, face: { face: e, dist: rf(a), half: Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) / 2 } };
}
/** the outline of a cell spread on another's surface: broad across the contact (toward, radians), low along it */
const spreadR = (r, toward, ph = 0) => (t) => { const d = t - toward, sn = Math.sin(d); return r * (1.02 + 0.3 * sn * sn) * (1 + 0.05 * Math.cos(d)) * (1 + 0.02 * Math.sin(3 * t + ph)); };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** the outline of a crawling cell: a broad leading edge toward pol (rad) with fine ruffles, a knob (uropod) behind */
function crawlR(r, pol, { lead = 0.2, ruffle = 0.05, uropod = 0.2, n = 5, stretch = 1 } = {}) {
  return (t) => {
    const c = Math.cos(t - pol), f = Math.max(0, c);
    const back = Math.exp(-Math.pow(angDiff(t, pol + Math.PI) / 0.34, 2));
    // stretch > 1 draws the cell out along its path (a broad, flattened leading edge)
    const el = stretch === 1 ? 1 : 1 / Math.sqrt(Math.pow(c / stretch, 2) + Math.pow(Math.sin(t - pol) * stretch, 2));
    return r * el * (1 + lead * c * (c > 0 ? 1 : 0.35) + ruffle * Math.sin(n * 2 * (t - pol)) * f * f + uropod * back);
  };
}

/**
 * The outline of a worn cell (an exhausted T cell): slack, sunk in three hollows about 0.1 r deep, or with grade 1 in four
 * about 0.16 r deep, none within 60 deg of a contact (keep: their directions, radians), where the membrane is held taut. → { rf (the radius function), hollows [[angle, depth, width]] (depth a share of r), creases (path data: a
 * tapering fold of the membrane running in from each hollow) }
 */
function wornOf(r, seed, grade, keep) {
  const R = I.rng(seed * 31 + 7), p1 = R() * 6, p2 = R() * 6, n = grade ? 4 : 3, span = keep.length ? 4.4 : TAU, mid = keep.length ? keep[0] + Math.PI : R() * 6;
  const hollows = Array.from({ length: n }, (_, i) => [mid + span * ((i + 0.5 + (R() - 0.5) * 0.36) / n - 0.5), (grade ? 0.16 : 0.1) * (0.72 + R() * 0.5), (grade ? 0.3 : 0.36) * (0.85 + R() * 0.3)]);
  for (const h of hollows) for (const k of keep.slice(1)) { const d = wrapA(h[0] - k); if (Math.abs(d) < 1.05) h[1] = 0; }   // (pressed on several sides: a hollow in a second contact is left out)
  const rf = (t) => r * (1.03 + 0.03 * Math.sin(2 * t + p1) + 0.02 * Math.sin(3 * t + p2) - hollows.reduce((v, [a, d, w]) => v + d * gauss(wrapA(t - a), w), 0));
  const creases = hollows.filter((h) => h[1]).map(([a, d]) => { const r0 = rf(a) * 0.985, len = r * (0.1 + d * 1.1), b = (R() < 0.5 ? -1 : 1) * 0.16, P = (q, t) => [Math.cos(t) * q, Math.sin(t) * q]; return I.stroke(I.spline([P(r0, a), P(r0 - len * 0.5, a + b * 0.35), P(r0 - len, a + b)], false, 0.5), Math.max(0.9, r * 0.04), 0.3); }).join('');
  return { rf, hollows, creases };
}

// ------------------------------------------------------------------ the pen and the wash
/** the pen for a cell of radius r (glyphs.js cellPen), or one fine line of nominal width lw */
const penOf = (r, lw) => (lw != null ? { ...cellPen(0), w: Math.max(0.8, lw) } : cellPen(r));
/**
 * the level of a cell of radius r drawn into p (glyphs.js cellLevel). In a hero, a picture of a few cells made to be looked
 * at, each step comes sooner: organelles from 60 px, chromatin and a modelled wash from 26
 */
const levelIn = (p, r) => { const lv = cellLevel(r); return lv === 'L' || r < 26 || !heroOf(p) ? lv : r >= RULES.hatch ? 'L' : 'M'; };
/** whether a cell's cytoplasm is stippled: at L, and in a hero from RULES.stipple up */
const stippled = (p, r, lv) => lv === 'L' || (lv === 'M' && r >= RULES.stipple && !!heroOf(p));
const swellOf = (P) => P.w * (P.hi - P.lo / 2), fineOf = (P) => P.w * P.lo;
const away = (s) => `translate(${f2(-LX * s)} ${f2(-LY * s)})`;
/** a closed chain drawn in by dist(nx, ny) px at each joint, as a smooth curve through the points it comes to */
function drawnIn(ch, dist) {
  const N = I.normals(ch), pts = ch.segs.map((_, i) => { const p = i ? ch.segs[i - 1] : null, x = p ? p[4] : ch.p[0], y = p ? p[5] : ch.p[1], [nx, ny] = N[i], d = dist(nx, ny); return [x - nx * d, y - ny * d]; });
  return I.spline(pts, true, 0.5);
}
/** the shade: a crescent inside the outline on the side away from the light, up to w deep (fill it evenodd) */
function cresD(ch, w) {
  return I.offsetD(ch, -0.4, 1) + I.toD(drawnIn(ch.segs.length < 12 ? I.halve(ch) : ch, (nx, ny) => { const q = Math.max(0, -(nx * LX + ny * LY)); return w * q * q * q + 0.4; }), 1);
}
/** cresD() for an uneven outline about the origin: its depth goes by where a point lies round the cell and not by the outline's own slope there, so that the shade is the cell's round and a bleb rides on it */
function cresRound(ch, w) {
  const pts = [ch.p, ...ch.segs.slice(0, -1).map((g) => [g[4], g[5]])].map(([x, y]) => { const l = Math.hypot(x, y) || 1, q = Math.max(0, -((x / l) * LX + (y / l) * LY)), k = 1 - (w * q * q * q + 0.4) / l; return [x * k, y * k]; });
  return I.offsetD(ch, -0.4, 1) + I.toD(I.spline(pts, true, 0.5), 1);
}
/** the parts of a body that follow from its outline: { d, cres, res } (res: the wash drawn back from the lit edge) */
function bodyGeo(sh, lv, { calm = null, round = false, shade = null, k = 0.2 } = {}) {
  const G = { d: sh.d };
  if (shade ?? (lv !== 'S' || sh.r >= RULES.cell.bare)) G.cres = round ? cresRound(sh.ch, sh.r * k) : cresD(calm || sh.ch, sh.r * k);
  if (lv !== 'S') G.res = I.reserve([sh.ch], lv === 'L' ? 3.4 : 2, I.LIGHT, 1);
  return G;
}
/**
 * A body as SVG, about the origin: the pen's swell (an ink copy under the body, moved away from the light), the
 * wash, the shade, whatever lies in the cytoplasm (`pre`) and, over them, the fine line that closes the contour.
 * G: bodyGeo(); c: the cytoplasm's tone set; P: the pen.
 */
function bodySvg(G, c, ink, P, lv, { node = null, pre = '' } = {}) {
  let s = `<path class="fk-pen fk-b-under" d="${G.d}" fill="${ink}" transform="${away(swellOf(P))}"/>`;
  if (lv === 'S') s += `<path class="fk-b-wash" d="${G.d}" fill="${mix(c.base, c.deep, 0.1)}"/>`;
  else s += `<path class="fk-b-paper" d="${G.d}" fill="${c.paper}"/><path class="fk-b-wash" d="${G.res}" fill="${washOf(c, node)}"/>`;
  if (G.cres) s += `<path class="fk-b-shade" d="${G.cres}" fill="${c.deep}" fill-rule="evenodd" opacity="${lv === 'S' ? 0.5 : 0.55}"/>`;
  return s + pre + `<path class="fk-pen fk-b-line" d="${G.d}" fill="none" stroke="${ink}" stroke-width="${f2(fineOf(P))}" stroke-linejoin="round"/>`;
}
/** short pen strokes that follow the contour on the shadow side: the form of a round body (large cells only) */
function contour(rf, { rows = 2, step = 4.4, w = 0.9, seed = 1, from = 0.18, span = 1.1 } = {}) {
  const R = I.rng(seed), mid = Math.atan2(-LY, -LX); let d = '';
  for (let k = 0; k < rows; k++) {
    const inset = step * (k + 0.9), half = span * (1 - k * from) * (0.85 + R() * 0.2); let a = mid - half;
    while (a < mid + half) {
      const len = (0.16 + R() * 0.2) * (1 - k * 0.12), b = Math.min(mid + half, a + len), m = (a + b) / 2, hw = (w / 2) * (0.8 + R() * 0.5) * (1 - k * 0.15);
      const P = (t) => { const q = rf(t) - inset; return `${f1(Math.cos(t) * q)} ${f1(Math.sin(t) * q)}`; };
      const ctl = (off) => { const q = (rf(m) - inset - off) / Math.cos((b - a) / 2); return `${f1(Math.cos(m) * q)} ${f1(Math.sin(m) * q)}`; };
      if (b - a > 0.05) d += `M${P(a)}Q${ctl(-hw * 2)} ${P(b)}Q${ctl(hw * 2)} ${P(a)}Z`;
      a = b + 0.035 + R() * 0.07;
    }
  }
  return d;
}
/** stipple inside a polygon and outside others (large cells only): denser in the shadow */
function dots(pts, r, gap, { not = [], seed = 1, margin = 2, chance = 0.6, lean = 0.5, dens = null } = {}) {
  return I.stipple(I.polyBox(pts), gap, (x, y, draw) => {
    const sdw = Math.max(0, Math.min(1, 0.5 - (x * LX + y * LY) / (2 * r))), k = chance * (1 - lean + lean * 2 * sdw * sdw);   // sdw: 0 lit … 1 shadow
    if (draw >= k || !I.inset(pts, x, y, margin)) return 0;
    for (const n of not) if (I.inset(n, x, y, -margin)) return 0;
    return k * (dens ? dens(x, y) : 1);
  }, { seed });
}
const dotPath = (d, col, w, op = 1) => (d ? `<path class="fk-b-tex" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${op < 1 ? ` opacity="${f2(op)}"` : ''}/>` : '');
/** the tint of stipple in a cytoplasm: a step lighter than the set's pooled pigment */
const stipInk = (c) => mix(c.core, c.deep, 0.45);

// ------------------------------------------------------------------ nuclei
/**
 * Heterochromatin: soft patches that line the envelope, broken at the pores, of unlike breadth and depth.
 * rf: the nucleus's radius function about its centre. style: 'lymph' | 'coarse' (a cancer cell's: one or two of its
 * patches reach far in) | 'clock' (a plasma cell's: blocks round the rim, the middle clear) | 'fine'.
 * Every patch stands on the envelope. A free one beside a nucleolus is a pair of eyes.
 */
function chromatin(rf, { style = 'lymph', seed = 1, lv = 'L' } = {}) {
  const R = I.rng(seed), P = { lymph: { n: 6, depth: 0.2, gap: 0.13 }, coarse: { n: 8, depth: 0.19, gap: 0.3 }, clock: { n: 7, depth: 0.3, gap: 0.46 }, fine: { n: 8, depth: 0.1, gap: 0.42 } }[style];
  const n = lv === 'M' && style !== 'clock' ? Math.max(4, P.n - 2) : P.n; let d = ''; const a0 = R() * TAU, m = lv === 'L' ? 7 : 5;
  // unequal shares of the rim (a clock face keeps them nearer even), each a low cushion against the envelope
  const share = Array.from({ length: n }, () => (style === 'clock' ? 0.75 + R() * 0.6 : 0.45 + R() * 1.3)), tot = share.reduce((u, v) => u + v, 0); let s0 = a0;
  // the patches that reach in: one, and in a large nucleus a second, lesser one well round from it
  const far = style === 'coarse' ? [Math.floor(R() * n)] : []; if (far.length && lv === 'L') far.push((far[0] + 3 + Math.floor(R() * 2)) % n);
  for (const [k, i] of far.entries()) share[i] = Math.max(share[i], k ? 0.8 : 1.05);
  for (let i = 0; i < n; i++) {
    const full = (share[i] / tot) * TAU, w = full * (1 - P.gap * (0.6 + R() * 0.7)), s = s0 + (full - w) / 2, low = P.depth * (style === 'coarse' ? 0.5 + R() * 1 : 0.7 + R() * 0.55) * Math.min(1.25, 0.6 + w * 0.9), skew = 0.35 + R() * 0.3, pts = []; s0 += full;
    const reach = far.includes(i), dep = i === far[0] ? 0.42 + R() * 0.1 : reach ? 0.3 + R() * 0.06 : low, blunt = reach || style === 'clock';   // (one that reaches in, and a block of the clock face, keeps its breadth: never a spike)
    for (let j = 0; j <= m; j++) { const a = s + (j / m) * w; pts.push([Math.cos(a) * rf(a) * 0.97, Math.sin(a) * rf(a) * 0.97]); }
    for (let j = m - 1; j >= 1; j--) { const u = j / m, a = s + u * w, v = u < skew ? u / skew / 2 : 0.5 + (u - skew) / (1 - skew) / 2, b = Math.pow(Math.sin(Math.PI * v), blunt ? 0.45 : 0.62), k = 0.97 - dep * b, r = rf(a) * k, t = blunt ? s + w / 2 + (a - s - w / 2) * Math.min(1.7, Math.pow(0.97 / k, 0.9)) : a; pts.push([Math.cos(t) * r, Math.sin(t) * r]); }
    d += I.toD(I.spline(pts, true, 0.5), 1);
  }
  return d;
}
/**
 * Nucleoli that cannot be read as a face: one, off the middle, or two at the ends of an oblique line through it, never
 * level and never one over the other, the second about a third of the first (nucGeo leaves it out of a nucleus under
 * 32 px). → [[dx, dy, r], ...] in fractions of the nucleus's radius.
 */
function nucleoliOf(seed, count, big = 0.15) {
  const R = I.rng(seed * 13 + 5), th = (R() < 0.5 ? 38 + R() * 30 : 112 + R() * 30) * D2R, flip = R() < 0.5 ? 1 : -1, c = Math.cos(th), s = Math.sin(th);
  return [[-0.36, 1], [0.34, 0.36]].slice(0, count).map(([u, k]) => { const p = u * flip + (R() - 0.5) * 0.08, v = (R() - 0.5) * 0.16; return [c * p - s * v, s * p + c * v, big * k]; });
}
/**
 * The parts of a nucleus about its own centre. rf: its radius function; R0: its nominal radius.
 * o: { lv, style, nucleoli: [[dx, dy, r], ...] in fractions of R0, seed, n (outline points) }
 */
function nucGeo(rf, R0, { lv, style = 'lymph', nucleoli = [], seed = 1, n = 16 } = {}) {
  const ch = fromFn(rf, n), G = { lv, R0, style, d: I.toD(ch, R0 < 9 ? 2 : 1), rf };
  if (lv === 'S') {
    if (R0 >= 8 && style !== 'fine') G.deep = I.toD(fromFn((t) => rf(t) * 0.8, 10, 0.5, R0 * 0.14, R0 * 0.16), 1);
    if (nucleoli.length) G.nl = nucleoli.slice(0, 1).map(([dx, dy, r]) => circD(dx * R0, dy * R0, Math.max(1.1, r * R0))).join('');
    return G;
  }
  G.res = I.reserve([ch], lv === 'L' ? 2.6 : 1.4, I.LIGHT, 1);
  G.cres = cresD(ch, R0 * 0.2);
  G.chrom = chromatin(rf, { style, seed, lv });
  G.ring = I.ring([ch], lv === 'L' ? 1.5 : 1.2, I.LIGHT, 1, 0.62, 1.45);
  if (lv === 'L') {
    const pts = I.flat(ch, 4);
    G.env = I.toD(fromFn((t) => rf(t) + Math.max(2.6, R0 * 0.045), n), 1);
    const pts2 = I.flat(ch, 2);
    G.dots = I.stipple(I.polyBox(pts), style === 'fine' ? 5.4 : 4.6, (x, y, draw) => { const sdw = Math.max(0, Math.min(1, 0.5 - (x * LX + y * LY) / (2 * R0))), k = 0.7 * (0.65 + 0.7 * sdw * sdw); return draw >= k || !I.inset(pts2, x, y, 2.5) ? 0 : draw < k * 0.4 || !I.inset(pts2, x, y, 0.3 * R0) ? k : 0; }, { seed: seed + 5 });
    G.hatch = contour(rf, { rows: 2, step: 4.5, w: 0.9, seed: seed + 9, span: 1.0 });
  }
  G.halo = ''; G.nl = '';
  for (const [dx, dy, r] of R0 >= 32 ? nucleoli : nucleoli.slice(0, 1)) {
    const x = dx * R0, y = dy * R0, rr = r * R0;
    G.halo += I.toD(fromFn((t) => rr * (1.5 + 0.14 * Math.sin(2 * t + seed * 2) + 0.12 * Math.sin(3 * t + seed)), 9, 0.5, x, y), 1);
    G.nl += I.toD(fromFn((t) => rr * (1 + 0.12 * Math.sin(2 * t + seed + dx * 9)), 8, 0.5, x, y), 1);
  }
  return G;
}
/** a nucleus as SVG about its centre. c: its tone set; cyt: the cytoplasm's set it lies in; its line is an inner line, finer than the contour, in a deep tone of its own hue */
function nucSvg(G, c, ink, e, node, { nucleoli = true, cyt = null } = {}) {
  const line0 = innerInk(c, e), nIn = mix(c.core, ink, 0.55), lv = G.lv, R0 = G.R0;
  if (lv === 'S') {
    const sw = R0 > 9 ? 1.1 : R0 > 5 ? 0.9 : R0 > 3.6 ? 0.6 : 0;
    let s = `<path class="fk-n-base" d="${G.d}" fill="${c.base}"${sw ? ` stroke="${line0}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`;
    if (G.deep) s += `<path class="fk-n-deep" d="${G.deep}" fill="${c.deep}" opacity="0.5"/>`;
    if (G.style === 'clock' && R0 >= 6) s += `<circle class="fk-n-core" r="${f1(R0 * 0.62)}" fill="none" stroke="${c.core}" stroke-width="${f1(Math.max(1.3, R0 * 0.26))}" stroke-dasharray="${f1(R0 * 0.34)} ${f1(R0 * 0.31)}"/>`;
    if (G.nl && nucleoli) s += `<path class="fk-nucleolus" d="${G.nl}" fill="${nIn}"/>`;
    return s;
  }
  let s = '';
  // the envelope's pale space takes the cytoplasm's own light, so that it is a fine double line on any wash
  if (lv === 'L') s += `<path class="fk-n-env" d="${G.env}" fill="${cyt ? mix(cyt.base, cyt.paper, 0.6) : mix(c.paper, PAPER, 0.3)}" stroke="${line0}" stroke-width="0.9" stroke-dasharray="${f1(R0 * 0.36)} ${f1(Math.max(3, R0 * 0.06))}"/>`;
  s += `<path class="fk-n-paper" d="${G.d}" fill="${mix(c.base, c.paper, 0.5)}"/><path class="fk-n-base" d="${G.res}" fill="${washOf(c, node)}"/><path class="fk-n-deep" d="${G.cres}" fill="${c.deep}" fill-rule="evenodd" opacity="0.55"/>`;
  s += `<path class="fk-n-core" d="${G.chrom}" fill="${c.core}" opacity="${G.style === 'clock' ? 0.6 : lv === 'L' ? 0.4 : 0.38}"/>`;
  if (lv === 'L') s += dotPath(G.dots, mix(c.core, c.deep, 0.3), 1.2, 0.5 * (e < 1 ? 0.6 : 1)).replace('fk-b-tex', 'fk-n-tex') + `<path class="fk-n-tex" d="${G.hatch}" fill="${nIn}" opacity="0.6"/>`;
  if (G.nl && nucleoli) s += `<g class="fk-nucleolus"><path d="${G.halo}" fill="${c.core}" opacity="0.4"/><path d="${G.nl}" fill="${nIn}"/></g>`;
  return s + `<path class="fk-n-line" d="${G.ring}" fill="${line0}" fill-rule="evenodd"/>`;
}
/** the `nucleus` option read for a nucleus drawn at c (about the cell's centre) in a cell of radius r → { c, k, frac(def), tone, nucleoli } */
function nucOpt(opt, c, r) {
  if (!opt) return { c, k: 1, frac: (d) => d, tone: null, nucleoli: true, key: '' };
  const [du, dv] = opt.at || [0, 0], k = opt.k ?? 1;
  return { c: [c[0] + du * r, c[1] + dv * r], k, frac: (d) => (opt.r ?? d) * k, tone: opt.tone || null, nucleoli: opt.nucleolus !== false, key: `${f2(du)},${f2(dv)},${f2(k)},${opt.r ?? ''}` };
}
/** a nucleus tone set refilled from { lit, sh } (the `nucleus.tone` option, refine()) */
const retoned = (c, t) => (t ? { base: t.lit, deep: t.sh, core: mix(t.sh, PEN, 0.35), paper: mix(t.lit, c.paper, 0.6) } : c);

// ------------------------------------------------------------------ organelles (large cells)
/** a mitochondrion: a capsule with a few cristae */
function mito(x, y, len, w, ang, c, ink) {
  const a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, P = (u, v) => [x + ux * u + vx * v, y + uy * u + vy * v], h = len / 2, pts = [P(-h, 0), P(-h * 0.7, -w), P(0, -w * 1.05), P(h * 0.7, -w), P(h, 0), P(h * 0.7, w), P(0, w * 0.95), P(-h * 0.7, w)];
  let cr = ''; for (let i = -2; i <= 2; i++) { const u = (i / 2.6) * h, s = i % 2 ? 1 : -1, p0 = P(u, -w * 0.8 * s), p1 = P(u + w * 0.25, w * 0.25 * s); cr += `M${f1(p0[0])} ${f1(p0[1])}L${f1(p1[0])} ${f1(p1[1])}`; }
  return `<g class="fk-b-tex fk-mito" data-at="${f1(x)} ${f1(y)} ${f1(h)}"><path d="${I.toD(I.spline(pts, true, 0.5), 1)}" fill="${mix(c.base, c.paper, 0.35)}" stroke="${ink}" stroke-width="0.9"/><path d="${cr}" fill="none" stroke="${ink}" stroke-width="0.7" stroke-linecap="round" opacity="0.8"/></g>`;
}
/** the centrosome: two short centrioles at right angles */
const centrosome = (x, y, s, ink) => `<path class="fk-b-tex" d="M${f1(x - s)} ${f1(y - s * 0.2)}l${f1(s * 1.1)} ${f1(-s * 0.55)}M${f1(x + s * 0.35)} ${f1(y + s * 0.1)}l${f1(s * 0.5)} ${f1(s * 1.05)}" fill="none" stroke="${ink}" stroke-width="${f1(Math.max(1.3, s * 0.55))}"/>`;
/** a Golgi stack: nested arcs opening toward ang */
function golgi(x, y, s, ang, ink, n = 3) {
  const a = ang * D2R; let d = '';
  for (let i = 0; i < n; i++) { const r = s * (0.75 + i * 0.36), a0 = a - 0.85 + i * 0.07, a1 = a + 0.85 - i * 0.07; d += `M${f1(x + Math.cos(a0) * r)} ${f1(y + Math.sin(a0) * r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)}`; }
  return `<path class="fk-b-tex" d="${d}" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`;
}
/** the radius of a lytic granule in a cell of radius r, `big` times the kind's own size: a floor keeps it seen where a small cell is drawn as a large one is */
const granR = (r, lv, big = 1) => (lv === 'S' ? Math.max(1.5, r * 0.095) * big : lv === 'M' ? Math.max(Math.min(1.7, r * 0.1), r * 0.062 * big) : r * 0.052 * big);
/** lytic granules, separate and ringed at every size: [[x, y, r], ...] */
function granSvg(list, e, lv, set = GRANULE) {
  if (!list.length) return '';
  const c = quiet(set, e), ink = inkAt(e), d = list.map(([x, y, r]) => circD(x, y, r)).join('');
  if (lv === 'S') return `<path class="fk-granules" d="${d}" fill="${mix(c.deep, c.core, 0.35)}" stroke="${mix(c.core, ink, 0.5)}" stroke-width="0.7"/>`;
  return `<path class="fk-granules" d="${d}" fill="${c.base}" stroke="${ink}" stroke-width="${lv === 'L' ? 1 : 0.85}"/><path d="${list.map(([x, y, r]) => circD(x + r * 0.1, y + r * 0.12, r * 0.52)).join('')}" fill="${c.core}"/>`;
}
/** a virion inside a cell: a small vermilion capsid seen as a hexagon */
function virionD(x, y, r) { return 'M' + Array.from({ length: 6 }, (_, i) => { const a = (i * 60 + 30) * D2R; return `${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}`; }).join('L') + 'Z'; }
const virionSvg = (d, e) => { const c = quiet(CELL.virus.nuc, e); return `<path class="fk-virion" d="${d}" fill="${c.base}" stroke="${mix(c.core, inkAt(e), 0.4)}" stroke-width="0.8" stroke-linejoin="round"/>`; };

// ------------------------------------------------------------------ a cell in the DOM
const drainCache = new Map();
/** the washes of a terminally exhausted cell: the exhausted cell's, drained once more and thinned toward the paper by k (its core, and with it its lines, keep their weight) */
const spent = (c, k) => { const t = drained(c, 0.24); return { paper: mix(t.paper, INK.paper, k), base: mix(t.base, INK.paper, k), deep: mix(t.deep, INK.paper, k * 0.8), core: t.core }; };
/** what a cell is painted with: its sets at an emphasis (a hero's own in a hero), and the pen's ink; drain: how far its colour has gone (0..1), or 'spent'; r: its radius, which tells a crowd's cell (nucleusOf) */
function tonesOf(p, entity, emph, drain = 0, turn = null, r = 99) {
  const hero = heroOf(p), e = emphOf(emph);
  let S = cellSet(entity, hero);
  if (turn && (turn.hue || turn.dL)) S = { cyt: turned(S.cyt, turn.hue || 0, turn.dL || 0), nuc: turned(S.nuc, turn.hue || 0, (turn.dL || 0) * 0.75) };
  if (drain === 'spent') { const k = `${entity}|${hero === 'deep' ? 2 : hero ? 1 : 0}|spent`; let D = drainCache.get(k); if (!D) drainCache.set(k, D = { cyt: spent(drained(S.cyt, 0.5), 0.34), nuc: spent(drained(S.nuc, 0.4), 0.2) }); S = D; }
  else if (drain) { const k = `${entity}|${hero === 'deep' ? 2 : hero ? 1 : 0}|${drain}|${turn ? `${turn.hue}/${turn.dL}` : ''}`; let D = drainCache.get(k); if (!D) drainCache.set(k, D = { cyt: drained(S.cyt, drain), nuc: drained(S.nuc, drain * 0.8) }); S = D; }
  const t = tone(entity, emph, hero || false);
  // on the cover's night ground the pen's black is lost: there the contour takes the cell's own deep line
  return { S, e, cy: quiet(S.cyt, e), cn: nucleusOf(S, e, r), ink: hero === 'deep' ? t.line : inkAt(e), t, hero };
}
const tr = (x, y, k = 1) => `translate(${f2(x)} ${f2(y)})${k !== 1 ? ` scale(${f2(k)})` : ''}`;
/**
 * A cell put in the DOM in one step. parts: { body (SVG about the cell's centre), form (the same, for a body whose
 * shading does not share its outline's path data: it goes in a group of its own, so that the body's group holds
 * only what a morph rewrites; with bodyAbs the body is given in page coordinates and its group has no transform), nuclei: [{ x, y, k, svg }] (about each nucleus's centre, placed at (x, y) from the
 * cell's), post (SVG about the cell's centre, over the nuclei) }
 */
function place(p, cls, opacity, x, y, { body, bodyAbs = false, form = '', nuclei = [], post = '' }) {
  let s = bodyAbs ? `<g class="fk-body">${body}</g>` : `<g class="fk-body" transform="${tr(x, y)}">${body}</g>`;
  if (form) s += `<g class="fk-form" transform="${tr(x, y)}">${form}</g>`;
  for (const n of nuclei) s += `<g class="fk-nucleus" transform="${tr(x + n.x, y + n.y, n.k ?? 1)}">${n.svg}</g>`;
  if (post) s += `<g class="fk-inside" transform="${tr(x, y)}">${post}</g>`;
  return put(p, s, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: cls });
}
/** the paths of a body that a morph rewrites */
const MORPHED = /\bfk-b-(rim|under|paper|wash|shade|line)\b/;
/** the handle of a cell's body: { grp, d, set(d), line(lw) } */
function bodyHandle(cell, sh, P0, ink) {
  const q = (c) => cell.grp.querySelector(`:scope > .fk-body > .${c}`);
  let kept = null, rim = 2;   // while it is morphed: what it was drawn with, [element, attribute, value]; and how deep its lit rim is
  return {
    get grp() { return cell.grp.querySelector(':scope > .fk-body'); },
    /** the outline as drawn, about the cell's centre */
    d: sh.d,
    /** morph the body to new path data, absolute on the page (what blobD writes): outline, wash (with its lit rim) and shade follow, what lies in the cytoplasm (vacuoles, a clone's pattern) stays in its place, texture is hidden; given its own outline() it is as it was drawn, texture and all */
    set(d) {
      const bg = this.grp, home = d === cell.outline();
      if (home) { for (const [el, k, v] of kept || []) if (v == null) el.removeAttribute(k); else el.setAttribute(k, v); kept = null; return; }
      if (!kept) {
        const keep = (el, k) => kept.push([el, k, el.getAttribute(k)]), form = cell.grp.querySelector(':scope > .fk-form');
        rim = cell.grp.querySelector(':scope > .fk-nucleus > .fk-n-env') ? 3.4 : 2;   // (as bodyGeo() draws it: deeper on a cell drawn large, whose nucleus has its envelope)
        kept = []; const own = bg.getAttribute('transform'); keep(bg, 'transform'); bg.removeAttribute('transform');
        for (const n of bg.children) if (MORPHED.test(n.getAttribute('class'))) keep(n, 'd'); else if (own && !n.classList.contains('fk-b-tex')) { keep(n, 'transform'); n.setAttribute('transform', `${own}${n.getAttribute('transform') || ''}`); }
        for (const n of [...bg.querySelectorAll('.fk-b-tex'), ...(form ? [form] : [])]) { keep(n, 'display'); n.setAttribute('display', 'none'); }
      }
      for (const c of ['fk-b-rim', 'fk-b-under', 'fk-b-paper', 'fk-b-line']) q(c)?.setAttribute('d', d);
      const sd = q('fk-b-shade'), lit = q('fk-b-paper'), all = sd || lit ? I.parse(d) : [], ch = all[0];
      q('fk-b-wash')?.setAttribute('d', lit && ch ? I.reserve(all, rim, I.LIGHT, 1) : d);
      if (sd && ch) { const b = I.polyBox(I.flat(ch, 2)); sd.setAttribute('d', cresD(ch, sd.dataset.w ? +sd.dataset.w : Math.min(b[2] - b[0], b[3] - b[1]) * 0.1)); }
    },
    /** the contour as one fine line of nominal width lw */
    line(lw) {
      const P = penOf(0, lw);
      q('fk-b-under')?.setAttribute('transform', away(swellOf(P)));
      const ln = q('fk-b-line');
      if (ln) ln.setAttribute('stroke-width', f2(fineOf(P)));
      else for (const n of this.grp.querySelectorAll(':scope > .fk-b-rim')) n.setAttribute('stroke-width', f2(2 * fineOf(P)));
    },
    /** repaint it: lit its wash with sh its shade, ink its contour (either alone) */
    recolor({ lit = null, sh = lit, ink: ik = null }) {
      const bg = this.grp, set = (cls, k, v) => { for (const el of bg.querySelectorAll(`.${cls}`)) if (el.getAttribute(k) && el.getAttribute(k) !== 'none') el.setAttribute(k, v); };
      if (lit) {
        const deep = mix(lit, sh, 1.8);
        set('fk-b-wash', 'fill', lit); set('fk-b-paper', 'fill', mix(lit, PAPER, 0.8)); set('fk-b-shade', 'fill', deep);
        for (const el of cell.grp.querySelectorAll(':scope > .fk-form > .fk-b-shade')) el.setAttribute('fill', deep);
      }
      if (ik) for (const el of bg.querySelectorAll('.fk-pen')) for (const k of ['fill', 'stroke']) if (el.getAttribute(k) && el.getAttribute(k) !== 'none') el.setAttribute(k, ik);
    },
    pen: P0, ink,
  };
}
/** the handle of one nucleus (the i-th of the cell): { grp, x, y, r, move(x, y), scale(k), recolor({ lit, sh }), plain() } */
function nucHandle(cell, i, n, R0, c0) {
  let mitos = null;
  const H = {
    get grp() { return cell.grp.querySelectorAll(':scope > .fk-nucleus')[i] || null; },
    x: cell.x + n.x, y: cell.y + n.y, r: R0 * (n.k ?? 1), k: n.k ?? 1,
    /** move its centre to (x, y) on the page; a mitochondrion it would come to lie on is hidden */
    move(x, y) {
      H.x = x; H.y = y; H.grp?.setAttribute('transform', tr(x, y, H.k)); if (i === 0 && cell.at) cell.at.nucleus = [x, y];
      mitos = mitos || [...cell.grp.querySelectorAll('.fk-mito')].map((el) => [el, ...el.dataset.at.split(' ').map(Number)]);
      for (const [el, mx, my, h] of mitos) el.style.display = Math.hypot(cell.x + mx - x, cell.y + my - y) < H.r * 1.12 + h ? 'none' : '';
      return H;
    },
    /** scale it about its centre (k times the size it was drawn at) */
    scale(k) { H.r = (H.r / H.k) * k; H.k = k; H.grp?.setAttribute('transform', tr(H.x, H.y, k)); return H; },
    /** refill it: lit its wash, sh its shade (its chromatin and line follow in the same hue) */
    recolor({ lit, sh }) {
      const G = H.grp; if (!G) return H;
      const c = retoned(c0, { lit, sh }), set = (cls, k, v) => { for (const el of G.querySelectorAll(`.${cls}`)) if (el.getAttribute(k) && el.getAttribute(k) !== 'none') el.setAttribute(k, v); };
      set('fk-n-base', 'fill', lit); set('fk-n-paper', 'fill', c.paper); set('fk-n-deep', 'fill', sh); set('fk-n-core', 'fill', c.core); set('fk-n-core', 'stroke', c.core);
      return H;
    },
    /** leave out its nucleoli (a dot in a disc in the middle of a cell reads as an eye) */
    plain() { for (const el of H.grp?.querySelectorAll('.fk-nucleolus') || []) el.remove(); return H; },
  };
  return H;
}
/** the outline of a drawn cell as path data on the page */
const outlineAt = (x, y, sh) => { let d = null; return () => d ?? (d = I.toD(I.mapChain(sh.ch, ([px, py]) => [px + x, py + y]), 1)); };
/** finish a cell: the common return, with its handles */
function finish(grp, x, y, r, sh, P, ink, at, nuclei, cn, more = {}) {
  const cell = { grp, x, y, r, edge: edgeOf(x, y, sh), at, ...more };
  cell.body = bodyHandle(cell, sh, P, ink);
  cell.outline = outlineAt(x, y, sh);
  /** the drawn outline as a polygon on the page (what another cell is pressed against: the `on` option, dock()) */
  cell.poly = () => sh.pts.map(([px, py]) => [px + x, py + y]);
  if (nuclei.length) {
    cell.nuclei = nuclei.map((n, i) => nucHandle(cell, i, n, n.R0, n.c || cn));
    cell.nucleus = cell.nuclei[0];
  }
  /** the whole cell repainted in a tone { lit, sh, nuc, nucSh, ink } (any tone(), or a figure's own of that shape) */
  cell.recolor = (t) => { cell.body.recolor(t); if (t.nuc) for (const n of cell.nuclei || []) n.recolor({ lit: t.nuc, sh: t.nucSh || t.nuc }); return cell; };
  return cell;
}
/** what a pressed cell returns of its contact: face (the two ends of its flattened face, on the page) and faceDist (its centre's distance to it) */
const contactOf = (x, y, c) => (c ? { face: c.face.map(([u, v]) => [x + u, y + v]), faceDist: c.dist } : { face: null, faceDist: null });
/** n angles (deg) round a cell from `start`, unevenly spaced: each up to a quarter of a step off its place, so that none is close to the next */
function strewn(n, seed, start = 0) { const R = I.rng(seed * 41 + 9), st = 360 / n; let last = 0; return Array.from({ length: n }, (_, i) => { let o = (R() - 0.5) * 0.5; if (Math.abs(o - last) < 0.12) o = last > 0 ? last - 0.24 : last + 0.24; last = o; return start + (i + o) * st; }); }
/** a group for a cell's pins, under its body: a stalk leaves the membrane from behind its line */
const pinGroup = (grp) => { const pg = g(null, { class: 'fk-pins' }); grp.insertBefore(pg, grp.firstChild); return pg; };

// ------------------------------------------------------------------ lymphocytes
// nf: the nucleus's radius as a fraction of the cell's; off: how far it is pushed from the hof (the clear cytoplasm
// where the centrosome and granules lie); dent: its notch toward the hof; wob: how uneven the outline is; villi:
// how many microvilli a cell of this kind carries, as a share of a T cell's
const LYMPH = {
  cd8: { id: 'k', entity: 'cd8', cls: 'fk-killer-t', nf: 0.67, off: 0.14, dent: 0.26, wob: 0.03, villi: 1, sig: 0.6 },
  cd4: { id: 'h', entity: 'cd4', cls: 'fk-helper-t', nf: 0.59, off: 0.1, dent: 0.04, wob: 0.03, villi: 1, sig: 0.6 },
  treg: { id: 'r', entity: 'treg', cls: 'fk-treg', nf: 0.64, off: 0.12, dent: 0.14, wob: 0.03, villi: 1, sig: 0.6 },
  b: { id: 'b', entity: 'bCell', cls: 'fk-b-cell', nf: 0.7, off: 0.1, dent: 0.07, wob: 0.022, villi: 0.5, sig: 0.6 },
  nk: { id: 'n', entity: 'nk', cls: 'fk-nk', nf: 0.56, off: 0.2, dent: 0.34, wob: 0.04, villi: 0.7, sig: 0.7 },
  thy: { id: 't', entity: 'thymocyte', cls: 'fk-thymocyte', nf: 0.7, off: 0.08, dent: 0.05, wob: 0.018, villi: 0.4, sig: 0.6 },
};
/**
 * The way a resting lymphocyte's clear cytoplasm faces (radians): the upper left, turned from there by the seed, up to
 * reach deg either way and far from one seed to the next, so that a crowd is not one cell stamped. Seed 1 is not turned.
 */
const hofBy = (seed, reach = 78) => { const u = ((((seed - 1) * 0.61803) % 1) + 1) % 1; return (-143 + (u < 0.5 ? 2 * u : 2 * u - 2) * reach) * D2R; };
/** the outline of a lymphocyte: near round and a little uneven, with short blunt microvilli from 13 px up */
function lymphOutline(r, seed, lv, { wob = 0.03, villi = 1, flat = null, press = null, base0 = null, bare = null, round = 0 } = {}) {
  const R = I.rng(seed), p1 = R() * 6, p2 = R() * 6;
  const free = base0 || ((t) => r * (1 + wob * Math.sin(2 * t + p1) + wob * 0.7 * Math.sin(3 * t + p2))), base = flatten(free, flat, press, round);
  const n = base0 || press ? (lv === 'S' ? 28 : 44) : flat ? (lv === 'S' ? 22 : 36) : lv === 'S' ? (r < 13 ? 10 : 14) : lv === 'M' ? 20 : 26, list = [];
  const count = Math.round((lv === 'L' ? 15 : lv === 'M' ? 9 : r >= 22 ? 6 : r >= 13 ? 4 : 0) * villi);
  const h0 = (lv === 'L' ? 0.05 : lv === 'M' ? 0.06 : 0.07) * r, w = lv === 'L' ? 0.05 : lv === 'M' ? 0.075 : r >= 22 ? 0.1 : 0.14;
  const vs = [];
  for (let i = 0; i < count; i++) { const a = ((i + 0.2 + R() * 0.6) / count) * TAU - Math.PI, h = h0 * (0.7 + R() * 0.7); if (inFlat(flat, a) || (press && press.lim(a) < free(a) + h0 * 3) || (bare && bare(a))) continue; vs.push([a, h]); }
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI; if (vs.some(([v]) => Math.abs(wrapA(a - v)) < w * 1.7)) continue; list.push([a, base(a)]); }
  for (const [a, h] of vs) list.push([a - w, base(a - w)], [a - w * 0.42, base(a) + h * 0.8], [a, base(a) + h], [a + w * 0.42, base(a) + h * 0.8], [a + w, base(a + w)]);
  list.sort((u, v) => u[0] - v[0]);
  return { ch: fromPolar(list, lv === 'S' ? 0.5 : 0.45), base, free };
}
/**
 * The geometry of a lymphocyte about its centre.
 * o: { K, r, lv, seed, hof (rad: where its clear cytoplasm faces), crawl: { pol, k, lead, ruffle, uropod } | null,
 *      ahead (aheadOf(): the contact it has crawled into, which it spreads on as a dome), worn (wornOf(): a slack outline
 *      with hollows, its nucleus dented toward the second of them), flat, nf, off, dent, N,
 *      gran: { n, big, round, spots [[x, y, size]] }, smooth (no microvilli), tex }
 */
function lymphGeo(o) {
  const { K, r, lv, seed, hof: a, crawl, ahead = null, worn = null, flat, press = null, N } = o, R = I.rng(seed * 7 + 17);
  // the foot of a dome already lies on its contact: what is left to stop it are the other faces, and the other cell's surface, which it follows
  const dome = ahead ? domeOf(r, press && ahead.a === press.toward ? { a: ahead.a, d: ahead.d + r * 0.17 } : ahead, seed) : null;
  const rest = dome && flat ? [flat].flat().filter((f) => f.ang * D2R !== ahead.a) : flat;
  const out = lymphOutline(r, seed * 3 + K.id.charCodeAt(0), lv, {
    wob: K.wob, villi: o.smooth || worn ? 0 : K.villi, flat: rest && [rest].flat().length ? rest : null, press, round: r * (worn ? 0.2 : crawl ? 0.12 : 0),
    // a crawling cell is drawn out the way it goes; one that has reached its target is a dome on it; one pressed on another's surface spreads along it
    base0: worn ? worn.rf : dome ? dome.rf : crawl ? crawlR(r * crawl.k, crawl.pol, crawl) : press ? spreadR(r, press.toward, seed) : null,
    // a crawling cell's leading edge is a smooth, ruffled sheet, and a dome is smooth about its foot
    bare: dome ? (t) => Math.cos(t - ahead.a) > 0.28 : crawl ? (t) => Math.cos(t - crawl.pol) > -0.2 : null,
  });
  const calm = fromFn(out.base, flat || press ? 28 : 16), sh = shapeOf(out.ch, r), G = { sh, body: bodyGeo(sh, lv, { calm }), base: out.base };
  if (dome && !press) G.contact = dome.face;
  else if (flat || press) G.contact = faceOf(out.free, out.base, press ? press.toward : (Array.isArray(flat) ? flat[0] : flat).ang * D2R);
  // the nucleus: large, round, dented on the side that faces the hof, pushed a little the other way
  const nr = r * N.frac(o.nf), p3 = R() * 6, kid = K.id === 'n', far = o.off * (press || flat || crawl ? 1 : 0.8 + R() * 0.45), side = press || flat || crawl ? 0 : (R() - 0.5) * 0.44;
  const nc = [N.c[0] - Math.cos(a + side) * r * far, N.c[1] - Math.sin(a + side) * r * far];
  // (behind a flat face it draws back from it)
  for (const f of flat ? [flat].flat() : []) { const ux = Math.cos(f.ang * D2R), uy = Math.sin(f.ang * D2R), over = nc[0] * ux + nc[1] * uy + nr * 1.03 - (f.d - r * 0.07); if (over > 0) { nc[0] -= ux * over; nc[1] -= uy * over; } }
  const [da, ds] = worn ? [worn.hollows[1][0], 0.5] : [a, K.sig];
  const nrf = (t) => nr * (1 - o.dent * gauss(wrapA(t - da), ds) + 0.025 * Math.sin(3 * t + p3) + (o.smooth ? 0.022 * Math.sin(2 * t + p3 * 2) : 0) + (kid ? 0.06 * Math.cos(2 * (t - a) + 1.57) : 0));
  G.nuc = { x: nc[0], y: nc[1], R0: nr, G: nucGeo(nrf, nr, { lv, style: 'lymph', seed: seed + 3, nucleoli: lv === 'S' ? [] : nucleoliOf(seed + K.id.charCodeAt(0), 1, 0.085) }) };
  const npts = I.flat(fromFn(nrf, 16, 0.5, nc[0], nc[1]), 3);
  // granules: separate, in the hof (or where the caller's spots put them)
  const gl = [];
  if (o.gran) {
    const { n: ng, big = 1, spots = null, round = false } = o.gran, gr = granR(r, lv, big);
    if (spots) for (const [gx, gy, k = 1] of spots) gl.push([gx, gy, gr * k]);
    else for (let i = 0; i < ng; i++) {
      // a fan about the centrosome; through the whole cytoplasm for a cell that is granular all round
      const t = round ? a + (i / (ng - 1 || 1) - 0.5) * 3.5 + (R() - 0.5) * 0.16 : a + ((i + 0.5) / ng - 0.5) * (lv === 'S' ? (ng > 2 ? 1.3 : 0.9) : 1.6) + (lv === 'S' ? (R() - 0.5) * 0.2 : 0);
      const rr = round ? r * (0.7 + R() * 0.12) : r * (lv === 'S' ? 0.65 + R() * 0.13 : 0.66 + (i % 2) * 0.13 + R() * 0.03);
      const most = I.rayHit(sh.pts, 0, 0, t).t - gr * 1.7, g1 = gr * (lv === 'S' ? 1 : 0.85 + R() * 0.35);
      // clear of the nucleus: one that would lie on it is moved out toward the membrane
      for (let q = Math.min(rr, most); ; q = Math.min(most, q + r * 0.04)) { const gx = Math.cos(t) * q, gy = Math.sin(t) * q; const over = I.edgeDist(npts, gx, gy) / g1; if (over < -0.7 || (q >= most && over < 0.4)) { gl.push([gx, gy, g1]); break; } if (q >= most) break; }
    }
  }
  G.gran = gl; G.npts = npts; if (worn) G.crease = worn.creases;
  if (lv === 'L' || o.tex) G.dots = dots(I.flat(calm, 3), r, 6, { not: [npts], seed, chance: 0.7 });   // the calm outline: a coarse polygon is enough to keep dots off the edge
  if (lv === 'L') G.hatch = contour(out.base, { rows: 2, step: 4.4, w: 0.9, seed, span: 1.1 });
  return G;
}
/** a lymphocyte painted: the body with what lies in its cytoplasm, the nucleus, its granules */
function lymphParts(G, T, P, lv, r, a, node, N, K) {
  const { cy, cn, ink, e } = T, ca = Math.cos(a), sa = Math.sin(a), rim = lv === 'S' ? null : rayIn(G.npts, 0, 0, a), hd = Math.max(r * 0.47, rim ? rim.t + r * 0.09 : 0), hx = ca * hd, hy = sa * hd;   // the centrosome's place, clear of the nucleus
  let pre = '';
  if (lv === 'L') {
    const deg = a / D2R, mitoAt = (t, len, w) => { const out = I.rayHit(G.sh.pts, 0, 0, t).t, q = rayIn(G.npts, 0, 0, t), nIn = q ? q.t : 0; if (out - nIn < r * 0.16) return ''; const m = (nIn + out) / 2 + r * 0.015; return mito(Math.cos(t) * m, Math.sin(t) * m, r * len, r * w, t / D2R + 90, cy, ink); };
    pre += dotPath(G.dots, stipInk(cy), 1.2, e < 1 ? 0.35 : 0.55) + `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>`;
    pre += golgi(hx - ca * r * 0.07, hy - sa * r * 0.07, r * 0.085, deg + 180, ink) + centrosome(hx + ca * r * 0.05, hy + sa * r * 0.05, r * 0.032, ink);
    pre += K.id === 'n' ? mitoAt(a + 2.12, 0.2, 0.045) + mitoAt(a - 2.16, 0.17, 0.042) : mitoAt(a + 1.25, 0.2, 0.045) + (K.id === 'b' ? '' : mitoAt(a - 1.4, 0.17, 0.042));
  } else if (G.dots) pre += dotPath(G.dots, stipInk(cy), 1.2, e < 1 ? 0.35 : 0.55);
  if (G.crease) pre += `<path class="fk-b-tex fk-crease" d="${G.crease}" fill="${ink}" opacity="0.8"/>`;
  const c = retoned(cn, N.tone);
  return {
    body: bodySvg(G.body, cy, ink, P, lv, { node, pre }),
    nuclei: [{ x: G.nuc.x, y: G.nuc.y, R0: G.nuc.R0, c, svg: nucSvg(G.nuc.G, c, ink, e, node, { nucleoli: N.nucleoli, cyt: cy }) }],
    post: granSvg(G.gran, e, lv),
  };
}
/**
 * The mark of FOXP3, the factor that makes a T cell regulatory: one deep band along the envelope of the nucleus with a
 * lobed inner edge, high on one flank (below, it would be a smile), where neither the hof nor the shade lies. A mass on
 * the rim is told in grey from a killer's dots and from the shade of a plain nucleus; it pales with the cell.
 */
function foxp3Svg(nuc, seed, lv, hof, T) {
  const R = I.rng(seed * 19 + 3), rf = nuc.G.rf, turn = 1.72 + R() * 0.3, mid = Math.sin(hof + turn) < Math.sin(hof - turn) ? hof + turn : hof - turn, w = 0.98 + R() * 0.14, n = lv === 'S' ? 7 : 12, ph = R() * 6, sk = 0.7 + R() * 0.6, pts = [];
  const P = (a, q) => { const d = rf(a) * q; return [nuc.x + Math.cos(a) * d, nuc.y + Math.sin(a) * d]; };
  for (let j = 0; j <= n; j++) pts.push(P(mid - w + (2 * w * j) / n, 0.94));
  for (let j = n - 1; j >= 1; j--) { const u = j / n; pts.push(P(mid - w + 2 * w * u, 0.94 - 0.33 * Math.pow(Math.sin(Math.PI * Math.pow(u, sk)), 0.7) * (1 + 0.14 * Math.sin(u * 13 + ph)))); }
  return `<path class="fk-foxp3" d="${I.toD(I.spline(pts, true, 0.5), 1)}" fill="${mix(T.cn.core, T.ink, lv === 'S' ? 0.35 : 0.15)}"${lv === 'S' ? '' : ' opacity="0.86"'}/>`;
}
/**
 * The memory sign: a soft pale band in the cell's own hue drawn round it with a brush, uneven in its course and in its
 * breadth, clear of the membrane and of receptors that stand `clear` px off it.
 * (An even hairline ring in dark blue is recognition's: marks.js.)
 */
function memoryRing(r, cy, seed, clear = 0) {
  const w = Math.max(1.3, r * 0.09), at = r + Math.max(2.1, r * 0.17, clear) + w / 2;
  return I.memo(`mem/${f2(r)}/${f2(clear)}/${seed}/${cy.deep}/${cy.core}`, () => {
    const R = I.rng(seed * 23 + 1), p1 = R() * 6, p2 = R() * 6, sag = Math.min(1.8, r * 0.022), rf = (sg) => (t) => at + sag * (Math.sin(2 * t + p1) + 0.7 * Math.sin(3 * t + p2)) + (sg * w * (1 + 0.42 * Math.sin(t + p2) + 0.2 * Math.sin(5 * t + p1))) / 2;
    return `<path class="fk-memory" d="${I.toD(fromFn(rf(1), 16), 1)}${I.toD(fromFn(rf(-1), 16), 1)}" fill="${mix(cy.deep, cy.base, 0.45)}" fill-rule="evenodd" stroke="${mix(cy.deep, cy.core, 0.3)}" stroke-width="${f2(Math.max(0.4, r * 0.014))}"/>`;
  });
}

/**
 * Lytic granules massed at a contact (aheadOf()): n of them, gr px in radius, in two uneven rows behind the membrane, the
 * first clear of it by most of a granule, to one side or the other by the seed. → [[x, y], ...] about the cell's centre
 */
function massed({ a, d }, r, gr, n, { pol = a, seed = 1 } = {}) {
  const c = Math.cos(a), s = Math.sin(a), flip = seed % 2 ? 1 : -1, lean = Math.sin(pol - a) * 0.12, front = d - gr * 1.75;
  const at = n < 4 ? [[0, -0.16], [0.03, 0.14], [0.25, -0.03]] : [[0, -0.3], [0.03, 0.25], [0.26, 0.1], [0.02, -0.02], [0.24, -0.17], [0.26, 0.38], [0.05, 0.51]];
  return at.slice(0, n).map(([u, v]) => { const p = front - u * r, q = (v * flip + lean) * r; return [c * p - s * q, s * p + c * q]; });
}

const T_KIND = { cd8: LYMPH.cd8, cd4: LYMPH.cd4, treg: LYMPH.treg };
/**
 * T cell at cell scale: a lymphocyte, nearly all nucleus.
 *   kind     'cd8' killer (blue) | 'cd4' helper (a paler blue, its small nucleus in a wide rim) | 'treg' regulatory (slate violet)
 *   state    'resting' (default) | 'naive' (never met its target: its kind's tones a step paler, smooth, the nucleus
 *            nearly filling it in a thin uneven rim) |
 *            'dying' (apoptosis: shrunken, three low blebs, the nucleus in dense fragments; takes dyingCell's
 *            blebs, fragments and bodies) |
 *            'activated' (a blast: larger, crawling toward `polarity`, granules massed at the front; pressed on a wall or a
 *            cell on the side it faces, it is a dome spread on its contact, the granules in two rows behind it) |
 *            'memory' (resting, with the guide's memory sign: a soft ring in the cell's own hue outside the membrane) |
 *            'exhausted' (drained of colour and slack: hollows in its outline with a crease running in from each, none
 *            in a contact, a shrunken nucleus, PD-1 pins all round, no microvilli and no granules; `grade`) |
 *            'dividing' (pinched in two along `ang`, a nucleus in each half; r is the mother's radius, the cell is
 *            2.2 r long and about 1.05 r wide)
 *   granules 'auto' (killer T cells of r >= 14 that are resting, activated or memory) | true (at any radius) |
 *            'rear' | false: lytic granules (ringed, dark green), each apart from the next, in the clear cytoplasm
 *            beside the nucleus: they tell a killer from a helper. An activated cell masses them at its front;
 *            'rear' puts them behind the nucleus, in the uropod, where a crawling cell carries them until it meets
 *            its target (elsewhere 'rear' is true). A memory cell keeps three, unlike in size, in one cluster. A
 *            dividing cell shows none unless asked: true or a count, two or three in each half beside its nucleus
 *   foxp3    'auto' (regulatory T cells of r >= 14) | true | false: FOXP3, the factor that makes a T cell regulatory,
 *            as dark marks on its chromatin (the sign medullaryEpi uses for AIRE)
 *   grade    exhausted cells: 0 losing function (three hollows) | 1 terminal (four deeper ones, a smaller nucleus, its
 *            washes thinned)
 *   pd1      exhausted cells: the number of PD-1 pins (8), or false
 *   car      true (8 pins) | [deg]: CAR pins on the membrane, for a CAR T cell
 *   polarity deg (screen): the way an activated cell crawls (default -30, or toward the cell it is pressed on)
 *   ang      deg (screen): a dividing cell's axis, from the first daughter to the second
 *   flat, on, gap, hof   pressed on a wall or on another cell, and the way its clear cytoplasm faces (see the head
 *            of this file); with `on` the cell spreads on the other's surface, its granules at the contact
 * → { grp, x, y, r, edge, at: { nucleus, granules, pins }, pins: group | null, body, nucleus, face, faceDist }
 *   dividing: at also has nuclei [a, b] and halves [a, b], each { x, y, r, nuc, nr } (a daughter's centre and
 *   half-width, its nucleus centre and radius), for marks on either daughter
 */
export function tCell(p, { x, y, r = 16, kind = 'cd8', state = 'resting', grade = 0, emph = 'subject', granules = 'auto', foxp3 = 'auto', pd1 = 8, car = false, polarity = null, ang = -30, seed = 1, lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, hof: hofO = null, level = null, opacity, ...dying } = {}) {
  const K = T_KIND[kind] || T_KIND.cd8;
  if (state === 'dividing') return dividing(p, { x, y, r, ang, emph, opacity, entity: K.entity, cls: `${K.cls} fk-t-dividing`, lw, seed, level, granules: granules === 'auto' ? 0 : granules });
  if (state === 'dying' || state === 'apoptotic') return apoptotic(p, { x, y, r, k: 0.84, rot: seed * 1.7, entity: K.entity, cls: `${K.cls} fk-t-dying`, emph, lw, seed, level, opacity, lymph: true, ...dying });
  const tired = state === 'exhausted', T = tonesOf(p, K.entity, emph, tired ? (grade ? 'spent' : emph === 'subject' ? 0.5 : 0.35) : 0, null, r);
  const act = state === 'activated', lv = level || levelIn(p, act ? r * 1.2 : r), P = penOf(r, lw), press = pressOf(on, x, y, r, gap), pol = (polarity ?? (press ? press.toward / D2R : -30)) * D2R;
  const wantG = granules === 'auto' ? kind === 'cd8' && r >= 14 && /^(resting|activated|memory)$/.test(state) : !!granules && state !== 'exhausted';
  // the hof faces the upper left at rest, turned by the seed, and the way it crawls when activated
  // (given: `hof`; pressed on another cell: toward it, so that its granules lie at the contact and its nucleus behind)
  // (a worn cell's is the side it is or was held on, the first of its contacts)
  const held = tired ? [...(flat ? [flat].flat().map((q) => q.ang * D2R) : []), ...(press ? [press.toward] : []), ...(hofO != null ? [hofO * D2R] : [])] : [], worn = tired ? wornOf(r, seed, grade, held) : null;
  const hof = act ? pol : hofO != null ? hofO * D2R : press ? press.toward : held.length ? held[0] : hofBy(seed, kind === 'treg' ? 32 : 78);
  // a naive cell is its kind's own in a thinner wash: the nucleus a step paler (less so where the emphasis has lightened it already), the narrow rim nearly paper
  if (state === 'naive') { const thin = (c, k) => ({ ...c, base: mix(c.base, c.paper, k), deep: mix(c.deep, c.paper, k * 0.9), core: mix(c.core, c.deep, k) }); T.cy = thin(T.cy, 0.5); T.cn = thin(T.cn, T.e >= 0.999 ? 0.5 : T.e >= 0.4 ? 0.28 : 0.15); }
  const ahead = act ? aheadOf(pol, r, flat, press) : null;   // the contact it has crawled into, if any
  const N = nucOpt(nucO, act ? [-Math.cos(pol) * r * 0.32, -Math.sin(pol) * r * 0.32] : [0, 0], r);
  const naive = state === 'naive', nf = naive ? 0.79 : state === 'memory' ? 0.7 : tired ? (grade ? 0.5 : 0.57) : act ? 0.56 : press ? 0.62 : K.nf;
  const off = act ? 0 : tired ? (grade ? 0.12 : 0.08) : press ? 0.22 : naive ? 0.07 : state === 'memory' ? 0.09 : K.off;
  let gran = null;
  if (wantG) {
    const big = lv === 'S' ? 1.05 : 1.4;
    if (ahead && granules !== 'rear') gran = { spots: massed(ahead, r, granR(r, lv, big), r < 14 ? 3 : lv === 'L' ? 7 : 5, { pol, seed }), big };
    else if (act) {
      // massed at the front, or ('rear') behind the nucleus in the uropod, clear of both
      const sp = granules === 'rear' ? [[1.2, Math.PI], [1.02, Math.PI + 0.14], [1.02, Math.PI - 0.14], [0.98, Math.PI + 0.42], [0.98, Math.PI - 0.42]].slice(0, r < 16 ? 3 : 5) : [[0.62, -0.42], [0.86, -0.1], [0.84, 0.24], [0.6, 0.5], lv === 'S' ? [0.42, 0.06] : [0.67, 0.05], [0.86, -0.42], [0.8, 0.56]].slice(0, r < 14 ? 3 : lv === 'L' ? 7 : 5);
      gran = { spots: sp.map(([d, da]) => [Math.cos(pol + da) * r * d, Math.sin(pol + da) * r * d]), big };
    } else if (state === 'memory') {
      // a few left, unlike in size, together on one side of the nucleus
      const sg = seed % 2 ? 1 : -1; gran = { spots: [[0.6, 4, 1.06], [0.78, 22, 0.9], [0.77, -9, 0.76]].map(([d, da, k]) => [Math.cos(hof + sg * da * D2R) * r * d, Math.sin(hof + sg * da * D2R) * r * d, k]) };
    } else gran = { n: lv === 'L' ? 7 : lv === 'M' ? 5 : r >= 16 ? 3 : 2 };
  }
  const crawl = act ? { pol, k: 1.2, lead: 0.17, ruffle: 0.035, uropod: 0.24 } : null;
  const tex = stippled(p, r, lv), key = `ly/${K.id}/${f2(r)}/${lv}/${state}${grade || ''}/${seed}/${f2(hof)}/${flatKey(flat, press)}/${N.key}/${wantG ? granules : 0}/${tex ? 1 : 0}`;
  const G = I.memo(key, () => lymphGeo({ K, r, lv, tex, seed, hof, crawl, ahead, worn, flat, press, N, nf, off, dent: naive ? 0.07 : tired ? (grade ? 0.3 : 0.2) : K.dent, gran, smooth: naive }));
  const wantF = foxp3 === 'auto' ? kind === 'treg' && r >= 14 : !!foxp3;
  if (wantF || tired) N.nucleoli = false;   // (a nucleolus beside FOXP3's marks would make a pair of eyes; a worn nucleus shows none)
  const parts = lymphParts(G, T, P, lv, r, hof, p, N, K);
  const nuc = G.nuc, nr = nuc.R0;
  if (wantF) parts.post += foxp3Svg(nuc, seed, lv, hof, T);
  if (state === 'memory') parts.post += memoryRing(r, T.cy, seed);
  const grp = place(p, K.cls + (state !== 'resting' ? ` fk-t-${state}` : ''), opacity, x, y, parts);
  const at = { nucleus: [x + nuc.x, y + nuc.y], granules: G.gran.map(([gx, gy]) => [x + gx, y + gy]), pins: [] };
  const cell = finish(grp, x, y, r, G.sh, P, T.ink, at, parts.nuclei, T.cn, { pins: null, ...contactOf(x, y, G.contact) });
  if (state === 'exhausted' && pd1) {
    cell.pins = pinGroup(grp);
    const n = pd1 === true ? 8 : pd1;
    for (const deg of strewn(n, seed, 12)) { const [px, py, a] = cell.edge(deg); at.pins.push(pd1Pin(cell.pins, { x: px, y: py, ang: a, len: Math.max(3, r * 0.26), r: Math.max(1.8, r * 0.11), emph }).tip); }
  }
  if (car) {
    cell.pins = cell.pins || pinGroup(grp);
    const list = car === true ? Array.from({ length: 8 }, (_, i) => (i * 360) / 8 - 68) : car;
    for (const a0 of list) { const [px, py, a] = cell.edge(a0); at.pins.push(carPin(cell.pins, { x: px, y: py, ang: a, size: Math.max(6, r * 0.44), emph }).tip); }
  }
  return cell;
}
/**
 * A cell dividing: pinched in two along `ang`, a nucleus in each half, drawn as large as the whole cell would be at its
 * radius. A nucleus just formed has no nucleolus yet (two with one each are a pair of eyes). A lymphocyte (T or B) by
 * default; `shape` gives another cell's proportions; granules: true or a count, lytic granules in each half (its nucleus
 * then stands a little back from its pole). → the cell, with at.nuclei, at.granules and at.halves [{ x, y, r, nuc, nr }]
 */
function dividing(p, { x, y, r, ang, emph, opacity, entity, cls, lw = null, seed = 1, level = null, shape = null, turn = null, hatch = null, granules = 0 }) {
  const T = tonesOf(p, entity, emph, 0, turn, r), lv = level || levelIn(p, r), nlv = lv === 'L' && r * 0.36 < 50 ? 'M' : lv, tex = stippled(p, r, lv), P = penOf(r * 0.6, lw), ax = ang * D2R;
  const S = shape || { a: 0.74, b: 0.36, d: 0.52, nr: 0.36, hr: 0.55, wob: 0, style: 'lymph' }, across = r * 0.55 < 14, ng = granules ? Math.max(1, Math.min(3, granules === true ? (r >= 26 ? 3 : 2) : Math.round(+granules) || 2)) : 0;
  const G = I.memo(`div/${entity}/${f2(r)}/${lv}${tex ? 't' : ''}/${f2(ax)}/${seed}/${S.a}/${hatch ? JSON.stringify(hatch) : ''}/${ng}`, () => {
    const R = I.rng(seed * 5 + 3), ph = R() * 6;
    const rf = (a) => r * (S.a + S.b * Math.cos(2 * (a - ax))) * (1 + S.wob * Math.sin(3 * a + ph) + 0.012 * Math.sin(5 * a + ph * 2));
    const sh = shapeOf(fromFn(rf, lv === 'S' ? 24 : 40), r), nr = r * S.nr * (ng ? 0.9 : 1), dn = S.d - (ng ? 0.05 : 0);
    // each daughter's nucleus is a little flattened toward the furrow, as if the two had just parted
    const nuc = [-1, 1].map((sg, i) => {
      const face = ax + (sg < 0 ? 0 : Math.PI), p3 = R() * 6;
      const kk = i ? 0.9 : 1.06, nrf = (t) => nr * kk * (1 - 0.13 * gauss(wrapA(t - face), 0.8) + 0.05 * Math.sin((i ? 3 : 2) * t + p3));
      return { x: sg * Math.cos(ax) * r * dn, y: sg * Math.sin(ax) * r * dn, R0: nr, rf: nrf, G: nucGeo(nrf, nr, { lv: nlv, style: S.style, seed: seed + i * 3 + 1, n: 16 }) };
    });
    // granules: midway between the nucleus and the membrane, about the pole, the two halves unlike
    const gran = nuc.map((n, i) => (ng > 2 ? [[-62, 1.05], [-27, 0.85], [40, 1]] : [[-50, 1], [26, 0.9]]).slice(0, ng).map(([da, k]) => { const t = ax + (i ? 0 : Math.PI) + (i ? da : -da * 0.8 + 14) * D2R, a = n.rf(t), b = I.rayHit(sh.pts, n.x, n.y, t).t, d = (a + b) / 2 - r * 0.01; return [n.x + Math.cos(t) * d, n.y + Math.sin(t) * d, granR(r, lv) * 0.9 * k]; }));
    const stip = tex ? dots(I.flat(sh.ch, 2), r, 6, { not: nuc.map((n) => I.flat(I.ellipse(n.x, n.y, nr * 1.12, nr * 1.12), 3)), seed, chance: 0.65 }) : '';
    // a subclone's pattern, over both daughters
    const pattern = hatch ? patternD(hatch, sh.pts, r * 0.6, across ? [] : nuc.map((n) => I.flat(I.ellipse(n.x, n.y, nr * 1.1 + 1, nr * 1.1 + 1), 3))) : '';
    return { sh, body: bodyGeo(sh, lv, { k: 0.12 }), nuc, stip, pattern, gran: gran.flat() };
  });
  const nuclei = G.nuc.map((n) => ({ x: n.x, y: n.y, R0: n.R0, svg: nucSvg(n.G, T.cn, T.ink, T.e, p, { cyt: T.cy }) }));
  const pat = patternSvg(G.pattern, T.cy, T.ink);
  const grp = place(p, cls, opacity, x, y, { body: bodySvg(G.body, T.cy, T.ink, P, lv, { node: p, pre: across ? '' : pat || (G.stip ? dotPath(G.stip, stipInk(T.cy), 1.2, T.e < 1 ? 0.35 : 0.55) : '') }), nuclei, post: (across ? pat : '') + granSvg(G.gran, T.e, lv) });
  const halves = G.nuc.map((n) => ({ x: x + n.x, y: y + n.y, r: r * S.hr, nuc: [x + n.x, y + n.y], nr: n.R0 }));
  const nucs = halves.map((h) => h.nuc);
  return finish(grp, x, y, r, G.sh, P, T.ink, { nucleus: nucs[0], nuclei: nucs, halves, granules: G.gran.map(([gx, gy]) => [x + gx, y + gy]), pins: [] }, nuclei, T.cn, { pins: null });
}
/** killer (CD8) T cell: tCell({ kind: 'cd8' }); blue at full strength, with granules from r = 14 */
export function killerT(p, { r = 16, emph = 'subject', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'cd8' });
}
/** helper (CD4) T cell: tCell({ kind: 'cd4' }); a paler blue, no granules */
export function helperT(p, { r = 16, emph = 'subject', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'cd4' });
}
/** regulatory T cell: tCell({ kind: 'treg' }); slate violet, FOXP3 on its chromatin from r = 14 */
export function regT(p, { r = 16, emph = 'context', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'treg' });
}
/** CAR T cell: a killer T cell carrying CAR pins (scFv heads on hinges) */
export function carT(p, { car = true, ...o } = {}) {
  return tCell(p, { ...o, kind: 'cd8', car });
}

/**
 * One of a B cell's receptors on its rim, len px tall: a Y in the rim's ochre, a small sign that leaves the cell its
 * round outline; from r = 60 marks.js's bcrPin, with its binding ends in orange. → its tip
 */
function rimY(p, { x, y, ang, len, r, emph }) {
  if (r >= 60) return bcrPin(p, { x, y, ang, size: len / 1.2, emph }).tip;
  const T = tonesOf(p, 'bCell', emph, 0, null, r), a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a), P = (u, v) => `${f1(x + ux * u - uy * v)} ${f1(y + uy * u + ux * v)}`, L = Math.max(4, len), w = Math.max(1, Math.min(2.2, L * 0.24)), sp = L * 0.46;
  const d = `M${P(-0.6, 0)}L${P(L * 0.46, 0)}L${P(L, -sp)}M${P(L * 0.46, 0)}L${P(L, sp)}`, line = (col, k) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(k)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  put(p, L < 5.4 ? line(mix(T.cn.core, T.ink, 0.35), 1.35) : line(T.ink, w + 1.5) + line(mix(T.cy.deep, T.cn.base, 0.35), w), { class: 'fk-pin' });
  return [x + ux * L, y + uy * L];
}
/**
 * B cell: a lymphocyte in ochre whose receptors are antibodies anchored in its membrane (BCR pins: a Y, arms out).
 * Rounder and smoother than a T cell, its nucleus nearly round. state 'resting' | 'memory' (the ring of the memory sign) |
 * 'activated' (a blast crawling to `polarity`, a dome on what it is pressed on, as tCell's) | 'dividing' (pinched in two along `ang`, a nucleus in each half, no
 * pins: tCell's dividing return) | 'dying' (apoptosis, as tCell's). bcr: 'auto' (five or six from r = 16, unevenly spaced) | count | false.
 * flat, on, gap, hof: as tCell takes them; no receptor stands in the contact.
 */
export function bCell(p, { x, y, r = 17, state = 'resting', bcr = 'auto', emph = 'subject', polarity = null, ang = -30, seed = 1, lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, hof: hofO = null, level = null, opacity, ...dying } = {}) {
  const K = LYMPH.b;
  if (state === 'dividing') return dividing(p, { x, y, r, ang, emph, opacity, entity: 'bCell', cls: 'fk-b-cell fk-b-dividing', lw, seed, level });
  if (state === 'dying' || state === 'apoptotic') return apoptotic(p, { x, y, r, k: 0.84, rot: seed * 1.7, entity: 'bCell', cls: 'fk-b-cell fk-b-dying', emph, lw, seed, level, opacity, lymph: true, ...dying });
  const act = state === 'activated', T = tonesOf(p, 'bCell', emph, 0, null, r), lv = level || levelIn(p, act ? r * 1.18 : r), tex = stippled(p, r, lv), P = penOf(r, lw), press = pressOf(on, x, y, r, gap), pol = (polarity ?? (press ? press.toward / D2R : -30)) * D2R;
  const hof = act ? pol : hofO != null ? hofO * D2R : press ? press.toward : hofBy(seed + 1);
  const N = nucOpt(nucO, act ? [-Math.cos(pol) * r * 0.28, -Math.sin(pol) * r * 0.28] : [0, 0], r);
  const crawl = act ? { pol, k: 1.18, lead: 0.14, ruffle: 0.03, uropod: 0.16 } : null;
  const G = I.memo(`ly/b/${f2(r)}/${lv}/${state}/${seed}/${f2(hof)}/${flatKey(flat, press)}/${N.key}${tex ? '/t' : ''}`, () => lymphGeo({ K, r, lv, tex, seed, hof, crawl, ahead: act ? aheadOf(pol, r, flat, press) : null, flat, press, N, nf: act ? 0.58 : state === 'memory' ? 0.72 : press ? 0.64 : K.nf, off: act ? 0 : press ? 0.2 : K.off, dent: K.dent, gran: null }));
  const parts = lymphParts(G, T, P, lv, r, hof, p, N, K);
  const n = bcr === 'auto' ? (r >= 16 ? 5 + (seed % 2) : 0) : bcr || 0;
  if (state === 'memory') parts.post += memoryRing(r, T.cy, seed, n ? r * 0.27 : 0);
  const grp = place(p, 'fk-b-cell', opacity, x, y, parts);
  const at = { nucleus: [x + G.nuc.x, y + G.nuc.y], pins: [] };
  const cell = finish(grp, x, y, r, G.sh, P, T.ink, at, parts.nuclei, T.cn, { pins: null, ...contactOf(x, y, G.contact) });
  if (n) cell.pins = pinGroup(grp);
  // no receptor stands in a contact: a pressed cell's pins keep to its free surface
  const shut = (deg) => inFlat(flat, deg * D2R, 0.75) || (press && Math.cos(deg * D2R - press.toward) > 0.6);
  const R = I.rng(seed * 29 + 3);
  for (const deg of n ? strewn(n, seed, -68) : []) { if (shut(deg)) continue; const [px, py, a] = cell.edge(deg); at.pins.push(rimY(cell.pins, { x: px, y: py, ang: a + (R() - 0.5) * 26, len: r * 0.215, r, emph })); }
  return cell;
}

/**
 * plasma cell: a B cell turned antibody factory. An egg with its nucleus at the narrow end, the chromatin in blocks
 * round the rim (the "clock face"), a pale Golgi zone beside it and stacked rough ER filling the rest (kept at
 * every size). ang (deg): its long axis, nucleus end first. secreting: antibodies leaving its far end (from r = 16).
 */
export function plasmaCell(p, { x, y, r = 24, ang = 200, secreting = true, emph = 'subject', seed = 4, lw = null, level = null, opacity } = {}) {
  const T = tonesOf(p, 'plasma', emph, 0, null, r), lv = level || levelIn(p, r), P = penOf(r, lw), a = ang * D2R, { cy, cn, ink, e } = T;
  const G = I.memo(`pl/${f2(r)}/${lv}/${f2(a)}/${seed}`, () => {
    const R = I.rng(seed), ph = R() * 6;
    // an egg r long and 0.74 r across, narrower at the nucleus's end
    const rf = (t) => { const d = wrapA(t - a), c = Math.cos(d), s = Math.sin(d); return r * (0.95 / Math.sqrt(c * c + (s * s) / 0.55)) * (1 - 0.05 * c) * (1 + 0.012 * Math.sin(3 * t + ph)); };
    const sh = shapeOf(fromFn(rf, lv === 'S' ? 12 : 20), r);
    const nr = r * 0.4, nc = [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42], nrf = (t) => nr * (1 + 0.03 * Math.sin(2 * t + 1));
    // the Golgi zone: a pale island beside the nucleus, toward the middle of the cell
    const gz = [-Math.cos(a) * r * 0.1, -Math.sin(a) * r * 0.1];
    const golgiD = I.toD(fromFn((t) => r * 0.2 * (1 + 0.25 * Math.cos(2 * (t - a)) + 0.08 * Math.sin(3 * t)), lv === 'S' ? 6 : 10, 0.5, gz[0], gz[1]), 1);
    // rough ER: stacked cisternae that follow the outline, from the Golgi zone outward
    let er = ''; const rows = lv === 'L' ? 6 : lv === 'M' ? 3 : 2;
    for (let k = 0; k < rows; k++) {
      const f = (lv === 'S' ? 0.52 : 0.38) + (k / rows) * (lv === 'S' ? 0.36 : 0.52), a0 = a + 1.0 + k * 0.06, a1 = a + TAU - 1.0 - k * 0.06, m = lv === 'S' ? 12 : 22;
      let pen = false;
      for (let j = 0; j <= m; j++) { const t = a0 + ((a1 - a0) * j) / m, q = rf(t) * f + (gz[0] * Math.cos(t) + gz[1] * Math.sin(t)) * (1 - f), brk = lv !== 'S' && (j + k * 3) % 8 === 7; if (brk) { pen = false; continue; } er += `${pen ? 'L' : 'M'}${f1(Math.cos(t) * q)} ${f1(Math.sin(t) * q)}`; pen = true; }
    }
    return { sh, body: bodyGeo(sh, lv), nc, nr, golgiD, gz, er, rf, hatch: lv === 'L' ? contour(rf, { seed, span: 1 }) : '', nuc: nucGeo(nrf, nr, { lv, style: 'clock', seed: seed + 2, }) };
  });
  let pre = `<path d="${G.golgiD}" fill="${cy.paper}" opacity="0.85"/><path d="${G.er}" fill="none" stroke="${mix(cy.core, ink, 0.3)}" stroke-width="${lv === 'L' ? 1.5 : lv === 'M' ? 1.1 : 1}" stroke-linecap="round" stroke-linejoin="round" opacity="${lv === 'S' ? 0.85 : 0.7}"/>`;
  if (lv === 'L') pre += golgi(G.gz[0], G.gz[1], r * 0.07, ang, ink, 3) + `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>`;
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const grp = place(p, 'fk-plasma', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], golgi: [x + G.gz[0], y + G.gz[1]], antibodies: [] };
  const cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn);
  if (secreting && r >= 16) {
    const ca = Math.cos(a), sa = Math.sin(a), ry = r * 0.74;
    for (const [u, v, da] of [[-1.22, -0.46, -24], [-1.36, 0.24, 12], [-1.06, 0.8, 38]]) {
      const sx = x + r * u * ca - ry * v * sa, sy = y + r * u * sa + ry * v * ca;
      yPin(grp, { x: sx, y: sy, ang: ang + 180 + da, size: Math.max(4, r * 0.17), variant: 'antibody', emph });
      at.antibodies.push([sx, sy]);
    }
  }
  return cell;
}

/**
 * NK (natural killer) cell: a large granular lymphocyte in orange ochre. More cytoplasm than a T cell, a
 * kidney-shaped nucleus pushed to one side, and big lytic granules (the killer T cell's payload) round the rest.
 * granules: 'round' (default: strewn through the cytoplasm) | 'contact' (the same number gathered behind the face it is
 * pressed on its target with, or behind the side `hof` faces: an NK cell killing) | false.
 * flat, on, gap, hof: as tCell takes them (an NK cell pressed flat on its target).
 */
export function nkCell(p, { x, y, r = 19, seed = 5, granules = 'round', emph = 'subject', lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, hof: hofO = null, level = null, opacity } = {}) {
  const K = LYMPH.nk, T = tonesOf(p, 'nk', emph, 0, null, r), lv = level || levelIn(p, r), tex = stippled(p, r, lv), P = penOf(r, lw), press = pressOf(on, x, y, r, gap);
  // (killing, it turns its clear cytoplasm to the contact, and its nucleus lies behind)
  const hof = hofO != null ? hofO * D2R : press ? press.toward : granules === 'contact' && flat ? [flat].flat()[0].ang * D2R : hofBy(seed + 1, 70), N = nucOpt(nucO, [0, 0], r);
  const gran = { n: !granules ? 0 : lv === 'S' ? (r < 13 ? 0 : r < 20 ? 4 : 5) : lv === 'M' ? 8 : 11, big: lv === 'S' ? 1.3 : 1.25, round: true };
  if (granules === 'contact' && gran.n) {
    // two uneven rows behind the pressed face: [along it, back from it, size]
    const on1 = press ? { a: press.toward, d: Math.min(r, press.lim(press.toward)) } : flat ? { a: [flat].flat()[0].ang * D2R, d: [flat].flat()[0].d } : { a: hof, d: r * 0.96 }, c = Math.cos(on1.a), s = Math.sin(on1.a);
    const rows = lv === 'S' ? [[-0.33, 0.2, 1], [-0.02, 0.18, 1.05], [0.3, 0.2, 0.95], [-0.16, 0.45, 0.95], [0.17, 0.44, 1]] : [[-0.36, 0.17, 1.05], [-0.13, 0.16, 1.2], [0.1, 0.18, 0.95], [0.33, 0.16, 1.15], [-0.25, 0.36, 0.95], [0, 0.37, 1.1], [0.23, 0.36, 1], [0.47, 0.33, 0.85], [-0.48, 0.34, 0.9], [-0.12, 0.54, 0.9], [0.55, 0.16, 0.9]];
    gran.spots = rows.slice(0, gran.n).map(([v, u, k]) => [c * (on1.d - u * r) - s * v * r, s * (on1.d - u * r) + c * v * r, k]);
  }
  const G = I.memo(`ly/n/${f2(r)}/${lv}/${seed}/${f2(hof)}/${flatKey(flat, press)}/${N.key}/${gran.n ? granules : 0}${tex ? '/t' : ''}`, () => lymphGeo({ K, r, lv, tex, seed, hof, crawl: null, flat, press, N, nf: K.nf, off: press ? 0.26 : K.off, dent: K.dent, gran: gran.n ? gran : null }));
  const parts = lymphParts(G, T, P, lv, r, hof, p, N, K);
  const grp = place(p, 'fk-nk', opacity, x, y, parts);
  const at = { nucleus: [x + G.nuc.x, y + G.nuc.y], granules: G.gran.map(([gx, gy]) => [x + gx, y + gy]) };
  return finish(grp, x, y, r, G.sh, P, T.ink, at, parts.nuclei, T.cn, contactOf(x, y, G.contact));
}

/**
 * thymocyte: a developing T cell, round and nearly all nucleus. lineage 'dp' (double positive: carries CD4 and CD8;
 * a nucleus of grey slate in the palest blue) | 'cd4' | 'cd8'. state 'alive' | 'dying' (apoptosis, as tCell's: low blebs, the
 * nucleus in dense fragments; takes dyingCell's blebs, fragments, bodies and shrink: about 1 keeps its surface where
 * receptors drawn on the living cell stand). pins: angles (deg) | true (seven to
 * nine, unevenly spaced) for receptor pins on its membrane, drawn in their own group (returned as `pins`; their tips
 * in at.pins). flat, on, gap, hof: as tCell takes them.
 */
export function thymocyte(p, { x, y, r = 34, lineage = 'dp', state = 'alive', emph = 'subject', pins = null, seed = 1, lw = null, flat = null, on = null, gap = 3, hof: hofO = null, level = null, opacity, shrink = 0.84, ...dying } = {}) {
  const K = LYMPH.thy, entity = lineage === 'dp' ? 'thymocyte' : lineage;
  let cell;
  if (state === 'dying' || state === 'apoptotic') cell = apoptotic(p, { x, y, r, k: shrink, rot: seed * 1.7 + 0.6, entity, cls: 'fk-thymocyte fk-thymocyte-dying', emph, lw, seed, level, opacity, lymph: true, ...dying });
  else {
    const T = tonesOf(p, entity, emph, 0, null, r), lv = level || levelIn(p, r), tex = stippled(p, r, lv), P = penOf(r, lw), press = pressOf(on, x, y, r, gap);
    const hof = hofO != null ? hofO * D2R : press ? press.toward : hofBy(seed + 2), N = nucOpt(null, [0, 0], r), nf = K.nf + 0.07 * Math.max(0, Math.min(1, (30 - r) / 10));   // (in a crowd the nucleus all but fills it)
    const G = I.memo(`ly/t/${f2(r)}/${lv}/${seed}/${f2(hof)}/${flatKey(flat, press)}${tex ? '/t' : ''}`, () => lymphGeo({ K, r, lv, tex, seed, hof, crawl: null, flat, press, N, nf, off: press ? 0.16 : K.off, dent: K.dent, gran: null }));
    const parts = lymphParts(G, T, P, lv, r, hof, p, N, K);
    cell = finish(place(p, 'fk-thymocyte', opacity, x, y, parts), x, y, r, G.sh, P, T.ink, { nucleus: [x, y], pins: [] }, parts.nuclei, T.cn, { pins: null, ...contactOf(x, y, G.contact) });
  }
  // the receptor pins in their own group, so a figure can fade them
  if (pins) {
    cell.pins = pinGroup(cell.grp);
    const list = pins === true ? strewn(r < 20 ? 6 : 7 + (seed % 3), seed, 12) : pins;
    for (const a of list) { const [px, py, n] = cell.edge(a); cell.at.pins.push(tcrPin(cell.pins, { x: px, y: py, ang: n, len: Math.max(2.2, r * 0.1) * 1.9, cup: Math.max(2.2, r * 0.1), emph }).tip); }
  }
  return cell;
}

// ------------------------------------------------------------------ tissue and tumour
/**
 * What a cell shows on its surface, counted: a ring of pins shared evenly by `mhc` MHC class I pins (`neo` of them
 * with a peptide that is not the cell's own: true for every third, or a count spread round the ring), `antigen`
 * surface-antigen pins (a count, or { n, shape }) and `pdl1` PD-L1 pins. → [{ deg, pin, shape }], for dress()
 */
function pinPlan({ mhc = 0, neo = true, antigen = 0, pdl1 = 0 }, start) {
  const m = mhc === true ? 6 : mhc || 0, ag = typeof antigen === 'object' ? antigen : { n: antigen === true ? 3 : antigen || 0 }, l = pdl1 === true ? 3 : pdl1 || 0;
  const N = m + ag.n + l, kinds = new Array(N).fill(null), out = [];
  // each kind spread round the ring among the places still free
  const spread = (n, kind, ph) => { const free = kinds.map((k, i) => (k ? -1 : i)).filter((i) => i >= 0); for (let j = 0; j < n && free.length; j++) kinds[free[Math.min(free.length - 1, Math.floor(((j + ph) * free.length) / n))]] = kind; };
  spread(ag.n, 'antigen', 0.5); spread(l, 'pdl1', 0.5);
  let i = 0; const hot = neo === true ? null : Math.min(m, neo || 0);
  for (let s = 0; s < N; s++) {
    let pin = kinds[s];
    if (!pin) { pin = (hot == null ? i % 3 === 0 : hot > 0 && Math.floor(((i + 1) * hot) / m) > Math.floor((i * hot) / m)) ? 'neo' : 'mhc'; i++; }
    out.push({ deg: (s * 360) / N + start, pin, shape: pin === 'antigen' ? ag.shape : undefined });
  }
  return out;
}
/**
 * Pins set on a drawn cell, each on its outline at `deg`: list [{ deg, pin: 'mhc' (a self peptide) | 'neo' (a peptide
 * that is not the cell's own) | 'mut' (a neoantigen, large: mutPin) | 'antigen' | 'pdl1' | 'stress' | 'key' (a keyed peptide: keyPin), role, shape, len, r }].
 * size: { len, r } for all of them (default by the cell's radius); emph: the cell's, which its pins share. They go in the cell's `pins` group; their tips
 * are pushed to at.pins and each is listed in cell.pinList as { pin, deg, grp, tip, head }.
 */
function dress(cell, grp, r, at, list, foreign = 'circle', size = null, emph = 'subject') {
  if (!list.length) return;
  cell.pins = cell.pins || pinGroup(grp);
  cell.pinList = cell.pinList || [];
  at.pins = at.pins || [];
  const len = size?.len ?? Math.max(3.5, r * 0.18), pr = size?.r ?? Math.max(2, r * 0.1);
  for (const q of list) {
    const [px, py, a] = cell.edge(q.deg, 0.4), kind = q.pin || 'mhc', o = { x: px, y: py, ang: a, len: q.len ?? len, r: q.r ?? pr, emph: q.emph || emph };
    const m = kind === 'stress' ? stressPin(cell.pins, o)
      : kind === 'antigen' ? antigenPin(cell.pins, { ...o, r: q.r ?? pr * 1.08, shape: q.shape || 'circle' })
        : kind === 'pdl1' ? pdl1Pin(cell.pins, { ...o, len: q.len ?? len * 1.25, r: q.r ?? pr * 0.95 })
          : kind === 'key' ? keyPin(cell.pins, { ...o, r: q.r ?? pr * 1.15, shape: q.shape || 'circle', role: q.role || 'hot', ...(q.mhc != null ? { mhc: q.mhc } : {}) })
            : kind === 'mut' ? mutPin(cell.pins, { ...o, role: q.role || 'hot' })
              : mhcPin(cell.pins, { ...o, role: q.role || (kind === 'neo' || kind === 'hot' ? 'hot' : 'pep'), shape: foreign });
    at.pins.push(m.tip);
    cell.pinList.push({ pin: kind, deg: q.deg, grp: m.grp, tip: m.tip, head: m.head || m.tip });
  }
}
/**
 * A pattern inside a cell's outline, the mark of a subclone: firm, even strokes of the pen that stop short of the
 * contour and of each hole (the nucleus). kind: 'diag' | 'cross' | 'bars' | 'dots', or { kind, ang, gap, w }.
 * pts: the outline as a polygon about (0, 0); holes: polygons left clear. → path data to fill
 */
function patternD(kind, pts, r, holes = []) {
  const K = typeof kind === 'object' ? kind : {}, name = typeof kind === 'string' ? kind : K.kind || 'diag';
  const gap = K.gap ?? Math.max(2.7, r * 0.33), w = K.w ?? Math.max(0.85, Math.min(1.7, r * 0.075)), k = 1 - Math.max(1.1, r * 0.1) / r;
  const polys = [pts.map(([px, py]) => [px * k, py * k]), ...holes], H = (ang) => I.hatch(polys, { ang, gap, w, even: true, phase: 0.5, min: Math.max(1.5, r * 0.12) });
  if (name === 'dots') {
    const [x0, y0, x1, y1] = I.polyBox(polys[0]), g2 = gap * 1.12, dr = Math.max(1, Math.min(2.4, r * 0.09)); let d = '', row = 0;
    for (let y = Math.floor(y0 / (g2 * 0.866)) * g2 * 0.866; y <= y1; y += g2 * 0.866, row++) for (let x = Math.floor(x0 / g2) * g2 + (row % 2 ? g2 / 2 : 0); x <= x1; x += g2) {
      if (I.edgeDist(polys[0], x, y) < dr * 0.6 || holes.some((h) => I.edgeDist(h, x, y) > -dr)) continue;
      d += circD(x, y, dr);
    }
    return d;
  }
  if (name === 'cross') return H(K.ang ?? -45) + H((K.ang ?? -45) + 90);
  if (name === 'bars') return H(K.ang ?? 0);
  return H(K.ang ?? -45);
}
const patternSvg = (d, cy, ink) => (d ? `<path class="fk-hatch" d="${d}" fill="${mix(cy.core, ink, 0.15)}"/>` : '');
/**
 * Virions inside a cell, appended to its group: spec is a count (up to 8, at the kit's places) or [[u, v]] in shares
 * of R, the radius they lie within. Small ones are one path of capsids seen as hexagons; from 5 px each is the
 * icosahedral capsid (pathogens.js). Their places on the page are pushed to `at`. → their group
 */
const VIRION_AT = [[-0.5, -0.18], [0.44, -0.36], [0.18, 0.54], [-0.36, 0.44], [0.58, 0.14], [-0.06, -0.6], [-0.62, 0.16], [0.3, 0.02]];
function virionsIn(grp, spec, R, emph, at, x, y, { size = null } = {}) {
  const list = Array.isArray(spec) ? spec : VIRION_AT.slice(0, Math.max(0, Math.min(8, spec === true ? 4 : spec)));
  const vr = size ?? Math.max(2.4, R * 0.12), e = emphOf(emph), pts = list.map(([u, v]) => [x + u * R, y + v * R]);
  at.push(...pts);
  if (vr < 5) return put(grp, virionSvg(pts.map(([vx, vy]) => virionD(vx, vy, vr)).join(''), e), { class: 'fk-virions' });
  const vg = g(grp, { class: 'fk-virions' });
  pts.forEach(([vx, vy], i) => capsid(vg, { x: vx, y: vy, r: vr, ang: i * 23, emph: e >= 0.999 ? 'subject' : e >= 0.4 ? 'context' : 'faint' }));
  return vg;
}
/**
 * virions: a cluster of virions as they lie inside an infected cell, for a figure that sets them itself.
 *   n      how many (up to 8), at the kit's places within radius r; or `at`: [[u, v]] in shares of r
 *   size   one virion's radius (default 0.12 r, at least 2.4)
 * → { grp, at: [[x, y]], r: one virion's radius }
 */
export function virions(p, { x = 0, y = 0, r = 18, n = 6, at: spots = null, size = null, emph = 'subject', opacity } = {}) {
  const at = [], grp = virionsIn(p, spots || n, r, emph, at, x, y, { size });
  if (opacity != null && opacity < 1) grp.setAttribute('opacity', opacity);
  return { grp, at, r: size ?? Math.max(2.4, r * 0.12) };
}

/**
 * A scrap of a cell that has come apart: a shred of its edge. One side is a stretch of the old membrane, still curved; the
 * others are torn cytoplasm, ragged and of no line. One in three of the larger ones holds a crumb of chromatin, at its fuller end.
 * Path data about (0, 0) for a piece of size s (half its length): { d, rim (the membrane's side, an open curve), crumb }
 */
function scrapGeo(s, seed) {
  return I.memo(`scrap/${f2(s)}/${seed}`, () => {
    const q = I.rng(seed * 131 + 7), rot = q() * TAU, c = Math.cos(rot), sn = Math.sin(rot), P = ([u, v]) => [(u * c - v * sn) * s, (u * sn + v * c) * s];
    // the membrane's side: an arc, more bent on some pieces than on others, from (-1, 0) to (1, 0) or short of it
    const sag = 0.22 + q() * 0.36, l = -1, r1 = 0.72 + q() * 0.34, m = 4, rim = Array.from({ length: m + 1 }, (_, i) => { const u = l + ((r1 - l) * i) / m, w = (u - (l + r1) / 2) / ((r1 - l) / 2); return P([u, -sag * (1 - w * w) - 0.12]); });
    // the torn side, back again: two or three tongues of unlike length with clefts between
    const n = s < 4 ? 2 : 3, torn = [], full = q() < 0.5 ? 0 : n - 1;
    for (let i = 0; i < n; i++) { const u = r1 - ((r1 - l) * (i + 0.5 + (q() - 0.5) * 0.3)) / n, h = i === full ? 0.42 + q() * 0.26 : 0.12 + q() * 0.2, w = (r1 - l) / n; torn.push(P([u + w * 0.3, h * 0.8]), P([u, h]), P([u - w * 0.26, h * (0.6 + q() * 0.2)])); if (i < n - 1) torn.push(P([u - w / 2, (q() - 0.3) * 0.16])); }
    const line = (list) => list.map(([x, y]) => `L${f1(x)} ${f1(y)}`).join(''), arc = I.spline(rim, false, 0.5), body = I.spline(torn, false, 0.5), ca = P([(l + r1) / 2 + (full ? -0.46 : 0.46) * (r1 - l) / 2, 0.06]);
    const crumb = s >= 7 && seed % 3 === 0 ? I.toD(fromFn((t) => s * 0.15 * (1 + 0.3 * Math.cos(2 * (t - rot)) + 0.12 * Math.sin(3 * t)), 9, 0.5, ca[0], ca[1]), 1) : '', rimD = I.toD(arc, 1);
    return { d: `${rimD}${line([torn[0]])}${I.toD(body, 1).replace(/^M[^C]*/, '')}Z`, rim: rimD, crumb };
  });
}
const scrapSvg = (x, y, s, seed, dense, dark, ink, lw) => { const S = scrapGeo(s, seed); return `<g transform="${tr(x, y)}"><path class="fk-debris" d="${S.d}" fill="${dense.base}" stroke="${mix(dense.base, ink, 0.45)}" stroke-width="${f2(lw * 0.6)}" stroke-linejoin="round"/>${S.crumb ? `<path d="${S.crumb}" fill="${dark}"/>` : ''}<path d="${S.rim}" fill="none" stroke="${ink}" stroke-width="${f2(lw * 1.25)}" stroke-linecap="round"/></g>`; };
/**
 * cellDebris: what a burst cell leaves, a scrap of it (membrane and cytoplasm in the dead cell's dense tone), or a
 * scatter of n scraps within `spread` px of (x, y). The cargo of a phagosome that has taken up a dead cell's remains.
 *   r        a scrap's size; entity: the dead cell's (its tone); hue, dL: a subclone's turn (cancerCell's)
 * → { grp, x, y, r, at: [[x, y, r]] (each scrap) }
 */
export function cellDebris(p, { x = 0, y = 0, r = 5, n = 1, spread = null, entity = 'cancer', seed = 1, emph = 'subject', hue = 0, dL = 0, opacity } = {}) {
  const T = tonesOf(p, entity, emph, 0, hue || dL ? { hue, dL } : null, r), { cy, cn, ink } = T, q = I.rng(seed * 17 + 3), sp = spread ?? r * 2.6;
  const dense = { base: mix(cy.base, cy.deep, 0.5) }, dark = mix(cn.deep, cn.core, 0.5), lw = Math.max(0.7, Math.min(1.2, r * 0.16)), at = [];
  let s = '';
  for (let i = 0; i < n; i++) { const a = q() * TAU, d = n > 1 ? sp * Math.sqrt((i + 0.5) / n) : 0, k = n > 1 ? 0.6 + q() * 0.6 : 1; at.push([x + Math.cos(a) * d, y + Math.sin(a) * d, r * k]); s += scrapSvg(at[i][0], at[i][1], r * k, seed + i * 3, dense, dark, ink, lw); }
  return { grp: put(p, s, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: 'fk-debris-set' }), x, y, r, at };
}
/**
 * A cell that has burst (lysis, necrosis; not the tidy death of apoptosis): pale, a bag gone slack, dented and creased
 * on two sides, its membrane torn open toward `tear` (deg) with one torn end thrown out in a long flap and the other
 * short and rolled in, its nucleus swollen and fading. The cytoplasm oozes out through the breach with a frayed
 * edge (a wedge missing from a round body is a mouth), scraps and fine grains ahead of it. width (deg): how wide the
 * breach gapes; debris: how many scraps.
 * → the cell (edge() and outline() on the slack outline, closed across the breach), with at.mouth (the middle of
 *   the breach), at.lips (its two torn ends), at.debris [[x, y, r]] and `spill`, the spilt contents' group (to fade
 *   or to send on their way). Its body is not one closed path: body.set() does not serve it.
 */
function burst(p, { x, y, r, entity, cls, tear = 0, width = 56, debris = 4, seed = 1, emph, lw, level, opacity, turn = null, rough = 1, nf = 0.4 }) {
  const style = entity === 'cancer' ? 'coarse' : LYMPHOID.test(entity) ? 'lymph' : 'fine', T = tonesOf(p, entity, emph, 0, turn, r), rs = r * 1.08, lv = level || levelIn(p, rs), tex = rs >= RULES.stipple && lv !== 'S', P = penOf(rs, lw), { cy, cn, ink, e } = T;
  const G = I.memo(`burst/${style}/${f2(r)}/${lv}${tex ? 't' : ''}/${f1(tear)}/${f1(width)}/${debris}/${seed}/${rough}/${nf}/${lw ?? ''}`, () => {
    const R = I.rng(seed * 7 + 29), rot = R() * Math.PI, ph = R() * 6, A = tear * D2R, half = (width / 2) * D2R;
    // where the bag has given: one deep dent and a lesser one, on either side of the breach's far end; flip: which lip is the flap
    const flip = R() < 0.5 ? 1 : -1, sink = [[A + flip * (1.75 + R() * 0.4), 0.15 + R() * 0.04, 0.42], [A - flip * (2.05 + R() * 0.45), 0.09 + R() * 0.03, 0.34]];
    const rf = (a) => rs * (1.02 + (0.4 + 0.6 * rough) * (0.055 * Math.sin(2 * (a - rot)) + 0.04 * Math.sin(3 * a + rot) + 0.02 * Math.sin(5 * a + ph)) - sink.reduce((u, [t, h, w]) => u + h * gauss(wrapA(a - t), w), 0));
    const n = lv === 'S' ? 26 : 46, arc = [], P2 = (a, k = 1) => [Math.cos(a) * rf(a) * k, Math.sin(a) * rf(a) * k];
    for (let i = 0; i <= n; i++) arc.push(P2(A + half + (i / n) * (TAU - 2 * half)));
    // the torn ends of the membrane: a long flap folded back outside, and a short one rolled in
    const flap = (sg) => [P2(A + sg * (half - 0.08), 1.07), P2(A + sg * (half - 0.1), 1.18), P2(A + sg * (half + 0.03), 1.27), P2(A + sg * (half + 0.2), 1.25)], roll = (sg) => [P2(A + sg * (half - 0.09), 0.98), P2(A + sg * (half - 0.12), 0.9), P2(A + sg * (half - 0.02), 0.85)];
    const line = I.spline([...(flip > 0 ? flap(1) : roll(1)).reverse(), ...arc, ...(flip > 0 ? roll(-1) : flap(-1))], false, 0.5);
    // the breach: the cytoplasm drawn back beside the short lip and oozing out under the flap, frayed all along (long tongues would be the fingers of a hand)
    const rag = [[0.05, 0.84], [0.1, 0.72], [0.17, 0.78], [0.22, 0.7], [0.3, 0.86], [0.35, 0.83], [0.42, 1.04], [0.48, 1.0], [0.55, 1.16], [0.62, 1.09], [0.7, 1.14], [0.76, 1.0], [0.83, 1.02], [0.89, 0.88], [0.95, 0.88]].map(([u, k]) => P2(A - flip * half * (1 - 2 * u), k + (R() - 0.5) * 0.06)); if (flip < 0) rag.reverse();
    // the flap is a strip of the cell's edge, with cytoplasm still on it
    const root = arc[flip > 0 ? 0 : arc.length - 1], strip = I.stroke(I.spline([root, ...flap(flip)], false, 0.5), r * 0.15, r * 0.05, null, 1);
    const arcD = I.toD(I.spline(arc, false, 0.5), 1), ragD = `L${f1(rag[0][0])} ${f1(rag[0][1])}${I.toD(I.spline(rag, false, 0.5), 1).replace(/^M[^C]*/, '')}`;
    // creases that run in from the dents
    let fold = '';
    if (r >= 18) for (const [t, h] of sink) for (const [d1, k0, k1] of h > 0.12 ? [[0.1, 0.95, 0.66], [-0.2, 0.93, 0.76]] : [[-0.06, 0.95, 0.74]]) { const u = P2(t + d1, k0), v = P2(t + d1 * 2.2, k1), m = P2(t + d1 * 0.4, (k0 + k1) / 2); fold += `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}`; }
    const calm = fromFn((t) => rf(t) * (1 - 0.26 * gauss(wrapA(t - A), half * 0.95)), 28), sh = shapeOf(fromFn(rf, lv === 'S' ? 22 : 36), rs);
    // the nucleus, pushed from the breach; the scraps on their way out, and grains of cytoplasm among them
    const nr = r * nf, nc = [-Math.cos(A) * r * 0.2, -Math.sin(A) * r * 0.2];
    const nrf = (t) => nr * (1 + 0.08 * Math.sin(2 * t + ph) + 0.06 * Math.sin(3 * t + rot) + (style === 'coarse' ? 0.03 * Math.sin(5 * t + ph) : 0)), nlv = nr >= 6 ? 'M' : 'S', nuc = nucGeo(nrf, nr, { lv: nlv, style, seed: seed + 2, n: 16, nucleoli: nr >= 6 && style === 'coarse' ? nucleoliOf(seed, 1, 0.12) : [] });   // (a body cell's small round nucleus, with a dot in it and a breach beside it, would be a fish's eye)
    const out = [[1.27, -13, 0.14], [1.36, 12, 0.085], [1.52, -3, 0.12], [1.68, 11, 0.06], [1.7, -14, 0.075], [1.2, 24, 0.05]].slice(0, Math.max(0, debris)).map(([k, da, sz]) => [...P2(A + da * D2R, k), Math.max(1.6, r * sz)]);
    let grains = '';
    for (let i = 0; i < (lv === 'S' ? 5 : 9); i++) { const a = A + (R() - 0.5) * half * 1.9, k = 1.06 + R() * 0.64, [gx, gy] = P2(a, k); grains += circD(gx, gy, Math.max(0.6, r * (0.018 + R() * 0.02))); }
    const stip = tex ? dots(I.flat(calm, 2), rs, 6, { not: [I.flat(fromFn(nrf, 16, 0.5, nc[0], nc[1]), 3)], seed, chance: 0.75 }) : '';
    return { sh, fold, stip, strip, washD: arcD + ragD + 'Z', rag: `M${f1(arc[arc.length - 1][0])} ${f1(arc[arc.length - 1][1])}${ragD}L${f1(arc[0][0])} ${f1(arc[0][1])}`, pen: I.stroke(line, P.w, P.w, I.LIGHT, 1), cres: lv !== 'S' || rs >= RULES.cell.bare ? cresD(calm, rs * 0.16) : '', nc, nr, nuc, out, grains, mouth: P2(A), lips: [arc[0], arc[arc.length - 1]] };
  });
  const pale = mix(cy.base, cy.paper, 0.5), dense = { base: mix(cy.base, cy.deep, 0.5) }, dark = mix(cn.deep, cn.core, 0.5), tornInk = mix(cy.core, ink, 0.3);
  let body = `<path class="fk-b-tex" d="${G.strip}" fill="${mix(cy.base, cy.deep, 0.25)}"/><path class="fk-b-wash" d="${G.washD}" fill="${pale}"/>`;
  if (G.cres) body += `<path class="fk-b-shade" d="${G.cres}" fill="${cy.deep}" fill-rule="evenodd" opacity="0.38"/>`;
  if (G.stip) body += dotPath(G.stip, stipInk(cy), 1.2, e < 1 ? 0.4 : 0.6);
  if (G.fold) body += `<path class="fk-b-tex" d="${G.fold}" fill="none" stroke="${mix(cy.core, ink, 0.4)}" stroke-width="${f2(Math.max(0.6, P.w * 0.45))}" stroke-linecap="round"/>`;
  body += `<path class="fk-b-tex" d="${G.rag}" fill="none" stroke="${tornInk}" stroke-width="${f2(Math.max(0.7, P.w * 0.45))}" stroke-linejoin="round" stroke-linecap="round"/>`;
  body += `<path class="fk-pen" d="${G.pen}" fill="${ink}"/>`;
  // the nucleus: swollen and paler than a living one's, still modelled; its envelope is a broken line
  const lost = (hex, k) => mix(hex, cy.base, k), cw = { base: lost(cn.base, 0.3), deep: lost(cn.deep, 0.24), core: lost(cn.core, 0.12), paper: cn.paper };
  const nucS = nucSvg(G.nuc, cw, ink, e, p, { cyt: cy }).replace(/<path class="fk-n-line"[^>]*>/, `<path class="fk-n-line" d="${G.nuc.d}" fill="none" stroke="${innerInk(cn, e)}" stroke-width="1" stroke-linecap="round" stroke-dasharray="${f1(Math.max(2.8, G.nr * 0.42))} ${f1(Math.max(2, G.nr * 0.17))}"/>`);
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, c: cw, svg: nucS }], grp = place(p, cls, opacity, x, y, { body, nuclei });
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], pins: [], mouth: [x + G.mouth[0], y + G.mouth[1]], lips: G.lips.map(([u, v]) => [x + u, y + v]), debris: G.out.map(([u, v, s]) => [x + u, y + v, s]) };
  const cell = finish(grp, x, y, rs, G.sh, P, ink, at, nuclei, cn, { pins: null, spill: null });
  const lwS = Math.max(0.7, Math.min(1.2, fineOf(P) * 1.5));
  cell.spill = put(grp, G.out.map(([u, v, s], i) => scrapSvg(x + u, y + v, s, seed + i * 5, dense, dark, ink, lwS)).join('') + `<path class="fk-debris" d="${G.grains}" fill="${mix(cy.deep, cy.core, 0.4)}" transform="${tr(x, y)}"/>`, { class: 'fk-spill' });
  return cell;
}
/**
 * burstCell: a cell of any kind that has burst (see burst() above). entity: whose tone ('cancer', 'healthy', ...);
 * tear (deg), width (deg), debris (how many scraps spill, default 4); hue, dL: a subclone's turn.
 * → the cell, with at.mouth, at.lips, at.debris and `spill`
 */
export function burstCell(p, { x, y, r = 30, entity = 'cancer', tear = 0, width = 56, debris = 4, seed = 4, emph = 'subject', lw = null, level = null, opacity, hue = 0, dL = 0 } = {}) {
  const body = entity === 'healthy' || entity === 'self';
  return burst(p, { x, y, r, entity, cls: `fk-burst fk-burst-${entity}`, tear, width, debris, seed, emph, lw, level, opacity, turn: hue || dL ? { hue, dL } : null, rough: body ? 0.5 : 1, nf: body ? 0.3 : 0.4 });
}

/**
 * healthy body cell: a calm rounded polygon (an epithelial cell) in sand with a small round nucleus. mhc: MHC class I
 * pins round it (count; self peptides).
 *   state 'healthy' | 'infected' (virions inside; some MHC pins show viral peptides, vermilion) |
 *         'stressed' (stress-ligand pins among the MHC: what NK cells read) |
 *         'apoptotic' (dying cleanly: shrunken, blebs, nucleus condensed and broken up; with blebs, fragments,
 *         bodies as dyingCell takes them) | 'bursting' (torn open toward `tear`, its contents spilling: burstCell)
 *   foreign 'circle' | 'square': accepted, and changes nothing
 *   virions a count or [[u, v]] (shares of the radius): virions inside, in any state ('infected' holds four)
 *   pins    [{ deg, pin, ... }]: pins of the caller's choosing, as cancerCell takes them
 *   flat, on, gap   pressed on a wall or on another cell, as tCell takes them
 */
export function healthyCell(p, { x, y, r = 28, sides = 6, seed = 8, state = 'healthy', mhc = 0, foreign = 'circle', virions: vir = null, pins = null, pinSize = null, tear = 0, emph = 'subject', lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, level = null, opacity, ...more } = {}) {
  const rot = srng(seed * 113 + 5)() * Math.PI;
  if (state === 'apoptotic') return apoptotic(p, { x, y, r, k: 0.78, rot, entity: 'healthy', cls: 'fk-healthy fk-healthy-apoptotic', emph, lw, seed, level, opacity, virions: vir, blebs: more.blebs, fragments: more.fragments, bodies: more.bodies });
  if (state === 'bursting') return burst(p, { x, y, r, entity: 'healthy', cls: 'fk-healthy fk-healthy-bursting', tear, width: more.width, debris: more.debris, seed, emph, lw, level, opacity, rough: 0.5, nf: 0.3 });
  const T = tonesOf(p, 'healthy', emph, 0, null, r), lv = level || levelIn(p, r), tex = stippled(p, r, lv), P = penOf(r, lw), N = nucOpt(nucO, [0, 0], r), { cy, cn, ink, e } = T, press = pressOf(on, x, y, r, gap);
  const G = I.memo(`he/${f2(r)}/${lv}${tex ? 't' : ''}/${sides}/${seed}/${flatKey(flat, press)}/${N.key}`, () => {
    const R = I.rng(seed), pp = R() * 6, n = sides;
    const poly = (a) => { const w = Math.PI / n, s = ((((a - rot) % (2 * w)) + 2 * w) % (2 * w)) - w; return Math.cos(w) / Math.cos(s); };
    const free = (a) => r * (0.62 * poly(a) + 0.38 + 0.03 * Math.sin(2 * a + rot)), rf = flatten(free, flat, press);
    const sh = shapeOf(fromFn(rf, flat || press ? Math.max(36, n * 4) : lv === 'S' ? Math.max(12, n * 2) : n * 4, 0.42), r);
    // the nucleus: small, round, a little off the centre, with fine chromatin
    const nr = r * N.frac(0.34), nc = [N.c[0] + r * 0.05 * Math.cos(pp), N.c[1] + r * 0.05 * Math.sin(pp)], nrf = (t) => nr * (1 + 0.05 * Math.cos(2 * (t - pp)));
    const G0 = { sh, body: bodyGeo(sh, lv), nc, nr, nuc: nucGeo(nrf, nr, { lv, style: 'fine', seed: seed + 2, n: 10, nucleoli: lv === 'S' ? [] : nucleoliOf(seed, 1, 0.12) }) };
    if (flat || press) G0.contact = faceOf(free, rf, press ? press.toward : (Array.isArray(flat) ? flat[0] : flat).ang * D2R);
    if (tex) G0.dots = dots(I.flat(sh.ch, 2), r, 7, { not: [I.flat(fromFn(nrf, 10, 0.5, nc[0], nc[1]), 3)], seed, chance: 0.55 });
    return G0;
  });
  let pre = '';
  // (virions lie where the mitochondria would: a cell that holds them is drawn without)
  if (G.dots) pre += dotPath(G.dots, stipInk(cy), 1.2, 0.5);
  if (lv === 'L') pre += (vir || state === 'infected' ? '' : mito(r * 0.5, -r * 0.28, r * 0.2, r * 0.045, 30, cy, ink) + mito(-r * 0.42, r * 0.42, r * 0.18, r * 0.045, -50, cy, ink));
  const c = retoned(cn, N.tone), nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, c, svg: nucSvg(G.nuc, c, ink, e, p, { nucleoli: N.nucleoli, cyt: cy }) }];
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], pins: [], virions: [] };
  const grp = place(p, `fk-healthy fk-healthy-${state}`, opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn, { pins: null, virions: null, ...contactOf(x, y, G.contact) });
  if (vir || state === 'infected') cell.virions = virionsIn(grp, vir || 4, r, e, at.virions, x, y);
  const nm = mhc === true ? 6 : mhc || 0;
  dress(cell, grp, r, at, Array.from({ length: nm }, (_, i) => ({ deg: (i * 360) / nm - 75, pin: state === 'stressed' && i % 2 ? 'stress' : state === 'infected' && i % 3 !== 1 ? 'neo' : 'mhc' })), foreign, null, emph);
  dress(cell, grp, r, at, pins || [], foreign, pinSize, emph);
  return cell;
}

/**
 * A nucleus broken into n dense fragments, by the seed: the largest off the middle, the others lying against it or
 * strayed from it, each much smaller than the one before. Never three in a row, never two alike side by side over a
 * third (a face). k: how large they are. → [[u, v, q]]: places and radii in shares of the cell's radius
 */
function shatter(n, seed, k = 1) {
  const R = I.rng(seed * 37 + 11), size = [0.21, 0.145, 0.105, 0.075, 0.06, 0.05].map((q) => q * k * (0.9 + R() * 0.2)), out = [];
  const a0 = R() * TAU, d0 = n > 1 ? 0.13 + R() * 0.1 : 0.05; out.push([Math.cos(a0) * d0, Math.sin(a0) * d0, size[0]]);
  for (let i = 1; i < n; i++) {
    let best = null;
    for (let tryN = 0; tryN < 60; tryN++) {
      const q = size[i], near = out[Math.floor(R() * out.length)], stray = i > 1 && R() < 0.4, t = R() * TAU, d = near[2] + q + (stray ? 0.12 + R() * 0.2 : 0.015 + R() * 0.05), u = near[0] + Math.cos(t) * d, v = near[1] + Math.sin(t) * d;
      if (Math.hypot(u, v) > 0.7 - q || out.some(([x, y, w]) => Math.hypot(u - x, v - y) < w + q + 0.012)) continue;
      const row = out.some(([x, y], m) => out.some(([x2, y2], l) => l > m && Math.abs(Math.sin(Math.atan2(v - y, u - x) - Math.atan2(v - y2, u - x2))) < 0.42));
      const eyes = out.some(([x, y, w]) => q / w > 0.6 && Math.abs(v - y) < 0.7 * Math.abs(u - x) && out.some((o) => o[1] > Math.max(v, y) - 0.02 && o[2] !== w));
      if (!row && !eyes) { best = [u, v, q]; break; }
      best = best || [u, v, q];
    }
    if (best) out.push(best);
  }
  return out;
}
/**
 * The paint of condensed chromatin lying on `on`: a solid thing lit from the upper left, in the nucleus's own colour (all in
 * the deep tone it would be a hole in the cell), but always a clear step darker than what it lies in: among a subclone's
 * pattern (turn) the wash goes on toward the deep tone until it is, and in a cell set back (context, faint), whose tones
 * lie close together, as far as the dark patch of a small cell goes.
 * → { crumb (the fill of a small piece), line (its contour), svg(d, depth, lw, flat) (the pieces at d, their shade depth px
 *     deep; flat: one dark patch each, for a small cell) }
 */
function clumpOf(cn, ink, e, on, turn = null) {
  const wash = (k) => (k <= 1 ? mix(cn.base, cn.deep, k) : mix(cn.deep, cn.core, k - 1)), patch = mix(cn.deep, cn.core, 0.6), back = Math.max(0, Math.min(1, (0.95 - e) / 0.3));
  const need = Math.min(oklab(on)[0] - 0.17 - 0.11 * e - (turn ? 0.06 : 0), back ? oklab(patch)[0] + (1 - back) * 0.12 : 1), line = mix(innerInk(cn, e), back > 0.5 ? cn.core : ink, 0.5);
  let k = 0.15; while (k < 1.6 && oklab(wash(k))[0] > need) k += 0.05;
  // (the shade on the far side of each: where the wash has gone deep it goes on toward the pen's own black, for a quiet ink is paler than the piece)
  const shade = mix(cn.core, back > 0.5 ? INK.pen : ink, Math.max(0, k - 0.6) * (back > 0.5 ? 0.35 : 0.6));
  return {
    line, crumb: wash(Math.max(0.4, k + 0.05)),
    svg: (d, depth, lw, flat = false) => (flat ? `<path class="fk-chromatin" d="${d}" fill="${patch}" stroke="${innerInk(cn, e)}" stroke-width="0.9"/>`
      : `<path class="fk-chromatin" d="${d}" fill="${wash(k)}" stroke="${line}" stroke-width="${f2(lw)}"/><path class="fk-chromatin" d="${I.halfTone(I.parse(d), I.LIGHT, depth)}" fill="${shade}" fill-rule="evenodd" opacity="0.85"/>`),
  };
}
/**
 * A cell dying by apoptosis: shrunken, its cytoplasm dense, its surface thrown into rounded blebs that still hold
 * on, the nucleus condensed and broken into dense fragments; one or two membrane-bound bodies have come away.
 * r: the radius it had alive (it is drawn k of that); rot: where its first bleb stands (radians).
 *   blebs      how many (0 to 9; default five large ones 1.3 rad apart and two low ones between), or where:
 *              [deg | [deg, size]] (size: its height as a share of the cell's radius, about 0.2)
 *   fragments  into how many dense pieces the nucleus has broken (1 to 6; default 4), or [[u, v, k]]: each piece's
 *              place and radius in shares of the cell's radius as drawn
 *   bodies     how many bodies have come away (0 to 4; default 2), or [[deg, dist, k, chromatin]] (dist from the
 *              centre and radius k in shares of the cell's radius; chromatin: a crumb inside)
 *   virions    unfinished virions held in it: a count or [[u, v]] (virionsIn)
 *   lymph      a lymphocyte's: little cytoplasm, so low blebs and a nucleus that is most of the cell
 * → at.chromatin [[x, y, r]] (the fragments), at.blebs [[x, y]] (the blebs' tips: by default its five large ones, else
 *   every one asked for, in order), at.bodies [[x, y, r]] (the bodies come away), at.virions
 */
function apoptotic(p, { x, y, r, k, rot, entity, cls, emph, lw, seed, level, opacity, blebs: bl = null, fragments: fr = null, bodies: bo = null, virions: vi = null, lymph = false, turn = null }) {
  if (lymph) { bl = bl ?? 3; fr = fr ?? 3; bo = bo ?? 1; }
  const T = tonesOf(p, entity, emph, 0, turn, r), rr = r * k, lv0 = level || levelIn(p, r), lv = lv0 === 'L' ? 'M' : lv0, P = penOf(rr, lw), { cy, cn, ink, e } = T;
  const own = bl != null || fr != null || bo != null || lymph;
  const G = I.memo(`ap/${f2(r)}/${k}/${lv0}/${f2(rot)}/${seed}${own ? `/${JSON.stringify([bl, fr, bo])}${lymph ? 'l' : ''}` : ''}`, () => {
    const R = I.rng(seed * 3 + 5), hk = lymph ? 0.72 : 1;
    let blebs, tipN;
    if (bl == null) {
      // five blebs 1.3 rad apart from rot × 0.3 (where the kit has always put them), and two lower ones between
      blebs = Array.from({ length: 5 }, (_, i) => [rot * 0.3 + i * 1.3, (0.2 + R() * 0.07) * hk, 0.2 + R() * 0.05]);
      blebs.push([rot * 0.3 + 0.65, 0.1 * hk, 0.17], [rot * 0.3 + 3.25, 0.12 * hk, 0.16]);
      tipN = 5;
    } else if (typeof bl === 'number') {
      const n = Math.max(0, Math.min(9, Math.round(bl)));
      blebs = Array.from({ length: n }, (_, i) => [rot * 0.3 + ((i + (R() - 0.5) * 0.5) * TAU) / n, (0.2 + R() * 0.09) * (lymph ? 0.9 : 1), Math.min(0.2, 0.7 / n + 0.07) + R() * 0.04]);
      tipN = n;
    } else { blebs = bl.map((b) => { const [deg, size = 0.2] = Array.isArray(b) ? b : [b]; return [deg * D2R, size, 0.12 + size * 0.5]; }); tipN = blebs.length; }
    const calm = (t) => rr * ((lymph ? 0.93 : 0.9) + 0.035 * Math.sin(3 * t + rot));
    const rf = (t) => calm(t) + rr * blebs.reduce((u, [b, h, w]) => Math.max(u, h * Math.exp(-Math.pow(Math.abs(wrapA(t - b)) / w, 3))), 0);
    const sh = shapeOf(fromFn(rf, lv === 'S' ? 36 : 56, 0.5), rr);
    // the nucleus in dense fragments
    const frag = Array.isArray(fr) ? fr.map(([u, v, q]) => [u * rr, v * rr, Math.max(1.2, q * rr)]) : shatter(Math.max(1, Math.min(6, fr == null ? 4 : Math.round(fr))), seed, lymph ? 1.22 : 1).map(([u, v, q]) => [u * rr, v * rr, Math.max(1.1, q * rr)]);
    // bodies that have come away, in the gaps between blebs: the cell keeps to the circle it had alive
    let away2;
    if (Array.isArray(bo)) away2 = bo.map(([deg, d = 1.16, q = 0.11, ch = false]) => [Math.cos(deg * D2R) * rr * d, Math.sin(deg * D2R) * rr * d, Math.max(1.8, q * rr), ch]);
    else {
      const n = bo == null ? 2 : Math.max(0, Math.min(4, Math.round(bo))), gapA = (i) => (blebs.length > i ? blebs[i][0] + (blebs.length > 1 ? 0.5 * Math.abs(wrapA(blebs[(i + 1) % blebs.length][0] - blebs[i][0])) + 0.03 : 1.2) : rot + i * 2.4);
      away2 = [[1, 1.17, 0.12], [3, 1.14, 0.09], [0, 1.2, 0.1], [2, 1.13, 0.08]].slice(0, n).map(([i, d, q], j) => { const t = bl == null ? blebs[i][0] + (j ? 0.62 : 0.68) : gapA(i % Math.max(1, blebs.length)); return [Math.cos(t) * rr * d, Math.sin(t) * rr * d, Math.max(1.8, q * rr), j === 0]; });
    }
    // each a small uneven bag; one holds a crumb of chromatin against its wall (a dot in the middle of a ring is an eye)
    let bagD = '', crumbD = '';
    away2.forEach(([bx, by, br, ch]) => { const p2 = R() * 6; bagD += I.toD(fromFn((t) => br * (1 + 0.14 * Math.sin(2 * t + p2) + 0.08 * Math.sin(3 * t + p2)), 8, 0.5, bx, by), 1); if (ch && br > 3.4) { const ca = p2 + 1; crumbD += I.toD(fromFn((t) => br * 0.36 * (1 + 0.25 * Math.cos(2 * (t - ca))), 6, 0.5, bx + Math.cos(ca) * br * 0.42, by + Math.sin(ca) * br * 0.42), 1); } });
    return { sh, tips: blebs.slice(0, tipN).map(([b]) => [Math.cos(b) * rf(b), Math.sin(b) * rf(b)]), body: bodyGeo(sh, lv, { calm: fromFn(calm, 14), k: 0.16 }), dots: lv0 === 'L' ? dots(I.flat(sh.ch, 2), rr, 6, { not: frag.map(([fx, fy, q]) => I.flat(I.ellipse(fx, fy, q * 1.15, q * 1.15), 3)), seed, chance: 0.75 }) : '', hatch: lv0 === 'L' ? contour(calm, { seed, span: 0.9 }) : '', frag, fragD: frag.map(([fx, fy, q], i) => { const p3 = R() * 6; return I.toD(fromFn((t) => q * (1 + (i % 2 ? 0.1 : 0.17) * Math.sin(2 * t + p3) + 0.07 * Math.sin(3 * t + p3 * 2)), 8, 0.5, fx, fy), 1); }).join(''), away2, bagD, crumbD };
  });
  const dense = { base: mix(cy.base, cy.deep, 0.55), deep: cy.deep, core: cy.core, paper: mix(cy.paper, cy.base, 0.5) }, flat = lv === 'S' && r < 20, clump = clumpOf(cn, ink, e, dense.base, turn);
  const dark = flat ? mix(cn.deep, cn.core, 0.6) : clump.crumb;
  let post = clump.svg(G.fragD, rr * 0.07, Math.max(0.9, Math.min(1.3, rr * 0.03)), flat);
  if (G.bagD) post += `<path class="fk-bleb" d="${G.bagD}" fill="${dense.base}" stroke="${ink}" stroke-width="${f2(Math.max(0.8, fineOf(P)))}" stroke-linejoin="round"/>` + (G.crumbD ? `<path class="fk-chromatin" d="${G.crumbD}" fill="${dark}"${flat ? '' : ` stroke="${clump.line}" stroke-width="0.8"`}/>` : '');
  const at = { nucleus: [x, y], pins: [], virions: [], chromatin: G.frag.map(([fx, fy, q]) => [x + fx, y + fy, q]), blebs: G.tips.map(([bx, by]) => [x + bx, y + by]), bodies: G.away2.map(([bx, by, br]) => [x + bx, y + by, br]) };
  const pre = G.dots ? dotPath(G.dots, stipInk(cy), 1.2, 0.6) + `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.6"/>` : '';
  const grp = place(p, cls, opacity, x, y, { body: bodySvg(G.body, dense, ink, P, lv, { node: p, pre }), post });
  const cell = finish(grp, x, y, rr, G.sh, P, ink, at, [], cn, { pins: null, virions: null });
  if (vi) cell.virions = virionsIn(grp, vi, rr * 0.86, e, at.virions, x, y);
  return cell;
}
const LYMPHOID = /^(cd8|cd4|treg|thymocyte|exhausted|bCell|b|nk|killer|helper|regulatory|plasma)$/;
/**
 * dyingCell: a cell of any kind dying by apoptosis, with its blebs, the fragments of its nucleus and the bodies come
 * away chosen (see apoptotic() above: blebs, fragments, bodies, virions; each a count or a list of places).
 *   entity   whose tone it takes: 'healthy' | 'cancer' | 'cd8' | 'bCell' | 'neutrophil' | ... (cellSet's names); a
 *            lymphocyte's has low blebs and a nucleus that is most of the cell
 *   r        the radius it had alive; it is drawn `shrink` of that (default 0.8; a lymphocyte 0.84)
 *   rot      deg: where its first bleb stands (default from the seed)
 *   hue, dL  a subclone's turn of hue and lightness (cancerCell's)
 * → the cell, with at.chromatin, at.blebs, at.bodies, at.virions
 */
export function dyingCell(p, { x, y, r = 20, entity = 'healthy', shrink = null, rot = null, seed = 1, emph = 'subject', lw = null, level = null, opacity, blebs, fragments, bodies, virions, hue = 0, dL = 0 } = {}) {
  const lymph = LYMPHOID.test(entity);
  return apoptotic(p, { x, y, r, k: shrink ?? (lymph ? 0.84 : 0.8), rot: rot != null ? rot * D2R : srng(seed * 113 + 5)() * Math.PI, entity, cls: `fk-dying fk-dying-${entity}`, emph, lw, seed, level, opacity, blebs, fragments, bodies, virions, lymph, turn: hue || dL ? { hue, dL } : null });
}

/**
 * The subclones of a tumour, as figures tell them apart: a turn of hue and a step of lightness within the cancer
 * cell's plum (told in colour and in greyscale), and a pattern inside the outline (told without either). CLONE[0]
 * is the trunk: the cancer cell as it is. cancerCell({ clone: k }) draws clone k; cloneTone(k, emph) gives its
 * tone for a key, a name or a line.
 */
export const CLONE = Object.freeze([
  Object.freeze({ hue: 0, dL: 0, hatch: null }),
  Object.freeze({ hue: 22, dL: 0.055, hatch: 'diag' }),
  Object.freeze({ hue: -22, dL: -0.05, hatch: 'dots' }),
  Object.freeze({ hue: 10, dL: 0.025, hatch: 'cross' }),
  Object.freeze({ hue: -10, dL: -0.025, hatch: 'bars' }),
]);
/** a clone as given: an index into CLONE, or { hue, dL, hatch }; hue, dL, hatch given on their own win */
const cloneOf = (clone, hue, dL, hatch) => { const c = typeof clone === 'object' && clone ? clone : CLONE[clone || 0] || CLONE[0]; return { hue: hue ?? c.hue ?? 0, dL: dL ?? c.dL ?? 0, hatch: hatch === undefined || hatch === null ? c.hatch ?? null : hatch || null }; };
/**
 * cloneTone(clone, emph, entity = 'cancer') → { lit, sh, line, nuc, nucSh, text, ink, hatch }: a subclone's fills
 * as tone() gives a cell's (clone: an index into CLONE, or { hue, dL }), with the ink of its pattern.
 */
export function cloneTone(clone = 0, emph = 'subject', entity = 'cancer') {
  const C = cloneOf(clone), S = cellSet(entity), turn = { cyt: turned(S.cyt, C.hue, C.dL), nuc: turned(S.nuc, C.hue, C.dL * 0.75) }, cy = quiet(turn.cyt, emph), cn = nucleusOf(turn, emph), ink = inkAt(emph);
  return { lit: cy.base, sh: mix(cy.base, cy.deep, 0.5), line: mix(cn.deep, cn.core, 0.5), nuc: cn.base, nucSh: mix(cn.base, cn.deep, 0.5), text: emphOf(emph) >= 0.999 ? textOn(turned(S.nuc, C.hue, 0).deep) : INK.type3, ink, hatch: mix(cy.core, ink, 0.3) };
}
/**
 * cancer cell: an uneven cell with a large, lobed, notched nucleus, coarse chromatin and prominent nucleoli, in plum.
 *   state   'alive' | 'apoptotic' (shrunken and blebbing, its nucleus in dense fragments; with blebs, fragments and
 *           bodies as dyingCell takes them) | 'dividing' (pinched in two, a nucleus in each half; dividingCell() is
 *           the one with a progress) | 'bursting' (torn open toward `tear` (deg), its contents spilling: burstCell)
 *   clone   a subclone: an index into CLONE (1 to 4), or { hue, dL, hatch }; or give hue (deg of OKLab hue), dL
 *           (lightness) and hatch ('diag' | 'cross' | 'bars' | 'dots' | { kind, ang, gap, w } | false) themselves.
 *           The pattern is drawn in firm even strokes inside the outline: over the cytoplasm, and across the
 *           nucleus too under r = 14, where the cytoplasm alone is too narrow to carry it. Every state takes it.
 *   mhc     MHC class I pins (count). neo: true (every third shows a peptide that is not the cell's own) | a count
 *           of those | false. A cell hiding from T cells has no pins at all (FIGURE-AUDIT §4), never empty ones.
 *   antigen surface-antigen pins among them: a count, or { n, shape } (antigenPin's shapes); pdl1: PD-L1 pins (count)
 *   pins    [{ deg, pin: 'mhc' | 'neo' | 'mut' | 'antigen' | 'pdl1' | 'stress' | 'key', shape, role, len, r }]: pins at
 *           places of the caller's choosing, after the counted ones; pinSize { len, r } sizes them all
 *   foreign 'circle' | 'square': accepted, and changes nothing
 *   virions a count or [[u, v]]: virions inside (an oncolytic virus)
 *   flat, on, gap   pressed on a wall or on another cell, as tCell takes them
 * → the cell; pins as `pins` (their group), at.pins (their tips) and pinList [{ pin, deg, grp, tip, head }]
 */
export function cancerCell(p, { x, y, r = 34, seed = 1, state = 'alive', mhc = 0, neo = true, antigen = 0, pdl1 = 0, pins = null, pinSize = null, foreign = 'circle', clone = 0, hue = null, dL = null, hatch = null, virions: vir = null, tear = 0, emph = 'subject', lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, level = null, opacity, ...more } = {}) {
  const q = srng(seed * 7919 + 13), rot = q() * Math.PI, nu = [q() - 0.5, q() - 0.5], C = cloneOf(clone, hue, dL, hatch), turn = C.hue || C.dL ? C : null;
  let cell;
  if (state === 'apoptotic') cell = apoptotic(p, { x, y, r, k: 0.8, rot, entity: 'cancer', cls: 'fk-cancer fk-cancer-apoptotic', emph, lw, seed, level, opacity, turn, virions: vir, blebs: more.blebs, fragments: more.fragments, bodies: more.bodies });
  else if (state === 'bursting') cell = burst(p, { x, y, r, entity: 'cancer', cls: 'fk-cancer fk-cancer-bursting', tear, width: more.width, debris: more.debris, seed, emph, lw, level, opacity, turn });
  else if (state === 'dividing') cell = dividing(p, { x, y, r, ang: rot / D2R, emph, opacity, entity: 'cancer', cls: 'fk-cancer fk-cancer-dividing', lw, seed, level, turn, hatch: C.hatch, shape: { a: 0.8, b: 0.3, d: 0.55, nr: 0.29, hr: 0.5, wob: 0.04, style: 'coarse' } });
  if (cell) {
    // a dying or burst cell keeps its clone's pattern, over what is left of its cytoplasm
    if (C.hatch && state !== 'dividing') { const T2 = tonesOf(p, 'cancer', emph, 0, turn, r), pts = cell.poly().map(([px, py]) => [px - x, py - y]); put(cell.grp, `<g transform="${tr(x, y)}">${patternSvg(patternD(C.hatch, pts, cell.r, state === 'apoptotic' ? cell.at.chromatin.map(([cx, cyy, cr]) => I.flat(I.ellipse(cx - x, cyy - y, cr + 1, cr + 1), 3)) : []), T2.cy, T2.ink)}</g>`, { class: 'fk-pattern' }); }
    if (pins) dress(cell, cell.grp, cell.r, cell.at, pins, foreign, pinSize, emph);
    return cell;
  }
  const T = tonesOf(p, 'cancer', emph, 0, turn, r), lv = level || levelIn(p, r), tex = stippled(p, r, lv), P = penOf(r, lw), N = nucOpt(nucO, [nu[0] * r * 0.3, nu[1] * r * 0.3], r), { cy, cn, ink, e } = T, press = pressOf(on, x, y, r, gap);
  const across = r < 14, hk = C.hatch ? JSON.stringify(C.hatch) : '', one = !!T.hero;   // (a hero's nucleus has one nucleolus, off its middle)
  const G = I.memo(`ca/${f2(r)}/${lv}${tex ? 't' : ''}${one ? 'h' : ''}/${seed}/${flatKey(flat, press)}/${N.key}/${hk}`, () => {
    const R = I.rng(seed + 40), ph = R() * 6, blebs = [[R() * TAU, 0.07 + R() * 0.04], [R() * TAU, 0.05 + R() * 0.04]];
    // the kit's own uneven round (two and three lobes from the seed), a finer unevenness, and two low blebs
    const rf0 = (a) => r * (1 + 0.06 * Math.sin(2 * (a - rot)) + 0.04 * Math.sin(3 * a + rot) + 0.024 * Math.sin(5 * a + ph) + (lv === 'S' ? 0.5 : 1) * blebs.reduce((u, [b, h]) => u + h * gauss(wrapA(a - b), 0.2), 0));
    const rf = flatten(rf0, flat, press), sh = shapeOf(fromFn(rf, flat || press ? (lv === 'S' ? 30 : 44) : lv === 'S' ? 14 : 28), r);
    // the nucleus: big for the cell, lobed and notched
    const nr = r * N.frac(0.46), qq = [R() * 6, R() * 6], na = R() * TAU, nc = N.c;
    const nrf = (t) => nr * (1 + 0.1 * Math.sin(2 * t + qq[0]) + 0.07 * Math.sin(3 * t + qq[1]) - 0.24 * gauss(wrapA(t - na), 0.3) + 0.04 * Math.sin(7 * t));
    const count = one ? 1 : r >= 70 ? 2 : r >= 12 ? 1 : 0;
    const G0 = { sh, body: bodyGeo(sh, lv, { round: !flat && !press }), nc, nr, na, nuc: nucGeo(nrf, nr, { lv, style: 'coarse', seed: seed + 2, n: 20, nucleoli: nucleoliOf(seed, count) }) };
    if (flat || press) G0.contact = faceOf(rf0, rf, press ? press.toward : (Array.isArray(flat) ? flat[0] : flat).ang * D2R);
    if (tex) G0.dots = dots(I.flat(sh.ch, 2), r, 6, { not: [I.flat(fromFn(nrf, 20, 0.5, nc[0], nc[1]), 2)], seed, chance: 0.7 });
    if (lv === 'L') { G0.hatch = contour(rf, { rows: 2, step: 4.6, w: 0.9, seed, span: 1.1 }); }
    if (C.hatch) G0.pattern = patternD(C.hatch, sh.pts, r, across ? [] : [I.flat(fromFn((t) => nrf(t) + Math.max(1.2, r * 0.035), 14, 0.5, nc[0], nc[1]), 3)]);
    return G0;
  });
  let pre = '';
  if (G.dots && !G.pattern) pre += dotPath(G.dots, stipInk(cy), 1.25, 0.55);
  if (lv === 'L') {
    const na = G.na, M = (da, d, len, w, rot2) => mito(Math.cos(na + da) * r * d, Math.sin(na + da) * r * d, r * len, r * w, na / D2R + rot2, cy, ink);
    pre += `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.75"/>` + M(0, 0.76, 0.16, 0.036, 80) + M(2.4, 0.78, 0.14, 0.034, 240) + M(-1.9, 0.77, 0.15, 0.034, -30);
  }
  if (G.pattern && !across) pre += patternSvg(G.pattern, cy, ink);
  const c = retoned(cn, N.tone), nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, c, svg: nucSvg(G.nuc, c, ink, e, p, { nucleoli: N.nucleoli && !(G.pattern && across), cyt: cy }) }];
  const grp = place(p, 'fk-cancer', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei, post: G.pattern && across ? patternSvg(G.pattern, cy, ink) : '' });
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], pins: [], virions: [] };
  cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn, { pins: null, pinList: [], virions: null, ...contactOf(x, y, G.contact) });
  if (vir) cell.virions = virionsIn(grp, vir, r, e, at.virions, x, y);
  const plan = [...(mhc || antigen || pdl1 ? pinPlan({ mhc, neo, antigen, pdl1 }, -80) : []), ...(pins || [])];
  // no pin stands in a contact
  dress(cell, grp, r, at, flat || press ? plan.filter((q2) => !(inFlat(flat, q2.deg * D2R, 0.8) || (press && Math.cos(q2.deg * D2R - press.toward) > 0.7))) : plan, foreign, pinSize, emph);
  return cell;
}

/**
 * apoptotic body: a membrane-wrapped fragment of a cell that died by apoptosis, holding condensed chromatin
 * (`chromatin` pieces, 0 to 2) and, with `virion`, a finished virion (apoptosis stops new virus; it does not
 * dismantle finished ones). entity: the dead cell's (its tone); lw: its membrane's line.
 */
export function apoptoticBody(p, { x, y, r = 12, entity = 'healthy', emph = 'subject', seed = 1, chromatin: nch = 1, virion: vir = false, lw = 1.6, opacity } = {}) {
  const ph = srng(seed * 31 + 3)() * 6, T = tonesOf(p, entity, emph, 0, null, r), { cy, cn, ink, e } = T, P = { ...cellPen(0), w: Math.max(0.8, Math.min(1.3, lw)) };
  const G = I.memo(`ab/${f2(r)}/${seed}/${nch}/${vir ? 1 : 0}`, () => {
    const sh = shapeOf(fromFn((a) => r * (1 + 0.08 * Math.sin(3 * a + ph) + 0.07 * Math.sin(2 * a + ph * 2)), 10), r);
    let ch = '';
    // chromatin: a lump off the middle, long one way, and (with two) a smaller one across from it: never a dot in a ring
    for (let i = 0; i < nch; i++) { const a = (ph * 60 + i * 78) * D2R, d = r * (i ? 0.52 : 0.24), cr = r * (i ? 0.12 : nch > 1 ? 0.3 : 0.34); ch += I.toD(fromFn((t) => cr * (1 + (i ? 0.12 : 0.3) * Math.cos(2 * (t - a - 1.2)) + 0.08 * Math.sin(3 * t + ph + i)), 8, 0.5, Math.cos(a) * d, Math.sin(a) * d), 1); }
    const [vx, vy] = polar(0, 0, r * 0.5, ph * 60 + (nch > 1 ? 255 : 190));
    return { sh, body: bodyGeo(sh, 'S', { shade: r >= 14, k: 0.22 }), ch, vir: vir ? virionD(vx, vy, Math.max(2.6, r * 0.2)) : '' };
  });
  const dense = { base: mix(cy.base, cy.deep, 0.45), deep: cy.deep, core: cy.core, paper: cy.paper };
  const post = (!G.ch ? '' : r < 7 ? `<path class="fk-chromatin" d="${G.ch}" fill="${mix(cn.deep, cn.core, 0.6)}"/>` : clumpOf(cn, ink, e, dense.base).svg(G.ch, r * 0.1, Math.max(0.8, Math.min(1.2, r * 0.05)))) + (G.vir ? virionSvg(G.vir, e) : '');
  const grp = place(p, 'fk-fragment', opacity, x, y, { body: bodySvg(G.body, dense, ink, P, 'S', { node: p }), post });
  return finish(grp, x, y, r, G.sh, P, ink, {}, [], cn);
}

// ------------------------------------------------------------------ phagocytes
/**
 * macrophage: a large cell that spreads in broad lobes, ruffled on its leading side, with a kidney-shaped nucleus
 * off its centre and vacuoles. kind 'm1' (the coral macrophage) | 'tam' (tumour-associated, in the same orange: finely
 * scalloped all round, with a short process or two put out from it and four vacuoles).
 * reach: a 'tam' cell's processes, [deg, ...], the first the longest (default two, by the seed).
 * engulfed: a dead cell inside, in a phagosome (a pale vacuole). true: whole, shrunken and blebbed, its nucleus in
 *   fragments, in a large vacuole that swells the cell's lower right flank; { deg, size = 0.14, entity, seed }: a small
 *   sac (its contents about size × r across) against the cell's wall along deg (at half the radius where `cup` works
 *   on that side): two or three angular bits of the dead cell, or from size 0.24 a small dead cell; entity: the dead
 *   cell's (default 'healthy'). The nucleus gives way to it, on the far side and upright: level below a sac it would
 *   be the mouth under an eye. Returned as `engulfed` (its group), so a figure can fade it in; its centre is at.engulfed.
 * phagosomes: [{ at: [u, v] (shares of r) | deg and d (a share of r along it), r (the sac's radius as a share of r,
 *   default 0.2), holds: 'bacterium' (default) | 'pieces' | 'cell' | 'debris' | null (an empty sac), entity, ang, seed }]: what it has
 *   swallowed, each a phagosome(); returned as `phagosomes` (their handles) and at.phagosomes [[x, y, r]].
 * cup: { deg, prey: { r } | { len, w, ang }, close }: two arms closing on prey at its edge (engulfCup; `cup` is
 *   its handle, with set(close) and at.prey, where the prey is to be set).
 * flat, on, gap: pressed on a wall or on another cell, as tCell takes them.
 */
export function macrophage(p, { x, y, r = 30, kind = 'm1', seed = 2, reach = null, engulfed = false, phagosomes = null, cup = null, emph = 'context', lw = null, nucleus: nucO = null, flat = null, on = null, gap = 3, level = null, opacity } = {}) {
  const isTam = kind === 'tam', T = tonesOf(p, isTam ? 'tam' : 'macrophage', emph, 0, null, r), lv = level || levelIn(p, r), tex = stippled(p, r, lv), xs = r < RULES.cell.bare, P = penOf(r, lw), { cy, cn, ink, e } = T;
  const eat = engulfed ? (engulfed === true ? {} : engulfed) : null, large = !!eat && eat.deg == null, eatDeg = large ? 38 : eat ? eat.deg : 0, inner = !!eat && !!cup && Math.cos((cup.deg - eatDeg) * D2R) > 0.5;
  const N = nucOpt(nucO, [0, 0], r), press = pressOf(on, x, y, r, gap);
  const G = I.memo(`ma/${kind}/${f2(r)}/${lv}${tex ? 't' : ''}/${seed}/${large ? 1 : eat ? `${f1(eat.deg)}:${eat.size ?? 0.14}${inner ? 'i' : ''}` : 0}/${N.key}/${flatKey(flat, press)}/${reach ? reach.map(f1).join() : ''}`, () => {
    const R = I.rng(seed + 7); let a0 = (-32 + (R() - 0.5) * 50) * D2R, rf;
    const ph = R() * 6;
    if (isTam) {
      // a low uneven round, stopped where it is pressed, its whole edge gathered in a fine ruffle; out of it a short process or two, a little drawn in on either side of the root
      const turn = R() * TAU, arms = (reach || [turn / D2R + 62, turn / D2R + 176 + (R() - 0.5) * 60]).map((d) => d * D2R), blunt = (d, w) => Math.exp(-Math.pow(Math.abs(d / w), 3.4)), nf = xs ? 7 : 11; a0 = arms.length ? arms[0] : turn;
      const round = flatten((t) => { const a = t - turn; return r * (0.96 + 0.07 * Math.sin(2 * a + 0.9) + 0.05 * Math.sin(3 * a + 2.2)); }, flat, press);
      const tall = arms.map((b, j) => Math.max(0.1, Math.min(j ? 0.18 : 0.23, 1.22 - round(b) / r)));   // (less where the cell bulges already: no arm is a horn)
      rf = (t) => { const a = t - turn; return round(t) - r * 0.075 * (0.5 + 0.5 * Math.sin(nf * a + 1.4 * Math.sin(2 * a + 1))) + arms.reduce((q, b, j) => { const d = wrapA(t - b); return q + r * (tall[j] * blunt(d - (j ? -0.05 : 0.06), j ? 0.27 : 0.34) - 0.045 * (gauss(d - 0.58, 0.16) + gauss(d + 0.58, 0.16))); }, 0); };
    } else {
      // broad lobes, uneven in width and reach; the leading side (about a0) carries scalloped ruffles
      const lobes = [[a0 - 0.72, 0.32, 0.46], [a0 + 0.5, 0.36, 0.42], [a0 + 1.75, 0.1, 0.3], [a0 + 2.85, 0.3, 0.26], [a0 - 2.15, 0.14, 0.42]].map(([t, h, s]) => [t + (R() - 0.5) * 0.2, h * (0.88 + R() * 0.24), s]);
      const ruf = lv === 'S' ? 0.13 : 0.1, nf = lv === 'S' ? (xs ? 3 : 4) : 10;
      rf = (t) => { const lead = gauss(wrapA(t - a0), 1.15); return r * 1.1 * (0.7 + lobes.reduce((u, [b, h, s]) => u + h * gauss(wrapA(t - b), s), 0) + ruf * (0.1 + 0.9 * lead) * (Math.pow(Math.abs(Math.sin(nf * t + ph + 0.8 * Math.sin(3 * t))), 0.55) - 0.62) + 0.012 * Math.sin(3 * t + ph)); };
    }
    // what it has swallowed lies against its wall and swells it a little there
    const ea = eatDeg * D2R, eatR = !eat ? 0 : large ? r * 0.36 : Math.max(3.2, r * (eat.size ?? 0.14) * 1.35);
    if (eat && !inner) { const lean = rf, want = large ? r * 1.04 : 0; rf = (t) => { const b0 = gauss(wrapA(t - ea), 0.35 + eatR / r), q = lean(t); return q + b0 * (want ? Math.max(0, want - q) * 0.85 : r * 0.07); }; }
    if ((flat || press) && !isTam) { const free = rf; rf = flatten(free, flat, press); }
    const sh = shapeOf(fromFn(rf, isTam && lv !== 'L' ? (xs ? 64 : 96) : lv === 'S' ? (xs ? 24 : 40) : lv === 'M' ? 90 : 132, 0.5), r);
    // kidney nucleus, off-centre behind the leading side, its hilum toward the cell's middle
    const eatD = !eat ? 0 : inner ? r * 0.5 : Math.max(r * 0.4, rf(ea) - eatR * 0.98 - Math.max(1.6, r * 0.05)), eatAt = eat ? [Math.cos(ea) * eatD, Math.sin(ea) * eatD] : null;
    let nd = large ? -152 * D2R : a0 + 2.6; const nk = large ? 0.92 : 1, nr = r * N.frac(0.3) * nk;
    if (eat && !large && !nucO?.at) { const off = wrapA(nd - ea), need = Math.min(2.7, (inner ? 1.25 : 2.1) + (eatR / r) * 3); if (Math.abs(off) < need) nd = ea + (off < 0 ? -1 : 1) * need; }
    const nq = large ? 0.36 : eat ? 0.2 + eatR / r * 0.4 : 0.2, nc = [N.c[0] + Math.cos(nd) * r * nq, N.c[1] + Math.sin(nd) * r * nq];
    // beside a sac it stands rather than lies: its long axis at least 65° off the level; and a tumour macrophage's, whose vacuoles are few and large, at least 40° (level under two of them it is a mouth)
    let hil = nd + Math.PI; if (eat || isTam) { const long = Math.atan(Math.tan(hil + Math.PI / 2)), least = (eat ? 65 : 40) * D2R; if (Math.abs(long) < least) hil += (long < 0 ? -least : least) - long; }
    const nrf = (t) => { const d = wrapA(t - hil), c = Math.cos(d + 1.57), sn = Math.sin(d + 1.57); return nr * (1 / Math.sqrt((c * c) / 1.7 + (sn * sn) / 0.62)) * (1 - 0.36 * gauss(d, 0.5)); };
    const npts = I.flat(fromFn(nrf, 16, 0.5, nc[0], nc[1]), 3);
    // vacuoles: kept inside the body and off the nucleus
    const vspec = large ? [] : isTam ? (r < 14 ? [] : [[-0.19, 0.36, 0.1], [1.24, 0.45, 0.08], [-1.26, 0.47, 0.085], [0.58, 0.52, 0.06]])
      : (lv === 'S' ? (xs ? [] : [[1.25, 0.5, 0.08], [0.2, 0.56, 0.065]]) : [[0.35, 0.52, 0.085], [1.35, 0.5, 0.06], [-0.9, 0.56, 0.075], [-1.75, 0.5, 0.05], [2.0, 0.62, 0.05], [0.9, 0.3, 0.045]]);
    const vac = vspec.map(([t, d, q]) => [Math.cos(a0 + t) * r * d, Math.sin(a0 + t) * r * d, r * q]).filter(([vx, vy, vr]) => I.edgeDist(sh.pts, vx, vy) > vr * 1.5 && I.edgeDist(npts, vx, vy) < -vr * (isTam ? 1.6 : 1.2) && !(eat && Math.hypot(vx - eatAt[0], vy - eatAt[1]) < eatR + vr * 1.5));
    const G0 = { sh, npts, eat: eatAt, eatR, body: bodyGeo(sh, lv), nc, nr, a0, rf, vac, vacD: vac.map(([vx, vy, vr]) => circD(vx, vy, vr)).join(''), nuc: nucGeo(nrf, nr, { lv, style: 'fine', seed: seed + 2, nucleoli: lv === 'S' ? [] : [[0.25 * Math.cos(hil + 2), 0.25 * Math.sin(hil + 2), 0.13]] }) };
    if (lv !== 'S') {
      // the folds of its ruffles, just inside the leading edge
      let fold = '';
      if (!isTam) for (let i = 0; i < (lv === 'L' ? 5 : 3); i++) { const t0 = a0 - 0.95 + i * (lv === 'L' ? 0.42 : 0.7) + R() * 0.1, t1 = t0 + 0.26 + R() * 0.1, qf = 0.86 - R() * 0.05, tm = (t0 + t1) / 2; fold += `M${f1(Math.cos(t0) * rf(t0) * qf)} ${f1(Math.sin(t0) * rf(t0) * qf)}Q${f1(Math.cos(tm) * rf(tm) * (qf + 0.06))} ${f1(Math.sin(tm) * rf(tm) * (qf + 0.06))} ${f1(Math.cos(t1) * rf(t1) * (qf - 0.02))} ${f1(Math.sin(t1) * rf(t1) * (qf - 0.02))}`; }
      G0.fold = fold;
    }
    if (tex) G0.dots = dots(I.flat(sh.ch, 1), r, 6.2, { not: [npts], seed, chance: 0.7 });
    if (lv === 'L') G0.hatch = contour(rf, { rows: 2, step: 4.6, w: 0.9, seed, span: 0.9 });
    return G0;
  });
  let pre = '';
  if (G.dots) pre += dotPath(G.dots, stipInk(cy), 1.25, 0.55);
  if (G.hatch) pre += `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>`;
  if (G.fold) pre += `<path class="fk-b-tex" d="${G.fold}" fill="none" stroke="${ink}" stroke-width="${lv === 'L' ? 0.9 : 0.75}" stroke-linecap="round" opacity="0.7"/>`;
  if (G.vacD) pre += `<path class="fk-vacuoles" d="${G.vacD}" fill="${cy.paper}" stroke="${lv === 'S' ? cy.core : ink}" stroke-width="${lv === 'L' ? 0.9 : 0.7}"/>`;
  if (lv === 'L') { const a0 = G.a0, M = (da, d, len, rot2) => { const mx = Math.cos(a0 + da) * r * d, my = Math.sin(a0 + da) * r * d; return I.edgeDist(G.npts, mx, my) > -r * len * 0.62 || (G.eat && Math.hypot(mx - G.eat[0], my - G.eat[1]) < G.eatR + r * 0.09) || G.vac.some(([vx, vy, vr]) => Math.hypot(mx - vx, my - vy) < vr + r * 0.07) ? '' : mito(mx, my, r * len, r * 0.03, a0 / D2R + rot2, cy, ink); }; pre += M(2.2, 0.62, 0.13, 70) + M(-2.6, 0.55, 0.12, -40) + M(0.95, 0.66, 0.12, 150); }
  const c = retoned(cn, N.tone), nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, c, svg: nucSvg(G.nuc, c, ink, e, p, { nucleoli: N.nucleoli, cyt: cy }) }];
  const grp = place(p, isTam ? 'fk-tam' : 'fk-macrophage', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]] };
  const cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn, { engulfed: null, phagosomes: [], cup: null });
  cell.body.tone = cy; cell.body.level = lv;
  // what it holds: sacs of the caller's choosing, each { at: [u, v] (shares of r) | deg (at half the radius), r (a share of r, default 0.2), holds, entity, ang, seed }
  if (phagosomes) { at.phagosomes = []; for (const q of phagosomes) { const [qx, qy] = q.at ? [x + q.at[0] * r, y + q.at[1] * r] : polar(x, y, r * (q.d ?? 0.5), q.deg ?? 0); const ph = phagosome(grp, { x: qx, y: qy, r: r * (q.r ?? 0.2), host: isTam ? 'tam' : 'macrophage', holds: q.holds === undefined ? 'bacterium' : q.holds, entity: q.entity, ang: q.ang, seed: q.seed, emph, cargo: q.cargo }); cell.phagosomes.push(ph); at.phagosomes.push([qx, qy, ph.r]); } }
  if (cup) cell.cup = engulfCup(cell, cup);
  if (eat) {
    const [ex, ey] = G.eat;
    cell.engulfed = phagosome(grp, { x: x + ex, y: y + ey, r: G.eatR, host: isTam ? 'tam' : 'macrophage', holds: G.eatR >= 6.5 && (large || (eat.size ?? 0.14) >= 0.24) ? 'cell' : 'bits', entity: eat.entity || 'healthy', ang: eatDeg, seed: eat.seed ?? 9, emph, cargo: emph }).grp;
    at.engulfed = [x + ex, y + ey];
  }
  return cell;
}
/** tumour-associated macrophage: macrophage({ kind: 'tam' }) */
export const tam = (p, o = {}) => macrophage(p, { ...o, kind: 'tam' });

/**
 * neutrophil: a round cell in pale rose whose nucleus is three to five lobes on an open arc, joined by threads of
 * chromatin, with fine granules through the cytoplasm. state 'resting' | 'crawling' (a broad, ruffled leading edge
 * toward `polarity`, the body behind, a small knob at the rear) | 'dying' (apoptosis: shrunken, four blebs, its
 * nucleus in three dense fragments; takes dyingCell's blebs, fragments and bodies).
 * cup: two arms closing on prey (engulfCup, as macrophage takes it); flat, on, gap: as tCell takes them.
 */
export function neutrophil(p, { x, y, r = 21, lobes = 3, state = 'resting', polarity = 0, seed = 6, cup = null, emph = 'subject', lw = null, flat = null, on = null, gap = 3, level = null, opacity, ...dying } = {}) {
  if (state === 'dying' || state === 'apoptotic') return apoptotic(p, { x, y, r, k: 0.8, rot: seed * 1.3, entity: 'neutrophil', cls: 'fk-neutrophil fk-neutrophil-dying', emph, lw, seed, level, opacity, fragments: 3, blebs: 4, bodies: 1, ...dying });
  const T = tonesOf(p, 'neutrophil', emph, 0, null, r), lv = level || levelIn(p, r), P = penOf(r, lw), crawl = state === 'crawling', pol = polarity * D2R, { cy, cn, ink, e } = T, press = pressOf(on, x, y, r, gap);
  const n = Math.max(3, Math.min(5, lobes));
  const G = I.memo(`ne/${f2(r)}/${lv}/${n}/${state}/${f2(pol)}/${seed}/${flatKey(flat, press)}`, () => {
    const R = I.rng(seed), ph = R() * 6;
    const rf = flatten(crawl ? crawlR(r, pol, { lead: 0.22, ruffle: 0.06, uropod: 0.3, n: 8, stretch: 1.3 }) : (t) => r * (1 + 0.028 * Math.sin(2 * t + ph) + 0.018 * Math.sin(3 * t + ph * 2) + (lv === 'S' ? 0 : 0.008 * Math.sin(9 * t + ph))), flat, press);
    const sh = shapeOf(fromFn(rf, crawl ? (lv === 'S' ? 40 : 72) : flat || press ? 36 : lv === 'S' ? 12 : 18), r);
    const c = crawl ? [-Math.cos(pol) * r * 0.3, -Math.sin(pol) * r * 0.3] : [0, 0];
    // lobes on an open arc about the centre, each turned along it and unlike its neighbours
    const mid = (crawl ? polarity + 180 : 150 + (R() - 0.5) * 60) * D2R, arc = (n === 3 ? 2.7 : n === 4 ? 3.4 : 4.0) * (0.9 + R() * 0.16), L = [];
    for (let i = 0; i < n; i++) { const t = mid + (i / (n - 1) - 0.5) * arc, d = r * (0.38 + (i % 2) * 0.06), big = 0.88 + R() * 0.26; L.push({ x: c[0] + Math.cos(t) * d, y: c[1] + Math.sin(t) * d, t, rx: r * (n > 3 ? 0.24 : 0.27) * big, ry: r * (n > 3 ? 0.18 : 0.2) * big }); }
    let thread = ''; for (let i = 0; i + 1 < L.length; i++) thread += `M${f1(L[i].x)} ${f1(L[i].y)}L${f1(L[i + 1].x)} ${f1(L[i + 1].y)}`;
    const lobe = L.map((l, i) => { const lrf = ellFn(l.rx, l.ry, l.t + 1.57); return lv === 'S' ? I.toD(fromFn(lrf, 8, 0.5, l.x, l.y), 1) : nucGeo(lrf, (l.rx + l.ry) / 2, { lv: 'M', style: 'lymph', seed: seed + i * 3, n: 10 }); });
    // fine granules: a few dots when small, a stipple from 40 px up
    const q = I.rng(seed * 7 + 2), gd = [];
    if (r >= 13 && r < RULES.stipple) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + q() * 0.4, d = r * (0.6 + q() * 0.24), gx = c[0] + Math.cos(a) * d, gy = c[1] + Math.sin(a) * d; if (I.edgeDist(sh.pts, gx, gy) > r * 0.1 && !L.some((l) => Math.hypot(gx - l.x, gy - l.y) < l.rx * 1.1)) gd.push(circD(gx, gy, Math.max(0.8, r * 0.04))); }
    const G0 = { sh, body: bodyGeo(sh, lv), c, L, thread, lobe, gd: gd.join('') };
    if (r >= RULES.stipple) { const sp = I.flat(sh.ch, crawl ? 1 : 3); G0.dots = dots(sp, r, lv === 'L' ? 4.6 : 4.4, { seed, chance: lv === 'L' ? 0.8 : 0.55, lean: 0.3, margin: 2.5 }); if (lv === 'L') G0.dots2 = dots(sp, r, 9, { seed: seed + 9, chance: 0.6, lean: 0.2, margin: 4 }); }
    return G0;
  });
  let pre = '';
  if (G.dots) pre += dotPath(G.dots, mix(cn.base, cy.core, 0.4), lv === 'L' ? 1.5 : 1.2, 0.7) + (G.dots2 ? dotPath(G.dots2, mix(cn.core, cn.deep, 0.5), 2.2, 0.45) : '');
  if (G.gd) pre += `<path class="fk-granules" d="${G.gd}" fill="${mix(cn.base, cy.core, 0.4)}"/>`;
  const tw = Math.max(1.6, r * 0.11), line0 = innerInk(cn, e);
  // the lobes and their threads are one nucleus group, drawn about the cell's centre
  let ns = `<path class="fk-n-line" d="${G.thread}" fill="none" stroke="${line0}" stroke-width="${f1(tw)}" stroke-linecap="round"/><path class="fk-n-base" d="${G.thread}" fill="none" stroke="${cn.base}" stroke-width="${f1(Math.max(0.6, tw - 1.7))}" stroke-linecap="round"/>`;
  if (lv === 'S') ns += `<path class="fk-n-base" d="${G.lobe.join('')}" fill="${cn.base}" stroke="${line0}" stroke-width="${r > 12 ? 1 : 0.8}"/>` + (r >= 16 ? `<path class="fk-n-deep" d="${G.L.map((l) => I.toD(fromFn(ellFn(l.rx * 0.62, l.ry * 0.62, l.t + 1.57), 6, 0.5, l.x + l.rx * 0.16, l.y + l.ry * 0.2), 1)).join('')}" fill="${cn.deep}" opacity="0.45"/>` : '');
  else G.L.forEach((l, i) => { ns += `<g transform="${tr(l.x, l.y)}">${nucSvg(G.lobe[i], cn, ink, e, p)}</g>`; });
  const nuclei = [{ x: 0, y: 0, R0: r * 0.5, svg: ns }];
  const grp = place(p, 'fk-neutrophil', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const cell = finish(grp, x, y, r, G.sh, P, ink, { nucleus: [x + G.c[0], y + G.c[1]], lobes: G.L.map((l) => [x + l.x, y + l.y]) }, nuclei, cn, { cup: null });
  cell.body.tone = cy; cell.body.level = lv;
  if (cup) cell.cup = engulfCup(cell, cup);
  return cell;
}

/**
 * mast cell: a round cell in rose lilac packed with dark indigo granules about a small oval nucleus; under r = 16 five
 * larger, lighter ones stand for them.
 * release (0..1): granules leaving it.
 */
export function mastCell(p, { x, y, r = 22, seed = 7, release = 0, emph = 'subject', lw = null, level = null, opacity } = {}) {
  const T = tonesOf(p, 'mast', emph, 0, null, r), lv = level || levelIn(p, r), P = penOf(r, lw), { cy, cn, ink, e } = T;
  const ph = srng(seed * 43 + 9)() * 6, nOut = Math.round(release * 6);
  const G = I.memo(`ms/${f2(r)}/${lv}/${seed}/${nOut}`, () => {
    const rf = (a) => r * (1 + 0.04 * Math.sin(3 * a + ph) + 0.025 * Math.sin(7 * a + ph * 2));
    const sh = shapeOf(fromFn(rf, lv === 'S' ? 16 : 28), r), q = srng(seed * 5 + 1), R = I.rng(seed + 3);
    const nr = r * 0.32, nc = [r * 0.04, r * 0.04], nrf = (t) => nr * (1 + 0.1 * Math.cos(2 * (t - ph)) + 0.03 * Math.sin(3 * t));
    // granules: two uneven rings about the nucleus, each granule nudged off its place and unlike in size
    const few = r < 16, gr = few ? r * 0.17 : Math.max(1.3, r * 0.075), ring = (d, n, off) => Array.from({ length: n }, (_, i) => { const a = (off + (i * 360) / n) * D2R + (R() - 0.5) * 0.4, dd = r * d * (1 + (R() - 0.5) * (few ? 0.12 : 0.3)); return [Math.cos(a) * dd, Math.sin(a) * dd, gr * (0.72 + R() * 0.62)]; });
    // (a small cell: five large ones round the nucleus, and what it has let go)
    const spots = (few ? [...ring(0.66, 5, 20), ...ring(0.7, nOut, 50)] : [...ring(0.5, 9, 10), ...ring(0.76, 14, 0)]).map(([gx, gy, g1]) => { const k = Math.min(1, (rf(Math.atan2(gy, gx)) - r * 0.05 - g1) / Math.hypot(gx, gy)); return [gx * k, gy * k, g1]; }), inD = [], outD = [], all = [];
    spots.forEach(([gx, gy, g1], i) => {
      let px = gx, py = gy;
      if (i >= spots.length - nOut) { const a = Math.atan2(gy, gx), d = r * (1.25 + q() * 0.4); px = Math.cos(a) * d; py = Math.sin(a) * d; outD.push(circD(px, py, g1)); } else inD.push(circD(px, py, g1));
      all.push([px, py]);
    });
    return { sh, body: bodyGeo(sh, lv), nc, nr, inD: inD.join(''), outD: outD.join(''), all, nuc: nucGeo(nrf, nr, { lv, style: 'fine', seed: seed + 2, n: 10 }) };
  });
  const gm = quiet(MOL.granM, e), gfill = r < 16 ? `fill="${mix(gm.base, cy.base, 0.22)}"` : `fill="${gm.base}" stroke="${mix(gm.core, ink, 0.4)}" stroke-width="${lv === 'S' ? 0.6 : 0.8}"`;
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const post = `<path class="fk-granules" d="${G.inD}" ${gfill}/>` + (G.outD ? `<path class="fk-granules fk-released" d="${G.outD}" ${gfill}/>` : '');
  const grp = place(p, 'fk-mast', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p }), nuclei, post });
  return finish(grp, x, y, r, G.sh, P, ink, { nucleus: [x, y], granules: G.all.map(([gx, gy]) => [x + gx, y + gy]) }, nuclei, cn);
}

/**
 * MDSC (myeloid-derived suppressor cell): a small round myeloid cell that never matured, olive. Its nucleus is a band
 * bent like a C that opens sideways (to the right or, by the seed, the left), fuller at one end and pinched somewhere along it, with a few
 * granules in the cytoplasm
 */
export function mdsc(p, { x, y, r = 16, seed = 3, emph = 'context', lw = null, level = null, opacity } = {}) {
  const T = tonesOf(p, 'mdsc', emph, 0, null, r), lv = level || levelIn(p, r), P = penOf(r, lw), { cy, cn, ink, e } = T;
  const G = I.memo(`md/${f2(r)}/${lv}/${seed}`, () => {
    const R = I.rng(seed * 7 + 1), ph = R() * 6, sh = shapeOf(fromFn((t) => r * (1 + 0.032 * Math.sin(2 * t + ph) + 0.022 * Math.sin(3 * t + ph * 2) + (lv === 'S' ? 0 : 0.008 * Math.sin(7 * t + ph))), lv === 'S' ? 12 : 20), r);
    // the band: its middle line bent round the open side, its breadth uneven
    const open = (R() < 0.6 ? 0 : Math.PI) + (R() - 0.5) * 0.7, a = r * 0.4, w0 = r * 0.4, m = lv === 'S' ? 8 : 12, span = 1.95 + R() * 0.25, up = R() < 0.5 ? 1 : -1, pinch = 0.3 + R() * 0.22, ox = -Math.cos(open) * r * 0.06, oy = -Math.sin(open) * r * 0.06;
    const fat = (u) => { const v = up > 0 ? u : 1 - u; return (0.86 + 0.3 * (1 - v)) * (1 - 0.22 * gauss(v - pinch - 0.12, 0.2)) * Math.pow(Math.max(0, Math.sin(Math.PI * (0.06 + 0.88 * v))), 0.42); };
    const mid = (u) => { const t = open + Math.PI - span + 2 * span * u, q = a * (1 + 0.07 * Math.sin(3 * u + ph)); return [ox + Math.cos(t) * q, oy + Math.sin(t) * q, t]; };
    const at = (u, off) => { const [mx, my, t] = mid(u), d = off * w0 * fat(u) * (off < 0 ? 0.86 : 1); return [mx + Math.cos(t) * d, my + Math.sin(t) * d]; };
    const side = (off, k = 0) => Array.from({ length: m + 1 }, (_, j) => at(k + ((1 - 2 * k) * j) / m, off));
    const ch = I.spline([...side(0.5), ...side(-0.5).reverse()], true, 0.5), pts = I.flat(ch, 3);
    const G0 = { sh, body: bodyGeo(sh, lv), band: I.toD(ch, 1), shade: cresD(ch, w0 * 0.3), nc: mid(0.5) };
    if (lv === 'L') G0.mito = [0.62, 2.5, -2.35].map((da) => { const t = open + da, d = r * (da < 1 && da > 0 ? 0.62 : 0.84); return [Math.cos(t) * d, Math.sin(t) * d, t / D2R + 90]; }).filter(([mx, my]) => I.edgeDist(pts, mx, my) < -r * 0.09 && I.edgeDist(sh.pts, mx, my) > r * 0.07);
    // granules: few, unlike, in the open side and round the rim
    const set = [];
    if (r >= 12) {
      let gd = ''; const n = lv === 'S' ? 4 : 8;
      for (let i = 0, k = 0; i < n && k < 60; k++) { const t = open + (R() - 0.5) * (i < n / 2 ? 1.5 : 5.6), d = r * (0.3 + R() * 0.52), gx = Math.cos(t) * d, gy = Math.sin(t) * d, q = Math.max(0.8, r * (0.03 + R() * 0.03)); if (I.edgeDist(pts, gx, gy) > -q * 2.2 || I.edgeDist(sh.pts, gx, gy) < q * 2.4 || set.some(([hx, hy, h]) => Math.hypot(gx - hx, gy - hy) < (q + h) * 1.8)) continue; set.push([gx, gy, q]); gd += circD(gx, gy, q); i++; }
      G0.gd = gd;
    }
    if (G0.mito) G0.gd = set.filter(([gx, gy]) => !G0.mito.some(([mx, my]) => Math.hypot(gx - mx, gy - my) < r * 0.16)).map((q) => circD(...q)).join('');
    if (lv !== 'S') {
      // chromatin: low cushions against the envelope along both edges of the band
      let c = '';
      for (const [n, off] of [[lv === 'L' ? 6 : 4, 0.47], [lv === 'L' ? 4 : 3, -0.47]]) for (let i = 0; i < n; i++) {
        const u0 = (i + 0.12 + R() * 0.2) / n, u1 = u0 + (0.5 + R() * 0.3) / n, dep = Math.sign(off) * (0.14 + R() * 0.12), q = [];
        for (let j = 0; j <= 4; j++) q.push(at(u0 + ((u1 - u0) * j) / 4, off)); for (let j = 3; j >= 1; j--) q.push(at(u0 + ((u1 - u0) * j) / 4, off - dep * Math.sin((Math.PI * j) / 4)));
        c += I.toD(I.spline(q, true, 0.5), 1);
      }
      G0.chrom = c; G0.res = I.reserve([ch], lv === 'L' ? 2.6 : 1.4, I.LIGHT, 1); G0.ring = I.ring([ch], lv === 'L' ? 1.5 : 1.2, I.LIGHT, 1, 0.62, 1.45);
      if (lv === 'L') {
        G0.env = I.toD(I.offset(I.halve(ch), Math.max(2.6, r * 0.026)), 1);
        G0.ndots = I.stipple(I.polyBox(pts), 4.8, (px, py) => (I.edgeDist(pts, px, py) > 3 ? 0.6 : 0), { seed: seed + 4 });
        G0.dots = dots(I.flat(sh.ch, 3), r, 6.2, { not: [pts], seed, chance: 0.65 });
        G0.hatch = contour((t) => r * (1 + 0.032 * Math.sin(2 * t + ph) + 0.022 * Math.sin(3 * t + ph * 2)), { rows: 2, step: 4.5, w: 0.9, seed, span: 1 });
      }
    }
    return G0;
  });
  let pre = '';
  if (G.dots) pre += dotPath(G.dots, stipInk(cy), 1.2, 0.55) + `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>` + G.mito.map(([mx, my, ma], i) => mito(mx, my, r * (0.18 - i * 0.015), r * 0.042, ma, cy, ink)).join('');
  if (G.gd) pre += `<path class="fk-granules" d="${G.gd}" fill="${mix(cn.base, cy.core, 0.45)}"/>`;
  const line0 = innerInk(cn, e);
  let ns = '';
  if (lv === 'S') ns = `<path class="fk-n-base" d="${G.band}" fill="${cn.base}" stroke="${line0}" stroke-width="${r > 12 ? 1.1 : 0.8}" stroke-linejoin="round"/>` + (r >= 12 ? `<path class="fk-n-deep" d="${G.shade}" fill="${cn.deep}" fill-rule="evenodd" opacity="0.6"/>` : '');
  else {
    if (G.env) ns += `<path class="fk-n-env" d="${G.env}" fill="${mix(cy.base, cy.paper, 0.6)}" stroke="${line0}" stroke-width="0.9" stroke-dasharray="${f1(r * 0.17)} ${f1(Math.max(3, r * 0.035))}"/>`;
    ns += `<path class="fk-n-paper" d="${G.band}" fill="${mix(cn.base, cn.paper, 0.5)}"/><path class="fk-n-base" d="${G.res}" fill="${washOf(cn, p)}"/><path class="fk-n-deep" d="${G.shade}" fill="${cn.deep}" fill-rule="evenodd" opacity="0.6"/><path class="fk-n-core" d="${G.chrom}" fill="${cn.core}" opacity="0.42"/>`;
    if (G.ndots) ns += dotPath(G.ndots, mix(cn.core, cn.deep, 0.3), 1.2, 0.5).replace('fk-b-tex', 'fk-n-tex');
    ns += `<path class="fk-n-line" d="${G.ring}" fill="${line0}" fill-rule="evenodd"/>`;
  }
  const nuclei = [{ x: 0, y: 0, R0: r * 0.42, svg: ns }];
  const grp = place(p, 'fk-mdsc', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  return finish(grp, x, y, r, G.sh, P, ink, { nucleus: [x + G.nc[0], y + G.nc[1]] }, nuclei, cn);
}

// ------------------------------------------------------------------ the dendritic cell
// One process: a limb that leaves p0 along a0 and reaches its tip along a1 (radians), so that it sweeps rather than
// points. Its half-width is wt at the tip and up to w0 more near the start, and falls off over the distance s from there:
// a broad root that flows into the body, then a long slender run, with a slow swell along it so that it is no ruled spike.
function limb(p0, tip, a0, a1, w0, wt, s, wav = 0) {
  const L = Math.hypot(tip[0] - p0[0], tip[1] - p0[1]), p1 = [p0[0] + Math.cos(a0) * L * 0.36, p0[1] + Math.sin(a0) * L * 0.36], p2 = [tip[0] - Math.cos(a1) * L * 0.32, tip[1] - Math.sin(a1) * L * 0.32];
  const at = (u) => { const v = 1 - u, a = v * v * v, c = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u, x = a * p0[0] + c * p1[0] + d * p2[0] + e * tip[0], y = a * p0[1] + c * p1[1] + d * p2[1] + e * tip[1];
    const ddx = 3 * v * v * (p1[0] - p0[0]) + 6 * v * u * (p2[0] - p1[0]) + 3 * u * u * (tip[0] - p2[0]), ddy = 3 * v * v * (p1[1] - p0[1]) + 6 * v * u * (p2[1] - p1[1]) + 3 * u * u * (tip[1] - p2[1]), l = Math.hypot(ddx, ddy) || 1;
    return { x, y, tx: ddx / l, ty: ddy / l, nx: ddy / l, ny: -ddx / l }; };
  return { at, wid: (u) => (wt * (1.5 - 0.5 * u) + w0 * Math.exp(-Math.pow((u * L) / s, 1.5)) * (1 - u * u) * (1 - 0.45 * Math.exp(-Math.pow((u * L) / (0.34 * s), 2)))) * (1 + wav * Math.sin(u * 8.5 + w0)), tip, L };
}
/** the point d px back from a limb's tip along its middle: what a leader to the end of a process points at (edge() with out < 0) */
function limbBack(A, d) { let u = 1, len = 0, q = A.tip; while (u > 0.3 && len < d) { u -= 0.01; const z = A.at(u); len += Math.hypot(z.x - q[0], z.y - q[1]); q = [z.x, z.y]; } return q; }
/** a limb's outline as path data, and as a polygon: each worked out once */
function limbD(A) {
  if (A.d) return A.d;
  const n = 8, first = [], second = [];
  for (let j = 0; j <= n; j++) { const u = (j / n) * 0.97, q = A.at(u), w = A.wid(u); first.push([q.x + q.nx * w, q.y + q.ny * w]); second.unshift([q.x - q.nx * w, q.y - q.ny * w]); }
  A.ch = I.spline([...first, A.tip, ...second], true, 0.5);
  return (A.d = I.toD(A.ch, 1));
}
const limbPoly = (A) => A.poly || (limbD(A), (A.poly = I.flat(A.ch, 2)));
/** light along the lit flank of each limb (a line's path data) and a sliver of shade, nothing at its ends, along the other (path data to fill) */
function limbShade(limbs, lv) {
  let lit = '', dark = '';
  for (const A of limbs) {
    const m = 8, u0 = A.fork ? 0.4 : 0.26, sg = [0.4, 0.6, 0.8].reduce((k, u) => k + A.at(u).nx * LX + A.at(u).ny * LY, 0) > 0 ? 1 : -1, out = [], back = []; let pen = 'M';
    for (let j = 0; j <= m; j++) {
      const u = u0 + ((0.95 - u0) * j) / m, q = A.at(u), w = A.wid(u), rim = -sg * Math.max(0, w - 0.5), dep = -sg * Math.max(0, w - 0.5 - w * 1.05 * Math.pow(Math.sin((Math.PI * (j + 0.02)) / (m + 0.04)), 0.7));
      if (u >= 0.34) { const a1 = Math.max(0, w - Math.min(w * 0.42, lv === 'L' ? 3.2 : 2)); lit += `${pen}${f1(q.x + sg * q.nx * a1)} ${f1(q.y + sg * q.ny * a1)}`; pen = 'L'; }
      out.push([q.x + q.nx * rim, q.y + q.ny * rim]); back.unshift([q.x + q.nx * dep, q.y + q.ny * dep]);
    }
    dark += I.toD(I.spline([...out, ...back], true, 0.5), 1);
  }
  return { lit, dark };
}
/** a low crescent of shade on the side away from the light of a round part of radius function rf, at k of its radius: path data to fill */
function bellyShade(rf, k = 0.98, deep = 0.17) {
  const sa = Math.atan2(-LY, -LX), bend = (d) => Array.from({ length: 9 }, (_, j) => { const t = sa + (j / 4 - 1) * 1.15, q = rf(t) * (k - d * Math.pow(Math.sin((Math.PI * j) / 8), 0.8)); return [Math.cos(t) * q, Math.sin(t) * q]; });
  return I.toD(I.spline([...bend(0), ...bend(deep).reverse()], true, 0.5), 1);
}
/**
 * The processes of a mature dendritic cell about its centre. Each of its `arms` main ones keeps to a sector about its
 * own direction (tipA): its root leans to one side of it, its tip to the other, and what else stands there (a side
 * arm, a veil) stands in the same sector, so that between any two sectors the body's surface is clear, for pins and
 * for a T cell. Farther out than about the body's edge, side arms and forks go where they like.
 * full: from r = 24 the whole cell (side arms, forks, veils); under it a compact, uneven star.
 * → { b, bodyRf, body, heart (the middle of it), tips, ends, pieces (limbs), webs: [{ ch, thin (what of it is seen as a thin sheet), broad (a veil, not a web), folds: [[p, c, q], ...] }] }
 */
function dcPlan(r, tipA, seed, full, veils) {
  const n = tipA.length, R = I.rng(seed * 11 + 5), reach = r * 2, b = r * (full ? 0.64 : 0.6), gap = TAU / n, half = Math.min(gap / 2 - 0.16, 0.46), pol = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
  const p1 = R() * 6, bodyRf = (t) => b * (1 + 0.06 * Math.sin(2 * t + p1) + 0.05 * Math.sin(3 * t + p1 * 2));
  // long processes in turn with shorter ones; the longest reaches 2 r
  const odd = R() < 0.5 ? 0 : 1, len = tipA.map((_, i) => (i % 2 === odd ? 0.86 + R() * 0.12 : 0.6 + R() * 0.2));
  len[len.indexOf(Math.max(...len))] = 1;
  const side = tipA.map(() => (R() < 0.5 ? 1 : -1)), wt = Math.max(0.6, reach * 0.016), w0 = r * (full ? 0.44 : 0.46), fall = r * (full ? 0.62 : 0.74), wav = r < 15 ? 0 : 0.05;
  // which sectors hold a side arm, and which a broad veil: by the seed
  const order = tipA.map((_, i) => [R(), i]).sort((u, v) => u[0] - v[0]).map((q) => q[1]);
  const nVeil = veils === 'auto' ? (full ? 1 + (R() < 0.35 ? 1 : 0) : 0) : Math.max(0, Math.min(n, +veils || 0)), nSide = full ? (n > 5 ? 2 : 3 - (nVeil > 1 ? 1 : 0)) : r >= 13 ? 1 : 0;
  const leaf = new Set([...order].sort((u, v) => len[u] - len[v]).slice(0, nVeil)), pair = new Set(order.filter((i) => !leaf.has(i)).slice(0, nSide));
  const pieces = [], webs = [], tips = [], ends = [];
  tipA.forEach((c, i) => {
    const s = side[i], sheet = leaf.has(i), root = c - s * half * (sheet ? 0.5 : 0.25 + R() * 0.3), ta = c + s * Math.min(0.15, gap * 0.12) * (sheet ? -1 : R()), hook = sheet || R() > 0.75 ? -0.8 : 1;
    const tip = pol(ta, reach * len[i]), A = limb(pol(root, b * 0.3), tip, root - s * hook * (0.14 + R() * 0.26), ta + s * hook * (0.42 + R() * 0.45), w0 * (0.86 + R() * 0.28), wt, fall, wav);
    pieces.push(A); tips.push(tip); ends.push(tip);
    if (pair.has(i)) {
      // a side arm on the hollow side of the process, shorter and thinner
      const ra = c + s * half * 0.8, l2 = reach * (0.52 + R() * 0.24), a2 = ra + s * (0.04 + R() * 0.12), B = limb(pol(ra, b * 0.35), pol(a2, l2), ra - s * 0.12, a2 + s * (0.3 + R() * 0.45), w0 * 0.7, wt, fall * 0.9, wav);
      pieces.push(B); ends.push(B.tip);
      // the web in the crotch between the two: it hangs from the flanks they turn to each other, its free edge a shallow hollow
      if (full && veils !== 0 && veils !== false) {
        const u1 = 0.6 + R() * 0.14, d1 = Math.hypot(B.at(u1).x, B.at(u1).y); let u0 = 0.2; while (u0 < 0.9 && Math.hypot(A.at(u0).x, A.at(u0).y) < d1) u0 += 0.02;
        const S = (Z, u, sg, k = 1) => { const q = Z.at(u), w = Z.wid(u) * sg * k; return [q.x + q.nx * w, q.y + q.ny * w]; }, turn = (q) => s * wrapA(Math.atan2(q[1], q[0]) - c);
        const q0 = S(A, u0, -s, 0.6), q1 = S(B, u1, s, 0.6), P = (k, f) => [(q0[0] + (q1[0] - q0[0]) * k) * f, (q0[1] + (q1[1] - q0[1]) * k) * f], edge = [P(0.28, 0.89), P(0.5, 0.85), P(0.74, 0.88)];
        const way = (pts) => I.spline(s > 0 ? pts : [...pts].reverse(), true, 0.45), us = [0.55, 0.78, 1], open = us.filter((k) => turn(S(A, u0 * k, -s)) < turn(S(B, u1 * k, s)));
        webs.push({ ch: way([[0, 0], S(A, u0 * 0.35, 0), S(A, u0 * 0.7, 0), S(A, u0, 0), ...edge, S(B, u1, 0), S(B, u1 * 0.7, 0), S(B, u1 * 0.35, 0)]),
          thin: open.length > 1 ? way([...open.map((k) => S(A, u0 * k, -s)), ...edge, ...open.slice().reverse().map((k) => S(B, u1 * k, s))]) : null,
          folds: [0.34, 0.64].map((k) => [P(k, 0.6), P(k + 0.03, 0.7), P(k, 0.81)]) });
      }
    }
    // the long ones fork partway out, on the side they turn from
    if (len[i] > 0.84 && r >= 12 && (full || len[i] === 1)) {
      const o = -s * Math.sign(hook), fu = 0.46 + R() * 0.14, q = A.at(fu), fa = Math.atan2(q.ty, q.tx) + o * (0.5 + R() * 0.2), fl = reach * (0.26 + R() * 0.12), tw = 1 / 1.35;
      const F = limb([q.x, q.y], [q.x + Math.cos(fa) * fl, q.y + Math.sin(fa) * fl], fa - o * 0.25, fa + o * 0.35, Math.max(0, A.wid(fu) * 0.95 - wt * 1.5), wt * tw * 1.2, fl * 0.5, wav);
      F.fork = true; pieces.push(F); ends.push(F.tip);
    }
    if (sheet) {
      // a veil: a broad thin sheet beside the process, its free edge ruffled
      const th = c + s * half * 0.5, hw = half * 0.8, far = reach * (0.54 + R() * 0.1), ph = R() * 6, sk = (R() - 0.5) * 0.3, pts = [[0, 0]], Q = (u) => b * 0.8 + (far - b * 0.8) * Math.pow(Math.sin(Math.PI * Math.pow(u, 1 + sk)), 0.42) * (1 + 0.05 * Math.sin(u * 12 + ph) + 0.04 * Math.sin(u * 6 + ph * 2));
      for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(pol(th - hw + 2 * hw * u, Q(u))); }
      // (what of it is seen as thin starts where it leaves the body, on a line bowed outward)
      const root = [0.86, 0.68, 0.5, 0.32, 0.14].map((u) => pol(th - hw + 2 * hw * u, b * (0.98 + 0.16 * Math.sin(Math.PI * u) + 0.03 * Math.sin(u * 20 + ph))));
      webs.push({ ch: I.spline(pts, true, 0.5), thin: I.spline([...pts.slice(1), ...root], true, 0.5), broad: true, folds: [0.24, 0.5, 0.78].map((u, j) => { const a = th - hw + 2 * hw * u, q = Q(u); return [pol(a + (0.5 - u) * 0.12, q * (0.52 + j * 0.05)), pol(a + 0.03, q * 0.7), pol(a, q * (0.88 - j * 0.03))]; }) });
    }
  });
  // The body flows into what stands on it: its outline is what is met going out from the centre (no farther than about
  // r), smoothed, so that the floor of a notch is a curve and not the corner between two flanks.
  const m = full ? 72 : 48, polys = [I.flat(fromFn(bodyRf, 12), 3), ...pieces.map(limbPoly), ...webs.map((w) => (w.poly = I.flat(w.ch, 3)))];
  const out = Array.from({ length: m }, (_, i) => Math.min(r * 1.02, firstOut(polys, (i / m) * TAU).t)), soft = out.map((_, i) => { let u = 0, v = 0; for (let j = -4; j <= 4; j++) { const k = Math.exp(-Math.pow((j * TAU) / m / 0.15, 2)); u += k * out[(i + j + m) % m]; v += k; } return u / v; });
  const body = I.spline(soft.map((q, i) => pol((i / m) * TAU, q * 0.995)), true, 0.5);
  const heart = I.spline(soft.filter((_, i) => i % 2 === 0).map((q, i) => pol((i / m) * 2 * TAU, Math.min(q * 0.84, bodyRf((i / m) * 2 * TAU) * 1.12))), true, 0.5);
  return { b, bodyRf, body, heart, tips, ends, pieces, webs };
}
/** where a ray from the centre at angle a first leaves a union of polygons, one of which holds the centre: { t, x, y } */
function firstOut(polys, a) {
  a += 1.7e-4;   // (a hair off, so that no ray runs through a corner, where a side's crossing counts twice or not at all)
  const dx = Math.cos(a), dy = Math.sin(a), spans = [];
  for (const pts of polys) {
    const ts = I.rayCuts(pts, 0, 0, a); if (!ts.length) continue;
    ts.sort((u, v) => u - v); if (ts.length % 2) ts.unshift(0);
    for (let i = 0; i + 1 < ts.length; i += 2) spans.push([ts[i], ts[i + 1]]);
  }
  spans.sort((u, v) => u[0] - v[0]);
  let t = 0; for (const [p, q] of spans) { if (p > t + 0.4) break; if (q > t) t = q; }
  return { t, x: dx * t, y: dy * t };
}
/**
 * dendritic cell: long processes that curve, taper and fork about a broad body and a bean of a nucleus, with thin
 * veils between some of them, English green. `arms` main processes stand about evenly round it from the seed's
 * angle; the seed also gives each its length and sweep, adds two or three side arms, and places forks and veils, so
 * that a cell shows seven to nine processes and no two seeds the same cell. Under r = 24 it is a compact, uneven star.
 * The notches between the main processes are clear at the body's surface, for pins and for a T cell to dock in.
 * r is the kit's measure: the body is about 0.7 r and the longest process reaches 2 r.
 *   state  'mature' (long thin processes) | 'immature' (a fuller body with short blunt ones and vacuoles: it is
 *          still eating)
 *   pins   on a mature cell: true (MHC class II with a foreign peptide and B7, in turn round the cell) | 'b7' (the
 *          B7 pins alone, where true puts them) | 'mhc2' (the MHC class II pins alone)
 *   foreign 'circle' | 'square': accepted, and changes nothing
 *   veils  'auto' (one or two broad sheets and the webs between a process and its side arm, from r = 24) | how many
 *          broad sheets, each beside a process | false: none, and no webs
 * edge(deg) is the end of a main process within 6 degrees of it, elsewhere the surface as a cell at the body meets
 * it: the first edge on the way out.
 * → at.tips: each main process's end, in order; at.ends: the ends of all processes, side arms and forks with them;
 *   at.notches: the angle (deg) midway between each main process and the next
 */
export function dendritic(p, { x, y, r = 15, arms = 5, seed = 3, state = 'mature', pins = false, foreign = 'circle', veils = 'auto', emph = 'context', lw = null, nucleus: nucO = null, level = null, opacity } = {}) {
  const ph = srng(seed * 977 + 1)() * 2, imm = state === 'immature', reach = r * (imm ? 1.42 : 2), full = r >= 24;
  const T = tonesOf(p, 'dc', emph, 0, null, r * 1.5), lv = level || levelIn(p, imm ? r : reach), P = penOf(imm ? r : reach, lw), N = nucOpt(nucO, [0, 0], r), { cy, cn, ink, e } = T;
  const tipA = Array.from({ length: arms }, (_, i) => -ph + (i * TAU) / arms);
  const G = I.memo(`dc/${f2(r)}/${lv}/${arms}/${seed}/${state}/${veils}/${N.key}`, () => {
    const R = I.rng(seed * 11 + 5);
    let b = r * 0.96, p1 = R() * 6, bodyRf = (t) => b * (1 + 0.07 * Math.sin(2 * t + p1) + 0.05 * Math.sin(3 * t + p1 * 2));
    let ch, body, heart, tips, ends, pieces = [], webs = [];
    if (imm) {
      // short blunt processes, unlike in reach and breadth and a little off their even places: the body's own outline
      // pushed out where each stands, with low ruffles between
      const odd = R() < 0.5 ? 0 : 1, lobe = tipA.map((a, i) => [a + (R() - 0.5) * 0.36, i % 2 === odd ? 0.34 + R() * 0.16 : 0.13 + R() * 0.13, i % 2 === odd ? 0.2 + R() * 0.1 : 0.26 + R() * 0.16]), low = Array.from({ length: 4 }, () => [R() * TAU, 0.05 + R() * 0.05, 0.13 + R() * 0.08]);
      const rf = (t) => bodyRf(t) + r * (lobe.reduce((u, [a, h, w]) => Math.max(u, h * Math.exp(-Math.pow(Math.abs(wrapA(t - a)) / w, 2.2))), 0) + low.reduce((u, [a, h, w]) => u + h * gauss(wrapA(t - a), w), 0));
      ch = fromFn(rf, lv === 'S' ? 36 : 64);
      ends = tips = lobe.map(([a]) => [Math.cos(a) * rf(a), Math.sin(a) * rf(a)]);
    } else ({ b, bodyRf, body, heart, tips, ends, pieces, webs } = dcPlan(r, tipA, seed, full, veils));
    // the whole cell as one path: body, limbs and veils overlap, and one fill joins them without a seam
    const d = imm ? I.toD(ch, 1) : I.toD(body, 1) + pieces.map((A) => limbD(A)).join('') + webs.map((w) => I.toD(w.ch, 1)).join('');
    // the pieces as polygons: what edge() meets, and (when first asked for) its silhouette
    const polys = imm ? [I.flat(ch, 4)] : [I.flat(body, 2), ...pieces.map(limbPoly), ...webs.map((w) => w.poly)];
    let sil = null;
    const sh = imm ? shapeOf(ch, r) : { ch: body, r, d, get pts() { return sil || (sil = silhouette(polys, lv === 'S' ? 180 : 360)); } };
    // the nucleus: a bean, a little off the body's centre
    const nr = r * N.frac(imm ? 0.44 : full ? 0.47 : 0.42), q0 = R() * 6, nc = [N.c[0] - b * 0.1, N.c[1] + b * 0.06], hull = imm ? I.flat(ch, 2) : polys[0];
    const nrf = (t) => nr * (1 + 0.16 * Math.sin(2 * t + q0) - 0.26 * gauss(wrapA(t - q0), 0.45) + 0.05 * Math.sin(3 * t));
    // (it draws back from a deep notch in the body's outline)
    for (let k = 0; k < 4; k++) { let ux = 0, uy = 0, worst = 0; for (let i = 0; i < 24; i++) { const t = (i / 24) * TAU, c = Math.cos(t), q = Math.sin(t), over = r * 0.1 - I.edgeDist(hull, nc[0] + c * nrf(t), nc[1] + q * nrf(t)); if (over > worst) { worst = over; ux = c; uy = q; } } if (worst <= 0) break; nc[0] -= ux * worst; nc[1] -= uy * worst; }
    const G0 = { sh, d, chs: imm ? null : [body, ...pieces.map((A) => A.ch), ...webs.map((w) => w.ch)], b, tips, ends, polys, mains: tips.map((t) => pieces.find((A) => A.tip === t)), nc, nr, nuc: nucGeo(nrf, nr, { lv: lv === 'L' && nr < 34 ? 'M' : lv, style: 'fine', seed: seed + 2, n: 14, nucleoli: lv === 'S' ? [] : nucleoliOf(seed, 1, 0.13) }) };
    if (imm) G0.bodyG = bodyGeo(sh, lv);
    else if (lv !== 'S') {
      // light down each limb's lit flank, a shade along the other (a sliver that starts and ends at nothing), and a low
      // crescent of it on the body's far side
      const { lit, dark } = limbShade(pieces, lv);
      // the wash lies thinner over the middle of the cell, round the nucleus
      G0.heart = I.toD(heart, 1);
      G0.lit = lit; G0.dark = dark; G0.bshade = bellyShade(bodyRf);
      if (webs.length) { G0.sheet = webs.map((w) => (w.thin === null ? '' : I.toD(I.offset(I.halve(w.thin || w.ch), w.broad ? -Math.min(4, reach * 0.03) : -0.8), 1))).join(''); G0.fold = webs.map((w) => w.folds.map(([p0, c, q]) => `M${f1(p0[0])} ${f1(p0[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(q[0])} ${f1(q[1])}`).join('')).join(''); }
    }
    // what it has drunk in: vacuoles of unlike size, clear of the nucleus
    if (imm) G0.vac = [[0.55, -0.36, 0.14], [0.66, 0.02, 0.075], [-0.56, 0.3, 0.09], [0.16, 0.66, 0.12], [-0.3, 0.66, 0.06]].slice(0, r < 14 ? 2 : 5).map(([u, v, q]) => circD(nc[0] * 0.5 + u * r, nc[1] * 0.5 + v * r, r * q)).join('');
    // mitochondria: in a mature cell where three of its processes begin
    if (lv === 'L') G0.mito = imm ? [[b * 0.2, -b * 0.76, 35], [-b * 0.62, -b * 0.5, -40], [b * 0.62, b * 0.46, 80]] : pieces.filter((A) => tips.includes(A.tip)).slice(0, 3).map((A, i) => { let u = 0; while (u < 0.6 && Math.hypot(A.at(u).x, A.at(u).y) < r * (0.76 + i * 0.05)) u += 0.01; const q = A.at(u), w = A.wid(u) * (i % 2 ? 0.3 : -0.25); return [q.x + q.nx * w, q.y + q.ny * w, Math.atan2(q.ty, q.tx) / D2R + 8]; });
    if (lv === 'L') G0.dots = dots(imm ? I.flat(fromFn((t) => bodyRf(t) * 1.02, 12), 4) : I.flat(heart, 2), b, 5.2, { not: [I.flat(fromFn(nrf, 12, 0.5, nc[0], nc[1]), 3)], seed, chance: 0.75, margin: 3, lean: 0.4 });
    return G0;
  });
  // The contour is two ink copies under the wash: one stroked a hair wider all round, one moved away from the light.
  // The three share one path, written in page coordinates in a group without a transform: the body can be morphed by
  // writing new path data to all of them (body.set), and its shading lies apart, in the form group.
  const wash = lv === 'S' ? mix(cy.base, cy.deep, 0.22) : cy.base, sw = swellOf(P), fw = fineOf(P);
  const dAbs = imm ? '' : I.chainsD(G.chs.map((ch) => I.mapChain(ch, ([px, py]) => [px + x, py + y])), 1);
  let body = `<path class="fk-pen fk-b-rim" d="${dAbs}" fill="${ink}" stroke="${ink}" stroke-width="${f2(2 * fw)}" stroke-linejoin="round"/><path class="fk-pen fk-b-under" d="${dAbs}" fill="${ink}" stroke="${ink}" stroke-width="${f2(fw)}" stroke-linejoin="round" transform="${away(sw)}"/><path class="fk-b-wash" d="${dAbs}" fill="${wash}"/>`, form = '';
  // (empty until the body is morphed, when the form group is hidden and one shade along the far edges stands for it)
  if (!imm && lv !== 'S') body += `<path class="fk-b-shade" d="" data-w="${f1(r * 0.13)}" fill="${cy.deep}" fill-rule="evenodd" opacity="0.6"/>`;
  if (G.bshade) form += `<path class="fk-b-tex" d="${G.heart}" fill="${cy.paper}" opacity="0.28"/><path class="fk-b-shade" d="${G.dark}${G.bshade}" fill="${cy.deep}" opacity="0.6"/>`
    + (G.lit ? `<path class="fk-b-tex" d="${G.lit}" fill="none" stroke="${cy.paper}" stroke-width="${lv === 'L' ? 2.2 : 1.5}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>` : '')
    // a veil is thin: paler than the body it comes from, with a few folds
    + (G.sheet ? `<path class="fk-b-tex fk-veil" d="${G.sheet}" fill="${cy.paper}" opacity="0.45"/><path class="fk-b-tex" d="${G.fold}" fill="none" stroke="${cy.core}" stroke-width="${lv === 'L' ? 1.1 : 0.8}" stroke-linecap="round" opacity="0.7"/>` : '');
  if (imm) body = bodySvg(G.bodyG, cy, ink, P, lv, { node: p, pre: `<path class="fk-vacuoles" d="${G.vac}" fill="${cy.paper}" stroke="${lv === 'S' ? cy.core : ink}" stroke-width="0.7"/>` });
  if (lv === 'L') { const tex = dotPath(G.dots, stipInk(cy), 1.25, 0.55) + G.mito.map(([mx, my, ma], i) => mito(mx, my, r * (0.17 - i * 0.005), r * 0.042, ma, cy, ink)).join(''); if (imm) body = body.replace('<path class="fk-pen fk-b-line"', tex + '<path class="fk-pen fk-b-line"'); else form += tex; }
  const c = retoned(cn, N.tone), nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, c, svg: nucSvg(G.nuc, c, ink, e, p, { nucleoli: N.nucleoli, cyt: cy }) }];
  const grp = place(p, imm ? 'fk-dc fk-dc-immature' : 'fk-dc', opacity, x, y, { body, bodyAbs: !imm, form, nuclei });
  const put1 = (list) => list.map(([tx, ty]) => [x + tx, y + ty]);
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], tips: put1(G.tips), ends: put1(G.ends), notches: tipA.map((a) => (a + Math.PI / arms) / D2R), pins: [] };
  const cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn, { pins: null });
  cell.body.tone = cy; cell.body.level = lv;
  if (!imm) {
    cell.outline = () => dAbs;
    const half = Math.PI / arms;
    cell.edge = (deg, out = 0) => {
      const a = deg * D2R, i = G.tips.findIndex(([tx, ty]) => Math.abs(wrapA(Math.atan2(ty, tx) - a)) < 0.105);
      // the end of a process faces along it: what stands or docks on a tip points straight out
      if (i >= 0 && out < 0) { const [bx, by] = limbBack(G.mains[i], -out); return [x + bx, y + by, deg]; }
      if (i >= 0) { const d = Math.hypot(...G.tips[i]) + out; return [x + Math.cos(a) * d, y + Math.sin(a) * d, deg]; }
      // elsewhere the first edge on the way out, and its normal; in the middle of a notch, whose floor is a hollow, the way it opens
      const h = firstOut(G.polys, a), u = firstOut(G.polys, a - 0.06), v = firstOut(G.polys, a + 0.06), tx = v.x - u.x, ty = v.y - u.y, tl = Math.hypot(tx, ty) || 1;
      let nx = ty / tl, ny = -tx / tl; if (nx * Math.cos(a) + ny * Math.sin(a) < 0) { nx = -nx; ny = -ny; }
      const mid = Math.min(...tipA.map((q) => Math.abs(wrapA(a - q - half)))), k = Math.max(0, 1 - mid / Math.min(0.32, half * 0.6));
      nx += Math.cos(a) * k * 3; ny += Math.sin(a) * k * 3; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
      return [x + h.x + nx * out, y + h.y + ny * out, Math.atan2(ny, nx) / D2R];
    };
  }
  // a mature cell displays what it collected (MHC II pins with foreign peptide) and B7, its co-stimulation
  if (pins && !imm) {
    cell.pins = pinGroup(grp);
    const len = Math.max(3, r * 0.2), pr = Math.max(1.8, r * 0.12);
    tipA.forEach((a, i) => {
      if (pins === (i % 2 ? 'mhc2' : 'b7')) return;   // one kind alone: the other's places stay empty
      const [px, py, n] = cell.edge((a + Math.PI / arms) / D2R, 0.4);
      at.pins.push((i % 2 ? b7Pin(cell.pins, { x: px, y: py, ang: n, len, r: pr, emph }) : mhcPin(cell.pins, { x: px, y: py, ang: n, len, r: pr, role: 'hot', cls: 2, shape: foreign, emph })).tip);
    });
  }
  return cell;
}

// ------------------------------------------------------------------ stroma and blood
/**
 * fibroblast: a spindle drawn out to two fine ends, with an elongated nucleus. ang (deg) is its long axis;
 * emph 'subject' for a cancer-associated fibroblast building a barrier, 'context' elsewhere.
 */
export function fibroblast(p, { x, y, len = 56, w = 11, ang = 0, seed = 1, emph = 'context', lw = null, level = null, opacity } = {}) {
  const T = tonesOf(p, 'fibroblast', emph, 0, null, w), L = len / 2, W = w / 2, lv = level || levelIn(p, W * 2.4), P = penOf(W * 2.4, lw), { cy, cn, ink, e } = T;
  const G = I.memo(`fb/${f2(len)}/${f2(w)}/${f2(ang)}/${seed}/${lv}`, () => {
    const R = I.rng(seed), ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), bend = (R() - 0.5) * 0.16, k1 = 0.9 + R() * 0.3, k2 = 0.9 + R() * 0.3;
    const P2 = (u, v) => { const vv = v + bend * L * (1 - (u / L) * (u / L)); return [u * ca - vv * sa, u * sa + vv * ca]; };
    // a belly about the nucleus that tapers to both ends, one flank fuller than the other
    const top = [[-L, 0], [-L * 0.62, -W * 0.3], [-L * 0.26, -W * 0.92 * k1], [L * 0.08, -W * 1.02 * k1], [L * 0.44, -W * 0.5], [L * 0.76, -W * 0.2]], bot = [[L, 0], [L * 0.7, W * 0.24], [L * 0.36, W * 0.62 * k2], [0, W * 0.98 * k2], [-L * 0.36, W * 0.72], [-L * 0.7, W * 0.26]];
    const sh = shapeOf(I.spline([...top, ...bot].map(([u, v]) => P2(u, v)), true, 0.42), W);
    const nrx = Math.min(L * 0.3, W * 1.5), nry = W * 0.5, nc = P2(-L * 0.02, -W * 0.02), nrf = ellFn(nrx, nry, ang * D2R);
    return { sh, body: bodyGeo(sh, lv, { shade: W >= 7, k: 0.5 }), nc, nr: (nrx + nry) / 2, ends: [P2(-L, 0), P2(L, 0)], nuc: nucGeo(nrf, Math.max(nrx * 0.6, nry), { lv: lv === 'L' ? 'M' : lv, style: 'fine', seed: seed + 2, n: 16 }) };
  });
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const grp = place(p, 'fk-fibroblast', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p }), nuclei });
  const cell = finish(grp, x, y, L, G.sh, P, ink, { nucleus: [x + G.nc[0], y + G.nc[1]], ends: G.ends.map(([ex, ey]) => [x + ex, y + ey]) }, nuclei, cn);
  cell.edge = ovalEdge(cell.edge, L, w / 2, ang);
  return cell;
}

/**
 * red blood cell: a disc without a nucleus, in dusky rose, hollowed on both faces. view: the side it is seen from:
 *   'face'     the whole disc, its hollow a soft shallow dimple, paler toward the middle where the cell is thin
 *   'tilt'     at an angle: an oval (lie: its narrow axis over its long one, 0.4 to 0.85), the dimple flatter than the
 *              outline and nearer its far side, so that the near rim shows its thickness
 *   'side'     all but edge-on: a thin lens with round ends, the hollow of the near face a sliver in it. Quite edge-on it
 *              would be a bare rod, which is what a bacterium is
 *   'chute', 'slipper'   squeezed along a capillary: the flow rounds its front and hollows it behind, evenly (a
 *              parachute) or with one side drawn out (skew: how far, -1 to 1), the hollow seen as an open bowl
 * ang (deg) turns it: the long axis of a 'tilt' or a 'side', the way a squeezed cell moves; the light stays where it is.
 * redMix() deals the views out for a stream of them.
 */
export function redBloodCell(p, { x, y, r = 11, view = 'face', ang = 0, lie = 0.64, skew = view === 'slipper' ? 0.62 : 0, emph = 'subject', lw = null, opacity } = {}) {
  const T = tonesOf(p, 'rbc', emph, 0, null, r), P = penOf(Math.min(r, 40), lw), { cy, ink } = T, lv = levelIn(p, view === 'side' ? r * 0.8 : r) === 'S' ? 'S' : 'M', bent = view === 'chute' || view === 'slipper';
  const G = I.memo(`rb/${f2(r)}/${lv}/${view}/${f2(ang)}/${view === 'tilt' ? f2(lie) : bent ? f2(skew) : ''}`, () => {
    const a = ang * D2R, ca = Math.cos(a), sa = Math.sin(a), M = ([u, v]) => [u * ca - v * sa, u * sa + v * ca], ph = a * 3 + r;
    if (bent) {
      // f along the way it moves, b across it, in shares of r; the skew grows from the nose to the open end
      const nar = 1 - 0.32 * Math.abs(skew), rear = -0.68, at = ([f, b]) => { const t = Math.max(0, Math.min(1, (0.74 - f) / (0.74 - rear))); return M([(f * (1 + 0.16 * Math.abs(skew)) + skew * b * t * 0.62) * r, b * nar * r]); };
      const half = [[0.655, 0.4], [0.4, 0.74], [-0.04, 0.9], [-0.44, 0.88], [-0.6, 0.68], [-0.67, 0.34]], sh = shapeOf(I.spline([[0.74, 0], ...half, [rear, 0], ...half.slice().reverse().map(([f, b]) => [f, -b])].map(at), true, 0.5), r);
      const bowl = (f0, rf, rb, k = 0) => I.toD(I.spline(Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * TAU, [u, v] = at([f0 + rf * Math.cos(t), rb * Math.sin(t)]); return [u + LX * k * r, v + LY * k * r]; }), true, 0.5), r < 9 ? 2 : 1);
      return { sh, body: bodyGeo(sh, lv, { shade: r >= 7, k: 0.2 }), bowl: bowl(-0.42, 0.17, 0.67), floor: r >= 7 ? bowl(-0.4, 0.115, 0.52, -0.045) : '' };
    }
    // the outline a little off round; the hollow in it a step paler toward its middle, the slope under the light in shade
    // and the one across from it lit. Tilted, the face looks toward the light, and the hollow lies that way. All but edge-on
    // most of what is seen is the rim's own thickness: its ends stay full while the face closes to a sliver
    const thin = view === 'side', q = thin ? 0.38 : view === 'tilt' ? Math.max(0.4, Math.min(0.85, lie)) : 1, up = -sa * LX + ca * LY < 0 ? -1 : 1, off = q === 1 ? 0 : up * r * (thin ? 0.12 : 0.2 * Math.sqrt(1 - q * q)), ox = -sa * off, oy = ca * off;
    const wob = (t) => 1 + 0.014 * Math.sin(2 * t + ph) + 0.01 * Math.sin(3 * t + ph * 2), full = (t) => (thin ? (Math.abs(Math.cos(t)) ** 2.3 + Math.abs(Math.sin(t)) ** 2.3) ** (-1 / 2.3) : 1), n = r < 9 ? 10 : 16, qd = q === 1 ? 1 : thin ? 0.27 : q * 0.86;
    const oval = (k, z, m, dx, dy, w0, f = () => 1) => I.spline(Array.from({ length: m }, (_, i) => { const t = (i / m) * TAU, w = k * r * wob(t + w0) * f(t), [u, v] = M([Math.cos(t) * w, Math.sin(t) * w * z]); return [u + dx, v + dy]; }), true, 0.52);
    const sh = shapeOf(oval(1, q, n, 0, 0, 0, full), thin ? r * 0.6 : r), ring = (k) => oval(k, qd, 14, ox, oy, 1);
    const steps = (r < 6 ? [0.46] : r < 14 ? [0.6, 0.4] : [0.68, 0.57, 0.46, 0.33]).map((k) => I.toD(ring(k), r < 9 ? 2 : 1));
    const slope = (k, d, sg) => { const c = ring(k); return I.toD(c, 1) + I.toD(drawnIn(c, (nx, ny) => { const s = Math.max(0, sg * (nx * LX + ny * LY)); return r * d * (thin ? 0.55 : 1) * s * s + 0.12; }), 1); };
    return { sh, body: bodyGeo(sh, lv, { shade: r >= 7, k: 0.2 }), steps, slopes: r < 6 ? [slope(0.5, 0.15, 1)] : [slope(0.68, 0.2, 1), slope(0.62, 0.11, 1)], lit: r >= 9 ? slope(0.66, 0.1, -1) : '' };
  });
  let pre = '';
  if (G.steps) {
    const n = G.steps.length, form = (d, fill, o = 1) => `<path class="fk-b-form" d="${d}" fill="${fill}" fill-rule="evenodd"${o < 1 ? ` opacity="${o}"` : ''}/>`;
    pre = G.steps.map((d, i) => form(d, mix(cy.base, cy.paper, n === 1 ? 0.3 : 0.06 + (0.34 * (i + 1)) / n))).join('') + G.slopes.map((d) => form(d, cy.deep, G.slopes.length === 1 ? 0.5 : 0.36)).join('') + (G.lit ? form(G.lit, cy.paper, 0.4) : '');
  } else if (G.bowl) pre = `<path class="fk-b-form" d="${G.bowl}" fill="${mix(cy.deep, cy.core, 0.62)}" stroke="${mix(cy.core, ink, 0.45)}" stroke-width="${f2(Math.max(0.4, Math.min(1, r * 0.03)))}"/>${G.floor ? `<path class="fk-b-form" d="${G.floor}" fill="${mix(cy.deep, cy.core, 0.12)}"/>` : ''}`;
  const grp = place(p, 'fk-rbc', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }) });
  return finish(grp, x, y, r, G.sh, P, ink, {}, [], T.cn);
}
/**
 * the views of the red cells in a stream, two of the face to two at an angle to one edge-on, no two alike running, the
 * first three never edge-on (a vessel with so few says blood by the disc and the oval), each turned its own way:
 * redMix(seed) → (i, flow = 0) → { view, ang, lie, skew, reach }, for the i-th of them, to spread into redBloodCell()'s
 * options. flow: the way the blood runs (deg); reach: how far the cell stands out to either side of it, in shares of its
 * radius. tight: a vessel no wider than they are: most of them squeezed (reach 0.9 or so).
 */
export function redMix(seed = 1, { tight = false } = {}) {
  const V = tight ? ['tilt', 'chute', 'slipper', 'face', 'chute', 'tilt', 'chute', 'slipper', 'face', 'chute'] : ['face', 'tilt', 'face', 'side', 'tilt', 'face', 'tilt', 'side', 'face', 'tilt'], s10 = ((Math.round(seed) % 10) + 10) % 10;
  // where in that round each seed begins: loose, at a place with no edge-on cell among the first three
  const at0 = tight ? (s10 * 3) % 10 : [0, 4, 8, 9, 8, 9, 8, 9, 4, 8][s10];
  return (i, flow = 0) => {
    const R = I.rng(seed * 101 + i * 17 + 5), view = V[(at0 + i) % 10], sg = R() < 0.5 ? -1 : 1, lie = 0.54 + R() * 0.24;
    const turn = view === 'chute' || view === 'slipper' ? sg * (3 + R() * 6) : view === 'side' ? 90 + sg * (12 + R() * 38) : view === 'tilt' ? (tight ? 90 + sg * (8 + R() * 24) : sg * (22 + R() * 60)) : 0, c = Math.cos(turn * D2R), s = Math.sin(turn * D2R);
    return { view, ang: flow + turn, lie, skew: view === 'slipper' ? sg * 0.62 : view === 'chute' ? sg * 0.1 : 0, reach: view === 'side' ? 0.62 * Math.abs(s) + 0.38 : view === 'tilt' ? Math.hypot(s, lie * c) : view === 'face' ? 1 : 0.92 };
  };
}

/** platelet: a small lens-shaped fragment of cell in pale grey with a few granules. state 'resting' | 'activated' (it throws out spikes) */
export function platelet(p, { x, y, r = 7, state = 'resting', seed = 9, emph = 'subject', lw = null, opacity } = {}) {
  const T = tonesOf(p, 'platelet', emph, 0, null, r), P = penOf(r, lw), { cy, cn, ink } = T;
  const G = I.memo(`pt/${f2(r)}/${state}/${seed}`, () => {
    const ph = srng(seed * 17 + 3)() * 6, R = I.rng(seed);
    const sp = [0, 1.7, 2.9, 4.5].map((a, i) => [ph + a + (R() - 0.5) * 0.5, [0.8, 0.36, 0.62, 0.3][i] * (0.85 + R() * 0.3), 0.12 + R() * 0.08]);
    const rf = state === 'activated'
      ? (a) => r * (0.66 + 0.05 * Math.sin(2 * a + ph) + sp.reduce((u, [b, h, w]) => Math.max(u, h * Math.exp(-Math.pow(Math.abs(wrapA(a - b)) / w, 1.6))), 0))
      : (a) => r * (1 + 0.1 * Math.sin(2 * a + ph) + 0.06 * Math.sin(3 * a + ph * 2)) * (1 - 0.25 * Math.abs(Math.sin(a + ph)));
    const sh = shapeOf(fromFn(rf, state === 'activated' ? 48 : 12), r);
    const ga = ph + 0.4, gd = [[-0.36, 0.1, 0.12], [-0.1, -0.14, 0.085], [0.14, 0.12, 0.11], [0.36, -0.1, 0.07]].map(([u, v, q]) => circD((Math.cos(ga) * u - Math.sin(ga) * v) * r * 0.8, (Math.sin(ga) * u + Math.cos(ga) * v) * r * 0.8, Math.max(0.7, r * q))).join('');
    return { sh, body: bodyGeo(sh, 'S', { shade: r >= 9 }), gd };
  });
  const grp = place(p, 'fk-platelet', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, 'S', { node: p, pre: `<path class="fk-granules" d="${G.gd}" fill="${mix(cn.base, cn.deep, 0.4)}"/>` }) });
  return finish(grp, x, y, r, G.sh, P, ink, {}, [], cn);
}

// ------------------------------------------------------------------ thymic epithelium
/**
 * cortical thymic epithelial cell: a pale branched cell whose long processes, curved, tapering and here and there forked, hold
 * thymocytes in the hollows between them, with MHC pins (self peptides) along its membrane. arms: number of processes;
 * ang: the first one (deg), the others at even steps from it; reach: how far they go beyond the body's radius r.
 * pins: true (about 20, spaced along the flanks of the processes, none in a hollow's floor) | false |
 * [{ deg, role, len, r, shape }] (shape: mhcPin's).
 * → at.tips [[x, y, deg]]: the ends of the processes, in order, each with the way it points
 */
export function corticalEpi(p, { x, y, r = 40, reach = 58, arms = 4, ang = -20, pins = true, seed = 1, emph = 'subject', lw = null, level = null, opacity } = {}) {
  const T = tonesOf(p, 'epithelium', emph, 0, null, r), lv = level || levelIn(p, r + reach * 0.9), P = penOf((r + reach) * 0.7, lw), { cy, cn, ink, e } = T, A0 = ang * D2R, step = TAU / arms;
  const G = I.memo(`ct/${f2(r)}/${f2(reach)}/${arms}/${f2(ang)}/${seed}/${lv}`, () => {
    const R = I.rng(seed * 3 + 1), ph = R() * 6, k = Array.from({ length: arms }, () => 0.86 + R() * 0.14), wt = Math.max(1.1, r * 0.055), limbs = [], pts = [], tips = [];
    const pol = (t, d) => [Math.cos(t) * d, Math.sin(t) * d], bodyRf = (t) => r * (1 + 0.05 * Math.sin(3 * t + ph) + 0.03 * Math.sin(2 * t + ph * 2)), far = Math.max(1, r * 0.98), n = lv === 'S' ? 4 : 6;
    const wide = r * 0.62 * Math.min(1, 4.4 / arms), turn0 = R() < 0.5 ? 1 : -1, plan = k.map((q, i) => ({ a: A0 + i * step, s: (i % 3 === 1 ? -1 : 1) * turn0, bow: 0.3 + R() * 0.45, lean: (0.1 + R() * 0.16) * Math.min(1, 4 / arms), wk: 0.84 + R() * 0.36, len: r + reach * q, fork: R() }));
    const long = plan.reduce((u, q, i) => (q.fork > plan[u].fork ? i : u), 0);
    // round the cell in the order of the angle: up one flank of a process, over its tip, down the other, across the hollow
    plan.forEach((q, i) => {
      const tip = pol(q.a, q.len), root = q.a - q.s * q.lean, A = limb(pol(root, r * 0.4), tip, root - q.s * q.bow * 0.35, q.a + q.s * q.bow, wide * q.wk, wt, r * 0.82, 0.04);
      limbs.push(A); tips.push(tip);
      let u0 = 0.12; while (u0 < 0.6 && Math.hypot(A.at(u0).x, A.at(u0).y) < far * 1.06) u0 += 0.02;
      const at = (Z, u, sg) => { const z = Z.at(u), w = Z.wid(u) * sg; return [z.x + z.nx * w, z.y + z.ny * w]; }, us = Array.from({ length: n + 1 }, (_, j) => u0 + ((0.97 - u0) * j) / n);
      // a fork on the flank it bows away from, on the process the seed picks (and a second one on a large cell)
      const forked = r >= 15 && (i === long || (r >= 26 && arms > 3 && i === (long + 2) % arms)), fu = 0.36 + R() * 0.12, sg = -q.s; let F = null;
      if (forked) { const z = A.at(fu), fa = Math.atan2(z.ty, z.tx) + (sg > 0 ? -1 : 1) * (0.78 + R() * 0.22), fl = (q.len - r * 0.6) * (0.36 + R() * 0.1); F = limb([z.x, z.y], [z.x + Math.cos(fa) * fl, z.y + Math.sin(fa) * fl], fa, fa + (sg > 0 ? 1 : -1) * 0.35, A.wid(fu) * 0.8, wt * 0.9, fl * 0.5, 0.04); F.fork = true; limbs.push(F); }
      const spur = () => { for (const u of [0.42, 0.62, 0.8, 0.96]) pts.push(at(F, u, 1)); pts.push(F.tip); for (const u of [0.96, 0.8, 0.62, 0.42]) pts.push(at(F, u, -1)); };
      const near = (u) => F && Math.abs(u - fu) < 0.13;
      let done = false;
      for (const u of us) { if (F && sg > 0 && !done && u > fu) { spur(); done = true; } if (!(sg > 0 && near(u))) pts.push(at(A, u, 1)); }
      pts.push(tip);
      for (const u of [...us].reverse()) { if (F && sg < 0 && !done && u < fu) { spur(); done = true; } if (!(sg < 0 && near(u))) pts.push(at(A, u, -1)); }
      const b = plan[(i + 1) % arms], mid = q.a + step / 2 + (q.s * q.lean * -0.4 + b.s * b.lean * -0.4) * 0.5;
      pts.push(pol(mid, far * (arms > 4 ? 1.1 : 0.9 + R() * 0.1)));
    });
    const sh = shapeOf(I.spline(pts, true, 0.46), r), nrx = r * 0.52, nry = r * 0.42, nc = [-r * 0.1, r * 0.08], q0 = R() * 3, nrf = (t) => ellFn(nrx, nry, 0.3 + q0 * 0.3)(t) * (1 + 0.04 * Math.sin(3 * t + ph)), nlv = lv === 'L' && r < 60 ? 'M' : lv;
    const G0 = { sh, tips, limbs: limbs.filter((A) => !A.fork), body: { d: sh.d }, nc, nr: (nrx + nry) / 2, nuc: nucGeo(nrf, (nrx + nry) / 2, { lv: nlv, style: 'fine', seed: seed + 2, n: 12, nucleoli: nlv === 'S' ? [] : nucleoliOf(seed + 4, 1, 0.12) }) };
    // places for pins: along both flanks of each process, as far apart as a pin is wide
    const seat = Math.max(11, r * 0.4), head = Math.max(5, r * 0.2), seats = [];
    for (let j = 0; j < sh.pts.length; j++) { const [ux, uy] = sh.pts[j], d = Math.hypot(ux, uy); if (d < r * 1.16 || tips.some(([tx, ty]) => Math.hypot(tx - ux, ty - uy) < wt * 3) || seats.some(([sx, sy]) => Math.hypot(sx - ux, sy - uy) < seat)) continue; const v = sh.pts[(j + 1) % sh.pts.length], w = sh.pts[(j + sh.pts.length - 1) % sh.pts.length], tx = v[0] - w[0], ty = v[1] - w[1], l = Math.hypot(tx, ty) || 1; let nx = ty / l, ny = -tx / l; if (I.inPoly(sh.pts, ux + nx * 2, uy + ny * 2)) { nx = -nx; ny = -ny; } if (I.edgeDist(sh.pts, ux + nx * head, uy + ny * head) > -head * 0.8) continue; seats.push([ux, uy, Math.atan2(ny, nx) / D2R, nx, ny]); }
    G0.seats = seats;
    if (lv !== 'S') {
      G0.body.res = I.reserve([sh.ch], lv === 'L' ? 3 : 2, I.LIGHT, 1);
      const L = limbShade(limbs, lv); G0.lit = L.lit; G0.dark = L.dark + bellyShade(bodyRf, 0.96, 0.15);
      G0.heart = I.toD(fromFn((t) => bodyRf(t) * 0.86, 12), 1);
    }
    if (lv === 'L') {
      G0.dots = dots(I.flat(fromFn((t) => bodyRf(t) * 1.04, 16), 3), r, 6, { not: [I.flat(fromFn(nrf, 12, 0.5, nc[0], nc[1]), 3)], seed, chance: 0.6, dens: (px, py) => (I.edgeDist(sh.pts, px, py) > 4 ? 1 : 0) });
      G0.mito = limbs.filter((A) => !A.fork).slice(0, 3).map((A, i) => { let u = 0; while (u < 0.6 && Math.hypot(A.at(u).x, A.at(u).y) < r * (1.02 + i * 0.07)) u += 0.01; const z = A.at(u), w = A.wid(u) * (i % 2 ? 0.25 : -0.2); return [z.x + z.nx * w, z.y + z.ny * w, Math.atan2(z.ty, z.tx) / D2R + 6]; });
    }
    return G0;
  });
  let pre = '';
  if (G.dark) pre += `<path class="fk-b-tex" d="${G.heart}" fill="${cy.paper}" opacity="0.22"/><path class="fk-b-tex" d="${G.dark}" fill="${cy.deep}" opacity="0.6"/><path class="fk-b-tex" d="${G.lit}" fill="none" stroke="${cy.paper}" stroke-width="${lv === 'L' ? 2 : 1.4}" stroke-linecap="round" opacity="0.8"/>`;
  if (G.dots) pre += dotPath(G.dots, stipInk(cy), 1.2, 0.55) + G.mito.map(([mx, my, ma], i) => mito(mx, my, r * (0.24 - i * 0.02), r * 0.056, ma, cy, ink)).join('');
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const grp = place(p, 'fk-ctec', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const at = { nucleus: [x + G.nc[0], y + G.nc[1]], tips: [] };
  const cell = finish(grp, x, y, r, G.sh, P, ink, at, nuclei, cn, { pins: null });
  // the end of a process faces along it: what stands or docks on a tip points straight out
  const edge0 = cell.edge;
  cell.edge = (deg, out = 0) => { const a = deg * D2R, i = G.tips.findIndex(([tx, ty]) => Math.abs(wrapA(Math.atan2(ty, tx) - a)) < 0.105); if (i < 0) return edge0(deg, out); if (out < 0) { const [bx, by] = limbBack(G.limbs[i], -out); return [x + bx, y + by, deg]; } const d = Math.hypot(...G.tips[i]) + out; return [x + Math.cos(a) * d, y + Math.sin(a) * d, deg]; };
  at.tips = Array.from({ length: arms }, (_, i) => cell.edge(ang + (i * 360) / arms));
  if (pins) {
    cell.pins = pinGroup(grp);
    if (pins === true) for (const [ux, uy, deg, nx, ny] of G.seats) mhcPin(cell.pins, { x: x + ux + nx * 0.5, y: y + uy + ny * 0.5, ang: deg, len: Math.max(3, Math.min(5, r * 0.13)), role: 'pep', r: Math.max(1.9, Math.min(2.8, r * 0.066)), emph });
    else for (const pn of pins) { const [px, py, n] = cell.edge(pn.deg, 1.5); mhcPin(cell.pins, { x: px, y: py, ang: n, len: pn.len ?? 5, role: pn.role ?? 'pep', r: pn.r ?? 2.6, shape: pn.shape, emph }); }
  }
  return cell;
}

/**
 * medullary thymic epithelial cell: a broad, uneven oval cell. Its nucleus has one nucleolus and carries AIRE, which
 * switches on genes of other organs: four or five dark grains, no two alike, along the envelope on the side away from
 * the nucleolus. The peptides of those genes stand on MHC pins round its membrane.
 * pins: [{ deg, role: 'pep' | 'hot', len, r, shape }] (shape: mhcPin's); aire: false draws the nucleus without AIRE;
 * aireR: the radius of its largest grain (at most 0.15 of the nucleus's). edge(deg): deg runs round the oval as round a circle drawn out to rx by ry.
 * → also `aire` (the grains' group), at.aire (their places), `pins` (the pins' group) and `pinList` (one group per pin, in order).
 */
export function medullaryEpi(p, { x, y, rx = 118, ry = 82, aire = true, aireR = 5.2, pins = [], seed = 1, emph = 'subject', lw = null, level = null, opacity } = {}) {
  const rm = (rx + ry) / 2, T = tonesOf(p, 'epithelium', emph, 0, null, rm), lv = level || levelIn(p, rm), P = penOf(rm, lw), { cy, cn, ink, e } = T;
  const nx = -rx * 0.15, ny = ry * 0.14, nr = [rx * 0.34, ry * 0.4];
  const G = I.memo(`mt/${f2(rx)}/${f2(ry)}/${seed}/${lv}/${f1(aireR)}`, () => {
    const R = I.rng(seed), ph = R() * 6;
    // an oval with the blunt corners of a cell that has neighbours, and (from middle size up) a slightly ruffled edge
    const calmF = (t) => ellFn(rx, ry)(t) * (0.995 + 0.028 * Math.sin(3 * t + ph * 2) + 0.014 * Math.sin(2 * t + ph) + 0.014 * Math.sin(4 * t + ph * 3)), rf = (t) => calmF(t) * (1 + (lv === 'S' ? 0.006 : 0.009) * Math.sin(5 * t + ph) + (lv === 'S' ? 0 : 0.005 * Math.sin(13 * t + 3 * Math.sin(2 * t + ph))));
    const sh = shapeOf(fromFn(rf, lv === 'S' ? 16 : 52), ry), R0 = (nr[0] + nr[1]) / 2, nrf = (t) => ellFn(nr[0], nr[1], -0.12)(t) * (1 + 0.035 * Math.sin(3 * t + ph) + 0.03 * Math.sin(2 * t + 1) - 0.07 * gauss(wrapA(t - 1.5 - ph * 0.1), 0.4));
    // the nucleolus below and to one side; AIRE's grains along the envelope over the other: unlike in size, unevenly apart
    const sd = R() < 0.5 ? 1 : -1, nl = [-sd * (0.34 + R() * 0.1) * (nr[0] / R0), (0.2 + R() * 0.12) * (nr[1] / R0), 0.13], b0 = -Math.PI / 2 - sd * (0.25 + R() * 0.2);
    const big = Math.min(aireR, R0 * 0.15); let turn = 0; const aireAt = [[1, 0], [0.5, 0.34], [0.8, 0.42], [0.42, 0.74], [0.64, 0.38]].slice(0, lv === 'S' && rm < 30 ? 4 : 5).map(([q, gap], i) => { turn += gap; const t = b0 + sd * turn, d = nrf(t) * (0.78 - (i % 2) * 0.16 - R() * 0.05); return [Math.cos(t) * d, Math.sin(t) * d, q]; });
    const G0 = { sh, body: bodyGeo(sh, lv, { calm: fromFn(calmF, 24), k: 0.16 }), aireAt, nuc: nucGeo(nrf, R0, { lv, style: 'fine', seed: seed + 2, n: 14, nucleoli: R0 >= 8 ? [nl] : [] }) };
    G0.aireD = aireAt.map(([ux, uy, q]) => { const a = Math.max(0.9, big * q), p2 = R() * 6; return a < 2.4 ? circD(ux, uy, a) : I.toD(fromFn((t) => a * (1 + 0.16 * Math.sin(2 * t + p2) + 0.1 * Math.sin(3 * t + p2 * 2)), 8, 0.5, ux, uy), 1); }).join('');
    if (lv === 'L') {
      const npts = I.flat(fromFn(nrf, 14, 0.5, nx, ny), 3);
      G0.dots = dots(I.flat(sh.ch, 1), rm, 6.4, { not: [npts], seed, chance: 0.6 });
      G0.hatch = contour(rf, { rows: 2, step: 4.5, w: 0.9, seed, span: 0.95 });
    }
    return G0;
  });
  let pre = '';
  if (lv === 'L') {
    pre += dotPath(G.dots, stipInk(cy), 1.2, 0.55) + `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>`;
    pre += golgi(rx * 0.3, ry * 0.02, ry * 0.1, 200, ink) + mito(rx * 0.52, -ry * 0.44, ry * 0.2, ry * 0.045, 20, cy, ink) + mito(rx * 0.36, ry * 0.58, ry * 0.18, ry * 0.045, -15, cy, ink) + mito(-rx * 0.66, -ry * 0.28, ry * 0.17, ry * 0.042, 70, cy, ink) + mito(rx * 0.7, ry * 0.12, ry * 0.16, ry * 0.04, 95, cy, ink);
  }
  const nuclei = [{ x: nx, y: ny, R0: (nr[0] + nr[1]) / 2, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const grp = place(p, 'fk-mtec', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const at = { nucleus: [x + nx, y + ny], aire: G.aireAt.map(([ux, uy]) => [x + nx + ux, y + ny + uy]), pins: [] };
  const cell = finish(grp, x, y, ry, G.sh, P, ink, at, nuclei, cn, { aire: null, pins: null, pinList: [] });
  cell.edge = ovalEdge(cell.edge, rx, ry);
  // AIRE and the pins in their own groups (returned as `aire` and `pins`), so a figure can switch AIRE off by
  // fading them instead of drawing a twin cell
  if (aire) cell.aire = put(grp, `<path d="${G.aireD}" fill="${mix(cn.core, INK.cond, e >= 0.999 ? 0.7 : 0.25)}" transform="${tr(x + nx, y + ny)}"/>`, { class: 'fk-aire' });
  cell.pins = pinGroup(grp);
  cell.pinList = pins.map((pn) => { const [px, py, n] = cell.edge(pn.deg, 1.5), len = pn.len ?? 12, r0 = pn.r ?? 5.6; const m = mhcPin(cell.pins, { x: px, y: py, ang: n, len, role: pn.role ?? 'pep', r: r0, shape: pn.shape, emph }); at.pins.push(m.tip); return m.grp; });
  return cell;
}

/**
 * blood vessel in cross-section: a wall of flattened endothelial cells whose nuclei bulge into the lumen, and red
 * blood cells, some in a short leaning stack to one side of it, the others loose, one of them edge-on.
 * rx, ry: the outer radii; wall: its thickness; rbc: how full it is, 0 (empty) to 4: that many red cells and two more.
 */
export function vessel(p, { x, y, rx = 46, ry = 36, wall = 11, rbc = 3, seed = 4, emph = 'context', opacity } = {}) {
  const T = tonesOf(p, 'endothelium', emph), { cy, cn, ink, e } = T, rm = Math.min(rx, ry), P = penOf(rm, null);
  const lx = rx - wall, ly = ry - wall, cells = 5;
  const G = I.memo(`vs/${f2(rx)}/${f2(ry)}/${f2(wall)}/${rbc}/${seed}`, () => {
    const R = I.rng(seed), ph = R() * 6, a0 = 0.3 + (R() - 0.5) * 0.3, step = TAU / cells;
    const outer = (t) => ellFn(rx, ry)(t) * (1 + 0.012 * Math.sin(3 * t + ph) + 0.01 * Math.sin(2 * t + ph * 2));
    // each endothelial cell's nucleus swells the wall into the lumen, one more than the next
    const nucA = Array.from({ length: cells }, (_, i) => [a0 + (i + 0.5 + (R() - 0.5) * 0.36) * step, 0.3 + R() * 0.22]);
    const inner = (t) => ellFn(lx, ly)(t) * (1 - nucA.reduce((u, [a, h]) => Math.max(u, (wall / Math.min(lx, ly)) * h * Math.exp(-Math.pow(wrapA(t - a) / 0.3, 2))), 0));
    const och = fromFn(outer, 20), ich = fromFn(inner, 48), sh = shapeOf(och, rm);
    // where two cells meet, the one laps over the other: a slant, not a brick's joint
    let junc = '';
    for (let i = 0; i < cells; i++) { const a = a0 + i * step + (R() - 0.5) * 0.12, s = i % 2 ? 1 : -1, sl = s * Math.min(0.34, (wall / rm) * 0.7), q0 = inner(a), q1 = outer(a + sl), qm = (q0 + q1) / 2; junc += `M${f1(Math.cos(a) * q0)} ${f1(Math.sin(a) * q0)}Q${f1(Math.cos(a + sl * 0.1) * qm)} ${f1(Math.sin(a + sl * 0.1) * qm)} ${f1(Math.cos(a + sl) * q1)} ${f1(Math.sin(a + sl) * q1)}`; }
    // the nuclei: flattened ovals lying along the wall
    const nucE = (k, off) => nucA.map(([a, h]) => { const q = inner(a) * 0.5 + outer(a) * 0.5 + wall * (0.02 - h * 0.1), tang = Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry) + Math.PI / 2; return I.toD(I.ellipse(Math.cos(a) * q + off * wall, Math.sin(a) * q + off * wall, wall * (0.56 + h * 0.3) * k, wall * 0.29 * k, tang / D2R), 1); }).join('');
    // the red cells: a short leaning stack, each lying over the next as they do in slow blood, the largest at one end of it,
    // off to one side of the lumen; the others stand clear of it, across the lumen. In a row on a slant no two of them sit
    // level over a third, which would be ears on a head. The seed gives the slant, the side and which end is the large one.
    const n = rbc > 0 ? Math.min(6, Math.round(rbc) + 2) : 0, L = Math.min(lx, ly), sl = (R() < 0.5 ? 1 : -1) * (30 + R() * 32) * D2R, end = R() < 0.5 ? 1 : -1, sd = R() < 0.5 ? 1 : -1, jig = () => (R() - 0.5) * 0.08, cs = Math.cos(sl), sn = Math.sin(sl);
    const reds = [[-0.38, 0.28, 0.34, 'face', 0], [-0.01, 0.25, 0.3, 'tilt', 78], [0.3, -0.5, 0.27, 'side', 24], [0.31, 0.31, 0.28, 'tilt', 100], [-0.3, -0.42, 0.24, 'face', 0], [0.72, -0.12, 0.22, 'tilt', -30]].filter((_, i) => i < n).map(([t, m, q, view, turn]) => {
      const u = (t + jig()) * end, v = (m + jig()) * sd, rr = L * q * (0.95 + R() * 0.1); let qx = (u * cs - v * sn) * lx, qy = (u * sn + v * cs) * ly; const a = Math.atan2(qy, qx), room = inner(a) - rr * (view === 'side' ? 0.8 : 0.96) - Math.max(0.6, L * 0.03), d = Math.hypot(qx, qy);
      if (d > room) { qx *= room / d; qy *= room / d; } return { x: qx, y: qy, r: rr, view, ang: sl / D2R + turn * end * sd };
    }).reverse();
    return { sh, och: I.toD(och, 1), ich: I.toD(ich, 1), wallShade: cresD(och, rm * 0.14), lumShade: rm >= 22 ? I.toD(ich, 1) + I.toD(drawnIn(ich, (ax, ay) => { const s = Math.max(0, ax * LX + ay * LY); return L * 0.09 * s * s + 0.2; }), 1) : '', lumRing: I.ring([ich], 1.1, I.LIGHT, 1, 0.7, 1.3), junc, nuc: nucE(1, 0), nucIn: wall >= 9 ? nucE(0.62, 0.05) : '', reds };
  });
  const lum = groundAt(GROUND.blood, e);
  let s = `<path class="fk-pen fk-b-under" d="${G.och}" fill="${ink}" transform="${away(swellOf(P))}"/><path class="fk-b-wash" d="${G.och}" fill="${rm >= RULES.wash ? washOf(cy, p) : cy.base}"/><path class="fk-b-shade" d="${G.wallShade}" fill="${cy.deep}" fill-rule="evenodd" opacity="0.5"/>`;
  s += `<path class="fk-lumen" d="${G.ich}" fill="${lum}"/>${G.lumShade ? `<path d="${G.lumShade}" fill="${mix(lum, cy.deep, 0.35)}" fill-rule="evenodd"/>` : ''}<path class="fk-pen" d="${G.lumRing}" fill="${ink}" fill-rule="evenodd"/><path d="${G.junc}" fill="none" stroke="${mix(cy.core, ink, 0.6)}" stroke-width="0.8" stroke-linecap="round"/>`;
  s += `<path class="fk-n-base" d="${G.nuc}" fill="${cn.base}" stroke="${innerInk(cn, e)}" stroke-width="0.9"/>${G.nucIn ? `<path class="fk-n-deep" d="${G.nucIn}" fill="${cn.deep}" opacity="0.5"/>` : ''}<path class="fk-pen fk-b-line" d="${G.och}" fill="none" stroke="${ink}" stroke-width="${f2(fineOf(P))}"/>`;
  const grp = put(p, `<g class="fk-body" transform="${tr(x, y)}">${s}</g>`, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: 'fk-vessel' });
  const at = { lumen: [x, y], rbc: G.reds.map((q) => [x + q.x, y + q.y]), wall: [x, y - ry + wall / 2] };
  for (const q of G.reds) redBloodCell(grp, { ...q, x: x + q.x, y: y + q.y, emph: emph === 'faint' ? 'context' : 'subject' });
  return { grp, x, y, r: ry, edge: ovalEdge(edgeOf(x, y, G.sh), rx, ry), at, outline: outlineAt(x, y, G.sh) };
}

// ------------------------------------------------------------------ eating: the cup and the sac
/**
 * phagosome: what a phagocyte has swallowed, shut in a sac of its own membrane: an uneven pale vacuole in a fine line
 * (the host's own deep hue, not ink, where a dark ring round a dark speck would be an eye), and in it its cargo.
 *   holds   'bacterium' (whole: a rod along `ang`, in a sac drawn out to hold it) | 'pieces' (a bacterium taken
 *           apart: bacterialPieces) | 'cell' (a cell dead by apoptosis, shrunken and blebbed, nearly filling its sac
 *           and lying against one side of it, its nucleus in a cluster of unequal fragments) | 'bits' (two or
 *           three angular scraps of one, in a sac flattened along the host's wall) | 'debris' (scraps of a burst cell) |
 *           null (empty: draw the cargo into `inner`)
 *   ang     deg: a rod's axis (default 30); for 'cell' and 'bits' the side of the sac they lie against, toward the
 *           host's wall (default by the seed)
 *   host    the phagocyte's entity, for the sac's tone ('macrophage' | 'tam' | 'neutrophil' | 'dc')
 *   entity  the dead cell's ('cell', 'bits' and 'debris'); cargo: the cargo's emphasis (default one step below `emph`)
 *   r       the sac's radius (its long half-axis when it holds a rod)
 * → { grp, x, y, r, inner (a group over the sac), cargo (what was drawn in it) }
 */
export function phagosome(p, { x = 0, y = 0, r = 10, host = 'macrophage', holds = 'bacterium', entity = 'neutrophil', ang = null, seed = 9, emph = 'subject', cargo: cargoE = null, opacity } = {}) {
  const T = tonesOf(p, host, emph, 0, null, r), { cy, ink } = T, pv = seed * 1.7, rod = holds === 'bacterium', small = r < 9, ce = cargoE || (emph === 'subject' ? 'context' : 'faint');
  const bits = holds === 'bits', dead = holds === 'cell', soft = small || bits || (dead && r < 15), a = (ang ?? (rod ? 30 : pv / D2R + 52)) * D2R;
  const sacD = I.memo(`sac/${f2(r)}/${seed}/${rod ? f2(a) : bits ? `b${f2(a)}` : ''}`, () => I.toD(fromFn((t) => (rod ? ellFn(r, r * 0.66, a)(t) : bits ? ellFn(r * 0.8, r * 1.16, a)(t) : r) * (rod ? 1 + 0.07 * Math.sin(2 * t + pv) + 0.045 * Math.sin(3 * t + pv * 2) : 1 + 0.085 * Math.sin(2 * t + pv) + 0.06 * Math.sin(3 * t + pv * 2)), rod ? 14 : 10), 1));
  const grp = put(p, `<path class="fk-sac" d="${sacD}" transform="${tr(x, y)}" fill="${mix(cy.paper, cy.base, soft && !rod ? 0.2 : 0.08)}" stroke="${soft ? mix(cy.core, ink, rod ? 0.4 : 0.1) : ink}" stroke-width="${soft ? 0.8 : 1}"/>`, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: 'fk-phagosome' });
  const inner = g(grp, { class: 'fk-cargo' });
  let cargo = null;
  if (rod) cargo = bacterium(inner, { x, y, len: r * 1.3, w: r * 0.6, ang: a / D2R, flagella: 0, wall: r < 16 ? 'thin' : 'cased', seed: 4, emph: ce });
  else if (holds === 'pieces') cargo = bacterialPieces(inner, { x, y, r: r * 0.64, seed, emph: ce });
  else if (holds === 'debris') cargo = cellDebris(inner, { x, y, r: Math.max(1.8, r * 0.27), n: 3, spread: r * 0.42, entity, seed, emph: ce });
  else if (holds === 'cell') {
    // a cell dead by apoptosis, a little smaller than its sac and lying against the wall of it; its nucleus in pieces that shrink one from the next in one cluster off to a side (spread about it they would be eyes and a mouth)
    const k = 0.76, d = r * (1 - k) * 0.72, sg = seed % 2 ? 1 : -1, f0 = a + sg * 1.5, piece = [[f0, 0.36, 0.29], [f0 + sg * 0.95, 0.5, 0.16], [f0 + sg * 1.5, 0.4, 0.09]].slice(0, r < 11 ? 2 : 3);
    cargo = apoptotic(inner, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: r * k, k: 1, rot: pv, entity: entity || 'healthy', cls: 'fk-dying', emph: ce, lw: r < 14 ? 0.8 : 1, seed, blebs: [0, 1, 2, 3].map((i) => [(a + Math.PI + (i - 1.5) * 1.15 + 0.25 * Math.sin(i * 5 + seed)) / D2R, [0.15, 0.09, 0.18, 0.12][i]]), fragments: piece.map(([t, q, w]) => [Math.cos(t) * q, Math.sin(t) * q, w]), bodies: 0 }).grp;
  } else if (bits) {
    // what is left of one: two angular scraps along the wall, unlike in size, the larger with a piece of the nucleus still on its torn side
    const prey = tonesOf(p, entity || 'healthy', ce, 0, null, r), R = I.rng(seed * 7 + 1), n = r < 4.6 ? 2 : 3, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [ca * u - sa * v, sa * u + ca * v], flip = seed % 2 ? 1 : -1;
    // a scrap from its corners, [along the sac's depth, along the wall] in shares of r, each nudged off its place
    const scrap = (pts) => I.toD(I.spline(pts.map(([u, v]) => P((u + (R() - 0.5) * 0.1) * r, (v + (R() - 0.5) * 0.1) * r * flip)), true, 0.16), 1);
    const big = scrap([[-0.42, -0.62], [0.12, -0.84], [0.44, -0.4], [0.26, 0.02], [-0.16, 0.16], [-0.24, -0.2]]), dark = scrap([[0.44, -0.4], [0.5, -0.06], [0.2, 0.2], [-0.16, 0.16], [0.02, -0.12]]), crumb = n > 2 ? scrap([[-0.3, 0.44], [0.12, 0.5], [0.04, 0.84], [-0.2, 0.78]]) : '';
    cargo = put(inner, `<g transform="${tr(x, y)}"><path d="${big}${crumb}" fill="${mix(prey.cy.base, prey.cy.deep, 0.5)}" stroke="${mix(prey.cy.core, prey.ink, 0.45)}" stroke-width="0.8" stroke-linejoin="round"/><path class="fk-chromatin" d="${dark}" fill="${mix(prey.cn.base, prey.cy.deep, 0.3)}" stroke="${mix(prey.cn.core, prey.cy.core, 0.3)}" stroke-width="0.7" stroke-linejoin="round"/></g>`);
  }
  return { grp, x, y, r, inner, cargo };
}
/** the colour of a drawn cell's wash where its outline passes (ex, ey): its flat wash, or its gradient read there */
function washAt(cell, ex, ey) {
  const w = cell.grp.querySelector(':scope > .fk-body > .fk-b-wash'), fill = w ? w.getAttribute('fill') : null, c = cell.body.tone;
  if (fill && fill[0] === '#') return fill;
  if (!c) return fill && fill[0] === '#' ? fill : '#e9d9c9';
  const [x0, y0, x1, y1] = I.polyBox(cell.poly()), u = (ex - x0) / (x1 - x0 || 1), v = (ey - y0) / (y1 - y0 || 1);
  const t = Math.max(0, Math.min(1, ((u - 0.1) * 0.8 + v) / 1.64));
  const q = Math.max(0, -(((ex - cell.x) * LX + (ey - cell.y) * LY) / (Math.hypot(ex - cell.x, ey - cell.y) || 1)));
  const col = t < 0.5 ? mix(mix(c.base, c.paper, 0.5), c.base, t / 0.5) : mix(c.base, mix(c.base, c.deep, 0.55), (t - 0.5) / 0.5);
  return mix(col, c.deep, 0.5 * q * q * q);   // and the shade that lies along the edge away from the light
}
/**
 * engulfCup: a phagocyte's cup, two arms of its membrane that rise from its edge at `deg` round its prey and close
 * on it. It is drawn on a cell already there (a macrophage, a neutrophil, an immature dendritic cell; their `cup`
 * option calls it): each arm is rooted where the way round the prey leaves the cell's outline, flares into it there, and
 * takes the cell's own wash and line, so that the two are one body.
 *   prey    { r } (round) or { len, w, ang } (a rod; ang, deg: its axis, default lying along the cell's edge): what
 *           is being taken. It is not drawn: set it at `at.prey`, turned `at.ang`, over the cell.
 *   close   0..1: how far round the prey the arms have come (each stands clear of its root from the start); at 1 their
 *           tips meet beyond it. A pair [a, b] sets the two apart: a the arm that runs clockwise, b the other
 *   gap     px between the arms and the prey; thick: the arms' breadth at their base
 * → { under, over (its two groups, below and above the cell's body), at: { prey: [x, y], ang, tips: [[x, y], [x, y]],
 *     far: [x, y] (where the tips meet) }, close, set(close) (the arms redrawn there, a number or a pair: three attributes, for a tween) }
 */
export function engulfCup(cell, { deg = 0, prey = {}, close = 0.6, gap = 1.2, thick = null } = {}) {
  const [ex, ey, nd] = cell.edge(deg, 0), nx = Math.cos(nd * D2R), ny = Math.sin(nd * D2R);
  const a = prey.len ? prey.len / 2 : prey.r ?? 8, b = prey.w ? prey.w / 2 : prey.r ?? a, pa = (prey.ang ?? nd + 90) * D2R, pex = prey.len ? 2.7 : 2;
  const cpa = Math.cos(pa), spa = Math.sin(pa), ph = nd * D2R - pa, h = Math.hypot(a * Math.cos(ph), b * Math.sin(ph)), B = [ex + nx * h * 0.74, ey + ny * h * 0.74];
  // the prey's outline (a superellipse), walked by arc length from the point nearest the cell to the one farthest
  const N = 240, wall = [];
  for (let i = 0; i < N; i++) { const t = (i / N) * TAU, c = Math.cos(t), s2 = Math.sin(t), u = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / pex), v = b * Math.sign(s2) * Math.pow(Math.abs(s2), 2 / pex); wall.push([B[0] + u * cpa - v * spa, B[1] + u * spa + v * cpa]); }
  let i0 = 0, lo = Infinity;
  wall.forEach((q, i) => { const d = (q[0] - B[0]) * nx + (q[1] - B[1]) * ny; if (d < lo) { lo = d; i0 = i; } });
  let per = 0; for (let i = 0; i < N; i++) per += Math.hypot(wall[(i + 1) % N][0] - wall[i][0], wall[(i + 1) % N][1] - wall[i][1]);
  const walk = (k) => { const pts = [wall[i0]], s = [0]; for (let j = 1; j <= N; j++) { const q = wall[(((i0 + k * j) % N) + N) % N]; s.push(s[j - 1] + Math.hypot(q[0] - pts[j - 1][0], q[1] - pts[j - 1][1])); pts.push(q); } return { pts, s }; };
  const Wk = { 1: walk(1), [-1]: walk(-1) }, halfP = per / 2;
  const at2 = (k, f) => {   // the wall point a share f of the half outline from the start, and the outward normal there
    if (f < 0) return at2(-k, -f);
    const w = Wk[k], target = f * halfP; let i = 1; while (i < N && w.s[i] < target) i++;
    const u = (target - w.s[i - 1]) / (w.s[i] - w.s[i - 1] || 1), p0 = w.pts[i - 1], p1 = w.pts[i], px = p0[0] + (p1[0] - p0[0]) * u, py = p0[1] + (p1[1] - p0[1]) * u;
    let tx = p1[0] - p0[0], ty = p1[1] - p0[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    let mx = ty, my = -tx; if (mx * (px - B[0]) + my * (py - B[1]) < 0) { mx = -mx; my = -my; }
    return [px, py, mx, my];
  };
  const T0 = thick ?? Math.max(3, Math.min(b * 1.3, cell.r * 0.24)), P = cell.body.pen || cellPen(cell.r), fw = fineOf(P), ink = cell.body.ink || PEN;
  // each arm's root: the first place on the way round the prey where the arm's middle is clear of the cell
  const skin = cell.poly(), mid = gap + T0 / 2, root = {};
  for (const k of [1, -1]) { let f = -0.12; for (; f < 0.7; f += 0.01) { const [px, py, mx, my] = at2(k, f); if (I.edgeDist(skin, px + mx * mid, py + my * mid) < 0) break; } root[k] = f; }
  const pairOf = (c) => (Array.isArray(c) ? { 1: c[0], [-1]: c[1] } : { 1: c, [-1]: c }), tipF = (k, c) => Math.max(root[k] + (1 - root[k]) * (0.04 + 0.24 * c), 1.02 * Math.min(1.01, c));
  const armsD = (c) => {
    const C2 = pairOf(c); let d = '';
    for (const k of [1, -1]) {
      // from under the prey, where the two arms are one floor inside the cell, to the tip; its outer edge flares where it leaves the outline, its tip is round
      const f0 = Math.min(-0.04, root[k] - (T0 * 0.75) / halfP), f1e = tipF(k, C2[k]), m = Math.max(8, Math.round(6 + (f1e - f0) * 13)), inner = [], outer = [];
      for (let j = 0; j <= m; j++) {
        const f = f0 + ((f1e - f0) * j) / m, u = Math.max(0, (f - root[k]) / (f1e - root[k] || 1)), [px, py, mx, my] = at2(k, f), near = ((f - root[k]) * halfP) / T0;
        const th = T0 * (0.46 + 0.54 * Math.pow(Math.cos((Math.min(1, u) * Math.PI) / 2), 0.8)) + T0 * 0.42 * Math.exp(-Math.pow((near + 0.1) / 0.62, 2)) - T0 * 0.72 * smooth01(-near, 0.2, 0.8);
        const g1 = gap - (gap + 0.16 * T0) * (near < 0 ? 1 : Math.exp(-Math.pow(near / 0.3, 2)));   // at its root its inner edge runs in under the prey, and covers the cell's own line there
        inner.push([px + mx * g1, py + my * g1]); outer.push([px + mx * (gap + th), py + my * (gap + th)]);
      }
      const [ix, iy] = inner[m], [ox, oy] = outer[m], ex2 = oy - iy, ey2 = ix - ox, back2 = (ix - inner[m - 1][0]) * ex2 + (iy - inner[m - 1][1]) * ey2 < 0 ? -1 : 1, cap = [[0.24, 0.36], [0.6, 0.42]].map(([q, h2]) => [ix + (ox - ix) * q + ex2 * back2 * h2, iy + (oy - iy) * q + ey2 * back2 * h2]);
      const loop = [...inner, ...cap, ...outer.reverse()];
      d += I.toD(I.spline(k > 0 ? loop : loop.reverse(), true, 0.5), 1);   // (both wound one way, or they would cut a hole where their tips cross)
    }
    return d;
  };
  const tipsAt = (c) => { const C2 = pairOf(c); return [1, -1].map((k) => { const [px, py, mx, my] = at2(k, Math.min(1, tipF(k, C2[k]))); return [px + mx * (gap + T0 * 0.42), py + my * (gap + T0 * 0.42)]; }); };
  const body = cell.grp.querySelector(':scope > .fk-body'), after = cell.grp.querySelector(':scope > .fk-nucleus, :scope > .fk-inside, :scope > .fk-phagosome'), d0 = armsD(close), wash = washAt(cell, ex, ey);
  const under = put(null, `<path class="fk-pen fk-cup-rim" d="${d0}" fill="${ink}" stroke="${ink}" stroke-width="${f2(2 * fw)}" stroke-linejoin="round"/><path class="fk-pen fk-cup-under" d="${d0}" fill="${ink}" transform="${away(swellOf(P))}"/>`, { class: 'fk-cup' });
  const over = put(null, `<path class="fk-cup-wash" d="${d0}" fill="${wash}"/>`, { class: 'fk-cup' });
  cell.grp.insertBefore(under, body); cell.grp.insertBefore(over, after || null);
  const far = at2(1, 1), paths = [...under.children, over.firstElementChild];
  // on a stippled cell the arms are stippled too, as drawn; the dots go while the arms move
  const c0 = cell.body.tone, tex = c0 && cell.body.level === 'L' ? put(over, dotPath(I.parse(d0).map((ch) => dots(I.flat(ch, 2).map(([px, py]) => [px - cell.x, py - cell.y]), cell.r, 6.2, { seed: 7, chance: 0.7 })).join(''), stipInk(c0), 1.25, 0.55), { transform: tr(cell.x, cell.y) }) : null;
  const H = {
    under, over, close,
    at: { prey: B, ang: pa / D2R, tips: tipsAt(close), far: [far[0] + far[2] * gap, far[1] + far[3] * gap] },
    set(c) { const d = armsD(c); for (const q of paths) q.setAttribute('d', d); if (tex) tex.style.display = d === d0 ? '' : 'none'; H.close = c; H.at.tips = tipsAt(c); return H; },
  };
  return H;
}

/**
 * monocyte: the macrophage's forerunner in the blood. Round and smooth (no ruffles yet), larger than a neutrophil,
 * with a large nucleus bent like a bean about the cell's middle, fine grains and a small vacuole or two; in the
 * macrophage's coral, which it will keep. flat, on, gap: pressed on a wall or a cell, as tCell takes them.
 */
export function monocyte(p, { x, y, r = 19, seed = 5, emph = 'subject', lw = null, flat = null, on = null, gap = 3, level = null, opacity } = {}) {
  const T = tonesOf(p, 'macrophage', emph, 0, null, r), lv = level || levelIn(p, r), P = penOf(r, lw), { cy, cn, ink, e } = T, press = pressOf(on, x, y, r, gap);
  const G = I.memo(`mo/${f2(r)}/${lv}/${seed}/${flatKey(flat, press)}`, () => {
    const R = I.rng(seed * 5 + 2), ph = R() * 6, hil = (20 + R() * 50) * D2R;   // the nucleus's hollow faces the lower right, toward the middle of the cell
    const rf = flatten((t) => r * (1 + 0.03 * Math.sin(2 * t + ph) + 0.022 * Math.sin(3 * t + ph * 2) + (lv === 'S' ? 0 : 0.01 * Math.sin(7 * t + ph))), flat, press);
    const sh = shapeOf(fromFn(rf, flat || press ? 36 : lv === 'S' ? 12 : 20), r);
    // the nucleus: a thick bean, off the centre, its hollow toward it
    const nr = r * 0.5, nc = [-Math.cos(hil) * r * 0.2, -Math.sin(hil) * r * 0.2];
    const nrf = (t) => { const d = wrapA(t - hil), c = Math.cos(d + 1.57), sn = Math.sin(d + 1.57); return nr * (1 / Math.sqrt((c * c) / 1.5 + (sn * sn) / 0.68)) * (1 - 0.46 * gauss(d, 0.55)); };
    const npts = I.flat(fromFn(nrf, 16, 0.5, nc[0], nc[1]), 3);
    const vac = (r < 13 ? [] : [[hil + 0.5, 0.56, 0.07], [hil - 0.7, 0.62, 0.05]]).map(([t, d, q]) => [Math.cos(t) * r * d, Math.sin(t) * r * d, r * q]).filter(([vx, vy, vr]) => I.edgeDist(sh.pts, vx, vy) > vr * 1.5 && I.edgeDist(npts, vx, vy) < -vr);
    const G0 = { sh, body: bodyGeo(sh, lv), nc, nr, vacD: vac.map(([vx, vy, vr]) => circD(vx, vy, vr)).join(''), nuc: nucGeo(nrf, nr, { lv, style: 'fine', seed: seed + 2, nucleoli: lv === 'S' ? [] : [[0.3 * Math.cos(hil + 2.2), 0.3 * Math.sin(hil + 2.2), 0.1]] }) };
    // fine grains through the cytoplasm
    if (r >= 16) G0.dots = dots(I.flat(sh.ch, 2), r, lv === 'L' ? 5.6 : Math.max(4, r * 0.2), { not: [npts], seed, chance: lv === 'L' ? 0.7 : 0.5, lean: 0.3 });
    if (lv === 'L') G0.hatch = contour(rf, { rows: 2, step: 4.6, w: 0.9, seed, span: 1 });
    return G0;
  });
  let pre = '';
  if (G.dots) pre += dotPath(G.dots, stipInk(cy), lv === 'L' ? 1.25 : 1, lv === 'L' ? 0.55 : 0.5);
  if (G.hatch) pre += `<path class="fk-b-tex" d="${G.hatch}" fill="${ink}" opacity="0.7"/>`;
  if (G.vacD) pre += `<path class="fk-vacuoles" d="${G.vacD}" fill="${cy.paper}" stroke="${lv === 'S' ? cy.core : ink}" stroke-width="0.7"/>`;
  const nuclei = [{ x: G.nc[0], y: G.nc[1], R0: G.nr, svg: nucSvg(G.nuc, cn, ink, e, p, { cyt: cy }) }];
  const grp = place(p, 'fk-monocyte', opacity, x, y, { body: bodySvg(G.body, cy, ink, P, lv, { node: p, pre }), nuclei });
  const cell = finish(grp, x, y, r, G.sh, P, ink, { nucleus: [x + G.nc[0], y + G.nc[1]] }, nuclei, cn);
  cell.body.tone = cy; cell.body.level = lv;
  return cell;
}

// ------------------------------------------------------------------ pins by name
// A pin by its name, at the size that suits a cell of radius r: what dress(), dividingCell() and dock() set.
const PIN_OF = {
  tcr: [tcrPin, (r) => ({ len: Math.max(4, r * 0.3), cup: Math.max(2.6, r * 0.16) })],
  clone: [clonePin, (r) => ({ len: Math.max(3, r * 0.2), r: Math.max(2.4, r * 0.15) })],
  car: [carPin, (r) => ({ size: Math.max(6, r * 0.44) })],
  bcr: [bcrPin, (r) => ({ size: Math.max(4.4, r * 0.33) })],
  pd1: [pd1Pin, (r) => ({ len: Math.max(3, r * 0.26), r: Math.max(1.8, r * 0.11) })],
  mhc: [mhcPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2, r * 0.1), role: 'pep' })],
  neo: [mhcPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2, r * 0.1), role: 'hot' })],
  mut: [mutPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2, r * 0.1) })],
  mhc2: [mhcPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2, r * 0.1), role: 'hot', cls: 2 })],
  key: [keyPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2.4, r * 0.12) })],
  antigen: [antigenPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2.2, r * 0.11) })],
  pdl1: [pdl1Pin, (r) => ({ len: Math.max(4.4, r * 0.22), r: Math.max(2, r * 0.095) })],
  b7: [b7Pin, (r) => ({ len: Math.max(4.4, r * 0.22), r: Math.max(2, r * 0.095) })],
  stress: [stressPin, (r) => ({ len: Math.max(3.5, r * 0.18), r: Math.max(2, r * 0.1) })],
  ...(marks.cd28Pin && { cd28: [marks.cd28Pin, (r) => ({ len: Math.max(3.8, r * 0.26), r: Math.max(2, r * 0.11) })] }),
  ...(marks.ctla4Pin && { ctla4: [marks.ctla4Pin, (r) => ({ len: Math.max(3.8, r * 0.26), r: Math.max(2, r * 0.11) })] }),
  ...(marks.cd3Pin && { cd3: [marks.cd3Pin, (r) => ({ len: Math.max(3, r * 0.18), r: Math.max(1.8, r * 0.1) })] }),
};
/** the options a named pin takes on a cell of radius r, with the caller's own over them → { draw, opts } */
function pinSpec(kind, r, own = {}) {
  const K = PIN_OF[kind];
  if (!K) throw new Error(`focus: no pin "${kind}"`);
  const { pin: _p, n: _n, at: _a, off: _o, ...rest } = own;
  return { draw: K[0], opts: { ...K[1](r), ...rest } };
}

// ------------------------------------------------------------------ division, with a progress
const DIV_KIND = { cd8: ['lymph', 0.64, 0.6], cd4: ['lymph', 0.62, 0.58], treg: ['lymph', 0.62, 0.58], thymocyte: ['lymph', 0.66, 0.62], bCell: ['lymph', 0.66, 0.62], plasma: ['lymph', 0.5, 0.5], nk: ['lymph', 0.54, 0.52], cancer: ['coarse', 0.46, 0.44] };
const smooth01 = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/**
 * dividingCell: a cell of any kind dividing, at a progress that can be tweened.
 *   progress 0..1. 0: a rounded cell about to divide. To 0.3 it draws out and its chromosomes gather on a plate
 *            across its middle, under the spindle; to 0.55 the two sets are drawn apart toward the poles while the
 *            waist pinches in, a fine crease running into it from either end; from 0.5 a nucleus forms in each half and
 *            is whole by 0.7; the creases meet by 0.9, and at 1 two daughters hang together by a thread.
 *            set(progress) redraws it by attributes alone, cheaply enough for every frame.
 *   entity   whose tone and nucleus: 'cd8' | 'cd4' | 'treg' | 'bCell' | 'nk' | 'cancer' | 'healthy' | ... (cellSet's)
 *   r        the radius of the round cell it starts as. Each daughter ends 0.74 r in radius; the pair is then 3 r
 *            long along `ang` (deg: the axis, from the first daughter to the second) and 1.5 r across
 *   spindle  'auto' (from r = 12) | true | false. Without it the mother's nucleus fades as the waist forms while a
 *            nucleus forms in each half, and no chromosomes are shown
 *   granules 'auto' (killer T cells and NK cells from r = 14) | a count | false: lytic granules in each daughter
 *   pins     pins on both daughters, on their free sides: { pin: 'tcr' | 'clone' | 'car' | 'bcr' | 'pd1' | 'mhc' |
 *            'neo' | 'mut' | 'antigen' | 'key' | 'pdl1', n: how many on each (default 3), at: [deg] (from each daughter's
 *            pole, in place of n), ...that pin's own options }, or a list of such
 *   clone, hue, dL, hatch   a subclone's look for the whole cell (cancerCell's)
 *   second   the second daughter as a new subclone: a CLONE index or { hue, dL, hatch }: its half in that tone and
 *            pattern, from the furrow on
 * → { grp, x, y, r, ang, progress, set(progress), edge(deg, out), outline(), poly(),
 *     at: { halves: [{ x, y, r, nuc: [x, y], nr }], nuclei: [[x, y], [x, y]], furrow: [[x, y], [x, y]] (the waist's
 *     two ends), pins: [[tips of the first daughter's], [the second's]], granules }, all following set();
 *     pins (the pins' group), pinList (each pin's handle, with half: 0 | 1), halves (the two daughters' granule
 *     groups), nuclei (the two daughters' nucleus groups), body: { grp, line(lw) } }
 */
export function dividingCell(p, { x, y, r = 20, entity = 'cd8', progress = 0.7, ang = -30, spindle = 'auto', granules = 'auto', pins = null, clone = 0, hue = null, dL = null, hatch = null, second = null, seed = 1, emph = 'subject', lw = null, level = null, opacity } = {}) {
  const C = cloneOf(clone, hue, dL, hatch), turn = C.hue || C.dL ? C : null, T = tonesOf(p, entity, emph, 0, turn, r), { cy, cn, ink, e } = T;
  const C2 = second != null ? cloneOf(second) : null, T2 = C2 ? tonesOf(p, entity, emph, 0, { hue: C.hue + C2.hue, dL: C.dL + C2.dL }, r) : null;
  const [style, nfM, nfD] = DIV_KIND[cellSet(entity) === cellSet('cd8') ? 'cd8' : entity] || DIV_KIND[{ killer: 'cd8', helper: 'cd4', b: 'bCell' }[entity]] || ['fine', 0.38, 0.38];
  const lv = level || levelIn(p, r), P = penOf(r * 0.8, lw), ax = ang * D2R, ca = Math.cos(ax), sa = Math.sin(ax), rough = entity === 'cancer' ? 1 : 0.25;
  const R = I.rng(seed * 5 + 3), wp = [[R() * 6, R() * 6], [R() * 6, R() * 6]], M = lv === 'S' ? 16 : 26, PSI = 2.97;
  const wob = (i, a) => 1 + rough * (0.035 * Math.cos(2 * (a - wp[i][0])) + 0.02 * Math.sin(3 * a + wp[i][1]));
  const page = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const withSpindle = spindle === 'auto' ? r >= 12 : !!spindle, rhoEnd = 0.74 * r;
  /** the cell at progress t, in its own frame (u along the axis, v across): lobes, waist, outline */
  const geo = (t) => {
    const q = Math.max(0, Math.min(1, t)), rho = r * (1 - 0.26 * Math.pow(q, 1.2)), s = 0.76 * r * Math.pow(q, 0.85), k = r * (0.5 - 0.4 * q);
    const f = (u, v) => { const da = Math.hypot(u + s, v) - rho * wob(0, Math.atan2(v, u + s)), db = Math.hypot(u - s, v) - rho * wob(1, Math.atan2(v, u - s)), h = Math.max(k - Math.abs(da - db), 0) / k; return Math.min(da, db) - (h * h * k) / 4; };
    const out = (ou, ov, du, dv, far) => { let lo = 0, hi = far, st = far / 12; for (let d = st; d <= far; d += st) { if (f(ou + du * d, ov + dv * d) > 0) { hi = d; break; } lo = d; } for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; if (f(ou + du * m, ov + dv * m) < 0) lo = m; else hi = m; } return lo; };
    const wT = out(0, 0, 0, -1, rho + k), wB = out(0, 0, 0, 1, rho + k), pts = [[0, -wT]];
    for (let j = 0; j <= M; j++) { const a = (j / M - 0.5) * 2 * PSI, du = Math.cos(a), dv = Math.sin(a), d = out(s, 0, du, dv, rho * 1.7), u = s + du * d; if (u > 0.5) pts.push([u, dv * d]); }
    const nB = pts.length; pts.push([0, wB]);
    for (let j = 0; j <= M; j++) { const a = (0.5 - j / M) * 2 * PSI, du = -Math.cos(a), dv = Math.sin(a), d = out(-s, 0, du, dv, rho * 1.7), u = -s + du * d; if (u < -0.5) pts.push([u, dv * d]); }
    return { q, rho, s, k, wT, wB, pts, nB };
  };
  /** the body's paths for a geometry: outline, reserved wash, shade, the second daughter's half */
  const paint = (G0) => {
    const pg = G0.pts.map(([u, v]) => page(u, v)), n = pg.length, nr2 = [];
    for (let i = 0; i < n; i++) { const a = pg[(i + n - 1) % n], b = pg[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; nr2.push([ty / l, -tx / l]); }
    const sp = (list) => I.toD(I.spline(list, true, 0.5), 1), d = sp(pg), o = { d, pg };
    if (lv !== 'S') { const gg = lv === 'L' ? 3.4 : 2; o.res = sp(pg.map(([px, py], i) => { const s2 = Math.max(0, nr2[i][0] * LX + nr2[i][1] * LY); return [px - nr2[i][0] * gg * s2 * s2, py - nr2[i][1] * gg * s2 * s2]; })); }
    const wd = G0.rho * 0.17;
    o.cres = sp(pg.map(([px, py], i) => [px - nr2[i][0] * 0.4, py - nr2[i][1] * 0.4])) + sp(pg.map(([px, py], i) => { const s3 = Math.max(0, -(nr2[i][0] * LX + nr2[i][1] * LY)), k2 = wd * s3 * s3 * s3 + 0.4; return [px - nr2[i][0] * k2, py - nr2[i][1] * k2]; }));
    if (T2) o.half = 'M' + pg.slice(0, G0.nB + 1).map(([px, py]) => `${f1(px)} ${f1(py)}`).join('L') + 'Z';
    return o;
  };
  let G = geo(progress), B = paint(G);
  const wash = lv === 'S' ? mix(cy.base, cy.deep, 0.1) : washOf(cy, p), sw = swellOf(P), fw = fineOf(P);
  const polyAbout = (pg, c) => pg.map(([px, py]) => [px - c[0], py - c[1]]);
  const patOf = (pg, kind, rr) => (kind ? patternD(kind, polyAbout(pg, [x, y]), rr) : '');
  let s = `<path class="fk-pen fk-b-under" d="${B.d}" fill="${ink}" transform="${away(sw)}"/>`;
  if (lv !== 'S') s += `<path class="fk-b-paper" d="${B.d}" fill="${cy.paper}"/>`;
  s += `<path class="fk-b-wash" d="${B.res || B.d}" fill="${wash}"/>`;
  if (T2) s += `<path class="fk-b-second" d="${B.half}" fill="${lv === 'S' ? mix(T2.cy.base, T2.cy.deep, 0.1) : T2.cy.base}"/>`;
  s += `<path class="fk-b-shade" d="${B.cres}" fill="${cy.deep}" fill-rule="evenodd" opacity="0.55"/>`;
  if (C.hatch) s += `<path class="fk-hatch fk-hatch-all" d="${patOf(B.pg, C.hatch, G.rho)}" fill="${mix(cy.core, ink, 0.15)}" transform="${tr(x, y)}"/>`;
  if (C2 && C2.hatch) s += `<path class="fk-hatch fk-hatch-second" d="" fill="${mix(T2.cy.core, ink, 0.15)}" transform="${tr(x, y)}"/>`;
  const seamC = mix(cy.core, ink, 0.3);   // (finer and paler than the contour: a fold in one cell, not a wall between two)
  s += `<path class="fk-furrow" d="" fill="${seamC}" stroke="${seamC}" stroke-width="${f2(Math.max(0.45, fw * 0.3))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path class="fk-pen fk-b-line" d="${B.d}" fill="none" stroke="${ink}" stroke-width="${f2(fw)}" stroke-linejoin="round"/>`;
  // the nuclei: the mother's, and one for each daughter (drawn at its final size, scaled as it forms)
  const nrM = r * nfM, nrD = rhoEnd * nfD, nlv = lv === 'L' && nrD < 50 ? 'M' : lv, dark = mix(cn.deep, cn.core, 0.6), line0 = innerInk(cn, e);
  const NG = I.memo(`dvn/${style}/${f2(r)}/${nlv}/${seed}/${f2(ax)}`, () => {
    const mk = (nr, i, face) => { const p3 = (seed + i) * 1.9; return nucGeo((t) => nr * (1 + (style === 'coarse' ? 0.09 : 0.03) * Math.sin(2 * t + p3) + (style === 'coarse' ? 0.06 : 0.025) * Math.sin(3 * t + p3 * 2) - (face == null ? 0 : 0.12 * gauss(wrapA(t - face), 0.8))), nr, { lv: nlv, style, seed: seed + i * 3 + 1, n: 16, nucleoli: nlv === 'S' || face != null ? [] : nucleoliOf(seed, 1, 0.1) }); };
    // the chromosomes of one set: short dense rods across the axis, uneven, seen from the side
    const hp = nrM * 0.86, nC = r < 16 ? 5 : 7, q = I.rng(seed * 11 + 1), rods = [];
    for (let i = 0; i < nC; i++) { const v = ((i + 0.5) / nC - 0.5) * 2 * hp * (0.96 + q() * 0.08), len = Math.max(1.6, r * (0.1 + q() * 0.05)), wv = Math.max(1.1, r * 0.055), tilt = (q() - 0.5) * 0.5; rods.push([v, len, wv, tilt]); }
    return { M: mk(nrM, 0, null), D: [mk(nrD, 1, ax), mk(nrD, 2, ax + Math.PI)], rods, hp };
  });
  const rodsD = (sg) => NG.rods.map(([v, len, wv, tilt]) => { const c0 = page(sg * len * 0.25, v), a2 = ax + tilt * sg; return I.toD(I.ellipse(c0[0], c0[1], len, wv, a2 / D2R, 6), 1); }).join('');
  const nucG = (cls, G1) => `<g class="fk-nucleus ${cls}">${nucSvg(G1, cn, ink, e, p, { cyt: cy })}</g>`;
  let post = nucG('fk-n-mother', NG.M);
  if (withSpindle) post += `<path class="fk-spindle" d="" fill="none" stroke="${mix(cy.core, cy.deep, 0.4)}" stroke-width="${f2(Math.max(0.6, r * 0.022))}" stroke-linecap="round"/>` + [-1, 1].map((sg) => `<path class="fk-chromosomes" d="${rodsD(sg)}" fill="${dark}" stroke="${line0}" stroke-width="0.7"/>`).join('');
  post += nucG('fk-n-daughter', NG.D[0]) + nucG('fk-n-daughter', NG.D[1]);
  const cls = { cd8: 'fk-killer-t', cd4: 'fk-helper-t', treg: 'fk-treg', bCell: 'fk-b-cell', cancer: 'fk-cancer' }[entity] || '';
  const grp = put(p, `<g class="fk-body">${s}</g>${post}`, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: `fk-dividing fk-dividing-${entity} ${cls}`.trim() });
  const q1 = (c) => grp.querySelector(c), body = q1('.fk-body');
  const E = { under: q1('.fk-b-under'), paper: q1('.fk-b-paper'), wash: q1('.fk-b-wash'), second: q1('.fk-b-second'), shade: q1('.fk-b-shade'), hatch: q1('.fk-hatch-all'), hatch2: q1('.fk-hatch-second'), furrow: q1('.fk-furrow'), line: q1('.fk-b-line'), mother: q1('.fk-n-mother'), spindle: q1('.fk-spindle'), chrom: [...grp.querySelectorAll('.fk-chromosomes')], nuc: [...grp.querySelectorAll('.fk-n-daughter')] };
  // granules and pins ride on the daughters
  const wantG = granules === 'auto' ? (entity === 'cd8' || entity === 'nk') && r >= 14 : granules, nG = wantG === true ? (r >= 26 ? 3 : 2) : wantG || 0;
  const halfG = [0, 1].map(() => g(grp, { class: 'fk-half' })), stipG = stippled(p, r, lv) && !C.hatch ? [0, 1].map(() => put(null, '', { class: 'fk-b-tex' })) : [], pinG = g(null, { class: 'fk-pins' }), pinsH = [], at = { halves: [{}, {}], nuclei: [[0, 0], [0, 0]], furrow: [[0, 0], [0, 0]], pins: [[], []], granules: [[], []], nucleus: [x, y] };
  grp.insertBefore(pinG, grp.firstChild);
  // the daughters' stipple, which rides on them too and shows once they are round: over the wash, under the line
  stipG.forEach((node, i) => { if (i && C2) return; const a0 = i ? 0 : Math.PI, pts = Array.from({ length: 40 }, (_, j) => { const a = (j / 40) * TAU, q = rhoEnd * wob(i, a) * (Math.cos(a - a0) > -0.6 ? 1 : 0.8), u = Math.cos(a) * q, v = Math.sin(a) * q; return [u * ca - v * sa, u * sa + v * ca]; }); node.innerHTML = dotPath(dots(pts, rhoEnd, 6, { not: [I.flat(I.ellipse(0, 0, rhoEnd * nfD * 1.14, rhoEnd * nfD * 1.14), 3)], seed: seed + i * 7, chance: 0.65 }), stipInk(cy), 1.2, e < 1 ? 0.35 : 0.55); body.insertBefore(node, E.furrow); });
  const centre = (G0, i) => page(i ? G0.s : -G0.s, 0), g0 = { G, c: [centre(G, 0), centre(G, 1)] };
  if (nG) [0, 1].forEach((i) => {
    const sg = i ? 1 : -1, gr = (lv === 'S' ? Math.max(1.5, r * 0.085) : r * 0.055), list = [];
    // beside the nucleus, on the side away from the light's shadow: a small fan toward the upper left of each daughter, turned clear of the furrow
    const waist = ax + (i ? Math.PI : 0), least = 1.1 + (nG - 1) * 0.31, off = wrapA(-2.3 + sg * 0.15 - waist), mid = waist + (Math.abs(off) < least ? (off < 0 ? -least : least) : off);
    for (let j = 0; j < nG; j++) { const a = mid + (j - (nG - 1) / 2) * 0.62, d = G.rho * 0.72, c = g0.c[i]; list.push([c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, gr]); }
    halfG[i].innerHTML = granSvg(list, e, lv === 'L' ? 'M' : lv);
    at.granules[i] = list.map(([gx, gy]) => [gx, gy]);
  });
  const pinList = pins ? (Array.isArray(pins) ? pins : [pins]) : [];
  for (const ps of pinList) {
    const { draw, opts } = pinSpec(ps.pin || 'tcr', r * 0.8, ps), nP = ps.n ?? 3, offs = ps.at || Array.from({ length: nP }, (_, j) => (j - (nP - 1) / 2) * (nP > 1 ? Math.min(62, 150 / (nP - 1)) : 0));
    [0, 1].forEach((i) => { for (const od of offs) { const a = (i ? 0 : Math.PI) + (i ? od : -od) * D2R, w = wob(i, a), u = (i ? G.s : -G.s) + Math.cos(a) * G.rho * w, v = Math.sin(a) * G.rho * w, [px, py] = page(u, v), wrap = g(pinG, { class: 'fk-pin-rider' }), h = draw(wrap, { x: px, y: py, ang: ang + a / D2R, emph, ...opts }); pinsH.push({ ...h, wrap, half: i, a, w, kind: ps.pin || 'tcr', at0: [px, py], tip0: h.tip }); at.pins[i].push(h.tip); } });
  }
  const cell = { grp, x, y, r, ang, progress, at, pins: pinG, pinList: pinsH, halves: halfG, nuclei: E.nuc, body: { grp: body, pen: P, ink, tone: cy, level: lv, /** the contour as one fine line of nominal width lw (a hero's) */ line(w) { const Pn = penOf(0, w); E.under.setAttribute('transform', away(swellOf(Pn))); E.line.setAttribute('stroke-width', f2(fineOf(Pn))); } } };
  let poly = B.pg;
  const setD = (node, d) => { if (node) node.setAttribute('d', d); };
  function render(t) {
    const q = G.q, c = [centre(G, 0), centre(G, 1)];
    setD(E.under, B.d); setD(E.paper, B.d); setD(E.wash, B.res || B.d); setD(E.shade, B.cres); setD(E.line, B.d); setD(E.second, B.half || '');
    if (E.hatch) setD(E.hatch, patOf(B.pg, C.hatch, G.rho));
    if (E.hatch2) setD(E.hatch2, q > 0.3 ? patternD(C2.hatch, polyAbout(B.pg.slice(0, G.nB + 1), [x, y]), G.rho) : '');
    if (E.second) E.second.setAttribute('opacity', f2(smooth01(q, 0.3, 0.6)));
    // the furrow: a tapering crease in from each end of the waist; the two meet as the daughters part
    const fo = smooth01(q, 0.42, 0.62), run = smooth01(q, 0.4, 0.9), hw = Math.max(0.25, fw * 0.18), P2 = (u, v) => { const [px, py] = page(u, v); return `${f2(px)} ${f2(py)}`; };
    setD(E.furrow, fo > 0.01 ? [-G.wT, G.wB].map((v) => `M${P2(-hw, v)}Q${P2(-hw * 0.8, v * (1 - run * 0.6))} ${P2(0, v * (1 - run))}Q${P2(hw * 0.8, v * (1 - run * 0.6))} ${P2(hw, v)}Z`).join('') : '');
    E.furrow.setAttribute('opacity', f2(fo * 0.9));
    at.furrow = [page(0, -G.wT), page(0, G.wB)];
    // the mother's nucleus goes as the chromosomes gather; the daughters' form at the poles
    const mo = withSpindle ? 1 - smooth01(q, 0.05, 0.2) : 1 - smooth01(q, 0.15, 0.5), dn = withSpindle ? smooth01(q, 0.5, 0.68) : smooth01(q, 0.3, 0.66);
    E.mother.setAttribute('transform', tr(x, y, 1 - 0.12 * (1 - mo))); E.mother.setAttribute('opacity', f2(mo)); E.mother.style.display = mo < 0.01 ? 'none' : '';
    if (withSpindle) {
      const vis = smooth01(q, 0.08, 0.22) * (1 - smooth01(q, 0.5, 0.64)), apart = smooth01(q, 0.28, 0.54) * G.s * 0.9, pole = Math.max(G.s + G.rho * 0.5, nrM * 1.15);
      let sd = '';
      if (vis > 0.01) for (const sg of [-1, 1]) { const P0 = page(sg * pole, 0); for (const [v] of NG.rods) { const e1 = page(sg * apart, v); sd += `M${f1(P0[0])} ${f1(P0[1])}L${f1(e1[0])} ${f1(e1[1])}`; } }
      setD(E.spindle, sd); E.spindle.setAttribute('opacity', f2(vis * 0.7));
      E.chrom.forEach((node, i) => { const sg = i ? 1 : -1; node.setAttribute('transform', `translate(${f2(sg * apart * ca)} ${f2(sg * apart * sa)})`); node.setAttribute('opacity', f2(vis)); node.style.display = vis < 0.01 ? 'none' : ''; });
    }
    E.nuc.forEach((node, i) => {
      const sg = i ? 1 : -1, k = (0.62 + 0.38 * dn) * (G.rho / rhoEnd), nc = page(sg * (G.s + G.rho * 0.1 * (1 - dn)), 0);
      node.setAttribute('transform', tr(nc[0], nc[1], k)); node.setAttribute('opacity', f2(dn)); node.style.display = dn < 0.01 ? 'none' : '';
      at.nuclei[i] = nc; Object.assign(at.halves[i], { x: c[i][0], y: c[i][1], r: G.rho, nuc: nc, nr: nrD * k });
    });
    halfG.forEach((node, i) => node.setAttribute('transform', `translate(${f2(c[i][0] - g0.c[i][0])} ${f2(c[i][1] - g0.c[i][1])})`));
    stipG.forEach((node, i) => { node.setAttribute('transform', tr(c[i][0], c[i][1])); node.setAttribute('opacity', f2(smooth01(q, 0.45, 0.62))); });
    for (const h of pinsH) { const u = (h.half ? G.s : -G.s) + Math.cos(h.a) * G.rho * h.w, v = Math.sin(h.a) * G.rho * h.w, [px, py] = page(u, v), dx = px - h.at0[0], dy = py - h.at0[1]; h.wrap.setAttribute('transform', `translate(${f2(dx)} ${f2(dy)})`); h.tip = [h.tip0[0] + dx, h.tip0[1] + dy]; }
    pinsH.forEach((h, j) => { const list = at.pins[h.half], k = pinsH.filter((o, m) => o.half === h.half && m < j).length; list[k] = h.tip; });
    poly = B.pg; cell.progress = t;
  }
  /** redraw it at a progress */
  cell.set = (t) => { G = geo(t); B = paint(G); render(t); return cell; };
  cell.poly = () => poly;
  cell.outline = () => B.d;
  cell.edge = (deg, out = 0) => { const h = I.rayHit(poly, x, y, deg * D2R); return [h.x + h.nx * out, h.y + h.ny * out, Math.atan2(h.ny, h.nx) / D2R]; };
  render(progress);
  return cell;
}

/**
 * The parts cells are drawn with, for the kit's own modules that build on them (bodies.js): geometry, the pen and
 * the wash, nuclei, a cell's handles. Not a figure's API: figures call the cells, or shapedCell() for one of their own.
 */
export const cellParts = Object.freeze({
  f1, f2, gauss, wrapA, circD, fromPolar, fromFn, ellFn, shapeOf, edgeOf, flatten, pressOf, faceOf, outlineOf, softMin,
  penOf, levelIn, swellOf, fineOf, away, cresD, bodyGeo, bodySvg, contour, dots, dotPath, stipInk, chromatin, nucleoliOf, nucGeo, nucSvg,
  mito, granSvg, tonesOf, tr, place, finish, pinGroup, pinSpec, patternD, patternSvg, cloneOf, dress, washAt, LYMPHOID,
});
