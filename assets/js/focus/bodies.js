//# allFunctionsCalledOnLoad
// Focus kit · bodies built from the cells' parts, in the same pen-and-wash hand:
//   shapedCell         a cell of a figure's own outline (a radius function, points or path data), with the kit's
//                      wash, shade, pen and nucleus, and a cell's return
//   liningCell         an epithelial cell seen side-on: a column standing on its foot, its free face on top
//   epithelium         a sheet of them on its basement membrane, whole or breached
//   basementMembrane   the membrane alone: a thin dense band with its anchoring fibrils, torn where it is breached
//   skinSection        skin cut across: cornified layer, living epidermis, basal row, basement membrane, dermis
//   dock               two cells of any kinds pressed along a contact, their receptor pairs closed in it
// Cells return what cells.js cells return: { grp, x, y, r, edge(deg, out), at, body, nucleus, outline(), poly() }.
import { g, D2R } from './svg.js';
import * as I from './ink.js';
import { PAPER, COLLAGEN, T, cellSet, quiet, inkAt, innerInk, mix, emphOf } from './tokens.js';
import { put } from './glyphs.js';
import { REACH } from './marks.js';
import { cellParts as C, fibroblast } from './cells.js';

const TAU = Math.PI * 2;
const { f1, f2, gauss, wrapA, circD, fromFn, ellFn, shapeOf, flatten, pressOf, faceOf, penOf, levelIn, bodyGeo, bodySvg, dots, dotPath, stipInk, nucleoliOf, nucGeo, nucSvg, tonesOf, place, finish, pinGroup, pinSpec, patternD, patternSvg, cloneOf } = C;
const mixSet = (a, b, k) => (k > 0 ? T(mix(a.base, b.base, k), mix(a.deep, b.deep, k), mix(a.core, b.core, k), mix(a.paper, b.paper, k)) : a);
const fade = (opacity) => (opacity != null && opacity < 1 ? { opacity } : {});

// ------------------------------------------------------------------ a cell of any outline
/**
 * shapedCell: a cell whose outline is the figure's own, drawn as the kit draws its cells (wash, one shade away from
 * the light, the pen's contour, a nucleus), with a cell's return and handles, so that a figure's own cell stands in
 * the same hand as the kit's beside it.
 *   shape    its outline about (x, y): a radius function (t in radians) => px | points [[u, v], ...] (a closed
 *            curve is drawn through them) | path data (one closed subpath)
 *   r        its nominal radius: sets the pen, the level of detail and the depth of the shade
 *   entity   whose tone (cellSet's names); hue, dL, hatch: a subclone's turn and pattern (cancerCell's)
 *   nucleus  false, or { at: [u, v] (shares of r, default the middle), r (share of r, default 0.4), rx, ry (px, for
 *            an oval), ang (deg, an oval's long axis), dent: { ang, depth } (a bean's hollow), style: 'fine' |
 *            'lymph' | 'coarse' | 'clock', nucleoli (count, default 1 from the middle level up), entity (another
 *            cell's nucleus tone) }
 *   flat, on, gap   with a radius function: pressed on a wall or on another cell, as tCell takes them
 *   tension  how tightly the curve follows points (0.5 smooth; lower keeps corners)
 * → the cell; at.nucleus is the nucleus's centre
 */
export function shapedCell(p, { x = 0, y = 0, r = 20, shape, entity = 'healthy', nucleus: nu = {}, hue = null, dL = null, hatch = null, clone = 0, flat = null, on = null, gap = 3, tension = 0.5, seed = 1, emph = 'subject', lw = null, level = null, opacity, cls = 'fk-shaped' } = {}) {
  const Cl = cloneOf(clone, hue, dL, hatch), T0 = tonesOf(p, entity, emph, 0, Cl.hue || Cl.dL ? Cl : null, r), lv = level || levelIn(p, r), P = penOf(r, lw), { cy, ink, e } = T0;
  const cn = nu && nu.entity ? tonesOf(p, nu.entity, emph).cn : T0.cn;
  let ch, contact = null;
  if (typeof shape === 'function') { const press = pressOf(on, x, y, r, gap), rf = flatten(shape, flat, press); ch = fromFn(rf, lv === 'S' ? 28 : 56); if (flat || press) contact = faceOf(shape, rf, press ? press.toward : (Array.isArray(flat) ? flat[0] : flat).ang * D2R); }
  else if (typeof shape === 'string') ch = I.parse(shape)[0];
  else ch = I.spline(shape, true, tension);
  const sh = shapeOf(ch, r), G = bodyGeo(sh, lv);
  const nuclei = [], at = { nucleus: [x, y], pins: [] };
  let pre = '', npts = null;
  if (nu) {
    const [u, v] = nu.at || [0, 0], nr = nu.rx ? (nu.rx + (nu.ry || nu.rx)) / 2 : r * (nu.r ?? 0.4), na = (nu.ang || 0) * D2R, dent = nu.dent || null, style = nu.style || 'fine';
    const base = nu.rx ? ellFn(nu.rx, nu.ry || nu.rx, na) : () => nr, ph = seed * 1.3;
    const nrf = (t) => base(t) * (1 + 0.035 * Math.sin(3 * t + ph) + 0.025 * Math.sin(2 * t + ph * 2) - (dent ? (dent.depth ?? 0.3) * gauss(wrapA(t - dent.ang * D2R), 0.5) : 0));
    const count = nu.nucleoli ?? (lv === 'S' ? 0 : 1), NG = nucGeo(nrf, nr, { lv: lv === 'L' && nr < 50 ? 'M' : lv, style, seed: seed + 2, n: 14, nucleoli: count ? nucleoliOf(seed, count, 0.12) : [] });
    nuclei.push({ x: u * r, y: v * r, R0: nr, c: cn, svg: nucSvg(NG, cn, ink, e, p, { cyt: cy }) });
    at.nucleus = [x + u * r, y + v * r];
    npts = I.flat(fromFn(nrf, 14, 0.5, u * r, v * r), 3);
  }
  if (lv === 'L') pre += dotPath(dots(I.flat(sh.ch, 2), r, 6.4, { not: npts ? [npts] : [], seed, chance: 0.6 }), stipInk(cy), 1.2, 0.5);
  if (Cl.hatch) pre += patternSvg(patternD(Cl.hatch, sh.pts, r, npts ? [npts] : []), cy, ink);
  const grp = place(p, cls, opacity, x, y, { body: bodySvg(G, cy, ink, P, lv, { node: p, pre }), nuclei });
  const cell = finish(grp, x, y, r, sh, P, ink, at, nuclei, cn, { pins: null, face: contact ? contact.face.map(([fx, fy]) => [x + fx, y + fy]) : null, faceDist: contact ? contact.dist : null });
  cell.body.tone = cy; cell.body.level = lv;
  return cell;
}

// ------------------------------------------------------------------ a lining, seen side-on
/**
 * liningCell: one cell of a lining (an epithelium cut across), seen side-on: a column standing on its foot, wall to
 * wall with its neighbours, its free face a low dome on top, an upright oval nucleus in its lower half. From 40 px tall
 * it is drawn as the other cells are from radius 36: a lit body shaded along its far wall, the nucleus with its chromatin
 * and one nucleolus off the middle, its walls bowed a little (by where they stand, so that the two cells that share a wall
 * bend it alike) and its dome fuller to one side; from 60 px, stippled.
 *   x, w     its foot's middle and width (or x0, x1: its two walls at the foot); top, bot: its free face and its foot
 *   lean     [l, r] px: how far each wall's top is pushed sideways (a wall pressed over by a neighbour)
 *   dome     px the free face bows up (default 0.1 w); bulge: px the walls bow outward on the way up (a cell
 *            grown past its place; 0 in a sheet, where neighbours press back)
 *   entity   'healthy' (default) | 'epithelium' | 'cancer' | ...; toward { entity, body, nucleus }: its tone mixed
 *            toward another cell's (body and nucleus 0..1), for a cell on its way to cancer: { entity: 'cancer',
 *            body: 0, nucleus: 1 } is a lining cell whose nucleus alone has changed
 *   nucleus  { at: [u, v] (across the cell, and down from the free face, as shares: default [0.5, 0.62]), rx, ry (px),
 *            k (a scale, for an enlarged nucleus) }, or false
 *   brush    true: a brush border of microvilli on the free face (from 30 px tall)
 * → the cell, with face(t, out) → [x, y, normalDeg] (a point on the free face, t from 0 at its left end to 1), and
 *   at: { nucleus, foot: [x, y], apex: [x, y], walls: [x0, x1] }
 */
export function liningCell(p, { x = null, w = 18, top = 0, bot = 34, x0 = null, x1 = null, lean = [0, 0], dome = null, bulge = 0, entity = 'healthy', toward = null, nucleus: nu = {}, brush = false, seed = 1, emph = 'context', lw = null, level = null, opacity } = {}) {
  if (x0 == null) { x0 = x - w / 2; x1 = x + w / 2; }
  w = x1 - x0;
  const H = bot - top, xm = (x0 + x1) / 2, ym = (top + bot) / 2, r = Math.min(w, H) / 2, R = I.rng(seed * 17 + 3);
  let T0 = tonesOf(p, entity, emph);
  if (toward) { const o = tonesOf(p, toward.entity || 'cancer', emph); T0 = { ...T0, cy: mixSet(T0.cy, o.cy, toward.body ?? 0), cn: mixSet(T0.cn, o.cn, toward.nucleus ?? 1) }; }
  const { cy, cn, ink, e } = T0, lv0 = level || levelIn(p, Math.max(r, H / 3)), lv = lv0 === 'S' && !level && H >= 40 ? 'M' : lv0, P = penOf(Math.max(r, H / 3), lw), fine = lv !== 'S';
  const dm = dome ?? w * 0.1, rr = Math.min(w * 0.3, H * 0.2, 6), [ll, lr] = lean, wob = (R() - 0.5) * w * (fine ? 0.22 : 0.05), tip = fine ? (R() - 0.5) * dm * 0.9 : 0;
  // a wall's own bow, by where it stands: none at the foot and at the free face, most between them
  const bow = (wx, yy) => { if (!fine) return 0; const u = (bot - yy) / H; return Math.min(w, 34) * (0.05 * Math.sin(wx * 0.83 + 1.7) * Math.sin(Math.PI * u) + 0.03 * Math.sin(wx * 1.37) * Math.sin(TAU * u)); };
  const xl = (yy) => x0 + (ll * (bot - yy)) / H + bow(x0, yy), xr = (yy) => x1 + (lr * (bot - yy)) / H + bow(x1, yy);
  // about the cell's middle: up the left wall, over the free face, down the right wall, along the foot
  const yq = top + H * 0.42, yl = bot - H * 0.12, up = fine ? [yl, bot - H * 0.36, yq] : [yl, yq], crown = top - dm, mid = (xl(top) + xr(top)) / 2;
  const wallL = (yy) => (yy === yl && !fine ? x0 + (xl(yy) - x0) * 0.5 : xl(yy)) - (yy === yq ? bulge : 0) + (yy === yq && !fine ? wob : 0), wallR = (yy) => (yy === yl && !fine ? x1 + (xr(yy) - x1) * 0.5 : xr(yy)) + (yy === yq ? bulge : 0) + (yy === yq && !fine ? wob : 0);
  const pts = [[x0, bot], ...up.map((yy) => [wallL(yy), yy]), [xl(top + rr * 1.5) - bulge * 0.4, top + rr * 1.5], [xl(top) + rr * 0.3, top + rr * 0.28],
    [xl(top) + rr * 1.2, top - dm * 0.3 - tip], [mid + wob, crown], [xr(top) - rr * 1.2, top - dm * 0.3 + tip],
    [xr(top) - rr * 0.3, top + rr * 0.28], [xr(top + rr * 1.5) + bulge * 0.4, top + rr * 1.5], ...up.map((yy) => [wallR(yy), yy]).reverse(), [x1, bot]].map(([px, py]) => [px - xm, py - ym]);
  const sh = shapeOf(I.spline(pts, true, 0.42), r), G = bodyGeo(sh, lv, { k: 0.26 });
  const nuclei = [], at = { nucleus: [xm, ym], foot: [xm, bot], apex: [(xl(top) + xr(top)) / 2 + wob, top - dm], walls: [x0, x1], pins: [] };
  let pre = '';
  if (nu) {
    const [u, v] = nu.at || [0.5, 0.62], ny = top + H * v, nx = xl(ny) + (xr(ny) - xl(ny)) * u, k = nu.k ?? 1, rx = (nu.rx ?? Math.min(w * 0.27, H * 0.2)) * k, ry = (nu.ry ?? Math.min(H * 0.2, w * 0.4)) * k;
    const tilt = Math.atan2(ll + lr, 2 * H) + Math.PI / 2, ph = R() * 6, nrf = (t) => ellFn(ry, rx, tilt)(t) * (1 + 0.04 * Math.sin(3 * t + ph)), nr = (rx + ry) / 2;
    const NG = nucGeo(nrf, nr, { lv: lv === 'L' && nr < 50 ? 'M' : lv, style: 'fine', seed: seed + 2, n: 12, nucleoli: lv === 'S' ? [] : nucleoliOf(seed + 3, 1, 0.14) });
    if (fine && H >= 60) pre += dotPath(dots(I.flat(sh.ch, 3), Math.max(r, H / 2), 6, { not: [I.flat(fromFn(nrf, 12, 0.5, nx - xm, ny - ym), 3)], seed, chance: 0.62 }), stipInk(cy), 1.15, e < 1 ? 0.35 : 0.5);
    nuclei.push({ x: nx - xm, y: ny - ym, R0: nr, c: cn, svg: nucSvg(NG, cn, ink, e, p, { cyt: cy }) });
    at.nucleus = [nx, ny];
  }
  let fringe = '';
  if (brush && H >= 30) { let bd = ''; const n = Math.max(4, Math.round(w / 3.6)), bl = Math.max(1.8, Math.min(4, H * 0.05)); for (let i = 1; i < n; i++) { const t = i / n, bx = xl(top) + rr + (xr(top) - xl(top) - 2 * rr) * t, by = top - dm * (1 - Math.pow(2 * t - 1, 2)); bd += `M${f1(bx - xm)} ${f1(by - ym)}v${f1(-bl)}`; } fringe = `<path class="fk-pen fk-b-tex" d="${bd}" fill="none" stroke="${ink}" stroke-width="0.6" stroke-linecap="round"/>`; }
  const grp = place(p, 'fk-lining', opacity, xm, ym, { body: fringe + bodySvg(G, cy, ink, P, lv, { node: p, pre }), nuclei });
  const cell = finish(grp, xm, ym, r, sh, P, ink, at, nuclei, cn, { pins: null });
  cell.body.tone = cy; cell.body.level = lv;
  /** a point on the free face: t from 0 at its left end to 1 at its right, pushed out px along the normal */
  cell.face = (t, out = 0) => {
    const a = [xl(top) + rr, top - dm * 0.2], b = [xr(top) - rr, top - dm * 0.2], m = [(a[0] + b[0]) / 2 + wob, top - dm * 1.2], u = 1 - t;
    const fx = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], fy = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1], tx = 2 * u * (m[0] - a[0]) + 2 * t * (b[0] - m[0]), ty = 2 * u * (m[1] - a[1]) + 2 * t * (b[1] - m[1]), l = Math.hypot(tx, ty) || 1;
    return [fx + (ty / l) * out, fy - (tx / l) * out, Math.atan2(-tx / l, ty / l) / D2R];
  };
  return cell;
}

/**
 * basementMembrane: the thin dense sheet a lining stands on, seen edge-on: a band with a firm upper line and fine
 * anchoring fibrils hanging from it into the tissue below. Where it is breached it is missing, its torn ends frayed
 * and bent down into the gap (invading cells digest it and push through).
 *   x0, x1, y   its run and its upper face; or pts [[x, y], ...], a path it follows; th: its thickness
 *   gaps        [[xa, xb], ...] (positions along x, or along the path's length with pts): the breaches
 *   fibrils     false to leave out the anchoring fibrils
 * → { grp, th, at: { gaps: [[[x, y], [x, y]], ...] (each breach's two torn ends) } }
 */
export function basementMembrane(p, { x0 = 0, x1 = 100, y = 0, pts = null, th = 4.5, gaps = [], fibrils = true, seed = 1, emph = 'context', opacity } = {}) {
  const e = emphOf(emph), c = quiet(COLLAGEN, Math.min(1, e + 0.25)), ink = inkAt(e), R = I.rng(seed * 7 + 5);
  // the centre line as points with a running length
  const nL = Math.max(2, Math.ceil((x1 - x0) / 8) + 1), line = pts ? pts.map((q) => [...q]) : Array.from({ length: nL }, (_, i) => [x0 + ((x1 - x0) * i) / (nL - 1), y]);
  const len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = len[len.length - 1], s0 = pts ? 0 : x0;
  const at = (s) => { const d = Math.max(0, Math.min(total, s - s0)); let i = 1; while (i < line.length - 1 && len[i] < d) i++; const u = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const cuts = gaps.map(([a, b]) => [Math.max(s0, a), Math.min(s0 + total, b)]).filter(([a, b]) => b > a).sort((u, v) => u[0] - v[0]);
  const runs = []; let from = s0;
  for (const [a, b] of cuts) { if (a - from > 1) runs.push([from, a, from > s0, true]); from = b; }
  if (s0 + total - from > 1) runs.push([from, s0 + total, from > s0, false]);
  let band = '', top = '', hair = '', fray = '';
  const ends = [];
  for (const [a, b, tornA, tornB] of runs) {
    const n = Math.max(2, Math.ceil((b - a) / 7)), up = [], lo = [];
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n, [px, py, tx, ty] = at(s);
      // a torn end sags into the breach and thins
      const ea = tornA ? Math.max(0, 1 - (s - a) / (th * 2.4)) : 0, eb = tornB ? Math.max(0, 1 - (b - s) / (th * 2.4)) : 0, sag = (ea * ea + eb * eb) * th * 1.5, k = 1 - 0.55 * Math.max(ea, eb);
      up.push([px - ty * sag, py + tx * sag]); lo.push([px - ty * (sag + th * k), py + tx * (sag + th * k)]);
    }
    band += 'M' + [...up, ...lo.reverse()].map(([px, py]) => `${f1(px)} ${f1(py)}`).join('L') + 'Z';
    top += 'M' + up.map(([px, py]) => `${f1(px)} ${f1(py)}`).join('L');
    // (u along the membrane, v down from it) at a place, as an offset on the page
    const rel = (tx, ty, u, v) => `${f1(tx * u - ty * v)} ${f1(ty * u + tx * v)}`;
    if (fibrils) for (let s = a + 3 + R() * 4; s < b - 2; s += 5 + R() * 5) { const [px, py, tx, ty] = at(s), hl = th * (0.7 + R() * 0.9); hair += `M${f1(px - ty * th)} ${f1(py + tx * th)}q${rel(tx, ty, (R() - 0.5) * 2, hl * 0.5)} ${rel(tx, ty, (R() - 0.5) * 3, hl)}`; }
    for (const [torn, s, dir] of [[tornA, a, -1], [tornB, b, 1]]) if (torn) { const [px, py, tx, ty] = at(s), ex = px - ty * th * 1.5, ey = py + tx * th * 1.5; ends.push([ex, ey]); for (let j = 0; j < 3; j++) fray += `M${f1(ex - ty * th * 0.2 * j)} ${f1(ey + tx * th * 0.2 * j)}q${rel(tx, ty, dir * th * 0.6, th * (0.5 + j * 0.3))} ${rel(tx, ty, dir * th * (0.5 + R() * 0.9), th * (1.1 + j * 0.5 + R() * 0.5))}`; }
  }
  const fillC = mix(c.deep, c.core, 0.25), lineC = mix(ink, c.core, 0.35);
  let s = `<path class="fk-bm-band" d="${band}" fill="${fillC}"/><path class="fk-bm-line" d="${top}" fill="none" stroke="${lineC}" stroke-width="${f2(Math.max(0.8, th * 0.22))}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (hair) s += `<path class="fk-bm-fibrils" d="${hair}" fill="none" stroke="${mix(c.core, c.deep, 0.5)}" stroke-width="0.6" stroke-linecap="round" opacity="0.8"/>`;
  if (fray) s += `<path class="fk-bm-fray" d="${fray}" fill="none" stroke="${mix(c.core, ink, 0.2)}" stroke-width="0.8" stroke-linecap="round"/>`;
  const pairs = []; for (let i = 0; i + 1 < ends.length; i += 2) pairs.push([ends[i], ends[i + 1]]);
  return { grp: put(p, s, { ...fade(opacity), class: 'fk-basement' }), th, at: { gaps: cuts.map(([a, b]) => [at(a).slice(0, 2), at(b).slice(0, 2)]), ends: pairs } };
}

/**
 * epithelium: a sheet of lining cells seen side-on, standing wall to wall on their basement membrane.
 *   x0, x1   the sheet's run; y: the membrane's upper face (the cells' feet); h: the cells' height; w: about how
 *            wide each is (they differ a little, and share their walls)
 *   breach   [[xa, xb], ...]: where the membrane is breached. The cells that stood over a breach are left out (the
 *            figure sets what pushes through there), unless keep is true
 *   th       the membrane's thickness; false for none
 *   cells    (i, { x, w }) => options for cell i over the sheet's own (entity, toward, nucleus, emph, bulge, h),
 *            or null to leave it out: a changed cell among normal ones
 *   brush    a brush border on every free face
 * → { grp, cells: [liningCell | null], membrane (basementMembrane's return, or null), top, y,
 *     at: { feet: [[x, y]], tops: [[x, y]] (each cell's apex), breach: [[xa, xb]] }, face(x) → [x, y, normalDeg] }
 */
export function epithelium(p, { x0 = 0, x1 = 200, y = 0, h = 34, w = 18, th = null, breach = [], keep = false, cells: each = null, entity = 'healthy', brush = false, seed = 1, emph = 'context', opacity } = {}) {
  const grp = g(p, { ...fade(opacity), class: 'fk-epithelium' }), R = I.rng(seed * 13 + 7), n = Math.max(1, Math.round((x1 - x0) / w));
  const ws = Array.from({ length: n }, () => 0.86 + R() * 0.28), tot = ws.reduce((a, b) => a + b, 0), xs = [x0];
  for (let i = 0; i < n; i++) xs.push(xs[i] + ((x1 - x0) * ws[i]) / tot);
  // every wall leans a little, and both cells that share it follow
  const leans = xs.map((_, i) => (i === 0 || i === n ? 0 : (R() - 0.5) * w * 0.28)), hs = ws.map(() => h * (0.95 + R() * 0.1));
  const mt = th === false ? 0 : th ?? Math.max(3, h * 0.13);
  const membrane = mt ? basementMembrane(grp, { x0: x0 - 2, x1: x1 + 2, y, th: mt, gaps: breach, seed, emph }) : null;
  const out = [], feet = [], tops = [];
  for (let i = 0; i < n; i++) {
    const xm = (xs[i] + xs[i + 1]) / 2, over = !keep && breach.some(([a, b]) => xm > a && xm < b), own = each ? each(i, { x: xm, w: xs[i + 1] - xs[i] }) : {};
    if (over || own === null) { out.push(null); continue; }
    const { h: oh, ...rest } = own || {}, c = liningCell(grp, { x0: xs[i], x1: xs[i + 1], top: y - (oh ?? hs[i]), bot: y, lean: [leans[i], leans[i + 1]], entity, brush, seed: seed * 31 + i, emph, ...rest });
    out.push(c); feet.push(c.at.foot); tops.push(c.at.apex);
  }
  const face = (px) => { const i = Math.max(0, Math.min(n - 1, xs.findIndex((v, j) => j < n && px >= v && px <= xs[j + 1]))), c = out[i < 0 ? 0 : i]; return c ? c.face((px - xs[i]) / (xs[i + 1] - xs[i])) : [px, y - h, -90]; };
  return { grp, cells: out, membrane, y, top: y - h, at: { feet, tops, breach }, face };
}

// ------------------------------------------------------------------ skin, cut across
/**
 * skinSection: skin cut across, the surface on top: the cornified layer (dead, flattened cells, flaking at the
 * surface), the living epidermis (cells that flatten as they rise), the basal row (tall cells standing on the
 * basement membrane, which rises and falls in ridges), and under it the dermis with its collagen.
 * It is ground: names and cells may lie on it.
 *   x0, x1   its run; y: the surface; th: the epidermis's thickness (cornified layer included)
 *   corn     the cornified layer's share of th (default 0.17); cell: about how wide a living cell is (px)
 *   rete     { amp, period }: how far and how often the junction with the dermis rises and falls
 *   dermis   how deep the dermis is drawn (px; 0 for none); fibroblasts: how many to set in it
 *   surface  (x) => px: the surface raised (negative) or lowered at x, for swollen or wounded skin; the layers follow
 * → { grp, corneum, living, basal, membrane, dermis (its layers' groups, to name or fade), yS(x), yC(x), yB(x), yJ(x)
 *     (the surface, the cornified layer's lower face, the basal row's upper face, the junction),
 *     at: { cells: [[x, y]] (the living cells' nuclei), basal: [[x, y]] (the basal cells') } }
 */
export function skinSection(p, { x0 = 0, x1 = 300, y = 0, th = 54, corn = 0.17, cell = 16, rete = {}, dermis: deep = 60, fibroblasts: nFib = 2, surface = null, seed = 1, emph = 'context', opacity } = {}) {
  const e = emphOf(emph), S = cellSet('healthy'), cy = quiet(S.cyt, e), cn = quiet(S.nuc, e), ink = inkAt(e), col = quiet(COLLAGEN, e), R = I.rng(seed * 19 + 3);
  const amp = rete.amp ?? th * 0.09, per = rete.period ?? th * 2.3, ph = R() * 6;
  const yS = (x) => y + (surface ? surface(x) : 0), yJ = (x) => yS(x) + th + amp * (Math.sin((x / per) * TAU + ph) + 0.35 * Math.sin((x / per) * TAU * 2.3 + ph * 2));
  const yC = (x) => yS(x) + th * corn, yB = (x) => yJ(x) - Math.max(6, th * 0.2);
  const xs = []; for (let x = x0; x < x1; x += 6) xs.push(x); xs.push(x1);
  const along = (f) => xs.map((x) => `${f1(x)} ${f1(f(x))}`).join('L'), back = (f) => xs.slice().reverse().map((x) => `${f1(x)} ${f1(f(x))}`).join('L');
  const band = (fa, fb) => `M${along(fa)}L${back(fb)}Z`;
  const grp = g(p, { ...fade(opacity), class: 'fk-skin fk-ground' });
  // the dermis: a pale ground, wavy collagen bundles, a fibroblast or two
  let dermisG = null;
  if (deep > 0) {
    const yD = (x) => yJ(x) + deep; let fib = '';
    for (let k = 0; k < Math.max(3, Math.round(deep / 9)); k++) {
      const f = (k + 0.6 + R() * 0.3) / Math.max(3, Math.round(deep / 9)), p1 = R() * 6, wl = 60 + R() * 50, a2 = 2 + R() * 2.5; let pen = false, skip = x0 + R() * 60;
      for (const x of xs) { if (x > skip && x < skip + 16) { pen = false; continue; } if (x >= skip + 16) skip += 70 + R() * 90; fib += `${pen ? 'L' : 'M'}${f1(x)} ${f1(yJ(x) * (1 - f * 0.5) + (yS(x) + th) * f * 0.5 + deep * f + Math.sin(x / wl * TAU + p1) * a2)}`; pen = true; }
    }
    dermisG = put(grp, `<path d="${band(yJ, yD)}" fill="${mix(col.paper, PAPER, 0.35)}"/><path d="${fib}" fill="none" stroke="${mix(col.base, col.deep, 0.4)}" stroke-width="${f2(Math.max(1.4, deep * 0.05))}" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/><path d="${fib}" fill="none" stroke="${col.paper}" stroke-width="${f2(Math.max(0.5, deep * 0.018))}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`, { class: 'fk-skin-dermis' });
    for (let i = 0; i < nFib; i++) { const fx = x0 + (x1 - x0) * ((i + 0.35 + R() * 0.3) / nFib), fy = yJ(fx) + deep * (0.4 + R() * 0.3); fibroblast(dermisG, { x: fx, y: fy, len: Math.min(60, Math.max(34, deep * 1.1)), w: Math.min(10, Math.max(7, deep * 0.16)), ang: (R() - 0.5) * 24, seed: seed + i, emph: e >= 0.4 ? 'context' : 'faint' }); }
  }
  // the living layers: rows of cells between the cornified layer and the basal row, flatter toward the surface
  const rows = Math.max(2, Math.round((th * (1 - corn) - Math.max(6, th * 0.2)) / (cell * 0.72))), cells = [], wallC = mix(cy.core, ink, 0.25);
  let walls = '', nuc = '', gran = '';
  const rowY = (x, k) => { const u = k / rows, a = yC(x), b = yB(x); return a + (b - a) * Math.pow(u, 0.9); };   // k = 0 the cornified layer's face, k = rows the basal row's
  for (let k = 0; k < rows; k++) {
    const flatK = 1 + (rows - 1 - k) * 0.5, cw = cell * (0.9 + flatK * 0.22), off = R() * cw;
    if (k > 0) walls += 'M' + xs.map((x) => `${f1(x)} ${f1(rowY(x, k) + Math.sin(x * 0.21 + k * 2.1) * 0.7)}`).join('L');
    for (let x = x0 - off; x < x1; x += cw * (0.86 + R() * 0.28)) {
      const xa = Math.max(x0, x), xn = x + cw * 0.5, lean2 = (R() - 0.5) * cw * 0.22;
      if (x > x0 + 1) walls += `M${f1(xa + lean2)} ${f1(rowY(xa, k))}L${f1(xa - lean2)} ${f1(rowY(xa, k + 1))}`;
      if (xn > x0 + 2 && xn < x1 - 2) {
        const ny = (rowY(xn, k) + rowY(xn, k + 1)) / 2, hgt = rowY(xn, k + 1) - rowY(xn, k), ry = Math.max(1.1, Math.min(cell * 0.2, hgt * 0.3)), rx = Math.max(ry, Math.min(cell * 0.24, ry * (1 + flatK * 0.35)));
        // the uppermost row is the granular layer: its cells flat and without a nucleus worth drawing, with dense grains
        if (k === 0 && rows > 2) { for (let j = 0; j < 3; j++) gran += circD(xn + (j - 1) * cw * 0.2 + (R() - 0.5) * 2, ny + (R() - 0.5) * hgt * 0.3, Math.max(0.6, cell * 0.035)); } else { nuc += I.toD(I.ellipse(xn + (R() - 0.5) * cw * 0.1, ny, rx, ry, (R() - 0.5) * 16, 6), 1); cells.push([xn, ny]); }
      }
    }
  }
  const living = put(grp, `<path d="${band(yC, yB)}" fill="${mix(cy.base, cy.deep, 0.12)}"/><path d="${walls}" fill="none" stroke="${wallC}" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/><path d="${nuc}" fill="${mix(cn.base, cn.deep, 0.25)}" stroke="${innerInk(cn, e)}" stroke-width="0.6"/>${gran ? `<path d="${gran}" fill="${mix(cn.deep, cn.core, 0.3)}"/>` : ''}`, { class: 'fk-skin-living' });
  // the basal row: tall cells side by side on the membrane, their nuclei deep
  let bw = '', bn = ''; const basalAt = [], bcw = cell * 0.56;
  for (let x = x0 + R() * bcw; x < x1; x += bcw * (0.85 + R() * 0.3)) { const l2 = (R() - 0.5) * 1.6; bw += `M${f1(x + l2)} ${f1(yB(x))}L${f1(x - l2)} ${f1(yJ(x))}`; const xn = x + bcw * 0.5; if (xn < x1 - 1) { const hgt = yJ(xn) - yB(xn), ny = yB(xn) + hgt * 0.56; bn += I.toD(I.ellipse(xn, ny, Math.max(1.2, bcw * 0.26), Math.max(1.4, hgt * 0.27), (R() - 0.5) * 14, 6), 1); basalAt.push([xn, ny]); } }
  const basal = put(grp, `<path d="${band(yB, yJ)}" fill="${mix(cy.base, cy.deep, 0.5)}"/><path d="M${along(yB)}" fill="none" stroke="${wallC}" stroke-width="0.8" opacity="0.85"/><path d="${bw}" fill="none" stroke="${wallC}" stroke-width="0.8" stroke-linecap="round" opacity="0.9"/><path d="${bn}" fill="${mix(cn.deep, cn.core, 0.2)}" stroke="${innerInk(cn, e)}" stroke-width="0.6"/>`, { class: 'fk-skin-basal' });
  // the cornified layer: thin dead cells in sheets, the topmost lifting as flakes
  let lam = ''; const nl = Math.max(2, Math.round((th * corn) / 2.6));
  for (let k = 1; k < nl; k++) { const p1 = R() * 6; let pen = false, skip = x0 + R() * 50; for (const x of xs) { if (x > skip && x < skip + 9) { pen = false; continue; } if (x >= skip + 9) skip += 40 + R() * 70; lam += `${pen ? 'L' : 'M'}${f1(x)} ${f1(yS(x) + (th * corn * k) / nl + Math.sin(x * 0.13 + p1) * 0.6)}`; pen = true; } }
  let flakes = '';
  for (let x = x0 + 14 + R() * 30; x < x1 - 16; x += 46 + R() * 70) { const l3 = 9 + R() * 8, dir = R() < 0.5 ? 1 : -1; flakes += `M${f1(x)} ${f1(yS(x) + 0.6)}q${f1(dir * l3 * 0.5)} ${f1(-1)} ${f1(dir * l3)} ${f1(-2.6 - R() * 2.4)}`; }
  const cornC = mix(mix(cy.base, cy.paper, 0.55), col.base, 0.18);
  const corneum = put(grp, `<path d="${band(yS, yC)}" fill="${cornC}"/><path d="${lam}" fill="none" stroke="${mix(cy.deep, cy.core, 0.35)}" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/><path d="${flakes}" fill="none" stroke="${ink}" stroke-width="0.9" stroke-linecap="round"/><path d="M${along(yC)}" fill="none" stroke="${wallC}" stroke-width="0.7" opacity="0.7"/><path class="fk-pen" d="M${along(yS)}" fill="none" stroke="${ink}" stroke-width="${f2(1.3)}" stroke-linejoin="round" stroke-linecap="round"/>`, { class: 'fk-skin-corneum' });
  const membrane = put(grp, `<path d="M${along(yJ)}" fill="none" stroke="${mix(ink, col.core, 0.4)}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`, { class: 'fk-skin-membrane' });
  return { grp, corneum, living, basal, membrane, dermis: dermisG, yS, yC, yB, yJ, at: { cells, basal: basalAt } };
}

// ------------------------------------------------------------------ two cells in contact
/** a cell given to dock(): one already drawn (it has edge()), or { draw, ...options } to be drawn there */
const isDrawn = (c) => c && typeof c.edge === 'function';
/**
 * dock: two cells of any kinds pressed together along a contact, with their receptor pairs closed across it. Both
 * flatten along the contact (a straight face each, no notch or bite); a cell docked on one already drawn follows
 * that one's surface instead.
 *   a      the cell that docks: { draw: F.killerT, r, seed, ... } (any kit cell function and its options, without
 *          x and y: dock() places it)
 *   b      its target: { draw: F.cancerCell, x, y, r, ... }, or a cell already drawn (anything with x, y, r and
 *          edge()), which is left as it is
 *   ang    deg: the direction from b's centre to a's
 *   pairs  the receptor pairs in the contact, in order across it: [{ a: 'tcr', b: 'neo', off: 0 }, ...]. a and b
 *          name each cell's pin ('tcr' | 'clone' | 'car' | 'bcr' | 'pd1' | 'cd28' | 'ctla4' | 'cd3' on the docking
 *          cell; 'mhc' | 'neo' | 'mut' (a neoantigen, large: from r 4) | 'mhc2' | 'key' | 'antigen' | 'pdl1' |
 *          'b7' | 'stress' on the target; either may be null for a pin that meets nothing) or give it with its
 *          options ({ pin: 'key', shape: 'star', role: 'hot' }); off: px along the contact from its middle (default:
 *          spread evenly over the flattened face)
 *   gap    px between the two membranes; default what the longest pair needs to close (marks.js REACH). Every pair's
 *          stalks are stretched to meet across it, knob in notch
 *   press  how far each cell is pressed flat, as a share of its radius (default 0.16)
 *   follow true: on a target already drawn, the docking cell follows its surface (its `on` option) in place of a
 *          straight face
 *   lift   px: how far the docking cell is held off along ang when drawn (setLift moves it)
 * → { grp, a, b (the two cells; a's coordinates are those of lift 0), ang, gap, lift, setLift(px) (one attribute:
 *     the docking cell and its pins move off along ang), lifted (the group that moves),
 *     contact: { x, y (its middle, between the membranes), ang, face: [[x, y], [x, y]] (the two ends of the
 *     flattened faces, on the midline), width, at(off) → { a: [x, y], b: [x, y], gap } (the two membranes there) },
 *     pairs: [{ a, b (the two pins' handles, or null), at: [x, y] (where they meet), off }] }
 */
export function dock(p, { a, b, ang = -90, pairs = [{ a: 'tcr', b: 'neo' }], gap = null, press = 0.16, follow = false, lift = 0, opacity } = {}) {
  const grp = g(p, { ...fade(opacity), class: 'fk-dock' }), A = ang * D2R, nx = Math.cos(A), ny = Math.sin(A), tx = -ny, ty = nx;
  const specOf = (q) => (q == null ? null : typeof q === 'string' ? { pin: q } : q);
  // in a contact the stalks are short: the two cells stand close, and what is shown is the fit of head on head
  // (a head on a parted stalk, and CD3's, is centred at `len`: it keeps enough of it to stand clear of its own membrane)
  const short = (kind, r, own) => { const S2 = pinSpec(kind, r, own); if ('len' in S2.opts && own.len == null) S2.opts.len = Math.max(1.5, S2.opts.len * 0.34, /^(cd28|ctla4|cd3)$/.test(kind) ? S2.opts.r * 1.5 : 0); if ('size' in S2.opts && own.size == null) S2.opts.size *= 0.82; return S2; };
  const { draw: drawA, ...optA } = a, ra = optA.r ?? 16;
  const rb = isDrawn(b) ? b.r : b.r ?? 30;
  // the two cells' pins are sized alike, by the smaller cell: a large target's pins would dwarf what docks on it
  const pa = Math.min(ra, rb * 1.3), pb = Math.min(rb, ra * 1.3);
  // what the pair that needs the most room needs to close
  const reachOf = (sp, r) => { if (!sp) return 0; const { opts } = short(sp.pin, r, sp), key = { neo: 'mhc', mhc2: 'mhc' }[sp.pin] || sp.pin; return (REACH[key] ? REACH[key](opts).dock : 0); };
  const roomOf = (q) => { const a1 = specOf(q.a), b1 = specOf(q.b); return reachOf(a1, pa) + reachOf(b1, pb) - (a1 && b1 ? 0.3 : 0); };
  const G0 = gap ?? Math.max(3, ...pairs.map(roomOf));
  // the target: drawn flat toward the docking cell, or taken as it stands
  let B, dB;
  if (isDrawn(b)) { B = b; const h = b.edge(ang, 0); dB = (h[0] - b.x) * nx + (h[1] - b.y) * ny; } else {
    const { draw: drawB, ...optB } = b; dB = rb * (1 - press);
    B = drawB(grp, { ...optB, flat: [...(optB.flat ? [].concat(optB.flat) : []), { ang, d: dB }] });
    const h = B.edge(ang, 0); dB = (h[0] - B.x) * nx + (h[1] - B.y) * ny;   // as drawn (a cell that takes no `flat` keeps its own edge)
  }
  // the docking cell: its face G0 from the target's, its clear cytoplasm toward the contact
  const lifted = g(grp, { class: 'fk-docked' });
  let dA = ra * (1 - press);
  const optsA = (cx, cy) => ({ hof: ang + 180, polarity: ang + 180, ...optA, x: cx, y: cy, ...(isDrawn(b) && follow ? { on: B, gap: G0 } : { flat: [...(optA.flat ? [].concat(optA.flat) : []), { ang: ang + 180, d: dA }] }) });
  if (!(isDrawn(b) && follow)) { const probe = drawA(g(null), optsA(0, 0)), h = probe.edge(ang + 180, 0); dA = -(h[0] * nx + h[1] * ny); }
  const ax = B.x + nx * (dB + G0 + dA), ay = B.y + ny * (dB + G0 + dA);
  const cellA = drawA(lifted, optsA(ax, ay));
  // the contact: its midline, and the two membranes at any place along it
  const mid = [B.x + nx * (dB + G0 / 2), B.y + ny * (dB + G0 / 2)];
  const polyA = cellA.poly ? cellA.poly() : null, polyB = B.poly ? B.poly() : null;
  const hit = (poly, cell, off, dir) => {   // where the line across the contact at `off` meets a cell's membrane, coming from the midline
    const ox = mid[0] + tx * off, oy = mid[1] + ty * off;
    if (poly) { let best = null; for (let i = 0, n = poly.length, j = n - 1; i < n; j = i++) { const p0 = poly[j], p1 = poly[i], ex = p1[0] - p0[0], ey = p1[1] - p0[1], den = dir * (nx * ey - ny * ex); if (Math.abs(den) < 1e-9) continue; const t = ((p0[0] - ox) * ey - (p0[1] - oy) * ex) / den, u = ((p0[0] - ox) * dir * ny - (p0[1] - oy) * dir * nx) / den; if (t > -0.5 && u >= 0 && u <= 1 && (!best || t < best)) best = t; } if (best != null) return [ox + dir * nx * best, oy + dir * ny * best]; }
    return [ox + dir * nx * (G0 / 2), oy + dir * ny * (G0 / 2)];
  };
  const at = (off) => { const pa = hit(polyA, cellA, off, 1), pb = hit(polyB, B, off, -1); return { a: pa, b: pb, gap: (pa[0] - pb[0]) * nx + (pa[1] - pb[1]) * ny }; };
  const span = (f) => (Array.isArray(f) ? Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]) / 2 : null);   // a pressed cell's `face` is its two ends (a lining cell's is a function)
  const halfW = Math.min(span(cellA.face) ?? ra * 0.55, span(B.face) ?? Infinity, ra * 0.9);
  // the pairs: each pin's stalk as long as closing across the gap there takes
  const n = pairs.length, out = [];
  if (n && !cellA.pins) cellA.pins = pinGroup(cellA.grp);
  const pgB = B.pins || (B.grp ? (B.pins = pinGroup(B.grp)) : g(grp, { class: 'fk-pins' }));
  pairs.forEach((pr, i) => {
    const off = pr.off ?? (n > 1 ? ((i / (n - 1)) * 2 - 1) * halfW * 0.72 : 0), M = at(off), sa = specOf(pr.a), sb = specOf(pr.b);
    const A1 = sa ? short(sa.pin, pa, sa) : null, B1 = sb ? short(sb.pin, pb, sb) : null, kA = sa ? { neo: 'mhc', mhc2: 'mhc' }[sa.pin] || sa.pin : null, kB = sb ? { neo: 'mhc', mhc2: 'mhc' }[sb.pin] || sb.pin : null;
    // stretch both stalks by the same amount until the two mating faces meet (or, alone, until it spans the gap)
    const lenKey = (o) => ('len' in o ? 'len' : 'size' in o ? 'size' : null), dockOf = (k, o) => (REACH[k] ? REACH[k](o).dock : 0);
    if (A1 && B1) { const need = M.gap - dockOf(kA, A1.opts) - dockOf(kB, B1.opts) + 0.3, la = lenKey(A1.opts), lb = lenKey(B1.opts), share = la === 'len' && lb === 'len' ? 0.5 : la === 'len' ? 1 : 0; if (la === 'len') A1.opts.len = Math.max(1.5, A1.opts.len + need * share); if (lb === 'len') B1.opts.len = Math.max(1.5, B1.opts.len + need * (1 - share)); }
    const hA = A1 ? A1.draw(cellA.pins, { x: M.a[0], y: M.a[1], ang: ang + 180, emph: optA.emph || 'subject', ...A1.opts }) : null;
    const hB = B1 ? B1.draw(pgB, { x: M.b[0], y: M.b[1], ang, emph: (isDrawn(b) ? null : b.emph) || 'subject', ...B1.opts }) : null;
    out.push({ a: hA, b: hB, off, at: hB && hB.head ? hB.head : [mid[0] + tx * off, mid[1] + ty * off] });
  });
  const H = {
    grp, a: cellA, b: B, ang, gap: G0, lift: 0, lifted, pairs: out,
    contact: { x: mid[0], y: mid[1], ang, face: [[mid[0] - tx * halfW, mid[1] - ty * halfW], [mid[0] + tx * halfW, mid[1] + ty * halfW]], width: halfW * 2, at },
    /** hold the docking cell px off along ang (0: docked) */
    setLift(px) { H.lift = px; if (px) lifted.setAttribute('transform', `translate(${f2(nx * px)} ${f2(ny * px)})`); else lifted.removeAttribute('transform'); return H; },
  };
  if (lift) H.setLift(lift);
  return H;
}
