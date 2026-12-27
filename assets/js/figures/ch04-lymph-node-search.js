// ch04-lymph-node-search · Figure 4.4 "Finding the matching T cell", on the Focus kit (assets/js/focus/).
//
// A seeded simulation of the search in one lymph node: naive T cells enter from the blood through a
// high endothelial venule inside the T-cell zone, walk at random (shared/agents.js walk, fixed steps)
// and, after a dwell, leave with the lymph by the efferent lymphatic at the hilum; a mature dendritic
// cell that came in by an afferent lymphatic sits among them. Nothing homes: a T cell that touches the
// dendritic cell pauses (a brief-contact ring) and leaves at the speed it came. One T cell's path is
// drawn as its positions at equal time steps around such a contact, open dots coming in and filled ones
// going out, as far apart on both sides. Exactly one killer T cell is the match, unmarked until it
// touches; then it docks in the nearest notch between the dendritic cell's processes, its receptor
// closed on the peptide's knob (recognition ring and "+"), with the walk that brought it there drawn
// behind it. A contact window shows that contact close, at molecular scale and in the hand of ch04-mhc1-pathway:
// the head of the receptor, its six loops closed round the two residues that stand up from the peptide in the groove,
// and beside it another killer's receptor over the same peptide, its six loops in another pattern, one of them
// stopped by a raised residue; and a strip under the node shows the match dividing after a marked skip
// of a day or two. A column leads with three numbers: the contacts made (with the rate the clock counts
// by), the real odds in large type with the demo's beside them (rule 18), and either one dot per contact
// or "Now the real odds": the same 100,000 contacts shared by 1, 10 or 100 dendritic cells, the waits as
// bars on one scale (on phones that panel is a card under the stage). Labels carry names and a few
// working words; the longer glosses live in name cards, and the odds' assumptions and closing remark in
// the caption. The follicles' B cells are always faint, and once the match is found the T cells step back
// to faint too, so the match leads; while it is being fast-forwarded the node's context names give way.
// The crowd is the kit's canvas crowd(), kept out of every label's slot (the audit cannot see it).
//
// The model: the match is chosen by running the seeded crowd ahead (a killer that first touches
// 22–40 sim s in and has not left before, on the side the contact window is on, so that the window's
// lines run clear of the dendritic cell; from 14 s if the crowd has none). The clock is calibrated by
// contacts (3,000 contacts = 1 hour for one dendritic cell, the assumption the odds use; named on tap:
// walking and pauses run much faster than it). T cells walk in the T-cell zone and the medulla by the
// hilum, and keep out of every label's box. What is drawn is the walk's positions nudged apart (spread),
// so that no two cells lie over one another; the walk itself never reads the nudge. Nothing starts on its
// own: Play runs the arrival and then the search; Find the match fast-forwards the same unbiased walk;
// Reset draws a new crowd. Reduced motion shows a still computed by running this crowd to the moment of
// its match, so its count and clock are real. Captions are the draft's (content/drafts/04-presentation.md),
// shown as the run reaches each phase.
//
// The node is the kit's bean at every width; on tablets and phones it runs off both sides of the plate, so that only
// its capsule's upper and lower edges show, the afferent lymphatic opening through the one and the efferent leaving
// through the other. Drawn here in the kit's grammar: pauseRing (a brief contact), skipMark (skipped time), the fibre
// network of the T-cell zone and its outline, the swelling of the afferent lymphatic in which the dendritic cell
// waits, the odds bars, and the crowd's keep-out masks.
import * as F from '../focus/index.js';
import { rng, fixedStep, walk } from './shared/agents.js';

const ID = 'ch04-lymph-node-search';
const { INK, ROLE, g, el } = F;
const TAU = Math.PI * 2;
const KEY = 'finger';     // the match's clone key at cell scale (rule 13): the hollow in its receptors' tips, and its peptide's knob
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
const OUT = { n: 16, v: 13, gap: 22 };   // T cells on their way down the efferent lymphatic: at most n, px a sim s, px apart
const ODDS = [
  { n: 1, time: 'about 33 hours', h: REAL / PER_HOUR },
  { n: 10, time: 'about 3 hours', h: REAL / PER_HOUR / 10 },
  { n: 100, time: 'about 20 minutes', h: REAL / PER_HOUR / 100 },
];

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 800 }, tablet: { w: 600, h: 1090 }, compact: { w: 328, h: 758 } };

// lab: the scene's labels, whose boxes the crowd keeps out of. win: the contact window, at k px per ångström: head and
// foot, the heights of its two strips of words; lanes, the two receptors' x; low, how far up class I (ångströms from the
// membrane's side) the view begins; tie, where its lines meet it at first, from the contact's x (default its corners).
// key, band: the strip's two contents.
// node: a bean, whole, or 'cut' off by the plate's two sides; core, its T-cell zone's share of it. aff: the afferent
// lymphatic: its valve and its arrow of flow (t along it; arrow, half its length), and where it swells (from, to; out,
// px to each side), as a lymphatic does beyond a valve: there (at) the dendritic cell waits, drawn out along the flow
// (long: its size that way, of its settled one). lab.dc.wait: its name's place while it waits. zone.ring: where on the T-cell
// zone's outline (screen deg) its card stands. stop: the crowd cell shown nearest here takes the keyboard.
function geom(name) {
  if (name === 'desktop') {
    return {
      name, N: 400, tr: 6.4, speed: 34, mr: 14, panel: true,
      node: { kind: 'bean', cx: 392, cy: 364, rx: 346, ry: 304, core: [0.876, 0.866], hilum: 22, follicles: [-114, -76, -40, 171, 136, 101, 67], fr: 0.15 },
      dc: { x: 346, y: 392, r: 44, arms: 6, seed: 18 },
      hev: { x: 298, y: 516, rx: 30, ry: 24 },
      aff: { pts: [[60, -30], [88, 34], [114, 94], [148, 154]], w: 26, valve: 0.17, flow: 0.375, arrow: 8, from: 0.35, to: 0.97, out: 19, at: 0.655, long: 0.5 },
      eff: { pts: [[652, 454], [692, 494], [714, 570], [722, 680], [724, 830]], w: 30, valves: [0.3, 0.62] },
      exit: [638, 444],
      clock: [778, 28],
      caps: { x: 392, y: 38, anchor: 'middle' },
      zone: { x: 572, y: 366, anchor: 'middle', ring: 118 },
      lab: {
        dc: { x: 470, y: 470, name: 'Dendritic cell', gloss: [], wait: { x: 152, y: 70 } },
        aff: { x: 126, y: 28, name: 'Afferent lymphatic', gloss: [] },
        hev: { x: 344, y: 528, name: 'High endothelial venule', gloss: ['T cells in'] },
        eff: { x: 686, y: 658, anchor: 'end', name: 'Efferent lymphatic', gloss: ['T cells out'] },
        track: { x: 84, y: 256, name: 'One T cell’s path', gloss: ['equal steps in and out:', 'no pull toward the', 'dendritic cell'] },
        match: { x: 84, y: 256, name: 'The match', gloss: ['walks at random'] },
      },
      matchSlots: [{ x: 84, y: 256 }, { x: 24, y: 650 }, { x: 740, y: 62, anchor: 'end' }],
      effTo: 0.55, affTo: 0.29, stop: [236, 306],
      trackPref: [262, 344],
      win: { x: 414, y: 54, w: 328, h: 248, k: 1.7, lanes: [106, 246], head: 28, foot: 27, low: 47 },
      strip: { x: 16, y: 694, w: 680, h: 106 },
      key: { x: [28, 256, 474], y: 750, r: 12, dc: 12.5 },
      band: { y: 747, r: 11, title: [28, 710], end: [430, 752] },
      // the column: the count (read), the odds (rare: the real ones large, the demo's beside them),
      // then the tally or the real odds (slot). rows: the tally's capacity, fixed (the plan reads it)
      col: {
        x: 778, w: 356, read: 104, mx: 176, mChars: 24, rate: { x: 0, y: 68, lines: ['about 3,000 an hour', 'per dendritic cell'] },
        rule1: 202, rare: 232, demo: { cx: 0, cy: 78, vx: 112, vy: 78, cls: 'fk-name' }, rule2: 328,
        slot: 352, cols: 22, cell: 11, gap: 4.2, rows: 25,
      },
      odds: { stack: true, top: 44, cell: 12, gap: 2.5, dcGap: 26, barsGap: 50, pitch: 44, barH: 20, lw: 36, tw: 134, dc1: 32, dc10: [5, 37, 9], dc100: 3.4 },
    };
  }
  if (name === 'tablet') {
    return {
      name, N: 400, tr: 5.8, speed: 30, mr: 12.5, panel: true,
      node: { kind: 'cut', cx: 300, cy: 304, rx: 900, ry: 220, core: [0.985, 0.955], hilum: 75.5 },
      dc: { x: 250, y: 374, r: 38, arms: 6, seed: 18 },
      hev: { x: 96, y: 436, rx: 27, ry: 21 },
      aff: { pts: [[168, -14], [173, 14], [183, 52], [190, 95]], w: 24, valve: null, flow: 0.2, arrow: 6.5, from: 0.2, to: 0.94, out: 12, at: 0.54, long: 0.36 },
      eff: { pts: [[482, 464], [489, 484], [505, 509], [534, 529], [572, 536], [650, 536]], w: 25, valves: [0.38] },
      exit: [475, 448],
      clock: [16, 30],
      caps: { x: 16, y: 74, anchor: 'start' },
      zone: null,
      lab: {
        dc: { x: 372, y: 394, name: 'Dendritic cell', gloss: [], wait: { x: 226, y: 58 } },
        aff: { x: 226, y: 28, name: 'Afferent lymphatic', gloss: [] },
        hev: { x: 134, y: 476, name: 'High endothelial venule', gloss: ['T cells in'] },
        eff: { x: 468, y: 522, anchor: 'end', name: 'Efferent lymphatic', gloss: ['T cells out'] },
        track: { x: 24, y: 236, name: 'One T cell’s path', gloss: ['equal steps in and out:', 'no pull toward it'] },
        match: { x: 24, y: 236, name: 'The match', gloss: ['it walks at random'] },
      },
      matchSlots: [{ x: 24, y: 236 }],
      effTo: 0.3, affTo: 0.3, stop: [180, 322],
      trackPref: [190, 322],
      win: { x: 280, y: 92, w: 306, h: 214, k: 1.5, lanes: [101, 230], head: 26, foot: 25, low: 48 },
      strip: { x: 16, y: 548, w: 568, h: 78 },
      key: { x: [16, 206, 402], y: 587, r: 9, dc: 10 },
      band: { y: 592, r: 9, title: [16, 562], end: [350, 589] },
      col: {
        x: 16, w: 568, read: 658, mx: 330, mChars: 34, rate: { x: 150, y: 26, lines: ['about 3,000 an hour', 'per dendritic cell'] },
        rule1: 726, rare: 754, demo: { cx: 330, cy: 0, vx: 330, vy: 44, cls: 'fk-head' }, rule2: 820,
        slot: 840, cols: 34, cell: 10, gap: 3.6, rows: 16,
      },
      odds: { stack: false, top: 40, cell: 9, gap: 2, dcGap: 24, barsGap: 40, pitch: 30, barH: 14, lw: 34, tw: 134, dc1: 20, dc10: [5, 24, 6], dc100: 2.7 },
    };
  }
  return {
    name, N: 150, tr: 5.6, speed: 24, mr: 11.5, panel: false,
    node: { kind: 'cut', cx: 164, cy: 253, rx: 400, ry: 161, core: [0.98, 0.945], hilum: 76 },
    dc: { x: 122, y: 331, r: 27, arms: 6, seed: 15 },
    hev: { x: 38, y: 347, rx: 21, ry: 17 },
    aff: { pts: [[137, -12], [141, 16], [147, 58], [152, 102]], w: 20, valve: null, flow: 0.2, arrow: 6, from: 0.18, to: 0.94, out: 13, at: 0.54, long: 0.54 },
    eff: { pts: [[240, 366], [246, 384], [260, 405], [282, 421], [312, 427], [352, 427]], w: 21, valves: [0.42] },
    exit: [235, 350],
    clock: [12, 30],
    caps: { x: 12, y: 80, anchor: 'start' },
    zone: null,
    lab: {
      dc: { x: 318, y: 314, anchor: 'end', name: 'Dendritic cell', gloss: [], wait: { x: 110, y: 56 } },
      aff: { x: 184, y: 80, name: 'Afferent lymphatic', gloss: [] },
      hev: { x: 12, y: 390, name: 'High endothelial venule', gloss: [] },
      eff: { x: 226, y: 431, anchor: 'end', name: 'Efferent lymphatic', gloss: [] },
      track: { x: 12, y: 220, name: 'One T cell’s path', gloss: ['same steps in and out'] },
      match: { x: 12, y: 220, name: 'The match', gloss: ['walks at random'] },
    },
    matchSlots: [{ x: 12, y: 220 }],
    effTo: 0.34, affTo: 0.79, stop: [240, 292],
    trackPref: [110, 280],
    win: { x: 12, y: 93, w: 304, h: 170, k: 1.25, lanes: [93, 230], head: 21, foot: 21, low: 49, tie: [-20, 62] },
    strip: { x: 0, y: 444, w: 328, h: 72 },
    key: { x: [12, 113, 215], y: 458, r: 7, dc: 7.4 },
    band: { y: 481, r: 6.7, title: [12, 459], end: [316, 459] },
    col: {
      x: 12, w: 304, read: 540, mx: 132, mChars: 22, rate: { x: 0, y: 68, lines: ['about 3,000 an hour', 'per dendritic cell'] },
      rule1: 640, rare: 664, demo: { cx: 0, cy: 80, vx: 112, vy: 80, cls: 'fk-name' },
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
  winParts: ['receptor', 'peptide'],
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
  track: ['One T cell’s path', 'Its positions at equal time steps, as far apart coming in (open dots) as going out (filled).'],
  trail: ['The match’s path so far', 'A random walk, like every other T cell’s.'],
  tcr: ['T-cell receptor of the match', 'Its six loops (orange) follow the peptide’s outline and close round its two raised parts.', 'The match’s receptor'],
  tcrX: ['Another killer T cell’s receptor', 'One of its six loops runs into a raised part of the peptide, the rest stop short, and it lets go. Helper T cells read MHC class II instead, with CD4.', 'Another killer’s receptor'],
  pep: ['Peptide', 'A piece of a protein from the infection. Two of its amino acids stand up out of the groove.', 'Peptide in the groove'],
  mhc: ['MHC class I', 'Holds a peptide from the infection in its groove.'],
  copy: ['Copies of the match', 'About half a day after attaching it lets go; on the second day it starts dividing. 8 shown, thousands within days.'],
  clock: ['Clock', 'Counted from contacts: 3,000 contacts = 1 hour for one dendritic cell, a rate based on imaging in mice. Walking and pauses run much faster than this clock.'],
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
  el('path', { d: F.circleD(x, y, r), fill: 'none', stroke: INK.lead, 'stroke-width': 1.1 }, p);
  return { grp: p, r: r + 1 };
}
/** an arrow from (x0, y) to (x1, y), broken by two slanted strokes: skipped time */
function skipMark(p, { x0, x1, y }) {
  const grp = g(p);
  const m = (x0 + x1) / 2;
  el('line', { x1: x0, y1: y, x2: m - 6, y2: y, stroke: INK.lead, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, grp);
  F.arrow(grp, [[m + 6, y], [x1, y]], { w: 1.2 });
  for (const dx of [-4, 3]) el('path', { d: `M${F.fx(m + dx - 2.5)},${F.fx(y + 6)}Q${F.fx(m + dx + 0.6)},${F.fx(y + 1)} ${F.fx(m + dx + 2.5)},${F.fx(y - 6)}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** the match, crawling: a naive killer with its receptors, each tip cut to its clone's key */
function matchCell(p, { x = 0, y = 0, r }) {
  const pins = g(p), t = F.tCell(p, { x, y, r, kind: 'cd8', state: 'naive', emph: 'subject', seed: 2 });
  for (const deg of [-78, 12, 118, 208]) { const [px, py, n] = t.edge(deg, -0.3); F.clonePin(pins, { x: px, y: py, ang: n, len: r * 0.16, r: r * 0.2, shape: KEY }); }
  return t;
}
// The contact of the contact window, in ångströms in class I's own frame (y decreases upward; the groove's rim is at -80).
// PEP: the peptide's beads in the groove, [x, y, r], and the two residues that stand up from them, [x, y, rx, ry].
// LOOPS: a receptor's six loops, [x at the root, x at the tip, y of the tip, width at the root, width near the tip, bow].
// The match's follow the beads: long ones down to the low residues, a short one over each raised residue. The other
// killer's have the long ones where the raised residues are. HEAD: the receptor's traced domains, moved here.
const PEP = {
  row: [[-19.4, -75, 4.1], [-11.4, -77, 4.2], [-3.3, -76.4, 4.3], [4.6, -76.6, 4.2], [12.4, -77, 4.2], [20, -75, 4.1]],
  up: [[-11.3, -86.8, 5.2, 7.4], [12.3, -83.8, 5, 5.4]],
};
const LOOPS = {
  match: [[-16.8, -20.8, -79.4, 7.6, 8.2, -1.2], [-10.8, -11.6, -92.2, 9.4, 9.2, 0.4], [-4, -3.4, -79.2, 7.8, 8.2, 0.6], [4, 4.5, -79.4, 8.2, 7.8, -0.5], [11.4, 12.3, -87.2, 9.4, 9.2, -0.4], [17.4, 21, -79.2, 7.4, 8.2, 1.2]],
  other: [[-17.5, -21, -92.5, 7, 7.2, -0.6], [-11, -11.6, -80.6, 8, 7.8, 0.6], [-3.8, -3.6, -95, 7.4, 7.2, 0.3], [4, 3.8, -93.5, 7.4, 7.2, -0.3], [11.6, 12.8, -81.6, 8, 7.8, -0.6], [18, 21.4, -91.5, 7, 7.2, 0.6]],
};
const HEAD = { dx: 0.6, dy: -183, root: -108 };
const PT = F.PAINT, painted = (parts, k, id, emph, more) => PT.paintParts(parts, { k, emph, level: 'M', paint: PT.paintFor(k), id: `lns/${id}`, ...more });
/** the peptide's string of beads, its two raised residues over it */
function peptideBeads(p, k) {
  const bead = ([x, y, r, ry], i) => F.I.toD(ry ? F.I.ellipse(x, y, r, ry, 4, 8) : F.I.ellipse(x, y, r * (1.03 - 0.05 * (i % 3)), r * (0.95 + 0.04 * ((i * 2) % 3)), i * 47, 8), 2);
  const beads = (id, list) => PT.hand(id, 'pep', list.map(([q, i]) => bead(q, i)).join(''), { depth: 2.2, tag: 'bead', glint: true, unit: 8 });
  const row = PEP.row.map((q, i) => [q, i]), c = F.MOL.pep;
  p.innerHTML = `<path d="${F.I.toD(F.I.spline(PEP.row, false, 0.5), 1)}" fill="none" stroke="${F.mix(c.deep, c.core, 0.4)}" stroke-width="2.4"/>`
    + painted([beads('odd', row.filter(([, i]) => i % 2)), beads('even', row.filter(([, i]) => i % 2 === 0)), beads('up', PEP.up.map((q, i) => [q, i]))], k, 'pep', 'subject', { node: p, sw: 1.05 });
}
/** the head of a T-cell receptor, as F.tcr() draws it: its domains over the roots of one clone's six loops */
function receptorHead(p, k, clone, emph) {
  const loops = LOOPS[clone].map(([x0, x1, y1, w0, w1, bow], i) => {
    const y0 = HEAD.root, l = y1 - y0, h = Math.min(w1, l) / 2, A = [], B = [];
    for (const u of [0, 0.3, 0.6, 1 - h / l]) {
      const x = x0 + (x1 - x0) * u + bow * 1.2 * Math.sin(Math.PI * u), w = (w0 + (w1 - w0) * u - 0.9 * Math.sin(Math.PI * u)) / 2;
      A.push([x - w, y0 + l * u]); B.unshift([x + w, y0 + l * u]);
    }
    return PT.hand(`${clone}${i}`, 'cdr', PT.lump([...A, ...[[-0.36, -0.3], [0, 0], [0.36, -0.3]].map(([a, b]) => [x1 + a * w1, y1 + b * h]), ...B]), { at: [x0, y0], depth: 1.8, tag: 'cdr' });
  });
  const T = PT.libMol('tcr', { turned: false }), domains = PT.partsOf(T, ['Vb', 'Ca', 'Cb', 'Va']).map((q) => PT.movePart(q, HEAD.dx, HEAD.dy));
  p.innerHTML = painted(loops, k, 'loops', emph === 'subject' ? emph : 0.85, { node: p }) + painted(domains, k, 'head', emph, { node: p });
}
/** the reticular network of a zone (its outline, as points), as far as the plate's two sides: fine fibres tied into
 *  meshes, left out where skip(x, y) */
function fibres(p, zone, [left, right], skip) {
  const xs = zone.map((q) => q[0]), ys = zone.map((q) => q[1]), x0 = Math.max(left, Math.min(...xs)), y0 = Math.min(...ys), x1 = Math.min(right, Math.max(...xs)), y1 = Math.max(...ys);
  const R = F.rng(11), pitch = 46, cols = Math.ceil((x1 - x0) / pitch), rows = Math.ceil((y1 - y0) / pitch), ink = F.mix(F.GROUND.zone, F.cellSet('lymph').cyt.core, 0.24);
  const at = Array.from({ length: (rows + 1) * (cols + 1) }, (_, k) => [x0 + ((k % (cols + 1)) + (R() - 0.5) * 0.7) * pitch, y0 + (Math.floor(k / (cols + 1)) + (R() - 0.5) * 0.7) * pitch]);
  const id = F.uid(p, 'lnsz');
  el('path', { d: F.polyD(zone, true) }, el('clipPath', { id }, p));
  const net = g(p, { 'clip-path': `url(#${id})` });
  let d = '', knots = '';
  const tie = (a, b) => {
    const bow = (R() - 0.5) * 0.3, mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bow, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow;
    for (const u of [0, 0.25, 0.5, 0.75, 1]) if (skip(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)) return;
    d += `M${F.fx(a[0])},${F.fx(a[1])}Q${F.fx(mx)},${F.fx(my)} ${F.fx(b[0])},${F.fx(b[1])}`;
  };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const a = at[j * (cols + 1) + i];
    if (i < cols && R() < 0.86) tie(a, at[j * (cols + 1) + i + 1]);
    if (j < rows && R() < 0.86) tie(a, at[(j + 1) * (cols + 1) + i]);
    if (i < cols && j < rows && R() < 0.25) tie(a, at[(j + 1) * (cols + 1) + i + 1]);
    if (!skip(...a)) knots += F.circleD(a[0], a[1], 1.2 + R() * 0.8);
  }
  el('path', { d, fill: 'none', stroke: ink, 'stroke-width': 0.85, 'stroke-linecap': 'round' }, net);
  el('path', { d: knots, fill: ink }, net);
}
/** a lymphatic's valves in a firmer line than the kit's, to be found at a small size: its leaves in the wall's own tan */
function firmValves(v) {
  if (v.leaves) for (const [k, q] of Object.entries({ fill: F.mix(v.paint.wall, v.paint.lumen, 0.12), stroke: F.mix(v.paint.ink, v.paint.line, 0.35), 'stroke-width': 1.1 })) v.leaves.setAttribute(k, q);
  return v;
}
/** the notch between a dendritic cell's processes nearest a direction, deg */
const notch = (dc, deg) => dc.at.notches.reduce((a, b) => (apart(b, deg) < apart(a, deg) ? b : a));
/** a contact's dot in the tally: a T cell's pale blue */
const DOT = F.tone('cd4');
const simClock = (contacts) => {
  const min = (contacts / PER_HOUR) * 60;
  if (min < 1) return `${Math.round(min * 60)} s`;
  if (min < 60) return `${Math.floor(min)} min`;
  const h = Math.floor(min / 60), m = Math.floor(min - h * 60);
  return `${h} h ${String(m).padStart(2, '0')} min`;
};
/** how far a point lies from a line [x0, y0, x1, y1] */
const toSeg = ([x, y], [x0, y0, x1, y1]) => { const ex = x1 - x0, ey = y1 - y0, u = clamp(((x - x0) * ex + (y - y0) * ey) / (ex * ex + ey * ey || 1), 0, 1); return Math.hypot(x - x0 - ex * u, y - y0 - ey * u); };
/** a polyline as path data, without what lies under a window { x, y, w, h } */
function lineOutside(P, W) {
  if (!W) return F.polyD(P);
  const under = ([x, y]) => x > W.x + 1 && x < W.x + W.w - 1 && y > W.y + 1 && y < W.y + W.h - 1;
  let d = '', pen = false;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const q = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
      if (under(q)) pen = false; else { d += `${pen ? 'L' : 'M'}${F.fx(q[0])},${F.fx(q[1])}`; pen = true; }
    }
  }
  return d;
}
/** the angle between two directions, deg */
const apart = (a, b) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);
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
[data-figure="${ID}"] .lns-ctxlab { transition: opacity 300ms ease; }
[data-figure="${ID}"] .lns-quiet .lns-ctxlab { opacity: 0; }
[data-figure="${ID}"] .lns-dclab { transition: opacity 250ms ease, visibility 250ms; }
[data-figure="${ID}"] .lns-dclab.is-off { opacity: 0; visibility: hidden; }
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
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .lns-phases li, [data-figure="${ID}"] .lns-ctxlab, [data-figure="${ID}"] .lns-dclab { transition: none; } }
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
  let cr = null, crLay = null, bound = null;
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
    minHit: ctx.stage.clientWidth < 900 ? 40 : 24,     // (a fingertip, on phone and tablet)
    order: () => (run?.found ? ['lns-held', 'lns-tcr', 'lns-tcrX', 'lns-pep', 'lns-dc', 'crowd:cd8', 'crowd:cd4']
      : run?.revealed ? ['lns-match', 'lns-trail', 'lns-dc', 'crowd:cd8', 'crowd:cd4']
        : ['lns-dc', 'crowd:cd4', 'crowd:cd8', 'lns-track', 'lns-hev', 'lns-eff', 'lns-aff']),
    // a card of the scene stays off the strip, the column, the dendritic cell (unless it is that cell's own) and, once
    // the match is found, the contact window; the clock's off the count beside it
    keepOut: (rec) => {
      if (!G || !E?.dcBox) return [];
      const k = rec.kind.replace(/^lns-/, ''), W = G.win, S = G.strip, C = G.col, cmp = G.name === 'compact';
      if (/^(tcr|mhc|pep|body|demo|tally|tiles|key)/.test(k)) return [];
      // (only its titles lie in the window's first rows)
      if (k === 'clock') return cmp ? (run?.found ? [[W.x, W.y, W.w, W.h]] : []) : [[C.x, C.read - 12, C.w, C.rule1 - C.read], ...(run?.found ? [[W.x, W.y + W.head, W.w, W.h]] : [])];
      const [x0, y0, x1, y1] = E.dcBox, H = [G.hev.x - G.hev.rx - 4, G.hev.y - G.hev.ry - 4, 2 * G.hev.rx + 8, 2 * G.hev.ry + 8];
      return [
        [C.x, C.read - 14, C.w, E.L.h],
        ...(k === 'copy' ? [] : [[S.x, S.y + (cmp ? 0 : 6), S.w, S.h]]),
        ...(run?.found ? [[W.x, W.y, W.w, W.h]] : []),
        // (the dendritic cell's own: off the venule and its name, and off the side the match and the window's lines are on)
        ...(k === 'dc' ? [E.labHev.box, E.labDC.box, ...(run?.found && !cmp ? [[x1, W.y, W.x + W.w - x1, y1 - W.y]] : [])] : [[x0, y0, x1 - x0, y1 - y0]]),
        ...(k === 'zone' || k === 'dc' ? [H] : []),
      ];
    },
    onChange: (rec) => { if (rec) finishCard(rec); },
  });
  /** what the namer's card leaves to the figure. The T-cell zone is ringed by its own outline and the eight copies by a
   *  frame. On phones, once the match is found, a card of the scene stands on the ground the dendritic cell leaves free
   *  between the window and the strip: right of it, over its name, or, low and wide, under it (the venule's). */
  function finishCard(rec) {
    const layer = E.root.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate'), ring = layer?.querySelector(':scope > circle');
    if (!plate) return;
    let [x, y, w, h] = ['x', 'y', 'width', 'height'].map((q) => Number(plate.getAttribute(q)));
    const k = rec.kind.replace(/^lns-/, ''), W = G.win, low = W.y + W.h, small = G.name === 'compact' && run?.found;
    const lead = (to, r = 0) => {   // from the card's edge to a ring of radius r round `to`
      layer.querySelector('.fk-lead')?.remove();
      const q = [clamp(to[0], x, x + w), clamp(to[1], y, y + h)], d = Math.hypot(q[0] - to[0], q[1] - to[1]);
      if (d > r + 4) el('path', { d: F.polyD([q, [to[0] + ((q[0] - to[0]) / d) * r, to[1] + ((q[1] - to[1]) / d) * r]]), class: 'fk-lead' }, layer);
    };
    if (k === 'zone') { ring?.replaceWith(zoneOutline()); lead(rec.at()); }
    if (small && (k === 'clock' || (ring && /^(dc|held|copy|hev|eff)$/.test(k)))) {
      const [cx, cy, r] = k === 'clock' ? [0, 0, 0] : ['cx', 'cy', 'r'].map((q) => Number(ring.getAttribute(q))), x1 = E.L.w - 6 - w, last = G.strip.y - 3 - h;
      const y1 = k === 'hev' ? last : k === 'copy' ? Math.min(last, E.labDC.box.y0 - 1) : clamp(k === 'eff' ? cy - r - 3 - h : cy - h / 2, low + 4, last);
      const text = plate.nextElementSibling, [tx, ty] = text.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
      text.setAttribute('transform', `translate(${F.fx(tx + x1 - x)},${F.fx(ty + y1 - y)})`);
      [x, y] = [x1, y1];
      plate.setAttribute('x', F.fx(x)); plate.setAttribute('y', F.fx(y));
      if (k === 'copy' || k === 'clock') layer.querySelector('.fk-lead')?.remove(); else lead([cx, cy], r);     // (the copies' card stands over them)
    }
    if (k === 'copy' && ring) {     // framed close, clear of the plate's edge and of the line above
      const B = [...E.bandG.querySelector('.lns-copy').children].filter((q) => !q.matches('.fk-hitpad')).map((q) => q.getBBox()).filter((b) => b.width);
      const x0 = Math.min(...B.map((b) => b.x)), y0 = Math.min(...B.map((b) => b.y)), x1 = Math.max(...B.map((b) => b.x + b.width)), y1 = Math.max(...B.map((b) => b.y + b.height)), m = 3;
      ring.replaceWith(el('path', { d: F.rrect((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0 + 2 * m, y1 - y0 + 2 * m, 6), fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }));
    }
  }
  // on phones a card shares the ground under the contact window with the dendritic cell: its lines are shorter there.
  // (the namer reads a gloss once to draw it, before the card has any text, and once to speak it, whole)
  const fitGloss = (gl, n = 21, phone = false) => () => {
    const w = !phone || (G?.name === 'compact' && run?.found) ? n : 0;
    return !w || E?.root.querySelector('.fk-card text') ? gl : F.wrap(gl, w);
  };
  const CARD_CHARS = { dc: 21, held: 24, copy: 24, eff: 22, hev: 50 };
  // on phones a shorter name where one is given: a wide card finds no place beside a part near the
  // top, and the namer's fallback then puts it under the stage tags (kit request)
  const nameOf = (key, fill, extra = {}) => {
    const [nm, gl, short] = NAMES[key];
    return { kind: `lns-${key}`, fill, name: G?.name === 'compact' && short ? short : nm, gloss: CARD_CHARS[key] ? fitGloss(gl, CARD_CHARS[key], true) : gl, ...extra };
  };

  // ================================================================ masks: where a T cell may walk, and the contact
  /** walk: the T-cell zone and the medulla, off the follicles, the venule, the vessels and every label box (plus a
   *  margin); body: the dendritic cell (walkers bounce off it); touch: its outline widened by a T-cell
   *  radius (a contact) */
  function buildMasks(e) {
    const W = e.L.w, H = e.L.h;
    const oc = document.createElement('canvas');
    oc.width = W; oc.height = H;
    const q = oc.getContext('2d', { willReadFrequently: true });
// the canvas as a mask, read only within a box
    const read = (bx = 0, by = 0, bw = W, bh = H) => {
      const x0 = Math.max(0, Math.floor(bx)), y0 = Math.max(0, Math.floor(by)), w = Math.min(W, Math.ceil(bx + bw)) - x0, h = Math.min(H, Math.ceil(by + bh)) - y0;
      const d = q.getImageData(x0, y0, w, h).data, m = new Uint8Array(W * H);
      for (let j = 0; j < h; j++) for (let i = 0, k = (y0 + j) * W + x0, o = j * w * 4 + 3; i < w; i++, k++, o += 4) if (d[o] > 100) m[k] = 1;
      return m;
    };
    const poly = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); };
    const line = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); };
    const tr = G.tr;
    q.clearRect(0, 0, W, H);
    q.fillStyle = '#000'; q.strokeStyle = '#000';
    q.lineWidth = 24; q.lineJoin = 'round'; q.lineCap = 'round';
    poly(e.walkZone); q.fill();
    q.stroke();   // the T-cell zone, its edge a little blurred, and the medulla
    q.beginPath(); q.arc(e.medulla.x, e.medulla.y, e.medulla.r * 1.2, 0, TAU); q.fill();
    q.globalCompositeOperation = 'destination-in'; poly(e.nodePoly); q.fill();
    q.globalCompositeOperation = 'destination-out';
    q.lineWidth = 2 * (tr + (G.node.kind === 'cut' ? 6 : 3));
    poly(e.nodePoly); q.stroke();
    for (const f of e.follicles) { q.beginPath(); q.arc(f.x, f.y, f.r + tr + 1, 0, TAU); q.fill(); }
    q.beginPath(); q.ellipse(G.hev.x, G.hev.y, G.hev.rx + tr + 2, G.hev.ry + tr + 2, 0, 0, TAU); q.fill();
    for (const c of [e.affC, e.effC]) { q.lineWidth = (c === e.affC ? G.aff.w : G.eff.w) + 2 * tr + 3; line(c.pts); q.stroke(); }
    // a label's box and a margin; no sliver is left between it and the plate's edge
    const m = tr + 3;
    for (const b of e.keep) {
      const x0 = b.x0 < 4 * tr ? -20 : b.x0 - m, x1 = W - b.x1 < 4 * tr ? W + 20 : b.x1 + m;
      q.fillRect(x0, b.y0 - m, x1 - x0, b.y1 - b.y0 + 2 * m);
    }
    q.globalCompositeOperation = 'source-over';
    const N = e.nodeBox;
    e.walk = read(N.x0, N.y0, N.x1 - N.x0, N.y1 - N.y0);
    q.clearRect(0, 0, W, H);
    poly(e.dcPoly); q.fill();
    const D = G.dc, R = D.r * 2 + 2 * tr + 6, box = [D.x - R, D.y - R, 2 * R, 2 * R];
    e.body = read(...box);
    q.lineWidth = 2 * (tr + 1); poly(e.dcPoly); q.stroke();
    e.touch = read(...box);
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
  /** a cell that left with the lymph comes back as a fresh one from the blood, at the venule, on the side that is open
   *  to the zone (below it, a label and the follicles or the plate's edge close it in) */
  function respawn(a, t) {
    const R = a.rng, H = G.hev;
    for (let k = 0; k < 16; k++) {
      const th = R.range(-Math.PI, 0);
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
    const first = new Float64Array(n).fill(-1), firstCount = new Int32Array(n), side = new Float32Array(n);   // side: how far round from the dock it first touched, deg
    const touches = Array.from({ length: n }, () => []);      // [start step, end step] of each contact
    const pos = new Float32Array((Math.floor(steps / SAMPLE) + 1) * n * 2);
    let count = 0;
    for (let s = 1; s <= steps; s++) {
      const t = t0 + s * DT;
      for (let i = 0; i < n; i++) {
        const a = sim[i];
        const was = a.st;
        if (stepAgent(a, DT, t)) { count++; touches[i].push([s, -1]); if (first[i] < 0) { first[i] = t - t0; firstCount[i] = count; side[i] = apart(Math.atan2(a.y - G.dc.y, a.x - G.dc.x) / F.D2R, E.dockDeg); } }
        if (was === 1 && a.st === 2) { const c = touches[i][touches[i].length - 1]; if (c) c[1] = s; }
      }
      if (s % SAMPLE === 0) { const k = (s / SAMPLE) * n * 2; for (let i = 0; i < n; i++) { pos[k + i * 2] = sim[i].x; pos[k + i * 2 + 1] = sim[i].y; } }
      if (s % 30 === 0) yield;
    }
    const stayed = (i, tt) => sim[i].firstExit < 0 || sim[i].firstExit - t0 > tt;
    const R = rng(seed * 31 + 5);
    const cap = E.tallyCap || Infinity;
    // a killer that touches in good time and where the window's lines run clear of the dendritic cell, or as near to
    // both as this crowd has one
    let pool = [];
    for (const [from, lim] of [[MATCH_WIN[0], 32], [14, 32], [MATCH_WIN[0], 60], [14, 60], [MATCH_WIN[0], 180]]) {
      for (let i = 0; i < n; i++) if (sim[i].kind === 'cd8' && stayed(i, first[i]) && first[i] >= from && first[i] <= MATCH_WIN[1] && firstCount[i] <= cap && side[i] <= lim) pool.push(i);
      if (pool.length) break;
    }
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
    // what is drawn: each walker's view (its place nudged clear of its neighbours'), the follicles' B cells, and the
    // T cells that have left, on their way down the efferent lymphatic
    const views = agents.map((a) => ({ kind: a.kind, a, x: a.x, y: a.y, ox: 0, oy: 0, e: 1, v: a.i % 3, scale: 0.93 + ((a.i * 37) % 16) / 100, alpha: 1, hidden: false }));
    const out = Array.from({ length: OUT.n }, (_, i) => ({ kind: i % 3 === 1 ? 'cd8' : 'cd4', x: 0, y: 0, e: 1, v: i % 3, scale: 0.96, alpha: 1, s: i < 6 ? [26, 92, 128, 206, 268, 344][i] : -1, off: ((i * 0.618) % 1) * 2 - 1, hidden: true }));
    clearValves(out);
    const b = E.bCells.map(([x, y], i) => ({ kind: 'b', x, y, e: 0, v: i % 3, scale: 0.92 + ((i * 29) % 15) / 100 }));
    run?.matchTl?.kill();
    run = {
      seed, t0, step: 0, t: t0, agents, ringPool, views, out, b, list: [...b, ...out, ...views, ...ringPool], planner,
      get plan() { return need(); }, get M() { return need().M; }, get follow() { return need().follow; },
      contacts: 0, found: false, covered: false, revealed: false, still: false, foundAfter: 0, trail: [], matchTl: null, held: null,
    };
    run.tick = fixedStep(stepAll, { dt: DT, max: 48 });
    E.clear = [];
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
        addRing(r.views[i]);
      }
      if (a.born === r.t) sendOut(a.kind);
    }
    for (const c of r.out) if (c.s >= 0) { c.s += OUT.v * DT; if (c.s > E.effC.len) c.s = -1; }
    if (r.step % TRAIL_EVERY === 0 && !r.found) { const m = r.agents[r.M]; r.trail.push([m.x, m.y]); if (r.trail.length > 90) r.trail.shift(); }
  }
  function addRing(v) {
    if (RM() || run.still) return;
    const ring = run.ringPool.find((q) => q.hidden) || run.ringPool.reduce((p, q) => (q.life < p.life ? q : p));
    ring.x = v.x; ring.y = v.y; ring.hidden = false; ring.alpha = 1; ring.life = 0.45; ring.cell = v;
  }
  /** a T cell that reached the hilum goes on down the efferent lymphatic, if the vessel's mouth is free */
  function sendOut(kind) {
    const free = run.out.find((c) => c.s < 0);
    if (!free || run.out.some((c) => c.s >= 0 && c.s < OUT.gap)) return;
    free.kind = kind; free.s = 0;
  }
  /** the T cells in the efferent lymphatic of a scene at rest, each clear of its valves and of the next */
  function clearValves(out) {
    const { w, valves } = G.eff, len = E.effC.len, reach = G.tr + w * 0.31 + 10;
    let last = -1e3;
    for (const c of out.filter((q) => q.s >= 0).sort((a, b) => a.s - b.s)) {
      for (const v of valves) { const m = v * len + w * 0.31; if (Math.abs(c.s - m) < reach) c.s = m + (c.s < m ? -reach : reach); }
      if (c.s - last < OUT.gap) c.s = -1; else last = c.s;
    }
  }
  // ---- the crowd as drawn: every cell at the walk's place, nudged clear of its neighbours, of the match and of the
  // window's lines. n: passes; keep: how much of the last nudge stays (0: a still, laid out afresh)
  let heads = null, nexts = null;
  function spread(n, keep, fixed) {
    const V = run.views, clear = [...E.clear, ...E.leads], off = [...clear, ...E.solid], cs = G.tr * 2 + 8, cols = Math.ceil(E.W / cs) + 1, rows = Math.ceil(E.H / cs) + 1, lim = G.tr * 1.9;
    if (heads?.length !== cols * rows) heads = new Int16Array(cols * rows);
    if (nexts?.length !== V.length) nexts = new Int16Array(V.length);
    for (let i = 0; i < V.length; i++) {
      const v = V[i], a = v.a;
      if (i === fixed) v.ox = v.oy = 0; else { v.ox *= keep; v.oy *= keep; }
      v.x = a.x + v.ox; v.y = a.y + v.oy;
      v.m = i === fixed ? 0 : a.st === 1 ? 0.25 : 1;
      v.rr = G.tr * v.scale + (a.st === 1 ? 2.6 : 0.5);
    }
    for (let k = 0; k < n; k++) {
      heads.fill(-1);
      for (let i = 0; i < V.length; i++) {
        const v = V[i];
        if (v.hidden) continue;
        const ci = clamp(Math.floor(v.x / cs), 0, cols - 1), cj = clamp(Math.floor(v.y / cs), 0, rows - 1);
        for (let p = Math.max(0, ci - 1); p <= Math.min(cols - 1, ci + 1); p++) for (let q = Math.max(0, cj - 1); q <= Math.min(rows - 1, cj + 1); q++) {
          for (let j = heads[q * cols + p]; j >= 0; j = nexts[j]) {
            const w = V[j], min = v.rr + w.rr, dx = w.x - v.x, dy = w.y - v.y, d2 = dx * dx + dy * dy, m = v.m + w.m;
            if (d2 >= min * min || !m) continue;
            const d = Math.sqrt(d2) || 0.01, o = ((min - d) / d / m) * 0.9, ux = d2 ? dx : 0.01, uy = dy;
            v.x -= ux * o * v.m; v.y -= uy * o * v.m; w.x += ux * o * w.m; w.y += uy * o * w.m;
          }
        }
        for (const [x0, y0, x1, y1, r] of i === fixed ? clear : off) {
          const ex = x1 - x0, ey = y1 - y0, u = clamp(((v.x - x0) * ex + (v.y - y0) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = v.x - x0 - ex * u, dy = v.y - y0 - ey * u, d = Math.hypot(dx, dy) || 0.01, min = r + v.rr;
          if (d < min) { v.x += (dx / d) * (min - d); v.y += (dy / d) * (min - d); }
        }
        nexts[i] = heads[cj * cols + ci]; heads[cj * cols + ci] = i;
      }
      for (const v of V) {
        const a = v.a;
        let ox = v.x - a.x, oy = v.y - a.y;
        const l = Math.hypot(ox, oy);
        if (l > lim) { ox *= lim / l; oy *= lim / l; }
        // a nudge never carries a cell into a label, off the zone or onto the dendritic cell
        if (l > 0.01 && (!at(E.walk, a.x + ox, a.y + oy) || at(E.body, a.x + ox, a.y + oy))) { ox *= 0.3; oy *= 0.3; }
        v.x = a.x + ox; v.y = a.y + oy; v.ox = ox; v.oy = oy;
      }
    }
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
          b: { draw: F.bCell, opts: { r: G.tr }, variants: 3, emph: ['faint'] },
          cd4: { draw: F.tCell, opts: { r: G.tr, kind: 'cd4', state: 'naive' }, variants: 3, name: NAMES.cd4[0], gloss: fitGloss(NAMES.cd4[1], 21, true), fill: F.tone('cd4').text },
          cd8: { draw: F.tCell, opts: { r: G.tr, kind: 'cd8', state: 'naive' }, variants: 3, name: NAMES.cd8[0], gloss: fitGloss(NAMES.cd8[1], 21, true), fill: F.tone('cd8').text },
          ring: { draw: pauseRing, opts: { r: G.tr + 3.4 }, emph: ['context'] },
        },
      });
      crLay = L.name;
    }
    const e = { L, root, keep: [], clear: [], leads: [], solid: [] };
    E = e;
    // the keyboard comes to a crowd cell as it stands now (before the namer opens its card)
    if (root !== bound) { bound = root; ctx.on(root, 'focusin', (ev) => { if (ev.target.closest?.('.fk-crowd-proxy')) bindStops(); }, { capture: true }); }
    e.hits = g(root, { class: 'lns-hits' });
    e.trackG = g(root, { class: 'lns-track' });
    e.trailG = g(root, { class: 'lns-trail' });
    e.conn = g(root, { class: 'lns-conn' });     // the window's lines, under the cells they leave
    e.dcW = g(root, { class: 'lns-dc' });
    e.matchG = g(root, { class: 'lns-match' });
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
    const N = G.node, cut = N.kind === 'cut', ports = [{ c: E.affC, w: G.aff.w }, { c: E.effC, w: G.eff.w }], info = F.lymphNode(g(null), { ...N, cells: false, ports });
    // the tint reaches as far as a T cell's rim does: the walk keeps the cells' centres well inside it
    const walkZone = cut ? info.zone : info.zone.map(([x, y]) => [N.cx + ((x - N.cx) / N.core[0]) * 0.82, N.cy + ((y - N.cy) / N.core[1]) * 0.8]);
    const poly = Array.from({ length: 180 }, (_, i) => info.rim(i * 2));
    // the follicles' B cells: lymphocytes of the T cells' size, on a loose lattice within the tint
    const R = F.rng(7), r = G.tr, pitch = r * 2.24, bCells = [];
    for (const f of info.follicles) {
      const rot = R() * TAU, c = Math.cos(rot), sn = Math.sin(rot), span = Math.ceil(f.r / pitch) + 1;
      for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) {
        const u = (i + (j & 1) / 2) * pitch + (R() - 0.5) * r * 0.45, w = j * pitch * 0.87 + (R() - 0.5) * r * 0.45, x = f.x + u * c - w * sn, y = f.y + u * sn + w * c;
        if (Math.hypot(u, w) < f.r - r * 0.7 && info.inside(x, y, info.sinus + r + 1)) bCells.push([x, y]);
      }
    }
    const [x0, x1] = cut ? [0, E.L.w] : [N.cx - N.rx, N.cx + N.rx];
    return { grp: info.grp, poly, zone: info.zone, walkZone, hilum: info.hilum, medulla: info.medulla, follicles: info.follicles, bCells, box: { x0, x1, y0: N.cy - N.ry, y1: N.cy + N.ry } };
  }
  function drawGround(p) {
    if (!E) return;
    const kept = (x, y, m = 5) => E.keep.some((b) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m), M = E.medulla;
    // the vessels first, for the capsule runs out along their walls
    firmValves(F.vesselAlong(p, { c: E.effC, w: G.eff.w, kind: 'lymph', valves: G.eff.valves }));
    p.append(E.affArt, E.nodeG);     // drawn once, in drawPlace()
    fibres(p, E.zone, [E.L.x0, E.L.x1], (x, y) => kept(x, y) || Math.hypot(x - M.x, y - M.y) < M.r * 1.9 || E.follicles.some((f) => Math.hypot(x - f.x, y - f.y) < f.r * 1.12));
    F.vessel(p, { x: G.hev.x, y: G.hev.y, rx: G.hev.rx, ry: G.hev.ry, wall: Math.max(7, G.hev.rx * 0.36), rbc: 1, seed: 5 });
    F.tCell(p, { x: G.hev.x - G.hev.rx * 0.24, y: G.hev.y + G.hev.ry * 0.1, r: G.tr * 0.82, kind: 'cd4', state: 'naive', emph: 'context' });     // one still in the blood
  }
  /** the afferent lymphatic, swelling where the dendritic cell waits; the arrow is the way lymph flows (the T cells in
   *  the efferent show the way out) */
  function drawAfferent(e, p) {
    const A = G.aff, c = e.affC, v = firmValves(F.vesselAlong(p, { c, w: A.w, kind: 'lymph', valves: A.valve == null ? [] : [A.valve] }));
    const half = (t) => { const u = clamp((t - A.from) / (A.to - A.from), 0, 1); return A.w / 2 + A.out * Math.pow(0.5 - 0.5 * Math.cos(TAU * u), 0.8); };
    const T = Array.from({ length: 41 }, (_, i) => A.from + ((A.to - A.from) * i) / 40);
    const wall = (sg, o = 0) => T.map((t) => { const [x, y, d] = c.at(t); return F.polar(x, y, sg * (half(t) + o), d - 90); });
    const [l, r] = [wall(1), wall(-1)], line = (a, b) => F.polyD(a) + F.polyD(b), round = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    el('path', { d: F.polyD([...l, ...r.reverse()], true), fill: v.paint.lumen }, p);
    el('path', { d: line(l, r), stroke: v.paint.wall, 'stroke-width': F.fx(v.wall), ...round, 'stroke-linecap': 'butt' }, p);
    el('path', { d: line(wall(1, v.wall / 2), wall(-1, v.wall / 2)), stroke: v.paint.ink, 'stroke-width': 1.1, ...round, class: 'fk-pen' }, p);
    const [x, y, d] = c.at(A.flow);
    F.arrow(p, [F.polar(x, y, -A.arrow, d), F.polar(x, y, A.arrow, d)], { color: INK.lead });
    e.affHalf = half; e.affRoom = (t) => half(t) - v.wall / 2 - 3.5;   // (half the vessel's width; how far from its middle the waiting cell may reach)
  }
  function drawPlace(e) {
    e.affC = F.spline(G.aff.pts);
    e.effC = F.spline(G.eff.pts);
    const ng = nodeGeometry();
    Object.assign(e, { nodeG: ng.grp, nodePoly: ng.poly, nodeBox: ng.box, zone: ng.zone, walkZone: ng.walkZone, hilum: ng.hilum, medulla: ng.medulla, follicles: ng.follicles, bCells: ng.bCells });
    e.affArt = g(null);   // (laid under the node's capsule, in drawGround())
    drawAfferent(e, e.affArt);
    const H = G.hev;
    const hv = el('ellipse', { cx: H.x, cy: H.y, rx: H.rx, ry: H.ry, fill: 'transparent' }, e.hits);
    names.add(hv, nameOf('hev', F.tone('rbc').text, { pad: 0 }));
    for (const [k, c, w] of [['aff', e.affC, G.aff.w], ['eff', e.effC, G.eff.w]]) {
      const ph = el('path', { d: F.polyD(c.pts), fill: 'none', stroke: 'transparent', 'stroke-width': w, 'pointer-events': 'stroke' }, e.hits);
      names.add(ph, nameOf(k, F.tone('lymph').text, { pad: 0 }));
    }
    // what a crowd cell as drawn keeps off, besides the walk's own bounds: the follicles and the afferent's mouth
    e.solid = [...e.follicles.map((f) => [f.x, f.y, f.x, f.y, f.r * 1.09]), [...e.affC.at(1).slice(0, 2), ...e.affC.at(1).slice(0, 2), G.aff.w * 0.6]];
    e.follicles.forEach((f) => {
      const c = el('circle', { cx: f.x, cy: f.y, r: f.r, fill: 'transparent' }, e.hits);
      names.add(c, nameOf('fol', F.tone('bCell').text, { pad: 0 }));
    });
  }

  // ---- the dendritic cell (SVG, above the crowd) and its outline for the masks
  function drawDC(e) {
    const D = G.dc;
    const dc = F.dendritic(e.dcW, { x: 0, y: 0, r: D.r, arms: D.arms, seed: D.seed, state: 'mature', emph: 'subject' });
    // a pin in every notch between its processes, class II with a foreign peptide and B7 in turn: the match docks in
    // one of them, and the pin that stood there gives way to the peptide it reads
    const pins = g(e.dcW), len = Math.max(3, D.r * 0.18), pr = Math.max(2.2, D.r * 0.11);
    e.dcPins = dc.at.notches.map((deg, i) => {
      const [x, y, n] = dc.edge(deg, 0.4);
      return { deg, grp: (i % 2 ? F.b7Pin(pins, { x, y, ang: n, len, r: pr }) : F.mhcPin(pins, { x, y, ang: n, len, r: pr, role: 'hot', cls: 2 })).grp };
    });
    e.dcPoly = dc.poly().map(([x, y]) => [x + D.x, y + D.y]);
    // the cell where it settles, as the match's dock() takes it
    e.dcHost = { x: D.x, y: D.y, r: D.r, edge: (deg, o = 0) => { const [x, y, n] = dc.edge(deg, o); return [x + D.x, y + D.y, n]; }, poly: () => e.dcPoly };
    // the notch that looks toward the contact window
    const W = G.win, to = Math.atan2(W.y + W.h / 2 - D.y, W.x + W.w / 2 - D.x) / F.D2R;
    e.dockDeg = notchBy(e, to);
    const xs = e.dcPoly.map((q) => q[0]), ys = e.dcPoly.map((q) => q[1]);
    e.dcBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    // its way in: from the swelling of the afferent, where it lies drawn out along the flow and fits between the walls,
    // out at the vessel's mouth and on to its place, spreading its arms as it goes
    const A = G.aff, [, , ang] = e.affC.at(A.at), c = Math.cos(ang * F.D2R), sn = Math.sin(ang * F.D2R);
    // (as wide as leaves lymph between every part of it and the walls)
    const wide = Math.min(1, ...dc.poly().map(([x, y]) => e.affRoom(A.at + ((x * c + y * sn) * A.long) / e.affC.len) / Math.max(1, Math.abs(y * c - x * sn))));
    const pts = [...Array.from({ length: 9 }, (_, i) => e.affC.at(A.at + ((1 - A.at) * i) / 8).slice(0, 2)), [D.x, D.y]];
    const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), out = lens.pop(), inside = lens.reduce((a, b) => a + b, 0);
    e.dcWay = { pts, lens: [...lens, out], len: inside + out, mouth: inside / (inside + out), c, sn, long: A.long, wide };
    e.dcTips = dc.at.tips;
    // (on phones ringed close, clear of the venule's name under it)
    names.add(e.dcW, nameOf('dc', F.tone('dc').text, G.name === 'compact' ? { at: () => e.dcRing } : {}));
  }
  const notchBy = (e, deg) => e.dcPins.reduce((a, b) => (apart(b.deg, deg) < apart(a.deg, deg) ? b : a)).deg;
  function placeDC(k) {
    const { pts, lens, len, mouth, c, sn, long, wide } = E.dcWay;
    let s = clamp(k, 0, 1) * len, i = 0;
    while (i < lens.length - 1 && s > lens[i]) s -= lens[i++];
    const u = lens[i] ? Math.min(1, s / lens[i]) : 1, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
    // drawn out along the flow until its middle is at the mouth, then spreading to its settled size
    const o = 1 - smooth((k - mouth) / (0.92 - mouth)), a = 1 - (1 - long) * o, b = 1 - (1 - wide) * o;
    const m = [a * c * c + b * sn * sn, (a - b) * c * sn, (a - b) * c * sn, a * sn * sn + b * c * c];
    E.dcW.setAttribute('transform', `matrix(${m.map((q) => Math.round(q * 1e4) / 1e4).join(' ')} ${F.fx(x)} ${F.fx(y)})`);
    // its name stands beside it while it waits and at its settled place once it is nearly there; on the way it has none
    const tips = E.dcTips.map(([p, q]) => [x + m[0] * p + m[2] * q, y + m[1] * p + m[3] * q]), waits = k < mouth * 0.6, there = k > 0.86;
    E.dcRing = there ? [x, y - 4, G.dc.r * 1.45] : [x, y, G.dc.r * 1.9 * a];
    E.labWait.grp.classList.toggle('is-off', !waits);
    E.labDC.grp.classList.toggle('is-off', !there);
    E.leads = [];
    if (waits) { const t = nearestPt(E.labWait.box, tips); E.labWait.retarget(t); E.leads = [[...F.leaderFrom(E.labWait.box, t), ...t, 1.5]]; } else if (there) E.labDC.retarget(nearestPt(E.labDC.box, tips));
  }

  // ---- labels in fixed slots; the crowd keeps out of every one of them
  function drawLabels(e) {
    const P = e.labs, Lb = G.lab;
    // the clock, a readout (it stays while a card is open), named on tap: its card says how it is
    // counted (contacts are calibrated, walking is not)
    e.clock = F.clock(e.hud, { x: G.clock[0], y: G.clock[1], value: '0 min' });
    keepText(e, e.clock.grp, 6);
    names.add(e.clock.grp, nameOf('clock', INK.type, { pad: 6, gloss: G.panel ? fitGloss(NAMES.clock[1], G.name === 'desktop' ? 80 : 38) : fitGloss(NAMES.clock[1], 23, true) }));
    keepText(e, F.caps(P, G.caps.x, G.caps.y, 'Lymph node', { anchor: G.caps.anchor, fill: F.tone('lymph').text }), 4);
    e.capsBox = e.keep[e.keep.length - 1];
    if (G.zone) {
      const zc = F.caps(P, G.zone.x, G.zone.y, 'T-cell zone', { anchor: G.zone.anchor, fill: F.tone('lymph').text });
      zc.classList.add('lns-ctxlab');
      keepText(e, zc, 4);
      const deg = (q) => Math.atan2(q[1] - G.node.cy, q[0] - G.node.cx) / F.D2R, seat = e.zone.reduce((a, b) => (apart(deg(b), G.zone.ring) < apart(deg(a), G.zone.ring) ? b : a));
      const zh = el('path', { d: F.polyD(e.zone, true), class: 'lns-zone', fill: 'none', stroke: 'transparent', 'stroke-width': 8, 'pointer-events': 'stroke' }, e.hits);
      names.add(zh, nameOf('zone', F.tone('lymph').text, { pad: 0, at: () => [...seat, 0.1], gloss: fitGloss(NAMES.zone[1], 60) }));
    }
    const lab = (o, to, fill) => {
      const lb = F.label(P, { ...o, anchor: o.anchor || 'start', fill, to });
      e.keep.push(lb.box);
      return lb;
    };
    const ink = INK.type;
    e.labDC = lab(Lb.dc, null, F.tone('dc').text);
    // (the crowd need not keep out of its waiting place: that is off the zone, or the followed cell's label's)
    e.labWait = F.label(P, { ...Lb.dc, ...Lb.dc.wait, fill: F.tone('dc').text });
    for (const l of [e.labDC, e.labWait]) l.grp.classList.add('lns-dclab');
    const H = G.hev;
    e.labHev = lab(Lb.hev, (box) => { const [x, y] = F.leaderFrom(box, [H.x, H.y]), k = 1.02 / Math.hypot((x - H.x) / H.rx, (y - H.y) / H.ry); return [H.x + (x - H.x) * k, H.y + (y - H.y) * k]; }, ink);
    e.labHev.grp.classList.add('lns-ctxlab');
    const side = (c, t, w) => (box) => {
      const [x, y, d] = c.at(t), n = (d - 90) * F.D2R;
      const s = Math.sign(((box.x0 + box.x1) / 2 - x) * Math.cos(n) + ((box.y0 + box.y1) / 2 - y) * Math.sin(n)) || 1;
      return F.polar(x, y, (w(t) + 1) * s, d - 90);
    };
    lab(Lb.aff, side(e.affC, G.affTo, e.affHalf), ink).grp.classList.add('lns-ctxlab');
    lab(Lb.eff, side(e.effC, G.effTo, () => G.eff.w / 2), ink).grp.classList.add('lns-ctxlab');
    // the followed cell's label and the match's share one slot (one shows at a time)
    e.labTrack = lab(Lb.track, null, ink);
    e.labMatch = null;
    e.labTrack.grp.style.display = 'none';
  }
  /** the T-cell zone's outline as it shows: its tint's edge between the follicles, scalloped by them, open where it
   *  runs into the medulla at the hilum, and left out under the contact window */
  function zoneOutline() {
    const { w, h } = E.L, W = G.win, all = `M0,0H${w}V${h}H0Z`, grp = g(E.root), ink = { fill: 'none', stroke: INK.type, 'stroke-width': 1.5 };
    const clip = (d) => { const id = F.uid(grp, 'lnszo'); el('path', { d, 'clip-rule': 'evenodd' }, el('clipPath', { id }, grp)); return `url(#${id})`; };
    const fol = E.follicles.map((f) => F.circleD(f.x, f.y, f.r * 1.07)), [hx, hy] = E.hilum;
    const out = g(grp, run?.found ? { 'clip-path': clip(`${all}M${W.x - 1},${W.y - 1}h${W.w + 2}v${W.h + 2}h${-W.w - 2}Z`) } : {});
    el('path', { d: F.polyD(E.zone, true), ...ink }, g(out, { 'clip-path': clip(all + fol.join('') + F.circleD(hx, hy, G.node.ry * 0.3)) }));
    el('path', { d: fol.join(''), ...ink }, g(out, { 'clip-path': clip(F.polyD(E.zone, true)) }));
    return grp;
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
    e.oddsAt = { x, y: C.slot + 12, w: C.w };     // drawn when first opened (applyOddsView)
  }
  function drawTally(e, p, { x, y, w }) {
    const C = G.col;
    const tg = g(p, { class: 'lns-tally' });
    e.tallyCaps = F.caps(tg, x, y, TXT.tallyCaps, { fill: INK.type2 });
    e.tallyRight = F.text(tg, x + w, y, 'matches: 0', 'fk-gloss fk-num', { anchor: 'end', fill: INK.type });
    e.tallyNone = F.lines(tg, x, y + 24, F.wrap(TXT.tallyNone, w < 400 ? 48 : 90), 'fk-gloss', { fill: INK.type3 });
    // a fixed capacity: the plan picks a match the tally can show, so it must not depend on placement
    const rows = C.rows;
    e.tallyCap = C.cols * rows;
    e.tally = F.tally(tg, { x, y: y + 12, groups: [{ n: e.tallyCap, role: DOT }], cols: C.cols, cell: C.cell, gap: C.gap, shape: 'dot' });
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
      if (E.tallyMatch >= 0) E.tally.set(E.tallyMatch, DOT, { ring: false });
      if (mi >= 0) E.tally.set(mi, 'ink', { ring: F.tone('cd8').line });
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
    e.shareT = F.text(p, x, ty + box + 20, [[' ', 'fk-name', F.tone('dc').text], [' ', 'fk-gloss', INK.type2]]).children;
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
    E.shareT[0].textContent = `${n1} `; E.shareT[1].textContent = n2;
    // the dendritic cells themselves: one, ten, or a hundred on the tiles' own lattice, each level with its tile
    E.oddsDC.replaceChildren();
    const { x, y } = E.oddsDCAt, O = G.odds, tile = O.cell + O.gap, mid = y + (10 * tile - O.gap) / 2;
    if (dcs === 1) F.dendritic(E.oddsDC, { x: x + O.dc1 * 1.9, y: mid, r: O.dc1, arms: 6, seed: G.dc.seed, state: 'mature', emph: 'subject' });
    else {
      // the first carries its share deep, the rest wait pale; a hundred are four drawings, each used many times
      const ten = dcs === 10, [per, pitch, r] = ten ? O.dc10 : [10, tile, O.dc100], lift = pitch * (ten ? 1.12 : 1);
      const x0 = x + (ten ? r * 1.9 : O.cell / 2), y0 = mid - ((dcs / per - 1) * lift) / 2, defs = ten ? null : el('defs', {}, E.oddsDC);
      const cell = (p, i, cx, cy) => F.dendritic(p, { x: cx, y: cy, r, arms: 5, seed: [4, 7, 2, 9][i % 4], state: 'mature', emph: i === 0 ? 'subject' : 'context' });
      const ids = defs && [0, 1, 2, 3].map((i) => { const id = F.uid(E.oddsDC, 'lnsdc'); cell(g(defs, { id }), i, 0, 0); return id; });
      for (let i = 0; i < dcs; i++) {
        const cx = x0 + (i % per) * pitch, cy = y0 + Math.floor(i / per) * lift;
        if (defs) el('use', { href: `#${ids[i === 0 ? 0 : 1 + (i % 3)]}`, x: F.fx(cx), y: F.fx(cy) }, E.oddsDC); else cell(E.oddsDC, i, cx, cy);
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
    const S = G.strip, cmp = G.name === 'compact', { x: X, y, r, dc } = G.key;
    TXT.legend.forEach(([key, gl], i) => {
      const x0 = X[i];
      const q = g(p, { class: `lns-keyent lns-key${i}` });
      let w = 4.4 * r;
      if (i === 0) {
        F.tCell(q, { x: x0 + r, y, r, kind: 'cd4', state: 'naive', emph: 'context' });
        F.tCell(q, { x: x0 + 3.3 * r, y, r, kind: 'cd8', state: 'naive', emph: 'context' });
      } else {
        // a T cell at a small dendritic cell: pausing in its ring, or held, the ring round the contact
        const cx = x0 + dc * 1.8, D = F.dendritic(q, { x: cx, y, r: dc, arms: 5, seed: 7, state: 'mature', emph: 'subject' });
        const deg = notch(D, -10);
        if (i === 1) {
          const [ex, ey] = D.edge(deg, r + 4), T = F.tCell(q, { x: ex, y: ey, r, kind: 'cd4', state: 'naive', emph: 'context' });
          pauseRing(q, { x: T.x, y: T.y, r: r + 3 });
          w = ex + r + 5 - x0;
        } else {
          const k = r * 0.24, dk = F.dock(q, { a: { draw: F.tCell, r, kind: 'cd8', state: 'naive', emph: 'subject' }, b: D, ang: deg, pairs: [{ a: { pin: 'clone', shape: KEY, r: k }, b: { pin: 'key', shape: KEY, role: 'hot', r: k } }] });
          const [ex, ey] = dk.pairs[0].at, c = cmp ? 4 : 5, [px, py] = F.polar(dk.a.x, dk.a.y, r + c - 1, -48);
          F.recognition(q, { x: ex, y: ey, r: k * 2.7, line: 'cd8', chip: false });
          F.chip(q, { x: px, y: py, r: c, sign: 1, state: 'on' });
          w = dk.a.x + r + 5 - x0;
        }
      }
      if (cmp) {
        F.text(q, x0, S.y + 38, NAMES[key][0], 'fk-name', { fill: INK.type });
        if (gl) F.lines(q, x0, S.y + 55, gl, 'fk-gloss', { fill: INK.type2 });
      } else {
        const tx = x0 + w + 9;
        F.text(q, tx, y - (G.name === 'tablet' ? 3 : 2), NAMES[key][0], 'fk-name', { fill: INK.type });
        if (G.name === 'tablet') F.lines(q, tx, y + 14, gl, 'fk-gloss', { fill: INK.type2 });
        else F.text(q, tx, y + 15, gl.join(' '), 'fk-gloss', { fill: INK.type2 });
      }
      names.add(q, nameOf(key, INK.type, { pad: 2 }));
    });
  }

  // ---- the contact window: two receptors over the same peptide, close enough to see the fit. The match's loops close
  // round it; another killer's are stopped by its tallest residue, and the receptor rocks on it. The view cuts both
  // molecules short of their cells: the strip over them is in the T cell's blue, the one under them in the dendritic cell's green
  function drawWindow(e, W) {
    const mg = F.magnifier(e.winG, { x: W.x, y: W.y, w: W.w, h: W.h });
    const I = mg.inner, k = W.k, cmp = G.name === 'compact', x1 = W.x + W.w, y1 = W.y + W.h, mid = W.x + W.w / 2, yh = W.y + W.head, yf = y1 - W.foot;
    const wl = g(e.winG), blue = F.tone('cd8').wash, hair = { stroke: INK.lead, 'stroke-width': 1 };
    const off = G.name === 'desktop' ? [[G.col.x, 0, G.col.w, G.col.rule2]] : [];     // a card stays off the column's numbers
    const clip = F.uid(I, 'lnsw'), view = g(I, { 'clip-path': `url(#${clip})` });
    el('rect', { x: W.x, y: yh, width: W.w, height: yf - yh }, el('clipPath', { id: clip }, I));
    const lanes = W.lanes.map((lx, i) => {
      const fit = i === 0, cx = W.x + lx, at = (x, y) => [cx + x * k, yf + (y + W.low) * k];
      const mw = g(view), m = F.mhc1(mw, { x: cx, y: at(0, -8.5)[1], dir: -1, s: 10 * k, peptide: 'none', tm: false, labels: false }), tf = m.pep.getAttribute('transform');
      const tw = g(view, { class: fit ? 'lns-tcr' : 'lns-tcrx' });
      receptorHead(g(tw, { transform: fit ? tf : `${tf} translate(0 -13.6) rotate(5 -11 -88)` }), k, fit ? 'match' : 'other', fit ? 'subject' : 'context');
      // (the peptide before the loops, so that its outline shows whole, and the groove's near wall before the peptide)
      const pw = g(view, { class: 'lns-pep' }), nw = g(view);
      pw.append(m.pep); nw.append(m.front);
      peptideBeads(m.pep, k);
      const ringMhc = () => [...at(1, -69), 20 * k];
      for (const n of [mw, nw]) names.add(n, { ...nameOf('mhc', ROLE.self.text, { pad: 4, keepOut: off }), at: ringMhc });
      // (the other killer's card tells of its contact: it stays off the loops' ends, the peptide and the verdict)
      const contact = fit || !off.length ? [] : [[mid, at(0, -96)[1], W.w / 2, y1 - at(0, -96)[1]]];
      names.add(tw, { ...nameOf(fit ? 'tcr' : 'tcrX', ROLE.ink.text, { pad: 4, keepOut: [...off, ...contact] }), at: () => [...at(0, fit ? -105 : -119), 26.5 * k] });
      names.add(pw, nameOf('pep', ROLE.hot.text, { pad: 2, keepOut: off }));
      return { fit, at };
    });
    el('rect', { x: W.x - 2, y: W.y - 2, width: W.w / 2 + 2, height: W.head + 2, fill: blue, class: 'fk-ground' }, I);
    el('rect', { x: mid, y: W.y - 2, width: W.w / 2 + 2, height: W.head + 2, fill: F.mix(blue, INK.paper, 0.4), class: 'fk-ground' }, I);
    el('rect', { x: W.x - 2, y: yf, width: W.w + 4, height: W.foot + 2, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
    for (const y of [yh, yf]) el('line', { x1: W.x, x2: x1, y1: y, y2: y, ...hair }, I);
    el('line', { x1: mid, x2: mid, y1: W.y, y2: y1, ...hair }, I);
    lanes.forEach(({ fit, at }, i) => {
      const tx = (fit ? W.x : mid) + 10;
      F.caps(wl, tx, W.y + (cmp ? 15 : 19), TXT.win[i][0], { fill: fit ? F.tone('cd8').text : INK.type2 });
      F.text(wl, tx, y1 - (cmp ? 6.5 : 9), TXT.win[i][1], 'fk-gloss', { fill: fit ? INK.type : INK.type2 });
      if (!fit) return;
      F.chip(wl, { x: mid - W.head / 2, y: W.y + W.head / 2, r: cmp ? 6 : 7.5, sign: 1, state: 'on' });
      F.text(wl, at(-29.5, 0)[0], at(0, -118)[1], TXT.winParts[0], 'fk-gloss', { anchor: 'end', fill: F.tone('cd8').text });
      F.text(wl, at(-29.5, 0)[0], at(0, -73)[1], TXT.winParts[1], 'fk-gloss', { anchor: 'end', fill: ROLE.hot.text });
    });
    return mg;
  }

  // ---- the band: the match, a day or two later, dividing (in the strip, in place of the key)
  function drawBand(e) {
    const p = e.bandG, cmp = G.name === 'compact', { y: yc, r, title, end } = G.band;
    const yn = yc + (cmp ? 33 : r * 2 + 19);
    F.caps(p, title[0], title[1], TXT.later, { fill: F.tone('cd8').text });
    e.bandParts = [];
    const part = () => { const q = g(p); e.bandParts.push(q); return q; };
    const tip = r * 0.5, blast = (q, x, y, i) => F.tCell(q, { x, y, r, kind: 'cd8', state: 'activated', polarity: -70 + i * 97, seed: 2 + i, emph: 'subject' });
    // the held cell, a day or two skipped, then its divisions, every cell of one size
    let x = title[0] + r * 0.9;
    F.tCell(part(), { x, y: yc, r: r * 0.9, kind: 'cd8', state: 'naive', emph: 'subject' });
    const s0 = x + r + tip, s1 = s0 + (cmp ? 66 : 100), sk = part();
    skipMark(sk, { x0: s0, x1: s1, y: yc });
    F.text(sk, cmp ? title[0] : (s0 + s1) / 2, cmp ? yn : yc + 22, TXT.skip, 'fk-gloss', { anchor: cmp ? 'start' : 'middle', fill: INK.type2 });
    const step = () => { const q = part(), x0 = x; x += cmp ? 12 : 20; F.arrow(q, [[x0, yc], [x, yc]], { w: 1.2 }); x += tip; };
    x = s1 + tip + r * 1.7;
    const c2 = part();
    F.tCell(c2, { x, y: yc, r: r * 1.7, kind: 'cd8', state: 'dividing', ang: -20, emph: 'subject' });
    F.text(c2, x, yn, '2', 'fk-name', { anchor: 'middle' });
    x += r * 1.7 + tip;
    step();
    const cluster = (cols, n) => {
      const q = part(), pitch = r * 2.12, x0 = x + r;
      for (let i = 0; i < 2 * cols; i++) { const c = i % cols, top = i < cols; blast(q, x0 + c * pitch + (top ? 0 : r * 0.3), yc + (top ? -1 : 1) * r * 1.02 + (c % 2 ? r * 0.16 : 0) * (top ? -1 : 1), i); }
      F.text(q, x0 + ((cols - 1) * pitch) / 2, yn, n, 'fk-name', { anchor: 'middle' });
      x = x0 + (cols - 1) * pitch + r * 1.3 + tip;
      return q;
    };
    cluster(2, '4');
    step();
    const c8 = cluster(4, cmp ? '8 shown' : '8');
    c8.classList.add('lns-copy');
    names.add(c8, nameOf('copy', F.tone('cd8').text, { pad: 0 }));
    const t8 = part();
    if (cmp) F.text(t8, end[0], end[1], 'real: thousands within days', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    else if (G.name === 'tablet') F.lines(t8, x + 4, end[1], TXT.eight, 'fk-name', { lh: 18, fill: INK.type });
    else F.text(t8, Math.max(end[0], x + 4), end[1], TXT.eight.join(' '), 'fk-name', { fill: INK.type });
  }

  // ================================================================ per-frame: the crowd, the dendritic cell, the marks
  function resetMarks() {
    if (!E) return;
    E.trackArt?.replaceChildren(); E.trackHit?.setAttribute('d', ''); if (E.trackHit) E.trackHit.style.display = 'none';
    E.trailG.replaceChildren(); E.matchG.replaceChildren(); E.conn.replaceChildren(); E.winG.replaceChildren(); E.bandG.replaceChildren();
    F.setAlpha([E.conn, E.winG, E.bandG, E.legendG], 1);
    E.trackShown = 0; E.matchCell = null; E.trailPaths = null; E.clear = [];
    for (const n of E.root.querySelectorAll('[data-lns-hid]')) { n.style.display = ''; n.removeAttribute('data-lns-hid'); }
    eCrowd = 1;
    if (E.labTrack) E.labTrack.grp.style.display = 'none';
    E.labMatch = null;
  }
  /** whether a crowd cell's middle lies under the contact window, or within m px of it */
  const under = (v, m) => { const W = G.win; return v.x > W.x - m && v.x < W.x + W.w + m && v.y > W.y - m && v.y < W.y + W.h + m; };
  /** the crowd's keyboard stops: the shown cell of each kind nearest G.stop. The crowd gives a kind's stop to the first
   *  of its cells that shows, so the others step aside while it is asked */
  function bindStops() {
    if (!cr || !run) return;
    const T = run.views, far = (v) => Math.hypot(v.x - G.stop[0], v.y - G.stop[1]);
    const free = (v) => !v.hidden && v.alpha > 0.9 && !(run.found && under(v, G.tr + 9));
    const best = ['cd4', 'cd8'].map((k) => T.filter((v) => v.kind === k && free(v)).reduce((a, b) => (!a || far(b) < far(a) ? b : a), null));
    for (const v of [...T, ...run.out]) v.stopWas = v.hidden;
    for (const v of [...T, ...run.out]) if (!best.includes(v)) v.hidden = true;
    cr.agents = run.list;
    for (const v of [...T, ...run.out]) v.hidden = v.stopWas;
  }
  // the crowd steps back to faint while the match is the subject (shown, then held)
  const crowdTarget = () => (run.found ? 0 : run.revealed ? 0.15 : 1);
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
      const a = r.agents[i], v = r.views[i];
      let al = Math.min(1, (r.t - a.born) / FADE_IN);
      if (a.st === 4) al = Math.min(al, (Math.hypot(a.x - G.exit[0], a.y - G.exit[1]) - EXIT_R) / 34);
      v.alpha = clamp(al, 0, 1);
      v.hidden = ((r.found || r.revealed) && i === r.M) || v.alpha <= 0.02;
      v.e = i === fi && folOn ? 2 : eCrowd;
    }
    const spreadAll = dt == null || !r.laid;
    spread(spreadAll ? 10 : 2, spreadAll ? 0 : 0.94, folOn ? fi : -1);
    r.laid = true;
    // once the window is up, a cell under it shows nowhere and answers to nothing, and one wedged in under its lines or
    // the match gives way
    if (r.covered) for (const v of r.views) if (!v.hidden) v.hidden = under(v, -G.tr) || E.clear.some(([x0, y0, x1, y1, w]) => toSeg([v.x, v.y], [x0, y0, x1, y1]) < w + v.rr - 2.5);
    for (const c of r.out) {
      c.hidden = c.s < 0;
      if (c.hidden) continue;
      const [x, y, d] = E.effC.at(c.s / E.effC.len);
      [c.x, c.y] = F.polar(x, y, c.off * Math.max(0, G.eff.w / 2 - G.tr - 3.5), d + 90);
      c.alpha = clamp(c.s / 14, 0, 1); c.e = eCrowd;
    }
    for (const q of r.ringPool) {
      if (q.hidden) continue;
      if (q.cell) { q.x = q.cell.x; q.y = q.cell.y; }
      if (q.cell && q.cell.a.st === 1) { q.alpha = Math.max(r.found ? 0.22 : 0.4, eCrowd); continue; }
      q.cell = null;
      if (dt == null) { q.hidden = true; continue; }
      q.life -= dt;
      q.alpha = clamp(q.life / 0.45, 0, 1) * Math.max(r.found ? 0.22 : 0.4, eCrowd);
      if (q.life <= 0) q.hidden = true; else moving = true;
    }
    return moving;
  }
  function syncAll(force = false) {
    if (!run || !E) return;
    // context names give way while the match is fast-forwarded; once it is found (and in every still) they stay
    E.root.classList.toggle('lns-quiet', run.revealed && !run.found && !run.still);
    placeDC(RM() || run.still ? 1 : smooth(run.t / SETTLE));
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
    if (pts.length > 1) el('path', { d: F.polyD(pts), fill: 'none', stroke: ink, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, E.trackArt);
    // one dot per equal time step, open coming in and filled going out; the pause is one place, ringed
    pts.forEach(([x, y], k) => { if (k !== fol.contactK) el('circle', { cx: F.fx(x), cy: F.fx(y), r: 3, fill: k < fol.contactK ? INK.paper : ink, stroke: ink, 'stroke-width': 1.3 }, E.trackArt); });
    if (n > fol.contactK) { const [x, y] = fol.pts[fol.contactK]; el('circle', { cx: F.fx(x), cy: F.fx(y), r: 4.4, fill: INK.paper, stroke: ink, 'stroke-width': 1.3 }, E.trackArt); el('circle', { cx: F.fx(x), cy: F.fx(y), r: 1.6, fill: ink }, E.trackArt); }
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
      if (!r.found && E.matchCell) { E.matchG.replaceChildren(); E.trailG.replaceChildren(); E.matchCell = null; E.trailPaths = null; names.sync(); }
      return;
    }
    // (drawn whole, at the plate's edge too, and larger than its walk's mark, so its receptors are kept off the follicles)
    const w = r.agents[r.M], rim = G.mr * 1.85, a = { x: clamp(w.x, rim, E.L.w - rim), y: w.y };
    for (let n = 0; n < 3; n++) for (const f of E.follicles) {
      const dx = a.x - f.x, dy = a.y - f.y, d = Math.hypot(dx, dy) || 1, min = f.r * 1.08 + G.mr * 1.5;
      if (d < min) { a.x = f.x + (dx / d) * min; a.y = f.y + (dy / d) * min; }
    }
    if (!E.matchCell) {
      // its label: in the slot nearest the match now (a slot on the plate, or one the crowd keeps out of)
      const Lm = G.lab.match;
      const avoid = [E.labDC.box, E.capsBox].filter(Boolean);
      const crossesDC = (p) => { for (let k = 1; k < 20; k++) { const u = k / 20, x = p.x + (a.x - p.x) * u, y = p.y + (a.y - p.y) * u; if (avoid.some((db) => x > db.x0 - 4 && x < db.x1 + 4 && y > db.y0 - 4 && y < db.y1 + 4)) return true; } return false; };
      const slot = G.matchSlots.slice().sort((p, q) => (crossesDC(p) - crossesDC(q)) || Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
      E.labMatch = F.label(E.matchG, { x: slot.x, y: slot.y, anchor: slot.anchor || 'start', name: Lm.name, gloss: Lm.gloss, fill: F.tone('cd8').text });
      E.matchCell = g(E.matchG);
      matchCell(E.matchCell, { r: G.mr });
      names.add(E.matchCell, nameOf('match', F.tone('cd8').text));
      names.sync();
    }
    E.matchCell.setAttribute('transform', `translate(${F.fx(a.x)} ${F.fx(a.y)})`);
    drawTrail([a.x, a.y]);
    E.clear = [[a.x, a.y, a.x, a.y, G.mr + 3]];
    E.labMatch.retarget(rimToward(a, E.labMatch.box, G.mr + 0.5));
  }
  /** the match's walk so far, ending at `end`: a line that fades into its past, left out under a window W; on phones, once
   *  the window is up, its past starts clear of the dendritic cell's name and the leader's end there */
  function drawTrail(end, W = null) {
    const ink = F.tone('cd8').line, P = [...run.trail, end], n = P.length;
    if (!E.trailPaths) {
      E.trailPaths = [0.74, 0.48, 0.12].map((k) => el('path', { d: '', fill: 'none', stroke: F.mix(ink, F.GROUND.zone, k), 'stroke-width': 1.5, 'stroke-dasharray': '4 3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, E.trailG));
      E.trailHit = el('path', { d: '', fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, E.trailG);
      names.add(E.trailHit, nameOf('trail', INK.type, { pad: 0 }));
    }
    const a = Math.max(0, n - 40), b = Math.max(0, n - 18), N = W && G.name === 'compact' ? E.labDC.box : null;
    const from = N ? P.slice(0, b).findLastIndex(([x, y]) => x > N.x0 - 34 && x < N.x1 + 14 && y > N.y0 - 14 && y < N.y1 + 14) + 1 : 0;
    [[from, Math.max(from, a)], [Math.max(from, a), b], [b, n - 1]].forEach(([i, j], k) => E.trailPaths[k].setAttribute('d', j > i ? lineOutside(P.slice(i, j + 1), W) : ''));
    E.trailHit.setAttribute('d', lineOutside(P.slice(from), W));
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
    // it docks in the notch nearest to where it touched
    r.held = { x: a.x, y: a.y, deg: notchBy(E, Math.atan2(a.y - G.dc.y, a.x - G.dc.x) / F.D2R) };
    E.root.classList.remove('lns-quiet');
    drawHeld();
    setPhase(2);
    ctx.announce(`Match found after ${fmtN(r.foundAfter)} contacts. Its receptor fits, so it stays for about half a day; on the second day it starts dividing: 8 shown, in reality thousands within days.`);
    openOdds(false);
    updateReadouts(true);
  }
  function drawHeld() {
    const r = run, h = r.held;
    E.matchG.replaceChildren(); E.trailG.replaceChildren(); E.matchCell = null; E.trailPaths = null; E.labMatch = null;
    const quiet = RM() || r.still;
    const tl = gsap.timeline({ paused: true });
    const pin = E.dcPins.find((q) => q.deg === h.deg).grp;
    pin.style.display = 'none'; pin.setAttribute('data-lns-hid', '');
    const k = G.mr * 0.24, dk = F.dock(E.matchG, {
      a: { draw: F.tCell, r: G.mr, kind: 'cd8', state: 'naive', emph: 'subject', seed: 2 }, b: E.dcHost, ang: h.deg,
      pairs: [{ a: { pin: 'clone', shape: KEY, r: k }, b: { pin: 'key', shape: KEY, role: 'hot', r: k } }],
    });
    names.add(dk.lifted, nameOf('held', F.tone('cd8').text));
    drawTrail([dk.a.x, dk.a.y], G.win);
    tl.fromTo(dk.lifted, { x: h.x - dk.a.x, y: h.y - dk.a.y }, { x: 0, y: 0, duration: 0.5, ease: F.EASE.move }, 0);
    // the contact, ringed, and from its ring the window's lines
    const W = G.win, [cx, cy] = dk.pairs[0].at, rr = k * 2.7;
    const ends = (...tie) => tie.map((q) => [clamp(cx + q, W.x + 4, W.x + W.w - 4), W.y + W.h]);
    const src = F.sourceRing(E.conn, { x: cx, y: cy, r: rr, to: W.tie ? ends(...W.tie) : W });
    src.ring.style.display = 'none';     // the recognition ring takes its place
    const read = () => src.lines.map((ln) => ['x1', 'y1', 'x2', 'y2'].map((q) => Number(ln.getAttribute(q))));
    if (W.tie) {     // the window is close above: its lines spread from W.tie as far as it takes to pass the docked match and the dendritic cell's arms
      const [l0, r0] = W.tie;
      let best = W.tie, least = Infinity;
      const behind = ([x0, y0, x1, y1]) => { let k = 0; for (let i = 0; i < 40; i++) k += F.I.inPoly(E.dcPoly, x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * i) / 40) ? 1 : 0; return k; };   // (how much of a line one of the dendritic cell's arms hides)
      for (let l = l0 - 24; l <= l0 + 64; l += 4) for (let q = l + 48; q <= l + 100; q += 4) {
        src.set({ to: ends(l, q) });
        const c = read().reduce((sum, ln) => sum + 4 * Math.max(0, G.mr + 2.5 - toSeg([dk.a.x, dk.a.y], ln)) + 0.8 * behind(ln), 0.05 * (Math.abs(l - l0) + Math.abs(q - r0)));
        if (c < least) { least = c; best = [l, q]; }
      }
      src.set({ to: ends(...best) });
    }
    const lines = read();
    const rec = { grp: g(E.matchG) }, cr = Math.max(5.5, G.mr * 0.42);
    F.recognition(rec.grp, { x: cx, y: cy, r: rr, line: 'cd8', chip: false });
    // its "+" beside the match, where it is clear of the dendritic cell, the lines and the walk that led here
    const T = [...r.trail.slice(-4), [dk.a.x, dk.a.y]], walked = T.slice(1).map((q, i) => [...T[i], ...q]);
    // (on phones, where the window's lines close in on the match, above it too)
    const [px, py] = [...(W.tie ? [0, 15, 30] : []), 60, 75, 90, 105, 120, 135, 150, 165].flatMap((q) => [q, -q]).map((q) => F.polar(dk.a.x, dk.a.y, G.mr + cr + 2, h.deg + q))
      .map((q) => [...q, Math.min(...E.dcPoly.map((u) => Math.hypot(u[0] - q[0], u[1] - q[1])), ...[...lines, ...walked].map((l) => toSeg(q, l)))]).sort((a, b) => b[2] - a[2])[0];
    F.chip(rec.grp, { x: px, y: py, r: cr, sign: 1, state: 'on' });
    tl.fromTo(rec.grp, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: F.EASE.fade }, 0.4);
    E.clear = [[dk.a.x, dk.a.y, dk.a.x, dk.a.y, G.mr + 2], [px, py, px, py, cr + 1], ...lines.map((l) => [...l, 1.5])];
    drawWindow(E, W);
    hideUnder(W);
    tl.fromTo([E.conn, E.winG], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: F.EASE.fade }, 0.5);
    tl.call(() => { r.covered = true; }, null, 1);
    // the strip: a day or two later, it divides (the key gives way)
    drawBand(E);
    tl.to(E.legendG, { autoAlpha: 0, duration: 0.3, ease: F.EASE.fade }, 0.9);
    tl.fromTo(E.bandG, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: F.EASE.fade }, 1.15);
    E.bandParts.forEach((q, i) => tl.fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: F.EASE.fade }, 1.3 + i * 0.32));
    r.matchTl = tl;
    if (quiet || !ctx.visible || document.hidden) tl.progress(1); else { tl.eventCallback('onComplete', () => names.sync()); tl.play(); }
    names.sync();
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
      if (oddsOpen && !E.tiles) drawOdds(E, E.oddsG, E.oddsAt);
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
      placeDC(smooth(run.t / SETTLE));
      if (run.t >= SETTLE) run.dcSettled = true;
    }
    // a card that follows a cell closes when the cell goes under the window
    const c = names.current;
    if (run.covered && c?.kind.startsWith('crowd:') && under({ x: c.at()[0], y: c.at()[1] }, 0)) names.hide();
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
    clearValves(r.out);
    syncAll(true);
    bindStops();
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
      if (nearPts(b, E.nodePoly, 3)) out.push(`${s}: node rim`);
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
