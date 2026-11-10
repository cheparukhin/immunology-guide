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
//   words       words of visible text, leaving out an open name card (the reader asked for it)
//               and domain names. A word is a run between spaces holding a letter or a digit, so
//               "…" or a lone "+" is not one and a numbered badge's digit is; a row of single
//               letters set one per <text> element on one line (a DNA sequence) is one word.
//   domainWords the same count over domain names (fk-dom)
//   blocks      separate text blocks: labels, headings, notes, readout captions, numbered badges,
//               HUD tags. A label() is one block, and two labels are never one. A <text> element
//               is one block (lines() sets a multi-line block as one). Other <text> elements join
//               a block when they read as part of it: stacked on a shared left edge, centre or
//               right edge, the next line's box starting at most 0.3 em below the last (a name
//               set over its gloss with two text() calls; a numbered key's items stand further
//               apart), or on one line at most 1.25 em apart (a value and its caption, a badge
//               and the name beside it). Domain names are not blocks.
//   blockTexts  each block's text, shortened, with its word count, to check the grouping
// Counted text is visible by the checks' rules (opacity, not under an open card) and meets the
// stage. When the audit covers a whole stage (no root, or a root holding the stage), the stage's
// HTML text outside its svgs counts too, one block per element: the HUD's tags and clock pills.
// Visually hidden text (the screen-reader description) does not count.
// Run it from the console (window.__fk.audit()), from tools/shot.mjs, or in code.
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
    out.push({ owner: p.getAttribute('data-fk-label'), pts, name: p.closest('.fk-label')?.textContent.trim().slice(0, 24) || '(leader)' });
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

/** the drawn shapes of an svg that text can collide with, each with its screen box */
function artShapes(svg, sr, cache) {
  const out = [];
  const frames = new Map();
  const ppu = sr.width / (svg.viewBox?.baseVal?.width || sr.width);   // stage px per user unit
  for (const s of svg.querySelectorAll(GEOM)) {
    if (s.closest('defs, clipPath, mask, marker, pattern, symbol')) continue;
    if (s.classList.contains('fk-lead') || s.classList.contains('fk-hitpad')) continue;
    if (s.closest('.fk-ground, [data-fk-ground]')) continue;
    const r = s.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    // ground by size, measured against its frame (the stage, or the loupe it is drawn in): a large
    // fill, or a band across most of the frame at least 48 units deep (a cytoplasm wash; a membrane,
    // even at loupe scale, is thinner)
    // (never a label's, badge's or card's own shape: those back their own text)
    const fr = frameOf(s, sr, frames), owned = !!s.closest(OWNERS);
    if (!owned && r.width * r.height >= 0.12 * fr.area && Math.min(r.width, r.height) >= 0.2 * fr.side) continue;
    if (!owned && Math.min(r.right, fr.r) - Math.max(r.left, fr.l) >= 0.6 * fr.w && r.height >= 48 * ppu) continue;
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
const what = (el) => {
  for (let n = el; n && n.tagName?.toLowerCase() !== 'svg'; n = n.parentNode) {
    const c = [...(n.classList || [])].find((k) => k.startsWith('fk-') && k !== 'fk-hit');
    if (c) return c.slice(3);
  }
  const d = el.getAttribute('d');
  return `a ${el.tagName.toLowerCase()}${d ? ` (${d.slice(0, 18)}…)` : ''}`;
};

// ------------------------------------------------------------------ text load (for review)
const HAS_WORD = /[\p{L}\p{N}]/u;
const wordCount = (s) => s.split(/\s+/).filter((w) => HAS_WORD.test(w)).length;
const union = (bs) => ({ l: Math.min(...bs.map((b) => b.l)), r: Math.max(...bs.map((b) => b.r)), t: Math.min(...bs.map((b) => b.t)), b: Math.max(...bs.map((b) => b.b)) });

/**
 * The visible text of one svg (T: its leaves left after the visibility rules) as pieces, one per
 * <text> element that meets the stage: its leaves' text joined line by line, its word count, its
 * box (the leaves' boxes as laid out), its largest size, and the label it belongs to.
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
    for (const t of ls) lines.set(t.line, (lines.get(t.line) || '') + t.full);
    const str = snippet([...lines.values()].join(' '), Infinity);
    const n = wordCount(str);
    if (n) out.push({ el, str, n, box: union(ls.map((t) => t.rect)), px: Math.max(...ls.map((t) => t.px)), dom: ls[0].dom, owner: ls[0].owner, badge: !!el.closest('.fk-badge') });
  }
  return out;
}

/**
 * pieces → blocks. A label's pieces are one block, and two labels are never one. Other pieces join
 * when they read as one block: stacked on a shared left edge, centre or right edge with the next
 * line's box starting at most 0.3 em below the last one's (a name and its gloss set with two
 * text() calls; the gap between a numbered key's items is wider), or on one line at most 1.25 em
 * apart (a value and its caption, a badge and the name beside it); a chain of such links never joins
 * two labels. Within a block, a row of single letters set one per <text> element on one line (a DNA
 * or peptide sequence) counts as one word; digits, such as badges, count one each.
 */
function textBlocks(P) {
  const stacked = (a, b) => {
    const A = a.box, B = b.box, em = Math.min(a.px, b.px);
    const gap = Math.max(A.t, B.t) - (A.t <= B.t ? A.b : B.b);
    const aligned = Math.abs(A.l - B.l) <= 2 || Math.abs(A.r - B.r) <= 2 || Math.abs(A.l + A.r - B.l - B.r) <= 4;
    return aligned && gap <= 0.3 * em && gap >= -0.6 * em;
  };
  const inline = (a, b) => {
    const A = a.box, B = b.box;
    const ov = Math.min(A.b, B.b) - Math.max(A.t, B.t);
    const side = Math.max(A.l, B.l) - Math.min(A.r, B.r);
    return ov >= 0.5 * Math.min(A.b - A.t, B.b - B.t) && side <= 1.25 * Math.max(a.px, b.px);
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

/** audit(root = every Focus svg on the page, { min = 12, art = true }) → report */
export function audit(root = null, { min = 12, art = true } = {}) {
  let svgs;
  if (!root) svgs = [...document.querySelectorAll('svg.fk-svg')];
  else if (root.tagName?.toLowerCase() === 'svg') svgs = [root];
  else {
    svgs = [...root.querySelectorAll('svg.fk-svg')];
    // a stage drawn without the kit: audit its outermost svgs
    if (!svgs.length) svgs = [...root.querySelectorAll('svg')].filter((s) => !s.parentElement?.closest('svg'));
  }
  const rep = { texts: 0, min: Infinity, small: [], overlaps: [], offStage: [], crossings: [], throughText: [], onArt: [], haloOnArt: [], domains: [], words: 0, domainWords: 0, blocks: 0, blockTexts: [] };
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
    const S = artShapes(svg, sr, cache);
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
  rep.ok =!rep.small.length && !rep.overlaps.length && !rep.offStage.length && !rep.crossings.length && !rep.throughText.length && !rep.onArt.length;
  return rep;
}
