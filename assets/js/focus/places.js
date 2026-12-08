// Focus kit · places at tissue scale: the lymph node seen whole (capsule), cut open (interior), and
// as a small sign on a route map; a lymph or blood vessel seen along its length. All fills are ground
// (`fk-ground`): names and cells may sit on them.
import { el, g, fx, D2R, circleD, polyD, polar, rng, uid } from './svg.js';
import { INK, tone, ramp, mix } from './tokens.js';
import { dot } from './glyphs.js';
import { dendritic, redBloodCell } from './cells.js';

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

/**
 * lymphNode(p, { cx, cy, rx, ry, hilum = 0, emph = 'context', lw = 2, core = [0.82, 0.8], follicles = [], fr = 0.2 })
 * The node at cell scale: a bean-shaped capsule in the lymph wash over a paler core (the T-cell zone),
 * with its hilum on the side `hilum` faces (0: right). `follicles` (screen degrees) adds B-cell
 * follicles, pale ochre discs of radius `fr` × the smaller radius just under the capsule; a disc that
 * would cross the capsule (`fr` above about 0.2) is cut off along it, pressed against the capsule from
 * inside. `emph`: 'subject' deepens the capsule line, 'faint' pales the wash. `core`: the core's size
 * as fractions of rx and ry (`null`: none).
 * → { grp, inside(x, y, m = 0), rim(deg) → [x, y], hilum: [x, y], follicles: [{ x, y, r }] }
 *   inside: the point is at least m px within the capsule's outline, the bean with its dent at the
 *   hilum (for placing a crowd). follicles: each disc's centre and full radius, cut or not.
 */
export function lymphNode(p, { cx, cy, rx, ry, hilum = 0, emph = 'context', lw = 2, core = [0.82, 0.8], follicles = [], fr = 0.2 } = {}) {
  const grp = g(p, { class: 'fk-lymph-node' });
  const R = ramp('lymph');
  const wash = emph === 'faint' ? mix(R.wash, INK.plate, 0.35) : R.wash;
  const b = bean(cx, cy, rx, ry, { hilum });
  el('path', { d: polyD(b.pts, true), fill: wash, stroke: tone('lymph', emph).line, 'stroke-width': lw, class: 'fk-ground' }, grp);
  if (core) {
    const inner = b.pts.map(([x, y]) => [cx + (x - cx) * core[0], cy + (y - cy) * core[1]]);
    el('path', { d: polyD(inner, true), fill: mix(wash, INK.paper, 0.45), stroke: 'none', class: 'fk-ground' }, grp);
  }
  const bt = tone('bCell', 'faint'), subj = emph === 'subject';
  // how far a point is from the capsule's outline
  const toRim = (x, y) => {
    let d = Infinity;
    for (let i = 1; i < b.pts.length; i++) {
      const [ax, ay] = b.pts[i - 1], ex = b.pts[i][0] - ax, ey = b.pts[i][1] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)));
      d = Math.min(d, Math.hypot(x - ax - t * ex, y - ay - t * ey));
    }
    return d;
  };
  // a follicle that would cross the capsule is cut off along it (clipped to the bean), and the capsule's
  // line is drawn again over the cut
  let cut = null;
  const fol = follicles.map((deg) => {
    const [x, y] = b.rim(deg), r = Math.min(rx, ry) * fr;
    const fx0 = cx + (x - cx) * 0.8, fy0 = cy + (y - cy) * 0.8;
    let into = grp;
    if (toRim(fx0, fy0) - r < lw / 2 + 0.5) {
      if (!cut) { const id = uid(p, 'ln'); el('path', { d: polyD(b.pts, true) }, el('clipPath', { id }, grp)); cut = g(grp, { 'clip-path': `url(#${id})` }); }
      into = cut;
    }
    el('path', { d: circleD(fx0, fy0, r), fill: mix(bt.wash, INK.paper, subj ? 0.1 : 0.45), stroke: mix(bt.line, INK.plate, subj ? 0.45 : 0.75), 'stroke-width': 1, class: 'fk-ground' }, into);
    return { x: fx0, y: fy0, r };
  });
  if (cut) el('path', { d: polyD(b.pts, true), fill: 'none', stroke: tone('lymph', emph).line, 'stroke-width': lw, class: 'fk-ground' }, grp);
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
  // toRim(x, y) >= m, stopping at the first stretch of outline nearer than m (a squared distance
  // decides; the exact one is taken only where the two could disagree)
  const clearOf = (x, y, m) => {
    const m2 = m * m * (1 + 1e-9);
    for (let i = 1; i < n; i++) {
      const ax = PX[i - 1], ay = PY[i - 1], ex = PX[i] - ax, ey = PY[i] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)));
      const dx = x - ax - t * ex, dy = y - ay - t * ey;
      if (dx * dx + dy * dy < m2 && Math.hypot(dx, dy) < m) return false;
    }
    return true;
  };
  // m px within the ellipse the bean is pressed from, and m px within the bean itself (its dent)
  const inside = (x, y, m = 0) => ((x - cx) / (rx - m)) ** 2 + ((y - cy) / (ry - m)) ** 2 < 1 && inBean(x, y) && (m <= 0 || clearOf(x, y, m));
  return { grp, inside, rim: b.rim, hilum: b.rim(hilum), follicles: fol };
}

/**
 * lymphNodeInterior(p, { x, y, w, h, rx, seed = 3 })
 * Inside the node, as the ground of a scene drawn in it: a rounded box of lymph wash with a fine
 * reticular network (the stromal mesh the cells crawl on). → { grp }
 */
export function lymphNodeInterior(p, { x, y, w, h, rx = 0, seed = 3 } = {}) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  const R = ramp('lymph');
  el('rect', { x, y, width: w, height: h, rx, fill: R.wash, 'data-fk-ground': '' }, grp);
  const q = rng(seed);
  const n = Math.round((w * h) / 5600);
  const pts = Array.from({ length: n }, () => [x + 12 + q() * (w - 24), y + 12 + q() * (h - 24)]);
  const net = g(grp, { opacity: 0.5, 'data-fk-ground': '' });
  let d = '';
  pts.forEach((a, i) => {
    const near = pts.map((c, j) => [Math.hypot(c[0] - a[0], c[1] - a[1]), j]).sort((u, v) => u[0] - v[0]).slice(1, 3);
    for (const [, j] of near) if (j > i) d += `M${fx(a[0])},${fx(a[1])}L${fx(pts[j][0])},${fx(pts[j][1])}`;
  });
  el('path', { d, fill: 'none', stroke: mix(R.mid, INK.plate, 0.4), 'stroke-width': 0.9, 'data-fk-ground': '' }, net);
  return { grp };
}

/**
 * lymphNodeIcon(p, { x, y, rx = 30, ry = 21, on = true, hilum = 0, dc = true, cells = 0 })
 * The node as a place sign (a route map, a key, a cycle): the capsule's bean, small, holding a resident
 * dendritic cell (`dc`) or `cells` T-cell dots (up to 3). `on: false` pales it (another place is the
 * subject). Not ground: it is a mark. → { grp, rim(deg), hilum }
 */
export function lymphNodeIcon(p, { x, y, rx = 30, ry = 21, on = true, hilum = 0, dc = true, cells = 0 } = {}) {
  const grp = g(p, { class: 'fk-lymph-icon' });
  const R = ramp('lymph');
  const b = bean(x, y, rx, ry, { hilum, n: 72 });
  el('path', { d: polyD(b.pts, true), fill: on ? R.wash : mix(R.wash, INK.plate, 0.55), stroke: mix(R.mid, INK.plate, on ? 0 : 0.5), 'stroke-width': 1.2 }, grp);
  if (dc) dendritic(grp, { x, y, r: ry * 0.36, arms: 3, seed: 4, emph: on ? 'context' : 'faint' });
  const t = tone('cd8', on ? 'context' : 'faint');
  for (const [u, v] of [[-0.35, -0.1], [0.05, 0.25], [-0.05, -0.32]].slice(0, cells)) dot(grp, x + u * rx, y + v * ry, Math.max(1.6, ry * 0.16), t);
  return { grp, rim: b.rim, hilum: b.rim(hilum) };
}

/**
 * vesselAlong(p, { c, w, kind: 'lymph' | 'blood', emph = 'context', valves = [], blind = false, rbc = [], seed = 3 })
 * A vessel seen along its length (cells.js vessel() is the cross-section), on a curve c from spline()
 * (svg.js), w px wide:
 *   lymph  a thin-walled lymphatic: a pale lymph lumen between walls of flat endothelial cells (their
 *          nuclei along the wall), valve leaflets pointing downstream at `valves` (t, 0..1 along c), and
 *          a blind, rounded start where it begins in the tissue (`blind`)
 *   blood  a venule: a thicker endothelial wall (a band and its line) and red blood cells in profile at
 *          `rbc` (t)
 * The lumen is ground (names may sit on it). → { grp, at(t) → [x, y, deg] } (c's at)
 */
export function vesselAlong(p, { c, w, kind = 'lymph', emph = 'context', valves = [], blind = false, rbc = [], seed = 3 }) {
  const grp = g(p, { class: `fk-vessel-along fk-vessel-${kind}` });
  const side = (d) => c.pts.map(([x, y, deg]) => polar(x, y, d, deg - 90));
  const L = side(-w / 2), R = side(w / 2);
  const en = tone('endothelium', emph === 'subject' ? 'context' : 'faint');
  if (kind === 'lymph') {
    const wash = mix(tone('lymph', emph).wash, INK.paper, 0.15);
    el('path', { d: polyD([...L, ...[...R].reverse()], true), fill: wash, stroke: 'none', class: 'fk-ground' }, grp);
    if (blind) {
      el('path', { d: `M${fx(L[0][0])},${fx(L[0][1])}A${fx(w / 2)},${fx(w / 2)} 0 0 0 ${fx(R[0][0])},${fx(R[0][1])}Z`, fill: wash, stroke: 'none', class: 'fk-ground' }, grp);
      el('path', { d: `M${fx(L[0][0])},${fx(L[0][1])}A${fx(w / 2)},${fx(w / 2)} 0 0 0 ${fx(R[0][0])},${fx(R[0][1])}`, fill: 'none', stroke: en.line, 'stroke-width': 2 }, grp);
    }
    for (const s of [L, R]) {
      el('path', { d: polyD(s), fill: 'none', stroke: en.line, 'stroke-width': 2 }, grp);
      for (let i = 5; i < s.length - 3; i += 10) {
        const [x, y] = s[i], deg = c.pts[i][2];
        el('ellipse', { cx: fx(x), cy: fx(y), rx: 5, ry: 1.7, transform: `rotate(${fx(deg)} ${fx(x)} ${fx(y)})`, fill: en.nuc || en.line, opacity: 0.75 }, grp);
      }
    }
    for (const v of valves) {
      const [x, y, deg] = c.at(v);
      for (const sg of [-1, 1]) {
        const [ax, ay] = polar(x, y, w / 2 - 1, deg + 90 * sg), [bx, by] = polar(x, y, 3, deg + 90 * sg);
        const [tx, ty] = polar(bx, by, Math.min(9, w * 0.34), deg);
        el('path', { d: `M${fx(ax)},${fx(ay)}Q${fx((ax + tx) / 2)},${fx((ay + ty) / 2)} ${fx(tx)},${fx(ty)}`, fill: 'none', stroke: en.line, 'stroke-width': 1.5 }, grp);
      }
    }
  } else {
    const b = tone('endothelium', emph);
    el('path', { d: polyD([...L, ...[...R].reverse()], true), fill: mix(tone('rbc', 'faint').wash, INK.paper, 0.35), stroke: 'none', class: 'fk-ground' }, grp);
    for (const s of [L, R]) {
      el('path', { d: polyD(s), fill: 'none', stroke: b.lit, 'stroke-width': 5 }, grp);
      el('path', { d: polyD(s), fill: 'none', stroke: b.line, 'stroke-width': 1.2 }, grp);
    }
    const q = rng(seed);
    for (const t of rbc) {
      const [x, y, deg] = c.at(t);
      const [ox, oy] = polar(0, 0, (q() - 0.5) * w * 0.36, deg + 90);
      redBloodCell(grp, { x: x + ox, y: y + oy, r: Math.min(8, w * 0.2), view: 'side', ang: deg + 90 + (q() - 0.5) * 50, emph: 'faint' });
    }
  }
  return { grp, at: c.at };
}
