// ch04-lymph-node-search · Figure 4.4 "Finding the matching T cell", on the Focus kit (assets/js/focus/).
//
// A seeded simulation of the search in one lymph node: naive T cells enter from the blood through a
// high endothelial venule inside the T-cell zone, walk at random (shared/agents.js walk, fixed steps)
// and, after a dwell, leave with the lymph by the efferent lymphatic at the hilum; a mature dendritic
// cell that came in by an afferent lymphatic sits among them. Nothing homes: a T cell that touches the
// dendritic cell pauses (a brief-contact ring) and leaves at the speed it came. One T cell's path is
// drawn as its positions at equal time steps around such a contact, as far apart coming in as going
// out. Exactly one killer T cell is the match, unmarked until it touches; then it stays (recognition
// ring and "+"), a contact window shows its receptor fitting beside another killer's failing to fit,
// and a strip under the node shows it dividing after a marked skip of a day or two. A column leads
// with three numbers: the contacts made (with the rate the clock counts by), the real odds in large
// type with the demo's beside them (rule 18), and either one dot per contact or "Now the real odds":
// the same 100,000 contacts shared by 1, 10 or 100 dendritic cells, the waits as bars on one scale
// (on phones that panel is a card under the stage, as on main). Labels carry names and a few working
// words; the longer glosses live in name cards, and the odds' assumptions and closing remark in the
// caption. Once the match is found the crowd steps back to faint, so the match leads; while it is
// being fast-forwarded the node's context names give way. The crowd is the kit's canvas crowd(),
// kept out of every label's slot (the audit cannot see it).
//
// The model is the live figure's (main): the same walk, pause, dwell and exit pull; the match chosen
// by running the seeded crowd ahead (a killer that first touches 22–40 sim s in and has not left
// before); the clock calibrated by contacts (3,000 contacts = 1 hour for one dendritic cell, the
// assumption the odds use; named on tap: walking and pauses run much faster than it). The walk's
// keep-out slots are sized by fixed reference lines (`slot`) rather than by what each label shows,
// and the tally's capacity is fixed (`rows`), so restaging a label never moves the seeded walk, the
// match, a count or the still. Nothing starts on its own: Play runs the arrival
// and then the search; Find the match fast-forwards the same unbiased walk; Reset draws a new crowd.
// Reduced motion shows a still computed by running this crowd to the moment of its match, so its
// count and clock are real. Captions are the draft's (content/drafts/04-presentation.md), shown as
// the run reaches each phase.
//
// Drawn locally in the kit's grammar (kit requests): pauseRing (a brief contact), skipMark (skipped
// time), the odds bars, and the crowd's keep-out masks.
import * as F from '../focus/index.js';
import { rng, fixedStep, walk } from './shared/agents.js';

const ID = 'ch04-lymph-node-search';
const { INK, ROLE, g, el } = F;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const fmtN = (v) => Math.round(v).toLocaleString('en-US');

// ====================================================================== model constants (main's)
const DT = 1 / 60;
const REAL = 100000;              // about 1 in 100,000 naive T cells reads a given peptide
const PER_HOUR = 3000;            // contacts per dendritic cell per hour (the odds' assumption)
const SETTLE = 3;                 // sim s: the dendritic cell's arrival
const PAUSE = 0.9;                // sim s: a brief contact
const DWELL = [120, 300];         // sim s in the node before a T cell drifts to the exit
const EXIT_PULL = 0.5;            // weak heading bias toward the exit once the dwell is over
const EXIT_R = 16;
const FADE_IN = 0.8;
const LOOK = 40.5;                // sim s the plan runs ahead
const MATCH_WIN = [22, 40];       // sim s: when the match first touches
const TRACK_WIN = [8, 26];        // sim s: when the followed cell touches
const TRACK_EVERY = 24;           // steps between two drawn positions of the followed cell (0.4 s)
const TRACK_N = 6;                // positions drawn before the contact and after it ends
const SAMPLE = 4;                 // the plan records every agent each 4 steps
const TRAIL_EVERY = 30;           // steps between two points of the match's trail
const FFWD = 16;
const RINGS = 28;                 // brief-contact rings on screen at once, at most
const ODDS = [
  { n: 1, time: 'about 33 hours', h: REAL / PER_HOUR },
  { n: 10, time: 'about 3 hours', h: REAL / PER_HOUR / 10 },
  { n: 100, time: 'about 20 minutes', h: REAL / PER_HOUR / 100 },
];

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 800 }, tablet: { w: 600, h: 1050 }, compact: { w: 328, h: 702 } };

// Scene labels: `gloss` is what the stage shows; `slot` lists reference lines, measured and never
// drawn, that size the label's keep-out block. The crowd keeps out of that block (so the walk does not
// depend on the label's text) and the label sits centred in it.
function geom(name) {
  if (name === 'desktop') {
    return {
      name, N: 400, tr: 5.6, speed: 34, mr: 9.5, panel: true,
      node: { kind: 'bean', cx: 392, cy: 384, rx: 344, ry: 330, hilum: 22, follicles: [-128, 180, 128], fr: 0.15 },
      dc: { x: 382, y: 360, r: 40, arms: 6, seed: 4 },
      hev: { x: 276, y: 504, rx: 24, ry: 19 },
      aff: { pts: [[84, -30], [112, 40], [134, 100], [156, 150]], w: 26, from: 0.86 },
      eff: { pts: [[650, 482], [690, 524], [712, 600], [720, 700], [722, 830]], w: 30, valves: [0.3, 0.62] },
      exit: [636, 472],
      clock: [778, 28],
      caps: { x: 336, y: 100, anchor: 'middle' },
      zone: { x: 392, y: 640, anchor: 'middle' },
      lab: {
        dc: { x: 482, y: 440, name: 'Dendritic cell', gloss: [], slot: ['carries peptides', 'from an infection'] },
        aff: { x: 150, y: 28, name: 'Afferent lymphatic', gloss: [], slot: ['brought the dendritic cell'] },
        hev: { x: 314, y: 548, name: 'High endothelial venule', gloss: ['T cells in'], slot: ['T cells enter from the blood'] },
        eff: { x: 620, y: 596, anchor: 'end', name: 'Efferent lymphatic', gloss: ['T cells out'], slot: ['T cells leave with the lymph'] },
        track: { x: 94, y: 268, name: 'One T cell’s path', gloss: ['equal steps in and out:', 'no pull toward the', 'dendritic cell'] },
        match: { x: 94, y: 268, name: 'The match', gloss: ['walks at random'] },
      },
      matchSlots: [{ x: 94, y: 268 }, { x: 24, y: 652 }, { x: 740, y: 62, anchor: 'end' }],
      effTo: 0.4, affTo: 0.42,
      trackPref: [300, 350],
      win: { x: 440, y: 92, w: 300, h: 196, s: 5.6 },
      strip: { x: 16, y: 726, w: 680, h: 70 },
      // the column: the count (read), the odds (rare: the real ones large, the demo's beside them),
      // then the tally or the real odds (slot). rows: the tally's capacity, fixed (the plan reads it)
      col: {
        x: 778, w: 356, read: 104, mx: 176, mChars: 24, rate: { x: 0, y: 68, lines: ['about 3,000 an hour', 'per dendritic cell'] },
        rule1: 202, rare: 232, demo: { cx: 0, cy: 78, vx: 112, vy: 78, cls: 'fk-name' }, rule2: 328,
        slot: 352, cols: 22, cell: 11, gap: 4.2, rows: 25,
      },
      odds: { stack: true, top: 44, cell: 12, gap: 2.5, dcGap: 26, barsGap: 50, pitch: 44, barH: 20, lw: 36, tw: 134, dc1: 20, dc10: [5, 28, 6.5], dc100: [10, 10, 4.2] },
    };
  }
  if (name === 'tablet') {
    return {
      name, N: 400, tr: 5, speed: 30, mr: 8.5, panel: true,
      node: { kind: 'box', y: 62, h: 440 },
      dc: { x: 300, y: 312, r: 34, arms: 6, seed: 4 },
      hev: { x: 104, y: 418, rx: 22, ry: 18 },
      aff: { pts: [[-30, 112], [24, 128], [70, 146], [100, 158]], w: 22, from: 0.9 },
      eff: { pts: [[492, 404], [530, 416], [570, 424], [640, 430]], w: 24, valves: [0.45], blind: true },
      exit: [494, 394],
      clock: [16, 30],
      caps: { x: 16, y: 52, anchor: 'start' },
      zone: null,
      lab: {
        dc: { x: 392, y: 344, name: 'Dendritic cell', gloss: [], slot: ['carries peptides', 'from an infection'] },
        aff: { x: 24, y: 88, name: 'Afferent lymphatic', gloss: [], slot: ['brought the dendritic cell'] },
        hev: { x: 140, y: 464, name: 'High endothelial venule', gloss: ['T cells in'], slot: ['T cells enter from the blood'] },
        eff: { x: 584, y: 466, anchor: 'end', name: 'Efferent lymphatic', gloss: ['T cells out'], slot: ['T cells leave with the lymph'] },
        track: { x: 40, y: 222, name: 'One T cell’s path', gloss: ['equal steps in and out:', 'no pull toward it'] },
        match: { x: 40, y: 222, name: 'The match', gloss: ['it walks at random'] },
      },
      matchSlots: [{ x: 40, y: 222 }],
      effTo: 0.5, affTo: 0.7,
      trackPref: [250, 300],
      win: { x: 300, y: 72, w: 284, h: 160, s: 4.4 },
      strip: { x: 16, y: 508, w: 568, h: 70 },
      col: {
        x: 16, w: 568, read: 610, mx: 330, mChars: 34, rate: { x: 150, y: 26, lines: ['about 3,000 an hour', 'per dendritic cell'] },
        rule1: 676, rare: 702, demo: { cx: 330, cy: 0, vx: 330, vy: 44, cls: 'fk-head' }, rule2: 766,
        slot: 784, cols: 34, cell: 10, gap: 4.4, rows: 16,
      },
      odds: { stack: false, top: 40, cell: 9, gap: 2, dcGap: 24, barsGap: 40, pitch: 30, barH: 14, lw: 34, tw: 134, dc1: 11, dc10: [5, 19, 5], dc100: [13, 8.4, 3.5] },
    };
  }
  return {
    name, N: 150, tr: 4.3, speed: 24, mr: 7.6, panel: false,
    node: { kind: 'box', y: 62, h: 322 },
    dc: { x: 160, y: 270, r: 24, arms: 6, seed: 4 },
    hev: { x: 44, y: 340, rx: 17, ry: 14 },
    aff: { pts: [[-30, 96], [16, 110], [52, 124], [72, 132]], w: 20, from: 0.9 },
    eff: { pts: [[262, 344], [292, 352], [322, 356], [380, 360]], w: 22, valves: [0.4], blind: true },
    exit: [264, 336],
    clock: [12, 30],
    caps: { x: 12, y: 52, anchor: 'start' },
    zone: null,
    lab: {
      dc: { x: 316, y: 252, anchor: 'end', name: 'Dendritic cell', gloss: [] },
      aff: { x: 92, y: 132, name: 'Afferent lymphatic', gloss: [] },
      hev: { x: 68, y: 374, name: 'High endothelial venule', gloss: [] },
      eff: { x: 316, y: 322, anchor: 'end', name: 'Efferent lymphatic', gloss: [] },
      track: { x: 12, y: 190, name: 'One T cell’s path', gloss: ['same steps in and out'] },
      match: { x: 12, y: 190, name: 'The match', gloss: ['walks at random'] },
    },
    matchSlots: [{ x: 12, y: 190 }],
    effTo: 0.3, affTo: 0.75,
    trackPref: [110, 250],
    win: { x: 14, y: 70, w: 300, h: 142, s: 3.8 },
    strip: { x: 0, y: 388, w: 328, h: 72 },
    col: {
      x: 12, w: 304, read: 484, mx: 132, mChars: 22, rate: { x: 0, y: 68, lines: ['about 3,000 an hour', 'per dendritic cell'] },
      rule1: 584, rare: 608, demo: { cx: 0, cy: 80, vx: 112, vy: 80, cls: 'fk-name' },
    },
  };
}

// ====================================================================== text
const TXT = {
  match: {
    none: 'not found yet',
    ffwd: 'highlighted, fast-forwarding the search',
    search: 'highlighted, still searching',
    paused: 'highlighted; the search is paused',
    found: (n) => `found after ${fmtN(n)} contacts`,
  },
  still: 'A still of that moment',
  demo: (n) => `1 in ${fmtN(n)}`,
  body: [['roughly ', 'fk-head'], ['1 in 100,000', null]],
  // the key, in the strip under the node (outside the walk): names with working words (phones wrap them)
  legend: [['key0', ['about 2 helpers', 'to 1 killer']], ['key1', ['pauses, then', 'moves on']], ['key2', ['the receptor fits:', 'it stays']]],
  tallyCaps: 'Contacts so far, one dot each',
  tallyNone: 'None yet: one dot appears for each contact once the search runs.',
  tallyFound: (n) => `Until the match: ${fmtN(n)} contacts`,
  // the calculation's assumptions and its closing remark are in the caption (step 3)
  odds: {
    head: 'Now the real odds',
    title: 'Why the search still succeeds',
    tag: 'Illustrative',
    what: 'A back-of-the-envelope calculation, not the simulation.',
    seg: 'Dendritic cells carrying this cargo',
    tiles: '100,000 contacts to make',
    tile: 'one tile = 1,000',
    share: (n) => (n === 1 ? ['1 dendritic cell', 'makes all of them'] : [`${n} dendritic cells`, `share them: ${n === 10 ? '10 tiles' : '1 tile'} each`]),
    shareLine: (n) => (n === 1 ? '1 dendritic cell makes all 100,000 contacts.' : `${n} dendritic cells share them: ${fmtN(REAL / n)} contacts each.`),
    bars: 'Expected time to the first match',
    readout: (t) => `Expected time to the first match: ${t}`,
  },
  later: 'The match, later',
  skip: '1–2 days later',
  eight: ['8 shown · real: thousands', 'within days'],
  // the second channel is another killer (CD8 on MHC class I, as drawn): helpers read class II
  win: [['The match', 'receptor fits peptide'], ['Another killer', 'no match: it lets go']],
};
const NAMES = {
  dc: ['Dendritic cell', 'Mature: it took up an infection’s proteins in the tissue and shows their peptides on MHC molecules.'],
  hev: ['High endothelial venule', 'A small blood vessel inside the T-cell zone; naive T cells leave the blood through its tall lining.'],
  aff: ['Afferent lymphatic', 'Brings lymph, and the dendritic cell, in from the tissue.'],
  eff: ['Efferent lymphatic', 'Lymph leaves the node here, with the T cells that found nothing.'],
  fol: ['B-cell follicle', 'Where B cells gather; T cells keep mostly outside it.'],
  zone: ['T-cell zone', 'The deep cortex (paracortex), between the follicles and the node’s center, where T cells meet dendritic cells.'],
  cd4: ['Naive helper T cell', 'Has never met its peptide. About 2 in 3 of the T cells here.'],
  cd8: ['Naive killer T cell', 'Has never met its peptide. About 1 in 3 of the T cells here.'],
  match: ['The match', 'A naive killer T cell whose receptor fits one particular peptide the dendritic cell shows.'],
  held: ['The match, held', 'Its receptor fits, so it stays on the dendritic cell for about half a day, then lets go and divides.'],
  track: ['One T cell’s path', 'Its positions at equal time steps: as far apart coming in as going out.'],
  trail: ['The match’s path so far', 'A random walk, like every other T cell’s.'],
  tcr: ['T-cell receptor of the match', 'Its key fits the key of the peptide held in MHC class I.', 'The match’s receptor'],
  tcrX: ['Another killer T cell’s receptor', 'Its key differs from the peptide’s, so it does not fit and the contact lets go. Helper T cells read MHC class II instead, with CD4.', 'Another killer’s receptor'],
  mhc: ['MHC class I', 'Holds a peptide from the infection in its groove.'],
  cd8m: ['CD8', 'The killer T cell’s co-receptor: binds the side of MHC class I.'],
  copy: ['Copies of the match', 'About half a day after attaching it lets go; on the second day it starts dividing. 8 shown, thousands within days.'],
  clock: ['Clock', 'Counted from contacts: 3,000 contacts = 1 hour for one dendritic cell. Walking and pauses run much faster than this clock.'],
  tally: ['One dot per contact', 'Every contact so far; only the match held.'],
  tiles: ['100,000 contacts', 'What it takes, on average, to meet a 1-in-100,000 T cell; the deep tiles are one dendritic cell’s share.'],
  body: ['In your body', 'Roughly 1 matching T cell in 100,000 (range about 1 in 10,000 to 1 in a million).'],
  demo: ['In this demo', (n) => `1 matching T cell among ${fmtN(n)}. This demo is hundreds of times easier than reality.`],
  key0: ['Naive T cells', 'About 2 helpers to 1 killer.'],
  key1: ['Brief contact', 'A T cell pauses, then moves on.'],
  key2: ['Recognized', 'The receptor fits: it stays.'],
};

// ====================================================================== local parts (kit grammar)
/** a brief, non-recognizing contact: a hairline ring in the lead ink, no chip (crowd glyph too) */
function pauseRing(p, { x = 0, y = 0, r = 9 } = {}) {
  el('path', { d: F.circleD(x, y, r), fill: 'none', stroke: INK.lead, 'stroke-width': 1.2 }, p);
  return { grp: p, r: r + 1 };
}
/** an arrow from (x0, y) to (x1, y), broken by two slanted strokes: skipped time */
function skipMark(p, { x0, x1, y }) {
  const grp = g(p);
  const m = (x0 + x1) / 2;
  el('line', { x1: x0, y1: y, x2: m - 6, y2: y, stroke: INK.lead, 'stroke-width': 1.2 }, grp);
  F.arrow(grp, [[m + 6, y], [x1, y]]);
  for (const dx of [-4, 3]) el('line', { x1: m + dx - 2.5, y1: y + 6, x2: m + dx + 2.5, y2: y - 6, stroke: INK.type2, 'stroke-width': 1.4 }, grp);
  return grp;
}
const simClock = (contacts) => {
  const min = (contacts / PER_HOUR) * 60;
  if (min < 60) return `${Math.floor(min)} min`;
  const h = Math.floor(min / 60), m = Math.floor(min - h * 60);
  return `${h} h ${String(m).padStart(2, '0')} min`;
};
const boxHit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

// ====================================================================== page chrome (HTML)
const CSS = `
[data-figure="${ID}"] .lns-phases { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.55rem; }
[data-figure="${ID}"] .lns-phases li { display: grid; grid-template-columns: 1.6rem 1fr; gap: 0.6rem; align-items: start; color: var(--ink-3); transition: color 400ms ease; }
[data-figure="${ID}"] .lns-phases li .n { display: inline-grid; place-items: center; width: 1.45rem; height: 1.45rem; margin-top: 0.15rem; border-radius: 50%;
  font: 650 12px/1 var(--font-ui); box-shadow: inset 0 0 0 1.5px currentColor; }
[data-figure="${ID}"] .lns-phases li p { margin: 0; }
[data-figure="${ID}"] .lns-phases li[aria-current="step"] { color: var(--ink); }
[data-figure="${ID}"] .lns-phases li[aria-current="step"] .n { background: var(--accent); color: var(--paper); box-shadow: none; }
[data-figure="${ID}"] .lns-speed > summary { cursor: pointer; font: 600 14px/1 var(--font-ui); color: var(--ink-2); padding: 0.85rem 0.25rem; list-style-position: inside; min-height: 44px; box-sizing: border-box; }
[data-figure="${ID}"] .lns-speed[open] > summary { padding-bottom: 0.4rem; }
[data-figure="${ID}"] .lns-oddsctl { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
[data-figure="${ID}"] .lns-hide { display: none !important; }
[data-figure="${ID}"] .lns-carded .lns-labels, [data-figure="${ID}"] .lns-carded .lns-winlabs { opacity: 0; }
[data-figure="${ID}"] .lns-ctxlab { transition: opacity 300ms ease; }
[data-figure="${ID}"] .lns-quiet .lns-ctxlab { opacity: 0; }
[data-figure="${ID}"] .lns-card { display: grid; gap: 0.75rem; font: 400 15px/1.5 var(--font-ui); color: var(--ink-2); }
[data-figure="${ID}"] .lns-card p { margin: 0; }
[data-figure="${ID}"] .lns-card .lns-tag { justify-self: start; font: 650 11px/1 var(--font-ui); letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3);
  padding: 0.3rem 0.5rem; border-radius: var(--r-pill); box-shadow: inset 0 0 0 1px var(--rule); }
[data-figure="${ID}"] .lns-readout { font: 600 17px/1.35 var(--font-ui); color: var(--ink); }
[data-figure="${ID}"] .lns-tiles { display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; width: min(11rem, 60%); }
[data-figure="${ID}"] .lns-tiles i { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, var(--lns-dc) 22%, transparent); }
[data-figure="${ID}"] .lns-tiles i.on { background: var(--lns-dc); }
[data-figure="${ID}"] .lns-rows { display: grid; gap: 0.4rem; }
[data-figure="${ID}"] .lns-row { display: grid; grid-template-columns: 2.2rem 1fr 7.6rem; gap: 0.6rem; align-items: center; font-size: 14px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] .lns-row .track { height: 10px; border-radius: 5px; background: color-mix(in srgb, var(--ink) 7%, transparent); overflow: hidden; }
[data-figure="${ID}"] .lns-row .fill { height: 100%; min-width: 3px; border-radius: 5px; background: var(--ink-3); }
[data-figure="${ID}"] .lns-row.is-on { color: var(--ink); font-weight: 600; }
[data-figure="${ID}"] .lns-row.is-on .fill { background: var(--accent); }
[data-figure="${ID}"] .lns-foot { font-size: 13px; color: var(--ink-3); }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn, [data-figure="${ID}"] .fig__controls .segmented__opt, [data-figure="${ID}"] .lns-card .segmented__opt { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .lns-phases li, [data-figure="${ID}"] .lns-ctxlab { transition: none; } }
`;

// ====================================================================== the figure
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, text: CSS }));
  const { gsap } = ctx;
  const RM = () => ctx.reducedMotion;
  const steps = ctx.steps || [];
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');

  // ---------------------------------------------------------------- captions follow the run's phases
  const phases = ctx.h('ol', { class: 'lns-phases' });
  const phaseEls = steps.map((st, i) => {
    const li = ctx.h('li', {}, ctx.h('span', { class: 'n', 'aria-hidden': 'true', text: String(i + 1) }), ctx.h('p', { html: st.html }));
    phases.append(li);
    return li;
  });
  ctx.caption.prepend(phases);
  let phase = -1;
  function setPhase(i, say = true) {
    if (i === phase || !phaseEls.length) return;
    phase = clamp(i, 0, phaseEls.length - 1);
    phaseEls.forEach((li, k) => { if (k === phase) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    if (say) ctx.announce(steps[phase]?.text || '');
  }

  // ---------------------------------------------------------------- state
  let E = null;              // what draw() made for the current layout
  let G = null;              // its geometry
  let cr = null, crLay = null;
  let run = null;            // the current run (sim + plan)
  // one tracker for the figure's lifetime: the runtime pauses and resumes the current match timeline
  ctx.track({ pause() { run?.matchTl?.pause(); }, resume() { run?.matchTl?.resume(); }, stop() { run?.matchTl?.kill(); } });
  let runSeed = 1;
  let speed = 1, ffwd = null, playing = false;
  let dcs = 1;               // the odds' dendritic cells
  let oddsOpen = false, oddsSeen = false;
  let eCrowd = 1;            // the crowd's emphasis now (0 faint .. 1 context)
  let playBtn = null, findBtn = null, oddsCtl = null, seg = null, closeBtn = null, reopenBtn = null;
  let card = null, cardSeg = null, cardParts = null;
  const names = F.namer(ctx, {        // cards at the kit's widths (38 characters a line; 30 on phones)
    order: () => (run?.found ? ['lns-held', 'lns-tcr', 'lns-tcrX', 'lns-dc', 'crowd:cd8', 'crowd:cd4']
      : run?.revealed ? ['lns-match', 'lns-trail', 'lns-dc', 'crowd:cd8', 'crowd:cd4']
        : ['lns-dc', 'crowd:cd4', 'crowd:cd8', 'lns-track', 'lns-hev', 'lns-eff', 'lns-aff']),
    onChange: (rec) => E?.root.classList.toggle('lns-carded', !!rec),
  });
  // on phones a shorter name where one is given: a wide card finds no place beside a part near the
  // top, and the namer's fallback then puts it under the stage tags (kit request)
  const nameOf = (key, fill, extra = {}) => {
    const [nm, gl, short] = NAMES[key];
    return { kind: `lns-${key}`, fill, name: G?.name === 'compact' && short ? short : nm, gloss: gl, ...extra };
  };

  // ================================================================ masks: where a T cell may walk, and the contact
  /** walk: inside the node, off the follicles, the venule, the vessels and every label box (plus a
   *  margin); body: the dendritic cell (walkers bounce off it); touch: its outline widened by a T-cell
   *  radius (a contact) */
  function buildMasks(e) {
    const W = e.L.w, H = e.L.h;
    const oc = document.createElement('canvas');
    oc.width = W; oc.height = H;
    const q = oc.getContext('2d', { willReadFrequently: true });
    const read = () => { const d = q.getImageData(0, 0, W, H).data; const m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] > 100 ? 1 : 0; return m; };
    const poly = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); };
    const line = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); };
    const tr = G.tr;
    q.clearRect(0, 0, W, H);
    q.fillStyle = '#000'; q.strokeStyle = '#000';
    poly(e.nodePoly); q.fill();
    q.globalCompositeOperation = 'destination-out';
    q.lineWidth = 2 * (tr + 3); q.lineJoin = 'round'; q.lineCap = 'round';
    if (G.node.kind === 'bean') { poly(e.nodePoly); q.stroke(); }
    else { q.fillRect(-20, G.node.y - 20, W + 40, 20 + tr + 3); q.fillRect(-20, G.node.y + G.node.h - tr - 3, W + 40, 40); }
    for (const f of e.follicles) { q.beginPath(); q.arc(f.x, f.y, f.r + tr + 1, 0, TAU); q.fill(); }
    q.beginPath(); q.ellipse(G.hev.x, G.hev.y, G.hev.rx + tr + 2, G.hev.ry + tr + 2, 0, 0, TAU); q.fill();
    for (const c of [e.affC, e.effC]) { q.lineWidth = (c === e.affC ? G.aff.w : G.eff.w) + 2 * tr + 3; line(c.pts); q.stroke(); }
    const m = tr + 4;
    for (const b of e.keep) q.fillRect(b.x0 - m, b.y0 - m, b.x1 - b.x0 + 2 * m, b.y1 - b.y0 + 2 * m);
    q.globalCompositeOperation = 'source-over';
    e.walk = read();
    q.clearRect(0, 0, W, H);
    poly(e.dcPoly); q.fill();
    e.body = read();
    q.lineWidth = 2 * (tr + 1); poly(e.dcPoly); q.stroke();
    e.touch = read();
    e.W = W; e.H = H;
  }
  const at = (m, x, y) => { const xi = x | 0, yi = y | 0; return xi >= 0 && yi >= 0 && xi < E.W && yi < E.H && m[yi * E.W + xi] === 1; };

  // ================================================================ the simulation (deterministic per seed)
  let CUR = null, BODY_ON = false;
  const boundsFn = (x, y) => at(E.walk, x, y) && !(BODY_ON && at(E.body, x, y) && !at(E.body, CUR.x, CUR.y));
  function makeAgents(seed) {
    const R = rng(seed * 7919 + 13);
    const { x0, x1, y0, y1 } = E.nodeBox;
    const list = [];
    for (let i = 0; i < G.N; i++) {
      let x = 0, y = 0;
      for (let k = 0; k < 400; k++) {
        x = R.range(x0, x1); y = R.range(y0, y1);
        if (at(E.walk, x, y) && Math.hypot(x - G.dc.x, y - G.dc.y) > G.dc.r * 2.3) break;
      }
      list.push({
        i, x, y, heading: R.range(0, TAU), speed: G.speed * R.range(0.8, 1.2), r: G.tr,
        kind: R() < 1 / 3 ? 'cd8' : 'cd4', v: 0, e: 1, alpha: 1, rng: rng(seed * 104729 + i * 31 + 7),
        st: 0, t: 0, pauseT: 0, dw: R.range(10, DWELL[1]), born: -1e3, firstExit: -1,
      });
    }
    return list;
  }
  /** a cell that left with the lymph comes back as a fresh one from the blood, at the venule */
  function respawn(a, t) {
    const R = a.rng, H = G.hev;
    for (let k = 0; k < 16; k++) {
      const th = R.range(0, TAU);
      const x = H.x + Math.cos(th) * (H.rx + G.tr + 4), y = H.y + Math.sin(th) * (H.ry + G.tr + 4);
      if (at(E.walk, x, y)) { a.x = x; a.y = y; a.heading = th + R.range(-0.5, 0.5); break; }
    }
    a.dw = R.range(DWELL[0], DWELL[1]);
    a.st = 0; a.born = t;
    if (a.firstExit < 0) a.firstExit = t;
  }
  /** one step; 1 on a new contact (st: 0 walk · 1 paused · 2 moving off · 3 matched · 4 leaving) */
  function stepAgent(a, dt, t) {
    if (a.st === 3) return 0;
    if (a.st === 1) { a.t -= dt; if (a.t <= 0) a.st = 2; return 0; }
    const leaving = a.st === 4;
    CUR = a; BODY_ON = t >= SETTLE * 0.7;
    walk(a, dt, { turn: 1.25, bounds: boundsFn, bias: leaving ? E.exitBias : null });
    if (leaving && Math.hypot(a.x - G.exit[0], a.y - G.exit[1]) < EXIT_R) { respawn(a, t); return 0; }
    const touching = t >= SETTLE && at(E.touch, a.x, a.y);
    if (a.st === 2) { if (!touching) a.st = 0; return 0; }
    if (touching) { a.st = 1; a.t = PAUSE * (0.8 + 0.4 * a.rng()); a.pauseT = a.t; return 1; }
    if (a.st === 0) { a.dw -= dt; if (a.dw <= 0 && t >= SETTLE) a.st = 4; }
    return 0;
  }
  /** run the seeded crowd ahead (no drawing): every cell's first contact, the match, one cell to follow.
   *  A generator that pauses every 30 steps, so newRun() can run it in idle moments. */
  function* planSteps(seed, t0) {
    const sim = makeAgents(seed);
    const n = sim.length, steps = Math.round(LOOK / DT);
    const first = new Float64Array(n).fill(-1), firstCount = new Int32Array(n);
    const touches = Array.from({ length: n }, () => []);      // [start step, end step] of each contact
    const pos = new Float32Array((Math.floor(steps / SAMPLE) + 1) * n * 2);
    let count = 0;
    for (let s = 1; s <= steps; s++) {
      const t = t0 + s * DT;
      for (let i = 0; i < n; i++) {
        const a = sim[i];
        const was = a.st;
        if (stepAgent(a, DT, t)) { count++; touches[i].push([s, -1]); if (first[i] < 0) { first[i] = t - t0; firstCount[i] = count; } }
        if (was === 1 && a.st === 2) { const c = touches[i][touches[i].length - 1]; if (c) c[1] = s; }
      }
      if (s % SAMPLE === 0) { const k = (s / SAMPLE) * n * 2; for (let i = 0; i < n; i++) { pos[k + i * 2] = sim[i].x; pos[k + i * 2 + 1] = sim[i].y; } }
      if (s % 30 === 0) yield;
    }
    const stayed = (i, tt) => sim[i].firstExit < 0 || sim[i].firstExit - t0 > tt;
    const R = rng(seed * 31 + 5);
    const cap = E.tallyCap || Infinity;
    let pool = [];
    for (let i = 0; i < n; i++) if (sim[i].kind === 'cd8' && stayed(i, first[i]) && first[i] >= MATCH_WIN[0] && first[i] <= MATCH_WIN[1] && firstCount[i] <= cap) pool.push(i);
    if (!pool.length) for (let i = 0; i < n; i++) if (stayed(i, first[i]) && first[i] >= 12 && firstCount[i] <= cap) pool.push(i);
    if (!pool.length) pool = [0];
    const M = pool[Math.floor(R() * pool.length)];
    // the followed cell: a contact well before the match, alone in its window, its positions evenly spaced
    const posAt = (i, s) => { const k = (s / SAMPLE) * n * 2 + i * 2; return [pos[k], pos[k + 1]]; };
    const lastStep = Math.round((Math.max(TRACK_WIN[0] + 4, Math.min(TRACK_WIN[1], first[M] - 3))) / DT);
    let follow = null, best = Infinity;
    const why = { win: 0, edge: 0, spacing: 0, keep: 0, ok: 0 };
    for (let i = 0; i < n; i++) {
      if (i === M) continue;
      const T = touches[i];
      for (let c = 0; c < T.length; c++) {
        const [cs, ce] = T[c];
        if (ce < 0 || cs * DT < TRACK_WIN[0] || !stayed(i, ce * DT)) continue;
        why.win++;
        const fs = Math.round(cs / SAMPLE) * SAMPLE, es = Math.round(ce / SAMPLE) * SAMPLE;
        const s0 = fs + SAMPLE;                                   // a sample inside the pause
        const pre = Array.from({ length: TRACK_N }, (_, k) => fs - (TRACK_N - k) * TRACK_EVERY);
        const post = Array.from({ length: TRACK_N }, (_, k) => es + (k + 1) * TRACK_EVERY);
        const alone = (c === 0 || T[c - 1][1] < pre[0]) && (c === T.length - 1 || T[c + 1][0] > post[TRACK_N - 1]);
        if (pre[0] < SAMPLE) { why.edge++; continue; }
        if (post[TRACK_N - 1] > lastStep) { why.late = (why.late || 0) + 1; continue; }
        if (!alone) { why.crowded = (why.crowded || 0) + 1; continue; }
        const all = [...pre, s0, ...post];
        const pts = all.map((s) => posAt(i, s));
        const walked = (k) => (k === TRACK_N ? cs - pre[TRACK_N - 1] : k === TRACK_N + 1 ? post[0] - ce : TRACK_EVERY);
        let ok = true;
        for (let k = 1; k < pts.length && ok; k++) {
          const want = sim[i].speed * walked(k) * DT;
          const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          if (d < want * 0.76 || d > want * 1.03) ok = false;
        }
        if (!ok) { why.spacing++; continue; }
        // its path stays clear of the label slots
        if (pts.some(([x, y]) => E.keep.some((b) => x > b.x0 - 10 && x < b.x1 + 10 && y > b.y0 - 10 && y < b.y1 + 10))) { why.keep++; continue; }
        why.ok++;
        const p = pts[TRACK_N];
        const score = Math.hypot(p[0] - G.trackPref[0], p[1] - G.trackPref[1]) + cs * DT * 4;   // near the label, and early
        if (score < best) { best = score; follow = { i, pts, steps: all, contactK: TRACK_N }; }
      }
    }
    if (/[?&]lns-debug/.test(location.search)) console.warn('[lns plan]', JSON.stringify({ name: G.name, seed, t0, M, first: first[M].toFixed(1), count: firstCount[M], total: count, follow: follow?.i ?? null, at: follow?.steps[TRACK_N], why }));
    return { M, follow, matchCount: firstCount[M], matchFirst: first[M] };
  }

  function newRun(seed, t0) {
    runSeed = seed;
    // The plan (the match, the cell to follow) is first read once the run moves, the match is asked for
    // or a still is shown: it runs ahead in idle moments meanwhile, and is finished at once if read before.
    run?.planner?.cancel();
    const it = planSteps(seed, t0);
    let plan = null;
    const planner = F.later(() => { const r = it.next(); if (r.done) plan = r.value; return r.done; });
    const need = () => { if (!plan) planner.flush(); return plan; };
    const agents = makeAgents(seed);
    const ringPool = Array.from({ length: RINGS }, () => ({ kind: 'ring', x: 0, y: 0, e: 1, alpha: 0, hidden: true, life: 0, cell: null }));
    run?.matchTl?.kill();
    run = {
      seed, t0, step: 0, t: t0, agents, ringPool, list: agents.concat(ringPool), planner,
      get plan() { return need(); }, get M() { return need().M; }, get follow() { return need().follow; },
      contacts: 0, found: false, revealed: false, still: false, foundAfter: 0, trail: [], matchTl: null, held: null,
    };
    run.tick = fixedStep(stepAll, { dt: DT, max: 48 });
    if (cr && E) cr.agents = run.list;
    resetMarks();
  }
  function stepAll(dt) {
    const r = run;
    r.step++; r.t = r.t0 + r.step * DT;
    for (let i = 0; i < r.agents.length; i++) {
      const a = r.agents[i];
      if (stepAgent(a, dt, r.t)) {
        if (i === r.M && !r.found) { onMatch(a); continue; }
        r.contacts++;
        addRing(a);
      }
    }
    if (r.step % TRAIL_EVERY === 0 && !r.found) { const m = r.agents[r.M]; r.trail.push([m.x, m.y]); if (r.trail.length > 90) r.trail.shift(); }
  }
  function addRing(a) {
    if (RM() || run.still) return;
    const ring = run.ringPool.find((q) => q.hidden) || run.ringPool.reduce((p, q) => (q.life < p.life ? q : p));
    ring.x = a.x; ring.y = a.y; ring.hidden = false; ring.alpha = 1; ring.life = 0.45; ring.cell = a;
  }

  // ================================================================ drawing (focusStage)
  function draw(root, L) {
    names.hide();
    G = geom(L.name);
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, {
        names, onFrame, ground: (p) => drawGround(p),
        kinds: {
          cd4: { draw: F.tCell, opts: { r: G.tr, kind: 'cd4', state: 'naive' }, name: NAMES.cd4[0], gloss: NAMES.cd4[1], fill: F.tone('cd4').text },
          cd8: { draw: F.tCell, opts: { r: G.tr, kind: 'cd8', state: 'naive' }, name: NAMES.cd8[0], gloss: NAMES.cd8[1], fill: F.tone('cd8').text },
          ring: { draw: pauseRing, opts: { r: G.tr + 3.4 }, emph: ['context'] },
        },
      });
      crLay = L.name;
    }
    const e = { L, root, keep: [] };
    E = e;
    e.hits = g(root, { class: 'lns-hits' });
    e.trackG = g(root, { class: 'lns-track' });
    e.trailG = g(root, { class: 'lns-trail' });
    e.dcW = g(root, { class: 'lns-dc' });
    e.matchG = g(root, { class: 'lns-match' });
    e.conn = g(root, { class: 'lns-conn' });
    e.winG = g(root, { class: 'lns-win' });
    e.stripG = g(root, { class: 'lns-strip' });
    e.labs = g(root, { class: 'lns-labels' });
    e.hud = g(root, { class: 'lns-hud' });      // the clock: a readout, it stays while a card is open
    e.col = g(root, { class: 'lns-col' });
    drawPlace(e);
    drawDC(e);
    drawLabels(e);
    drawColumn(e);
    e.legendG = g(e.stripG, { class: 'lns-legend' });
    e.bandG = g(e.stripG, { class: 'lns-band' });
    drawLegend(e, e.legendG);
    buildMasks(e);
    e.exitBias = { x: G.exit[0], y: G.exit[1], strength: EXIT_PULL };
    // a new crowd for this layout (cell sizes and places differ); the dendritic cell stays if it had settled
    newRun(runSeed, !run ? 0 : run.still || run.step === 0 ? run.t0 : SETTLE);
    cr.layout(root, L, run.list);
    if (RM()) computeStill();
    syncAll(true);
    applyOddsView();
    cr.draw();
  }

  // ---- the node, its vessels and the venule (painted under the crowd), and their name targets
  function nodeGeometry() {
    const N = G.node;
    if (N.kind === 'bean') {
      const info = F.lymphNode(g(null), N);
      const poly = Array.from({ length: 180 }, (_, i) => info.rim(i * 2));
      const core = poly.map(([x, y]) => [N.cx + (x - N.cx) * 0.82, N.cy + (y - N.cy) * 0.8]);
      return { poly, core, follicles: info.follicles, box: { x0: N.cx - N.rx, x1: N.cx + N.rx, y0: N.cy - N.ry, y1: N.cy + N.ry } };
    }
    const L = E.L;
    return { poly: [[L.x0, N.y], [L.x1, N.y], [L.x1, N.y + N.h], [L.x0, N.y + N.h]], core: null, follicles: [], box: { x0: 0, x1: L.w, y0: N.y, y1: N.y + N.h } };
  }
  function drawGround(p) {
    if (!E) return;
    const N = G.node;
    if (N.kind === 'bean') F.lymphNode(p, N);
    else F.lymphNodeInterior(p, { x: E.L.x0, y: N.y, w: E.L.x1 - E.L.x0, h: N.h, rx: 0, seed: 5 });
    F.vesselAlong(p, { c: E.affC, w: G.aff.w, kind: 'lymph', valves: [0.3], blind: !!G.aff.blind });
    F.vesselAlong(p, { c: E.effC, w: G.eff.w, kind: 'lymph', valves: G.eff.valves, blind: !!G.eff.blind });
    F.vessel(p, { x: G.hev.x, y: G.hev.y, rx: G.hev.rx, ry: G.hev.ry, wall: Math.max(7, G.hev.rx * 0.42), rbc: 2, seed: 5 });
    // which way lymph flows: in along the afferent, out along the efferent
    for (const [c, t] of [[E.affC, 0.42], [E.effC, 0.74]]) { const [x, y, d] = c.at(t); F.arrow(p, [F.polar(x, y, -9, d), F.polar(x, y, 10, d)], { color: INK.lead }); }
  }
  function drawPlace(e) {
    const ng = nodeGeometry();
    e.nodePoly = ng.poly; e.nodeBox = ng.box; e.follicles = ng.follicles; e.core = ng.core;
    e.affC = F.spline(G.aff.pts);
    e.effC = F.spline(G.eff.pts);
    const H = G.hev;
    const hv = el('ellipse', { cx: H.x, cy: H.y, rx: H.rx, ry: H.ry, fill: 'transparent' }, e.hits);
    names.add(hv, nameOf('hev', F.tone('rbc').text, { pad: 0 }));
    for (const [k, c, w] of [['aff', e.affC, G.aff.w], ['eff', e.effC, G.eff.w]]) {
      const ph = el('path', { d: F.polyD(c.pts), fill: 'none', stroke: 'transparent', 'stroke-width': w, 'pointer-events': 'stroke' }, e.hits);
      names.add(ph, nameOf(k, F.tone('lymph').text, { pad: 0 }));
    }
    e.follicles.forEach((f) => {
      const c = el('circle', { cx: f.x, cy: f.y, r: f.r, fill: 'transparent' }, e.hits);
      names.add(c, nameOf('fol', F.tone('bCell').text, { pad: 0 }));
    });
  }

  // ---- the dendritic cell (SVG, above the crowd) and its outline for the masks
  function drawDC(e) {
    const D = G.dc;
    const dc = F.dendritic(e.dcW, { x: 0, y: 0, r: D.r, arms: D.arms, seed: D.seed, state: 'mature', pins: true, emph: 'subject' });
    e.dcPoly = Array.from({ length: 180 }, (_, i) => { const [x, y] = dc.edge(i * 2, 0); return [x + D.x, y + D.y]; });
    e.dcFrom = e.affC.at(G.aff.from);
    names.add(e.dcW, nameOf('dc', F.tone('dc').text));
  }
  function placeDC(k) {
    const D = G.dc, [fx0, fy0] = E.dcFrom;
    const x = fx0 + (D.x - fx0) * k, y = fy0 + (D.y - fy0) * k, sc = 0.45 + 0.55 * k;
    E.dcW.setAttribute('transform', `translate(${F.fx(x)} ${F.fx(y)}) scale(${F.fx(sc)})`);
    E.dcAt = [x, y, D.r * sc];
  }
  const dcTarget = () => [E.dcAt[0] + E.dcAt[2] * 0.42, E.dcAt[1] + E.dcAt[2] * 0.42];

  // ---- labels in fixed slots; the crowd keeps out of every one of them
  function drawLabels(e) {
    const P = e.labs, Lb = G.lab;
    // the clock, a readout (it stays while a card is open), named on tap: its card says how it is
    // counted (contacts are calibrated, walking is not)
    e.clock = F.clock(e.hud, { x: G.clock[0], y: G.clock[1], value: '0 min' });
    keepText(e, e.clock.grp, 6);
    names.add(e.clock.grp, nameOf('clock', INK.type, { pad: 6 }));
    keepText(e, F.caps(P, G.caps.x, G.caps.y, 'Lymph node', { anchor: G.caps.anchor, fill: F.tone('lymph').text }), 4);
    e.capsBox = e.keep[e.keep.length - 1];
    if (G.zone && e.core) {
      const zc = F.caps(P, G.zone.x, G.zone.y, 'T-cell zone', { anchor: G.zone.anchor, fill: F.tone('lymph').text });
      zc.classList.add('lns-ctxlab');
      keepText(e, zc, 4);
      const zh = el('path', { d: F.polyD(e.core, true), class: 'lns-zone', fill: 'none', stroke: 'transparent', 'stroke-width': 8, 'pointer-events': 'stroke' }, e.hits);
      names.add(zh, nameOf('zone', F.tone('lymph').text, { pad: 0 }));
    }
    // the crowd keeps out of the label's slot (its block sized by the reference lines, see geom);
    // the label as shown sits centred in that slot
    const lab = (o, to, fill) => {
      const anchor = o.anchor || 'start';
      const slot = F.measureLabel(P, { x: o.x, y: o.y, anchor, name: o.name, gloss: o.slot || o.gloss });
      const now = o.slot ? F.measureLabel(P, { x: o.x, y: o.y, anchor, name: o.name, gloss: o.gloss }) : slot;
      const dy = Math.round((slot.y0 + slot.y1 - now.y0 - now.y1) / 2);
      const lb = F.label(P, { x: o.x, y: o.y + dy, anchor, name: o.name, gloss: o.gloss, fill, to });
      e.keep.push(slot);
      return lb;
    };
    const ink = INK.type;
    e.labDC = lab(Lb.dc, [G.dc.x + G.dc.r * 0.42, G.dc.y + G.dc.r * 0.42], F.tone('dc').text);
    const H = G.hev;
    lab(Lb.hev, F.nearestClear([[H.x, H.y, Math.max(H.rx, H.ry) * 0.95]]), ink).grp.classList.add('lns-ctxlab');
    const side = (c, t, w) => (box) => {
      const [x, y, d] = c.at(t), n = (d - 90) * F.D2R;
      const s = Math.sign(((box.x0 + box.x1) / 2 - x) * Math.cos(n) + ((box.y0 + box.y1) / 2 - y) * Math.sin(n)) || 1;
      return F.polar(x, y, (w / 2 + 1) * s, d - 90);
    };
    lab(Lb.aff, side(e.affC, G.affTo, G.aff.w), ink).grp.classList.add('lns-ctxlab');
    lab(Lb.eff, side(e.effC, G.effTo, G.eff.w), ink).grp.classList.add('lns-ctxlab');
    // the followed cell's label and the match's share one slot (one shows at a time)
    e.labTrack = lab(Lb.track, null, ink);
    e.labMatch = null;
    e.labTrack.grp.style.display = 'none';
  }
  function keepText(e, node, m = 4) {
    try { const b = node.getBBox(); e.keep.push({ x0: b.x - m, x1: b.x + b.width + m, y0: b.y - m, y1: b.y + b.height + m }); } catch { /* not rendered */ }
  }

  // ---- the column: the count, the odds (the real ones large), and one dot per contact or the real odds
  function drawColumn(e) {
    const C = G.col, P = e.col, x = C.x;
    const rule = (y) => el('line', { x1: x, x2: x + C.w, y1: y, y2: y, stroke: INK.frame, 'stroke-width': 1 }, P);
    // the count: contacts made, a readout, with the rate the clock counts by; the match beside it
    F.caps(P, x, C.read, 'Contacts made', { fill: INK.type2 });
    e.cnt = F.text(P, x, C.read + 46, '0', 'fk-read fk-num', { fill: INK.type });
    F.lines(P, x + C.rate.x, C.read + C.rate.y, C.rate.lines, 'fk-gloss', { fill: INK.type2 });
    F.caps(P, x + C.mx, C.read, 'Match', { fill: INK.type2 });
    e.mtx = g(P);
    e.mtxX = x + C.mx; e.mtxY = C.read + 23;
    e.mtxChars = C.mChars;
    rule(C.rule1);
    // the real odds in large type, the demo's beside them (rule 18); the range and the comparison
    // are in their cards
    const y = C.rare, D = C.demo;
    const body = g(P, { class: 'lns-body' });
    F.caps(body, x, y, 'In your body', { fill: INK.type2 });
    F.text(body, x, y + 44, TXT.body, 'fk-read fk-num', { fill: INK.type });
    names.add(body, nameOf('body', INK.type, { pad: 0 }));
    const demo = g(P, { class: 'lns-demo' });
    F.caps(demo, x + D.cx, y + D.cy, 'In this demo', { fill: INK.type2 });
    e.demo = F.text(demo, x + D.vx, y + D.vy, TXT.demo(G.N), `${D.cls} fk-num`, { fill: INK.type });
    names.add(demo, nameOf('demo', INK.type, { pad: 0, gloss: () => NAMES.demo[1](G.N) }));
    if (C.rule2) rule(C.rule2);
    e.tallyCap = Infinity;
    if (!G.panel) return;
    e.keyG = g(P, { class: 'lns-key' });
    e.oddsG = g(P, { class: 'lns-oddsp' });
    drawTally(e, e.keyG, { x, y: C.slot + 10, w: C.w });
    drawOdds(e, e.oddsG, { x, y: C.slot + 12, w: C.w });
  }
  function drawTally(e, p, { x, y, w }) {
    const C = G.col;
    const tg = g(p, { class: 'lns-tally' });
    e.tallyCaps = F.caps(tg, x, y, TXT.tallyCaps, { fill: INK.type2 });
    e.tallyRight = F.text(tg, x + w, y, 'matches: 0', 'fk-gloss fk-num', { anchor: 'end', fill: INK.type });
    e.tallyNone = F.text(tg, x, y + 24, TXT.tallyNone, 'fk-gloss', { fill: INK.type3 });
    // a fixed capacity: the plan picks a match the tally can show, so it must not depend on placement
    const rows = C.rows;
    e.tallyCap = C.cols * rows;
    e.tally = F.tally(tg, { x, y: y + 12, groups: [{ n: e.tallyCap, role: 'empty' }], cols: C.cols, cell: C.cell, gap: C.gap, shape: 'dot' });
    e.tallyShown = -1; e.tallyMatch = -1;
    names.add(tg, nameOf('tally', INK.type, { pad: 0 }));
  }
  function setTally(n, matched) {
    if (!E?.tally) return;
    const cap = E.tallyCap, show = Math.min(cap, n);
    if (show !== E.tallyShown) {
      for (let i = 0; i < cap; i++) E.tally.mark(i).grp.style.display = i < show ? '' : 'none';
      E.tallyShown = show;
      E.tallyNone.style.display = show ? 'none' : '';
    }
    const mi = matched ? Math.min(cap, run.foundAfter) - 1 : -1;
    if (mi !== E.tallyMatch) {
      if (E.tallyMatch >= 0) E.tally.set(E.tallyMatch, 'empty');
      if (mi >= 0) E.tally.set(mi, 'ink');
      E.tallyMatch = mi;
    }
    const caps = matched ? TXT.tallyFound(run.foundAfter) : TXT.tallyCaps;
    if (E.tallyCaps.textContent !== caps) E.tallyCaps.textContent = caps;
    const right = `matches: ${matched ? 1 : 0}`;
    if (E.tallyRight.textContent !== right) E.tallyRight.textContent = right;
  }

  // ---- "Now the real odds": the 100,000 contacts shared by 1, 10 or 100 dendritic cells
  function drawOdds(e, p, { x, y, w }) {
    const T = TXT.odds, O = G.odds;
    F.text(p, x, y + 4, T.head, 'fk-head', { fill: INK.type });
    F.caps(p, x + w, y + 2, T.tag, { anchor: 'end', fill: INK.type3 });
    const yy = y + O.top;
    // the tiles, with their key: one dendritic cell's share deep, the rest pale
    const cell = O.cell, gap = O.gap, stepT = cell + gap, box = 10 * stepT - gap;
    F.caps(p, x, yy, T.tiles, { fill: INK.type2 });
    F.text(p, x, yy + 17, T.tile, 'fk-gloss', { fill: INK.type2 });
    const ty = yy + 28;
    const tg = g(p);
    e.tiles = F.tally(tg, { x, y: ty, groups: [{ n: 100, role: F.tone('dc', 'subject') }, { n: 0, role: F.tone('dc', 'faint') }], cols: 10, cell, gap, shape: 'tile' });
    names.add(tg, nameOf('tiles', F.tone('dc').text, { pad: 0 }));
    const gx = x + box + O.dcGap;
    e.oddsDC = g(p);
    e.oddsDCAt = { x: gx, y: ty };
    e.shareT = [F.text(p, gx, ty + box - 21, '', 'fk-name', { fill: F.tone('dc').text }), F.text(p, gx, ty + box - 4, '', 'fk-gloss', { fill: INK.type2 })];
    // the waits, as bars on one linear scale: the comparison the panel is for
    let bx = x, by = ty + box + O.barsGap, bw0 = w;
    if (!O.stack) { bx = x + 300; by = yy; bw0 = w - 300; }
    F.caps(p, bx, by, T.bars, { fill: INK.type2 });
    const lw = O.lw, tw = O.tw, bw = bw0 - lw - tw, bh = O.barH;
    e.bars = ODDS.map((r, i) => {
      const cy = by + 18 + bh / 2 + i * O.pitch;
      const n = F.text(p, bx + lw - 10, cy + 5, String(r.n), 'fk-name fk-num', { anchor: 'end', fill: INK.type3 });
      el('rect', { x: bx + lw, y: cy - bh / 2, width: bw, height: bh, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, p);
      const fill = el('rect', { x: bx + lw, y: cy - bh / 2, width: Math.max(2, (bw * r.h) / ODDS[0].h), height: bh, fill: F.mix(ROLE.ink.lit, INK.plate, 0.62) }, p);
      const t = F.text(p, bx + lw + bw + 10, cy + 5, r.time, 'fk-name', { fill: INK.type3 });
      return { n, fill, t };
    });
    e.tilesShare = null;
    paintOdds(false);
  }
  let oddsTw = null;
  function paintOdds(animate = true) {
    const share = 100 / dcs, k = ODDS.findIndex((r) => r.n === dcs);
    paintCard();
    if (!E?.tiles) return;
    E.bars.forEach((b, i) => {
      const on = i === k;
      b.n.style.fill = on ? INK.type : INK.type3;
      b.t.style.fill = on ? INK.type : INK.type3;
      b.fill.setAttribute('fill', on ? ROLE.ink.lit : F.mix(ROLE.ink.lit, INK.plate, 0.62));
    });
    const [n1, n2] = TXT.odds.share(dcs);
    E.shareT[0].textContent = n1; E.shareT[1].textContent = n2;
    // the dendritic cells themselves: one, or a small grid with the first one's share deep
    E.oddsDC.replaceChildren();
    const { x, y } = E.oddsDCAt, O = G.odds;
    if (dcs === 1) F.dendritic(E.oddsDC, { x: x + O.dc1 + 13, y: y + O.dc1 + 15, r: O.dc1, arms: 6, seed: 4, state: 'mature', emph: 'subject' });
    else {
      const [per, pitch, r] = dcs === 10 ? O.dc10 : O.dc100;
      for (let i = 0; i < dcs; i++) {
        const cx = x + r + 3 + (i % per) * pitch, cy = y + r + 3 + Math.floor(i / per) * pitch;
        if (dcs === 10) F.dendritic(E.oddsDC, { x: cx + 1, y: cy + 3, r, arms: 5, seed: 4 + (i % 3), state: 'mature', emph: i === 0 ? 'subject' : 'context' });
        else el('path', { d: F.shapeD('star', cx, cy, r), fill: i === 0 ? F.tone('dc').lit : F.tone('dc', 'context').lit, stroke: F.tone('dc', i === 0 ? 'subject' : 'context').line, 'stroke-width': 0.8 }, E.oddsDC);
      }
    }
    oddsTw?.kill();
    const from = { v: E.tilesShare ?? share };
    E.tilesShare = share;
    if (!animate || RM()) { E.tiles.set([share, 100 - share]); return; }
    oddsTw = gsap.to(from, { v: share, duration: 0.6, ease: F.EASE.move, onUpdate: () => E.tiles.set([Math.round(from.v), 100 - Math.round(from.v)]) });
  }

  // ---- the key, in the strip under the node (it gives way to the division band at the match)
  function drawLegend(e, p) {
    const S = G.strip, cmp = G.name === 'compact';
    const cw = (cmp ? E.L.w - 24 : S.w) / 3;
    const r = cmp ? 5.5 : 7;
    const y = S.y + (cmp ? 18 : 30);    // phones: high enough that a key entry's ring clears the column
    TXT.legend.forEach(([key, gl], i) => {
      const x0 = (cmp ? 12 : S.x + 12) + i * cw;
      const q = g(p, { class: `lns-keyent lns-key${i}` });
      if (i === 0) {
        F.tCell(q, { x: x0 + r, y: y - 5, r, kind: 'cd4', state: 'naive', emph: 'context' });
        F.tCell(q, { x: x0 + 3 * r + 2, y: y - 5, r, kind: 'cd8', state: 'naive', emph: 'context' });
      } else if (i === 1) {
        F.tCell(q, { x: x0 + 2 * r, y: y - 5, r: r * 0.8, kind: 'cd4', state: 'naive', emph: 'context' });
        pauseRing(q, { x: x0 + 2 * r, y: y - 5, r: r * 0.8 + 3.4 });
      } else {
        F.tCell(q, { x: x0 + 2 * r - 2, y: y - 5, r: r * 0.8, kind: 'cd8', state: 'naive', emph: 'subject' });
        F.recognition(q, { x: x0 + 2 * r - 2, y: y - 5, r: r * 0.8 + 3, line: 'cd8', ang: -30, chipR: 4.5, gap: 1.5 });
      }
      if (cmp) {
        F.text(q, x0, y + 20, NAMES[key][0], 'fk-name', { fill: INK.type });
        if (gl) F.lines(q, x0, y + 37, gl, 'fk-gloss', { fill: INK.type2 });
      } else {
        const tx = x0 + 4 * r + 14;
        F.text(q, tx, y, NAMES[key][0], 'fk-name', { fill: INK.type });
        if (gl) F.text(q, tx, y + 17, gl.join(' '), 'fk-gloss', { fill: INK.type2 });
      }
      names.add(q, nameOf(key, INK.type, { pad: 2 }));
    });
  }

  // ---- the contact window: the match's receptor fitting, beside any other's failing (molecular)
  function drawWindow(e, W) {
    const mg = F.magnifier(e.winG, { x: W.x, y: W.y, w: W.w, h: W.h });
    const I = mg.inner, s = W.s, cmp = G.name === 'compact';
    const top = cmp ? 26 : 30, bot = cmp ? 24 : 28;
    const th = F.SYN.th * s;
    const mid = W.y + top + (W.h - top - bot) / 2;
    const yTf = mid - (F.SYN.gap * s) / 2, yCf = mid + (F.SYN.gap * s) / 2;
    const yT = yTf - th / 2, yC = yCf + th / 2;
    el('rect', { x: W.x, y: W.y, width: W.w, height: yT - W.y, fill: F.tone('cd8').wash, class: 'fk-ground' }, I);
    el('rect', { x: W.x, y: yC, width: W.w, height: W.y + W.h - yC, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
    F.membrane(I, W.x, W.x + W.w, yT, th, F.membraneTone('cd8', 'subject'));
    F.membrane(I, W.x, W.x + W.w, yC, th, F.membraneTone('dc', 'subject'));
    const lw = W.w / 2;
    el('line', { x1: W.x + lw, x2: W.x + lw, y1: yTf, y2: yCf, stroke: INK.lead, 'stroke-width': 1 }, I);
    const kr = Math.max(4.2, 1.1 * s);
    const wl = g(e.winG, { class: 'lns-winlabs' });
    [0, 1].forEach((i) => {
      const fit = i === 0;
      const cx = W.x + (i + 0.5) * lw - 0.6 * s;
      const mw = g(I);
      const m = F.mhc1(mw, { x: cx, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
      names.add(mw, nameOf('mhc', ROLE.self.text, { pad: 4 }));
      const c8 = g(I);
      F.cd8(c8, { x: cx, y: yTf, s, dir: 1, beside: m, labels: false, emph: fit ? 'subject' : 'context' });
      names.add(c8, nameOf('cd8m', ROLE.ink.text, { pad: 4 }));
      const tw = g(I, { class: fit ? 'lns-tcr' : 'lns-tcrx' });
      const t = F.tcr(tw, { x: cx, y: yTf, s, dir: 1, labels: false, lift: fit ? 0 : 2.6 });
      names.add(tw, nameOf(fit ? 'tcr' : 'tcrX', ROLE.ink.text, { pad: 4 }));
      // clone keys (rule 13): the receptor's beside its tip, the peptide's beside the peptide
      const kx = cx + 6.7 * s;
      const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
      F.cloneKey(t.outer, { x: kx, y: t.at.tip[1] - 1.2 * s, r: kr, shape: fit ? 'triangle' : 'square', role: 'gold' });
      F.cloneKey(I, { x: kx, y: pk[1] + 0.3 * s, r: kr, shape: 'triangle', role: 'hot' });
      if (fit) F.recognition(I, { x: pk[0], y: pk[1] - 0.7 * s, r: 3.3 * s, line: 'cd8', ang: -150, chipR: Math.max(6, 0.95 * s) });
      else F.chip(I, { x: pk[0] - 5.4 * s, y: (yTf + yCf) / 2 - 0.4 * s, r: Math.max(6, 0.95 * s), sign: 1, state: 'off' });
      // the channel's title (on the T cell's side) and its verdict (on the dendritic cell's side)
      const tx = W.x + i * lw + 10;
      F.caps(wl, tx, W.y + (cmp ? 17 : 20), TXT.win[i][0], { fill: fit ? F.tone('cd8').text : INK.type2 });
      F.text(wl, tx, W.y + W.h - (cmp ? 7 : 9), TXT.win[i][1], 'fk-gloss', { fill: fit ? INK.type : INK.type2 });
    });
    return mg;
  }

  // ---- the band: the match, a day or two later, dividing (in the strip, in place of the key)
  function drawBand(e) {
    const S = G.strip, p = e.bandG, cmp = G.name === 'compact';
    const x0 = cmp ? 12 : S.x + 12;
    const k = cmp ? 0.66 : 0.92;
    const yc = S.y + 42;
    F.caps(p, x0, S.y + (cmp ? 14 : 16), TXT.later, { fill: F.tone('cd8').text });
    e.bandParts = [];
    const part = () => { const q = g(p); e.bandParts.push(q); return q; };
    let cx = x0 + 10 * k;
    F.tCell(part(), { x: cx, y: yc, r: 9.5 * k, kind: 'cd8', state: 'naive', emph: 'subject' });
    const s0 = cx + 13 * k + 4, s1 = s0 + (cmp ? 66 : 104);
    const sk = part();
    skipMark(sk, { x0: s0, x1: s1, y: yc });
    F.text(sk, (s0 + s1) / 2, cmp ? yc - 9 : yc + 22, TXT.skip, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    cx = s1 + 20 * k;
    const c2 = part();
    F.tCell(c2, { x: cx, y: yc, r: 14 * k, kind: 'cd8', state: 'dividing', ang: -20, emph: 'subject' });
    F.text(c2, cx, yc + (cmp ? 23 : 28), '2', 'fk-name', { anchor: 'middle' });
    F.arrow(part(), [[cx + 19 * k, yc], [cx + 36 * k, yc]]);
    cx += 58 * k;
    const c4 = part();
    [[-8, -8], [9, -9], [-9, 9], [8, 8]].forEach(([dx, dy], i) => F.tCell(c4, { x: cx + dx * k, y: yc + dy * k, r: 7.6 * k, kind: 'cd8', state: 'activated', granules: false, polarity: -60 + i * 90, emph: 'subject' }));
    F.text(c4, cx, yc + (cmp ? 23 : 28), '4', 'fk-name', { anchor: 'middle' });
    F.arrow(part(), [[cx + 19 * k, yc], [cx + 36 * k, yc]]);
    cx += 68 * k;
    const c8 = part();
    c8.classList.add('lns-copy');
    [[-22, -8], [-6, -11], [10, -9], [25, -6], [-20, 9], [-4, 7], [12, 10], [27, 10]].forEach(([dx, dy], i) => F.tCell(c8, { x: cx + dx * k, y: yc + dy * k, r: 7 * k, kind: 'cd8', state: 'activated', granules: false, polarity: -90 + i * 47, emph: 'subject' }));
    F.text(c8, cx, yc + (cmp ? 23 : 28), '8', 'fk-name', { anchor: 'middle' });
    names.add(c8, nameOf('copy', F.tone('cd8').text, { pad: 0 }));
    const t8 = part();
    const tx = cx + 44 * k;
    if (cmp) { F.text(t8, tx, yc - 6, '8 shown;', 'fk-gloss', { fill: INK.type }); F.lines(t8, tx, yc + 10, ['real: thousands', 'within days'], 'fk-gloss', { fill: INK.type2 }); }
    else F.text(t8, tx, yc + 5, TXT.eight.join(' '), 'fk-name', { fill: INK.type });
  }

  // ================================================================ per-frame: the crowd, the dendritic cell, the marks
  function resetMarks() {
    if (!E) return;
    E.trackArt?.replaceChildren(); E.trackHit?.setAttribute('d', ''); if (E.trackHit) E.trackHit.style.display = 'none';
    E.trailG.replaceChildren(); E.matchG.replaceChildren(); E.conn.replaceChildren(); E.winG.replaceChildren(); E.bandG.replaceChildren();
    F.setAlpha([E.conn, E.winG, E.bandG, E.legendG], 1);
    E.trackShown = 0; E.matchCell = null; E.trailPath = null;
    for (const n of E.root.querySelectorAll('[data-lns-hid]')) { n.style.display = ''; n.removeAttribute('data-lns-hid'); }
    eCrowd = 1;
    if (E.labTrack) E.labTrack.grp.style.display = 'none';
    E.labMatch = null;
  }
  // the crowd steps back to faint while the match is the subject (shown, then held)
  const crowdTarget = () => (run.found ? 0.12 : run.revealed ? 0.2 : 1);
  function syncAgents(dt) {
    const r = run;
    // the crowd steps back while the match is the subject; the followed cell is the subject on its walk
    const want = crowdTarget();
    let moving = false;
    if (dt == null || RM()) eCrowd = want;
    else if (Math.abs(want - eCrowd) > 0.005) { eCrowd += (want - eCrowd) * (1 - Math.exp(-dt * 4)); moving = true; } else eCrowd = want;
    // before the run first moves the followed cell is not out yet (its walk starts 300 steps in at the
    // earliest), so the plan is not needed to know it
    const fol = r.step === 0 && !r.planner.done ? null : r.follow, fi = fol?.i ?? -1;
    const folOn = fol && !r.revealed && !r.found && r.step >= fol.steps[0] - TRACK_EVERY && r.step <= fol.steps[fol.steps.length - 1] + 40;
    for (let i = 0; i < r.agents.length; i++) {
      const a = r.agents[i];
      let al = Math.min(1, (r.t - a.born) / FADE_IN);
      if (a.st === 4) al = Math.min(al, (Math.hypot(a.x - G.exit[0], a.y - G.exit[1]) - EXIT_R) / 34);
      a.alpha = clamp(al, 0, 1);
      a.hidden = ((r.found || r.revealed) && i === r.M) || a.alpha <= 0.02;
      a.e = i === fi && folOn ? 2 : eCrowd;
    }
    for (const q of r.ringPool) {
      if (q.hidden) continue;
      if (q.cell && q.cell.st === 1) { q.alpha = Math.max(0.4, eCrowd); continue; }
      q.cell = null;
      if (dt == null) { q.hidden = true; continue; }
      q.life -= dt;
      q.alpha = clamp(q.life / 0.45, 0, 1) * Math.max(0.4, eCrowd);
      if (q.life <= 0) q.hidden = true; else moving = true;
    }
    return moving;
  }
  function syncAll(force = false) {
    if (!run || !E) return;
    // context names give way while the match is fast-forwarded; once it is found (and in every still) they stay
    E.root.classList.toggle('lns-quiet', run.revealed && !run.found && !run.still);
    placeDC(RM() || run.still ? 1 : smooth(run.t / SETTLE));
    E.labDC.retarget(dcTarget());
    syncAgents(null);
    updateTrack();
    updateMatch();
    updateReadouts(force);
  }

  // ---- the followed cell's positions, drawn as they happen (a record of its walk)
  function updateTrack() {
    const fol = run.step === 0 && !run.planner.done ? null : run.follow;   // (syncAgents)
    if (!E.trackHit) {
      E.trackHit = el('path', { d: '', fill: 'none', stroke: 'transparent', 'stroke-width': 14, 'pointer-events': 'stroke' }, E.trackG);
      names.add(E.trackHit, nameOf('track', INK.type, { pad: 0 }));
      E.trackHit.style.display = 'none';
      E.trackArt = g(E.trackG);
    }
    if (!fol || run.revealed || run.found) {
      if (E.trackShown) { E.trackArt.replaceChildren(); E.trackHit.setAttribute('d', ''); E.trackHit.style.display = 'none'; E.trackShown = 0; names.sync(); }
      E.labTrack.grp.style.display = 'none';
      return;
    }
    let n = 0;
    while (n < fol.steps.length && run.step >= fol.steps[n]) n++;
    if (n === E.trackShown) return;
    E.trackShown = n;
    E.trackArt.replaceChildren();
    if (!n) { E.labTrack.grp.style.display = 'none'; E.trackHit.setAttribute('d', ''); E.trackHit.style.display = 'none'; names.sync(); return; }
    const pts = fol.pts.slice(0, n);
    const ink = F.tone(run.agents[fol.i].kind).line;
    if (pts.length > 1) el('path', { d: F.polyD(pts), fill: 'none', stroke: ink, 'stroke-width': 1, opacity: 0.6 }, E.trackArt);
    // one dot per equal time step; the pause is one place, ringed
    pts.forEach(([x, y], k) => { if (k !== fol.contactK) el('circle', { cx: F.fx(x), cy: F.fx(y), r: 2.6, fill: ink }, E.trackArt); });
    if (n > fol.contactK) pauseRing(E.trackArt, { x: fol.pts[fol.contactK][0], y: fol.pts[fol.contactK][1], r: G.tr + 3.4 });
    E.trackHit.setAttribute('d', F.polyD(pts));
    E.trackHit.style.display = '';
    E.labTrack.grp.style.display = '';
    E.labTrack.retarget(nearestPt(E.labTrack.box, pts));
    names.sync();
  }
  function nearestPt(box, pts) {
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    let best = pts[0], bd = Infinity;
    for (const p of pts) { const d = Math.hypot(p[0] - cx, p[1] - cy); if (d < bd) { bd = d; best = p; } }
    return best;
  }

  // ---- the match: shown while revealed (its path so far), held once found
  function updateMatch() {
    const r = run;
    if (!r.revealed || r.found) {
      if (!r.found && E.matchCell) { E.matchG.replaceChildren(); E.trailG.replaceChildren(); E.matchCell = null; E.trailPath = null; names.sync(); }
      return;
    }
    const a = r.agents[r.M];
    if (!E.matchCell) {
      // its label: in the slot nearest the match now (a slot on the plate, or one the crowd keeps out of)
      const Lm = G.lab.match;
      const avoid = [E.labDC.box, E.capsBox].filter(Boolean);
      const crossesDC = (p) => { for (let k = 1; k < 20; k++) { const u = k / 20, x = p.x + (a.x - p.x) * u, y = p.y + (a.y - p.y) * u; if (avoid.some((db) => x > db.x0 - 4 && x < db.x1 + 4 && y > db.y0 - 4 && y < db.y1 + 4)) return true; } return false; };
      const slot = G.matchSlots.slice().sort((p, q) => (crossesDC(p) - crossesDC(q)) || Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
      E.labMatch = F.label(g(E.matchG, { class: 'lns-winlabs' }), { x: slot.x, y: slot.y, anchor: slot.anchor || 'start', name: Lm.name, gloss: Lm.gloss, fill: F.tone('cd8').text });
      E.matchCell = g(E.matchG);
      F.tCell(E.matchCell, { x: 0, y: 0, r: G.mr, kind: 'cd8', state: 'naive', emph: 'subject' });
      names.add(E.matchCell, nameOf('match', F.tone('cd8').text));
      E.trailPath = el('path', { d: '', fill: 'none', stroke: INK.lead, 'stroke-width': 1.4, 'stroke-dasharray': '1.5 4', 'stroke-linecap': 'round' }, E.trailG);
      E.trailHit = el('path', { d: '', fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, E.trailG);
      names.add(E.trailHit, nameOf('trail', INK.type, { pad: 0 }));
      names.sync();
    }
    E.matchCell.setAttribute('transform', `translate(${F.fx(a.x)} ${F.fx(a.y)})`);
    const d = F.polyD([...r.trail, [a.x, a.y]]);
    E.trailPath.setAttribute('d', d);
    E.trailHit.setAttribute('d', d);
    E.labMatch.retarget(rimToward(a, E.labMatch.box, G.mr + 2));
  }
  function rimToward(a, box, rr) {
    const cx = clamp(a.x, box.x0, box.x1), cy = clamp(a.y, box.y0, box.y1);
    const d = Math.hypot(cx - a.x, cy - a.y) || 1;
    return [a.x + ((cx - a.x) / d) * rr, a.y + ((cy - a.y) / d) * rr];
  }

  function onMatch(a) {
    const r = run;
    r.found = true;
    r.contacts++;
    r.foundAfter = r.contacts;
    if (ffwd) { speed = ffwd.prev; ffwd = null; }
    a.st = 3;
    // seat it against the outline: the recognition ring and "+" at the contact
    let px = a.x, py = a.y;
    const dx = G.dc.x - a.x, dy = G.dc.y - a.y, dd = Math.hypot(dx, dy) || 1;
    for (let k = 0; k < 80; k++) { if (at(E.body, px, py)) break; px += dx / dd; py += dy / dd; }
    const ux = a.x - px, uy = a.y - py, ud = Math.hypot(ux, uy) || 1;
    r.held = { x: px + (ux / ud) * (G.mr + 1), y: py + (uy / ud) * (G.mr + 1), cx: px, cy: py, ang: Math.atan2(uy, ux) / F.D2R };
    E.root.classList.remove('lns-quiet');
    drawHeld();
    setPhase(2);
    ctx.announce(`Match found after ${fmtN(r.foundAfter)} contacts. Its receptor fits, so it stays for about half a day; on the second day it starts dividing: 8 shown, in reality thousands within days.`);
    openOdds(false);
    updateReadouts(true);
  }
  function drawHeld() {
    const r = run, h = r.held;
    E.matchG.replaceChildren(); E.trailG.replaceChildren(); E.matchCell = null; E.trailPath = null; E.labMatch = null;
    const quiet = RM() || r.still;
    const tl = gsap.timeline({ paused: true });
    const cell = g(E.matchG);
    F.tCell(cell, { x: h.x, y: h.y, r: G.mr, kind: 'cd8', state: 'naive', emph: 'subject' });
    names.add(cell, nameOf('held', F.tone('cd8').text));
    const rec = F.recognition(E.matchG, { x: h.cx, y: h.cy, r: G.mr * 0.9, line: 'cd8', ang: h.ang - 90, chipR: Math.max(5.5, G.mr * 0.7), gap: 2 });
    tl.fromTo(rec.grp, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: F.EASE.fade }, 0.1);
    // the contact window, joined to the contact (from the recognition ring: the lead ring is a brief contact's)
    const W = G.win;
    const srcR = G.mr * 0.9 + 1;
    for (const c of winCorners(W, h)) {
      const d = Math.hypot(c[0] - h.cx, c[1] - h.cy) || 1;
      el('line', { x1: h.cx + ((c[0] - h.cx) / d) * srcR, y1: h.cy + ((c[1] - h.cy) / d) * srcR, x2: c[0], y2: c[1], stroke: INK.lead, 'stroke-width': 1, opacity: 0.75 }, E.conn);
    }
    drawWindow(E, W);
    hideUnder(W);
    tl.fromTo([E.conn, E.winG], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: F.EASE.fade }, 0.5);
    // the strip: a day or two later, it divides (the key gives way)
    drawBand(E);
    tl.to(E.legendG, { autoAlpha: 0, duration: 0.3, ease: F.EASE.fade }, 0.9);
    tl.fromTo(E.bandG, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: F.EASE.fade }, 1.15);
    E.bandParts.forEach((q, i) => tl.fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: F.EASE.fade }, 1.3 + i * 0.32));
    r.matchTl = tl;
    if (quiet || !ctx.visible || document.hidden) tl.progress(1); else { tl.eventCallback('onComplete', () => names.sync()); tl.play(); }
    names.sync();
  }
  /** the two window corners the connectors run to: those of the side that faces the contact */
  function winCorners(W, h) {
    const cx = W.x + W.w / 2, cy = W.y + W.h / 2;
    const dx = (h.cx - cx) / (W.w / 2), dy = (h.cy - cy) / (W.h / 2);
    if (Math.abs(dx) > Math.abs(dy)) { const x = dx < 0 ? W.x : W.x + W.w; return [[x, W.y], [x, W.y + W.h]]; }
    const y = dy < 0 ? W.y : W.y + W.h;
    return [[W.x, y], [W.x + W.w, y]];
  }
  /** labels the window covers step aside while it shows */
  function hideUnder(W) {
    const B = { x0: W.x - 4, x1: W.x + W.w + 4, y0: W.y - 4, y1: W.y + W.h + 4 };
    for (const lb of E.labs.querySelectorAll(':scope > .fk-label, :scope > .fk-caps')) {
      let b; try { b = lb.getBBox(); } catch { continue; }
      if (boxHit(B, { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height })) { lb.style.display = 'none'; lb.setAttribute('data-lns-hid', ''); }
    }
  }

  // ================================================================ readouts
  let lastC = -1, lastM = '';
  function matchText() {
    const r = run;
    if (r.found) return TXT.match.found(r.foundAfter);
    if (r.revealed) return !playing ? TXT.match.paused : ffwd ? TXT.match.ffwd : TXT.match.search;
    return TXT.match.none;
  }
  function updateReadouts(force = false) {
    if (!run || !E) return;
    const r = run;
    if (force || r.contacts !== lastC) {
      lastC = r.contacts;
      E.cnt.textContent = fmtN(r.contacts);
      E.clock.set(simClock(r.contacts));
      setTally(r.found ? r.foundAfter : r.contacts, r.found);
    }
    const mt = `${matchText()}|${r.still}|${G.name}`;
    if (force || mt !== lastM) {
      lastM = mt;
      E.mtx.replaceChildren();
      const ls = F.wrap(matchText(), E.mtxChars);
      F.lines(E.mtx, E.mtxX, E.mtxY, ls, 'fk-name', { lh: 18, fill: r.found ? F.tone('cd8').text : INK.type });
      if (r.still) F.text(E.mtx, E.mtxX, E.mtxY + ls.length * 18, TXT.still, 'fk-gloss', { fill: INK.type2 });
      if (findBtn) findBtn.el.disabled = r.found || r.revealed;
    }
  }

  // ================================================================ the real odds (open on reveal or match)
  function openOdds(say = true) {
    oddsOpen = true; oddsSeen = true;
    applyOddsView(!RM() && !run?.still);
    if (say) ctx.announce(`Now the real odds. ${TXT.odds.readout(ODDS.find((q) => q.n === dcs).time)}.`);
    names.sync();
  }
  function closeOdds() {
    oddsOpen = false;
    applyOddsView();
    names.sync();
  }
  /** the panel in the stage (wide layouts) or the card under it (phones), and their controls */
  function applyOddsView(fade = false) {
    if (!E) return;
    if (G.panel) {
      E.oddsG.style.display = oddsOpen ? '' : 'none';
      E.keyG.style.display = oddsOpen ? 'none' : '';
      if (oddsOpen && fade) gsap.fromTo(E.oddsG, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: F.EASE.fade });
      else F.setAlpha(E.oddsG, 1);
      if (card?.isOpen) { card.hide(); cardParts = null; }
    } else if (card) {
      if (oddsOpen && !card.isOpen) showCard();
      else if (!oddsOpen && card.isOpen) { card.hide(); cardParts = null; }
    }
    if (oddsCtl) {
      oddsCtl.hidden = !oddsSeen;
      seg.el.classList.toggle('lns-hide', !oddsOpen || !G.panel);
      closeBtn.el.classList.toggle('lns-hide', !oddsOpen || !G.panel);
      reopenBtn.el.classList.toggle('lns-hide', oddsOpen);
    }
  }
  function showCard() {
    const T = TXT.odds;
    const wrap = ctx.h('div', { class: 'lns-card' });
    wrap.style.setProperty('--lns-dc', ctx.colors.dc);
    // what the calculation is; its assumptions and closing remark are in step 3 of the caption
    wrap.append(ctx.h('span', { class: 'lns-tag', text: T.tag }), ctx.h('p', { text: T.what }));
    cardSeg = ctx.ui.segmented({
      label: T.seg, parent: null, value: String(dcs),
      options: ODDS.map((q) => ({ value: String(q.n), label: String(q.n) })),
      onChange: (v) => setDCs(Number(v)),
    });
    wrap.append(cardSeg.el);
    const readout = ctx.h('p', { class: 'lns-readout', 'aria-live': 'polite' });
    const tiles = ctx.h('div', { class: 'lns-tiles', 'aria-hidden': 'true' });
    for (let i = 0; i < 100; i++) tiles.append(ctx.h('i', {}));
    const share = ctx.h('p', {});
    const rows = ctx.h('div', { class: 'lns-rows', 'aria-hidden': 'true' });
    const rowEls = ODDS.map((r) => {
      const row = ctx.h('div', { class: 'lns-row' }, ctx.h('span', { text: String(r.n) }), ctx.h('div', { class: 'track' }, ctx.h('div', { class: 'fill', style: `width:${Math.max(0.6, (r.h / ODDS[0].h) * 100).toFixed(2)}%` })), ctx.h('span', { text: r.time }));
      rows.append(row);
      return row;
    });
    wrap.append(readout, ctx.h('p', { class: 'lns-foot', text: `${T.tiles} (${T.tile})` }), tiles, share, rows);
    cardParts = { readout, tiles: [...tiles.children], share, rowEls };
    card.show({ kicker: T.head, title: T.title, body: wrap });
    paintCard();
  }
  function paintCard() {
    if (!cardParts) return;
    const r = ODDS.find((q) => q.n === dcs), share = 100 / dcs;
    cardParts.readout.textContent = TXT.odds.readout(r.time);
    cardParts.tiles.forEach((t, i) => t.classList.toggle('on', i < share));
    cardParts.share.textContent = TXT.odds.shareLine(dcs);
    cardParts.rowEls.forEach((el2, i) => el2.classList.toggle('is-on', ODDS[i].n === dcs));
  }
  function setDCs(v) {
    dcs = v;
    seg?.set(String(v));
    cardSeg?.set(String(v));
    paintOdds(true);
    ctx.announce(TXT.odds.readout(ODDS.find((q) => q.n === dcs).time));
  }

  // ================================================================ the loop
  function onFrame(dt) {
    if (!run || !E) return false;
    if (dt === null) { syncAll(true); return false; }
    if (playing && !run.still) run.tick(dt * speed);
    const moving = syncAgents(dt);
    if (!run.dcSettled) {   // until the arrival has been drawn at its end pose (a long frame can skip past SETTLE)
      placeDC(smooth(run.t / SETTLE)); E.labDC.retarget(dcTarget());
      if (run.t >= SETTLE) run.dcSettled = true;
    }
    updateTrack();
    updateMatch();
    updateReadouts();
    if (phase === 0 && run.t > SETTLE + 6) setPhase(1);
    return (playing && !run.still) || moving;
  }

  // ---- reduced motion: run this crowd to its match, then show that moment
  function computeStill() {
    const r = run;
    r.still = true;
    let guard = 0;
    while (!r.found && guard++ < 60 * 120) stepAll(DT);
    for (const q of r.ringPool) q.hidden = true;
    syncAll(true);
  }

  // ================================================================ stage and controls
  card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: true });
  card.el.addEventListener('click', (e) => { if (e.target.closest('.info-card__close')) { oddsOpen = false; cardParts = null; applyOddsView(); } });

  await F.focusStage(ctx, {
    layouts: LAYOUTS, names, draw,
    onLayout: () => { names.hide(); cr?.draw(); if (playing && !RM()) cr?.wake(); names.sync(); },
  });

  if (!RM()) {
    playBtn = ctx.ui.playPause({
      playing: false,
      onChange: (on) => {
        playing = on;
        if (on) cr.wake();
        updateReadouts(true);
        ctx.announce(on ? 'Simulation running' : 'Simulation paused');
      },
    });
    playBtn.el.classList.add('btn--primary');
  }
  const speedBox = ctx.h('details', { class: 'lns-speed' }, ctx.h('summary', { text: 'Speed' }));
  const slider = ctx.ui.slider({
    label: 'Speed', min: 1, max: 20, step: 1, value: 1, parent: null,
    format: (v) => `${v}×`, describe: (v) => `${v} times`,
    onInput: (v) => { if (ffwd) ffwd.prev = v; else speed = v; },
  });
  if (!RM()) ctx.controls.append(slider.el);
  findBtn = ctx.ui.button({
    label: 'Find the match', icon: 'spark', variant: 'ghost',
    onClick: () => {
      if (!run || run.found || run.revealed) return;
      run.revealed = true;
      E.root.classList.add('lns-quiet');
      // fast-forward the same random walk (no homing) until the match touches, then back to the reader's speed
      ffwd = { prev: speed }; speed = FFWD;
      if (!playing) { playing = true; playBtn?.set(true); }
      setPhase(2);
      openOdds(false);
      updateMatch();
      updateReadouts(true);
      cr.wake();
      names.sync();
      ctx.announce('The matching T cell is now highlighted and labeled “the match”. Fast-forwarding until it meets the dendritic cell.');
    },
  });
  ctx.ui.button({
    label: 'Reset', icon: 'reset', variant: 'ghost',
    onClick: () => {
      if (ffwd) { speed = ffwd.prev; ffwd = null; }
      names.hide();
      newRun(runSeed + 1, SETTLE);      // a new crowd and match; the dendritic cell stays settled
      setPhase(1);
      if (RM()) computeStill();
      else { syncAll(true); if (oddsOpen) closeOdds(); }
      cr.draw();
      if (playing) cr.wake();
      names.sync();
      ctx.announce('New crowd. The match is somewhere else now.');
    },
  });
  oddsCtl = ctx.h('div', { class: 'lns-oddsctl', hidden: true });
  ctx.controls.append(oddsCtl);
  seg = ctx.ui.segmented({
    label: TXT.odds.seg, parent: oddsCtl, value: '1',
    options: ODDS.map((q) => ({ value: String(q.n), label: String(q.n) })),
    onChange: (v) => setDCs(Number(v)),
  });
  closeBtn = ctx.ui.button({ label: 'Close details', icon: 'close', variant: 'ghost', parent: oddsCtl, onClick: () => closeOdds() });
  reopenBtn = ctx.ui.button({ label: 'Now the real odds', icon: 'arrowRight', variant: 'ghost', parent: oddsCtl, onClick: () => openOdds(true) });
  function placeSlider(compact) {
    if (RM()) return;
    if (compact) { speedBox.append(slider.el); if (!speedBox.isConnected) findBtn.el.before(speedBox); }
    else { findBtn.el.before(slider.el); speedBox.remove(); }
  }
  placeSlider(ctx.compact);
  ctx.onResize(({ compact }) => { placeSlider(compact); applyOddsView(); });

  // ---------------------------------------------------------------- start
  setPhase(RM() ? 2 : 0, false);
  if (RM()) openOdds(false); else applyOddsView();
  updateReadouts(true);
  cr.draw();
  names.sync();
  if (/[?&]lns-debug/.test(location.search)) fig.__lns = { get run() { return run; }, get cr() { return cr; }, get E() { return E; }, names, check: () => checkPlacement() };

  /** dev: text boxes that touch drawn things the audit cannot see (the node's rim, follicles, vessels,
   *  the venule, the dendritic cell, crowd cells) */
  function checkPlacement() {
    const out = [];
    const shown = (t) => { for (let n = t; n && n !== E.root; n = n.parentNode) if (getComputedStyle(n).display === 'none' || getComputedStyle(n).visibility === 'hidden') return false; return true; };
    const texts = [...E.root.querySelectorAll('text')].filter((t) => t.getBBox().width && shown(t));
    const nearPts = (b, pts, d) => pts.some(([x, y]) => x > b.x0 - d && x < b.x1 + d && y > b.y0 - d && y < b.y1 + d);
    for (const t of texts) {
      if (t.closest('.fk-magnifier, .lns-col, .lns-strip, .fk-card, .lns-win')) continue;
      const bb = t.getBBox(), b = { x0: bb.x, x1: bb.x + bb.width, y0: bb.y, y1: bb.y + bb.height }, s = t.textContent.slice(0, 24);
      if (G.node.kind === 'bean' && nearPts(b, E.nodePoly, 3)) out.push(`${s}: node rim`);
      for (const f of E.follicles) if (Math.hypot(clamp(f.x, b.x0, b.x1) - f.x, clamp(f.y, b.y0, b.y1) - f.y) < f.r + 2) out.push(`${s}: follicle`);
      for (const [c, w] of [[E.affC, G.aff.w], [E.effC, G.eff.w]]) if (nearPts(b, c.pts, w / 2 + 2)) out.push(`${s}: vessel`);
      if (Math.hypot(clamp(G.hev.x, b.x0, b.x1) - G.hev.x, clamp(G.hev.y, b.y0, b.y1) - G.hev.y) < G.hev.rx + 2) out.push(`${s}: venule`);
      if (nearPts(b, E.dcPoly, 3)) out.push(`${s}: dendritic cell`);
      for (const a of run.list) if (!a.hidden && a.alpha > 0.1 && Math.hypot(clamp(a.x, b.x0, b.x1) - a.x, clamp(a.y, b.y0, b.y1) - a.y) < G.tr + 1) { out.push(`${s}: crowd cell`); break; }
    }
    return out;
  }

  return {
    destroy() { playing = false; run?.matchTl?.kill(); cr?.destroy(); names.hide(); },
  };
}
