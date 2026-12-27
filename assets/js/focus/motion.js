//# allFunctionsCalledOnLoad
// Focus kit · motion. Nothing moves on its own: motion is reader-driven and spring-damped, or a state
// change the reader triggers. Under reduced motion everything jumps to its end state. Nothing here
// starts a frame loop on import; settle() runs on ctx.loop, which the figure framework pauses
// off-screen and in hidden tabs.

/** 1-D damped spring. f: natural frequency (Hz), z: damping ratio (< 1 overshoots a little). */
export class Spring {
  constructor(x = 0, f = 2.2, z = 0.82) { this.x = x; this.v = 0; this.t = x; this.set(f, z); }
  set(f, z) { this.w = 2 * Math.PI * f; this.z = z; return this; }
  to(t) { this.t = t; return this; }
  snap(x = this.t) { this.x = this.t = x; this.v = 0; return this; }
  step(dt) { const a = -this.w * this.w * (this.x - this.t) - 2 * this.z * this.w * this.v; this.v += a * dt; this.x += this.v * dt; }
  settled(eps = 1e-3) {
    if (Math.abs(this.v) < eps * 4 && Math.abs(this.x - this.t) < eps) { this.x = this.t; this.v = 0; return true; }
    return false;
  }
}

/** step response of a damped spring, 0 → 1, as a pure function of time t (s) */
export function springStep(t, f = 1.6, z = 0.72) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}

/**
 * A spring-shaped ease for GSAP tweens and stepper steps: ease: springEase(0.8). z is the damping
 * ratio (0.7 overshoots ~5 %, 1 does not); the spring settles at the tween's end (exactly 1 at p = 1).
 */
export function springEase(z = 0.8) {
  const w = z >= 1 ? 8.4 : 6.2 / z;   // natural frequency in tween-time units: within ~0.2 % of 1 by p = 1
  return (p) => (p >= 1 ? 1 : p <= 0 ? 0 : springStep(p, w / (2 * Math.PI), z));
}

/** progress through the sub-interval [a, b] of t, clamped to 0..1; smooth: the smoothstep of u */
export const seg = (t, a, b) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
export const smooth = (u) => u * u * (3 - 2 * u);

/**
 * settle(ctx, springs, render) drives a set of springs on ctx.loop while any is moving, and stops
 * when all have settled. springs: { name: Spring }. render(values) draws from { name: x }.
 *   .to(name, target)  move one spring (wakes the loop); under reduced motion it snaps and renders
 *   .snap(values?)     jump every spring (or the named ones) to its target and render once
 * Drags: call .to() from the pointer handler, so the drawing follows the reader with spring lag.
 */
export function settle(ctx, springs, render) {
  const values = () => Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, s.x]));
  const loop = ctx.loop((dt) => {
    const h = 1 / 240, n = Math.max(1, Math.ceil(dt / h));
    let moving = false;
    for (const s of Object.values(springs)) { for (let i = 0; i < n; i++) s.step(dt / n); if (!s.settled()) moving = true; }
    render(values());
    if (!moving) loop.pause();
  }, { autoplay: false });
  const api = {
    springs, loop,
    to(name, target) {
      springs[name].to(target);
      if (ctx.reducedMotion) { springs[name].snap(); render(values()); } else loop.play();
      return api;
    },
    snap(vals = null) {
      for (const [k, s] of Object.entries(springs)) s.snap(vals && k in vals ? vals[k] : s.t);
      render(values());
      return api;
    },
  };
  render(values());
  return api;
}

// ------------------------------------------------------------------ stepper and timeline helpers
/**
 * Standard eases and durations for reader-triggered changes, so every figure moves alike:
 *   EASE.move  positions and turns: a spring that overshoots about 1.5 % and settles (z = 0.8)
 *   EASE.fade  opacity: critically damped, no overshoot (z = 1)
 *   DUR.move / DUR.fade / DUR.quick  seconds
 * tl.to(el, { x: 40, duration: DUR.move, ease: EASE.move }) or move(tl, el, { x: 40 }).
 */
export const EASE = Object.freeze({ move: springEase(0.8), fade: springEase(1) });
export const DUR = Object.freeze({ move: 0.9, fade: 0.45, quick: 0.25 });

const list = (els) => (els == null ? [] : typeof els.length === 'number' && !(els instanceof Element) ? [...els] : [els]);

/**
 * fade(tl, el, v, at = 0, dur | { dur, ease }) → tl
 * Tweens el's autoAlpha (opacity, and visibility: hidden at 0) to v on a GSAP timeline. It decides
 * when it plays, not when it is built: GSAP reads a tween's start value at its first render, so an
 * element already at v when the tween starts holds still, and anything else fades. A stepper step
 * built from the reset state therefore still fades out what an earlier step showed, and a
 * timeline built from what is on screen animates only what changes. el: an element, an array or a
 * NodeList (each gets its own tween), or null (nothing). Under reduced motion the stepper or
 * caller jumps the timeline to its end.
 */
export function fade(tl, els, v, at = 0, opts = {}) {
  const { dur = DUR.fade, ease = EASE.fade } = typeof opts === 'number' ? { dur: opts } : opts;
  for (const el of list(els)) if (el) tl.to(el, { autoAlpha: v, duration: dur, ease }, at);
  return tl;
}

/** move(tl, el, vars, at = 0, { dur, ease }): tl.to with the standard move duration and ease */
export function move(tl, el, vars, at = 0, { dur = DUR.move, ease = EASE.move } = {}) {
  if (!el || (Array.isArray(el) && !el.length)) return tl;
  return tl.to(el, { duration: dur, ease, ...vars }, at);
}

/**
 * setAlpha(el, o): the same state autoAlpha writes (style opacity, and visibility: hidden below
 * 0.01), for renders driven by springs (settle), so fade() and the audit read them alike.
 */
export function setAlpha(els, o) {
  const v = Math.max(0, Math.min(1, o));
  for (const el of list(els)) {
    if (!el) continue;
    el.style.opacity = String(Math.round(v * 1000) / 1000);
    el.style.visibility = v < 0.01 ? 'hidden' : '';
  }
}

// ------------------------------------------------------------------ work that can wait
/** a promise kept once the browser has had a turn (scrolling, input, a frame), for a mount that works in parts */
export const breathe = () => (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((r) => { setTimeout(r); }));
/**
 * later(work, { budget = 8, wait = 2000 }) → { flush(), cancel(), done }
 * Mount draws and sets up only what the first state needs; work that can wait (a plan run ahead, the
 * layouts of later states) goes here. work() does one small piece and returns true when there is no
 * more; it is called in the browser's idle time (requestIdleCallback, else short timeouts), in slices of
 * about `budget` ms, so scrolling is never blocked for long. flush() does the rest at once, for a state
 * that needs the result now: call it wherever the result is read. wait: a page that stays busy so long (ms) gives a
 * slice all the same.
 */
export function later(work, { budget = 8, wait = 2000 } = {}) {
  let done = false, h = 0;
  const ric = typeof requestIdleCallback === 'function';
  const queue = () => { h = ric ? requestIdleCallback(slice, { timeout: wait }) : setTimeout(slice, 30); };
  const slice = (dl) => {
    h = 0;
    const room = dl && typeof dl.timeRemaining === 'function' && !dl.didTimeout ? Math.max(2, Math.min(budget, dl.timeRemaining())) : budget;
    const end = performance.now() + room;
    while (!done && performance.now() < end) done = !!work();
    if (!done) queue();
  };
  const api = {
    get done() { return done; },
    flush() { if (h) api.cancel(); while (!done) done = !!work(); return api; },
    cancel() { if (h) { if (ric) cancelIdleCallback(h); else clearTimeout(h); h = 0; } return api; },
  };
  queue();
  return api;
}

/**
 * setAutoAlpha(el, v): exactly what gsap.set(el, { autoAlpha: v }) writes (opacity rounded to four
 * decimals; visibility inherit, or hidden at 0), without GSAP's reading of the current value first.
 * That read restyles whatever was written before it (and lays out the figure, a size container), so a
 * reset() that sets many elements in turn pays for it once per element; this pays nothing.
 */
export function setAutoAlpha(els, v) {
  const n = parseFloat(v);
  for (const el of list(els)) {
    if (!el) continue;
    if (!el.style) { if (typeof el.length === 'number' && typeof el !== 'string') setAutoAlpha(el, v); continue; }   // a nested list, as gsap.set takes
    el.style.opacity = String(Math.round(n * 1e4) / 1e4);
    el.style.visibility = n ? 'inherit' : 'hidden';
  }
}

/**
 * readTransforms(gsap, els): GSAP reads an element's transform (and, in an SVG, its box) the first time
 * it moves it. A reset() that sets many elements in turn makes the browser lay the scene out again before
 * each of those reads; call this first, before the reset writes anything, and they are all read from
 * one layout. An element that holds another of els is left to be read when it is set, since the other's
 * move changes its box.
 */
export function readTransforms(gsap, els) {
  const L = list(els).filter(Boolean);
  for (const el of L) if (!L.some((o) => o !== el && el.contains(o))) gsap.getProperty(el, 'x');
}
