// Focus kit · chapter heroes. A hero is one still picture of the chapter's idea on the cream plate: one
// subject, deep and saturated, and a little pale context. The page's CSS decides its shape, in three
// placements, and the same module draws all three:
//   lens   the disc beside the chapter title on wide pages (≥ 75rem)
//   band   the 2:1 strip under the title on narrower pages
//   thumb  the small disc in the previous chapter's Next card (under HERO.thumb px across)
// Nothing moves on its own. A hero may have one reader gesture (act): hovering or tapping it, or
// hovering or focusing the Next card that holds it, drives springs; leaving returns to the key
// picture. Reduced motion jumps to each end state. No text, no controls (the stage is aria-hidden);
// the subtitle beside it says what it shows. API: README.md ("Heroes").
import { resetIds, rng } from './svg.js';
import { settle } from './motion.js';

/**
 * Hero scale, so every chapter's hero is drawn at the same scale (all in units of the frame's subject
 * scale su: the lens radius in the lens, 0.72 × the height in the band, 1.35 × the radius in a thumb).
 *   thumb  discs smaller than this many px across are thumbnails (the Next card's 88–124 px)
 *   R      cell radii: a lymphocyte is 0.16 su, a body cell 0.38 su, a cancer cell 0.4 su ...
 */
export const HERO = Object.freeze({
  thumb: 200,
  band: 1.3,
  su: { lens: 1, band: 0.72, thumb: 1.35 },
  R: Object.freeze({ lymphocyte: 0.16, nk: 0.18, neutrophil: 0.19, plasma: 0.21, body: 0.38, cancer: 0.4, dc: 0.46, macrophage: 0.46, fibroblast: 0.55 }),
});

/**
 * heroFrame(width, height, { focus }) → the frame a hero composes in, in CSS px (1 unit = 1 px):
 *   { tier: 'lens' | 'band' | 'thumb', W, H, cx, cy, R, su, ox, oy, P(u, v), S(u), inside(x, y, m), dist(x, y) }
 *   R      the disc's radius (lens, thumb) or half the band's height
 *   su     the subject scale; S(u) = u * su is a length, P(u, v) a point in su units from the scene
 *          origin (ox, oy). The scene shifts so that `focus` lands in the frame's centre: [u, v] in su
 *          units from the origin (the band takes only u, so the subject stays on its midline), or
 *          per tier, { lens, band, thumb }. Default [0, 0]: the origin is the centre.
 *   inside whether (x, y) is at least m px inside the visible frame (the disc, or the band's box)
 *   dist   how far (x, y) is inside the frame edge (negative outside)
 */
export function heroFrame(width, height, { focus = [0, 0] } = {}) {
  const W = Math.max(1, width), H = Math.max(1, height), cx = W / 2, cy = H / 2;
  const band = W / H >= HERO.band;
  const R = band ? H / 2 : Math.min(W, H) / 2;
  const tier = band ? 'band' : 2 * R < HERO.thumb ? 'thumb' : 'lens';
  const su = (tier === 'band' ? H : R) * HERO.su[tier];
  const fo = Array.isArray(focus) ? (band ? [focus[0], 0] : focus) : focus?.[tier] || [0, 0];
  const [fu, fv] = fo;
  const ox = cx - fu * su, oy = cy - fv * su;
  const dist = band
    ? (x, y) => Math.min(x, W - x, y, H - y)
    : (x, y) => R - Math.hypot(x - cx, y - cy);
  return {
    tier, W, H, cx, cy, R, su, ox, oy, band, thumb: tier === 'thumb',
    P: (u, v) => [ox + u * su, oy + v * su],
    S: (u) => u * su,
    dist,
    inside: (x, y, m = 0) => dist(x, y) >= m,
  };
}

/**
 * scatter(h, { n, r: [min, max], keepOut, gap, seed, cut, rim }) → [{ x, y, r }] in px
 * Context cells for a hero's edges: up to n discs, radii r (su units), at least gap (su) apart, none
 * within keepOut ([[u, v, r], ...] in su units: the subject and the room its gesture needs). cut
 * (default 0.55) lets a disc run off the frame by that share of its radius, so the context reads as
 * tissue that continues past the plate. rim (su, from the scene origin): place nothing nearer.
 */
export function scatter(h, { n = 6, r = [0.24, 0.3], keepOut = [], gap = 0.05, seed = 1, cut = 0.55, rim = 0, tries = 400 } = {}) {
  const R = rng(seed * 7919 + 17), out = [];
  const ko = keepOut.map(([u, v, kr]) => { const [x, y] = h.P(u, v); return [x, y, h.S(kr)]; });
  const [r0, r1] = r.map(h.S), g = h.S(gap), rimPx = h.S(rim);
  for (let t = 0; t < tries && out.length < n; t++) {
    const rr = r0 + (r1 - r0) * R();
    const x = -rr + R() * (h.W + 2 * rr), y = -rr + R() * (h.H + 2 * rr);
    if (h.dist(x, y) < -rr * cut) continue;                       // off the plate
    if (h.dist(x, y) > rr * 0.2 && rimPx && Math.hypot(x - h.ox, y - h.oy) < rimPx) continue;
    if (ko.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr + rr)) continue;
    if (out.some((c) => Math.hypot(x - c.x, y - c.y) < c.r + rr + g)) continue;
    out.push({ x, y, r: rr });
  }
  return out;
}

/** the angle (rad) nearest `from` that is equal to `to` modulo 2π, so an angle spring takes the short way */
export const unwrap = (from, to) => to + Math.round((from - to) / (2 * Math.PI)) * 2 * Math.PI;

/**
 * await focusHero(ctx, { compose, act, focus }) → { root, frame, redraw(), engage(p), rest() }
 *   compose(h)  draws the key picture into h.root (layers h.back, h.main, h.front) for frame h
 *               (heroFrame plus root, layers, rng(seed)); called on every size change, and its
 *               return value is passed to act.render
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
export async function focusHero(ctx, { compose, act = null, focus = [0, 0], seed = 1 } = {}) {
  const root = ctx.createSVG({ viewBox: '0 0 100 100', className: 'fk-svg fk-hero' });
  root.dataset.fkIds = ctx.uid('fk');
  root.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  let h = null, drawn = null, lastKey = '';
  const S = act ? settle(ctx, act.springs, (v) => { if (h && drawn !== null) act.render(v, h, drawn); }) : null;
  const layer = (name) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('data-layer', name); root.appendChild(g); return g; };

  function build(width, height, force = false) {
    const W = Math.round(width), H = Math.round(height);
    if (!(W > 0 && H > 0)) return;
    const key = `${W}x${H}`;
    if (key === lastKey && !force) return;
    lastKey = key;
    for (const c of [...root.childNodes]) if (c !== root.defs) c.remove();
    resetIds(root);
    root.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const f = heroFrame(W, H, { focus });
    h = { ...f, root, back: layer('back'), main: layer('main'), front: layer('front'), rng: rng(seed), reduced: !!ctx.reducedMotion };
    drawn = compose(h) ?? {};
    if (S) act.render(Object.fromEntries(Object.entries(act.springs).map(([k, s]) => [k, s.x])), h, drawn);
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
