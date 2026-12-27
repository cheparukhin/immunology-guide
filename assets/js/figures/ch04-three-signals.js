// ch04-three-signals · Figure 4.5 "Two-factor authentication, plus signal 3", on the Focus kit
// (assets/js/focus/). FIGURE-AUDIT §1: explorer; §2 A: no CTLA-4 sequel, one line to Chapter 5;
// §2 D: the kit's lymph node and division move.
//
// Read like an equation: a lymph node at cell scale, where a dendritic cell meets one naive killer
// T cell; the contact magnified into one window of three titled channels (signal 1 recognition,
// signal 2 confirmation, signal 3 instruction), each with its verdict under it in ch05-brakes'
// ledger vocabulary; below, the outcome, and the T cell's copies counted in eight places under
// "Divisions: N". The window's T-cell side is named for the docked cell's state (naive, anergic,
// activated; desktop and tablet, "T cell" on the phone). Two dendritic cells live in the node
// throughout: a quiet one (immature look, little B7) and an alarmed one (mature, much B7), so the
// alarmed cell of step 2 is visibly another cell that arrived alarmed, not the quiet one maturing in
// place. Each has a T cell of its own, flattened on that cell's surface where it docks, between its
// processes and not over them; activated, it swells to a dome on that contact. The source ring sits on
// the contact, and its two lines run behind the cells to the stretch of the window's edge that faces it.
//   Step 1  a naive T cell docks on the quiet cell: signal 1 alone. Its colour drains to grey
//           (anergic: alive, its receptors kept, switched off); no copies.
//   Step 2  that cell stays on stage, faint; a fresh naive T cell docks on the alarmed cell:
//           signals 1 + 2. It activates and divides twice: 4 copies, multiplying poorly.
//   Step 3  the same encounter replayed from one fresh T cell, with the alarmed cell's cytokines
//           crossing at the contact with signals 1 and 2 (during priming): signal 3. The tally
//           restarts and every division is armed: 8 effector killers.
// Free play (switches and presets, live from the start): each change replays one fresh encounter
// on its own timeline, at the alarmed cell when signal 2 is on, else at the quiet one. Without signal 1
// the T cell touches and moves on, leaving a pale trace in the source ring, where the window looks.
// Captions are the draft's (content/drafts/04-presentation.md). Hover, tap or keyboard names every
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
import * as F from '../focus/index.js';

const ID = 'ch04-three-signals';
const { INK, ROLE } = F;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ states
const STEP_S = [{ s1: true, s2: false, s3: false }, { s1: true, s2: true, s3: false }, { s1: true, s2: true, s3: true }];
const PRESETS = {
  alarmed: { s1: true, s2: true, s3: true, pep: 'foreign' },
  self: { s1: true, s2: false, s3: false, pep: 'self' },
  tumor: { s1: true, s2: false, s3: false, pep: 'tumor' },
};
const outcomeOf = (S) => (!S.s1 ? 'ignore' : !S.s2 ? 'anergy' : !S.s3 ? 'active' : 'briefed');
const DIVS = { ignore: 0, anergy: 0, active: 2, briefed: 3 };
const MHC_KIND = { foreign: 'foreign', self: 'self', tumor: 'neo' };

// ------------------------------------------------------------------ text (captions are the draft's)
// the window's T-cell side, named for the docked cell's state (compact: "T cell", true in every state)
const HDR = { naive: 'Naive killer T cell', anergic: 'Anergic T cell', active: 'Activated T cell' };
const TITLES = [['Signal 1', 'Recognition'], ['Signal 2', 'Confirmation'], ['Signal 3', 'Instruction']];
const STATUS = [
  { name: 'TCR (signal 1)', on: 'receptor fits peptide', off: 'no match' },
  { name: 'CD28 (signal 2)', on: 'CD28 binds B7', off: 'too little B7' },
  { name: 'Cytokines (signal 3)', on: 'instructive cytokines', off: 'no cytokines' },
];
const STATUS_C = [
  { on: ['receptor fits', 'peptide'], off: ['no match'] },
  { on: ['CD28 binds B7'], off: ['too little B7'] },
  { on: ['instructive', 'cytokines'], off: ['no cytokines'] },
];
const CARD = {
  ignore: { title: 'Walks on by', badge: null, line: 'Without recognition the other signals count for nothing: the T cell leaves unchanged.' },
  anergy: { title: 'Unresponsive (anergic)', badge: 'no', line: 'It will not respond for a long time, even to proper presentation later. Some such cells divide briefly and die instead.' },
  active: { title: 'Activated', badge: 'yes', line: 'Without instructive cytokines, its copies can drift toward tolerance.' },
  briefed: { title: 'Activated and instructed', badge: 'yes', line: 'Cytokines received during priming tell the T cell what its copies become.' },
};
const EXTRA = {
  anergy: 'Cytokines cannot replace the missing confirmation.',
  selfOn: 'A self-reactive T cell, activated: the first step toward autoimmunity.',
};
const THOUGHT = 'Thought experiment: one alarm raises B7 and these cytokines together.';
const COPIES = {
  caps: { none: 'Copies made', active: 'Activated T cells', briefed: 'Effector killers' },
  gloss: {
    ignore: 'No recognition, so no copies.',
    anergy: 'No IL-2 made, so no copies.',
    active: '4 copies: without signal 3 they multiply poorly.',
    briefed: '8 copies, each armed with lytic granules.',
  },
};
// the line under the caption in free play (it replaces the step caption)
const SCEN = {
  alarmed: 'An alarmed dendritic cell gives all three signals: the T cell activates, divides, and its daughters become effector killer T cells.',
  self: 'A quiet dendritic cell showing a harmless self-protein gives recognition without confirmation, so the self-reactive T cell becomes anergic. This is one way tolerance is kept outside the thymus.',
  tumor: 'A quiet dendritic cell carrying tumor debris gives recognition without confirmation, so the T cells that could attack the tumor become anergic instead.',
};
const OUT_LINE = {
  ignore: 'Without signal 1 there is no recognition, so confirmation and cytokines count for nothing: the T cell walks on by.',
  anergy: 'Recognition without confirmation leaves the naive T cell unresponsive (anergic).',
  active: 'Recognition plus confirmation: the T cell activates and divides, but without instructive cytokines its copies multiply poorly and do not become effector killer T cells.',
  briefed: 'All three signals: the T cell activates, divides, and its daughters become effector killer T cells.',
};
const OUT_MORE = {
  thought: 'Cytokines cannot replace the missing confirmation. (A thought experiment: in a real dendritic cell, one alarm raises B7 and these cytokines together.)',
  self: 'Here the receptor fits a self peptide: an alarmed dendritic cell showing self can activate a self-reactive T cell that escaped the thymus, one way autoimmunity can begin.',
  tumor: 'With confirmation as well, the T cells that recognize the tumor are activated instead.',
};

// name cards: a name and one to three short lines (functions are read when the card opens)
const NAMES = {
  dcQ: ['Quiet dendritic cell', 'Reached the node with no alarm: semi-mature, showing peptides on MHC but little B7.'],
  dcA: ['Alarmed dendritic cell', 'Its sensors detected danger before it left the tissue: much B7, and, depending on what it detected, IL-12 and type I interferons.'],
  ctxT: ['Other naive T cells', 'Their receptors fit other peptides, so they pass by.'],
  fol: ['B-cell follicle', 'Where B cells gather; T cells keep mostly outside it.'],
  tNaive: ['Naive killer T cell', 'A CD8 T cell that has never met its peptide. Its receptor fits the peptide shown here.'],
  tSelf: ['Naive killer T cell, self-reactive', 'Its receptor fits a self peptide: a cell the thymus missed.'],
  tAnergic: ['Anergic T cell', 'Recognized its peptide without confirmation. Alive, receptors kept, but switched off: no IL-2, no division.'],
  tParked: ['Anergic T cell, from step 1', 'Still alive and still switched off.'],
  tActive: ['Activated T cell', 'Got both factors: it swells, makes IL-2 and divides.'],
  tGone: ['Naive killer T cell', 'Its receptor did not fit, so it moves on to the next dendritic cell.'],
  tcr: ['T-cell receptor', 'Reads the peptide held in the MHC groove: signal 1.'],
  mhc: ['MHC class I', 'Holds a peptide in its groove for the T-cell receptor to read.'],
  cd8: ['CD8', 'The co-receptor: binds the side of MHC class I and steadies the contact.'],
  cd28: ['CD28', 'The confirmation receptor: bound to B7 it sends signal 2, the “+”.'],
  b7: ['B7', 'CD80 and CD86 on the dendritic cell, raised many times over by an alarm.'],
  b7low: ['B7, too little', 'A quiet dendritic cell carries some B7, too little to engage CD28 enough.'],
  ckr: ['Cytokine receptors', 'On the T cell; bound by instructive cytokines, they carry signal 3.'],
  il12: ['IL-12', 'A cytokine from the dendritic cell: it instructs killer T cells to become effectors.'],
  ifn: ['Type I interferon', 'An alarm cytokine (Chapter 2) that also instructs killer T cells.'],
  info: ['Signal 3 cytokines', 'Mainly IL-12 and type I interferons.'],
  copy: ['Copy of the T cell', 'Activated, but without signal 3 it multiplies poorly.'],
  copyA: ['Effector killer T cell', 'A copy armed with lytic granules, ready to kill.'],
};
const MHC_GLOSS = {
  foreign: 'Holds a foreign peptide from what the dendritic cell took up in the tissue.',
  self: 'Holds a self peptide, from one of the body’s own proteins.',
  tumor: 'Holds a tumor peptide (a neoantigen) from the debris it took up.',
};

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 704 }, tablet: { w: 600, h: 820 }, compact: { w: 328, h: 940 } };
// the two dendritic cells, by seeds whose upper side is broad enough for a T cell to sit on (dock: that side, in
// degrees) and open to the right of it, where the source ring's lines leave; seat: how far to the right of the cell's
// middle that side lies, midway between two processes; endo: where swallowed debris lies, and its size, beside the
// nucleus (in radii)
const DC = { Q: { arms: 5, seed: 16, state: 'immature', dock: -99, endo: [0.5, 0.5, 0.23] }, A: { arms: 4, seed: 23, state: 'mature', dock: -90, seat: 0.28, endo: [0.46, 0.4, 0.22] } };
// the three channels' shares of the window: signals 2 and 3 each stand two receptors side by side
const SHARE = [0.3, 0.33, 0.37];

// from, exit: where a T cell comes from and leaves to, as offsets from its dock. cone: the two points of the
// window's edge that the source ring's lines run to, for each cell's contact. pins: [deg, kind] on the surface of
// each dendritic cell, clear of the dock; card: how many characters wide a dendritic cell's name card is, to stand
// clear of the T cell docked on it; ck: where cytokines stand at cell scale, in T-cell radii from the contact
const PINS = {
  Q: [[-10, 'mhc'], [70, 'mhc'], [126, 'b7'], [196, 'mhc']],
  A: [[-6, 'b7'], [22, 'mhc'], [62, 'b7'], [96, 'mhc'], [122, 'b7'], [168, 'mhc'], [191, 'b7']],
};
const CK = {
  Q: [[-0.98, 0, 'c'], [-1.2, 0.3, 'i'], [-1.42, -0.1, 'c'], [-1.66, 0.24, 'i']],
  A: [[-2.16, -0.36, 'c'], [-1.87, -0.56, 'i'], [-1.7, -0.2, 'c'], [-1.98, -0.05, 'i']],
};
function geom(name) {
  if (name === 'compact') {
    return {
      name, narrow: true,
      interior: { y: 56, h: 288, seed: 310 },   // a mesh clear of the labels and leaders
      lnCaps: { x: 16, y: 36, anchor: 'start' },
      rT: 27.5, ctxR: 13, ringR: 16,
      Q: { x: 240, y: 220, r: 36 }, A: { x: 110, y: 213, r: 37 },
      aim: { T1: -80, T2: -88, Q: 100, A: 78, goneQ: -122, goneA: -74 },
      fromQ: [44, -46], fromA: [-44, -46], exitQ: [-79, -16], exitA: [-81, -6],
      cone: { Q: [[80, 366], [312, 366]], A: [[16, 366], [262, 366]] },
      ctx: [[304, 172, 0], [28, 222, 30]],
      lab: {
        t1n: { x: 312, y: 82, anchor: 'end', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
        t1a: { x: 258, y: 82, anchor: 'middle', name: 'Anergic', gloss: ['receptors kept'] },
        t1p: { x: 256, y: 74, anchor: 'middle', name: 'Anergic', gloss: ['from step 1'] },
        q: { x: 214, y: 310, anchor: 'middle', name: 'Quiet dendritic cell', gloss: ['little B7'] },
        a: { x: 128, y: 306, anchor: 'middle', name: 'Alarmed dendritic cell', gloss: ['much B7'] },
        t2: { x: 16, y: 86, anchor: 'start', name: 'Activated T cell', gloss: [] },
        t2i: { x: 16, y: 86, anchor: 'start', name: 'Activated T cell', gloss: [] },
        tFreeQ: { x: 258, y: 82, anchor: 'middle' }, tFreeA: { x: 16, y: 82, anchor: 'start' },
        tGoneQ: { x: 16, y: 72, anchor: 'start' }, tGoneA: { x: 16, y: 72, anchor: 'start' },
        dFreeQ: { x: 214, y: 310, anchor: 'middle' }, dFreeA: { x: 128, y: 306, anchor: 'middle' },
      },
      win: { x: 16, y: 366, w: 296, h: 162, s: 4.6, tFace: 42 },
      conn: 'top', card: 46,
      titles: { below: true, y: 550 },
      verd: { mode: 'center', y: 592 },
      note: null,
      divider: { y: 653, x0: 16, x1: 312 },
      copies: { x: 16, y: 682, places: row8(31.2, 714, 37.9), r: 13.2, glossY: 753, chars: 52, readX: 312, readY: 682, readAnchor: 'end', readCls: 'fk-head' },
      out: { x: 16, y: 798, chars: 52 },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true,
      interior: { y: 58, h: 256, seed: 199 },
      lnCaps: { x: 16, y: 38, anchor: 'start' },
      rT: 28, ctxR: 15, ringR: 17,
      Q: { x: 396, y: 206, r: 37 }, A: { x: 200, y: 206, r: 38 },
      aim: { T1: -30, T2: 210, Q: 92, A: 78, goneQ: 58, goneA: 118 },
      fromQ: [70, -34], fromA: [-70, -34], exitQ: [104, 4], exitA: [-114, 0],
      cone: { Q: [[226, 336], [496, 336]], A: [[16, 336], [380, 336]] },
      ctx: [[306, 96, 0], [566, 268, 20]],
      lab: {
        t1n: { x: 456, y: 100, anchor: 'start', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
        t1a: { x: 456, y: 100, anchor: 'start', name: 'Anergic', gloss: ['receptors kept', 'no IL-2: no division'] },
        t1p: { x: 456, y: 100, anchor: 'start', name: 'Anergic', gloss: ['from step 1'] },
        q: { x: 384, y: 284, anchor: 'middle', name: 'Quiet dendritic cell', gloss: ['no danger seen: little B7'] },
        a: { x: 200, y: 284, anchor: 'middle', name: 'Alarmed dendritic cell', gloss: ['detected danger: much B7'] },
        t2: { x: 146, y: 108, anchor: 'end', name: 'Activated T cell', gloss: ['a fresh cell, primed'] },
        t2i: { x: 146, y: 108, anchor: 'end', name: 'Activated T cell', gloss: ['primed and instructed'] },
        tFreeQ: { x: 456, y: 100, anchor: 'start' }, tFreeA: { x: 146, y: 108, anchor: 'end' },
        tGoneQ: { x: 516, y: 200, anchor: 'middle' }, tGoneA: { x: 84, y: 200, anchor: 'middle' },
        dFreeQ: { x: 384, y: 284, anchor: 'middle' }, dFreeA: { x: 200, y: 284, anchor: 'middle' },
      },
      win: { x: 16, y: 336, w: 568, h: 208, s: 6.2, tFace: 50 },
      conn: 'top', card: 70,
      titles: { below: true, y: 568 },
      verd: { mode: 'left', y: 614 },
      note: null,
      divider: { y: 642, x0: 16, x1: 584 },
      out: { x: 16, y: 670, chars: 52 },
      copies: { x: 316, y: 670, places: row8(330, 706, 34.3), r: 11.8, glossY: 744, chars: 40, readX: 584, readY: 670, readAnchor: 'end', readCls: 'fk-head' },
    };
  }
  return {
    name, narrow: false,
    bean: { cx: 228, cy: 344, rx: 208, ry: 318, hilum: 0, follicles: [179, 119], fr: 0.17, cells: 'stipple' }, folLab: [76, 305],
    lnCaps: { x: 228, y: 692, anchor: 'middle' },
    rT: 44, ctxR: 20, ringR: 25,
    Q: { x: 298, y: 250, r: 57 }, A: { x: 288, y: 510, r: 59 },
    aim: { T1: 183, T2: 210, Q: 168, A: 214, goneQ: 112, goneA: 116, dGoneQ: 100, dGoneA: 82 },
    fromQ: [-78, -20], fromA: [-88, -30], exitQ: [-118, -6], exitA: [-152, -3],
    cone: { Q: [[460, 114], [460, 206]], A: [[460, 344], [460, 419]] },
    ctx: [[80, 214, 15], [198, 328, -25]],
    lab: {
      t1n: { x: 216, y: 138, anchor: 'end', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
      t1a: { x: 216, y: 138, anchor: 'end', name: 'Anergic', gloss: ['receptors kept', 'no IL-2: no division'] },
      t1p: { x: 216, y: 126, anchor: 'end', name: 'Anergic', gloss: ['from step 1'] },
      q: { x: 206, y: 252, anchor: 'end', name: 'Quiet dendritic cell', gloss: ['no danger seen', 'little B7'] },
      a: { x: 202, y: 484, anchor: 'end', name: 'Alarmed dendritic cell', gloss: ['detected danger', 'much B7'] },
      t2: { x: 204, y: 410, anchor: 'end', name: 'Activated T cell', gloss: ['a fresh cell, primed'] },
      t2i: { x: 204, y: 410, anchor: 'end', name: 'Activated T cell', gloss: ['primed and instructed'] },
      tFreeQ: { x: 216, y: 138, anchor: 'end' }, tFreeA: { x: 204, y: 410, anchor: 'end' },
      tGoneQ: { x: 172, y: 210, anchor: 'middle' }, tGoneA: { x: 148, y: 484, anchor: 'middle' },
      dFreeQ: { x: 206, y: 252, anchor: 'end' }, dFreeA: { x: 202, y: 484, anchor: 'end' },
      dGoneQ: { x: 296, y: 354, anchor: 'middle' }, dGoneA: { x: 236, y: 616, anchor: 'middle' },
    },
    win: { x: 460, y: 114, w: 668, h: 305, s: 9.2, tFace: 73 },
    conn: 'left', card: 30,
    titles: { below: false, y: 84 },
    verd: { mode: 'row', y: 448 },
    note: { y: 492 },
    divider: { y: 508, x0: 460, x1: 1128 },
    out: { x: 460, y: 536, chars: 52 },
    copies: { x: 790, y: 536, places: row8(807.6, 578, 43.25), r: 15.6, glossY: 624, chars: 54, readX: 1128, readY: 536, readAnchor: 'end', readCls: 'fk-head' },
  };
}
function row8(x0, y, pitch) { return Array.from({ length: 8 }, (_, k) => [x0 + k * pitch, y]); }

const STYLE = `
[data-figure="${ID}"] .fk-label.is-off { opacity: 0 !important; }
[data-figure="${ID}"] .ts-link { cursor: pointer; }
[data-figure="${ID}"] .ts-link:hover text { fill: var(--fk-type) !important; }
[data-figure="${ID}"] .ts-link:focus { outline: none; }
[data-figure="${ID}"] .ts-link:focus-visible { outline: 2px solid var(--stage-focus, #1d1c1a); outline-offset: 3px; }
[data-figure="${ID}"] .ts-free { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--s-3) var(--s-5); flex: 1 1 100%; padding-top: var(--s-3); border-top: 1px solid var(--rule); }
[data-figure="${ID}"] .ts-switches { display: flex; flex-direction: column; gap: 0.15rem; min-width: 15rem; max-width: 19rem; }
[data-figure="${ID}"] .ts-switches__label, [data-figure="${ID}"] .ts-free .chips__label { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 560; color: var(--ink-2); margin-bottom: 0.2rem; }
[data-figure="${ID}"] .ts-switches .switch { justify-content: flex-start; }
[data-figure="${ID}"] .ts-switches .switch b { font-weight: 650; color: var(--ink); }
[data-figure="${ID}"] .ts-switches .switch .ts-state { margin-left: 0.35rem; font-weight: 600; font-size: var(--text-2xs); letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-3); }
[data-figure="${ID}"] .ts-switches .switch[aria-checked="true"] .ts-state { color: var(--accent); }
[data-figure="${ID}"] .ts-hint { margin: 0.35rem 0 0; font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.45; color: var(--ink-3); }
[data-figure="${ID}"] .ts-presets { flex: 1 1 24rem; min-width: 0; }
[data-figure="${ID}"] .ts-presets .chip--card { flex: 1 1 9.5rem; }
[data-figure="${ID}"] .ts-scen { margin: var(--s-3) 0 0; max-width: var(--measure); font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2); }
[data-figure="${ID}"] .ts-scen b { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent); margin-right: 0.4em; }
[data-figure="${ID}"] .ts-scen[hidden] { display: none; }
[data-figure="${ID}"].ts-scen-on .fig__stepbar > .fig__steps, [data-figure="${ID}"] .fig__caption.ts-scen-on > .fig__steps { display: none; }
[data-figure="${ID}"] .ts-legend { flex: 1 1 100%; margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2); display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 1rem; }
[data-figure="${ID}"] .ts-legend .ts-disc { display: inline-grid; place-items: center; width: 1rem; height: 1rem; border-radius: 50%; background: var(--c-activate); color: #fff; font-weight: 800; font-size: 0.75rem; line-height: 1; margin-right: 0.3rem; vertical-align: -0.15rem; }
[data-figure="${ID}"] .ts-legend .ts-ring { display: inline-block; width: 0.9rem; height: 0.9rem; border-radius: 50%; border: 1px dashed var(--ink-3); margin-right: 0.3rem; vertical-align: -0.15rem; }
[data-figure="${ID}"] .ts-asides { flex: 1 1 100%; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.4rem var(--s-5); font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.45; color: var(--ink-2); }
[data-figure="${ID}"] .ts-asides li { padding-left: 0.7rem; border-left: 2px solid var(--rule-strong); }
[data-figure="${ID}"] .ts-asides b { color: var(--ink); font-weight: 650; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .ts-switches { flex: 1 1 100%; min-width: 0; max-width: none; }
  [data-figure="${ID}"] .ts-switches .switch { width: 100%; flex-direction: row-reverse; justify-content: space-between; min-height: 2.75rem; border-bottom: 1px solid var(--rule); }
  [data-figure="${ID}"] .ts-presets { flex: 1 1 100%; }
  [data-figure="${ID}"] .ts-presets .chips__tray { flex-direction: column; }
  [data-figure="${ID}"] .ts-presets .chip--card { flex: 0 0 auto; width: 100%; }
  [data-figure="${ID}"] .ts-asides { grid-template-columns: minmax(0, 1fr); }
}
`;

// ------------------------------------------------------------------ local parts (kit requests)
/** a tone set as the { lit, sh, line, ink } that solid() takes, at an emphasis */
const paintOf = (set, emph = 'subject') => { const c = F.quiet(set, emph); return { lit: c.base, sh: c.deep, line: c.core, ink: F.inkAt(emph) }; };
/** a smooth closed outline through points */
const closed = (pts) => F.I.toD(F.I.spline(pts, true, 0.5), 2);
/** both cytokines come from the dendritic cell and take its green: the helix bundle a deep step of it, IL-12's
 *  long subunit its cytoplasm's */
const CYK = { paper: F.CELL.dc.cyt.paper, base: F.CELL.dc.cyt.deep, deep: F.CELL.dc.nuc.base, core: F.CELL.dc.nuc.deep };
/** IL-12's long subunit, three domains in a row, under the helix bundle at (x, y); s px per nm */
const P40 = [[-3.1, 1.0], [-2.2, 0.35], [-1.0, 0.75], [0.1, 0.6], [1.2, 0.95], [2.4, 0.7], [3.3, 1.5], [3.2, 2.7], [2.2, 3.15], [1.1, 2.75], [0.0, 3.0], [-1.2, 2.7], [-2.3, 2.95], [-3.3, 2.1]];
function longSubunit(p, { x, y, s, rot = 0 }) {
  const c = Math.cos(rot * F.D2R) * s, n = Math.sin(rot * F.D2R) * s;
  const at = ([u, v]) => [x + u * c - v * n, y + u * n + v * c];
  F.solid(p, closed(P40.map(at)), paintOf(F.CELL.dc.cyt), { size: 2.4 * s, line: true, lw: Math.max(0.8, 0.13 * s) });
  const seam = (u) => { const a = at([u, 0.85]), b = at([u + 0.16, 1.9]), d = at([u - 0.05, 2.8]); return `M${F.fx(a[0])},${F.fx(a[1])}Q${F.fx(b[0])},${F.fx(b[1])} ${F.fx(d[0])},${F.fx(d[1])}`; };
  F.el('path', { d: seam(-1.05) + seam(1.15), fill: 'none', stroke: F.CELL.dc.cyt.core, 'stroke-width': F.fx(Math.max(0.6, 0.09 * s)), 'stroke-linecap': 'round', opacity: 0.8 }, p);
}
/** IL-12 at molecular scale: a helix bundle on its long subunit */
function il12(p, { x, y, s, rot = 0 }) {
  const grp = F.g(p);
  longSubunit(grp, { x, y, s, rot });
  F.traced(grp, 'cytokine', { x, y, s, rot, tones: () => CYK });
  return grp;
}
/** a type I interferon at molecular scale: a helix bundle alone */
function interferon(p, { x, y, s, rot = 0 }) { return F.traced(p, 'cytokine', { x, y, s, rot, tones: () => CYK }).grp; }

/** a dendritic cell taken from a point dx beside its middle: what docks on it stands straight above that point */
function seated(dc, dx) {
  if (!dx) return dc;
  const x = dc.x + dx, pts = dc.poly();
  let y = -Infinity;
  pts.forEach((b, i) => { const a = pts[(i || pts.length) - 1]; if ((a[0] <= x) !== (b[0] <= x)) { const q = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); if (q < dc.y) y = Math.max(y, q); } });
  return { ...dc, x, edge: () => [x, y, -90] };
}

/** Signal 3's verdict mark when delivered: instruction, not a check, so no ± chip: a ring holding a
 *  cytokine dot and the type I interferon sign, in the dendritic cell's colour. Not delivered, it
 *  takes the kit's dashed empty ring, the "no signal" of signals 1 and 2. */
function cytokineMark(p, { x, y, r }) {
  const grp = F.g(p);
  F.el('circle', { cx: x, cy: y, r: r - 0.6, fill: INK.paper, stroke: F.tone('dc').line, 'stroke-width': 1.2 }, grp);
  F.cytokine(grp, { x: x - r * 0.38, y: y + r * 0.16, r: r * 0.34, from: 'dc' });
  F.ifn1(grp, { x: x + r * 0.36, y: y - r * 0.08, r: r * 0.46, ang: 20, from: 'dc' });
  return grp;
}

/** While a name card is open, the label of what it names steps back (the card says the name), and so does each that the
 *  card, its ring or its leader would cut. labels: the drawn labels' groups; name: the open card's, or null */
function stepBack(root, labels, name) {
  const card = name ? root.querySelector('.fk-card') : null, box = (n) => n.getBoundingClientRect();
  const plate = card?.querySelector('.fk-card-plate'), lead = card?.querySelector('.fk-lead'), ring = card?.querySelector('circle, rect:not(.fk-card-plate)');
  const meets = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const struck = (t, r) => {   // the ring's line runs through the text
    if (ring.tagName !== 'circle') return meets(t, r) && !(t.left > r.left && t.right < r.right && t.top > r.top && t.bottom < r.bottom);
    const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, q = r.width / 2 + 2, dx = Math.max(t.left - x, x - t.right, 0), dy = Math.max(t.top - y, y - t.bottom, 0);
    return Math.hypot(dx, dy) < q && Math.hypot(Math.max(x - t.left, t.right - x), Math.max(y - t.top, t.bottom - y)) > q;
  };
  const off = [...labels].map((lb) => {
    if (!plate) return false;
    const texts = [...lb.querySelectorAll('text')], own = texts[0]?.textContent.toLowerCase();
    return name.toLowerCase().includes(own) || meets(box(lb), box(plate)) || texts.some((t) => (lead && meets(box(t), box(lead))) || (ring && struck(box(t), box(ring))));
  });
  [...labels].forEach((lb, i) => lb.classList.toggle('is-off', off[i]));
}

// ------------------------------------------------------------------ mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, html: STYLE }));
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');

  let E = null;            // the drawing's elements (refilled by draw())
  let stepper = null;
  let mode = 'step';       // 'step' | 'free'
  let free = null;         // { S, pep, preset, tl } while playing freely
  let pep = 'foreign';     // the peptide on display (presets switch it; a later switch keeps it)
  let preset = null;

  const stepIdx = () => (stepper ? stepper.index : 0);
  const subjectDC = () => (mode === 'free' ? (free.S.s2 ? 'A' : 'Q') : stepIdx() === 0 ? 'Q' : 'A');
  const MOL = ['tcr', 'mhc', 'cd8', 'cd28', 'b7', 'b7low', 'ckr', 'il12', 'ifn', 'info', 'copy', 'copyA', 'ctxT', 'fol'];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => (subjectDC() === 'Q' ? ['t1', 't2', 'dcQ', 'dcA', ...MOL] : ['t2', 'dcA', 't1', 'dcQ', ...MOL]),
    onChange: (rec) => { if (E) stepBack(E.root, [E.labs, E.free].flatMap((g) => [...g.querySelectorAll('.fk-label')]), rec && (typeof rec.name === 'function' ? rec.name() : rec.name)); },
  });
  const nameOf = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    E?.idle?.cancel();
    // todo: what no first state shows (signal 3's bound receptors, the copies), drawn in idle time or by need()
    const e = { root, G, L, lab: {}, verd: [], outs: {}, todo: [] };
    e.back = F.g(root);
    e.cells = F.g(root);
    e.front = F.g(root);
    e.read = F.g(root);
    e.labs = F.g(root, { class: 'ts-labels' });
    e.free = F.g(root);
    drawNode(e);
    drawWindow(e);
    drawVerdicts(e);
    drawTally(e);
    for (const k of ['anergy', 'active', 'briefed']) e.outs[k] = outcomeBlock(e, e.read, STEP_S[['anergy', 'active', 'briefed'].indexOf(k)], 'foreign');
    if (G.note) e.note = F.note(e.read, G.win.x + G.win.w, G.note.y, THOUGHT, { anchor: 'end' });
    e.idle = F.later(() => { e.todo.shift()?.(); if (e.todo.length) return false; names.sync(); return true; });
    return e;
  }
  /** the drawing complete: before any state past the first is shown */
  const need = () => { if (E && !E.idle.done) E.idle.flush(); };

  // ---------------------------------------------------------------- the lymph node at cell scale
  function drawNode(e) {
    const { G } = e, p = e.back;
    if (G.bean) {
      e.node = F.lymphNode(p, G.bean);
      for (const f of e.node.follicles) names.add(F.el('circle', { cx: f.x, cy: f.y, r: f.r * 0.92, fill: 'transparent', class: 'fk-ground' }, p), nameOf('fol', F.tone('bCell').text));
      F.text(e.labs, G.folLab[0], G.folLab[1], 'B cells', 'fk-gloss', { anchor: 'middle', fill: F.tone('bCell').text });
    }
    else e.node = F.lymphNodeInterior(p, { x: e.L.x0, y: G.interior.y, w: e.L.x1 - e.L.x0, h: G.interior.h, rx: 0, seed: G.interior.seed });
    F.caps(e.labs, G.lnCaps.x, G.lnCaps.y, 'Lymph node', { anchor: G.lnCaps.anchor, fill: F.tone('lymph').text });
    // other naive T cells in the node: other clones, faint, with the subject's receptor pins
    G.ctx.forEach(([x, y, turn], i) => {
      const w = F.g(e.cells), pins = F.g(w);
      const c = F.tCell(w, { x, y, r: G.ctxR, kind: 'cd8', state: 'naive', emph: 'faint', seed: 20 + i });
      tcrPins(pins, c, [-164, -112, -58, -14, 40, 131].map((a) => a + (turn || 0)), G.ctxR, 'faint');
      names.add(w, nameOf('ctxT', F.tone('cd8').text));
    });
    // the source ring on the contact, and its two lines to the window, behind the cells
    e.lines = [0, 1].map(() => F.el('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: INK.lead, 'stroke-width': 1, 'pointer-events': 'none' }, e.back));
    e.ring = F.sourceRing(e.front, { x: 0, y: 0, r: G.ringR }).ring;
    e.Q = drawDC(e, 'Q');
    e.A = drawDC(e, 'A');
    e.T1 = e.Q.T = drawT(e, 't1', e.Q);
    e.T2 = e.A.T = drawT(e, 't2', e.A);
    // step labels: drawn once, hidden, shown by the states that list them
    const L = G.lab, ink = INK.type2, tint = F.tone('cd8').text, { T1, T2 } = e, a1 = G.aim.T1, a2 = G.aim.T2;
    const labs = {
      t1n: [tint, T1.rim('naive', a1)], t1a: [ink, T1.rim('anergic', a1)], t1p: [ink, T1.rim('faint', a1, T1.park)],
      t2: [tint, T2.rim('active', a2)], t2i: [tint, T2.rim('active', a2)],
      q: [F.tone('dc').text, aimDC(e, e.Q)], a: [F.tone('dc').text, aimDC(e, e.A)],
    };
    F.labels(Object.entries(labs).map(([key, [fill, to]]) => [e.labs, { ...L[key], fill, to }])).forEach((lb, i) => { F.setAlpha(lb.grp, 0); e.lab[Object.keys(labs)[i]] = lb.grp; });
  }
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
  /** where a dendritic cell's label leader ends: on its surface, the side the label stands on */
  function aimDC(e, D, deg = e.G.aim[D.key]) { return D.dc.edge(deg, -1).slice(0, 2); }

  /** receptor pins round a T cell (their feet under its membrane, so draw them into a group below it) */
  function tcrPins(p, cell, degs, r, emph = 'subject') {
    for (const a of degs) { const [x, y, n] = cell.edge(a, -0.6); F.tcrPin(p, { x, y, ang: n, len: Math.max(4, r * 0.24), cup: Math.max(2.4, r * 0.118), emph }); }
  }

  /** MHC class I at cell scale with each of the figure's peptides, in the groups of a dendritic cell's look: a foreign
   *  one (hot: the vermilion knob), a self one (pep: the grey lid) and a neoantigen (neo: a grey bead on either side of
   *  a vermilion one, shown over the lid), its raised bead as high as the foreign knob */
  function mhcPins(lk, { x, y, ang, len, r, emph }) {
    for (const role of ['hot', 'pep']) F.mhcPin(lk[role], { x, y, ang, len, r, role, emph });
    const at = (u, v) => F.polar(...F.polar(x, y, len + v * r, ang), u * r, ang + 90);
    F.beadChain(lk.neo, { pts: [at(-0.72, 1.06), at(0, 1.5), at(0.72, 1.06)], r: r * 0.46, role: 'pep', marks: [{ i: 1, role: 'hot', r: 1.12 }], thread: false, emph });
  }
  // tumour debris in its endosome (radius 1): two scraps of protein as strings of residues, one of them changed
  const DEBRIS = { r: 0.18, scraps: [{ pts: [[-0.52, 0], [-0.25, -0.25], [0.09, -0.35], [0.42, -0.25]], hot: 1 }, { pts: [[-0.1, 0.37], [0.23, 0.29]] }], turn: { Q: -25, A: 35 } };
  function debris(p, { x, y, r, turn }) {
    F.endosome(p, { x, y, r, cargo: 0, host: 'dc' });
    for (const { pts, hot } of DEBRIS.scraps) F.beadChain(p, { pts: pts.map(([u, v]) => F.polar(x, y, r * Math.hypot(u, v), Math.atan2(v, u) / F.D2R + turn)), r: r * DEBRIS.r, role: 'pep', marks: hot == null ? [] : [{ i: hot, role: 'hot', r: 1.35 }] });
  }

  /** a dendritic cell in two looks (subject, faint), each with its pins drawn large enough to count: MHC
   *  class I with each peptide, one shown at a time (mhcPins), and B7; the tumour-debris endosome; the cytokines
   *  it sends at the contact. The T cell that docks on it draws the pins of the contact itself (drawT) */
  function drawDC(e, key) {
    const { G } = e, P = { ...DC[key], ...G[key] };
    const w = F.g(e.cells), looks = {};
    let dc = null;
    for (const emph of ['subject', 'faint']) {
      const grp = F.g(w), hot = F.g(grp), pep = F.g(grp), neo = F.g(grp), b7 = F.g(grp), lk = looks[emph] = { grp, hot, pep, neo, b7 };
      const cell = F.dendritic(grp, { x: P.x, y: P.y, r: P.r, arms: P.arms, seed: P.seed, state: P.state, emph });
      dc = dc || cell;
      const len = P.r * 0.2, r = P.r * 0.088;
      for (const [deg, kind] of PINS[key]) {
        const [x, y, ang] = dc.edge(deg, -0.8);
        if (kind === 'b7') F.b7Pin(b7, { x, y, ang, len, r: r * 0.95, emph });
        else mhcPins(lk, { x, y, ang, len, r, emph });
      }
    }
    const endo = F.g(w);
    const [ex, ey, er] = P.endo;
    debris(endo, { x: P.x + ex * P.r, y: P.y + ey * P.r, r: P.r * er, turn: DEBRIS.turn[key] });
    const ck = F.g(e.front);
    // its card stands off the T cells and off the window (beside it, off the read-outs too): on the side away from the contact
    // (on a phone it stands between the two)
    const kind = key === 'Q' ? 'dcQ' : 'dcA', panel = G.narrow ? [0, G.win.y, e.L.w, G.win.h] : [G.win.x - 8, 0, e.L.w - G.win.x + 8, e.L.h];
    const off = () => [...(G.name === 'compact' ? [[0, G.interior.y, e.L.w, 265 - G.interior.y]] : [e.T1.w, e.T2.w]), panel];
    names.add(w, nameOf(kind, F.tone('dc').text, { gloss: F.wrap(NAMES[kind][1], G.card), keepOut: off }));
    return { key, w, dc, looks, subj: looks.subject.grp, faint: looks.faint.grp, hot: [looks.subject.hot, looks.faint.hot], pep: [looks.subject.pep, looks.faint.pep], neo: [looks.subject.neo, looks.faint.neo], endo, ck, x: P.x, y: P.y, r: P.r, dockA: P.dock };
  }

  /** the T cell of one dendritic cell, drawn where it docks and moved as a whole by an offset (0, 0: docked).
   *  Looks: naive (round, as it arrives); on the quiet cell, anergic (gone grey, its receptors kept) and faint (the
   *  same cell parked); on the alarmed cell, active (a blast, a dome on its contact). A docked look is pressed to the
   *  dendritic cell's surface. In the contact the receptor closes on peptide-MHC, with CD28 on either side: holding
   *  B7 on the alarmed cell, open on the quiet one. */
  function drawT(e, kind, D) {
    const { G } = e, r = G.rT, quiet = D.key === 'Q', ang = D.dockA, back = ang + 180;
    const ghost = F.g(e.cells, { 'pointer-events': 'none' }), w = F.g(e.cells), looks = {}, cells = {}, level = 'M', host = seated(D.dc, (DC[D.key].seat || 0) * D.r);
    const mr = r * 0.112, ml = r * 0.1, cup = r * 0.142, side = r * 0.44;      // the pair's sizes, and where CD28 stands
    const gap = ml + 2 * mr + r * 0.13 - 0.08 * cup;
    let C = null;                                                             // the contact, from the first docked look
    const docked = (key, opts, emph) => {
      const grp = looks[key] = F.g(w), pins = F.g(grp);
      const K = F.dock(grp, { a: { draw: F.tCell, r, kind: 'cd8', seed: 3, level, emph, granules: false, ...opts }, b: host, ang, gap, press: 0.1, pairs: [] });
      cells[key] = K.a;
      const M = K.contact.at(0);
      C = C || { K, M };
      F.tcrPin(pins, { x: M.a[0], y: M.a[1], ang: back, len: M.gap - ml - 2 * mr + 0.08 * cup + 0.3, cup, emph });
      for (const sd of [-1, 1]) { const q = K.contact.at(sd * side); F.cd28Pin(pins, { x: q.a[0], y: q.a[1], ang: back, len: q.gap * 0.42, r: mr * 1.02, emph }); }
      tcrPins(pins, K.a, quiet ? [-150, -106, -62, -8, 153] : [-170, -131, -105, -61, -29], r, emph);
      return K;
    };
    if (quiet) for (const [key, emph] of [['anergic', 'subject'], ['faint', 'faint']]) F.lift(docked(key, { state: 'naive' }, emph).a, 0, 0.22);   // its colour drained
    else docked('active', { state: 'activated', polarity: back }, 'subject');
    const K = C.K, u = [Math.cos(ang * F.D2R), Math.sin(ang * F.D2R)];
    // the dendritic cell's side of the contact, in each of its looks
    for (const [emph, lk] of Object.entries(D.looks)) {
      const b = C.M.b, foot = [b[0] - u[0] * 0.8, b[1] - u[1] * 0.8];
      mhcPins(lk, { x: foot[0], y: foot[1], ang, len: ml + 0.8, r: mr, emph });
      if (!quiet) for (const sd of [-1, 1]) { const q = K.contact.at(sd * side); F.b7Pin(lk.b7, { x: q.b[0], y: q.b[1], ang, len: Math.max(1.5, (q.gap * 0.62 - 2.78 * mr) / 0.36), r: mr, emph }); }
    }
    // as it arrives: round, the receptor that faces the dendritic cell already in line with the peptide
    const nc = [C.M.b[0] + u[0] * (C.M.gap + r), C.M.b[1] + u[1] * (C.M.gap + r)];
    {
      const grp = looks.naive = F.g(w), pins = F.g(grp);
      const c = F.tCell(grp, { x: nc[0], y: nc[1], r, kind: 'cd8', state: 'naive', emph: 'subject', seed: 3, level });
      cells.naive = c;
      const [x, y] = c.edge(back, 0);
      F.tcrPin(pins, { x, y, ang: back, len: C.M.gap - ml - 2 * mr + 0.08 * cup + 0.3, cup });
      tcrPins(pins, c, quiet ? [-150, -106, -62, -8, 153] : [-150, -98, -50, -17, 184], r);
    }
    // where it stood a moment ago, once it has moved on without a match: pale, in the source ring still, its receptor just
    // clear of the peptide; and, where there is room between the two, the way it went
    const probe = [u[0] * r * 0.12, u[1] * r * 0.12], exit = G[`exit${D.key}`];
    e.todo.push(() => {
      const pins = F.g(ghost), [gx, gy] = plus(nc, probe.map((q) => 1.8 * q)), c = F.tCell(ghost, { x: gx, y: gy, r, kind: 'cd8', state: 'naive', emph: 'faint', seed: 3, level }), [x, y] = c.edge(back, 0);
      F.tcrPin(pins, { x, y, ang: back, len: C.M.gap - ml - 2 * mr + 0.08 * cup + 0.3, cup, emph: 'faint' });
      const sd = Math.sign(exit[0]), low = sd > 0 ? 0 : (quiet ? 0.36 : 0.06) * r, half = Math.sqrt(r * r - low * low), a = [gx + sd * (half + 4), gy + low], b = [nc[0] + exit[0] - sd * (half + 6), nc[1] + exit[1] + low];
      if ((b[0] - a[0]) * sd > 10) F.arrow(ghost, [a, b], { color: INK.lead, w: 1.2, head: 5 });
    });
    D.contact = [(C.M.a[0] + C.M.b[0]) / 2, (C.M.a[1] + C.M.b[1]) / 2];
    // cytokines at the contact (signal 3 at cell scale)
    const sz = Math.max(2.6, r * 0.07);
    for (const [cu, cv, k] of CK[D.key]) {
      const x = D.contact[0] + cu * r, y = D.contact[1] + cv * r;
      if (k === 'c') F.cytokine(D.ck, { x, y, r: sz, from: 'dc' }); else F.ifn1(D.ck, { x, y, r: sz * 1.35, ang: 30, from: 'dc' });
    }
    const T = { w, ghost, looks, r, probe, exit, park: [u[0] * r * 0.3, u[1] * r * 0.3], from: G[`from${D.key}`],
      /** a point on a look's own outline, for a label's leader, with the whole cell moved by off */
      rim: (look, deg, off = [0, 0]) => plus(cells[look].edge(deg, -1), off) };
    const card = () => {
      if (mode === 'free' && outcomeOf(free.S) === 'ignore') return NAMES.tGone;
      if (visibleLook(T) === 'naive') return mode === 'free' && free.pep === 'self' ? NAMES.tSelf : NAMES.tNaive;
      return !quiet ? NAMES.tActive : mode === 'step' && stepIdx() > 0 ? NAMES.tParked : NAMES.tAnergic;
    };
    names.add(w, { kind, fill: F.tone('cd8').text, name: () => card()[0], gloss: () => card()[1] });
    return T;
  }
  const visibleLook = (T) => Object.entries(T.looks).find(([, g]) => parseFloat(gsap.getProperty(g, 'opacity')) > 0.5 && g.style.visibility !== 'hidden')?.[0];

  // ---------------------------------------------------------------- the contact, magnified
  function drawWindow(e) {
    const { G } = e, W = G.win, s = W.s;
    const mg = F.magnifier(e.read, { x: W.x, y: W.y, w: W.w, h: W.h });
    e.win = mg;
    const I = mg.inner;
    let x0 = W.x;
    e.lanes = SHARE.map((k) => { const w = W.w * k, ln = { x0, cx: x0 + w / 2, w }; x0 += w; return ln; });
    // the two cells face to face, their edges gently curved alike, and a hairline between one channel and the next
    e.gr = F.contactGround(I, { box: [W.x, W.y, W.x + W.w, W.y + W.h], s, top: 'cd8', bottom: 'dc', face: W.y + W.tFace, wave: { amp: s * 0.42, length: W.w * 0.92, phase: 0.4 }, over: 2, lanes: e.lanes.slice(1).map((ln) => ln.x0) });
    // an anergic T cell's side of the window goes grey, as the cell does
    e.numb = e.gr.top.grp.cloneNode(true);
    e.gr.top.grp.after(e.numb);
    F.lift({ grp: e.numb }, 0, 0.3);
    F.setAlpha(e.numb, 0);
    // which side is which
    const capsR = W.x + W.w - (G.narrow ? 8 : 12), capsY = W.y + (G.narrow ? 17 : 20);
    if (G.name === 'compact') { F.caps(e.read, capsR, capsY, 'T cell', { anchor: 'end', fill: F.tone('cd8').text }); e.hdr = {}; }
    else e.hdr = Object.fromEntries(Object.entries(HDR).map(([k, str]) => { const t = F.caps(e.read, capsR, capsY, str, { anchor: 'end', fill: k === 'anergic' ? INK.type2 : F.tone('cd8').text }); F.setAlpha(t, 0); return [k, t]; }));
    F.caps(e.read, capsR, W.y + W.h - (G.narrow ? 7 : 9), 'Dendritic cell', { anchor: 'end', fill: F.tone('dc').text });
    // a molecule's card must not hide its partner: on the phone and the tablet it stands over the window
    e.offWin = G.narrow ? [[W.x, W.y, W.w, G.divider.y - W.y]] : null;
    laneRecognition(e, I, s);
    laneConfirm(e, I, s);
    laneInstruct(e, I, s);
    // channel titles: above the window (desktop), or under it with the verdicts (tablet, phone)
    e.lanes.forEach((ln, i) => {
      const [k, n] = TITLES[i];
      if (G.name === 'compact') {
        F.caps(e.read, ln.cx, G.titles.y, k, { anchor: 'middle', fill: INK.type2 });
        F.text(e.read, ln.cx, G.titles.y + 18, n, 'fk-gloss', { anchor: 'middle', fill: INK.type, attrs: { 'font-weight': 600 } });
      } else {
        const x = ln.x0 + (G.narrow ? 14 : 16);
        F.caps(e.read, x, G.titles.y, k, { fill: INK.type2 });
        F.text(e.read, x, G.titles.y + 21, n, 'fk-name', { fill: INK.type });
      }
    });
    // the "i" chip on signal 3: a name card with the cytokines' names
    const ln3 = e.lanes[2];
    let ix, iy;
    if (G.name === 'compact') { ix = ln3.cx + 50; iy = G.titles.y + 13; }
    else { const tx = ln3.x0 + (G.narrow ? 14 : 16); ix = tx + 86; iy = G.titles.y + 15; }
    const iw = F.g(e.read, { class: 'ts-i' });
    F.badge(iw, ix, iy, 'i', { fill: INK.type2, r: 9 });
    names.add(iw, { ...nameOf('info', INK.type), label: 'About the signal 3 cytokines', pad: 14 });
  }

  function laneRecognition(e, I, s) {
    const ln = e.lanes[0], xT = ln.cx + 0.3 * s, foot = (side) => e.gr.foot(side, xT);
    e.mhc = {};
    for (const [pk, kind] of Object.entries(MHC_KIND)) {
      const w = F.g(I);
      const m = F.mhc1(w, { ...foot('bottom'), s, peptide: kind, labels: false });
      names.add(w, { kind: 'mhc', fill: ROLE.self.text, name: NAMES.mhc[0], gloss: () => MHC_GLOSS[mode === 'free' ? free.pep : 'foreign'], pad: 6, keepOut: e.offWin });
      e.mhc[pk] = { w, m };
    }
    const m = e.mhc.foreign.m;
    const c8 = F.g(I);
    F.cd8(c8, { ...foot('top'), s, beside: m, labels: false });
    names.add(c8, { ...nameOf('cd8', ROLE.ink.text), pad: 6, keepOut: e.offWin });
    const tw = F.g(I);
    const t = F.tcr(tw, { ...foot('top'), s, labels: false, lift: 0 });
    // (beside the node its card is one long line over the channel's title)
    const W = e.G.win, yT = e.G.titles.y - 12;
    names.add(tw, { ...nameOf('tcr', ROLE.ink.text, e.offWin ? {} : { gloss: [NAMES.tcr[1]] }), pad: 6, keepOut: e.offWin || [[W.x, yT, W.w, W.y + W.h - yT]] });
    e.tcrOuter = t.outer;
    e.tcrStalks = t.stalks;
    e.tcrNecks = t.necks;
    e.liftY = (n) => ({ ...t.liftAttrs(n), outer: -n * s });
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    e.ringRec = F.recognition(I, { x: pk[0], y: pk[1] - 0.6 * s, r: 3.4 * s, line: 'cd8', ang: -24, chipR: Math.max(7, 1.05 * s) }).grp;
  }

  function laneConfirm(e, I, s) {
    const ln = e.lanes[1], xs = [ln.cx - ln.w * 0.27, ln.cx + ln.w * 0.27], gr = e.gr;
    const chipR = Math.max(7, 1.05 * s);
    e.chip2 = { on: F.g(I), off: F.g(I), silent: F.g(I) };
    // each B7 under one head of its CD28, the other head free: the left head in the first pair, the right in the second
    const heads = xs.map((x, i) => {
      const w = F.g(I);
      F.cd28(w, { ...gr.foot('top', x), s, flip: i === 1, labels: false });
      names.add(w, { ...nameOf('cd28', ROLE.cd28.text), pad: 4, keepOut: e.offWin });
      const y = gr.at(x).yT - gr.th / 2 - chipR - Math.max(3, 0.45 * s);
      for (const st of ['on', 'off', 'silent']) F.chip(e.chip2[st], { x, y, r: chipR, sign: 1, state: st });
      return w;
    });
    const W = e.G.win, offCd28 = e.offWin || [...heads, [W.x, W.y + W.h, W.w, 90]];   // beside the window: off CD28 and the verdicts
    e.b7on = F.g(I);
    xs.forEach((x, i) => F.b7(e.b7on, { ...gr.foot('bottom', x), s, flip: i === 1, labels: false }));
    names.add(e.b7on, { ...nameOf('b7', ROLE.b7.text), pad: 4, keepOut: offCd28 });
    // a quiet dendritic cell keeps a little B7, too few to reach CD28: a threshold, not absence
    e.b7low = F.g(I);
    F.b7(e.b7low, { ...gr.foot('bottom', ln.cx + 0.7 * s), s, labels: false, emph: 'context' });
    names.add(e.b7low, { ...nameOf('b7low', ROLE.b7.text), pad: 6, keepOut: e.offWin });
  }

  function laneInstruct(e, I, s) {
    const ln = e.lanes[2], gr = e.gr, SEAT = 8;                    // nm from the T cell's face to the cytokine's seat
    const dx = Math.min(6.7 * s, ln.w / 2 - 6.1 * s), xs = [ln.cx - dx, ln.cx + dx];
    const rec = (p, x, o) => F.cytokineReceptor(p, { ...gr.foot('top', x), s, reach: SEAT, jak: false, ...o });
    // two receptors, one for each cytokine: open and pale until signal 3 is given
    e.ckr = F.g(I);
    for (const x of xs) rec(e.ckr, x, { emph: 'context' });
    names.add(e.ckr, { ...nameOf('ckr', ROLE.rcpt.text), pad: 4, keepOut: e.offWin });
    // bound: each pair of chains drawn together on its cytokine, IL-12 on the left, a type I interferon on the right
    e.ckBound = F.g(I);
    names.add(e.ckBound, { ...nameOf('ckr', ROLE.rcpt.text), pad: 4, keepOut: e.offWin });
    // on their way across the cleft from the dendritic cell
    e.ckFlow = F.g(I);
    const il = F.g(e.ckFlow), ifn = F.g(e.ckFlow), at = (u, v) => ({ x: ln.cx + u * ln.w, y: gr.at(ln.cx + u * ln.w).yBf - v * s, s });
    const under = F.g(e.ckBound);
    e.todo.push(() => { const b = rec(e.ckBound, xs[0], { state: 'bound', cytokine: CYK }); longSubunit(under, { x: b.tip[0], y: b.tip[1], s }); }, () => rec(e.ckBound, xs[1], { state: 'bound', cytokine: CYK }), () => {
      for (const [u, v, rot] of e.G.narrow ? [[-0.06, 4.5, -8]] : [[-0.02, 4.7, -8]]) il12(il, { ...at(u, v), rot });
      for (const [u, v, rot] of e.G.narrow ? [[0.36, 3.5, 24]] : [[-0.36, 3.4, 58], [0.35, 3.8, -16]]) interferon(ifn, { ...at(u, v), rot });
    });
    names.add(il, { ...nameOf('il12', F.tone('dc').text), pad: 8, keepOut: e.offWin });
    names.add(ifn, { ...nameOf('ifn', F.tone('dc').text), pad: 8, keepOut: e.offWin });
  }

  // ---------------------------------------------------------------- verdicts under the channels
  function drawVerdicts(e) {
    const { G } = e, V = G.verd;
    e.verdG = F.g(e.read);
    e.lanes.forEach((ln, i) => {
      const R = { chip: {}, status: {} };
      let cx, cy, tx, ty;
      if (V.mode === 'row') { cx = ln.x0 + 27; cy = V.y; tx = ln.x0 + 46; ty = V.y; }
      else if (V.mode === 'left') { cx = ln.x0 + 25; cy = V.y; tx = ln.x0 + 44; ty = V.y; }
      else { cx = ln.cx; cy = V.y; tx = ln.cx; ty = V.y + 30; }
      const r = G.narrow ? 10 : 11;
      if (i < 2) for (const st of ['on', 'off', 'silent']) { R.chip[st] = F.chip(e.verdG, { x: cx, y: cy, r, sign: 1, state: st }); F.setAlpha(R.chip[st], 0); }
      else {
        R.chip.on = cytokineMark(e.verdG, { x: cx, y: cy, r: r + 1 });
        R.chip.off = F.chip(e.verdG, { x: cx, y: cy, r, sign: 0, state: 'off' });
        for (const n of Object.values(R.chip)) F.setAlpha(n, 0);
      }
      for (const st of ['on', 'off']) {
        let t;
        if (V.mode === 'row') {
          t = F.g(e.verdG);
          F.text(t, tx, ty - 1, STATUS[i].name, 'fk-name', { fill: st === 'on' ? INK.type : INK.type3 });
          F.text(t, tx, ty + 17, STATUS[i][st], 'fk-gloss', { fill: INK.type2 });
        } else if (V.mode === 'left') t = F.text(e.verdG, tx, ty + 5, STATUS[i][st], 'fk-gloss', { fill: st === 'on' ? INK.type : INK.type2 });
        else t = F.lines(e.verdG, tx, ty, STATUS_C[i][st], 'fk-gloss', { anchor: 'middle', fill: st === 'on' ? INK.type : INK.type2 });
        F.setAlpha(t, 0);
        R.status[st] = t;
      }
      e.verd.push(R);
    });
    if (G.divider) F.el('line', { x1: G.divider.x0, x2: G.divider.x1, y1: G.divider.y, y2: G.divider.y, stroke: INK.frame, 'stroke-width': 1 }, e.back);
  }

  // ---------------------------------------------------------------- the outcome
  function kicker(S) {
    const on = [S.s1 && '1', S.s2 && '2', S.s3 && '3'].filter(Boolean);
    if (!on.length) return 'no signals';
    if (on.length === 1) return `signal ${on[0]} alone`;
    return `signals ${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}`;
  }
  function extras(S, pp) {
    const out = outcomeOf(S), list = [];
    if (out === 'anergy' && S.s3) list.push(EXTRA.anergy);
    if ((out === 'active' || out === 'briefed') && pp === 'self') list.push(EXTRA.selfOn);
    return list;
  }
  /** one outcome card in the stage: kicker, verdict and title, the line, extras, the Chapter 5 link */
  function outcomeBlock(e, p, S, pp) {
    const { G } = e, O = G.out;
    const grp = F.g(p, { class: 'ts-out' });
    const out = outcomeOf(S), C = CARD[out];
    F.caps(grp, O.x, O.y, `Outcome · ${kicker(S)}`, { fill: INK.type2 });
    let tx = O.x;
    if (C.badge) { F.verdictDisc(grp, { x: O.x + 11, y: O.y + 26, r: 11, kind: C.badge, fill: C.badge === 'no' ? INK.type2 : null }); tx += 30; }
    F.text(grp, tx, O.y + 32, C.title, 'fk-head', { fill: INK.type });
    let y = O.y + 58;
    const ls = F.wrap(C.line, O.chars);
    F.lines(grp, O.x, y, ls, 'fk-gloss', { fill: INK.type2 });
    y += (ls.length - 1) * F.TYPE.glossStep + 22;
    for (const ex of extras(S, pp)) {
      const el = F.wrap(ex, O.chars);
      F.lines(grp, O.x, y, el, 'fk-gloss', { fill: INK.type });
      y += (el.length - 1) * F.TYPE.glossStep + 22;
    }
    const a = F.el('a', { href: '05-t-cells.html#the-brakes', class: 'ts-link' }, grp);
    F.text(a, O.x, y + 2, 'The brake that follows → Chapter 5.', 'fk-gloss', { fill: ROLE.ink.text, attrs: { 'text-decoration': 'underline' } });
    F.setAlpha(grp, 0);
    return grp;
  }

  // ---------------------------------------------------------------- the copies, counted
  function drawTally(e) {
    const { G } = e, C = G.copies, r = C.r;
    const T = { grp: F.g(e.read), U: [], A: [], dU: [], dA: [], P: C.places };
    e.tally = T;
    T.caps = {};
    for (const [k, s] of Object.entries(COPIES.caps)) { T.caps[k] = F.caps(T.grp, C.x, C.y, s, { fill: k === 'briefed' ? F.tone('cd8').text : INK.type2 }); F.setAlpha(T.caps[k], 0); }
    for (const [x, y] of C.places) F.el('circle', { cx: x, cy: y, r: r + 2, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1.2 }, T.grp);
    const [, ya] = C.places[0], over = [[0, G.verd.y - 16, e.L.w, ya + r + 4 - G.verd.y + 16]];
    if (G.out.x < C.x) over.push([0, G.out.y - 16, C.x - 16, 150]);   // a copy's card stands under the row, clear of an outcome beside it
    C.places.forEach(([x, y], k) => {
      const w = F.g(T.grp);
      const pol = [-72, 64, -104, 108, -58, 82, -118, 70][k];
      const mk = (arm, div) => {
        const g = F.g(w);
        F.setAlpha(g, 0);
        e.todo.push(() => fill(g, arm, div));
        return g;
      };
      const fill = (g, arm, div) => {
        if (div) F.tCell(g, { x, y, r: r * 1.12, kind: 'cd8', state: 'dividing', ang: 0, emph: 'subject', granules: arm });
        else F.tCell(g, { x, y, r: r * 0.96, kind: 'cd8', state: 'activated', polarity: pol, seed: k + 2, granules: arm });
      };
      T.U[k] = mk(false, false); T.A[k] = mk(true, false); T.dU[k] = mk(false, true); T.dA[k] = mk(true, true);
      for (const [w2, kind] of [[T.U[k], 'copy'], [T.A[k], 'copyA']]) names.add(w2, nameOf(kind, F.tone('cd8').text, { gloss: F.wrap(NAMES[kind][1], 52), keepOut: over }));
    });
    T.div = [0, 1, 2, 3].map((n) => { const t = F.text(T.grp, C.readX, C.readY, `Divisions: ${n}`, `${C.readCls || 'fk-read'} fk-num`, { fill: INK.type, anchor: C.readAnchor || null }); F.setAlpha(t, 0); return t; });
    T.gloss = {};
    for (const [k, s] of Object.entries(COPIES.gloss)) { T.gloss[k] = F.lines(T.grp, C.x, C.glossY, F.wrap(s, C.chars), 'fk-gloss', { fill: INK.type2 }); F.setAlpha(T.gloss[k], 0); }
    F.setAlpha(T.grp, 0);
  }

  // ================================================================ states
  const show = (els, v) => { for (const n of [els].flat()) if (n) F.setAutoAlpha(n, v); };   // gsap.set's write, without its read
  const fade = (tl, els, v, at, d = F.DUR.fade) => F.fade(tl, [els].flat().filter(Boolean), v, at, d);

  /** a dendritic cell's look: subject (deep) or faint (context), its pins with it */
  function dcSet(D, emph) { show(D.subj, emph === 'subject' ? 1 : 0); show(D.faint, emph === 'subject' ? 0 : 1); }
  function dcTo(tl, D, emph, at, d = 0.7) { fade(tl, D.subj, emph === 'subject' ? 1 : 0, at, d); fade(tl, D.faint, emph === 'subject' ? 0 : 1, at, d); }
  function pepSet(pp) {
    for (const D of [E.Q, E.A]) { show(D.hot, pp === 'foreign' ? 1 : 0); show(D.pep, pp === 'foreign' ? 0 : 1); show(D.neo, pp === 'tumor' ? 1 : 0); }
    for (const [k, v] of Object.entries(E.mhc)) show(v.w, k === pp ? 1 : 0);
  }
  /** the window's T-cell side: its header names the docked cell's state, and it greys with an anergic one */
  function hdrSet(k) { show(E.numb, k === 'anergic' ? 1 : 0); for (const [kk, t] of Object.entries(E.hdr)) show(t, kk === k ? 1 : 0); }
  // out, then in: the two names never overlap mid-change
  function hdrTo(tl, k, at) { fade(tl, E.numb, k === 'anergic' ? 1 : 0, at, 0.6); for (const [kk, t] of Object.entries(E.hdr)) fade(tl, t, kk === k ? 1 : 0, kk === k ? at + 0.2 : at, kk === k ? 0.25 : 0.2); }
  function lookSet(T, look) { for (const [k, g] of Object.entries(T.looks)) show(g, k === look ? 1 : 0); }
  function lookTo(tl, T, look, at, d = 0.6) { for (const [k, g] of Object.entries(T.looks)) fade(tl, g, k === look ? 1 : 0, at, d); }
  function liftSet(n) { const L = E.liftY(n); gsap.set(E.tcrOuter, { y: L.outer }); for (const l of E.tcrStalks) l.setAttribute('y2', L.y2); E.tcrNecks.forEach((q, i) => q.setAttribute('d', L.necks[i])); }
  function liftTo(tl, n, at, d = 0.6) { const L = E.liftY(n); tl.to(E.tcrOuter, { y: L.outer, duration: d, ease: MOVE }, at); tl.to(E.tcrStalks, { attr: { y2: +L.y2 }, duration: d, ease: MOVE }, at); E.tcrNecks.forEach((q, i) => tl.to(q, { attr: { d: L.necks[i] }, duration: d, ease: MOVE }, at)); }
  /** the source ring's two lines, from a dendritic cell's contact to its stretch of the window's edge. Beside the
   *  window they leave the ring toward their ends; over it, they are its two outer tangents, which pass the
   *  dendritic cell's nucleus on either side */
  function connAt(D) {
    const [cx, cy] = D.contact, rr = E.G.ringR;
    return E.G.cone[D.key].map(([x, y], i) => {
      const to = Math.atan2(y - cy, x - cx), a = E.G.conn === 'left' ? to : to + (i ? -1 : 1) * Math.acos(rr / Math.hypot(x - cx, y - cy));
      return { x1: cx + Math.cos(a) * rr, y1: cy + Math.sin(a) * rr, x2: x, y2: y };
    });
  }
  function connSet(D) { gsap.set(E.ring, { attr: { cx: D.contact[0], cy: D.contact[1] } }); connAt(D).forEach((a, i) => gsap.set(E.lines[i], { attr: a })); }
  function connTo(tl, D, at, d = 0.9) { tl.to(E.ring, { attr: { cx: D.contact[0], cy: D.contact[1] }, duration: d, ease: MOVE }, at); connAt(D).forEach((a, i) => tl.to(E.lines[i], { attr: a, duration: d, ease: MOVE }, at)); }
  const offT = (T, [x, y]) => gsap.set(T.w, { x, y });

  /** the verdict rows to a signal state */
  function verdictState(S) {
    return [S.s1 ? 'on' : 'off', S.s2 ? (S.s1 ? 'on' : 'silent') : 'off', S.s3 ? 'on' : 'off'];
  }
  function verdictSet(S) {
    const st = S ? verdictState(S) : [null, null, null];
    E.verd.forEach((R, i) => {
      for (const [k, n] of Object.entries(R.chip)) show(n, k === st[i] ? 1 : 0);
      const on = S && (i === 0 ? S.s1 : i === 1 ? S.s2 : S.s3);
      for (const [k, n] of Object.entries(R.status)) show(n, S && (k === 'on') === !!on ? 1 : 0);
    });
  }
  function verdictTo(tl, S, at) {
    const st = S ? verdictState(S) : [null, null, null];
    E.verd.forEach((R, i) => {
      const t = at + i * 0.12;
      for (const [k, n] of Object.entries(R.chip)) fade(tl, n, k === st[i] ? 1 : 0, t + (k === st[i] ? 0.12 : 0), 0.35);
      const on = S && (i === 0 ? S.s1 : i === 1 ? S.s2 : S.s3);
      for (const [k, n] of Object.entries(R.status)) fade(tl, n, S && (k === 'on') === !!on ? 1 : 0, t + 0.15, 0.35);
    });
  }
  /** CD28's chips in the window */
  function chip2Set(st) { for (const [k, g] of Object.entries(E.chip2)) show(g, k === st ? 1 : 0); }
  function chip2To(tl, st, at) { for (const [k, g] of Object.entries(E.chip2)) fade(tl, g, k === st ? 1 : 0, at + (k === st ? 0.1 : 0), 0.35); }
  /** signal 3 at the contact: the cytokines cross the cleft and bind; a few at cell scale too */
  function cytoTo(tl, D, at) {
    fade(tl, E.ckFlow, 1, at, 0.4);
    tl.fromTo(E.ckFlow, { y: 2.6 * E.G.win.s }, { y: 0, duration: 0.9, ease: MOVE, immediateRender: false }, at);
    fade(tl, E.ckBound, 1, at + 0.5, 0.3);
    fade(tl, E.ckr, 0, at + 0.6, 0.3);
    fade(tl, D.ck, 1, at + 0.1, 0.5);
  }
  /** the tally: a state's caption, gloss and count */
  function tallyLabels(tl, out, at, d = 0.4) {
    const T = E.tally, ck = out === 'active' ? 'active' : out === 'briefed' ? 'briefed' : 'none';
    for (const [k, n] of Object.entries(T.caps)) fade(tl, n, k === ck ? 1 : 0, at, d);
    for (const [k, n] of Object.entries(T.gloss)) fade(tl, n, k === out ? 1 : 0, at + 0.1, d);
  }
  function divTo(tl, n, at) { E.tally.div.forEach((t, k) => fade(tl, t, k === n ? 1 : 0, at, 0.3)); }
  /** one round of division in the tally: every copy at a multiple of 2·step divides; its daughter
   *  slides to the place `step` on (0 → 4, then 0 → 2 and 4 → 6, then j → j + 1) */
  function divideGen(tl, gen, armed, at) {
    const T = E.tally, step = 8 >> gen;
    const c = armed ? T.A : T.U, d = armed ? T.dA : T.dU;
    for (let j = 0, i = 0; j < 8; j += step * 2, i++) {
      const k = j + step, t = at + i * 0.06;
      fade(tl, c[j], 0, t, 0.2); fade(tl, d[j], 1, t, 0.2);
      fade(tl, d[j], 0, t + 0.5, 0.2); fade(tl, c[j], 1, t + 0.5, 0.2);
      const dx = T.P[j][0] - T.P[k][0], dy = T.P[j][1] - T.P[k][1];
      tl.fromTo(c[k], { x: dx, y: dy, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.6, ease: MOVE, immediateRender: false }, t + 0.5);
    }
    divTo(tl, gen, at + 0.6);
  }
  function anergize(tl, T, at) {
    lookTo(tl, T, 'anergic', at, 0.8);
    hdrTo(tl, 'anergic', at + 0.3);
  }
  function labelsSet(keys) { for (const [k, n] of Object.entries(E.lab)) show(n, keys.includes(k) ? 1 : 0); }
  function labelsTo(tl, keys, at, inAt = at + 0.4) { for (const [k, n] of Object.entries(E.lab)) fade(tl, n, keys.includes(k) ? 1 : 0, keys.includes(k) ? inAt : at, 0.4); }

  /** before step 1 (and the base of every rebuild) */
  function reset() {
    if (!E) return;
    E.free.replaceChildren();
    dcSet(E.Q, 'subject'); dcSet(E.A, 'faint');
    pepSet('foreign');
    show([E.Q.endo, E.A.endo, E.Q.ck, E.A.ck, E.T1.ghost, E.T2.ghost], 0);
    show(E.T1.w, 1); lookSet(E.T1, 'naive'); offT(E.T1, E.T1.from);
    hdrSet('naive');
    show(E.T2.w, 0); lookSet(E.T2, 'naive'); offT(E.T2, E.T2.from);
    connSet(E.Q);
    liftSet(2.5);
    show(E.ringRec, 0);
    show(E.b7on, 0); show(E.b7low, 1);
    chip2Set(null);
    show(E.ckr, 1);
    show([E.ckBound, E.ckFlow], 0);
    verdictSet(null);
    show(Object.values(E.outs), 0);
    if (E.note) show(E.note, 0);
    const T = E.tally;
    show(T.grp, 0);
    for (const arr of [T.U, T.A, T.dU, T.dA]) arr.forEach((g) => gsap.set(g, { autoAlpha: 0, x: 0, y: 0 }));
    show([...Object.values(T.caps), ...Object.values(T.gloss), ...T.div], 0);
    labelsSet(['q']);
  }

  function enterStep(tl, i) {
    if (!E) return;
    const T1 = E.T1, T2 = E.T2, Q = E.Q, A = E.A;
    if (i === 0) {
      // signal 1 alone: the naive T cell docks on the quiet cell and is switched off
      tl.to(T1.w, { x: 0, y: 0, duration: 1.0, ease: MOVE }, 0);
      labelsTo(tl, ['q', 't1n'], 0, 0.9);
      liftTo(tl, 0, 0.9, 0.6);
      fade(tl, E.ringRec, 1, 1.4, 0.4);
      chip2To(tl, 'off', 1.6);
      verdictTo(tl, STEP_S[0], 1.6);
      anergize(tl, T1, 2.3);
      labelsTo(tl, ['q', 't1a'], 2.4, 2.9);
      fade(tl, E.outs.anergy, 1, 3.0, 0.5);
      fade(tl, E.tally.grp, 1, 3.0, 0.5);
      tallyLabels(tl, 'anergy', 3.0);
      divTo(tl, 0, 3.1);
      return;
    }
    if (i === 1) {
      // signals 1 + 2: the step-1 cell stays, faint; a fresh T cell docks on the alarmed cell
      fade(tl, E.outs.anergy, 0, 0, 0.35);
      tallyLabels(tl, null, 0, 0.3);
      dcTo(tl, Q, 'faint', 0.1);
      lookTo(tl, T1, 'faint', 0.1, 0.7);
      tl.to(T1.w, { x: T1.park[0], y: T1.park[1], duration: 0.8, ease: MOVE }, 0.15);
      liftTo(tl, 2.5, 0.2, 0.5);
      fade(tl, E.ringRec, 0, 0.2, 0.3);
      chip2To(tl, null, 0.2);
      verdictTo(tl, null, 0.2);
      hdrTo(tl, 'naive', 0.2);
      dcTo(tl, A, 'subject', 0.4, 0.8);
      connTo(tl, A, 0.6, 0.9);
      fade(tl, T2.w, 1, 0.8, 0.4);
      tl.to(T2.w, { x: 0, y: 0, duration: 1.0, ease: MOVE }, 0.9);
      fade(tl, E.b7low, 0, 1.0, 0.4); fade(tl, E.b7on, 1, 1.2, 0.5);
      liftTo(tl, 0, 1.8, 0.6);
      fade(tl, E.ringRec, 1, 2.3, 0.4);
      chip2To(tl, 'on', 2.4);
      verdictTo(tl, STEP_S[1], 2.4);
      lookTo(tl, T2, 'active', 2.8, 0.7);
      hdrTo(tl, 'active', 2.9);
      labelsTo(tl, ['t1p', 'a', 't2'], 0, 3.1);
      fade(tl, E.outs.active, 1, 3.2, 0.5);
      tallyLabels(tl, 'active', 3.3);
      divideGen(tl, 1, false, 3.6);
      divideGen(tl, 2, false, 4.6);
      return;
    }
    // signal 3: the same encounter replayed from one fresh T cell, the alarmed cell's cytokines
    // crossing at the contact with signals 1 and 2 (during priming), so every division is armed.
    // Step 2's activated cell, its copies and its verdicts give way first; the tally restarts at 0.
    fade(tl, E.outs.active, 0, 0, 0.35);
    tallyLabels(tl, null, 0, 0.3);
    fade(tl, E.tally.U, 0, 0, 0.35);
    divTo(tl, 0, 0.1);
    fade(tl, T2.w, 0, 0, 0.35);
    fade(tl, E.lab.t2, 0, 0, 0.3);
    liftTo(tl, 2.5, 0.1, 0.4);
    fade(tl, E.ringRec, 0, 0.1, 0.3);
    chip2To(tl, null, 0.1);
    verdictTo(tl, null, 0.1);
    hdrTo(tl, 'naive', 0.1);
    tl.set(T2.w, { x: T2.from[0], y: T2.from[1] }, 0.4);
    for (const [k, g] of Object.entries(T2.looks)) tl.set(g, { autoAlpha: k === 'naive' ? 1 : 0 }, 0.4);
    fade(tl, T2.w, 1, 0.45, 0.3);
    const R = 0.5;
    dock(tl, STEP_S[2], A, T2, R);
    activate(tl, T2, true, R);
    fade(tl, E.lab.t2i, 1, R + 2.8, 0.4);
    fade(tl, E.outs.briefed, 1, R + 2.8, 0.5);
    tallyLabels(tl, 'briefed', R + 2.9);
  }

  /** a fresh T cell docks on D and reads the signals S, from time R: recognition, then confirmation,
   *  with signal 3's cytokines crossing at the same contact (during priming) */
  function dock(tl, S, D, T, R = 0) {
    tl.to(T.w, { x: 0, y: 0, duration: 1.0, ease: MOVE }, R);
    liftTo(tl, 0, R + 0.9, 0.6);
    fade(tl, E.ringRec, 1, R + 1.4, 0.4);
    chip2To(tl, S.s2 ? 'on' : 'off', R + 1.6);
    if (S.s3) cytoTo(tl, D, R + 1.5);
    verdictTo(tl, S, R + 1.7);
  }
  /** activated after dock(): it swells and its copies divide, twice, or three times armed when the
   *  cytokines came with the contact */
  function activate(tl, T, armed, R = 0) {
    lookTo(tl, T, 'active', R + 2.3, 0.7);
    hdrTo(tl, 'active', R + 2.4);
    divideGen(tl, 1, armed, R + 3.2);
    divideGen(tl, 2, armed, R + 4.1);
    if (armed) divideGen(tl, 3, true, R + 5.0);
  }

  // ================================================================ free play
  /** the scene before a fresh encounter: the T cell on its way to the cell that gives the signals */
  function setFree(St) {
    const { S } = St;
    const D = S.s2 ? E.A : E.Q, O = S.s2 ? E.Q : E.A;
    dcSet(D, 'subject'); dcSet(O, 'faint');
    pepSet(St.pep);
    show(D.endo, St.pep === 'tumor' ? 1 : 0); show([O.endo, E.Q.ck, E.A.ck, E.T1.ghost, E.T2.ghost], 0);
    show(O.T.w, 0);
    show(D.T.w, 1); lookSet(D.T, 'naive'); offT(D.T, D.T.from);
    hdrSet('naive');
    connSet(D);
    liftSet(2.5);
    show(E.ringRec, 0);
    show(E.b7on, S.s2 ? 1 : 0); show(E.b7low, S.s2 ? 0 : 1);
    chip2Set(null);
    show(E.ckr, 1);
    show([E.ckBound, E.ckFlow], 0);
    verdictSet(null);
    show(Object.values(E.outs), 0);
    if (E.note) show(E.note, 0);
    const T = E.tally;
    show(T.grp, 0);
    for (const arr of [T.U, T.A, T.dU, T.dA]) arr.forEach((g) => gsap.set(g, { autoAlpha: 0, x: 0, y: 0 }));
    show([...Object.values(T.caps), ...Object.values(T.gloss), ...T.div], 0);
    labelsSet([]);
    // this encounter's own labels and outcome card
    E.free.replaceChildren();
    const G = E.G, out = outcomeOf(S);
    const key = D.key;
    const dOpt = (out === 'ignore' && G.lab[`dGone${key}`]) || G.lab[`dFree${key}`];
    const dName = D === E.A ? 'Alarmed dendritic cell' : 'Quiet dendritic cell';
    const dGloss = D === E.A ? G.lab.a.gloss : St.pep === 'tumor' ? (G.narrow ? ['tumor debris, little B7'] : ['carries tumor debris', 'little B7, no alarm']) : St.pep === 'self' ? (G.narrow ? ['self-protein, little B7'] : ['shows a self-protein', 'little B7']) : G.lab.q.gloss;
    St.labD = F.label(E.free, { x: dOpt.x, y: dOpt.y, anchor: dOpt.anchor, name: dName, gloss: dGloss, fill: F.tone('dc').text, to: aimDC(E, D, (out === 'ignore' && G.aim[`dGone${key}`]) || G.aim[key]) }).grp;
    const tOpt = (out === 'ignore' && G.lab[`tGone${key}`]) || G.lab[`tFree${key}`];
    const tEnd = out === 'ignore' ? D.T.rim('naive', G.aim[`gone${key}`], D.T.exit) : D.T.rim(key === 'Q' ? 'anergic' : 'active', G.aim[key === 'Q' ? 'T1' : 'T2']);
    const tTxt = {
      ignore: ['Keeps searching', ['no match']],
      anergy: ['Anergic', G.name === 'compact' ? ['receptors kept'] : ['receptors kept', 'no IL-2: no division']],
      active: ['Activated T cell', St.pep === 'self' ? ['self-reactive'] : G.name === 'compact' ? [] : ['primed']],
      briefed: ['Activated T cell', St.pep === 'self' ? ['self-reactive'] : G.name === 'compact' ? [] : ['primed and instructed']],
    }[out];
    St.labT = F.label(E.free, { x: tOpt.x, y: tOpt.y, anchor: tOpt.anchor, name: tTxt[0], gloss: tTxt[1], fill: out === 'anergy' ? INK.type2 : F.tone('cd8').text, to: tEnd }).grp;
    St.out = outcomeBlock(E, E.free, S, St.pep);
    F.setAlpha(St.labD, 1); F.setAlpha(St.labT, 0);
    St.D = D;
  }

  /** one fresh encounter, on its own timeline */
  function encounter(tl, St) {
    const { S, D } = St, T = D.T, out = outcomeOf(S);
    if (!S.s1) {
      // no recognition: it touches, its receptor finds no fit, and it moves on
      tl.to(T.w, { x: T.probe[0], y: T.probe[1], duration: 1.0, ease: MOVE }, 0);
      liftTo(tl, 1.4, 0.9, 0.4);
      liftTo(tl, 2.5, 1.4, 0.4);
      chip2To(tl, S.s2 ? 'silent' : 'off', 1.2);
      if (S.s3) cytoTo(tl, D, 1.1);
      verdictTo(tl, S, 1.4);
      fade(tl, T.ghost, 1, 1.9, 0.4);
      tl.to(T.w, { x: T.exit[0], y: T.exit[1], duration: 1.2, ease: MOVE }, 1.9);
      fade(tl, St.labT, 1, 2.9, 0.4);
      fade(tl, St.out, 1, 2.7, 0.5);
      fade(tl, E.tally.grp, 1, 2.7, 0.5);
      tallyLabels(tl, 'ignore', 2.7);
      divTo(tl, 0, 2.8);
      return;
    }
    dock(tl, S, D, T);
    if (E.note && S.s3 && !S.s2) fade(tl, E.note, 1, 2.0, 0.4);
    if (out === 'anergy') {
      anergize(tl, T, 2.3);
      fade(tl, St.labT, 1, 2.9, 0.4);
      fade(tl, St.out, 1, 3.0, 0.5);
      fade(tl, E.tally.grp, 1, 3.0, 0.5);
      tallyLabels(tl, 'anergy', 3.0);
      divTo(tl, 0, 3.1);
      return;
    }
    activate(tl, T, out === 'briefed');
    fade(tl, St.labT, 1, 2.8, 0.4);
    fade(tl, St.out, 1, 2.8, 0.5);
    fade(tl, E.tally.grp, 1, 2.8, 0.4);
    tallyLabels(tl, out, 2.9);
  }

  function startFree(S, { instant = false } = {}) {
    free?.tl?.kill();
    names.hide();
    if (stepper.playing) stepper.pause();
    stepper.rebuild();               // stops the step's own motion; then the scene is set for the encounter
    mode = 'free';
    need();
    free = { S: { s1: !!S.s1, s2: !!S.s2, s3: !!S.s3 }, pep, preset };
    setFree(free);
    const tl = gsap.timeline({ paused: true, onComplete: () => names.sync() });
    encounter(tl, free);
    free.tl = tl;
    if (instant || ctx.reducedMotion) { tl.progress(1); names.sync(); } else { names.sync(); tl.play(); }
    showScenario();
    if (!instant) ctx.announce(`${CARD[outcomeOf(free.S)].title}. ${scenText()}`);
  }
  /** the current free encounter at its end, at once (after a redraw, or a step the stepper took itself) */
  function freeInstant() {
    const keep = free;
    need();
    keep.tl?.kill();
    stepper.rebuild();
    setFree(keep);
    const tl = gsap.timeline({ paused: true });
    encounter(tl, keep);
    keep.tl = tl;
    tl.progress(1);
    names.sync();
  }
  /** back to the guided steps: the stepper's own navigation follows (capture listener below) */
  function leaveFree() {
    if (mode !== 'free') return;
    free?.tl?.kill();
    free = null;
    mode = 'step';
    pep = 'foreign';
    preset = null;
    presets.set(null);
    names.hide();
    hideScenario();
    stepper.rebuild();
    syncSwitches(STEP_S[stepIdx()]);
    names.sync();
  }

  // ================================================================ the line under the caption
  const scenLine = ctx.h('p', { class: 'ts-scen', hidden: true, 'aria-live': 'polite' });
  function scenText() {
    const S = free.S, out = outcomeOf(S);
    let text = free.preset ? SCEN[free.preset] : OUT_LINE[out];
    if (!free.preset) {
      if (out === 'anergy' && S.s3) text += ` ${OUT_MORE.thought}`;
      if ((out === 'active' || out === 'briefed') && free.pep === 'self') text += ` ${OUT_MORE.self}`;
      if ((out === 'active' || out === 'briefed') && free.pep === 'tumor') text += ` ${OUT_MORE.tumor}`;
    }
    return text;
  }
  function showScenario() {
    scenLine.innerHTML = `<b>${free.preset ? 'Scenario' : 'Your switches'}</b>${scenText()}`;
    scenLine.hidden = false;
    const bar = ctx.el.querySelector(':scope > .fig__stepbar');
    const home = bar || ctx.caption;
    if (scenLine.parentNode !== home) home.append(scenLine);
    ctx.el.classList.add('ts-scen-on');
    if (!bar) ctx.caption.classList.add('ts-scen-on');
  }
  function hideScenario() {
    scenLine.hidden = true;
    ctx.el.classList.remove('ts-scen-on');
    ctx.caption.classList.remove('ts-scen-on');
  }

  // ================================================================ controls
  const freeBox = ctx.h('div', { class: 'ts-free' });
  const swBox = ctx.h('div', { class: 'ts-switches', role: 'group', 'aria-label': 'Signals' }, ctx.h('span', { class: 'ts-switches__label', text: 'Signals' }));
  freeBox.append(swBox);
  const SW = [{ key: 's1', n: 1, name: 'recognition' }, { key: 's2', n: 2, name: 'confirmation' }, { key: 's3', n: 3, name: 'instruction' }];
  const switches = SW.map((d) => {
    const t = ctx.ui.toggle({ label: '', checked: false, parent: swBox, onChange: () => onSwitch() });
    t.def = d;
    return t;
  });
  swBox.append(ctx.h('p', { class: 'ts-hint', text: 'A thought experiment: in a real dendritic cell, one alarm raises B7 and the instructive cytokines together.' }));
  function paintSwitch(t) { t.el.querySelector('.switch__label').innerHTML = `<b>Signal ${t.def.n}</b> · ${t.def.name}<span class="ts-state">${t.checked ? 'On' : 'Off'}</span>`; }
  function syncSwitches(St) { switches.forEach((t) => { t.set(!!St[t.def.key]); paintSwitch(t); }); }
  function readSwitches() { const o = {}; switches.forEach((t) => { o[t.def.key] = t.checked; }); return o; }
  function onSwitch() {
    switches.forEach(paintSwitch);
    preset = null;
    presets.set(null);
    startFree(readSwitches());
  }
  const presetBox = ctx.h('div', { class: 'ts-presets' });
  freeBox.append(presetBox);
  const presets = ctx.ui.chips({
    label: 'Scenarios', variant: 'card', parent: presetBox,
    options: [
      { value: 'alarmed', label: 'Alarmed dendritic cell', desc: 'Danger detected' },
      { value: 'self', label: 'Quiet dendritic cell', desc: 'Harmless self-protein' },
      { value: 'tumor', label: 'Quiet dendritic cell', desc: 'Tumor debris' },
    ],
    onChange(v) {
      if (!v) return;
      const P = PRESETS[v];
      preset = v;
      pep = P.pep;
      syncSwitches(P);
      startFree(P);
    },
  });

  // ================================================================ stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 4.5: a dendritic cell meets a naive killer T cell in a lymph node; the contact magnified into three signals' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => {
      names.hide();
      if (mode === 'free' && free) freeInstant();
      else stepper?.rebuild();
      names.sync();
    },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 3 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MOVE },
    onChange(i) {
      names.hide();
      if (i > 0) need();
      // the reader's own navigation leaves free play first (the capture listeners below); a step the
      // stepper takes by itself (its first, once the figure scrolls into view) keeps the free scene
      if (mode === 'free' && free) { freeInstant(); return; }
      syncSwitches(STEP_S[i]);
      names.syncAfter(stepper);
    },
  });
  // any use of the stepper while playing freely first returns the scene to the guided steps
  const leaveKeys = new Set(['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' ']);
  ctx.on(stepper.el, 'click', () => leaveFree(), { capture: true });
  ctx.on(stepper.el, 'keydown', (e) => { if (leaveKeys.has(e.key)) leaveFree(); }, { capture: true });

  ctx.controls.append(ctx.h('p', { class: 'ts-legend', html: '<span><span class="ts-disc" aria-hidden="true">+</span>signal delivered</span><span><span class="ts-ring" aria-hidden="true"></span>no signal</span><span>Signals 1 and 2 are the two factors. Signal 3 is instruction, carried by cytokines.</span>' }));
  ctx.controls.append(ctx.h('ul', { class: 'ts-asides', html: '<li><b>This check governs a naive T cell’s first activation.</b> Effector killer T cells act on signal 1 alone (Chapter 5).</li><li>Naive T cells meet presenters in lymph nodes; ordinary body cells carry essentially no B7.</li>' }));
  ctx.controls.append(freeBox);
  syncSwitches(STEP_S[0]);

  return {
    destroy() { E?.idle.cancel(); free?.tl?.kill(); names.hide(); scenLine.remove(); },
  };
}
