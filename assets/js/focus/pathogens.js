// Focus kit · pathogens and foreign bodies at cell scale, drawn by their architecture: a bacterium's
// wall and nucleoid, a virus's capsid and spikes, a splinter's grain. Same return as cells.js:
//   { grp, x, y, r, edge(deg, out) → [x, y, normalDeg], at }
// Common opts: { x, y, emph: 'subject' | 'context' | 'faint', opacity }.
import { el, g, fx, D2R, circleD, polyD, polar, rrect, rng } from './svg.js';
import { ROLE, tone, mix, emphOpacity } from './tokens.js';
import { solid, cellBody } from './glyphs.js';

const wrap = (p, opacity, emph, cls) => { const o = emphOpacity(null, opacity); return g(p, { ...(o != null && o < 1 ? { opacity: o } : {}), class: cls }); };

/**
 * bacterium, yellow green. shape 'rod' (a capsule-shaped cell) | 'coccus' (round, in a pair).
 * The cell wall is a cased outline (a wall outside the membrane); the nucleoid, its DNA, is a darker
 * loop inside; flagella: the number of whip-like tails (rod only). len, w: the rod's size; ang (deg) its axis.
 * wall: 'cased' (default) | 'thin' (one line, 9 % of w, at least 1.4 px: a bacterium small in its
 * scene, or drawn to scale beside larger cells); lw: the envelope as one line of that width.
 * → also `body`, the wall's cellBody handle, and for a coccus `bodies`, the pair's.
 */
export function bacterium(p, { x, y, len = 40, w = 16, ang = 0, shape = 'rod', flagella = 1, seed = 2, wall = 'cased', lw = null, emph = 'subject', opacity } = {}) {
  const one = lw ?? (wall === 'thin' ? Math.max(1.4, w * 0.09) : null);
  const edge0 = (def) => (one == null ? { lw: def } : { lw: one, cased: false });
  const t = tone('bacteria', emph), grp = wrap(p, opacity, emph, `fk-bacterium fk-bacterium-${shape}`);
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const q = rng(seed * 29 + 7);
  const at = { ends: [] };
  if (shape === 'coccus') {
    const r = w / 2, bodies = [];
    for (const sg of [-1, 1]) {
      const [cx, cy] = P2(sg * r * 0.92, 0);
      bodies.push(cellBody(grp, circleD(cx, cy, r), t, { size: 2 * r, ...edge0(Math.max(3, r * 0.3)) }));
      el('path', { d: blobLoop(cx, cy, r * 0.42, q), fill: 'none', stroke: t.nucSh, 'stroke-width': Math.max(1, r * 0.12), 'stroke-linecap': 'round' }, grp);
    }
    const edge = (deg, out = 0) => { const [cx, cy] = P2(Math.cos((deg - ang) * D2R) >= 0 ? r * 0.92 : -r * 0.92, 0); return [cx + Math.cos(deg * D2R) * (r + out), cy + Math.sin(deg * D2R) * (r + out), deg]; };
    return { grp, x, y, r: w, edge, at: { centre: [x, y] }, body: bodies[0], bodies };
  }
  const L = len / 2, W = w / 2;
  if (flagella) for (let i = 0; i < flagella; i++) {
    const pts = [];
    for (let u = 0; u <= len * 0.55; u += 2) pts.push(P2(-L - u, Math.sin(u / 5 + i) * W * 0.5 * Math.min(1, u / 8) + (i - (flagella - 1) / 2) * W * 0.6));
    el('path', { d: polyD(pts), fill: 'none', stroke: t.line, 'stroke-width': Math.max(1, w * 0.07), 'stroke-linecap': 'round' }, grp);
  }
  const body = (() => { const pts = []; for (let i = 0; i <= 16; i++) { const a = -90 + (i * 180) / 16; pts.push(P2(L - W + Math.cos(a * D2R) * W, Math.sin(a * D2R) * W)); } for (let i = 0; i <= 16; i++) { const a = 90 + (i * 180) / 16; pts.push(P2(-L + W + Math.cos(a * D2R) * W, Math.sin(a * D2R) * W)); } return polyD(pts, true); })();
  const cb = cellBody(grp, body, t, { size: w, ...edge0(Math.max(3, w * 0.2)) });
  // the nucleoid: a loose loop of DNA in the middle
  const pts = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI; pts.push(P2(Math.cos(a) * (L - W) * 0.75 + Math.sin(3 * a) * W * 0.12, Math.sin(a) * W * 0.32 + Math.cos(4 * a) * W * 0.08)); }
  el('path', { d: polyD(pts, true), fill: 'none', stroke: t.nucSh, 'stroke-width': Math.max(1, w * 0.08), 'stroke-linejoin': 'round' }, grp);
  at.ends = [P2(L, 0), P2(-L, 0)];
  // edge: the rod taken as an ellipse of semi-axes L and W along its axis
  const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R; const [px, py] = P2(L * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
  return { grp, x, y, r: L, edge, at, body: cb };
}
function blobLoop(cx, cy, r, q) {
  const pts = [];
  const ph = q() * 6;
  for (let i = 0; i <= 30; i++) { const a = (i / 30) * 2 * Math.PI; const rr = r * (1 + 0.25 * Math.sin(3 * a + ph)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return polyD(pts, true);
}

/**
 * virus, vermilion (what is foreign): an icosahedral capsid seen as a hexagon, its faces in two
 * values, inside an envelope studded with spike proteins. spikes: the number of spikes (0 for a
 * virus without an envelope).
 */
export function virus(p, { x, y, r = 10, spikes = 12, ang = 0, emph = 'subject', opacity } = {}) {
  const t = tone('virus', emph), grp = wrap(p, opacity, emph, 'fk-virus');
  const R = ROLE.virus;
  const pale = emph === 'subject' ? null : mix(R.lit, '#f4ede2', emph === 'faint' ? 0.7 : 0.45);
  const env = spikes ? r : r * 0.86;
  if (spikes) {
    for (let i = 0; i < spikes; i++) {
      const a = ang + (i * 360) / spikes, [x1, y1] = polar(x, y, env, a), [x2, y2] = polar(x, y, env + r * 0.32, a);
      el('line', { x1, y1, x2, y2, stroke: pale ? mix(R.line, '#f4ede2', 0.5) : R.line, 'stroke-width': Math.max(1, r * 0.1) }, grp);
      el('circle', { cx: polar(x, y, env + r * 0.4, a)[0], cy: polar(x, y, env + r * 0.4, a)[1], r: Math.max(1.2, r * 0.13), fill: pale || R.lit, stroke: pale ? mix(R.line, '#f4ede2', 0.5) : R.line, 'stroke-width': 0.8 }, grp);
    }
    cellBody(grp, circleD(x, y, env), { ...t, lit: mix(t.lit, '#ffffff', 0.25), sh: mix(t.sh, '#ffffff', 0.25) }, { size: 2 * env, lw: Math.max(1.2, r * 0.1) });
  }
  // capsid: a hexagon whose upper-left faces catch the light (the kit's facet), drawn as a solid
  const hex = polyD(Array.from({ length: 6 }, (_, i) => polar(x, y, r * 0.68, ang + i * 60 + 30)), true);
  solid(grp, hex, pale ? { lit: pale, sh: mix(pale, R.sh, 0.3), line: mix(R.line, '#f4ede2', 0.4) } : 'virus', { size: 1.36 * r, line: true, lw: Math.max(0.9, r * 0.08), rot: ang });
  // the capsid's facet edges: three lines from the centre to alternate corners
  for (let i = 0; i < 3; i++) { const [cx, cy] = polar(x, y, r * 0.68, ang + i * 120 + 30); el('line', { x1: x, y1: y, x2: cx, y2: cy, stroke: pale ? mix(R.line, '#f4ede2', 0.4) : R.line, 'stroke-width': Math.max(0.7, r * 0.05), opacity: 0.6 }, grp); }
  const edge = (deg, out = 0) => [x + Math.cos(deg * D2R) * (env + out), y + Math.sin(deg * D2R) * (env + out), deg];
  return { grp, x, y, r: env, edge, at: { centre: [x, y] } };
}

/** splinter: a shard of wood, tapered at both ends, with its grain; a foreign body that breaks the skin */
export function splinter(p, { x, y, len = 70, w = 10, ang = -20, seed = 3, emph = 'subject', opacity } = {}) {
  const t = tone('splinter', emph), grp = wrap(p, opacity, emph, 'fk-splinter');
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), L = len / 2, W = w / 2;
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const q = rng(seed * 47 + 1);
  const top = [[-L, W * 0.1], [-L * 0.55, -W * 0.85], [-L * 0.1, -W], [L * 0.4, -W * 0.7], [L * 0.85, -W * 0.25], [L, 0]];
  const bot = [[L * 0.8, W * 0.35], [L * 0.3, W * 0.8], [-L * 0.2, W], [-L * 0.7, W * 0.6]];
  const outline = polyD([...top, ...bot].map(([u, v]) => P2(u, v + (q() - 0.5) * W * 0.15)), true);
  solid(grp, outline, { lit: t.lit, sh: t.sh, line: t.line }, { size: w, line: true, lw: 1.2, rot: ang });
  for (const v of [-0.35, 0.05, 0.42]) {
    const pts = [P2(-L * 0.62, v * W), P2(-L * 0.1, (v - 0.1) * W), P2(L * 0.5, (v * 0.6) * W)];
    el('path', { d: polyD(pts), fill: 'none', stroke: t.nucSh, 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.8 }, grp);
  }
  const edge = (deg, out = 0) => { const a = (deg - ang) * D2R; const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R; const [px, py] = P2(L * Math.cos(a), W * Math.sin(a)); return [px + Math.cos(n) * out, py + Math.sin(n) * out, n / D2R]; };
  return { grp, x, y, r: L, edge, at: { tip: P2(L, 0), base: P2(-L, 0) } };
}
