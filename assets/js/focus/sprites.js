//# allFunctionsCalledOnLoad
// Focus kit · canvas sprites, for crowds of 150 cells or more (docs/PLAN.md §5).
//
// A crowd is drawn with the kit's own glyphs. Each glyph (killerT, healthyCell, virus, a mark...) is
// drawn once into a hidden SVG, read back as canvas operations (Path2D shapes, fills, strokes, clip
// paths, group opacity) and painted into one bitmap per kind, variant, direction and emphasis, at the
// stage's pixel density (devicePixelRatio, capped at 2). A frame is then one drawImage per cell, at a
// whole device pixel, so a still crowd is as crisp as the SVG it came from: the same flat shapes, the
// same value rule, the same light from the upper left (bitmaps are never rotated; a cell whose shape
// has a direction is pre-drawn in `dirs` directions instead).
//
// The canvas sits under the figure's root SVG (focusStage), so labels, name cards and the few subject
// cells drawn as SVG stay on top. It is drawn only when asked (draw, or wake while something moves),
// never while the figure is off-screen or its tab hidden, and a hit-test lets namer() name its cells.
// API: README.md ("Canvas sprites").
import { NS } from './svg.js';
import { later } from './motion.js';
import { UNSEEN } from './stage.js';

const TAU = Math.PI * 2;
const DPR_MAX = 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** emphasis as a number, so a crowd can cross-fade between its bitmaps: 0 faint, 1 context, 2 subject */
export const EMPH_LEVEL = Object.freeze({ faint: 0, context: 1, subject: 2 });
const LEVEL_NAME = ['faint', 'context', 'subject'];

// ------------------------------------------------------------------ SVG → canvas operations
let lab = null;
/** the hidden SVG glyphs are measured and read in (class fk-svg, so the kit's CSS applies) */
function labRoot() {
  if (lab && lab.isConnected) return lab;
  lab = document.createElementNS(NS, 'svg');
  lab.setAttribute('class', 'fk-svg fk-sprite-lab');
  lab.setAttribute('aria-hidden', 'true');
  lab.setAttribute('focusable', 'false');
  lab.setAttribute('width', '0');
  lab.setAttribute('height', '0');
  Object.assign(lab.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', overflow: 'hidden', pointerEvents: 'none' });
  document.body.appendChild(lab);
  return lab;
}

const SKIP = new Set(['clippath', 'defs', 'title', 'desc', 'mask', 'pattern', 'lineargradient', 'radialgradient', 'filter', 'style', 'script', 'metadata']);
const num = (el, a) => { const v = el[a]?.baseVal; return v ? (typeof v.value === 'number' ? v.value : 0) : parseFloat(el.getAttribute(a)) || 0; };
const SHAPES = {
  path: (el) => { const d = el.getAttribute('d'); return d ? new Path2D(d) : null; },
  circle: (el) => { const r = num(el, 'r'); if (!(r > 0)) return null; const p = new Path2D(); p.arc(num(el, 'cx'), num(el, 'cy'), r, 0, TAU); return p; },
  ellipse: (el) => { const rx = num(el, 'rx'), ry = num(el, 'ry'); if (!(rx > 0 && ry > 0)) return null; const p = new Path2D(); p.ellipse(num(el, 'cx'), num(el, 'cy'), rx, ry, 0, 0, TAU); return p; },
  rect: (el) => {
    const x = num(el, 'x'), y = num(el, 'y'), w = num(el, 'width'), h = num(el, 'height');
    if (!(w > 0 && h > 0)) return null;
    let rx = el.hasAttribute('rx') ? num(el, 'rx') : el.hasAttribute('ry') ? num(el, 'ry') : 0;
    let ry = el.hasAttribute('ry') ? num(el, 'ry') : rx;
    rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
    const p = new Path2D();
    if (!rx || !ry) { p.rect(x, y, w, h); return p; }
    p.moveTo(x + rx, y); p.lineTo(x + w - rx, y); p.ellipse(x + w - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0);
    p.lineTo(x + w, y + h - ry); p.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, Math.PI / 2);
    p.lineTo(x + rx, y + h); p.ellipse(x + rx, y + h - ry, rx, ry, 0, Math.PI / 2, Math.PI);
    p.lineTo(x, y + ry); p.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 1.5); p.closePath();
    return p;
  },
  line: (el) => { const p = new Path2D(); p.moveTo(num(el, 'x1'), num(el, 'y1')); p.lineTo(num(el, 'x2'), num(el, 'y2')); return p; },
  polyline: (el) => poly(el, false),
  polygon: (el) => poly(el, true),
};
function poly(el, close) {
  const n = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
  if (n.length < 4) return null;
  const p = new Path2D();
  for (let i = 0; i + 1 < n.length; i += 2) (i ? p.lineTo : p.moveTo).call(p, n[i], n[i + 1]);
  if (close) p.closePath();
  return p;
}
function matrixOf(el) {
  const t = el.transform && el.transform.baseVal;
  if (!t || !t.numberOfItems) return null;
  const m = t.consolidate().matrix;
  return m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && m.e === 0 && m.f === 0 ? null : [m.a, m.b, m.c, m.d, m.e, m.f];
}
const paintOf = (v) => (!v || v === 'none' || v.startsWith('url(') ? null : v);
const scaleOf = (m) => (m ? Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) : 1);

/** the clip path an element references, as one Path2D in the element's user space */
function clipOf(el, host) {
  const ref = el.getAttribute('clip-path');
  const id = ref && /url\(\s*['"]?#([^'")\s]+)/.exec(ref)?.[1];
  if (!id) return null;
  const cp = host.querySelector(`#${CSS.escape(id)}`);
  if (!cp) return null;
  const path = new Path2D();
  let rule = 'nonzero', any = false;
  for (const ch of cp.children) {
    const make = SHAPES[ch.tagName.toLowerCase()];
    const p = make && make(ch);
    if (!p) continue;
    const m = matrixOf(ch);
    path.addPath(p, m ? new DOMMatrix(m) : undefined);
    if (getComputedStyle(ch).clipRule === 'evenodd') rule = 'evenodd';
    any = true;
  }
  return any ? { path, rule } : null;
}

let warnedText = false;
function readTree(node, host, out, st) {
  for (const ch of node.children) {
    const tag = ch.tagName.toLowerCase();
    if (SKIP.has(tag)) continue;
    const cs = getComputedStyle(ch);
    if (cs.display === 'none') continue;
    const m = matrixOf(ch);
    const o = parseFloat(cs.opacity);
    const op = { m, o: Number.isFinite(o) ? o : 1, clip: clipOf(ch, host) };
    if (op.o <= 0) continue;
    if (tag === 'g' || tag === 'a' || tag === 'svg') {
      const kids = [];
      readTree(ch, host, kids, { k: st.k * scaleOf(m) });
      if (!kids.length) continue;
      out.push({ ...op, t: 'g', kids, n: count(kids) });
    } else if (SHAPES[tag]) {
      if (cs.visibility === 'hidden') continue;
      const path = SHAPES[tag](ch);
      if (!path) continue;
      const fill = tag === 'line' || tag === 'polyline' ? null : paintOf(cs.fill);
      const stroke = paintOf(cs.stroke);
      const sw = parseFloat(cs.strokeWidth) || 0;
      if (!fill && !(stroke && sw > 0)) continue;
      // each computed value read costs a call into the browser: read the fill's only for a fill and the
      // stroke's only for a stroke (paintOps reads nothing else)
      const stroked = !!stroke && sw > 0;
      const da = stroked ? cs.strokeDasharray : null;
      const dash = da && da !== 'none' ? da.split(/[\s,]+/).map(parseFloat).filter((v) => v >= 0) : null;
      out.push({
        ...op, t: 's', path,
        fill, rule: fill && cs.fillRule === 'evenodd' ? 'evenodd' : 'nonzero', fo: fill ? parseFloat(cs.fillOpacity) || (cs.fillOpacity === '0' ? 0 : 1) : 1,
        stroke: stroked ? stroke : null, sw, so: stroked ? (cs.strokeOpacity === '0' ? 0 : parseFloat(cs.strokeOpacity) || 1) : 1,
        cap: (stroked && cs.strokeLinecap) || 'butt', join: (stroked && cs.strokeLinejoin) || 'miter', miter: (stroked && parseFloat(cs.strokeMiterlimit)) || 4,
        dash: dash && dash.some((v) => v > 0) ? dash : null, dashOff: (stroked && parseFloat(cs.strokeDashoffset)) || 0,
      });
      if (stroke && sw > 0) st.sw = Math.max(st.sw || 0, sw * st.k * scaleOf(m));
    } else if (tag === 'text' && !warnedText) {
      warnedText = true;
      console.warn('[focus sprites] text is not drawn on canvas sprites; label crowd cells in the root SVG');
    }
  }
  return out;
}
const count = (ops) => ops.reduce((n, op) => n + (op.t === 'g' ? op.n : 1), 0);

/**
 * glyph(draw, opts) → { ops, box: { x0, y0, x1, y1 }, r, at, kind }
 * Draws a kit glyph (any (parent, opts) function: F.killerT, F.healthyCell, F.virus...) once in the
 * hidden SVG at the origin (opts.x = opts.y = 0 unless given) and reads it back as canvas operations.
 * box: its bounds in user units, padded for strokes. r and at: the glyph's own (its radius and named
 * points, relative to the origin). Pure data: render it with raster() or paintOps().
 */
export function glyph(draw, opts = {}) { return drawGlyphs([[draw, opts]])[0]; }

/** glyph() for several [draw, opts] at once: all drawn first, then all read, so the browser styles and
 *  lays them out once rather than once per glyph */
function drawGlyphs(specs) {
  const host = labRoot();
  const made = [];
  try {
    for (const [draw, opts] of specs) {
      const grp = document.createElementNS(NS, 'g');
      host.appendChild(grp);
      made.push({ grp, draw, res: null });
      made[made.length - 1].res = draw(grp, { x: 0, y: 0, ...opts }) || {};
    }
    return made.map(({ grp, draw, res }) => {
      const st = { k: 1, sw: 0 };
      const ops = readTree(grp, host, [], st);
      let b;
      try { b = grp.getBBox(); } catch { b = { x: -10, y: -10, width: 20, height: 20 }; }
      const pad = st.sw / 2 + 1.5;
      return {
        ops, kind: draw.name || 'glyph', r: res.r ?? Math.max(b.width, b.height) / 2, at: res.at || null,
        box: { x0: b.x - pad, y0: b.y - pad, x1: b.x + b.width + pad, y1: b.y + b.height + pad },
      };
    });
  } finally {
    for (const m of made) m.grp.remove();
  }
}

// group opacity over more than one shape is composited as one layer, as SVG does (a cell drawn at
// opacity 0.5 must not show its nucleus through its body); layers are reused per nesting depth
const layers = [];
function layerFor(depth, w, h) {
  let c = layers[depth];
  if (!c) { c = document.createElement('canvas'); layers[depth] = c; }
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  return { c, g };
}

/** paint canvas operations (from glyph()) into a 2D context with its current transform */
export function paintOps(g, ops, alpha = 1, depth = 0) {
  for (const op of ops) {
    const a = alpha * op.o;
    if (a <= 0.002) continue;
    g.save();
    if (op.m) g.transform(op.m[0], op.m[1], op.m[2], op.m[3], op.m[4], op.m[5]);
    if (op.clip) g.clip(op.clip.path, op.clip.rule);
    if (op.t === 's') shape(g, op, a);
    else if (op.o < 1 && op.n > 1) {
      const W = g.canvas.width, H = g.canvas.height;
      const L = layerFor(depth, W, H);
      L.g.setTransform(g.getTransform());
      paintOps(L.g, op.kids, 1, depth + 1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = a;
      g.drawImage(L.c, 0, 0, W, H, 0, 0, W, H);
    } else paintOps(g, op.kids, a, depth);
    g.restore();
  }
}
function shape(g, op, a) {
  if (op.fill && op.fo > 0) {
    g.globalAlpha = a * op.fo;
    g.fillStyle = op.fill;
    g.fill(op.path, op.rule);
  }
  if (op.stroke && op.so > 0) {
    g.globalAlpha = a * op.so;
    g.strokeStyle = op.stroke;
    g.lineWidth = op.sw;
    g.lineCap = op.cap;
    g.lineJoin = op.join;
    g.miterLimit = op.miter;
    g.setLineDash(op.dash || []);
    g.lineDashOffset = op.dashOff;
    g.stroke(op.path);
  }
}

/**
 * raster(gl, S) → { img, x0, y0, w, h, S }: the glyph painted into a canvas at S device px per unit.
 * Draw it with its origin at (x, y) units: drawImage(img, (x + x0) * S, (y + y0) * S) in device px.
 */
export function raster(gl, S) {
  const { x0, y0, x1, y1 } = gl.box;
  const px0 = Math.floor(x0 * S), py0 = Math.floor(y0 * S);
  const w = Math.max(1, Math.ceil(x1 * S) - px0), h = Math.max(1, Math.ceil(y1 * S) - py0);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.setTransform(S, 0, 0, S, -px0, -py0);
  paintOps(g, gl.ops);
  return { img: c, px0, py0, w, h, S };
}

// ------------------------------------------------------------------ the crowd
/**
 * const crowd = crowd(ctx, { kinds, names, ground, onFrame, minHit = 24, maxDpr = 2 })
 *   kinds    { key: { draw, opts, variants = 1, seeds, dirs = 0, dirKey = 'polarity', emph, name, gloss, fill } }
 *            draw: a kit glyph function; opts: its options (r, kind, state...). variants: how many
 *            seeds to pre-draw (opts.seed + i; or `seeds: [..]`). dirs: pre-draw this many directions
 *            of a directional shape (opts[dirKey] = i * 360 / dirs), picked by agent.dir; never
 *            rotated, so the light stays put. emph: which of 'subject', 'context', 'faint' to pre-draw
 *            (default all three). name, gloss, fill: the name card, when names is given.
 *   names    a namer(): hover, tap and keyboard name crowd cells like SVG entities
 *   ground   (parent, L) => void: kit art drawn under the crowd (painted into the canvas, so it must
 *            not need text); redrawn on layout and scale changes
 *   onFrame  (dt) => boolean: the figure's step while the crowd is awake; return true while anything
 *            still moves (the loop stops when it returns false). dt === null means "jump to the end
 *            state" (reduced motion: wake() calls onFrame(null) once, then draws)
 * Inside focusStage's draw(root, L), after placing the agents: crowd.layout(root, L, agents).
 * Agents are the figure's own objects: { kind, x, y, e = 1, v = 0, dir = 0, alpha = 1, hidden, scale }
 *   (x, y) in root units; e the emphasis 0 faint .. 1 context .. 2 subject (fractions cross-fade);
 *   v the variant; dir (deg) for kinds with dirs.
 * → { agents, layout(root, L, agents), draw(), wake(), sleep(), hit(x, y), at(event) → [x, y],
 *     glyph(kind, v) (its r and at), canvas, stats, destroy() }
 */
export function crowd(ctx, { kinds, names = null, ground = null, onFrame = null, minHit = 24, maxDpr = DPR_MAX } = {}) {
  // ---- glyphs: kind → variant → dir → level (scale-free; bitmaps are made per scale on demand)
  const tBuild = performance.now();
  // Each look is drawn and read when first needed: a kind's first look now (its radius), the one a
  // draw asks for at that draw, and the rest in idle moments after the mount (later()).
  const sheet = {};
  const todo = [];                // [per, lv, spec] of every look not drawn yet, in the sheet's order
  for (const [key, K] of Object.entries(kinds)) {
    const levels = (K.emph || LEVEL_NAME).map((e) => (typeof e === 'number' ? e : EMPH_LEVEL[e]));
    const seeds = K.seeds || Array.from({ length: K.variants || 1 }, (_, i) => (K.opts?.seed ?? 1) + i);
    const dirs = K.dirs || 0;
    const gl = seeds.map((seed) => (dirs ? Array.from({ length: dirs }, (_, d) => d) : [null]).map((d) => {
      const per = [];
      per.spec = [];
      for (const lv of levels) {
        const o = { ...K.opts, seed, emph: LEVEL_NAME[lv] };
        if (d !== null) o[K.dirKey || 'polarity'] = (d * 360) / dirs;
        per.spec[lv] = [K.draw, o];
        todo.push([per, lv]);
      }
      return per;
    }));
    sheet[key] = { key, K, gl, dirs, levels, r: 0, ras: new Map() };
  }
  /** the looks given ([per, lv] pairs) drawn and read, in one pass */
  const make = (list) => {
    const need = list.filter(([per, lv]) => !per[lv]);
    drawGlyphs(need.map(([per, lv]) => per.spec[lv])).forEach((gl, i) => { need[i][0][need[i][1]] = gl; });
  };
  const look = (per, lv) => { if (!per[lv]) make([[per, lv]]); return per[lv]; };
  make(Object.values(sheet).map((s) => [s.gl[0][0], s.levels.reduce((a, b) => Math.min(a, b))]));
  for (const s of Object.values(sheet)) s.r = s.gl[0][0].find(Boolean).r;
  let ti = 0;
  const rest = later(() => {
    while (ti < todo.length && todo[ti][0][todo[ti][1]]) ti++;
    if (ti < todo.length) make(todo.slice(ti, ti + 4));
    return ti >= todo.length;
  });
  const maxR = Math.max(...Object.values(sheet).map((s) => s.r));
  const glyphs = Object.values(sheet).reduce((n, s) => n + s.gl.length * s.gl[0].length * s.levels.length, 0);
  const buildMs = performance.now() - tBuild;

  let root = null, L = null, agents = [];
  let canvas = null, g = null, groundOps = null, groundImg = null;
  let map = null;                         // { s: css px per unit, e, f: unit origin in css px, dpr, S }
  let onScreen = true, ioSeen = false, stale = true, wantWake = false, rafFit = 0;
  const stats = { frames: 0, drawMs: 0, stepMs: 0, lastDraw: 0, sprites: 0, skipped: 0, glyphs, buildMs, rasterMs: 0, bitmaps: 0 };

  function setup(r) {
    root = r;
    canvas = document.createElement('canvas');
    canvas.className = 'fig__canvas fk-crowd';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    root.before(canvas);
    // out of sight with the root while the figure mounts (stage.js)
    if ([...canvas.parentNode?.children || []].some((n) => n.style?.clipPath === UNSEEN)) canvas.style.clipPath = UNSEEN;
    g = canvas.getContext('2d');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        ioSeen = true;
        onScreen = es[es.length - 1].isIntersecting;
        if (onScreen) { if (wantWake) { wantWake = false; api.wake(); } else if (stale) api.draw(); }
      }, { threshold: 0 });
      io.observe(canvas);
      cleanup.push(() => io.disconnect());
    }
    const onVis = () => { if (!document.hidden && stale) api.draw(); };
    document.addEventListener('visibilitychange', onVis);
    cleanup.push(() => document.removeEventListener('visibilitychange', onVis));
    // focusStage refits its viewBox in its own resize handler; read the mapping a frame later
    ctx.onResize(() => { cancelAnimationFrame(rafFit); rafFit = requestAnimationFrame(() => { fit(); api.draw(); }); });
    if (names) bindNames();
  }
  const cleanup = [];

  /** the unit → device-pixel mapping from the root SVG, and the canvas backing size */
  function fit() {
    if (!root || !root.isConnected) return false;
    const rc = canvas.getBoundingClientRect(), m = root.getScreenCTM();
    if (!m || !rc.width) return false;
    // until the observer first reports, whether the canvas shows is read here (a mount ahead of the
    // reader then draws nothing until it scrolls in)
    if (!ioSeen) onScreen = rc.bottom > 0 && rc.top < innerHeight && rc.right > 0 && rc.left < innerWidth;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    const W = Math.round(rc.width * dpr), H = Math.round(rc.height * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const next = { s: m.a, e: m.e - rc.left, f: m.f - rc.top, dpr, S: m.a * dpr };
    const rescale = !map || Math.abs(next.S - map.S) > 1e-3;
    const moved = rescale || Math.abs(next.e - map.e) > 0.01 || Math.abs(next.f - map.f) > 0.01 || groundImg?.width !== W || groundImg?.height !== H;
    map = next;
    if (rescale) for (const s of Object.values(sheet)) s.ras.clear();
    if (moved) paintGround();
    return true;
  }
  function paintGround() {
    if (!groundOps || !map) { groundImg = null; return; }
    if (!groundImg) groundImg = document.createElement('canvas');
    groundImg.width = canvas.width; groundImg.height = canvas.height;
    const q = groundImg.getContext('2d');
    q.setTransform(map.S, 0, 0, map.S, map.e * map.dpr, map.f * map.dpr);
    paintOps(q, groundOps);
  }

  /** the bitmap for one agent's look, made at the current scale on first use */
  function bitmap(s, v, d, lv) {
    const id = (v * 64 + d) * 4 + lv;
    let b = s.ras.get(id);
    if (!b) {
      const per = s.gl[v][d];
      const gl = look(per, s.levels.includes(lv) ? lv : nearest(s.levels, lv));
      const t0 = performance.now();
      b = raster(gl, map.S);
      stats.rasterMs += performance.now() - t0; stats.bitmaps++;
      s.ras.set(id, b);
    }
    return b;
  }
  const nearest = (levels, lv) => levels.reduce((a, b) => (Math.abs(b - lv) < Math.abs(a - lv) ? b : a), levels[0]);
  function blit(b, a) {
    const sc = a.scale ?? 1;
    if (sc === 1) {
      g.drawImage(b.img, Math.round(a.x * map.S + map.e * map.dpr) + b.px0, Math.round(a.y * map.S + map.f * map.dpr) + b.py0);
    } else {
      const cx = a.x * map.S + map.e * map.dpr, cy = a.y * map.S + map.f * map.dpr;
      g.drawImage(b.img, cx + b.px0 * sc, cy + b.py0 * sc, b.w * sc, b.h * sc);
    }
    stats.sprites++;
  }
  function drawAgent(a) {
    const s = sheet[a.kind];
    if (!s || a.hidden) return;
    const al = a.alpha ?? 1;
    if (al <= 0.01) return;
    const v = ((a.v ?? 0) % s.gl.length + s.gl.length) % s.gl.length;
    const d = s.dirs ? Math.round((((a.dir ?? 0) % 360) + 360) % 360 / (360 / s.dirs)) % s.dirs : 0;
    const e = clamp(a.e ?? 1, 0, 2), lo = Math.min(1, Math.floor(e)), f = e - lo;
    // the lower look underneath, the upper one over it at the fraction: an opaque cross-fade
    const loL = f >= 0.999 ? lo + 1 : lo;
    g.globalAlpha = al;
    blit(bitmap(s, v, d, loL), a);
    if (f > 0.004 && f < 0.999) { g.globalAlpha = al * f; blit(bitmap(s, v, d, lo + 1), a); }
  }

  let gridAt = -1;
  const grid = new Map();
  let cellU = 1;
  function buildGrid() {
    if (gridAt === stats.frames && grid.size) return;
    gridAt = stats.frames;
    grid.clear();
    cellU = Math.max(maxR * 2, map ? minHit / map.s : 24);
    for (const a of agents) {
      if (a.hidden) continue;
      const k = `${Math.floor(a.x / cellU)},${Math.floor(a.y / cellU)}`;
      let b = grid.get(k);
      if (!b) { b = []; grid.set(k, b); }
      b.push(a);
    }
  }

  const loop = ctx.loop((dt) => {
    if (!onScreen) { loop.pause(); wantWake = true; return; }
    const t0 = performance.now();
    let moving = false;
    try { moving = onFrame ? !!onFrame(Math.min(dt, 1 / 20)) : false; } catch (err) { console.error('[focus sprites] onFrame threw', err); }
    stats.stepMs += performance.now() - t0;
    api.draw();
    if (names?.current && proxyOf(names.current)) { placeProxy(proxyOf(names.current)); names.refresh(); }
    if (!moving) loop.pause();
  }, { autoplay: false });

  const api = {
    get agents() { return agents; },
    set agents(list) {
      agents = list; gridAt = -1;
      // the proxies (and any open card) pointed at cells of the old list: rebind them to this one
      if (names?.current && proxyOf(names.current)) names.hide();
      hoverA = pinnedA = null;
      for (const P of proxies.values()) {
        const a = firstOf(P.kind) || agents.find((q) => q.kind === P.kind);
        if (a) { P.agent = a; placeProxy(P); }
      }
    },
    canvas: null,
    stats,
    get view() { return map && { ...map }; },
    /** inside focusStage's draw(): the root, the layout and the agents placed for it */
    layout(r, layout, list = agents) {
      if (!root) setup(r);
      else if (r !== root) { root = r; r.before(canvas); }
      api.canvas = canvas;
      L = layout; agents = list; gridAt = -1;
      groundOps = null;
      if (ground) {
        const gl = glyph((p) => { ground(p, L); return { r: 0 }; });
        groundOps = gl.ops;
      }
      map = null;
      if (names) makeProxies();
      // (a mount in parts has frames before it is done, and the stage takes its last shape only then: wait for that,
      // unless the canvas is taken out meanwhile)
      const first = () => { if (!canvas.isConnected) return; if (canvas.style.clipPath === UNSEEN) requestAnimationFrame(first); else if (fit()) api.draw(); };
      requestAnimationFrame(first);
      return api;
    },
    /** draw now (skipped, and done later, while off-screen or hidden) */
    draw() {
      // Laid out but not fitted yet: layout() fits and draws in the next frame, before anything is
      // painted, so a draw asked for meanwhile (a mount's renders, a stepper priming its timeline) waits
      // for that one rather than forcing a layout and painting a canvas no one sees.
      if (!g) return false;
      if (!map) { stale = true; return false; }
      if (!onScreen || document.hidden) { stale = true; stats.skipped++; return false; }
      stale = false;
      const t0 = performance.now();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (groundImg) g.drawImage(groundImg, 0, 0);
      for (const a of agents) drawAgent(a);
      g.globalAlpha = 1;
      stats.frames++;
      const ms = performance.now() - t0;
      stats.drawMs += ms; stats.lastDraw = ms;
      return true;
    },
    /** run onFrame on ctx.loop until it reports nothing moves; under reduced motion jump and draw once */
    wake() {
      if (ctx.reducedMotion) { try { onFrame?.(null); } catch (err) { console.error(err); } api.draw(); return api; }
      if (!onScreen) { wantWake = true; stale = true; return api; }
      loop.play();
      return api;
    },
    sleep() { loop.pause(); wantWake = false; return api; },
    get awake() { return !!loop.playing; },
    /** the agent under (x, y) root units: the nearest whose hit circle (its radius, at least minHit px across) holds the point */
    hit(x, y) {
      if (!map && !fit()) return null;
      buildGrid();
      const rMin = minHit / 2 / map.s;
      const i0 = Math.floor(x / cellU), j0 = Math.floor(y / cellU);
      let best = null, bd = Infinity;
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
        for (const a of grid.get(`${i},${j}`) || []) {
          if ((a.alpha ?? 1) < 0.35 || !sheet[a.kind]) continue;
          const rr = Math.max(sheet[a.kind].r * (a.scale ?? 1) * 1.08, rMin);
          const d = Math.hypot(a.x - x, a.y - y) / rr;
          if (d <= 1 && d < bd) { bd = d; best = a; }
        }
      }
      return best;
    },
    /** a pointer event's position in root units */
    at(e) {
      const m = root?.getScreenCTM();
      if (!m) return [NaN, NaN];
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return [p.x, p.y];
    },
    /** a kind's glyph data (r, at) for variant v */
    glyph(kind, v = 0) { const s = sheet[kind]; const per = s?.gl[v % s.gl.length][0]; return per ? look(per, s.levels.reduce((a, b) => Math.min(a, b))) : null; },
    radius(kind) { return sheet[kind]?.r ?? 0; },
    destroy() { loop.pause(); rest.cancel(); cleanup.forEach((f) => f()); canvas?.remove(); },
  };

  // ---------------------------------------------------------------- naming crowd cells
  // One proxy per kind in the root SVG: an invisible group the namer registers like any entity (its
  // ring and card follow the agent the proxy points at). The proxy takes no pointer events; the crowd
  // hit-tests pointer moves and taps itself, and arrow keys move a focused proxy to the nearest cell
  // of its kind in that direction.
  const proxies = new Map();     // kind → { g, rec, agent }
  const proxyOf = (rec) => { for (const p of proxies.values()) if (p.rec === rec) return p; return null; };
  let hoverA = null, pinnedA = null, downPre = null, downAt = null;
  function makeProxies() {
    proxies.clear();
    hoverA = pinnedA = null;
    for (const s of Object.values(sheet)) {
      if (!s.K.name) continue;
      const first = firstOf(s.key);
      if (!first) continue;
      const pg = document.createElementNS(NS, 'g');
      pg.setAttribute('class', 'fk-crowd-proxy');
      pg.setAttribute('pointer-events', 'none');
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', String(Math.max(1, s.r)));
      c.setAttribute('fill', 'none');
      pg.appendChild(c);
      root.appendChild(pg);
      const P = { g: pg, kind: s.key, agent: first, rec: null };
      P.rec = names.add(pg, {
        kind: `crowd:${s.key}`, name: s.K.name, gloss: s.K.gloss, fill: s.K.fill, label: s.K.label,
        at: () => [P.agent.x, P.agent.y, s.r * (P.agent.scale ?? 1)],
      });
      pg.querySelector('.fk-hitpad')?.setAttribute('pointer-events', 'none');
      placeProxy(P);
      proxies.set(s.key, P);
    }
  }
  const firstOf = (kind) => agents.filter((a) => a.kind === kind && !a.hidden && (a.alpha ?? 1) >= 0.35).sort((a, b) => a.y - b.y || a.x - b.x)[0] || null;
  function placeProxy(P) { P.g.setAttribute('transform', `translate(${Math.round(P.agent.x * 100) / 100} ${Math.round(P.agent.y * 100) / 100})`); }
  function showAgent(a, opt) {
    const P = proxies.get(a.kind);
    if (!P) return;
    P.agent = a;
    placeProxy(P);
    names.show(P.rec, opt);
  }
  const ours = () => !!(names.current && proxyOf(names.current));
  function bindNames() {
    ctx.on(root, 'pointerdown', (e) => { downAt = [e.clientX, e.clientY]; downPre = ours() ? pinnedA : null; }, { capture: true });
    ctx.on(root, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const a = api.hit(...api.at(e));
      root.style.cursor = a ? 'pointer' : '';
      if (names.current && !ours()) return;          // an SVG entity's card is open
      if (pinnedA && ours()) return;
      if (a && a !== hoverA) { hoverA = a; showAgent(a, {}); }
      else if (!a && hoverA) { hoverA = null; if (ours()) names.hide(); }
    });
    ctx.on(root, 'pointerleave', () => { if (hoverA && !pinnedA && ours()) names.hide(); hoverA = null; });
    ctx.on(root, 'click', (e) => {
      const named = e.target.closest?.('[data-fk-name]');
      if (named && !named.classList.contains('fk-crowd-proxy')) return;    // the namer's own
      if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;   // a drag
      const a = api.hit(...api.at(e));
      if (!a) { pinnedA = null; return; }
      if (downPre === a) { pinnedA = null; if (ours()) names.hide(); return; }   // tap again to unpin
      pinnedA = a; hoverA = a;
      showAgent(a, { pin: true, say: true });
    });
    ctx.on(root, 'keydown', (e) => {
      const pg = e.target.closest?.('.fk-crowd-proxy');
      if (pg && (e.key === 'Enter' || e.key === ' ')) {     // the namer has pinned or unpinned it by now
        const P = [...proxies.values()].find((q) => q.g === pg);
        pinnedA = P && names.current === P.rec ? P.agent : null;
        return;
      }
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (!pg || !dir) return;
      const P = [...proxies.values()].find((p) => p.g === pg);
      if (!P) return;
      const n = stepFrom(P.agent, dir);
      if (!n) return;
      e.preventDefault();
      pinnedA = null;
      showAgent(n, { say: true });
    });
  }
  /** the nearest visible cell of the same kind in a direction (within 60° of it) */
  function stepFrom(a, [ux, uy]) {
    let best = null, bs = Infinity;
    for (const b of agents) {
      if (b === a || b.kind !== a.kind || b.hidden || (b.alpha ?? 1) < 0.35) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (!d) continue;
      const cos = (dx * ux + dy * uy) / d;
      if (cos < 0.5) continue;
      const score = d * (2 - cos);
      if (score < bs) { bs = score; best = b; }
    }
    return best;
  }
  return api;
}
