//# allFunctionsCalledOnLoad
// Focus kit · the ground of a molecular close-up.
//   cellBand        one cell at molecular scale: its cytoplasm, a pale tint of its own hue (ground: words may sit on
//                   it), behind its membrane; it gives back the outer face, where the cell's molecules stand
//   fusedGranule    a lytic granule fused with such a cell's membrane and open to the cleft: the membrane runs on as the
//                   granule's wall, with perforin and granzymes inside it; or the same granule still closed, behind the membrane
//   contactGround   two such bands face to face across a cleft, SYN.gap apart, so that every kit pair meets: in a
//                   loupe, a window or a whole plate. It gives back both faces, the cleft, the chip rows and places
//                   for the two cells' names
//   sourceRing      the ring round the spot a close-up magnifies and the two lines that tie it to the window
// Edges are straight unless asked otherwise: `wave` bends both faces of a contact gently and alike, so the cleft keeps
// its width, and `turn` lets one cell's edge curve away from the contact. Membranes are drawn by glyphs.js (membrane,
// membranePath): the plain ribbon.
import { el, g, fx, D2R, clamp, uid, polyD, blobD, rng } from './svg.js';
import { INK, PEN, INK2, GRANULE, mix, tone, membraneTone, heroOf, quiet, inkAt } from './tokens.js';
import { membrane, membranePath, solid } from './glyphs.js';
import { perforin, granzyme } from './marks.js';
import { SYN } from './molecules.js';

const TAU = 2 * Math.PI;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/**
 * The gentle rise and fall of an edge along x, as a function x → dy. wave: px of amplitude, true (a tenth of the
 * membrane's thickness), or { amp, length, phase, still: [x, ...] }; `still` names the places where the edge is to
 * run level (where a cell's edge begins its turn).
 */
function waveOf(wave, th, s) {
  if (!wave) return null;
  const o = typeof wave === 'object' ? wave : {}, amp = typeof wave === 'number' ? wave : o.amp ?? th * 0.11;
  if (!amp) return null;
  const len = o.length ?? (s ? 44 * s : 11 * th), ph = o.phase ?? 0.9, still = o.still || [];
  const raw = (x) => amp * (0.62 * Math.sin((TAU * x) / len + ph) + 0.38 * Math.sin((TAU * x) / (0.47 * len) + 1.7 * ph + 1));
  const W = (x) => { let v = raw(x); for (const q of still) { const r = raw(q); v = r + (v - r) * smooth(Math.abs(x - q) / (0.25 * len)); } return v; };
  W.slope = (x) => Math.atan2(W(x + 1) - W(x - 1), 2) / D2R;
  W.spec = { amp, length: len, phase: ph, still };
  return W;
}
const entityOf = (c) => (c && typeof c === 'object' ? c.entity : c);

/**
 * cellBand(parent, { entity, y, dir, s, x0, x1, far, … }) → { grp, wash, membrane, tone, level, line, entity, dir, th, yf, y,
 *   x0, x1, face(x), foot(x), chip(x, r), name(anchor, o) }
 * One cell at molecular scale: its cytoplasm behind its membrane.
 *   entity  the cell: any name tone() knows ('cd8', 'cancer', 'dc', …)
 *   y       the height of its membrane's outer face, where its molecules' feet stand
 *   dir     the way its molecules grow, as they take it: -1 up (the cell lies below its face), 1 down (it lies above)
 *   s       px per nm; the bilayer is SYN.th * s thick (or th: its thickness in px)
 *   x0, x1  the stretch it is drawn along; far: the height its cytoplasm runs to (the edge of the box on its side)
 *   emph    the membrane's emphasis ('subject' | 'context' | 'faint'); the cytoplasm is the same tint at each
 *   wave    a gently curved edge: px of rise and fall, true, or { amp, length, phase } (see contactGround)
 *   turn    { x, r, side = 1 }: beyond x the edge curves away, on a centre-line radius r, to the right (side 1) or
 *           the left (-1), and runs on to `far`: a cell's edge where a drug needs room beyond it
 *   over    px by which membrane and cytoplasm run past x0, x1 and far (a band that slides, a clipped window). A curved
 *           edge that slopes at x0 or x1 needs none: its membrane runs past them by itself, for the box to cut upright
 *   depth   px of cytoplasm drawn behind the membrane instead of `far` (a slab under a short stretch)
 *   wash    another fill for the cytoplasm; fade: 0 to 1, how far it pales toward `far` (default 0: one flat tint)
 *   round   the box is a lens of this radius about (0, 0): the name's place is on its axis
 *   level   'bands' | 'line' names what the membrane is drawn as, where one scene's thicknesses fall either side of 16 px
 * face(x) → [x, y, deg]: the outer face at x and its slope; foot(x) → { x, y, dir }, to spread into a molecule's
 * options; chip(x) → [x, y]: the signal chip's place inside the cell, 2.8 nm behind the membrane; name(anchor) →
 * { x, y, anchor }: where the cell's name goes in capitals (a baseline), inside the band at its far edge. All in the
 * units of `parent`. `wash` is the cytoplasm's element (class fk-ground) and `membrane` the membrane's group; `tone`,
 * `level` and `line` (its centre line's points) are what it is painted with, for fusedGranule(), which opens it, and
 * `within` and `cleft` what cuts the picture and what colour lies before the band (contactGround() fills them in).
 */
export function cellBand(parent, { entity, y, dir = -1, s = null, th = null, x0, x1, far = null, emph = 'subject', wave = null, turn = null, over = 0, depth = null, wash = null, fade = 0, round = null, level = null, within = null, cleft = null }) {
  th = th ?? SYN.th * s;
  if (far == null && depth == null) throw new Error('focus cellBand: give far (where the cytoplasm ends) or depth');
  const grp = g(parent, { class: 'fk-band' }), inn = -dir;                       // inn: +1 when the cell lies below its face
  const W = typeof wave === 'function' ? wave : waveOf(turn && wave ? { ...(typeof wave === 'object' ? wave : { amp: wave === true ? th * 0.11 : wave }), still: [...((wave && wave.still) || []), turn.x] } : wave, th, s);
  const yEnd = depth != null ? y + inn * (th + depth) : far + inn * over, mt = membraneTone(entity, emph), xa = x0 - over, xb = x1 + over;
  const tint = wash || tone(entity).wash;
  // with `fade` the cytoplasm pales toward its far edge, in its own hue (never in a hero, whose fills are retoned as
  // flat colours)
  const paint = (yNear) => {
    if (!(fade > 0) || heroOf(parent) || Math.abs(yEnd - yNear) < 24) return tint;
    const id = uid(parent, 'cg'), gr = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: fx(yNear), x2: 0, y2: fx(yEnd) }, grp);
    el('stop', { offset: 0, 'stop-color': tint }, gr);
    el('stop', { offset: 1, 'stop-color': mix(tint, '#ffffff', Math.min(1, fade)) }, gr);
    return `url(#${id})`;
  };
  let washEl, memG, pts = null, line = null;
  if (!W && !turn) {
    const yc = y + (inn * th) / 2;
    washEl = el('rect', { x: xa, y: Math.min(yc, yEnd), width: xb - xa, height: Math.abs(yEnd - yc), fill: paint(yc), class: 'fk-ground' }, grp);
    memG = membrane(grp, xa, xb, yc, th, mt, { level });
    line = [[xa, yc], [xb, yc]];
  } else {
    // the centre line, west to east: the gently curved stretch, and at one end the quarter turn away from the cleft
    const yc = (x) => y + (W ? W(x) : 0) + (inn * th) / 2, step = Math.max(2, Math.min(6, th * 0.3));
    const a = turn && turn.side === -1 ? turn.x : xa, b = turn && turn.side !== -1 ? turn.x : xb;
    pts = [];
    for (let i = 0, n = Math.max(1, Math.ceil((b - a) / step)); i <= n; i++) { const x = a + ((b - a) * i) / n; pts.push([x, yc(x)]); }
    if (turn) {
      const sd = turn.side === -1 ? -1 : 1, r = turn.r, cy = yc(turn.x) + inn * r, arc = [];
      for (let i = 1, n = Math.max(6, Math.ceil((r * Math.PI) / 2 / step)); i <= n; i++) { const t = ((Math.PI / 2) * i) / n; arc.push([turn.x + sd * r * Math.sin(t), cy - inn * r * Math.cos(t)]); }
      if ((yEnd - cy) * inn > 0) arc.push([turn.x + sd * r, yEnd]);
      pts = sd > 0 ? pts.concat(arc) : arc.reverse().concat(pts);
    }
    const d = `M${pts.map((q) => `${fx(q[0])},${fx(q[1])}`).join('L')}L${fx(pts[pts.length - 1][0])},${fx(yEnd)}L${fx(pts[0][0])},${fx(yEnd)}Z`;
    washEl = el('path', { d, fill: paint(yc((a + b) / 2)), class: 'fk-ground' }, grp);
    // a band's end is square to its course, so on a slope one of its corners would stop short of the box's side: there
    // the membrane runs straight on until that corner is past it too (0.03: and the light on its leaflets, laid to the left)
    const past = (q, p) => { const dx = q[0] - p[0], k = dx && ((Math.abs((q[1] - p[1]) / dx) / 2 + 0.03) * th + 0.5) / Math.hypot(dx, q[1] - p[1]); return [q[0] + dx * k, q[1] + (q[1] - p[1]) * k]; };
    const n = pts.length - 1, left = !(turn && turn.side === -1), right = !(turn && turn.side !== -1);
    line = [...(left ? [past(pts[0], pts[1])] : []), ...pts, ...(right ? [past(pts[n], pts[n - 1])] : [])];
    memG = membranePath(grp, line, th, mt, { level }).grp;
  }
  const face = (x) => [x, y + (W ? W(x) : 0), W ? W.slope(x) : 0];
  const edge = far ?? yEnd;
  return {
    grp, wash: washEl, membrane: memG, tone: mt, level: memG.dataset.level, line, within, cleft, entity, dir, th, yf: y, y: y + (inn * th) / 2, x0, x1, pts, wave: W,
    face,
    foot: (x) => ({ x, y: face(x)[1], dir }),
    chip: (x, k = 2.8) => [x, face(x)[1] + inn * (th + (k * th) / SYN.th)],
    name: (anchor = round ? 'middle' : 'start', { inset = 12, edge: e = null } = {}) => ({
      x: round ? 0 : anchor === 'end' ? x1 - inset : anchor === 'middle' ? (x0 + x1) / 2 : x0 + inset,
      y: edge - inn * (e ?? (round ? (inn > 0 ? 18 : 28) : inn > 0 ? 10 : 20)), anchor,
    }),
  };
}

// ------------------------------------------------------------------ a granule open to the cleft
/** a line of points taken at even steps of ds and drawn smooth, sg px either way along it; its ends stay where they are */
function eased(pts, ds, sg) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = L[L.length - 1], n = Math.ceil(len / ds), m = Math.ceil((3 * sg * n) / len), Q = [];
  for (let i = 0, j = 1; i <= n; i++) {
    const d = (len * i) / n;
    while (j < L.length - 1 && L[j] < d) j++;
    const k = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    Q.push([0, 1].map((c) => pts[j - 1][c] + (pts[j][c] - pts[j - 1][c]) * k));
  }
  const W = Array.from({ length: 2 * m + 1 }, (_, i) => Math.exp(-0.5 * (((i - m) * len) / (n * sg)) ** 2)), sum = W.reduce((a, b) => a + b, 0);
  // past an end the line runs on as its own turn about that end, so that it leaves it straight
  const at = (i, c) => (i < 0 ? 2 * Q[0][c] - Q[Math.min(n, -i)][c] : i > n ? 2 * Q[n][c] - Q[Math.max(0, 2 * n - i)][c] : Q[i][c]);
  const X = new Float64Array(n + 2 * m + 1), Y = new Float64Array(n + 2 * m + 1);
  for (let i = -m; i <= n + m; i++) { X[i + m] = at(i, 0); Y[i + m] = at(i, 1); }
  return Q.map((_, i) => { let u = 0, v = 0; for (let j = 0; j <= 2 * m; j++) { u += W[j] * X[i + j]; v += W[j] * Y[i + j]; } return [u / sum, v / sum]; });
}
/** the same line with every bend tighter than a radius r opened to about that, so that a band along it folds nowhere */
function opened(Q, r) {
  const bends = (i) => {
    const a = Q[i - 2], b = Q[i], c = Q[i + 2], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
    return 2 * Math.abs(ux * vy - uy * vx) * r > Math.hypot(ux, uy) * Math.hypot(vx, vy) * Math.hypot(c[0] - a[0], c[1] - a[1]);
  };
  // a point's bend changes only when it or a second neighbour moved, so after the first round only those are looked at
  let look = Q.map((_, i) => i);
  for (let t = 0; t < 240; t++) {
    const tight = look.filter((i) => i > 1 && i < Q.length - 2 && bends(i));
    if (!tight.length) break;
    const to = tight.map((i) => { const a = Q[i - 1], b = Q[i], c = Q[i + 1]; return [(b[0] + (a[0] + c[0]) / 2) / 2, (b[1] + (a[1] + c[1]) / 2) / 2]; });
    tight.forEach((i, j) => { Q[i] = to[j]; });
    const near = new Set(); for (const i of tight) near.add(i - 2).add(i).add(i + 2);
    look = [...near].sort((a, b) => a - b);
  }
  return Q;
}
/** how far a granule's outline swells and falls about an even one; a from its lowest point */
const flaskK = (a, seed) => 1 + 0.04 * Math.sin(2 * a + 0.75 + (seed - 1) * 2.1) + 0.028 * Math.sin(3 * a + 2.3 + (seed - 1) * 1.3);
/**
 * The centre line of a fused granule's wall, from lip to lip, about (0, 0), the middle of its opening on the membrane's
 * own centre line: [u, v], v into the cell. n: half the opening's width there; lip: the radius the membrane turns up on;
 * Rx, Ry: the sac's; hc: its middle's height; lean: how far that lies to one side.
 */
function flaskLine({ n, lip, Rx, Ry, hc, lean, seed, th }) {
  const raw = [];
  const k = (a) => flaskK(a, seed);
  const body = (a) => [lean + Rx * k(a) * Math.sin(a), hc - Ry * k(a) * Math.cos(a)];           // a from the sac's lowest point, to the right
  const from = Math.asin(clamp((-n - lean) / Rx, -0.98, 0.98)), to = Math.asin(clamp((n - lean) / Rx, -0.98, 0.98)) - TAU;
  const lipL = lip * 1.1, lipR = lip * 0.94;
  raw.push([-n - lipL - 1.6 * th, 0]);
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); raw.push([-n - lipL + lipL * Math.sin(a), lipL - lipL * Math.cos(a)]); }
  for (let i = 0, m = 72; i <= m; i++) raw.push(body(from + ((to - from) * i) / m));
  for (let i = 8; i >= 0; i--) { const a = (i / 8) * (Math.PI / 2); raw.push([n + lipR - lipR * Math.sin(a), lipR - lipR * Math.cos(a)]); }
  raw.push([n + lipR + 1.6 * th, 0]);
  return opened(eased(raw, clamp(th * 0.09, 0.8, 3), 0.3 * th), 0.7 * th);
}
/** a molecule [x, y, kind, ang] as discs, its pen's line included: a granzyme is one, a perforin three along its rod */
const discsOf = ([x, y, k, ang], s) => {
  const pen = clamp(0.8 * s, 0.7, 1.1);
  return k === 'gz' ? [[x, y, 4.25 * s + pen]] : [-3.4, 0, 3.4].map((d) => [x + d * s * Math.sin(ang * D2R), y - d * s * Math.cos(ang * D2R), 2.35 * s + pen]);
};
/** how far a point lies inside a lens { cx, cy, r } or a box [x0, y0, x1, y1]; negative: outside it */
const insideOf = (f, x, y) => (!f ? 1e9 : Array.isArray(f) ? Math.min(x - f[0], f[2] - x, y - f[1], f[3] - y) : f.r - Math.hypot(x - f.cx, y - f.cy));
/** does a closed line of points go round (x, y) */
function goesRound(P, x, y) {
  let c = false, q = P[P.length - 1];
  for (const p of P) { if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]) c = !c; q = p; }
  return c;
}
/**
 * Puts perforin and granzymes one after another where none touches a wall, another, the picture's edge or what stands
 * beside their way. wall(x, y, r): the room between a disc and the walls (px, negative where it does not fit).
 * put(n, draw): of n places that draw() proposes the one with most room round it is taken, and returned; null: none has any.
 */
function placer({ s, wall, within }) {
  const taken = [], gap = 0.35 * s + 0.5, off = 0.6 * s + 0.6;
  const room = (q, more) => {
    if (insideOf(within, q[0], q[1]) < (q[2] === 'gz' ? 9 : 11) * s) return 0;   // its own length from the edge: none is cut to a sliver
    let m = 1e9;
    for (const [x, y, r] of discsOf(q, s)) {
      const w = Math.min(wall(x, y, r), more ? more(x, y, r) : 1e9);
      if (w < off) return 0;
      m = Math.min(m, 1.6 * w);
      for (const [u, v, k] of taken) { const d = Math.hypot(x - u, y - v) - k - r; if (d < gap) return 0; if (d < m) m = d; }
    }
    return m;
  };
  return (n, draw, { more = null, enough = 1e9 } = {}) => {
    let best = null, top = 0;
    for (let t = 0; t < n && top < enough; t++) { const q = draw(t), m = room(q, more); if (m > top) { best = q; top = m; } }
    if (best) taken.push(...discsOf(best, s));
    return best;
  };
}
/**
 * fusedGranule(parent, { band, x, rx, ry, open, … }) → { grp, inside, wall, loose, at, mouth, lead, near(x, y), box, s }
 * A lytic granule that has fused with a cell's membrane, at molecular scale: the membrane turns up at the opening, runs
 * round as the granule's wall and comes back, one bilayer all the way. Its pale matrix wells a little into the cleft; what
 * is left of its dense core lies at the back, and perforin and granzymes, packed there, thin toward the mouth.
 * (granule({ docked: true }) is the sign for the same event on a whole cell.)
 *   parent    null: the band's own group, so that it lies under every molecule that stands on the band, whenever it is drawn
 *   band      the cell: a cellBand() handle (contactGround().top). Its membrane is taken out and drawn anew with the
 *             opening in it; band.membrane is then the new one. A second granule on the same band is a second call: the
 *             membrane that carries both openings is drawn with the last of them, so give both one parent
 *   x         the middle of the opening
 *   rx, ry    half the sac's inside, across and into the cell (px; ry: 1.1 rx). With its wall it is 2 (rx + th) wide;
 *             box says how far it reaches
 *   open      the opening's width between its walls (default 0.75 rx, and wide enough for a granzyme)
 *   neck      px of neck between the lips and the sac (default half the membrane's thickness; less where room is short)
 *   lean      px by which the sac lies to one side of its opening (a large one, cut by a lens's edge)
 *   held      how many molecules lie in it, those on their way out included; fewer where its inside has no room for them.
 *             None touches the wall or another, however the sac leans, and none stands within its own length of the edge of `within`
 *   s         their scale, as perforin() and granzyme() take it (default by the band's scale and the sac's size)
 *   within    what cuts the picture: a lens { cx, cy, r } or a box [x0, y0, x1, y1], in the units of `parent` (default the
 *             band's own, which contactGround() knows). What is left of the core lies in the part that shows. Let an edge
 *             cut a sac's outer wall, not its dome: a granule that shows only its neck reads as a gap between two cells
 *   run       px across the cleft, from the outer face, over which those that have left it are strewn, thinning, at the
 *             same scale (0: none; payload() is the same crossing without a granule). They come as `loose`, one group
 *             each, in a group of their own; spread: how far to either side they keep (default 0.75 open)
 *   lane      the way that is free for them between what stands in the cleft: [x0, x1], or (y) → [x0, x1] where its sides
 *             are uneven. Each keeps wholly inside it
 *   closed    true: the granule just before it fuses, whole and close behind the membrane, its core still dense and
 *             nothing of its contents apart; the band's membrane stays. Draw both for a cross-fade
 *   keep      true: the band keeps its own membrane (band.membrane) underneath, and grp covers it, so for a cross-fade the
 *             figure fades grp in and nothing else. `cleft`: the colour before the band that it covers with (default the
 *             contactGround()'s, or a lens's paper)
 *   seed      another outline and another packing
 *   emph      its emphasis; the wall has the band's
 * inside: the group of what it holds, for its name; wall: the membrane's group (a closed one's own). at: the sac's
 * middle; mouth: the opening on the outer face, where what leaves it starts; lead: a point on its wall for a leader, on
 * the right; near(x, y): the point of its wall nearest to (x, y), for a leader from elsewhere; box: [x0, y0, x1, y1], its
 * wall included; loose: { grp, items: [{ grp, kind, x, y }] } with `run`, for a figure that sends them on their way.
 */
export function fusedGranule(parent, { band, x, rx, ry = 1.1 * rx, open = null, neck = null, lean = 0, held = 7, closed = false, keep = false, s = null, run = 0, spread = null, lane = null, within = band.within, cleft = band.cleft, emph = 'subject', seed = 1 }) {
  const th = band.th, inn = -band.dir, nm = th / SYN.th, G = quiet(GRANULE, emph), R = rng(seed * 31 + 5);
  s = s ?? clamp(Math.min(0.42 * nm, 0.066 * rx), 1.25, 6);
  open = open ?? Math.max(0.75 * rx, 8.6 * s);
  const n = (open + th) / 2, Rx = Math.max(rx + th / 2, n * 1.08), Ry = ry + th / 2, lip = Math.max(0.72 * th, 3);
  // the sac stands on its neck, and where it overhangs the membrane beside its opening it keeps clear of it
  const drop = (u) => { const q = (u - lean) / Rx; return Math.abs(q) < 1 ? Math.sqrt(1 - q * q) : 0; }, neckDrop = Math.min(...[-n, n].map((u) => Math.max(0.2, drop(u))));
  const hangs = Math.max(drop(-n - lip), drop(n + lip), Math.abs(lean) > n ? 1 : 0);
  const hc = Math.max(lip + (neck ?? 0.5 * th) + Ry * neckDrop, hangs && 1.55 * th + Ry * hangs);
  // on the page: the wall rides on the membrane's own line at the lips, and is level by the time it is a lip's height up
  const yL = (q) => band.face(q)[1] + (inn * th) / 2, y0 = yL(x);
  const P = ([u, v]) => [x + u, y0 + (yL(x + u) - y0) * (1 - smooth(v / lip)) + inn * v];
  const flask = flaskLine({ n, lip, Rx, Ry, hc, lean, seed, th });
  const grp = g(parent || band.grp, { class: 'fk-fused' }), inside = g(grp);
  const handle = (wall, wpts, at, mouth, loose = null) => {
    const out = wpts.filter((q) => (q[1] - y0) * inn > 0.2 * th), xs = out.map((q) => q[0]), ys = out.map((q) => q[1]);
    const near = (px, py) => { let b = out[0], m = 1e9; for (const q of out) { const l = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (l < m) { m = l; b = q; } } return [b[0], b[1]]; };
    return { grp, inside, wall, loose, at, mouth, lead: near(at[0] + 2 * Rx, at[1] + 0.3 * inn * Ry), near, s, box: [Math.min(...xs) - th / 2, Math.min(...ys) - th / 2, Math.max(...xs) + th / 2, Math.max(...ys) + th / 2] };
  };
  const lump = (u, v, r, a, sd, c = [0, 0]) => blobD(c[0] + u, c[1] + inn * v, (t) => r * (1 + a * Math.sin(2 * t + sd) + 0.6 * a * Math.sin(3 * t + 2 * sd) + 0.3 * a * Math.sin(5 * t + sd)), { n: 28 });
  if (closed) {
    // the same sac, its opening closed, its wall all but touching the membrane it is about to join
    const c = P([lean, 1.08 * th + Ry]), ring = Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * TAU, k = flaskK(a, seed); return [c[0] + Rx * k * Math.sin(a), c[1] - inn * Ry * k * Math.cos(a)]; });
    solid(inside, polyD(ring, true), { lit: G.base, sh: mix(G.base, G.deep, 0.75), ink: inkAt(emph) }, { size: 2 * Rx, line: false });
    const m = Math.min(rx, ry), side = R() < 0.5 ? -1 : 1;
    el('path', { d: lump(-0.2 * side * rx, -0.22 * ry, 0.56 * m, 0.06, seed + 1, c), fill: mix(G.deep, G.core, 0.45) }, inside);
    el('path', { d: lump(0.5 * side * rx, 0.42 * ry, 0.17 * m, 0.06, seed, c) + lump(-0.42 * side * rx, 0.6 * ry, 0.09 * m, 0.06, seed + 2, c) + lump(0.66 * side * rx, -0.3 * ry, 0.11 * m, 0.06, seed + 4, c), fill: mix(G.base, G.paper, 0.6), stroke: G.deep, 'stroke-width': 0.7 }, inside);
    return handle(membranePath(grp, ring, th, band.tone, { level: band.level, closed: true }).grp, ring, c, [x, y0 - (inn * th) / 2]);
  }

  // open: the membrane's line with the flask let into it, where it runs level under x
  const wall = flaskLine({ n, lip, Rx, Ry, hc, lean, seed, th }), wpts = wall.map(P), at = P([lean, hc]), was = band.line;
  let i0 = was.findIndex((q, i) => i < was.length - 1 && q[0] <= x && was[i + 1][0] > x && Math.abs(q[1] + ((was[i + 1][1] - q[1]) * (x - q[0])) / (was[i + 1][0] - q[0]) - y0) < 0.2 * th);
  if (i0 < 0) throw new Error(`focus fusedGranule: the band's membrane does not run under x = ${fx(x)}`);
  let i1 = i0 + 1;
  while (i0 > 0 && was[i0][0] > wpts[0][0] - 2) i0--;
  while (i1 < was.length - 1 && was[i1][0] < wpts[wpts.length - 1][0] + 2) i1++;
  // (a sac at the end of the band, its lip past it: the wall alone)
  band.line = [...(was[i0][0] < wpts[0][0] ? was.slice(0, i0 + 1) : []), ...wpts, ...(was[i1][0] > wpts[wpts.length - 1][0] ? was.slice(i1) : [])];
  // its inside: from lip to lip along the wall, and out over the face a little, as what it holds wells out
  const lipV = 0.3 * th, a0 = wall.findIndex((q) => q[1] > lipV), b0 = wall.length - 1 - wall.slice().reverse().findIndex((q) => q[1] > lipV), a = wpts[a0], b = wpts[b0];
  const V = (v) => y0 + inn * v, well = -(0.5 * th + clamp(0.3 * open, 0.3 * th, 0.7 * th)), half = (b[0] - a[0]) / 2, C = (...q) => q.map(fx).join(',');
  const matrix = mix(G.paper, G.base, 0.14);
  // over a membrane that stays: the cleft's colour from lip to lip, or its edge would show under the lips
  if (keep) {
    const X = Array.from({ length: 13 }, (_, i) => wpts[0][0] + ((wpts[wpts.length - 1][0] - wpts[0][0]) * i) / 12);
    el('path', { d: polyD([...X.map((q) => [q, yL(q) - inn * (0.52 * th + 1)]), ...X.reverse().map((q) => [q, yL(q) + (inn * th) / 2])], true), fill: cleft || INK.paper }, inside);
  }
  el('path', { d: `${polyD(wpts.slice(a0, b0 + 1))}C${C(b[0] + 0.05 * th, V(0.62 * well))} ${C(x + 0.56 * half, V(well))} ${C(x + 0.05 * half, V(well))}S${C(a[0] - 0.02 * th, V(0.6 * well))} ${C(...a)}Z`, fill: matrix }, inside);
  // the room in it: from its wall's line, on the inner side; before the membrane, from the lips
  const lumen = wpts.slice(a0, b0 + 1), line = wpts.filter((_, i) => i % 2 === 0);
  const off = (px, py) => { let d = 1e9; for (const q of line) { const l = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (l < d) d = l; } return Math.sqrt(d) - th / 2; };
  const wallRoom = (px, py, r) => ((py - y0) * inn > lipV && !goesRound(lumen, px, py) ? -1 : off(px, py) - r);
  // the part of it that shows: its size, its middle and its reach either way
  const seen = [], bx = [at[0] - 1.1 * Rx, at[0] + 1.1 * Rx], by = [y0, at[1] + 1.1 * inn * Ry], cell = [(bx[1] - bx[0]) / 22, (by[1] - by[0]) / 22];
  let all = 0;
  for (let i = 0; i < 22; i++) for (let j = 0; j < 22; j++) { const q = [bx[0] + (i + 0.5) * cell[0], by[0] + (j + 0.5) * cell[1]]; if (wallRoom(q[0], q[1], 0) > 0) { all++; if (insideOf(within, ...q) > 0) seen.push(q); } }
  const area = seen.length * Math.abs(cell[0] * cell[1]), mean = (k) => seen.reduce((v, q) => v + q[k], 0) / (seen.length || 1);
  // what is left of its dense core: two uneven lumps at the back, coming apart; in a sac that is cut, in the part that shows
  let core = at, cr = [Rx, Ry];
  if (seen.length && seen.length < 0.97 * all) { core = [mean(0), mean(1)]; cr = [0, 1].map((k) => 1.8 * Math.sqrt(seen.reduce((v, q) => v + (q[k] - core[k]) ** 2, 0) / seen.length)); }
  const m = Math.min(...cr);
  el('path', { d: [[-0.32, 0.06, 0.5, 1], [0.38, 0.26, 0.33, 4], [0.24, -0.34, 0.1, 2], [-0.12, -0.62, 0.07, 3]].map(([u, v, r, sd]) => {
    const k = core === at ? r * m : Math.min(r * m, wallRoom(core[0] + u * cr[0], core[1] + inn * v * cr[1], 0) + 0.3 * th);
    return k > 1 ? lump(u * cr[0], v * cr[1], k, 0.15, sd + seed - 1, core) : '';
  }).join(''), fill: mix(matrix, G.base, 0.5) }, inside);
  // perforin and granzymes: some on their way out, one behind the other down the neck, the rest packed in the sac, till
  // they fill not quite half its room
  const place = placer({ s, wall: wallRoom, within });
  const show = (p, [px, py, k, ang]) => (k === 'pf' ? perforin(p, { x: px, y: py, ang, s, emph }) : granzyme(p, { x: px, y: py, s: 0.86 * s, emph }));
  const neckTop = hc - Ry * neckDrop, few = Math.min(3, Math.round(0.4 * held)), step = Math.max(11.4 * s, (neckTop + 0.5 * th) / Math.max(1, few - 1)), n1 = Math.min(held, 1 + Math.round((0.45 * area) / (50 * s * s)));
  let count = 0;
  const hold = (q) => { if (q) { show(inside, q); count++; } };
  for (let i = 0; i < few && (!i || i * step < neckTop + 0.6 * th); i++) {
    const u = Math.max(0, open / 2 - 5.2 * s) * [0.55, -0.7, 0.6][i], v = i * step - 0.42 * th;
    hold(place(40, (t) => [x + u + (R() - 0.5) * 0.12 * t * s, V(v + (R() - 0.5) * 0.12 * t * s), i % 2 ? 'gz' : 'pf', [20, 0, -26][i]], { enough: 0.01 }));
  }
  for (let i = 0, k = n1 - count; i < k; i++) hold(place(220, () => [at[0] + (2 * R() - 1) * Rx, at[1] + (2 * R() - 1) * Ry, i % 2 ? 'pf' : 'gz', R() * 360]));
  // what has left it, one after another to either side, farther apart the farther it has come
  let loose = null;
  if (run > 0) {
    loose = { grp: g(null, { class: 'fk-loose' }), items: [] };
    const w = spread ?? 0.75 * open, n2 = Math.max(2, Math.round(run / (10 * s))), v0 = 0.5 * th + 5 * s, sides = typeof lane === 'function' ? lane : () => lane, end = 0.5 * th + run;
    const clear = (px, py, r) => { const e = sides(py); return Math.min(end + (py - y0) * inn - r, e ? Math.min(px - e[0], e[1] - px) - r : 1e9); };
    for (let i = 0; i < n2; i++) {
      const v = v0 + (run - 5 * s) * (i / n2) ** 0.9, k = i % 2 ? 'pf' : 'gz', e = sides(V(-v)) || [-1e9, 1e9], xa = Math.max(x - w, e[0] + 3 * s), xb = Math.min(x + w, e[1] - 3 * s);
      const q = place(90, () => [xa + R() * (xb - xa), V(-v - (R() - 0.5) * 8 * s), k, (R() - 0.5) * 130], { more: clear, enough: 5 * s });
      if (!q) continue;
      const one = g(loose.grp);
      show(one, q); loose.items.push({ grp: one, kind: k, x: q[0], y: q[1] });
    }
  }
  // the membrane, opened: one group for the band, whichever granule was the last to open it
  if (!keep && band.membrane !== band.opened) band.membrane.remove();
  const mem = band.opened || g(null);
  grp.append(mem);
  mem.replaceChildren(membranePath(mem, band.line, th, band.tone, { level: band.level }).grp);
  band.opened = mem;
  if (!keep) band.membrane = mem;
  if (loose) grp.append(loose.grp);
  return handle(mem, wpts, at, [x, y0 - (inn * th) / 2], loose);
}

/**
 * contactGround(parent, { box: [x0, y0, x1, y1], s, top, bottom, … }) → { grp, s, th, yT, yB, yTf, yBf, yChip, yMid,
 *   top, bottom, cleft, lanes, at(x), foot(side, x), names }
 * The ground of a contact at molecular scale: the upper cell's cytoplasm and membrane, the cleft, the lower cell's
 * membrane and cytoplasm, the two outer faces SYN.gap * s apart, so that every kit pair meets across the cleft
 * (the T-cell receptor on peptide–MHC, PD-1 on PD-L1, CD8 on α3).
 *   box     what it fills, in the units of `parent`: a loupe's inner ([-R, -R, R, R], with `round: R`), a magnifier's
 *           window, or a whole plate ([L.x0, 0, L.x1, L.h])
 *   s       px per nm
 *   top, bottom   the two cells: an entity name, or { entity, emph, turn, wash, x0, x1 } (cellBand's options; emph is
 *           the membrane's), or several of these side by side (an array: two T cells on one dendritic cell), or
 *           null: no cell on that side, the cleft's ground runs on to the box's edge
 *   y       the middle of the cleft (default the box's middle); or face: the upper cell's outer face
 *   gap     nm between the outer faces (default SYN.gap, 18)
 *   wave    gently curved edges: px of rise and fall, true, or { amp, length, phase }. Both faces bend alike, so
 *           the cleft keeps its width; stand molecules with foot(side, x)
 *   cleft   a fill for the cleft and whatever else of the box no cell covers (a plate, whose own colour is not the
 *           paper's; tissue beyond a lone cell); in a loupe or a window leave it out
 *   lanes   x positions of hairlines across the cleft, parting one pair from the next
 *   over    px by which the bands run past the box (bands that slide: a cell held off, then let down)
 *   level, fade, round   as cellBand's
 * yT, yB: the membranes' centre lines; yTf, yBf: their outer faces (feet: dir 1 from yTf, -1 from yBf); yChip: the
 * signal-chip row in the upper cell; yMid: the cleft's middle. The same names as synapseBands(s), moved to the box.
 * With a wave they are the mean heights: at(x) → { yTf, yBf, yT, yB, yChip, yMid, deg } gives them at x, and
 * foot('top' | 'bottom', x) → { x, y, dir } a molecule's foot there.
 * top, bottom: the cellBand handles (each band in its own group, to slide or fade; null without a cell; an array for
 * several). cleft: { y0, y1, el }. names: { top, bottom }, each { x, y, anchor }: where a cell's name goes (capitals,
 * the baseline), at the box's upper and lower left, or on a lens's axis.
 */
export function contactGround(parent, { box, s, top = 'cd8', bottom = 'cancer', y = null, face = null, gap = SYN.gap, wave = null, cleft = null, lanes = [], over = 0, level = null, fade = 0, round = null }) {
  const [x0, y0, x1, y1] = box, th = SYN.th * s, G = gap * s;
  const yTf = face != null ? face : (y != null ? y : (y0 + y1) / 2) - G / 2, yBf = yTf + G, yT = yTf - th / 2, yB = yBf + th / 2;
  const grp = g(parent, { class: 'fk-contact' });
  const sides = (c) => (c == null ? [] : Array.isArray(c) ? c : [c]).map((q) => (typeof q === 'object' ? q : { entity: q }));
  const T = sides(top), B = sides(bottom);
  // one wave for both faces, level where either cell's edge begins to turn
  const W = waveOf(wave ? { ...(typeof wave === 'object' ? wave : { amp: wave === true ? th * 0.11 : wave }), still: [...T, ...B].filter((q) => q.turn).map((q) => q.turn.x) } : null, th, s);
  let cleftEl = null;
  // the cleft's fill lies under both bands across the whole box, so it also fills beyond an edge that turns away
  if (cleft) cleftEl = el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: cleft, class: 'fk-ground' }, grp);
  const within = round ? { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, r: round } : box;
  const band = (q, dir) => cellBand(grp, { x0, x1, s, over, level, fade, round, within, cleft, ...q, y: dir > 0 ? yTf : yBf, dir, far: dir > 0 ? y0 : y1, wave: W });
  const bot = B.map((q) => band(q, -1)), up = T.map((q) => band(q, 1));
  const laneEls = lanes.map((x) => el('line', { x1: x, x2: x, y1: yTf + (W ? W(x) : 0), y2: yBf + (W ? W(x) : 0), stroke: INK.lead, 'stroke-width': 1 }, grp));
  const yChip = yT - th / 2 - 2.8 * s;
  const at = (x) => { const w = W ? W(x) : 0; return { yTf: yTf + w, yBf: yBf + w, yT: yT + w, yB: yB + w, yChip: yChip + w, yMid: (yTf + yBf) / 2 + w, deg: W ? W.slope(x) : 0 }; };
  const one = (a, c) => (Array.isArray(c) ? a : a[0] || null);
  const nameAt = (dir) => (round ? { x: 0, y: dir > 0 ? y0 + 28 : y1 - 18, anchor: 'middle' } : { x: x0 + 12, y: dir > 0 ? y0 + 20 : y1 - 10, anchor: 'start' });
  return {
    grp, s, th, gap, yT, yB, yTf, yBf, yChip, yMid: (yTf + yBf) / 2,
    top: one(up, top), bottom: one(bot, bottom), cleft: { y0: yTf, y1: yBf, el: cleftEl }, lanes: laneEls, at, wave: W,
    foot: (side, x) => ({ x, y: side === 'top' ? at(x).yTf : at(x).yBf, dir: side === 'top' ? 1 : -1 }),
    names: { top: nameAt(1), bottom: nameAt(-1) },
  };
}

// ------------------------------------------------------------------ the source of a close-up
const SIDES = { left: [[0, 0], [0, 1]], right: [[1, 0], [1, 1]], top: [[0, 0], [1, 0]], bottom: [[0, 1], [1, 1]] };
/** the two points a close-up's lines run to: a window's corners on the side that faces the source (or `side`), drawn
 *  in by `inset` along that side; a lens's two tangent points come with their lines, in linesOf */
function endsOf(src, to, side, inset) {
  if (Array.isArray(to)) return to;
  const sx = src.x ?? (src.x0 + src.x1) / 2, sy = src.y ?? (src.y0 + src.y1) / 2;
  let sd = side;
  if (!SIDES[sd]) {
    const dx = (sx - (to.x + to.w / 2)) / (to.w / 2), dy = (sy - (to.y + to.h / 2)) / (to.h / 2);
    sd = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'top' : 'bottom';
  }
  const along = sd === 'left' || sd === 'right' ? [0, 1] : [1, 0];
  return SIDES[sd].map(([u, v], i) => [to.x + u * to.w + along[0] * inset * (i ? -1 : 1), to.y + v * to.h + along[1] * inset * (i ? -1 : 1)]);
}
function linesOf(src, to, side, inset, ring) {
  if (src.x0 != null) {   // a boxed source: from its two corners on the side that faces the window
    const ends = endsOf(src, to, side, inset), cx = (src.x0 + src.x1) / 2, cy = (src.y0 + src.y1) / 2, mx = (ends[0][0] + ends[1][0]) / 2, my = (ends[0][1] + ends[1][1]) / 2;
    const horiz = Math.abs(ends[0][1] - ends[1][1]) < Math.abs(ends[0][0] - ends[1][0]);
    const from = horiz ? [[src.x0, my > cy ? src.y1 : src.y0], [src.x1, my > cy ? src.y1 : src.y0]] : [[mx > cx ? src.x1 : src.x0, src.y0], [mx > cx ? src.x1 : src.x0, src.y1]];
    return from.map((f, i) => [f, ends[i]]);
  }
  const r = ring ? src.r : 0;
  if (to && to.cx != null) {   // a lens: the two outer tangents of the two circles
    const dx = to.cx - src.x, dy = to.cy - src.y, d = Math.hypot(dx, dy);
    if (d <= Math.abs(r - to.r)) return [];
    const phi = Math.atan2(dy, dx), beta = Math.acos((r - to.r) / d);
    return [1, -1].map((k) => { const t = phi + k * beta, c = Math.cos(t), si = Math.sin(t); return [[src.x + r * c, src.y + r * si], [to.cx + to.r * c, to.cy + to.r * si]]; });
  }
  // a window or two points: each line leaves the ring where it is tangent to it, on its own outer side
  const ends = endsOf(src, to, side, inset);
  return ends.map((e, i) => {
    const o = ends[1 - i], dx = e[0] - src.x, dy = e[1] - src.y, d = Math.hypot(dx, dy);
    if (d <= r) return [[src.x, src.y], e];
    const sg = Math.sign(dx * (o[1] - src.y) - dy * (o[0] - src.x)) || 1, t = Math.atan2(dy, dx) - sg * Math.acos(r / d);
    return [[src.x + r * Math.cos(t), src.y + r * Math.sin(t)], e];
  });
}
/**
 * sourceRing(parent, { x, y, r, to, side, inset, ring, color }) → { grp, ring, lines, set(o) }
 * The source of a close-up: a dashed ring in the pen's ink round the spot that is magnified, and two hairlines from
 * it to the close-up. loupe() and magnifier() draw theirs with it (their `from`).
 *   x, y, r  the spot; or x0, y0, x1, y1: a boxed source (a stretch of DNA, a row), drawn as a dashed box
 *   to       the close-up: a window { x, y, w, h }, whose two corners on the side facing the source the lines run
 *            to (`side`: 'left' | 'right' | 'top' | 'bottom' names it instead; `inset` draws the ends in from the
 *            corners); a lens { cx, cy, r }: its two outer tangents; two points [[x, y], [x, y]]; or null: the ring
 *            alone
 *   ring     false: the lines alone, meeting at the spot (a source that has gone)
 * Draw it under the window. ring: the ring's element (a <circle>, or a <rect> round a boxed source; null without
 * one); lines: the two <line>s (x1, y1 on the source). set({ x, y, r, to, side, inset }) moves source or window by
 * setting attributes, for a source that moves each frame.
 */
export function sourceRing(parent, { x, y, r = 12, x0 = null, y0 = null, x1 = null, y1 = null, to = null, side = 'auto', inset = 0, ring = true, color = PEN }) {
  const grp = g(parent, { class: 'fk-source' });
  let S = x0 != null ? { x0, y0, x1, y1 } : { x, y, r }, O = { to, side, inset };
  const line = () => el('line', { stroke: color === PEN ? INK2 : color, 'stroke-width': 0.75 }, grp);
  const lines = to ? [line(), line()] : [];
  const dash = { fill: 'none', stroke: color, 'stroke-width': 1, 'stroke-dasharray': '2.8 2.3' };
  const ringEl = !ring ? null : S.x0 != null ? el('rect', { ...dash, rx: 4 }, grp) : el('circle', dash, grp);
  const place = () => {
    if (ringEl && S.x0 != null) { ringEl.setAttribute('x', fx(S.x0)); ringEl.setAttribute('y', fx(S.y0)); ringEl.setAttribute('width', fx(S.x1 - S.x0)); ringEl.setAttribute('height', fx(S.y1 - S.y0)); }
    else if (ringEl) { ringEl.setAttribute('cx', fx(S.x)); ringEl.setAttribute('cy', fx(S.y)); ringEl.setAttribute('r', fx(S.r)); }
    if (!O.to) return;
    const L = linesOf(S, O.to, O.side, O.inset, !!ringEl);
    lines.forEach((ln, i) => { const q = L[i] || [[0, 0], [0, 0]]; ln.setAttribute('x1', fx(q[0][0])); ln.setAttribute('y1', fx(q[0][1])); ln.setAttribute('x2', fx(q[1][0])); ln.setAttribute('y2', fx(q[1][1])); });
  };
  place();
  return { grp, ring: ringEl, lines, set(o = {}) { const { to: t, side: sd, inset: ins, ...src } = o; S = { ...S, ...src }; if (t !== undefined) O.to = t; if (sd !== undefined) O.side = sd; if (ins !== undefined) O.inset = ins; place(); } };
}
