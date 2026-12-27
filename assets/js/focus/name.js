//# allFunctionsCalledOnLoad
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
import { text, lines, wrap as wrapText, drawing } from './labels.js';
import { later } from './motion.js';

/**
 * const names = namer(ctx, { onChange, chars, pad, minHit, ring, order, keepOut })
 * Pass it to focusStage({ names }), which mounts it on the root, clears it before every draw and
 * syncs it after. Register entities inside draw():
 *   names.add(node, { kind, name, gloss, fill, label, at, pad, keepOut })
 *     node   the entity's group (a cell's grp, a molecule's grp, a wrapper you drew it into)
 *     kind   entities of one kind share one keyboard stop: the first visible one takes Tab
 *     name   the card's name line; gloss: a string (wrapped to `chars`) or an array of lines.
 *            Either may be a function () => value, read each time the card opens (state-dependent).
 *     fill   the name's colour (tone(...).text); label: the accessible name (default: name)
 *     at     () => [x, y, r] in root units, for a ring that tracks something other than the bbox
 *     pad    px added round the node's box for a hit target (default 4; never under minHit across)
 *     keepOut  boxes this entity's card keeps off, added to the namer's own (below)
 * The ring is the one frame round a named entity: while its card is open the browser's focus outline is
 * off, and it comes back when the card closes (Escape) with the focus still there. Text the card lies on,
 * even by a corner, goes whole while the card is open (class fk-under, figures.css), so that no word is cut
 * by the plate and none is left without the rest of its phrase: a label goes with its leaders, and texts drawn
 * apart that read as one go together (a number with its unit or its caption, a gloss with the name close over
 * it); keepOut is for text that must stay. A numbered disc (badge()) is a pin on the drawing: the card covers
 * it as it covers the rest of the art.
 * Behaviour: a mouse hover previews; a tap or click pins (again to unpin); Tab reaches one entity of
 * each kind, focus previews and announces it, Enter or Space pins; Escape, a tap elsewhere or
 * leaving the entity clears.
 * order: the Tab order, as kinds: an array, or a function () => array read whenever Tab moves (so it can
 * follow the step). Stops of the kinds listed come first, in that order, then the rest in document
 * order; Tab and Shift+Tab walk them so and then leave the figure, and Tab into the figure lands on the
 * first (Shift+Tab, on the last). Without it, Tab follows the document (drawing) order, which puts
 * the ground's context cells first. A redraw clears every registration. An entity that is not shown
 * (display none, visibility hidden, or opacity under 0.05 on it or an ancestor) answers nothing: its
 * hit pad is switched off, and show() refuses it; so does an entity with every drawn part hidden. A
 * pointer over a hidden entity reaches the shown one under it.
 * The hit pad and the ring fit what is shown inside the node (its hidden parts and moved children do not
 * count): sync() refits every pad, show() the entity's ring. A pad is the entity's box, padded. Where
 * another shown entity's box reaches into it (a cell beside a long diagonal vessel, a cell among spread
 * pins under one name), the pad gives up what it holds of that box, except on and beside its own
 * parts: the stretch its parts leave empty goes to the neighbour, in cells half of minHit across. Only
 * a pad at least 2.5 minHit each way is cut. A pad lies over everything drawn in its entity; an
 * entity nested in it answers first where the pointer is on the nested one.
 * keepOut: boxes a card keeps off, besides the figure's HTML overlays: an array, or a function (rec) =>
 * array read each time a card is placed, of { x0, y0, x1, y1 } (a label()'s box), [x, y, w, h] (root
 * units) or an SVG element (its shown box; skipped while hidden). A card takes the first place beside
 * its entity that is inside the stage and clear of them; when there is none, it is pulled inside the
 * stage, and if it then lies on one of them it takes the clear place nearest its entity. It gives the boxes
 * up, text first, only where it would otherwise hide the very thing it names.
 * → { add, show(node | rec, { pin }), hide(), sync(), syncAfter(stepper), refresh(), mount(root, st), reset(),
 *     current, pinned, records }
 *   refresh()  place the open card again (its entity moved). It may be called every frame: the text under
 *              the card is looked for again only once the plate has moved over 2 px, and at every sync()
 *   sync()     reassign the keyboard stops after a state change shows or hides entities. With no card open the
 *              pads and stops are fitted a little later, while the page is idle, and at the latest when a
 *              pointer comes to the stage, a Tab is pressed or a card is asked for
 *   syncAfter(stepper)  sync() once the site stepper's timeline comes to rest on its current step;
 *              call it from the stepper's onChange (any way of reaching a step: animated, jumped, reduced
 *              motion). With no stepper (or no timeline yet) it syncs at once.
 *   pinned     true while the open card was pinned by a tap, click or Enter (a hover or focus preview: false)
 *   onChange(rec | null) runs when a card opens, closes, or turns from a preview into a pinned card
 *              or back (read api.pinned in it); e.g. to fade the figure's labels
 * The card layer carries data-fk-for (the entity's data-fk-name) and data-fk-pinned while it is open.
 */
export function namer(ctx, { onChange = null, chars = null, pad = 4, minHit = 24, ring: ringInk = INK.type, order = null, keepOut = null } = {}) {
  let root = null, st = null, layer = null, seq = 0;
  let current = null, pinned = false, still = null;
  let tabDir = 0;   // +1 / -1 while a Tab / Shift+Tab is moving the focus (order only)
  const recs = new Map();
  // Entities registered and not measured yet. Their boxes are read together, by the next fitting or at
  // the end of the task that registered them: reading each one in add() would force a layout per
  // entity while the scene is still being drawn.
  const pending = [];
  let flushQueued = false;
  // The fitting a sync() asked for and that waits for an idle moment: nobody sees a pad or a stop, so it does not
  // hold up the step that asked. settled(): do it now, before anything reads it.
  let job = null;
  // what visible() found, kept while nothing else runs: to the end of a slice of the reads
  const seen = new Map(); let kept = false;
  const known = () => { if (!kept) { kept = true; seen.clear(); queueMicrotask(() => { kept = false; }); } return seen; };
  const settled = () => { if (job) { const j = job; job = null; j.flush(); } };
  let framed = null;    // { node, was }: the entity whose focus outline is off, and the inline outline it had
  let under = new Set(), coveredAt = null, coverQueued = false;   // the text the open card lies on, and where the plate was then
  const api = {
    get current() { return current; },
    get pinned() { return !!current && pinned; },
    get records() { return [...recs.values()]; },
    mount(r, s) {
      root = r; st = s;
      root.classList.add('fk-named');
      ctx.on(root, 'pointerover', (e) => {
        settled();
        if (e.pointerType !== 'mouse' || pinned) return;
        const rec = shownAt(e.target, e);
        if (rec && rec !== current) show(rec, {});
      });
      ctx.on(root, 'pointerout', (e) => {
        if (e.pointerType !== 'mouse' || pinned || !current) return;
        const to = e.relatedTarget && shownAt(e.relatedTarget, e);
        if (to !== current) hide();
      });
      // inside one pad the target never changes: follow the pointer onto and off the entities under it
      ctx.on(root, 'pointermove', (e) => {
        if (e.pointerType !== 'mouse' || pinned) return;
        const base = recFrom(e.target);
        if (!base || !(looksUnder(base, e.target))) return;
        const rec = shownAt(e.target, e);
        if (rec && rec !== current) show(rec, {}); else if (!rec && current) hide();
      });
      ctx.on(root, 'click', (e) => {
        settled();
        const rec = shownAt(e.target, e);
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
        settled();
        const rec = recFrom(e.target);
        if (!rec || (order && tabDir && enter(rec, e))) return;
        if (rec !== current) show(rec, { say: true });
      });
      ctx.on(root, 'focusout', (e) => {
        const rec = recFrom(e.target);
        if (rec && rec === current && !(e.relatedTarget && recFrom(e.relatedTarget) === rec)) hide();
      });
      ctx.on(document, 'pointerdown', (e) => { if (current && !(root.contains(e.target) && shownAt(e.target, e))) hide(); });
      ctx.on(document, 'keydown', (e) => { if (e.key === 'Escape' && current) hide(); });
      // a press anywhere may move the focus here or start the next step
      for (const type of ['pointerdown', 'keydown']) ctx.on(document, type, settled, { capture: true });
      if (order) {
        // which way a Tab moves the focus, seen before the browser moves it (capture), until it has
        ctx.on(document, 'keydown', (e) => { if (e.key === 'Tab') { tabDir = e.shiftKey ? -1 : 1; setTimeout(() => { tabDir = 0; }, 0); } }, { capture: true });
      }
      return api;
    },
    reset() { hide(); recs.clear(); pending.length = 0; job?.cancel(); job = null; layer = null; stopStill(); },
    add(node, spec) {
      if (!node) return null;
      const id = `n${++seq}`;
      const rec = { id, node, pad, ...spec };
      rec.box = null;
      node.classList.add('fk-hit');   // figures.css gives it the pointer cursor
      node.setAttribute('data-fk-name', id);
      // the pad takes its place now, after what is drawn so far; its shape waits for the box (flush)
      if (drawnIn(node)) makePad(rec);
      recs.set(id, rec);
      nesting(rec);
      pending.push(rec);
      // (what focusStage draws with this namer it fits right after)
      if (!flushQueued && !(drawing() && st?.names === api)) { flushQueued = true; queueMicrotask(flush); }
      return rec;
    },
    show: (x, o) => settled() || show(typeof x?.id === 'string' && recs.has(x.id) ? x : recFrom(x), o || {}),
    hide: () => hide(),
    sync() {
      job?.cancel();
      const steps = api.fitting();
      job = later(() => steps.next().done, { wait: 120 });
      if (current) settled();   // (the open card may be about something this state hides)
      return api;
    },
    /** what sync() does, in small steps, for focusStage, whose mount gives the page a turn between them */
    *fitting() {
      const all = [...recs.values()], firsts = new Set();
      kept = false;
      flush();
      yield 'small';
      // Reads first, writes last, so the browser lays the scene out once. Every box first: a pad is cut
      // by the boxes of the entities round it.
      for (const rec of all) {
        rec.vis = rec.node.isConnected && visible(rec.node, known());   // a removed entity never takes its kind's stop
        measure(rec);   // hidden entities too, so a pad depends on the state, not on the path to it
        yield 'small';
      }
      const shapes = [];
      for (const rec of all) { shapes.push(padShape(rec, rec.vis)); yield 'small'; }
      for (const rec of all) nesting(rec);
      yield 'small';
      all.forEach((rec, i) => {
        writePad(rec, shapes[i], true);
        rec.stop = rec.vis && !rec.gone && !firsts.has(rec.kind ?? rec.id);
        if (rec.stop) {
          firsts.add(rec.kind ?? rec.id);
          attr(rec.node, 'tabindex', '0');
          attr(rec.node, 'role', 'button');
          attr(rec.node, 'aria-label', read(rec.label) || read(rec.name));
        } else {
          attr(rec.node, 'tabindex', null); attr(rec.node, 'role', null); attr(rec.node, 'aria-label', null);
        }
      });
      // An entity with other stops inside it is a group that takes focus, not a button: what a button
      // contains is presentational to assistive technology, which would lose the names inside it.
      const stops = all.filter((r) => r.stop);
      for (const rec of stops) if (stops.some((o) => o !== rec && rec.node.contains(o.node))) attr(rec.node, 'role', 'group');
      job = null;   // (hide() may have the figure ask for more)
      if (current && !shown(current)) hide();
      if (current) { coveredAt = null; coverSoon(); }   // the state's text may have changed under a still card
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
  /** an entity that is shown: in the document, not hidden, and with a drawn part that shows (a stale
   *  "nothing shows" is measured again, so an entity shown since the last sync() answers) */
  function shown(rec) {
    if (!rec.node.isConnected || !visible(rec.node)) return false;
    if (rec.gone) fit(rec);
    return !rec.gone;
  }
  /** whether a pointer on `target` (part of `rec`) must be looked under: a hidden entity lets the
   *  pointer through, and a pad lies over the entities nested in its own */
  function looksUnder(rec, target) { return !shown(rec) || (target === rec.hit && rec.nests); }
  /**
   * The entity a pointer on `target` at the event's point is for. Mostly the target's own; but a hidden
   * entity (faded out without visibility: hidden, or with no part showing) counts as glass, and under a
   * pad the entities nested in the pad's own come first, the innermost on top. An event without a
   * point of its own (a synthetic click) gets the target's entity.
   */
  function shownAt(target, e) {
    const rec = recFrom(target);
    if (!rec) return null;
    if (!looksUnder(rec, target)) return rec;
    const stack = e && Number.isFinite(e.clientX) && document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [];
    const i0 = stack.indexOf(target);
    if (i0 < 0) return shown(rec) ? rec : null;
    let held = null;   // the innermost shown entity whose pad the pointer has passed through
    for (let i = i0; i < stack.length; i++) {
      const n = stack[i], r = recFrom(n);
      if (!r) return held;                                   // art that names nothing: it covers the rest
      if (!shown(r)) continue;                               // glass
      if (held && !held.node.contains(r.node)) return held;  // out of the pad's entity
      if (n === r.hit) { held = r; continue; }
      return r;
    }
    return held;
  }
  /** note which entities hold others: the entity itself, and the ones it sits in */
  function nesting(rec) {
    rec.nests = !!rec.node.querySelector?.('[data-fk-name]');
    for (let up = rec.node.parentNode?.closest?.('[data-fk-name]'); up && root?.contains(up); up = up.parentNode?.closest?.('[data-fk-name]')) {
      const r = recs.get(up.getAttribute('data-fk-name'));
      if (r) r.nests = true;
    }
  }
  function show(rec, { pin = false, say = false }) {
    if (!rec || !root || !shown(rec)) return;
    const was = current, wasPinned = pinned;
    current = rec; pinned = pin;
    draw(rec);
    if (say || pin) ctx.announce(spoken(rec));
    if (was !== rec || pin !== wasPinned) onChange?.(rec);
  }
  function hide() {
    const was = current;
    current = null; pinned = false;
    frame(null); uncover();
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
  /** the card as it is read out: the name, then the gloss as running text (its lines are broken by hand to
   *  fit the card, not where a sentence ends). A line may be parts, [[str, cls, fill], ...], as lines() takes */
  function spoken(rec) {
    const str = (L) => (Array.isArray(L) ? L.map((q) => (Array.isArray(q) ? q[0] : q)).join('') : String(L ?? '')).trim();
    const name = str(read(rec.name)), gloss = glossOf(rec, 999).map(str).filter(Boolean).join(' ');
    return name && gloss ? `${name}${/[.?!:]$/.test(name) ? '' : '.'} ${gloss}` : name || gloss;
  }

  function draw(rec) {
    if (!layer || !layer.isConnected) layer = g(root, { class: 'fk-card', 'pointer-events': 'none', 'aria-hidden': 'true' });
    root.appendChild(layer);   // always on top
    layer.replaceChildren();
    layer.setAttribute('data-fk-for', rec.id);
    layer.toggleAttribute('data-fk-pinned', pinned);
    const V = st?.view || { x0: 0, x1: root.viewBox.baseVal.width, h: root.viewBox.baseVal.height, s: 1 };
    // the entity's box in root units
    let cx, cy, rw, rh;
    if (rec.at) { fit(rec); const [x, y, r] = rec.at(); cx = x; cy = y; rw = rh = 2 * r; } else {
      const b = rootBox(rec);
      if (!b) { frame(null); uncover(); return; }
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
    frame(rec.node);   // the ring stands: it is the focus mark too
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
    // the figure's HTML overlays (the HUD's clock and tags) sit over the stage: keep the card off them,
    // and off the boxes the figure asks for (keepOut)
    const tags = overlays(), keep = keepBoxes(rec), over = [...tags, ...keep];
    const on = ([x, y], o) => x < o.x1 && x + w > o.x0 && y < o.y1 && y + h > o.y0;
    const clear = (c) => !over.some((o) => on(c, o));
    const pull = ([x, y]) => [clamp(x, box.x0, Math.max(box.x0, box.x1 - w)), clamp(y, box.y0, Math.max(box.y0, box.y1 - h))];
    let spot = cands.find((c) => fits(c) && clear(c));
    if (!spot) {
      // no free place beside the entity: the first that fits (else the first) pulled inside the stage;
      // and if that lies on a tag or a keep-out box, the clear place nearest the entity, off its ring
      // if one is: each place round it pulled inside the stage, and that first one slid off what it is on
      spot = pull(cands.find(fits) || cands[0]);
      const alt = cands.map(pull);
      if (!clear(spot)) {
        const [sx, sy] = spot, g2 = 4;
        for (const o of over) if (on(spot, o)) alt.push(pull([o.x1 + g2, sy]), pull([o.x0 - g2 - w, sy]), pull([sx, o.y1 + g2]), pull([sx, o.y0 - g2 - h]));
        const onRing = (c) => on(c, hit), far = (c) => Math.hypot(c[0] + w / 2 - mx, c[1] + h / 2 - my);
        const free = alt.filter(clear).sort((a, b) => (onRing(a) - onRing(b)) || (far(a) - far(b)));
        if (free.length) spot = free[0];
      }
      // a card on the very thing it names is worse than one on what it was asked to keep off: when it would
      // hide close to half of the ring, it goes beside the ring, over the least of the keep-out boxes (text
      // counts a quarter of art, for it steps back whole: cover()), and still off the HTML tags
      const lap = ([x, y], o) => Math.max(0, Math.min(x + w, o.x1) - Math.max(x, o.x0)) * Math.max(0, Math.min(y + h, o.y1) - Math.max(y, o.y0));
      const hides = (c) => lap(c, hit) / ((hit.x1 - hit.x0) * (hit.y1 - hit.y0) || 1);
      if (hides(spot) > 0.45) {
        const cost = (c) => keep.reduce((n, o) => n + lap(c, o) * (o.text ? 0.25 : 1), 0) + lap(c, hit);
        const beside = alt.filter((c) => hides(c) < 0.25 && !tags.some((o) => on(c, o))).sort((a, b) => cost(a) - cost(b));
        if (beside.length) spot = beside[0];
      }
    }
    const [bx, by] = spot;
    plate.setAttribute('x', fx(bx)); plate.setAttribute('y', fx(by)); plate.setAttribute('width', fx(w)); plate.setAttribute('height', fx(h));
    tg.setAttribute('transform', `translate(${fx(bx + P - bb.x)},${fx(by + P - 1 - bb.y)})`);
    // a short leader from the card to the ring, when they are apart
    const px = clamp(mx, bx, bx + w), py = clamp(my, by, by + h);
    const q = hit.edge(px, py);
    if (Math.hypot(q[0] - px, q[1] - py) > 4 && !(px > hit.x0 && px < hit.x1 && py > hit.y0 && py < hit.y1)) el('path', { d: polyD([[px, py], q]), class: 'fk-lead' }, layer);
    coverSoon();
  }

  /** the ring is the only frame round `node`: its focus outline is off until the ring goes (null) or moves on */
  function frame(node) {
    if (framed?.node === node) return;
    if (framed) {
      framed.node.style.outline = framed.was;
      if (!framed.node.getAttribute('style')) framed.node.removeAttribute('style');
    }
    framed = node ? { node, was: node.style.outline } : null;
    if (node) node.style.outline = 'none';
  }

  /** look for the text under the card once this task is done: a figure may still move the card in its
   *  onChange, or after refresh() */
  function coverSoon() {
    if (!coverQueued) { coverQueued = true; queueMicrotask(cover); }
  }
  /**
   * Text that the open card lies on is clear while it does, whole: a label (`.fk-label`) with its leaders, a
   * clock() with its sign, else the <text>; and with it the texts it reads as one with (goesWith()), such as a
   * number's unit. It counts when the plate and its 2 px margin reach the letters of one of its lines. All
   * boxes are read before any write.
   */
  function cover() {
    coverQueued = false;
    const plate = current && layer?.isConnected ? layer.querySelector('.fk-card-plate') : null;
    if (!plate) { uncover(); return; }
    const p = plate.getBoundingClientRect(), o = root.getBoundingClientRect(), M = 2;
    const at = [p.left - o.left, p.top - o.top, p.right - o.left, p.bottom - o.top];
    if (coveredAt && coveredAt.rec === current && at.every((v, i) => Math.abs(v - coveredAt.at[i]) <= M)) return;
    coveredAt = { rec: current, at };
    const meets = (r) => r.left < p.right + M && r.right > p.left - M && r.top < p.bottom + M && r.bottom > p.top - M;
    const next = new Set(), gone = [], rest = [];
    const take = (t, rows) => {
      const whole = t.closest('.fk-label, .fk-clock') || t;
      if (next.has(whole) || whole.contains(current.node) || !visible(t)) return;   // (never the thing the ring is round)
      next.add(whole);
      gone.push(rows);
      if (whole !== t) for (const q of whole.querySelectorAll('text')) if (q !== t && visible(q)) gone.push(rowsOf(q));
    };
    for (const t of root.querySelectorAll('text')) {
      if (!t.getBoundingClientRect().width || t.closest('.fk-card, .fk-badge')) continue;
      const rows = rowsOf(t);
      if (rows.some(meets)) take(t, rows); else rest.push([t, rows]);
    }
    // a label written as several texts goes as one: with a text, those that read on from it, and from them (`gone` grows)
    for (const rows of gone) for (const [t, r] of rest) if (!current.node.contains(t) && r.some((b) => rows.some((a) => goesWith(a, b)))) take(t, r);
    for (const n of under) if (!next.has(n)) n.classList.remove('fk-under');
    for (const n of next) if (!under.has(n)) n.classList.add('fk-under');
    under = next;
  }
  function uncover() {
    for (const n of under) n.classList.remove('fk-under');
    under = new Set(); coveredAt = null;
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
  /** the boxes (root units, with a 3 px margin) a card keeps off at the figure's request: the namer's
   *  keepOut and the entity's own; text: the box is a <text>'s or a label's */
  function keepBoxes(rec) {
    const out = [], m = 3;
    const inv = root.getScreenCTM?.()?.inverse();
    for (const src of [keepOut, rec.keepOut]) {
      for (const k of (typeof src === 'function' ? src(rec) : src) || []) {
        let b = null;
        if (!k) continue;
        if (Array.isArray(k)) b = { x0: k[0], y0: k[1], x1: k[0] + k[2], y1: k[1] + k[3] };
        else if (k instanceof Element) {
          if (!inv || !k.isConnected || !visible(k)) continue;
          // a shape or a <text> has no parts to measure: its own box (a text's, to its letters)
          const tag = k.tagName.toLowerCase(), lb = HOLDS.has(tag) ? shownBox(k) : localBox(k), s = k.getScreenCTM?.();
          if (!lb || !s) continue;
          if (tag === 'text') { const em = parseFloat(getComputedStyle(k).fontSize) || 0; lb.y += ABOVE * em; lb.height = Math.max(1, lb.height - (ABOVE + BELOW) * em); }
          const mm = inv.multiply(s);
          const pts = [[lb.x, lb.y], [lb.x + lb.width, lb.y], [lb.x, lb.y + lb.height], [lb.x + lb.width, lb.y + lb.height]].map(([x, y]) => [mm.a * x + mm.c * y + mm.e, mm.b * x + mm.d * y + mm.f]);
          b = { x0: Math.min(...pts.map((q) => q[0])), x1: Math.max(...pts.map((q) => q[0])), y0: Math.min(...pts.map((q) => q[1])), y1: Math.max(...pts.map((q) => q[1])) };
        } else if (k.x0 != null) b = k;
        else if (k.width != null) b = { x0: k.x, y0: k.y, x1: k.x + k.width, y1: k.y + k.height };
        const words = k instanceof Element && (k.tagName.toLowerCase() === 'text' || k.classList.contains('fk-label'));
        if (b && b.x1 > b.x0 && b.y1 > b.y0) out.push({ x0: b.x0 - m, y0: b.y0 - m, x1: b.x1 + m, y1: b.y1 + m, text: words });
      }
    }
    return out;
  }
  /**
   * Measure the entities registered since the last flush, all reads before any write: each one's box as
   * drawn now, and its pad (made in add()) set to that whole box for now; sync() fits it to what shows.
   * A pad made for a group whose drawn parts have no extent yet is taken out again, to be made when
   * something in it first shows.
   */
  function flush() {
    flushQueued = false;
    if (!pending.length) return;
    const list = pending.splice(0).filter((rec) => recs.get(rec.id) === rec);
    const boxes = list.map((rec) => localBox(rec.node));
    list.forEach((rec, i) => {
      rec.box = boxes[i];
      if (!rec.box && rec.hit) { rec.hit.remove(); rec.hit = null; }
      if (rec.box) placePad(rec, false);
    });
  }
  /** refit the entity's box (and its hit pad) to what is shown inside it now */
  function fit(rec) { measure(rec); placePad(rec); }
  /** the entity's box, what is shown inside it now; and that box, padded, in root units (rec.rb) */
  function measure(rec) {
    if (pending.length) flush();
    const b = shownBox(rec.node);
    // a group with nothing in it that shows now (none drawn at this size, or all hidden): it answers nothing
    // until something does (a shape named itself has no parts to measure and keeps its own box)
    rec.gone = !b && !rec.at && (HOLDS.has(rec.node.tagName.toLowerCase()) || (rec.node.childElementCount > 0 && !!localBox(rec.node)));
    if (b) { rec.box = b; makePad(rec); }   // an entity named before it was drawn gets its pad at its first fit
    else if (rec.hit) rec.box = null;       // nothing shows: no pad, whatever showed before
    rec.rb = rec.box && !rec.gone ? span(padBox(rec), toRoot(rec)) : null;
  }
  /** the pad's box in the node's units: the entity's box, padded, at least minHit across */
  function padBox(rec) {
    const b = rec.box, p = rec.pad;
    const w = Math.max(b.width + 2 * p, minHit), h = Math.max(b.height + 2 * p, minHit);
    return { x: b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - h / 2, w, h };
  }
  const toRoot = (rec) => { try { return root?.getScreenCTM?.()?.inverse().multiply(rec.node.getScreenCTM()) || null; } catch { return null; } };
  /** the span { x0, y0, x1, y1 } of a box { x, y, w, h } under a matrix */
  function span(B, m) {
    if (!m) return null;
    const pts = [[B.x, B.y], [B.x + B.w, B.y], [B.x, B.y + B.h], [B.x + B.w, B.y + B.h]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    return { x0: Math.min(...pts.map((q) => q[0])), x1: Math.max(...pts.map((q) => q[0])), y0: Math.min(...pts.map((q) => q[1])), y1: Math.max(...pts.map((q) => q[1])) };
  }
  /** the pad of `rec` cut where other shown entities' boxes reach into it (a path), or null: none do,
   *  or its own parts hold all of what they reach */
  function cutPad(rec, B) {
    if (B.w < 2.5 * minHit || B.h < 2.5 * minHit) return null;
    const m = toRoot(rec), mine = span(B, m);
    if (!mine) return null;
    const back = m.inverse(), others = [];
    for (const o of recs.values()) {
      const q = o.rb;
      if (o === rec || !q || o.vis === false || q.x1 <= mine.x0 || q.x0 >= mine.x1 || q.y1 <= mine.y0 || q.y0 >= mine.y1) continue;
      if (rec.node.contains(o.node) || o.node.contains(rec.node)) continue;   // nested entities are sorted out as the pointer moves
      others.push(span({ x: q.x0, y: q.y0, w: q.x1 - q.x0, h: q.y1 - q.y0 }, back));
    }
    return others.length ? beside(rec.node, B, rec.pad, minHit, others) : null;
  }
  function makePad(rec) {
    if (rec.hit || rec.node.tagName.toLowerCase() !== 'g') return;
    // 'visible': the pad is a target, unpainted as it is, but only while the entity is shown ('all'
    // would let a faded-out entity, under visibility: hidden, answer hover and tap). Unpainted by its
    // own style, so that no rule a figure writes for its paths can paint it.
    rec.hit = el('path', { 'pointer-events': 'visible', class: 'fk-hitpad', style: { fill: 'none', stroke: 'none' } }, rec.node);
  }
  function placePad(rec, fitted = true) {
    if (!rec.hit) return;
    // a pad answers only for an entity that is shown: one faded out by opacity alone would otherwise
    // keep the pointer from what lies under it. Only a pad that answers is cut for its neighbours.
    const on = fitted && !!rec.box && rec.node.isConnected && visible(rec.node);
    writePad(rec, padShape(rec, on), fitted);
  }
  /** the pad's path (reads only): { d, on }, or null for an entity without a pad */
  function padShape(rec, on) {
    if (!rec.hit) return null;
    if (!rec.box) return { d: '', on: false, none: true };
    const B = padBox(rec), { x, y, w, h } = B;
    return { d: (on && !rec.at && cutPad(rec, B)) || `M${fx(x)},${fx(y)}h${fx(w)}v${fx(h)}h${fx(-w)}Z`, on };
  }
  function writePad(rec, s, fitted) {
    if (!s) return;
    attr(rec.hit, 'd', s.d);
    if (s.none) attr(rec.hit, 'visibility', 'hidden');
    else if (fitted) attr(rec.hit, 'visibility', s.on ? null : 'hidden');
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
  /** whether nothing hides a node, up to the root; known: a Map that keeps the answers of one pass of reads */
  function visible(node, known = null) {
    const path = []; let ok = true;
    for (let n = node; n && n !== root?.parentNode; n = n.parentNode) {
      if (!(n instanceof Element)) break;
      const had = known?.get(n);
      if (had !== undefined) { ok = had; break; }
      path.push(n);
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || faded(n, cs)) { ok = false; break; }
    }
    // what is hidden hides all below it; a shown path is shown at every step
    if (known) for (const n of path) known.set(n, ok);
    return ok;
  }
  return api;
}

/**
 * A pad cut for its neighbours: the path (node units) of the padded box `B` { x, y, w, h } without the
 * grid cells that lie in one of `others` (the neighbours' boxes, { x0, y0, x1, y1 } in node units) and
 * neither on nor beside a shown part of the node; or null when nothing is to be cut (the node's own
 * parts hold every cell the neighbours reach), or when the node has over 400 parts. Cells are about
 * half of minHit across. A part holds the cells its own box covers (turned as the part is turned),
 * padded; a large shape of one outline that fills little of its own box (a diagonal line, an open
 * curve) holds the cells along that outline instead. The parts are shownBox's (hidden ones and hit
 * pads left out), and the walk stops as soon as every disputed cell is held.
 */
function beside(node, B, pad, minHit, others) {
  const base = node.getScreenCTM?.();
  if (!base) return null;
  let c = minHit / 2;
  if ((B.w / c) * (B.h / c) > 4096) c = Math.sqrt((B.w * B.h) / 4096);
  const nx = Math.max(1, Math.round(B.w / c)), ny = Math.max(1, Math.round(B.h / c)), cw = B.w / nx, ch = B.h / ny;
  const grid = new Uint8Array(nx * ny), inv = base.inverse();   // 0 kept, 1 disputed (in a neighbour's box, no part near), 2 held by a part
  let open0 = 0, parts = 0;
  const col = (x) => Math.floor((x - B.x) / cw), row = (y) => Math.floor((y - B.y) / ch);
  const each = (x0, y0, x1, y1, f) => {
    for (let j = Math.max(0, row(y0)); j <= Math.min(ny - 1, row(y1)); j++) for (let i = Math.max(0, col(x0)); i <= Math.min(nx - 1, col(x1)); i++) f(j * nx + i, B.x + (i + 0.5) * cw, B.y + (j + 0.5) * ch);
  };
  for (const o of others) each(o.x0, o.y0, o.x1, o.y1, (k, gx, gy) => { if (!grid[k] && gx >= o.x0 && gx <= o.x1 && gy >= o.y0 && gy <= o.y1) { grid[k] = 1; open0++; } });
  if (!open0) return null;
  let n = open0;   // the disputed cells no part holds yet
  // every disputed cell whose centre passes `inside`, among those the box x0..x1, y0..y1 touches, is held
  const mark = (x0, y0, x1, y1, inside) => each(x0, y0, x1, y1, (k, gx, gy) => { if (grid[k] === 1 && inside(gx, gy)) { grid[k] = 2; n--; } });
  // how far (x, y) is from the centre of the nearest cell still disputed
  let openList = null, openX = null, openY = null;
  const nearestOpen = (x, y) => {
    if (!openList) {
      openList = []; for (let k = 0; k < grid.length; k++) if (grid[k] === 1) openList.push(k);
      openX = Float64Array.from(openList, (k) => B.x + ((k % nx) + 0.5) * cw); openY = Float64Array.from(openList, (k) => B.y + (Math.floor(k / nx) + 0.5) * ch);
    }
    let best = Infinity, w = 0;
    for (let q = 0; q < openList.length; q++) {
      const k = openList[q];
      if (grid[k] !== 1) continue;
      const dx = openX[q] - x, dy = openY[q] - y, dd = dx * dx + dy * dy;
      openList[w] = k; openX[w] = openX[q]; openY[w++] = openY[q];
      if (dd < best) best = dd;
    }
    openList.length = w;
    return Math.sqrt(best);
  };
  const pt = node.ownerSVGElement?.createSVGPoint?.();
  const leaf = (el2, m) => {
    let b;
    try { b = el2.getBBox(); } catch { return; }
    if (!b || (!b.width && !b.height)) return;
    const k = Math.hypot(m.a, m.b) || 1, det = m.a * m.d - m.b * m.c;
    const to = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    const q = [to(b.x, b.y), to(b.x + b.width, b.y), to(b.x, b.y + b.height), to(b.x + b.width, b.y + b.height)];
    const x0 = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]), x1 = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
    const y0 = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]), y1 = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    const large = x1 - x0 > 3 * c && y1 - y0 > 3 * c;
    // a large shape that fills little of its own box is followed along its outline: one outline only
    // (a path of many pieces, a stipple or a row of beads, is a region: its box serves, and measuring
    // along it would cost far more than it is worth)
    if (large && pt && el2.isPointInFill && el2.getTotalLength && !(el2.tagName === 'path' && /[Mm][^Mm]*[Mm]/.test(el2.getAttribute('d') || ''))) {
      let hits = 0, len = 0, along = null;
      try {
        for (const u of [0.25, 0.5, 0.75]) for (const v of [0.25, 0.5, 0.75]) { pt.x = b.x + u * b.width; pt.y = b.y + v * b.height; if (el2.isPointInFill(pt)) hits++; }
        if (hits < 5) { along = outline(el2); len = along.len; }
      } catch { hits = 9; }
      if (hits < 5 && len > 0) {
        const sw = (parseFloat(getComputedStyle(el2).strokeWidth) || 0) * k;
        const R = Math.max(sw / 2 + pad, minHit / 2) + 0.71 * c, steps = Math.min(400, Math.max(1, Math.ceil((len * k) / (0.75 * c))));
        // Samples at equal steps along the outline. Each read from the browser costs a walk along the
        // path, so they are cached per path and read only where they can still hold a cell: sample i
        // lies within the arc between it and a sample already read (stretched by the frame, plus a
        // little for the browser's flattening of curves), so while the nearest disputed cell is farther
        // than that from the read one, i cannot hold it and is not read. Every fourth sample first, then
        // every second, then the rest: the cells held are the same as if every sample were read.
        const kx = stretch(m), step = len / steps, got = new Array(steps + 1), far = [];
        const read1 = (i) => {
          const lp = along.at(i, steps), q = to(lp[0], lp[1]), [px, py] = q;
          got[i] = q;
          mark(px - R, py - R, px + R, py + R, (gx, gy) => Math.hypot(gx - px, gy - py) <= R);
        };
        const outOfReach = (i) => {
          for (let d = 1; d <= steps; d++) {
            const c = i - d >= 0 && got[i - d] ? i - d : i + d <= steps && got[i + d] ? i + d : -1;
            if (c < 0) continue;
            // (as cells are held the nearest open one only gets farther: an older answer that is far enough still holds)
            const reach = () => ((far[c].d - R - 0.5) / kx - 2) / (step * 1.02) > d;
            if (far[c] && (reach() || far[c].n === n)) return reach();
            far[c] = { d: nearestOpen(got[c][0], got[c][1]), n };
            return reach();
          }
          return false;
        };
        for (const stride of [4, 2, 1]) {
          for (let i = 0; i <= steps && n; i += stride) if (!got[i] && !outOfReach(i)) read1(i);
          if (!n) break;
        }
        return;
      }
    }
    // the part's own box, as it is turned: a cell is marked when its centre is inside it, padded
    const e = pad + 0.75 * c;
    if (!large || Math.abs(det) < 1e-9 || (Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6)) mark(x0 - e, y0 - e, x1 + e, y1 + e, (gx, gy) => gx >= x0 - e && gx <= x1 + e && gy >= y0 - e && gy <= y1 + e);
    else {
      const e2 = e / k;
      mark(x0 - e, y0 - e, x1 + e, y1 + e, (gx, gy) => {
        const lx = (m.d * (gx - m.e) - m.c * (gy - m.f)) / det, ly = (-m.b * (gx - m.e) + m.a * (gy - m.f)) / det;
        return lx >= b.x - e2 && lx <= b.x + b.width + e2 && ly >= b.y - e2 && ly <= b.y + b.height + e2;
      });
    }
  };
  // a part with no transform of its own lies in its parent's frame: one matrix serves them all
  const moved = (n2, tag) => tag === 'svg' || n2.hasAttribute('transform') || !!(n2.style && (n2.style.transform || n2.style.translate || n2.style.rotate || n2.style.scale));
  const walk = (parent, pv, test, m) => {   // → false once the answer is known
    for (const n2 of parent.children) {
      const tag = n2.tagName.toLowerCase();
      if (SKIP.has(tag) || n2.classList.contains('fk-hitpad') || (test && hiddenEl(n2, pv))) continue;
      let m2 = m;
      if (moved(n2, tag)) { const s = n2.getScreenCTM?.(); if (!s) continue; m2 = inv.multiply(s); }
      if (HOLDS.has(tag)) {
        const t2 = !!n2.querySelector(MAYHIDE);
        if (!walk(n2, t2 ? getComputedStyle(n2).visibility : pv, t2, m2)) return false;
      } else {
        if (++parts > 400) { n = 0; return false; }
        leaf(n2, m2);
        if (!n) return false;
      }
    }
    return true;
  };
  walk(node, getComputedStyle(node).visibility, true, { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
  if (!n) return null;
  // runs of kept cells along each row; a run that repeats in the next row grows downward
  let d = '', open = new Map();
  const close = (r) => { d += `M${fx(B.x + r.i0 * cw)},${fx(B.y + r.j0 * ch)}h${fx((r.i1 - r.i0) * cw)}v${fx((r.j1 - r.j0) * ch)}h${fx(-(r.i1 - r.i0) * cw)}Z`; };
  for (let j = 0; j <= ny; j++) {
    const next = new Map();
    for (let i = 0; j < ny && i < nx; i++) {
      if (grid[j * nx + i] === 1) continue;
      const i0 = i;
      while (i < nx && grid[j * nx + i] !== 1) i++;
      const key = `${i0}:${i}`, r = open.get(key);
      if (r) { r.j1 = j + 1; next.set(key, r); open.delete(key); } else next.set(key, { i0, i1: i, j0: j, j1: j + 1 });
    }
    for (const r of open.values()) close(r);
    open = next;
  }
  return d || null;
}

/** the largest stretch of a 2D matrix (its larger singular value) */
function stretch(m) {
  const s = m.a * m.a + m.b * m.b + m.c * m.c + m.d * m.d, det = m.a * m.d - m.b * m.c;
  return Math.sqrt((s + Math.sqrt(Math.max(0, s * s - 4 * det * det))) / 2) || 1;
}
// a path's length and its points at equal steps, per path data: the same outline is often drawn more
// than once (a solid's body, lit face and contour) and fitted again at every sync
const OUTLINES = new Map();
/** { len, at(i, steps) → [x, y] }: the point at len · i / steps along `el`, read once per path */
function outline(el) {
  const d = el.tagName.toLowerCase() === 'path' ? el.getAttribute('d') : null;
  let o = d != null ? OUTLINES.get(d) : null;
  if (!o) {
    o = { len: el.getTotalLength(), by: new Map() };
    if (d != null) { if (OUTLINES.size >= 256) OUTLINES.clear(); OUTLINES.set(d, o); }
  }
  return {
    len: o.len,
    at(i, steps) {
      let pts = o.by.get(steps);
      if (!pts) { pts = []; o.by.set(steps, pts); }
      let p = pts[i];
      if (!p) { const q = el.getPointAtLength((o.len * i) / steps); p = pts[i] = [q.x, q.y]; }
      return p;
    },
  };
}

function localBox(node) {
  try { const b = node.getBBox(); return b && (b.width || b.height) ? { x: b.x, y: b.y, width: b.width, height: b.height } : null; } catch { return null; }
}
/** set (or, for null, remove) an attribute only when it changes, so a sync that changes nothing lays nothing out again */
function attr(node, name, v) {
  if (v == null) { if (node.hasAttribute(name)) node.removeAttribute(name); } else if (node.getAttribute(name) !== v) node.setAttribute(name, v);
}
const GEOM = 'path, circle, ellipse, rect, line, polyline, polygon, text, image, use, foreignObject';
const NOT_DRAWN = new Set(['clippath', 'defs', 'mask', 'pattern', 'marker', 'symbol', 'lineargradient', 'radialgradient', 'filter']);
/** whether a group holds a shape outside its defs and clip paths (where add() puts a pad), read from the DOM without a layout */
function drawnIn(node) {
  if (node.tagName.toLowerCase() !== 'g') return false;
  for (const e of node.querySelectorAll(GEOM)) {
    let ok = true;
    for (let p = e.parentNode; p && p !== node; p = p.parentNode) if (NOT_DRAWN.has(p.tagName.toLowerCase())) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}

// what a hit pad never fits: other pads, and parts that draw nothing themselves
const SKIP = new Set(['clippath', 'defs', 'mask', 'title', 'desc', 'lineargradient', 'radialgradient', 'pattern', 'symbol', 'style', 'script']);
// a line of Jost as the browser boxes it, in em: its height, the room above the capitals and below the descenders,
// and its baseline from the top
const LINE = 1.445, ABOVE = 0.29, BELOW = 0.2, BASE = 1.07;
/** the lines of a <text> on the screen, each cut to its letters: { left, top, right, bottom, em, base }, em its type
 *  size, base its baseline; a turned text is one box, uncut, with em 0 */
function rowsOf(t) {
  const m = t.getScreenCTM?.(), turned = m && Math.abs(m.b) > 0.02 * Math.abs(m.a);
  const bare = [...t.childNodes].some((c) => c.nodeType === 3 && c.data.trim());   // letters outside any tspan
  const spans = bare || turned ? [] : [...t.querySelectorAll('tspan')].filter((s) => !s.firstElementChild && s.textContent.trim());
  return (spans.length ? spans : [t]).map((s) => {
    const r = s.getBoundingClientRect(), em = turned ? 0 : r.height / LINE;
    return { left: r.left, top: r.top + ABOVE * em, right: r.right, bottom: r.bottom - BELOW * em, em, base: r.top + BASE * em };
  }).filter((r) => r.right > r.left);
}
/** whether line b goes when line a does, because the two read as one: side by side, at most 0.6 em of the larger
 *  type apart (the letters on a row of drawn tiles stand wider); or one under the other, on the same left edge,
 *  middle or right edge, as close as lines of the lower one's type are set, a little looser under larger type. A
 *  line over one in smaller type stays: a name without its gloss still stands, a gloss without its name does not */
function goesWith(a, b) {
  if (!a.em || !b.em) return false;
  if (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5 * Math.min(a.em, b.em)) return Math.max(a.left, b.left) - Math.min(a.right, b.right) < 0.6 * Math.max(a.em, b.em);
  const [up, low] = a.base < b.base ? [a, b] : [b, a], head = up.em > low.em + 0.5;
  if (head && up === b) return false;
  return low.base - up.base < (head ? 1.65 : 1.4) * low.em && [a.left - b.left, a.right - b.right, (a.left + a.right - b.left - b.right) / 2].some((d) => Math.abs(d) < 2);
}
const HOLDS = new Set(['g', 'a', 'svg']);   // the elements a shown box is measured part by part in
/** whether a part is drawn clear (opacity under 0.05). One that is clear only because the open card lies on
 *  it (fk-under) counts as shown, so that a card changes neither the box nor the stop of what it covers */
const faded = (n, cs) => parseFloat(n.classList.contains('fk-under') ? n.style.opacity || n.getAttribute('opacity') || 1 : cs.opacity) < 0.05;
const MAYHIDE = '[style], [opacity], [display], [visibility], .fk-hitpad';
/** a part hidden in its own right (not by an ancestor of the entity: a hidden entity still gets a fit) */
function hiddenEl(n, parentVis) {
  const cs = getComputedStyle(n);
  if (cs.display === 'none' || faded(n, cs)) return true;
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
      if (HOLDS.has(tag)) { if (c.querySelector(MAYHIDE)) walk(c, getComputedStyle(c).visibility); else add(c); } else add(c);
    }
  };
  walk(node, getComputedStyle(node).visibility);
  return x1 >= x0 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null;
}
