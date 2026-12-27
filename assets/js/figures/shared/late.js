// The later steps of a stepper figure, drawn after it has mounted.
//
// Such a figure mounts with what its first step shows. What the other steps show is drawn a small part at a time while
// the browser is idle, and each step's tweens join the stepper's timeline once its parts are there. A step asked for
// sooner (a press on a control, an arrow key) is drawn then, before the stepper moves.
//
//   const late = lateSteps(ctx, { steps, reset, names, defaults, around, done });
//     steps     [(tl, info) => void]: what each step's enter() does
//     reset     [() => void]: the state before step 1, of what each step brings; without tweens of its own a step needs none
//     names     the figure's namer: what the parts name gets its stops once every step is there
//     defaults  the stepper's own, if it has any
//     around    (fn) => void: runs a function that moves the timeline to and fro (to hold back a costly render)
//     done      () => void: every step is there
//   draw:  late.begin(root);                first: a mount defers, a redraw draws everything as it goes
//          late.at(i, () => { ... });       a part that no step before i (from 0) needs
//          late.veil(i, node)               a place made ahead for such a part: hidden until the step is there
//          late.read(nodes)                 in a part, after its names.add(): what it drew that the tweens move. GSAP then reads
//                                           them bare, before the namer fits a pad to them, however the step was reached
//   stepper = ctx.ui.stepper({ steps: late.steps, reset: late.reset, ... }); late.start(stepper);
//
// Parts run step by step, each step's in the order they were given, so a part may use what an earlier one made.
//
// A line of type measures a little differently at another scale (its letters are fitted to the pixels), and a stage takes its
// last shape only when its first draw is done. So a part is drawn at the scale of that draw (begin(root) notes it), and a
// label stands where it would have stood had the mount drawn it.
import { later, readTransforms } from '../../focus/index.js';
import { settleLabels } from '../../focus/labels.js';

const DEFAULTS = { duration: 0.9, ease: 'so.inOut' };   // the stepper's (ui/stepper.js)

export function lateSteps(ctx, { steps, reset = [], names = null, defaults = {}, around = (fn) => fn(), done = null }) {
  const n = steps.length, fig = ctx.el;
  let ready = n - 1;          // the last step whose parts are drawn and whose tweens are in the timeline
  let begun = false, stepper = null, job = null;
  let parts = [], veiled = [], apart = false;   // apart: a part is being drawn by itself
  let root = null, scale = 0, seen = null;      // the scale of the first draw; seen: { width, k }, that of the stage at a width, as a multiple of it
  let broken = -1;            // the last step a part of which threw: the places made ahead for it stay hidden till its tweens show them
  const empty = [];           // the stepper's sub-timelines of the steps to come

  /** the next small piece of work → true when there is none */
  function unit() {
    if (ready >= n - 1) return true;
    const i = ready + 1, part = parts[i].shift();
    if (part) { atScale(true); apart = true; if (!safely(i, 'a late part', () => { part(); settleLabels(); })) broken = i; apart = false; if (!asked) atScale(false); return false; }
    atScale(false);
    if (broken !== i) for (const v of veiled[i]) { v.style.removeProperty('visibility'); if (!v.getAttribute('style')) v.removeAttribute('style'); }
    ready = i;
    around(() => { safely(i, 'reset()', () => reset[i]?.()); join(i); });
    if (ready < n - 1) return false;
    job = null;
    names?.sync();
    done?.();
    return true;
  }
  /** fn() → whether it ran through. What throws is missing by itself, as in the stepper's own build: the parts and steps after it still come */
  function safely(i, what, fn) { try { fn(); return true; } catch (e) { console.error(`[figure ${ctx.id}] step ${i + 1}: ${what} threw`, e); return false; } }
  let asked = false, held = null;   // asked: many parts are drawn in one go; held: the viewBox the stage has when no part is drawn
  /** the stage at the scale of its first draw (on), or as it is */
  function atScale(on) {
    if (on ? held : !held) return;
    if (!on) { root.setAttribute('viewBox', held); held = null; return; }
    if (!scale) return;
    if (seen?.width !== ctx.width) seen = { width: ctx.width, k: (root.getScreenCTM()?.a || scale) / scale };
    if (Math.abs(seen.k - 1) < 1e-4) return;
    held = root.getAttribute('viewBox');
    const [x, y, w, h] = held.split(' ').map(Number);
    root.setAttribute('viewBox', `${x} ${y} ${w * seen.k} ${h * seen.k}`);
  }
  /** step i's tweens in place of its empty stretch of the timeline, which stays at the time it shows */
  function join(i) {
    const tl = stepper.timeline, L = tl.labels, now = tl.time(), gap = L[`s${i}`] - L[`s${i}:start`];
    const sub = ctx.gsap.timeline({ defaults: { ...DEFAULTS, ...defaults } });
    safely(i, 'enter()', () => steps[i](sub, { index: i, ctx, compact: ctx.compact }));
    tl.remove(empty[i]);
    let t = L[`s${i}:start`];
    tl.add(sub, t + gap);
    L[`s${i}`] = t = t + gap + sub.duration();
    for (let j = i + 1; j < n; j++) { L[`s${j}:start`] = t; empty[j].startTime(t + gap); L[`s${j}`] = t = t + gap; }
    // played through once and back, so that every tween reads where it starts from
    tl.time(L[`s${i}`], true).time(now, true);
  }
  function need(i) {
    const was = ready;
    asked = true; try { while (ready < Math.min(i, n - 1)) unit(); } finally { asked = false; atScale(false); }
    // GSAP starts a tween at the time of its last tick: without a new one, the step would skip as much of itself as the drawing took
    if (ready > was) ctx.gsap.ticker.tick();
  }

  /** the step a press or a key is about to ask for; -1: none that is not there */
  function wanted(e) {
    const bar = e.target.closest?.('.stepper'), now = stepper.index;
    if (e.type === 'keydown') return !bar ? -1 : e.key === 'ArrowRight' ? now + 1 : e.key === 'End' ? n - 1 : -1;
    const b = e.target.closest?.('button, input, select, [role="button"], [role="radio"], label');
    if (!b || !(bar || ctx.controls.contains(b))) return -1;
    const name = b.getAttribute('aria-label');
    if (bar && b.classList.contains('step-dot')) return [...bar.querySelectorAll('.step-dot')].indexOf(b);
    return bar && name === 'Next step' ? now + 1 : bar && name === 'Previous step' ? -1 : n - 1;
  }

  const api = {
    begin(svg = null) {
      job?.cancel(); job = null;
      ready = begun ? n - 1 : 0;
      scale = begun || !svg ? 0 : svg.getScreenCTM()?.a || 0;
      begun = true; root = svg; seen = null;
      parts = steps.map(() => []); veiled = steps.map(() => []);
    },
    at(i, fn) { if (i <= ready) fn(); else parts[i].push(fn); },
    veil(i, node) { if (i > ready) { node.style.visibility = 'hidden'; veiled[i].push(node); } return node; },
    read(nodes) { if (apart) readTransforms(ctx.gsap, nodes); },
    steps: steps.map((enter, i) => ({ enter(tl, info) { if (i <= ready) enter(tl, info); else empty[i] = tl; } })),
    reset() { for (let i = 0; i <= ready; i++) reset[i]?.(); },
    start(s) {
      stepper = s;
      if (ready >= n - 1) return;
      const go = () => { if (ready < n - 1 && !job) job = later(unit, { wait: 600 }); };
      if (fig.classList.contains('is-loading')) fig.addEventListener('so:figure-mounted', go, { once: true }); else go();
      const ask = (e) => { if (ready < n - 1) need(wanted(e)); };
      for (const type of ['pointerdown', 'click', 'keydown']) ctx.on(fig, type, ask, { capture: true });
      ctx.cleanup(() => job?.cancel());
    },
    /** draws what is left up to step i now */
    need,
    get ready() { return ready; },
  };
  return api;
}
