//# allFunctionsCalledOnLoad
// Focus kit · places at tissue scale: the lymph node seen whole (capsule, the sinus under it, cortex with its
// follicles, T-cell zone, medulla at the hilum), with the lymph vessels opening through it, cut open (interior), and as
// a small sign on a route map; a lymph or blood vessel seen along its length. All fills are ground (`fk-ground`):
// names and cells may sit on them.
// A place is drawn in the pen's hand but stays pale at every emphasis, so that the cells set on it lead: emphasis
// moves its lines, its capsule and its resident cells, and `faint` alone pales its washes.
import { el, g, fx, D2R, polyD, polar, rng, uid } from './svg.js';
import { PAPER, CELL, LYMPH, COLLAGEN, GROUND, groundAt, tone, cellSet, quiet, inkAt, innerInk, mix, emphOf, oklab, fromOklab } from './tokens.js';
import * as I from './ink.js';
import { dendritic, redBloodCell, redMix } from './cells.js';

const TAU = Math.PI * 2;
const ground = (o) => ({ ...o, class: 'fk-ground' });
/** an ellipse about (x, y), its long half-axis rx along deg, as path data */
const oval = (x, y, rx, ry, deg) => { const c = Math.cos(deg * D2R) * rx, s = Math.sin(deg * D2R) * rx; return `M${fx(x - c)},${fx(y - s)}A${fx(rx)},${fx(ry)} ${fx(deg)} 1 0 ${fx(x + c)},${fx(y + s)}A${fx(rx)},${fx(ry)} ${fx(deg)} 1 0 ${fx(x - c)},${fx(y - s)}Z`; };
const circ = (x, y, r) => `M${fx(x - r)},${fx(y)}a${fx(r)},${fx(r)} 0 1 0 ${fx(2 * r)},0a${fx(r)},${fx(r)} 0 1 0 ${fx(-2 * r)},0Z`;

/**
 * The bean outline: an ellipse pressed in at the hilum (where lymph and blood vessels leave), on the
 * side `hilum` faces (screen degrees, 0 east). The press is deepest along the hilum's direction.
 * → { pts, rim(deg) → [x, y] }
 */
function bean(cx, cy, rx, ry, { hilum = 0, depth = 0.16, width = 0.3, n = 120 } = {}) {
  const h = hilum * D2R, ch = Math.cos(h), sh = Math.sin(h);
  const at = (a) => {
    const d = Math.atan2(Math.sin(a - h), Math.cos(a - h));
    const k = Math.exp(-Math.pow(d / width, 2)) * depth;
    const u = Math.cos(a - h) * (1 - k), v = Math.sin(a - h) * (1 - k * 0.2);
    return [cx + (u * ch - v * sh) * rx, cy + (u * sh + v * ch) * ry];
  };
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(at((i / n) * Math.PI * 2));
  return { pts, rim: (deg) => at(deg * D2R) };
}
/** a closed outline (its last point repeats its first) moved d px along its outward normals (negative: inward) */
function grown(pts, d) {
  const n = pts.length - 1, sign = I.polyArea(pts.slice(0, n)) >= 0 ? 1 : -1, out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push([pts[i][0] + ((b[1] - a[1]) / l) * d * sign, pts[i][1] - ((b[0] - a[0]) / l) * d * sign]);
  }
  out.push(out[0]);
  return out;
}
/** the pen's line round a closed outline: thin toward the light, swelling away from it (path data, fill it evenodd) */
const penRing = (pts, w, lo = 0.65, hi = 1.4) => { const n = pts.length - 1, step = Math.max(1, Math.round(n / 40)); return I.ring([I.spline(pts.slice(0, n).filter((_, i) => i % step === 0), true, 0.5)], w, I.LIGHT, 1, lo, hi); };
/** the wall of a lymphatic w px wide, in px (vesselAlong() draws it, a node's capsule runs out along it) */
const lymphWall = (w) => Math.max(1.8, Math.min(3.4, w * 0.12));
/** the T-cell zone at faint: a little lighter and less blue, in its own hue */
const paleZone = () => { const [L, a, b] = oklab(GROUND.zone); return fromOklab([L + 0.014, a * 0.75, b * 0.75]); };
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
/** the left-hand unit normals of a polyline */
const leftOf = (P) => P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], [x, y] = unit(b[0] - a[0], b[1] - a[1]); return [y, -x]; });
/**
 * The capsule of a bean where lymphatics open through it. b: a bean(); capW, sinW: the thickness of capsule and sinus;
 * lw: the pen's width; m: the bean's smaller radius; ports: [{ c, w } or { deg, w }]. Over a port's width the capsule is
 * parted and its two cut ends turn out in a round bend onto the vessel's walls, coming to their thickness, and there
 * fade into them, as the one tissue runs on into the other (with no curve given, no vessel need lie there: they thin to
 * a point instead).
 * → { band, line, pen: path data (the capsule, its inner line, the pen's outer one), lips: the fading ends [{ band, pen,
 *   from, to }], mouths: path data of each opening, inner: the outline moved in by sinW and pressed in behind each
 *   opening, where the lymph spreads under the capsule (points), ports: [{ x, y, deg, w, c, at(d) }] }
 */
function opened(b, { capW, sinW, lw, m, ports }) {
  const N = 480, D = Array.from({ length: N }, (_, i) => b.rim((i / N) * 360)), I0 = (i) => ((i % N) + N) % N;
  const within = (q) => I.inPoly(D, q[0], q[1]);
  // the capsule's middle line (D runs clockwise on the screen: its left is outward)
  const M = D.map(([x, y], i) => { const a = D[I0(i - 1)], z = D[I0(i + 1)], [ux, uy] = unit(z[0] - a[0], z[1] - a[1]); return [x + (uy * capW) / 2, y - (ux * capW) / 2]; });
  const G = ports.map(({ deg, w, c = null }) => {
    // where the vessel stands on the rim, its heading there (u: out along it; v: across it, the way deg grows), and
    // P(s, d): the point s px out along the vessel from the rim and d px off its middle
    if (typeof c === 'function') c = c(b);
    let P, x, y, ux, uy, under = 0, past = 1e9;   // under, past: how far the vessel runs on beneath the node, and out from it
    if (c) {
      // the place where its curve crosses the rim, found to a fraction of a px; one that never does begins or ends there
      const M = c.pts.length - 1, io = c.pts.map(within), k = io.findIndex((v, i) => i && v !== io[i - 1]), gap = (q) => Math.min(...D.map((r) => Math.hypot(r[0] - q[0], r[1] - q[1])));
      let t = 0, sg = 1;
      if (k < 0) { t = gap(c.pts[0]) < gap(c.pts[M]) ? 0 : 1; sg = (t ? -1 : 1) * (io[0] ? -1 : 1); }
      if (k > 0) { let lo = (k - 1) / M, hi = k / M; sg = io[k] ? -1 : 1; for (let i = 0; i < 12; i++) { t = (lo + hi) / 2; if (within(c.at(t)) === io[k]) hi = t; else lo = t; } }
      P = (s, d) => { const q = t + (sg * s) / c.len, [px, py, h] = c.at(q), over = (q - Math.max(0, Math.min(1, q))) * c.len, a = h * D2R, hx = Math.cos(a), hy = Math.sin(a); return [px + hx * over - hy * sg * d, py + hy * over + hx * sg * d]; };
      under = (sg > 0 ? t : 1 - t) * c.len; past = c.len - under; [x, y] = P(0, 0); const o = P(1, 0); [ux, uy] = unit(o[0] - x, o[1] - y);
    } else {
      [x, y] = b.rim(deg); const p0 = b.rim(deg - 1), p1 = b.rim(deg + 1), [tx, ty] = unit(p1[0] - p0[0], p1[1] - p0[1]);
      [ux, uy] = [ty, -tx]; P = (s, d) => [x + ux * s - uy * d, y + uy * s + ux * d];
    }
    const vx = -uy, vy = ux, half = w / 2, room = Math.max(3, past - capW);
    const turn = Math.max(2.5, Math.min(16, w * 0.34, m * 0.2, room * 0.5)), lip = Math.max(4, Math.min(18, w * 0.6, room - turn));
    // a cut end on side sg: from its tip on the vessel's wall in to where the wall meets the capsule's middle line, and
    // round the bend to the rim
    const end = (sg) => {
      let s = 0; const inM = (q) => I.inPoly(M, ...P(q, sg * half)), out = inM(0) ? 1 : -1;
      while (Math.abs(s) < w * 2 && inM(s) === (out > 0)) s += out * 0.5;
      const K = P(s, sg * half); let k = 0, near = 1e9;
      M.forEach((q, i) => { const l = Math.hypot(q[0] - K[0], q[1] - K[1]); if (l < near) { near = l; k = i; } });
      let i = k, l = 0; while (l < turn && Math.abs(i - k) < N / 5) { const a = M[I0(i)], z = M[I0(i + sg)]; l += Math.hypot(z[0] - a[0], z[1] - a[1]); i += sg; }
      const s0 = s + turn, S = P(s0, sg * half), B = M[I0(i)], to = (q) => [q[0] + (K[0] - q[0]) * 0.62, q[1] + (K[1] - q[1]) * 0.62];
      // full until the vessel's own wall is there to take over (one met at a slant may stop short of the far side)
      const full = c ? Math.max(s0, 1.5 - under) : s0, tip = full + lip, reach = Math.max(2, Math.ceil((tip - full) / 1.5)), held = Math.ceil((full - s0) / 1.5);
      const straight = [...Array.from({ length: reach }, (_, j) => P(tip + ((full - tip) * j) / reach, sg * half)), ...Array.from({ length: held }, (_, j) => P(full + ((s0 - full) * j) / held, sg * half))];
      const bend = I.flat({ p: S, segs: [[...to(S), ...to(B), ...B]], closed: false }, 14).slice(0, -1);
      return { i, s, full, k: reach, pts: [...straight, ...bend], from: P(tip, sg * half), to: P(full, sg * half) };
    };
    return { x, y, ux, uy, vx, vy, deg: Math.atan2(uy, ux) / D2R, w, tw: c ? lymphWall(w) : 1, under, ends: { 1: end(1), [-1]: end(-1) }, P, c };
  });
  const order = G.map((_, i) => i).sort((i, j) => I0(G[i].ends[1].i) - I0(G[j].ends[1].i)), sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  let band = '', line = '', pen = '';
  const lips = [];
  order.forEach((gi, k) => {
    // the band from one opening round to the next
    const A = G[gi], B = G[order[(k + 1) % order.length]], a = A.ends[1], z = B.ends[-1];
    let i1 = z.i; while (i1 <= a.i) i1 += N;
    const run = [], step = 4; for (let i = a.i; i < i1 - step / 2; i += step) run.push(M[I0(i)]);
    run.push(M[I0(i1)]);
    const C = [...a.pts, ...run, ...[...z.pts].reverse()], nn = leftOf(C), len = [0], n = C.length;
    for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
    // from the vessel's wall (0) to the capsule (1), over each cut end
    const L = len[n - 1], la = len[a.pts.length], lz = L - len[n - 1 - z.pts.length], ka = C.map((_, i) => sm(len[i] / la)), kz = C.map((_, i) => sm((L - len[i]) / lz));
    const wd = (i) => (ka[i] < 1 ? A.tw + (capW - A.tw) * ka[i] : B.tw + (capW - B.tw) * kz[i]);
    const off = (f, i0, i1) => { const o = []; for (let i = i0; i <= i1; i++) { const d = f(i); o.push([C[i][0] + nn[i][0] * d, C[i][1] + nn[i][1] * d]); } return o; };
    const bandD = (i0, i1) => polyD([...off((i) => wd(i) / 2, i0, i1), ...off((i) => -wd(i) / 2, i0, i1).reverse()], true);
    // the pen's line on the outer face, by the light as everywhere, coming to the vessel's own at the two ends
    const f = I.swell(1, I.LIGHT, 0.65, 1.4), pw = (i) => (1.1 + (lw * f(nn[i][0], nn[i][1]) - 1.1) * Math.min(ka[i], kz[i])) / 2;
    const penD = (i0, i1) => polyD([...off((i) => wd(i) / 2 + pw(i), i0, i1), ...off((i) => wd(i) / 2 - pw(i), i0, i1).reverse()], true);
    const i0 = A.c ? a.k : 0, j1 = n - 1 - (B.c ? z.k : 0);
    band += bandD(i0, j1); pen += penD(i0, j1);
    // the inner face's line, drawn out to a point at each end
    const hair = (i) => 0.4 * Math.min(1, (len[i] - len[a.k]) / 12, (len[n - 1 - z.k] - len[i]) / 12);
    line += polyD([...off((i) => -wd(i) / 2 + hair(i), a.k, n - 1 - z.k), ...off((i) => -wd(i) / 2 - hair(i), a.k, n - 1 - z.k).reverse()], true);
    if (A.c) lips.push({ band: bandD(0, i0 + 1), pen: penD(0, i0 + 1), from: a.from, to: a.to });
    if (B.c) lips.push({ band: bandD(j1 - 1, n - 1), pen: penD(j1 - 1, n - 1), from: z.from, to: z.to });
  });
  // behind each opening the sinus is wider: its inner face pressed in, over about the vessel's width
  const dense = grown([...D.filter((_, i) => i % 2 === 0), D[0]], -sinW), press = (g, q) => { const d = (q[0] - g.x) * g.vx + (q[1] - g.y) * g.vy, s = (q[0] - g.x) * g.ux + (q[1] - g.y) * g.uy; return Math.exp(-Math.pow(d / (g.w * 0.62), 2)) * sm((s / g.w + 1.6) / 0.8); };
  const inner = dense.map((q) => { let [x, y] = q; for (const g of G) { const h = press(g, q) * Math.max(3, Math.min(10, g.w * 0.26)); x -= g.ux * h; y -= g.uy * h; } return [x, y]; });
  // the opening, from bend to bend, over what of the vessel's own walls runs on between them; what lies in the vessel's
  // middle, a valve say, stays in sight as far as the rim
  const mouths = G.map(({ ends, w, tw, P, c, under }) => {
    const side = (sg) => { const q = ends[sg], m0 = M[I0(q.i)], d0 = D[I0(q.i)]; return [...q.pts.slice(c ? q.k : 0), m0, [2 * d0[0] - m0[0], 2 * d0[1] - m0[1]], P(Math.min(0, q.s) - capW - sinW - 1, (sg * w) / 2)]; };
    const bare = (sg) => { const q = ends[sg], d = sg * Math.max(w * 0.25, w / 2 - tw - 1); return [P(q.full, d), P(Math.min(q.full, Math.max(q.s, 1.5 - under)), d)]; };
    return polyD([...side(1), ...side(-1).reverse(), ...(c ? [...bare(-1), ...bare(1).reverse()] : [])], true);
  });
  return { band, line, pen, lips, mouths, inner, ports: G.map(({ x, y, deg, w, c, P }) => ({ x, y, deg, w, c, at: (d) => P(d, 0) })) };
}
/** the capsule's cut ends (opened().lips), each fading out along the vessel's wall into the wall's own */
function fadeLips(grp, lips, what, colour, attr = {}) {
  for (const q of lips) {
    const id = uid(grp, 'lp'), gr = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: fx(q.from[0]), y1: fx(q.from[1]), x2: fx(q.to[0]), y2: fx(q.to[1]) }, grp);
    for (const o of [0, 1]) el('stop', { offset: o, 'stop-color': colour, 'stop-opacity': o }, gr);
    el('path', { d: q[what], fill: `url(#${id})`, ...attr }, grp);
  }
}
/**
 * lymphNode(p, { cx, cy, rx, ry, hilum = 0, emph = 'context', lw = 2, core = [0.82, 0.8], follicles = [], fr = 0.2, cells = true, ports = [], seed = 3 })
 * The node at cell scale, seen whole: a bean in its capsule, pressed in at the hilum on the side `hilum` faces (0:
 * right). From outside in: the capsule, a band of collagen with the pen's line round it, standing outside the bean's
 * outline; under it the subcapsular sinus, a thin channel of lymph; the cortex, a warm sand; the T-cell zone (`core`:
 * its size as fractions of rx and ry, `null` for none), a pale blue field with no wall; and at the hilum the medulla,
 * where the sinuses run together to leave. `follicles` (screen degrees) adds B-cell follicles just under the capsule,
 * of radius `fr` × the smaller radius: each an unwalled crowd of B cells on a pale ochre tint, pressed against the
 * capsule from inside where it would cross it. `cells`: a number is the B cells' radius in px, for a figure that draws
 * its T cells at the same scale; 'stipple' gives a quiet tint with fine dots and no cells, for one whose cells are many
 * times larger; `false` leaves the tint bare, for a figure that fills the follicles itself. `emph`: 'subject' draws the
 * capsule, its line and the follicles' cells at full strength, 'context' quieter, 'faint' pales the washes too (the
 * T-cell zone in its own blue); the follicles' tint is laid at every emphasis. `lw`: the pen's nominal width for the
 * capsule.
 * `ports`: the lymph vessels that open into the node, [{ c, w, emph }]: c is the vessel's curve (spline()), or a
 * function ({ rim }) → curve for one that is laid out from the node's rim; w its width, both as vesselAlong() takes
 * them; emph the vessel's own, where it is not the node's. The capsule parts where the curve crosses the rim, its cut
 * ends bend out onto the vessel's walls and fade into them, and the sinus widens behind the opening (at the hilum, the
 * medulla). Draw the vessel before the node or under it, let its curve run on under the node by about half its width,
 * and keep a valve a vessel's width or more upstream of the opening. { deg, w } opens the capsule square to the rim,
 * with no curve given: the cut ends then stand alone, thinning to a point.
 * → { grp, inside(x, y, m = 0), rim(deg) → [x, y], hilum: [x, y], follicles: [{ x, y, r, cells }], zone, medulla, capsule, sinus, ports }
 *   ports      in the order given: { x, y, the middle of the opening on the rim; deg, the way out along the vessel; w;
 *              c, the vessel's curve; at(d) → [x, y], d px out along the vessel }
 *   inside     the point is at least m px within the bean's outline, the capsule's inner face, dent included (for
 *              placing a crowd)
 *   follicles  each follicle's centre and full radius, pressed or not, and `cells`, the [x, y, r] of each B cell drawn
 *   zone       the T-cell zone's outline as points (null without one); medulla: { x, y, r }, the place by the hilum
 *              where the sinuses gather; capsule, sinus: their thicknesses in px
 */
export function lymphNode(p, { cx, cy, rx, ry, hilum = 0, emph = 'context', lw = 2, core = [0.82, 0.8], follicles = [], fr = 0.2, cells = true, ports = [], seed = 3 } = {}) {
  const grp = g(p, { class: 'fk-lymph-node' });
  const e = emphOf(emph), m = Math.min(rx, ry), b = bean(cx, cy, rx, ry, { hilum });
  const capW = Math.max(lw * 1.1, Math.min(5.5, m * 0.032)), sinW = Math.max(1.6, Math.min(4.5, m * 0.03));
  const cap = quiet(COLLAGEN, Math.max(e, 0.4)), ink = inkAt(emph);
  const open = ports.length ? opened(b, { capW, sinW, lw, m, ports }) : null;
  const outer = grown(b.pts, capW), inner = open ? open.inner : grown(b.pts, -sinW);

  // the outline as flat arrays, for the tests a crowd's placement runs thousands of times
  const n = b.pts.length, PX = Float64Array.from(b.pts, (q) => q[0]), PY = Float64Array.from(b.pts, (q) => q[1]);
  const inBean = (x, y) => {   // even-odd ray test on the outline
    let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = PX[i], yi = PY[i], xj = PX[j], yj = PY[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  // at least m px from the outline, stopping at the first stretch nearer than m (a squared distance decides; the
  // exact one is taken only where the two could disagree)
  const clearOf = (x, y, mm) => {
    const m2 = mm * mm * (1 + 1e-9);
    for (let i = 1; i < n; i++) {
      const ax = PX[i - 1], ay = PY[i - 1], ex = PX[i] - ax, ey = PY[i] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)));
      const dx = x - ax - t * ex, dy = y - ay - t * ey;
      if (dx * dx + dy * dy < m2 && Math.hypot(dx, dy) < mm) return false;
    }
    return true;
  };
  // m px within the ellipse the bean is pressed from, and m px within the bean itself (its dent)
  const inside = (x, y, mm = 0) => ((x - cx) / (rx - mm)) ** 2 + ((y - cy) / (ry - mm)) ** 2 < 1 && inBean(x, y) && (mm <= 0 || clearOf(x, y, mm));

  // capsule, sinus, cortex
  // (one with openings is drawn as bands from each to the next, laid last over what lies within)
  const capFill = groundAt(mix(cap.base, cap.deep, 0.3), e);
  if (!open) el('path', ground({ d: polyD(outer, true), fill: capFill }), grp);
  el('path', ground({ d: polyD(b.pts, true), fill: groundAt(GROUND.sinus, e), stroke: open ? null : innerInk(cap, emph), 'stroke-width': open ? null : 0.8 }), grp);
  if (open) open.mouths.forEach((d, i) => el('path', ground({ d, fill: groundAt(GROUND.lymph, emphOf(ports[i].emph ?? emph)) }), grp));
  el('path', ground({ d: polyD(inner, true), fill: groundAt(GROUND.cortex, e), stroke: mix(innerInk(quiet(LYMPH, Math.max(e, 0.4)), emph), PAPER, 0.25), 'stroke-width': 0.7 }), grp);
  // the T-cell zone: a field, not a compartment with a wall
  const zone = core ? b.pts.map(([x, y]) => [cx + (x - cx) * core[0], cy + (y - cy) * core[1]]) : null;
  // (faint, it pales in its own blue: mixed with the plate, as other grounds are, it would turn grey)
  if (zone) el('path', ground({ d: polyD(zone, true), fill: e < 0.4 ? paleZone() : GROUND.zone }), grp);

  // the medulla: by the hilum the sinuses widen into a lobed field of their own tint, where lymph gathers to leave
  const [hx, hy] = b.rim(hilum), hl = Math.hypot(hx - cx, hy - cy) || 1, ux = (cx - hx) / hl, uy = (cy - hy) / hl;
  const medulla = { x: hx + ux * hl * 0.24, y: hy + uy * hl * 0.24, r: m * 0.2 };
  {
    const reach = Math.min(hl * 0.38, m * 0.44), q = rng(seed * 31 + 11), p1 = q() * TAU, fan = [[hx + ux * sinW * 0.6, hy + uy * sinW * 0.6]], out = open?.ports.find((t) => Math.hypot(t.x - hx, t.y - hy) < t.w * 0.7);
    // (a vessel that leaves there takes the lymph from all its width)
    if (out) fan.splice(0, 1, ...[-1, 1].map((k) => [out.x + ux * (sinW + 1) + uy * k * out.w / 2, out.y + uy * (sinW + 1) - ux * k * out.w / 2]));
    for (let i = 0; i <= 16; i++) {
      const a = -78 + i * 9.75, c = Math.cos(a * D2R), s = Math.sin(a * D2R), vx = ux * c - uy * s, vy = ux * s + uy * c;
      // three shallow lobes, fullest straight in from the hilum, dying away along the capsule to either side
      let rr = reach * Math.pow(Math.max(0, Math.cos(a * D2R * 1.05)), 0.55) * (0.84 + 0.16 * Math.cos(a * D2R * 5.2 + p1 * 0.2)) + sinW;
      for (let k = 0; k < 8 && !inside(hx + vx * rr, hy + vy * rr, sinW + 0.6); k++) rr *= 0.82;
      fan.push([hx + vx * rr, hy + vy * rr]);
    }
    el('path', ground({ d: I.toD(I.spline(fan, true, 0.5), 1), fill: groundAt(mix(GROUND.sinus, GROUND.cortex, 0.4), e) }), grp);
  }

  // follicles: a pale ochre tint with no wall, and on it a crowd of B cells
  // (its tint is a step deeper than the cortex's, and its cells' nuclei than their bodies', so that a follicle is
  // still a dark patch in greyscale)
  const bc = quiet(CELL.b.cyt, 0.04 + 0.46 * e), bn = quiet(CELL.b.nuc, 0.14 + 0.6 * e);
  const dots = cells === 'stipple', edge = sinW + (dots ? 1.4 : 0.8), rc = typeof cells === 'number' ? cells : Math.max(2.4, m * fr * 0.18);   // rc: a B cell's radius; a small follicle holds fewer, never smaller
  let tint = '', bodies = '', nuclei = '', grain = '';
  const grainW = Math.max(0.9, Math.min(1.4, m * fr * 0.05));
  const fol = follicles.map((deg, fi) => {
    const [x, y] = b.rim(deg), r = m * fr, q = rng(seed * 53 + fi * 17 + 5);
    const fx0 = cx + (x - cx) * 0.8, fy0 = cy + (y - cy) * 0.8;
    // the tint's outline: a soft uneven round, each point drawn back toward the follicle's centre until it lies
    // within the cortex (so that a follicle is pressed against the capsule from inside, never drawn across it)
    const p1 = q() * TAU, p2 = q() * TAU, out = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU, rr = r * (1.04 + 0.05 * Math.sin(2 * a + p1) + 0.035 * Math.sin(3 * a + p2));
      let lo = 0, hi = 1;
      if (!inside(fx0 + Math.cos(a) * rr, fy0 + Math.sin(a) * rr, edge)) { for (let k = 0; k < 10; k++) { const t = (lo + hi) / 2; if (inside(fx0 + Math.cos(a) * rr * t, fy0 + Math.sin(a) * rr * t, edge)) lo = t; else hi = t; } } else lo = 1;
      out.push([fx0 + Math.cos(a) * rr * lo, fy0 + Math.sin(a) * rr * lo]);
    }
    tint += I.toD(I.spline(out, true, 0.5), 1);
    // its B cells: a loose lattice, so that the crowd is packed but not ruled; about a dozen or more
    const list = [];
    if (dots) {
      // no cells of its own: fine dots, closer toward the capsule, where the small resting cells crowd
      const l = Math.hypot(x - cx, y - cy) || 1, vx = (x - cx) / l, vy = (y - cy) / l, poly = I.flat(I.spline(out, true, 0.5), 3);
      grain += I.stipple([fx0 - r * 1.1, fy0 - r * 1.1, fx0 + r * 1.1, fy0 + r * 1.1], grainW * 2.5, (px, py) => {
        if (!I.inset(poly, px, py, grainW * 1.4)) return 0;
        const u = ((px - fx0) * -vy + (py - fy0) * vx) / r, v = ((px - fx0) * vx + (py - fy0) * vy) / r, t = Math.max(0, Math.min(1, (v + 0.35 * u * u + 0.1) / 0.7));
        return 0.12 + 0.8 * t * t * (3 - 2 * t);
      }, { seed: seed * 7 + fi });
    } else if (cells) {
      const pitch = rc * 2.3, rot = q() * TAU, cr = Math.cos(rot), sr = Math.sin(rot), span = Math.ceil(r / pitch) + 1;
      for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) {
        const u = (i + (j & 1) * 0.5) * pitch + (q() - 0.5) * rc * 0.5, v = j * pitch * 0.866 + (q() - 0.5) * rc * 0.5, k = 0.9 + q() * 0.2;
        const px = fx0 + u * cr - v * sr, py = fy0 + u * sr + v * cr;
        if (Math.hypot(u, v) > r - rc * 0.95 || !inside(px, py, edge + rc * k + 0.6)) continue;
        list.push([px, py, rc * k]);
      }
      // two that would overlap are moved apart, as far as the follicle's edge allows, and only then drawn a little
      // smaller: a follicle holds one kind of cell, so one size
      const fits = (px, py, rr) => Math.hypot(px - fx0, py - fy0) <= r - rc * 0.9 && inside(px, py, edge + rr + 0.6), least = list.map((q) => q[2] * 0.87);
      for (let k = 0; k < 12; k++) {
        let moved = false;
        for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) {
          const a = list[i], c = list[j], dx = a[0] - c[0], dy = a[1] - c[1], l = Math.hypot(dx, dy) || 1, over = a[2] + c[2] + 0.4 - l;
          if (over <= 0.05) continue;
          for (const [q, s] of [[a, 1], [c, -1]]) { const px = q[0] + (dx / l) * s * over * 0.5, py = q[1] + (dy / l) * s * over * 0.5; if (fits(px, py, q[2])) { q[0] = px; q[1] = py; moved = true; } }
        }
        if (!moved) break;
      }
      for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[i], c = list[j], over = (a[2] + c[2] + 0.4) / Math.hypot(a[0] - c[0], a[1] - c[1]); if (over > 1) { a[2] = Math.max(least[i], a[2] / over); c[2] = Math.max(least[j], c[2] / over); } }
      for (const [px, py, rr] of list) { bodies += circ(px, py, rr); nuclei += circ(px - rr * 0.06, py + rr * 0.05, rr * 0.6); }
    }
    return { x: fx0, y: fy0, r, cells: list };
  });
  // (a stippled follicle is the quieter: no crowd stands on it to be told by)
  const folTint = dots ? mix(mix(GROUND.cortex, GROUND.follicle, 0.3), CELL.b.cyt.core, 0.05) : GROUND.follicle;
  if (tint) el('path', ground({ d: tint, fill: groundAt(folTint, e) }), grp);
  if (grain) el('path', ground({ d: grain, fill: 'none', stroke: groundAt(mix(folTint, CELL.b.cyt.core, 0.42), e), 'stroke-width': fx(grainW), 'stroke-linecap': 'round' }), grp);
  if (bodies) {
    el('path', ground({ d: bodies, fill: bc.base, stroke: mix(bc.core, ink, 0.3), 'stroke-width': fx(Math.max(0.5, Math.min(0.95, rc * 0.14))) }), grp);
    el('path', ground({ d: nuclei, fill: mix(bn.base, bn.deep, 0.35) }), grp);
  }

  if (open) {
    fadeLips(grp, open.lips, 'band', capFill, ground()); fadeLips(grp, open.lips, 'pen', ink, ground());
    el('path', ground({ d: open.band, fill: capFill }), grp);
    el('path', ground({ d: open.line, fill: innerInk(cap, emph) }), grp);
  }
  // the capsule's line, last: the node's own contour
  el('path', ground(open ? { d: open.pen, fill: ink } : { d: penRing(outer, lw), fill: ink, 'fill-rule': 'evenodd' }), grp).classList.add('fk-pen');
  return { grp, ports: open ? open.ports : [], inside, rim: b.rim, hilum: [hx, hy], follicles: fol, zone, medulla, capsule: capW, sinus: sinW };
}

/**
 * lymphNodeInterior(p, { x, y, w, h, rx, seed = 3 })
 * Inside the node, as the ground of a scene drawn in it: a rounded box in the T-cell zone's tint with the reticular
 * network, the mesh of fine fibres and the cells that spin them, which lymphocytes crawl along. → { grp }
 */
export function lymphNodeInterior(p, { x, y, w, h, rx = 0, seed = 3 } = {}) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, rx, fill: GROUND.zone, 'data-fk-ground': '' }, grp);
  // the network: junctions on a loose grid, each tied to its neighbours to the right and below (and now and then
  // across), every fibre a little bowed, so that it closes into meshes as a net does
  const q = rng(seed), pitch = Math.max(34, Math.min(56, Math.sqrt(w * h) / 7)), cols = Math.max(2, Math.round(w / pitch)), rows = Math.max(2, Math.round(h / pitch));
  const at = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) at.push([Math.max(x, Math.min(x + w, x + (i + (q() - 0.5) * 0.7) * (w / cols))), Math.max(y, Math.min(y + h, y + (j + (q() - 0.5) * 0.7) * (h / rows)))]);
  const P = (i, j) => at[j * (cols + 1) + i];
  let d = '', knots = '';
  const tie = (a, c) => {
    // no fibre runs along the box's own edge (it would rule a frame)
    if ((a[0] === c[0] && (a[0] === x || a[0] === x + w)) || (a[1] === c[1] && (a[1] === y || a[1] === y + h))) return;
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, bow = (q() - 0.5) * len * 0.3; d += `M${fx(a[0])},${fx(a[1])}Q${fx(Math.max(x, Math.min(x + w, (a[0] + c[0]) / 2 - ((c[1] - a[1]) / len) * bow)))},${fx(Math.max(y, Math.min(y + h, (a[1] + c[1]) / 2 + ((c[0] - a[0]) / len) * bow)))} ${fx(c[0])},${fx(c[1])}`; };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const a = P(i, j), r1 = q(), r2 = q(), r3 = q();
    if (i < cols && r1 < 0.86) tie(a, P(i + 1, j));
    if (j < rows && r2 < 0.86) tie(a, P(i, j + 1));
    if (i < cols && j < rows && r3 < 0.3) tie(r3 < 0.15 ? a : P(i + 1, j), r3 < 0.15 ? P(i + 1, j + 1) : P(i, j + 1));
    const kr = 1.2 + q() * 0.8;
    if (a[0] - kr >= x && a[0] + kr <= x + w && a[1] - kr >= y && a[1] + kr <= y + h) knots += circ(a[0], a[1], kr);
  }
  const id = uid(p, 'ln');
  el('rect', { x, y, width: w, height: h, rx }, el('clipPath', { id }, grp));
  const net = g(grp, { 'clip-path': `url(#${id})`, 'data-fk-ground': '' });
  const fibre = mix(GROUND.zone, cellSet('lymph').cyt.core, 0.24);
  el('path', { d, fill: 'none', stroke: fibre, 'stroke-width': 0.85, 'stroke-linecap': 'round', 'data-fk-ground': '' }, net);
  el('path', { d: knots, fill: fibre, 'data-fk-ground': '' }, net);
  return { grp };
}

/**
 * lymphNodeIcon(p, { x, y, rx = 30, ry = 21, on = true, hilum = 0, dc = true, cells = 0, ports = [] })
 * The node as a place sign (a route map, a key, a cycle): the bean, small, in its capsule, with the T-cell zone as a
 * pale blue field, holding a resident dendritic cell (`dc`), a crowd of T cells (`cells`), or both. A sign of a crowd
 * and not a count: any number above 0 scatters four T cells of two sizes, 5 or more a fifth. `on: false` pales it
 * (another place is the subject). `ports`: the vessels that open into it, as lymphNode() takes them. Not ground: it is
 * a mark. → { grp, rim(deg), hilum, ports }
 */
export function lymphNodeIcon(p, { x, y, rx = 30, ry = 21, on = true, hilum = 0, dc = true, cells = 0, ports = [] } = {}) {
  const grp = g(p, { class: 'fk-lymph-icon' });
  const b = bean(x, y, rx, ry, { hilum, n: 72 }), emph = on ? 'context' : 'faint';
  const cap = quiet(COLLAGEN, on ? 1 : 0.4), capW = Math.max(1.2, Math.min(2.4, ry * 0.07)), outer = grown(b.pts, capW);
  const off = (c) => (on ? c : mix(c, PAPER, 0.5));
  const open = ports.length ? opened(b, { capW, sinW: 0, lw: 1.25, m: Math.min(rx, ry), ports }) : null, capFill = off(mix(cap.base, cap.deep, 0.3)), ink = inkAt(on ? 0.62 : 0.3);
  if (open) { el('path', { d: polyD(b.pts, true), fill: off(GROUND.sinus) }, grp); open.mouths.forEach((d, i) => el('path', { d, fill: groundAt(GROUND.lymph, emphOf(ports[i].emph ?? emph)) }, grp)); } else el('path', { d: polyD(outer, true), fill: capFill }, grp);
  el('path', { d: polyD(open ? open.inner : b.pts, true), fill: off(GROUND.cortex) }, grp);
  el('path', { d: polyD(b.pts.map(([px, py]) => [x + (px - x) * 0.8, y + (py - y) * 0.76]), true), fill: on ? GROUND.zone : paleZone() }, grp);
  if (open) { fadeLips(grp, open.lips, 'band', capFill, { class: 'fk-pen' }); fadeLips(grp, open.lips, 'pen', ink, { class: 'fk-pen' }); el('path', { d: open.band, fill: capFill }, grp); }
  el('path', open ? { d: open.pen, fill: ink, class: 'fk-pen' } : { d: penRing(outer, 1.25, 0.7, 1.4), fill: ink, 'fill-rule': 'evenodd', class: 'fk-pen' }, grp);
  if (dc) dendritic(grp, { x, y, r: Math.min(ry * 0.5, Math.max(9, Math.min(12, ry * 0.4))), seed: 7, emph });
  if (cells > 0) {
    // strung unevenly along the bean, no two level; with a dendritic cell, clear of it
    const t = tone('cd8', emph), R = Math.max(1.9, ry * 0.17), S = [[-0.54, 0.02, 1], [-0.24, 0.36, 0.74], [-0.1, -0.22, 1.08], [0.24, 0.12, 0.78], [0.44, -0.3, 0.94]];
    if (dc) { S[0] = [-0.55, -0.1, 1]; S[1] = [-0.36, 0.42, 0.74]; S[2] = [0.36, -0.42, 1]; S[3] = [0.14, 0.56, 0.78]; S[4] = [-0.24, -0.5, 0.9]; }
    let bodies = '', nuclei = '';
    for (const [u, v, q] of S.slice(0, cells >= 5 ? 5 : 4)) { const px = x + u * rx, py = y + v * ry; bodies += circ(px, py, R * q); nuclei += circ(px - R * q * 0.08, py + R * q * 0.06, R * q * 0.62); }
    el('path', { d: bodies, fill: t.lit, stroke: mix(t.line, t.ink, 0.5), 'stroke-width': fx(Math.max(0.6, Math.min(1, R * 0.2))) }, grp);
    el('path', { d: nuclei, fill: t.nuc }, grp);
  }
  return { grp, rim: b.rim, hilum: b.rim(hilum), ports: open ? open.ports : [] };
}

// ------------------------------------------------------------------ vessels along their length
/** a polyline's runs with the stretches between each [i0, i1] of `cuts` (indices into it) left out */
function runs(P, cuts) {
  if (!cuts.length) return [P];
  const out = [];
  let a = 0;
  for (const [i0, i1] of [...cuts].sort((u, v) => u[0] - v[0])) { if (i0 > a) out.push(P.slice(a, i0 + 1)); a = Math.max(a, i1); }
  if (a < P.length - 1) out.push(P.slice(a));
  return out.filter((r) => r.length > 1);
}
/**
 * vesselAlong(p, { c, w, kind: 'lymph' | 'blood', emph = 'context', valves = [], blind = false, rbc = [], red = min(8, 0.2 w), clear = [], gaps = [], flaps = [], seed = 3 })
 * A vessel seen along its length (cells.js vessel() is the cross-section), on a curve c from spline() (svg.js), w px
 * wide between the middles of its two walls:
 *   lymph  a thin-walled lymphatic: a straw lumen between walls one flat cell thick (their nuclei bulge into the
 *          lumen here and there), with the pen's line outside. `valves` (t, 0..1 along c): two leaflets, leaves of the
 *          wall's own tan 0.6 w long, that spring from the walls at t and lean downstream until their free edges all
 *          but meet, so they open with the flow and close against it. `blind`: it begins
 *          in the tissue as a closed, rounded end, the wall running round it without a break; the end lies within
 *          the curve (its crown on the curve's first point), so a blind vessel is no longer than an open one. `flaps` ([{ t, side }]):
 *          a junction in the wall where one cell's edge swings inward, the door fluid and cells enter by (w: how wide
 *          it stands open, else by the vessel's width).
 *   blood  a venule: a wall of endothelial cells, a band cut by the seams between them, each with a flat nucleus,
 *          inked on both faces; a pale rose lumen, and red cells at `rbc` (t), each seen from its own side (cells.js
 *          redMix()), clear of the walls and their nuclei, of radius `red`: give it where T cells are drawn too (a red
 *          cell is about 0.7 as wide as an activated T cell). In a vessel too narrow for them they are squeezed.
 *          `clear` ([[x, y, r]]): what else is in the stream or crossing its wall, a T cell with its receptor, say. A red
 *          cell within its own radius of one of these is moved across the stream or a little along it, or left out
 * `gaps` ([{ t, side: -1 | 1, w = 12 }]): the wall left open for w px at t on one side (1: left of the flow), where
 * a junction has opened for a cell to cross: the two cut ends thin to lips swung outward. `emph` moves the walls and lines; the lumen is ground (names may sit on
 * it) and pales only at 'faint'.
 * → { grp, at(t) → [x, y, deg] (c's at), paint: { lumen, wall, line, ink }, lumen, leaves, wall: its thickness in px, bore, c, w }
 *   bore: how far from the middle a cell may reach and stay clear of both walls and of the nuclei that stand in from them:
 *   the largest radius for cells a figure lays in the lumen itself
 *   lumen: the element of the vessel's inside; leaves: that of its valves and flaps, to show or hide them (null
 *   without any); c and w as given: a handle is all that tissue.js sprout() needs of the vessel it leaves
 */
export function vesselAlong(p, { c, w, kind = 'lymph', emph = 'context', valves = [], blind = false, rbc = [], red = Math.min(8, w * 0.2), clear = [], gaps = [], flaps = [], seed = 3 }) {
  const grp = g(p, { class: `fk-vessel-along fk-vessel-${kind}` });
  const e = emphOf(emph), ink = inkAt(emph), N = c.pts.length - 1;
  // +d: to the left of the flow
  const side = (d) => c.pts.map(([x, y, deg]) => polar(x, y, d, deg - 90));
  const blood = kind !== 'lymph';
  const tw = blood ? Math.max(2.6, Math.min(5, w * 0.24)) : lymphWall(w);
  const bore = w / 2 - (w < 14 ? tw / 2 + 0.6 : 1.5 + (blood ? tw * 0.42 + Math.max(1.3, tw * 0.36) : tw * 0.55 + Math.max(1.1, tw * 0.42)));
  const set = blood ? quiet(CELL.endothelium.cyt, e) : quiet(LYMPH, Math.max(e, 0.42));
  const paint = blood
    ? { lumen: groundAt(GROUND.blood, e), wall: set.base, line: innerInk(set, emph), ink }
    : { lumen: groundAt(GROUND.lymph, e), wall: mix(set.deep, set.core, 0.35), line: innerInk(set, emph), ink };
  // the lumen, to the middle of each wall. A blind start is closed by a round end, bulging back against the flow, that
  // lies within the curve's own length: its crown at the curve's first point, the walls beginning half a width on
  const k0 = blind ? Math.min(N - 2, Math.max(1, Math.ceil(w / 2 / (c.len / N)))) : 0;
  const [x0, y0, d0] = c.pts[k0];
  const capAt = (r) => Array.from({ length: 13 }, (_, i) => polar(x0, y0, r, d0 - 90 - i * 15));   // from the left wall round the back to the right
  const A = side(w / 2).slice(k0), B = side(-w / 2).slice(k0);
  let leaves = null;
  const lumen = el('path', ground({ d: polyD([...(blind ? capAt(w / 2) : []).reverse(), ...A, ...[...B].reverse()], true), fill: paint.lumen }), grp);
  // the walls: where each is open (a gap, a flap), as index ranges into the curve's points from k0 on
  const door = Math.max(9, Math.min(14, w * 0.26));
  const cutsOf = (sg) => [...gaps.map((q) => ({ w: 12, ...q })), ...flaps.map((q) => ({ w: door, ...q }))].filter((q) => (q.side ?? 1) === sg).map((q) => { const h = (q.w / 2 / c.len) * N, i = q.t * N; return [Math.max(0, Math.floor(i - h) - k0), Math.min(N, Math.ceil(i + h)) - k0]; }).filter(([, i1]) => i1 > 0);
  const walls = (d) => {
    const SL = side(d).slice(k0), SR = side(-d).slice(k0), L = runs(SL, cutsOf(1)), R = runs(SR, cutsOf(-1));
    if (!blind) return [...L, ...R];
    // one line: up the right wall to the start, round the end, down the left wall
    const cap = capAt(d).slice(1, -1).reverse(), l0 = L.length > 0 && L[0][0] === SL[0], r0 = R.length > 0 && R[0][0] === SR[0];
    return [[...(r0 ? [...R[0]].reverse() : []), ...cap, ...(l0 ? L[0] : [])], ...L.slice(l0 ? 1 : 0), ...R.slice(r0 ? 1 : 0)];
  };
  const lines = (list) => list.map((q) => polyD(q)).join('');
  // the two lips of each opened junction: the wall's cut ends thinned and swung outward, as a door's leaves beside it
  const lips = () => {
    let d = '';
    for (const q of gaps) {
      const sg = q.side ?? 1, h = (q.w ?? 12) / 2 / c.len, z = Math.min(tw * 1.9, 9);
      for (const e of [-1, 1]) {
        const i = Math.max(k0, Math.min(N, e < 0 ? Math.floor((q.t - h) * N) : Math.ceil((q.t + h) * N))), P = (back, out) => { const [x, y, deg] = c.at(i / N + (e * back) / c.len); return polar(x, y, sg * (w / 2 + out), deg - 90); };
        d += I.stroke(I.spline([P(z * 1.1, 0), P(z * 0.35, tw * 0.06), P(-z * 0.2, tw * 0.4), P(-z * 0.55, tw * 0.85)], false, 0.5), tw, tw * 0.24, null, 1);
      }
    }
    return d;
  };
  const drawLips = (lw) => { const d = lips(); el('path', { d, fill: paint.wall, stroke: mix(ink, paint.line, 0.35), 'stroke-width': lw, 'stroke-linejoin': 'round', class: 'fk-pen' }, grp); el('path', { d: lines(walls(w / 2)), fill: 'none', stroke: paint.wall, 'stroke-width': fx(tw - 1), 'stroke-linejoin': 'round' }, grp); };
  if (blood) {
    // the pen's line on the outer face: its copy in ink lies under the band, moved away from the light, so that the
    // line is thin where the wall faces the light and swells where it turns away; a hairline on the lumen's face
    const a = 1.1, t = 0.45;
    el('path', { d: lines(walls(w / 2 + tw / 2 - 0.2)), fill: 'none', stroke: ink, 'stroke-width': fx(2 * a), 'stroke-linejoin': 'round', transform: `translate(${fx(-I.LIGHT[0] * t)},${fx(-I.LIGHT[1] * t)})`, class: 'fk-pen' }, grp);
    el('path', { d: lines(walls(w / 2)), fill: 'none', stroke: paint.wall, 'stroke-width': fx(tw), 'stroke-linejoin': 'round' }, grp);
    el('path', { d: lines(walls(w / 2 - tw / 2)), fill: 'none', stroke: paint.line, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, grp);
    if (gaps.length) drawLips(1.1);
    // the cells of the wall, long and flat: an oblique seam where two overlap, a flat nucleus in each, bulging
    // into the lumen
    const cell = Math.max(36, w * 1.9), q = rng(seed * 13 + 1), nuc = quiet(CELL.endothelium.nuc, e);
    let seams = '', nuclei = '';
    for (const sg of [1, -1]) {
      const open = cutsOf(sg), shut = (i) => i <= k0 || open.some(([i0, i1]) => i - k0 >= i0 - 1 && i - k0 <= i1 + 1);
      let s = (sg > 0 ? 0.3 : 0.8) * cell + q() * 4;
      for (; s < c.len - 4; s += cell * (0.86 + q() * 0.28)) {
        const tt = s / c.len, [x, y, deg] = c.at(tt), i = Math.round(tt * N), lean = tw * 0.7;
        if (!shut(i)) {
          const [ax, ay] = polar(...polar(x, y, sg * (w / 2 - tw / 2), deg - 90), -lean, deg), [bx, by] = polar(...polar(x, y, sg * (w / 2 + tw / 2), deg - 90), lean, deg);
          seams += `M${fx(ax)},${fx(ay)}L${fx(bx)},${fx(by)}`;
        }
        const tn = (s + cell * 0.5) / c.len;
        if (tn < 0.985 && w >= 14 && !shut(Math.round(tn * N))) {
          const [nx, ny, nd] = c.at(tn), [ex, ey] = polar(nx, ny, sg * (w / 2 - tw * 0.42), nd - 90), nrx = Math.min(8, cell * 0.17), nry = Math.max(1.3, tw * 0.36);
          nuclei += oval(ex, ey, nrx, nry, nd);
        }
      }
    }
    if (seams) el('path', { d: seams, fill: 'none', stroke: paint.line, 'stroke-width': 0.8, 'stroke-linecap': 'round' }, grp);
    if (nuclei) el('path', { d: nuclei, fill: nuc.base, stroke: innerInk(nuc, emph), 'stroke-width': 0.6 }, grp);
    // each seen from its own side, a little off the middle of the stream, clear of the walls and of the nuclei that stand
    // in from them; in a vessel too narrow for it, squeezed and as large as the vessel takes
    const qr = rng(seed), seen = redMix(seed, { tight: red > bore }), laid = [];
    rbc.forEach((t2, i) => {
      const v = seen(i, c.at(t2)[2]), r = Math.min(red, bore / v.reach), room = Math.max(0, bore - r), off = Math.max(-room, Math.min(room, (qr() - 0.5) * w * 0.36));
      qr();
      const spot = ([k, d]) => { const [x, y, deg] = c.at(Math.max(0, Math.min(1, t2 + (k * r) / c.len))); return polar(x, y, d, deg + 90); };
      const off1 = (list, gap) => ([x, y]) => list.every(([u, w2, q]) => Math.hypot(x - u, y - w2) > q + r + gap), alone = off1(clear, r);
      let at = spot([0, off]);
      if (!alone(at)) { const apart = off1(laid, r * 0.4); at = [0, 1, -1, 2, -2, 3, -3].flatMap((k) => [off, -off, room, -room].map((d) => spot([k, d]))).find((q) => alone(q) && apart(q)); }
      if (!at) return;
      laid.push([...at, r]);
      redBloodCell(grp, { x: at[0], y: at[1], r, ...v, emph: emph === 'subject' ? 'context' : 'faint' });
    });
  } else {
    // what stands in from the wall is made of it: leaves of its own tan, laid under its band so that each springs from it
    const P = (s, d) => { const [x, y, deg] = c.at(s / c.len); return polar(x, y, d, deg - 90); };
    let leaf = '';
    // valves: two leaflets that lean downstream until their free edges all but meet
    for (const v of valves) {
      const s = v * c.len, L = w * 0.62, h = w / 2;
      for (const sg of [1, -1]) leaf += I.toD(I.spline([P(s - L * 0.16, sg * h), P(s + L * 0.3, sg * h * 0.62), P(s + L * 0.72, sg * h * 0.25), P(s + L, sg * h * 0.09), P(s + L * 0.86, sg * h * 0.34), P(s + L * 0.56, sg * h * 0.68), P(s + L * 0.34, sg * h)], true, 0.5), 1);
    }
    // flaps: the edge of one cell, the wall itself turned inward from the upstream lip of its opening
    for (const f of flaps) {
      const sg = f.side ?? 1, s = f.t * c.len - (f.w ?? door) / 2, fl = Math.min(16, w * 0.42), h = w / 2;
      leaf += I.stroke(I.spline([P(s - tw * 1.4, sg * h), P(s + fl * 0.12, sg * (h - fl * 0.05)), P(s + fl * 0.5, sg * (h - fl * 0.3)), P(s + fl * 0.84, sg * (h - fl * 0.66))], false, 0.5), tw, 1.4, null, 1);
    }
    if (leaf) leaves = el('path', { d: leaf, fill: mix(paint.wall, paint.lumen, 0.32), stroke: paint.line, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, grp);
    el('path', { d: lines(walls(w / 2)), fill: 'none', stroke: paint.wall, 'stroke-width': fx(tw), 'stroke-linejoin': 'round' }, grp);
    el('path', { d: lines(walls(w / 2 + tw / 2)), fill: 'none', stroke: ink, 'stroke-width': fx(e >= 0.999 ? 1.3 : 1.1), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'fk-pen' }, grp);
    if (gaps.length) drawLips(e >= 0.999 ? 1.1 : 0.9);
    // the flat cells' nuclei, here and there on the lumen's side
    if (w >= 14) {
      const q = rng(seed * 7 + 3), pitch = Math.max(40, w * 2.1);
      let d = '';
      for (const sg of [1, -1]) for (let s = (blind ? w * 0.7 : 0) + (sg > 0 ? 0.35 : 0.85) * pitch; s < c.len - 8; s += pitch * (0.85 + q() * 0.3)) {
        const [x, y, deg] = c.at(s / c.len), [ex, ey] = polar(x, y, sg * (w / 2 - tw * 0.55), deg - 90);
        d += oval(ex, ey, Math.min(5, w * 0.2), Math.max(1.1, tw * 0.42), deg);
      }
      if (d) el('path', { d, fill: mix(paint.wall, set.core, 0.55) }, grp);
    }
  }
  return { grp, at: c.at, paint, lumen, leaves, wall: tw, bore, c, w };
}
