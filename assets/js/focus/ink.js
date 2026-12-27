//# allFunctionsCalledOnLoad
// Focus kit · the pen: the geometry of the drawn line. Pure path data, no DOM (it runs in Node too).
// A "chain" is one subpath as absolute cubics: { p: [x, y], segs: [[c1x, c1y, c2x, c2y, x, y], ...], closed }.
//   parse(d) → chains (every path command, arcs included; memoized by d)      toD, chainsD → path data
//   spline, polar, ellipse      chains through points, from a radius function, an ellipse
//   halve, normals, offset, mapChain      the chain refined, its normals, moved along them, mapped point by point
//   offsetD, halfD      an outline moved along its normals, straight to path data
//   inset      whether a point lies at least so far inside a polygon, for a texture that asks thousands of times
//   ring      a closed outline as a filled line that is thin toward the light and swells away from it
//   stroke    an open stroke as a filled shape that tapers        reserve   a wash drawn back from the lit edge
//   hatch, stipple      pen texture inside polygons (large sizes and cut faces only: see README)
//   flat, polyBox, polyArea, inPoly, edgeDist, rayHit, rayCuts      polygons of a chain, for placing things on an outline
//   memo(key, make)     a cache for geometry that is asked for again (key it by shape, size and light)
// The kit imports it as a namespace (`import * as I from './ink.js'`; `F.I` from index.js): its fx, rng, polar and
// spline are the pen's own and differ from svg.js's.

/** unit vector toward the light, in page space (y down): upper left */
export const LIGHT = [-0.67, -0.742];

export const rng = (seed = 1) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TEN = [1, 1e1, 1e2, 1e3, 1e4, 1e5];
// coordinates repeat (a cell is drawn about its own origin), and writing a fraction is slow: each string is made once
const TAB_MAX = 40000, TAB = [0, 1, 2].map((p) => (p ? [new Array(TAB_MAX + 1), new Array(TAB_MAX + 1)] : null));
/** a number as path data writes it: at most p decimals, no trailing zeros */
export function fx(v, p = 1) {
  const n = Math.round(v * TEN[p]), k = n < 0 ? -n : n;
  if (k <= TAB_MAX && (p === 1 || p === 2)) { const T = TAB[p][n < 0 ? 1 : 0]; return T[k] ?? (T[k] = `${n / TEN[p]}`); }
  return `${n / TEN[p]}`;
}
const hyp = Math.hypot;
export const rad = (d) => (d * Math.PI) / 180;

// ---------------------------------------------------------------- parse
const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const CMD = /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g;
// an arc's arguments: its two flags are single digits and may stand unspaced ("a5 5 0 01 10 0" as "a5 5 0 0110 0")
function arcArgs(str) {
  const out = []; let i = 0; const n = str.length, num = /^-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i;
  while (i < n) {
    const c = str[i]; if (c === ' ' || c === ',' || c === '\n' || c === '\t') { i++; continue; }
    const k = out.length % 7;
    if (k === 3 || k === 4) { out.push(c === '1' ? 1 : 0); i++; continue; }
    const m = num.exec(str.slice(i)); if (!m) break; out.push(Number(m[0])); i += m[0].length;
  }
  return out;
}
/** an elliptical arc from (x0, y0) to (x, y) as cubic segments [[c1x, c1y, c2x, c2y, x, y], ...] (SVG's endpoint form) */
export function arcSegs(x0, y0, rx, ry, phi, large, sweep, x, y) {
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry || (x0 === x && y0 === y)) return rx && ry ? [] : [[x0 + (x - x0) / 3, y0 + (y - y0) / 3, x0 + (2 * (x - x0)) / 3, y0 + (2 * (y - y0)) / 3, x, y]];
  const cp = Math.cos(phi), sp = Math.sin(phi), dx = (x0 - x) / 2, dy = (y0 - y) / 2, x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry); if (lam > 1) { const q = Math.sqrt(lam); rx *= q; ry *= q; }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (den || 1e-12))), cxp = (co * rx * y1) / ry, cyp = (-co * ry * x1) / rx;
  const cx = cp * cxp - sp * cyp + (x0 + x) / 2, cy = sp * cxp + cp * cyp + (y0 + y) / 2;
  const ang = (ux, uy) => Math.atan2(uy, ux), a0 = ang((x1 - cxp) / rx, (y1 - cyp) / ry); let da = ang((-x1 - cxp) / rx, (-y1 - cyp) / ry) - a0;
  if (sweep && da < 0) da += 2 * Math.PI; else if (!sweep && da > 0) da -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-9)), step = da / n, t = (4 / 3) * Math.tan(step / 4), out = [];
  const pt = (a) => [cx + rx * Math.cos(a) * cp - ry * Math.sin(a) * sp, cy + rx * Math.cos(a) * sp + ry * Math.sin(a) * cp], dv = (a) => [-rx * Math.sin(a) * cp - ry * Math.cos(a) * sp, -rx * Math.sin(a) * sp + ry * Math.cos(a) * cp];
  for (let i = 0; i < n; i++) { const a = a0 + i * step, b = a + step, p = pt(a), q = i === n - 1 ? [x, y] : pt(b), d1 = dv(a), d2 = dv(b); out.push([p[0] + d1[0] * t, p[1] + d1[1] * t, q[0] - d2[0] * t, q[1] - d2[1] * t, q[0], q[1]]); }
  return out;
}
const parseCache = new Map();
const CACHE_MAX = 4000;   // a shape that morphs asks for new path data every frame: the caches are emptied when they fill
const cache = new Map();
/** make() once per key: for outlines, rings and hatching that are asked for again with the same shape, size and light */
export function memo(key, make) { let v = cache.get(key); if (v === undefined) { if (cache.size >= CACHE_MAX) cache.clear(); v = make(); cache.set(key, v); } return v; }
/** path data → chains */
export function parse(d) {
  if (parseCache.has(d)) return parseCache.get(d);
  const out = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = '', m;
  const open = () => { if (!cur) { cur = { p: [x, y], segs: [], closed: false }; out.push(cur); sx = x; sy = y; } };
  const seg = (a, b, c, d2, e, f) => { open(); cur.segs.push([a, b, c, d2, e, f]); px = c; py = d2; x = e; y = f; };
  const line = (nx, ny) => seg(x + (nx - x) / 3, y + (ny - y) / 3, x + (2 * (nx - x)) / 3, y + (2 * (ny - y)) / 3, nx, ny);
  CMD.lastIndex = 0;
  while ((m = CMD.exec(d))) {
    const c = m[1], C = c.toUpperCase(), rel = c !== C, a = (m[2].match(NUM) || []).map(Number);
    const ox = () => (rel ? x : 0), oy = () => (rel ? y : 0);
    if (C === 'M') { for (let i = 0; i + 1 < a.length; i += 2) { const nx = a[i] + ox(), ny = a[i + 1] + oy(); if (i === 0) { x = nx; y = ny; cur = null; open(); px = x; py = y; } else line(nx, ny); } }
    else if (C === 'L') for (let i = 0; i + 1 < a.length; i += 2) line(a[i] + ox(), a[i + 1] + oy());
    else if (C === 'H') for (const v of a) line(v + ox(), y);
    else if (C === 'V') for (const v of a) line(x, v + oy());
    else if (C === 'C') for (let i = 0; i + 5 < a.length; i += 6) { const X = ox(), Y = oy(); seg(a[i] + X, a[i + 1] + Y, a[i + 2] + X, a[i + 3] + Y, a[i + 4] + X, a[i + 5] + Y); }
    else if (C === 'S') for (let i = 0; i + 3 < a.length; i += 4) { const X = ox(), Y = oy(), smooth = 'CS'.includes(last) && cur && cur.segs.length; seg(smooth ? 2 * x - px : x, smooth ? 2 * y - py : y, a[i] + X, a[i + 1] + Y, a[i + 2] + X, a[i + 3] + Y); last = 'S'; }
    else if (C === 'Q') for (let i = 0; i + 3 < a.length; i += 4) { const X = ox(), Y = oy(), qx = a[i] + X, qy = a[i + 1] + Y, ex = a[i + 2] + X, ey = a[i + 3] + Y; seg(x + (2 * (qx - x)) / 3, y + (2 * (qy - y)) / 3, ex + (2 * (qx - ex)) / 3, ey + (2 * (qy - ey)) / 3, ex, ey); px = qx; py = qy; }
    else if (C === 'T') for (let i = 0; i + 1 < a.length; i += 2) { const qx = 'QT'.includes(last) ? 2 * x - px : x, qy = 'QT'.includes(last) ? 2 * y - py : y, ex = a[i] + ox(), ey = a[i + 1] + oy(); seg(x + (2 * (qx - x)) / 3, y + (2 * (qy - y)) / 3, ex + (2 * (qx - ex)) / 3, ey + (2 * (qy - ey)) / 3, ex, ey); px = qx; py = qy; last = 'T'; }
    else if (C === 'A') { const b = arcArgs(m[2]); for (let i = 0; i + 6 < b.length; i += 7) { const ex = b[i + 5] + ox(), ey = b[i + 6] + oy(); for (const g of arcSegs(x, y, b[i], b[i + 1], rad(b[i + 2]), b[i + 3], b[i + 4], ex, ey)) seg(...g); x = ex; y = ey; px = x; py = y; } }
    else if (C === 'Z') { if (cur) { if (hyp(x - sx, y - sy) > 1e-6) line(sx, sy); cur.closed = true; } x = sx; y = sy; cur = null; }
    last = C;
  }
  const res = out.filter((ch) => ch.segs.length);
  if (parseCache.size >= CACHE_MAX) parseCache.clear();
  parseCache.set(d, res);
  return res;
}

// ---------------------------------------------------------------- chains
/** chain → path data */
export function toD(ch, p = 1) {
  let s = `M${fx(ch.p[0], p)} ${fx(ch.p[1], p)}`;
  for (const g of ch.segs) s += `C${fx(g[0], p)} ${fx(g[1], p)} ${fx(g[2], p)} ${fx(g[3], p)} ${fx(g[4], p)} ${fx(g[5], p)}`;
  return s + (ch.closed ? 'Z' : '');
}
export const chainsD = (chs, p = 1) => chs.map((c) => toD(c, p)).join('');
/** the chain with every point and control point sent through fn([x, y]) → [x, y] (a stretch, a bend, a placement) */
export const mapChain = (ch, fn) => ({ p: fn(ch.p), segs: ch.segs.map((g) => { const a = fn([g[0], g[1]]), b = fn([g[2], g[3]]), c = fn([g[4], g[5]]); return [a[0], a[1], b[0], b[1], c[0], c[1]]; }), closed: ch.closed });

/** a smooth chain through points (Catmull-Rom, tension t: 0.5 is the usual curve, lower is tighter) */
export function spline(pts, closed = true, t = 0.5) {
  const n = pts.length, segs = [], m = closed ? n : n - 1, k = t / 3 * 2;
  for (let i = 0; i < m; i++) { const a = pts[i ? i - 1 : closed ? n - 1 : 0], b = pts[i], c = pts[i + 1 < n ? i + 1 : 0], d = pts[closed ? (i + 2) % n : i + 2 < n ? i + 2 : n - 1]; segs.push([b[0] + (c[0] - a[0]) * k / 2, b[1] + (c[1] - a[1]) * k / 2, c[0] - (d[0] - b[0]) * k / 2, c[1] - (d[1] - b[1]) * k / 2, c[0], c[1]]); }
  return { p: [pts[0][0], pts[0][1]], segs, closed };
}
/** a closed chain from a polar radius function r(theta), n points */
export function polar(cx, cy, rf, n = 24, t = 0.5) {
  const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = rf(a, i); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return spline(pts, true, t);
}
export function ellipse(cx, cy, rx, ry = rx, ang = 0, n = 8) {
  const c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; pts.push([cx + u * c - v * s, cy + u * s + v * c]); }
  return spline(pts, true, 0.5 * (n === 8 ? 1.045 : 1));
}
// Bernstein weights at i / n, once per n
const weights = [];
const weightsOf = (n) => { let W = weights[n]; if (!W) { W = weights[n] = new Float64Array(4 * n); for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; W[4 * i] = u * u * u; W[4 * i + 1] = 3 * u * u * t; W[4 * i + 2] = 3 * u * t * t; W[4 * i + 3] = t * t * t; } } return W; };
/** chain → polygon, n points a segment */
export function flat(ch, n = 6) {
  const pts = [], W = weightsOf(n); let px = ch.p[0], py = ch.p[1];
  for (const g of ch.segs) {
    for (let i = 0; i < 4 * n; i += 4) { const a = W[i], b = W[i + 1], c = W[i + 2], d = W[i + 3]; pts.push([a * px + b * g[0] + c * g[2] + d * g[4], a * py + b * g[1] + c * g[3] + d * g[5]]); }
    px = g[4]; py = g[5];
  }
  if (!ch.closed) pts.push([px, py]);
  return pts;
}
export const polyArea = (pts) => { let s = 0; for (let i = 0, n = pts.length; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export const polyBox = (pts) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of pts) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c, d]; };
export function inPoly(pts, x, y) { let c = false; for (let i = 0, n = pts.length, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
/** each segment cut in two: steadier offsets */
export function halve(ch) {
  const segs = []; let p0 = ch.p;
  for (const g of ch.segs) {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c1 = [g[0], g[1]], c2 = [g[2], g[3]], p3 = [g[4], g[5]];
    const a = m(p0, c1), b = m(c1, c2), c = m(c2, p3), d = m(a, b), e = m(b, c), f = m(d, e);
    segs.push([a[0], a[1], d[0], d[1], f[0], f[1]], [e[0], e[1], c[0], c[1], p3[0], p3[1]]); p0 = p3;
  }
  return { p: ch.p, segs, closed: ch.closed };
}
// What the outline functions below work from: a chain's segments and the unit normals at its joints, laid out flat and
// kept with the chain (chains are never changed in place): { n, S: 6 numbers a segment, N: 2 a joint (n + 1 of them), x, y, closed }
const flats = new WeakMap(), halves = new WeakMap();
function flatOf(ch) {
  let F = flats.get(ch); if (F) return F;
  const n = ch.segs.length, S = new Float64Array(n * 6);
  for (let i = 0, k = 0; i < n; i++) { const g = ch.segs[i]; for (let j = 0; j < 6; j++) S[k++] = g[j]; }
  F = { n, S, N: normalsOf(S, n, ch.p[0], ch.p[1], ch.closed), x: ch.p[0], y: ch.p[1], closed: ch.closed };
  flats.set(ch, F); return F;
}
/** flatOf(halve(ch)), without the chain between */
function halfOf(ch) {
  let F = halves.get(ch); if (F) return F;
  const m = ch.segs.length, S = new Float64Array(m * 12); let px = ch.p[0], py = ch.p[1], k = 0;
  for (const g of ch.segs) {
    const ax = (px + g[0]) / 2, ay = (py + g[1]) / 2, bx = (g[0] + g[2]) / 2, by = (g[1] + g[3]) / 2, cx = (g[2] + g[4]) / 2, cy = (g[3] + g[5]) / 2;
    const dx = (ax + bx) / 2, dy = (ay + by) / 2, ex = (bx + cx) / 2, ey = (by + cy) / 2;
    S[k++] = ax; S[k++] = ay; S[k++] = dx; S[k++] = dy; S[k++] = (dx + ex) / 2; S[k++] = (dy + ey) / 2;
    S[k++] = ex; S[k++] = ey; S[k++] = cx; S[k++] = cy; S[k++] = g[4]; S[k++] = g[5];
    px = g[4]; py = g[5];
  }
  F = { n: 2 * m, S, N: normalsOf(S, 2 * m, ch.p[0], ch.p[1], ch.closed), x: ch.p[0], y: ch.p[1], closed: ch.closed };
  halves.set(ch, F); return F;
}
// the first of three steps that is not of no length, as a unit vector, into O at k
function way(O, k, ax, ay, bx, by, cx, cy) {
  let l = Math.sqrt(ax * ax + ay * ay), x = 0, y = 0;
  if (l > 1e-9) { x = ax / l; y = ay / l; }
  if (!x && !y) { l = Math.sqrt(bx * bx + by * by); if (l > 1e-9) { x = bx / l; y = by / l; } }
  if (!x && !y) { l = Math.sqrt(cx * cx + cy * cy); if (l > 1e-9) { x = cx / l; y = cy / l; } }
  O[k] = x; O[k + 1] = y;
}
function normalsOf(S, n, x0, y0, closed) {
  const N = new Float64Array(2 * n + 2), W = new Float64Array(4 * n); let sign = 1;   // W: how each segment leaves its start and comes to its end
  if (!n) return N;
  if (closed) {   // which way round it runs: the area of the polygon through three points a segment
    const B = weightsOf(3); let s = 0, px = x0, py = y0, fx0 = 0, fy0 = 0, qx = 0, qy = 0;
    for (let i = 0; i < n; i++) {
      const g = 6 * i;
      for (let k = 0; k < 12; k += 4) {
        const u = B[k] * px + B[k + 1] * S[g] + B[k + 2] * S[g + 2] + B[k + 3] * S[g + 4], v = B[k] * py + B[k + 1] * S[g + 1] + B[k + 2] * S[g + 3] + B[k + 3] * S[g + 5];
        if (i || k) s += qx * v - u * qy; else { fx0 = u; fy0 = v; }
        qx = u; qy = v;
      }
      px = S[g + 4]; py = S[g + 5];
    }
    s += qx * fy0 - fx0 * qy; sign = s / 2 >= 0 ? 1 : -1;
  }
  for (let i = 0, px = x0, py = y0; i < n; i++) {
    const g = 6 * i, a = S[g], b = S[g + 1], c = S[g + 2], d = S[g + 3], x = S[g + 4], y = S[g + 5];
    way(W, 4 * i, a - px, b - py, c - px, d - py, x - px, y - py);
    way(W, 4 * i + 2, x - c, y - d, x - a, y - b, x - px, y - py);
    px = x; py = y;
  }
  for (let j = 0; j <= n; j++) {
    const a = closed ? 4 * ((j - 1 + n) % n) + 2 : j ? 4 * (j - 1) + 2 : 0, b = closed ? 4 * (j % n) : j < n ? 4 * j : 4 * (n - 1) + 2;
    const x = W[a] + W[b], y = W[a + 1] + W[b + 1], l = Math.sqrt(x * x + y * y); let tx = l > 1e-9 ? x / l : 0, ty = l > 1e-9 ? y / l : 0;
    if (!tx && !ty) { tx = W[b]; ty = W[b + 1]; }
    N[2 * j] = ty * sign; N[2 * j + 1] = -tx * sign;
  }
  return N;
}
/** outward unit normals at the joints of a chain (for an open chain: the left-hand side when sign is 1) */
export function normals(ch) { const { n, N } = flatOf(ch), out = []; for (let j = 0; j <= n; j++) out.push([N[2 * j], N[2 * j + 1]]); return out; }
// how far each joint moves: dist a number or dist(nx, ny, joint, joints)
function stepsOf(F, dist) {
  const { n, N } = F, d = new Float64Array(n + 1);
  if (typeof dist === 'function') for (let j = 0; j <= n; j++) d[j] = dist(N[2 * j], N[2 * j + 1], j, n); else d.fill(dist);
  if (F.closed) d[n] = d[0];
  return d;
}
/** the chain moved along its normals by dist(nx, ny, joint, joints), a number or a function */
export function offset(ch, dist) {
  const F = flatOf(ch), { n, S, N } = F, d = stepsOf(F, dist), segs = [];
  for (let i = 0; i < n; i++) { const g = 6 * i, j = 2 * i, da = d[i], db = d[i + 1]; segs.push([S[g] + N[j] * da, S[g + 1] + N[j + 1] * da, S[g + 2] + N[j + 2] * db, S[g + 3] + N[j + 3] * db, S[g + 4] + N[j + 2] * db, S[g + 5] + N[j + 3] * db]); }
  return { p: [F.x + N[0] * d[0], F.y + N[1] * d[0]], segs, closed: ch.closed };
}
/** toD(offset(ch, dist), p), without the chain between */
export const offsetD = (ch, dist, p = 1) => movedD(flatOf(ch), dist, p);
/** the same of halve(ch) */
export const halfD = (ch, dist, p = 1) => movedD(halfOf(ch), dist, p);
/** a flat chain's outline moved by dist, as path data; back: run from its end to its start, the first point joined by a line */
function movedD(F, dist, p, { open = false, back = false } = {}) {
  const { n, S, N } = F, d = stepsOf(F, dist);
  const x0 = fx(F.x + N[0] * d[0], p), y0 = fx(F.y + N[1] * d[0], p); let s = '';
  if (back) {
    const X = (i) => (i ? `${fx(S[6 * i - 2] + N[2 * i] * d[i], p)} ${fx(S[6 * i - 1] + N[2 * i + 1] * d[i], p)}` : `${x0} ${y0}`);
    s = `L${X(n)}`;
    for (let i = n - 1; i >= 0; i--) { const g = 6 * i, j = 2 * i, da = d[i], db = d[i + 1]; s += `C${fx(S[g + 2] + N[j + 2] * db, p)} ${fx(S[g + 3] + N[j + 3] * db, p)} ${fx(S[g] + N[j] * da, p)} ${fx(S[g + 1] + N[j + 1] * da, p)} ${X(i)}`; }
    return s;
  }
  s = `M${x0} ${y0}`;
  for (let i = 0; i < n; i++) { const g = 6 * i, j = 2 * i, da = d[i], db = d[i + 1], u = N[j + 2] * db, v = N[j + 3] * db; s += `C${fx(S[g] + N[j] * da, p)} ${fx(S[g + 1] + N[j + 1] * da, p)} ${fx(S[g + 2] + u, p)} ${fx(S[g + 3] + v, p)} ${fx(S[g + 4] + u, p)} ${fx(S[g + 5] + v, p)}`; }
  return F.closed && !open ? s + 'Z' : s;
}

// ---------------------------------------------------------------- the line
/** the light's direction in the frame of a group turned by rot degrees (and mirrored in x when flip) */
export function lightIn(rot = 0, flip = false) { const a = rad(-rot), c = Math.cos(a), s = Math.sin(a); const x = LIGHT[0] * c - LIGHT[1] * s, y = LIGHT[0] * s + LIGHT[1] * c; return [flip ? -x : x, y]; }
/** how wide the pen runs where the surface normal is (nx, ny): thin toward the light, full in its shadow */
export const swell = (w, L, lo = 0.42, hi = 1.5) => (nx, ny) => { const s = Math.max(0, -(nx * L[0] + ny * L[1])); return w * (lo + (hi - lo) * s * s * (3 - 2 * s)); };
/**
 * A closed outline as a filled ink line whose weight follows the light (fill it with evenodd).
 * w: nominal width; L: light in the local frame.
 */
export function ring(chs, w, L, p = 1, lo, hi) {
  const f = swell(w, L, lo, hi); let d = '';
  for (const c of chs) { const H = halfOf(c); d += movedD(H, (x, y) => f(x, y) / 2, p) + movedD(H, (x, y) => -f(x, y) / 2, p); }
  return d;
}
/** an open stroke as a filled shape: width w0 at the start to w1 at the end, swelling by the light as well when L is given */
export function stroke(ch0, w0, w1 = w0, L = null, p = 1) {
  const H = halfOf(ch0), f = L ? swell(1, L, 0.6, 1.35) : () => 1;
  return movedD(H, (x, y, j, n) => ((w0 + ((w1 - w0) * j) / n) / 2) * f(x, y), p, { open: true }) + movedD(H, (x, y, j, n) => (-(w0 + ((w1 - w0) * j) / n) / 2) * f(-x, -y), p, { back: true }) + 'Z';
}
/** the half tone of a form: a crescent inside each closed chain on its side away from the light L, `depth` deep at its fullest (path data, fill it evenodd) */
export function halfTone(chs, L, depth) {
  return chs.map((c) => { const H = halfOf(c); return movedD(H, -0.15, 2) + movedD(H, (x, y) => { const q = Math.max(0, -(x * L[0] + y * L[1])); return -depth * q * q - 0.15; }, 2); }).join('');
}
/** the wash: the outline drawn back from the light by up to g, so that a sliver of paper is left along the lit edge */
export function reserve(chs, g, L, p = 1) {
  let d = '';
  for (const c of chs) d += movedD(halfOf(c), (x, y) => { const s = Math.max(0, x * L[0] + y * L[1]); return -g * s * s; }, p);
  return d;
}

// ---------------------------------------------------------------- hatching
/**
 * Pen hatching inside polygons: strokes that start firm and lift off, as one path of slivers.
 * polys: [[x, y], ...][]; ang: degrees of the stroke direction; gap: spacing; w: stroke width;
 * trim: how much of each end may be pulled in; bow: sagitta as a fraction of length (sign: which way it bulges);
 * even: true for a cut face (straight, full, regular).
 */
export function hatch(polys, { ang = -42, gap = 3, w = 0.6, trim = 0.22, bow = 0.07, even = false, seed = 1, min = 2.2, p = 1, skip = 0, phase = null, wob = 0.36 } = {}) {
  const R = rng(seed), c = Math.cos(rad(ang)), s = Math.sin(rad(ang));
  const rot = polys.map((pl) => pl.map(([x, y]) => [x * c + y * s, -x * s + y * c]));
  let y0 = Infinity, y1 = -Infinity; for (const pl of rot) for (const q of pl) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  if (!isFinite(y0)) return '';
  let d = ''; const back = (u, v) => `${fx(u * c - v * s, p)} ${fx(u * s + v * c, p)}`;
  // phase: lines sit on a fixed lattice (so that two calls can interleave); otherwise the spacing wanders a little
  const start = phase == null ? y0 + gap * (even ? 0.5 : 0.35 + R() * 0.4) : Math.ceil((y0 - phase * gap) / gap) * gap + phase * gap;
  for (let y = start; y < y1; y += gap * (even || phase != null ? 1 : 1 - wob / 2 + R() * wob)) {
    const yy = phase != null && !even ? y + (R() - 0.5) * gap * 0.16 : y, xs = [];
    for (const pl of rot) for (let i = 0, n = pl.length, j = n - 1; i < n; j = i++) { const a = pl[i], b = pl[j]; if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      let a = xs[i], b = xs[i + 1]; const len = b - a; if (len < min) continue;
      if (!even) { if (skip && R() < skip) continue; a += len * trim * (0.3 + R() * 0.7); b -= len * trim * R() * 0.35; }
      const l = b - a; if (l < min) continue;
      const sag = even ? 0 : bow * l * (0.7 + R() * 0.6), mx = a + l * 0.62, hw = (w / 2) * (even ? 1 : 0.8 + R() * 0.45);
      if (even) d += `M${back(a, yy - hw)}L${back(b, yy - hw)}L${back(b, yy + hw)}L${back(a, yy + hw)}Z`;
      else d += `M${back(a, yy)}Q${back(mx, yy + sag * 2 - hw * 1.9)} ${back(b, yy)}Q${back(mx, yy + sag * 2 + hw * 1.9)} ${back(a, yy)}Z`;
    }
  }
  return d;
}

// ---------------------------------------------------------------- stipple
/**
 * Stipple: dots on a jittered grid, kept where keep(x, y, draw) (0..1, a probability) is above that dot's draw
 * (0..1), so that keep may give up early (return 0) where the draw is already too high.
 * Returns path data of zero-length subpaths: stroke it with round caps, the stroke width is the dot.
 */
export function stipple(box, gap, keep, { seed = 1, p = 1, jitter = 0.9 } = {}) {
  const R = rng(seed), [x0, y0, x1, y1] = box; let d = '', row = 0;
  for (let y = y0; y <= y1; y += gap * 0.866, row++) for (let x = x0 + (row % 2 ? gap / 2 : 0); x <= x1; x += gap) {
    const px = x + (R() - 0.5) * gap * jitter, py = y + (R() - 0.5) * gap * jitter, r = R();
    if (r < keep(px, py, r)) d += `M${fx(px, p)} ${fx(py, p)}h0`;
  }
  return d;
}
const sides = new WeakMap();
/** distance from (x, y) to a polygon's edge (positive inside) */
export function edgeDist(pts, x, y) {
  // each side as start, run and inverse squared length, laid out flat once per polygon: a texture asks thousands of times
  let E = sides.get(pts);
  if (!E) {
    const n = pts.length; sides.set(pts, E = new Float64Array(n * 5));
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[j], b = pts[i], vx = b[0] - a[0], vy = b[1] - a[1]; E.set([a[0], a[1], vx, vy, 1 / (vx * vx + vy * vy || 1e-9)], i * 5); }
  }
  let m = Infinity, inside = false;
  for (let k = 0, n = E.length; k < n; k += 5) {
    const px = x - E[k], py = y - E[k + 1], vx = E[k + 2], vy = E[k + 3];
    let t = (px * vx + py * vy) * E[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - vx * t, dy = py - vy * t, dd = dx * dx + dy * dy;
    if (dd < m) m = dd;
    if ((py < 0) !== (py < vy) && px < (py / vy) * vx) inside = !inside;
  }
  return inside ? Math.sqrt(m) : -Math.sqrt(m);
}
// inset()'s squares: a polygon's box in about 16 by 16, each with the distance at its middle once it has been asked for
const squares = new WeakMap();
/** edgeDist(pts, x, y) >= m: whether (x, y) lies at least m px inside a polygon (m negative: at most that far outside it) */
export function inset(pts, x, y, m) {
  let Z = squares.get(pts);
  if (!Z) { const b = polyBox(pts), c = Math.max(b[2] - b[0], b[3] - b[1], 1e-6) / 16; squares.set(pts, Z = { b, c, asked: 0, D: null }); }
  if (Z.asked < 24) { Z.asked++; return edgeDist(pts, x, y) >= m; }
  const D = Z.D || (Z.D = new Float64Array(289).fill(NaN)), i = Math.floor((x - Z.b[0]) / Z.c), j = Math.floor((y - Z.b[1]) / Z.c);
  if (i < 0 || j < 0 || i > 16 || j > 16) return m <= 0 && edgeDist(pts, x, y) >= m;
  let d = D[j * 17 + i]; if (d !== d) d = D[j * 17 + i] = edgeDist(pts, Z.b[0] + (i + 0.5) * Z.c, Z.b[1] + (j + 0.5) * Z.c);
  // (no point of a square is farther than half its diagonal from its middle, so its distance differs by no more)
  const h = Z.c * 0.70711;
  return d - h >= m || (d + h >= m && edgeDist(pts, x, y) >= m);
}
// A polygon's sides by the directions they are seen in from a point: a ray looks only at those that lie its way. Sorting
// them costs as much as a dozen rays that look at every side, so the first FEW rays from a point do that.
const BINS = 96, BIN = (Math.PI * 2) / BINS, FEW = 12, seen = new WeakMap();
/** the sides (each by its end's index) that a ray at angle a from (cx, cy) may cross, or null: any */
function sidesToward(pts, cx, cy, a) {
  let had = seen.get(pts);
  if (!had || had.cx !== cx || had.cy !== cy) seen.set(pts, had = { cx, cy, rays: 0, B: null });
  if (!had.B) {
    if (++had.rays <= FEW) return null;
    const B = had.B = Array.from({ length: BINS }, () => []), n = pts.length, A = new Float64Array(n);
    for (let i = 0; i < n; i++) A[i] = Math.atan2(pts[i][1] - cy, pts[i][0] - cx);
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a0 = A[j]; let da = A[i] - a0;
      da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2;
      if (Math.abs(da) > 3) { for (const b of B) b.push(i); continue; }   // (a side that passes by the point itself)
      for (let k = Math.floor((Math.min(a0, a0 + da) - 1e-6) / BIN), m = Math.floor((Math.max(a0, a0 + da) + 1e-6) / BIN); k <= m; k++) B[((k % BINS) + BINS) % BINS].push(i);
    }
  }
  return had.B[((Math.floor(a / BIN) % BINS) + BINS) % BINS];
}
/** every distance at which a ray from (cx, cy) at angle a (radians) crosses a polygon's outline, in no order */
export function rayCuts(pts, cx, cy, a) {
  const dx = Math.cos(a), dy = Math.sin(a), n = pts.length, out = [], list = sidesToward(pts, cx, cy, a);
  for (let k = 0, m = list ? list.length : n; k < m; k++) {
    const i = list ? list[k] : k, p = pts[i ? i - 1 : n - 1], q = pts[i], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const s = ((p[0] - cx) * ey - (p[1] - cy) * ex) / den, u = ((p[0] - cx) * dy - (p[1] - cy) * dx) / den;
    if (s > 0 && u >= 0 && u < 1) out.push(s);
  }
  return out;
}
/** where a ray from (cx, cy) at angle a (radians) leaves a polygon: { t, x, y, nx, ny }: its length, its end and the outward normal there */
export function rayHit(pts, cx, cy, a) {
  const dx = Math.cos(a), dy = Math.sin(a), n = pts.length, list = sidesToward(pts, cx, cy, a);
  let t = 0, at = -1;
  for (let k = 0, m = list ? list.length : n; k < m; k++) {
    const i = list ? list[k] : k, p = pts[i ? i - 1 : n - 1], q = pts[i], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const s = ((p[0] - cx) * ey - (p[1] - cy) * ex) / den, u = ((p[0] - cx) * dy - (p[1] - cy) * dx) / den;
    if (s > t && u >= 0 && u <= 1) { t = s; at = i; }
  }
  if (at < 0) return { t: 0, x: cx, y: cy, nx: dx, ny: dy };
  const p = pts[at ? at - 1 : n - 1], q = pts[at]; let nx = q[1] - p[1], ny = p[0] - q[0]; const l = hyp(nx, ny) || 1;
  if (nx * dx + ny * dy < 0) { nx = -nx; ny = -ny; }
  return { t, x: cx + dx * t, y: cy + dy * t, nx: nx / l, ny: ny / l };
}
