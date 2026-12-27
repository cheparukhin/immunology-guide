//# allFunctionsCalledOnLoad
// Focus kit · chapter heroes. A hero is one still picture of the chapter's idea, composed as a poster:
// a flat ground that is a colour (HERO.ground), a far plane of two or three context cells printed in
// the ground's own colour (h.far), the subject in full colour on top, and two or three saturated
// accents (the rules: docs/aggregate/FIGURE-AUDIT.md §6). The page's CSS decides its shape, in three
// placements, and the same module draws all three:
//   lens   the disc beside the chapter title on wide pages (≥ 75rem)
//   band   the 2:1 strip under the title on narrower pages
//   thumb  the small disc in the previous chapter's Next card (under HERO.thumb px across)
// A picture that is a whole rectangular plate (a cover) asks for frame: 'rect' and composes in two more
// tiers, `wide` and `tall`, whose edge is the plate's own box.
// Nothing moves on its own. A hero may have one reader gesture (act): hovering or tapping it, or
// hovering or focusing the Next card that holds it, drives springs; leaving returns to the key
// picture. Reduced motion jumps to each end state. No text, no controls (the stage is aria-hidden);
// the subtitle beside it says what it shows. API: README.md ("Heroes").
import { resetIds, rng, el, fx, D2R } from './svg.js';
import { settle } from './motion.js';
import { INK, NIGHT, tone, inHero, oklab, fromOklab, contrast } from './tokens.js';

/**
 * Hero scale and stock, so every chapter's hero is one set (lengths in units of the frame's subject
 * scale su: the lens radius in the lens, 0.72 × the height in the band, 1.35 × the radius in a thumb).
 *   thumb   discs smaller than this many px across are thumbnails (the Next card's 88–124 px)
 *   R       cell radii: a lymphocyte is 0.16 su, a body cell 0.38 su, a cancer cell 0.4 su ...
 *   ground  the plate's flat colour: `warm` (sand: the plate's own hue, deeper) under a subject whose
 *           largest shape is cool (blue, green, violet or plum), `cool` (a pale grey blue) under one
 *           whose largest shape is warm or pale (a sand body cell, an ochre B cell, a coral macrophage).
 *           Each is a clear step deeper than the cream plate and paler than any deep cell, so a pale
 *           cell reads on it as a light shape by its fill and a deep one as a dark shape. Neither is
 *           the colour of the page round the picture, and no large shape on it should be either.
 *           `deep` is the cover's night: a deep ink blue at lightness 0.275, a ground on which every
 *           cell is a light shape. Ink lines vanish on it: the kit's cells take their contour there
 *           in their own deep line; draw other lines in a lit tone, or in a colour passed through
 *           inkOn(). The three are the page's own (tokens.css --fk-hero-warm, -cool, -deep, which
 *           paint the plate before the module mounts): change them there and here together
 *   text    the plain text ink on each ground: the stage's type ink on warm and cool, paper on deep
 *   far     the far plane's tones, as steps of OKLab lightness away from the ground: below it on a
 *           light ground (a context cell's lightest fill is printed far[0] deeper than the ground, its
 *           darkest far[1] deeper), above it on a deep one (its darkest far[0] lighter, its lightest far[1])
 *   lift    how much lighter (OKLab L) a platform cell is drawn than its subject tone (lift())
 *   line(r) a cell's contour in a hero, px, for a cell of radius r px: one fine line
 *   tone(entity, emph)  the tones a hero's cells are painted in: tokens.js tone() with a hero's sets
 *           (rich(): the diagram's own, a little fuller; the ground sets them off, not their depth). The
 *           cell factories take them by themselves when they draw into a hero (a stage with class
 *           fk-hero, or a figure the build stamped data-ground), and inside compose and
 *           act.render tone() itself gives them (focusHero runs both in tokens.js inHero()). Code that
 *           runs outside them, a module's own constants or a cover drawn with focusStage, asks here
 */
export const HERO = Object.freeze({
  thumb: 200,
  band: 1.3,
  su: { lens: 1, band: 0.72, thumb: 1.35, wide: 0.5, tall: 0.5 },
  R: Object.freeze({ lymphocyte: 0.16, nk: 0.18, neutrophil: 0.19, plasma: 0.21, body: 0.38, cancer: 0.4, dc: 0.46, macrophage: 0.46, fibroblast: 0.55 }),
  ground: Object.freeze({ warm: '#ecd8b8', cool: '#b6d1de', deep: NIGHT }),
  text: Object.freeze({ warm: INK.type, cool: INK.type, deep: INK.paper }),
  far: Object.freeze([0.03, 0.13]),
  lift: 0.06,
  line: (r) => Math.max(1, Math.min(1.4, r * 0.03)),
  tone: (entity, emph = 'subject') => tone(entity, emph, true),
});

/**
 * inkOn(hex, ground = HERO.ground.deep, min = 7) → the colour made legible on a ground: stepped in
 * OKLab lightness, away from the ground's own (lighter on a deep ground, deeper on a light one), until
 * it reaches `min` contrast. A name or a fine line in an entity's hue on the deep ground.
 */
export function inkOn(hex, ground = HERO.ground.deep, min = 7) {
  let [L, a, b] = oklab(hex), out = hex;
  const up = oklab(ground)[0] < 0.5 ? 0.01 : -0.01;
  for (let i = 0; i < 90 && contrast(out, ground) < min && L > 0 && L < 1; i++) { L += up; out = fromOklab([L, a, b]); }
  return out;
}

/**
 * heroFrame(width, height, { focus, shape }) → the frame a hero composes in, in CSS px (1 unit = 1 px):
 *   { tier: 'lens' | 'band' | 'thumb' | 'wide' | 'tall', W, H, cx, cy, R, su, ox, oy, P(u, v), S(u), inside(x, y, m), dist(x, y) }
 *   shape  'auto' (default): a chapter hero's three placements, by size (lens, band, thumb).
 *          'rect': a rectangular plate at any aspect, its edge the box's own: `wide` (at least as wide
 *          as high) or `tall`. su is then half the shorter side, the radius of the largest disc that
 *          fits, so HERO.R keeps its meaning.
 *   R      the disc's radius (lens, thumb) or half the frame's shorter side
 *   su     the subject scale; S(u) = u * su is a length, P(u, v) a point in su units from the scene
 *          origin (ox, oy). The scene shifts so that `focus` lands in the frame's centre: [u, v] in su
 *          units from the origin (the band takes only u, so the subject stays on its midline), or
 *          per tier, { lens, band, thumb, wide, tall }. Default [0, 0]: the origin is the centre.
 *   inside whether (x, y) is at least m px inside the visible frame (the disc, or the band's box)
 *   dist   how far (x, y) is inside the frame edge (negative outside)
 *   rim    rim(deg, k = 1): the point k of the way from the frame's centre to its edge along screen
 *          angle deg (0 east, 90 south), whatever the scene's focus. A context cell centred on
 *          rim(deg) is cut in half by the edge.
 */
export function heroFrame(width, height, { focus = [0, 0], shape = 'auto' } = {}) {
  const W = Math.max(1, width), H = Math.max(1, height), cx = W / 2, cy = H / 2;
  const rect = shape === 'rect';
  const band = !rect && W / H >= HERO.band;
  const box = band || rect;   // the frame's edge is a box, not a disc
  const R = band ? H / 2 : Math.min(W, H) / 2;
  const tier = rect ? (W >= H ? 'wide' : 'tall') : band ? 'band' : 2 * R < HERO.thumb ? 'thumb' : 'lens';
  const su = (tier === 'band' ? H : rect ? 2 * R : R) * HERO.su[tier];
  const fo = Array.isArray(focus) ? (band ? [focus[0], 0] : focus) : focus?.[tier] || [0, 0];
  const [fu, fv] = fo;
  const ox = cx - fu * su, oy = cy - fv * su;
  const dist = box
    ? (x, y) => Math.min(x, W - x, y, H - y)
    : (x, y) => R - Math.hypot(x - cx, y - cy);
  const rim = (deg, k = 1) => {
    const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
    const t = box ? Math.min(cx / Math.max(1e-9, Math.abs(c)), cy / Math.max(1e-9, Math.abs(s))) : R;
    return [cx + c * t * k, cy + s * t * k];
  };
  return {
    tier, W, H, cx, cy, R, su, ox, oy, band, rect, thumb: tier === 'thumb',
    P: (u, v) => [ox + u * su, oy + v * su],
    S: (u) => u * su,
    dist, rim,
    inside: (x, y, m = 0) => dist(x, y) >= m,
  };
}

/**
 * scatter(h, { n, r: [min, max], keepOut, gap, seed, crop, cut, rim }) → [{ x, y, r }] in px
 * Discs for a crowd that is itself the ground of a hero (a packed zone): up to n, radii r (su units),
 * at least gap (su) apart, none within keepOut ([[u, v, r], ...] in su units: the subject and the room
 * its gesture needs). crop: true keeps only discs that are whole, with air between them and the edge,
 * or cut decisively (cropped()); never a sliver and never a disc the edge only nicks. Without crop,
 * cut (default 0.55) lets a disc run off the frame by that share of its radius. rim (su, from the
 * scene origin): place nothing nearer. A hero's two or three far-plane cells are placed by hand
 * (h.rim), not scattered.
 */
export function scatter(h, { n = 6, r = [0.24, 0.3], keepOut = [], gap = 0.05, seed = 1, crop = false, cut = 0.55, rim = 0, tries = 400 } = {}) {
  const R = rng(seed * 7919 + 17), out = [];
  const ko = keepOut.map(([u, v, kr]) => { const [x, y] = h.P(u, v); return [x, y, h.S(kr)]; });
  const [r0, r1] = r.map(h.S), g = h.S(gap), rimPx = h.S(rim);
  for (let t = 0; t < tries && out.length < n; t++) {
    const rr = r0 + (r1 - r0) * R();
    const x = -rr + R() * (h.W + 2 * rr), y = -rr + R() * (h.H + 2 * rr);
    if (crop ? !cropped(h, x, y, rr) : h.dist(x, y) < -rr * cut) continue;   // a sliver, a nick, or off the plate
    if (h.dist(x, y) > rr * 0.2 && rimPx && Math.hypot(x - h.ox, y - h.oy) < rimPx) continue;
    if (ko.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr + rr)) continue;
    if (out.some((c) => Math.hypot(x - c.x, y - c.y) < c.r + rr + g)) continue;
    out.push({ x, y, r: rr });
  }
  return out;
}

/**
 * The deliberate crop. A far-plane disc of radius r whose centre is d inside the frame edge is well
 * placed when it is whole with air round it (d ≥ CROP.whole × r) or cut decisively (CROP.cut[0] × r ≤
 * d ≤ CROP.cut[1] × r: about a third to three quarters of it shows). cropped(h, x, y, r) tests it.
 */
export const CROP = Object.freeze({ whole: 1.15, cut: Object.freeze([-0.3, 0.45]) });
export function cropped(h, x, y, r) {
  const d = h.dist(x, y) / r;
  return d >= CROP.whole || (d >= CROP.cut[0] && d <= CROP.cut[1]);
}

/**
 * refine(cell, { lw, nucleus }) → cell
 * A kit cell dressed for a hero, where the cell factories' own contour and nucleus are too heavy:
 *   lw       its contour as one fine line of this width (HERO.line(r))
 *   nucleus  { at: [du, dv], k = 1, tone, nucleolus }: the nucleus moved by (du, dv) × the cell's r and
 *            scaled by k and, with tone = { lit, sh }, refilled (the entity's own hue, deeper or fuller).
 *            It keeps its nucleolus, which lies off its middle; nucleolus: false takes that out. A
 *            mitochondrion the nucleus would come to lie on is hidden
 * It works through the cell's own handles: `body.line(lw)` (every kit cell, and a bacterium's wall:
 * both bodies of a coccus) and `nucleus` ({ move, scale, recolor, plain }: the one-body cells, tCell
 * that is not dividing, bCell, healthyCell, cancerCell, dendritic, macrophage, nkCell). cell.at.nucleus
 * follows the move. A hand-made { grp, r, at: { nucleus } } whose first child is a glyphs.cellBody group
 * and whose second is a solid() nucleus is served too. The factories' own `lw` and `nucleus` options
 * draw the same thing without a rewrite; refine is for a cell that is already drawn.
 */
export function refine(cell, { lw = null, nucleus = null } = {}) {
  if (!cell) return cell;
  const bodies = cell.bodies || (cell.body ? [cell.body] : null);
  const first = bodies?.[0]?.grp || cell.grp?.firstElementChild;
  if (lw != null) {
    if (bodies) for (const b of bodies) b.line(lw);
    else if (first) {
      // a hand-made body: its first line-only path is the contour, any other its casing
      const lines = [...first.children].filter((n) => n.tagName === 'path' && n.getAttribute('fill') === 'none');
      lines[0]?.setAttribute('stroke-width', String(fx(lw)));
      for (const n of lines.slice(1)) n.remove();
    }
  }
  if (!nucleus) return cell;
  const { at: [du, dv] = [0, 0], k = 1, tone = null, nucleolus = true } = nucleus, N = cell.nucleus;
  if (N && typeof N.move === 'function') {
    if (!nucleolus) N.plain();
    if (tone) N.recolor(tone);
    if (du || dv) N.move(N.x + du * cell.r, N.y + dv * cell.r);
    if (k !== 1) N.scale(N.k * k);
    return cell;
  }
  // a hand-made cell: glyphs.solid's nucleus right after the body (its shade, then its lit face in a clipped wrapper)
  const nuc = first?.nextElementSibling;
  if (nuc?.tagName === 'g' && cell.at?.nucleus) {
    const [nx, ny] = cell.at.nucleus, dot = nuc.nextElementSibling;
    if (dot?.tagName === 'circle') dot.remove();
    if (tone) {
      nuc.querySelector(':scope > path:not(.fk-pen)')?.setAttribute('fill', tone.sh);
      nuc.querySelector(':scope > g > path')?.setAttribute('fill', tone.lit);
    }
    nuc.setAttribute('transform', `translate(${fx(nx + du * cell.r)} ${fx(ny + dv * cell.r)}) scale(${fx(k)}) translate(${fx(-nx)} ${fx(-ny)})`);
    cell.at.nucleus = [nx + du * cell.r, ny + dv * cell.r];
  }
  return cell;
}

const HEX = /^#[0-9a-f]{6}$/i, REF = /^url\(["']?#([^"')]+)["']?\)$/;
/**
 * every colour drawn inside node (clip paths left out): [{ el, k: 'fill' | 'stroke', cols: [hex, ...] }], a flat paint
 * as one colour, a gradient wash (tokens.js washOf) as its stops, with `grad`, its <linearGradient>
 */
function inks(node) {
  let root = node; while (root && !root.dataset?.fkIds) root = root.parentNode;
  const out = [], grads = new Map();
  for (const n of node.querySelectorAll('[fill], [stroke]')) {
    if (n.closest('clipPath, defs')) continue;
    for (const k of ['fill', 'stroke']) {
      const v = n.getAttribute(k); if (!v) continue;
      if (HEX.test(v)) { out.push({ el: n, k, cols: [v] }); continue; }
      const id = REF.exec(v)?.[1]; if (!id || !root) continue;
      if (!grads.has(id)) grads.set(id, root.querySelector(`linearGradient[id="${id}"]`));
      const grad = grads.get(id);
      if (grad) out.push({ el: n, k, grad, root, cols: [...grad.children].map((s) => s.getAttribute('stop-color')) });
    }
  }
  return out;
}
/** paint one of inks() again, each of its colours sent through fn(hex) → hex; a gradient is copied, once for each set of stops */
function repaint(q, fn) {
  const cols = q.cols.map(fn);
  if (!q.grad) { q.el.setAttribute(q.k, cols[0]); return; }
  const id = `${q.root.dataset.fkIds}-r${cols.map((c) => c.slice(1)).join('')}`;
  if (!q.root.querySelector(`linearGradient[id="${id}"]`)) {
    const copy = q.grad.cloneNode(true); copy.setAttribute('id', id);
    [...copy.children].forEach((s, i) => s.setAttribute('stop-color', cols[i]));
    q.grad.parentNode.appendChild(copy);
  }
  q.el.setAttribute(q.k, `url(#${id})`);
}

/**
 * recede(node, ground) → node
 * Prints what was drawn in node in the ground's own colour, a few steps away from it: every fill and
 * stroke keeps its place in the drawing's order of lightness and takes the ground's hue. On a light
 * ground the tones lie between HERO.far[0] and HERO.far[1] below the ground; on a deep one (OKLab
 * lightness under 0.5) the same steps above it, so the far plane is tone on tone, lighter than the
 * night. A cell loses its texture there (stipple, organelles, the envelope's double line): it is a body and a nucleus.
 * The far plane of a hero: scenery that reads as depth and never competes with the subject.
 * focusHero applies it to h.far after compose.
 */
export function recede(node, ground = INK.plate) {
  for (const n of node.querySelectorAll('.fk-body > .fk-b-tex:not(.fk-pen), .fk-n-tex, .fk-n-env')) n.remove();
  const [Lg, ga, gb] = oklab(ground), items = inks(node), all = items.flatMap((q) => q.cols.map((c) => oklab(c)[0]));
  if (!items.length) return node;
  const hi = Math.max(...all), lo = Math.min(...all), span = hi - lo || 1, up = Lg < 0.5;
  for (const q of items) repaint(q, (hex) => {
    const u = up ? (oklab(hex)[0] - lo) / span : (hi - oklab(hex)[0]) / span, d = HERO.far[0] + (HERO.far[1] - HERO.far[0]) * u;
    if (up) return fromOklab([Lg + d, ga, gb]);
    const c = 1 + d * 2.2;   // a deeper tone carries a little more colour
    return fromOklab([Lg - d, ga * c, gb * c]);
  });
  return node;
}

/**
 * lift(cell, dL = HERO.lift, c = 1) → cell
 * A kit cell retoned in its own hue: every fill dL lighter (OKLab L) and with more colour, half of what c (a factor on its
 * chroma) asks for: the washes carry their own light, and more than that turns sand to mustard. Its pen line stays. Two
 * uses in a hero. The platform cell, the large cell the subject sits on, is drawn a step lighter (the default), so that
 * the cells on it stay the picture's darks. What is pale already has little room above it and moves less (a wash at
 * lightness 0.82 a fifth of the step, a deep nucleus all of it), so that the wash keeps its light and its shade. A pale
 * cell is given more colour (dL about −0.015, c about 1.8), so that it is not the colour of the page round the picture
 * and does not read as a hole in the ground. Call it before refine()'s nucleus tone and before drawing pins or marks
 * into the cell's group: they keep their own colours.
 */
export function lift(cell, dL = HERO.lift, c = 1) {
  const more = c > 1 ? 1 + (c - 1) * 0.5 : c;
  for (const q of inks(cell.grp)) {
    const pen = q.el.classList?.contains('fk-pen');
    if (pen && dL > 0) continue;
    repaint(q, (hex) => { const [L, a, b] = oklab(hex), room = dL > 0 ? Math.max(0.1, Math.min(1, (0.9 - L) / 0.4)) : 1; return fromOklab([Math.min(0.97, L + dL * room), a * more, b * more]); });
  }
  return cell;
}

/** the angle (rad) nearest `from` that is equal to `to` modulo 2π, so an angle spring takes the short way */
export const unwrap = (from, to) => to + Math.round((from - to) / (2 * Math.PI)) * 2 * Math.PI;

/**
 * await focusHero(ctx, { compose, act, focus, ground, frame }) → { root, frame, redraw(), engage(p), rest() }
 *   compose(h)  draws the key picture into h.root for frame h (heroFrame plus root, the layers,
 *               ground, rng(seed)); called on every size change, and its return value is passed to
 *               act.render. Layers, back to front: h.far (the far plane: context cells, which
 *               focusHero prints in the ground's colour: recede), h.back, h.main (the subject),
 *               h.front (signs)
 *   ground      a HERO.ground key ('warm' | 'cool' | 'deep') or a colour: the plate's flat ground, drawn
 *               under everything (h.ground is its colour; h.text the plain text ink on it). Without
 *               it the plate stays cream.
 *   frame       'auto' (a chapter hero's lens, band and thumb) | 'rect' (a rectangular plate, composed
 *               in the tiers `wide` and `tall`: heroFrame's shape)
 *   act         optional, the reader's one gesture:
 *     springs   { name: Spring }: created once, kept across redraws
 *     rest(h)   → { name: value }: the key picture (also what reduced motion and leaving return to)
 *     target(p, h, drawn) → { name: value }: where a pointer at p ([x, y] px in the frame) takes
 *               them; p is null when the reader engages without a point (focus on the Next card);
 *               drawn is what compose returned (to keep the gesture inside the plate, say)
 *     render(values, h, drawn)  writes the drawing for the current spring values
 *   focus       the point the frame centres on, in su units (heroFrame)
 * The trigger is the Next card's link when the hero sits in one, else the hero's own stage (in a
 * chapter hero, layout.css lifts a Focus lens above the title block, so the stage takes the pointer).
 * A mouse over the plate engages it at that point, over the rest of the trigger (the stage's corners
 * round the disc, the Next card's text) with p = null; keyboard focus on the trigger engages with
 * null; a touch tap on the plate engages there and a tap elsewhere rests; leaving rests. The springs
 * run on ctx.loop (paused off-screen) and snap under reduced motion.
 */
export async function focusHero(ctx, { compose, act = null, focus = [0, 0], seed = 1, ground = null, frame = 'auto' } = {}) {
  const fill = ground ? HERO.ground[ground] || ground : null;
  const ink = fill && oklab(fill)[0] < 0.5 ? HERO.text.deep : INK.type;
  const root = ctx.createSVG({ viewBox: '0 0 100 100', className: 'fk-svg fk-hero' });
  root.dataset.fkIds = ctx.uid('fk');
  root.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  let h = null, drawn = null, lastKey = '';
  // compose and render run inside inHero(), so that tone() gives a hero's tones to what the module paints itself
  const S = act ? settle(ctx, act.springs, (v) => { if (h && drawn !== null) inHero(() => act.render(v, h, drawn), ground); }) : null;
  const layer = (name, attrs = {}) => el('g', { 'data-layer': name, ...attrs }, root);

  function build(width, height, force = false) {
    const W = Math.round(width), H = Math.round(height);
    if (!(W > 0 && H > 0)) return;
    const key = `${W}x${H}`;
    if (key === lastKey && !force) return;
    lastKey = key;
    for (const c of [...root.childNodes]) if (c !== root.defs) c.remove();
    resetIds(root);
    root.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const f = heroFrame(W, H, { focus, shape: frame });
    if (fill) el('rect', { x: 0, y: 0, width: W, height: H, fill, 'data-layer': 'ground', 'data-fk-ground': '' }, root);
    h = { ...f, root, ground: fill, text: ink, far: layer('far'), back: layer('back'), main: layer('main'), front: layer('front'), rng: rng(seed), reduced: !!ctx.reducedMotion };
    drawn = inHero(() => compose(h), ground) ?? {};
    recede(h.far, fill || INK.plate);
    if (S) inHero(() => act.render(Object.fromEntries(Object.entries(act.springs).map(([k, s]) => [k, s.x])), h, drawn), ground);
  }
  ctx.onResize(({ width, height }) => build(width, height));
  if (ctx.stage) { const r = ctx.stage.getBoundingClientRect(); if (r.width && !h) build(r.width, r.height); }

  const api = {
    root,
    get frame() { return h; },
    redraw() { if (h) build(h.W, h.H, true); },
    engage(p) { if (!S || !h) return; for (const [k, v] of Object.entries(act.target(p, h, drawn) || {})) S.to(k, v); },
    rest() { if (!S || !h) return; for (const [k, v] of Object.entries(act.rest(h) || {})) S.to(k, v); },
  };
  if (S) {
    S.snap(act.rest(h || heroFrame(1, 1)));
    const stage = ctx.stage || root.parentNode;
    const link = stage?.closest?.('a[href]');
    // the frame test in local() decides whether the pointer is on the plate
    const trigger = link || stage;
    const local = (e) => {
      const r = root.getBoundingClientRect();
      if (!h || !r.width) return null;
      const x = ((e.clientX - r.left) / r.width) * h.W, y = ((e.clientY - r.top) / r.height) * h.H;
      return h.inside(x, y, -2) ? [x, y] : null;
    };
    ctx.on(trigger, 'pointermove', (e) => { if (e.pointerType === 'mouse') api.engage(local(e)); });
    ctx.on(trigger, 'pointerleave', (e) => { if (e.pointerType === 'mouse') api.rest(); });
    ctx.on(trigger, 'focusin', () => api.engage(null));
    ctx.on(trigger, 'focusout', () => api.rest());
    if (!link) {
      // touch: a tap on the plate engages there; a tap anywhere else rests
      ctx.on(document, 'pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
        const p = trigger.contains(e.target) ? local(e) : null;
        if (p) api.engage(p); else api.rest();
      });
    }
  }
  return api;
}
