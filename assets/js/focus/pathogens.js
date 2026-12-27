//# allFunctionsCalledOnLoad
// Focus kit · pathogens and foreign bodies at cell scale, drawn by their architecture: a bacterium's double wall
// and nucleoid (whole, dividing, broken open, in pieces), a virus's icosahedral capsid in its spiked envelope, an
// enveloped virus with no capsid and club spikes, a splinter's grain. Same return as cells.js:
//   { grp, x, y, r, edge(deg, out) → [x, y, normalDeg], at }
// Common opts: { x, y, emph: 'subject' | 'context' | 'faint', opacity, tone }. `tone`: a tone object
// ({ lit, sh, line, nuc, nucSh, ink }) to draw it in, in place of the entity's own at that emphasis (a hero's ground
// colour, a retoned germ).
// Flat fills and strokes only: a crowd's canvas (sprites.js) reads these glyphs back.
import { el, g, fx, D2R, circleD, polyD, polar, rng } from './svg.js';
import { PAPER, tone, mix, emphOpacity } from './tokens.js';
import { solid, cellBody } from './glyphs.js';
import * as I from './ink.js';

const TAU = Math.PI * 2;
const wrap = (p, opacity, emph, cls) => { const o = emphOpacity(null, opacity); return g(p, { ...(o != null && o < 1 ? { opacity: o } : {}), class: cls }); };
const inkOf = (t) => t.ink || t.line;
/** an inner line's colour: the pen's ink warmed with the part's own deep hue */
const innerOf = (t) => mix(inkOf(t), t.line, 0.6);
const ptsD = (pts, closed = true, tension = 0.5) => I.toD(I.spline(pts, closed, tension), 1);

/** a nucleoid: a paler patch of cytoplasm about the origin of P (half-axes a, b), and in it the chromosome as a tangled closed thread */
function nucleoid(grp, t, P, a, b, q, sw, patched = true) {
  const p1 = q() * TAU, p2 = q() * TAU, patch = [], thread = [], n = b >= 5 ? 30 : 18, lobes = b >= 5 ? 5 : 3;
  for (let i = 0; i < 14; i++) { const th = (i / 14) * TAU, k = 1 + 0.1 * Math.sin(2 * th + p1) + 0.08 * Math.sin(3 * th + p2); patch.push(P(Math.cos(th) * a * k, Math.sin(th) * b * k)); }
  for (let i = 0; i < n; i++) { const th = (i / n) * TAU, k = 0.62 + 0.2 * Math.sin(3 * th + p2) + (b >= 5 ? 0.14 * Math.sin(lobes * th + p1) : 0); thread.push(P(Math.cos(th) * a * k, Math.sin(th) * b * (0.7 + 0.26 * Math.sin((lobes - 1) * th + p1)) * 0.82)); }
  if (patched) el('path', { d: ptsD(patch), fill: mix(t.lit, t.wash || mix(t.lit, PAPER, 0.5), 0.62) }, grp);
  el('path', { d: ptsD(thread), fill: 'none', stroke: t.nucSh, 'stroke-width': fx(sw), 'stroke-linejoin': 'round' }, grp);
}

/**
 * bacterium, yellow green. shape 'rod' (a capsule-shaped cell) | 'coccus' (round, in a pair, pressed flat where the
 * two meet). The envelope is a double line, the wall outside and the membrane within it; the nucleoid, its DNA, is a
 * tangled thread on a paler patch of the cytoplasm; flagella: the number of whip-like tails (rod only), tapering from
 * the rear pole. len, w: the rod's size; ang (deg) its axis.
 * wall: 'cased' (default: the double line) | 'thin' (one line, 9 % of w, at least 1.4 px: a bacterium small in its
 * scene, or drawn to scale beside larger cells); lw: the envelope as one pen line of that nominal width.
 * state (a rod's): 'whole' (default) | 'dividing' (a rod of length len pinched at its middle, a new wall growing
 *   in across the waist, a nucleoid in each half; no flagella) | 'broken' (opened along a ragged tear across its
 *   middle: two halves, their walls torn, the nucleoid's thread and bits of cytoplasm spilt between them; `open`,
 *   0..1, is how far they have come apart) | 'pieces' (bacterialPieces(): what is left in a phagolysosome).
 * → also `body`, the envelope's cellBody handle (its line(lw) makes the envelope one line), `membrane`, the inner
 *   line's element (null when the envelope is one line), and for a coccus `bodies` and `membranes`, the pair's.
 *   dividing: at.halves, the two daughters' centres. broken: `halves`, [{ g, off: [dx, dy] }]: each half's group,
 *   drawn inside a wrapper moved by `off` (translate g by -off to close the cell again), and `spill`, the group of
 *   what has run out.
 */
export function bacterium(p, { x, y, len = 40, w = 16, ang = 0, shape = 'rod', flagella = 1, seed = 2, wall = 'cased', lw = null, state = 'whole', open = 1, emph = 'subject', opacity, tone: own = null } = {}) {
  if (state === 'pieces') return bacterialPieces(p, { x, y, r: Math.max(len, w) * 0.42, seed, emph, opacity, tone: own });
  const one = lw ?? (wall === 'thin' ? Math.max(1.4, w * 0.09) : null);
  const t = own || tone('bacteria', emph), grp = wrap(p, opacity, emph, `fk-bacterium fk-bacterium-${shape}${state !== 'whole' ? ` fk-bacterium-${state}` : ''}`);
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const q = rng(seed * 29 + 7);
  // the envelope: the pen's contour and, a wall's thickness inside it, the membrane's fine line (drawn into the
  // body's own group, after its contour)
  const gapW = Math.max(1.5, Math.min(3.4, w * 0.13));
  const envelope = (d, inner, size) => {
    const cb = cellBody(grp, d, t, one == null ? { size } : { size, lw: one, cased: false });
    const mem = one == null && size >= 9 ? el('path', { d: inner, fill: 'none', stroke: innerOf(t), 'stroke-width': fx(Math.max(0.6, Math.min(0.9, size * 0.045))), 'stroke-linejoin': 'round' }, cb.grp) : null;
    return [cb, mem];
  };
  if (shape === 'coccus') {
    const r = w / 2, c0 = r * 0.92, bodies = [], membranes = [];
    // each sphere is pressed flat on the plane between the two
    const ball = (sg, rr, flat) => { const pts = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, c = -sg * Math.cos(a); let k = rr; if (c > 0.05 && flat / c < rr) k = flat / c + (rr - flat / c) * 0.05; pts.push(P2(sg * c0 + Math.cos(a) * k, Math.sin(a) * k)); } return ptsD(pts); };
    for (const sg of [-1, 1]) {
      const [cb, mem] = envelope(ball(sg, r, c0 - 0.3), ball(sg, r - gapW, c0 - 0.3 - gapW), 2 * r);
      bodies.push(cb); membranes.push(mem);
      // their nucleoids are threads alone (a pale patch in a ball reads as a highlight), in unlike places and shapes,
      // so that the pair never looks out as two eyes; a small pair has none
      if (r >= 12) nucleoid(grp, t, (u, v) => P2(sg * (c0 + r * 0.06) + u + (sg < 0 ? -r * 0.1 : r * 0.04), v + (sg < 0 ? -r * 0.14 : r * 0.16)), r * (sg < 0 ? 0.46 : 0.36), r * (sg < 0 ? 0.3 : 0.4), q, Math.max(0.7, r * 0.055), false);
    }
    const edge = (deg, out = 0) => { const [cx, cy] = P2(Math.cos((deg - ang) * D2R) >= 0 ? c0 : -c0, 0); return [cx + Math.cos(deg * D2R) * (r + out), cy + Math.sin(deg * D2R) * (r + out), deg]; };
    return { grp, x, y, r: w, edge, at: { centre: [x, y] }, body: bodies[0], bodies, membrane: membranes[0], membranes };
  }
  const L = len / 2, W = w / 2;
  if (state === 'dividing') {
    // a rod drawn in at its waist; the outline hl long and hw wide, the waist `pinch` of its width
    const pinD = (hl, hw, pinch) => {
      const top = [];
      for (let i = 0; i <= 44; i++) { const u = -hl + (i / 44) * 2 * hl, ends = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(u) - (hl - hw)) / hw, 2))), waist = 1 - (1 - pinch) * Math.exp(-Math.pow(u / (W * 0.7), 2)); top.push([u, -hw * ends * waist]); }
      return polyD([...top, ...top.slice(1, -1).reverse().map(([u, v]) => [u, -v])].map(([u, v]) => P2(u, v)), true);
    };
    const [cb, mem] = envelope(pinD(L, W, 0.5), pinD(L - gapW, W - gapW, 0.36), w);
    // the septum: the new wall growing in from both sides of the waist
    if (w >= 9) el('path', { d: [-1, 1].map((sg) => `M${P2(0, sg * W * 0.5).map(fx).join(',')}L${P2(0, sg * W * 0.2).map(fx).join(',')}`).join(''), fill: 'none', stroke: innerOf(t), 'stroke-width': fx(Math.max(0.7, Math.min(1.2, w * 0.06))), 'stroke-linecap': 'round' }, cb.grp);
    const hc = L * 0.5;
    if (w >= 7) for (const sg of [-1, 1]) nucleoid(grp, t, (u, v) => P2(sg * hc + u, v), Math.max(W * 0.42, (L / 2 - W) * 0.7), W * (sg < 0 ? 0.4 : 0.36), q, Math.max(0.7, Math.min(1.5, w * 0.045)), w >= 10);
    const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R; const [px, py] = P2(L * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
    return { grp, x, y, r: L, edge, at: { ends: [P2(L, 0), P2(-L, 0)], centre: [x, y], halves: [P2(-hc, 0), P2(hc, 0)] }, body: cb, membrane: mem };
  }
  if (state === 'broken') {
    const sep = Math.max(0, open) * Math.max(6, w * 0.8), pen = Math.max(1, Math.min(1.7, w * 0.085)), jag = Math.max(1.6, w * 0.16), halves = [];
    // what has run out, under the halves: the nucleoid's thread pulled across the break, and crumbs of cytoplasm
    const spill = el('g', { class: 'fk-bacterium-spill' }, grp);
    if (w >= 7) {
      const th = [];
      for (let i = 0; i <= 26; i++) { const sI = i / 26, u = (sI - 0.5) * (L * 0.9 + sep), k = Math.sin(sI * Math.PI); th.push(P2(u, W * (0.5 * Math.sin(sI * 13 + seed) * k + 0.28 * Math.sin(sI * 5.3 + 1)) * (0.8 + 0.5 * Math.exp(-Math.pow(u / (sep * 0.5 + 3), 2))))); }
      el('path', { d: ptsD(th, false), fill: 'none', stroke: t.nucSh, 'stroke-width': fx(Math.max(0.7, Math.min(1.5, w * 0.05))), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, spill);
      let crumbs = '';
      for (let i = 0; i < 7; i++) { const [cx2, cy2] = P2((q() - 0.5) * (sep + w * 0.5), (q() - 0.5) * w * 1.5); crumbs += circleD(cx2, cy2, Math.max(0.8, w * (0.035 + q() * 0.035))); }
      el('path', { d: crumbs, fill: mix(t.lit, t.line, 0.35) }, spill);
    }
    for (const sg of [-1, 1]) {
      const off = P2(sg * sep / 2, sg * sep * 0.12).map((v, i) => v - (i ? y : x)), hg = el('g', {}, el('g', { transform: `translate(${fx(off[0])},${fx(off[1])})` }, grp));
      // the half's intact wall, from one lip of the break round its pole to the other, and the ragged break across
      const arcP = (hl, hw, u0) => { const pts = [[sg * u0, -hw]]; for (let i = 0; i <= 14; i++) { const a = -90 + (i * 180) / 14; pts.push([sg * (hl - hw + Math.cos(a * D2R) * hw), Math.sin(a * D2R) * hw]); } pts.push([sg * u0, hw]); return pts; };
      // (a tear in something soft: uneven tongues of unlike length, their tips and hollows rounded)
      const rag = I.flat(I.spline([[sg * 0.2 * jag, W], ...[0.13, 0.27, 0.46, 0.58, 0.79, 0.9].map((v, i) => [sg * jag * ((i % 2 ? 1.25 : -0.5) * (0.45 + q() * 0.75) + 0.1), W - (v + (q() - 0.5) * 0.06) * 2 * W]), [sg * 0.2 * jag, -W]], false, 0.6), 4).slice(1, -1);
      const outer = arcP(L, W, 0), page = (list) => list.map(([u, v]) => P2(u, v));
      el('path', { d: polyD(page([...outer, ...rag]), true), fill: mix(t.lit, t.wash || PAPER, 0.25) }, hg);
      el('path', { d: polyD(page(outer)), fill: 'none', stroke: inkOf(t), 'stroke-width': fx(2 * pen), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'fk-pen' }, hg);
      el('path', { d: polyD(page(arcP(L - pen * 0.5, W - pen * 0.5, 0))), fill: 'none', stroke: mix(t.lit, t.sh, 0.6), 'stroke-width': fx(Math.max(1, gapW * 0.9)), 'stroke-linejoin': 'round' }, hg);
      if (w >= 9) el('path', { d: polyD(page(arcP(L - gapW, W - gapW, jag * 0.5))), fill: 'none', stroke: innerOf(t), 'stroke-width': fx(Math.max(0.6, Math.min(0.9, w * 0.045))), 'stroke-linejoin': 'round' }, hg);
      el('path', { d: polyD(page([outer[outer.length - 1], ...rag, outer[0]])), fill: 'none', stroke: mix(inkOf(t), t.line, 0.6), 'stroke-width': fx(Math.max(0.6, pen * 0.6)), 'stroke-linejoin': 'round' }, hg);
      halves.push({ g: hg, off });
    }
    const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / (L + sep / 2)) + ang * D2R; const [px, py] = P2((L + sep / 2) * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
    return { grp, x, y, r: L + sep / 2, edge, at: { ends: [P2(L + sep / 2, 0), P2(-L - sep / 2, 0)], centre: [x, y] }, body: null, membrane: null, halves, spill };
  }
  // flagella: each a corkscrew seen from the side, tapering from the rear pole, its waves opening as it leaves the cell
  if (flagella) {
    const wave = Math.max(14, w * 1.2), ampl = W * 0.36, reach = len * 0.56;
    let d = '';
    for (let i = 0; i < flagella; i++) {
      const pts = [];
      for (let u = 0; u <= reach; u += Math.max(1.5, wave / 12)) pts.push(P2(-L + 1 - u, Math.sin((u / wave) * TAU * (1 - 0.12 * (u / reach)) + i * 1.7) * ampl * Math.min(1, u / (wave * 0.3)) + (i - (flagella - 1) / 2) * W * 0.6 * Math.min(1, u / 6)));
      d += I.stroke(I.spline(pts, false, 0.5), Math.max(1.2, Math.min(3.2, w * 0.085)), 0.5, null, 1);
    }
    el('path', { d, fill: t.line }, grp);
  }
  const rod = (hl, hw) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = -90 + (i * 180) / 16; pts.push(P2(hl - hw + Math.cos(a * D2R) * hw, Math.sin(a * D2R) * hw)); } for (let i = 0; i <= 16; i++) { const a = 90 + (i * 180) / 16; pts.push(P2(-hl + hw + Math.cos(a * D2R) * hw, Math.sin(a * D2R) * hw)); } return polyD(pts, true); };
  const [cb, mem] = envelope(rod(L, W), rod(L - gapW, W - gapW), w);
  // the nucleoid: in the middle, off the walls
  if (w >= 7) nucleoid(grp, t, P2, Math.max(W * 0.5, (L - W) * 0.78), W * 0.42, q, Math.max(0.7, Math.min(1.5, w * 0.045)), w >= 10);
  const at = { ends: [P2(L, 0), P2(-L, 0)], centre: [x, y] };
  // edge: the rod taken as an ellipse of semi-axes L and W along its axis
  const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R; const [px, py] = P2(L * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
  return { grp, x, y, r: L, edge, at, body: cb, membrane: mem };
}

/**
 * bacterialPieces(p, { x, y, r = 6, n = 5, seed = 1, emph = 'subject', opacity, tone })
 * What is left of a bacterium once it has been taken apart (in a phagolysosome, in pus): n curved shards of its
 * wall, each still a double line, with a scrap or two of the nucleoid's thread among them, within radius r.
 * Under r 5 the shards are plain strokes. → { grp, x, y, r }
 */
export function bacterialPieces(p, { x, y, r = 6, n = 5, seed = 1, emph = 'subject', opacity, tone: own = null } = {}) {
  const t = own || tone('bacteria', emph), grp = wrap(p, opacity, emph, 'fk-bacterium fk-bacterium-pieces'), q = rng(seed * 53 + 11);
  const wallW = Math.max(1.5, Math.min(4, r * 0.24)), small = r < 5;
  let shards = '', scraps = '';
  for (let i = 0; i < n; i++) {
    // a shard: a piece of the rod's curved wall, lying anyhow
    const a0 = (i / n) * 360 + q() * 50, d = r * (0.28 + q() * 0.42), [cx, cy] = polar(x, y, d, a0), rad = r * (0.3 + q() * 0.28), turn = q() * 360, sweep = 50 + q() * 70, pts = [];
    for (let k = 0; k <= 6; k++) pts.push(polar(cx - Math.cos(turn * D2R) * rad, cy - Math.sin(turn * D2R) * rad, rad, turn - sweep / 2 + (k / 6) * sweep));
    shards += polyD(pts);
  }
  if (!small) el('path', { d: shards, fill: 'none', stroke: inkOf(t), 'stroke-width': fx(wallW + 1.5), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'fk-pen' }, grp);
  el('path', { d: shards, fill: 'none', stroke: small ? t.line : mix(t.lit, t.sh, 0.4), 'stroke-width': fx(small ? Math.max(1.3, r * 0.3) : wallW), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  if (r >= 9) {
    el('path', { d: shards, fill: 'none', stroke: innerOf(t), 'stroke-width': 0.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
    for (let i = 0; i < 2; i++) { const [sx, sy] = polar(x, y, r * (0.15 + q() * 0.3), q() * 360), a = q() * 360, L = r * 0.34, pts = []; for (let k = 0; k <= 8; k++) pts.push(polar(...polar(sx, sy, (k / 8 - 0.5) * 2 * L, a), Math.sin(k * 1.9 + i) * r * 0.07, a + 90)); scraps += ptsD(pts, false); }
    el('path', { d: scraps, fill: 'none', stroke: t.nucSh, 'stroke-width': fx(Math.max(0.7, r * 0.035)), 'stroke-linecap': 'round' }, grp);
  }
  return { grp, x, y, r };
}

// ------------------------------------------------------------------ the capsid
// An icosahedron seen down a threefold axis: six corners on a hexagonal outline, a triangle of three in front, and
// ten faces in view. Unit coordinates [x, y, z], z toward the viewer; corner 0 of the outline stands at 30 degrees.
const ICO = (() => {
  const ring = (r, z, a0) => [0, 1, 2].map((i) => { const a = (a0 + i * 120) * D2R; return [r * Math.cos(a), r * Math.sin(a), z]; });
  const A = ring(0.618, 0.81, 90), U = ring(1, 0.19, 30), Lw = ring(1, -0.19, 90);   // front triangle; nearer and farther corners of the outline
  const faces = [[A[0], A[1], A[2]]];
  for (let j = 0; j < 3; j++) {
    faces.push([A[j], A[(j + 1) % 3], U[(j + 1) % 3]]);          // between two front corners, out to the outline
    faces.push([A[j], U[j], Lw[j]], [A[j], Lw[j], U[(j + 1) % 3]]);   // either side of the corner behind each front corner
  }
  const edges = [[A[0], A[1]], [A[1], A[2]], [A[2], A[0]]];
  for (let j = 0; j < 3; j++) edges.push([A[j], U[j]], [A[j], Lw[j]], [A[j], U[(j + 1) % 3]]);
  const hex = [U[0], Lw[0], U[1], Lw[1], U[2], Lw[2]];
  return { faces, edges, hex };
})();
/**
 * capsid(p, { x, y, r = 7, ang = 0, emph = 'subject', opacity, tone }) → { grp, x, y, r, edge }
 * A virus's protein shell alone (a virion inside a cell, a virus with no envelope, an opened one): an icosahedron,
 * its faces in three values by how they meet the light, its edges fine, the pen's line round it. r: the radius of its
 * hexagonal outline's corners; ang turns it. Under r 7 it is a plain hexagon with its shadowed faces.
 */
export function capsid(p, { x, y, r = 7, ang = 0, emph = 'subject', opacity, tone: own = null } = {}) {
  const t = own || tone('virus', emph), grp = wrap(p, opacity, emph, 'fk-capsid');
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
  const at = ([u, v]) => [x + (u * ca - v * sa) * r, y + (u * sa + v * ca) * r];
  // the light in the capsid's own frame, coming from the upper left and a little from the viewer
  const lx = I.LIGHT[0] * ca + I.LIGHT[1] * sa, ly = -I.LIGHT[0] * sa + I.LIGHT[1] * ca, lz = 0.85, ll = Math.hypot(lx, ly, lz);
  const lit = mix(t.nuc, PAPER, 0.42), deep = mix(t.nucSh, t.line, 0.45), tri = (f) => `M${f.map((v) => at(v).map(fx).join(',')).join('L')}Z`;
  const by = { lit: '', deep: '' };
  for (const f of ICO.faces) {
    const n = [0, 1, 2].map((k) => f[0][k] + f[1][k] + f[2][k]), nl = Math.hypot(...n), b = (n[0] * lx + n[1] * ly + n[2] * lz) / (nl * ll);
    if (b > 0.8) by.lit += tri(f); else if (b < 0.5) by.deep += tri(f);
  }
  const hexD = polyD(ICO.hex.map(at), true), ink = inkOf(t);
  // the contour is the hexagon in ink, laid under the faces and a little larger away from the light
  const pw = Math.max(0.8, Math.min(1.3, r * 0.1));
  el('path', { d: hexD, fill: ink, stroke: ink, 'stroke-width': fx(2 * pw), 'stroke-linejoin': 'round', transform: `translate(${fx(-I.LIGHT[0] * pw * 0.35)},${fx(-I.LIGHT[1] * pw * 0.35)})`, class: 'fk-pen' }, grp);
  el('path', { d: hexD, fill: t.nuc }, grp);
  if (by.deep) el('path', { d: by.deep, fill: deep }, grp);
  if (r >= 7) {
    if (by.lit) el('path', { d: by.lit, fill: lit }, grp);
    el('path', { d: ICO.edges.map(([a, b]) => `M${at(a).map(fx).join(',')}L${at(b).map(fx).join(',')}`).join(''), fill: 'none', stroke: innerOf(t), 'stroke-width': fx(Math.max(0.5, Math.min(0.9, r * 0.055))), 'stroke-linecap': 'round' }, grp);
  }
  const edge = (deg, out = 0) => [x + Math.cos(deg * D2R) * (r * 0.93 + out), y + Math.sin(deg * D2R) * (r * 0.93 + out), deg];
  return { grp, x, y, r, edge };
}

/**
 * virus, vermilion (what is foreign): an icosahedral capsid (capsid()) inside an envelope, a membrane bubble studded
 * with spike proteins, each a stalk with a head. spikes: the number of spikes (0 for a virus without an envelope:
 * the capsid alone). r: the envelope's radius; the spikes reach 1.5 r. From r 14 a spike is a club with its own
 * outline; below, a stalk and a bead.
 * → also at.spikes: [{ deg, base: [x, y], tip: [x, y] }] (where a spike stands and where its head ends: for what
 *   binds a spike), `capsid` (its handle) and `envelope` (the membrane's cellBody handle, null without one)
 */
export function virus(p, { x, y, r = 10, spikes = 12, ang = 0, emph = 'subject', opacity, tone: own = null } = {}) {
  const t = own || tone('virus', emph), grp = wrap(p, opacity, emph, 'fk-virus');
  const env = spikes ? r : r * 0.86, at = { centre: [x, y], spikes: [] };
  let envelope = null;
  if (spikes) {
    const inner = innerOf(t), big = r >= 14;
    let stalks = '', heads = '';
    for (let i = 0; i < spikes; i++) {
      const a = ang + (i * 360) / spikes, c = Math.cos(a * D2R), s = Math.sin(a * D2R);
      const Q = (u, v) => [x + c * (env + u * r) - s * v * r, y + s * (env + u * r) + c * v * r];
      if (big) {
        // a club: a stalk that flares into a rounded head, one outline
        const half = [[-0.03, 0.05], [0.2, 0.042], [0.29, 0.1], [0.4, 0.125], [0.48, 0.075]];
        heads += ptsD([...half.map(([u, v]) => Q(u, -v)), Q(0.5, 0), ...half.reverse().map(([u, v]) => Q(u, v))], true, 0.42);
      } else {
        const [x1, y1] = Q(-0.02, 0), [x2, y2] = Q(0.3, 0), [hx, hy] = Q(0.38, 0);
        stalks += `M${fx(x1)},${fx(y1)}L${fx(x2)},${fx(y2)}`;
        heads += circleD(hx, hy, Math.max(1.05, r * 0.12));
      }
      at.spikes.push({ deg: a, base: Q(0, 0), tip: Q(0.5, 0) });
    }
    if (stalks) el('path', { d: stalks, fill: 'none', stroke: t.line, 'stroke-width': fx(Math.max(0.9, r * 0.1)) }, grp);
    el('path', { d: heads, fill: t.nuc, stroke: big ? inner : t.line, 'stroke-width': fx(big ? Math.max(0.8, Math.min(1.1, r * 0.045)) : 0.7), 'stroke-linejoin': 'round' }, grp);
    envelope = cellBody(grp, circleD(x, y, env), t, { size: 2 * env });
    // the envelope is a membrane: from r 16 its inner face shows as a fine line
    if (r >= 16) el('path', { d: circleD(x, y, env - Math.max(1.8, r * 0.075)), fill: 'none', stroke: inner, 'stroke-width': fx(Math.max(0.6, Math.min(0.9, r * 0.03))) }, envelope.grp);
  }
  const cap = capsid(grp, { x, y, r: r * 0.68, ang: ang + 0, emph, tone: t });
  const edge = (deg, out = 0) => [x + Math.cos(deg * D2R) * (env + out), y + Math.sin(deg * D2R) * (env + out), deg];
  return { grp, x, y, r: env, edge, at, capsid: cap, envelope };
}

/**
 * envelopedVirus(p, { x, y, r = 22, spikes = 12, s, ang = 0, seed = 1, emph = 'subject', opacity, tone })
 * An enveloped virus with no capsid (a coronavirus, an influenza virus): a membrane bubble that holds the genome
 * packed with protein, a beaded thread coiled on itself, and carries club-shaped spikes: each a short stalk through
 * the membrane and a head that widens to a shallow seat on top, the three subunits of the trimer told by two seams.
 *   r       the envelope's radius; spikes: how many (set evenly, each leaning a little its own way), or a list
 *           [{ a, dt }]: each spike's screen angle and its lean, in degrees
 *   s       px per nm, for a figure drawn to scale: a spike is then 25 nm tall with a head 13 nm wide; without it a
 *           spike is half the radius tall
 * Under r 9 it is a speck: a disc and short strokes.
 * → cells' return, and at.spikes: [{ deg, base, tip, seat }] (where each stands, the top of its head, and the middle of
 *   the seat on it, for what binds a spike), `envelope` (the membrane's cellBody handle), `env` (the envelope's
 *   group), `inner` (the group of what it holds) and `spikes` (the spikes' group)
 */
export function envelopedVirus(p, { x, y, r = 22, spikes = 12, s = null, ang = 0, seed = 1, emph = 'subject', opacity, tone: own = null } = {}) {
  const t = own || tone('virus', emph), grp = wrap(p, opacity, emph, 'fk-virus fk-virus-enveloped'), q = rng(seed * 31 + 3);
  const list = Array.isArray(spikes) ? spikes.map((sp) => ({ a: sp.a ?? sp.deg ?? 0, dt: sp.dt ?? sp.tilt ?? 0 })) : Array.from({ length: spikes }, (_, i) => ({ a: ang + (i * 360) / spikes + (q() - 0.5) * (200 / Math.max(6, spikes)), dt: (q() - 0.5) * 22 }));
  const at = { centre: [x, y], spikes: [] }, inner = innerOf(t), k = s || (r * 0.5) / 25.2, sg = g(grp, { class: 'fk-spikes' });
  if (r < 9) {
    let d = '';
    for (const sp of list) { const [x1, y1] = polar(x, y, r, sp.a), [x2, y2] = polar(x, y, r * 1.5, sp.a + sp.dt * 0.3); d += `M${fx(x1)},${fx(y1)}L${fx(x2)},${fx(y2)}`; at.spikes.push({ deg: sp.a, base: [x1, y1], tip: [x2, y2], seat: [x2, y2] }); }
    el('path', { d, fill: 'none', stroke: t.line, 'stroke-width': fx(Math.max(0.8, r * 0.16)), 'stroke-linecap': 'round' }, sg);
    const envelope = cellBody(grp, circleD(x, y, r), t, { size: 2 * r });
    return { grp, x, y, r, edge: (deg, out = 0) => [...polar(x, y, r + out, deg), deg], at, envelope, env: envelope.grp, inner: null, spikes: sg };
  }
  // a spike in its own frame, in nm: across it, and out from the envelope's surface (the stalk starts just inside it)
  let clubs = '', seams = '';
  for (const sp of list) {
    const [bx, by] = polar(x, y, r - 0.6, sp.a), rot = (sp.a + sp.dt) * D2R, cr = Math.cos(rot), sr = Math.sin(rot), Wp = (u, v) => [bx + (v * cr - u * sr) * k, by + (v * sr + u * cr) * k];
    const half = [[1.15, -1], [1.1, 8.6], [3.4, 10.6], [6.6, 15.4], [7, 20.4], [5.6, 24.2], [2.8, 25.2]];
    clubs += ptsD([...half.map(([u, v]) => Wp(-u, v)), Wp(0, 24.3), ...half.slice().reverse().map(([u, v]) => Wp(u, v))], true, 0.4);
    if (k * 13 >= 9) for (const sd of [-1, 1]) seams += `M${Wp(sd * 1.5, 24.4).map(fx).join(',')}Q${Wp(sd * 2.7, 17).map(fx).join(',')} ${Wp(sd * 0.9, 10.6).map(fx).join(',')}`;
    at.spikes.push({ deg: sp.a, base: [bx, by], tip: Wp(0, 25.2), seat: Wp(0, 24.3) });
  }
  const big = k * 13 >= 5;
  el('path', { d: clubs, fill: t.nuc, stroke: big ? inner : t.line, 'stroke-width': fx(big ? Math.max(0.7, Math.min(1.2, k * 13 * 0.07)) : 0.6), 'stroke-linejoin': 'round' }, sg);
  if (seams) el('path', { d: seams, fill: 'none', stroke: mix(t.nucSh, t.line, 0.5), 'stroke-width': fx(Math.max(0.6, k * 0.7)), 'stroke-linecap': 'round', opacity: 0.6 }, sg);
  // the envelope, a paler ball than a cell of this tone, so that what it holds shows; from r 16 its inner face too
  const pale = { ...t, lit: mix(t.lit, PAPER, 0.35), sh: mix(t.sh, PAPER, 0.25) }, envelope = cellBody(grp, circleD(x, y, r), pale, { size: 2 * r });
  if (r >= 16) el('path', { d: circleD(x, y, r - Math.max(1.8, r * 0.075)), fill: 'none', stroke: inner, 'stroke-width': fx(Math.max(0.6, Math.min(0.9, r * 0.03))) }, envelope.grp);
  // the genome with its protein: a thread wound loosely round the middle, beaded where it is large enough to show
  const core = g(grp, { class: 'fk-rnp' }), rc = r * 0.7, turns = r >= 30 ? 3.2 : 2.2, n = Math.round(turns * 30), p1 = q() * TAU, p2 = q() * TAU, th = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = u * TAU * turns + p1, rr = rc * (0.3 + 0.52 * (0.5 + 0.5 * Math.sin(u * TAU * 1.5 + p2)) + 0.12 * Math.sin(a * 2.3 + p2)); th.push([x + Math.cos(a) * rr * 0.96, y + Math.sin(a) * rr * 0.9]); }
  const rnp = emph === 'subject' ? mix(t.line, t.lit, 0.3) : mix(t.line, PAPER, 0.45);
  if (r >= 14) el('path', { d: ptsD(th, false), fill: 'none', stroke: rnp, 'stroke-width': fx(Math.max(0.8, r * 0.035)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, core);
  let beads = '';
  const br = Math.max(1, r * (r >= 14 ? 0.05 : 0.08));
  for (let i = 0; i <= n; i += r >= 14 ? 4 : 7) beads += circleD(th[i][0], th[i][1], br * (0.85 + q() * 0.3));
  el('path', { d: beads, fill: rnp }, core);
  const edge = (deg, out = 0) => [x + Math.cos(deg * D2R) * (r + out), y + Math.sin(deg * D2R) * (r + out), deg];
  return { grp, x, y, r, edge, at, envelope, env: envelope.grp, inner: core, spikes: sg };
}

/**
 * splinter: a shard of wood, a foreign body that breaks the skin: straight-edged, a sharp point at one end, a split,
 * broken end at the other, two faces that meet along a ridge (the one toward the light paler), and its grain running
 * to the point. len, w: its size; ang (deg) its axis, the point leading. → at.tip, at.base
 */
export function splinter(p, { x, y, len = 70, w = 10, ang = -20, seed = 3, emph = 'subject', opacity, tone: own = null } = {}) {
  // umber is deep, and the value rule alone leaves a shard that is context the darkest thing in its scene: there it
  // is taken further toward the paper
  const t0 = own || tone('splinter', emph), k = own || emph === 'subject' ? 0 : emph === 'context' ? 0.4 : 0.55, up0 = (c) => (k ? mix(c, PAPER, k) : c);
  const t = k ? { ...t0, lit: up0(t0.lit), sh: up0(t0.sh), line: mix(t0.line, PAPER, k * 0.6), nucSh: up0(t0.nucSh), wash: mix(t0.wash || PAPER, PAPER, k) } : t0, grp = wrap(p, opacity, emph, 'fk-splinter');
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), L = len / 2, W = w / 2;
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const q = rng(seed * 47 + 1), j = (k = 0.1) => (q() - 0.5) * W * k;
  const at = (list) => list.map(([u, v]) => P2(u * L, v * W + j()));
  // two long edges, nearly straight, base to point; between them at the base, the breaks of torn fibres
  const top = at([[-0.9, -0.56], [-0.5, -0.88], [0.04, -0.94], [0.5, -0.66]]), tip = P2(L, 0), bot = at([[0.52, 0.5], [0.02, 0.84], [-0.5, 0.96], [-0.86, 0.72]]);
  const torn = [[-0.76, 0.44], [-1, 0.3], [-0.8, 0.06], [-0.96, -0.14], [-0.78, -0.32]].map(([u, v]) => P2(u * L, v * W));
  solid(grp, polyD([...top, tip, ...bot, ...torn], true), { lit: t.lit, sh: t.sh, line: t.line, ink: inkOf(t) }, { size: w, line: true, lw: Math.max(1, Math.min(1.5, w * 0.1)) });
  // the ridge where its two faces meet, from a break at the base to the point; the face above it takes the light
  // or loses it, by which way the shard lies
  const ridge = [torn[3], P2(-L * 0.3, -W * 0.3), P2(L * 0.36, -W * 0.2), tip], up = sa * I.LIGHT[0] - ca * I.LIGHT[1] > 0;
  const pale = mix(t.lit, t.wash || PAPER, 0.42);
  el('path', { d: polyD([...top, tip, ...[...ridge].reverse().slice(1), torn[4]], true), fill: up ? pale : mix(t.sh, t.line, 0.16) }, grp);
  if (w >= 6) {
    // the grain: fine strokes on the broad face, running together toward the point
    let d = '';
    for (const v of w >= 12 ? [0.08, 0.34, 0.6] : [0.2, 0.52]) d += I.stroke(I.spline([P2(-L * (0.7 - v * 0.2), v * W), P2(-L * 0.05, v * 0.86 * W), P2(L * (0.34 + (0.6 - v) * 0.5), v * 0.42 * W)], false, 0.5), Math.max(0.7, Math.min(2, w * 0.04)), 0.3, null, 1);
    el('path', { d, fill: mix(t.lit, t.wash || PAPER, 0.3) }, grp);
    el('path', { d: polyD(ridge), fill: 'none', stroke: mix(t.line, inkOf(t), 0.5), 'stroke-width': fx(Math.max(0.6, Math.min(1.1, w * 0.035))), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  }
  const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R; const [px, py] = P2(L * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
  return { grp, x, y, r: L, edge, at: { tip, base: P2(-L, 0) } };
}
