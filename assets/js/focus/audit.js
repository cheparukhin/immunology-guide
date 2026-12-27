//# allFunctionsCalledOnLoad
// Focus kit · label audit, measured in the page (CSS px, as rendered), at whatever width the stage
// has now; nothing in it depends on the viewport (it works on parts of the stage scrolled off-screen).
//   small       text rendered below `min` px (12 by default)
//   overlaps    two pieces of text whose ink boxes overlap
//   offStage    text running outside the stage
//   crossings   leaders of two different labels crossing each other
//   throughText a leader passing through another label's text
//   onArt       text sitting on drawn art: a membrane, a molecule, a cell body, a mark, a readout.
//               Ground does not count: the plate, cytoplasm washes and other large fills (a shape
//               at least 12 % of the stage's area and 20 % of its smaller side, or a band across
//               60 % of its width and at least 48 user units deep), the loupe's paper
//               window, and anything marked class="fk-ground" or data-fk-ground. Nor does the
//               text's own label, badge or name card. Domain names (fk-dom), haloed text (fk-halo,
//               listed as haloOnArt for review) and text marked data-fk-ok are exempt.
//   domains     domain names inside molecules (class fk-dom), listed with their size, for review
// Text covered by an open name card (name.js) is hidden, so it is left out of every check.
// `ok` is true when the six checks from `small` to `onArt` are empty.
//
// Text load, for review only (it never changes `ok`): the text a reader sees on the stage now.
// `words` is the number to compare across figures; `blocks` is approximate (`blockTexts` shows how
// each state was grouped).
//   words       words of visible text, leaving out an open name card (the reader asked for it)
//               and domain names. A word is a run between spaces holding a letter or a digit, so
//               "…" or a lone "+" is not one and a numbered badge's digit is; a row of single
//               letters set one per <text> element on one line (a DNA sequence) is one word.
//   domainWords the same count over domain names (fk-dom)
//   blocks      separate text blocks: labels, headings, notes, readout captions, numbered badges,
//               HUD tags. A label() is one block, and two labels are never one. A <text> element
//               is one block (lines() sets a multi-line block as one). Other <text> elements join
//               a block when they read as part of it: stacked with the same text-anchor on the
//               same anchor point (left edge, centre or right edge), the next line's box starting
//               at most 0.3 em below the last (a name set over its gloss with two text() calls; a
//               numbered key's items stand further apart), or sharing a baseline (line bottoms
//               within 0.3 em) at most 1.25 em apart (a badge and the name beside it). Domain
//               names are not blocks.
//   blockTexts  each block's text, shortened, with its word count
// Counted text is visible by the checks' rules (opacity, not under an open card) and meets the
// stage. When the audit covers a whole stage (no root, or a root holding the stage), the stage's
// HTML text outside its svgs counts too, one block per element: the HUD's tags and clock pills.
// Visually hidden text (the screen-reader description) does not count.
//
// Leaders on the drawing, for review only (it never changes `ok`): where each leader runs and ends.
//   leaders       how many leaders were read (a name card's own pointer is not one)
//   leaderEnds    each leader with what its end lands on: "<label> → <what>"
//   leaderBare    leaders whose end lands on bare ground: nothing drawn within 2 px of it but the
//                 plate, a loupe's or magnifier's paper window, another fill of the paper's colour, or
//                 the ground painted under a crowd. An end on a coloured wash of the svg (a cytoplasm
//                 band, a region's fill) has landed.
//   leaderThrough leaders that run through drawn art other than the thing they name: a cell, a
//                 molecule, a pin, a membrane, a lens rim or its rays. The thing a leader names is
//                 whatever is drawn at its end, with everything stacked under that point (a nucleus
//                 and the cell that holds it): a point of the leader on any of those shapes is still
//                 inside the named thing, and so is one within 3.5 px of entering them (its own
//                 contour). The first 3 px and the last 4.5 px of a leader are not tested. Ground
//                 (as for onArt) is never "through".
// A crowd (sprites.js) is drawn on a canvas under the svg (canvas.fk-crowd), and the leaders' lists see it
// too. Each cell shown there is a disc of its kind's radius, by what the canvas carries (canvas.__fkCrowd:
// agents [{ kind, x, y, scale, alpha, hidden }] and radius(kind), both in the svg's units; a figure whose
// crowd is laid out in other units sets one to the same shape). An end within 2 px of a disc, or on its
// outline (ink within a third of its radius), has landed on "crowd (<kind>)", kinds drawn on one centre
// named together; a leader over other cells runs "through" them, with how many. The rest of the canvas is
// only colours, so it is told apart by tone. Tissue, a node's zones and what fills a vessel are painted in
// the kit's ground tints (GROUND in tokens.js): an end with nothing else within 2 px of it is on "the
// crowd's bare ground", and in leaderBare, or a leader that misses its cell on painted tissue would pass.
// Any other colour is a drawn thing (a vessel's wall, a capsule, a fibre): "the crowd's canvas". Both are
// given with the colour. An svg shape over the canvas comes first, and a paper window hides it. A canvas not
// painted yet (its stage never on screen) is bare. The other checks do not see the canvas.
// What a shape is called in onArt: the nearest kit class on it or above it (fk-membrane →
// "membrane", fk-pin → "pin", fk-loupe → "loupe"; the pen's own fk-pen and fk-rim are passed over),
// with the name it is registered under for naming when it has one (its aria-label, else its
// data-fk-name). The leaders' lists name the whole thing instead, once: the outermost kit class
// inside the part registered for naming (a cell's own, not its nucleus's), or "pin of <cell>" for
// the marks that are things by themselves.
// Run it from the console (window.__fk.audit()), from tools/shot.mjs, or in code.
import { GROUND, groundAt as tintAt, hexToRgb } from './tokens.js';

const EPS = 0.75;

function opacityOf(node, stop, cache = null) {
  if (!(node instanceof Element) || node === stop.parentNode) return 1;
  if (cache?.has(node)) return cache.get(node);
  const cs = getComputedStyle(node);
  let o = cs.display === 'none' || cs.visibility === 'hidden' ? 0 : parseFloat(cs.opacity || '1');
  if (o > 0 && node !== stop) o *= opacityOf(node.parentNode, stop, cache);
  cache?.set(node, o);
  return o;
}
const snippet = (s, n = 32) => s.replace(/\s+/g, ' ').trim().slice(0, n);
const OWNERS = '[data-fk-label], .fk-badge, .fk-card';

function textLeaves(svg) {
  const out = [];
  for (const t of svg.querySelectorAll('text')) {
    if (opacityOf(t, svg) < 0.05) continue;
    const spans = [...t.querySelectorAll('tspan')].filter((s) => !s.querySelector('tspan') && s.textContent.trim());
    const items = spans.length ? spans : t.textContent.trim() ? [t] : [];
    for (const s of items) {
      const r = s.getBoundingClientRect();
      if (!r.width) continue;
      const m = (s.getScreenCTM && s.getScreenCTM()) || t.getScreenCTM();
      const px = parseFloat(getComputedStyle(s).fontSize) * Math.hypot(m.a, m.b);
      out.push({
        el: t, text: snippet(s.textContent), px: Math.round(px * 10) / 10,
        full: s.textContent, line: (s !== t && s.closest('tspan[x], tspan[y]')) || t,
        rect: { l: r.left, r: r.right, t: r.top, b: r.bottom },
        dom: t.classList.contains('fk-dom'),
        halo: t.classList.contains('fk-halo') || !!s.classList?.contains('fk-halo'),
        ok: t.hasAttribute('data-fk-ok') || !!t.closest('[data-fk-ok]'),
        owner: t.closest('[data-fk-label]')?.getAttribute('data-fk-label') || null,
        home: t.closest(OWNERS),
        card: !!t.closest('.fk-card'),
        box: { l: r.left, r: r.right, t: r.top + r.height * 0.2, b: r.bottom - r.height * 0.14 },
      });
    }
  }
  return out;
}

// leaders as screen-space polylines (paths of M/L commands, as the kit writes them)
function leaderLines(svg) {
  const out = [];
  for (const p of svg.querySelectorAll('.fk-lead')) {
    if (opacityOf(p, svg) < 0.05) continue;
    const m = p.getScreenCTM();
    const nums = (p.getAttribute('d') || '').match(/-?\d*\.?\d+(?:e-?\d+)?/g)?.map(Number) || [];
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([m.a * nums[i] + m.c * nums[i + 1] + m.e, m.b * nums[i] + m.d * nums[i + 1] + m.f]);
    const lab = p.closest('.fk-label');
    out.push({ owner: p.getAttribute('data-fk-label'), pts, card: !!p.closest('.fk-card'), name: (lab?.querySelector('text')?.textContent || lab?.textContent || '').trim().slice(0, 32) || '(leader)' });
  }
  return out;
}

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function segsCross(p1, p2, q1, q2) {
  const near = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 1.5;
  if (near(p1, q1) || near(p1, q2) || near(p2, q1) || near(p2, q2)) return false;
  const d1 = cross(q1, q2, p1), d2 = cross(q1, q2, p2), d3 = cross(p1, p2, q1), d4 = cross(p1, p2, q2);
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS));
}
function segHitsBox(a, b, x) {
  const B = { l: x.l + 1, r: x.r - 1, t: x.t + 1, b: x.b - 1 };
  if (B.r <= B.l || B.b <= B.t) return false;
  const inside = (q) => q[0] > B.l && q[0] < B.r && q[1] > B.t && q[1] < B.b;
  if (inside(a) || inside(b)) return true;
  const c = [[B.l, B.t], [B.r, B.t], [B.r, B.b], [B.l, B.b]];
  for (let i = 0; i < 4; i++) if (segsCross(a, b, c[i], c[(i + 1) % 4])) return true;
  return false;
}
const boxesMeet = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

// ------------------------------------------------------------------ text on art
const GEOM = 'path, circle, ellipse, rect, polygon, polyline, line';
const visiblePaint = (paint, op) => paint && paint !== 'none' && !/^rgba\([^)]*,\s*0\)$/.test(paint) && paint !== 'transparent' && parseFloat(op || '1') > 0.05;

/** the drawn shapes of an svg that text can collide with, each with its screen box, in document order;
 *  grounds, when given, collects the shapes left out as ground */
function artShapes(svg, sr, cache, grounds = null) {
  const out = [];
  const frames = new Map();
  const ppu = sr.width / (svg.viewBox?.baseVal?.width || sr.width);   // stage px per user unit
  for (const s of svg.querySelectorAll(GEOM)) {
    if (s.closest('defs, clipPath, mask, marker, pattern, symbol')) continue;
    if (s.classList.contains('fk-lead') || s.classList.contains('fk-lead-dot') || s.classList.contains('fk-hitpad')) continue;
    if (s.closest('.fk-ground, [data-fk-ground]')) { grounds?.push(s); continue; }
    const r = s.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    // ground by size, measured against its frame (the stage, or the loupe it is drawn in): a large
    // fill, or a band across most of the frame at least 48 units deep (a cytoplasm wash; a membrane,
    // even at loupe scale, is thinner)
    // (never a label's, badge's or card's own shape: those back their own text)
    const fr = frameOf(s, sr, frames), owned = !!s.closest(OWNERS);
    if (!owned && r.width * r.height >= 0.12 * fr.area && Math.min(r.width, r.height) >= 0.2 * fr.side) { grounds?.push(s); continue; }
    if (!owned && Math.min(r.right, fr.r) - Math.max(r.left, fr.l) >= 0.6 * fr.w && r.height >= 48 * ppu) { grounds?.push(s); continue; }
    const cs = getComputedStyle(s);
    const fill = s.tagName !== 'line' && visiblePaint(cs.fill, cs.fillOpacity);
    const stroke = visiblePaint(cs.stroke, cs.strokeOpacity) && parseFloat(cs.strokeWidth) > 0;
    if (!fill && !stroke) continue;
    if (opacityOf(s, svg, cache) < 0.05) continue;
    out.push({ el: s, box: { l: r.left - 1, r: r.right + 1, t: r.top - 1, b: r.bottom + 1 }, fill, stroke, clip: clipOf(s, svg) });
  }
  return out;
}
// a shape's frame: the loupe window it is drawn in, else the stage
function frameOf(s, sr, cache) {
  const lp = s.closest('.fk-loupe');
  const win = lp?.querySelector(':scope > g[clip-path]');
  const key = win || sr;
  if (!cache.has(key)) {
    const b = win ? win.getBoundingClientRect() : sr;
    cache.set(key, { l: b.left, r: b.right, w: b.width, area: b.width * b.height, side: Math.min(b.width, b.height) });
  }
  return cache.get(key);
}
// the clip paths over a shape (the kit clips lit faces to their bodies): [{ ref, shapes }]
function clipOf(s, svg) {
  const out = [];
  for (let n = s; n && n !== svg; n = n.parentNode) {
    const c = n.getAttribute?.('clip-path');
    const id = c && /url\(#([^)]+)\)/.exec(c)?.[1];
    const cp = id && svg.ownerDocument.getElementById(id);
    if (cp) out.push({ ref: n, shapes: [...cp.querySelectorAll(GEOM)] });
  }
  return out;
}
function inShape(sh, x, y, svg) {
  const pt = svg.createSVGPoint();
  pt.x = x; pt.y = y;
  const m = sh.el.getScreenCTM();
  if (!m) return false;
  const q = pt.matrixTransform(m.inverse());
  let hit = false;
  try { hit = (sh.fill && sh.el.isPointInFill(q)) || (sh.stroke && sh.el.isPointInStroke(q)); } catch { hit = false; }
  if (!hit) return false;
  for (const c of sh.clip) {
    const cm = c.ref.getScreenCTM();
    if (!cm) continue;
    const cq = pt.matrixTransform(cm.inverse());
    if (!c.shapes.some((k) => { try { return k.isPointInFill(cq); } catch { return false; } })) return false;
  }
  return true;
}
// the pen's own classes say how a shape is drawn, not what it is
// classes that name no thing: the pen's own, and the layers of a cell's body and nucleus (fk-b-*, fk-n-*)
const generic = (k) => /^fk-(hit|pen|rim|svg|b-.*|n-.*)$/.test(k);
// what a part registered for naming is called: the name it is read out by (name.js), else its id there
const nameOf = (n) => (n?.hasAttribute?.('data-fk-name') ? (n.getAttribute('aria-label') || n.getAttribute('data-fk-name')).slice(0, 28) : null);
const what = (el) => {
  for (let n = el; n && n.tagName?.toLowerCase() !== 'svg'; n = n.parentNode) {
    const c = [...(n.classList || [])].find((k) => k.startsWith('fk-') && !generic(k));
    const name = nameOf(c ? n.closest?.('[data-fk-name]') : n);
    if (c) return name ? `${c.slice(3)} (${name})` : c.slice(3);
    if (name) return name;
  }
  const d = el.getAttribute('d');
  return `a ${el.tagName.toLowerCase()}${d ? ` (${d.slice(0, 18)}…)` : ''}`;
};

// ------------------------------------------------------------------ leaders on the drawing (for review)
// kit classes that name a thing by themselves, wherever it stands; any other class names a part of what holds it
const THINGS = new Set(['pin', 'membrane', 'loupe', 'magnifier', 'source', 'chip', 'granule', 'payload', 'messenger', 'collagen', 'key', 'engager', 'recognition', 'arrow', 'knot', 'sign', 'capsule', 'scalpel', 'syringe', 'vial']);
/** the thing a shape belongs to, for the leaders' lists: one name for all the shapes of one cell or molecule */
function thingOf(el) {
  let inner = null, outer = null, name = null;
  for (let n = el; n && n.tagName?.toLowerCase() !== 'svg'; n = n.parentNode) {
    const c = [...(n.classList || [])].find((k) => k.startsWith('fk-') && !generic(k));
    if (c) { inner = inner || c.slice(3); outer = c.slice(3); }
    if (n.hasAttribute?.('data-fk-name')) { name = nameOf(n); break; }
  }
  if (!inner) return name || what(el);
  const base = THINGS.has(inner) ? (outer !== inner ? `${inner} of ${outer}` : inner) : outer;
  return name ? `${base} (${name})` : base;
}
const PAPERS = [[244, 237, 226], [248, 244, 234], [250, 247, 242], [255, 255, 255]];
const nearPaper = (r, g, b) => PAPERS.some((q) => Math.abs(q[0] - r) + Math.abs(q[1] - g) + Math.abs(q[2] - b) <= 12);
const paperLike = (paint) => {
  const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(paint || '');
  return !!m && nearPaper(+m[1], +m[2], +m[3]);
};
const AROUND = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]];   // an end and the points 2 px round it
const WITHIN = [-2, -1, 0, 1, 2].flatMap((x) => [-2, -1, 0, 1, 2].map((y) => [x, y])).filter((q) => Math.hypot(...q) <= 2).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));   // every pixel within 2 px, nearest first
// the tints grounds are painted in, whole and paled; the walls and nuclei of a tissue drawn tone on tone lie within 20 of them
const TINTS = Object.values(GROUND).flatMap((c) => [hexToRgb(c), hexToRgb(tintAt(c, 'faint'))]);
const groundTone = (rgb) => TINTS.some((q) => q.reduce((s, v, k) => s + Math.abs(v - rgb[k]), 0) <= 20);
/**
 * the crowds drawn on canvases under one svg (canvas.fk-crowd, one or several), in screen px: discs, one per
 * place where cells are shown, bottom first ({ x, y, r, kinds }); and ink(x, y), the colour painted there and
 * whether it is a ground's ({ hex, ground }), null where it is the paper's
 */
function crowdsUnder(svg, sr) {
  const discs = [], inks = [];
  for (const canvas of svg.parentElement?.children || []) {
    if (!canvas.matches('canvas.fk-crowd') || !canvas.width || !canvas.height || opacityOf(canvas, canvas.parentElement) < 0.05) continue;
    const api = canvas.__fkCrowd, m = svg.getScreenCTM(), places = new Map();
    for (const a of (m && api?.agents) || []) {
      const r = api.radius(a.kind) * (a.scale ?? 1) * Math.hypot(m.a, m.b);
      if (!(r > 0) || a.hidden || (a.alpha ?? 1) < 0.35) continue;
      if (4 * r * r >= 0.12 * sr.width * sr.height && 2 * r >= 0.2 * Math.min(sr.width, sr.height)) continue;   // ground by size
      const x = m.a * a.x + m.c * a.y + m.e, y = m.b * a.x + m.d * a.y + m.f, key = `${Math.round(x)},${Math.round(y)}`;
      const at = places.get(key);
      if (at) { at.r = Math.max(at.r, r); if (!at.kinds.includes(a.kind)) at.kinds.push(a.kind); }
      else places.set(key, { x, y, r, kinds: [a.kind] });
    }
    discs.push(...places.values());
    const box = canvas.getBoundingClientRect(), W = canvas.width, H = canvas.height;
    let px = null;
    inks.unshift((x, y) => {   // the topmost canvas first
      const i = Math.floor(((x - box.left) * W) / box.width), j = Math.floor(((y - box.top) * H) / box.height);
      if (!(i >= 0 && j >= 0 && i < W && j < H)) return null;
      if (!px) {   // read from a copy: reading the canvas itself could change how the browser draws it from then on
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const q = c.getContext('2d', { willReadFrequently: true });
        q.drawImage(canvas, 0, 0);
        px = q.getImageData(0, 0, W, H).data;
      }
      const o = (j * W + i) * 4, al = px[o + 3] / 255, on = [0, 1, 2].map((k) => Math.round(px[o + k] * al + PAPERS[0][k] * (1 - al)));
      return nearPaper(...on) ? null : { hex: `#${on.map((v) => v.toString(16).padStart(2, '0')).join('')}`, ground: groundTone(on) };
    });
  }
  const discsAt = (x, y, by, k = 1) => discs.filter((d) => Math.hypot(x - d.x, y - d.y) <= k * d.r + by);
  const ink = (x, y) => { for (const f of inks) { const c = f(x, y); if (c) return c; } return null; };
  return { discsAt, ink, any: discs.length > 0 };
}
const crowdName = (d) => `crowd (${d.kinds.join('+')})`;
/** where the leaders L of one svg run and end, against its art S (document order), its ground shapes and the crowds under it */
function leaderChecks(svg, sr, L, S, grounds, rep) {
  const art = S.filter((s) => !s.el.closest(OWNERS));
  const hitsAt = (list, x, y) => list.filter((q) => x >= q.box.l && x <= q.box.r && y >= q.box.t && y <= q.box.b && inShape(q, x, y, svg));
  let G = null;
  const groundAt = (x, y) => {
    G = G || grounds.map((el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return { el, box: { l: r.left, r: r.right, t: r.top, b: r.bottom }, fill: el.tagName !== 'line' && visiblePaint(cs.fill, cs.fillOpacity), stroke: false, clip: [], paint: cs.fill, op: parseFloat(cs.fillOpacity || '1') * opacityOf(el, svg) }; }).filter((q) => q.fill && q.op >= 0.05);
    return hitsAt(G, x, y).pop() || null;
  };
  const crowds = crowdsUnder(svg, sr);
  const papered = (g) => !!g && g.op > 0.5 && paperLike(g.paint);   // a paper window: what lies under it is not seen
  for (const l of L) {
    const n = l.pts.length;
    if (n < 2 || l.card) continue;
    rep.leaders++;
    const E = l.pts[n - 1];
    const atEnd = new Set();
    for (const [dx, dy] of AROUND) for (const q of hitsAt(art, E[0] + dx, E[1] + dy)) atEnd.add(q);
    if (atEnd.size) rep.leaderEnds.push(`${l.name} → ${thingOf(art.filter((q) => atEnd.has(q)).pop().el)}`);
    else {
      const g = AROUND.map(([dx, dy]) => groundAt(E[0] + dx, E[1] + dy)), wash = g.find((q) => q && !paperLike(q.paint)), open = !papered(g[0]);
      const on = open && crowds.discsAt(E[0], E[1], 2).pop();
      const inks = open && !on && !wash ? WITHIN.map(([dx, dy]) => crowds.ink(E[0] + dx, E[1] + dy)).filter(Boolean) : [], ink = inks.find((q) => !q.ground);
      const cell = on || (ink && crowds.discsAt(E[0], E[1], 0, 1.35).pop());   // ink just outside a disc is the cell's outline: an activated T cell is drawn out to 1.28 of its radius
      if (cell) rep.leaderEnds.push(`${l.name} → ${crowdName(cell)}`);
      else if (wash) rep.leaderEnds.push(`${l.name} → a wash (${thingOf(wash.el)})`);
      else if (ink) rep.leaderEnds.push(`${l.name} → the crowd's canvas ${ink.hex}`);
      else { rep.leaderEnds.push(`${l.name} → ${inks.length ? `the crowd's bare ground ${inks[0].hex}` : 'bare ground'}`); rep.leaderBare.push(l.name); }
    }
    let total = 0;
    for (let i = 0; i + 1 < n; i++) total += Math.hypot(l.pts[i + 1][0] - l.pts[i][0], l.pts[i + 1][1] - l.pts[i][1]);
    const through = new Set(), over = new Set(), named = new Set(crowds.discsAt(E[0], E[1], 2));
    let run = 0;
    for (let i = 0; i + 1 < n; i++) {
      const a = l.pts[i], b = l.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = 0; d < len; d += 2) {
        const at = run + d;
        if (at < 3 || at > total - 4.5) continue;
        const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, x = a[0] + ux * d, y = a[1] + uy * d;
        const hs = hitsAt(art, x, y);
        if (!hs.length) {
          const ds = crowds.any ? crowds.discsAt(x, y, -1).filter((c) => !named.has(c) && !over.has(c)) : [];
          if (ds.length && !papered(groundAt(x, y))) ds.forEach((c) => over.add(c));
          continue;
        }
        if (hs.some((q) => atEnd.has(q))) continue;
        // the named thing's own contour lies just outside its fill: a point about to enter it is not "through"
        if (hitsAt(art, x + ux * 3.5, y + uy * 3.5).some((q) => atEnd.has(q))) continue;
        through.add(thingOf(hs[hs.length - 1].el));
      }
      run += len;
    }
    const kinds = new Map();
    for (const c of over) kinds.set(crowdName(c), (kinds.get(crowdName(c)) || 0) + 1);
    for (const [k, times] of kinds) through.add(times > 1 ? `${k} ×${times}` : k);
    if (through.size) rep.leaderThrough.push(`${l.name} through ${[...through].join(', ')}`);
  }
}

// ------------------------------------------------------------------ text load (for review)
const HAS_WORD = /[\p{L}\p{N}]/u;
const wordCount = (s) => s.split(/\s+/).filter((w) => HAS_WORD.test(w)).length;
const union = (bs) => ({ l: Math.min(...bs.map((b) => b.l)), r: Math.max(...bs.map((b) => b.r)), t: Math.min(...bs.map((b) => b.t)), b: Math.max(...bs.map((b) => b.b)) });

/**
 * The visible text of one svg (T: its leaves left after the visibility rules) as pieces, one per
 * <text> element that meets the stage: its leaves' text joined line by line, its word count, its
 * box and each line's bottom (as laid out), its text-anchor, its largest size, and its label.
 */
function textPieces(T, sr) {
  const stage = { l: sr.left, r: sr.right, t: sr.top, b: sr.bottom };
  const byEl = new Map();
  for (const t of T) {
    if (t.card || !boxesMeet(t.rect, stage)) continue;
    if (!byEl.has(t.el)) byEl.set(t.el, []);
    byEl.get(t.el).push(t);
  }
  const out = [];
  for (const [el, ls] of byEl) {
    const lines = new Map();
    for (const t of ls) {
      const L = lines.get(t.line) || { s: '', b: -Infinity };
      lines.set(t.line, { s: L.s + t.full, b: Math.max(L.b, t.rect.b) });
    }
    const str = snippet([...lines.values()].map((L) => L.s).join(' '), Infinity);
    const n = wordCount(str);
    if (n) {
      out.push({
        el, str, n, box: union(ls.map((t) => t.rect)), bottoms: [...lines.values()].map((L) => L.b), anchor: getComputedStyle(el).textAnchor,
        px: Math.max(...ls.map((t) => t.px)), dom: ls[0].dom, owner: ls[0].owner, badge: !!el.closest('.fk-badge'),
      });
    }
  }
  return out;
}

/** pieces → blocks, by the rules for `blocks` and `words` in this file's header */
function textBlocks(P) {
  const edge = (p) => (p.anchor === 'middle' ? (p.box.l + p.box.r) / 2 : p.anchor === 'end' ? p.box.r : p.box.l);
  const stacked = (a, b) => {
    const A = a.box, B = b.box, em = Math.min(a.px, b.px);
    const gap = Math.max(A.t, B.t) - (A.t <= B.t ? A.b : B.b);
    return a.anchor === b.anchor && Math.abs(edge(a) - edge(b)) <= 2 && gap <= 0.3 * em && gap >= -0.6 * em;
  };
  const inline = (a, b) => {
    const em = Math.min(a.px, b.px);
    const side = Math.max(a.box.l, b.box.l) - Math.min(a.box.r, b.box.r);
    return side <= 1.25 * Math.max(a.px, b.px) && a.bottoms.some((y) => b.bottoms.some((z) => Math.abs(y - z) <= 0.3 * em));
  };
  const groups = clusters(P, (a, b) => (a.owner && b.owner ? a.owner === b.owner : stacked(a, b) || inline(a, b)), (p) => p.owner);
  return groups.map((ps) => {
    ps.sort((a, b) => a.box.t - b.box.t || a.box.l - b.box.l);
    const letter = (p) => p.str.length === 1 && /\p{L}/u.test(p.str) && !p.badge;
    const single = ps.filter(letter), rest = ps.filter((p) => !letter(p));
    const n = rest.reduce((s, p) => s + p.n, 0) + clusters(single, inline).length;
    return { str: ps.map((p) => p.str).join(' / '), n };
  });
}
/**
 * the items as groups, two items sharing a group when `link` holds between them (or a chain of
 * links); with `key`, a group never takes items of two different non-null keys (two labels)
 */
function clusters(items, link, key = () => null) {
  const up = items.map((_, i) => i), own = items.map(key);
  const find = (i) => (up[i] === i ? i : (up[i] = find(up[i])));
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    if (!link(items[i], items[j])) continue;
    const a = find(i), b = find(j);
    if (a === b || (own[a] && own[b] && own[a] !== own[b])) continue;
    up[a] = b;
    own[b] = own[b] || own[a];
  }
  const groups = new Map();
  items.forEach((p, i) => { const k = find(i); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); });
  return [...groups.values()];
}

/** HTML text on a stage outside its svgs (the HUD's tags and clock pills): one block per element */
function htmlBlocks(stage) {
  const out = [];
  const sr = stage.getBoundingClientRect(), box = { l: sr.left, r: sr.right, t: sr.top, b: sr.bottom };
  const byEl = new Map();
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    if (!p || !n.textContent.trim() || p.closest('svg, .fig__fallback')) continue;
    if (opacityOf(p, stage) < 0.05) continue;
    // visually hidden (clipped to a pixel, as screen-reader text is) or off the stage: not seen
    let clipped = false;
    for (let a = p; a && a !== stage && !clipped; a = a.parentElement) {
      const b = a.getBoundingClientRect();
      clipped = (b.width <= 1 || b.height <= 1) && getComputedStyle(a).overflow !== 'visible';
    }
    const rg = document.createRange();
    rg.selectNodeContents(n);
    const r = rg.getBoundingClientRect();
    if (clipped || r.width <= 1 || r.height <= 1 || !boxesMeet({ l: r.left, r: r.right, t: r.top, b: r.bottom }, box)) continue;
    byEl.set(p, (byEl.get(p) || '') + n.textContent);
  }
  for (const s of byEl.values()) { const str = snippet(s, Infinity), n = wordCount(str); if (n) out.push({ str, n }); }
  return out;
}

/** audit(root = every Focus svg on the page, { min = 12, art = true }) → report (art: false skips onArt and the leaders' report) */
export function audit(root = null, { min = 12, art = true } = {}) {
  let svgs;
  if (!root) svgs = [...document.querySelectorAll('svg.fk-svg')];
  else if (root.tagName?.toLowerCase() === 'svg') svgs = [root];
  else {
    svgs = [...root.querySelectorAll('svg.fk-svg')];
    // a stage drawn without the kit: audit its outermost svgs
    if (!svgs.length) svgs = [...root.querySelectorAll('svg')].filter((s) => !s.parentElement?.closest('svg'));
  }
  const rep = { texts: 0, min: Infinity, small: [], overlaps: [], offStage: [], crossings: [], throughText: [], onArt: [], haloOnArt: [], domains: [], words: 0, domainWords: 0, blocks: 0, blockTexts: [], leaders: 0, leaderEnds: [], leaderBare: [], leaderThrough: [] };
  const blocks = [];
  const stages = new Set();
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect();
    if (!sr.width) continue;
    const cache = new Map();
    const all = textLeaves(svg), L = leaderLines(svg);
    // an open name card hides what lies under it
    const cards = [...svg.querySelectorAll('.fk-card-plate')].filter((r) => opacityOf(r, svg) > 0.5).map((r) => { const b = r.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; });
    const T = all.filter((t) => t.card || !cards.some((c) => boxesMeet(c, t.box)));
    rep.texts += T.length;
    const pieces = textPieces(T, sr);
    for (const p of pieces) if (p.dom) rep.domainWords += p.n;
    blocks.push(...textBlocks(pieces.filter((p) => !p.dom)));
    const stage = svg.closest('.fig__stage');
    if (stage && (!root || root.contains(stage))) stages.add(stage);
    for (const t of T) {
      if (t.dom) { rep.domains.push(`${t.text} ${t.px}px`); continue; }
      rep.min = Math.min(rep.min, t.px);
      if (t.px < min - 0.05) rep.small.push(`${t.text} (${t.px}px)`);
      if (t.box.l < sr.left - 0.5 || t.box.r > sr.right + 0.5 || t.box.t < sr.top - 0.5 || t.box.b > sr.bottom + 0.5) rep.offStage.push(t.text);
    }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i], b = T[j];
      if (a.el === b.el) continue;
      const ox = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l), oy = Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t);
      if (ox > 1.5 && oy > 2) rep.overlaps.push(`"${a.text}" x "${b.text}"`);
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      if (L[i].owner && L[i].owner === L[j].owner) continue;
      let hit = false;
      for (let a = 0; a + 1 < L[i].pts.length && !hit; a++) for (let b = 0; b + 1 < L[j].pts.length && !hit; b++) hit = segsCross(L[i].pts[a], L[i].pts[a + 1], L[j].pts[b], L[j].pts[b + 1]);
      if (hit) rep.crossings.push(`${L[i].name} x ${L[j].name}`);
    }
    for (const l of L) for (const t of T) {
      if (t.owner && t.owner === l.owner) continue;
      for (let a = 0; a + 1 < l.pts.length; a++) if (segHitsBox(l.pts[a], l.pts[a + 1], t.box)) { rep.throughText.push(`${l.name} through "${t.text}"`); break; }
    }
    if (!art) continue;
    const grounds = [];
    const S = artShapes(svg, sr, cache, grounds);
    leaderChecks(svg, sr, L, S, grounds, rep);
    for (const t of T) {
      if (t.dom || t.ok) continue;
      const meet = S.filter((s) => boxesMeet(s.box, t.box));
      // the text's own label, badge or card: its filled shapes (a badge's disc, a card's plate)
      // cover whatever lies under them, so points on them are not checked
      const own = t.home ? meet.filter((s) => t.home.contains(s.el)) : [];
      const near = meet.filter((s) => !own.includes(s));
      if (!near.length) continue;
      const backed = own.filter((s) => s.fill);
      // sample the ink box on a grid (every ~5 px, three rows); two hits make a collision
      const w = t.box.r - t.box.l, h = t.box.b - t.box.t;
      const nx = Math.max(2, Math.ceil(w / 5)), ny = 3;
      let hits = 0, on = null;
      for (let i = 0; i < nx && hits < 2; i++) for (let j = 0; j < ny && hits < 2; j++) {
        const x = t.box.l + 1 + ((w - 2) * (i + 0.5)) / nx, y = t.box.t + (h * (j + 0.5)) / ny;
        const at = (q) => x >= q.box.l && x <= q.box.r && y >= q.box.t && y <= q.box.b && inShape(q, x, y, svg);
        if (backed.length && backed.some(at)) continue;
        const s = near.find(at);
        if (s) { hits++; on = on || s; }
      }
      if (hits >= 2) (t.halo ? rep.haloOnArt : rep.onArt).push(`"${t.text}" on ${what(on.el)}`);
    }
  }
  for (const st of stages) blocks.push(...htmlBlocks(st));
  rep.words = blocks.reduce((s, b) => s + b.n, 0);
  rep.blocks = blocks.length;
  rep.blockTexts = blocks.map((b) => `${snippet(b.str, 48)}${b.str.length > 48 ? '…' : ''} (${b.n})`);
  if (rep.min === Infinity) rep.min = null;
  rep.ok = !rep.small.length && !rep.overlaps.length && !rep.offStage.length && !rep.crossings.length && !rep.throughText.length && !rep.onArt.length;
  return rep;
}
