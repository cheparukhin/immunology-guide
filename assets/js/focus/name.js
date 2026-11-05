// Focus kit · naming: hover, keyboard focus or tap names any cell or molecule with a ring round it and
// a paper name card (hairline frame) inside the stage.
//
// Why a card in the stage and not the site popover (ctx.tooltip): the popover is page chrome. It
// takes the page theme (a dark card over a cream plate on a dark page, where Focus plates must look
// the same in both themes), the page's type rather than Jost, and it sits outside the SVG, so it
// escapes the plate at the stage edge, never reaches a stage-cropped shot and is not audited. The
// card is drawn in the stage's own type and units, stays inside the plate and is checked by the
// label audit like every other label. Its cost is length: a card takes a name and one to three short
// gloss lines; anything longer belongs in the caption or the figure's info card.
import { el, g, fx, polyD, clamp } from './svg.js';
import { INK } from './tokens.js';
import { text, lines, wrap as wrapText } from './labels.js';

/**
 * const names = namer(ctx, { onChange, chars, pad, minHit, ring, order })
 * Pass it to focusStage({ names }), which mounts it on the root, clears it before every draw and
 * syncs it after. Register entities inside draw():
 *   names.add(node, { kind, name, gloss, fill, label, at, pad })
 *     node   the entity's group (a cell's grp, a molecule's grp, a wrapper you drew it into)
 *     kind   entities of one kind share one keyboard stop: the first visible one takes Tab
 *     name   the card's name line; gloss: a string (wrapped to `chars`) or an array of lines.
 *            Either may be a function () => value, read each time the card opens (state-dependent).
 *     fill   the name's colour (tone(...).text); label: the accessible name (default: name)
 *     at     () => [x, y, r] in root units, for a ring that tracks something other than the bbox
 *     pad    px added round the node's box for a hit target (default 4; never under minHit across)
 * Behaviour: a mouse hover previews; a tap or click pins (again to unpin); Tab reaches one entity of
 * each kind, focus previews and announces it, Enter or Space pins; Escape, a tap elsewhere or
 * leaving the entity clears.
 * order: the Tab order, as kinds: an array, or a function () => array read whenever Tab moves (so it can
 * follow the step). Stops of the kinds listed come first, in that order, then the rest in document
 * order; Tab and Shift+Tab walk them so and then leave the figure, and Tab into the figure lands on the
 * first (Shift+Tab, on the last). Without it, Tab follows the document (drawing) order, which puts
 * the ground's context cells first. A redraw clears every registration. An entity that is not shown
 * (display none, visibility hidden, or opacity under 0.05 on it or an ancestor) answers nothing: its
 * hit pad follows visibility, and show() refuses it. The hit pad and the ring fit what is shown inside
 * the node (its hidden parts and moved children do not count): sync() refits every pad, show() the
 * entity's ring.
 * → { add, show(node | rec, { pin }), hide(), sync(), syncAfter(stepper), refresh(), mount(root, st), reset(),
 *     current, pinned, records }
 *   sync()     reassign the keyboard stops after a state change shows or hides entities
 *   syncAfter(stepper)  sync() once the site stepper's timeline comes to rest on its current step;
 *              call it from the stepper's onChange (any way of reaching a step: animated, jumped, reduced
 *              motion). With no stepper (or no timeline yet) it syncs at once.
 *   pinned     true while the open card was pinned by a tap, click or Enter (a hover or focus preview: false)
 *   onChange(rec | null) runs when a card opens, closes, or turns from a preview into a pinned card
 *              or back (read api.pinned in it); e.g. to fade the figure's labels
 * The card layer carries data-fk-for (the entity's data-fk-name) and data-fk-pinned while it is open.
 */
export function namer(ctx, { onChange = null, chars = null, pad = 4, minHit = 24, ring: ringInk = INK.type, order = null } = {}) {
  let root = null, st = null, layer = null, seq = 0;
  let current = null, pinned = false, still = null;
  let tabDir = 0;   // +1 / -1 while a Tab / Shift+Tab is moving the focus (order only)
  const recs = new Map();
  const api = {
    get current() { return current; },
    get pinned() { return !!current && pinned; },
    get records() { return [...recs.values()]; },
    mount(r, s) {
      root = r; st = s;
      root.classList.add('fk-named');
      ctx.on(root, 'pointerover', (e) => {
        if (e.pointerType !== 'mouse' || pinned) return;
        const rec = shownFrom(e.target);
        if (rec && rec !== current) show(rec, {});
      });
      ctx.on(root, 'pointerout', (e) => {
        if (e.pointerType !== 'mouse' || pinned || !current) return;
        const to = e.relatedTarget && shownFrom(e.relatedTarget);
        if (to !== current) hide();
      });
      ctx.on(root, 'click', (e) => {
        const rec = shownFrom(e.target);
        if (!rec) { if (current) hide(); return; }
        if (rec === current && pinned) hide();
        else show(rec, { pin: true, say: true });
      });
      ctx.on(root, 'keydown', (e) => {
        if (e.key === 'Tab') { if (order) tabMove(e); return; }
        if (e.key === 'Escape') { if (current) { hide(); e.stopPropagation(); } return; }
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const rec = recFrom(e.target);
        if (!rec) return;
        e.preventDefault();
        if (rec === current && pinned) hide(); else show(rec, { pin: true, say: true });
      });
      ctx.on(root, 'focusin', (e) => {
        const rec = recFrom(e.target);
        if (!rec || (order && tabDir && enter(rec, e))) return;
        if (rec !== current) show(rec, { say: true });
      });
      ctx.on(root, 'focusout', (e) => {
        const rec = recFrom(e.target);
        if (rec && rec === current && !(e.relatedTarget && recFrom(e.relatedTarget) === rec)) hide();
      });
      ctx.on(document, 'pointerdown', (e) => { if (current && !(root.contains(e.target) && shownFrom(e.target))) hide(); });
      ctx.on(document, 'keydown', (e) => { if (e.key === 'Escape' && current) hide(); });
      if (order) {
        // which way a Tab moves the focus, seen before the browser moves it (capture), until it has
        ctx.on(document, 'keydown', (e) => { if (e.key === 'Tab') { tabDir = e.shiftKey ? -1 : 1; setTimeout(() => { tabDir = 0; }, 0); } }, { capture: true });
      }
      return api;
    },
    reset() { hide(); recs.clear(); layer = null; stopStill(); },
    add(node, spec) {
      if (!node) return null;
      const id = `n${++seq}`;
      const rec = { id, node, pad, ...spec };
      rec.box = localBox(node);
      node.classList.add('fk-hit');   // figures.css gives it the pointer cursor
      node.setAttribute('data-fk-name', id);
      if (rec.box) { makePad(rec); placePad(rec); }
      recs.set(id, rec);
      return rec;
    },
    show: (x, o) => show(typeof x?.id === 'string' && recs.has(x.id) ? x : recFrom(x), o || {}),
    hide: () => hide(),
    sync() {
      const seen = new Set();
      for (const rec of recs.values()) {
        const vis = rec.node.isConnected && visible(rec.node);   // a removed entity never takes its kind's stop
        fit(rec);   // hidden entities too, so a pad depends on the state, not on the path to it
        rec.stop = vis && !seen.has(rec.kind ?? rec.id);
        if (rec.stop) {
          seen.add(rec.kind ?? rec.id);
          rec.node.setAttribute('tabindex', '0');
          rec.node.setAttribute('role', 'button');
          rec.node.setAttribute('aria-label', read(rec.label) || read(rec.name));
        } else {
          rec.node.removeAttribute('tabindex'); rec.node.removeAttribute('role'); rec.node.removeAttribute('aria-label');
        }
      }
      if (current && !visible(current.node)) hide();
      return api;
    },
    syncAfter(stepper) {
      stopStill();
      const tl = stepper?.timeline;
      const at = () => tl.labels?.[`s${stepper.index}`];
      const rest = () => at() != null && Math.abs(tl.time() - at()) < 1e-6;
      if (!tl || at() == null || rest()) { api.sync(); return api; }
      // the stepper moves its (paused) master timeline by tweening its time: each move renders it and
      // fires its onUpdate, the last one on the step's label
      const prev = tl.eventCallback('onUpdate');
      const onUpdate = function (...a) {
        prev?.apply(this, a);
        if (rest()) { stopStill(); api.sync(); }
      };
      tl.eventCallback('onUpdate', onUpdate);
      still = () => { if (tl.eventCallback('onUpdate') === onUpdate) tl.eventCallback('onUpdate', prev || null); };
      return api;
    },
    refresh() { if (current) draw(current); return api; },
  };
  function stopStill() { still?.(); still = null; }

  // ---------------------------------------------------------------- the Tab order (with `order`)
  /** the keyboard stops in Tab order: the kinds `order` lists first, in its order, then the document's */
  function stops() {
    const o = typeof order === 'function' ? order() : order;
    const ko = Array.isArray(o) ? o : [];
    const rank = (r) => { const i = ko.indexOf(r.kind); return i < 0 ? ko.length : i; };
    return [...recs.values()].filter((r) => r.stop && r.node.isConnected)
      .sort((a, b) => rank(a) - rank(b) || (a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }
  /** Tab on a stop: the next stop in order, or out of the figure past the other stops */
  function tabMove(e) {
    const rec = recFrom(e.target);
    if (!rec?.stop || e.target !== rec.node) return;
    const list = stops(), i = list.indexOf(rec), j = i + (e.shiftKey ? -1 : 1);
    if (i < 0) return;
    if (j >= 0 && j < list.length) { e.preventDefault(); list[j].node.focus(); return; }
    // the browser moves on from here: take the other stops out of the sequence until it has
    const others = list.filter((r) => r !== rec);
    for (const r of others) r.node.setAttribute('tabindex', '-1');
    setTimeout(() => { for (const r of others) if (r.stop) r.node.setAttribute('tabindex', '0'); }, 0);
  }
  /** Tab into the figure: land on the first stop in order (Shift+Tab: the last). → true if it moved */
  function enter(rec, e) {
    if (e.relatedTarget && recFrom(e.relatedTarget)) return false;   // between stops
    const list = stops(), want = tabDir > 0 ? list[0] : list[list.length - 1];
    if (!want || want === rec) return false;
    want.node.focus();
    return true;
  }

  const read = (v) => (typeof v === 'function' ? v() : v);
  function recFrom(node) {
    const w = node?.closest?.('[data-fk-name]');
    return (w && root && root.contains(w) && recs.get(w.getAttribute('data-fk-name'))) || null;
  }
  /** the entity under a pointer, if it is shown (a faded-out one counts as none) */
  function shownFrom(node) { const rec = recFrom(node); return rec && visible(rec.node) ? rec : null; }
  function show(rec, { pin = false, say = false }) {
    if (!rec || !root || !visible(rec.node)) return;
    const was = current, wasPinned = pinned;
    current = rec; pinned = pin;
    draw(rec);
    if (say || pin) ctx.announce(spoken(rec));
    if (was !== rec || pin !== wasPinned) onChange?.(rec);
  }
  function hide() {
    const was = current;
    current = null; pinned = false;
    layer?.replaceChildren();
    layer?.removeAttribute('data-fk-for');
    layer?.removeAttribute('data-fk-pinned');
    if (was) onChange?.(null);
  }
  const glossOf = (rec, n) => {
    const gl = read(rec.gloss);
    if (!gl) return [];
    return Array.isArray(gl) ? gl : wrapText(gl, n);
  };
  const spoken = (rec) => [read(rec.name), ...glossOf(rec, 999)].filter(Boolean).join('. ');

  function draw(rec) {
    if (!layer || !layer.isConnected) layer = g(root, { class: 'fk-card', 'pointer-events': 'none', 'aria-hidden': 'true' });
    root.appendChild(layer);   // always on top
    layer.replaceChildren();
    layer.setAttribute('data-fk-for', rec.id);
    layer.toggleAttribute('data-fk-pinned', pinned);
    const V = st?.view || { x0: 0, x1: root.viewBox.baseVal.width, h: root.viewBox.baseVal.height, s: 1 };
    // the entity's box in root units
    let cx, cy, rw, rh;
    if (rec.at) { const [x, y, r] = rec.at(); cx = x; cy = y; rw = rh = 2 * r; } else {
      const b = rootBox(rec);
      if (!b) return;
      cx = (b.x0 + b.x1) / 2; cy = (b.y0 + b.y1) / 2; rw = b.x1 - b.x0; rh = b.y1 - b.y0;
    }
    const roundish = rec.at || Math.max(rw, rh) / Math.max(1, Math.min(rw, rh)) <= 1.6;
    let hit;   // the ring's extent, for placing the card and its leader
    if (roundish) {
      const r = Math.max(8, Math.max(rw, rh) / 2 + 5);
      el('circle', { cx, cy, r, fill: 'none', stroke: ringInk, 'stroke-width': 1.5 }, layer);
      hit = { x0: cx - r, x1: cx + r, y0: cy - r, y1: cy + r, edge: (px, py) => { const d = Math.hypot(px - cx, py - cy) || 1; return [cx + ((px - cx) / d) * r, cy + ((py - cy) / d) * r]; } };
    } else {
      const x0 = cx - rw / 2 - 5, y0 = cy - rh / 2 - 5, w = rw + 10, h = rh + 10;
      el('rect', { x: x0, y: y0, width: w, height: h, rx: 6, fill: 'none', stroke: ringInk, 'stroke-width': 1.5 }, layer);
      hit = { x0, x1: x0 + w, y0, y1: y0 + h, edge: (px, py) => [clamp(px, x0, x0 + w), clamp(py, y0, y0 + h)] };
    }
    // the card: name over gloss lines on paper, hairline frame
    const n = chars || (V.w * V.s < 600 ? 30 : 38);
    const plate = el('rect', { x: 0, y: 0, width: 10, height: 10, class: 'fk-card-plate', fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, layer);
    const tg = g(layer);
    const nm = read(rec.name), gl = glossOf(rec, n);
    if (nm) text(tg, 0, 0, nm, 'fk-name', { fill: rec.fill || INK.type });
    if (gl.length) lines(tg, 0, nm ? 17 : 0, gl, 'fk-gloss', { fill: INK.type2 });
    let bb;
    try { bb = tg.getBBox(); } catch { bb = { x: 0, y: -12, width: 120, height: 16 }; }
    const P = 10, w = bb.width + 2 * P, h = bb.height + 2 * P - 2, m = 6, gap = 10;
    const box = { x0: V.x0 + m, x1: V.x0 + V.w - m, y0: m, y1: V.h - m };
    const mx = (hit.x0 + hit.x1) / 2, my = (hit.y0 + hit.y1) / 2;
    const cands = [
      [mx - w / 2, hit.y0 - gap - h], [mx - w / 2, hit.y1 + gap], [hit.x1 + gap, my - h / 2], [hit.x0 - gap - w, my - h / 2],
      [hit.x1 + gap, hit.y0 - gap - h], [hit.x0 - gap - w, hit.y0 - gap - h], [hit.x1 + gap, hit.y1 + gap], [hit.x0 - gap - w, hit.y1 + gap],
    ];
    const fits = ([x, y]) => x >= box.x0 && y >= box.y0 && x + w <= box.x1 && y + h <= box.y1;
    // the figure's HTML overlays (the HUD's clock and tags) sit over the stage: keep the card off them
    const over = overlays();
    const clear = ([x, y]) => !over.some((o) => x < o.x1 && x + w > o.x0 && y < o.y1 && y + h > o.y0);
    let [bx, by] = cands.find((c) => fits(c) && clear(c)) || cands.find(fits) || cands[0];
    bx = clamp(bx, box.x0, Math.max(box.x0, box.x1 - w)); by = clamp(by, box.y0, Math.max(box.y0, box.y1 - h));
    plate.setAttribute('x', fx(bx)); plate.setAttribute('y', fx(by)); plate.setAttribute('width', fx(w)); plate.setAttribute('height', fx(h));
    tg.setAttribute('transform', `translate(${fx(bx + P - bb.x)},${fx(by + P - 1 - bb.y)})`);
    // a short leader from the card to the ring, when they are apart
    const px = clamp(mx, bx, bx + w), py = clamp(my, by, by + h);
    const q = hit.edge(px, py);
    if (Math.hypot(q[0] - px, q[1] - py) > 4 && !(px > hit.x0 && px < hit.x1 && py > hit.y0 && py < hit.y1)) el('path', { d: polyD([[px, py], q]), class: 'fk-lead' }, layer);
  }

  /** the boxes (root units, with a 2 px margin) of the HTML the figure lays over its stage: the HUD's
   *  corners (ctx.tag, ctx.ui.clock) and HTML labels (.fig__layer); a box includes its padding */
  function overlays() {
    const stage = root.parentElement, m = root.getScreenCTM?.();
    if (!stage || !m) return [];
    const inv = m.inverse(), out = [];
    for (const n of stage.querySelectorAll(':scope > .fig__hud .fig__hud-slot > *, :scope > .fig__layer > *')) {
      const r = n.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
      out.push({ x0: Math.min(a.x, b.x) - 2, y0: Math.min(a.y, b.y) - 2, x1: Math.max(a.x, b.x) + 2, y1: Math.max(a.y, b.y) + 2 });
    }
    return out;
  }
  /** refit the entity's box (and its hit pad) to what is shown inside it now */
  function fit(rec) {
    const b = shownBox(rec.node);
    if (!b) return;
    rec.box = b;
    makePad(rec);   // an entity named before it was drawn gets its pad at its first fit
    placePad(rec);
  }
  function makePad(rec) {
    if (rec.hit || rec.node.tagName.toLowerCase() !== 'g') return;
    // 'visible': the pad's whole box is a target, unpainted as it is, but only while the entity is
    // shown ('all' would let a faded-out entity, under visibility: hidden, answer hover and tap)
    rec.hit = el('rect', { fill: 'none', 'pointer-events': 'visible', class: 'fk-hitpad' }, rec.node);
  }
  function placePad(rec) {
    if (!rec.hit) return;
    const b = rec.box, p = rec.pad;
    const w = Math.max(b.width + 2 * p, minHit), h = Math.max(b.height + 2 * p, minHit);
    for (const [k, v] of [['x', b.x + b.width / 2 - w / 2], ['y', b.y + b.height / 2 - h / 2], ['width', w], ['height', h]]) rec.hit.setAttribute(k, fx(v));
  }
  function rootBox(rec) {
    fit(rec);
    if (!rec.box || !rec.box.width) rec.box = localBox(rec.node);
    const b = rec.box;
    if (!b) return null;
    const m = root.getScreenCTM()?.inverse().multiply(rec.node.getScreenCTM());
    if (!m) return null;
    const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    return { x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) };
  }
  function visible(node) {
    for (let n = node; n && n !== root?.parentNode; n = n.parentNode) {
      if (!(n instanceof Element)) break;
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    }
    return true;
  }
  return api;
}

function localBox(node) {
  try { const b = node.getBBox(); return b && (b.width || b.height) ? { x: b.x, y: b.y, width: b.width, height: b.height } : null; } catch { return null; }
}

// what a hit pad never fits: other pads, and parts that draw nothing themselves
const SKIP = new Set(['clippath', 'defs', 'mask', 'title', 'desc', 'lineargradient', 'radialgradient', 'pattern', 'symbol', 'style', 'script']);
const MAYHIDE = '[style], [opacity], [display], [visibility], .fk-hitpad';
/** a part hidden in its own right (not by an ancestor of the entity: a hidden entity still gets a fit) */
function hiddenEl(n, parentVis) {
  const cs = getComputedStyle(n);
  if (cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return true;
  return cs.visibility === 'hidden' && (parentVis !== 'hidden' || n.style.visibility === 'hidden' || n.getAttribute('visibility') === 'hidden');
}
/**
 * The box, in the node's own units, of what is shown inside it: its children as they are placed now,
 * without hit pads and without any part that is hidden (display none, visibility hidden, opacity
 * under 0.05). A subtree that nothing inside can hide is measured whole. null when nothing is shown.
 * Whether the entity itself is shown does not count, so the fit of a hidden entity is its state's.
 */
function shownBox(node) {
  const base = node.getScreenCTM?.();
  if (!base) return localBox(node);
  const inv = base.inverse();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (c) => {
    let b;
    try { b = c.getBBox(); } catch { return; }
    if (!b || (!b.width && !b.height)) return;
    const s = c.getScreenCTM();
    if (!s) return;
    const m = inv.multiply(s);
    for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
      const px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
  };
  const walk = (n, pv) => {
    for (const c of n.children) {
      const tag = c.tagName.toLowerCase();
      if (SKIP.has(tag) || c.classList.contains('fk-hitpad') || hiddenEl(c, pv)) continue;
      if (tag === 'g' || tag === 'a' || tag === 'svg') { if (c.querySelector(MAYHIDE)) walk(c, getComputedStyle(c).visibility); else add(c); } else add(c);
    }
  };
  walk(node, getComputedStyle(node).visibility);
  return x1 >= x0 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null;
}
